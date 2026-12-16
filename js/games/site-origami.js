/* =========================================================================
   DISCOVERY SITE: Origami Pavilion · "8,888 Folds"
   Part 1: a fold pattern (arrows) flashes up, then hides; repeat it from
   memory (swipe, arrow keys or the arrow buttons) to fold a palm-leaf piece.
   Each piece flies onto the Mah Meri cone; the count climbs to 8,888, the
   record set by the Mah Meri Cultural Village in 2017.
   Part 2: guard a Bujam Berduri basket: tap away the spirits drifting in
   before they reach it (the thorns are said to keep them from the contents).
   Text lives in CONTENT.origami; art in ASSETS.sites.origami.
   ========================================================================= */
window.Games = window.Games || {};
window.Games.origami = (function () {
  const PIECES = 10;
  const TARGET = 8888;
  const ARROWS = { up: '↑', down: '↓', left: '←', right: '→' };
  const DIRS = Object.keys(ARROWS);
  const GUARD_SECONDS = 25;
  const RICE = 3;

  let root, opts, hud, banner, card, timers, raf, lastT;
  let work, seqRow, preview, pad, cone, coneLayer, guardLayer, basket, riceEl;
  let mode, piece, seq, pos, inputOn, folds, guardT, spawnT, spirits, rice, swipe;

  function mount(host, o) {
    opts = o;
    timers = [];
    const A = ASSETS.sites.origami;
    root = SiteKit.stage('site-origami', A.bg);
    hud = SiteKit.hud(root, '8,888 Folds');
    banner = SiteKit.banner(root);

    cone = UI.el('div', { class: 'ori-cone' }, [UI.el('img', { src: A.cone, alt: 'The Mah Meri cone', draggable: 'false' })]);
    coneLayer = UI.el('div', { class: 'ori-cone-layer' });
    cone.appendChild(coneLayer);
    root.appendChild(cone);

    preview = UI.el('img', { class: 'ori-preview', alt: '', draggable: 'false' });
    seqRow = UI.el('div', { class: 'ori-seq', 'aria-live': 'polite' });
    pad = UI.el('div', { class: 'ori-pad' }, DIRS.map((d) => UI.el('button', {
      class: 'ori-pad-btn ' + d, 'aria-label': 'Fold ' + d, text: ARROWS[d],
      onclick: () => input(d)
    })));
    work = UI.el('div', { class: 'ori-work' }, [preview, seqRow, pad]);
    root.appendChild(work);

    guardLayer = UI.el('div', { class: 'ori-guard hidden' });
    basket = UI.el('img', { class: 'ori-basket', src: A.basket, alt: 'Bujam Berduri, the thorny basket', draggable: 'false' });
    riceEl = UI.el('div', { class: 'ori-rice' });
    guardLayer.appendChild(basket);
    guardLayer.appendChild(riceEl);
    root.appendChild(guardLayer);

    card = SiteKit.card(root, {
      image: A.pieces[0],
      kicker: 'The Origami Pavilion',
      title: '8,888 Folds',
      text: CONTENT.origami.intro,
      how: [['👀', 'Watch the arrows, then they hide'], ['👆', 'Repeat them: swipe, arrow keys or buttons'], ['🦢', 'Fold ' + PIECES + ' pieces to fill the cone']],
      button: 'Start folding',
      onGo: startFolding
    });

    work.addEventListener('pointerdown', (e) => { swipe = { x: e.clientX, y: e.clientY }; });
    work.addEventListener('pointerup', onSwipe);
    window.addEventListener('keydown', onKey);
    host.appendChild(root);

    mode = 'card';
    folds = 0;
    piece = 0;
    renderHud();
    lastT = performance.now();
    raf = requestAnimationFrame(frame);
  }

  /* ------------------------------ folding ------------------------------ */
  function startFolding() {
    mode = 'fold';
    work.classList.add('on');
    nextPiece();
  }

  function nextPiece() {
    const len = piece < 3 ? 3 : piece < 6 ? 4 : piece < 9 ? 5 : 6;
    seq = Array.from({ length: len }, () => DIRS[Math.floor(Math.random() * 4)]);
    preview.src = ASSETS.sites.origami.pieces[piece % 3];
    preview.classList.remove('done');
    showPattern();
  }

  // Flash the pattern, then hide it and wait for the player.
  function showPattern() {
    pos = 0;
    inputOn = false;
    seqRow.innerHTML = '';
    seq.forEach((d) => seqRow.appendChild(UI.el('span', { class: 'ori-tile show', text: ARROWS[d] })));
    pad.classList.add('waiting');
    const ms = 900 + seq.length * 450;
    timers.push(setTimeout(() => {
      if (!root || mode !== 'fold') return;
      seqRow.querySelectorAll('.ori-tile').forEach((t) => { t.classList.remove('show'); t.textContent = '?'; });
      pad.classList.remove('waiting');
      inputOn = true;
    }, ms));
  }

  function input(d) {
    if (!inputOn || mode !== 'fold' || UI.isBlocked()) return;
    const tile = seqRow.children[pos];
    if (d === seq[pos]) {
      AudioFX.play('weave');
      tile.textContent = ARROWS[d];
      tile.classList.add('ok');
      pos += 1;
      if (pos === seq.length) foldDone();
    } else {
      AudioFX.play('wrong');
      inputOn = false;
      seqRow.classList.remove('shake'); void seqRow.offsetWidth; seqRow.classList.add('shake');
      banner.show('The leaf tore', 'Watch the pattern again', 'A nipah leaf only folds one way. Here is the pattern once more.', { warn: true, ms: 2600 });
      timers.push(setTimeout(showPattern, 900));
    }
  }

  function foldDone() {
    inputOn = false;
    AudioFX.play('match');
    preview.classList.add('done');
    const add = piece === PIECES - 1 ? TARGET - folds : Math.floor(TARGET / PIECES);
    folds += add;
    flyToCone(ASSETS.sites.origami.pieces[piece % 3]);
    piece += 1;
    renderHud();
    const fact = CONTENT.origami.facts[piece];
    if (fact) banner.show(fact.kicker, fact.title, fact.text, { ms: 7500 });
    if (piece >= PIECES) {
      timers.push(setTimeout(fanfare, 1200));
    } else {
      timers.push(setTimeout(nextPiece, 1100));
    }
  }

  // The folded piece flies from the work area and settles on the cone,
  // filling it from the bottom up.
  function flyToCone(src) {
    const r = root.getBoundingClientRect();
    const from = preview.getBoundingClientRect();
    const c = cone.getBoundingClientRect();
    const row = piece;                                 // 0 = bottom
    const y = 0.86 - row * 0.075;                      // fraction of cone height
    const half = Math.max(0.03, (y - 0.08) * 0.36);   // stay inside the cone's outline at that height
    const x = 0.5 + (Math.random() * 2 - 1) * half;
    const left = (c.left - r.left) + x * c.width;
    const top = (c.top - r.top) + y * c.height;
    const fly = UI.el('img', { class: 'ori-fly', src: src, alt: '' });
    fly.style.left = (from.left - r.left + from.width / 2) + 'px';
    fly.style.top = (from.top - r.top + from.height / 2) + 'px';
    root.appendChild(fly);
    requestAnimationFrame(() => {
      fly.style.left = left + 'px';
      fly.style.top = top + 'px';
      fly.style.width = '5.5%';
    });
    timers.push(setTimeout(() => {
      fly.remove();
      const p = UI.el('img', { class: 'ori-piece', src: src, alt: '' });
      p.style.left = (x * 100) + '%';
      p.style.top = (y * 100) + '%';
      p.style.transform = 'translate(-50%, -50%) rotate(' + Math.round(Math.random() * 40 - 20) + 'deg)';
      coneLayer.appendChild(p);
      UI.burst(root, left, top, 8, 'sparkle');
      AudioFX.play('pop');
    }, 750));
  }

  function fanfare() {
    AudioFX.play('chime');
    UI.float(root, '72%', '20%', '8,888 folds!', 'gold');
    mode = 'card';
    work.classList.remove('on');
    card.show({
      image: ASSETS.sites.origami.basket,
      kicker: 'The cone is full',
      title: 'Guard the Bujam Berduri',
      text: CONTENT.origami.guardIntro,
      how: [['👆', 'Tap spirits before they reach the basket'], ['⏳', 'Keep the rice safe for ' + GUARD_SECONDS + ' seconds']],
      button: 'Guard the basket',
      onGo: startGuard
    });
  }

  /* ------------------------------ guarding ------------------------------ */
  function startGuard() {
    mode = 'guard';
    guardT = 0;
    spawnT = 0.6;
    spirits = [];
    rice = RICE;
    guardLayer.querySelectorAll('.ori-spirit').forEach((s) => s.remove());
    guardLayer.classList.remove('hidden');
    cone.classList.add('dim');
    renderRice();
    renderHud();
  }

  function spawnSpirit() {
    // from a random point on the stage edge, heading for the basket at (50%, 58%)
    const side = Math.floor(Math.random() * 4);
    const t = Math.random();
    const x = side === 0 ? t * 100 : side === 1 ? 104 : side === 2 ? t * 100 : -4;
    const y = side === 0 ? -6 : side === 1 ? t * 90 : side === 2 ? 106 : t * 90;
    const el = UI.el('img', { class: 'ori-spirit', src: ASSETS.sites.origami.spirit, alt: 'A spirit', draggable: 'false' });
    const s = { x: x, y: y, speed: 9 + Math.random() * 5 + guardT * 0.35, el: el, wob: Math.random() * 6 };
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (UI.isBlocked() || mode !== 'guard' || s.gone) return;
      s.gone = true;
      AudioFX.play('pop');
      const r = root.getBoundingClientRect();
      UI.burst(root, s.x / 100 * r.width, s.y / 100 * r.height, 10, 'sparkle');
      el.classList.add('puff');
      timers.push(setTimeout(() => el.remove(), 400));
    });
    guardLayer.appendChild(el);
    spirits.push(s);
  }

  function guardStep(dt) {
    guardT += dt;
    spawnT -= dt;
    if (spawnT <= 0 && guardT < GUARD_SECONDS - 1.5) {
      spawnSpirit();
      spawnT = Math.max(0.45, 1.25 - guardT * 0.03);
    }
    spirits.forEach((s) => {
      if (s.gone) return;
      const dx = 50 - s.x, dy = 58 - s.y;
      const d = Math.hypot(dx, dy * 1.78);
      s.wob += dt * 4;
      s.x += (dx / d) * s.speed * dt + Math.cos(s.wob) * 0.08;
      s.y += (dy / d) * s.speed * dt * 1.78 + Math.sin(s.wob) * 0.08;
      s.el.style.left = s.x + '%';
      s.el.style.top = s.y + '%';
      if (d < 9) reachBasket(s);
    });
    spirits = spirits.filter((s) => !s.gone);
    hud.progress(guardT / GUARD_SECONDS);
    hud.set('Guard ' + Math.max(0, Math.ceil(GUARD_SECONDS - guardT)) + 's');
    if (guardT >= GUARD_SECONDS) finish();
  }

  function reachBasket(s) {
    s.gone = true;
    s.el.classList.add('puff');
    timers.push(setTimeout(() => s.el.remove(), 400));
    rice -= 1;
    AudioFX.play('wrong');
    basket.classList.remove('prick'); void basket.offsetWidth; basket.classList.add('prick');
    renderRice();
    if (rice <= 0) {
      mode = 'lost';
      banner.show('The rice was spoiled', 'Try again', 'Three spirits reached the basket. Weave the thorns tighter and guard it once more.', { warn: true, ms: 3000 });
      timers.push(setTimeout(startGuard, 2600));
    }
  }

  function finish() {
    mode = 'done';
    spirits.forEach((s) => s.el.remove());
    spirits = [];
    AudioFX.play('chime');
    banner.show('The thorns held', 'Bujam Berduri', CONTENT.origami.guardWin, { ms: 5000 });
    timers.push(setTimeout(() => opts.onComplete({ folds: folds }), 2200));
  }

  /* ------------------------------ input, HUD, loop ------------------------------ */
  function onKey(e) {
    const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
    if (map[e.key] && mode === 'fold') { e.preventDefault(); input(map[e.key]); }
  }

  function onSwipe(e) {
    if (!swipe) return;
    const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 30 || e.target.closest('.ori-pad')) return;
    input(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  }

  function renderHud() {
    if (mode === 'guard') return;
    hud.set('Folds ' + folds.toLocaleString('en') + ' / 8,888');
    hud.progress(folds / TARGET);
  }

  function renderRice() {
    riceEl.innerHTML = '';
    riceEl.appendChild(UI.el('span', { class: 'ori-rice-label', text: 'Rice' }));
    for (let i = 0; i < RICE; i++) riceEl.appendChild(UI.el('span', { class: 'ori-grain' + (i < rice ? '' : ' lost'), 'aria-label': i < rice ? 'safe' : 'spoiled' }));
  }

  function frame(now) {
    if (!root) return;
    const dt = Math.max(0, Math.min(0.05, (now - lastT) / 1000));
    lastT = now;
    if (mode === 'guard' && !UI.isBlocked() && !document.hidden) guardStep(dt);
    raf = requestAnimationFrame(frame);
  }

  // Dev shortcut (?screen=site_origami_play): fold every piece and win the guard.
  function simulatePlay() {
    const tick = () => {
      if (!root) return;
      if (!UI.isBlocked()) {
        const btn = root.querySelector('.site-card:not(.hidden) .site-card-btn');
        if (btn) btn.click();
        else if (mode === 'fold' && inputOn) input(seq[pos]);
        else if (mode === 'guard') spirits.forEach((s) => { if (!s.gone && Math.hypot(50 - s.x, 58 - s.y) < 30) s.el.dispatchEvent(new PointerEvent('pointerdown')); });
      }
      timers.push(setTimeout(tick, 250));
    };
    tick();
  }

  function unmount() {
    cancelAnimationFrame(raf);
    (timers || []).forEach(clearTimeout);
    timers = [];
    if (banner) banner.stop();
    window.removeEventListener('keydown', onKey);
    if (root) root.remove();
    root = null;
  }

  return { mount, unmount, simulatePlay };
})();
