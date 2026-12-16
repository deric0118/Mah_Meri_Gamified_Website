/* =========================================================================
   DISCOVERY SITE: Beach Altar · "Puja Pantai"
   The yearly day of worship for Moyang Laut, the sea ancestor, in three
   calm phases (text from the museum boards, in CONTENT.pujaPantai):
   1 Dusk:    build the decorated "palace" from the ground up, then the
              humble "shelter" beside it (drag the pieces into place).
   2 Night:   carry the food offering to the palace and light the lamps.
   3 Morning: sail the perahu along the shore and drop an offering at each
              marker in the water (tap, click or Space as it passes).
   Art in ASSETS.sites.puja (plus the sea, coast and sampan of Batin's Jetty).
   ========================================================================= */
window.Games = window.Games || {};
window.Games.puja = (function () {
  const BANDS = 4;                        // the palace comes in four pieces, bottom first
  const LAMPS = [[44, 62], [52, 48], [78, 48], [86, 62], [65, 80]];
  const MARKERS = 4;
  const W = 1600, H = 900, COAST_Y = 742, BOAT_X = 380;

  let root, opts, hud, banner, card, timers, raf, lastT;
  let ghost, night, pieces, nextBand, shelterDone, tray, lamps, lit;
  let canvas, ctx, art, river, phase;

  function mount(host, o) {
    opts = o;
    timers = [];
    const A = ASSETS.sites.puja;
    root = SiteKit.stage('site-puja', A.bg);
    night = UI.el('div', { class: 'pp-night' });
    root.appendChild(night);
    hud = SiteKit.hud(root, 'Puja Pantai');
    banner = SiteKit.banner(root);

    const ghostImg = UI.el('img', { src: A.palace, alt: 'Outline of the palace', draggable: 'false' });
    // the outline takes the palace picture's own shape, so the pieces line up with it
    ghostImg.addEventListener('load', () => { ghost.style.aspectRatio = ghostImg.naturalWidth + ' / ' + ghostImg.naturalHeight; });
    ghost = UI.el('div', { class: 'pp-ghost' }, [ghostImg]);
    root.appendChild(ghost);
    root.appendChild(UI.el('div', { class: 'pp-shelter-spot' }, [UI.el('img', { src: A.shelter, alt: 'Outline of the shelter', draggable: 'false' })]));

    card = SiteKit.card(root, {
      image: A.palace,
      kicker: 'The Beach Altar · Dusk',
      title: 'Puja Pantai',
      text: CONTENT.pujaPantai.intro,
      how: [['✋', 'Drag the 4 palace pieces onto the outline'], ['⬆️', 'Start with the posts at the bottom'], ['🛖', 'Then add the shelter beside it']],
      button: 'Begin at dusk',
      onGo: startBuild
    });
    host.appendChild(root);
    phase = 'card';
    hud.set('Dusk');
    lastT = performance.now();
    raf = requestAnimationFrame(frame);
  }

  /* ------------------------------ 1 · dusk: build ------------------------------ */
  function startBuild() {
    phase = 'build';
    nextBand = BANDS - 1;
    shelterDone = false;
    const A = ASSETS.sites.puja;
    const r = root.getBoundingClientRect();
    const g = ghost.getBoundingClientRect();
    const gw = g.width / r.width * 100, gh = g.height / r.height * 100;
    const gl = (g.left - r.left) / r.width * 100, gt = (g.top - r.top) / r.height * 100;
    pieces = [];
    UI.shuffle([0, 1, 2, 3]).forEach((band, k) => {
      const el = UI.el('div', { class: 'pp-piece', role: 'img', 'aria-label': 'Palace piece ' + (BANDS - band) + ' of ' + BANDS });
      el.style.backgroundImage = 'url("' + A.palace + '")';
      el.style.backgroundPosition = '0 ' + (band * 100 / (BANDS - 1)) + '%';
      // waiting pieces sit small in a column on the left; they grow to full size when placed
      el.style.width = (gw * 0.6) + '%';
      el.style.height = (gh / BANDS * 0.6) + '%';
      el.style.left = '3%';
      el.style.top = (16 + k * 12.5) + '%';
      const p = { band: band, el: el, target: { left: gl, top: gt + band * gh / BANDS, width: gw, height: gh / BANDS } };
      SiteKit.drag(el, { enabled: () => !p.done, onDrop: (x, y) => dropPiece(p, x, y) });
      root.appendChild(el);
      pieces.push(p);
    });
    const shelter = UI.el('img', { class: 'pp-shelter', src: A.shelter, alt: 'The humble shelter', draggable: 'false' });
    SiteKit.drag(shelter, { enabled: () => !shelterDone, onDrop: (x, y) => dropShelter(shelter, x, y) });
    root.appendChild(shelter);
    ghost.classList.add('on');
    root.querySelector('.pp-shelter-spot').classList.add('on');
    renderBuild();
  }

  function dropPiece(p, x, y) {
    if (!SiteKit.over(ghost, x, y)) return false;
    if (p.band !== nextBand) {
      AudioFX.play('wrong');
      banner.show('From the ground up', 'Not yet', 'Build the palace from its posts upward: place the lowest piece first.', { warn: true, ms: 2600 });
      return false;
    }
    p.done = true;
    p.el.style.transition = 'none';
    p.el.style.transform = '';
    p.el.style.left = p.target.left + '%';
    p.el.style.top = p.target.top + '%';
    p.el.style.width = p.target.width + '%';
    p.el.style.height = p.target.height + '%';
    p.el.classList.add('placed');
    AudioFX.play('wood');
    nextBand -= 1;
    const fact = CONTENT.pujaPantai.buildFacts[BANDS - 1 - nextBand];
    if (fact) banner.show(fact.kicker, fact.title, fact.text, { ms: 7000 });
    renderBuild();
    checkBuilt();
    return true;
  }

  function dropShelter(el, x, y) {
    const spot = root.querySelector('.pp-shelter-spot');
    if (!SiteKit.over(spot, x, y)) return false;
    shelterDone = true;
    el.style.transition = 'none';
    el.style.transform = '';
    el.classList.add('placed');
    spot.classList.remove('on');
    AudioFX.play('wood');
    banner.show('The shelter', 'A humble shelter', CONTENT.pujaPantai.shelterFact, { ms: 6500 });
    renderBuild();
    checkBuilt();
    return true;
  }

  function renderBuild() {
    const done = (BANDS - 1 - nextBand) + (shelterDone ? 1 : 0);
    hud.set('Dusk · built ' + done + ' / ' + (BANDS + 1));
    hud.progress(done / (BANDS + 1) / 3);
  }

  function checkBuilt() {
    if (nextBand >= 0 || !shelterDone) return;
    ghost.classList.remove('on');
    AudioFX.play('chime');
    timers.push(setTimeout(startNight, 1800));
  }

  /* ------------------------------ 2 · night: offering and lamps ------------------------------ */
  function startNight() {
    phase = 'night';
    night.classList.add('on');
    hud.set('Night');
    hud.progress(1 / 3);
    banner.show('Night falls', 'The menurun', CONTENT.pujaPantai.nightFact, { ms: 8000 });
    tray = UI.el('img', { class: 'pp-tray', src: ASSETS.sites.puja.offering, alt: 'A tray of food offerings', draggable: 'false' });
    SiteKit.drag(tray, { enabled: () => phase === 'night' && !tray.classList.contains('placed'), onDrop: dropTray });
    root.appendChild(tray);
    lit = 0;
    lamps = LAMPS.map(([x, y]) => {
      const lamp = UI.el('button', { class: 'pp-lamp', style: { left: x + '%', top: y + '%' }, 'aria-label': 'Light the lamp', onclick: () => light(lamp) });
      root.appendChild(lamp);
      return lamp;
    });
  }

  function dropTray(x, y) {
    if (!root.querySelector('.pp-piece.placed') || !SiteKit.over(ghost, x, y)) return false;
    tray.style.transition = 'none';
    tray.style.transform = '';
    tray.classList.add('placed');
    AudioFX.play('chime');
    banner.show('The offering', 'Food for the ancestor', CONTENT.pujaPantai.offeringFact, { ms: 7000 });
    root.classList.add('lamps-on');
    return true;
  }

  function light(lamp) {
    if (UI.isBlocked() || phase !== 'night' || !tray.classList.contains('placed') || lamp.classList.contains('lit')) return;
    lamp.classList.add('lit');
    AudioFX.play('pop');
    lit += 1;
    hud.progress(1 / 3 + lit / LAMPS.length / 3);
    if (lit === LAMPS.length) {
      AudioFX.play('chime');
      timers.push(setTimeout(morningCard, 1500));
    }
  }

  /* ------------------------------ 3 · morning: the perahu ------------------------------ */
  function morningCard() {
    phase = 'card';
    card.show({
      image: ASSETS.sites.johor.sampan,
      kicker: 'The next day',
      title: 'Offerings for Moyang Laut',
      text: CONTENT.pujaPantai.morningIntro,
      how: [['⛵', 'The boat sails along the shore'], ['✨', 'Glowing marker under the boat? Tap or press Space'], ['🎁', 'Make ' + MARKERS + ' offerings']],
      button: 'Set out',
      onGo: startRiver
    });
  }

  function startRiver() {
    phase = 'river';
    const J = ASSETS.sites.johor;
    art = {};
    ['sea', 'coast', 'sampan'].forEach((k) => { art[k] = new Image(); art[k].src = J[k]; });
    art.offering = new Image(); art.offering.src = ASSETS.sites.puja.offering;
    art.palace = new Image(); art.palace.src = ASSETS.sites.puja.palace;
    canvas = UI.el('canvas', { class: 'pp-river', 'aria-label': 'The perahu sailing along the shore' });
    root.insertBefore(canvas, root.querySelector('.site-hud'));
    ctx = canvas.getContext('2d');
    fitCanvas();
    window.addEventListener('resize', fitCanvas);
    canvas.addEventListener('pointerdown', drop);
    window.addEventListener('keydown', onKey);
    river = { x: 0, t: 0, given: 0, next: 900, markers: [], drops: [], done: false, endT: 0 };
    night.classList.remove('on');
    root.classList.add('river-on');
    hud.set('Offerings 0 / ' + MARKERS);
  }

  function fitCanvas() {
    if (!canvas) return;
    const r = root.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
  }

  function onKey(e) {
    if (e.key === ' ' && phase === 'river') { e.preventDefault(); drop(); }
  }

  function drop() {
    if (phase !== 'river' || UI.isBlocked() || river.done) return;
    const m = river.markers.find((k) => !k.hit && Math.abs(k.x - BOAT_X) < 90);
    river.drops.push({ x: BOAT_X + 40, y: 470, t: 0, hit: !!m });
    if (m) {
      m.hit = true;
      river.given += 1;
      AudioFX.play('match');
      const r = root.getBoundingClientRect();
      UI.burst(root, (BOAT_X + 40) / W * r.width, 470 / H * r.height, 12, 'sparkle');
      const f = CONTENT.pujaPantai.riverFacts[river.given - 1];
      if (f) banner.show('Offering ' + river.given + ' of ' + MARKERS, f.title, f.text, { ms: 5500 });
      hud.set('Offerings ' + river.given + ' / ' + MARKERS);
      hud.progress(2 / 3 + river.given / MARKERS / 3);
      if (river.given === MARKERS) river.done = true;
    } else {
      AudioFX.play('splash');
    }
  }

  function riverStep(dt) {
    river.t += dt;
    const speed = river.done ? 150 : 230;
    river.x += speed * dt;
    // markers: spaced along the water; a missed marker comes round again
    if (!river.done && river.markers.filter((m) => !m.hit && !m.gone).length === 0 && river.t > 1.2) {
      river.markers.push({ x: W + 120, y: 470, hit: false });
    }
    river.markers.forEach((m) => {
      m.x -= speed * dt;
      if (m.x < -80) m.gone = true;
    });
    river.markers = river.markers.filter((m) => !m.gone);
    river.drops.forEach((d) => { d.t += dt; d.x -= speed * dt * 0.4; });
    river.drops = river.drops.filter((d) => d.t < 1.4);
    if (river.done) {
      river.endT += dt;
      if (river.endT > 5.5 && phase === 'river') finish();
    }
  }

  function drawRiver() {
    const k = canvas.width / W;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    tile(art.sea, river.x, 0, W, COAST_Y + 60, 0, 1);
    tile(art.coast, river.x, COAST_Y - 46, 1100, 0, 0.17, 0.8);
    // the palace on the beach comes into view once the last offering is made
    if (river.done && art.palace.complete) {
      const px = W + 260 - river.endT * 150;
      const h = 300, w = h * art.palace.naturalWidth / art.palace.naturalHeight;
      ctx.drawImage(art.palace, px - w / 2, COAST_Y - h + 70, w, h);
    }
    river.markers.forEach((m) => {
      if (m.hit) return;
      const pulse = 0.6 + Math.sin(river.t * 6) * 0.4;
      ctx.fillStyle = 'rgba(255, 214, 120,' + (0.25 + pulse * 0.25) + ')';
      ctx.beginPath(); ctx.ellipse(m.x, m.y, 70, 30, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 240, 200, 0.9)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(m.x, m.y, 52 + pulse * 10, 22 + pulse * 4, 0, 0, Math.PI * 2); ctx.stroke();
    });
    river.drops.forEach((d) => {
      ctx.globalAlpha = Math.max(0, 1 - d.t / 1.4);
      if (art.offering.complete) ctx.drawImage(art.offering, d.x - 40, d.y - 30 + d.t * 20, 80, 70);
      ctx.globalAlpha = 1;
    });
    // the boat, with a hint ring under it
    ctx.strokeStyle = 'rgba(77, 243, 229, 0.55)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.ellipse(BOAT_X, 470, 90, 34, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    if (art.sampan.complete) {
      const w = 260, h = w * art.sampan.naturalHeight / art.sampan.naturalWidth;
      ctx.drawImage(art.sampan, BOAT_X - w / 2, 470 - h / 2 + Math.sin(river.t * 2) * 3, w, h);
    }
  }

  // A picture band repeated sideways with mirrored copies so there is no seam.
  function tile(img, x, y, w, h, top, bottom) {
    if (!img.complete || !img.naturalWidth) return;
    const sy = img.naturalHeight * top, sh = img.naturalHeight * (bottom - top);
    const hh = h || sh * w / img.naturalWidth;
    const off = ((x % (w * 2)) + w * 2) % (w * 2);
    for (let i = -1; i < Math.ceil(W / w) + 2; i++) {
      const dx = i * w - off;
      if (dx > W || dx + w < 0) continue;
      ctx.save();
      if (((i % 2) + 2) % 2 === 1) { ctx.translate(dx + w, y); ctx.scale(-1, 1); ctx.drawImage(img, 0, sy, img.naturalWidth, sh, 0, 0, w, hh); }
      else ctx.drawImage(img, 0, sy, img.naturalWidth, sh, dx, y, w, hh);
      ctx.restore();
    }
  }

  function finish() {
    phase = 'done';
    AudioFX.play('victory');
    banner.show('The palace on the beach', 'Moyang Bojos dances', CONTENT.pujaPantai.ending, { ms: 6000 });
    timers.push(setTimeout(() => opts.onComplete({}), 3200));
  }

  /* ------------------------------ loop ------------------------------ */
  function frame(now) {
    if (!root) return;
    const dt = Math.max(0, Math.min(0.05, (now - lastT) / 1000));
    lastT = now;
    if ((phase === 'river' || phase === 'done') && river && !UI.isBlocked() && !document.hidden) riverStep(dt);
    if (!root) return;
    if (canvas && river) drawRiver();
    raf = requestAnimationFrame(frame);
  }

  // Dev shortcut (?screen=site_puja_play)
  function simulatePlay() {
    const tick = () => {
      if (!root) return;
      if (!UI.isBlocked()) {
        const btn = root.querySelector('.site-card:not(.hidden) .site-card-btn');
        if (btn) btn.click();
        else if (phase === 'build') {
          const p = pieces.find((k) => !k.done && k.band === nextBand);
          const g = ghost.getBoundingClientRect();
          if (p) dropPiece(p, g.left + g.width / 2, g.top + g.height / 2);
          else if (!shelterDone) {
            const s = root.querySelector('.pp-shelter-spot').getBoundingClientRect();
            dropShelter(root.querySelector('.pp-shelter'), s.left + s.width / 2, s.top + s.height / 2);
          }
        } else if (phase === 'night') {
          if (!tray.classList.contains('placed')) { const g = ghost.getBoundingClientRect(); dropTray(g.left + g.width / 2, g.top + g.height / 2); }
          else { const l = lamps.find((k) => !k.classList.contains('lit')); if (l) light(l); }
        } else if (phase === 'river' && river.markers.some((m) => !m.hit && Math.abs(m.x - BOAT_X) < 40)) drop();
      }
      timers.push(setTimeout(tick, phase === 'river' ? 60 : 500));
    };
    tick();
  }

  function unmount() {
    cancelAnimationFrame(raf);
    (timers || []).forEach(clearTimeout);
    timers = [];
    if (banner) banner.stop();
    window.removeEventListener('resize', fitCanvas);
    window.removeEventListener('keydown', onKey);
    if (root) root.remove();
    root = null;
    canvas = null;
    river = null;
  }

  return { mount, unmount, simulatePlay };
})();
