/* =========================================================================
   ACT IV: The Spirits Dance (Tarian Jo'oh rhythm finale)
   Tuntung (bamboo stampers) fall down 3 lanes. Hit A / S / D (or J K L,
   arrow keys, or tap the lane) when one reaches the glowing ring.
   Fill Spirit Harmony to 100% before the 45-second song ends.
   ========================================================================= */
window.Games = window.Games || {};
window.Games[4] = (function () {
  const BPM = 96;
  const BEAT = 60 / BPM;
  const SONG_BEATS = 72;                 // 72 beats at 96 BPM = 45 s
  const SONG_LEN = SONG_BEATS * BEAT;
  const TRAVEL = 1.7;                    // seconds a note takes to fall to the ring
  const HIT_Y = 0.82;                    // ring position (fraction of lane height)
  const START_Y = -0.12;
  const PERFECT = 0.075, GOOD = 0.15, STRAY = 0.3;
  const COUNTDOWN = 3 * BEAT;
  const KEYMAP = { a: 0, s: 1, d: 2, j: 0, k: 1, l: 2, arrowleft: 0, arrowdown: 1, arrowright: 2, '1': 0, '2': 1, '3': 2 };
  const KEY_LABELS = ['A', 'S', 'D'];

  let root, opts, timers, keyHandler, visHandler, raf;
  let laneWrap, lanes, laneNotes, rings, harmonyFill, harmonyText, comboEl, timeEl, startPanel, fireGlow, borderFx;
  let chart, harmony, combo, bestCombo, running, won, t0, usingAudio, nextBeat, gainGood, gainPerfect, lastPulseBeat;
  let bgVideos, activeBgIdx, bgRolling, bgSwitching, bgFadeTimer;
  let music, musicFadeTimer, musicFading, MUSIC_VOL = 0.85;

  function mount(host, o) {
    opts = o;
    timers = [];
    bgVideos = [];
    activeBgIdx = 0;
    bgRolling = false;
    bgSwitching = false;
    root = UI.el('div', { class: 'stage act4' });

    const bgWrap = UI.el('div', { class: 'stage-bg', style: { zIndex: '0' } });
    const danceSources = (ASSETS.act4 && ASSETS.act4.videos && ASSETS.act4.videos.length)
      ? ASSETS.act4.videos
      : [ASSETS.act4.video];

    danceSources.forEach((src, idx) => {
      const v = UI.el('video', {
        class: 'stage-bg', muted: true, playsinline: true, preload: 'auto', src: Preload.src(src),
        style: {
          opacity: idx === 0 ? '1' : '0',
          zIndex: idx === 0 ? '1' : '0',
          transition: 'opacity 0.75s ease-in-out'
        }
      });
      v.muted = true;
      // Prime the first frame so the stage shows game4_dance_1 at the exact same size/aspect ratio before Start Dance
      v.addEventListener('loadedmetadata', () => {
        if (!bgRolling && v.currentTime === 0) {
          try { v.currentTime = 0.01; } catch (e) { /* ignore */ }
        }
      });
      // Start crossfading into the next video 0.75s before the current one ends for a seamless loop
      v.addEventListener('timeupdate', () => {
        if (!bgRolling || bgSwitching || activeBgIdx !== idx || bgVideos.length < 2) return;
        if (v.duration && isFinite(v.duration) && v.duration - v.currentTime <= 0.75) {
          switchBgVideo((idx + 1) % bgVideos.length);
        }
      });
      v.addEventListener('ended', () => {
        if (!bgRolling || !bgVideos.length) return;
        if (activeBgIdx === idx && !bgSwitching) {
          switchBgVideo((idx + 1) % bgVideos.length);
        }
      });
      v.addEventListener('error', () => {
        if (!bgRolling || bgVideos.length < 2) return;
        const nextIdx = (idx + 1) % bgVideos.length;
        if (nextIdx !== idx) switchBgVideo(nextIdx);
      });
      bgVideos.push(v);
      bgWrap.appendChild(v);
    });
    root.appendChild(bgWrap);

    fireGlow = UI.el('div', { class: 'fire-glow' });
    root.appendChild(fireGlow);
    root.appendChild(UI.el('div', { class: 'lane-shade' }));
    borderFx = UI.el('div', { class: 'rhythm-border-fx' });
    root.appendChild(borderFx);

    // Top: harmony bar + combo + time
    harmonyFill = UI.el('span');
    harmonyText = UI.el('b', { text: '0%' });
    comboEl = UI.el('div', { class: 'rhythm-combo' });
    timeEl = UI.el('div', { class: 'rhythm-time' });
    root.appendChild(UI.el('div', { class: 'rhythm-top' }, [
      UI.el('div', { class: 'harmony' }, [
        UI.el('div', { class: 'harmony-label' }, [UI.el('span', { text: 'Spirit Harmony' }), harmonyText]),
        UI.el('div', { class: 'harmony-bar' }, [harmonyFill])
      ]),
      comboEl, timeEl
    ]));

    // Lanes
    laneWrap = UI.el('div', { class: 'lanes' });
    lanes = []; rings = []; laneNotes = [];
    for (let i = 0; i < 3; i++) {
      const notesBox = UI.el('div', { class: 'lane-notes' });
      const ring = UI.el('div', { class: 'hit-ring', style: { top: HIT_Y * 100 + '%' } }, [UI.el('span', { text: KEY_LABELS[i] })]);
      const lane = UI.el('div', { class: 'lane', 'data-lane': i }, [notesBox, ring]);
      laneWrap.appendChild(lane);
      lanes.push(lane); rings.push(ring); laneNotes.push(notesBox);
    }
    root.appendChild(laneWrap);

    // Unified pointerdown handler with getBoundingClientRect() coordinate scaling:
    // covers the lanes, the gaps between lanes, and a small outer margin on phones so
    // fast thumb taps align accurately and never get dropped or double-fired by click/touch.
    const onStagePointerDown = (e) => {
      if (!running || UI.isBlocked()) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target && e.target.closest('button, .rhythm-panel, .rhythm-top')) return;
      const rect = laneWrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const padX = e.pointerType === 'mouse' ? 0 : rect.width * 0.22;
      if (e.clientX < rect.left - padX || e.clientX > rect.right + padX) return;
      if (e.clientY < rect.top || e.clientY > rect.bottom) return;
      e.preventDefault();
      const relX = (e.clientX - rect.left) / rect.width;
      const laneIdx = Math.max(0, Math.min(2, Math.floor(relX * 3)));
      press(laneIdx);
    };
    root.addEventListener('pointerdown', onStagePointerDown);

    // Start / retry panel
    startPanel = UI.el('div', { class: 'rhythm-panel straw-panel' });
    root.appendChild(startPanel);
    showStartPanel('intro');

    keyHandler = (e) => {
      const k = (e.key || '').toLowerCase();
      if (KEYMAP[k] === undefined) return;
      if (UI.isBlocked()) return;
      e.preventDefault();
      if (e.repeat) return;
      press(KEYMAP[k]);
    };
    window.addEventListener('keydown', keyHandler);

    // Leaving the tab, or turning a phone upright (rotate notice), stops the song.
    visHandler = () => {
      if (running && (document.hidden || (window.Display && Display.isBlocked()))) abort();
    };
    document.addEventListener('visibilitychange', visHandler);
    window.addEventListener('display:blocked', visHandler);

    host.appendChild(root);
    resetRun();
    render(0);
  }

  function showStartPanel(kind, pct) {
    startPanel.innerHTML = '';
    if (kind === 'intro') {
      startPanel.appendChild(UI.el('div', { class: 'panel-title', text: "Tarian Jo'oh" }));
      // How to play as short icon steps (same look as the discovery-site cards).
      const steps = [
        ['⭕', 'Bamboo stamper reaches its glowing ring?'],
        ['👆', 'Press its key or tap the lane'],
        ['🌟', 'Good hits fill the Spirit Harmony'],
        ['⏳', 'Reach 100% before the 45-second song ends']
      ];
      startPanel.appendChild(UI.el('ul', { class: 'how-steps rhythm-steps' }, steps.map(([icon, words]) =>
        UI.el('li', {}, [UI.el('span', { class: 'how-ico', text: icon, 'aria-hidden': 'true' }), UI.el('span', { text: words })]))));
      startPanel.appendChild(UI.el('div', { class: 'key-row' }, KEY_LABELS.map((k) => UI.el('kbd', { text: k }))));
    } else if (kind === 'fail') {
      startPanel.appendChild(UI.el('div', { class: 'panel-title', text: 'The spirits want more!' }));
      startPanel.appendChild(UI.el('p', { text: 'You reached ' + pct + '% Spirit Harmony. Listen to the drum and gong, and try again.' }));
    } else if (kind === 'paused') {
      startPanel.appendChild(UI.el('div', { class: 'panel-title', text: 'The dance paused' }));
      startPanel.appendChild(UI.el('p', { text: 'The song stopped while you were away. Start again when you are ready.' }));
    }
    startPanel.appendChild(UI.el('button', { class: 'btn-wood', text: kind === 'intro' ? 'Start the Dance' : 'Dance Again', onclick: begin }));
    startPanel.classList.remove('hidden');
  }

  function buildChart() {
    const pats = [[0, 1, 2, 1], [2, 1, 0, 1], [0, 2, 0, 2], [1, 0, 1, 2], [0, 1, 2, 2], [2, 0, 1, 0]];
    const notes = [];
    for (let b = 4; b < SONG_BEATS - 2; b++) {
      const section = b < 16 ? 0 : b < 44 ? 1 : 2;
      if (section === 0 && b % 2) continue;
      const lane = pats[Math.floor(b / 4) % pats.length][b % 4];
      notes.push({ t: b * BEAT, lane: lane });
      if (section === 2 && b % 4 === 3) notes.push({ t: (b + 0.5) * BEAT, lane: (lane + 1) % 3 });
    }
    notes.sort((a, b) => a.t - b.t);
    return notes.map((n) => ({ t: n.t, lane: n.lane, state: 'pending', el: null }));
  }

  function resetRun() {
    laneNotes.forEach((b) => { b.innerHTML = ''; });
    chart = buildChart();
    harmony = 0; combo = 0; bestCombo = 0; running = false; won = false;
    nextBeat = -3; lastPulseBeat = -99;
    gainGood = 100 / (chart.length * 0.7);
    gainPerfect = gainGood * 1.25;
    updateHud(SONG_LEN);
  }

  function switchBgVideo(nextIdx) {
    if (!bgVideos || !bgVideos.length) return;
    clearTimeout(bgFadeTimer);
    const prevIdx = activeBgIdx;
    activeBgIdx = nextIdx;
    const nextVid = bgVideos[nextIdx];
    const prevVid = bgVideos[prevIdx];

    if (prevIdx === nextIdx || !prevVid) {
      bgSwitching = false;
      nextVid.style.zIndex = '1';
      nextVid.style.opacity = '1';
      try { nextVid.currentTime = 0; } catch (e) { /* ignore */ }
      const p = nextVid.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      return;
    }

    bgSwitching = true;
    // Place the incoming video on top and fade it in from 0 -> 1 while the outgoing video stays at opacity 1 underneath
    prevVid.style.zIndex = '0';
    prevVid.style.opacity = '1';
    nextVid.style.transition = 'none';
    nextVid.style.zIndex = '1';
    nextVid.style.opacity = '0';
    void nextVid.offsetWidth;
    nextVid.style.transition = 'opacity 0.75s ease-in-out';

    try { nextVid.currentTime = 0; } catch (e) { /* ignore */ }
    const p = nextVid.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});

    requestAnimationFrame(() => {
      nextVid.style.opacity = '1';
    });

    bgFadeTimer = setTimeout(() => {
      bgSwitching = false;
      if (prevVid && prevVid !== bgVideos[activeBgIdx]) {
        prevVid.style.opacity = '0';
        if (!prevVid.paused) prevVid.pause();
      }
    }, 780);
  }

  function startBgVideos() {
    clearTimeout(bgFadeTimer);
    bgRolling = true;
    bgSwitching = false;
    bgVideos.forEach((v, i) => {
      v.style.zIndex = i === 0 ? '1' : '0';
      v.style.opacity = i === 0 ? '1' : '0';
      if (i !== 0 && !v.paused) v.pause();
    });
    activeBgIdx = 0;
    const first = bgVideos[0];
    if (first) {
      try { first.currentTime = 0; } catch (e) { /* ignore */ }
      const p = first.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  }

  function pauseBgVideos() {
    clearTimeout(bgFadeTimer);
    bgRolling = false;
    bgSwitching = false;
    (bgVideos || []).forEach((v) => { if (!v.paused) v.pause(); });
  }

  function startMusic() {
    stopMusicImmediate();
    if (!ASSETS.act4 || !ASSETS.act4.music) return;
    try {
      music = new Audio(Preload.src(ASSETS.act4.music));
      music.loop = true;
      music.volume = MUSIC_VOL;
      music.muted = false; // AudioFX silences it while the game is muted
      musicFading = false;
      music.play().catch(() => {});
    } catch (e) { /* ignore */ }
  }

  function fadeOutMusic(durationMs) {
    if (!music || musicFading) return;
    musicFading = true;
    clearInterval(musicFadeTimer);
    const dur = durationMs || 3000;
    const startVol = music.volume;
    const startTime = performance.now();
    const targetAudio = music;
    musicFadeTimer = setInterval(() => {
      if (!targetAudio || targetAudio !== music) {
        clearInterval(musicFadeTimer);
        return;
      }
      targetAudio.muted = !!AudioFX.muted;
      const elapsed = performance.now() - startTime;
      const frac = Math.min(1, elapsed / dur);
      targetAudio.volume = Math.max(0, startVol * (1 - frac));
      if (frac >= 1) {
        clearInterval(musicFadeTimer);
        stopMusicImmediate();
      }
    }, 40);
  }

  function stopMusicImmediate() {
    clearInterval(musicFadeTimer);
    musicFadeTimer = null;
    musicFading = false;
    if (music) {
      try {
        music.pause();
        music.currentTime = 0;
      } catch (e) { /* ignore */ }
      music = null;
    }
  }

  function clock() {
    return usingAudio ? AudioFX.now() - t0 : performance.now() / 1000 - t0;
  }

  function begin() {
    if (UI.isBlocked()) return; // e.g. Moyang's intro dialogue is still open
    AudioFX.unlock();
    AudioFX.play('click');
    startPanel.classList.add('hidden');
    resetRun();
    usingAudio = AudioFX.ready();
    t0 = (usingAudio ? AudioFX.now() : performance.now() / 1000) + COUNTDOWN + 0.1;
    running = true;
    root.classList.remove('celebrate');
    startBgVideos();
    startMusic();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  }

  function abort() {
    running = false;
    cancelAnimationFrame(raf);
    pauseBgVideos();
    stopMusicImmediate();
    showStartPanel('paused');
  }

  /* ---------- audio guide: countdown gong before the dance starts ---------- */
  function scheduleAudio(st) {
    if (!usingAudio) return;
    while (nextBeat * BEAT < st + 0.25 && nextBeat < 0) {
      const at = t0 + nextBeat * BEAT;
      AudioFX.schedule('gong', at, 0.16);
      nextBeat += 1;
    }
  }

  function loop() {
    if (!running) return;
    if (music) music.muted = !!AudioFX.muted;
    const st = clock();
    scheduleAudio(st);
    render(st);
    raf = requestAnimationFrame(loop);
  }

  function render(st) {
    // Countdown
    if (running && st < 0) {
      const n = Math.ceil(-st / BEAT);
      comboEl.textContent = n > 0 ? String(n) : '';
      comboEl.classList.add('countdown');
    } else {
      comboEl.classList.remove('countdown');
      comboEl.textContent = combo >= 2 ? combo + ' combo' : '';
    }

    // Beat pulse on rings + fire
    const beatNo = Math.floor(st / BEAT);
    if (running && st >= 0 && beatNo !== lastPulseBeat) {
      lastPulseBeat = beatNo;
      rings.forEach((r) => { r.classList.remove('pulse'); void r.offsetWidth; r.classList.add('pulse'); });
      fireGlow.classList.remove('pulse'); void fireGlow.offsetWidth; fireGlow.classList.add('pulse');
    }

    // Notes
    const laneH = lanes[0].clientHeight;
    for (let i = 0; i < chart.length; i++) {
      const n = chart[i];
      if (n.state !== 'pending') continue;
      const dt = n.t - st;
      if (dt > TRAVEL + 0.1) break;
      if (!n.el) {
        n.el = UI.el('div', { class: 'note' }, [UI.el('img', { src: ASSETS.act4.tuntung[n.lane], alt: '', draggable: 'false' })]);
        laneNotes[n.lane].appendChild(n.el);
      }
      const frac = HIT_Y - (dt / TRAVEL) * (HIT_Y - START_Y);
      n.el.style.transform = 'translate3d(-50%,' + (frac * laneH) + 'px,0) translateY(-50%)';
      if (dt < -GOOD) miss(n);
    }

    if (running) updateHud(SONG_LEN - Math.max(0, st));
    if (running && st >= SONG_LEN - 2.2 && !won && !musicFading) {
      fadeOutMusic(3000);
    }
    if (running && st > SONG_LEN + 0.8 && !won) fail();
  }

  function press(lane) {
    if (!running || UI.isBlocked()) return;
    const st = clock();
    AudioFX.play('tuntung', lane, 0.45);
    lanes[lane].classList.remove('flash'); void lanes[lane].offsetWidth; lanes[lane].classList.add('flash');
    if (st < -0.2) return;

    let best = null, bestDt = Infinity;
    for (let i = 0; i < chart.length; i++) {
      const n = chart[i];
      if (n.state !== 'pending' || n.lane !== lane) continue;
      const d = Math.abs(n.t - st);
      if (d < bestDt) { bestDt = d; best = n; }
      if (n.t - st > STRAY) break;
    }

    if (best && bestDt <= GOOD) {
      const perfect = bestDt <= PERFECT;
      best.state = 'hit';
      combo += 1; bestCombo = Math.max(bestCombo, combo);
      const bonus = combo >= 8 ? 1.25 : 1;
      const gain = (perfect ? gainPerfect : gainGood) * bonus;
      harmony = Math.min(100, harmony + gain);
      if (best.el) { const el = best.el; el.classList.add('hit'); setTimeout(() => el.remove(), 300); }
      rings[lane].classList.remove('hit'); void rings[lane].offsetWidth; rings[lane].classList.add('hit');
      const pos = judgePosPct(lane);
      judge(lane, perfect ? 'Perfect!' : 'Good', perfect ? 'gold' : 'teal');
      triggerBorderFx(perfect ? 'perfect' : 'good');
      UI.float(root, pos.x + '%', Math.max(18, pos.y - 9) + '%', '+' + Math.round(gain * 4) + ' Harmony', 'teal small rhythm-judge');
      const c = UI.centerIn(rings[lane], root);
      UI.burst(root, c.x, c.y, perfect ? 8 : 4, 'ember');
      if (harmony >= 100) win();
    } else {
      if (!best || bestDt > STRAY) {
        // Stray press: small penalty so button-mashing does not work
        harmony = Math.max(0, harmony - 0.6);
        combo = 0;
      }
      judge(lane, 'Miss', 'red');
      triggerBorderFx('miss');
    }
  }

  function miss(n) {
    n.state = 'miss';
    combo = 0;
    harmony = Math.max(0, harmony - 2);
    if (n.el) { const el = n.el; el.classList.add('missed'); setTimeout(() => el.remove(), 400); }
    judge(n.lane, 'Miss', 'red');
    triggerBorderFx('miss');
  }

  function triggerBorderFx(kind) {
    if (!borderFx) return;
    borderFx.classList.remove('fx-miss', 'fx-good', 'fx-perfect');
    void borderFx.offsetWidth;
    borderFx.classList.add('fx-' + kind);

    if (kind === 'perfect') {
      // Spawn subtle twinkling glitters along the 4 screen edges
      const count = 12;
      for (let i = 0; i < count; i++) {
        const edge = i % 4; // 0: top, 1: right, 2: bottom, 3: left
        const along = 6 + Math.random() * 88;
        const depth = 0.8 + Math.random() * 2.4;
        let leftPct, topPct, gx = 0, gy = 0;
        if (edge === 0) { leftPct = along; topPct = depth; gy = 8 + Math.random() * 10; }
        else if (edge === 1) { leftPct = 100 - depth; topPct = along; gx = -(8 + Math.random() * 10); }
        else if (edge === 2) { leftPct = along; topPct = 100 - depth; gy = -(8 + Math.random() * 10); }
        else { leftPct = depth; topPct = along; gx = 8 + Math.random() * 10; }

        const g = UI.el('span', { class: 'border-glitter' });
        g.style.left = leftPct + '%';
        g.style.top = topPct + '%';
        g.style.setProperty('--sz', (5 + Math.random() * 5).toFixed(1) + 'px');
        g.style.setProperty('--gx', gx.toFixed(1) + 'px');
        g.style.setProperty('--gy', gy.toFixed(1) + 'px');
        g.style.setProperty('--rot', Math.floor(Math.random() * 90) + 'deg');
        borderFx.appendChild(g);
        setTimeout(() => g.remove(), 680);
      }
    }
  }

  // Stage-relative percentage coordinates above the lane's hit ring so judgement
  // pop-ups stay centered, visible above thumbs, and never clip off narrow screens.
  function judgePosPct(lane) {
    const fallbackX = 31 + (lane + 0.5) * (38 / 3);
    if (!root || !rings || !rings[lane]) return { x: fallbackX, y: 66 };
    const rr = root.getBoundingClientRect();
    const gr = rings[lane].getBoundingClientRect();
    if (!rr.width || !rr.height) return { x: fallbackX, y: 66 };
    const xPct = ((gr.left - rr.left + gr.width / 2) / rr.width) * 100;
    const ringTopPct = ((gr.top - rr.top) / rr.height) * 100;
    return {
      x: Math.max(12, Math.min(88, xPct)),
      y: Math.max(24, Math.min(70, ringTopPct - 4))
    };
  }

  function judge(lane, text, cls) {
    if (!root) return;
    const pos = judgePosPct(lane);
    UI.float(root, pos.x + '%', pos.y + '%', text, (cls || '') + ' rhythm-judge');
  }

  function updateHud(remaining) {
    const pct = Math.floor(harmony);
    harmonyFill.style.width = harmony + '%';
    harmonyText.textContent = pct + '%';
    timeEl.textContent = '⏳ ' + Math.max(0, Math.ceil(remaining)) + 's';
  }

  function win() {
    won = true;
    running = false;
    cancelAnimationFrame(raf);
    updateHud(SONG_LEN - Math.max(0, clock()));
    harmonyText.textContent = '100%';
    chart.forEach((n) => { if (n.el && n.state === 'pending') n.el.classList.add('missed'); });
    State.data.stats.act4BestCombo = Math.max(State.data.stats.act4BestCombo || 0, bestCombo);
    State.save();
    root.classList.add('celebrate');
    for (let i = 0; i < 4; i++) {
      timers.push(setTimeout(() => {
        if (!root) return;
        const r = root.getBoundingClientRect();
        UI.burst(root, r.width * (0.3 + Math.random() * 0.4), r.height * (0.4 + Math.random() * 0.3), 16, 'ember');
      }, i * 250));
    }
    AudioFX.play('gong', 0.3);
    UI.toast('The ancestors join the dance! Best combo: ' + bestCombo, 2800);
    // Fade out music over 3 seconds so it ends right as the result popup appears;
    // keep the background dance videos rolling until the player clicks Celebrate.
    fadeOutMusic(3000);
    timers.push(setTimeout(() => opts.onComplete(), 3000));
  }

  function fail() {
    running = false;
    cancelAnimationFrame(raf);
    pauseBgVideos();
    fadeOutMusic(3000);
    AudioFX.play('wrong');
    showStartPanel('fail', Math.floor(harmony));
  }

  function unmount() {
    running = false;
    bgRolling = false;
    bgSwitching = false;
    clearTimeout(bgFadeTimer);
    cancelAnimationFrame(raf);
    (timers || []).forEach(clearTimeout);
    timers = [];
    stopMusicImmediate();
    if (keyHandler) window.removeEventListener('keydown', keyHandler);
    if (visHandler) {
      document.removeEventListener('visibilitychange', visHandler);
      window.removeEventListener('display:blocked', visHandler);
    }
    keyHandler = null; visHandler = null;
    if (root) {
      (bgVideos || []).forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); });
      bgVideos = [];
      root.remove();
    }
    root = null;
  }

  function simulatePlay() {
    startPanel.classList.add('hidden');
    running = true;
    harmony = 64;
    combo = 8;
    comboEl.textContent = '8x Combo!';
    comboEl.classList.add('hot');
    updateHud(26);

    const laneH = (lanes[0] && lanes[0].clientHeight) || 480;
    const positions = [
      { lane: 0, y: 0.32 },
      { lane: 1, y: HIT_Y },
      { lane: 2, y: 0.58 }
    ];
    positions.forEach((p) => {
      const el = UI.el('div', { class: 'note' }, [UI.el('img', { src: ASSETS.act4.tuntung[p.lane], alt: '' })]);
      el.style.transform = 'translate3d(-50%,' + (p.y * laneH) + 'px,0) translateY(-50%)';
      laneNotes[p.lane].appendChild(el);
    });

    if (rings[1] && lanes[1]) {
      rings[1].classList.add('hit');
      lanes[1].classList.add('flash');
      judge(1, 'Perfect!', 'gold');
      const c = UI.centerIn(rings[1], root);
      UI.float(root, c.x, c.y - 45, '+18 Harmony', 'teal small');
      UI.burst(root, c.x, c.y, 8, 'ember');
    }
  }

  return { mount, unmount, simulatePlay };
})();
