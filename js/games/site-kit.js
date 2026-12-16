/* =========================================================================
   SITE KIT: shared pieces for the discovery-site games.
     SiteKit.stage(cls, bg)        16:9 stage with a background picture
     SiteKit.hud(root, title)      top-left title, status text and progress bar
     SiteKit.banner(root)          a story banner that slides in on the right
     SiteKit.card(root, opts)      a centred card (start screen, phase change)
     SiteKit.drag(el, opts)        pointer drag that springs back unless dropped
     SiteKit.over(el, x, y)        is the screen point (x, y) inside el?
   Nothing here pauses the game; every game freezes itself with UI.isBlocked().
   ========================================================================= */
(function () {
  const Kit = {
    stage(cls, bg) {
      const root = UI.el('div', { class: 'stage site-stage ' + (cls || '') });
      if (bg) root.appendChild(UI.el('img', { class: 'stage-bg', src: bg, alt: '', draggable: 'false' }));
      root.appendChild(UI.el('div', { class: 'stage-vignette' }));
      return root;
    },

    hud(root, title) {
      const label = UI.el('div', { class: 'site-hud-title', text: title });
      const status = UI.el('div', { class: 'site-hud-status' });
      const fill = UI.el('span');
      root.appendChild(UI.el('div', { class: 'site-hud' }, [
        UI.el('div', { class: 'site-hud-row' }, [label, status]),
        UI.el('div', { class: 'site-hud-bar' }, [fill])
      ]));
      return {
        title(t) { label.textContent = t; },
        set(t) { status.textContent = t; },
        progress(k) { fill.style.width = Math.max(0, Math.min(1, k)) * 100 + '%'; }
      };
    },

    banner(root) {
      const kicker = UI.el('div', { class: 'site-banner-kicker' });
      const title = UI.el('div', { class: 'site-banner-title' });
      const text = UI.el('p', { class: 'site-banner-text' });
      const el = UI.el('div', { class: 'site-banner', role: 'status', 'aria-live': 'polite' }, [kicker, title, text]);
      root.appendChild(el);
      let timer = 0;
      return {
        show(k, t, body, opts) {
          const o = opts || {};
          kicker.textContent = k || '';
          title.textContent = t || '';
          text.textContent = body || '';
          el.classList.toggle('warn', !!o.warn);
          el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
          clearTimeout(timer);
          timer = setTimeout(() => el.classList.remove('show'), o.ms || 7000);
        },
        hide() { clearTimeout(timer); el.classList.remove('show'); },
        stop() { clearTimeout(timer); }
      };
    },

    // opts: { kicker, title, text, how, button, image, onGo }
    // How-to-play as short icon steps: [['👆', 'Tap each object'], ...]. One idea per line.
    steps(list) {
      return UI.el('ul', { class: 'how-steps' }, (list || []).map(([icon, words]) =>
        UI.el('li', {}, [UI.el('span', { class: 'how-ico', text: icon, 'aria-hidden': 'true' }), UI.el('span', { text: words })])));
    },

    card(root, opts) {
      const img = UI.el('img', { class: 'site-card-img', alt: '', draggable: 'false' });
      const kicker = UI.el('div', { class: 'site-card-kicker' });
      const title = UI.el('h3', { class: 'site-card-title' });
      const text = UI.el('p', { class: 'site-card-text' });
      const how = UI.el('div', { class: 'site-card-how' });
      const btn = UI.el('button', { class: 'btn-wood site-card-btn' });
      const el = UI.el('div', { class: 'site-card hidden' }, [img, UI.el('div', { class: 'site-card-body' }, [kicker, title, text, how, btn])]);
      root.appendChild(el);
      let go = null;
      btn.addEventListener('click', () => {
        if (UI.isBlocked() || !go) return;
        AudioFX.play('click');
        const f = go;
        go = null;
        el.classList.add('hidden');
        f();
      });
      const api = {
        show(o) {
          img.classList.toggle('hidden', !o.image);
          if (o.image) img.src = o.image;
          kicker.textContent = o.kicker || '';
          title.textContent = o.title || '';
          text.textContent = o.text || '';
          how.textContent = '';
          if (Array.isArray(o.how)) how.appendChild(Kit.steps(o.how));
          else how.textContent = o.how || '';
          how.classList.toggle('hidden', !o.how || !o.how.length);
          btn.textContent = o.button || 'Begin';
          go = o.onGo;
          el.classList.remove('hidden');
          el.classList.remove('shown'); void el.offsetWidth; el.classList.add('shown');
        },
        hide() { go = null; el.classList.add('hidden'); }
      };
      if (opts) api.show(opts);
      return api;
    },

    // opts: { enabled(), onStart(), onMove(x, y), onDrop(x, y) -> true if it landed }
    drag(el, opts) {
      let sx = 0, sy = 0, active = false;
      el.style.touchAction = 'none';
      el.addEventListener('pointerdown', (e) => {
        if (UI.isBlocked() || (opts.enabled && !opts.enabled())) return;
        e.preventDefault();
        active = true;
        sx = e.clientX; sy = e.clientY;
        el.setPointerCapture(e.pointerId);
        el.classList.add('dragging');
        el.style.transition = 'none';
        if (opts.onStart) opts.onStart();
      });
      el.addEventListener('pointermove', (e) => {
        if (!active) return;
        el.style.transform = 'translate(' + (e.clientX - sx) + 'px,' + (e.clientY - sy) + 'px)';
        if (opts.onMove) opts.onMove(e.clientX, e.clientY);
      });
      const end = (e) => {
        if (!active) return;
        active = false;
        el.classList.remove('dragging');
        const landed = opts.onDrop ? opts.onDrop(e.clientX, e.clientY) : false;
        if (!landed) {
          el.style.transition = 'transform 0.3s ease';
          el.style.transform = '';
        }
      };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
    },

    over(el, x, y) {
      const r = el.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    },

    // A centred point of el, in % of root (for placing things).
    pctIn(el, root) {
      const a = el.getBoundingClientRect(), b = root.getBoundingClientRect();
      return { x: (a.left + a.width / 2 - b.left) / b.width * 100, y: (a.top + a.height / 2 - b.top) / b.height * 100 };
    }
  };

  window.SiteKit = Kit;
})();
