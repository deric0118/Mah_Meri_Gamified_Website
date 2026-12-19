/* =========================================================================
   DISCOVERY SITE: Healer's Hall (an exhibit room, not a game)
   The Mah Meri healing rites are real practices, so this place is only for
   looking and reading. Four objects stand on plinths: the Sembuang, the
   Ancak, the Balai (Rumah Semangat) and the Sampan. Open each one to read
   its stage of the ritual (text from the museum boards, CONTENT.healer),
   read aloud by Moyang (ASSETS.sites.healer.voice);
   once all four are seen, the hall restores its Spirit Archive entry.
   ========================================================================= */
window.Games = window.Games || {};
window.Games.healer = (function () {
  // Where each object stands on the painted plinths (% of the stage).
  const PLINTHS = [[22, 64], [41, 64], [60.5, 64], [78.5, 64]];

  let root, opts, hud, card, seen, voice = null;

  // Moyang reads the board aloud while its card is open; closing the card stops him.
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
    const p = a.play();
    if (p && p.catch) p.catch(() => {});
  }

  function hush() {
    if (!voice) return;
    voice.pause();
    voice.removeAttribute('src');
    voice.load();
    voice = null;
  }

  function mount(host, o) {
    opts = o;
    const A = ASSETS.sites.healer;
    root = SiteKit.stage('site-healer', A.bg);
    hud = SiteKit.hud(root, 'The Healer\'s Hall');
    seen = new Set();

    CONTENT.healer.exhibits.forEach((ex, i) => {
      const [x, y] = PLINTHS[i];
      const btn = UI.el('button', {
        class: 'heal-object', style: { left: x + '%', top: y + '%' },
        'aria-label': 'Look at the ' + ex.name,
        onclick: () => open(ex, btn)
      }, [
        UI.el('img', { src: A.objects[ex.key], alt: '', draggable: 'false' }),
        UI.el('span', { class: 'heal-tag', text: ex.name })
      ]);
      root.appendChild(btn);
    });

    card = SiteKit.card(root, {
      image: A.objects.sembuang,
      kicker: 'The Healer\'s Hall',
      title: 'A quiet room',
      text: CONTENT.healer.intro,
      how: [['👆', 'Tap each object to read about it'], ['🕊️', 'Nothing to win: just look and listen']],
      button: 'Enter quietly',
      onGo: () => root.classList.add('open')
    });
    host.appendChild(root);
    renderHud();
  }

  function open(ex, btn) {
    if (UI.isBlocked() || !root.classList.contains('open')) return;
    AudioFX.play('flip');
    speak(ASSETS.sites.healer.voice[ex.key]);
    card.show({
      image: ASSETS.sites.healer.objects[ex.key],
      kicker: ex.kicker,
      title: ex.name,
      text: ex.text,
      button: 'Back to the hall',
      onGo: () => {
        hush();
        seen.add(ex.key);
        btn.classList.add('seen');
        renderHud();
        if (seen.size === CONTENT.healer.exhibits.length) leaveCard();
      }
    });
  }

  function leaveCard() {
    AudioFX.play('chime');
    card.show({
      image: ASSETS.sites.healer.objects.sampan,
      kicker: 'All four seen',
      title: 'Leave the hall',
      text: CONTENT.healer.outro,
      button: 'Leave quietly',
      onGo: () => opts.onComplete({})
    });
  }

  function renderHud() {
    hud.set('Seen ' + seen.size + ' / ' + CONTENT.healer.exhibits.length);
    hud.progress(seen.size / CONTENT.healer.exhibits.length);
  }

  // Dev shortcut (?screen=site_healer_play)
  function simulatePlay() {
    const tick = () => {
      if (!root) return;
      if (!UI.isBlocked()) {
        const btn = root.querySelector('.site-card:not(.hidden) .site-card-btn');
        if (btn) btn.click();
        else { const o = root.querySelector('.heal-object:not(.seen)'); if (o) o.click(); }
      }
      setTimeout(tick, 400);
    };
    tick();
  }

  function unmount() {
    hush();
    if (root) root.remove();
    root = null;
  }

  return { mount, unmount, simulatePlay };
})();
