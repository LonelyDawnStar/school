const colors = ["#16e8ff", "#ff42a1"],
  names = Roster.map(r => r.name),
  moves = Roster.map(r => r.ultimate);
const ink = "#100d21",
  yellow = "#ffdc12",
  paper = "#fffef6",
  W = 1280,
  H = 720;
const canvas = document.querySelector("canvas"),
  g = canvas.getContext("2d");
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
function box(x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}
function poly(points, c, border = 0, stroke = ink) {
  g.beginPath();
  for (const [x, y] of points) g.lineTo(x, y);
  g.closePath();
  if (c) {
    g.fillStyle = c;
    g.fill();
  }
  if (border) {
    g.strokeStyle = stroke;
    g.lineWidth = border;
    g.stroke();
  }
}
function badge(x, y, w, h, c, sl = 14, border = 5) {
  poly(
    [
      [x + sl, y],
      [x + w, y],
      [x + w - sl, y + h],
      [x, y + h],
    ],
    c,
    border,
  );
}
function say(
  s,
  x,
  y,
  size,
  c = paper,
  align = "center",
  outline = 0,
  slant = -0.11,
  stroke = ink,
) {
  g.save();
  g.translate(x, y);
  g.transform(1, 0, slant, 1, 0, 0);
  g.font = size + 'px ImpactCC,Pop,"Malgun Gothic",sans-serif';
  g.lineJoin = "round";
  g.textAlign = align;
  g.textBaseline = "middle";
  if (outline) {
    g.lineWidth = outline;
    g.strokeStyle = stroke;
    g.strokeText(s, 0, 0);
  }
  g.lineWidth = size * 0.008;
  g.strokeStyle = g.fillStyle = c;
  g.strokeText(s, 0, 0);
  g.fillText(s, 0, 0);
  g.restore();
}
function dots(x, y, w, h, c, gap = 11) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.fillStyle = c;
  for (let j = 0; j < h / gap; j++)
    for (let i = 0; i < w / gap; i++) {
      g.beginPath();
      g.arc(x + (i + (j % 2) * 0.5) * gap, y + j * gap, 2.4, 0, 7);
      g.fill();
    }
  g.restore();
}
function burst(x, y, w, h, c, n = 13) {
  let pts = [];
  for (let i = 0; i < n * 2; i++) {
    let t = (Math.PI * i) / n,
      r = i % 2 ? 0.68 : 1 + 0.12 * Math.sin(i * 241);
    pts.push([x + w * r * Math.cos(t), y + h * r * Math.sin(t)]);
  }
  poly(pts, c, 6);
}
const controls = [0, 1].map((i) =>
  Object.fromEntries(
    ["left", "right", "step", "jump", "guard", "ult", "hit", "skill1", "skill2"].map(
      (action) => [action, i + "-" + action],
    ),
  ),
);
const held = new Set(),
  taps = new Set();
let mode = "loading",
  time = 60,
  score = [0, 0],
  players = [],
  practice = false,
  selected = [0, 1],
  buttons = [],
  cursor = 0;
let stamp = 0,
  prev = 0,
  cutOwner = 0,
  winner = -1,
  sound = true,
  ctx,
  effects = [],
  hover = -1;
