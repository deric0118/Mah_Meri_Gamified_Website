/* =========================================================================
   ACT III: Awakening the Wood
   Phase A: memory card match of the 8 carving motifs (16 cards).
   Phase B: canvas chisel. Scratch away a Nyireh Batu block to reveal
            Moyang Harimau Berantai, with folklore at 25 / 50 / 75 / 100 %.
   ========================================================================= */
window.Games = window.Games || {};
window.Games[3] = (function () {
  const KEYS = ['fish', 'frogs', 'lintah', 'man', 'mask', 'skeleton', 'snake', 'shell'];
  const CANVAS_W = 373, CANVAS_H = 669;   // natural size of game_carving.PNG
  const BRUSH = 24;
  const SAMPLE_STEP = 5;
  const WIN_PCT = 0.93;

  let root, opts, timers, phase;
  let activeVoice = null; // Tracks the currently playing voiceover for the folklore text
  let voiceFallbackTimer = null; // Timer to handle fallback in case audio fails to play

  // phase A
  let first, lock, pairs, moves, statusEl, noteEl, realModalEl, voicePlaying = false, pendingChisel = false;
  // phase B
  let canvas, cctx, maskIdx, drawing, last, dirty, folkStage, pctEl, fillEl, folkEl, hintEl, panelEl, folkSkipBtn, chiselTimer, raf, lastSound, strokes, wrap, finished;
  let folkAudioPlaying = false; // Blocks chiseling while Moyang speaks

  let activePointerId = null;

  function stopVoice() {
    clearTimeout(voiceFallbackTimer);
    voiceFallbackTimer = null;
    if (activeVoice) {
      activeVoice.onended = null;
      activeVoice.onerror = null;
      activeVoice.onloadedmetadata = null;
      activeVoice.pause();
      activeVoice.removeAttribute('src');
      activeVoice.load();
      activeVoice = null;
    }
    voicePlaying = false;
    folkAudioPlaying = false;
  }

  let activeSkipHandler = null;

  function skipActiveVoice() {
    if (activeSkipHandler) {
      const fn = activeSkipHandler;
      activeSkipHandler = null;
      fn();
    }
  }

  function playVoice(src, onDone, mustListenFirst, clip) {
    stopVoice();
    if (!src || (window.State && window.State.data.muted)) {
      if (onDone) onDone();
      return;
    }

    const audio = (window.AudioFX && AudioFX.getNarrationEl) ? AudioFX.getNarrationEl() : new Audio();
    audio.onended = null;
    audio.onerror = null;
    audio.onloadedmetadata = null;
    audio.pause();
    audio.src = window.Preload ? Preload.src(src) : src;
    audio.currentTime = 0;
    audio.playbackRate = 1;
    audio.muted = !!(window.State && window.State.data.muted);

    activeVoice = audio;
    voicePlaying = true;
    let settled = false;

    const finish = (reason) => {
      if (settled) return;
      settled = true;
      activeSkipHandler = null;
      clearTimeout(voiceFallbackTimer);
      if (reason) console.warn('[Act3 Audio]', reason, src);
      audio.onended = null;
      audio.onerror = null;
      audio.onloadedmetadata = null;
      audio.pause();
      if (activeVoice === audio) activeVoice = null;
      voicePlaying = false;
      if (onDone) onDone();
    };

    activeSkipHandler = () => finish();
    if (window.clipVoice) window.clipVoice(audio, clip, () => finish());
    audio.onended = () => finish();
    audio.onerror = () => finish('Failed to load audio file:');

    audio.onloadedmetadata = () => {
      if (audio.duration && isFinite(audio.duration)) {
        clearTimeout(voiceFallbackTimer);
        const len = clip && clip.end ? Math.min(clip.end, audio.duration) : audio.duration;
        voiceFallbackTimer = setTimeout(() => finish(), (len + 0.8) * 1000);
      }
    };

    voiceFallbackTimer = setTimeout(() => finish('Audio timed out loading:'), 15000);

    const p = audio.play();
    if (p !== undefined) {
      p.catch((err) => {
        if (mustListenFirst || err.name === 'NotAllowedError') {
          clearTimeout(voiceFallbackTimer);
          if (hintEl) hintEl.textContent = '🔊 Tap anywhere to hear Moyang before carving...';
          const startOnTap = (ev) => {
            if (ev.target && ev.target.closest && ev.target.closest('.folk-skip-btn')) return;
            ev.stopPropagation();
            ['pointerup', 'touchend', 'click'].forEach((t) => window.removeEventListener(t, startOnTap, true));
            if (!root || settled) return;
            if (window.AudioFX) AudioFX.unlock();
            if (hintEl) hintEl.textContent = '🔊 Moyang is speaking... Listen or skip to carve.';
            voiceFallbackTimer = setTimeout(() => finish('Audio timed out after tap:'), 15000);
            audio.play().catch(() => finish('Playback blocked after tap:'));
          };
          ['pointerup', 'touchend', 'click'].forEach((t) => window.addEventListener(t, startOnTap, true));
          return;
        }
        finish('Playback blocked by browser (' + err.name + '):');
      });
    }
  }

  function mount(host, o) {
    opts = o;
    timers = [];
    root = UI.el('div', { class: 'stage act3', style: { backgroundImage: 'url("' + ASSETS.act3.table + '")' } });
    host.appendChild(root);
    startMatch();
  }

  /* ------------------------------ Phase A ------------------------------ */
  function startMatch() {
    phase = 'match';
    first = null; lock = false; pairs = 0; moves = 0; pendingChisel = false;

    root.appendChild(UI.el('div', { class: 'stage-banner' }, [
      UI.el('strong', { text: "The Carver's Bench" }),
      UI.el('span', { text: 'Flip two cards at a time and find all 8 pairs of carvings.' })
    ]));
    statusEl = UI.el('div', { class: 'match-status' });
    root.appendChild(statusEl);
    updateStatus();

    const board = UI.el('div', { class: 'card-board' });
    UI.shuffle(KEYS.concat(KEYS)).forEach((k) => {
      const card = UI.el('button', { class: 'mem-card', 'data-key': k, 'aria-label': 'Hidden carving card' }, [
        UI.el('div', { class: 'mem-inner' }, [
          UI.el('div', { class: 'mem-face mem-back' }, [UI.el('img', { src: ASSETS.act3.cardBack, alt: '', draggable: 'false' })]),
          UI.el('div', { class: 'mem-face mem-front' }, [UI.el('img', { src: ASSETS.act3.cards[k], alt: CONTENT.cards[k].name, draggable: 'false' })])
        ])
      ]);
      card.addEventListener('click', () => flip(card));
      board.appendChild(card);
    });
    root.appendChild(board);

    noteEl = UI.el('div', { class: 'carve-note straw-panel hidden' });
    root.appendChild(noteEl);

    // Lightbox modal for viewing the real Mah Meri woodcarving
    realModalEl = UI.el('div', { class: 'real-carving-overlay hidden' });
    realModalEl.addEventListener('click', (e) => {
      if (e.target === realModalEl) closeRealCarving();
    });
    root.appendChild(realModalEl);

  }

  function updateStatus() {
    statusEl.textContent = 'Pairs ' + pairs + '/8 · Moves ' + moves;
  }

  function flip(card) {
    if (lock || phase !== 'match' || UI.isBlocked()) return;

    // Trigger B: Allow clicking an already-matched card to inspect its real carving
    if (card.classList.contains('matched')) {
      if (!voicePlaying) {
        AudioFX.play('click');
        openRealCarving(card.dataset.key);
      }
      return;
    }

    if (card.classList.contains('flipped') || card.classList.contains('matched')) return;
    AudioFX.play('flip');
    card.classList.add('flipped');

    if (!first) { first = card; return; }

    moves += 1;
    const a = first, b = card;
    first = null;
    lock = true; // Lock board while checking match & playing voiceover

    if (a.dataset.key === b.dataset.key) {
      pairs += 1;
      updateStatus();
      timers.push(setTimeout(() => {
        a.classList.add('matched'); b.classList.add('matched');
        a.setAttribute('aria-label', CONTENT.cards[a.dataset.key].name + ' — click to view real carving');
        b.setAttribute('aria-label', CONTENT.cards[b.dataset.key].name + ' — click to view real carving');
        AudioFX.play('match');
        const c = UI.centerIn(b, root);
        UI.burst(root, c.x, c.y, 10, 'sparkle');

        // Show note & lock board until the card's audio finishes completely
        showNote(a.dataset.key, () => {
          if (!root) return;
          if (pairs === KEYS.length) 
            matchComplete();
          else 
              lock = false;
        });
      }, 380));
    } else {
      updateStatus();
      lock = true;
      timers.push(setTimeout(() => {
        a.classList.remove('flipped'); b.classList.remove('flipped');
        lock = false;
      }, 950));
    }
  }

  function showNote(key, onAudioEnd) {
    const info = CONTENT.cards[key];
    noteEl.innerHTML = '';

    const hasAudio = !!(info.audio && !(window.State && window.State.data.muted));

    // Top button: Real Carving photo viewer
    const viewBtn = UI.el('button', {
      class: 'btn-wood btn-small carve-real-btn',
      text: '🔍 Real Carving',
      disabled: hasAudio,
      onclick: () => {
        if (voicePlaying) return;
        AudioFX.play('click');
        openRealCarving(key);
      }
    });

    // Bottom button: Skip carving voiceover
    const skipBtn = UI.el('button', {
      class: 'btn-ghost btn-small carve-skip-btn',
      text: '⏭ Skip',
      disabled: !hasAudio,
      onclick: () => {
        if (!voicePlaying) return;
        AudioFX.play('click');
        skipActiveVoice();
      }
    });

    const actionsEl = UI.el('div', { class: 'carve-note-actions' }, [viewBtn, skipBtn]);

    noteEl.appendChild(UI.el('img', { src: ASSETS.act3.cards[key], alt: '' }));
    noteEl.appendChild(UI.el('div', { class: 'carve-note-body' }, [
      UI.el('strong', { text: info.name }),
      UI.el('p', { text: info.note })
    ]));
    noteEl.appendChild(actionsEl);

    noteEl.classList.remove('hidden');
    noteEl.classList.remove('pop'); void noteEl.offsetWidth; noteEl.classList.add('pop');

    playVoice(info.audio, () => {
      viewBtn.disabled = false;
      skipBtn.disabled = true;
      if (onAudioEnd) onAudioEnd();
    });
  }

  function openRealCarving(key) {
    if (!realModalEl) return;
    const info = CONTENT.cards[key];
    realModalEl.innerHTML = '';

    const realImg = UI.el('img', {
      src: info.realImg,
      alt: 'Real Mah Meri carving of ' + info.name,
      onerror: function () {
        this.alt = 'Real carving photo coming soon (' + info.realImg + ')';
      }
    });

    const card = UI.el('div', { class: 'real-carving-card straw-panel' }, [
      UI.el('div', { class: 'real-carving-header' }, [
        UI.el('span', { class: 'real-tag', text: 'Authentic Mah Meri Craft' })
      ]),
      UI.el('div', { class: 'real-carving-compare' }, [
        UI.el('figure', {}, [
          UI.el('img', { src: ASSETS.act3.cards[key], alt: info.name + ' illustration' }),
          UI.el('figcaption', { text: 'Game Illustration' })
        ]),
        UI.el('figure', {}, [
          realImg,
          UI.el('figcaption', { text: info.name })
        ])
      ]),
      UI.el('p', { class: 'real-carving-desc', text: info.note }),
      UI.el('button', {
        class: 'btn-wood btn-small',
        text: '← Back to Cards',
        onclick: () => {
          AudioFX.play('click');
          closeRealCarving();
        }
      })
    ]);

    realModalEl.appendChild(card);
    realModalEl.classList.remove('hidden');
  }

  function closeRealCarving() {
    if (!realModalEl || realModalEl.classList.contains('hidden')) return;
    realModalEl.classList.add('hidden');
    realModalEl.innerHTML = '';

    // If the user opened the 8th pair's real photo right as the board finished,
    // resume the transition to the chiseling stage now that they closed the modal.
    if (pendingChisel) {
      pendingChisel = false;
      proceedToChisel();
    }
  }

  function matchComplete() {
    phase = 'between';
    State.data.stats.act3Moves = moves;
    State.save();
    UI.toast('All 8 carvings matched in ' + moves + ' moves!', 2600);

    // If player is currently viewing the 8th carving's real image, wait until they close it
    if (realModalEl && !realModalEl.classList.contains('hidden')) {
      pendingChisel = true;
      return;
    }
    proceedToChisel();
  }

  function proceedToChisel() {
    timers.push(setTimeout(() => {
      Dialogue.start(CONTENT.dialogues.act3_chisel, () => { if (root) startChisel(); });
    }, 900));
  }

  /* ------------------------------ Phase B ------------------------------ */
  function startChisel() {
    phase = 'chisel';
    root.innerHTML = '';
    drawing = false; last = null; dirty = false; folkStage = 0; lastSound = 0; strokes = 0; finished = false;
    folkAudioPlaying = true; // Locked from frame 1 until folklore1 finishes or is skipped

    root.appendChild(UI.el('div', { class: 'stage-banner' }, [
      UI.el('strong', { text: 'Release the spirit' }),
      UI.el('span', { text: 'Drag across the wood block to chisel it away.' })
    ]));

    const img = UI.el('img', { class: 'carving-img', src: ASSETS.act3.carving, alt: 'Moyang Harimau Berantai carving', draggable: 'false' });
    canvas = UI.el('canvas', { class: 'carving-canvas', width: CANVAS_W, height: CANVAS_H });
    wrap = UI.el('div', { class: 'carving-wrap' }, [img, canvas]);

    pctEl = UI.el('div', { class: 'folk-pct', text: 'Carving 0%' });
    fillEl = UI.el('span');
    folkEl = UI.el('p', { class: 'folk-text', text: CONTENT.folklore[0].text });
    hintEl = UI.el('small', { class: 'folk-hint' });

    folkSkipBtn = UI.el('button', {
      class: 'btn-ghost btn-small folk-skip-btn',
      text: '⏭ Skip Audio',
      onclick: () => {
        if (!folkAudioPlaying && !voicePlaying) return;
        AudioFX.play('click');
        skipActiveVoice();
      }
    });

    panelEl = UI.el('div', { class: 'folklore-panel straw-panel' }, [
      UI.el('div', { class: 'panel-title', text: 'Folklore of the Moyang' }),
      pctEl,
      UI.el('div', { class: 'progress-bar' }, [fillEl]),
      folkEl,
      hintEl,
      folkSkipBtn
    ]);
    root.appendChild(UI.el('div', { class: 'chisel-layout' }, [wrap, panelEl]));

    cctx = canvas.getContext('2d');
    paintWood();
    buildMask(img);

    // 1. Lock chisel immediately at 0% & glow the folklore panel
    setChiselLocked(true);

    // 2. Play folklore1 completely (or until skipped), then unlock so user can chisel 0% -> 25%
    timers.push(setTimeout(() => {
      if (!root || phase !== 'chisel') return;
      playVoice(CONTENT.folklore[0].audio, () => {
        setChiselLocked(false);
      }, true);
    }, 300));

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('pointerleave', onUp);

    chiselTimer = setInterval(measure, 120);
  }

  function setChiselLocked(locked) {
    folkAudioPlaying = locked;
    if (locked) {
      drawing = false;
      last = null;
      if (canvas && activePointerId !== null) {
        try { canvas.releasePointerCapture(activePointerId); } catch (err) { /* ignore */ }
        activePointerId = null;
      }
    }
    if (canvas) {
      canvas.classList.toggle('locked', locked);
      canvas.style.pointerEvents = locked ? 'none' : 'auto';
    }
    if (folkSkipBtn) {
      folkSkipBtn.disabled = !locked;
      folkSkipBtn.classList.toggle('hidden', !locked);
    }
    if (panelEl) {
      panelEl.classList.toggle('speaking', locked);
      if (!locked) {
        panelEl.classList.remove('unlocked-flash');
        void panelEl.offsetWidth;
        panelEl.classList.add('unlocked-flash');
      }
    }
    if (hintEl && !finished) {
      hintEl.textContent = locked
        ? '🔊 Moyang is speaking... Listen or skip to carve.'
        : 'Tip: carve over the whole figure to reveal it.';
    }
  }

  function paintWood() {
    const w = CANVAS_W, h = CANVAS_H;
    const g = cctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#4f2416'); g.addColorStop(0.35, '#86402a'); g.addColorStop(0.65, '#7b3a24'); g.addColorStop(1, '#4a2215');
    cctx.fillStyle = g;
    cctx.fillRect(0, 0, w, h);
    // grain
    for (let i = 0; i < 80; i++) {
      cctx.strokeStyle = 'rgba(' + (35 + Math.random() * 40 | 0) + ',' + (12 + Math.random() * 14 | 0) + ',8,' + (0.18 + Math.random() * 0.3).toFixed(2) + ')';
      cctx.lineWidth = 0.6 + Math.random() * 1.8;
      cctx.beginPath();
      const x0 = Math.random() * w;
      const f1 = 30 + Math.random() * 30, ph = Math.random() * 6;
      for (let y = 0; y <= h; y += 8) {
        const x = x0 + Math.sin(y / f1 + ph) * 4 + Math.sin(y / 140 + i) * 9;
        if (y === 0) cctx.moveTo(x, y); else cctx.lineTo(x, y);
      }
      cctx.stroke();
    }
    // knots
    for (let k = 0; k < 5; k++) {
      const x = 30 + Math.random() * (w - 60), y = 40 + Math.random() * (h - 80);
      for (let r = 4; r < 22; r += 4) {
        cctx.strokeStyle = 'rgba(40,15,8,' + (0.5 - r / 60).toFixed(2) + ')';
        cctx.lineWidth = 1.4;
        cctx.beginPath(); cctx.ellipse(x, y, r * 0.6, r * 1.4, 0, 0, Math.PI * 2); cctx.stroke();
      }
    }
    // bevelled edge
    cctx.strokeStyle = 'rgba(255,200,150,0.18)'; cctx.lineWidth = 6; cctx.strokeRect(3, 3, w - 6, h - 6);
    cctx.strokeStyle = 'rgba(0,0,0,0.35)'; cctx.lineWidth = 3; cctx.strokeRect(1.5, 1.5, w - 3, h - 3);
  }

  /** Sample points that lie inside the statue (alpha > 0). Falls back to an ellipse on file://. */
  function buildMask(img) {
    const build = () => {
      maskIdx = [];
      let data = null;
      try {
        const off = document.createElement('canvas');
        off.width = CANVAS_W; off.height = CANVAS_H;
        const o = off.getContext('2d');
        o.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
        data = o.getImageData(0, 0, CANVAS_W, CANVAS_H).data;
      } catch (e) { data = null; }
      for (let y = 0; y < CANVAS_H; y += SAMPLE_STEP) {
        for (let x = 0; x < CANVAS_W; x += SAMPLE_STEP) {
          const i = (y * CANVAS_W + x) * 4;
          let inside;
          if (data) inside = data[i + 3] > 60;
          else {
            const nx = (x - CANVAS_W / 2) / (CANVAS_W * 0.42), ny = (y - CANVAS_H / 2) / (CANVAS_H * 0.46);
            inside = nx * nx + ny * ny < 1;
          }
          if (inside) maskIdx.push(i);
        }
      }
    };
    if (img.complete && img.naturalWidth) build();
    else { maskIdx = []; img.addEventListener('load', build, { once: true }); }
  }

  function toCanvas(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (CANVAS_W / r.width), y: (e.clientY - r.top) * (CANVAS_H / r.height) };
  }

  function carveAt(x, y) {
    cctx.globalCompositeOperation = 'destination-out';
    const g = cctx.createRadialGradient(x, y, BRUSH * 0.35, x, y, BRUSH);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    cctx.fillStyle = g;
    cctx.beginPath(); cctx.arc(x, y, BRUSH, 0, Math.PI * 2); cctx.fill();
    cctx.globalCompositeOperation = 'source-over';
    dirty = true;
  }

  function stroke(p) {
    if (folkAudioPlaying || finished) return;
    if (last) {
      const dx = p.x - last.x, dy = p.y - last.y;
      const dist = Math.hypot(dx, dy);
      const steps = Math.max(1, Math.ceil(dist / (BRUSH / 3)));
      for (let i = 1; i <= steps; i++) {
        if (folkAudioPlaying || finished) break;
        carveAt(last.x + (dx * i) / steps, last.y + (dy * i) / steps);
      }
    } else {
      carveAt(p.x, p.y);
    }
    last = p;
    measure(); // Check checkpoints immediately so fast drags cannot skip 25/50/75%
  }

  function juice(e) {
    const t = performance.now();
    if (t - lastSound > 75) {
      lastSound = t;
      AudioFX.play('chisel');
      const r = root.getBoundingClientRect();
      UI.burst(root, e.clientX - r.left, e.clientY - r.top, 3, 'chip');
      strokes += 1;
      if (strokes % 9 === 0) { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
    }
  }

  function onDown(e) {
    if (finished || folkAudioPlaying || voicePlaying || UI.isBlocked()) return;
    e.preventDefault();
    drawing = true;
    activePointerId = e.pointerId;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    last = null;
    stroke(toCanvas(e));
    juice(e);
  }

  function onMove(e) {
    if (!drawing || finished || folkAudioPlaying || voicePlaying) return;
    e.preventDefault();
    stroke(toCanvas(e));
    juice(e);
  }

  function onUp() { drawing = false; last = null; }

  function measure() {
    if (!dirty || finished || folkAudioPlaying || voicePlaying || !maskIdx || !maskIdx.length) return;
    dirty = false;
    const data = cctx.getImageData(0, 0, CANVAS_W, CANVAS_H).data;
    let cleared = 0;
    for (let k = 0; k < maskIdx.length; k++) if (data[maskIdx[k] + 3] < 70) cleared++;
    const pct = cleared / maskIdx.length;
    const rawShown = Math.min(100, Math.floor((pct / WIN_PCT) * 100));

    // Clamp progress at the current stage's 25% ceiling until audio finishes
    const nextCap = (folkStage + 1) * 25;
    const shown = Math.min(rawShown, nextCap);

    pctEl.textContent = 'Carving ' + shown + '%';
    fillEl.style.width = shown + '%';

    if (pct >= WIN_PCT || shown >= 100) {
      reveal();
      return;
    }

    const stage = shown >= 75 ? 3 : shown >= 50 ? 2 : shown >= 25 ? 1 : 0;
    if (stage > folkStage) {
      setFolk(stage);
    }
  }

  function setFolk(i, onAudioEnd) {
    folkStage = i;
    const entry = CONTENT.folklore[i];
    folkEl.classList.remove('fade-in'); void folkEl.offsetWidth; folkEl.classList.add('fade-in');
    folkEl.textContent = entry.text;
    if (i > 0) AudioFX.play('chime');

    setChiselLocked(true);
    playVoice(entry.audio, () => {
      setChiselLocked(false);
      if (onAudioEnd) onAudioEnd();
    }, true, entry.audioClip);
  }

  function reveal() {
    finished = true;
    drawing = false;
    clearInterval(chiselTimer);
    pctEl.textContent = 'Carving 100%';
    fillEl.style.width = '100%';
    canvas.classList.add('cleared');
    wrap.classList.add('revealed');

    const c = UI.centerIn(wrap, root);
    UI.burst(root, c.x, c.y, 26, 'sparkle');
    AudioFX.play('victory');

    setFolk(4, () => {
      if (hintEl) hintEl.textContent = 'The spirit of Moyang Harimau Berantai is free!';
      if (root) {
        timers.push(setTimeout(() => opts.onComplete(), 800));
      }
    });
  }

  function unmount() {
    stopVoice();
    (timers || []).forEach(clearTimeout);
    timers = [];
    clearInterval(chiselTimer);
    if (raf) cancelAnimationFrame(raf);
    if (root) root.remove();
    root = null;
  }

  function simulatePlayCards() {
    const cards = Array.from(root.querySelectorAll('.mem-card'));
    const keyMap = {};
    cards.forEach(c => {
      const k = c.dataset.key;
      if (!keyMap[k]) keyMap[k] = [];
      keyMap[k].push(c);
    });
    const keys = Object.keys(keyMap);
    if (keys.length >= 2) {
      flip(keyMap[keys[0]][0]);
      setTimeout(() => {
        flip(keyMap[keys[0]][1]);
        setTimeout(() => {
          flip(keyMap[keys[1]][0]);
        }, 450);
      }, 200);
    }
  }

  function simulateCarve() {
    startChisel();
    for (let y = 140; y < 530; y += 10) {
      for (let x = 110; x < 265; x += 10) {
        carveAt(x, y);
      }
    }
    measure();
    const c = UI.centerIn(wrap, root);
    UI.burst(root, c.x, c.y, 14, 'chip');
  }

  return { mount, unmount, startChisel, simulatePlayCards, simulateCarve };
})();
