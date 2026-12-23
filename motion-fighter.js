// MOTION is a view of the combat state. No wall clock, input handling or
// gameplay events here: a hit stop, pause or gallery seek holds the same cel.
globalThis.MotionFighter = (() => {
  "use strict";
  const attacks = { 48: "skill1", 56: "skill2", 64: "ultimate" };
  const tiredHP = 250;

  function action(k, id) {
    const subject = Roster[k];
    return subject?.pack?.characters?.[subject.id]?.[id];
  }

  // Keep the bitmap, source rectangles and hand data from the same pack.
  function sheet(k, id) {
    const subject = Roster[k];
    const entry = action(k, id);
    if (!entry) return null;
    const image = MotionAssets.get(entry.file, subject.base);
    return image ? {entry, image, flow:subject.flow} : null;
  }

  function pose(p) {
    if (mode === "end" && winner >= 0 && curtain > RoundTiming.finishCue) {
      return { id: winner === p.i ? "victory" : "down", ms: (curtain - RoundTiming.finishCue) * 1000 };
    }
    if (p.recover > RISE_TIME)
      return { id: "down", ms: (RECOVERY_TIME - p.recover) * 1000 };
    if (p.recover > 0)
      return { id: "rise", ms: (RISE_TIME - p.recover) * 1000 };
    if (p.stun > 0) {
      const progress = clamp(1 - p.stun / p.stunSpan);
      return { id: "hurt", ms: progress * action(p.k, "hurt")?.ms };
    }
    if (p.blockTime > 0) return {id:"guard",ms:190};
    if (p.remain > 0) {
      const id = p.action === 32 ? "normal" + p.chain :
        p.cast?.kind==="mix" ? "mix" : attacks[p.action];
      // Match the simulation's epsilon at exact contact and launch boundaries.
      return { id, ms: (p.duration - p.remain + 1e-8) * 1000 };
    }
    if (p.guard) return { id: "guard", ms: p.guardTime * 1000 };
    if (p.y > 0 || p.land > 0) {
      const jump = action(p.k, "jump");
      const contact = jump?.edges[jump.landingIndex];
      // Knockback can change air time. Never select a landing cel before
      // physical contact, even if the fall is faster than a natural jump.
      const ms = p.y > 0
        ? clamp((JUMP_SPEED - p.vy) / (2 * JUMP_SPEED), 0, .999999) * contact
        : contact + (LAND_TIME - p.land) * 1000;
      return { id: "jump", ms };
    }
    if (p.stepTime > 0) {
      const id = p.stepDir === p.dir ? "dashForward" : "dashBack";
      return { id, ms: (STEP_TIME - p.stepTime) * 1000 };
    }
    if (p.moveDir) return { id: "run", ms: p.stride * 1000 };
    // PE's idle cel already holds a ball. Keep the empty-handed follow-through
    // only while this player's external toss or bounce is still on screen.
    if (Roster[p.k].id==="physical-education" && effects.some(e=>
        e.kind==="showtime" && e.owner===p.i && e.id==="ball")) {
      const id=p.action===56?"skill2":"skill1";
      return {id,ms:action(p.k,id).ms};
    }
    return { id: p.hp <= tiredHP ? "tired" : "idle", ms: world * 1000 + p.i * 250 };
  }

  // Combat, gallery and afterimages use the same atlas lookup.
  function draw(k, id, ms, x, y, dir = 1, scale = SCALE, trails = true, view = {}) {
    const cel = sheet(k, id);
    if (!cel || !Number.isFinite(ms)) return false;
    const {entry:a, image, flow} = cel;
    const frame = CCMotion.at(a, ms);
    if (flow && trails) {
      // Place the ruler from this cel's grip in the back pass. The
      // calculus pen is already part of the sprite. Never draw a second prop.
      const subject = Roster[k];
      const options = {world:false, dust:false, scale, vy:-(view.vy ?? 0)};
      if (subject.id==="calculus") {
        if (id==="skill1") Object.assign(options,{
          distance:CALCULUS.arcDistance, height:CALCULUS.arcHeight,
          duration:CALCULUS.arcSeconds*1000, reach:CALCULUS.contact,
        },view.arc);
        if (id==="skill2") Object.assign(options,{
          speed:CALCULUS.dashDistance/CALCULUS.dashSeconds, dashMs:CALCULUS.dashSeconds*1000,
          distance:CALCULUS.dashDistance, reach:CALCULUS.contact,
        });
      }
      if (id.startsWith("normal")) {
        const attack = STRINGS[k][Number(id.at(-1)) - 1];
        options.reach = attack.range;
        options.active = attack.start * 1000;
      }
      // The upward wind-up can reach behind the HUD, especially in the air.
      // Limit only the free end of the ruler before contact, never its grip
      // or its full extension on the active cel.
      if (id === "normal2" && subject.id === "statistics" && ms < options.active && view.ceiling != null) {
        const hand = subject.fxRenderer.hand(a, ms, scale);
        if (hand?.angle < 0)
          options.maxLength = Math.min(270, (y + hand.y - view.ceiling) / -Math.sin(hand.angle));
      }
      if (id === "skill1" && subject.id === "statistics")
        options.shots = SCATTER.times.map(t => t * 1000);
      const layer = side => subject.fxRenderer.draw(g, subject.id, id, ms, x, y, dir, a, side, options);
      layer("back");
      CCMotion.draw(g, image, a, frame, x, y, dir, scale, view.outline);
      layer("front");
      return true;
    }
    // Paint/athletics trails pass behind the arm. The string glint belongs
    // on top of the guitar. Suppress both for afterimages and cut-in stills.
    const accent=trails && Roster[k].pack.showtime;
    if(accent && Roster[k].id!=="music")
      ShowtimeFX.windup(g,Roster[k],id,a,frame,ms,x,y,dir,scale);
    const ok=CCMotion.draw(g, image, a, frame, x, y, dir, scale, view.outline);
    if(ok && accent && Roster[k].id==="music")
      ShowtimeFX.windup(g,Roster[k],id,a,frame,ms,x,y,dir,scale);
    if (ok && trails && id==="ultimate" && Roster[k].id==="biology")
      ScienceLife.drawCharge(g,Roster[k],ms,{x,y},dir,scale);
    if (ok && trails && Roster[k].fxRenderer===NewFX) {
      const subject=Roster[k].id;
      if (subject==="informatics")
        NewFX.pixel(x,y,dir,scale/SCALE,mode==="gallery"?ms/1000:world,id,ms);
      NewFX.hands(subject,id,ms,x,y,dir,scale);
    }
    return ok;
  }

  function drawPlayer(p, ceiling) {
    const { id, ms } = pose(p);
    const same=players.length===2 && players[0].k===players[1].k;
    const outline=same ? (p.i===0 ? "#1268ff" : "#ff167d") : null;
    // At rest the same three poses settle back into the idle stance. Sample
    // simulation time, so pausing, hitstop and different refresh rates agree.
    const {start,bloom}=Roster[p.k].pack.heritage || {};
    if(start && (id==='run'||id==='idle'||id==='tired')){
      const span=start.edges[start.count];
      const time=id==='run'?ms:span-.001-1000*(world-p.brakedAt);
      if(time>=0 && time<span){
        const cel=sheet(p.k,start.sheet);
        const frame=start.edges.findIndex(edge=>edge>time)-1;
        if(cel && CCMotion.draw(g,cel.image,start,frame,p.x,ground-p.y,p.dir,SCALE,outline)){
          if(bloom)Feedback.bloom(p,bloom.start[frame]);
          return true;
        }
      }
    }
    const view={ceiling,vy:p.dash ? p.vy : 0,outline};
    if(draw(p.k,id,ms,p.x,ground-p.y,p.dir,SCALE,true,view)){
      if(bloom?.[id])Feedback.bloom(p,bloom[id][CCMotion.at(action(p.k,id),ms)]);
      return true;
    }
    return same && id!=="idle" && draw(p.k,"idle",0,p.x,ground-p.y,p.dir,SCALE,false,view);
  }

  return { action, sheet, pose, draw, drawPlayer };
})();
