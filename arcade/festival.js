// Offline booth options and aggregate counts. No player data or network access.
const Festival=(()=>{
  "use strict";
  const key="classclash.festival.v1";
  const rows=[
    ["축제 모드","enabled",[false,true],["꺼짐","켜짐"]],
    ["승리 조건","goal",[1,2],["단판","2선승"]],
    ["라운드 시간","time",[30,45,60,90],["30초","45초","60초","90초"]],
    ["결과창 자동 복귀","back",[0,10,15,30],["끔","10초","15초","30초"]],
    ["타이틀 시범 대전","demo",[0,20,30,60],["끔","20초 후","30초 후","60초 후"]],
  ];
  const settings={enabled:false,goal:1,time:45,back:15,demo:30};
  const safe=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  let saved={},local=true,focus=0,last=0,watch=null;
  try{saved=JSON.parse(localStorage.getItem(key)||"{}")||{};}catch{local=false;}
  for(const [,name,values] of rows){
    const val=saved.settings?.[name];
    if(values.includes(val))settings[name]=val;
  }
  // This script runs before tablet.js. The operator's saved setting decides
  // which input adapter starts, without overwriting the usual device choice.
  const book={matches:safe(saved.matches),subjects:{}};
  for(const {id} of Roster){
    const r=saved.subjects?.[id];
    book.subjects[id]={pick:safe(r?.pick),win:Math.min(safe(r?.pick),safe(r?.win))};
  }
  function save(){
    try{localStorage.setItem(key,JSON.stringify({settings,...book}));local=true;}
    catch{local=false;}
  }
  function record(){
    if(!settings.enabled || watch || practice || mode!=="result")return;
    book.matches++;
    for(const p of players){
      if(ArcadeAI.cpu(p.i))continue;
      const s=book.subjects[Roster[p.k].id];
      s.pick++;if(winner===p.i)s.win++;
    }
    save();
  }
  function adjust(row,dx){
    if(row===rows.length)return change("home");
    focus=row;
    const [,name,values]=rows[row];
    settings[name]=values[(values.indexOf(settings[name])+dx+values.length)%values.length];
    save();tone(540,845,.08);
  }
  function input(keys){
    if(keys.has("B")||keys.has("RB"))return change("home");
    const dy=+keys.has("Down")-keys.has("Up");
    const dx=+keys.has("Right")-keys.has("Left");
    if(dy){focus=(focus+dy+rows.length+1)%(rows.length+1);tone(400,590,.06);}
    else if(keys.has("A") || dx && focus<rows.length)adjust(focus,dx||1);
  }
  function touch(now=performance.now()){last=now;}
  function onChange(m){
    touch();
    if(m==="booth")focus=0;
    if(m==="home" && watch){
      selected=watch.selected;score=watch.score;practice=watch.practice;
      players=[];watch=null;clearImpact();
    }
    if(watch && m==="fight")watch.agents=[ArcadeAI.controller(0,3),ArcadeAI.controller(1,4)];
  }
  function countdown(now=performance.now()){
    if(!settings.enabled)return 0;
    const limit=mode==="home"?settings.demo:mode==="result"?settings.back:0;
    return limit ? Math.max(0,Math.ceil(limit-(now-last)/1000)):0;
  }
  function idle(now){
    if(document.hidden || !settings.enabled || watch || countdown(now)>0)return;
    if(mode==="result" && settings.back){change("home");return;}
    if(mode!=="home" || !settings.demo)return;
    const k=Math.floor(Math.random()*Roster.length);
    watch={selected,score,practice};
    selected=[k,nextSubject(k,1+Math.floor(Math.random()*(Roster.length-1)))];
    start(false);
  }
  function tick(dt){
    if(!watch)return;
    held.clear();taps.clear();
    for(const agent of watch.agents)agent(dt);
  }
  return {rows,settings,book,adjust,input,onChange,touch,idle,tick,record,countdown,
    get watching(){return !!watch},get focus(){return focus},get local(){return local},
    get goal(){return watch?1:settings.enabled?settings.goal:2},
    get time(){return watch?30:settings.enabled?settings.time:60}};
})();