const ground = 550;
function tone(freq = 320, end = 90, len = 0.14, type = "triangle") {
  if (!sound || !ctx || ctx.state !== "running") return;
  const osc = ctx.createOscillator(),
    vol = ctx.createGain(),
    now = ctx.currentTime;
  osc.type = type;
  osc.frequency.value = freq;
  osc.frequency.exponentialRampToValueAtTime(end, now + len);
  vol.gain.setValueAtTime(0.09, now);
  vol.gain.exponentialRampToValueAtTime(0.0001, now + len);
  osc.connect(vol);
  vol.connect(ctx.destination);
  osc.start();
  osc.stop(now + len);
}
function audio(gesture = false) {
  if (!sound) return;
  if (!ctx && window.AudioContext) {
    ctx = new AudioContext();
    gesture = true;
  }
  if (gesture && ctx?.state === "suspended") ctx.resume().catch(() => {});
}
function change(m) {
  if (mode === "cut" || mode === "gallery") Cinema.stop();
  if (m!=="fight" && m!=="demo") players.forEach(clearCommands);
  mode = m;
  Pad.onChange(m);
  stamp = performance.now();
  Combat12.onChange(m, stamp);
  held.clear();
  taps.clear();
  buttons = [];
  cursor = 0;
  hover = -1;
  canvas.style.cursor = "default";
}
function circle(x, y, r, c, edge = 0, s = ink) {
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fillStyle = c;
  g.fill();
  if (edge) {
    g.lineWidth = edge;
    g.strokeStyle = s;
    g.stroke();
  }
}

const art = Object.create(null);
const labels = Roster.map(r => [...r.skills, r.ultimate]);

// Each subject registers its own moves by stable ID. impact.js binds the
// profiles to roster indices once, after loading all combat modules.
const combatById = Object.create(null);
function registerCombat(id, profile) {
  if (combatById[id]) throw Error("Duplicate combat profile: " + id);
  combatById[id] = profile;
}
function normalString(damage, range, push, height, secondStep=16) {
  return [
    {start:.10, duration:.36, step:0},
    {start:.128, duration:.33, step:secondStep},
    {start:.18, duration:.46, step:22},
  ].map((timing, i) => ({
    ...timing, damage:damage[i], range:range[i], push:push[i], height:height[i],
  }));
}
// IMPACT source pixels (384x384, pivot 192,368). Keep the original projectile
// origins and fallback grips independent of the MOTION display frame count.
const RULER_GRIP = [[270,224],[278,219],[313,152],[346,151],[341,150],[310,152],[284,166],[268,224]];
const POINT_GRIP = [[232,143],[248,141],[292,151],[323,139],[309,147],[284,159],[275,201],[279,227]];
const TANGENT_GRIP = [[301,185],[299,202],[309,224],[311,245],[300,237],[288,239],[285,220],[281,214]];
const SCALE = 0.88, RULER_REACH = 285;
const SCATTER = { duration: .56, times: [.15,.245,.338], speed: 980, heights: [141,161,127] };
const HIST = { duration: .53, rise: .09, active: .17, end: .32, width: 96, heights: [278,336,255] };
const BINOMIAL = { delay: .4, width: 160, damage: [120,210,300,210,120] };
function palm(points, frame) {
  const [u,v] = points[frame];
  return { x:(u-192)*SCALE, y:(v-368)*SCALE };
}
// Statistics uses the open-arm poses for the volley and raised hands for bars.
function pose(k, first, frame) {
  if (Roster[k].id === "statistics" && first === 48) return 56 + frame;
  if (Roster[k].id === "statistics" && first === 56) return 48 + frame;
  return first + frame;
}
let shots = [], pillars = [], fields = [];
let world = 0,
  curtain = 0,
  cutFrame = 0,
  galleryK = 0,
  galleryFull = false,
  galleryMode = 0,
  galleryAction = 0,
  galleryTime = 0,
  galleryPlay = true;
