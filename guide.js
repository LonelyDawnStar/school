const royal = "#3325be";
const skillLockNote = "복귀 후 0.5초 스킬·궁극기 잠금";
let guideStick = null;
// Front view in 1280 x 720 canvas coordinates. The legend lights up for either pad.
function controllerGuide(print = false) {
  const down = (n) => [0,1].some(i => !Pad.stickUI(i) && Pad.down(i, n));
  const sticks = [0,1].map(i => Pad.stickUI(i) ? [0,0] : Pad.axes(i));
  const magnitude = (v) => Math.hypot(v[0], v[1]);
  const axis =
    magnitude(sticks[0]) >= magnitude(sticks[1]) ? sticks[0] : sticks[1];
  const active = magnitude(axis) > 0.22;
  const cyan = colors[0],
    pink = colors[1],
    shadow = "#a9a9d9",
    shell = "#f5f5ff";
  function shape(d, fill, width = 0, line = ink) {
    const p = new Path2D(d);
    if (fill) {
      g.fillStyle = fill;
      g.fill(p);
    }
    if (width) {
      g.lineWidth = width;
      g.strokeStyle = line;
      g.stroke(p);
    }
    return p;
  }
  function wire(d, color) {
    shape(d, null, 10, ink);
    shape(d, null, 4, color);
  }
  // Outline and hard shadow tie the labels to the game's skill badges.
  function plate(x, y, w, h, on, color) {
    badge(x + 5, y + 7, w, h, ink, 14, 4);
    badge(x, y, w, h, on ? yellow : paper, 14, 5);
    poly(
      [
        [x + 14, y + 3],
        [x + 23, y + 3],
        [x + 10, y + h - 3],
        [x + 1, y + h - 3],
      ],
      color,
    );
  }
  function stick(x, y, live) {
    circle(x, y + 3, 46, shadow, 4);
    circle(x, y, 44, "#24213d", 4);
    if (live && active) circle(x, y, 43, cyan, 4);
    const u = x + (live ? 12 * axis[0] : 0);
    const v = y + (live ? 12 * axis[1] : 0);
    circle(u, v, 35, "#494967", 4);
    circle(u, v - 3, 31, "#605f89", 2);
    circle(u, v - 2, 25, "#2d2a48", 3);
    circle(u + 1, v, 21, "#3a3957");
    if (live) say("L", u, v, 26, paper, "center", 0, 0);
    shape(
      "M" + (u - 22) + " " + (v - 22) + " q15 -16 38 -8",
      null,
      3,
      "#b7b8dc",
    );
  }
  g.save();
  g.lineJoin = "round";
  g.lineCap = "round";
  striped();
  // Two overlapping screen-tone wedges frame the two groups of actions.
  poly(
    [
      [0, 162],
      [691, 105],
      [604, 541],
      [0, 600],
    ],
    "#21324c",
  );
  poly(
    [
      [1280, 94],
      [672, 140],
      [586, 581],
      [1280, 518],
    ],
    "#382243",
  );
  dots(0, 152, 460, 390, "#4596be40", 13);
  dots(840, 146, 440, 390, "#ea5d8a3d", 13);
  poly(
    [
      [43, 74],
      [511, 54],
      [515, 68],
      [51, 83],
    ],
    cyan,
  );
  poly(
    [
      [755, 61],
      [1235, 32],
      [1227, 42],
      [770, 75],
    ],
    pink,
  );
  badge(468, 29, 359, 83, ink, 23, 4);
  badge(459, 21, 362, 82, yellow, 23, 5);
  if (print) say("교과대전   조작법", 640, 64, 41, ink);
  else say("조작법", 640, 64, 54, ink);
  spark(462, 38, 20, paper);
  spark(819, 88, 16, paper);

  wire("M305 174 H458", cyan);
  wire("M974 174 H822", pink);

  // The triggers sit behind the upper bumpers, with the left stick above
  // the D-pad and the right stick below the ABXY diamond.
  for (let r = 0; r < 2; r++) {
    g.save();
    if (r) {
      g.translate(1280, 0);
      g.scale(-1, 1);
    }
    const pressed = down(6 + r);
    shape(
      "M423 232 L441 156 Q443 141 461 141 L498 141 Q520 141 521 166 L523 211 Z",
      pressed ? yellow : "#474767",
      6,
    );
    shape(
      "M446 159 Q449 146 468 148 L487 148",
      null,
      4,
      pressed ? paper : "#8f8fbd",
    );
    shape(
      "M398 237 L416 202 Q421 192 440 190 L523 182 L535 211 Z",
      "#292541",
      6,
    );
    shape("M418 204 L494 195", null, 4, "#8d8ab3");
    g.restore();
    say(
      r ? "RT" : "LT",
      r ? 801 : 479,
      167,
      27,
      pressed ? ink : paper,
      "center",
      0,
      0,
    );
  }
  const body =
    "M444 213 C483 203 535 200 578 206 Q640 214 702 206 C745 200 797 203 836 213 C896 227 922 320 925 457 C927 512 913 549 879 550 C848 551 820 511 784 466 Q773 451 741 451 L539 451 Q507 451 496 466 C460 511 432 551 401 550 C367 549 353 512 355 457 C358 320 384 227 444 213 Z";
  g.save();
  g.translate(5, 10);
  shape(body, ink, 9);
  g.restore();
  const edge = shape(body, shell, 7);
  g.save();
  g.clip(edge);
  shape(
    "M361 386 Q390 426 470 419 Q485 420 489 431 Q496 446 534 446 H747 Q784 446 791 431 Q795 420 810 419 Q890 426 919 386 L950 545 L875 566 L738 471 H525 L389 571 L341 533 Z",
    shadow,
  );
  shape("M353 418 Q383 456 456 441 L426 546 L347 554 Z", "#8788bb");
  shape("M927 418 Q897 456 824 441 L854 546 L933 554 Z", "#8788bb");
  dots(344, 449, 110, 110, "#2d28584f", 9);
  dots(826, 449, 110, 110, "#2d28584f", 9);
  shape("M354 487 Q358 389 376 344 L387 356 L373 482 Z", cyan, 3);
  shape("M926 487 Q922 389 904 344 L893 356 L907 482 Z", pink, 3);
  shape(
    "M482 203 L557 276 Q567 287 591 287 H689 Q713 287 723 276 L798 203 Z",
    "#d9d9f1",
  );
  shape("M400 248 Q445 202 552 219", null, 9, "#fff");
  shape("M880 248 Q835 202 728 219", null, 9, "#fff");
  g.restore();
  shape(body, null, 7);
  wire("M326 305 H424", cyan);
  wire("M318 447 H432 L490 389 H504", cyan);
  stick(462, 307, true);
  stick(731, 389, false);
  // D-pad
  g.save();
  g.translate(548, 389);
  circle(0, 3, 49, shadow, 4);
  circle(0, 0, 46, "#2a2746", 4);
  poly(
    [
      [-14, -40],
      [14, -40],
      [14, -14],
      [40, -14],
      [40, 14],
      [14, 14],
      [14, 40],
      [-14, 40],
      [-14, 14],
      [-40, 14],
      [-40, -14],
      [-14, -14],
    ],
    "#565574",
    4,
  );
  for (const id of [15, 13, 14, 12]) {
    poly(
      [
        [18, -7],
        [30, 0],
        [18, 7],
      ],
      down(id) ? yellow : id >= 14 ? cyan : shadow,
    );
    g.rotate(Math.PI / 2);
  }
  g.restore();
  circle(640, 248, 27, ink);
  poly(
    [
      [644, 227],
      [625, 252],
      [638, 252],
      [632, 270],
      [656, 243],
      [643, 243],
      [653, 227],
    ],
    yellow,
  );
  circle(590, 305, 15, "#393651", 3);
  g.strokeStyle = paper;
  g.lineWidth = 1.8;
  g.strokeRect(583, 300, 9, 7);
  box(587, 303, 10, 8, ink);
  g.strokeRect(587, 303, 10, 8);
  if (down(9)) circle(690, 305, 21, yellow);
  padKey("Menu", 690, 305, 32);
  circle(640, 338, 9, "#494561", 3);

  // The four face buttons are in the same order as the combat shortcuts.
  const faceKeys = [
    ["Y", 3, 819, 256, "스킬 1"],
    ["X", 2, 766, 308, "기본 공격"],
    ["B", 1, 872, 308, "스킬 2"],
    ["A", 0, 819, 360, "점프"],
  ];
  for (const [label, id, x, y] of faceKeys) {
    circle(x, y + 2, 29, down(id) ? yellow : shadow);
    padKey(label, x, y, 48);
  }

  // Label groups
  for (let i = 0; i < 2; i++) {
    const x = i ? 958 : 39;
    plate(x, 137, 283, 75, down(6 + i), i ? pink : cyan);
    padKey(i ? "RT" : "LT", x + 59, 174, 37);
    say(i ? "궁극기" : "방어", x + 105, 163, 27, ink, "left");
    if (i) say("MAX",1190,163,19,royal);
    say(i ? skillLockNote : "맞기 전 0.15초 이내 피해 0", x + 105, 191, i?13:14, royal, "left");
  }
  plate(39, 244, 283, 121, active, cyan);
  circle(91, 275, 18, ink);
  say("L", 91, 275, 23, paper, "center", 0, 0);
  say("왼쪽 스틱", 122, 276, 29, ink, "left");
  say("좌우로 밀면 달리기", 76, 314, 21, royal, "left");
  say("같은 쪽 두 번 밀면 대시", 76, 340, 20, royal, "left");
  plate(39, 391, 283, 122, down(14) || down(15), cyan);
  box(77, 417, 29, 10, ink);
  box(87, 407, 9, 30, ink);
  say("방향 패드", 122, 423, 29, ink, "left");
  say("좌우로 누르면 달리기", 76, 460, 21, royal, "left");
  say("같은 쪽 두 번 누르면 대시", 76, 486, 19, royal, "left");
  faceKeys.forEach(([label, id, x, y, action], i) => {
    const v = 232 + i * 76;
    plate(958, v, 283, 62, down(id), pink);
    padKey(label, 1016, v + 31, 42);
    say(action, 1062, v + 33, 28, ink, "left");
  });
  // A short inset below the sticks keeps pause away from the combat controls.
  wire("M690 326 L651 366 V490", yellow);
  plate(526, 479, 228, 60, down(9), yellow);
  padKey("Menu", 579, 509, 33);
  say("일시정지", 615, 510, 26, ink, "left");
  say(
    "X 세 번으로 3단 공격!   1·2타 명중 후 Y 또는 B로 연계   ·   연습 중 LB로 과목 변경",
    640,
    601,
    23,
    paper,
  );
  if (print) {
    badge(147, 636, 989, 57, yellow, 17, 5);
    say("각자 패드로 과목을 고르고", 528, 666, 25, ink, "right");
    padKey("A", 567, 665, 39);
    say("를 눌러 준비하면 대전이 시작돼!", 605, 666, 25, ink, "left");
  } else btn("돌아가기", 640, 640, 260, () => change("home"), 51);
  g.restore();
}

