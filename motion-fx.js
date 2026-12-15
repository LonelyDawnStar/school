// MOTION effects use simulation time. Sprite cues never deal damage or spawn shots.
(() => {
  "use strict";
  const data = globalThis.CC_MOTION;
  if (!data) return;
  const {fx, stage} = data;
  const settings = stage.cues.cutin;
  let lastHit = -Infinity;

  // Return false only for a missing sheet, so a finished flash never reverts
  // to the old animation while the corresponding damage label is still alive.
  function flash(g, sheet, ms, x, y, dir, scale) {
    const image = MotionAssets.get(sheet.file);
    if (!image) return false;
    if (ms < 0 || ms >= sheet.ms) return true;
    return CCMotion.draw(g, image, sheet, CCMotion.at(sheet, ms), x, y, dir, scale);
  }

  function contact(g, event, phase) {
    const {kind, normal, point, ultimate, dir, x, y} = event;
    let sheet, scale = .8;
    if (kind === "hit") {
      const strength = normal || (point ? 1 : ultimate ? 3 : 2);
      sheet = fx["hit" + strength];
      scale = point ? .55 : ultimate ? 1.05 : .8;
    } else if (kind === "block" || kind === "skid" || kind === "land") {
      sheet = fx[kind];
      if (kind === "skid" || kind === "land") scale = .62;
    } else return false;
    const duration = event.dur != null ? event.dur * 1000 :
      kind === "hit" || kind === "block" ? 320 : sheet.ms;
    return flash(g, sheet, phase * duration, x, y, dir, scale);
  }

  function skid(p, dir) {
    effect("skid", p, fx.skid.ms / 1000, {dir});
  }
  function trail(g, k, dir, ms, x, y, scale) {
    return flash(g, k ? fx.ribbon : fx.tangent, ms, x, y, dir, scale * .72);
  }
  // The caller has already applied position, facing and gallery zoom.
  function hand(g, k, action, ms, grip) {
    if (!grip) return;
    if (!k && action === "skill2") {
      flash(g, fx.slope, ms - 40, grip.x, grip.y, 1, .56);
    } else if (k && action === "skill1") {
      // Follow the actual shot schedule. Start a fresh pulse for each shot.
      for (let i = SCATTER.times.length - 1; i >= 0; i--) {
        const age = ms - SCATTER.times[i] * 1000;
        if (age < -1e-6) continue;
        flash(g, fx.scatter, Math.max(0, age), grip.x, grip.y, 1, .54);
        break;
      }
    }
  }

  function onEffect(kind) {
    if (kind === "hit") lastHit = world;
  }
  function reset() {
    lastHit = -Infinity;
  }
  function crowd(t) {
    if (mode === "gallery") return null;
    const ko = mode === "end" && players.some(p => p.hp <= 0);
    const cue = ko ? stage.cues.ko : stage.cues.hit;
    const ms = (ko ? curtain : t - lastHit) * 1000;
    const sheet = stage[cue.overlay];
    if (ms < 0 || ms >= sheet.ms) return null;
    let remaining = ms;
    for (let i = 0; i < cue.poses.length; i++) {
      if (remaining < cue.duration[i]) {
        return {pose:cue.poses[i], progress:remaining / cue.duration[i], sheet, ms};
      }
      remaining -= cue.duration[i];
    }
    return null;
  }
  function overlay(g, cue, size) {
    // In the reference the overlay pivot sits 282px above a 398px crowd.
    flash(g, cue.sheet, cue.ms, 0, -size * 282 / 398, 1, size / 398);
  }
  function dim() {
    if (mode === "gallery") return 0;
    // The cut-in itself covers the screen. Fade the rooftop alone on return.
    let opacity = 0;
    for (const e of effects) {
      if (e.kind === "integral") opacity = Math.max(opacity, Math.min(
        (e.dur - e.ttl) * 1000 / settings.fadeIn, e.ttl * 1000 / settings.fadeOut));
    }
    for (const b of fields) {
      opacity = Math.max(opacity, Math.min(b.age * 1000 / settings.fadeIn,
        (BINOMIAL.delay + .48 - b.age) * 1000 / settings.fadeOut));
    }
    return Math.min(1, opacity) * settings.opacity;
  }
  globalThis.MotionFX = {contact, skid, trail, hand, onEffect, reset, crowd, overlay, dim};
})();
