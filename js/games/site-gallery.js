/* =========================================================================
   DISCOVERY SITE: Spirit Gallery · "Spirit Curator"
   Part 1: a storm of wind has scattered the gallery's name labels. Six
   carvings stand on their pedestals, each with the clue from its museum
   panel; drag every name label onto the right carving.
   Part 2: the Seal of Excellence. Answer four questions about how carvings
   earn the seal, and see one awarded.
   Text lives in CONTENT.gallery; art in ASSETS.sites.gallery.
   ========================================================================= */
window.Games = window.Games || {};
window.Games.gallery = (function () {
  // Where each carving stands on the painted pedestals (% of the stage).
  const SPOTS = [12.6, 28.2, 43.8, 59.2, 74.8, 89.6];

  let root, opts, hud, banner, card, timers;
  let slots, tray, quizEl, placed, quizIdx;

  function mount(host, o) {
    opts = o;
    timers = [];
    const A = ASSETS.sites.gallery;
    root = SiteKit.stage('site-gallery', A.bg);
    hud = SiteKit.hud(root, 'Spirit Curator');
    banner = SiteKit.banner(root);

    const list = CONTENT.gallery.carvings;
    slots = [];
    list.forEach((c, i) => {
      const img = UI.el('img', { class: 'gal-carving', src: A.carvings[c.key], alt: 'A carving waiting for its name', draggable: 'false' });
      const plaque = UI.el('div', { class: 'gal-plaque' }, [
        UI.el('div', { class: 'gal-plaque-name', text: '?' }),
        UI.el('p', { class: 'gal-plaque-clue', text: c.clue })
      ]);
      const slot = UI.el('div', { class: 'gal-slot', style: { left: SPOTS[i] + '%' } }, [img, plaque]);
      root.appendChild(slot);
      slots.push({ key: c.key, el: slot, plaque: plaque, done: false });
    });

    tray = UI.el('div', { class: 'gal-tray' });
    UI.shuffle(list).forEach((c) => {
      const label = UI.el('button', { class: 'gal-label', text: c.name, 'aria-label': 'Name label: ' + c.name });
      SiteKit.drag(label, {
        enabled: () => !label.classList.contains('used'),
        onDrop: (x, y) => dropLabel(c, label, x, y)
      });
      tray.appendChild(label);
    });
    root.appendChild(tray);

    quizEl = UI.el('div', { class: 'gal-quiz hidden' });
    root.appendChild(quizEl);

    card = SiteKit.card(root, {
      image: A.carvings.harimau,
      kicker: 'The Spirit Gallery',
      title: 'Spirit Curator',
      text: CONTENT.gallery.intro,
      how: [['🔍', 'Read the clue under each carving'], ['✋', 'Drag the matching name onto it']],
      button: 'Restore the labels',
      onGo: () => { tray.classList.add('on'); }
    });

    host.appendChild(root);
    placed = 0;
    renderHud();
  }

  /* ------------------------------ labels ------------------------------ */
  function dropLabel(c, label, x, y) {
    const slot = slots.find((s) => !s.done && (SiteKit.over(s.plaque, x, y) || SiteKit.over(s.el.querySelector('.gal-carving'), x, y)));
    if (!slot) return false;
    if (slot.key !== c.key) {
      AudioFX.play('wrong');
      slot.el.classList.remove('shake'); void slot.el.offsetWidth; slot.el.classList.add('shake');
      banner.show('Not this one', 'Read the clue again', 'That name belongs to another spirit. Look closely at the carving and its clue.', { warn: true, ms: 2400 });
      return false;
    }
    slot.done = true;
    label.classList.add('used');
    label.style.transform = '';
    slot.plaque.querySelector('.gal-plaque-name').textContent = c.name;
    slot.el.classList.add('named');
    AudioFX.play('match');
    const r = root.getBoundingClientRect();
    const p = slot.plaque.getBoundingClientRect();
    UI.burst(root, p.left - r.left + p.width / 2, p.top - r.top, 10, 'sparkle');
    banner.show('Restored', c.name, c.fact, { ms: 6500 });
    placed += 1;
    renderHud();
    if (placed === slots.length) timers.push(setTimeout(sealIntro, 1600));
    return true;
  }

  /* ------------------------------ the seal ------------------------------ */
  function sealIntro() {
    tray.classList.remove('on');
    AudioFX.play('chime');
    card.show({
      image: ASSETS.sites.gallery.seal,
      kicker: 'Every label is back',
      title: 'The Seal of Excellence',
      text: CONTENT.gallery.sealIntro,
      how: [['❓', 'Answer 4 questions about the Seal'], ['🔁', 'Wrong answer? Just try again']],
      button: 'Judge the carvings',
      onGo: () => { quizIdx = 0; quizEl.classList.remove('hidden'); renderQuiz(); }
    });
  }

  function renderQuiz() {
    const q = CONTENT.gallery.quiz[quizIdx];
    quizEl.innerHTML = '';
    const opts2 = UI.shuffle(q.options.map((text, i) => ({ text: text, right: i === 0 })));
    quizEl.appendChild(UI.el('div', { class: 'gal-quiz-kicker', text: 'Question ' + (quizIdx + 1) + ' of ' + CONTENT.gallery.quiz.length }));
    quizEl.appendChild(UI.el('p', { class: 'gal-quiz-q', text: q.q }));
    quizEl.appendChild(UI.el('div', { class: 'gal-quiz-options' }, opts2.map((op) => UI.el('button', {
      class: 'gal-quiz-opt', text: op.text,
      onclick: (e) => answer(op.right, e.currentTarget, q)
    }))));
    hud.set('Seal ' + quizIdx + ' / ' + CONTENT.gallery.quiz.length);
    hud.progress(quizIdx / CONTENT.gallery.quiz.length);
  }

  function answer(right, btn, q) {
    if (UI.isBlocked() || quizEl.classList.contains('locked')) return;
    if (!right) {
      AudioFX.play('wrong');
      btn.classList.add('wrong');
      btn.disabled = true;
      return;
    }
    AudioFX.play('match');
    btn.classList.add('right');
    quizEl.classList.add('locked');
    banner.show('Correct', q.title, q.explain, { ms: 6000 });
    timers.push(setTimeout(() => {
      quizEl.classList.remove('locked');
      quizIdx += 1;
      if (quizIdx < CONTENT.gallery.quiz.length) renderQuiz();
      else award();
    }, 1500));
  }

  function award() {
    quizEl.classList.add('hidden');
    hud.set('Seal awarded');
    hud.progress(1);
    AudioFX.play('victory');
    const seal = UI.el('img', { class: 'gal-award', src: ASSETS.sites.gallery.seal, alt: 'A seal of excellence' });
    root.appendChild(seal);
    timers.push(setTimeout(() => opts.onComplete({}), 2400));
  }

  function renderHud() {
    hud.set('Labels ' + placed + ' / ' + slots.length);
    hud.progress(placed / slots.length);
  }

  // Dev shortcut (?screen=site_gallery_play): place every label, answer every question.
  function simulatePlay() {
    const tick = () => {
      if (!root) return;
      if (!UI.isBlocked()) {
        const btn = root.querySelector('.site-card:not(.hidden) .site-card-btn');
        if (btn) btn.click();
        else if (!quizEl.classList.contains('hidden')) {
          const q = CONTENT.gallery.quiz[quizIdx];
          const b = [...quizEl.querySelectorAll('.gal-quiz-opt')].find((x) => q && x.textContent === q.options[0]);
          if (b) b.click();
        } else {
          const label = [...tray.querySelectorAll('.gal-label:not(.used)')][0];
          if (label) {
            const c = CONTENT.gallery.carvings.find((k) => k.name === label.textContent);
            const s = slots.find((k) => k.key === c.key);
            const p = s.plaque.getBoundingClientRect();
            dropLabel(c, label, p.left + p.width / 2, p.top + p.height / 2);
          }
        }
      }
      timers.push(setTimeout(tick, 400));
    };
    tick();
  }

  function unmount() {
    (timers || []).forEach(clearTimeout);
    timers = [];
    if (banner) banner.stop();
    if (root) root.remove();
    root = null;
  }

  return { mount, unmount, simulatePlay };
})();
