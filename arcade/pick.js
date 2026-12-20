// Keep the question mark out of selected[], even while two people
// are hovering it. Resolve one draw on confirm, never in a render pass.
const Pick=(()=>{
  "use strict";
  const random=[false,false],lockedAt=[-1,-1],previewAt=[0,0];
  const now=()=>typeof performance==="undefined"?0:performance.now();
  const index=i=>random[i]?Roster.length:selected[i];
  // A pointer may inspect a card without changing either pad's selection.
  // Only a move onto a different tile starts the dwell clock again.
  let pointer;
  function preview(k){
    const i=mode==="cpu"?ArcadeAI.row:Pad.confirmed[0]?1:0;
    pointer=Roster[k] && i<2 && (mode==="cpu" || !Pad.confirmed[i])
      ? {i,k,at:now()}:null;
  }
  function previewFor(i){
    if(pointer && (mode==="cpu"?ArcadeAI.row!==pointer.i:Pad.confirmed[pointer.i]))pointer=null;
    return pointer?.i===i?pointer:null;
  }
  // Keep the shared random tile outside the regular grid so both players
  // can use the same column path in either direction.
  const rows=Math.max(2,Math.ceil(Roster.length/9)), columns=Math.ceil(Roster.length/rows);
  function tile(k){
    if(k===Roster.length)return {x:252,y:673,w:152,h:58};
    const step=134;
    const row=Math.floor(k/columns), count=Math.min(columns,Roster.length-row*columns);
    const pitch=230/rows;
    return {x:640+(k%columns-(count-1)/2)*step,
      y:356.5+pitch*(row+.5),w:step-12,h:pitch-15};
  }
  // Only a deliberate change of the time limit resets a running countdown.
  // A player browsing or unplugging a pad must never reroll a locked subject.
  const limits=[0,15,30,45], timerKey="classclash.selection.seconds";
  let limit=0, remaining=0, last=null;
  try{
    const saved=Number(localStorage.getItem(timerKey));
    if(limits.includes(saved))limit=saved;
  }catch{}
  const inMenu=()=>mode==="cpu" || mode==="select";
  const connected=()=>Pad.present(0) && (mode==="cpu" || Pad.present(1));
  const seconds=()=>Math.ceil(remaining/1000);
  function restart(){
    remaining=1000*limit;
    last=connected()?now():null;
  }
  function cycleTime(){
    if(!inMenu())return;
    limit=limits[(limits.indexOf(limit)+1)%limits.length];
    try{localStorage.setItem(timerKey,String(limit));}catch{}
    restart();
    tone(450,limit?765:310,.085);
  }
  function suspend(){last=null;}
  function tick(t){
    if(!inMenu() || !remaining)return;
    if(document.hidden || !connected())return suspend();
    const before=seconds();
    if(last!==null)remaining=Math.max(0,remaining-Math.max(0,t-last));
    last=t;
    if(remaining){
      if(before!==seconds() && seconds()<=3)tone(760,520,.07);
      return;
    }
    // Confirm the underlying choices, never a pointer-only preview.
    for(let i=0;i<2;i++){
      if(mode==="cpu"){
        if(lockedAt[i]<0 || random[i])confirm(i);
      }else if(!Pad.confirmed[i])toggle(i);
    }
    if(mode==="cpu")ArcadeAI.startMatch();
    else begin();
  }
  function reset(m){
    pointer=null;
    remaining=0;last=null;
    if(m!=="select"&&m!=="cpu")return;
    restart();
    random.fill(false);lockedAt.fill(-1);previewAt.fill(now());
    MotionAssets.load(selected);
  }
  function choose(i,k,pointerPick=false){
    if(mode==="select" && Pad.confirmed[i])return;
    pointer=null;
    random[i]=k===Roster.length;
    lockedAt[i]=-1;previewAt[i]=now();
    if(!random[i]){
      selected[i]=k;
      if(typeof Image!=="undefined")MotionFighter.sheet(k,"idle");
    }
    if(pointerPick && !random[i]){
      lockedAt[i]=now();
      Battle.chime(k,true);
    }else tone(397,590,.05);
  }
  function cycle(i,step){
    const n=Roster.length+1;
    choose(i,(index(i)+step+n)%n);
  }
  function vertical(i,dy){
    // Hovering random doesn't change selected[], so up/down always
    // returns to the column the player came from.
    const path=[];
    for(let k=selected[i]%columns;k<Roster.length;k+=columns)path.push(k);
    path.push(Roster.length);
    choose(i,path[(path.indexOf(index(i))+dy+path.length)%path.length]);
  }
  function confirm(i){
    pointer=null;
    if(random[i]){
      selected[i]=Math.floor(Math.random()*Roster.length);
      random[i]=false;
    }
    lockedAt[i]=performance.now();
    Battle.chime(selected[i],true);
    MotionAssets.load([selected[i]]);
  }
  function toggle(i){
    if(mode!=="select")return;
    pointer=null;
    if(!Pad.present(i))return notifyPad((i+1)+"P 패드를 연결해 주세요");
    if(!Pad.confirmed[i])confirm(i);
    else { lockedAt[i]=-1;previewAt[i]=now(); }
    Pad.confirmed[i]=!Pad.confirmed[i];
  }
  function begin(){
    if(mode==="select"&&Pad.count()===2&&Pad.confirmed.every(Boolean))start(false);
  }
  return {index,tile,rows,columns,reset,choose,cycle,vertical,confirm,toggle,begin,lockedAt,previewAt,preview,previewFor,
    seconds,cycleTime,suspend,tick,get limit(){return limit;}};
})();
