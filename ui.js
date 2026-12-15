// Original combat and gallery rendering, with the v0.7 presentation module.
const hot = "#ff245f",
  royal = "#3325be";
function sprite(k, id, x, y, dir = 1, scale = 0.88) {
  const image = art["sheet" + k + "_" + Math.floor(id / 16)];
  if (!image) {
    // Add-on fighters have no legacy sheets. Keep the same subject visible
    // if a sheet is still downloading or couldn't be decoded.
    if (globalThis.MotionFighter) {
      if (id >= 72 && id < 76 && MotionFighter.draw(k,"victory",0,x,y,dir,scale)) return;
      for (const action of ["idle","guard","run"])
        if (MotionFighter.draw(k,action,0,x,y,dir,scale)) return;
    }
    const portrait = art["portrait"+k] || art["hud"+k];
    g.save();
    g.translate(x,y);
    g.scale(scale,scale);
    if (portrait) {
      const h = 252*portrait.height/portrait.width;
      g.save();
      g.scale(dir,1);
      box(-132,-h-51,264,h+12,ink);
      box(-126,-h-45,252,h,Roster[k].color);
      g.drawImage(portrait,-126,-h-45,252,h);
      g.restore();
    }
    pill(names[k],0,portrait?-27:-120,235,53,Roster[k].color,29);
    g.restore();
    return;
  }
  g.save();
  g.translate(x, y);
  g.scale(dir * scale, scale);
  g.drawImage(
    image,
    (id % 4) * 384,
    Math.floor((id % 16) / 4) * 384,
    384,
    384,
    -192,
    -368,
    384,
    384,
  );
  g.restore();
}
function pill(v, x, y, w, h, color = paper, fs = 21, txt = ink) {
  badge(x - w / 2 + 2, y - h / 2 + 3, w, h, ink, 7, 3);
  badge(x - w / 2, y - h / 2, w, h, color, 7, 3);
  say(v, x, y, fs, txt);
}
function spark(x, y, size, c = yellow) {
  poly(
    [
      [x, y - size],
      [x + size * 0.22, y - size * 0.21],
      [x + size * 0.8, y],
      [x + size * 0.2, y + size * 0.23],
      [x, y + size],
      [x - size * 0.22, y + size * 0.21],
      [x - size * 0.8, y],
      [x - size * 0.2, y - size * 0.22],
    ],
    c,
    3,
  );
}
// Keep the same face colors and trigger silhouettes from help to the match HUD.
function padKey(label, x, y, size) {
  const tint = {
    1: "#87ed7c", 2: "#b5aaff", 3: "#f6f5ff", 4: "#ff8755",
    5: "#33e4ff", 6: "#ffdc12", 7: "#ff5eac",
    A: "#79e53e", B: "#ff555f", X: "#36bbff", Y: "#ffde26" }[
    label
  ];
  g.save();
  g.translate(x, y);
  const u = size / 40;
  g.scale(u, u);
  if (tint) {
    circle(0, 2, 20, ink, 2);
    circle(0, 0, 19, tint, 3.6);
    say(label, 0, 0.8, 26, ink, "center", 0, 0);
  } else if (label === "SELECT") {
    badge(-39, -16, 78, 35, ink, 6, 2);
    badge(-39, -19, 78, 35, paper, 6, 3);
    say(label, 0, 0, 20, ink, "center", 0, 0);
  } else if (label === "Menu" || label === "View") {
    circle(0, 0, 19, ink, 2.5, paper);
    if (label === "Menu") {
      for (let j = -1; j <= 1; j++) box(-9, 5 * j - 1, 18, 2.5, paper);
    } else {
      g.strokeStyle = paper;
      g.lineWidth = 2.4;
      g.strokeRect(-9, -7, 12, 9);
      box(-3, -2, 12, 9, ink);
      g.strokeRect(-3, -2, 12, 9);
    }
  } else {
    badge(-29, -17, 60, 37, ink, 6, 3);
    badge(-30, -19, 60, 36, paper, 6, 3);
    say(label, 0, 0, 23, ink, "center", 0, 0);
  }
  g.restore();
}
function promptKey(label, note, x, y, size = 30, fs = 20, col = paper) {
  padKey(label, x, y, size);
  say(
    note,
    x + size * (label === "SELECT" ? 1.23 : label.length === 2 ? 0.98 : 0.71),
    y + 1,
    fs,
    col,
    "left",
  );
}
let menuNotice = "",
  noticeEnd = 0;
