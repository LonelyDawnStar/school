// Keep the settings panel in home so returning never restarts the title.
const Title = {
  settings:false, mouse:false, devices:-1, previous:0,
  reset(){
    this.devices=-1;
    this.settings=this.mouse=false;
    this.sync();
  },
  sync(){
    const n=Pad.usingKeyboard()?0:Pad.count();
    if(n===this.devices)return;
    this.devices=n;
    this.mouse=false;
    if(this.settings)this.previous=n===2?0:1;
    else cursor=n===2?0:1;
  },
  toggle(){
    if(!this.settings)this.previous=cursor;
    this.settings=!this.settings;
    cursor=this.settings?0:this.previous;
    buttons=[];
    hover=-1;
    Festival.touch();
  },
  play:[
    {label:"2인 대전",fn:()=>change("select"),booth:true},
    {label:"AI 대전",fn:()=>change("cpu"),booth:true},
    {label:"기술 연습",fn:()=>Pad.count()?start(true):notifyPad("연습하려면 패드를 연결하고 버튼을 눌러 주세요")},
    {label:"조작법",fn:()=>change("help")},
    {label:"아트룸",fn:()=>{change("gallery");gallerySwitch(0);}}
  ],
  options:[
    {get label(){return Festival.settings.enabled?"축제 설정 · 켜짐":"축제 설정";},fn:()=>change("booth"),booth:true},
    {label:"패드 테스트",fn:()=>location.assign("test/index.html")},
    {get label(){return Title.muted()?"소리 켜기":sound?"소리 켜짐":"소리 꺼짐";},
      fn:()=>{if(Title.muted()){audio(true);Cinema.volume();}else toggleSound();},booth:true},
    {get label(){return screenLabel();},fn:fullScreen,booth:true},
    {label:"돌아가기",fn:()=>Title.toggle(),booth:true}
  ],
  // Navigation, labels and pointer targets must agree on the visible rows.
  get items(){
    const rows=this.settings?this.options:this.play;
    return Festival.settings.enabled ? rows.filter(row=>row.booth) : rows;
  },
  muted(){return sound&&(ctx?.state==="suspended"||(!ctx&&!navigator.userActivation?.hasBeenActive));},
  input(keys){
    this.sync();
    if(!keys.size)return;
    this.mouse=false;
    if(keys.has("RB") || (this.settings && keys.has("B")))return this.toggle();
    if(!this.settings && keys.has("Y"))return openCuts();
    const items=this.items;
    const step=keys.has("Up")?-1:keys.has("Down")?1:0;
    if(step){
      cursor=(cursor+step+items.length)%items.length;
      tone(470,680,.067);
    }else if(!this.settings && cursor>=3 && (keys.has("Left")||keys.has("Right")))
      cursor=keys.has("Left")?3:4;
    if(keys.has("A"))items[cursor]?.fn();
  }
};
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
  if(globalThis.Tablet?.enabled)return;
  if(mode==="result" || mode==="home")Festival.touch();
  if (mode === "cut" || mode === "encore") return;
  if(mode==="home")Title.mouse=true;
  const previous=hover;
  hover = at(e);
  if ((mode==="select" || mode==="cpu") && hover!==previous)
    Pick.preview(buttons[hover]?.subject);
  if (hover >= 0 && !buttons[hover].pointerOnly) cursor = hover;
  canvas.style.cursor = hover >= 0 ? "pointer" : "default";
};
canvas.onpointerleave = () => {
  if (mode==="select" || mode==="cpu") {
    hover=-1;
    Pick.preview();
  }
};
function activateMenu(e) {
  Festival.touch();
  if(Festival.watching)return change("home");
  if (mode === "cut" || mode === "encore") return;
  if(mode==="home")Title.mouse=true;
  audio(true);
  if (mode==="home" || mode==="cpu") Pad.useKeyboard();
  buttons[at(e)]?.fn();
}
if(globalThis.Tablet?.enabled){
  // Browsers grant fullscreen and sound on touch release. Require the same
  // menu target at both ends of the tap. Combat buttons fire on press.
  let target=null;
  canvas.onpointerdown=e=>{
    e.preventDefault();
    if(e.isPrimary===false || e.button!==0)return;
    const index=at(e);
    target=index<0?null:{id:e.pointerId,screen:mode,index};
  };
  canvas.onpointerup=e=>{
    if(!target || target.id!==e.pointerId)return;
    const {screen,index}=target;
    target=null;
    if(mode===screen && at(e)===index)activateMenu(e);
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(target?.id===e.pointerId)target=null;
  };
}else canvas.onpointerdown=activateMenu;
function toggleSound() {
  sound = !sound;
  if (!sound) globalThis.ShowtimeAudio?.stop();
  if (sound) audio(true);
  Cinema.volume();
}
function screenLabel() {
  const active = globalThis.ClassClashWindow?.isFullScreen() ?? document.fullscreenElement;
  return active ? "화면 축소" : "전체 화면";
}
function fullScreen() {
  if (globalThis.ClassClashWindow) return ClassClashWindow.toggle();
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  else document.documentElement.requestFullscreen?.().catch(() => {});
}
function openCuts() {
  if(Festival.settings.enabled)return;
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
  if(globalThis.Tablet?.enabled)return;
  if(mode==="home")return Title.input(input);
  if (!input.size) return;
  if (mode==="booth") return Festival.input(input);
  if (mode==="cpu") return ArcadeAI.input(input);
  const has = (code) => input.has(code);
  if (mode==="demo") {
    if (has("B") || has("Menu")) leaveDemo();
    else if (has("Left") || has("Right")) startDemo(reel.index+(has("Left")?-1:1));
    else if (has("A") && MotionAssets.error) prepareGraphics(true);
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
    else if (galleryMode === 2 && (has("Up") || has("Down")))
      gallerySelectEra(globalThis.galleryEra+(has("Up") ? -1 : 1));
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
  if (mode === "pause" && (has("B") || has("Menu"))) {
    Pad.resume();
    return;
  }
  if (mode === "help") {
    if (has("LB")) return guidePage("heritage");
    if (has("RB")) return guidePage("science");
    if (has("B") && (guideScience || guideHeritage)) return guidePage();
    if (has("B")) change("home");
    else if (has("X")) startDemo(guideHeritage?firstDemoFor("world-history"):guideScience?firstDemoFor("physics"):0);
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
  const previousFrame = prev;
  const dt = clamp((now - previousFrame) / 1000, 0, 0.06);
  prev = now;
  const was = mode;
  Combat12.clock(now);
  Pad.sample(now);
  Festival.idle(now);
  // Keep Q/LB, pause and demo navigation responsive during a cold load.
  // Allow the portrait entrance. Hold the clock before the first skill
  // so a slow download or a retry never consumes the demonstrations.
  if (MotionAssets.waiting && (mode==="fight" || mode==="demo" ||
      mode==="intro" && now-stamp>=Battle.loadHold)) {
    if (mode==="intro") stamp=now-Battle.loadHold;
    if (MotionAssets.error && Festival.watching) change("home");
  } else if (mode === "fight") {
    const step = was === mode ? dt : 0;
    if(Festival.watching)Festival.tick(step);
    else ArcadeAI.tick(step);
    update(step);
  }
  else if (mode==="demo") demoTick(dt);
  else if (mode === "cut") {
    if (now - stamp >= Cinema.duration * 1000) {
      resolve(now);
      Pad.canContinue();
    }
  } else if (mode === "encore") {
    HeritageCombat.advanceEncore(now);
    if(mode==="fight")Pad.canContinue();
  } else if (mode === "end") {
    // Cross each sound cue once on the same clock as the letters, even
    // during hit stop. Skip stale beats after a suspended tab resumes.
    if (Knockout.active()) {
      const {k,o,settle} = Knockout.times;
      const age = now-stamp, before = previousFrame-stamp;
      if (before < k && age >= k && age < o) {
        tone(510,65,.09,"square");
        tone(202,43,.23);
      }
      if (before < o && age >= o && age < settle) {
        tone(337,48,.12,"sawtooth");
        tone(148,32,.32);
      }
    }
    cameraMotion(dt);
    const live=consumeHitStop(dt);
    if(live<1e-8) {
      draw(now);
      requestAnimationFrame(loop);
      return;
    }
    const step=Battle.endingStep(live);
    curtain += live;
    decay(step);
    // Let the finishing hit fade, but never resolve more hits after K.O.
    NewClass.fade(step);
    ScienceCombat.fade(step);
    shots = [];
    pillars = pillars.filter(h => h.fired && (h.age+=step)<HIST.duration);
    fields = fields.filter(b => b.fired && (b.age+=step)<BINOMIAL.delay+.48);
    world += step;
    players.forEach((p) => {
      p.remain = Math.max(0, p.remain - step);
      p.y = Math.max(0, p.y - 920 * step);
    });
    if (curtain >= RoundTiming.finishEnd) {
      if (Festival.watching) change("home");
      else if (score.includes(Festival.goal)) change("result");
      else startRound();
    }
  } else if (mode !== "pause") {
    if (mode === "intro") {
      // A long frame can cross the signal outside the capped physics step.
      Battle.soundIntro(now-stamp);
      const elapsed = now - stamp - Battle.intro;
      if (elapsed >= RoundTiming.playMs) change("fight");
      else if (elapsed >= RoundTiming.fightMs && previousFrame - stamp - Battle.intro < RoundTiming.fightMs) {
        tone(145,710,.125,"square");
        tone(230,48,.23);
      }
    }
    world += dt;
    if (mode === "gallery" && galleryPlay) {
      if (galleryMode === 2) Cinema.advance(now);
      else galleryTime += dt;
    }
  }
  if(globalThis.Tablet?.enabled)Tablet.refresh();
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
// Large model and splash art is gallery-only. Share a single request across
// menu taps, controller changes and direct URLs, even while still decoding.
const artRequests = new Map();
function loadArtwork(name) {
  const file = sources[name];
  const glyph = file?.includes('/hud/glyph/') && Roster.find(s=>(s.pack.heritage || s.pack.showtime) && file.startsWith(s.base));
  const url = glyph ? file+'?v='+(glyph.pack.fxRevision || glyph.pack.version) : file;
  // HUD, guide and gallery can share one PNG under different display keys.
  if (artRequests.has(url)) return artRequests.get(url).then(image => {
    art[name] = image;
    return image;
  });
  const job = new Promise(resolve => {
    const image = new Image();
    let retried = false;
    image.onload = () => {
      image.onload = image.onerror = null;
      art[name] = image;
      if (name === "arcadeKO") Knockout.masks(image);
      resolve(image);
    };
    image.onerror = () => {
      // Only retry this subject's current art, never a superseded path.
      if (!retried) {
        retried = true;
        image.src = url;
        return;
      }
      image.onload = image.onerror = null;
      art[name] = null;
      console.warn("이미지 로드 실패", url);
      resolve(null);
    };
    image.src = url;
  });
  artRequests.set(url,job);
  return job;
}
async function preloadBattles(progress) {
  // The playhouse is also a cut-in layer, so start after shared art is ready.
  let sheets=0, movies=0;
  await Promise.all([
    MotionAssets.preload(value=>{sheets=value;progress((sheets+movies)/2);}),
    Cinema.preload(value=>{movies=value;progress((sheets+movies)/2);}),
  ]);
}
async function loadGame() {
  const assets = Object.keys(sources).filter(key => {
    if (/^(design|splash)\d+$/.test(key)) return false;
    // All sized portraits share one master. Only an uncalibrated pack needs
    // its separate legacy HUD crop while the artist measures the eyes.
    const hud = /^hud(\d+)$/.exec(key);
    return !hud || !FaceFrame.marks[Roster[hud[1]].id];
  });
  const total = assets.length;
  let done = 0, displayed=-1;
  function progress(fraction) {
    const percent=Math.floor(100*fraction);
    if(percent===displayed)return;
    displayed=percent;
    box(360,380,560,112,ink);
    box(373,390,534,12,"#393551");
    box(373,390,534*fraction,12,yellow);
    say("전 과목 그래픽 준비 중",373,446,28,paper,"left");
    say(percent+"%",907,446,34,yellow,"right");
  }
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
        const name = assets.shift();
        const image = await loadArtwork(name);
        // ArcadeType can print the two signals as text when the art is missing.
        if (!image && !["arcadeFight","arcadeKO","arcadeVS","arcadeVictory"].includes(name))
          throw Error(sources[name]);
        if (name === "vLogo") {
          box(300, 143, 680, 235, ink);
          g.drawImage(image, 340, 158, 600, 200);
        }
        progress(.1 * ++done / total);
      }
    }),
  ]);
  await preloadBattles(value=>progress(.1+.9*value));
  const params = new URLSearchParams(location.search);
  const motion = globalThis.Tablet?.enabled || Festival.settings.enabled ? null : params.get("motion");
  const subject = params.get("subject");
  const preview = {ruler:5,scatter:8,histogram:9,binomial:10}[motion];
  if (motion==="demo" || motion==="impact" || motion==="impact-stats") {
    const page = motion==="impact-stats" ? 1 : firstDemoFor(subject);
    startDemo(page);
  }
  else if (motion==="gallery" && subjectIndex(subject)>=0) {
    change("gallery");
    galleryK=subjectIndex(subject);
    galleryAction=0;
    const tab = params.get("tab");
    gallerySwitch(tab==="cut" ? 2 : tab==="model" || tab==="splash" ? 0 : 1);
    if (tab==="splash") toggleIllustration();
    if (galleryMode===0) await loadArtwork(galleryImageKey());
  }
  else if (Number.isInteger(preview)) {
    change("gallery");
    galleryK = 1;
    galleryAction = preview;
    gallerySwitch(1);
  } else {
    change("home");
  }
  requestAnimationFrame(loop);
}
loadGame().catch((e) => {
  console.error(e);
  box(0,380,W,130,ink);
  say("로딩 오류   " + e.message, 640, 421, 24, paper);
  say("연결을 확인하고 새로고침해 주세요",640,470,22,yellow);
});
