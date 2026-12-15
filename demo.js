// A pad-free demonstration using the same input edges, timers and collision
// tests as a match. Each move is one physical press, never scripted damage.
const SHOWCASE = [
  [0,"평타 3단 · 띄우기", [5,5,5]],
  [1,"평타 3단 · 밀어내기", [5,5,5]],
  [0,"공중 연계 · 포물선 베기", [5,5,5,6]],
  [1,"연속 사격 · 산점도", [5,5,6]],
  [0,"추격 · 접선 돌진", [5,7]],
  [1,"띄우기 · 히스토그램", [5,5,7]],
  [0,"전방 대시 · 백대시", ["▶","▶","◀","◀"]],
];
let reel=null;
function startDemo(page=0) {
  const before=reel?.before || {selected,practice,score};
  const index=(page+SHOWCASE.length)%SHOWCASE.length;
  const [k,title,keys]=SHOWCASE[index];
  const movement=typeof keys[0]==="string";
  reel={before,index,k,title,keys,paused:false,age:0,played:0,movement,
    cues:movement?[.45,.57,1.32,1.44]:[.40,.62,.845,1.16]};
  selected=[k,1-k];
  score=[0,0];
  practice=true;
  startRound(true);
  players[0].x=movement?330:index===3?555:k?490:528;
  players[1].x=movement?907:(k?735:715);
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
  if (r.age>=2.65+(r.keys.length===4 ? .4 : 0)) return startDemo(r.index+1);
  held.clear();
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
  badge(431,564,421,40,colors[r.k],10,3);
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