function notifyPad(s) {
  menuNotice = s;
  noticeEnd = performance.now() + 3100;
}
function drawPose(k, celId, action, t, x, y, dir, scale=SCALE, chain=1) {
  const {id}=Roster[k], stat=id==="statistics";
  if (!stat && id!=="calculus") return sprite(k,celId,x,y,dir,scale);
  const frame = action===32 ? Math.min(7,Math.floor(t*8)) : celId % 8;
  let kind = action===32 ? (stat?"ruler":"slash")
    : !stat && action===48 ? "arc" : !stat && action===56 ? "dash" : "";
  if (action===32 && chain>1) kind=(stat?["swing","square"]:["reverse","upper"])[chain-2];
  g.save();
  g.translate(x,y);
  g.scale(dir*scale/SCALE,scale/SCALE);
  if (kind) drawFX(g,{kind,frame,x:0,y:0,k},t);
  if(stat && action===48 && frame>0 && frame<6) {
    const h=palm(POINT_GRIP,frame);
    circle(h.x,h.y,20,"#cf60ff72",2,"#fee8ff");
    spark(h.x+12,h.y-8,9,paper);
  }
  sprite(k,celId,0,0,1,SCALE);
  g.restore();
}
function drawColumnLabels(x, y, age, zoom) {
  if (age > BINOMIAL.delay + .12) return;
  g.save();
  g.translate(x,y);
  for (let i=0;i<5;i++) {
    let dx=(i-2)*BINOMIAL.width;
    if (zoom) {
      const left=W/2-W/(2*zoom)-x, right=left+W/zoom;
      if (dx<left-32 || dx>right+32) continue;
      dx=clamp(dx,left+42,right-42);
    }
    pill(String(BINOMIAL.damage[i]),dx,-24,76,29,i===2?yellow:paper,23);
  }
  g.restore();
}
// Leave room below the round markers even at the peak of the combo animation.
const comboY = 160;
function counterPosition(p) {
  return {x:p.i?W-96:96, y:p.combo.hits>=2?232:158};
}
function combatCue(p) {
  if (!p.counterTime) return;
  g.save();
  const {x,y}=counterPosition(p);
  g.translate(x,y);
  g.globalAlpha=clamp(p.counterTime/.1);
  g.rotate(p.i ? .05 : -.05);
  badge(-71,-21,144,43,ink,12,3);
  badge(-65,-24,134,37,yellow,10,3);
  say("카운터!",0,-4,24,ink);
  g.restore();
}
function moveOnlyCue() {
  if (mode!=="fight" || !Combat12.moveOnly) return;
  // No persistent prompt. The bar vanishes on the same tick as the lock.
  g.save();
  g.translate(W/2,637);
  badge(-131,-32,262,62,ink,17,3);
  badge(-126,-37,252,52,yellow,14,4);
  say("좌우 이동만",0,-9,27,ink);
  for (const d of [-1,1]) {
    poly([[104*d,-10],[86*d,-23],[86*d,3]],ink);
  }
  const length=102*Combat12.remaining/Combat12.rules.moveOnlyMs;
  box(-102,19,204,6,"#524965");
  box(-length,19,length,6,colors[0]);
  box(0,19,length,6,colors[1]);
  g.restore();
}
function combatAccents() {
  for (const e of effects) {
    const u=clamp(1-e.ttl/e.dur);
    if (e.kind==="land" && e.heavy) {
      g.save();
      g.globalAlpha=.82*(1-u);
      g.strokeStyle=Roster[e.k].color;g.lineWidth=5*(1-u)+1;
      g.beginPath();g.ellipse(e.x,ground,43+88*u,6+10*u,0,0,Math.PI*2);g.stroke();
      g.restore();
      continue;
    }
    if (!(e.counter || e.kind==="block" || e.normal===3 && e.kind==="hit") || u>.8) continue;
    g.save();
    g.translate(e.x,e.y);
    g.globalAlpha=clamp(1-u/.8);
    const block=e.kind==="block", c=block?"#83faff":e.counter?yellow:Roster[e.k].color;
    g.rotate(e.dir*(lowMotion.matches?0:u*.25));
    for(let i=0;i<8;i++){
      g.rotate(Math.PI/4);
      const r=lowMotion.matches?58:32+98*u;
      if (block) {
        g.beginPath();g.arc(0,0,r,0,.57);g.strokeStyle=c;g.lineWidth=6;g.stroke();
      } else {
        poly([[r,-6],[r+22+(i%2)*18,0],[r,6],[r+5,0]],c,2);
      }
    }
    g.restore();
  }
}
function comboBadge(p) {
  const {hits,damage,ttl}=p.combo;
  if (hits<2 || ttl<=0) return;
  const age=COMBO_TIME-ttl;
  const accent=colors[p.i], pop=1+.12*Math.max(0,1-age/.13);
  const slide=lowMotion.matches?0:16*(1-clamp(ttl/.16));
  g.save();
  g.globalAlpha=clamp(ttl/.16);
  g.translate(p.i?W-260+slide:260-slide,comboY);
  g.rotate(-.055);
  if (!lowMotion.matches) g.scale(pop,pop);
  poly([[-120,-18],[-82,-21],[-110,-31],[96,-24],[81,1],[118,2],[70,17],[-65,23]],ink,3);
  badge(-82,-24,171,37,accent,11,3);
  dots(-43,-23,112,32,"#0002",8);
  badge(-54,10,118,32,ink,9,2);
  say(damage+" 피해",5,27,21,paper);
  say("연타",20,-5,29,ink);
  say(String(hits),-62,1,74,yellow,"center",10,-.17);
  spark(85,-25,13,paper);
  g.restore();
}
function wakeRing(p,y) {
  const t=1-p.wake/WAKE;
  g.save();
  g.globalAlpha=.95*clamp((1-t)*4);
  g.translate(p.x,y-3);
  for(let i=0;i<2;i++){
    g.beginPath();
    g.ellipse(0,-i*9,99+12*i,14+3*i,0,0,Math.PI*2);
    g.lineWidth=4-i;g.strokeStyle=i?paper:yellow;g.stroke();
  }
  for(let i=0;i<5;i++){
    const v=(t+i*.21)%1;
    spark(Math.sin(i*4)*95,-v*188,7+Math.sin(Math.PI*v)*5,i%2?paper:yellow);
  }
  pill("무적",0,-61,69,29,yellow,20);
  g.restore();
}
function stepBody(k,x,y,dir,back,t,sc) {
  const arc=Math.sin(t*Math.PI);
  g.save();
  g.translate(x,y-(back?16:6)*arc*sc/SCALE);
  g.scale(dir,1);
  if(back) g.rotate(-.115*arc);
  sprite(k,stepCel(back,t),0,0,1,sc);
  g.restore();
}
function shakeArena() {
  if (!kick || lowMotion.matches) return;
  const f=kick.age/kick.duration;
  const r=kick.amp*(1-f)**2;
  const dx=kick.dir*Math.cos(f*19)*r;
  const dy=Math.sin(f*25-.8)*r*.52;
  // Bleed the stage slightly around the viewport, keeping every HUD pixel fixed.
  g.translate(dx,dy);
  g.save();
  g.translate(W/2,H/2);
  g.scale(1+r/540,1+r/540);
  g.translate(-W/2,-H/2);
  drawStage(g,art,world);
  g.restore();
}
// Draw the actual earlier pose at its previous position in either direction.
function speedTrail(k, x, y, facing, dir, t, scale = 0.88) {
  const length = stepOffset(t);
  const fade = Math.min(1, (1 - t) * 4);
  g.save();
  for (const lag of [0.36, 0.18]) {
    const earlier = Math.max(0, t - lag);
    g.globalAlpha = (lag > 0.2 ? 0.18 : 0.37) * fade;
    const ghostX=x-dir*(length-stepOffset(earlier));
    const id=dir===facing?"dashForward":"dashBack";
    if (typeof MotionFighter==="undefined" ||
        !MotionFighter.draw(k,id,earlier*STEP_TIME*1000,ghostX,y,facing,scale,false))
      stepBody(k,ghostX,y,facing,dir!==facing,earlier,scale);
  }
  g.translate(x, y);
  g.scale(dir, scale / 0.88);
  if (dir!==facing) {
    for (let i=0;i<3;i++) {
      const u=-42-48*i;
      poly([[u,-155],[u+25,-119],[u,-83],[u+11,-119]],i===0?yellow:paper,2);
    }
  }
  g.globalAlpha = 0.94 * fade;
  for (let j = 0; j < 6; j++) {
    const a = -16 - ((j * 31 + t * 80) % 64), b = -32 - j * 28;
    const tail = a - (0.74 + 0.21 * Math.cos(j * 7)) * length;
    poly([[a,b-3],[a+15,b],[a-12,b+4],[tail,b+1]], j%2 ? paper : Roster[k].color, 2);
  }
  const foot = -length;
  for (let j = 0; j < 4; j++) {
    const off = foot - (j * 15 + 10) * t;
    const rise = (8 + j * 8) * Math.sin(t * Math.PI);
    poly([[off-22,-rise-6],[off+8,-rise],[off-2,1],[off-27,2]], j%2 ? Roster[k].color : paper, 2);
  }
  g.restore();
}
function paintEffects(behind) {
  for (const e of effects) {
    if (globalThis.MotionFX) {
      if (MotionFX.behind(e)===behind) MotionFX.paint(g,e);
    } else if ((e.kind==="integral")===behind) drawFX(g,e,1-e.ttl/e.dur);
  }
}
function arena() {
  g.save();
  if (kick && !lowMotion.matches) shakeArena();
  else drawStage(g, art, world);
  // Keep body, hands, particles and collision space under one camera.
  // The upper HUD stays fixed as both fighters come into view at jump height.
  const high=Math.max(players[0].y,players[1].y);
  // Zoom only within the unused headroom, never through the HUD.
  const focus=kick?.focus && !lowMotion.matches ? .042*(1-kick.age/kick.duration)**2 : 0;
  const zoom=Math.min(1+focus,421/(high+293));
  const ceiling=ground-(ground-126)/zoom;
  // Compare world-space labels with the stationary HUD badges in screen space.
  function underBadge(x,y,halfWidth,halfHeight) {
    const screenX=W/2+(x-W/2)*zoom, screenY=ground+(y-ground)*zoom;
    return players.some(a=>{
      if (a.combo.hits>=2 && a.combo.ttl>0 && screenY<comboY+49+halfHeight &&
          Math.abs(screenX-(a.i?W-260:260))<150+halfWidth) return true;
      if (!a.counterTime) return false;
      const pos=counterPosition(a);
      return Math.abs(screenX-pos.x)<76+halfWidth && Math.abs(screenY-pos.y)<30+halfHeight;
    });
  }
  g.save();
  g.translate(W/2,ground);
  g.scale(zoom,zoom);
  g.translate(-W/2,-ground);
  for (const b of fields) drawFX(g,{kind:"columns",owner:b.owner,x:b.x,y:ground,age:b.age},0);
  for (const h of pillars) drawFX(g,{kind:"hist",...h,y:ground},0);
  paintEffects(true);
  // The attacking hand and its prop stay together in front of the target.
  const striking = p => p.remain && p.action===32 && !p.stun;
  const bodies = striking(players[0]) && !striking(players[1]) ?
    [players[1],players[0]] : players;
  const tags=[];
  for (const p of bodies) {
    const y = ground - p.y,
      col = colors[p.i];
    g.fillStyle = "#0b123c72";
    g.beginPath();
    g.ellipse(p.x, ground, 91 - p.y * 0.15, 11, 0, 0, 7);
    g.fill();
    if (p.stepTime && mode !== "end" && !lowMotion.matches)
      speedTrail(p.k, p.x, y, p.dir, p.stepDir, 1 - p.stepTime / STEP_TIME);
    const act = p.remain && !p.stun && !p.recover && !(mode==="end"&&curtain>.22) ? p.action : 0;
    if (typeof MotionFighter==="undefined" || !MotionFighter.drawPlayer(p,ceiling)) {
      if(p.stepTime && mode!=="end")
        stepBody(p.k,p.x,y,p.dir,p.stepDir!==p.dir,1-p.stepTime/STEP_TIME,SCALE);
      else drawPose(p.k,cel(p),act,clamp(1-p.remain/p.duration),p.x,y,p.dir,SCALE,p.chain);
    }
    if (p.wake>0) wakeRing(p,y);
    if (p.guard || p.blockTime) {
      g.save();
      g.globalAlpha = 0.88;
      circle(p.x, y - 127, 132, col + "26", 4, col);
      say(p.blockTime?"방어 성공":"방어", p.x, y - 94, 28, p.blockTime?yellow:paper, "center", 6);
      g.restore();
    }
    const ty=y-(act===32 && p.chain>1?356:323)+3*Math.sin(world*5);
    if (mode!=="end" && ground+(ty-ground)*zoom>141 && !underBadge(p.x,ty,30,25))
      tags.push({i:p.i,x:p.x,y:ty});
  }
  for (const s of shots) drawFX(g,{kind:"point",...s},0);
  for (const b of fields) drawColumnLabels(b.x,ground,b.age,zoom);
  paintEffects(false);
  combatAccents();
  const shown=[];
  for (const e of effects) {
    if (!e.damage) continue;
    const t=1-e.ttl/e.dur;
    const minY=ground-(ground-158)/zoom;
    const dir=e.x<205?1:e.x>1075?-1:e.dir;
    const target=Math.max(minY,e.y-84-t*74);
    const offset=e.point ? 100+e.lane*76 : 116;
    let x=clamp(e.x+dir*offset,60,1220), y=target;
    // Reserve a separate slot for each number, including corner juggles.
    for(const shift of [0,94,-94,188,-188,282,-282]) {
      const testX=clamp(e.x+dir*(offset+shift),60,1220);
      if (!underBadge(testX,y,42,25) &&
          shown.every(p=>Math.abs(p.y-y)>46 || Math.abs(p.x-testX)>84)) {
        x=testX;
        break;
      }
    }
    shown.push({x,y});
    g.save();
    g.globalAlpha=clamp((1-t)*5);
    say("-"+e.damage,x,y,e.point?35:40,e.normal===3?yellow:paper,"center",7);
    g.restore();
  }
  // Give damage priority and suppress ambiguous markers as the fighters cross.
  for (const {i,x,y} of tags) {
    if (tags.some(t=>t.i!==i && Math.abs(t.x-x)<62 && Math.abs(t.y-y)<45)) continue;
    if (shown.some(n=>Math.abs(n.x-x)<75 && Math.abs(n.y-y)<48)) continue;
    poly([[x-9,y+10],[x+9,y+10],[x,y+23]],colors[i],3);
    pill(i+1+"P",x,y,51,26,colors[i],21);
  }
  g.restore();
  g.restore();
  Visual07.hud();
  players.forEach(comboBadge);
  players.forEach(combatCue);
  moveOnlyCue();
  if (mode==="demo") demoPanel();
}
function btn(...args) { Visual07.option(...args); }
function striped() { Visual07.backdrop(); }
function home() { Visual07.home(); }
function selectScreen() { Visual07.select(); }
function help() {
  const stick = guideStick ?? Pad.stickUI();
  if (stick) arcadeGuide();
  else {
    controllerGuide();
    padKey("B", 553, 664, 34);
  }
  pill("콤보 시범",213,661,222,48,yellow,23);
  padKey(stick?"5":"X",139,661,31);
  buttons.push({x:98,y:632,w:232,h:57,pointerOnly:true,fn:()=>startDemo()});
  const label = stick ? "Xbox 조작법" : "다훈 조작법";
  pill(label, 1102, 661, 218, 48, colors[0], 22);
  buttons.push({ x: 990, y: 636, w: 224, h: 52, pointerOnly: true, fn: () => {guideStick = !stick;} });
}
let gallerySplash = false;
function toggleIllustration() {
  if (art["splash"+galleryK] && (art["design"+galleryK] || art["legacyDesign"+galleryK]))
    gallerySplash = !gallerySplash;
}
function gallerySwitch(n) {
  gallerySplash = false;
  galleryFull = false;
  galleryMode = n;
  galleryPlay = true;
  galleryTime = 0;
  cursor = n;
  Cinema.review();
}
function galleryStep(step) {
  galleryAction = (galleryAction + step + sequences.length) % sequences.length;
  galleryTime = 0;
  galleryPlay = true;
}
let galleryDir = 1;
function flipGallery() {
  galleryDir *= -1;
}
// Reuse the pack's event markers and effect sheets for scrubbing. No
// simulated attacks are started and no battle state is advanced here.
const galleryTracks = new WeakMap();
function galleryTrack(k,id,action) {
  if (!action) return null;
  if (galleryTracks.has(action)) return galleryTracks.get(action);
  const subject = Roster[k];
  const marks = Object.fromEntries((action.events || []).map(e=>[e.tag,e.ms]));
  const track = {subject,duration:action.ms,cues:[]};
  if (subject.flow && id==="ultimate" && action===subject.pack.characters[subject.id][id])
    track.duration = subject.id==="statistics" ? (BINOMIAL.delay+.48)*1000 : 680;
  for (const sheet of Object.values(subject.pack.fx || {})) {
    if (sheet.character!==subject.id || sheet.action!==id) continue;
    let start = 0;
    switch (sheet.startOn) {
      case "firstActiveFrame": start = marks.active; break;
      case "cast": start = marks.cast ?? marks.active; break;
      case "counterHit": start = marks.counter; break;
      case "outbound": start = marks.cast; break;
      case "turn": start = marks.cast + REFRAIN.out*1000; break;
      case "return": start = marks.cast + (REFRAIN.out+REFRAIN.turn)*1000; break;
    }
    if (!Number.isFinite(start)) continue;
    track.cues.push({sheet,start});
    track.duration = Math.max(track.duration,start+sheet.ms);
  }
  galleryTracks.set(action,track);
  return track;
}
function galleryEffects(track, behind, ms, x, y, origin, floor, dir, scale) {
  if (!track) return;
  for (const {sheet,start} of track.cues) {
    const age = ms-start;
    if ((sheet.layer==="behind")!==behind || age<0 || age>=sheet.ms) continue;
    let anchor = sheet.anchor==="actor" ? x : origin;
    if (sheet.anchor==="projectile") {
      const t = age / sheet.ms;
      const travel = sheet.startOn==="outbound" ? t : sheet.startOn==="return" ? 1-t : 1;
      anchor += dir*REFRAIN.range*travel*scale;
    }
    globalThis.MotionFX?.sheetFX(g,track.subject,sheet,age,anchor,sheet.anchor==="actor"?y:floor,dir,scale);
  }
}
// Each entry gives the origin when facing right and the fighter scale.
// The frame holds both the starting location and the far end of the effect.
const galleryFraming = {
  literature: {skill1:[350,.88],skill2:[668,1],ultimate:[320,.74]},
  "speech-language": {skill1:[446,1],skill2:[530,1.04],ultimate:[450,.94]},
};
const flowFraming = {
  calculus: {skill2:[485,.88]},
  statistics: {normal2:[540,.84],skill2:[520,.94]},
};
// The gallery loops the entire move even for one-shot combat actions. Seek
// along the same nonuniform frame boundaries used by the fighter renderer.
function galleryFrame() {
  const [name, first, oldCount, fps, id] = sequences[galleryAction];
  const sheet = globalThis.MotionFighter?.sheet(galleryK,id);
  const action = sheet?.entry ?? (!art["sheet"+galleryK+"_0"] && globalThis.CCMotion
    ? globalThis.MotionFighter?.action(galleryK,id) : null);
  const count = action?.count ?? oldCount;
  const track = galleryTrack(galleryK,id,action);
  // Keep playing a returning wave after the cast animation has ended.
  const duration = track?.duration ?? oldCount*1000/fps;
  const ms = (galleryTime*1000 + 1e-7) % duration;
  const phase = Math.min(1,ms/(action?.ms ?? duration));
  const index = action ? CCMotion.at(action,ms) : Math.floor(phase*count);
  return {name, first, id, action, count, index, phase, ms, duration, track, flow:sheet?.flow};
}
function gallerySeek(delta) {
  const {action,count,index,duration} = galleryFrame();
  const next = (index + delta + count) % count;
  galleryPlay = false;
  galleryTime = (action ? action.edges[next] : next * duration/count) / 1000;
}
function gallery() {
  if (galleryFull && galleryMode === 2) {
    Cinema.paint(galleryK, Math.floor(galleryTime * Cinema.fps) % Cinema.count);
    buttons.push({
      x: 0,
      y: 0,
      w: W,
      h: H,
      fn: () => {
        galleryFull = false;
      },
    });
    return;
  }
  striped();
  const k = galleryK, subject = Roster[k], c = subject.color;
  say("아트룸", 44, 47, 41, yellow, "left");
  ["설정화", "전투 동작", "궁극기 컷인"].forEach((s, i) => {
    const x = 323 + i * 215;
    buttons.push({
      x: x - 96,
      y: 19,
      w: 192,
      h: 50,
      fn: () => gallerySwitch(i),
    });
    pill(s, x, 45, 192, 49, i === galleryMode ? c : paper, 24);
  });
  pill(names[k], 1100, 45, 287, 49, c, 24);
  for(const d of [-1,1]) {
    Visual07.arrow(1100+d*112,45,d,8);
    buttons.push({x:d<0?956:1100, y:15, w:144, h:55, fn:()=>Cinema.switchActor(d)});
  }
  const frame = Math.floor(galleryTime * Cinema.fps) % Cinema.count;
  if (galleryMode === 0 || galleryMode === 2) {
    const model = art["design"+k] || art["legacyDesign"+k], splash = art["splash"+k];
    const a = gallerySplash && splash ? splash : model || splash;
    box(133, 85, 1014, 570, c);
    if (galleryMode === 2) {
      Cinema.paint(k, frame, 139, 91, 1002, 558);
      buttons.push({
        x: 139,
        y: 91,
        w: 1002,
        h: 558,
        fn: () => {
          galleryFull = true;
        },
      });
    } else if (a) {
      // The model sheets include both 16:9 and 3:2 drawings.
      const scale = Math.min(1002/a.width,558/a.height);
      const w = a.width*scale, h = a.height*scale;
      box(139,91,1002,558,paper);
      g.drawImage(a,640-w/2,370-h/2,w,h);
      if (model && splash)
        buttons.push({x:139,y:91,w:1002,h:558,pointerOnly:true,fn:toggleIllustration});
    } else {
      box(139,91,1002,558,ink);
      say("설정화를 불러오지 못했습니다",640,141,25,paper);
      sprite(k,16,640,600,1,1.25);
    }
    if (galleryMode === 2)
      pill(
        String(frame + 1).padStart(3, "0") + " / " + Cinema.count,
        1078,
        620,
        104,
        36,
        paper,
        24,
      );
  } else {
    const {name,first,id,action,count,index,phase,ms,track,flow} = galleryFrame();
    const fxK = flow ? k : undefined;
    const dir = galleryDir;
    badge(143, 99, 994, 537, c, 25, 6);
    g.save();
    g.beginPath();
    g.rect(169, 107, 942, 522);
    g.clip();
    // Fit the full width of the rooftop without scaling the motion preview.
    const stageScale=942/W;
    g.save();
    g.translate(169,107+(522-H*stageScale)/2);
    g.scale(stageScale,stageScale);
    drawStage(g, art, world);
    g.restore();
    box(169, 107, 942, 522, "#15163063");
    // Leave headroom for the raised hands and keep both ends of graphs visible.
    const back=id==="dashBack", chain=id==="normal2"?2:id==="normal3"?3:1;
    const calc=subject.id==="calculus", stat=subject.id==="statistics";
    const step=id==="dashForward"||back, isUlt=id==="ultimate", isArc=calc&&id==="skill1";
    const framing = (flow ? flowFraming : galleryFraming)[subject.id]?.[id];
    const sc = framing?.[1] ?? (step && flow ? 1.18 : isArc ? .76 : id==="jump" ? 1.24 : chain>1 ? .98 :
      isUlt || (stat && first===56) || (track?.cues.length && first===32) ? 1.10 :
      (first===48||first===56||first===72) ? 1.16 : 1.33);
    const cx = framing?.[0] ?? (step ? (back ? 730-stepOffset(phase) : 550+stepOffset(phase)) :
      isUlt ? (stat?360:385) : isArc ? 370+phase*660*.78*sc/SCALE :
      stat && first===48 ? 401 : first>=32 && first<72 ? 540 : 640);
    const origin = dir===1 ? cx : W-cx;
    const landing = id==="jump" && action ? action.edges[action.landingIndex] : 0;
    const jump = landing ? Math.min(ms/landing,1) : 0;
    const floor = 573;
    let x = origin, y=floor-(isArc ? 4*phase*(1-phase)*228*sc/SCALE : 4*jump*(1-jump)*65);
    if (flow && calc && id==="skill2") x += dir*1470*Math.min(.22,ms/1000)*sc/SCALE;
    if (subject.id==="literature" && id==="skill2") {
      const offset = linebreakPose(clamp((ms/1000-LINEBREAK.active)/LINEBREAK.retreat));
      x += dir*offset.dx*sc/SCALE;
      y -= offset.y*sc/SCALE;
    }
    if(step && !flow) speedTrail(k,x,y,dir,back?-dir:dir,phase,sc);
    if (action && globalThis.CC_MOTION && (step || (landing && ms>=landing))) {
      const kind = step ? "skid" : "land";
      const dur = CC_MOTION.fx[kind].ms/1000;
      const travel = back ? -dir : dir;
      const start = step && flow ? x - travel*stepOffset(phase) : x;
      drawFX(g,{kind,x:start,y,dir:travel,dur,k:fxK},(step?ms:ms-landing)/(1000*dur));
    }
    galleryEffects(track,true,ms,x,y,origin,floor,dir,sc/SCALE);
    if(isUlt && (stat || calc)) {
      if(stat) {
        g.save();g.translate(640+(flow ? 150 : 170)*dir,y);g.scale(.70,flow ? .70 : .87);
        const age=action ? ms/1000 : phase*.88;
        drawFX(g,{kind:"columns",x:0,y:0,age,k:fxK},0);
        drawColumnLabels(0,0,age);
        g.restore();
      } else {
        const graphScale = flow ? .75 : .85;
        g.save();g.translate(x,y);g.scale(graphScale,graphScale);
        drawFX(g,{kind:"integral",x:0,y:0,dir,k:fxK,dur:.68,ttl:.68-ms/1000},phase);
        g.restore();
      }
    }
    if (stat && first===56) {
      g.save();g.translate(x,y);g.scale(sc/SCALE,sc/SCALE);
      drawFX(g,{kind:"hist",x:0,y:0,dir,age:phase*HIST.duration,k:fxK},0);
      g.restore();
    }
    if (action) {
      // On return the graph can outlive the fighter's 550 ms action.
      const rest = flow && isUlt && ms>=action.ms;
      if (!MotionFighter.draw(k,rest?"idle":id,rest?ms-action.ms:ms,x,y,dir,sc)) sprite(k,first,x,y,dir,sc);
    } else if (step) stepBody(k,x,y,dir,back,phase,sc);
    else {
      const cell=first===32 ? chainCel(k,chain,index) : pose(k,first,index);
      drawPose(k,cell,first,phase,x,y,dir,sc,chain);
    }
    galleryEffects(track,false,ms,x,y,origin,floor,dir,sc/SCALE);
    if(stat && first===48) {
      g.save();g.translate(x,y);g.scale(sc/SCALE,sc/SCALE);
      SCATTER.times.forEach((start,n)=>{
        const age=phase*SCATTER.duration-start;
        if(age>=0) drawFX(g,{kind:"point",x:0,y:0,dir,age,n,k:fxK},0);
      });
      g.restore();
    }
    if (id === "hurt")
      drawFX(g, { kind:"hit", normal:2, x:x+95*dir, y:369, dir:-dir, k }, phase);
    g.restore();
    const title = subject.pack?.characters?.[subject.id]?.[id]?.label ?? (
      first === 48
        ? labels[k][0]
        : first === 56
          ? labels[k][1]
          : first === 64
            ? moves[k]
            : chain>1 && (stat || calc) ? (chain===2 ? (stat?"2타 · 자 휘두르기":"2타 · 역베기") :
            (stat?"3타 · 삼각자":"3타 · 올려 베기"))
          : stat && first===32 ? "눈금 타격" : name);
    pill(title, 640-302*dir, 137, 285, 51, yellow, 28);
    badge(451, 586, 378, 51, ink, 16, 0);
    say(
      "FRAME   " + (index+1) + " / " + count + "      ·      " + Math.floor(ms) + " ms",
      640,
      606,
      27,
      paper,
    );
    for (let i of [-1, 1]) {
      const x = 640 + i * 555;
      buttons.push({
        x: x - 48,
        y: 307,
        w: 96,
        h: 100,
        fn: () => galleryStep(i),
      });
      pill("", x, 360, 90, 85, c, 39);
      Visual07.arrow(x,360,i,15);
    }
  }
  box(0,657,W,63,ink);
  promptKey(Pad.key("B", undefined, "gallery"), "뒤로", 43, 688, 32);
  say("좌우로 과목", 195, 689, 19);
  padKey(Pad.key("LB", undefined, "gallery"), 291, 688, 27);
  padKey(Pad.key("RB", undefined, "gallery"), 343, 688, 27);
  say("탭 변경", 408, 689, 19);
  buttons.push({
    x: 14,
    y: 656,
    w: 117,
    h: 60,
    fn: () => change("home"),
    pointerOnly: true,
  });
  if (!galleryMode && art["splash"+k] && (art["design"+k] || art["legacyDesign"+k])) {
    buttons.push({x:986,y:658,w:251,h:60,pointerOnly:true,fn:toggleIllustration});
    badge(996,664,230,46,yellow,13,4);
    promptKey(Pad.key("A",undefined,"gallery"), gallerySplash ? "설정화 보기" : "일러스트 보기",
      1035,687,33,22,ink);
  } else if (galleryMode) {
    padKey(Pad.key("LT", undefined, "gallery"), 511, 688, 27);
    padKey(Pad.key("RT", undefined, "gallery"), 562, 688, 27);
    for (const d of [-1,1]) buttons.push({
      x:d<0?487:538, y:663, w:49, h:50, pointerOnly:true, fn:()=>seekFrame(d)
    });
    say("한 컷씩", 627, 689, 19);
    if (galleryMode === 2) {
      promptKey(Pad.key("X", undefined, "gallery"), "96컷", 719, 688, 30, 19);
      promptKey(Pad.key("Y", undefined, "gallery"), "확대", 831, 688, 30, 19);
    } else {
      say("상하로 변경", 747, 689, 19);
      promptKey(Pad.key("X",undefined,"gallery"), "좌우 반전", 868, 688, 29, 19);
      buttons.push({x:832,y:661,w:151,h:55,pointerOnly:true,fn:flipGallery});
    }
    buttons.push({ x: 986, y: 658, w: 251, h: 60, fn: () => Cinema.pause() });
    badge(996, 664, 230, 46, yellow, 13, 4);
    promptKey(Pad.key("A", undefined, "gallery"), galleryPlay ? "멈춤" : "재생", 1069, 687, 33, 22, ink);
  }
}
function draw(now) {
  buttons = [];
  const elapsed = Math.max(0, now - stamp);
  if (mode === "home") return home();
  if (mode === "select") return selectScreen();
  if (mode === "help") return help();
  if (mode === "gallery") return gallery();
  if (mode === "cut") {
    Cinema.battle(players[cutOwner].k, elapsed);
    return;
  }
  if (mode==="result") return Visual07.overlay(elapsed);
  arena();
  if (mode!=="fight" && mode!=="demo") Visual07.overlay(elapsed);
}
