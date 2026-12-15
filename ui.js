// All layout values use a 1280×720 canvas. The portraits come from the character sheets.
const hot = "#ff245f",
  royal = "#3325be";
function face(k, x, y, w, h) {
  const a = art["design" + k];
  if (!k) g.drawImage(a, 1246, 34, 323, 236, x, y, w, h);
  else g.drawImage(a, 1190, 39, 309, 228, x, y, w, h);
}
function sprite(k, id, x, y, dir = 1, scale = 0.88) {
  g.save();
  g.translate(x, y);
  g.scale(dir * scale, scale);
  g.drawImage(
    art["sheet" + k + "_" + Math.floor(id / 16)],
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
function skillIcon(kind, x, y, diameter) {
  g.save();
  g.translate(x,y);
  g.scale(diameter/96,diameter/96);
  box(-48,-48,96,96,"#270d42");
  for(let i=0;i<24;i++){
    g.rotate(Math.PI/12);
    poly([[0,0],[72,-6],[72,4]],i%2?"#b30e69":"#870555");
  }
  dots(-48,-48,96,96,"#ff57b457",6);
  if(kind===0) {
    for(const [px,py] of [[-15,16],[5,-2],[24,-21]]){
      poly([[px-42,py+7],[px,py-9],[px,py+8]],"#ffd7ff",2);
      circle(px,py,11,paper,2.7);
      circle(px+1,py,7,"#ab38fc");
      circle(px-2,py-3,3,paper);
    }
    spark(25,14,9,yellow);
  } else {
    for(let j=0;j<3;j++){
      const bx=-33+j*23,h=[35,56,43][j];
      box(bx-2,25-h,24,h+3,ink);
      box(bx,27-h,19,h-1,paper);
      box(bx+3,33-h,13,h-8,j===1?"#ff4cb4":"#a151f2");
      box(bx+4,34-h,3,h-12,"#ffffff8f");
    }
    spark(25,-29,9,yellow);
  }
  g.restore();
}
function emblem(k, m, x, y, d) {
  if(k===1 && m<2) return skillIcon(m,x,y,d);
  g.drawImage(
    art.icons,
    m * 512 + 5,
    k * 512 + 5,
    502,
    502,
    x - d / 2,
    y - d / 2,
    d,
    d,
  );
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
function padState(i, x, y) {
  const on = Pad.present(i);
  const active =
    on &&
    (Pad.axes(i).some((v) => Math.abs(v) > 0.3) ||
      Array.from({ length: 16 }, (_, n) => Pad.down(i, n)).some(Boolean));
  g.save();
  g.translate(x, y);
  if (active) badge(-84, -23, 168, 49, yellow, 11, 3);
  badge(-80, -19, 160, 41, ink, 11, 3);
  badge(-76, -17, 55, 37, colors[i], 9, 2);
  say(i + 1 + "P", -48, 2, 24, ink);
  circle(-5, 1, 5, on ? "#95fa49" : "#8983a2");
  say(
    active ? "입력 중" : on ? (Pad.stickUI(i) ? "다훈" : "Xbox") : "대기 중",
    31,
    2,
    19,
    active ? yellow : on ? paper : "#cec8dc",
  );
  g.restore();
}
let menuNotice = "",
  noticeEnd = 0;
function notifyPad(s) {
  menuNotice = s;
  noticeEnd = performance.now() + 3100;
}
function homePad() {
  padState(0, 102, 36);
  padState(1, 275, 36);
  badge(531, 12, 218, 40, colors[0], 12, 4);
  say("조이스틱 테스트", 640, 33, 21, ink);
  buttons.push({ x:531,y:12,w:218,h:40,pointerOnly:true,fn:()=>location.assign("test/index.html") });
  const enableAudio =
    sound &&
    (ctx?.state === "suspended" ||
      (!ctx && !navigator.userActivation?.hasBeenActive));
  badge(763, 15, 147, 41, yellow, 11, 3);
  say(MotionAssets.label, 836, 36, 21, ink);
  badge(912, 15, 214, 42, ink, 12, 2);
  padKey(Pad.key("View"), 943, 36, 29);
  say(
    enableAudio ? "클릭해 소리 켜기" : sound ? "소리 켜짐" : "소리 꺼짐",
    1033,
    37,
    19,
    paper,
  );
  buttons.push({
    x: 912,
    y: 15,
    w: 214,
    h: 42,
    pointerOnly: true,
    fn() {
      if (enableAudio) {
        audio(true);
        Cinema.volume();
      } else toggleSound();
    },
  });
  badge(1131, 15, 132, 42, paper, 12, 4);
  say(
    document.fullscreenElement ? "화면 축소" : "전체 화면",
    1198,
    37,
    20,
    ink,
  );
  buttons.push({
    x: 1131,
    y: 15,
    w: 132,
    h: 42,
    pointerOnly: true,
    fn: fullScreen,
  });
  const message = performance.now() < noticeEnd ? menuNotice : Pad.status();
  badge(201, 673, 878, 53, ink, 22, 0);
  if (message) say(message, 640, 699, 22, yellow);
  else if (!Pad.count()) {
    say("다훈 DHU-4500D 또는 Xbox 패드를 연결하고 버튼을 한 번 눌렀다 놓아 주세요", 640, 699, 22, yellow);
  } else {
    say("↑ ↓   메뉴 이동", 331, 699, 20);
    promptKey(Pad.key("A"), "선택", 451, 699);
    promptKey(Pad.key("Y"), "궁극기 보기", 581, 699);
    say(
      Pad.count() === 1 ? "패드 1개로 기술 연습 가능" : "패드 2개 연결 완료",
      896, 699, 20, yellow,
    );
  }
}
function centerHelp() {
  if (Pad.mixed()) {
    for (let i = 0; i < 2; i++) {
      const key = code => Pad.key(code, i, "fight");
      const y = (practice ? 597 : 620) + i * 51;
      badge(404, y - 23, 472, 47, paper, 12, 4);
      pill((i + 1) + "P", 440, y, 45, 29, colors[i], 19);
      promptKey(key("X"), "평타", 488, y, 27, 18, ink);
      promptKey(key("A"), "점프", 568, y, 27, 18, ink);
      promptKey(key("LT"), "방어", 656, y, 26, 18, ink);
      promptKey(key("Menu"), "정지", 771, y, 26, 18, ink);
    }
    if (practice) {
      badge(468, 679, 344, 40, ink, 12, 1);
      for (let i=0;i<2;i++)
        promptKey(Pad.key("LB",i,"fight"), (i+1)+"P 과목 변경", 507+i*165, 698, 24, 17);
    }
    return;
  }
  const key = code => Pad.key(code, 0, "fight");
  badge(416, 621, 448, 62, ink, 18, 4);
  badge(418, 615, 444, 59, paper, 15, 4);
  promptKey(key("X"), "평타", 458, 644, 32, 20, ink);
  promptKey(key("A"), "점프", 548, 644, 32, 20, ink);
  promptKey(key("LT"), "방어", 640, 644, 31, 20, ink);
  promptKey(key("Menu"), "일시정지", 749, 644, 30, 19, ink);
  if (practice) {
    badge(494, 682, 292, 38, ink, 12, 2);
    promptKey(key("LB"), "과목 변경", 534, 700, 24, 17);
    promptKey(key("RT"), "궁극기", 686, 700, 24, 17, yellow);
  }
}
function skill(p, j) {
  const i = p.i,
    k = p.k,
    x = i ? W - 220 - j * 117 : 220 + j * 117,
    y = 630,
    c = colors[k];
  g.save();
  g.translate(x, y);
  g.rotate((i ? 1 : -1) * 0.042);
  badge(-51, -47, 108, 106, ink, 9, 6);
  badge(-53, -52, 106, 106, c, 9, 5);
  g.save();
  badge(-47, -47, 94, 95, null, 7, 3);
  g.clip();
  emblem(k, j, 0, 0, 95);
  if (p.cd[j]) {
    let top = 48 - (95 * p.cd[j]) / (5 + j);
    g.beginPath();
    g.rect(-49, top, 98, 100);
    g.clip();
    box(-50, -50, 100, 100, "#040219dd");
    for (let n = -170; n <= 52; n += 13)
      poly(
        [
          [n, 50],
          [n + 3, 50],
          [n + 95, -50],
          [n + 92, -50],
        ],
        "#ffffff38",
      );
    box(-50, top, 100, 3, paper);
  }
  g.restore();
  if (p.cd[j]) say(Math.ceil(p.cd[j]), 0, -4, 51, paper, "center", 6);
  padKey(Pad.key(j === 0 ? "Y" : "B", i, "fight"), -34, -42, 39);
  badge(-54, 31, 108, 30, ink, 6, 1);
  say(labels[k][j], 0, 48, 18, paper);
  g.restore();
}
function meter(p) {
  const x = p.i ? W - 89 : 89,
    y = 633,
    k = p.k,
    ready = p.meter >= 100,
    c = ready ? yellow : colors[k];
  if (ready) {
    g.save();
    g.translate(x, y);
    g.rotate(world * 0.32);
    burst(0, 0, 78, 75, yellow, 16);
    g.restore();
  }
  circle(x, y + 3, 70, ink, 5);
  circle(x, y, 66, ink, 4, ready ? paper : colors[k]);
  g.beginPath();
  g.arc(x, y, 58, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * p.meter) / 100);
  g.lineWidth = 9;
  g.strokeStyle = c;
  g.stroke();
  g.save();
  circle(x, y, 49, ink);
  g.clip();
  emblem(k, 2, x, y, 100);
  if (!ready) box(x - 52, y - 52, 104, 104, "#0003274d");
  g.restore();
  padKey(Pad.key("RT", p.i, "fight"), x - 37, y - 43, 34);
  say(
    ready ? "MAX" : Math.floor(p.meter) + "%",
    x,
    y + 33,
    29,
    ready ? yellow : paper,
    "center",
    6,
  );
  badge(x - 55, y + 47, 110, 28, ready ? yellow : ink, 8, 3);
  say(moves[k], x, y + 62, 18, ready ? ink : paper);
  if (ready) spark(x + 41, y - 39, 11 + 4 * Math.cos(world * 6), paper);
}
function hud(p) {
  const i = p.i,
    k = p.k,
    c = colors[k],
    X = (v) => (i ? W - v : v),
    align = i ? "right" : "left";
  g.save();
  if (i) {
    g.translate(W, 0);
    g.scale(-1, 1);
  }
  badge(34, 16, 468, 40, ink, 19, 4);
  badge(31, 48, 561, 46, ink, 20, 6);
  badge(47, 49, 542, 39, paper, 18, 3);
  badge(53, 53, 528, 31, "#28223e", 15, 0);
  g.save();
  badge(53, 53, 528, 31, null, 15, 0);
  g.clip();
  box(60, 53, 64 + (457 * p.lagHP) / 1000, 34, hot);
  box(60, 53, 64 + (457 * p.hp) / 1000, 34, c);
  box(60, 53, 64 + (457 * p.hp) / 1000, 6, "#ffffff9a");
  box(60, 77, 64 + (457 * p.hp) / 1000, 8, "#00003349");
  for (let n = 1; n <= 9; n++) {
    const u = 124 + 45 * n;
    poly(
      [
        [u, 51],
        [u - 14, 86],
        [u - 11, 86],
        [u + 3, 51],
      ],
      "#100d2150",
    );
  }
  g.restore();
  badge(8, 8, 143, 108, ink, 21, 5);
  badge(9, 4, 139, 105, yellow, 21, 4);
  for (let j = 0; j < 2; j++) {
    const u = 153 + j * 32;
    poly(
      [
        [u - 12, 97],
        [u + 12, 97],
        [u + 5, 115],
        [u - 19, 115],
      ],
      score[i] > j ? yellow : "#272442",
      3,
      ink,
    );
  }
  g.restore();
  g.save();
  poly(
    [
      [X(33), 10],
      [X(140), 10],
      [X(121), 101],
      [X(15), 101],
    ],
    ink,
    4,
  );
  g.clip();
  face(k, i ? W - 141 : 14, 9, 129, 96);
  g.restore();
  pill(i + 1 + "P", X(46), 100, 60, 31, colors[i], 25);
  say(names[k], X(158), 35, 29, paper, align);
  say(p.hp + " HP", X(478), 34, 24, c, i ? "left" : "right");
  meter(p);
  skill(p, 0);
  skill(p, 1);
}
// The original sheets remain available while individual MOTION actions load.
function drawPose(k, celId, action, t, x, y, dir, scale=SCALE, chain=1) {
  const frame = action===32 ? Math.min(7,Math.floor(t*8)) : celId % 8;
  let kind = action===32 ? (k?"ruler":"slash")
    : !k && action===48 ? "arc" : !k && action===56 ? "dash" : "";
  if (action===32 && chain>1) kind=(k?["swing","square"]:["reverse","upper"])[chain-2];
  g.save();
  g.translate(x,y);
  g.scale(dir*scale/SCALE,scale/SCALE);
  if (kind) drawFX(g,{kind,frame,x:0,y:0,k},t);
  if(k && action===48 && frame>0 && frame<6) {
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
function comboBadge(p) {
  const {hits,damage,ttl}=p.combo;
  if (hits<2 || ttl<=0) return;
  const age=COMBO_TIME-ttl;
  const accent=colors[p.i], pop=1+.12*Math.max(0,1-age/.13);
  const slide=16*(1-clamp(ttl/.16));
  g.save();
  g.globalAlpha=clamp(ttl/.16);
  g.translate(p.i?W-260+slide:260-slide,143);
  g.rotate(-.055);
  g.scale(pop,pop);
  poly([[-120,-18],[-82,-21],[-110,-31],[96,-24],[81,1],[118,2],[70,17],[-65,23]],ink,3);
  badge(-82,-24,171,37,accent,11,3);
  dots(-43,-23,112,32,"#0002",8);
  badge(-54,10,118,32,ink,9,2);
  say(damage+" 피해",5,27,21,paper);
  say("HITS",20,-5,35,ink);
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
    poly([[a,b-3],[a+15,b],[a-12,b+4],[tail,b+1]], j%2 ? paper : colors[k], 2);
  }
  const foot = -length;
  for (let j = 0; j < 4; j++) {
    const off = foot - (j * 15 + 10) * t;
    const rise = (8 + j * 8) * Math.sin(t * Math.PI);
    poly([[off-22,-rise-6],[off+8,-rise],[off-2,1],[off-27,2]], j%2 ? colors[k] : paper, 2);
  }
  g.restore();
}
function arena() {
  g.save();
  if (kick && !lowMotion.matches) shakeArena();
  else drawStage(g, art, world);
  // Keep body, hands, particles and collision space under one camera.
  // The upper HUD stays fixed as both fighters come into view at jump height.
  const high=Math.max(players[0].y,players[1].y);
  const zoom=Math.min(1,421/(high+293));
  g.save();
  g.translate(W/2,ground);
  g.scale(zoom,zoom);
  g.translate(-W/2,-ground);
  for (const b of fields) drawFX(g,{kind:"columns",x:b.x,y:ground,age:b.age},0);
  for (const h of pillars) drawFX(g,{kind:"hist",...h,y:ground},0);
  for (const e of effects)
    if(e.kind==="integral") drawFX(g,e,1-e.ttl/e.dur);
  // The attacking hand and its prop stay together in front of the target.
  const striking = p => p.remain && p.action===32 && !p.stun;
  const bodies = striking(players[0]) && !striking(players[1]) ?
    [players[1],players[0]] : players;
  for (const p of bodies) {
    const y = ground - p.y,
      col = colors[p.k];
    g.fillStyle = "#0b123c72";
    g.beginPath();
    g.ellipse(p.x, ground, 91 - p.y * 0.15, 11, 0, 0, 7);
    g.fill();
    if (p.stepTime && mode !== "end")
      speedTrail(p.k, p.x, y, p.dir, p.stepDir, 1 - p.stepTime / STEP_TIME);
    const act = p.remain && !p.stun && !p.recover && !(mode==="end"&&curtain>.22) ? p.action : 0;
    if (typeof MotionFighter==="undefined" || !MotionFighter.drawPlayer(p)) {
      if(p.stepTime && mode!=="end")
        stepBody(p.k,p.x,y,p.dir,p.stepDir!==p.dir,1-p.stepTime/STEP_TIME,SCALE);
      else drawPose(p.k,cel(p),act,clamp(1-p.remain/p.duration),p.x,y,p.dir,SCALE,p.chain);
    }
    if (p.wake>0) wakeRing(p,y);
    if (p.guard) {
      g.save();
      g.globalAlpha = 0.88;
      circle(p.x, y - 127, 132, col + "26", 4, col);
      say("GUARD", p.x, y - 94, 32, paper, "center", 6);
      g.restore();
    }
    const ty=y-(act===32 && p.chain>1?356:323)+3*Math.sin(world*5);
    const tagX=W/2+(p.x-W/2)*zoom, tagY=ground+(ty-ground)*zoom;
    const underCombo=players.some(a=>a.combo.hits>=2 && a.combo.ttl>0 &&
      Math.abs(tagX-(a.i?W-260:260))<140 && tagY<207);
    if (mode !== "end" && tagY>141 && !underCombo) {
      poly([[p.x-9,ty+10],[p.x+9,ty+10],[p.x,ty+23]],colors[p.i],3);
      pill(p.i+1+"P",p.x,ty,51,26,colors[p.i],21);
    }
  }
  for (const s of shots) drawFX(g,{kind:"point",...s},0);
  for (const b of fields) drawColumnLabels(b.x,ground,b.age,zoom);
  for (const e of effects) {
    if(e.kind!=="integral") drawFX(g,e,1-e.ttl/e.dur);
  }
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
      if (shown.every(p=>Math.abs(p.y-y)>46 || Math.abs(p.x-testX)>84)) {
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
  g.restore();
  g.restore();
  players.forEach(hud);
  players.forEach(comboBadge);
  g.save();
  g.translate(640, 59);
  g.rotate(-0.035);
  burst(0, 0, 80, 58, yellow, 12);
  if (practice) {
    // Independent of the installed math/symbol fonts.
    g.beginPath();
    g.moveTo(0,-2);
    g.bezierCurveTo(41,-48,41,44,0,-2);
    g.bezierCurveTo(-41,-48,-41,44,0,-2);
    g.lineWidth=8;
    g.strokeStyle=ink;
    g.stroke();
  } else say(String(Math.ceil(time)).padStart(2,"0"),0,-2,61,time<=10?hot:ink);
  badge(-49, 39, 98, 25, ink, 7, 1);
  say(
    mode==="demo"?"시범":practice ? "연습" : "ROUND  " + (1 + score[0] + score[1]),
    0,
    52,
    18,
    paper,
  );
  g.restore();
  if (mode==="demo") demoPanel();
  else centerHelp();
}
function btn(s, x, y, w, fn, h = 59, accent = yellow, sub = "") {
  const on = cursor === buttons.length;
  buttons.push({ x: x - w / 2, y, w, h, fn });
  const bump = on ? -3 : 0;
  g.save();
  g.translate(x, y + bump);
  badge(-w / 2 + 6, 7, w, h, ink, 16, 4);
  badge(-w / 2, 0, w, h, on ? accent : paper, 16, 5);
  if (on) {
    poly(
      [
        [-w / 2 - 18, h / 2 - 16],
        [-w / 2 + 9, h / 2],
        [-w / 2 - 21, h / 2 + 16],
      ],
      hot,
      4,
    );
    poly(
      [
        [w / 2 + 19, h / 2 - 16],
        [w / 2 - 8, h / 2],
        [w / 2 + 16, h / 2 + 16],
      ],
      hot,
      4,
    );
  }
  if (sub) {
    say(s, -w / 2 + 44, h / 2 + 1, 29, ink, "left");
    say(sub, w / 2 - 38, h / 2 + 1, 21, on ? "#75332a" : "#6d6381", "right");
  } else say(s, 0, h / 2 + 1, Math.min(h * 0.55, 30), ink);
  g.restore();
}
function striped() {
  box(0, 0, W, H, ink);
  for (let j = -400; j < 1700; j += 96)
    poly(
      [
        [j, 0],
        [j + 45, 0],
        [j - 283, 720],
        [j - 328, 720],
      ],
      "#201a32",
    );
}
function home() {
  g.drawImage(art.cover, 0, 0, W, H);
  g.save();
  g.translate(640, 217 + 3 * Math.sin(world * 2));
  g.rotate(-0.068);
  badge(-174, -146, 348, 52, ink, 16, 5);
  say("C L A S S    C L A S H", 0, -120, 31, paper);
  say("교과대전", 8, 19, 137, hot, "center", 31, -0.17);
  say("교과대전", 5, 11, 137, hot, "center", 16, -0.17, hot);
  say("교과", -1, 0, 137, paper, "right", 20, -0.17);
  say("대전", -1, 0, 137, yellow, "left", 20, -0.17);
  badge(-130, 76, 260, 44, hot, 16, 5);
  say("옥 상  결 투", 0, 99, 26, paper, "center", 4);
  spark(-266, -80, 22);
  spark(265, 79, 18, paper);
  g.restore();
  btn("2인 대전", 640, 392, 360, () => change("select"), 60, yellow, "VERSUS");
  btn(
    "기술 연습",
    640,
    465,
    338,
    () =>
      Pad.count()
        ? start(true)
        : notifyPad("패드를 연결하고 버튼을 한 번 눌렀다 놓아 주세요"),
    55,
    yellow,
    "PRACTICE",
  );
  btn("조작법", 640, 532, 319, () => change("help"), 55, yellow, "HOW TO PLAY");
  btn(
    "아트룸",
    640,
    599,
    298,
    () => {
      galleryMode = 0;
      galleryTime = 0;
      change("gallery");
    },
    54,
    yellow,
    "GALLERY",
  );
  homePad();
}
function selectScreen() {
  striped();
  for (let i = 0; i < 2; i++) {
    const k = selected[i],
      x = 320 + i * 640,
      c = colors[k];
    g.save();
    const left = i
      ? [
          [674, 0],
          [W, 0],
          [W, H],
          [606, H],
        ]
      : [
          [0, 0],
          [665, 0],
          [596, H],
          [0, H],
        ];
    poly(left, c);
    g.clip();
    dots(i ? 600 : 0, 0, 690, 490, "#18133136", 12);
    g.save();
    g.globalAlpha = 0.55;
    say(k ? "STATISTICS" : "CALCULUS", x, 197, 165, paper, "center", 0, -0.11);
    g.restore();
    const facing = i ? -1 : 1;
    if (typeof MotionFighter==="undefined" ||
        !MotionFighter.draw(k,"idle",world*1000+i*250,x,473,facing,1.38))
      sprite(k,16+(Math.floor(world*8+i*2)%6),x,473,facing,1.38);
    poly(
      [
        [x - 400, 460],
        [x + 400, 409],
        [x + 400, 740],
        [x - 400, 740],
      ],
      ink,
      6,
    );
    g.restore();
    pill(i + 1 + "P", x + (i ? 221 : -221), 132, 117, 66, yellow, 51);
    say(names[k], x, 449, 57, paper, "center", 12);
    say(
      k ? "점 세 발로 견제하고 막대로 밀어내" : "포물선으로 뛰고 접선으로 돌진해",
      x,
      511,
      25,
      c,
    );
    const ready = Pad.confirmed[i],
      online = Pad.present(i);
    if (!online) {
      badge(x - 191, 548, 382, 57, "#302b47", 12, 2);
      say("패드를 연결하고 버튼을 눌러 주세요", x, 577, 21, paper);
    } else if (ready) {
      pill("준비 완료", x, 576, 294, 55, yellow, 32);
      promptKey(Pad.key("B", i), "준비 취소", x - 55, 631, 29, 20);
    } else {
      pill("◀    과목 변경    ▶", x, 576, 300, 51, c, 25);
      promptKey(Pad.key("A", i), "준비", x - 96, 631, 31, 21);
      promptKey(Pad.key("B", i), "뒤로", x + 24, 631, 31, 21);
    }
  }
  burst(640, 326, 78, 68, yellow, 11);
  say("VS", 640, 324, 62, ink);
  badge(423, 24, 434, 76, ink, 25, 4);
  say("과목 선택", 640, 61, 49, paper);
  const line =
    Pad.status() ||
    (Pad.count() < 2
      ? "2인 대전에는 패드 2개가 필요해"
      : "두 사람 모두 준비하면 자동으로 시작해");
  say(line, 640, 685, 21, yellow);
  if (Pad.count() < 2) {
    buttons.push({
      x: 35,
      y: 655,
      w: 135,
      h: 51,
      fn: () => change("home"),
      pointerOnly: true,
    });
    pill("돌아가기", 103, 677, 133, 38, paper, 19);
  }
}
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
  pill(label + "   ▶", 1102, 661, 218, 48, colors[0], 22);
  buttons.push({ x: 990, y: 636, w: 224, h: 52, pointerOnly: true, fn: () => {guideStick = !stick;} });
}
function gallerySwitch(n) {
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
// The gallery loops the entire move even for one-shot combat actions. Seek
// along the same nonuniform frame boundaries used by the fighter renderer.
function galleryFrame() {
  const [name, first, oldCount, fps, id] = sequences[galleryAction];
  const data = typeof MotionFighter !== "undefined" && MotionFighter.action(galleryK,id);
  const action = data && MotionAssets.get(data.file) ? data : null;
  const count = action?.count ?? oldCount;
  const duration = action?.ms ?? oldCount*1000/fps;
  const ms = (galleryTime*1000 + 1e-7) % duration;
  const phase = ms / duration;
  const index = action ? CCMotion.at(action,ms) : Math.floor(phase*count);
  return {name, first, id, action, count, index, phase, ms, duration};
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
  const k = galleryK,
    c = colors[k];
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
  buttons.push({
    x: 956,
    y: 15,
    w: 289,
    h: 55,
    fn: () => {
      Cinema.switchActor();
    },
  });
  pill("◀    " + names[k] + "    ▶", 1100, 45, 287, 49, c, 24);
  const frame = Math.floor(galleryTime * Cinema.fps) % Cinema.count;
  if (galleryMode === 0 || galleryMode === 2) {
    const a = art["design" + k];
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
    } else g.drawImage(a, 139, 91, 1002, 558);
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
    const {name,first,id,action,count,index,phase,ms} = galleryFrame();
    const dir = galleryDir;
    badge(143, 99, 994, 537, c, 25, 6);
    g.save();
    g.beginPath();
    g.rect(169, 107, 942, 522);
    g.clip();
    drawStage(g, art, world);
    box(160, 107, 948, 522, "#15163063");
    // Leave headroom for the raised hands and keep both ends of graphs visible.
    const back=id==="dashBack", chain=id==="normal2"?2:id==="normal3"?3:1;
    const step=id==="dashForward"||back, isUlt=id==="ultimate", isArc=!k&&id==="skill1";
    const sc = isArc ? .76 : id==="jump" ? 1.24 : chain>1 ? .98 : isUlt || (k && first===56) ? 1.10 :
      (first===48||first===56||first===72) ? 1.16 : 1.33;
    const origin = step ? (back ? 730-stepOffset(phase) : 550+stepOffset(phase)) : isUlt ? (k?360:385) : isArc ? 370+phase*660*.78*sc/SCALE :
      k && first===48 ? 401 : first>=32 && first<72 ? 540 : 640;
    const x = dir===1 ? origin : W-origin;
    const landing = id==="jump" && action ? action.edges[action.landingIndex] : 0;
    const jump = landing ? Math.min(ms/landing,1) : 0;
    const y=573-(isArc ? 4*phase*(1-phase)*228*sc/SCALE : 4*jump*(1-jump)*65);
    if(step) speedTrail(k,x,y,dir,back?-dir:dir,phase,sc);
    if (action && (step || (landing && ms>=landing))) {
      const kind = step ? "skid" : "land";
      const dur = CC_MOTION.fx[kind].ms/1000;
      drawFX(g,{kind,x,y,dir:back?-dir:dir,dur},(step?ms:ms-landing)/(1000*dur));
    }
    if(isUlt) {
      if(k) {
        g.save();g.translate(640+170*dir,y);g.scale(.70,.87);
        const age=action ? ms/1000 : phase*.88;
        drawFX(g,{kind:"columns",x:0,y:0,age},0);
        drawColumnLabels(0,0,age);
        g.restore();
      } else {
        g.save();g.translate(x,y);g.scale(.85,.85);
        drawFX(g,{kind:"integral",x:0,y:0,dir,k},phase);
        g.restore();
      }
    }
    if (k && first===56) {
      g.save();g.translate(x,y);g.scale(dir*sc/SCALE,sc/SCALE);
      drawFX(g,{kind:"hist",x:0,y:0,age:phase*HIST.duration},0);
      g.restore();
    }
    if (action) MotionFighter.draw(k,id,ms,x,y,dir,sc);
    else if (step) stepBody(k,x,y,dir,back,phase,sc);
    else {
      const cell=first===32 ? chainCel(k,chain,index) : pose(k,first,index);
      drawPose(k,cell,first,phase,x,y,dir,sc,chain);
    }
    if(k && first===48) {
      g.save();g.translate(x,y);g.scale(dir*sc/SCALE,sc/SCALE);
      SCATTER.times.forEach((start,n)=>{
        const age=phase*SCATTER.duration-start;
        if(age>=0) drawFX(g,{kind:"point",x:0,y:0,age,n},0);
      });
      g.restore();
    }
    if (id === "hurt")
      drawFX(g, { kind:"hit", normal:2, x:x+95*dir, y:369, dir:-dir, k:1-k }, phase);
    g.restore();
    const title = action?.label ?? (
      first === 48
        ? labels[k][0]
        : first === 56
          ? labels[k][1]
          : first === 64
            ? moves[k]
            : chain>1 ? (chain===2 ? (k?"2타 · 자 휘두르기":"2타 · 역베기") :
            (k?"3타 · 삼각자":"3타 · 올려 베기"))
          : k && first===32 ? "눈금 타격" : name);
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
      pill(i < 0 ? "◀" : "▶", x, 360, 90, 85, c, 39);
    }
  }
  promptKey(Pad.key("B", undefined, "gallery"), "뒤로", 43, 688, 32);
  say("← →  과목", 195, 689, 19);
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
  if (galleryMode) {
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
      say("↑ ↓   동작 변경", 747, 689, 19);
      promptKey(Pad.key("X",undefined,"gallery"), "좌우 반전", 868, 688, 29, 19);
      buttons.push({x:832,y:661,w:151,h:55,pointerOnly:true,fn:flipGallery});
    }
    buttons.push({ x: 986, y: 658, w: 251, h: 60, fn: () => Cinema.pause() });
    badge(996, 664, 230, 46, yellow, 13, 4);
    promptKey(Pad.key("A", undefined, "gallery"), galleryPlay ? "멈춤" : "재생", 1069, 687, 33, 22, ink);
  } else say("전투 동작과 궁극기 컷인도 볼 수 있어.", 868, 690, 20, yellow);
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
  arena();
  if (mode === "fight" || mode==="demo") return;
  if (mode === "intro") {
    g.save();
    g.translate(640, 320);
    g.rotate(-0.075);
    let u = elapsed < 920 ? elapsed : elapsed - 920;
    const s = 1 + 0.2 * Math.cos(u * 0.023) * Math.exp(-u / 124);
    g.scale(s, s);
    burst(0, 0, 282, 126, elapsed < 920 ? paper : yellow, 16);
    say(
      elapsed < 920
        ? practice
          ? "PRACTICE"
          : "ROUND " + (1 + score[0] + score[1])
        : "FIGHT!",
      0,
      0,
      93,
      elapsed < 920 ? ink : hot,
      "center",
      elapsed < 920 ? 0 : 12,
    );
    g.restore();
    return;
  }
  if (mode === "end") {
    if (curtain < 0.55) return;
    g.save();
    g.translate(640, 320);
    g.rotate(-0.09);
    say(
      winner < 0 ? "DRAW" : time <= 0 ? "TIME OVER" : "K.O.!",
      0,
      0,
      145,
      yellow,
      "center",
      22,
    );
    g.restore();
    return;
  }
  box(0, 0, W, H, "#09051cba");
  if (mode === "pause") {
    const missing = Pad.missing();
    badge(321, 162, 638, 373, ink, 34, 6);
    badge(378, 166, 524, 92, yellow, 18, 5);
    say(missing ? missing + " 패드 연결 끊김" : "일시정지", 640, 214, 56, ink);
    say(
      missing
        ? "패드를 다시 연결한 뒤 계속하기를 눌러 주세요"
        : Pad.stickUI() ? "이어서 하려면 SELECT를 눌러 주세요" : "이어서 하려면 메뉴 버튼을 눌러 주세요",
      640,
      295,
      22,
      paper,
    );
    btn(
      missing ? "연결 대기 중" : "계속하기",
      640,
      347,
      320,
      Pad.resume,
      56,
      missing ? "#b4aaca" : yellow,
    );
    btn("처음으로", 640, 422, 320, () => change("home"), 56);
    promptKey(Pad.key("A"), "선택", 548, 510, 28, 19);
    promptKey(Pad.key("Menu"), "계속", 680, 510, 28, 19);
    return;
  }
  if (mode === "result") {
    const k = players[winner].k;
    striped();
    poly(
      [
        [0, 98],
        [W, 10],
        [W, 533],
        [0, 608],
      ],
      colors[k],
      7,
    );
    dots(0, 100, W, 410, "#19112144", 13);
    // Leave room for the raised pen at the top of the canvas.
    if (typeof MotionFighter==="undefined" ||
        !MotionFighter.draw(k,"victory",elapsed,327,579,1,1.55))
      sprite(k,72+(Math.floor(world*6)%4),327,579,1,1.76);
    say(winner + 1 + "P   WIN!", 836, 230, 140, yellow, "center", 22);
    say(names[k], 836, 351, 61, paper, "center", 11);
    badge(699, 411, 274, 79, ink, 21, 3);
    say(score.join("   :   "), 836, 447, 61, paper);
    btn("재대결", 450, 612, 313, () =>
      Pad.count() === 2 ? start(false) : change("select"),
    );
    btn("처음으로", 830, 612, 313, () => change("home"));
    say("← →   선택", 527, 702, 18);
    promptKey(Pad.key("A"), "확인", 657, 700, 25, 18);
    promptKey(Pad.key("B"), "처음으로", 764, 700, 25, 18);
  }
}