// Gallery order is stable for existing demo URLs. The middle three values
// describe the fallback sheets only. MOTION uses the action's own edges.
const sequences = [
  ["대기", 16, 6, 8, "idle"],
  ["달리기", 8, 8, 16, "run"],
  ["대시", 8, 8, 20, "dashForward"],
  ["점프와 착지", 22, 6, 8, "jump"],
  ["방어", 28, 4, 8, "guard"],
  ["기본 공격", 32, 8, 15, "normal1"],
  ["피격", 40, 4, 9, "hurt"],
  ["쓰러짐", 44, 4, 8, "down"],
  ["스킬 1", 48, 8, 12, "skill1"],
  ["스킬 2", 56, 8, 14, "skill2"],
  ["궁극기", 64, 8, 12, "ultimate"],
  ["승리", 72, 4, 7, "victory"],
  ["일어서기", 76, 4, 8, "rise"],
  ["평타 2타", 32, 8, 15, "normal2"],
  ["평타 3타", 32, 8, 15, "normal3"],
  ["백대시", 8, 8, 20, "dashBack"],
  ["저체력 대기", 16, 6, 8, "tired"],
];
function startRound(demo=false) {
  if (typeof MotionAssets !== "undefined") MotionAssets.load(selected);
  time = 60;
  clearImpact();
  Combat12.reset();
  for (const profile of Combat) profile.reset?.();
  globalThis.MotionFX?.reset();
  effects = [];
  shots = [];
  pillars = [];
  fields = [];
  curtain = 0;
  players = selected.map((k, i) => ({
    k,
    i,
    x: i ? 975 : 305,
    y: 0,
    vy: 0,
    dir: i ? -1 : 1,
    hp: 1000,
    lagHP: 1000,
    meter: practice ? 100 : 25,
    cd: [0, 0],
    lock: 0,
    stun: 0,
    stunSpan: .22,
    guard: false,
    guardTime: 0, blockTime: 0, counterTime: 0,
    arc: 0,
    dash: 0,
    volley: null,
    cast: null,
    stepTime: 0,
    stepDir: 0,
    stride: 0,
    moveDir: 0,
    action: 0,
    remain: 0,
    duration: 1,
    pending: false,
    inputs: [], jumpBuffer:0, stepBuffered:0, bufferDir:0,
    wake:0, chain:0, landed:false,
    recoil:0, force:0,
    combo:{hits:0,damage:0,ttl:0},
    land: 0,
    recover: 0,
  }));
  if (!demo) {
    change("intro");
    tone(250, 650, 0.33);
  }
}
function start(isPractice) {
  if (typeof Cinema !== "undefined") selected.forEach(k => Cinema.prepare?.(k));
  practice = isPractice;
  score = [0, 0];
  startRound();
}
function animate(p, action, duration) {
  p.action = action;
  p.remain = p.duration = duration;
}
function effect(kind, p, dur, extras = {}) {
  globalThis.MotionFX?.onEffect(kind);
  const event = {
    kind,
    x: p.x,
    y: ground - p.y,
    dir: p.dir,
    k: p.k,
    ttl: dur,
    dur,
    ...extras,
  };
  effects.push(event);
  return event;
}
function hit(p, damage, push, options = {}) {
  const o = players[1 - p.i],
    power = o.guard ? Math.round(damage * 0.25) : damage;
  if (o.wake>0 || o.recover>0 || o.hp<=0) return false;
  if (o.cast?.intercept?.(o,p,options)) return false;
  const counter=!options.ultimate && !o.guard && (options.counter || Combat12.windup(o));
  if (counter) options={...options, startupCounter:!options.counter};
  const strength=registerHit(p,o,Math.min(o.hp,power),options);
  const contactX = o.x, direction = options.dir || Math.sign(o.x - p.x) || p.dir;
  o.hp = Math.max(0, o.hp - power);
  o.meter = Math.min(100, o.meter + power * 0.16);
  if (damage < 200 && !options.ultimate) p.meter = Math.min(100, p.meter + power * 0.1);
  o.recoil=1;
  o.force=direction*push*(o.guard ? .25 : 1);
  if (o.guard) {
    o.blockTime=Combat12.rules.guardStun;
  } else {
    o.blockTime=0;
    clearCommands(o);
    o.stun = options.normal ? (options.normal===3 ? .26 : .315) : .22;
    o.arc = o.dash = o.stepTime = o.remain = o.lock = 0;
    o.pending = false;
    o.volley = null;
    o.cast?.stop?.();
    o.cast = null;
    o.vy = Math.min(o.vy, 0);
    if (options.lift) {
      o.vy = o.y > 140 ? 305 : 570;
      o.stun = .35;
      o.recover = 0;
    }
    if (damage >= 180) {
      o.recover = o.stun = RECOVERY_TIME;
    }
    if (counter) {
      if (options.startupCounter && !o.recover) o.stun+=Combat12.rules.counterStun;
      p.counterTime=Combat12.rules.counterLabel;
    }
    o.stunSpan = o.stun;
  }
  effect(o.guard ? "block" : "hit", o, 0.32, {
    x: contactX, dir: direction,
    y: options.contactY ?? ground - o.y - 130,
    lane: options.lane ?? (options.normal ? (options.normal-2)*direction : 0),
    strength, normal:options.normal, lift:options.lift, point:options.point, ultimate:options.ultimate,
    damage: power, counter:!!counter,
    k: p.k,
  });
  tone(o.guard ? 700 : 175, 46, 0.14, "sawtooth");
  return !o.guard;
}
function ultimate(i) {
  for (const p of players) p.stepTime = 0;
  cutOwner = i;
  players[i].targetX = players[1-i].x;
  players[i].meter = 0;
  cutFrame = 0;
  change("cut");
  Cinema.start(players[i].k);
}
function resolve(now=performance.now()) {
  if (mode !== "cut") return;
  const p = players[cutOwner], o = players[1 - cutOwner];
  Combat[p.k].resolve(p, o, (o.x - p.x) * p.dir);
  if (practice) p.meter = 100;
  // Resolve the existing impact exactly once, including a pre-cut guard.
  change("fight");
  Combat12.start(now);
  animate(p, 64, 0.55);
  tone(195, 46, 0.19, "triangle");
  finish();
}
function finish() {
  if (time > 0 && players.every((p) => p.hp > 0)) return;
  if (practice) {
    for (let p of players) if (p.hp <= 0) p.hp = p.lagHP = 1000;
    return;
  }
  const delta = players[0].hp - players[1].hp;
  winner = delta === 0 ? -1 : delta > 0 ? 0 : 1;
  if (winner >= 0) score[winner]++;
  change("end");
  tone(155, 60, 0.6);
}
function decay(dt) {
  effects = effects.filter((e) => (e.ttl -= dt) > 0);
  for (const p of players) p.lagHP = Math.max(p.hp, p.lagHP - 640 * dt);
}
const RUN_SPEED = 430, STEP_TIME = 0.15, STEP_DISTANCE = 180;
const JUMP_SPEED = 916, LAND_TIME = 0.115, RECOVERY_TIME = 0.77, RISE_TIME = 0.32;
// A fast start eases into the regular run. Integrating this curve over the
// actual frame interval keeps the distance identical at different frame rates.
function stepOffset(progress) {
  return STEP_DISTANCE * progress * (1.6 - 0.6 * progress);
}
function advanceRunner(p, o, key, dt, free) {
  const move = free ? Number(held.has(key.right)) - Number(held.has(key.left)) : 0;
  const cancel = !free || p.y > 0 || taps.has(key.jump) || taps.has(key.hit) ||
    taps.has(key.skill1) || taps.has(key.skill2);
  if (cancel) p.stepTime = 0;
  else if (move && taps.has(key.step)) {
    p.stepTime = STEP_TIME;
    p.stepDir = move;
    globalThis.MotionFX?.skid(p, move);
    p.land = 0;
    tone(390, 125, 0.10);
  }
  const dir = p.stepTime ? p.stepDir : move;
  p.stride = dir && p.moveDir === dir ? p.stride + dt : 0;
  p.moveDir = dir;
  if (p.stepTime) {
    const from = 1 - p.stepTime / STEP_TIME;
    const slice = Math.min(dt, p.stepTime);
    p.stepTime = Math.max(0, p.stepTime - slice);
    if (p.stepTime < 1e-8) p.stepTime = 0;
    const distance = stepOffset(1 - p.stepTime / STEP_TIME) - stepOffset(from);
    // The common dash has no attack or pass-through hitbox. Calculus's
    // tangent skill (p.dash) keeps its own movement and damage rules.
    const gap = (o.x - p.x) * dir;
    const limit = dir > 0 ? 1180 - p.x : p.x - 100;
    const space = gap > 0 && o.y < 90 && !o.dash ? Math.min(limit, gap - 118) : limit;
    p.x += dir * Math.max(0, Math.min(space, distance));
    if (space <= distance) {
      p.stepTime = 0;
      return;
    }
    dt -= slice;
  }
  p.x += move * RUN_SPEED * dt;
}
function pointAt(n, age) {
  const frame = Math.floor(8 * SCATTER.times[n] / SCATTER.duration);
  const grip = palm(POINT_GRIP, frame);
  const u = clamp(age / .106);
  return { x:grip.x + age * SCATTER.speed,
    y:grip.y + (-SCATTER.heights[n] - grip.y) * (u*u*(3-2*u)) };
}
function startStatsSkill(p, n) {
  p.cd[n] = 5 + n;
  p.lock = n ? HIST.duration : SCATTER.duration;
  animate(p, 48 + 8*n, p.lock);
  if (n) {
    pillars.push({owner:p.i, x:p.x, dir:p.dir, age:0, fired:false});
    tone(220,760,.22);
  } else {
    p.volley = {next:0};
  }
}
function tickStats(dt) {
  // Expire only unreleased shots when the caster is interrupted.
  for (const p of players) {
    if (!p.volley) continue;
    const elapsed = SCATTER.duration - p.remain;
    let n = p.volley.next;
    while (n < 3 && elapsed + 1e-8 >= SCATTER.times[n]) {
      shots.push({owner:p.i, x:p.x, y:ground-p.y, dir:p.dir, n,
        age:elapsed - SCATTER.times[n] - dt});
      tone(640+100*n,1120+130*n,.084);
      n++;
    }
    if (n === 3) p.volley = null;
    else p.volley.next = n;
  }
  shots = shots.filter(s => {
    const o = players[1-s.owner];
    const from = pointAt(s.n, Math.max(0, s.age)).x;
    s.age = Math.max(0,s.age + dt);
    const point = pointAt(s.n, s.age);
    const distance = (o.x-s.x)*s.dir;
    const height = ground - o.y - (s.y + point.y);
    if (distance >= from-47 && distance <= point.x+47 && height >= -10 && height <= 246) {
      hit(players[s.owner],40,16,{dir:s.dir,contactY:s.y+point.y,lane:s.n-1,point:true});
      return false;
    }
    const x = s.x + point.x*s.dir;
    return x >= -48 && x <= W+48;
  });
  pillars = pillars.filter(h => {
    h.age += dt;
    const o = players[1-h.owner], d = (o.x-h.x)*h.dir;
    const col = Math.floor(d/HIST.width);
    if (!h.fired && h.age >= HIST.active && h.age <= HIST.end &&
        col >= 0 && col < 3 && o.y < HIST.heights[col]) {
      hit(players[h.owner],130,155,{dir:h.dir,lift:true});
      h.fired = true;
    }
    return h.age < HIST.duration;
  });
  fields = fields.filter(b => {
    b.age += dt;
    if (!b.fired && b.age + 1e-8 >= BINOMIAL.delay) {
      b.fired = true;
      const o = players[1-b.owner];
      const zone = 2 + Math.floor((o.x-b.x)/BINOMIAL.width + .5);
      const damage = BINOMIAL.damage[zone];
      if (damage) hit(players[b.owner],damage,72,{ultimate:true});
      tone(330,64,.28,"triangle");
    }
    return b.age < BINOMIAL.delay + .48;
  });
}
registerCombat("calculus", {
  normals:normalString([50,40,60], [258,272,302], [14,19,53], [141,155,142]),
  tones:[340,780],
  launcher:true,
  finisherCancel:(command,elapsed) => command==="skill1" && elapsed<.34,
  groundOnly:[true,false],
  cancelArc:true,
  skill(p, slot) {
    if (slot===0) {
      p.arc = .78;
      animate(p, 48, .78);
      p.cd[0] = 5;
      p.connected = false;
      p.vy = 0;
      tone(210, 880, .34);
    } else {
      p.dash = .22;
      animate(p, 56, .43);
      p.vy = p.arc ? (p.arc / .78 - .5) * 2100 : 0;
      p.arc = 0;
      p.connected = false;
      p.cd[1] = 6;
      tone(850, 140, .23);
    }
  },
  resolve(p, o, dist) {
    const pos = clamp(dist / 820);
    effect("integral", p, .68);
    if (dist >= 0 && dist <= 820 && o.y <= 4 * pos * (1 - pos) * 420 + 25)
      hit(p, 300, 98, {ultimate:true});
  },
});

