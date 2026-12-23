// A pad-free demonstration using the same input edges, timers and collision
// tests as a match. Each move is one physical press, never scripted damage.
const SHOWCASE = [
  {id:"calculus", rival:"statistics", x:[528,715], title:"평타 3단 · 띄우기", keys:[5,5,5]},
  {id:"statistics", rival:"calculus", x:[490,735], title:"평타 3단 · 밀어내기", keys:[5,5,5]},
  {id:"calculus", rival:"statistics", x:[528,715], title:"공중 연계 · 포물선 베기", keys:[5,5,5,6]},
  {id:"statistics", rival:"calculus", x:[555,735], title:"연속 사격 · 산점도", keys:[5,5,6]},
  {id:"calculus", rival:"statistics", x:[528,715], title:"추격 · 접선 돌진", keys:[5,7]},
  {id:"statistics", rival:"calculus", x:[490,735], title:"띄우기 · 히스토그램", keys:[5,5,7]},
  {id:"calculus", rival:"statistics", x:[330,907], title:"전방 대시 · 백대시", keys:["▶","▶","◀","◀"],
    cues:[.45,.57,1.32,1.44]},
  {id:"literature", rival:"speech-language", x:[470,700], title:"왕복 파도 · 후렴구", keys:[5,5,6], duration:3.05},
  {id:"literature", rival:"speech-language", x:[590,775], title:"후퇴 · 행갈이", keys:[5,5,7]},
  {id:"speech-language", rival:"literature", x:[440,850], title:"호명 · 음절 조립 3단", keys:[6,5,5,5],
    cues:[.4,1.03,1.25,1.475]},
  {id:"speech-language", rival:"literature", x:[505,740], title:"반론 · 평타 추격", keys:[7,5],
    cues:[.69,1], rivalHitAt:.64},
  {id:"english",rival:"japanese",x:[470,735],title:"비교급 · 도치 구문",keys:[6,7],cues:[.37,.88]},
  {id:"japanese",rival:"informatics",x:[510,704],title:"촉음 · 장음",keys:[7,6],cues:[.36,.8]},
  {id:"informatics",rival:"english",x:[460,650],title:"조건문 · 반복문",keys:[7,6],cues:[.36,.82]},
  ...["english","japanese","informatics"].map((id,i)=>({id,rival:["statistics","literature","calculus"][i],x:[505,692],title:["3형식","아이우","입력"][i]+" · 평타 3단",keys:[5,5,5]})),
  {id:"physics",rival:"chemistry",x:[295,790],title:"가속도 · 작용·반작용",keys:[6,7],cues:[.35,1.08]},
  {id:"chemistry",rival:"biology",x:[460,745],title:"빨강 + 빨강 · 발열 반응",keys:[6,6],cues:[.35,1]},
  {id:"chemistry",rival:"biology",x:[450,720],title:"빨강 + 파랑 · 중화 반응",keys:[6,7],cues:[.35,1]},
  {id:"chemistry",rival:"biology",x:[370,865],title:"파랑 + 파랑 · 흡열 반응",keys:[7,7],cues:[.35,1],duration:3.65},
  {id:"biology",rival:"physics",x:[360,900],title:"종자 발아 · 세포 분열",keys:[7,6],cues:[.35,1.12]},
  {id:"physics",rival:"chemistry",x:[505,692],title:"충격량 · 평타 3단",keys:[5,5,5]},
  {id:"art",rival:"music",x:[390,800],title:"청색 파도 · 홍색 낙인 · 혼색",keys:[6,7],cues:[.35,1]},
  {id:"music",rival:"physical-education",x:[360,920],title:"파동음 · 교차 선율",keys:[5,6],cues:[.35,.87]},
  {id:"physical-education",rival:"art",x:[404,739],title:"슬라이딩 토스 · 스파이크",keys:[6,7],cues:[.35,.68]},
  // The Egyptian pull spends slot 1. Changing eras readies Rome's shield rush.
  {id:"world-history",rival:"geography",x:[450,803],title:"이집트 · 시대 전환 · 로마",keys:[6,7,6],cues:[.35,1.18,1.95],duration:3.2},
  {id:"geography",rival:"politics",x:[465,815],title:"단층선 · 지각 융기",keys:[6,7],cues:[.35,1.05]},
  {id:"politics",rival:"economics",x:[555,725],title:"발의 · 불신임",keys:[6,7],cues:[.37,1.16],rivalGuardAt:.63},
  {id:"economics",rival:"ethics",x:[500,780],title:"정기 예금 · 만기 인출",keys:[6,7],cues:[.35,2.95],duration:4.25},
  {id:"ethics",rival:"world-history",x:[435,845],title:"성찰의 한 걸음 · 중용",keys:[7,6],cues:[.35,1.12],duration:2.95},
].filter(({id,rival})=>subjectIndex(id)>=0 && subjectIndex(rival)>=0);
let reel=null;
function firstDemoFor(id) {
  return Math.max(0,SHOWCASE.findIndex(page=>page.id===id));
}
function startDemo(page=0) {
  if(Festival.settings.enabled)return;
  const before=reel?.before || {selected,practice,score};
  const index=(page%SHOWCASE.length+SHOWCASE.length)%SHOWCASE.length;
  const {id,rival,x,title,keys,cues=[.40,.62,.845,1.16],rivalHitAt,rivalGuardAt,
    duration=keys.length===4?3.05:2.65}=SHOWCASE[index];
  const k=subjectIndex(id);
  const movement=typeof keys[0]==="string";
  reel={before,index,k,title,keys,paused:false,age:0,played:0,movement,cues,rivalHitAt,rivalGuardAt,duration};
  selected=[k,subjectIndex(rival)];
  score=[0,0];
  practice=true;
  startRound(true);
  players.forEach(p=>p.x=x[p.i]);
  change("demo");
}
function leaveDemo() {
  ({selected,practice,score}=reel.before);
  reel=null;
  clearImpact();
  change("home");
}
function demoTick(dt) {
  const r=reel;
  if (r.paused || document.hidden) return;
  r.age+=dt;
  if (r.age>=r.duration) return startDemo(r.index+1);
  held.clear();
  // Use real defender inputs to trigger counters and the waiting wolf grab.
  if (r.rivalGuardAt && r.age>=r.rivalGuardAt)held.add(controls[1].guard);
  if (r.rivalHitAt && r.age>=r.rivalHitAt) {
    taps.add(controls[1].hit);
    r.rivalHitAt=null;
  }
  if (r.played<r.keys.length && r.age>=r.cues[r.played]) {
    const code=r.keys[r.played++], key=controls[0];
    if (r.movement) {
      held.add(code==="▶"?key.right:key.left);
      if (r.played%2===0) taps.add(key.step);
    } else taps.add(key[["hit","skill1","skill2"][code-5]]);
  }
  update(dt);
}
function demoPanel() {
  const r=reel;
  badge(409,570,463,137,ink,17,4);
  badge(431,564,421,40,Roster[r.k].color,10,3);
  say((r.index+1)+" / "+SHOWCASE.length,482,585,22,ink);
  say(r.title,668,585,23,ink);
  for (let i=0;i<r.keys.length;i++) {
    const x=640+(i-(r.keys.length-1)/2)*63, code=r.keys[i];
    const live=i<r.played;
    if(i)poly([[x-36,622],[x-26,628],[x-36,634]],live?yellow:"#726f84");
    if(i===r.played-1 || (live && r.movement))circle(x,629,22,yellow);
    g.save();g.globalAlpha=live?1:.54;
    if (r.movement) {
      const dir=code==="▶"?1:-1;
      poly([[x-7*dir,619],[x+10*dir,629],[x-7*dir,639]],live?ink:paper);
    }
    else padKey(Pad.key(["X","Y","B"][code-5],0,"fight"),x,629,34);
    g.restore();
  }
  function button(x,w,label,run) {
    const index=buttons.length;
    buttons.push({x:x-w/2,y:653,w,h:54,pointerOnly:true,fn:run});
    pill(label,x,676,w-6,34,index===hover?yellow:paper,19);
  }
  button(479,88,"이전",()=>startDemo(r.index-1));
  button(580,108,r.paused?"재생":"멈춤",()=>r.paused=!r.paused);
  button(686,88,"다음",()=>startDemo(r.index+1));
  button(786,103,"메인으로",leaveDemo);
}
