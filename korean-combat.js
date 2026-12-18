// 국어과. All contact windows, cooldowns and projectile ages use simulation
// seconds. The gallery samples the same travel curves without running combat.
const REFRAIN = {range:560, cast:.24, out:.52, turn:.12, back:.52};
const LINEBREAK = {range:235, active:.16, distance:200, retreat:.37, height:65};
function linebreakPose(r) {
  const t=clamp(r);
  return {dx:-LINEBREAK.distance*(1-(1-t)**2), y:t===1?0:LINEBREAK.height*Math.sin(Math.PI*t)};
}
let waves = [];

(() => {
  "use strict";
  const EPS=1e-8;
  function cue(p, id, extras={}, duration=Roster[p.k].pack.fx[id].ms/1000) {
    return effect("duo",p,duration,{id,owner:p.i,...extras});
  }
  function stopCue(fx) {
    // End exactly at the branch boundary, even when TTL roundoff leaves
    // a fraction of a millisecond on the outgoing sheet.
    if (fx) effects=effects.filter(e=>e!==fx);
  }
  function startCast(p, slot, duration, kind, tick) {
    p.cd[slot]=5+slot;
    p.lock=duration;
    p.vy=0;
    animate(p,48+8*slot,duration);
    p.cast={kind,tick,x:p.x,dir:p.dir,fired:false};
    return p.cast;
  }
  function inFront(origin,o,range,height) {
    const d=(o.x-origin.x)*origin.dir;
    return d>=0 && d<=range && o.y<=height;
  }
  function resolveFront(p,o,id,damage,range,height) {
    const k=subjectIndex(id==="litUltimate" ? "literature" : "speech-language");
    cue(p,id,{y:ground,k},Roster[k].pack.fx[id].ms/1000);
    if (inFront(p,o,range,height)) hit(p,damage,98,{ultimate:true});
  }

  // A launched wave owns its original direction and point of return even
  // after the caster turns, moves, is interrupted, or starts another skill.
  function launch(p,o,elapsed) {
    if (this.fired || elapsed+EPS<REFRAIN.cast) return;
    this.fired=true;
    const wall=this.dir>0 ? W-100-this.x : this.x-100;
    const distance=clamp(wall,0,REFRAIN.range);
    const fraction=distance/REFRAIN.range;
    waves.push({
      owner:p.i, origin:this.x, dir:this.dir, distance,
      out:REFRAIN.out*fraction, back:REFRAIN.back*fraction,
      start:world-(elapsed-REFRAIN.cast), hits:[false,false],
    });
    tone(245,760,.22);
  }
  function tickWaves() {
    waves=waves.filter(w=>{
      const age=Math.max(0,world-w.start), turnEnd=w.out+REFRAIN.turn;
      const p=players[w.owner], o=players[1-w.owner];
      let id, duration, elapsed, travel, leg;
      if (age+EPS<w.out) {
        id="litWaveOut"; duration=w.out; elapsed=age;
        travel=w.distance*elapsed/duration; leg=0;
      } else if (age+EPS<turnEnd) {
        id="litWaveTurn"; duration=REFRAIN.turn; elapsed=age-w.out;
        travel=w.distance;
      } else if (age+EPS<turnEnd+w.back) {
        id="litWaveReturn"; duration=w.back; elapsed=age-turnEnd;
        travel=w.distance*(1-elapsed/duration); leg=1;
      } else {
        stopCue(w.fx);
        return false;
      }
      w.x=w.origin+travel*w.dir;
      if (w.fx?.id!==id) {
        stopCue(w.fx);
        w.fx=cue(p,id,{dir:w.dir,y:ground},duration);
      }
      w.fx.x=w.x;
      w.fx.ttl=duration-Math.max(0,elapsed);
      // The turn has no hitbox. A guard or counter also consumes this pass.
      const d=(o.x-w.origin)*w.dir;
      if (leg!==undefined && !w.hits[leg] && d>=0 && d<=w.distance &&
          Math.abs(d-travel)<=45 && o.y<144 && !o.wake && !o.recover) {
        w.hits[leg]=true;
        hit(p,60,16,{series:"refrain",dir:leg===0?w.dir:-w.dir,contactY:ground-72});
      }
      return true;
    });
  }
  function retreat(p,o,elapsed) {
    if (elapsed+EPS<LINEBREAK.active) return;
    if (!this.fired) {
      this.fired=true;
      this.airborne=true;
      cue(p,"litSkill2",{x:this.x,dir:this.dir,y:ground});
      if (inFront(this,o,LINEBREAK.range,235)) hit(p,90,38,{dir:this.dir});
      tone(530,130,.18);
    }
    const pose=linebreakPose((elapsed-LINEBREAK.active)/LINEBREAK.retreat);
    p.x=clamp(this.x+this.dir*pose.dx,100,W-100);
    p.y=pose.y;
  }

  registerCombat("literature", {
    mobility:["skill2"],
    normals:normalString([45,45,55],[265,280,300],[14,19,115],[147,199,143]),
    tones:[390,870],
    groundOnly:[true,true],
    normalFX(p,n) { cue(p,"litNormal"+n); },
    skill(p,slot) {
      if (slot===0) startCast(p,slot,.56,"refrain",launch);
      else startCast(p,slot,LINEBREAK.active+LINEBREAK.retreat,"linebreak",retreat);
    },
    tick:tickWaves,
    reset() { waves=[]; },
    resolve(p,o) { resolveFront(p,o,"litUltimate",280,840,180); },
  });

  function call(p,o,elapsed) {
    if (this.fired || elapsed+EPS<.283) return;
    this.fired=true;
    if (!inFront(this,o,465,245)) return;
    // Use ordinary recoil to pull smoothly. No forced movement on block or
    // at close range, and no teleport through the caster.
    const gap=(o.x-p.x)*this.dir;
    const pull=o.guard?0:Math.max(0,gap-180);
    hit(p,80,-pull,{dir:this.dir,contactY:ground-175});
  }
  function counter(p,o,elapsed) {
    if (this.fired || elapsed+EPS<.542) return;
    this.fired=true;
    if (!inFront(p,o,310,220)) return;
    // Only an unguarded response brings the target into jab range. Keep
    // the old chip and push on block, and let hit() handle armor and wake.
    const pull=Math.max(0,(o.x-p.x)*p.dir-180);
    const landed=hit(p,o.guard?145:165,o.guard?110:-pull,{counter:true,counterLabel:"반론 성공!"});
    if (!landed || !o.stun || o.recover) return;
    o.stun=o.stunSpan=.40;
    // Keep the contact cel in place, trimming only the recovery so a jab
    // tapped during the seven-frame hit stop survives the input buffer.
    p.remain=p.lock=.10;
    p.duration=elapsed+p.remain;
  }
  function intercept(p,attacker,options) {
    if (p.remain<=EPS || options.ultimate || options.counter) return false;
    // Projectile direction can differ from its caster's current position.
    const front=options.dir ? options.dir*p.dir<0 : (attacker.x-p.x)*p.dir>=0;
    if (!front) return false;
    this.stop();
    // Skip to counterIndex 5 of skill2. From there the attack has 42ms
    // startup. This branch cannot trigger itself or block a second hit.
    p.cast={kind:"counter",tick:counter,fired:false};
    p.duration=.78;
    p.remain=p.lock=.28;
    cue(p,"speechCounter");
    tone(550,1150,.1);
    return true;
  }
  registerCombat("speech-language", {
    normals:normalString([40,40,70],[230,245,260],[14,19,95],[141,211,163]),
    tones:[485,1010],
    groundOnly:[true,true],
    normalFX(p,n) { cue(p,"speechNormal"+n); },
    skill(p,slot) {
      const listen=slot===1;
      const cast=listen ? startCast(p,slot,.5,"listen") : startCast(p,slot,.565,"call",call);
      const fx=cue(p,listen?"speechGuard":"speechSkill1");
      cast.stop=()=>stopCue(fx);
      if (listen) cast.intercept=intercept;
      tone(listen?390:760,listen?610:275,.17);
    },
    resolve(p,o) { resolveFront(p,o,"speechUltimate",300,480,280); },
  });
})();