registerCombat("statistics", {
  normals:normalString([45,35,65], [RULER_REACH,299,325], [17,19,182], [186,171,184], 18),
  tones:[530,1080],
  skill:startStatsSkill,
  tick:tickStats,
  resolve(p) {
    fields.push({owner:p.i, x:p.targetX, age:0, fired:false});
  },
});

function fightTick(dt) {
  const restricted=Combat12.moveOnly;
  if (restricted) Combat12.discard();
  if (!practice) time = Math.max(0, time - dt);
  decay(dt);
  world += dt;
  for (const p of players) {
    const key = controls[p.i],
      o = players[1 - p.i];
    ageCombat(p,dt);
    for (let a of ["remain", "lock", "stun", "land", "recover", "blockTime", "counterTime"])
      p[a] = Math.max(0, p[a] - dt);
    p.cd = p.cd.map((v) => Math.max(0, v - dt));
    if (!p.arc && !p.dash && !p.lock && !p.stun) p.dir = o.x >= p.x ? 1 : -1;
    p.guard =
      !restricted && held.has(key.guard) && !p.stun && !p.lock && !p.arc && !p.dash && !p.y;
    p.guardTime = p.guard ? p.guardTime + dt : 0;
  }
  resolveNormals();
  // Cast markers follow the same simulation clock as normals. Renderers
  // can seek or redraw any number of times without reapplying a skill.
  for (const p of players) {
    const cast = p.cast;
    if (!cast) continue;
    cast.tick?.(p, players[1-p.i], p.duration - p.remain);
    if (p.remain <= 1e-8 && p.cast === cast) {
      cast.stop?.();
      p.remain = p.lock = 0;
      p.cast = null;
    }
  }
  // Hitstop begins on the frame that connects. A queued command cannot
  // replace the contact pose until the stop is over.
  // Resolve a ready cut-in atomically before consuming either normal.
  if (!hitStop && !restricted) for (const p of players) {
    if (p.inputs[0]?.name==="ult" && p.meter>=100 && !p.stun && !p.blockTime && !p.lock && !p.dash && !p.arc) {
      p.wake=0;
      ultimate(p.i);
      return;
    }
  }
  if (!hitStop && !restricted) for (const p of players) {
    readCommand(p,dt);
    if (p.jumpBuffer>0) {
      if (!p.stun && !p.blockTime && !p.lock && !p.arc && !p.dash && !p.y && !p.guard) {
        taps.add(controls[p.i].jump);
        p.jumpBuffer=0;
      } else p.jumpBuffer=Math.max(0,p.jumpBuffer-dt);
    }
  }
  for (const p of players) {
    const o = players[1 - p.i],
      key = controls[p.i],
      wasAir = p.y > 0;
    const free = !p.stun && !p.blockTime && !p.guard && !p.lock && !p.dash && !p.arc;
    advanceRunner(p, o, key, dt, free);
    const profile = Combat[p.k];
    // The 550 ms return cel is visual only. Run, guard or jump may replace it.
    if (p.action===64 && p.remain && (p.moveDir || p.guard || taps.has(key.jump) || p.stepTime))
      p.remain=0;
    if (free && !restricted) {
      if (taps.has(key.jump) && !p.y) p.vy = JUMP_SPEED;
      if (taps.has(key.hit)) startNormal(p);
      else if (taps.has(key.skill1) && !p.cd[0]) profile.skill(p,0);
      else if (taps.has(key.skill2) && !p.cd[1]) profile.skill(p,1);
    } else if (!restricted && p.arc && profile.cancelArc && !p.guard && !p.stun && !p.lock &&
               !p.dash && !p.cd[1] && taps.has(key.skill2)) {
      profile.skill(p,1);
    }
    if (p.arc) {
      p.arc = Math.max(0, p.arc - dt);
      let u = 1 - p.arc / 0.78;
      p.y = 4 * u * (1 - u) * 228;
      p.x += p.dir * 660 * dt;
    } else if (p.dash) {
      p.dash = Math.max(0, p.dash - dt);
      p.x += p.dir * 1470 * dt;
      p.y += p.vy * dt;
      if (!p.dash) {
        p.lock = 0.21;
        p.vy = 0;
      }
    } else if (!p.cast?.airborne) {
      p.vy -= 1800 * dt;
      p.y += p.vy * dt;
    }
    if (p.y <= 0) {
      p.y = 0;
      if (wasAir) {
        effect("land", p, Combat12.rules.landingDust, {heavy:p.vy < -650});
        p.land = LAND_TIME;
      }
      p.vy = 0;
    }
    p.y = Math.min(330, p.y);
    if (
      (p.dash || p.arc) &&
      !p.connected &&
      Math.abs(p.x - o.x) < 182 &&
      Math.abs(p.y - o.y) < 165
    ) {
      hit(p, p.dash ? 140 : 120, 70);
      p.connected = true;
    }
    p.x = clamp(p.x, 100, 1180);
  }
  let [a, b] = players;
  if (
    Math.abs(a.x - b.x) < 118 &&
    Math.abs(a.y - b.y) < 90 &&
    !a.dash &&
    !b.dash
  ) {
    let mid = clamp((a.x + b.x) / 2, 159, 1121),
      side = a.x <= b.x ? 1 : -1;
    a.x = mid - 59 * side;
    b.x = mid + 59 * side;
  }
  for (const profile of Combat) profile.tick?.(dt);
  taps.clear();
  finish();
}
function cel(p) {
  if (mode === "end" && winner >= 0 && curtain > 0.22) {
    if (winner === p.i)
      return 72 + (Math.floor(((curtain - 0.22) * 4) / 0.55) % 4);
    return 44 + Math.min(3, Math.floor(((curtain - 0.22) * 4) / 0.45));
  }
  if (p.recover)
    return p.recover > RISE_TIME
      ? 44 + Math.min(3, Math.floor(((RECOVERY_TIME - p.recover) * 4) / (RECOVERY_TIME - RISE_TIME)))
      : 76 + Math.floor(((RISE_TIME - p.recover) * 4) / RISE_TIME);
  if (p.stun) return 40 + Math.min(3, Math.floor(4 * clamp(1-p.stun/p.stunSpan)));
  if (p.blockTime) return 31;
  if (p.remain && p.action===32) return chainCel(p.k,p.chain,Math.min(7,Math.floor(8*(1-p.remain/p.duration))));
  if (p.remain)
    return pose(p.k,p.action,Math.min(7, Math.floor(8 * (1 - p.remain / p.duration))));
  if (p.guard) return 28 + Math.min(3, Math.floor(p.guardTime * 15));
  if (p.y > 0) return 22 + Math.floor(clamp((930 - p.vy) / 1850, 0, 0.99) * 5);
  if (p.land) return 27;
  if (p.stepTime) return stepCel(p.stepDir!==p.dir,1-p.stepTime/STEP_TIME);
  if (p.moveDir) return 8 + (Math.floor(p.stride * 16) % 8);
  return 16 + (Math.floor(world * 8 + p.i * 2) % 6);
}
