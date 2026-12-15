// IMPACT — combat timings are in simulation seconds. Only the impact pause and
// the camera impulse run on the display clock. Each press is consumed once.
const STRINGS = [
  [
    {damage:50, range:258, push:14, start:.10, duration:.36, step:0},
    {damage:40, range:272, push:19, start:.128, duration:.33, step:16},
    {damage:60, range:302, push:53, start:.18, duration:.46, step:22},
  ],[
    {damage:45, range:RULER_REACH, push:17, start:.10, duration:.36, step:0},
    {damage:35, range:299, push:19, start:.128, duration:.33, step:18},
    {damage:65, range:325, push:182, start:.18, duration:.46, step:22},
  ]
];
const COMBO_CELS=[
  [null, [37,65,66,65,70,71,55,49], [71,55,49,37,65,66,67,65]],
  [null, [37,49,50,52,53,54,48,63], [62,61,58,35,36,37,38,39]],
];
const SWING_GRIP=[[310,152],[306,144],[284,94],[310,126],[315,229],[292,267],[279,234],[279,227]];
const SQUARE_GRIP=[[275,201],[281,161],[292,151],[346,151],[341,150],[310,152],[284,166],[268,224]];
const STEPS = [[22,23,24,25,25,26,27,22],[28,29,30,31,31,30,29,28]];
const stepCel = (back,t) => STEPS[+back][Math.min(7,Math.floor(8*clamp(t)))];
const chainCel = (k,n,f) => n>1 ? COMBO_CELS[k][n-1][f] : 32+f;
const BUFFER = .16, WAKE = .30, COMBO_TIME = 1.05;
let hitStop=0, kick=null;
const lowMotion=typeof matchMedia==="function" ? matchMedia("(prefers-reduced-motion: reduce)") : {matches:false};
function clearImpact() {
  hitStop=0;
  kick=null;
}
function clearCommands(p) {
  p.inputs=[];
  p.jumpBuffer=0;
  p.stepBuffered=0;
}
function collectInputs() {
  for (const p of players) {
    const key=controls[p.i];
    if (taps.has(key.step)) p.stepBuffered=BUFFER;
    const name=["ult","skill1","skill2","hit"].find(a=>taps.has(key[a]));
    if (!name) continue;
    if (name==="ult" && p.meter<100) continue;
    if (name.startsWith("skill") && p.cd[name==="skill1"?0:1]>BUFFER) continue;
    // Two early presses can complete a fast three-tap string. Never repeat
    // a fourth normal merely because a button is held or an old tap survived.
    const inString=name==="hit" && p.action===32 && p.remain && p.chain<3;
    if (inString && p.inputs[0]?.name==="hit" && p.chain===1) {
      if (p.inputs.length===1) p.inputs.push({name,ttl:.20});
    } else p.inputs=[{name,ttl:inString ? .20 : BUFFER}];
  }
  taps.clear();
}
function ageCombat(p,dt) {
  if (p.combo.ttl>0 && (p.combo.ttl-=dt)<=0) p.combo={hits:0,damage:0,ttl:0};
  if (p.wake>0) p.wake=Math.max(0,p.wake-dt);
  if (p.recover>0 && p.recover<=dt) p.wake=WAKE;
  if (p.recoil>0) {
    const u=p.recoil, v=Math.max(0,u-dt/.135);
    p.x=clamp(p.x+p.force*(u*u-v*v),100,1180);
    p.recoil=v;
  }
  if (p.action===32 && p.remain && p.chain>1) {
    const a=STRINGS[p.k][p.chain-1], t=p.duration-p.remain;
    p.x=clamp(p.x+p.dir*a.step*(clamp((t+dt)/a.start)-clamp(t/a.start)),100,1180);
  }
}
// Translate a button edge to either the next normal or a skill cancel.
// Whiffs can animate the next normal. Only a clean hit unlocks a skill early.
function readCommand(p,dt) {
  const key=controls[p.i];
  if (p.stepBuffered>0) {
    if (!p.stun && !p.lock && !p.arc && !p.dash && !p.guard) taps.add(key.step);
    p.stepBuffered=0;
  }
  const queued=p.inputs[0];
  if (!queued) return;
  const a=queued.name, normal=p.action===32 && p.remain && !p.stun;
  const elapsed=p.duration-p.remain;
  const next=normal && p.chain<3 && a==="hit";
  const link=normal && p.landed && (a==="skill1" || a==="skill2") &&
    (p.chain<3 || (!p.k && a==="skill1" && elapsed<.34));
  const threshold=normal ? STRINGS[p.k][p.chain-1].start + (next ? .061 : .035) : 0;
  const canCancel=(next || link) && elapsed+1e-8>=threshold;
  const ready=a!=="ult" && !p.stun && !p.dash && !p.guard &&
    (!p.arc || (!p.k && a==="skill2")) && (!p.lock || canCancel) &&
    (a!=="skill1" || (!p.cd[0] && (p.k || !p.y))) &&
    (a!=="skill2" || !p.cd[1]);
  if (!ready) {
    if ((queued.ttl-=dt)<=-1e-8) p.inputs.shift();
    return;
  }
  p.inputs.shift();
  p.wake=0;
  p.stepTime=0;
  if (canCancel) p.lock=0;
  p.chain=next?p.chain+1:a==="hit"?1:0;
  p.landed=false;
  taps.add(key[a]);
}
function startNormal(p) {
  const a=STRINGS[p.k][p.chain-1];
  animate(p,32,a.duration);
  p.lock=a.duration;
  p.pending=true;
  tone(p.k?530:340,105,.075,"triangle");
}
function resolveNormals() {
  // Snapshot both contacts first so a same-frame trade works in either slot.
  const contacts=[];
  for (const p of players) {
    if (!p.pending) continue;
    const a=STRINGS[p.k][p.chain-1];
    if (p.duration-p.remain+1e-8<a.start) continue;
    p.pending=false;
    const o=players[1-p.i], d=(o.x-p.x)*p.dir;
    if (d>=0 && d<a.range && Math.abs(o.y-p.y)<146)
      contacts.push({p,a,n:p.chain});
  }
  for (const {p,a,n} of contacts) {
    const y=ground-p.y-(p.k?[186,171,184]:[141,155,142])[n-1];
    const landed=hit(p,a.damage,a.push,{normal:n,contactY:y,lift:!p.k && n===3});
    p.landed=landed && !p.stun;
  }
}
function registerHit(p,o,power,opt) {
  const combo=p.combo;
  if (o.guard) {
    combo.ttl=0;
    combo.hits=combo.damage=0;
  } else {
    const linked=o.stun>0 && combo.ttl>0;
    combo.hits=linked?combo.hits+1:1;
    combo.damage=power+(linked?combo.damage:0);
    combo.ttl=COMBO_TIME;
    o.combo={hits:0,damage:0,ttl:0};
  }
  const strength=o.guard?0:opt.ultimate?4:opt.normal===3?3:
    opt.normal===2?1:(opt.normal || opt.point)?0:2;
  const stop=[.04,.05,.065,.085,.10][strength];
  hitStop=Math.max(hitStop,stop);
  const amp=o.guard?1:[2.5,3.7,5,7.5,10][strength];
  if (!kick || kick.age>.08 || kick.amp<=amp)
    kick={age:0,amp,dir:opt.dir||p.dir,duration:.12+.02*strength};
  if (!o.guard) {
    tone(135+strength*9,38,.10+strength*.022,"triangle");
    tone(p.k?1080:780,100+strength*32,.046,"square");
  }
  return strength;
}
function cameraMotion(dt) {
  if (kick && (kick.age+=dt)>=kick.duration) kick=null;
}
function update(dt) {
  const jumps=players.map(p=>taps.has(controls[p.i].jump));
  collectInputs();
  // Stop damage, cooldowns, clocks and physics, but keep sampling buttons.
  // Preserve short taps during the freeze, including a jump on release.
  for(const p of players) if(jumps[p.i]) p.jumpBuffer=BUFFER;
  cameraMotion(dt);
  let remaining=dt;
  while (remaining>1e-8 && (mode==="fight" || mode==="demo")) {
    if(hitStop>0) {
      const frozen=Math.min(remaining,hitStop);
      hitStop-=frozen;
      remaining-=frozen;
      continue;
    }
    const slice=Math.min(remaining,1/120);
    remaining-=slice;
    fightTick(slice);
  }
}
