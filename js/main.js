/* =========================================================================
   MAIN: screen router, title, map hub, HUD, act flow, museum, portal.
   Mini-games live in js/games/ and follow this contract:
     window.Games[n] = { mount(container, { onComplete }), unmount() }
   ========================================================================= */
(function () {
  const $ = (id) => document.getElementById(id);
  let currentView = 'title-screen';
  let activeGame = null;
  let museumTab = 'history';
  let museumOpenId = null;
  let museumCarvingKey = null; // selected carving inside the Carving Motifs gallery
  // play() rejects with AbortError when pause() interrupts it (e.g. the rotate notice); that is not a failure.
  const isAbort = (e) => !!e && e.name === 'AbortError';

  /* ============================ Router ============================ */
  function showView(id) {
    document.querySelectorAll('.view').forEach((v) => {
      if (v.id !== id) { v.classList.add('hidden'); v.classList.remove('shown'); }
    });
    const v = $(id);
    v.classList.remove('hidden');
    void v.offsetWidth; // restart the fade-in transition
    v.classList.add('shown');
    currentView = id;

    if (id !== 'title-screen') {
      const tv = $('bg-video');
      if (tv && !tv.paused) tv.pause();
      AudioFX.stopMusic();
    } else {
      AudioFX.startMusic('title');
    }
    if (id !== 'cutscene-screen') {
      const cv = $('cutscene-video');
      if (cv && !cv.paused) cv.pause();
    }
    updateHud();
  }

  function updateHud() {
    $('hud').classList.toggle('hidden', currentView === 'title-screen' || currentView === 'cutscene-screen');
    $('btn-map').classList.toggle('hidden', currentView !== 'game-stage-screen');
    const n = State.nextAct();
    $('quest-text').textContent = n ? CONTENT.quests[n] : CONTENT.quests.done;
  }

  /* ============================ Cutscenes ============================ */
  let glUpscaler = null;
  function getCutsceneUpscaler(video, canvas) {
    if (glUpscaler !== null) return glUpscaler;
    if (!canvas) { glUpscaler = false; return false; }
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true });
    if (!gl) { glUpscaler = false; return false; }

    const vsSrc = `
      attribute vec2 aPos;
      varying vec2 vUv;
      uniform vec2 uScale;
      void main() {
        gl_Position = vec4(aPos, 0.0, 1.0);
        vec2 uv = (aPos * 0.5) * uScale + 0.5;
        vUv = vec2(uv.x, 1.0 - uv.y);
      }
    `;
    // Contrast-Adaptive Sharpening (AMD FidelityFX CAS) + local contrast enhancement
    const fsSrc = `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D uTex;
      uniform vec2 uTexel;
      void main() {
        vec3 c = texture2D(uTex, vUv).rgb;
        vec3 n = texture2D(uTex, vUv + vec2(0.0, -uTexel.y)).rgb;
        vec3 s = texture2D(uTex, vUv + vec2(0.0,  uTexel.y)).rgb;
        vec3 w = texture2D(uTex, vUv + vec2(-uTexel.x, 0.0)).rgb;
        vec3 e = texture2D(uTex, vUv + vec2( uTexel.x, 0.0)).rgb;

        vec3 mn = min(min(min(n, s), min(w, e)), c);
        vec3 mx = max(max(max(n, s), max(w, e)), c);
        vec3 amp = clamp(min(mn, 1.0 - mx) / max(mx, vec3(0.0001)), 0.0, 1.0);
        vec3 weight = -sqrt(amp) * 0.16;
        vec3 color = clamp((c + (n + s + w + e) * weight) / (1.0 + 4.0 * weight), 0.0, 1.0);

        // Subtle S-curve contrast and saturation boost for crisp lines
        color = clamp((color - 0.5) * 1.04 + 0.5, 0.0, 1.0);
        gl_FragColor = vec4(color, 1.0);
      }
    `;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) { glUpscaler = false; return false; }

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { glUpscaler = false; return false; }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const uScale = gl.getUniformLocation(prog, 'uScale');
    const uTexel = gl.getUniformLocation(prog, 'uTexel');

    glUpscaler = {
      draw() {
        const vw = video.videoWidth || 1280;
        const vh = video.videoHeight || 720;
        if (video.readyState < 2) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        const cw = Math.round(window.innerWidth * dpr);
        const ch = Math.round(window.innerHeight * dpr);
        if (canvas.width !== cw || canvas.height !== ch) {
          canvas.width = cw;
          canvas.height = ch;
          gl.viewport(0, 0, cw, ch);
        }
        const vidAspect = vw / vh;
        const canAspect = cw / ch;
        const sx = canAspect > vidAspect ? 1.0 : canAspect / vidAspect;
        const sy = canAspect > vidAspect ? vidAspect / canAspect : 1.0;
        gl.uniform2f(uScale, sx, sy);
        gl.uniform2f(uTexel, 1.0 / vw, 1.0 / vh);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    };
    return glUpscaler;
  }

  // Subtitle timing (seconds). Captions for one video are spread between
  // SUB_LEAD and (duration - SUB_TAIL), weighted by caption length.
  const SUB_LEAD = 0.5;  // first caption appears as the video fades in
  const SUB_TAIL = 0.4;  // last caption stays up through the video's fade-out
  const SUB_GAP = 0.3;   // blank beat between captions so each change reads clearly
  const SUB_MIN_WEIGHT = 24; // short lines ("WHAT!? For me?…") still stay up long enough to read

  function subtitleIndexAt(cues, t, duration) {
    const start = SUB_LEAD;
    const end = duration - SUB_TAIL;
    if (!cues || !cues.length || t < start || t >= end) return -1;
    const weight = (c) => Math.max(c.length, SUB_MIN_WEIGHT);
    const total = cues.reduce((sum, c) => sum + weight(c), 0);
    let slotEnd = start;
    for (let i = 0; i < cues.length; i++) {
      slotEnd += (end - start) * (weight(cues[i]) / total);
      if (t < slotEnd) {
        const isLast = i === cues.length - 1;
        return !isLast && t >= slotEnd - SUB_GAP ? -1 : i;
      }
    }
    return -1;
  }

  function playCutscenes(sources, onDone, opts) {
    // Keep each video paired with its subtitle cues (opts.subtitles[i] belongs to sources[i])
    const subs = (opts && opts.subtitles) || [];
    const list = [];
    const cueList = [];
    (Array.isArray(sources) ? sources : []).forEach((src, i) => {
      if (!src) return;
      list.push(src);
      cueList.push(Array.isArray(subs[i]) ? subs[i] : null);
    });
    if (!list.length) {
      if (onDone) onDone();
      return;
    }

    const video = $('cutscene-video');
    const canvas = $('cutscene-canvas');
    const skipBtn = $('btn-skip-cutscene');
    const subEl = $('cutscene-subtitle');
    const screenEl = $('cutscene-screen');
    if (!video) {
      if (onDone) onDone();
      return;
    }

    // Fetch every clip + narration of this sequence now (first clip first), so the
    // next video is already in memory when the current one ends.
    const audioConfigs = (opts && opts.audio) ? opts.audio : [];
    list.forEach((entry, i) => {
      Preload.media(Array.isArray(entry) ? entry[0] : entry, true);
      if (audioConfigs[i]) Preload.media(audioConfigs[i].file, true);
    });

    // Spinner only if a clip is genuinely slow to start (no flash on fast loads).
    let loadingTimer = 0;
    const setLoading = (on) => {
      clearTimeout(loadingTimer);
      if (!screenEl) return;
      if (on) loadingTimer = setTimeout(() => screenEl.classList.add('loading'), 350);
      else screenEl.classList.remove('loading');
    };

    let curCue = -1;
    const setCue = (cueIdx) => {
      if (!subEl || cueIdx === curCue) return;
      curCue = cueIdx;
      const cues = cueList[idx];
      if (cueIdx < 0 || !cues) {
        subEl.classList.remove('show'); // keep the text while it fades out
        return;
      }
      subEl.textContent = cues[cueIdx];
      void subEl.offsetWidth; // let the fade-in run even when the element was hidden
      subEl.classList.add('show');
    };
    const clearSubtitle = () => {
      curCue = -1;
      if (!subEl) return;
      subEl.classList.remove('show');
      subEl.textContent = '';
    };
    // Bottom shade behind the subtitles, kept on for the whole video to avoid flicker
    const setSubtitleShade = (on) => {
      if (screenEl) screenEl.classList.toggle('subtitles-on', !!on);
    };

    const upscaler = getCutsceneUpscaler(video, canvas);
    const displayEl = upscaler && canvas ? canvas : video;
    const keepLastFrame = !!(opts && opts.keepLastFrame);
    AudioFX.setAmbience(null);
    showView('cutscene-screen');

    let idx = 0;
    let altIdx = 0;
    let finished = false;
    let rafId = 0;
    let currentVoiceover = null;
    let voiceStarted = false; // narration waits for the clip's first frame so they stay in sync

    // Portrait phone: hold the video + narration behind the rotate notice, resume once sideways.
    let heldByRotate = false;
    let voiceWasPlaying = false;
    const holdForRotate = (blocked) => {
      if (finished) return;
      if (blocked && !heldByRotate) {
        heldByRotate = true;
        voiceWasPlaying = !!currentVoiceover && !currentVoiceover.paused;
        video.pause();
        if (currentVoiceover) currentVoiceover.pause();
      } else if (!blocked && heldByRotate) {
        heldByRotate = false;
        video.play().catch(() => {});
        if (voiceWasPlaying && currentVoiceover && !State.data.muted) currentVoiceover.play().catch(() => {});
      }
    };
    const handleRotate = (e) => holdForRotate(e.detail.blocked);
    window.addEventListener('display:blocked', handleRotate);

    const renderLoop = () => {
      if (finished) return;
      if (upscaler && !video.paused && !video.ended) {
        try { upscaler.draw(); } catch (e) { /* ignore */ }
      }
      rafId = requestAnimationFrame(renderLoop);
    };
    if (upscaler) rafId = requestAnimationFrame(renderLoop);

    const cleanup = () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('display:blocked', handleRotate);
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', handleEnded);
      video.removeEventListener('error', handleError);
      if (skipBtn) skipBtn.onclick = null;
      clearSubtitle();
      setSubtitleShade(false);
      setLoading(false);

      // BULLETPROOF STOP: Kills the audio completely when you click skip      
      if (currentVoiceover) {
        currentVoiceover.pause();
        currentVoiceover.currentTime = 0;
        currentVoiceover.removeAttribute('src');
        currentVoiceover = null;
      }

    };

    const finish = () => {
      if (finished) return;
      finished = true;
      if (upscaler && keepLastFrame) {
        try { upscaler.draw(); } catch (e) { /* ignore */ }
      }
      cleanup();
      if (keepLastFrame) {
        displayEl.classList.remove('fade-out');
        displayEl.classList.add('fade-in');
        video.pause();
        if (skipBtn) skipBtn.classList.add('hidden');
      } else {
        displayEl.classList.remove('fade-in', 'fade-out');
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
      if (onDone) onDone();
    };

    if (skipBtn) skipBtn.classList.remove('hidden');

    const handlePlaying = () => {
      if (finished) return;
      setLoading(false);
      if (currentVoiceover && !voiceStarted) {
        voiceStarted = true;
        if (!State.data.muted) {
          currentVoiceover.play().catch((e) => console.log('Voiceover blocked by browser:', e));
        }
      }
      if (upscaler) {
        try { upscaler.draw(); } catch (e) { /* ignore */ }
      }
      requestAnimationFrame(() => {
        displayEl.classList.remove('fade-out');
        displayEl.classList.add('fade-in');
      });
    };

    const handleTimeUpdate = () => {
      if (finished || !video.duration || !isFinite(video.duration)) return;
      setCue(subtitleIndexAt(cueList[idx], video.currentTime, video.duration));
      if (keepLastFrame && idx === list.length - 1) return;
      if (video.duration - video.currentTime <= 0.8) {
        displayEl.classList.add('fade-out');
      }
    };

    const playCurrent = () => {
      if (finished) return;
      if (idx >= list.length) {
        finish();
        return;
      }

      // BULLETPROOF STOP: Kill any orphaned audio from the previous video
      if (currentVoiceover) {
        currentVoiceover.pause();
        currentVoiceover.currentTime = 0;
        currentVoiceover.removeAttribute('src');
        currentVoiceover = null;
      }

      // Reset to transparent immediately before loading the next video so it fades in slowly
      displayEl.style.transition = 'none';
      displayEl.classList.remove('fade-in', 'fade-out');
      void displayEl.offsetWidth;
      displayEl.style.transition = '';
      clearSubtitle();
      setSubtitleShade(cueList[idx]);

      // Always keep cutscenes muted (audio will be added separately later)
      video.muted = true;

      // Narration for this clip (opts.audio[idx]); it starts in handlePlaying.
      voiceStarted = false;
      if (audioConfigs[idx]) {
        const config = audioConfigs[idx];
        currentVoiceover = (window.AudioFX && AudioFX.getNarrationEl)
          ? AudioFX.getNarrationEl()
          : new Audio();
        currentVoiceover.pause();
        currentVoiceover.src = Preload.src(config.file);
        currentVoiceover.currentTime = 0;
        currentVoiceover.preload = 'auto';
        // Stretch the narration to fit the clip length
        currentVoiceover.playbackRate = config.original / config.target;
        currentVoiceover.preservesPitch = true;
        currentVoiceover.muted = !!State.data.muted;
      }

      const entry = list[idx];
      const url = Array.isArray(entry) ? entry[altIdx] : entry;
      video.src = Preload.src(url); // in-memory copy when preloaded, else streams
      video.load();
      setLoading(true);
      const p = video.play();
      if (p && typeof p.catch === 'function') {
        p.catch((e) => { if (!isAbort(e)) handleError(); });
      }
      // Started while the phone is upright (rare: a video ended or failed right as it turned)
      if (window.Display && Display.isBlocked()) {
        heldByRotate = false;
        holdForRotate(true);
      }
    };

    const handleEnded = () => {
      idx += 1;
      altIdx = 0;
      playCurrent();
    };

    const handleError = () => {
      const entry = list[idx];
      if (Array.isArray(entry) && altIdx + 1 < entry.length) {
        altIdx += 1;
        playCurrent();
        return;
      }
      idx += 1;
      altIdx = 0;
      playCurrent();
    };

    video.addEventListener('playing', handlePlaying);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', handleEnded);
    video.addEventListener('error', handleError);
    if (skipBtn) {
      skipBtn.onclick = () => {
        AudioFX.play('click');
        finish();
      };
    }

    playCurrent();
  }

  /* ============================ Title ============================ */
  function initTitle() {
    const video = $('bg-video');
    const src = $('bg-video-src');
    const startBtn = $('btn-start-invisible');
    const skipBtn = $('btn-skip-intro');
    let revealed = false;
    // Title theme: plays right away if the browser allows sound, otherwise from the
    // first click / tap / key press (browser autoplay rule; see AudioFX.startMusic).
    AudioFX.startMusic('title');

    const reveal = () => {
      if (revealed) return;
      revealed = true;
      startBtn.classList.remove('hidden');
      skipBtn.classList.add('hidden');
      startBtn.focus({ preventScroll: true });
    };
    const fallback = () => {
      if (revealed) return;
      revealed = true;
      skipBtn.classList.add('hidden');
      $('title-fallback').classList.remove('hidden');
    };

    video.addEventListener('ended', reveal);
    video.addEventListener('error', fallback);
    src.addEventListener('error', fallback);

    const p = video.play();
    if (p && typeof p.catch === 'function') p.catch((e) => { if (!isAbort(e)) fallback(); });

    // Opened on an upright phone: keep the intro paused behind the rotate notice so the
    // player still sees it once they turn the phone sideways.
    let heldByRotate = false;
    const holdForRotate = (blocked) => {
      if (blocked && !heldByRotate && currentView === 'title-screen' && !video.paused && !video.ended) {
        heldByRotate = true;
        video.pause();
      } else if (!blocked && heldByRotate) {
        heldByRotate = false;
        if (currentView === 'title-screen') video.play().catch((e) => { if (!isAbort(e)) reveal(); });
      }
    };
    window.addEventListener('display:blocked', (e) => holdForRotate(e.detail.blocked));
    if (window.Display && Display.isBlocked()) holdForRotate(true);

    setTimeout(() => { if (!revealed) skipBtn.classList.remove('hidden'); }, 1200);
    skipBtn.addEventListener('click', () => {
      if (video.duration && isFinite(video.duration)) {
        video.currentTime = Math.max(0, video.duration - 0.05);
        if (video.paused) video.play().catch(reveal);
      } else {
        reveal();
      }
      setTimeout(reveal, 600); // safety net if 'ended' never fires
    });

    startBtn.addEventListener('click', onStartPressed);
    $('btn-enter').addEventListener('click', onStartPressed);
    $('btn-continue').addEventListener('click', () => { AudioFX.play('click'); continueJourney(); });
    $('btn-newgame').addEventListener('click', () => { AudioFX.play('click'); restartJourney(); });
  }

  function onStartPressed() {
    AudioFX.unlock();
    AudioFX.play('chime');
    // DEBUG ?unlock=all / ?unlock=sites: keep the unlocked save and go straight to the map
    // (a new journey would wipe it).
    const unlock = new URLSearchParams(location.search).get('unlock');
    if (unlock === 'all' || unlock === 'sites') { continueJourney(); return; }
    beginNewJourney();
  }

  function beginNewJourney() {
    State.reset();
    const openingVideos = (window.ASSETS && ASSETS.cutscenes && ASSETS.cutscenes.opening) || [];
    const openingSubs = (CONTENT.cutsceneSubtitles && CONTENT.cutsceneSubtitles.opening) || [];
    playCutscenes(openingVideos, () => {
      State.data.seenPrologue = true;
      State.save();
      goMap();
      Dialogue.start(CONTENT.dialogues.prologue, () => {
        updateHud();
        UI.toast('Tap the glowing Mangrove Swamp marker to begin.');
      });
    }, { subtitles: openingSubs, audio: OPENING_AUDIO });
  }

  // Narration per cutscene clip; original/target seconds set the playback speed.
  const OPENING_AUDIO = [
    { file: 'assets/audio/opening_video/opening_video1.mp3', original: 16, target: 12 },
    { file: 'assets/audio/opening_video/opening_video2.mp3', original: 11, target: 13 },
    { file: 'assets/audio/opening_video/opening_video3.mp3', original: 12, target: 10 }
  ];
  const ACT_END_AUDIO = {
    1: [{ file: 'assets/audio/actEnd/actEnd1.mp3', original: 10, target: 10 }],
    2: [{ file: 'assets/audio/actEnd/actEnd2.mp3', original: 10, target: 10 }],
    3: [{ file: 'assets/audio/actEnd/actEnd3.mp3', original: 7, target: 9 }],
    4: [{ file: 'assets/audio/actEnd/actEnd4.mp3', original: 10, target: 10 }]
  };

  function continueJourney() {
    closeModal('pause-modal');
    if (currentView === 'title-screen' || currentView === 'cutscene-screen') {
      goMap();
    }
    UI.toast(State.data.finished ? 'Welcome back! Your journey is complete.' : 'Welcome back, traveller. ' + CONTENT.quests[State.nextAct()] + '.');
  }

  /* ============================ Map ============================ */
  // deferReveal: a dialogue is about to play on the map, so newly unlocked
  // discovery sites lift their mist after it ends instead of behind it.
  function goMap(deferReveal) {
    unmountGame();
    showView('map-screen');
    updatePins();
    AudioFX.setAmbience(CONTENT.ambience.map);
    prefetchAct(State.nextAct()); // the player's next stop loads while they look at the map
    if (deferReveal !== true) revealNewSites();
  }

  function updatePins() {
    for (let n = 1; n <= 4; n++) {
      const pin = $('pin-act' + n);
      const badge = pin.querySelector('.pin-badge');
      pin.classList.remove('locked', 'active', 'completed');
      if (State.isCompleted(n)) {
        pin.classList.add('completed');
        badge.textContent = '✓';
      } else if (State.isUnlocked(n)) {
        pin.classList.add('active');
        badge.textContent = '';
      } else {
        pin.classList.add('locked');
        badge.textContent = '🔒';
      }
    }
    $('map-screen').classList.toggle('festival', !!State.data.finished);
    updateSitePins();
  }

  /* ============================ Discovery sites ============================ */
  // Side games hidden in the map's mist. Each one appears after its act and
  // restores its own Spirit Archive treasures. Pins are built from CONTENT.sites.
  const siteById = (id) => CONTENT.sites.find((s) => s.id === id);

  function buildSitePins() {
    const cover = document.querySelector('#map-screen .map-cover');
    CONTENT.sites.forEach((site) => {
      const pos = { left: site.pos.left + '%', top: site.pos.top + '%' };
      cover.appendChild(UI.el('div', { class: 'site-fog', id: 'fog-' + site.id, style: pos, 'aria-hidden': 'true' }));
      const pin = UI.el('button', { class: 'map-pin site-pin', id: 'pin-site-' + site.id, style: pos, onclick: () => trySite(site.id) }, [
        UI.el('span', { class: 'pin-glow' }),
        UI.el('span', { class: 'pin-marker' }),
        UI.el('span', { class: 'pin-badge' }),
        UI.el('span', { class: 'pin-label' })
      ]);
      cover.appendChild(pin);
    });
  }

  function updateSitePins() {
    CONTENT.sites.forEach((site) => {
      const pin = $('pin-site-' + site.id);
      const fog = $('fog-' + site.id);
      if (!pin) return;
      const open = State.isSiteUnlocked(site);
      // Until the reveal animation has played, an unlocked site still sits in its mist.
      const misted = !open || !State.isSiteSeen(site.id);
      pin.classList.toggle('misted', misted);
      pin.classList.toggle('active', !misted && !State.isSiteDone(site.id));
      pin.classList.toggle('completed', State.isSiteDone(site.id));
      pin.querySelector('.pin-marker').textContent = misted ? '?' : site.icon;
      pin.querySelector('.pin-badge').textContent = State.isSiteDone(site.id) ? '✓' : '';
      pin.querySelector('.pin-label').textContent = misted ? 'Hidden in the mist' : site.name;
      pin.setAttribute('aria-label', misted ? 'A place hidden in the mist' : site.name + ': ' + site.game);
      fog.classList.toggle('lifted', !misted);
    });
  }

  // Lift the mist over every site that has just been unlocked, one after another.
  const revealPending = new Set();
  function revealNewSites() {
    const fresh = CONTENT.sites.filter((s) => State.isSiteUnlocked(s) && !State.isSiteSeen(s.id) && !revealPending.has(s.id));
    fresh.forEach((site, i) => {
      revealPending.add(site.id);
      setTimeout(() => {
        revealPending.delete(site.id);
        if (currentView !== 'map-screen') return; // tried again on the next visit to the map
        State.markSiteSeen(site.id);
        const pin = $('pin-site-' + site.id);
        pin.classList.add('revealing');
        pin.addEventListener('animationend', () => pin.classList.remove('revealing'), { once: true });
        updateSitePins();
        AudioFX.play('chime');
        UI.toast('The mist lifts… New place discovered: ' + site.name + '!', 3600);
      }, 600 + i * 2400);
    });
  }

  function trySite(id) {
    if (Dialogue.isOpen() || UI.isBlocked()) return;
    const site = siteById(id);
    const pin = $('pin-site-' + id);
    if (!State.isSiteUnlocked(site)) {
      AudioFX.play('wrong');
      UI.toast('The mist still hides this place. Finish ' + CONTENT.actNames[site.afterAct] + ' first.');
      pin.classList.remove('shake'); void pin.offsetWidth; pin.classList.add('shake');
      pin.addEventListener('animationend', () => pin.classList.remove('shake'), { once: true });
      return;
    }
    AudioFX.play('click');
    launchSiteGame(site);
  }

  function launchSiteGame(site) {
    const game = window.Games && window.Games[site.id];
    if (!game) { UI.toast('This place is not open yet.'); return; }
    // Site art and voice lines, including nested groups (carvings, objects, voice).
    const files = [];
    Object.values((ASSETS.sites && ASSETS.sites[site.id]) || {}).forEach((x) => {
      if (typeof x === 'string') files.push(x);
      else if (Array.isArray(x)) files.push(...x);
      else if (x) files.push(...Object.values(x));
    });
    Preload.assets(files, true);
    mountGame(game, site.ambience, (stats) => completeSite(site, stats), site.intro);
  }

  function completeSite(site, stats) {
    const firstTime = !State.isSiteDone(site.id);
    State.completeSite(site.id);
    const r = site.reward;
    const showReward = () => {
      AudioFX.play('victory');
      UI.result({
        kicker: site.name + ' · ' + site.game,
        title: r.title,
        text: r.text + (r.statsText ? ' ' + r.statsText(stats || {}) : ''),
        images: r.images,
        button: 'Return to Map',
        onClose: () => {
          goMap(true);
          if (firstTime && site.outro) Dialogue.start(site.outro, revealNewSites);
          else revealNewSites();
        }
      });
    };
    // Arrival words play over the cutscene's last frame (or over the game if there is none).
    const arrive = () => (site.arrival ? Dialogue.start(site.arrival, showReward) : showReward());
    if (site.cutscene) {
      unmountGame();
      playCutscenes([site.cutscene], arrive, { keepLastFrame: true, subtitles: [site.cutsceneSubtitles || null], audio: [site.cutsceneAudio || null] });
    } else {
      arrive();
    }
  }

  function tryAct(n) {
    if (Dialogue.isOpen() || UI.isBlocked()) return;
    const pin = $('pin-act' + n);
    if (!State.isUnlocked(n)) {
      AudioFX.play('wrong');
      UI.toast(CONTENT.lockedMessage(n));
      pin.classList.remove('shake'); void pin.offsetWidth; pin.classList.add('shake');
      pin.addEventListener('animationend', () => pin.classList.remove('shake'), { once: true });
      return;
    }
    AudioFX.play('click');
    prefetchAct(n, true);
    const intro = CONTENT.dialogues['act' + n];
    if (SCENE_INTRO_ACTS.includes(n)) {
      launchMiniGame(n, intro);
    } else {
      Dialogue.start(intro, () => launchMiniGame(n));
    }
  }

  /* ============================ Acts ============================ */
  // Acts whose intro dialogue plays inside the game scene (Swamp / Hut / Carver / Ceremonial Fire).
  const SCENE_INTRO_ACTS = [1, 2, 3, 4];

  function launchMiniGame(n, intro) {
    const game = window.Games && window.Games[n];
    if (!game) { UI.toast('This act is not available yet.'); return; }
    prefetchAct(n, true);
    mountGame(game, CONTENT.ambience[n], () => completeAct(n), intro);
  }

  // Shared by the acts and the discovery sites.
  function mountGame(game, ambience, onComplete, intro) {
    unmountGame();
    showView('game-stage-screen');
    const host = $('game-container-inner');
    host.innerHTML = '';
    activeGame = game;
    AudioFX.setAmbience(ambience);
    game.mount(host, { onComplete: onComplete });
    if (window.Display && Display.updateHudClear) requestAnimationFrame(Display.updateHudClear);
    // Moyang speaks over the scene; the games ignore input while a dialogue is open.
    if (intro) Dialogue.start(intro);
  }

  /* ============================ Preloading ============================ */
  const dialogueAudio = (...keys) => keys
    .flatMap((k) => CONTENT.dialogues[k] || [])
    .map((line) => line.audio);

  // Opening cutscenes + prologue: fetched while the title video plays.
  function prefetchOpening() {
    const cs = ASSETS.cutscenes.opening;
    Preload.assets([
      cs[0], OPENING_AUDIO[0].file,
      cs[1], OPENING_AUDIO[1].file,
      cs[2], OPENING_AUDIO[2].file,
      ASSETS.moyang.speak, ASSETS.moyang.stand, ASSETS.map.image,
      ...dialogueAudio('prologue')
    ]);
  }

  // Everything act n needs, in the order the player meets it: scene, intro voice,
  // game art, then the ending cutscene and outro.
  function prefetchAct(n, urgent) {
    if (!n || !ASSETS['act' + n]) return;
    const a = ASSETS['act' + n];
    const list = [];
    if (n === 1) list.push(a.bg, a.video, ...dialogueAudio('act1'), ...a.leaves, ...a.wood);
    if (n === 2) list.push(a.bg, a.video, ...dialogueAudio('act2'), a.tempok, a.sungu, ...dialogueAudio('act2_switch'));
    if (n === 3) {
      list.push(a.table, ...dialogueAudio('act3'), a.cardBack, ...Object.values(a.cards));
      Object.values(CONTENT.cards).forEach((c) => list.push(c.audio));
      list.push(a.carving, ...dialogueAudio('act3_chisel'), ...CONTENT.folklore.map((f) => f.audio));
      Object.values(CONTENT.cards).forEach((c) => list.push(c.realImg));
    }
    if (n === 4) list.push(a.bg, ...a.videos, ...dialogueAudio('act4'), ...a.tuntung, a.music);
    const end = ASSETS.cutscenes.actEnd[n];
    if (end) list.push(end[0]);
    if (ACT_END_AUDIO[n]) list.push(ACT_END_AUDIO[n][0].file);
    list.push(...dialogueAudio(n === 4 ? 'ending' : 'act' + n + '_outro'));
    list.push(...((CONTENT.rewards[n] && CONTENT.rewards[n].images) || []));
    Preload.assets(list, urgent);
  }

  function unmountGame() {
    if (activeGame) {
      try { activeGame.unmount(); } catch (e) { console.error(e); }
      activeGame = null;
    }
    const host = $('game-container-inner');
    if (host) host.innerHTML = '';
  }

  function completeAct(n) {
    const firstTime = !State.isCompleted(n);
    State.completeAct(n);
    updateHud();
    const r = CONTENT.rewards[n];
    const endCutscene = window.ASSETS && ASSETS.cutscenes && ASSETS.cutscenes.actEnd && ASSETS.cutscenes.actEnd[n];
    const endSubs = CONTENT.cutsceneSubtitles && CONTENT.cutsceneSubtitles.actEnd && CONTENT.cutsceneSubtitles.actEnd[n];

    const actEndAudio = ACT_END_AUDIO;

    const returnToMapAndOutro = () => {
      const outroPlays = firstTime || n === 4;
      goMap(outroPlays);
      if (!outroPlays) return;
      const outro = n === 4 ? CONTENT.dialogues.ending : CONTENT.dialogues['act' + n + '_outro'];
      Dialogue.start(outro, () => {
        if (n === 4) {
          openPortal();
        } else {
          UI.toast('New location unlocked: ' + CONTENT.actNames[n + 1]);
        }
        // Discovery sites lift their mist once the toast has had a moment.
        setTimeout(revealNewSites, n === 4 ? 0 : 2400);
      });
    };

    const showReward = () => {
      AudioFX.play('victory');
      UI.result({
        kicker: CONTENT.actTitles[n],
        title: r.title,
        text: r.text,
        images: r.images,
        button: n === 4 ? 'Celebrate' : 'Return to Map',
        onClose: () => {
          // For Act IV (final game), play act4_end cutscene after clicking Celebrate, fade out slowly, then go back to the map
          if (n === 4 && endCutscene) {
            unmountGame();
            playCutscenes([endCutscene], returnToMapAndOutro, { keepLastFrame: false, subtitles: [endSubs], audio: actEndAudio[n] });
          } else {
            returnToMapAndOutro();
          }
        }
      });
    };

    if (n !== 4 && endCutscene) {
      unmountGame();
      playCutscenes([endCutscene], showReward, { keepLastFrame: true, subtitles: [endSubs], audio: actEndAudio[n] });    
    } else {
      showReward();
    }
  }

  /* ============================ Museum ============================ */
  function isMuseumUnlocked(item) {
    if (item.site) return State.isSiteDone(item.site);
    return item.act === 0 || State.isCompleted(item.act);
  }

  // Where a treasure comes from, for the Archive card subtitle and the locked hint.
  function museumSourceLabel(item, open) {
    if (item.site) {
      const site = siteById(item.site);
      const name = State.isSiteUnlocked(site) ? site.name : 'A place in the mist';
      return open ? site.name : 'Locked · ' + name;
    }
    if (item.act === 0) return 'Prologue';
    return open ? CONTENT.actNames[item.act] : 'Locked · ' + CONTENT.actNames[item.act];
  }

  function museumLockedHint(item) {
    if (item.site) {
      const site = siteById(item.site);
      return State.isSiteUnlocked(site)
        ? 'Play ' + site.game + ' at ' + site.name + ' to restore this treasure.'
        : 'This treasure lies in the mist. Finish ' + CONTENT.actNames[site.afterAct] + ' to find where it hides.';
    }
    return 'Complete ' + CONTENT.actNames[item.act] + ' to restore this treasure.';
  }

  function openArchive() {
    AudioFX.play('click');
    museumOpenId = null;
    museumCarvingKey = null;
    renderMuseum();
    showModal('archive-modal');
  }

  function renderMuseum() {
    const grid = $('museum-grid');
    const detail = $('museum-detail');
    const items = CONTENT.museum;
    const unlocked = items.filter(isMuseumUnlocked).length;
    $('archive-progress').textContent = unlocked + ' of ' + items.length + ' treasures restored' +
      (State.data.finished ? ' · 🏅 Complete Collection' : '');

    document.querySelectorAll('.museum-tabs .tab').forEach((b) =>
      b.classList.toggle('active', b.dataset.tab === museumTab));
    // Tabs only matter once a treasure is open; hide them on the grid.
    document.querySelector('#archive-modal .museum-tabs').classList.toggle('hidden', !museumOpenId || isBook(items.find((i) => i.id === museumOpenId)));

    if (museumOpenId) {
      grid.classList.add('hidden');
      detail.classList.remove('hidden');
      renderMuseumDetail(items.find((i) => i.id === museumOpenId));
      return;
    }
    detail.classList.add('hidden');
    grid.classList.remove('hidden');
    grid.innerHTML = '';
    items.forEach((item) => {
      const open = isMuseumUnlocked(item);
      const card = UI.el('button', {
        class: 'museum-card' + (open ? '' : ' locked'),
        'aria-label': open ? item.name : 'Locked treasure',
        onclick: () => {
          if (!open) {
            AudioFX.play('wrong');
            UI.toast(museumLockedHint(item), 3400);
            return;
          }
          AudioFX.play('flip');
          museumOpenId = item.id;
          renderMuseum();
        }
      }, [
        UI.el('div', { class: 'museum-thumb' }, [UI.el('img', { src: item.img, alt: '', loading: 'lazy' })]),
        UI.el('div', { class: 'museum-name', text: open ? item.name : '???' }),
        UI.el('div', { class: 'museum-act' + (item.site ? ' from-site' : ''), text: museumSourceLabel(item, open) })
      ]);
      grid.appendChild(card);
    });
  }

  function scrollMuseumTop() {
    const sc = document.querySelector('#archive-modal .modal-scroll-inner');
    if (sc) sc.scrollTop = 0;
  }

  // An Archive entry shown as an open book: Carving Motifs (the Act III cards)
  // or any entry with its own `book` of pages ({ key, name, img, realImg, story }).
  const isBook = (item) => !!item && (item.gallery || item.book);
  function bookPages(item) {
    if (item.book) return item.book;
    return Object.keys(CONTENT.cards).map((k) => {
      const c = CONTENT.cards[k];
      return { key: k, name: c.realName || c.name, img: ASSETS.act3.cards[k], realImg: c.realImg, story: c.story || c.note };
    });
  }

  // Step to the previous (-1) or next (+1) page of the open book, wrapping around.
  function stepCarving(dir) {
    const item = CONTENT.museum.find((i) => i.id === museumOpenId);
    if (!isBook(item)) return;
    const keys = bookPages(item).map((p) => p.key);
    const i = keys.indexOf(museumCarvingKey);
    if (i < 0) return;
    AudioFX.play('flip');
    museumCarvingKey = keys[(i + dir + keys.length) % keys.length];
    renderMuseum();
  }

  // Index of pages on the left, the chosen page on the right with back / forth buttons.
  function renderCarvingBook(item) {
    const detail = $('museum-detail');
    const pages = bookPages(item);
    const keys = pages.map((p) => p.key);
    if (!keys.includes(museumCarvingKey)) museumCarvingKey = keys[0];
    const key = museumCarvingKey;
    const page = pages[keys.indexOf(key)];
    const what = item.book ? 'page' : 'carving';
    const back = UI.el('button', { class: 'btn-ghost btn-small', text: '← All treasures', onclick: () => { AudioFX.play('click'); museumOpenId = null; museumCarvingKey = null; renderMuseum(); } });

    const index = UI.el('div', { class: 'book-index' }, pages.map((p) => UI.el('button', {
      class: 'book-thumb' + (p.key === key ? ' active' : ''),
      'aria-label': p.name,
      'aria-pressed': p.key === key ? 'true' : 'false',
      onclick: () => { if (p.key === key) return; AudioFX.play('flip'); museumCarvingKey = p.key; renderMuseum(); }
    }, [
      UI.el('img', { src: p.img, alt: '' }),
      UI.el('span', { text: p.name })
    ])));
    const left = UI.el('div', { class: 'book-page book-left' }, [
      UI.el('h3', { class: 'book-title', text: item.name }),
      UI.el('p', { class: 'book-hint', text: item.book ? 'Choose a page to read' : 'Choose a carving to read its story' }),
      UI.el('div', { class: 'book-rule' }),
      index,
      UI.el('p', { class: 'book-folio', text: 'The Spirit Archive' })
    ]);

    const figs = [UI.el('figure', {}, [
      UI.el('img', { src: page.img, alt: page.name + ' illustration' }),
      UI.el('figcaption', { text: 'Illustration' })
    ])];
    if (page.realImg) figs.push(UI.el('figure', {}, [
      UI.el('img', { src: page.realImg, alt: 'Photo: ' + page.name }),
      UI.el('figcaption', { text: item.book ? 'At the Mah Meri Cultural Village' : 'Real carving' })
    ]));
    const right = UI.el('div', { class: 'book-page book-right' }, [
      UI.el('h3', { class: 'book-entry-title', text: page.name }),
      UI.el('div', { class: 'book-rule' }),
      UI.el('div', { class: 'book-figs' }, figs),
      UI.el('p', { class: 'book-story', text: page.story }),
      UI.el('div', { class: 'book-nav' }, [
        UI.el('button', { class: 'book-nav-btn', 'aria-label': 'Previous ' + what, text: '‹', onclick: () => stepCarving(-1) }),
        UI.el('span', { class: 'book-count', text: (keys.indexOf(key) + 1) + ' / ' + keys.length }),
        UI.el('button', { class: 'book-nav-btn', 'aria-label': 'Next ' + what, text: '›', onclick: () => stepCarving(1) })
      ])
    ]);

    detail.appendChild(back);
    detail.appendChild(UI.el('div', { class: 'carving-book' }, [left, right]));
  }

  function renderMuseumDetail(item) {
    const detail = $('museum-detail');
    detail.innerHTML = '';
    if (isBook(item)) { renderCarvingBook(item); return; }
    const text = museumTab === 'history' ? item.history : item.myth;
    const back = UI.el('button', { class: 'btn-ghost btn-small', text: '← All treasures', onclick: () => { AudioFX.play('click'); museumOpenId = null; museumCarvingKey = null; renderMuseum(); } });
    const textChildren = [
      UI.el('div', { class: 'museum-tag', text: museumTab === 'history' ? 'Real History' : 'Ancestral Myth' }),
      UI.el('h3', { text: item.name }),
      UI.el('p', { text: text })
    ];
    if (item.video) {
      textChildren.push(UI.el('button', {
        class: 'btn-wood btn-small museum-watch-btn',
        text: '▶ Click to Watch Video',
        onclick: () => openMuseumVideo(item)
      }));
    }
    // With a real photo, show the 2D art and the photo side by side (same layout as single carvings).
    const imgCol = item.realImg
      ? UI.el('div', { class: 'museum-detail-img carving-detail-imgs' + (item.stackImgs ? ' stacked' : '') }, [
          UI.el('figure', { class: 'carving-fig' }, [
            UI.el('img', { src: item.img, alt: item.name + ' illustration' }),
            UI.el('figcaption', { text: '2D illustration' })
          ]),
          UI.el('figure', { class: 'carving-fig' }, [
            // Credit kept as a hover tooltip only (CC BY photos still need attribution somewhere).
            UI.el('img', { src: item.realImg, alt: item.realCaption || ('Real photo of ' + item.name), title: item.realCredit ? item.realCredit.text : null, loading: 'lazy' }),
            UI.el('figcaption', { text: item.realCaption || 'Real photo' })
          ])
        ])
      : UI.el('div', { class: 'museum-detail-img' }, [UI.el('img', { src: item.img, alt: item.name })]);
    const wrap = UI.el('div', { class: 'museum-detail-body' + (item.realImg ? ' carving-detail-body' : '') }, [
      imgCol,
      UI.el('div', { class: 'museum-detail-text' }, textChildren)
    ]);
    detail.appendChild(back);
    detail.appendChild(wrap);
  }

  function switchMuseumTab(tab) {
    if (tab === museumTab) return;
    AudioFX.play('click');
    museumTab = tab;
    renderMuseum();
  }

  /* ============================ Portal ============================ */
  function openPortal() {
    AudioFX.play('click');
    const badge = $('portal-badge');
    if (State.data.finished) {
      badge.className = 'portal-badge earned';
      badge.textContent = '🏅 Complete Collection: Guardian of the Threads. Thank you for restoring the Hari Moyang crafts!';
    } else {
      badge.className = 'portal-badge';
      badge.textContent = '🔒 Finish the Spirit Dance (Act IV) to earn the Complete Collection badge. The links below are open to everyone.';
    }
    const cards = $('portal-cards');
    cards.innerHTML = '';
    CONTENT.portal.forEach((c) => {
      cards.appendChild(UI.el('div', { class: 'cta-card' }, [
        UI.el('div', { class: 'cta-icon', text: c.icon }),
        UI.el('h4', { text: c.title }),
        UI.el('p', { text: c.text }),
        UI.el('a', { class: 'btn-wood btn-small', href: c.url, target: '_blank', rel: 'noopener noreferrer', text: c.cta + ' ↗' })
      ]));
    });
    showModal('portal-modal');
  }

  function openMuseumVideo(item) {
    AudioFX.play('click');
    const modal = $('museum-video-modal');
    const player = $('museum-video-player');
    const title = $('museum-video-title');
    if (!modal || !player || !item || !item.video) return;
    if (title) title.textContent = item.name;
    AudioFX.setAmbience(null);
    player.src = item.video;
    player.muted = false; // the global Sound toggle (AudioFX) silences it while muted
    player.currentTime = 0;
    showModal('museum-video-modal');
    const p = player.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }

  function stopMuseumVideo() {
    const player = $('museum-video-player');
    if (player) {
      player.pause();
      player.removeAttribute('src');
      player.load();
    }
    if (currentView === 'map-screen') {
      AudioFX.setAmbience(CONTENT.ambience.map);
    }
  }

  /* ============================ Modals ============================ */
  function showModal(id) {
    $(id).classList.remove('hidden');
    const close = $(id).querySelector('.modal-close');
    if (close) setTimeout(() => close.focus(), 30);
  }
  function closeModal(id) {
    $(id).classList.add('hidden');
    if (id === 'museum-video-modal' || id === 'archive-modal') {
      stopMuseumVideo();
    }
  }

  /* ============================ Pause / Reset ============================ */
  function openPauseMenu() {
    AudioFX.play('click');
    showModal('pause-modal');
    const contBtn = $('btn-continue');
    if (contBtn) setTimeout(() => contBtn.focus(), 30);
  }

  function restartJourney() {
    Dialogue.cancel();
    $('result-overlay').classList.add('hidden');
    document.querySelectorAll('.modal').forEach((m) => m.classList.add('hidden'));
    beginNewJourney();
  }

  /* ============================ Sound toggle ============================ */
  function renderAudioBtn() {
    const muted = State.data.muted;
    $('audio-icon').textContent = muted ? '🔇' : '🔊';
    $('audio-label').textContent = muted ? 'Muted' : 'Sound';
  }

  function toggleAudio() {
    AudioFX.unlock();
    State.data.muted = !State.data.muted;
    State.save();
    AudioFX.setMuted(State.data.muted);
    renderAudioBtn();
    if (!State.data.muted) AudioFX.play('click');
  }

  /* ============================ Dev shortcuts ============================ */
  // ?screen=map | act1..act4 | museum | portal  (handy for testing)
  function devShortcut() {
    const s = new URLSearchParams(location.search).get('screen');
    if (!s) return false;
    const tv = $('bg-video'); if (tv) tv.pause();
    if (s === 'title') { showView('title-screen'); return true; }
    if (s === 'dialogue') { goMap(); Dialogue.start(CONTENT.dialogues.prologue); return true; }
    if (s === 'map') { goMap(); return true; }
    if (s === 'act1_play') {
      launchMiniGame(1);
      setTimeout(() => { if (window.Games && window.Games[1] && window.Games[1].simulatePlay) window.Games[1].simulatePlay(); }, 250);
      return true;
    }
    if (s === 'act2_play') {
      launchMiniGame(2);
      setTimeout(() => { if (window.Games && window.Games[2] && window.Games[2].simulatePlay) window.Games[2].simulatePlay(); }, 250);
      return true;
    }
    if (s === 'act3_cards_play') {
      launchMiniGame(3);
      setTimeout(() => { if (window.Games && window.Games[3] && window.Games[3].simulatePlayCards) window.Games[3].simulatePlayCards(); }, 250);
      return true;
    }
    if (s === 'act3_chisel_play') {
      launchMiniGame(3);
      setTimeout(() => { if (window.Games && window.Games[3] && window.Games[3].simulateCarve) window.Games[3].simulateCarve(); }, 250);
      return true;
    }
    if (s === 'act4_rhythm_play') {
      launchMiniGame(4);
      setTimeout(() => { if (window.Games && window.Games[4] && window.Games[4].simulatePlay) window.Games[4].simulatePlay(); }, 250);
      return true;
    }
    if (s === 'act3_chisel') {
      launchMiniGame(3);
      if (window.Games && window.Games[3] && window.Games[3].startChisel) window.Games[3].startChisel();
      return true;
    }
    const m = /^act([1-4])$/.exec(s);
    if (m) { launchMiniGame(Number(m[1])); return true; }
    // ?screen=site_johor opens a discovery-site game; ?screen=site_johor_play also auto-pilots it.
    const sm = /^site_([a-z]+)(_play)?$/.exec(s);
    if (sm && siteById(sm[1])) {
      launchSiteGame(siteById(sm[1]));
      if (sm[2]) setTimeout(() => { const g = window.Games[sm[1]]; if (g && g.simulatePlay) g.simulatePlay(); }, 250);
      return true;
    }
    if (s === 'museum') { goMap(); openArchive(); return true; }
    if (s === 'museum_myths') { goMap(); openArchive(); switchMuseumTab('myths'); return true; }
    if (s === 'portal') { goMap(); openPortal(); return true; }
    return false;
  }

  /* ============================ Boot ============================ */
  document.addEventListener('DOMContentLoaded', () => {
    State.load();
    // DEBUG: ?unlock=all marks every act complete and unlocks the whole archive (saved to localStorage).
    const unlock = new URLSearchParams(location.search).get('unlock');
    if (unlock === 'all' || unlock === 'sites') {
      State.data.seenPrologue = true;
      for (let n = 1; n <= 4; n++) State.completeAct(n);
    }
    // DEBUG: ?unlock=sites also finishes every discovery site.
    if (unlock === 'sites') CONTENT.sites.forEach((s) => State.completeSite(s.id));
    buildSitePins();
    // Sound always starts ON when the website opens; muting only lasts for the current visit.
    State.data.muted = false;
    State.save();
    AudioFX.setMuted(false);
    renderAudioBtn();
    initTitle();

    // Start background downloads once the title video has enough data to play on its
    // own (so it never competes with them), or after 3 s at the latest.
    let warmed = false;
    const warmUp = () => {
      if (warmed) return;
      warmed = true;
      if (State.data.seenPrologue) { prefetchAct(State.nextAct()); prefetchOpening(); }
      else { prefetchOpening(); prefetchAct(1); }
    };
    const tv = $('bg-video');
    if (tv) tv.addEventListener('canplaythrough', warmUp, { once: true });
    setTimeout(warmUp, 3000);

    for (let n = 1; n <= 4; n++) $('pin-act' + n).addEventListener('click', () => tryAct(n));

    $('btn-map').addEventListener('click', () => { AudioFX.play('click'); Dialogue.cancel(); goMap(); });
    $('btn-archive').addEventListener('click', openArchive);
    $('btn-support').addEventListener('click', openPortal);
    $('btn-audio-toggle').addEventListener('click', toggleAudio);
    $('btn-reset').addEventListener('click', openPauseMenu);

    document.querySelectorAll('[data-close]').forEach((b) =>
      b.addEventListener('click', () => { AudioFX.play('click'); closeModal(b.dataset.close); }));
    document.querySelectorAll('.modal').forEach((m) =>
      m.addEventListener('click', (e) => { if (e.target === m) closeModal(m.id); }));
    document.querySelectorAll('.museum-tabs .tab').forEach((b) =>
      b.addEventListener('click', () => switchMuseumTab(b.dataset.tab)));

    // The first interaction unlocks audio (browser autoplay rules). Touch screens only grant
    // permission on pointerup/touchend (not pointerdown), so keep listening to all of these
    // until sound is actually running, then stop.
    const unlockEvents = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
    const unlockAudio = () => {
      AudioFX.unlock();
      if (AudioFX.ready()) unlockEvents.forEach((ev) => window.removeEventListener(ev, unlockAudio, true));
    };
    unlockEvents.forEach((ev) => window.addEventListener(ev, unlockAudio, true));

    window.addEventListener('keydown', (e) => {
      // Left/right arrows flip through carvings while one is open in the Spirit Archive.
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && museumCarvingKey &&
          !$('archive-modal').classList.contains('hidden')) {
        e.preventDefault();
        stepCarving(e.key === 'ArrowLeft' ? -1 : 1);
        return;
      }
      if (e.key === 'Escape') {
        const open = Array.from(document.querySelectorAll('.modal')).filter((m) => !m.classList.contains('hidden'));
        if (open.length) { closeModal(open[open.length - 1].id); return; }
        if (currentView !== 'title-screen' && currentView !== 'cutscene-screen') {
          openPauseMenu();
          return;
        }
      }
      if (Dialogue.isOpen() && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        Dialogue.next();
      }
    });

    updatePins();
    devShortcut();
  });

  // Exposed for debugging in the browser console
  window.App = { goMap, launchMiniGame, completeAct, openArchive, openPortal, showView };
})();
