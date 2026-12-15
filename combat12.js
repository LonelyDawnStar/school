// Shared control window. One clock for the match, independent of render rate,
// character locks, cinematic renderer, and the impact pause.
const Combat12 = (() => {
  "use strict";
  const rules = Object.freeze({
    moveOnlyMs:500, guardStun:.090, counterStun:.060, counterStop:.025,
    buffer:.16, chainBuffer:.20, dashBuffer:.10, link:.025,
    landingDust:.26, counterLabel:.50,
  });
  let remaining=0, last=null;
  function reset() { remaining=0; last=null; }
  function clock(now) {
    if (!remaining || mode!=="fight") return;
    if (last!==null) remaining=Math.max(0,remaining-Math.max(0,now-last));
    if (remaining<1e-6) remaining=0;
    last=now;
  }
  function onChange(next,now) {
    if (next==="pause") last=null;
    else if (next==="fight" && remaining) last=now;
    else if (next!=="fight") reset();
  }
  function start(now) {
    remaining=rules.moveOnlyMs;
    last=now;
    for (const p of players) {
      clearCommands(p);
      p.guard=false;
      p.guardTime=p.blockTime=p.stepTime=p.moveDir=0;
      // Keep launched objects and hit reactions. Discard unfinished inputs,
      // swings, channels and offensive movement belonging to the previous turn.
      p.cast?.stop?.();
      p.cast=p.volley=null;
      p.pending=p.landed=false;
      // Tangent owns its vertical velocity until the dash ends. Cancelling
      // it must not turn a rising dash into a new jump. Keep ordinary jumps
      // and hit reactions, which have no active dash.
      if (p.dash) p.vy=0;
      p.arc=p.dash=p.lock=p.remain=p.chain=0;
      p.counterTime=0;
    }
    held.clear();
    taps.clear();
  }
  function discard() {
    taps.clear();
    for (const p of players) {
      clearCommands(p);
      held.delete(controls[p.i].guard);
    }
  }
  // A trade on the active frame, a guard and the listen stance are not
  // startup counters. The dedicated speech skill keeps its own rules.
  function windup(p) {
    if (p.stun || p.recover || p.guard) return false;
    if (p.pending) return p.duration-p.remain+1e-8<STRINGS[p.k][p.chain-1].start;
    if (p.volley) return p.volley.next===0 && p.duration-p.remain+1e-8<SCATTER.times[0];
    const cast=p.cast;
    if (cast && !cast.fired) {
      const start={call:.283,refrain:REFRAIN.cast,linebreak:LINEBREAK.active}[cast.kind];
      return start!==undefined && p.duration-p.remain+1e-8<start;
    }
    return false;
  }
  return Object.freeze({rules,reset,clock,onChange,start,discard,windup,
    get moveOnly(){return remaining>0},get remaining(){return remaining}});
})();
