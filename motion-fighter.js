// MOTION is a view of the combat state. No wall clock, input handling or
// gameplay events here: a hit stop, pause or gallery seek holds the same cel.
globalThis.MotionFighter = (() => {
  "use strict";
  // Legacy props belong to their original cels, never to a FLOW sheet.
  const props = {
    calculus: { normal1: "slash", normal2: "reverse", normal3: "upper", skill1: "arc", skill2: "dash" },
    statistics: { normal1: "ruler", normal2: "swing", normal3: "square" },
  };
  const attacks = { 48: "skill1", 56: "skill2", 64: "ultimate" };
  const tiredHP = 250;

  function action(k, id) {
    const subject = Roster[k];
    return subject?.pack?.characters?.[subject.id]?.[id];
  }

  // Keep the bitmap, source rectangles and hand data from the same pack.
  function sheet(k, id) {
    const subject = Roster[k];
    let entry = action(k, id);
    if (!entry || !globalThis.CCMotion) return null;
    let image = MotionAssets.get(entry.file, subject.base);
    if (image) return {entry, image, flow:subject.flow};
    if (!subject.legacy || !MotionAssets.failed(entry.file, subject.base)) return null;
    entry = subject.legacy.pack?.characters?.[subject.id]?.[id];
    image = entry && MotionAssets.get(entry.file, subject.legacy.base);
    return image ? {entry, image, flow:false} : null;
  }

  function pose(p) {
    if (mode === "end" && winner >= 0 && curtain > .22) {
      return { id: winner === p.i ? "victory" : "down", ms: (curtain - .22) * 1000 };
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
      const id = p.action === 32 ? "normal" + p.chain : attacks[p.action];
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
    return { id: p.hp <= tiredHP ? "tired" : "idle", ms: world * 1000 + p.i * 250 };
  }

  // Combat, gallery and afterimages use the same atlas lookup. A missing
  // sheet returns false before emitting any effects, for the v0.5 fallback.
  function draw(k, id, ms, x, y, dir = 1, scale = SCALE, trails = true, view = {}) {
    const cel = sheet(k, id);
    if (!cel || !Number.isFinite(ms)) return false;
    const {entry:a, image, flow} = cel;
    const frame = CCMotion.at(a, ms);
    if (flow) {
      // FLOW places the ruler from this cel's grip in the back pass. The
      // calculus pen is already part of the sprite. Never draw a second prop.
      const subject = Roster[k];
      const options = {world:false, dust:false, scale, vy:-(view.vy ?? 0)};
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
      if (trails) layer("back");
      CCMotion.draw(g, image, a, frame, x, y, dir, scale);
      if (trails) layer("front");
      return true;
    }
    if (trails && (id === "dashForward" || id === "dashBack")) {
      const moveDir = id === "dashForward" ? dir : -dir;
      globalThis.MotionFX?.trail(g, k, moveDir, ms, x, y, scale);
    }

    // Apply facing only once. IMPACT props and graphs use world pixels at
    // SCALE, so scale their shared local space for the gallery as a unit.
    g.save();
    g.translate(x, y);
    g.scale(dir * scale / SCALE, scale / SCALE);
    const kind = props[Roster[k].id]?.[id];
    const hand = CCMotion.grip(a, frame, 0, 0, 1, SCALE);
    if (kind) {
      const rotationRad = a.frames[frame].rotationRad;
      drawFX(g, { kind, k, frame, hand, rotationRad, x: 0, y: 0 }, ms / a.ms);
    }
    CCMotion.draw(g, image, a, frame, 0, 0, 1, SCALE);
    if (hand && (id === "skill1" || id === "skill2"))
      globalThis.MotionFX?.hand(g, k, id, ms, hand);
    g.restore();
    return true;
  }

  function drawPlayer(p, ceiling) {
    const { id, ms } = pose(p);
    return draw(p.k, id, ms, p.x, ground - p.y, p.dir, SCALE, true, {ceiling, vy:p.dash ? p.vy : 0});
  }

  return { action, sheet, pose, draw, drawPlayer };
})();
