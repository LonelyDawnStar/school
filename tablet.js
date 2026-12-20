// Tablet players occupy the first controller slot. The adapter in gamepad.js
// consumes the same edges, hit-stop buffer, dash timing and guard as a USB pad.
globalThis.Tablet=(()=>{
  "use strict";
  const preference="classclash.tablet.v1";
  function detect(nav,screen,query,saved){
    // A test link overrides the preference for this visit only.
    const choice=/(?:^|[?&])tablet=([01])(?:&|$)/.exec(query)?.[1] ?? saved;
    if(choice==="0" || choice==="1")return choice==="1";
    const ua=nav.userAgent||"", multi=nav.maxTouchPoints>1;
    // Windows convertible UAs can contain "Tablet PC". A touch-capable
    // desktop or a coarse pointer alone doesn't identify a tablet.
    if(/Windows|CrOS/i.test(ua) || /^Win/i.test(nav.platform))return false;
    // iPadOS can present the desktop Safari UA. Use physical screen dimensions
    // on Android so split view and rotation do not change the input device.
    if(/iPad/i.test(ua) || multi && (nav.platform==="MacIntel" || /Macintosh/i.test(ua)))return true;
    const large=!!screen && Math.min(screen.width,screen.height)>=600;
    return /Android/i.test(ua) && (!/Mobile/i.test(ua) || large) ||
      multi && /Tablet|SM-[TX]\d+/i.test(ua);
  }
  let saved;
  try{saved=localStorage.getItem(preference);}catch{}
  // A booth must bind the PC controls before the gamepad adapter starts,
  // even on touch hardware or if someone opens a saved tablet link.
  const booth=()=>typeof Festival!=="undefined" && Festival.settings.enabled;
  const enabled=!booth() && detect(globalThis.navigator||{},globalThis.screen,globalThis.location?.search||"",saved);
  function switchMode(){
    if(mode!=="home" || booth())return;
    // Input listeners, player slots and the booth timer bind at startup.
    // Re-enter through the title, even from a tablet link with a demo query.
    const value=enabled?"0":"1", url=new URL(location.href);
    url.searchParams.set("tablet",value);
    url.searchParams.delete("motion");
    try{localStorage.setItem(preference,value);}catch{}
    location.replace(url.href);
  }
  if(!enabled)return Object.freeze({enabled,detect,switchMode});

  const deck=document.getElementById("touch-deck");
  const nodes=new Map(Array.from(deck.querySelectorAll("[data-control]"),b=>[b.dataset.control,b]));
  const input={jump:0,skill2:1,hit:2,skill1:3,guard:6,ult:7,pause:9,left:14,right:15};
  const device={index:-2,id:"Touch",axes:[0,0],buttons:Array(16).fill(0)};
  const pointers=new Map(), edges=new Set();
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
  // One finger owns the stick until it lifts, even outside the ring. Work in
  // radii so a tablet's rotation and pixel density do not change sensitivity.
  const stick=nodes.get("stick"), knob=stick.querySelector(".stick-knob");
  let owner=null, horizontal=0, vertical=0;
  function setDirection(x,y){
    if(x!==horizontal){
      stick.classList.toggle("left",x<0);
      stick.classList.toggle("right",x>0);
      if(x){
        edges.delete(x<0?input.right:input.left);
        edges.add(x<0?input.left:input.right);
      }
      horizontal=x;
    }
    if(y!==vertical){
      stick.classList.toggle("up",y<0);
      stick.classList.toggle("down",y>0);
      if(y){
        edges.delete(y<0?input.guard:input.jump);
        edges.add(y<0?input.jump:input.guard);
      }
      vertical=y;
    }
  }
  function steer(e){
    if(e.pointerId!==owner)return;
    const {left,top,width,height}=stick.getBoundingClientRect();
    if(!width || !height)return;
    const x=(e.clientX-left)*2/width-1, y=(e.clientY-top)*2/height-1;
    const length=Math.hypot(x,y), radius=Math.max(1,length);
    const dx=x/radius, dy=y/radius;
    const scale=width*.5*.52/Math.max(.52,length);
    knob.style.transform="translate("+x*scale+"px,"+y*scale+"px)";
    // A wider entry threshold than release threshold keeps a resting thumb
    // from jittering. Up-diagonals jump forward/back, down prioritizes guard.
    const ax=Math.abs(dx), ay=Math.abs(dy);
    const vy=ay>=(vertical ? .21 : .34) && ay>=ax*(vertical ? .44 : .68)?Math.sign(dy):0;
    const hx=vy<=0 && ax>=(horizontal ? .15 : .25) && ax>=ay*.42?Math.sign(dx):0;
    setDirection(hx,vy);
    if(vy>0){edges.delete(input.left);edges.delete(input.right);}
  }
  function center(cancel){
    if(owner===null)return;
    owner=null;
    setDirection(0,0);
    stick.classList.remove("engaged");
    knob.style.transform="";
    if(cancel){
      for(const n of [input.left,input.right,input.jump,input.guard])edges.delete(n);
      device.resetTap=true;
    }
  }
  stick.addEventListener("pointerdown",e=>{
    e.preventDefault();
    if(e.button!==0 || owner!==null || !playing())return;
    stick.setPointerCapture(e.pointerId);
    owner=e.pointerId;
    stick.classList.add("engaged");
    audio(true);
    steer(e);
  });
  stick.addEventListener("pointermove",steer);
  for(const type of ["pointerup","pointercancel","lostpointercapture"])
    stick.addEventListener(type,e=>{if(e.pointerId===owner)center(type!=="pointerup");});
  stick.addEventListener("contextmenu",e=>e.preventDefault());

  function clear(){
    center(true);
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
    if(horizontal)device.buttons[horizontal<0?input.left:input.right]=1;
    if(vertical)device.buttons[vertical<0?input.jump:input.guard]=1;
    return device;
  }
  for(const [key,b] of nodes){
    if(b===stick)continue;
    b.addEventListener("pointerdown",e=>{
      e.preventDefault();
      if(e.button!==0 || !playing())return;
      b.setPointerCapture(e.pointerId);
      audio(true);
      press(e.pointerId,key);
    });
    b.addEventListener("pointerup",e=>release(e.pointerId));
    b.addEventListener("pointercancel",e=>release(e.pointerId,true));
    b.addEventListener("lostpointercapture",e=>release(e.pointerId,true));
    b.addEventListener("contextmenu",e=>e.preventDefault());
  }
  window.addEventListener("pagehide",clear);
  window.addEventListener("orientationchange",clear);
  window.addEventListener("resize",clear);
  document.documentElement.classList.add("tablet");
  canvas.setAttribute("aria-label","교과대전 태블릿 1인 AI 대전. 과목과 난이도를 고르고 아래 조이스틱과 터치 버튼으로 조작하세요.");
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
  return Object.freeze({enabled,detect,switchMode,device,edges,poll,clear,changeScreen,refresh});
})();
