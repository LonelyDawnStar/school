// Both paths sample the same four-second timeline. The video decoder keeps the
// game responsive. The handoff frames use already-composited WebPs, so pausing
// never layers a second title, shutter or background over the illustration.
const Cinema = (() => {
  const fps = 60,
    count = 240,
    duration = count / fps;
  const media = movies.map(({ movie }) => {
    const v = document.createElement("video");
    v.playsInline = true;
    v.preload = "auto";
    v.volume = 0.82;
    v.src = movie;
    v.load();
    return v;
  });
  const sample = document.createElement("canvas");
  sample.width = 1280;
  sample.height = 720;
  const cg = sample.getContext("2d", { alpha: false });
  let current = null,
    token = 0,
    cacheKey = "",
    fallback = null;
  // At most 16 decoded cels are retained here (~56 MiB at 1280×720).
  // File URLs and standalone data URLs both work through HTMLImageElement.
  const first = 45,
    last = 149,
    cache = new Map();
  function cel(k, f) {
    if (f < first || f > last) return null;
    const id = k * count + f;
    let item = cache.get(id);
    if (item) {
      cache.delete(id);
      cache.set(id, item);
      return item;
    }
    const image = new Image();
    item = { image, done: false, ok: false };
    cache.set(id, item);
    if (cache.size > 16) cache.delete(cache.keys().next().value);
    image.decoding = "async";
    // Preload asynchronously. Avoid forcing decode() for every future frame.
    // On a slow device those queued jobs can otherwise outlive the LRU window.
    item.loaded = new Promise((resolve) => {
      image.onload = image.onerror = () => {
        item.ok = image.naturalWidth > 0;
        item.done = true;
        if (!item.ok) console.warn("Could not load cut-in cel", k, f);
        resolve();
      };
      image.src = motionCels[k][f];
    });
    return item;
  }
  function prime(k, f, playing) {
    if (f < first - 12 || f > last + 3) return;
    const target = Math.max(first, Math.min(last, f));
    cel(k, target);
    for (let d = 1; d <= (playing ? 9 : 3); d++) cel(k, target + d);
    if (!playing) for (let d = 1; d <= 3; d++) cel(k, target - d);
  }
  function ready(k, f) {
    prime(k, f, false);
    return cel(k, f)?.done ?? true;
  }
  const originalCine = window.ccCine;
  function drawCel(ctx, k, frame, item) {
    if (item.ok || (item.image.complete && item.image.naturalWidth)) {
      ctx.drawImage(item.image, 0, 0, 1280, 720);
      return;
    }
    // In a damaged installation, an adjacent frame of this same subject
    // (or the final eye closeup) is preferable to a blank or mixed character.
    for (let d = 1; d <= 12; d++)
      for (const f of [frame - d, frame + d]) {
        const neighbor = cache.get(k * count + f);
        if (neighbor?.ok) {
          ctx.drawImage(neighbor.image, 0, 0, 1280, 720);
          return;
        }
      }
    originalCine(ctx, k, first - 1);
  }
  // The renderer uses the original ccCine directly. In a running game clients
  // can also await ccCine(ctx, subject, frame) for exact one-off stills.
  const requests = new WeakMap();
  window.ccCine = async (ctx, k, frame) => {
    const item = cel(k, frame);
    requests.set(ctx, item);
    if (!item) return originalCine(ctx, k, frame);
    if (!item.done) await item.loaded;
    if (requests.get(ctx) === item) drawCel(ctx, k, frame, item);
  };
  function stop() {
    ++token;
    if (current) {
      current.v.pause();
      // Decode the first frame again in the background between activations.
      if (current.v.readyState > 0 && current.v.currentTime > 0)
        current.v.currentTime = 0;
      current = null;
    }
    if (fallback) {
      fallback.pause();
      fallback = null;
    }
  }
  function start(k, offset = 0) {
    stop();
    const v = media[k],
      id = token;
    current = { k, v, stamp: performance.now() - offset * 1000, failed: false };
    v.muted = !sound;
    function alternate() {
      if (id !== token || !current || current.failed) return;
      current.failed = true;
      prime(k, Math.max(first, Math.floor(offset * fps)), true);
      v.pause();
      fallback = new Audio(movies[k].score);
      fallback.volume = 0.8;
      fallback.muted = !sound;
      fallback.currentTime = Math.min(
        duration,
        (performance.now() - current.stamp) / 1000,
      );
      fallback.play().catch(() => {});
    }
    try {
      v.playbackRate = 1;
      if (offset > 0 || v.currentTime > 0.003) v.currentTime = offset;
      v.play().catch((err) => {
        if (id !== token || !current) return;
        // A gamepad press alone may not unlock audio. Keep the film playing.
        if (err.name === "NotAllowedError" && !v.muted) {
          v.muted = true;
          v.play().catch(alternate);
        } else alternate();
      });
    } catch {
      alternate();
    }
  }
  function volume() {
    if (current) current.v.muted = !sound;
    if (fallback) fallback.muted = !sound;
  }
  function paint(k, frame, x = 0, y = 0, w = 1280, h = 720) {
    const v = current?.v;
    // Normal clip playback never waits for or decodes individual WebPs.
    if (
      current?.k === k &&
      !current.failed &&
      v.readyState >= 2 &&
      !v.seeking &&
      Math.abs(v.currentTime - frame / fps) < 0.36
    ) {
      // Absorb a one-off decoder startup delay gradually. Never seek midway.
      if (mode === "cut" && frame > 9 && frame < 175) {
        const lag = frame / fps - v.currentTime;
        if (lag > 0.045 && v.playbackRate === 1)
          v.playbackRate = 1 + Math.min(0.085, lag / 2);
        else if (lag < 0.011 && v.playbackRate !== 1) v.playbackRate = 1;
      } else if (v.playbackRate !== 1) v.playbackRate = 1;
      g.drawImage(v, x, y, w, h);
      return;
    }
    prime(k, frame, !!current);
    const item = cel(k, frame);
    if (item) {
      g.save();
      g.translate(x, y);
      g.scale(w / 1280, h / 720);
      drawCel(g, k, frame, item);
      g.restore();
      return;
    }
    if (cacheKey !== k + ":" + frame) {
      originalCine(cg, k, frame);
      cacheKey = k + ":" + frame;
    }
    g.drawImage(sample, x, y, w, h);
  }
  function battle(k, elapsed) {
    cutFrame = Math.min(count - 1, Math.floor((elapsed * fps) / 1000));
    const open = Math.min(1, elapsed / 95, (duration * 1000 - elapsed) / 225);
    if (open >= 1) {
      paint(k, cutFrame);
      return;
    }
    arena();
    const h = 470 * open * open * (3 - 2 * open),
      c = colors[k];
    g.save();
    function panel(d, color) {
      poly(
        [
          [0, 266 - h - d],
          [1280, 454 - h - d],
          [1280, 454 + h + d],
          [0, 266 + h + d],
        ],
        color,
      );
    }
    panel(10, ink);
    panel(5, c);
    panel(1, paper);
    g.clip();
    paint(k, cutFrame);
    g.restore();
  }
  function review() {
    if (mode !== "gallery" || galleryMode !== 2 || !galleryPlay) {
      stop();
      return;
    }
    galleryTime = galleryTime % duration;
    start(galleryK, galleryTime);
  }
  function advance(now) {
    if (!current || current.k !== galleryK) {
      review();
      return;
    }
    const clock = Math.max(0, (now - current.stamp) / 1000);
    const v = current.v;
    galleryTime =
      !current.failed &&
      !v.seeking &&
      v.readyState >= 2 &&
      Math.abs(clock - v.currentTime) < 0.36
        ? v.currentTime
        : clock;
    if (galleryTime >= duration) {
      galleryTime = 0;
      start(galleryK);
    }
  }
  function pause() {
    galleryPlay = !galleryPlay;
    review();
  }
  function switchActor() {
    galleryK = 1 - galleryK;
    if (galleryMode !== 2 || galleryPlay) galleryTime = 0;
    review();
  }
  return {
    fps,
    count,
    duration,
    ready,
    start,
    stop,
    volume,
    paint,
    battle,
    review,
    advance,
    pause,
    switchActor,
  };
})();
