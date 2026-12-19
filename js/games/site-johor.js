/* =========================================================================
   DISCOVERY SITE: Batin's Jetty · "Escape from Johor"
   Sail the elders' sea road from Johor Lama to Pulau Carey in one unbroken
   voyage of six stretches. Steer the sampan up and down; dodge rocks and
   pirate boats; gather coconuts. After each stretch the sea calms for a few
   seconds, a village appears on the shore and a banner tells what the museum
   boards say about that stop (CONTENT.johorJourney). A small route map in the
   corner follows the boat the whole way. Nothing pauses the voyage except the
   start card and Moyang's arrival words.
   Drawn on a canvas in a fixed 1600 x 900 space, scaled to the 16:9 stage.
   ========================================================================= */
window.Games = window.Games || {};
window.Games.johor = (function () {
  const W = 1600, H = 900;
  const COAST_Y = 742;                 // top of the coastline band
  const SEA_TOP = 160;                 // highest the boat (and hazards) can go
  const SEA_BOTTOM = COAST_Y - 62;     // lowest
  const PLAYER_X = 300;
  const LANTERNS = 3;
  const STEER_SPEED = 900;             // px/s when steering with the keyboard
  const HARBOUR = 6;                   // seconds of calm water at each stop
  const BANNER_MS = 10000;             // how long a stop's story stays up while Moyang narrates it
  const SINK = 2.2;                    // seconds before a lost stretch restarts
  // The painted coastline strip: which band of the picture to use (fractions of its
  // height), where its surf line sits inside that band, the tile width, and a soft top edge.
  const COAST = { top: 0.17, bottom: 0.8, surf: 0.245, tileW: 1100, fade: 30 };
  // The painted village: drawn this wide, its centre this far below the surf line.
  const VILLAGE = { w: 600, dy: 34 };

  // One entry per stretch of sea: seconds of sailing, scroll speed (px/s),
  // seconds between rocks / pirate boats / coconut bundles ([min, max]).
  const LEGS = [
    { dur: 15, speed: 300, rock: [1.25, 1.9], pirate: null,       nut: [1.9, 2.8] },
    { dur: 15, speed: 320, rock: [1.15, 1.8], pirate: [5.0, 7.0], nut: [2.0, 3.0] },
    { dur: 16, speed: 340, rock: [1.05, 1.6], pirate: [4.0, 6.0], nut: [2.0, 3.0] },
    { dur: 16, speed: 360, rock: [0.95, 1.5], pirate: [3.4, 5.0], nut: [2.2, 3.2] },
    { dur: 17, speed: 380, rock: [0.85, 1.4], pirate: [2.8, 4.2], nut: [2.2, 3.2] },
    { dur: 12, speed: 320, rock: [1.4, 2.2],  pirate: null,       nut: [1.6, 2.4] }  // calm waters home
  ];

  // The sea road on route_map.svg (same 1000 x 640 viewBox), one path per stretch.
  const ROUTE = [
    'M903 492 Q930 510 926 540 Q920 600 860 600 Q790 600 760 605 Q715 590 690 540 Q650 470 560 420',
    'M560 420 Q510 385 455 360',
    'M455 360 Q405 340 360 318',
    'M360 318 Q320 290 284 258',
    'M284 258 Q240 225 192 196',
    'M192 196 Q150 160 112 108'
  ];
  const SVGNS = 'http://www.w3.org/2000/svg';

  let root, opts, canvas, ctx, raf, lastT, timers, ro;
  let art, hud, card, banner, bannerTimer, mini;
  let mode, phase, phaseT, leg, legT, worldX, speed, lanterns, invuln, shake, coconuts, legNuts;
  let player, targetY, keys, objects, wake, spawn, warnings, villages, autopilot, t, finalDockWx;
  let voice = null, voicePlaying = false, voicePaused = false;

  // Moyang narrates each coastal stop as the sampan passes its village.
  function speak(src) {
    hush();
    if (!src || (window.State && State.data.muted)) return;
    const a = (window.AudioFX && AudioFX.getNarrationEl) ? AudioFX.getNarrationEl() : new Audio();
    a.pause();
    a.src = window.Preload ? Preload.src(src) : src;
    a.currentTime = 0;
    a.playbackRate = 1;
    a.muted = false;
    voice = a;
    voicePlaying = true;
    voicePaused = false;
    const done = () => { if (voice === a) voicePlaying = false; };
    a.onended = done;
    a.onerror = done;
    const p = a.play();
    if (p && p.catch) p.catch(done);
  }

  function hush() {
    voicePlaying = false;
    voicePaused = false;
    if (!voice) return;
    voice.onended = null;
    voice.onerror = null;
    voice.pause();
    voice.removeAttribute('src');
    voice.load();
    voice = null;
  }

  /* ------------------------------ setup ------------------------------ */
  function mount(host, o) {
    opts = o;
    timers = [];
    keys = { up: false, down: false };
    autopilot = false;
    coconuts = 0;
    villages = [];
    finalDockWx = null;
    worldX = 0;
    t = 0;

    root = UI.el('div', { class: 'stage site-johor' });
    canvas = UI.el('canvas', { class: 'johor-canvas', 'aria-label': 'The Straits of Malacca. Steer the sampan up and down.' });
    root.appendChild(canvas);
    ctx = canvas.getContext('2d');

    const A = ASSETS.sites.johor;
    art = {};
    ['sampan', 'pirate', 'rocks', 'coconuts', 'village', 'sea', 'coast'].forEach((k) => {
      if (!A[k]) return;
      art[k] = new Image();
      art[k].src = A[k];
    });
    // The painted sea and coastline become seamless scrolling tiles once loaded.
    art.sea.onload = () => { art.seaTile = mirrorTile(art.sea, 0, 1, W, COAST_Y + 60, 0); };
    art.coast.onload = () => { art.coastTile = mirrorTile(art.coast, COAST.top, COAST.bottom, COAST.tileW, 0, COAST.fade); };

    buildHud();
    buildMiniMap(A.routeMap);
    buildBanner();
    buildCard(A.routeMap);
    host.appendChild(root);

    canvas.addEventListener('pointermove', onPointer);
    canvas.addEventListener('pointerdown', onPointer);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    ro = new ResizeObserver(fitCanvas);
    ro.observe(root);
    fitCanvas();

    leg = 0;
    player = { y: (SEA_TOP + SEA_BOTTOM) / 2, vy: 0 };
    resetLeg();
    mode = 'card';
    lastT = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function buildHud() {
    hud = {};
    hud.legLabel = UI.el('div', { class: 'johor-leg' });
    hud.lanterns = UI.el('div', { class: 'johor-lanterns', 'aria-label': 'Spirit lanterns left' });
    hud.nuts = UI.el('div', { class: 'johor-nuts', text: '🥥 0' });
    hud.fill = UI.el('span');
    hud.boat = UI.el('div', { class: 'johor-track-boat', text: '⛵' });
    hud.from = UI.el('span', { class: 'johor-track-end' });
    hud.to = UI.el('span', { class: 'johor-track-end' });
    const track = UI.el('div', { class: 'johor-track' }, [UI.el('div', { class: 'johor-track-bar' }, [hud.fill, hud.boat])]);
    root.appendChild(UI.el('div', { class: 'johor-hud' }, [
      UI.el('div', { class: 'johor-hud-row' }, [hud.legLabel, UI.el('div', { class: 'johor-hud-stats' }, [hud.lanterns, hud.nuts])]),
      UI.el('div', { class: 'johor-track-row' }, [hud.from, track, hud.to])
    ]));
  }

  // Corner route map: sailed stretches solid, the current one drawn in as you go.
  function buildMiniMap(mapSrc) {
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', '0 0 1000 640');
    svg.setAttribute('class', 'johor-route-layer');
    mini = { paths: [], lens: [] };
    ROUTE.forEach((d) => {
      const p = document.createElementNS(SVGNS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('class', 'johor-route-done');
      svg.appendChild(p);
      mini.paths.push(p);
    });
    mini.boat = document.createElementNS(SVGNS, 'g');
    mini.boat.innerHTML = '<circle r="24" fill="#f3e3bf" stroke="#7b3a24" stroke-width="5"/><text y="10" text-anchor="middle" font-size="28">⛵</text>';
    svg.appendChild(mini.boat);
    mini.el = UI.el('div', { class: 'johor-minimap', 'aria-hidden': 'true' }, [
      UI.el('img', { src: mapSrc, alt: '', draggable: 'false' }), svg
    ]);
    root.appendChild(mini.el);
    // Lengths are only known once the SVG is in the page.
    requestAnimationFrame(() => {
      mini.paths.forEach((p, i) => {
        mini.lens[i] = p.getTotalLength();
        p.style.strokeDasharray = mini.lens[i];
        p.style.strokeDashoffset = mini.lens[i];
      });
      renderMiniMap();
    });
  }

  function renderMiniMap() {
    if (!mini || !mini.lens.length) return;
    const k = phase === 'harbour' || mode === 'done' ? 1 : Math.min(1, legT / LEGS[leg].dur);
    mini.paths.forEach((p, i) => {
      const done = i < leg ? 1 : (i === leg ? k : 0);
      p.style.strokeDashoffset = mini.lens[i] * (1 - done);
    });
    const p = mini.paths[leg];
    const pt = p.getPointAtLength(mini.lens[leg] * k);
    mini.boat.setAttribute('transform', 'translate(' + pt.x + ' ' + pt.y + ')');
  }

  function buildBanner() {
    banner = {};
    banner.kicker = UI.el('div', { class: 'johor-banner-kicker' });
    banner.title = UI.el('div', { class: 'johor-banner-title' });
    banner.text = UI.el('p', { class: 'johor-banner-text' });
    banner.el = UI.el('div', { class: 'johor-banner', role: 'status', 'aria-live': 'polite' }, [banner.kicker, banner.title, banner.text]);
    root.appendChild(banner.el);
  }

  function showBanner(kicker, title, text, warn) {
    banner.kicker.textContent = kicker;
    banner.title.textContent = title;
    banner.text.textContent = text || '';
    banner.el.classList.toggle('warn', !!warn);
    banner.el.classList.remove('show'); void banner.el.offsetWidth; banner.el.classList.add('show');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => banner.el && banner.el.classList.remove('show'), warn ? 2600 : BANNER_MS);
  }

  // Shown once, before the voyage: where it starts and how to steer.
  function buildCard(mapSrc) {
    const J = CONTENT.johorJourney;
    card = UI.el('div', { class: 'johor-card shown' }, [
      UI.el('div', { class: 'johor-map' }, [UI.el('img', { src: mapSrc, alt: 'Map of the old sea route from Johor Lama to Pulau Carey', draggable: 'false' })]),
      UI.el('div', { class: 'johor-card-body' }, [
        UI.el('div', { class: 'johor-card-kicker', text: 'The journey begins' }),
        UI.el('h3', { class: 'johor-card-title', text: J.start.name }),
        UI.el('p', { class: 'johor-card-text', text: J.start.text }),
        UI.el('div', { class: 'johor-card-how' }, [SiteKit.steps([
          ['↕️', 'Steer up and down: mouse, finger or ↑ ↓ keys'],
          ['🥥', 'Collect coconuts for the journey'],
          ['🪨', 'Dodge rocks and pirate boats'],
          ['🏮', 'Lose all 3 lanterns and the stretch restarts'],
          ['🏘️', 'Pass each village to hear the elders\' story']
        ])]),
        UI.el('button', { class: 'btn-wood johor-card-btn', text: 'Set sail ⛵', onclick: setSail })
      ])
    ]);
    root.appendChild(card);
  }

  function fitCanvas() {
    if (!root) return;
    const r = root.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(r.width * dpr));
    canvas.height = Math.max(1, Math.round(r.height * dpr));
  }

  /* ------------------------------ flow ------------------------------ */
  function resetLeg() {
    const L = LEGS[leg];
    legT = 0;
    phase = 'open';
    phaseT = 0;
    speed = L.speed;
    lanterns = LANTERNS;
    invuln = 1.2; // a moment of grace at the start of each stretch
    shake = 0;
    legNuts = 0;
    objects = [];
    warnings = [];
    wake = wake || [];
    targetY = player.y;
    spawn = { rock: 1.2, pirate: L.pirate ? rand(L.pirate[0] * 0.5, L.pirate[1] * 0.5) : Infinity, nut: 1.6 };
    renderHud();
  }

  function setSail() {
    if (UI.isBlocked() || mode !== 'card') return;
    AudioFX.play('click');
    AudioFX.play('splash');
    card.classList.add('hidden');
    mode = 'sail';
  }

  // End of a stretch: calm water, a village on the shore, the stop's story.
  function reachStop() {
    const J = CONTENT.johorJourney;
    const stop = J.stops[leg];
    const last = leg === LEGS.length - 1;
    phase = 'harbour';
    phaseT = 0;
    AudioFX.play('chime');
    const wx = worldX + W + 160;
    villages.push({ wx: wx, name: last ? 'Batin\'s Jetty' : stop.name });
    finalDockWx = last ? wx : null;
    showBanner(last ? 'Journey\'s end · Pulau Carey' : 'Stop ' + (leg + 1) + ' of ' + LEGS.length, stop.name, stop.text);
    speak(stop.audio);
    renderMiniMap();
  }

  function nextLeg() {
    if (leg === LEGS.length - 1) { finish(); return; }
    leg += 1;
    resetLeg();
    AudioFX.play('splash');
  }

  // All lanterns out: the family turns back and the stretch starts again on its own.
  function loseStretch() {
    hush();
    mode = 'sinking';
    phaseT = 0;
    coconuts -= legNuts; // the bundles from this stretch were lost overboard
    renderHud();
    const from = leg === 0 ? CONTENT.johorJourney.start.name : CONTENT.johorJourney.stops[leg - 1].name;
    showBanner('The lanterns went out', 'Back to ' + from, 'Moyang relights the spirit lanterns. Sail this stretch again.', true);
  }

  // The arrival (cutscene, Tok Batin's welcome, reward) is played by main.js.
  function finish() {
    mode = 'done';
    opts.onComplete({ coconuts: coconuts });
  }

  /* ------------------------------ input ------------------------------ */
  function onPointer(e) {
    if (mode !== 'sail' || (phase === 'harbour' && finalDockWx != null)) return;
    const r = canvas.getBoundingClientRect();
    targetY = clamp((e.clientY - r.top) / r.height * H, SEA_TOP, SEA_BOTTOM);
  }

  function onKey(e) {
    const down = e.type === 'keydown';
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { keys.up = down; if (mode === 'sail') e.preventDefault(); }
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { keys.down = down; if (mode === 'sail') e.preventDefault(); }
  }

  /* ------------------------------ loop ------------------------------ */
  function frame(now) {
    if (!root) return;
    const dt = Math.max(0, Math.min(0.05, (now - lastT) / 1000));
    lastT = now;
    // Freeze while Moyang talks, a modal is open or the phone is in portrait.
    const paused = UI.isBlocked() || document.hidden;
    if (paused && voice && !voice.paused) {
      voice.pause();
      voicePaused = true;
    } else if (!paused && voice && voicePaused) {
      voicePaused = false;
      if (!window.State || !State.data.muted) voice.play().catch(() => { voicePlaying = false; });
    }
    if (!paused) {
      t += dt;
      if (mode === 'sail') update(dt);
      else if (mode === 'sinking') sinking(dt);
      else if (mode === 'card') worldX += 60 * dt; // the sea keeps drifting behind the start card only
    }
    if (!root) return; // the voyage just ended and the game was closed
    draw();
    raf = requestAnimationFrame(frame);
  }

  function update(dt) {
    const L = LEGS[leg];
    if (phase === 'open') legT += dt;
    else phaseT += dt;

    // In harbour the boat eases to a gentle drift past intermediate villages,
    // and smoothly pulls up and comes to a complete stop at the final Pulau Carey dock.
    let docked = false;
    if (phase === 'harbour' && finalDockWx != null) {
      const dockScreenX = PLAYER_X + 220;
      const dist = (finalDockWx - worldX) - dockScreenX;
      if (dist <= 3) {
        worldX = finalDockWx - dockScreenX;
        speed = 0;
        docked = true;
      } else {
        const want = clamp(dist * 0.95, 22, L.speed * 0.85);
        speed += (want - speed) * Math.min(1, dt * 3.5);
        worldX = Math.min(finalDockWx - dockScreenX, worldX + speed * dt);
      }
      if (dist < 480) targetY = SEA_BOTTOM - 28; // glide gently toward the jetty edge
    } else {
      const want = phase === 'harbour' ? L.speed * 0.72 : L.speed;
      speed += (want - speed) * Math.min(1, dt * 2);
      worldX += speed * dt;
    }

    steer(dt, docked);

    // spawning stops for the last two seconds so the stretch ends in open water
    if (phase === 'open' && legT < L.dur - 2) {
      spawn.rock -= dt;
      spawn.pirate -= dt;
      spawn.nut -= dt;
      if (spawn.rock <= 0) { addRock(); spawn.rock = rand(L.rock[0], L.rock[1]); }
      if (spawn.pirate <= 0) { warnPirate(); spawn.pirate = rand(L.pirate[0], L.pirate[1]); }
      if (spawn.nut <= 0) { addNut(); spawn.nut = rand(L.nut[0], L.nut[1]); }
    }
    warnings = warnings.filter((w) => {
      w.t -= dt;
      if (w.t <= 0) { addPirate(w.y); return false; }
      return true;
    });

    moveObjects(dt);
    collide(dt);

    if (phase === 'open') renderProgress();
    renderMiniMap();
    if (lanterns <= 0) { loseStretch(); return; }
    if (phase === 'open' && legT >= L.dur) reachStop();
    else if (phase === 'harbour' && phaseT >= HARBOUR) {
      // On the final stop (Pulau Carey), let Moyang finish speaking before the arrival cutscene begins.
      const waitVoice = leg === LEGS.length - 1 && voicePlaying && phaseT < 11;
      if (!waitVoice) nextLeg();
    }
  }

  function steer(dt, docked) {
    if (!docked) {
      if (autopilot) targetY = autoTarget();
      if (keys.up) targetY = Math.max(SEA_TOP, targetY - STEER_SPEED * dt);
      if (keys.down) targetY = Math.min(SEA_BOTTOM, targetY + STEER_SPEED * dt);
    }
    const prevY = player.y;
    player.y += (targetY - player.y) * Math.min(1, dt * (docked ? 3 : 7));
    player.vy = docked ? 0 : (player.y - prevY) / Math.max(dt, 0.001);
  }

  function objectsHit(a, b) {
    return a.circles.some((ca) => b.circles.some((cb) => {
      const dx = (a.x + ca[0]) - (b.x + cb[0]);
      const dy = (a.y + ca[1]) - (b.y + cb[1]);
      const r = ca[2] + cb[2];
      return dx * dx + dy * dy < r * r;
    }));
  }

  function wreckPirate(p) {
    p.sunk = true;
    p.sinkT = 0;
    p.vx = -speed * 0.45; // lose oar momentum and drift back as it sinks
    AudioFX.play('crash');
    pop(p.x, p.y - 48, 'Pirate wrecked!', 'gold');
    const r = root.getBoundingClientRect();
    UI.burst(root, p.x / W * r.width, p.y / H * r.height, 10, 'chip');
  }

  function moveObjects(dt) {
    const rocks = objects.filter((o) => o.type === 'rock' && !o.gone);
    objects.forEach((o) => {
      if (o.type === 'pirate' && o.sunk) {
        o.sinkT += dt;
        o.x -= (speed + o.vx) * dt;
        o.y += 38 * dt;
        if (o.sinkT >= 1.15) o.gone = true;
        return;
      }
      o.x -= (speed + o.vx) * dt;
      if (o.type === 'pirate') {
        o.phase += dt * 1.6;
        // Look ahead for rocks and try to steer around them; if a pirate still hits one, it wrecks!
        let threat = null, bestDx = Infinity;
        for (let i = 0; i < rocks.length; i++) {
          const rk = rocks[i];
          const dx = o.x - rk.x; // positive when rock is ahead (to the left) of the pirate
          if (dx > -40 && dx < 380 && Math.abs(o.y - rk.y) < 125 && dx < bestDx) {
            bestDx = dx;
            threat = rk;
          }
        }
        if (threat) {
          // Steer toward whichever side of the rock has more open sea
          const spaceAbove = threat.y - SEA_TOP;
          const spaceBelow = SEA_BOTTOM - threat.y;
          let dir;
          if (Math.abs(o.y - threat.y) > 22) dir = o.y < threat.y ? -1 : 1;
          else dir = spaceAbove >= spaceBelow ? -1 : 1;
          // If dodging toward the edge would trap it, flip direction
          if (dir < 0 && threat.y - 120 < SEA_TOP && spaceBelow > spaceAbove) dir = 1;
          if (dir > 0 && threat.y + 120 > SEA_BOTTOM && spaceAbove > spaceBelow) dir = -1;
          o.y += dir * 115 * dt;
        } else {
          o.y += Math.sin(o.phase) * 38 * dt + Math.sign(player.y - o.y) * Math.min(Math.abs(player.y - o.y), 26 * dt);
        }
        o.y = clamp(o.y, SEA_TOP, SEA_BOTTOM);

        for (let i = 0; i < rocks.length; i++) {
          if (objectsHit(o, rocks[i])) {
            wreckPirate(o);
            break;
          }
        }
      } else if (o.type === 'nut') {
        o.phase += dt * 3;
      }
    });
    objects = objects.filter((o) => o.x > -260 && !o.gone);
    villages = villages.filter((v) => v.wx - worldX > -500);

    // wake behind the stern (stops once the boat slows to a halt at the dock)
    if (speed > 25 && Math.random() < dt * 30) wake.push({ x: PLAYER_X - 105, y: player.y + rand(-14, 14), life: 1 });
    wake.forEach((w) => { w.x -= speed * dt * 0.9; w.life -= dt * 1.1; });
    wake = wake.filter((w) => w.life > 0);
  }

  function collide(dt) {
    if (invuln > 0) invuln -= dt;
    if (shake > 0) shake -= dt;
    objects.forEach((o) => {
      if (o.gone || o.sunk || !hits(o)) return;
      if (o.type === 'nut') {
        o.gone = true;
        coconuts += 1;
        legNuts += 1;
        AudioFX.play('pop');
        pop(o.x, o.y - 30, '+1 coconut bundle', 'gold');
        renderHud();
      } else if (invuln <= 0) {
        crash(o);
      }
    });
  }

  function sinking(dt) {
    phaseT += dt;
    speed += (90 - speed) * Math.min(1, dt * 2);
    worldX += speed * dt;
    moveObjects(dt);
    if (phaseT >= SINK) {
      resetLeg();
      mode = 'sail';
      AudioFX.play('splash');
    }
  }

  function crash(o) {
    lanterns -= 1;
    invuln = 1.5;
    shake = 0.35;
    AudioFX.play('crash');
    pop(PLAYER_X, player.y - 50, o.type === 'pirate' ? 'Pirates! -1 lantern' : 'Rocks! -1 lantern', 'red');
    if (o.type === 'pirate') o.vx += 160; // it sweeps past after the bump
    renderHud();
  }

  // Each object is a few circles; the boat is three along its length.
  function hits(o) {
    const boat = [[-62, 0, 26], [0, 0, 30], [62, 0, 24]];
    return boat.some((b) => o.circles.some((c) => {
      const dx = (PLAYER_X + b[0]) - (o.x + c[0]);
      const dy = (player.y + b[1]) - (o.y + c[1]);
      const r = b[2] + c[2];
      return dx * dx + dy * dy < r * r;
    }));
  }

  /* ------------------------------ spawning ------------------------------ */
  function freeY(minGap) {
    // Pick a lane not right on top of something that has just spawned.
    for (let i = 0; i < 8; i++) {
      const y = rand(SEA_TOP + 10, SEA_BOTTOM - 10);
      if (!objects.some((o) => o.x > W - 120 && Math.abs(o.y - y) < minGap)) return y;
    }
    return rand(SEA_TOP, SEA_BOTTOM);
  }

  function addRock() {
    const s = rand(0.75, 1.05);
    objects.push({ type: 'rock', x: W + 120, y: freeY(150), vx: 0, s: s, circles: [[0, 0, 58 * s]] });
  }

  function warnPirate() {
    warnings.push({ y: clamp(player.y + rand(-160, 160), SEA_TOP, SEA_BOTTOM), t: 1.1 });
  }

  function addPirate(y) {
    objects.push({ type: 'pirate', x: W + 200, y: y, vx: 150 + leg * 25, phase: Math.random() * 6, circles: [[-95, 0, 34], [-20, 0, 40], [60, 0, 36]] });
  }

  function addNut() {
    objects.push({ type: 'nut', x: W + 80, y: freeY(110), vx: 0, phase: Math.random() * 6, circles: [[0, 0, 40]] });
  }

  /* ------------------------------ drawing ------------------------------ */
  function draw() {
    const k = canvas.width / W;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.save();
    if (shake > 0) ctx.translate(rand(-8, 8) * shake * 3, rand(-6, 6) * shake * 3);
    drawSea();
    drawCoast();
    villages.forEach(drawVillage);
    wake.forEach((w) => {
      ctx.globalAlpha = w.life * 0.45;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(w.x, w.y, 14 + (1 - w.life) * 22, 5 + (1 - w.life) * 6, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    objects.forEach(drawObject);
    drawPlayer();
    warnings.forEach(drawWarning);
    ctx.restore();
  }

  // A band of a picture (top..bottom as fractions of its height) scaled to tileW wide,
  // placed beside its own mirror image so it repeats sideways with no seam.
  function mirrorTile(img, top, bottom, tileW, tileH, fade) {
    const sy = img.naturalHeight * top;
    const sh = img.naturalHeight * (bottom - top);
    const h = tileH || Math.round(sh * tileW / img.naturalWidth);
    const c = document.createElement('canvas');
    c.width = tileW * 2;
    c.height = h;
    const g = c.getContext('2d');
    g.drawImage(img, 0, sy, img.naturalWidth, sh, 0, 0, tileW, h);
    g.save();
    g.translate(tileW * 2, 0);
    g.scale(-1, 1);
    g.drawImage(img, 0, sy, img.naturalWidth, sh, 0, 0, tileW, h);
    g.restore();
    if (fade) {
      const f = g.createLinearGradient(0, 0, 0, fade);
      f.addColorStop(0, 'rgba(0,0,0,1)');
      f.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = f;
      g.fillRect(0, 0, c.width, fade);
    }
    c.scale = tileW / img.naturalWidth; // picture px -> game px
    return c;
  }

  // Draw a repeating tile scrolled by `x`, from game height `y`.
  function drawTiled(tile, x, y) {
    const off = mod(x, tile.width);
    ctx.drawImage(tile, -off, y);
    if (tile.width - off < W) ctx.drawImage(tile, tile.width - off, y);
  }

  function drawSea() {
    if (art.seaTile) {
      drawTiled(art.seaTile, worldX, 0);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, COAST_Y);
      g.addColorStop(0, '#0d3f4d');
      g.addColorStop(0.55, '#16606a');
      g.addColorStop(1, '#2a8c87');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    // drifting cloud shadows
    ctx.fillStyle = 'rgba(4, 20, 26, 0.13)';
    for (let i = 0; i < 4; i++) {
      const x = mod(i * 520 - worldX * 0.25, W + 600) - 300;
      ctx.beginPath();
      ctx.ellipse(x, 120 + i * 140, 260, 70, -0.15, 0, Math.PI * 2);
      ctx.fill();
    }

    // painted ripples, two layers for depth
    ctx.lineCap = 'round';
    [[0.55, 46, 0.14, 2], [1, 30, 0.22, 2.6]].forEach(([par, n, a, lw]) => {
      ctx.lineWidth = lw;
      const tile = W + 200;
      for (let i = 0; i < n; i++) {
        const bx = hash(i * 7.1 + par) * tile;
        const y = 40 + hash(i * 3.3 + par * 9) * (COAST_Y - 70);
        const x = mod(bx - worldX * par, tile) - 100;
        const len = 18 + hash(i * 1.7) * 30;
        // fainter over the painted sea: it only adds movement there
        ctx.strokeStyle = 'rgba(214, 245, 238,' + (a + Math.sin(t * 2 + i) * 0.06) * (art.seaTile ? 0.55 : 1) + ')';
        ctx.beginPath();
        ctx.moveTo(x - len, y);
        ctx.quadraticCurveTo(x, y - 7, x + len, y);
        ctx.stroke();
      }
    });
  }

  const coastAt = (wx) => COAST_Y + Math.sin(wx * 0.004) * 14 + Math.sin(wx * 0.011 + 1.3) * 7;

  function drawCoast() {
    if (art.coastTile) {
      // the painted strip, lined up so its surf line sits on COAST_Y
      const surf = (COAST.surf - COAST.top) * art.coast.naturalHeight * art.coastTile.scale;
      drawTiled(art.coastTile, worldX, COAST_Y - surf);
      return;
    }
    // sand
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let sx = 0; sx <= W + 20; sx += 20) ctx.lineTo(sx, coastAt(worldX + sx));
    ctx.lineTo(W, H);
    ctx.closePath();
    const sand = ctx.createLinearGradient(0, COAST_Y - 20, 0, COAST_Y + 40);
    sand.addColorStop(0, '#e6d3a0');
    sand.addColorStop(1, '#c7ab70');
    ctx.fillStyle = sand;
    ctx.fill();

    // surf line
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 4;
    ctx.setLineDash([26, 14]);
    ctx.lineDashOffset = worldX * 0.6 + Math.sin(t * 2) * 6;
    ctx.beginPath();
    for (let sx = 0; sx <= W + 20; sx += 20) {
      const y = coastAt(worldX + sx) - 5 + Math.sin(t * 2.2 + sx * 0.02) * 2;
      if (sx === 0) ctx.moveTo(sx, y); else ctx.lineTo(sx, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // mangrove canopy: clusters every 70 world px, cleared where a village stands
    const step = 70;
    const first = Math.floor((worldX - 120) / step);
    const last = Math.ceil((worldX + W + 120) / step);
    for (let i = first; i <= last; i++) {
      const wx = i * step;
      if (villages.some((v) => Math.abs(v.wx - wx) < 230)) continue;
      const sx = wx - worldX;
      const base = coastAt(wx) + 46;
      const h1 = hash(i * 1.31), h2 = hash(i * 2.77), h3 = hash(i * 4.13);
      // roots
      ctx.strokeStyle = '#5a3d22';
      ctx.lineWidth = 3;
      for (let r = -1; r <= 1; r++) {
        ctx.beginPath();
        ctx.moveTo(sx + r * 14, base + 10);
        ctx.quadraticCurveTo(sx + r * 22, base - 6, sx + r * 8, base - 14);
        ctx.stroke();
      }
      // leaves
      const R = 34 + h1 * 22;
      blob(sx + (h2 - 0.5) * 30, base - 8 + h3 * 10, R, '#244d23');
      blob(sx - R * 0.45, base + 4, R * 0.75, '#2f6230');
      blob(sx + R * 0.5, base + 2, R * 0.7, '#2b5a2a');
      blob(sx - R * 0.15, base - R * 0.25, R * 0.55, '#3f7a37');
      blob(sx + R * 0.25, base - R * 0.35, R * 0.28, '#5e9a46');
    }
  }

  function blob(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // A shore village with a jetty and a name board, seen from above.
  function drawVillage(v) {
    const sx = v.wx - worldX;
    if (sx < -500 || sx > W + 500) return;
    const base = coastAt(v.wx);
    if (art.village && art.village.complete && art.village.naturalWidth) {
      drawSprite(art.village, sx, base + VILLAGE.dy, VILLAGE.w);
    } else {
      // jetty out over the water
      ctx.fillStyle = '#7a5532';
      ctx.strokeStyle = '#3b2410';
      ctx.lineWidth = 3;
      ctx.fillRect(sx - 18, base - 120, 36, 132);
      ctx.strokeRect(sx - 18, base - 120, 36, 132);
      ctx.strokeStyle = 'rgba(59, 36, 16, 0.6)';
      ctx.lineWidth = 2;
      for (let y = base - 110; y < base + 10; y += 14) { ctx.beginPath(); ctx.moveTo(sx - 18, y); ctx.lineTo(sx + 18, y); ctx.stroke(); }
      // stilt houses with thatched roofs
      [[-170, 52, 1], [-70, 66, 1.15], [110, 56, 1.05], [210, 70, 0.95]].forEach(([dx, dy, s]) => {
        const x = sx + dx, y = base + dy, w = 92 * s, h = 64 * s;
        ctx.fillStyle = '#8a5f36';
        ctx.fillRect(x - w / 2, y - h / 2, w, h);
        ctx.fillStyle = '#c9a25e';
        ctx.beginPath();
        ctx.moveTo(x - w / 2 - 8, y - h / 2 - 4);
        ctx.lineTo(x + w / 2 + 8, y - h / 2 - 4);
        ctx.lineTo(x + w / 2 + 8, y + h / 2 + 4);
        ctx.lineTo(x - w / 2 - 8, y + h / 2 + 4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#6b4a22';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x - w / 2 - 8, y);
        ctx.lineTo(x + w / 2 + 8, y);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(107, 74, 34, 0.5)';
        ctx.lineWidth = 1.5;
        for (let k = -w / 2; k < w / 2; k += 10) {
          ctx.beginPath(); ctx.moveTo(x + k, y - h / 2); ctx.lineTo(x + k + 6, y); ctx.stroke();
        }
      });
      // coconut palms
      [[-250, 40], [30, 96], [290, 44]].forEach(([dx, dy]) => {
        const x = sx + dx, y = base + dy;
        ctx.fillStyle = '#4f7a2a';
        for (let a = 0; a < 6; a++) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(a * Math.PI / 3 + 0.3);
          ctx.beginPath();
          ctx.ellipse(26, 0, 30, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        blob(x, y, 9, '#6b4a22');
      });
    }
    // name board at the end of the jetty
    ctx.save();
    ctx.font = 'bold 30px Georgia, serif';
    const tw = ctx.measureText(v.name).width;
    const bx = sx, by = base - 150;
    ctx.fillStyle = 'rgba(43, 26, 14, 0.92)';
    ctx.strokeStyle = '#e6c46a';
    ctx.lineWidth = 3;
    roundRect(bx - tw / 2 - 18, by - 26, tw + 36, 50, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f3e3bf';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(v.name, bx, by);
    ctx.restore();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawObject(o) {
    if (o.gone) return;
    if (o.type === 'rock') {
      drawSprite(art.rocks, o.x, o.y, 165 * o.s);
    } else if (o.type === 'pirate') {
      ctx.save();
      ctx.translate(o.x, o.y);
      if (o.sunk) {
        const k = clamp(1 - o.sinkT / 1.15, 0, 1);
        ctx.globalAlpha = k;
        ctx.rotate(o.sinkT * 0.65);
        ctx.scale(0.65 + 0.35 * k, 0.65 + 0.35 * k);
      } else {
        ctx.rotate(Math.sin(o.phase) * 0.06);
      }
      drawSprite(art.pirate, 0, 0, 330);
      ctx.restore();
    } else if (o.type === 'nut') {
      drawSprite(art.coconuts, o.x, o.y + Math.sin(o.phase) * 5, 104);
    }
  }

  function drawPlayer() {
    ctx.save();
    ctx.translate(PLAYER_X, player.y);
    ctx.rotate(clamp(player.vy * 0.0009, -0.3, 0.3));
    if (mode === 'sinking') ctx.globalAlpha = 0.35 + Math.abs(Math.sin(t * 8)) * 0.3;
    else if (invuln > 0 && Math.floor(invuln * 10) % 2 === 0) ctx.globalAlpha = 0.45;
    // a soft glow so the family's boat stands out on the water
    ctx.fillStyle = 'rgba(77, 243, 229, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 130, 56, 0, 0, Math.PI * 2);
    ctx.fill();
    drawSprite(art.sampan, 0, 0, 250);
    ctx.restore();
  }

  function drawWarning(w) {
    const a = 0.5 + Math.sin(t * 18) * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.4 + a * 0.6;
    ctx.fillStyle = '#b3261e';
    ctx.strokeStyle = '#f3e3bf';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(W - 30, w.y);
    ctx.lineTo(W - 80, w.y - 30);
    ctx.lineTo(W - 80, w.y + 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f3e3bf';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', W - 64, w.y + 12);
    ctx.restore();
  }

  // A picture centred on (x, y), `w` wide, its height from its own proportions.
  function drawSprite(img, x, y, w) {
    if (!img || !img.complete || !img.naturalWidth) return;
    const h = w * img.naturalHeight / img.naturalWidth;
    ctx.drawImage(img, x - w / 2, y - h / 2, w, h);
  }

  /* ------------------------------ HUD ------------------------------ */
  function renderHud() {
    const J = CONTENT.johorJourney;
    const from = leg === 0 ? J.start.name : J.stops[leg - 1].name;
    hud.legLabel.textContent = 'Stretch ' + (leg + 1) + ' of ' + LEGS.length;
    hud.from.textContent = from;
    hud.to.textContent = J.stops[leg].name;
    hud.lanterns.innerHTML = '';
    for (let i = 0; i < LANTERNS; i++) hud.lanterns.appendChild(UI.el('span', { class: 'johor-lantern' + (i < lanterns ? '' : ' out'), text: '🏮' }));
    hud.nuts.textContent = '🥥 ' + coconuts;
    renderProgress();
  }

  function renderProgress() {
    const k = Math.min(1, legT / LEGS[leg].dur) * 100;
    hud.fill.style.width = k + '%';
    hud.boat.style.left = k + '%';
  }

  // Floating text over the canvas, positioned in stage pixels.
  function pop(x, y, text, cls) {
    const r = root.getBoundingClientRect();
    UI.float(root, x / W * r.width, y / H * r.height, text, cls);
  }

  /* ------------------------------ helpers ------------------------------ */
  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

  // Autopilot for the dev shortcut (?screen=site_johor_play): steer toward the
  // lane furthest from the hazards ahead, and grab coconuts on the way.
  function autoTarget() {
    let best = player.y, bestScore = -Infinity;
    for (let y = SEA_TOP; y <= SEA_BOTTOM; y += 20) {
      let score = -Math.abs(y - player.y) * 0.15;
      objects.forEach((o) => {
        if (o.gone || o.sunk || o.x < PLAYER_X - 160 || o.x > PLAYER_X + 700) return;
        const d = Math.abs(o.y - y);
        if (o.type === 'nut') score += Math.max(0, 80 - d);
        else score -= Math.max(0, (o.type === 'pirate' ? 170 : 140) - d) * 4;
      });
      warnings.forEach((w) => { score -= Math.max(0, 150 - Math.abs(w.y - y)) * 2; });
      if (score > bestScore) { bestScore = score; best = y; }
    }
    return best;
  }

  function simulatePlay() {
    autopilot = true;
    const tick = () => {
      if (!root) return;
      if (!UI.isBlocked() && mode === 'card') setSail();
      timers.push(setTimeout(tick, 1000));
    };
    tick();
  }

  function unmount() {
    hush();
    cancelAnimationFrame(raf);
    (timers || []).forEach(clearTimeout);
    timers = [];
    clearTimeout(bannerTimer);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('keyup', onKey);
    if (ro) ro.disconnect();
    if (root) root.remove();
    root = null;
    mini = null;
    player = null;
    wake = null;
  }

  return { mount, unmount, simulatePlay };
})();
