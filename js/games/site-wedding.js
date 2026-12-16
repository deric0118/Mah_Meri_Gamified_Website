/* =========================================================================
   DISCOVERY SITE: Wedding House · "The Procession"
   Following the museum's Perkahwinan (Marriage) board:
   1 Sort the customs: drag each painted custom into its day (before the
     wedding, the day before, the wedding day, the next day).
   2 Round the anthill: walk the groom, holding the bride's hand, seven
     times round the busut (drag round it, or hold the Walk button).
   3 Pantun: finish three four-line verses by choosing the closing line.
   Text lives in CONTENT.wedding; art in ASSETS.sites.wedding.
   ========================================================================= */
window.Games = window.Games || {};
window.Games.wedding = (function () {
  const LAPS = 7;
  // Centre and radii of the walk round the anthill, in % of the stage.
  const HILL = { x: 47, y: 58, rx: 20, ry: 17 };

  let root, opts, hud, banner, card, timers, raf, lastT;
  let board, cols, tray, placed, couple, walkBtn, pantunEl, pantunIdx;
  let phase, angle, travelled, laps, lastPointerAngle, walking;

  function mount(host, o) {
    opts = o;
    timers = [];
    const A = ASSETS.sites.wedding;
    root = SiteKit.stage('site-wedding', A.bg);
    hud = SiteKit.hud(root, 'The Procession');
    banner = SiteKit.banner(root);
    buildSort(A);
    card = SiteKit.card(root, {
      image: A.couple,
      kicker: 'The Wedding House',
      title: 'The Procession',
      text: CONTENT.wedding.intro,
      how: [['✋', 'Drag each custom into its day'], ['🔢', 'Some steps in a day go in order']],
      button: 'Prepare the wedding',
      onGo: () => { phase = 'sort'; board.classList.add('on'); }
    });
    host.appendChild(root);
    phase = 'card';
    placed = 0;
    renderSortHud();
    lastT = performance.now();
    raf = requestAnimationFrame(frame);
  }

  /* ------------------------------ 1 · sort the customs ------------------------------ */
  function buildSort(A) {
    const W = CONTENT.wedding;
    cols = W.days.map((d) => {
      const slots = UI.el('div', { class: 'wed-slots' });
      const el = UI.el('div', { class: 'wed-col' }, [UI.el('div', { class: 'wed-col-title', text: d }), slots]);
      return { el: el, slots: slots, count: 0, size: W.customs.filter((c) => c.day === W.days.indexOf(d)).length };
    });
    tray = UI.el('div', { class: 'wed-tray' });
    UI.shuffle(W.customs).forEach((c) => {
      const pic = UI.el('img', { class: 'wed-pic', src: A.customs[c.panel], alt: '', draggable: 'false' });
      const el = UI.el('div', { class: 'wed-card' }, [pic, UI.el('div', { class: 'wed-card-name', text: c.name })]);
      SiteKit.drag(el, { enabled: () => phase === 'sort' && !el.classList.contains('in-slot'), onDrop: (x, y) => dropCustom(c, el, x, y) });
      tray.appendChild(el);
    });
    board = UI.el('div', { class: 'wed-board' }, [UI.el('div', { class: 'wed-cols' }, cols.map((k) => k.el)), tray]);
    root.appendChild(board);
  }

  function dropCustom(c, el, x, y) {
    const col = cols.find((k) => SiteKit.over(k.el, x, y));
    if (!col) return false;
    const day = cols.indexOf(col);
    if (day !== c.day) {
      AudioFX.play('wrong');
      banner.show('Not that day', c.name, 'This custom belongs to another day of the wedding. Read the steps again.', { warn: true, ms: 2600 });
      return false;
    }
    if (c.order != null && col.count !== c.order) {
      AudioFX.play('wrong');
      banner.show('A step too soon', c.name, c.tooSoon, { warn: true, ms: 3000 });
      return false;
    }
    el.style.transition = 'none';
    el.style.transform = '';
    el.classList.add('in-slot');
    col.slots.appendChild(el);
    col.count += 1;
    placed += 1;
    AudioFX.play('match');
    banner.show(CONTENT.wedding.days[day], c.name, c.text, { ms: 6500 });
    renderSortHud();
    if (placed === CONTENT.wedding.customs.length) timers.push(setTimeout(anthillCard, 1600));
    return true;
  }

  function renderSortHud() {
    hud.set('Customs ' + placed + ' / ' + CONTENT.wedding.customs.length);
    hud.progress(placed / CONTENT.wedding.customs.length / 3);
  }

  /* ------------------------------ 2 · round the anthill ------------------------------ */
  function anthillCard() {
    board.classList.remove('on');
    AudioFX.play('chime');
    phase = 'card';
    card.show({
      image: ASSETS.sites.wedding.couple,
      kicker: 'The wedding day',
      title: 'Round the anthill',
      text: CONTENT.wedding.anthillIntro,
      how: [['🔄', 'Drag round the anthill, or hold Walk'], ['🔁', 'Go round ' + LAPS + ' times']],
      button: 'Begin the procession',
      onGo: startAnthill
    });
  }

  function startAnthill() {
    phase = 'anthill';
    angle = Math.PI / 2; // start in front of the anthill
    travelled = 0;
    laps = 0;
    couple = UI.el('img', { class: 'wed-couple', src: ASSETS.sites.wedding.couple, alt: 'The bride and groom', draggable: 'false' });
    root.appendChild(couple);
    root.appendChild(UI.el('div', { class: 'wed-path', style: { left: HILL.x + '%', top: HILL.y + '%', width: HILL.rx * 2 + '%', height: HILL.ry * 2 + '%' } }));
    walkBtn = UI.el('button', { class: 'btn-wood wed-walk', text: 'Hold to walk' });
    const hold = (on) => (e) => { e.preventDefault(); walking = on && !UI.isBlocked(); };
    walkBtn.addEventListener('pointerdown', hold(true));
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => walkBtn.addEventListener(ev, hold(false)));
    root.appendChild(walkBtn);
    root.addEventListener('pointerdown', onRoundStart);
    root.addEventListener('pointermove', onRound);
    root.addEventListener('pointerup', () => { lastPointerAngle = null; });
    placeCouple();
    renderLapHud();
  }

  function pointerAngle(e) {
    const r = root.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width * 100 - HILL.x) / HILL.rx;
    const y = ((e.clientY - r.top) / r.height * 100 - HILL.y) / HILL.ry;
    return Math.atan2(y, x);
  }

  function onRoundStart(e) {
    if (phase !== 'anthill' || e.target === walkBtn) return;
    lastPointerAngle = pointerAngle(e);
  }

  function onRound(e) {
    if (phase !== 'anthill' || lastPointerAngle == null || UI.isBlocked()) return;
    const a = pointerAngle(e);
    let d = a - lastPointerAngle;
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    lastPointerAngle = a;
    if (Math.abs(d) < 1) advance(d);
  }

  function advance(d) {
    angle += d;
    travelled += d;
    placeCouple();
    const now = Math.floor(Math.abs(travelled) / (Math.PI * 2));
    if (now > laps) {
      laps = now;
      AudioFX.play('gong');
      UI.float(root, HILL.x + '%', (HILL.y - HILL.ry - 6) + '%', 'Round ' + laps, 'gold');
      const f = CONTENT.wedding.lapFacts[laps];
      if (f) banner.show('Round ' + laps + ' of ' + LAPS, f.title, f.text, { ms: 6000 });
      renderLapHud();
      if (laps >= LAPS) {
        phase = 'card';
        walking = false;
        timers.push(setTimeout(pantunCard, 1400));
      }
    }
  }

  function placeCouple() {
    const x = HILL.x + Math.cos(angle) * HILL.rx;
    const y = HILL.y + Math.sin(angle) * HILL.ry;
    couple.style.left = x + '%';
    couple.style.top = y + '%';
    couple.style.zIndex = Math.sin(angle) > 0 ? 6 : 3; // behind the anthill on the far side
  }

  function renderLapHud() {
    hud.set('Rounds ' + laps + ' / ' + LAPS);
    hud.progress(1 / 3 + laps / LAPS / 3);
  }

  /* ------------------------------ 3 · pantun ------------------------------ */
  function pantunCard() {
    couple.classList.add('arrived');
    walkBtn.remove();
    const path = root.querySelector('.wed-path');
    if (path) path.remove();
    card.show({
      image: ASSETS.sites.wedding.couple,
      kicker: 'At the bridal dais',
      title: 'Pantun',
      text: CONTENT.wedding.pantunIntro,
      how: [['📜', 'Read the first three lines'], ['✅', 'Pick the closing line that rhymes']],
      button: 'Answer in pantun',
      onGo: () => { phase = 'pantun'; pantunIdx = 0; renderPantun(); }
    });
  }

  function renderPantun() {
    const p = CONTENT.wedding.pantun[pantunIdx];
    if (!pantunEl) { pantunEl = UI.el('div', { class: 'wed-pantun' }); root.appendChild(pantunEl); }
    pantunEl.innerHTML = '';
    pantunEl.classList.remove('hidden');
    pantunEl.appendChild(UI.el('div', { class: 'gal-quiz-kicker', text: 'Verse ' + (pantunIdx + 1) + ' of ' + CONTENT.wedding.pantun.length }));
    pantunEl.appendChild(UI.el('div', { class: 'wed-verse' }, p.lines.map((l) => UI.el('p', { text: l })).concat([UI.el('p', { class: 'wed-gap', text: '. . . . . .' })])));
    pantunEl.appendChild(UI.el('div', { class: 'gal-quiz-options' }, UI.shuffle(p.options.map((t, i) => ({ t: t, right: i === 0 }))).map((op) => UI.el('button', {
      class: 'gal-quiz-opt', text: op.t, onclick: (e) => answerPantun(op.right, e.currentTarget, p)
    }))));
    hud.set('Verses ' + pantunIdx + ' / ' + CONTENT.wedding.pantun.length);
    hud.progress(2 / 3 + pantunIdx / CONTENT.wedding.pantun.length / 3);
  }

  function answerPantun(right, btn, p) {
    if (UI.isBlocked() || pantunEl.classList.contains('locked')) return;
    if (!right) {
      AudioFX.play('wrong');
      btn.classList.add('wrong');
      btn.disabled = true;
      return;
    }
    AudioFX.play('match');
    btn.classList.add('right');
    pantunEl.querySelector('.wed-gap').textContent = p.options[0];
    pantunEl.classList.add('locked');
    timers.push(setTimeout(() => {
      pantunEl.classList.remove('locked');
      pantunIdx += 1;
      if (pantunIdx < CONTENT.wedding.pantun.length) renderPantun();
      else finish();
    }, 1800));
  }

  function finish() {
    phase = 'done';
    pantunEl.classList.add('hidden');
    hud.set('Married');
    hud.progress(1);
    AudioFX.play('victory');
    banner.show('The next day', 'Air bunga gomba and the akad nikah', CONTENT.wedding.ending, { ms: 6000 });
    timers.push(setTimeout(() => opts.onComplete({}), 3000));
  }

  /* ------------------------------ loop ------------------------------ */
  function frame(now) {
    if (!root) return;
    const dt = Math.max(0, Math.min(0.05, (now - lastT) / 1000));
    lastT = now;
    if (phase === 'anthill' && walking && !UI.isBlocked()) advance(2.4 * dt);
    raf = requestAnimationFrame(frame);
  }

  // Dev shortcut (?screen=site_wedding_play)
  function simulatePlay() {
    const tick = () => {
      if (!root) return;
      if (!UI.isBlocked()) {
        const btn = root.querySelector('.site-card:not(.hidden) .site-card-btn');
        if (btn) btn.click();
        else if (phase === 'sort') {
          const W = CONTENT.wedding;
          const el = [...tray.querySelectorAll('.wed-card')].find((k) => {
            const c = W.customs.find((x) => x.name === k.textContent);
            return c.order == null || cols[c.day].count === c.order;
          });
          if (el) {
            const c = W.customs.find((x) => x.name === el.textContent);
            const r = cols[c.day].el.getBoundingClientRect();
            dropCustom(c, el, r.left + r.width / 2, r.top + r.height / 2);
          }
        } else if (phase === 'anthill') walking = true;
        else if (phase === 'pantun' && pantunEl && !pantunEl.classList.contains('locked')) {
          const p = CONTENT.wedding.pantun[pantunIdx];
          const b = [...pantunEl.querySelectorAll('.gal-quiz-opt')].find((x) => x.textContent === p.options[0]);
          if (b) b.click();
        }
      }
      timers.push(setTimeout(tick, 400));
    };
    tick();
  }

  function unmount() {
    cancelAnimationFrame(raf);
    (timers || []).forEach(clearTimeout);
    timers = [];
    if (banner) banner.stop();
    if (root) root.remove();
    root = null;
    pantunEl = null;
    walking = false;
  }

  return { mount, unmount, simulatePlay };
})();