// DHU-4500D viewed from above. The two diagonal rows match the case markings.
function arcadeGuide() {
  const ids = [0,1].filter(i => Pad.present(i) && Pad.stickUI(i));
  const down = n => ids.some(i => Pad.down(i, n-1));
  const [x,y] = ids.map(i => Pad.axes(i)).find(([u,v]) => Math.hypot(u,v) > 0.5) || [0,0];
  const cyan = colors[0], pink = colors[1], shell = "#474567", gloss = "#827fac";
  const active = x !== 0 || y !== 0;
  g.save();
  g.lineJoin = "round";
  striped();
  poly([[0,133],[695,97],[600,555],[0,600]],"#1c3150");
  poly([[1280,106],[684,132],[585,573],[1280,542]],"#422243");
  dots(0,152,466,380,"#44e8ff3b",13);
  dots(824,143,456,392,"#ff6fc749",13);
  poly([[31,61],[495,42],[403,69],[44,78]],cyan);
  poly([[780,70],[1250,32],[1213,56],[809,81]],pink);
  badge(438,31,415,80,ink,24,4);
  badge(430,21,415,80,yellow,23,5);
  say("조이스틱 조작법",640,64,44,ink);
  spark(433,39,20,paper);
  spark(836,84,17,paper);

  function plate(px, py, w, h, on, accent) {
    badge(px+5,py+6,w,h,ink,14,4);
    badge(px,py,w,h,on?yellow:paper,14,5);
    poly([[px+14,py+3],[px+24,py+3],[px+11,py+h-3],[px+1,py+h-3]],accent);
  }
  // The housing and highlights use the same ink outline as the in-game HUD.
  function shellRect(px,py,w,h,r,c) {
    g.beginPath();
    g.roundRect(px,py,w,h,r);
    g.fillStyle=c; g.fill();
    g.strokeStyle=ink; g.lineWidth=6; g.stroke();
  }
  shellRect(343,164,599,372,29,ink);
  shellRect(337,149,599,373,28,"#27243f");
  shellRect(337,143,599,363,28,shell);
  g.save();
  g.clip();
  dots(337,149,605,355,"#16132640",10);
  box(340,146,593,7,gloss);
  box(340,216,593,4,ink);
  box(340,222,593,2,gloss);
  box(340,462,593,6,ink);
  box(340,469,593,3,gloss);
  poly([[618,225],[895,225],[934,266],[738,467],[625,467],[576,402],[730,252]],"#2b2949");
  for(let z=0;z<3;z++) {
    const u = 773+z*17;
    poly([[u,166],[u+9,166],[u-16,196],[u-25,196]],pink);
  }
  g.restore();
  for(const u of [358,913]) for(const v of [166,487]){
    circle(u,v,6,gloss,2);box(u-4,v-1,8,2,ink);
  }
  badge(376,163,179,37,ink,10,2);
  say("DHU-4500D",464,183,26,cyan);
  circle(597,182,7,ids.length?"#83ff87":gloss,3);
  padKey("SELECT",656,182,36);
  say("정지",727,183,20,paper);
  // Lever with eight directional marks.
  const lx=470,ly=343;
  circle(lx,ly+5,106,ink,3);
  circle(lx,ly,104,"#24213c",5);
  circle(lx,ly,97,"#373352",3,gloss);
  for(let i=0;i<8;i++){
    const angle=Math.PI*i/4;
    const on = active && Math.cos(angle)*x + Math.sin(angle)*y > Math.hypot(x,y)*0.94;
    g.save();g.translate(lx,ly);g.rotate(angle);
    poly([[87,0],[72,-11],[72,11]],on?yellow:cyan,2);
    g.restore();
  }
  circle(lx,ly,55,ink,4);
  const u=lx+26*x,v=ly+26*y;
  circle(u,v+6,52,ink,4);
  circle(u,v,51,active?yellow:cyan,4);
  circle(u,v-3,47,"#272745",2);
  circle(u-5,v-9,36,"#4c4d76");
  circle(u-14,v-21,19,"#8589ba");
  circle(u-19,v-26,10,paper);
  say("8 WAY",469,487,20,cyan);

  const coords=[[681,458],[746,392],[811,326],[876,260],[616,392],[681,326],[746,260]];
  coords.forEach(([bx,by],i)=>{
    const on=down(i+1);
    circle(bx,by+4,32,ink,3);
    circle(bx,by,31,on?yellow:gloss,4);
    if(on) spark(bx+28,by-23,13,paper);
    padKey(String(i+1),bx,by+(on?4:0),on?45:49);
  });

  plate(29,144,277,106,active,cyan);
  say("좌우 달리기 · 위로 점프",166,175,22,ink);
  say("같은 방향 두 번이면 대시",166,218,19,royal);
  [[1,"대시","중립은 전진 · 좌우 선택",false],
   [2,"방어","누르거나 레버 아래로",y>.5],
   [3,"과목 변경","기술 연습에서만 사용",false]].forEach(([num,name,note,pressed],i)=>{
    const t=267+91*i;
    plate(29,t,277,77,down(num)||pressed,cyan);
    padKey(String(num),82,t+38,43);
    say(name,119,t+26,26,ink,"left");
    say(note,119,t+55,17,royal,"left");
  });
  [[5,"평타"],[6,"스킬 1"],[7,"스킬 2"],[4,"궁극기"]].forEach(([num,name],i)=>{
    const t=144+i*96;
    plate(970,t,279,82,down(num),pink);
    padKey(String(num),1033,t+40,52);
    say(name,1086,t+(num===4?29:42),32,ink,"left");
    if (num===4) {
      say("MAX",1200,t+29,18,royal);
      say(skillLockNote,1075,t+62,13,royal,"left");
    }
  });
  say("맞기 직전 0.15초 안에 방어하면 피해 0",640,542,19,paper,"center",4);
  badge(167,565,946,48,ink,14,0);
  say("메뉴",258,590,22,cyan);
  promptKey("1","선택 · 준비",336,588,31,20);
  promptKey("2","뒤로",499,588,31,20);
  say("5 연타로 3단 공격!   명중 후 6 또는 7로 연계",823,590,22,yellow);
  btn("돌아가기",640,636,300,()=>change("home"),53);
  padKey("SELECT",548,660,31);
  g.restore();
}

