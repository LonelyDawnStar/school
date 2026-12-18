// Tablet players occupy the first controller slot. The adapter in gamepad.js
// consumes the same edges, hit-stop buffer, dash timing and guard as a USB pad.
globalThis.Tablet=(()=>{
  "use strict";
  function detect(nav,screen,query){
    if(/(?:^|[?&])tablet=1(?:&|$)/.test(query))return true;
    const ua=nav.userAgent||"", multi=nav.maxTouchPoints>1;
    // iPadOS can present the desktop Safari UA. Use physical screen dimensions
    // on Android so split view and rotation do not change the input device.
    if(/iPad/i.test(ua) || multi && (nav.platform==="MacIntel" || /Macintosh/i.test(ua)))return true;
    const large=!!screen && Math.min(screen.width,screen.height)>=600;
    return /Android/i.test(ua) && (!/Mobile/i.test(ua) || large) ||
      multi && (/Tablet|SM-[TX]\d+/i.test(ua) ||
        (large && /Linux/i.test(ua) && !!globalThis.matchMedia?.("(pointer: coarse)").matches));
  }
  if(!detect(globalThis.navigator||{},globalThis.screen,globalThis.location?.search||""))
    return Object.freeze({enabled:false,detect});

  const deck=document.getElementById("touch-deck");
  const nodes=new Map(Array.from(deck.querySelectorAll("[data-control]"),b=>[b.dataset.control,b]));
  const input={jump:0,skill2:1,hit:2,skill1:3,guard:6,ult:7,pause:9,step:10,left:14,right:15};
  const device={index:-2,id:"Touch",axes:[0,0],buttons:Array(16).fill(0)};
  const pointers=new Map(), edges=new Set();
  const direction=k=>k==="left"||k==="right";
  const skill=k=>k==="skill1"||k==="skill2"||k==="ult";
  const playing=()=>mode==="fight" && !MotionAssets.waiting && !document.hidden;
  const heldByFinger=k=>{
    for(const key of pointers.values())if(key===k)return true;
    return false;
  };
  function press(id,key){
    // Reject fingers that land inside the lock even when the next frame falls
    // outside the window. A fresh tap is required after a cut or release.
    if(!playing() || skill(key) && Combat12.skillsLocked)return;
    if(!heldByFinger(key))edges.add(input[key]);
    pointers.set(id,key);
    nodes.get(key).classList.add("pressed");
  }
  function release(id,cancel=false){
    const key=pointers.get(id);
    pointers.delete(id);
    if(!key || heldByFinger(key))return;
    nodes.get(key).classList.remove("pressed");
    if(cancel)edges.delete(input[key]);
  }
  function clear(){
    for(const id of pointers.keys())release(id,true);
    edges.clear();
    device.buttons.fill(0);
  }
  function poll(){
    device.buttons.fill(0);
    // Keep even a down/up pair between two frames. Re-tapping on consecutive
    // frames is a new edge, holding an attack is not.
    for(const n of edges)device.buttons[n]=1;
    for(const k of pointers.values())device.buttons[input[k]]=1;
    return device;
  }
  for(const [key,b] of nodes){
    b.addEventListener("pointerdown",e=>{
      e.preventDefault();
      if(e.button!==0 || !playing())return;
      b.setPointerCapture(e.pointerId);
      audio(true);
      press(e.pointerId,key);
    });
    if(direction(key))b.addEventListener("pointermove",e=>{
      const id=e.pointerId;
      if(!pointers.has(id))return;
      const over=document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-control]")?.dataset.control;
      const next=direction(over)?over:null;
      if(next===pointers.get(id))return;
      release(id,true);
      if(next)press(id,next);
      else pointers.set(id,null);
    });
    b.addEventListener("pointerup",e=>release(e.pointerId));
    b.addEventListener("pointercancel",e=>release(e.pointerId,true));
    b.addEventListener("lostpointercapture",e=>release(e.pointerId,true));
    b.addEventListener("contextmenu",e=>e.preventDefault());
  }
  window.addEventListener("pagehide",clear);
  window.addEventListener("orientationchange",clear);
  document.documentElement.classList.add("tablet");
  canvas.setAttribute("aria-label","교과대전 태블릿 1인 AI 대전. 과목과 난이도를 고르고 아래 터치 버튼으로 조작하세요.");
  function changeScreen(m){
    clear();
    // Reserve the deck through the entire round, including cinematic frames.
    // Keep the arena stationary when controls are locked or paused.
    deck.hidden=!["intro","fight","cut","encore","pause","end"].includes(m);
    document.documentElement.classList.toggle("tablet-match",!deck.hidden);
    refresh();
  }
  function refresh(){
    if(deck.hidden)return;
    const active=playing(), locked=Combat12.skillsLocked;
    deck.classList.toggle("inactive",!active);
    const p=players[0];
    if(!p)return;
    for(const [key,j] of [["skill1",0],["skill2",1],["ult",2]]){
      const b=nodes.get(key), state=j===2?Battle.ultState(p):"";
      const ready=state==="ready", exhausted=state==="charging" && p.meterEarned>=Battle.meterBudget;
      const label=locked?"잠금":j<2?(p.cd[j]>0?Math.ceil(p.cd[j])+"초":"스킬 "+(j+1)):
        state==="sealed"?"봉인":state==="show"?"공연 중":exhausted?"종료":ready?"MAX":Math.floor(p.meter)+"%";
      const text=b.querySelector(".caption");
      if(text.textContent!==label)text.textContent=label;
      b.classList.toggle("cooling",locked || (j===2?!ready:p.cd[j]>0));
    }
  }
  return Object.freeze({enabled:true,detect,device,edges,poll,clear,changeScreen,refresh});
})();
