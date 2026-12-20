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
function badge(x, y, w, h, c, sl = 14, border = 5, stroke = ink) {
  poly(
    [
      [x + sl, y],
      [x + w, y],
      [x + w - sl, y + h],
      [x, y + h],
    ],
    c,
    border, stroke,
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
function tone(freq = 320, end = 90, len = 0.14, type = "triangle", delay = 0, gain = .09) {
  if (!sound || !ctx || ctx.state !== "running") return;
  const osc = ctx.createOscillator(),
    vol = ctx.createGain(),
    now = ctx.currentTime + delay;
  osc.type = type;
  osc.frequency.value = freq;
  osc.frequency.exponentialRampToValueAtTime(end, now + len);
  vol.gain.setValueAtTime(gain, now);
  vol.gain.exponentialRampToValueAtTime(0.0001, now + len);
  osc.connect(vol);
  vol.connect(ctx.destination);
  osc.start(now);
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
  if(globalThis.Tablet?.enabled && !["home","cpu","intro","fight","cut","encore","pause","end","result"].includes(m))m="home";
  if(Festival.settings?.enabled && ["help","gallery","demo"].includes(m))m="home";
  if (mode === "cut" || mode === "gallery") Cinema.stop();
  if (m!=="fight" && m!=="demo") players.forEach(clearCommands);
  mode = m;
  ArcadeAI.onChange(m);
  Pad.onChange(m);
  Festival.onChange(m);
  Pick.reset(m);
  const now = performance.now();
  Battle.onChange(m, now);
  stamp = m === "intro" ? now - Battle.introOffset : now;
  Combat12.onChange(m, stamp);
  held.clear();
  taps.clear();
  buttons = [];
  cursor = 0;
  if(m==="home" && typeof Title!=="undefined")Title.reset();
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
// origins independent of the MOTION display frame count.
const POINT_GRIP = [[232,143],[248,141],[292,151],[323,139],[309,147],[284,159],[275,201],[279,227]];
const SCALE = 0.88;
// Logical pixels. Gallery, trails, AI and collision all use the same limits.
const CALCULUS = {
  arcDistance:420, arcSeconds:.78, arcHeight:228, dashDistance:264, dashSeconds:.22,
  contact:155, width:680, height:420,
};
const SCATTER = {
  duration:.56, times:[.15,.245,.338], speed:980, heights:[141,161,127],
  // Each point goes one interval farther. Reach includes the target's half width.
  reach:[400,445,490], halfWidth:47,
};
const HIST = { duration: .53, rise: .09, active: .17, end: .32, width: 96, heights: [278,336,255] };
const BINOMIAL = { delay: .4, width: 160, damage: [120,210,300,210,120] };
function palm(points, frame) {
  const [u,v] = points[frame];
  return { x:(u-192)*SCALE, y:(v-368)*SCALE };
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
// Preserve the order used by gallery controls and demo URLs.
const sequences = [
  "idle", "run", "dashForward", "jump", "guard", "normal1",
  "hurt", "down", "skill1", "skill2", "ultimate", "victory",
  "rise", "normal2", "normal3", "dashBack", "tired",
];
// Intro follows the frame timestamp. The finish timer starts after hit stop.
const RoundTiming = Object.freeze({
  fightMs: 780, playMs: 1530,
  finishCue: .22, finishEnd: 1.68,
});
function prepareGraphics(demo=false) {
  const pair = players;
  const copies = selected.some(k=>Roster[k].id==="informatics") ? NewClass.candidates() : [];
  if (!demo) globalThis.ShowtimeAudio?.prepare(selected);
  const ready = MotionAssets.prepareRound(selected,copies);
  if (demo || !ready) return;
  // Warm the cut-in layers for an immediate ultimate. Give practice players
  // time to cycle subjects before downloading multi-megabyte movies.
  const actors = pair.filter(p=>!practice || Pad.present(p.i));
  for (const p of actors) Cinema.ready?.(p.k);
  const movies = () => {
    if (pair===players && ["intro","fight","pause"].includes(mode))
      actors.forEach(p=>Cinema.prepare?.(p.k));
  };
  ready.then(ok=>{
    if (!ok || pair!==players) return;
    if (practice && typeof setTimeout==="function") setTimeout(movies,RoundTiming.playMs+600);
    else movies();
  });
}
function startRound(demo=false) {
  time = practice || demo ? 60 : Festival.time;
  Battle.round(demo);
  clearImpact();
  globalThis.ShowtimeAudio?.stop();
  Combat12.reset();
  for (const profile of Combat) profile.reset?.();
  globalThis.MotionFX?.reset();
  effects = [];
  shots = [];
  pillars = [];
  fields = [];
  curtain = 0;
  const openingMeter=practice ? 100 : 25;
  players = selected.map((k, i) => ({
    k,
    i,
    x: i ? 975 : 305,
    y: 0,
    vy: 0,
    dir: i ? -1 : 1,
    hp: 1000,
    lagHP: 1000,
    meter: openingMeter,
    meterEarned: openingMeter,
    cd: [0, 0],
    lock: 0,
    stun: 0,
    stunSpan: .22,
    guard: false, guardingKey:false, justUntil:-1, rearm:0, sign:null, ultKO:false,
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
    inputs: [], jumpBuffer:0, stepBuffered:0, bufferDir:0, stepInStop:false,
    wake:0, chain:0, landed:false,
    recoil:0, force:0,
    combo:{hits:0,damage:0,ttl:0},
    land: 0,
    recover: 0,
  }));
  players.forEach(ScienceCombat.init);
  for(const p of players) Combat[p.k].init?.(p);
  prepareGraphics(demo);
  if (!demo) {
    change("intro");
    tone(250, 650, 0.33);
  }
}
function start(isPractice) {
  if(isPractice && Festival.settings?.enabled)return change("home");
  if(globalThis.Tablet?.enabled && (isPractice || !ArcadeAI.active))return change("cpu");
  practice = isPractice;
  Battle.start();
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
  if (kind==="showtime" && event.audio) globalThis.ShowtimeAudio?.play(event.k,event.audio);
  return event;
}
// Charge only what fits in the visible bar. Overflow, a full bar and a
// performance never spend the remaining budget. Keep sub-percent accuracy.
function gainMeter(p,amount) {
  if (Battle.ultState(p)!=="charging") return;
  const credit=Math.min(amount,100-p.meter,Battle.meterBudget-p.meterEarned);
  if (credit<=0) return;
  p.meter=Math.round((p.meter+credit)*1000)/1000;
  p.meterEarned=Math.round((p.meterEarned+credit)*1000)/1000;
  if (p.meter >= 100) Battle.charged(p);
}
function hit(p, damage, push, options = {}) {
  const o = players[1 - p.i];
  if (o.wake>0 || o.recover>0 || o.hp<=0) return false;
  if (o.cast?.intercept?.(o,p,options)) return false;
  const perfect = Battle.perfect(o);
  const guarded = perfect ? 0 : o.guard ? Math.round(damage * 0.25) : damage;
  const power = ScienceCombat.power(p,o,guarded,options,perfect);
  // Armor resists control only. Damage, meter, contact effects and KO still resolve.
  const armored=ScienceCombat.armored(o) && power<o.hp;
  const counter=!options.ultimate && !o.guard && (options.counter || (!armored && Combat12.windup(o)));
  if (counter) options={...options, startupCounter:!options.counter};
  if (armored) options={...options, armored};
  const strength=registerHit(p,o,Math.min(o.hp,power),options);
  Battle.contact(p,o,Math.min(o.hp,power),options,perfect);
  if(perfect && o.coins!=null)HeritageCombat.earn(o);
  if(p.show)HeritageCombat.credit(p,Math.min(o.hp,power));
  const air = o.y>0 || p.y>0;
  const contactX = o.x, direction = options.dir || Math.sign(o.x - p.x) || p.dir;
  o.hp = Math.max(0, o.hp - power);
  gainMeter(o,power * 0.16);
  if (damage < 200 && !options.ultimate) gainMeter(p,power * 0.095);
  o.recoil=perfect || armored?0:1;
  o.force=armored?0:direction*push*(o.guard ? .25 : 1);
  if (o.guard) {
    o.blockTime=Combat12.rules.guardStun;
  } else if (!armored) {
    o.blockTime=0;
    clearCommands(o);
    o.stun = options.normal ? (Combat[p.k].normalStun?.[options.normal-1] ?? (options.normal===3 ? .26 : .315)) : .22;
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
    if (damage >= 180 || options.knockdown) {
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
    impactKind:p.lastContact, strength, normal:options.normal, lift:options.lift, point:options.point, ultimate:options.ultimate,
    damage: power, counter:!!counter, perfect, air,
    scienceSource:options.scienceSource, scienceImpact:options.scienceImpact,
    k: p.k,
  });
  if(!perfect)tone(o.guard ? 700 : 175, 46, 0.14, "sawtooth");
  return !o.guard;
}
function ultimate(i) {
  if (!Battle.cast(i)) return;
  for (const p of players) p.stepTime = 0;
  cutOwner = i;
  players[i].targetX = players[1-i].x;
  Combat[players[i].k].prepare?.(players[i]);
  players[i].meter = 0;
  cutFrame = 0;
  change("cut");
  Cinema.start(players[i].k);
}
function resolve(now=performance.now()) {
  if (mode !== "cut") return;
  const p = players[cutOwner], o = players[1 - cutOwner];
  Combat[p.k].resolve(p, o, (o.x - p.x) * p.dir);
  if (practice && !p.show) p.meter = 100;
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
  Battle.end();
  change("end");
  tone(155, 60, 0.6);
}
function decay(dt) {
  effects = effects.filter((e) => (e.ttl -= dt) > 0);
  for (const p of players) HitFeel.trail(p,dt);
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
  if(typeof HeritageCombat!=="undefined" && (HeritageCombat.zones.length || p.slide))HeritageCombat.slide(p,move,dt,free);
  const cancel = !free || p.y > 0 || taps.has(key.jump) || taps.has(key.hit) ||
    taps.has(key.skill1) || taps.has(key.skill2);
  if (cancel) p.stepTime = 0;
  else if (!p.stepTime && taps.has(key.step)) {
    p.stepTime = STEP_TIME;
    // A neutral button dash follows the fighter. A directional dash
    // and the existing double-tap share the same curve and collision.
    p.stepDir = move || p.bufferDir || p.dir;
    globalThis.MotionFX?.skid(p, p.stepDir);
    p.land = 0;
    tone(390, 125, 0.10);
  }
  const dir = p.stepTime ? p.stepDir : move;
  if(!dir && p.moveDir && Roster[p.k].pack.heritage) p.brakedAt=world;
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
  p.x += move * RUN_SPEED * ScienceCombat.speed(p) * dt;
}
function pointOrigin(n) {
  const frame = Math.floor(8 * SCATTER.times[n] / SCATTER.duration);
  return palm(POINT_GRIP, frame);
}
function pointLifetime(n) {
  return (SCATTER.reach[n] - SCATTER.halfWidth - pointOrigin(n).x) / SCATTER.speed;
}
function pointAt(n, age) {
  const grip = pointOrigin(n);
  const u = clamp(age / .106);
  return { x:Math.min(grip.x + age * SCATTER.speed, SCATTER.reach[n] - SCATTER.halfWidth),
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
    if (distance >= from-SCATTER.halfWidth && distance <= point.x+SCATTER.halfWidth &&
        height >= -10 && height <= 246) {
      hit(players[s.owner],40,16,{dir:s.dir,contactY:s.y+point.y,lane:s.n-1,point:true});
      return false;
    }
    const x = s.x + point.x*s.dir;
    return point.x + SCATTER.halfWidth < SCATTER.reach[s.n] && x >= -48 && x <= W+48;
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
  mobility:["skill1","skill2"],
  normals:normalString([50,40,50], [220,232,257], [14,19,53], [141,155,142]),
  tones:[340,780],
  launcher:true, launcherRecovery:.30,
  finisherCancel:(command,elapsed) => command==="skill1" && elapsed<.34,
  groundOnly:[true,false],
  cancelArc:true,
  skill(p, slot) {
    if (slot===0) {
      p.arc = CALCULUS.arcSeconds;
      animate(p, 48, p.arc);
      p.cd[0] = 5;
      p.connected = false;
      p.vy = 0;
      tone(210, 880, .34);
    } else {
      p.dash = CALCULUS.dashSeconds;
      animate(p, 56, .43);
      p.vy = p.arc ? (p.arc / CALCULUS.arcSeconds - .5) * 2100 : 0;
      p.arc = 0;
      p.connected = false;
      p.cd[1] = 6;
      tone(850, 140, .23);
    }
  },
  resolve(p, o, dist) {
    const pos = clamp(dist / CALCULUS.width);
    effect("integral", p, .68, {k:subjectIndex("calculus")});
    if (dist >= 0 && dist <= CALCULUS.width && o.y <= 4 * pos * (1 - pos) * CALCULUS.height + 25)
      hit(p, 300, 98, {ultimate:true});
  },
});

registerCombat("statistics", {
  normals:normalString([40,32,60], [265,279,305], [17,19,182], [186,171,184], 18),
  tones:[530,1080],
  skill:startStatsSkill,
  tick:tickStats,
  resolve(p) {
    fields.push({owner:p.i, k:subjectIndex("statistics"), x:p.targetX, age:0, fired:false});
  },
});

function fightTick(dt) {
  Battle.tick(dt);
  const skillsLocked = Combat12.skillsLocked;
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
    ScienceCombat.age(p,dt);
    if (!p.arc && !p.dash && !p.lock && !p.stun) p.dir = o.x >= p.x ? 1 : -1;
    p.guard =
      held.has(key.guard) && !p.stun && !p.lock && !p.arc && !p.dash && !p.y;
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
  if (!hitStop && !skillsLocked) for (const p of players) {
    if (p.inputs[0]?.name==="ult" && Battle.ultState(p)==="ready" && !p.stun && !p.blockTime && !p.lock && !p.dash && !p.arc) {
      p.wake=0;
      ultimate(p.i);
      return;
    }
  }
  if (!hitStop) for (const p of players) {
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
    advanceRunner(p, o, key, dt, free && !ScienceCombat.rooted(p));
    const profile = Combat[p.k];
    // Exit visual-only recovery immediately when locomotion resumes.
    if (p.action===64 && p.remain &&
        (p.moveDir || p.guard || taps.has(key.jump) || p.stepTime))
      p.remain=0;
    if (free) {
      if (taps.has(key.jump) && !p.y) p.vy = JUMP_SPEED;
      if (taps.has(key.hit)) startNormal(p);
      else if (!skillsLocked && taps.has(key.skill1) && !p.cd[0]) profile.skill(p,0);
      else if (!skillsLocked && taps.has(key.skill2) && !p.cd[1]) profile.skill(p,1);
    } else if (!skillsLocked && p.arc && profile.cancelArc && !p.guard && !p.stun && !p.lock &&
               !p.dash && !p.cd[1] && taps.has(key.skill2)) {
      profile.skill(p,1);
    }
    // Include the last partial step in collision without moving beyond the trail.
    const sweeping=p.arc>0, thrusting=p.dash>0;
    if (sweeping) {
      const step = Math.min(dt,p.arc);
      p.arc = Math.max(0, p.arc - dt);
      const u = 1 - p.arc / CALCULUS.arcSeconds;
      p.y = 4 * u * (1 - u) * CALCULUS.arcHeight;
      p.x += p.dir * CALCULUS.arcDistance * step / CALCULUS.arcSeconds;
    } else if (thrusting) {
      const step = Math.min(dt,p.dash);
      p.dash = Math.max(0, p.dash - dt);
      p.x += p.dir * CALCULUS.dashDistance * step / CALCULUS.dashSeconds;
      p.y += p.vy * step;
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
      (thrusting || sweeping) &&
      !p.connected &&
      Math.abs(p.x - o.x) <= CALCULUS.contact + 1e-8 &&
      Math.abs(p.y - o.y) < 165
    ) {
      hit(p, thrusting ? 140 : 120, 70);
      p.connected = true;
    }
    p.x = clamp(p.x, 100, 1180);
  }
  let [a, b] = players;
  if (
    Math.abs(a.x - b.x) < 118 &&
    Math.abs(a.y - b.y) < 90 &&
    !a.dash && !a.cast?.crossing &&
    !b.dash && !b.cast?.crossing
  ) {
    let mid = clamp((a.x + b.x) / 2, 159, 1121),
      side = a.x <= b.x ? 1 : -1;
    a.x = mid - 59 * side;
    b.x = mid + 59 * side;
  }
  for (const profile of Combat) profile.tick?.(dt);
  for (const p of players) HitFeel.refresh(p,dt);
  taps.clear();
  if(mode!=="encore")finish();
}