// Keep the reference within Help so opening it never resets a match.
let guideScience=false, guideHeritage=false;
function guidePage(page){
  guideScience=page==="science" && !guideScience;
  guideHeritage=page==="heritage" && !guideHeritage;
}
function guideTabs(){
  function tab(page,label,key,x,w,tint) {
    pill("",x+w/2,69,w,52,tint);
    padKey(Pad.key(key,undefined,"help"),x+35,69,32);
    say(label,x+w/2+21,70,24,ink);
    Visual07.point(x,43,w,52,()=>guidePage(page));
  }
  tab("heritage",guideHeritage?"조작법":"사회·연극 기술표","LB",60,270,colors[0]);
  tab("science",guideScience?"조작법":"과학 기술표","RB",980,240,yellow);
}
function guideFooter(label,id){
  const demoKey=Pad.usingKeyboard()?"J":Pad.key("X",undefined,"help");
  pill("",489,675,252,47,yellow);
  padKey(demoKey,405,674,31);
  say(label,509,676,23,ink);
  Visual07.point(363,651,252,48,()=>startDemo(firstDemoFor(id)));
  pill("",791,675,252,47,paper);
  padKey(Pad.key("B",undefined,"help"),718,674,31);
  say("돌아가기",818,676,23,ink);
  Visual07.point(665,651,252,48,()=>guidePage());
}
function heritageGuide(){
  striped();
  badge(449,28,382,66,yellow,18,4);
  say("사회·연극 기술표",640,63,40,ink);
  guideTabs();
  const left=259, step=244;
  badge(42,116,1196,49,ink,12,2);
  say("과목별 시범",150,141,22,paper);
  ["X","Y","B","RT"].forEach((key,j)=>{
    const x=left+step*j;
    padKey(Pad.key(key,undefined,"fight"),x+65,140,32);
    say(["평타","스킬 1","스킬 2","궁극기"][j],x+143,141,22,paper);
  });
  let row=0;
  Roster.forEach(({id,name,color,pack},k)=>{
    if(!pack.heritage)return;
    const y=213+94*row++;
    badge(42,y-39,1196,81,"#241e3f",13,3,color);
    badge(42,y-39,207,81,color,13,0);
    Visual07.face(k,58,y-32,64,64);
    say(name,130,y+2,28,ink,"left");
    poly([[218,y-8],[229,y],[218,y+8]],ink);
    pack.menu[id].labels.forEach((label,j)=>{
      const x=left+step*j;
      if(j===3 && pack.heritage.eraUltimates){
        const details=["모래로 당기기","방패 돌진","장거리 연사"];
        pack.heritage.eraUltimates.forEach((name,i)=>{
          const cy=y-22+23*i;
          const icon=art[i?"eraUlt"+k+"_"+i:"skill"+k+"_2"];
          if(icon)g.drawImage(icon,x+3,cy-12,24,24);
          say(name,x+31,cy+1,16,paper,"left");
          say(details[i],x+220,cy+1,15,"#d2cdeb","right");
        });
        return;
      }
      const icon=art[j?"skill"+k+"_"+(j-1):"normal"+k];
      if(icon)g.drawImage(icon,x+4,y-28,56,56);
      say(label,x+72,y-11,21,paper,"left");
      const note=HeritageCombat.descriptions[id][j];
      say(note,x+72,y+16,Math.min(16,161/note.length),"#d2cdeb","left");
    });
    Visual07.point(42,y-39,1196,81,()=>startDemo(firstDemoFor(id)));
  });
  guideFooter("사회·연극 시범","world-history");
}
function scienceGuide(){
  striped();
  badge(449,28,382,66,yellow,18,4);
  say("과학 기술표",640,63,42,ink);
  guideTabs();

  const notes={
    physics:["글러브 3연타","방해 면역 · 거리 비례","펫 발사 · 뒤로 이동","왕복 3회 · 최대 6타"],
    chemistry:["30 · 충전 0.3초 단축","55 · 소형 폭발","45 · 25% 감속","250 · 충전 및 강화"],
    biology:["빠른 화살","세 갈래로 분열","발밑 조준 · 1초 속박","적중 시 체력 회복"],
  };
  const key=code=>Pad.key(code,undefined,"fight");
  const actions=["X","Y","B","RT"];
  Object.entries(notes).forEach(([id,rows],i)=>{
    const k=subjectIndex(id),subject=Roster[k],x=42+i*407;
    badge(x,122,382,290,"#241e3f",14,3,subject.color);
    badge(x,113,382,63,subject.color,14,0);
    Visual07.face(k,x+19,116,56,56);
    say(subject.name,x+90,146,33,ink,"left");
    say(subject.pack.menu[id].role,x+361,147,19,ink,"right");
    rows.forEach((note,j)=>{
      const y=211+j*55;
      const icon=subject.pack.science.icons[j];
      g.drawImage(art["sci_"+id+"_"+icon.id],x+14,y-22,44,44);
      padKey(key(actions[j]),x+83,y,33);
      say(icon.label,x+115,y+1,21,paper,"left");
      say(note,x+355,y+1,17,"#d2cdeb","right");
    });
  });
  const formulas=["aa","ab","bb"];
  const [a,b]=["Y","B"].map(key);
  const chem=Roster[subjectIndex("chemistry")].pack.science.icons;
  const labels=Object.fromEntries(chem.map(icon=>[icon.id,icon.label]));
  badge(42,433,1196,201,ink,17,2,"#72608e");
  say("화학 조합",77,459,25,yellow,"left");
  say("2.5초마다 1개 충전 · 최대 2개",285,459,21,paper,"left");
  say("궁극기 후 두 번은 자동으로 강화",715,459,21,"#dea3ff","left");
  function pair(left,right,x,y) {
    padKey(left,x-25,y,31);
    poly([[x-7,y-9],[x+7,y],[x-7,y+9]],paper);
    padKey(right,x+25,y,31);
  }
  formulas.forEach((id,j)=>{
    const y=500+j*50;
    if(j===1){
      pair(a,b,105,y);
      say("/",161,y,19,paper);
      pair(b,a,217,y);
    }else if(j===0)pair(a,a,161,y);
    else pair(b,b,161,y);
    for(const upgraded of [false,true]){
      const name=upgraded?id+"Plus":id,x=upgraded?711:278;
      g.drawImage(art["sci_chemistry_"+name],x,y-22,44,44);
      say(labels[name],x+61,y,23,upgraded?"#dea3ff":colors[0],"left");
    }
    say(["총 230 · 넓은 폭발","총 185 · 밀치기 · 보호막 80","총 165 · 1초 속박"][j],467,y,17,paper,"left");
    say(["총 290 · 폭발 범위 증가","총 220 · 밀치기 · 보호막 150","총 200 · 1.5초 속박"][j],899,y,19,paper,"left");
  });
  guideFooter("과학 시범","physics");
}
