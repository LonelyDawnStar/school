// MOTION effects use simulation time. Sprite cues never deal damage or spawn shots.
(() => {
  "use strict";
  const {fx = {}, stage} = globalThis.CC_MOTION || {};
  const settings = stage?.cues.cutin;
  let lastHit = -Infinity;

  // Return false only for a missing sheet, so a finished flash never reverts
  // to the old animation while the corresponding damage label is still alive.
  function flash(g, sheet, ms, x, y, dir, scale) {
    if (!sheet || !globalThis.CCMotion) return false;
    const image = MotionAssets.get(sheet.file);
    if (!image) return false;
    if (ms < 0 || ms >= sheet.ms) return true;
    return CCMotion.draw(g, image, sheet, CCMotion.at(sheet, ms), x, y, dir, scale);
  }

  function contact(g, event, phase) {
    const {kind, normal, point, ultimate, dir, x, y} = event;
    const subject = Roster[event.k];
    const strength = normal || (point ? 1 : ultimate ? 3 : 2);
    if (subject?.flow) {
      const renderer = subject.fxRenderer;
      if (kind === "hit" || kind === "block") {
        renderer.contact(g, x, y, dir, phase * (event.dur ?? .32) * 1000,
          kind === "block" ? kind : "hit" + strength, {character:subject.id});
        return true;
      }
      if (kind === "skid" || kind === "land") {
        renderer.dust(g, x, y, dir, phase * (event.dur ?? .26) * 1000,
          subject.id === "statistics" ? "#ff499e" : "#13eaff", kind === "land");
        return true;
      }
    }
    if (!stage) return false;
    let sheet, scale = .8;
    if (kind === "hit") {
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

  // A shot stores its launch origin, not its current position. Keep the
  // simulation trajectory untouched and fade out only the initial palm delta.
  function scatterPoint(g, subject, {x,y,dir,n,age}) {
    const a = subject.pack.characters[subject.id].skill1;
    if (MotionAssets.failed(a.file, subject.base)) return false;
    const position = pointAt(n, age);
    let offset;
    if (age < .09) {
      const start = pointAt(n, 0);
      const palm = subject.fxRenderer.hand(a, SCATTER.times[n] * 1000, SCALE);
      if (palm) offset = {offsetX:dir * (palm.x - start.x), offsetY:palm.y - start.y, alignMs:90};
    }
    subject.fxRenderer.point(g, x + dir * position.x, y + position.y, dir, age * 1000, n, offset);
    return true;
  }

  // The arena and the gallery share graph geometry and the live skill clock.
  const bars = HIST.heights.map((height,i) => ({x:(i + .5) * HIST.width, width:HIST.width, height}));
  function worldFX(g, e) {
    const subject = Roster[e.k ?? players[e.owner]?.k];
    if (!subject?.flow) return false;
    const renderer = subject.fxRenderer;
    switch (e.kind) {
      case "point": return scatterPoint(g, subject, e);
      case "hist":
        renderer.histogram(g, e.x, e.y, e.dir, e.age * 1000, {
          bars, rise:HIST.rise * 1000, active:HIST.active * 1000, end:HIST.end * 1000,
          duration:HIST.duration * 1000,
        });
        return true;
      case "columns":
        renderer.distribution(g, e.x, e.y, e.age * 1000, {
          // Leave the center star below the clock and portraits at full zoom.
          heights:[60,218,326,218,60],
          width:BINOMIAL.width, resolve:BINOMIAL.delay * 1000, duration:(BINOMIAL.delay + .48) * 1000,
        });
        return true;
      case "integral":
        renderer.integral(g, e.x, e.y, e.dir, (e.dur - e.ttl) * 1000,
          {width:820, height:420, duration:e.dur * 1000});
        return true;
    }
    return false;
  }

  function skid(p, dir) {
    if (fx.skid) effect("skid", p, fx.skid.ms / 1000, {dir});
  }
  const dashSheets = {calculus:"tangent", statistics:"ribbon"};
  function trail(g, k, dir, ms, x, y, scale) {
    const sheet = dashSheets[Roster[k].id];
    if (sheet) return flash(g, fx[sheet], ms, x, y, dir, scale * .72);
  }
  // The caller has already applied position, facing and gallery zoom.
  function hand(g, k, action, ms, grip) {
    if (!grip) return;
    if (Roster[k].id === "calculus" && action === "skill2") {
      flash(g, fx.slope, ms - 40, grip.x, grip.y, 1, .56);
    } else if (Roster[k].id === "statistics" && action === "skill1") {
      // Follow the actual shot schedule. Start a fresh pulse for each shot.
      for (let i = SCATTER.times.length - 1; i >= 0; i--) {
        const age = ms - SCATTER.times[i] * 1000;
        if (age < -1e-6) continue;
        flash(g, fx.scatter, Math.max(0, age), grip.x, grip.y, 1, .54);
        break;
      }
    }
  }

  // Gameplay emits a single timed event per effect. A shortened flight
  // near a wall still uses the full sheet, including the final foam frames.
  function eventSheet(e) {
    return e.id && Roster[e.k]?.pack?.fx?.[e.id];
  }
  function behind(e) {
    return e.kind === "integral" || eventSheet(e)?.layer === "behind";
  }
  function sheetFX(g, subject, sheet, ms, x, y, dir, scale = 1) {
    if (!sheet || ms < 0 || ms >= sheet.ms) return;
    const image = MotionAssets.get(sheet.file, subject.base);
    if (image) subject.fxRenderer?.draw(g, sheet, image, ms, x, y, dir, scale);
  }
  function paint(g, e) {
    const phase = clamp(1 - e.ttl / e.dur);
    const sheet = eventSheet(e);
    if (!sheet) return drawFX(g, e, phase);
    const actor = sheet.anchor === "actor" && players[e.owner];
    sheetFX(g, Roster[e.k], sheet, phase * sheet.ms,
      actor ? actor.x : e.x, actor ? ground - actor.y : e.y, e.dir);
  }

  function onEffect(kind) {
    if (kind === "hit") lastHit = world;
  }
  function reset() {
    lastHit = -Infinity;
  }
  function crowd(t) {
    if (!stage || mode === "gallery") return null;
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
    if (!settings || mode === "gallery") return 0;
    // The cut-in itself covers the screen. Fade the rooftop alone on return.
    let opacity = 0;
    for (const e of effects) {
      if (behind(e)) opacity = Math.max(opacity, Math.min(
        (e.dur - e.ttl) * 1000 / settings.fadeIn, e.ttl * 1000 / settings.fadeOut));
    }
    for (const b of fields) {
      opacity = Math.max(opacity, Math.min(b.age * 1000 / settings.fadeIn,
        (BINOMIAL.delay + .48 - b.age) * 1000 / settings.fadeOut));
    }
    return Math.min(1, opacity) * settings.opacity;
  }
  globalThis.MotionFX = {contact, worldFX, skid, trail, hand, behind, paint, sheetFX, onEffect, reset, crowd, overlay, dim};
})();
