// The decoder and the per-subject still renderer sample one four-second clock.
// A frame is always complete, including transitions and lettering.
const Cinema = (() => {
  const fps = 60,
    count = 240,
    duration = count / fps;
  // One decoder and one preparation request per chosen subject, including
  // mirror matches. Loading artwork never holds up the game clock.
  const media = Roster.map(({ cutRenderer, id }, k) => ({
    // The original math archive remains available if the replacement art
    // cannot be decoded. Never mix its actor cels with a loaded renderer.
    get cels() {
      return cutRenderer?.ready(id) ? null : motionCels[k];
    },
    missing: false,
  }));
  function prepare(k) {
    const clip = media[k], { movie, cutRenderer, id, base } = Roster[k];
    if (!clip.video) {
      const v = document.createElement("video");
      v.playsInline = true;
      v.preload = "auto";
      v.volume = 0.82;
      v.src = movie;
      v.load();
      clip.video = v;
    }
    if (cutRenderer && !clip.frames) {
      clip.frames = cutRenderer.load(id, base + "cut/").catch((error) => {
        // A missing pose must not freeze the gallery or disable the MP4.
        clip.missing = true;
        console.warn("Could not load cut-in artwork", id, error);
      });
    }
    return clip.frames;
  }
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
    if (!media[k].cels || f < first || f > last) return null;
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
      image.src = media[k].cels[f];
    });
    return item;
  }
  function prime(k, f, playing) {
    if (!media[k].cels || f < first - 12 || f > last + 3) return;
    const target = Math.max(first, Math.min(last, f));
    cel(k, target);
    for (let d = 1; d <= (playing ? 9 : 3); d++) cel(k, target + d);
    if (!playing) for (let d = 1; d <= 3; d++) cel(k, target - d);
  }
  function ready(k, f) {
    const { cutRenderer, id } = Roster[k];
    if (cutRenderer && !media[k].missing) {
      prepare(k);
      return cutRenderer.ready(id);
    }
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
  function drawStill(ctx, k, frame) {
    const { cutRenderer, id } = Roster[k];
    if (cutRenderer?.draw(ctx, id, frame)) return true;
    if (media[k].cels) {
      originalCine(ctx, k, frame);
      return !cutRenderer || media[k].missing;
    }
    // Both the film and its frames may be missing. The model is optional too.
    const model = art["design" + k];
    if (model) ctx.drawImage(model, 0, 0, 1280, 720);
    else {
      ctx.save();
      ctx.fillStyle = ink;
      ctx.fillRect(0, 0, 1280, 720);
      ctx.textAlign = "center";
      ctx.fillStyle = paper;
      ctx.font = "48px Pop";
      ctx.fillText(Roster[k].name, 640, 290);
      ctx.fillStyle = Roster[k].color;
      ctx.font = "112px Pop";
      ctx.fillText(Roster[k].ultimate, 640, 425);
      ctx.restore();
    }
    return false;
  }
  // Clients can also await ccCine(ctx, subject, frame) for exact one-off stills.
  const requests = new WeakMap();
  window.ccCine = async (ctx, k, frame) => {
    const request = {};
    requests.set(ctx, request);
    if (Roster[k].cutRenderer) await prepare(k);
    const item = cel(k, frame);
    if (item && !item.done) await item.loaded;
    if (requests.get(ctx) !== request) return;
    if (item) drawCel(ctx, k, frame, item);
    else drawStill(ctx, k, frame);
  };
  function stopScore() {
    if (!fallback) return;
    fallback.onerror = fallback.oncanplay = null;
    fallback.pause();
    if (fallback.src.startsWith("blob:")) URL.revokeObjectURL(fallback.src);
    fallback = null;
  }
  function stop() {
    ++token;
    if (current) {
      current.v.onerror = null;
      current.v.pause();
      // Decode the first frame again in the background between activations.
      if (current.v.readyState > 0 && current.v.currentTime > 0)
        current.v.currentTime = 0;
      current = null;
    }
    stopScore();
  }
  window.addEventListener("pagehide", stop);
  function start(k, offset = 0) {
    stop();
    prepare(k);
    const v = media[k].video,
      id = token;
    current = { k, v, stamp: performance.now() - offset * 1000, failed: false };
    v.muted = !sound;
    async function playScore(file, backup) {
      // A simple local HTTP server may ignore byte ranges. A small in-memory
      // copy keeps the score seekable on gallery resume or a late video error.
      let data;
      if (window.location?.protocol?.startsWith("http") &&
          performance.now() - current.stamp >= 1000 / fps) {
        try {
          const response = await fetch(file);
          if (response.ok) data = await response.blob();
        } catch { /* The media element can still try its own loader. */ }
      }
      if (id !== token || !current) return;
      fallback = new Audio(data ? URL.createObjectURL(data) : file);
      fallback.volume = 0.8;
      fallback.muted = !sound;
      fallback.onerror = () => {
        if (id !== token) return;
        stopScore();
        if (backup) playScore(backup);
      };
      const position = () => Math.min(duration, (performance.now() - current.stamp) / 1000);
      fallback.currentTime = position();
      if (data) fallback.oncanplay = () => {
        if (id !== token) return;
        fallback.oncanplay = null;
        fallback.currentTime = position();
      };
      fallback.play().catch(() => {});
    }
    function alternate() {
      if (id !== token || !current || current.failed) return;
      current.failed = true;
      v.pause();
      const {cutRenderer, score, legacy} = Roster[k];
      if (!cutRenderer || media[k].missing) {
        prime(k, Math.max(first, Math.floor(offset * fps)), true);
        playScore(legacy?.score || score);
      } else playScore(score, legacy?.score);
    }
    v.onerror = alternate;
    if (v.error || (offset > 0 && v.seekable &&
        (!v.seekable.length || v.seekable.end(0) < offset))) return alternate();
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
    if (Roster[k].cutRenderer) prepare(k);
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
      cacheKey = drawStill(cg, k, frame) ? k + ":" + frame : "";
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
      c = colors[cutOwner];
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
  function switchActor(dir = 1) {
    galleryK = nextSubject(galleryK, dir);
    if (galleryMode !== 2 || galleryPlay) galleryTime = 0;
    review();
  }
  return {
    fps,
    count,
    duration,
    prepare,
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
