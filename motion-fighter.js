// MOTION is a view of the combat state. No wall clock, input handling or
// gameplay events here: a hit stop, pause or gallery seek holds the same cel.
globalThis.MotionFighter = (() => {
  "use strict";
  // Only the original two fighters need procedural props. Pack effects are
  // drawn in world space, outside the sprite's facing and size transforms.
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
  function draw(k, id, ms, x, y, dir = 1, scale = SCALE, trails = true) {
    const a = action(k, id);
    if (!a || !globalThis.CCMotion || !Number.isFinite(ms)) return false;
    const image = MotionAssets.get(a.file, Roster[k].base);
    if (!image) return false;
    const frame = CCMotion.at(a, ms);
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

  function drawPlayer(p) {
    const { id, ms } = pose(p);
    return draw(p.k, id, ms, p.x, ground - p.y, p.dir);
  }

  return { action, pose, draw, drawPlayer };
})();
