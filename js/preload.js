/* =========================================================================
   PRELOAD: download upcoming videos, voiceovers and pictures in the background
   so cutscenes and acts start instantly instead of on a black screen.

     Preload.media(url, urgent)  fetch a video/audio file into memory (blob URL)
     Preload.image(url)          warm the browser image cache
     Preload.src(url)            the in-memory copy if ready, else the normal URL
   ========================================================================= */
(function () {
  const MAX_PARALLEL = 2;          // keep bandwidth for whatever is playing right now
  const cache = new Map();         // url -> { blobUrl, promise, run, started }
  const queue = [];
  const images = new Map();        // url -> Image (kept so the cache entry stays alive)
  let active = 0;

  const conn = navigator.connection;
  const saveData = !!(conn && conn.saveData);
  // fetch() does not work from file://; there the browser just loads files on demand.
  const canFetch = location.protocol === 'http:' || location.protocol === 'https:';

  function pump() {
    while (active < MAX_PARALLEL && queue.length) {
      const entry = queue.shift();
      active += 1;
      entry.started = true;
      entry.run().finally(() => { active -= 1; pump(); });
    }
  }

  function media(url, urgent) {
    if (!url || !canFetch) return Promise.resolve(url);
    let entry = cache.get(url);
    if (entry) {
      // Already queued: jump the line if it is needed next.
      if (urgent && !entry.started) {
        const i = queue.indexOf(entry);
        if (i > 0) { queue.splice(i, 1); queue.unshift(entry); }
      }
      return entry.promise;
    }
    entry = { blobUrl: null, started: false };
    entry.promise = new Promise((resolve) => {
      entry.run = () => fetch(url)
        .then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })
        .then((blob) => { entry.blobUrl = URL.createObjectURL(blob); resolve(entry.blobUrl); })
        .catch(() => { cache.delete(url); resolve(url); }); // fall back to normal streaming
    });
    cache.set(url, entry);
    if (urgent) queue.unshift(entry); else queue.push(entry);
    pump();
    return entry.promise;
  }

  function image(url) {
    if (!url || images.has(url)) return;
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    images.set(url, img);
  }

  function src(url) {
    const entry = url && cache.get(url);
    return (entry && entry.blobUrl) || url;
  }

  /** Queue a mixed list: images go to the image cache, video/audio to memory. */
  function assets(list, urgent) {
    (list || []).forEach((url) => {
      if (!url) return;
      if (/\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(url)) image(url);
      else if (!saveData || /\.(mp3|ogg|m4a|wav)(\?|$)/i.test(url)) media(url, urgent); // skip big videos on Data Saver
    });
  }

  window.Preload = { media, image, src, assets, saveData };
})();
