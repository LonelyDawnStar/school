// Keep the subject identifiable while a requested action sheet decodes.
function waitingFighter(k,x,y,dir,scale=SCALE) {
  if (!MotionFighter.draw(k,"idle",0,x,y,dir,scale))
    pill(names[k],x,y-100,210,46,Roster[k].color,24);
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
    F:"#33e4ff", J:"#33e4ff", K:"#ffdc12", L:"#ff5eac", U:"#ff8755", W:"#87ed7c", S:"#b5aaff", Q:"#fffef6", E:"#fffef6", I:"#fffef6", M:"#fffef6",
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
    x + size * (label === "SELECT" || label === "Esc" ? 1.23 : label.length === 2 ? 0.98 : 0.71),
    y + 1,
    fs,
    col,
    "left",
  );
}
let menuNotice;
function notifyPad(s) {
  menuNotice = {screen:mode, text:s, until:performance.now()+3100};
}
function padNotice() {
  if (menuNotice?.screen!==mode || Pad.present(0) || performance.now()>=menuNotice.until)
    menuNotice=null;
  return menuNotice?.text || Pad.status();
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
    if (e.perfect || !(e.counter || e.kind==="block" || e.normal===3 && e.kind==="hit") || u>.8) continue;
    // The science spark already includes the ender and counter fragments.
    if (e.kind==="hit" && e.damage>0 && (e.scienceSource || Roster[e.k].pack.science)) continue;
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
function shakeArena() {
  if (!kick || lowMotion.matches) return;
  const f=kick.age/kick.duration;
  const r=kick.amp*(kick.kind==="pulse"?.25:.65)*(1-f)**2;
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
    MotionFighter.draw(k,id,earlier*STEP_TIME*1000,ghostX,y,facing,scale,false);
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
    if (MotionFX.behind(e)===behind) MotionFX.paint(g,e);
  }
}
function arena(elapsed=0) {
  g.save();
  if (Knockout.active()) Knockout.shake(elapsed);
  if (kick && !lowMotion.matches) shakeArena();
  else drawStage(g, art, world);
  Presentation.shade();
  // Keep body, hands, particles and collision space under one camera.
  // The upper HUD stays fixed as both fighters come into view at jump height.
  const high=Math.max(players[0].y,players[1].y);
  // Zoom only within the unused headroom, never through the HUD.
  const focus=Feedback.zoom(kick);
  const zoom=Math.min(1+focus,421/(high+293));
  const ceiling=ground-(ground-126)/zoom;
  const banners=Presentation.banners(zoom);
  // Compare world-space labels with the stationary HUD badges in screen space.
  function underBadge(x,y,halfWidth,halfHeight) {
    const screenX=W/2+(x-W/2)*zoom, screenY=ground+(y-ground)*zoom;
    return banners.some(b=>Math.abs(screenX-b.x)<b.w+halfWidth &&
      Math.abs(screenY-b.y)<b.h+halfHeight+6);
  }
  g.save();
  g.translate(W/2,ground);
  g.scale(zoom,zoom);
  g.translate(-W/2,-ground);
  for (const b of fields) drawFX(g,{kind:"columns",owner:b.owner,k:b.k,x:b.x,y:ground,age:b.age},0);
  for (const h of pillars) drawFX(g,{kind:"hist",...h,y:ground},0);
  NewFX.hazards(true);
  ScienceView.hazards(true);
  Feedback.fields();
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
    const act = p.remain && !p.stun && !p.recover && !(mode==="end"&&curtain>RoundTiming.finishCue) ? p.action : 0;
    if (!MotionFighter.drawPlayer(p,ceiling)) waitingFighter(p.k,p.x,y,p.dir);
    if (p.wake>0) wakeRing(p,y);
    if (p.guard || p.blockTime) {
      g.save();
      g.globalAlpha = 0.88;
      circle(p.x, y - 127, 132, col + "26", 4, col);
      g.restore();
    }
    const ty=y-(act===32 && p.chain>1?356:323)+3*Math.sin(world*5);
    if (mode!=="end" && mode!=="intro" && ground+(ty-ground)*zoom>141 && !underBadge(p.x,ty,30,25))
      tags.push({i:p.i,x:p.x,y:ty});
  }
  for (const s of shots) drawFX(g,{kind:"point",...s},0);
  for (const b of fields) drawColumnLabels(b.x,ground,b.age,zoom);
  NewFX.hazards(false);
  ScienceView.hazards(false);
  paintEffects(false);
  combatAccents();
  Presentation.contact();
  Feedback.contact();
  Feedback.cues();
  // The flash and guard rings otherwise cover the success label.
  for (const p of players) if (p.guard || p.blockTime)
    say(p.blockTime?"방어 성공":"방어",p.x,ground-p.y-94,28,p.blockTime?yellow:paper,"center",6);
  const shown=[];
  const minX=Math.max(60,W/2-(W/2-55)/zoom);
  for (const e of effects) {
    if (!e.damage) continue;
    const t=1-e.ttl/e.dur;
    const minY=ground-(ground-158)/zoom;
    const dir=e.x<205?1:e.x>1075?-1:e.dir;
    const target=Math.max(minY,e.y-84-t*74);
    const offset=e.point ? 100+e.lane*76 : 116;
    let x=clamp(e.x+dir*offset,minX,W-minX), y=target;
    // Multi-hit attacks against a wall can fill the entire first row.
    placeDamage: for(let row=target;row<ground-27;row+=52) {
      for(const shift of [0,94,-94,188,-188,282,-282]) {
        const testX=clamp(e.x+dir*(offset+shift),minX,W-minX);
        if (!underBadge(testX,row,42,25) && !NewFX.reserved(testX,row,42) &&
            shown.every(p=>Math.abs(p.y-row)>46 || Math.abs(p.x-testX)>84)) {
          x=testX;y=row;
          break placeDamage;
        }
      }
    }
    shown.push({x,y});
    g.save();
    g.globalAlpha=clamp((1-t)*5);
    say("-"+Math.round(e.damage),x,y,e.point?35:40,e.normal===3?yellow:paper,"center",7);
    g.restore();
  }
  // Give damage priority and suppress ambiguous markers as the fighters cross.
  for (const {i,x,y} of tags) {
    if (NewFX.reserved(x,y)) continue;
    if (tags.some(t=>t.i!==i && Math.abs(t.x-x)<62 && Math.abs(t.y-y)<45)) continue;
    if (shown.some(n=>Math.abs(n.x-x)<75 && Math.abs(n.y-y)<48)) continue;
    poly([[x-9,y+10],[x+9,y+10],[x,y+23]],colors[i],3);
    pill(ArcadeAI.tag(i),x,y,51,26,colors[i],21);
  }
  g.restore();
  g.restore();
  Visual07.hud();
  banners.forEach(Presentation.drawBanner);
  if (mode==="demo") demoPanel();
}
function btn(...args) { Visual07.option(...args); }
function striped() { Visual07.backdrop(); }
function home() { Visual07.home(); }
function help() {
  if (guideScience) return scienceGuide();
  if (guideHeritage) return heritageGuide();
  if (Pad.usingKeyboard()) {
    Visual07.backdrop();
    say("키보드 조작법",640,82,54,yellow);
    const rows=[
      ["A / D","좌우 이동","J","평타"],
      ["W","점프","K","스킬 1"],
      ["S","방어 · 퍼펙트 가드","L","스킬 2"],
      ["Space","대시","U","궁극기"],
      ["Q","연습 과목 교체","Esc","일시정지"],
    ];
    rows.forEach((row,j)=>{
      for(const i of [0,1]){
        const x=140+510*i,y=166+84*j;
        badge(x,y-32,490,65,ink,14,2,colors[i]);
        say(row[i*2],x+92,y+2,31,colors[i]);
        say(row[i*2+1],x+180,y+2,26,paper,"left");
      }
    });
    say("메뉴   W A S D 이동   ·   J 확인   ·   L 뒤로   ·   타이틀 E 설정",640,590,23,yellow);
    Visual07.tool("J   콤보 시범",371,641,225,()=>startDemo());
    Visual07.tool("L   돌아가기",684,641,225,()=>change("home"));
    guideTabs();
    return;
  }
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
  guideTabs();
}
let gallerySplash = false;
globalThis.galleryEra = 0;
function galleryImageKey() {
  return (gallerySplash ? "splash" : "design")+galleryK;
}
function toggleIllustration() {
  gallerySplash = !gallerySplash;
}
function gallerySwitch(n) {
  globalThis.galleryEra = 0;
  gallerySplash = false;
  galleryFull = false;
  galleryMode = n;
  galleryPlay = true;
  galleryTime = 0;
  cursor = n;
  Cinema.review();
}
function gallerySelectEra(index) {
  const names=Roster[galleryK].pack.heritage?.eraUltimates;
  if(galleryMode!==2 || !names)return;
  globalThis.galleryEra=(index+names.length)%names.length;
  galleryTime=0;
  galleryPlay=true;
  Cinema.review();
}
function galleryEraTabs(k) {
  const {pack,color}=Roster[k];
  const ultimates=pack.heritage?.eraUltimates;
  if(!ultimates)return;
  // Keep these selectors outside the film and hide them in fullscreen.
  const x=66;
  say("시대 선택",x,164,21,paper);
  say(Pad.usingKeyboard()?"W·S로 변경":"상하로 변경",x,190,16,yellow);
  ultimates.forEach((title,i)=>{
    const y=264+118*i, picked=i===globalThis.galleryEra;
    badge(x-54,y-52,108,106,ink,9,3);
    badge(x-53,y-54,106,104,picked?color:"#2d244a",9,3,picked?ink:"#77658c");
    const icon=art[i?"eraUlt"+k+"_"+i:"skill"+k+"_2"];
    if(icon)g.drawImage(icon,x-21,y-48,42,42);
    say(["이집트","로마","조선"][i],x,y+7,21,picked?ink:paper);
    say(title,x,y+31,15,picked?ink:"#ddd2ea");
    buttons.push({x:x-53,y:y-54,w:106,h:104,pointerOnly:true,fn:()=>gallerySelectEra(i)});
  });
}
function galleryStep(step) {
  const count=sequences.length+ScienceView.reactions(Roster[galleryK]).length;
  galleryAction = (galleryAction + step + count) % count;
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
const galleryContacts = {dashForward:"skid", dashBack:"skid", jump:"land", hurt:"hit2"};
// A gallery seek is read-only. Reconstruct detached ink, notes and ball
// positions at the requested time without invoking any battle callbacks.
function showtimeTrack(track,id) {
  const {subject}=track, {fx,showtime:s}=subject.pack, mark=s.origins[id];
  const pe=subject.id==="physical-education", music=subject.id==="music";
  if (!mark) return;
  const time=mark.ms, ultimate=id==="ultimate", first=id==="skill1";
  track.showtime=id;
  const add=(key,start,life=fx[key].ms)=>{
    if(key==="ball")track.ballEnd=start+life;
    MotionAssets.get(fx[key].file,subject.base);
    track.duration=Math.max(track.duration,start+life);
  };
  if(music && id!=="skill2"){
    const normal=id.startsWith("normal"), ends=ultimate?"encore":"beat";
    track.framing=ultimate?[307,.58]:first?[316,.74]:[344,.91];
    const {speed,range}=ShowtimeCombat.sound[normal?"basic":id];
    const path=(key,move,lane)=>{
      const {x,y,ms}=ShowtimeFX.origin(subject,move,0,0);
      const start=ultimate?96:x, travel=(range-start)*1000/speed;
      add(key,ms,travel);
      add(ends,ms+travel);
      return {key,ms,start,height:ultimate?128:-y,lane,travel,range,ends};
    };
    track.notes=first?[path(id,id,183),path("chord","skill1Second",76)]:
      [path(normal?(id==="normal1"?"basic":"basic"+id.at(-1)):id,id)];
  } else if (id.startsWith("normal")) {
    track.framing=[514,1.05];
    add(id==="normal1"?"basic":"basic"+id.at(-1),time);
  } else if (pe) {
    track.framing=first?[428,.97]:[364,.94];
    if (first) {
      add("skill1",time);
      add("ball",time,660);
    } else {
      const land=time+(ultimate?205:200);
      add("ball",0,land+(ultimate?0:220));
      if (!ultimate) add("skill2",time,200);
      add(ultimate?"ultimate":"spike",land);
    }
  } else {
    track.framing=ultimate?[424,.94]:music&&!first?[572,1.08]:[437,1.04];
    add(id,time);
    if (subject.id==="art" && id==="skill2") add("bloom",time+ShowtimeCombat.sealDelay*1000);
  }
  MotionAssets.get(subject.pack.characters[subject.id].idle.file,subject.base);
}
function showtimeOffset(track,ms) {
  const {subject,showtime:id}=track, start=subject.pack.showtime.origins[id].ms;
  const push=t=>1-(1-clamp(t))**2;
  if (subject.id==="physical-education" && id==="skill1") return 148*push(ms/start);
  if (subject.id==="music" && id==="skill2") return -130*push((ms-start)/(subject.pack.characters.music.skill2.ms-start));
  return 0;
}
function showtimeGallery(track,behind,ms,x,y,origin,floor,dir,zoom,compact) {
  const {subject,showtime:id}=track, {showtime:s,fx}=subject.pack;
  const scale=zoom*SCALE, d=zoom*dir, time=s.origins[id].ms, age=ms-time;
  const at=(key,t,pt)=>{
    if ((fx[key].layer==="behind")===behind && t>=0 && (key==="ball" || t+1e-8<fx[key].ms))
      ShowtimeFX.draw(g,subject,key,t,pt.x,pt.y,dir,scale);
  };
  const grip=key=>ShowtimeFX.origin(subject,key,origin,floor,dir,scale);
  const forward=(dx,height=0)=>({x:origin+d*dx,y:floor-zoom*height});
  const ultimate=id==="ultimate", first=id==="skill1";
  if(track.notes){
    for(const n of track.notes){
      const t=ms-n.ms;
      if(t<0)continue;
      const dx=n.start+(n.range-n.start)*clamp(t/n.travel)*(compact ? .17 : track.travelScale??1);
      const h=n.height+((n.lane??n.height)-n.height)*clamp(t/100);
      if(t<n.travel)at(n.key,t,forward(dx,h));
      else at(n.ends,t-n.travel,forward(dx,h));
    }
    return;
  }
  if (id.startsWith("normal")) return at(id==="normal1"?"basic":"basic"+id.at(-1),age,grip(id));
  if (subject.id==="art") {
    const delay=ShowtimeCombat.sealDelay*1000;
    if (id==="skill2") return age<delay ? at(id,age,forward(280)) : at("bloom",age-delay,forward(280));
    return at(id,age,ultimate?forward(260,130):grip(id));
  }
  if (subject.id==="music") return at(id,age,grip(id));
  if (first) {
    // The first three frames have a baked-in ball. Do not overlay a second one.
    if (age<0 || age>=660) return;
    const release=forward(148);
    const from=ShowtimeFX.world(subject,s.ball.skill1.launch,release.x,floor,dir,scale);
    at("skill1",age,{x:from.x,y:floor});
    return at("ball",age,ShowtimeFX.arc(from,forward(148+165,18),age/660,150*zoom));
  }
  const toss=t=>ShowtimeFX.selfToss(subject,id,t,origin,floor,dir,scale);
  if (age<0) return at("ball",ms,toss(ms));
  const flight=ultimate?205:200, dx=ultimate?440:300;
  if (age<flight) {
    const pt=ShowtimeFX.arc(toss(time),forward(dx,18),age/flight);
    if (!ultimate) at("skill2",age,pt);
    return at("ball",ms,pt);
  }
  const landed=age-flight;
  at(ultimate?"ultimate":"spike",landed,forward(dx));
  if (!ultimate && landed<220)
    at("ball",ms,ShowtimeFX.arc(forward(dx,18),forward(dx+92,18),landed/220,62*zoom));
}
// Use the battle preview clock in both the gallery and the selection cards.
// A tight card shortens only released projectiles and detached ground effects.
function heritageGallery(track,behind,ms,x,y,dir,zoom,compact=false) {
  const {subject,heritage:move}=track;
  const sample=HeritageCombat.preview(subject,move,ms);
  if(!sample)return;
  const sheet=subject.pack.fx[sample.key];
  if((sheet.layer==="behind")!==behind)return;
  let {dx,dy}=sample, scale=zoom*SCALE;
  // Let the short, noninteractive samples show the enhanced version. The
  // gallery uses the ordinary version and the arena reads actual combat state.
  const variant=(compact || track.guide) && subject.id!=="world-history" && sheet.variants ?
    sheet.variants-1 : sample.variant;
  if(compact){
    if(subject.id==="ethics" && move==="skill1"){
      dx=120;scale*=.53;
    }else if(subject.id==="politics" && move==="skill1"){
      dx=85+151*clamp((dx-50)/220);scale*=.72;
    }else if(subject.id==="economics" && move==="skill2"){
      dx*=.58;scale*=.62;
    }else if(move==="skill1"){
      // Keep the grip fixed, then compress the path to the card's inner margin.
      const from=subject.pack.heritage.origins[move].grip;
      const grip=(from[0]-subject.pack.pivot[0])*SCALE;
      dx=grip+.17*(dx-grip);
      scale*=.78;
    }else if(move==="skill2"){
      dx*=.62;
      scale*=.73;
    }
  }
  ShowtimeFX.draw(g,subject,sample.key,sample.ms,x+dir*dx*zoom,y+dy*zoom,dir,scale,undefined,variant);
}
function galleryTrack(k,id,action,reaction) {
  const key=reaction??action;
  if (galleryTracks.has(key)) return galleryTracks.get(key);
  const subject = Roster[k];
  const marks = Object.fromEntries((action.events || []).map(e=>[e.tag,e.ms]));
  const track = {k,id,subject,duration:NewFX.durations[subject.id]?.[id] ?? action.ms,cues:[]};
  // Request just this action and its effects before the first active frame.
  // MotionAssets shares requests and decoded sheets with the arena.
  MotionAssets.get(action.file,subject.base);
  const contact = galleryContacts[id];
  if (contact && !subject.flow) MotionAssets.get(CC_MOTION.fx[contact].file);
  if (subject.pack.heritage?.origins[id]) {
    const fx=id==="normal1"?"basic":id.replace("normal","basic");
    track.heritage=id;
    // The third strike reaches overhead. Leave room for the full impact
    // above the raised weapon, clear of the frame counter on either side.
    track.framing=id.startsWith("normal")?[535,.98]:id==="ultimate"?[475,.94]:[501,.98];
    track.duration=Math.max(action.ms,HeritageCombat.previewDuration(subject,id));
    MotionAssets.get(subject.pack.fx[fx].file,subject.base);
    MotionAssets.get(subject.pack.characters[subject.id].idle.file,subject.base);
    galleryTracks.set(key,track);
    return track;
  }
  if (subject.pack.showtime) {
    showtimeTrack(track,id);
    galleryTracks.set(key,track);
    return track;
  }
  if (subject.pack.science) {
    ScienceView.prepare(track,id,reaction);
    galleryTracks.set(key,track);
    return track;
  }
  if (subject.flow && id==="ultimate")
    track.duration = subject.id==="statistics" ? (BINOMIAL.delay+.48)*1000 : 680;
  if (subject.id==="statistics" && id==="skill1") {
    const flights=SCATTER.times.map((start,n)=>1000*(start+pointLifetime(n)));
    track.duration=Math.max(track.duration,...flights);
    MotionAssets.get(subject.pack.characters.statistics.idle.file,subject.base);
  }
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
    MotionAssets.get(sheet.file,subject.base);
    track.cues.push({sheet,start});
    track.duration = Math.max(track.duration,start+sheet.ms);
  }
  galleryTracks.set(action,track);
  return track;
}
function galleryEffects(track, behind, ms, x, y, origin, floor, dir, scale, compact=false) {
  if (track.heritage) return heritageGallery(track,behind,ms,x,y,dir,scale);
  if (track.showtime) return showtimeGallery(track,behind,ms,x,y,origin,floor,dir,scale,compact);
  if (track.move) return ScienceView.gallery(track,behind,ms,origin,floor,dir,scale);
  if (track.subject.fxRenderer===NewFX) NewFX.gallery(track.k,track.id,ms,x,y,dir,scale*SCALE,behind,track.guide);
  for (const {sheet,start} of track.cues) {
    const age = ms-start;
    if ((sheet.layer==="behind")!==behind || age<0 || age>=sheet.ms) continue;
    let anchor = sheet.anchor==="actor" ? x : origin;
    if (sheet.anchor==="projectile") {
      const t = age / sheet.ms;
      const travel = sheet.startOn==="outbound" ? t : sheet.startOn==="return" ? 1-t : 1;
      anchor += dir*REFRAIN.range*travel*scale;
    }
    MotionFX.sheetFX(g,track.subject,sheet,age,anchor,sheet.anchor==="actor"?y:floor,dir,scale);
  }
}
// Each entry gives the origin when facing right and the fighter scale.
// The frame holds both the starting location and the far end of the effect.
const galleryFraming = {
  english: {skill1:[350,.72],skill2:[481,.94],ultimate:[401,.86]},
  japanese: {skill1:[417,.98],skill2:[560,1.12],ultimate:[395,.92]},
  informatics: {skill1:[442,1],skill2:[513,1.15],ultimate:[479,1]},
  literature: {skill1:[350,.88],skill2:[668,1],ultimate:[320,.74]},
  "speech-language": {skill1:[446,1],skill2:[530,1.04],ultimate:[450,.94]},
  calculus: {skill2:[485,.88]},
  statistics: {normal2:[540,.84],skill2:[520,.94]},
};
// The gallery loops the entire move even for one-shot combat actions. Seek
// along the same nonuniform frame boundaries used by the fighter renderer.
function galleryFrame() {
  // Each chemical reaction has its own preview but shares the mix sheet.
  const reaction=ScienceView.reactions(Roster[galleryK])[galleryAction-sequences.length];
  const id = reaction ? "mix" : sequences[galleryAction];
  const action = MotionFighter.action(galleryK,id);
  const track = galleryTrack(galleryK,id,action,reaction);
  // Keep playing a returning wave after the cast animation has ended.
  const duration = track.duration;
  const ms = (galleryTime*1000 + 1e-7) % duration;
  const phase = Math.min(1,ms/action.ms);
  const index = CCMotion.at(action,ms);
  return {id,action,count:action.count,index,phase,ms,duration,track,flow:Roster[galleryK].flow};
}
function gallerySeek(delta) {
  const {action,count,index} = galleryFrame();
  const next = (index + delta + count) % count;
  galleryPlay = false;
  galleryTime = action.edges[next] / 1000;
}
// Replay a single action at an explicit timestamp. The VS panels and the
// gallery share the same pose, hand anchors, flight paths and effect layers.
// A projectile may still be in flight when the next jab has already begun.
function drawMoveSample(k,{id,action,phase,ms,track,flow},dir,guide=false,tail=false) {
  const subject=Roster[k];
  // Leave headroom for the raised hands and keep both ends of graphs visible.
  const back=id==="dashBack", normal=id.startsWith("normal");
  const skill1=id==="skill1", skill2=id==="skill2";
  const calc=subject.id==="calculus", stat=subject.id==="statistics";
  const step=id==="dashForward"||back, isUlt=id==="ultimate", isArc=calc&&id==="skill1";
  const framing = track.framing ?? galleryFraming[subject.id]?.[id];
  const sc = guide && normal && !track.framing ? .99 : framing?.[1] ?? (step && flow ? 1.18 : isArc ? .76 : id==="jump" ? 1.24 : (normal && id!=="normal1") ? .98 :
    isUlt || (stat && skill2) || (track.cues.length && normal) ? 1.10 :
    (skill1 || skill2 || id==="victory") ? 1.16 : 1.33);
  const cx = guide && normal && !track.framing ? 516 : framing?.[0] ?? (step ? (back ? 730-stepOffset(phase) : 550+stepOffset(phase)) :
    isUlt ? (stat?360:385) : isArc ? 370+phase*CALCULUS.arcDistance*sc/SCALE :
    stat && skill1 ? 401 : normal || skill1 || skill2 || id==="hurt" || id==="down" ? 540 : 640);
  const origin = dir===1 ? cx : W-cx;
  const landing = id==="jump" ? action.edges[action.landingIndex] : 0;
  const jump = landing ? Math.min(ms/landing,1) : 0;
  const floor = track.move || track.showtime || (track.heritage && !normal) ? 550 : 573;
  let x = origin, y=floor-(isArc ? 4*phase*(1-phase)*CALCULUS.arcHeight*sc/SCALE : 4*jump*(1-jump)*65);
  if (track.showtime) x += dir*showtimeOffset(track,ms)*sc/SCALE;
  if (track.move) x += dir*ScienceView.displacement(track,ms)*sc/SCALE;
  if (calc && skill2) x += dir*CALCULUS.dashDistance*clamp(ms/(1000*CALCULUS.dashSeconds))*sc/SCALE;
  if (subject.id==="literature" && id==="skill2") {
    const offset = linebreakPose(clamp((ms/1000-LINEBREAK.active)/LINEBREAK.retreat));
    x += dir*offset.dx*sc/SCALE;
    y -= offset.y*sc/SCALE;
  }
  if(step && !flow) speedTrail(k,x,y,dir,back?-dir:dir,phase,sc);
  if (step || (landing && ms>=landing)) {
    const kind = step ? "skid" : "land";
    const dur = CC_MOTION.fx[kind].ms/1000;
    const travel = back ? -dir : dir;
    const start = step && flow ? x - travel*stepOffset(phase) : x;
    drawFX(g,{kind,x:start,y,dir:travel,dur,k},(step?ms:ms-landing)/(1000*dur));
  }
  if(guide && !tail){
    g.save();
    g.beginPath();g.ellipse(x,floor+2,102*sc,12*sc,0,0,Math.PI*2);
    g.fillStyle="#110c2a80";g.fill();
    g.restore();
  }
  galleryEffects(track,true,ms,x,y,origin,floor,dir,sc/SCALE);
  if(isUlt && (stat || calc)) {
    if(stat) {
      g.save();g.translate(640+150*dir,y);g.scale(.70,.70);
      const age=ms/1000;
      drawFX(g,{kind:"columns",x:0,y:0,age,k},0);
      drawColumnLabels(0,0,age);
      g.restore();
    } else {
      g.save();g.translate(x,y);g.scale(.75,.75);
      drawFX(g,{kind:"integral",x:0,y:0,dir,k,dur:.68,ttl:.68-ms/1000},phase);
      g.restore();
    }
  }
  if (stat && skill2) {
    g.save();g.translate(x,y);g.scale(sc/SCALE,sc/SCALE);
    drawFX(g,{kind:"hist",x:0,y:0,dir,age:phase*HIST.duration,k},0);
    g.restore();
  }
  // On return the graph can outlive the fighter's 550 ms action.
  const rest = ((calc || stat) && isUlt || stat && skill1 || subject.fxRenderer===NewFX || track.move || track.showtime || track.heritage) &&
    ms>=Math.max(action.ms,track.ballEnd ?? 0);
  if (!tail && !MotionFighter.draw(k,rest?"idle":id,rest?ms-action.ms:ms,x,y,dir,sc))
    waitingFighter(k,x,y,dir,sc);
  galleryEffects(track,false,ms,x,y,origin,floor,dir,sc/SCALE);
  if(stat && skill1) {
    g.save();g.translate(x,y);g.scale(sc/SCALE,sc/SCALE);
    SCATTER.times.forEach((start,n)=>{
      const age=ms/1000-start;
      if(age>=0 && age<pointLifetime(n)) drawFX(g,{kind:"point",x:0,y:0,dir,age,n,k},0);
    });
    g.restore();
  }
  if (id === "hurt")
    drawFX(g, { kind:"hit", normal:2, x:x+95*dir, y:369, dir:-dir, k }, phase);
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
    box(133, 85, 1014, 570, c);
    if (galleryMode === 2) {
      Cinema.paint(k, frame, 139, 91, 1002, 558);
      galleryEraTabs(k);
      buttons.push({
        x: 139,
        y: 91,
        w: 1002,
        h: 558,
        fn: () => {
          galleryFull = true;
        },
      });
    } else {
      const key = galleryImageKey(), a = art[key];
      box(139,91,1002,558,paper);
      if (a) {
        // Fit 16:9 illustrations and 3:2 models without distorting either.
        const scale = Math.min(1002/a.width,558/a.height);
        const w = a.width*scale, h = a.height*scale;
        g.drawImage(a,640-w/2,370-h/2,w,h);
      } else {
        if (a === undefined) loadArtwork(key);
        say(a === null ? "그림을 불러오지 못했습니다" : "불러오는 중",640,370,30,ink);
      }
      buttons.push({x:139,y:91,w:1002,h:558,pointerOnly:true,fn:toggleIllustration});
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
    const frameData = galleryFrame();
    const {id,action,count,index,ms,track} = frameData;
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
    drawMoveSample(k,frameData,dir);
    g.restore();
    if (track.reaction) {
      const cx=640-302*dir, icon=art["sci_chemistry_glyph_"+track.reaction.id];
      pill("",cx,137,285,51,track.reaction.special?"#deabff":yellow);
      if(icon)g.drawImage(icon,cx-121,116,42,42);
      say(track.reaction.label,cx+18,137,27,ink);
    } else if (subject.id==="japanese" && id.startsWith("normal")) {
      const cx=640-302*dir;
      pill("",cx,137,285,51,yellow,28);
      say("아이우  ·",cx-18,137,28,ink);
      NewIcons.letter(Number(id.at(-1))-1,cx+56,137,.54,ink);
    } else pill(action.label, 640-302*dir, 137, 285, 51, yellow, 28);
    // Leave the entire ground plane clear for fields, vines and healing.
    const headLabel=track.move || track.showtime || track.heritage;
    const frameX=headLabel ? 640+262*dir : 640;
    const frameY=headLabel ? 137 : 606;
    badge(frameX-189, headLabel?111:586, 378, 51, ink, 16, 0);
    say(
      "FRAME   " + (index+1) + " / " + count + "      ·      " + Math.floor(ms) + " ms",
      frameX,
      frameY,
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
  if (!galleryMode) {
    buttons.push({x:986,y:658,w:251,h:60,pointerOnly:true,fn:toggleIllustration});
    badge(996,664,230,46,yellow,13,4);
    promptKey(Pad.key("A",undefined,"gallery"), gallerySplash ? "설정화 보기" : "일러스트 보기",
      1035,687,33,22,ink);
  } else {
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
function roundLoading() {
  Visual07.backdrop();
  for (const {i,k} of players) {
    const x=i?872:408;
    badge(x-186,195,372,96,colors[i],18,0);
    Visual07.face(k,x-148,201,84,84);
    say(names[k],x+45,244,32,ink);
  }
  say("VS",640,244,49,yellow,"center",7);
  if (MotionAssets.error) {
    say("전투 그래픽을 불러오지 못했습니다",640,363,36);
    const fight=mode==="fight", context=fight?"fight":"menu";
    const retry=Pad.key(fight?"X":"A",0,context);
    const tablet=globalThis.Tablet?.enabled;
    pill(tablet?"다시 시도":retry+"   다시 시도",488,458,250,56,yellow,25);
    pill(tablet?"처음으로":Pad.key("B",0,context)+"   처음으로",792,458,250,56,paper,25);
    Visual07.point(363,430,250,56,()=>prepareGraphics(mode==="demo"));
    Visual07.point(667,430,250,56,()=>mode==="demo"?leaveDemo():change("home"));
    return;
  }
  const progress=MotionAssets.progress;
  say("전투 그래픽 준비 중",568,369,34);
  say(Math.floor(progress*100)+"%",798,369,37,yellow);
  box(248,417,784,14,"#423956");
  box(248,417,784*progress,14,yellow);
  if (practice && mode==="fight")
    promptKey(Pad.key("LB",0,"fight"),"다음 과목",580,500,34,23);
}
function draw(now) {
  buttons = [];
  const elapsed = Math.max(0, now - stamp);
  if (mode === "home") return home();
  if (mode === "select" || mode === "cpu") return Presentation.select(now);
  if (mode === "booth")return Presentation.booth();
  if (mode === "intro" && elapsed<Battle.intro && (!MotionAssets.waiting || elapsed<Battle.loadHold))
    return Presentation.versus(elapsed);
  if (MotionAssets.waiting && ["fight","intro","demo"].includes(mode)) return roundLoading();
  if (mode === "help") return help();
  if (mode === "gallery") return gallery();
  if (mode === "cut") {
    Cinema.battle(players[cutOwner].k, elapsed);
    if(Festival.watching)Presentation.demoTag();
    return;
  }
  if (mode==="result") return Visual07.overlay(elapsed);
  arena(elapsed);
  if (mode!=="fight" && mode!=="demo") Visual07.overlay(elapsed-Battle.intro);
  if(mode==="end")Presentation.finisher(elapsed);
  if(Festival.watching)Presentation.demoTag();
}
