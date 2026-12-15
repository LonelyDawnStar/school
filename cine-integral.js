// 정적분 · A travelling parabola, its Riemann sum, and a radial release.
// All geometry and timing are a pure function of normalized time, including camera shake.
(() => {
  "use strict";
  const pi = Math.PI,
    tau = 2 * pi,
    sin = Math.sin,
    cos = Math.cos;
  const unit = (t) => Math.max(0, Math.min(1, t));
  const smooth = (t) => {
    t = unit(t);
    return t * t * (3 - 2 * t);
  };
  const noise = (i) => {
    let n = sin(i * 373.134 + 40.419) * 18301.29;
    return n - Math.floor(n);
  };
  const alpha = (c, t) =>
    c +
    Math.round(unit(t) * 255)
      .toString(16)
      .padStart(2, "0");
  const ink = "#030929",
    cyan = "#02eafa",
    aqua = "#87ffff",
    white = "#ffffed",
    gold = "#ffcc46";
  window.ccIntegral = function ccIntegral(g, u) {
    u = unit(u);
    const s = (a, b) => smooth((u - a) / (b - a));
    const onset = unit((u - 0.72) / 0.28),
      wave = 1 - (1 - onset) ** 2;
    const flare = Math.exp(-Math.abs(u - 0.72) * (u < 0.72 ? 62 : 23));
    const pull = s(0.52, 0.715),
      surge = s(0.708, 0.848),
      charged = pull * (1 - surge);
    const comet = unit(0.013 + u * 2.04 - 0.03 * sin(u * tau * 2));
    const roll = -0.112 + 0.195 * s(0, 0.6) - 0.158 * surge - 0.095 * onset;
    const yaw = 0.444 - 0.876 * s(0.04, 0.7) + 0.52 * wave;
    const pitch =
      0.235 - 0.19 * s(0.1, 0.4) + 0.168 * s(0.42, 0.7) + 0.24 * wave;
    const a = cos(yaw),
      b = sin(yaw),
      c = cos(pitch),
      d = sin(pitch),
      e = cos(roll),
      f = sin(roll);
    const distance =
      1030 + 103 * s(0, 0.35) - 130 * pull + 248 * surge - 260 * onset;
    const focal = 1115;
    const cx =
      640 +
      109 * (1 - s(0, 0.24)) -
      85 * s(0.23, 0.51) +
      85 * s(0.51, 0.73) +
      flare * 21 * sin(328 * u);
    const cy =
      328 + 23 * s(0, 0.28) - 24 * pull + flare * 14 * sin(584 * u) + 22 * wave;
    // Orbit an upright mathematical plane, with the horizon and z-thickness in perspective.
    function view(x, h, z = 0) {
      const y = h - 192,
        xp = a * x + b * z,
        zp = a * z - b * x,
        yp = d * zp - c * y;
      const scale = focal / Math.max(18, distance - c * zp - d * y);
      return [cx + scale * (e * xp - f * yp), cy + scale * (f * xp + e * yp)];
    }
    function shape(arr, fill, stroke, lw = 1) {
      g.beginPath();
      g.moveTo(...arr[0]);
      for (let j = 1; j < arr.length; j++) g.lineTo(...arr[j]);
      if (fill) {
        g.closePath();
        g.fillStyle = fill;
        g.fill();
      }
      if (stroke) {
        g.lineWidth = lw;
        g.strokeStyle = stroke;
        g.stroke();
      }
    }
    function line(A, B, color, w = 1) {
      shape([A, B], null, color, w);
    }
    function gradient(A, B, pairs) {
      const q = g.createLinearGradient(...A, ...B);
      for (let [t, col] of pairs) q.addColorStop(t, col);
      return q;
    }
    function flareAt([x, y], r, color, t = 1, squish = 1) {
      if (t < 0.002 || r < 1) return;
      g.save();
      g.translate(x, y);
      g.scale(1, squish);
      const q = g.createRadialGradient(0, 0, 0, 0, 0, r);
      q.addColorStop(0, alpha(color, t));
      q.addColorStop(0.255, alpha(color, t * 0.485));
      q.addColorStop(1, alpha(color, 0));
      g.fillStyle = q;
      g.fillRect(-r, -r, 2 * r, 2 * r);
      g.restore();
    }
    function spark([x, y], r, col, rot = 0, flat = 0.77) {
      if (r < 0.1) return;
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.scale(1, flat);
      shape(
        [
          [0, -r],
          [0.082 * r, -0.09 * r],
          [r, 0],
          [0.08 * r, 0.09 * r],
          [0, r],
          [-0.08 * r, 0.09 * r],
          [-r, 0],
          [-0.08 * r, -0.09 * r],
        ],
        col,
      );
      g.restore();
    }
    function ring(r, thin, y0, col, start = 0, span = tau, tilt = 0) {
      const count = Math.ceil((80 * span) / tau);
      const points = [];
      for (let i = 0; i <= count; i++) {
        let t = start + (span * i) / count;
        points.push(view(r * cos(t), y0 + tilt * r * sin(t), r * sin(t)));
      }
      shape(points, null, col, thin);
    }
    const xPos = (t) => 960 * (t - 0.5),
      hAt = (t) => 1572 * t * (1 - t);
    const C = (t, z = 44, off = 0) => view(xPos(t), hAt(t) + off, z);
    const tip = C(comet),
      origin = view(0, 164, 46);
    function strip(from, to, z, thickness, off, col) {
      if (to <= from || thickness <= 0) return;
      let top = [],
        bottom = [];
      const N = Math.ceil((to - from) * 84) + 3;
      for (let i = 0; i <= N; i++) {
        let t = i / N,
          p = from + t * (to - from),
          w = thickness * Math.pow(sin(pi * t), 0.68);
        top.push(C(p, z, off + w));
        bottom.push(C(p, z, off - w));
      }
      shape(top.concat(bottom.reverse()), col);
    }
    g.save();
    g.lineJoin = "bevel";
    g.fillStyle = gradient(
      [640, 0],
      [640, 720],
      [
        [0, "#04052a"],
        [0.42, "#0a287c"],
        [0.72, "#1761b8"],
        [0.84, "#0b1873"],
        [1, "#030d37"],
      ],
    );
    g.fillRect(0, 0, 1280, 720);
    const bg = view(0, 50, -440);
    flareAt(bg, 880, "#02cbff", 0.44, 0.6);
    // Layered radial lines, anchored to the 3D vanishing point.
    for (let j = 0; j < 134; j++) {
      const t = tau * noise(j + 4) + roll,
        dx = cos(t),
        dy = sin(t) * 0.7;
      const len = 220 + 480 * noise(j * 9 + 47);
      const r = 1.2 + 18 * noise(j + 511) ** 4;
      let start = len + ((140 * u + 300 * wave + noise(j + 4) * 210) % 198);
      const center = j % 2 ? origin : bg;
      const point = (dist, offset) => [
        center[0] + dx * dist - dy * offset,
        center[1] + dy * dist + dx * offset,
      ];
      shape(
        [point(start, 0), point(1420, r), point(1420, -r)],
        j % 4 === 0 ? "#8dffff40" : j % 3 ? "#020c453d" : "#07133d82",
      );
    }
    // Distant sparks spiral around the grid.
    for (let j = 0; j < 118; j++) {
      const x = (noise(40 + j) - 0.5) * 2430,
        y = ((noise(j + 210) * 870 + u * 105) % 870) - 110,
        z = -780 + noise(j + 93) * 840;
      let p = view(x, y, z);
      if (j % 8 === 0)
        spark(p, 3 + 5 * (0.5 + 0.5 * sin(u * 12 + j)), aqua, -0.23);
      else
        ((g.fillStyle = j % 3 ? "#ebffffab" : "#68d9ff88"),
          g.fillRect(...p, 2, 2));
    }
    // A low midnight floor, projected lines converging at the horizon.
    const floor = gradient(
      [0, 370],
      [0, 720],
      [
        [0, "#06145533"],
        [0.45, "#041345c4"],
        [1, "#060628"],
      ],
    );
    shape(
      [
        view(-3800, 0, -2450),
        view(3800, 0, -2450),
        view(3800, 0, 1200),
        view(-3800, 0, 1200),
      ],
      floor,
    );
    for (let j = -19; j <= 19; j++) {
      let x = j * 91;
      line(
        view(x, 0, -1860),
        view(x, 0, 700),
        "#00ceff59",
        j % 4 === 0 ? 1.6 : 1,
      );
      let z = j * 91;
      if (z < 675)
        line(
          view(-1520, 0, z),
          view(1520, 0, z),
          "#31d5ff50",
          j % 4 === 0 ? 1.6 : 1,
        );
    }
    ring(487, 1.9, 1, "#2cdef6b5");
    ring(512, 1.2, 1, "#a0ffffa6");
    for (let j = 0; j < 12; j++)
      ring(
        503,
        j % 4 ? 3 : 7,
        1,
        j % 4 ? "#59efff86" : "#fcea88c4",
        (tau * j) / 12 + u * 1.7,
        0.27,
      );
    // Variable-width tick marks and ground illumination.
    const base = view(0, 0, 0);
    flareAt(base, 620, "#199efd", 0.54, 0.2);
    line(view(-1000, 0, 42), view(1000, 0, 42), "#0bf9ff88", 5);
    for (let j = -24; j <= 24; j++)
      line(
        view(j * 25, 0, 43),
        view(j * 25, 0, j % 4 ? 52 : 68),
        j % 4 ? aqua : white,
        j % 4 ? 1.15 : 2.25,
      );
    // Riemann prisms. Height is sampled at the middle of each interval.
    const N = 36;
    const bars = [];
    for (let j = 0; j < N; j++) {
      const t = (j + 0.5) / N,
        H = hAt(t);
      const delay = 0.026 + 0.46 * t - 0.015 * sin(t * tau * 2);
      const v = unit((u - delay) / 0.174);
      if (!v) continue;
      const nearest = unit((u - 0.741 - Math.abs(t - 0.5) * 0.151) / 0.26);
      const h = H * (1 - (1 - v) ** 3) * (1 - nearest * nearest * 0.45);
      let x = xPos(t),
        hw = 480 / N - 0.45;
      let lift = nearest ** 2 * (240 + noise(j + 43) * 300),
        depth = nearest ** 2 * (noise(j + 450) - 0.48) * 900;
      x *= 1 + nearest * nearest * 0.77;
      const peak = 1 - smooth((v - 0.42) / 0.58);
      const glint =
        Math.max(0, 1 - 8 * Math.abs(t - (u - 0.195) * 2.1)) + pull * 0.7;
      const L = x - hw,
        R = x + hw,
        F = depth + 35,
        B = depth - 35;
      bars.push({ x, j, t, v, L, R, F, B, h, lift, peak, depth, glint });
    }
    bars.sort((v, w) => (v.depth - w.depth) * a - (v.x - w.x) * b);
    for (let { x, j, t, v, L, R, F, B, h, lift, peak, glint } of bars) {
      const top = lift + h;
      const A = view(L, lift, F),
        D = view(L, top, F),
        E = view(R, top, F),
        G = view(R, lift, F);
      const D2 = view(L, top, B),
        E2 = view(R, top, B);
      const side = b * distance + x;
      const color = gradient(A, D, [
        [0, "#45ffff"],
        [0.045, "#00a2fe"],
        [0.28, "#1246c9"],
        [0.66, "#0278f2"],
        [0.966, "#16ebfa"],
        [1, "#d0ffff"],
      ]);
      // Front, edge, glint, and the separate luminous slab on the top.
      if (side > 0)
        shape([D2, view(L, lift, B), A, D], "#0a197e", "#038bcc", 1);
      else shape([E2, view(R, lift, B), G, E], "#0a38a3", "#29caf5", 1);
      shape([A, D, E, G], color, "#06195c", 1.9);
      line(A, D, "#2cebffcf", 1.5);
      if (j % 3 === 0) line(G, E, "#64fbffab", 1.4);
      const strength = unit(peak * 0.63 + glint * 0.42 + flare * 0.75);
      if (strength > 0.005) shape([A, D, E, G], alpha("#b9fffe", strength));
      const glow = smooth((v - 0.22) / 0.78);
      if (glow > 0.1) {
        const floors = 1 + Math.floor(h / 52);
        for (let layer = 1; layer < floors; layer++) {
          const yl = lift + layer * 52;
          line(view(L, yl, F), view(R, yl, F), "#66fafe59", 1.4);
        }
        const yp = lift + h * ((j * 0.03 + u * 2) % 1);
        line(
          view(L + 1, yp, F),
          view(R - 1, Math.min(top, yp + 11), F),
          "#e5ffff84",
          1.4,
        );
      }
      shape([D, E, E2, D2], peak > 0.2 ? "#fff6a1" : "#73fafe", "#e7ffff", 1.2);
      line(D, E, white, 2.9);
    }
    // The gold tracer and its long tapering blue wake stay on the same physical curve.
    const arcPulse = 1 - s(0.73, 0.906);
    if (arcPulse > 0.001) {
      g.save();
      g.globalAlpha *= arcPulse;
      strip(0, comet, 44, 20, 0, "#0ccaff45");
      strip(0, comet, 44, 10, 0, "#00ffff91");
      strip(0, comet, 44, 4.2 + pull * 3, 0, white);
      const curve = Array.from({ length: 80 }, (_, i) =>
        C((comet * i) / 79, 44),
      );
      shape(curve, null, "#fffeeb", 2.2);
      let trail = unit(0.53 - u) * 2;
      strip(
        Math.max(0, comet - 0.31),
        comet,
        55,
        20 * trail + 6,
        9,
        "#e9ffffb0",
      );
      strip(
        Math.max(0, comet - 0.36),
        comet,
        54,
        6 * trail + 2,
        20 + sin(u * 19) * 9,
        "#9cffff",
      );
      strip(Math.max(0, comet - 0.21), comet, 54, 2 * trail + 1, 34, "#fffceb");
      // Refracted counter arc after the tracer hits the right edge.
      if (u > 0.465) {
        let t = s(0.465, 0.71);
        strip(1 - t, 1, 22, 2.4, 42 * (1 - t), gold);
        for (let q of [t, 1 - t])
          spark(C(q, 43), 14 + 32 * sin(t * pi), white, roll);
      }
      const active = 1 - s(0.491, 0.6);
      if (active > 0) {
        for (let j = 0; j < 70; j++) {
          const life = (noise(j) * 0.6 + u * (1 + noise(j) * 0.7)) % 0.29;
          const t = comet - life;
          if (t < 0) continue;
          const y = (noise(j + 345) * 2 - 1) * life * 560;
          let pt = C(t, 55, y);
          const op = active * (1 - life / 0.29);
          if (j % 6) spark(pt, 6 * op, j % 2 ? gold : white, -0.44);
          else
            line(
              pt,
              C(Math.max(0, t - 0.015), 53, y + 4),
              alpha(white, op),
              1.8,
            );
        }
        flareAt(tip, 187, gold, active);
        flareAt(tip, 112, "#ffffbb", active, 0.42);
        spark(tip, 161 * active, gold, -0.22, 0.6);
        spark(tip, 110 * active, white, -0.22, 1.19);
        spark(tip, 57 * active, white, 1.03);
      }
      g.restore();
    }
    // Orbital charge and a short, hard-edged shockwave.
    let drawIn = s(0.43, 0.71),
      release = s(0.716, 0.99);
    if (drawIn > 0) {
      for (let j = 0; j < 3; j++) {
        const r = (1 - drawIn) * (440 + j * 94) + 32 + wave * (1080 + j * 230);
        const col = alpha(j === 1 ? gold : aqua, drawIn * (1 - release));
        const y0 = 162 + 27 * sin(u * 19 + j) * (1 - wave);
        ring(
          r,
          (2 + 6 * wave) * drawIn,
          y0,
          col,
          1 + j + u * 6,
          4.9,
          [-0.06, -0.47, 0.6][j],
        );
      }
      const scale = drawIn * (1 - wave);
      flareAt(origin, 300 + 310 * wave, aqua, 0.7 * scale, 0.86);
      spark(origin, 204 * scale, white, 0.3 - u * 0.54, 1);
      spark(origin, 115 * scale, gold, 0.53, 0.73);
    }
    if (u > 0.7) {
      const vis = s(0.7, 0.728) * (1 - s(0.884, 1.09));
      for (let j = 0; j < 94; j++) {
        const angle = tau * noise(j + 146);
        const vel = 0.45 + noise(j + 12) * 1.22;
        const dist = wave * (80 + 680 * vel);
        const X = cos(angle),
          Y = sin(angle) * 0.71;
        const offset = (r, y) => [
          origin[0] + X * r - Y * y,
          origin[1] + Y * r + X * y,
        ];
        let w = (j % 4 === 0 ? 7.1 : 2.7) * vis;
        const len = 30 + 138 * noise(j + 44) * vis;
        const tint = j % 8 === 0 ? gold : j % 3 === 0 ? white : cyan;
        shape(
          [
            offset(dist - len, 0),
            offset(dist, w),
            offset(dist + len * 0.34, 0),
            offset(dist, -w * 0.51),
          ],
          alpha(tint, 0.85 * vis),
        );
        if (j % 6 === 0)
          spark(offset(dist, 0), 22 * vis, tint, roll + angle, 1);
      }
      if (wave > 0) {
        g.save();
        g.translate(...origin);
        g.rotate(roll - 0.04);
        for (let i = 0; i < 3; i++) {
          let rad = wave * (926 + 152 * i);
          g.beginPath();
          g.ellipse(0, 0, rad, rad * 0.48, 0, 0, tau);
          g.strokeStyle = alpha(i === 1 ? gold : white, vis * (1 - i * 0.19));
          g.lineWidth = vis * (i === 0 ? 12 : 3.4);
          g.stroke();
        }
        g.restore();
      }
      flareAt(origin, 920, "#b0fcff", vis * 0.7, 0.4);
      flareAt(origin, 840, "#fff5ad", vis, 0.094);
      spark(origin, 1120 * vis, white, -0.087, 0.105);
      spark(origin, 407 * vis, white, -0.087, 0.96);
      g.fillStyle = alpha("#edffff", 0.74 * flare);
      g.fillRect(0, 0, 1280, 720);
    }
    // Near-field flecks crossing the lens during the pull-back.
    for (let j = 0; j < 36; j++) {
      const t = (noise(j + 347) + u * 0.35 + wave * 0.66) % 1;
      const x = 640 + Math.cos(j * 67.1) * (200 + t * 870),
        y = 359 + Math.sin(j * 67.1) * (142 + t * 518);
      let r = 1 + t * t * (j % 7 === 0 ? 33 : 12);
      g.save();
      g.translate(x, y);
      g.rotate(j + 4 * u + t * 12);
      shape(
        [
          [-r, 0],
          [r * 0.54, -r * 0.42],
          [r, r * 0.13],
          [-r * 0.08, r * 0.46],
        ],
        j % 4 ? "#96ffffbd" : "#ffdf71",
      );
      line([-r, 0], [r * 0.54, -r * 0.42], white, 1.1);
      g.restore();
    }
    g.restore();
  };
})();
