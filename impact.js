// IMPACT — combat timings are in simulation seconds. Only the impact pause and
// the camera impulse run on the display clock. Each press is consumed once.
const Combat = Roster.map(({id}) => {
  if (!combatById[id]) throw Error("Missing combat profile: " + id);
  return combatById[id];
});
const STRINGS = Combat.map(c => c.normals);
const BUFFER = Combat12.rules.buffer, WAKE = .30, COMBO_TIME = 1.05;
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
  p.bufferDir=0;
}
function collectInputs() {
  for (const p of players) {
    const key=controls[p.i];
    // A reversal during hitstop must cancel a pending dash even when the
    // stick returns to the original direction before physics resumes.
    const dir=Number(held.has(key.right))-Number(held.has(key.left));
    if (p.stepBuffered && dir!==p.bufferDir) p.stepBuffered=0;
    if (taps.has(key.step) && !ScienceCombat.rooted(p)) {
      p.stepBuffered=Combat12.rules.dashBuffer;
      p.bufferDir=dir;
    }
    // Reject skills before buffering, including taps injected during hitstop.
    const commands = Combat12.skillsLocked ? ["hit"] : ["ult","skill1","skill2","hit"];
    // A root rejects movement skills at the input edge. A late press cannot
    // spend a cooldown or trigger a delayed dash after the vines disappear.
    const blocked = ScienceCombat.rooted(p) && Combat[p.k].mobility;
    const name = commands.find(a=>taps.has(key[a]) && !(blocked && blocked.includes(a)));
    if (!name) continue;
    if (ShowtimeCombat.capture(p,name)) continue;
    // Do not cash in a fourth mash as an automatic new chain.
    if (name==="hit" && p.action===32 && p.chain===3 && p.remain>BUFFER) continue;
    if (name==="ult" && p.meter<100) continue;
    if (name.startsWith("skill") && p.lab && !p.lab.stock) continue;
    if (name.startsWith("skill") && p.cd[name==="skill1"?0:1]>BUFFER) continue;
    // Two early presses can complete a fast three-tap string. Never repeat
    // a fourth normal merely because a button is held or an old tap survived.
    const inString=name==="hit" && p.action===32 && p.remain && p.chain<3;
    // Accept one follow-up during the first flask's startup. Spending only
    // occurs at the release marker, so a cancelled windup cannot lose a charge.
    const preparing=p.lab && p.lab.first==null && p.lab.stock===2 &&
      p.cast?.kind?.startsWith("chemistry") && name.startsWith("skill");
    if (preparing) p.inputs=[{name,ttl:p.cast.active+.065}];
    else if (inString && p.inputs[0]?.name==="hit" && p.chain===1) {
      if (p.inputs.length===1) p.inputs.push({name,ttl:Combat12.rules.chainBuffer});
    } else p.inputs=[{name,ttl:inString ? Combat12.rules.chainBuffer : BUFFER}];
  }
  taps.clear();
}
function ageCombat(p,dt) {
  // Count only the tail after a completed normal. Cancelling into the next
  // strike replaces the action before this boundary. Other commands stay free.
  const recovery=Combat[p.k].normalRecovery;
  if (recovery) {
    if (p.action===32 && p.remain>0 && p.remain<=dt)
      p.normalWait=recovery+p.remain;
    p.normalWait=Math.max(0,(p.normalWait||0)-dt);
  }
  if (p.combo.ttl>0 && (p.combo.ttl-=dt)<=0) p.combo={hits:0,damage:0,ttl:0};
  if (p.wake>0) p.wake=Math.max(0,p.wake-dt);
  if (p.recover>0 && p.recover<=dt) p.wake=WAKE;
  if (p.recoil>0) {
    const u=p.recoil, v=Math.max(0,u-dt/.135);
    p.x=clamp(p.x+p.force*(u*u-v*v),100,1180);
    p.recoil=v;
  }
  if (p.action===32 && p.remain && p.chain>1 && !ScienceCombat.rooted(p)) {
    const a=STRINGS[p.k][p.chain-1], t=p.duration-p.remain;
    p.x=clamp(p.x+p.dir*a.step*(clamp((t+dt)/a.start)-clamp(t/a.start)),100,1180);
  }
}
// Translate a button edge to either the next normal or a skill cancel.
// Whiffs can animate the next normal. Only a clean hit unlocks a skill early.
function readCommand(p,dt) {
  const key=controls[p.i];
  if (ScienceCombat.rooted(p)) p.stepBuffered=p.jumpBuffer=0;
  if (p.stepBuffered>0) {
    if (p.stun || p.arc || p.dash || p.guard || p.y || p.inputs.length || p.jumpBuffer) p.stepBuffered=0;
    else if (!p.lock && !p.blockTime) {
      taps.add(key.step);
      p.stepBuffered=0;
    } else p.stepBuffered=Math.max(0,p.stepBuffered-dt);
  }
  const queued=p.inputs[0];
  if (!queued) return;
  const profile=Combat[p.k];
  const a=queued.name, normal=p.action===32 && p.remain && !p.stun;
  const elapsed=p.duration-p.remain;
  const next=normal && p.chain<3 && a==="hit";
  const link=normal && p.landed && (a==="skill1" || a==="skill2") &&
    (p.chain<3 || profile.finisherCancel?.(a,elapsed));
  const threshold=normal ? STRINGS[p.k][p.chain-1].start + (next ? .061 : Combat12.rules.link) : 0;
  const mix=p.lab?.first && p.lab.stock && (a==="skill1" || a==="skill2") &&
    p.cast?.fired && elapsed+1e-8>=p.cast.active+ScienceCombat.rules.releaseHold &&
    (p.cast.kind==="chemistry1" || p.cast.kind==="chemistry2");
  const canCancel=mix || ((next || link) && elapsed+1e-8>=threshold);
  const ready=a!=="ult" && !(a==="hit" && p.normalWait>1e-8) && !p.blockTime && !p.stun && !p.dash && !p.guard &&
    (!p.arc || (profile.cancelArc && a==="skill2")) && (!p.lock || canCancel) &&
    (a!=="skill1" || (!p.cd[0] && (!p.y || !profile.groundOnly?.[0]))) &&
    (a!=="skill2" || (!p.cd[1] && (!p.y || !profile.groundOnly?.[1])));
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
  tone(Combat[p.k].tones[0],105,.075,"triangle");
}
function resolveNormals() {
  // Snapshot both contacts first so a same-frame trade works in either slot.
  const contacts=[];
  for (const p of players) {
    if (!p.pending) continue;
    const a=STRINGS[p.k][p.chain-1];
    if (p.duration-p.remain+1e-8<a.start) continue;
    p.pending=false;
    p.activeAt=world;
    const normalBonus = Combat[p.k].normalFX?.(p,p.chain);
    const o=players[1-p.i], d=(o.x-p.x)*p.dir;
    if (ScienceCombat.normal(p,o,p.chain)) continue;
    if (d>=0 && d<a.range && Math.abs(o.y-p.y)<146)
      contacts.push({p,a:Number.isFinite(normalBonus) ? {...a,damage:a.damage+normalBonus} : a,n:p.chain});
  }
  for (const {p,a,n} of contacts) {
    const y=ground-p.y-a.height;
    const landed=hit(p,a.damage,a.push,{normal:n,contactY:y,lift:!!Combat[p.k].launcher && n===3});
    if (landed) Combat[p.k].confirm?.(p,players[1-p.i],n);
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
  const stop=[.04,.05,.065,.085,.10][strength]+(opt.startupCounter?Combat12.rules.counterStop:0);
  hitStop=Math.max(hitStop,stop);
  const amp=o.guard?1:[2.5,3.7,5,7.5,10][strength]+(opt.startupCounter?2:0);
  if (!kick || kick.age>.08 || kick.amp<=amp)
    kick={age:0,amp,focus:opt.startupCounter || strength>=3,dir:opt.dir||p.dir,duration:.12+.02*strength};
  if (!o.guard) {
    tone(135+strength*9,38,.10+strength*.022,"triangle");
    tone(Combat[p.k].tones[1],100+strength*32,.046,"square");
  }
  return strength;
}
function cameraMotion(dt) {
  if (kick && (kick.age+=dt)>=kick.duration) kick=null;
}
function update(dt) {
  Battle.input();
  const jumps=players.map(p=>taps.has(controls[p.i].jump) && !ScienceCombat.rooted(p));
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
