// Keep the question mark out of selected[], even while two people
// are hovering it. Resolve one draw on confirm, never in a render pass.
const Pick=(()=>{
  "use strict";
  const random=[false,false],lockedAt=[-1,-1];
  const index=i=>random[i]?Roster.length:selected[i];
  // Both players use the same two rows, with one shared random tile below.
  const columns=Math.ceil(Roster.length/2);
  function tile(k){
    if(k===Roster.length)return {x:640,y:388,w:290,h:46};
    const step=Math.min(118,485/columns);
    return {x:640+(k%columns-(columns-1)/2)*step,
      y:k<columns?174:294,w:step-5,h:104};
  }
  function reset(m){
    if(m!=="select"&&m!=="cpu")return;
    random.fill(false);lockedAt.fill(-1);
    MotionAssets.load(selected);
  }
  function choose(i,k){
    if(mode==="select" && Pad.confirmed[i])return;
    random[i]=k===Roster.length;
    lockedAt[i]=-1;
    if(!random[i]){
      selected[i]=k;
      if(typeof Image!=="undefined")MotionFighter.sheet(k,"idle");
    }
    tone(397,590,.05);
  }
  function cycle(i,step){
    const n=Roster.length+1;
    choose(i,(index(i)+step+n)%n);
  }
  function vertical(i,dy){
    // Hovering random doesn't change selected[], so up/down always
    // returns to the column the player came from.
    const col=selected[i]%columns, lower=col+columns;
    const path=lower<Roster.length?[col,lower,Roster.length]:[col,Roster.length];
    choose(i,path[(path.indexOf(index(i))+dy+path.length)%path.length]);
  }
  function confirm(i){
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
    if(!Pad.present(i))return notifyPad((i+1)+"P 패드를 연결해 주세요");
    if(!Pad.confirmed[i])confirm(i);
    else lockedAt[i]=-1;
    Pad.confirmed[i]=!Pad.confirmed[i];
  }
  function begin(){
    if(mode==="select"&&Pad.count()===2&&Pad.confirmed.every(Boolean))start(false);
  }
  return {index,tile,reset,choose,cycle,vertical,confirm,toggle,begin,lockedAt};
})();
