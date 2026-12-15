// Pointer access to menus is useful for enabling browser sound and fullscreen.
// All combat actions and all menu paths are available through the two pads.
function at(e) {
  const r = canvas.getBoundingClientRect();
  const x = ((e.clientX - r.left) * W) / r.width,
    y = ((e.clientY - r.top) * H) / r.height;
  return buttons.findIndex(
    (b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h,
  );
}
canvas.onpointermove = (e) => {
  if (mode === "cut") return;
  hover = at(e);
  if (hover >= 0 && !buttons[hover].pointerOnly) cursor = hover;
  canvas.style.cursor = hover >= 0 ? "pointer" : "default";
};
canvas.onpointerdown = (e) => {
  if (mode === "cut") return;
  audio(true);
  buttons[at(e)]?.fn();
};
function toggleSound() {
  sound = !sound;
  if (sound) audio(true);
  Cinema.volume();
}
function fullScreen() {
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  else document.documentElement.requestFullscreen?.().catch(() => {});
}
function openCuts() {
  change("gallery");
  gallerySwitch(2);
}
function seekFrame(delta) {
  if (galleryMode === 1) return gallerySeek(delta);
  const { fps, count } = Cinema;
  galleryPlay = false;
  Cinema.stop();
  galleryTime =
    (((Math.floor(galleryTime * fps) + delta + count) % count) + 0.001) / fps;
}
function menuInput(input) {
  if (!input.size) return;
  const has = (code) => input.has(code);
  if (mode==="demo") {
    if (has("B") || has("Menu")) leaveDemo();
    else if (has("Left") || has("Right")) startDemo(reel.index+(has("Left")?-1:1));
    else if (has("A")) reel.paused=!reel.paused;
    return;
  }
  if (mode === "gallery") {
    if (has("B")) {
      if (galleryFull) galleryFull = false;
      else change("home");
    } else if (has("LB") || has("RB")) {
      gallerySwitch((galleryMode + (has("LB") ? 2 : 1)) % 3);
    } else if (has("Left") || has("Right")) Cinema.switchActor(has("Left") ? -1 : 1);
    else if (galleryMode === 0 && has("A")) toggleIllustration();
    else if (galleryMode === 1 && (has("Up") || has("Down")))
      galleryStep(has("Up") ? -1 : 1);
    else if (galleryMode === 1 && has("X")) flipGallery();
    else if (galleryMode === 2 && has("X")) {
      Cinema.stop();
      galleryPlay = false;
      galleryTime = 95.001 / Cinema.fps;
    } else if (galleryMode === 2 && has("Y")) galleryFull = !galleryFull;
    else if (galleryMode && (has("LT") || has("RT")))
      seekFrame(has("LT") ? -1 : 1);
    else if (galleryMode && has("A")) Cinema.pause();
    return;
  }
  if (mode === "home" && has("Y")) {
    openCuts();
    return;
  }
  if (mode === "pause" && (has("B") || has("Menu"))) {
    Pad.resume();
    return;
  }
  if (mode === "help") {
    if (has("B")) change("home");
    else if (has("X")) startDemo();
    return;
  }
  if (mode === "result" && has("B")) {
    change("home");
    return;
  }
  const entries = buttons.filter((b) => !b.pointerOnly);
  if (!entries.length) return;
  if (
    has("Up") ||
    has("Down") ||
    ((has("Left") || has("Right")) && mode === "result")
  ) {
    const step = has("Up") || has("Left") ? -1 : 1;
    cursor = (cursor + step + entries.length) % entries.length;
    tone(470, 680, 0.067);
  }
  if (has("A")) entries[cursor]?.fn();
}
function loop(now) {
  const dt = clamp((now - prev) / 1000, 0, 0.06);
  prev = now;
  const was = mode;
  Combat12.clock(now);
  Pad.sample(now);
  if (mode === "fight") update(was === mode ? dt : 0);
  else if (mode==="demo") demoTick(dt);
  else if (mode === "cut") {
    if (now - stamp >= Cinema.duration * 1000) {
      resolve(now);
      Pad.canContinue();
    }
  } else if (mode === "end") {
    cameraMotion(dt);
    if(hitStop>0) {
      hitStop=Math.max(0,hitStop-dt);
      draw(now);
      requestAnimationFrame(loop);
      return;
    }
    curtain += dt;
    decay(dt);
    // Let the finishing hit fade, but never resolve more hits after K.O.
    shots = [];
    pillars = pillars.filter(h => h.fired && (h.age+=dt)<HIST.duration);
    fields = fields.filter(b => b.fired && (b.age+=dt)<BINOMIAL.delay+.48);
    world += dt;
    players.forEach((p) => {
      p.remain = Math.max(0, p.remain - dt);
      p.y = Math.max(0, p.y - 920 * dt);
    });
    if (curtain >= 1.68) {
      if (score.includes(2)) change("result");
      else startRound();
    }
  } else if (mode !== "pause") {
    if (mode === "intro" && now - stamp >= 1530) change("fight");
    world += dt;
    if (mode === "gallery" && galleryPlay) {
      if (galleryMode === 2) Cinema.advance(now);
      else galleryTime += dt;
    }
  }
  // For a paused seek, commit the picture and its frame number together.
  // Nothing asynchronous paints an obsolete request onto the visible canvas.
  const stepping = mode === "gallery" && galleryMode === 2 && !galleryPlay;
  if (
    !stepping ||
    Cinema.ready(galleryK, Math.floor(galleryTime * Cinema.fps) % Cinema.count)
  ) {
    draw(now);
  }
  requestAnimationFrame(loop);
}
async function loadGame() {
  const assets = Object.entries(sources);
  const total = assets.length;
  let done = 0;
  box(0, 0, W, H, ink);
  g.font = "bold 44px sans-serif";
  g.fillStyle = yellow;
  g.textAlign = "center";
  g.fillText("불러오는 중", 640, 351);
  await Promise.all([
    document.fonts.load("30px Pop"),
    document.fonts.load("30px ImpactCC"),
    ...Array.from({ length: 5 }, async () => {
      while (assets.length) {
        const [name, url] = assets.shift();
        await new Promise((ok, fail) => {
          const im = new Image();
          im.onload = () => {
            art[name] = im;
            if (name === "vLogo") {
              box(300, 143, 680, 235, ink);
              g.drawImage(im, 340, 158, 600, 200);
            }
            ok();
          };
          im.onerror = () => {
            if (optionalSubjectArt.has(name)) {
              console.warn("과목 이미지 로드 실패", url);
              return ok();
            }
            if (!url.startsWith("visual07/art/")) return fail(Error(name));
            // Visual07 can display the title and portraits using the base assets.
            if (name !== "vStage") return ok();
            // Download the previous stage only when needed.
            Promise.all(["sky","rooftop","bunting"].map(id => new Promise(done => {
              const image = new Image();
              image.onload = () => { art[id]=image; done(); };
              image.onerror = () => done();
              image.src = "assets/stage/" + id + ".webp";
            }))).then(ok);
          };
          im.src = url;
        });
        done++;
        box(373, 390, (534 * done) / total, 12, yellow);
      }
    }),
  ]);
  MotionAssets.load(selected);
  change("home");
  const params = new URLSearchParams(location.search);
  const motion = params.get("motion"), subject = params.get("subject");
  const preview = {ruler:5,scatter:8,histogram:9,binomial:10}[motion];
  if (motion==="demo" || motion==="impact" || motion==="impact-stats")
    startDemo(motion==="impact-stats"?1:firstDemoFor(subject));
  else if (motion==="gallery" && subjectIndex(subject)>=0) {
    change("gallery");
    galleryK=subjectIndex(subject);
    galleryAction=0;
    const tab = params.get("tab");
    gallerySwitch(tab==="cut" ? 2 : tab==="model" || tab==="splash" ? 0 : 1);
    if (tab==="splash") toggleIllustration();
  }
  else if (Number.isInteger(preview)) {
    change("gallery");
    galleryK = 1;
    galleryAction = preview;
    gallerySwitch(1);
  }
  requestAnimationFrame(loop);
}
loadGame().catch((e) => {
  console.error(e);
  say("로딩 오류   " + e.message, 640, 461, 26, paper);
});
