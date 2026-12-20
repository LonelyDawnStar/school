// The decoder and the per-subject still renderer sample the casting subject’s clock.
// A frame is always complete, including transitions and lettering.
const Cinema = (() => {
  const fps = 60;
  function countFor(k) {
    const count = Roster[k]?.pack?.cut?.count;
    return Number.isInteger(count) && count > 0 ? count : 240;
  }
  const durationFor = k => countFor(k) / fps;
  function activeSubject() {
    if (mode === "gallery") return galleryK;
    // A copy still plays the caster's own cut-in.
    if (mode === "cut") return players[cutOwner].k;
    return current?.k;
  }
  // One decoder and one preparation request per chosen subject, including
  // mirror matches. Loading artwork never holds up the game clock.
  const media = Roster.map(() => ({}));
  function prepareFrames(k) {
    const clip = media[k], {cutRenderer, id, base} = Roster[k];
    if (!clip.frames) {
      clip.frames = cutRenderer.load(id, base + "cut/").catch(error => {
        // Resolve the paused seek even with a missing image. The film and the
        // fight clock must keep working independently of the still renderer.
        clip.missing = true;
        console.warn("Could not load cut-in artwork", id, error);
      });
    }
    return clip.frames;
  }
  // Match and gallery share illustrated layers, but variants have independent
  // decoders. An opponent switching eras must not replace the playing movie.
  function formFor(k) {
    const r=Roster[k];
    if (!r.pack?.cut?.subjects?.[r.id]?.forms) return 0;
    const v=mode==='gallery'?globalThis.galleryEra:
      mode==='cut' && players[cutOwner]?.k===k?players[cutOwner].castEra:0;
    return v===1||v===2 ? v : 0;
  }
  const alternates = new Map();
  function decoder(k,form) {
    if (!form) return media[k];
    const key=k+':'+form;
    if (!alternates.has(key))alternates.set(key,{});
    return alternates.get(key);
  }
  function movieURL(k,form) {
    const r=Roster[k];
    return form ? r.base+r.pack.cut.subjects[r.id].forms[form].video : r.movie;
  }
  async function preload(progress) {
    // Keep compressed films in the document, not twenty live video decoders.
    // A file:// launch can read the original local files directly.
    const movies=[];
    const fetchMovies=typeof fetch==="function" && typeof URL.createObjectURL==="function"
      && /^(https?|classclash):$/.test(window.location?.protocol);
    if (fetchMovies) Roster.forEach(({id,pack},k)=>{
      const count=pack.cut.subjects[id].forms?.length || 1;
      for(let form=0;form<count;form++)movies.push({k,form});
    });
    let done=0;
    const total=Roster.length+movies.length;
    const layers=Array.from(Roster.keys());
    async function stills(){
      while(layers.length){
        await prepareFrames(layers.shift());
        progress(++done/total);
      }
    }
    async function films(){
      while(movies.length){
        const {k,form}=movies.shift(), clip=decoder(k,form);
        if(!clip.movieURL && !clip.video){
          const url=movieURL(k,form);
          try {
            const response=await fetch(url,{signal:globalThis.AbortSignal?.timeout?.(60000)});
            if(!response.ok)throw Error(String(response.status));
            const blob=await response.blob();
            if(!blob.size || blob.type.startsWith("text/"))throw Error("영상 파일 오류");
            clip.movieURL=URL.createObjectURL(blob);
          } catch(error) {
            // A failed download must not strand the booth on the splash screen.
            // prepare() will try the original URL, with the usual still fallback.
            console.warn("컷인 사전 로드 실패",url,error.message);
          }
        }
        progress(++done/total);
      }
    }
    await Promise.all([stills(),films(),films()]);
  }
  function prepare(k, form = formFor(k)) {
    const clip = decoder(k,form);
    if (!clip.video) {
      const v = document.createElement("video");
      v.playsInline = true;
      v.preload = "auto";
      v.volume = 0.82;
      v.src = clip.movieURL || movieURL(k,form);
      v.load();
      clip.video = v;
    }
    return prepareFrames(k);
  }
  const sample = document.createElement("canvas");
  sample.width = 1280;
  sample.height = 720;
  const cg = sample.getContext("2d", { alpha: false });
  let current = null,
    token = 0,
    cacheKey = "",
    fallback = null;
  function ready(k) {
    // Stepping a gallery frame only needs the layers, not a movie download.
    prepareFrames(k);
    const {cutRenderer, id} = Roster[k];
    return media[k].missing || cutRenderer.ready(id);
  }
  function drawStill(ctx, k, frame, form) {
    const {cutRenderer, id, name, color, ultimate} = Roster[k];
    if (cutRenderer.draw(ctx, id, frame, form)) return true;
    // Last resort when the media cannot be decoded. Never switch to old art.
    ctx.save();
    ctx.fillStyle = ink;
    ctx.fillRect(0, 0, 1280, 720);
    // During the projection, battleLayer adds the selected name. Keep this
    // temporary background clear if both the film and layers are unavailable.
    if (projectedSubject(k, frame)) {
      ctx.restore();
      return false;
    }
    ctx.textAlign = "center";
    ctx.fillStyle = paper;
    ctx.font = "48px Pop";
    ctx.fillText(name, 640, 290);
    ctx.fillStyle = color;
    ctx.font = "112px Pop";
    ctx.fillText(Roster[k].pack?.heritage?.eraUltimates?.[form]??ultimate, 640, 425);
    ctx.restore();
    return false;
  }
  function stopScore() {
    if (!fallback) return;
    fallback.onerror = fallback.oncanplay = null;
    fallback.pause();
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
  window.addEventListener("pagehide", event => {
    stop();
    for (const clip of [...media,...alternates.values()]) {
      if (clip.movieURL && !event?.persisted) URL.revokeObjectURL(clip.movieURL);
      if (clip.scoreURL) URL.revokeObjectURL(clip.scoreURL);
      clip.scoreURL = clip.audio = clip.scoreData = null;
    }
  });
  function start(k, offset = 0) {
    stop();
    const form=formFor(k);
    prepare(k,form);
    const v = decoder(k,form).video,
      id = token;
    current = { k, v, form, stamp: performance.now() - offset * 1000, failed: false };
    const subject = Roster[k];
    if (mode === "cut" && ["physics", "chemistry", "biology"].includes(subject.id)) {
      // Select a picture source per activation. The video still owns audio.
      current.science = { layers: subject.cutRenderer.ready(subject.id), shown: false, pts: -1 };
      cacheKey = "";
    }
    v.muted = !sound;
    async function playScore() {
      // Reuse the same audio element across seeks. On HTTP a single short
      // blob keeps the score seekable even on servers without range support.
      const clip = decoder(k,form);
      const file = form ? subject.base+subject.pack.cut.subjects[subject.id].forms[form].fallbackSound : subject.score;
      if (!clip.audio) {
        if (window.location?.protocol?.startsWith("http")) {
          clip.scoreData ??= fetch(file).then(r => r.ok ? r.blob() : null).catch(() => null);
          const data = await clip.scoreData;
          if (id !== token || !current) return;
          if (data) clip.scoreURL = URL.createObjectURL(data);
        }
        clip.audio = new Audio(clip.scoreURL || file);
      }
      fallback = clip.audio;
      fallback.volume = 0.8;
      fallback.muted = !sound;
      fallback.onerror = () => {
        if (id !== token) return;
        stopScore();
      };
      const position = () => Math.min(durationFor(k), (performance.now() - current.stamp) / 1000);
      fallback.currentTime = position();
      if (clip.scoreURL && fallback.readyState < 3) fallback.oncanplay = () => {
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
      playScore();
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
    const panel=mode==="cut" && Roster[k].id==="informatics" && frame>=192;
    const science = current?.k === k && current.science;
    const decoded = current?.k === k && !current.failed && v.readyState >= 2 && !v.seeking;
    // Keep projected text within the moving brackets when a decoder lags.
    // A late movie frame can be drawn directly from the same subject’s layers.
    if (
      decoded &&
      Math.abs(v.currentTime - frame / fps) < (panel && Roster[k].cutRenderer.ready("informatics") ? .05 : .36)
    ) {
      // Absorb a one-off decoder startup delay gradually. Never seek midway.
      if (mode === "cut" && frame > 9 && frame < 175) {
        const lag = frame / fps - v.currentTime;
        if (lag > 0.045 && v.playbackRate === 1)
          v.playbackRate = 1 + Math.min(0.085, lag / 2);
        else if (lag < 0.011 && v.playbackRate !== 1) v.playbackRate = 1;
      } else if (v.playbackRate !== 1) v.playbackRate = 1;
      if (!science) {
        g.drawImage(v, x, y, w, h);
        return;
      }
    }
    if (science) {
      const {cutRenderer, id} = Roster[k];
      // Late artwork may take over only before the first picture or on a fatal error.
      if (!science.layers && !decoded && (!science.shown || current.failed))
        science.layers = cutRenderer.ready(id);
      if (science.layers) {
        if (cutRenderer.draw(cg, id, frame)) science.shown = true;
      } else if (decoded && v.currentTime >= science.pts) {
        cg.drawImage(v, 0, 0, 1280, 720);
        science.pts = v.currentTime;
        science.shown = true;
      }
      // Hold the last good frame while a stream is buffering or seeking.
      if (science.shown) g.drawImage(sample, x, y, w, h);
      else arena();
      return;
    }
    prepareFrames(k);
    const form=current?.k===k?current.form:formFor(k);
    const key=k+":"+form+":"+frame;
    if (cacheKey !== key) {
      cacheKey = drawStill(cg, k, frame, form) ? key : "";
    }
    g.drawImage(sample, x, y, w, h);
  }
  // Result is selected exactly once by the fighter. Draw outside the frame
  // cache so the same movie can show different results in successive rounds.
  function projectedSubject(k, frame) {
    if (mode !== "cut" || Roster[k].id !== "informatics" || frame < 198 || frame >= 231) return;
    const p = players[cutOwner];
    const subject = Roster[p?.callK];
    if (p?.k === k && subject?.id !== "informatics") return subject;
  }
  function callSign(k,frame) {
    const subject = projectedSubject(k, frame);
    if (!subject) return;
    const t=clamp((frame-174)/26);
    const x=636-6*Math.cos(.12*frame),y=377+31*t*t*(3-2*t);
    const alpha=clamp((frame-197)/3)*clamp((231-frame)/6);
    g.save();
    g.globalAlpha*=alpha;
    g.translate(x,y);
    g.transform(1,0,-.066,1,0,0);
    g.textAlign="center";
    g.textBaseline="alphabetic";
    g.lineJoin="round";
    const label=subject.name;
    const font=size=>size+'px Pop,"Malgun Gothic",sans-serif';
    g.font=font(128);
    const width=g.measureText(label).width;
    g.font=font(Math.floor(128*Math.min(1,476/Math.max(1,width))));
    const m=g.measureText(label);
    const dy=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
    const dx=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2;
    g.strokeStyle="#01cce9";
    g.lineWidth=12;
    g.strokeText(label,dx,dy+6);
    g.strokeStyle="#081b37";
    g.lineWidth=10;
    g.strokeText(label,dx,dy);
    const color=g.createLinearGradient(0,-45,0,51);
    color.addColorStop(0,"#ffffff");
    color.addColorStop(.55,"#e2ffff");
    color.addColorStop(1,"#60f4ff");
    g.fillStyle=color;
    g.fillText(label,dx,dy);
    g.restore();
  }
  function battleLayer(k,frame) {
    paint(k,frame);
    callSign(k,frame);
  }
  function battle(k, elapsed) {
    const count = countFor(k);
    // A nominal 60 Hz boundary can evaluate to 31.999999999999996.
    // Snap only that rounding error. Do not move the cut or unlock clocks.
    cutFrame = Math.min(count - 1, Math.floor(elapsed * fps / 1000 + 1e-7));
    const open = Math.max(0, Math.min(1, elapsed / 95, (count * 1000 / fps - elapsed) / 225));
    if (open >= 1) {
      battleLayer(k, cutFrame);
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
    battleLayer(k, cutFrame);
    g.restore();
  }
  function review() {
    if (mode !== "gallery" || galleryMode !== 2 || !galleryPlay) {
      stop();
      return;
    }
    galleryTime %= durationFor(galleryK);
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
    if (galleryTime >= durationFor(galleryK) || (!current.failed && !v.seeking && v.ended)) {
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
    globalThis.galleryEra=0;
    if (galleryAction>=sequences.length) galleryAction=0;
    if (galleryMode !== 2 || galleryPlay) galleryTime = 0;
    else if (galleryTime >= durationFor(galleryK))
      galleryTime = (countFor(galleryK) - 1 + 0.001) / fps;
    review();
  }
  return {
    fps,
    get count() { return countFor(activeSubject()); },
    get duration() { return durationFor(activeSubject()); },
    prepare,
    preload,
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
