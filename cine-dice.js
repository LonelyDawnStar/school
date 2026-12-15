// Binomial finale. A normalized timeline makes every sample reproducible, including seeks.
(() => {
  "use strict";
  const { sin: S, cos: C, PI, abs, max, min, exp, pow, sqrt } = Math,
    T = PI * 2;
  const ink = "#170d31",
    cream = "#fff9e2",
    gold = "#ffcb5b",
    peach = "#fff1b5",
    pink = "#ff32bc";
  const sat = (t) => min(1, max(0, t)),
    unit = (v, a, b) => sat((v - a) / (b - a)),
    sm = (x) => x * x * (3 - 2 * x);
  const ease = (v, a, b) => sm(unit(v, a, b)),
    mix = (a, b, t) => a + (b - a) * t;
  const fract = (t) => t - Math.floor(t),
    r = (i) => fract(S(i * 537.13 + 56.5) * 7521.19);
  const poly = (g, p, c, line, w = 1) => {
    g.beginPath();
    g.moveTo(...p[0]);
    for (let i = 1; i < p.length; i++) g.lineTo(...p[i]);
    g.closePath();
    if (c) {
      g.fillStyle = c;
      g.fill();
    }
    if (line) {
      g.strokeStyle = line;
      g.lineWidth = w;
      g.stroke();
    }
  };
  function stroke(g, x, y, a, b, c, w = 1) {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(a, b);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  }
  function arc(g, x, y, r, c, w = 1, a = 0, b = T, ry = r) {
    if (r <= 0 || ry <= 0) return;
    g.beginPath();
    g.ellipse(x, y, r, ry, 0, a, b);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  }
  function star(g, x, y, a, b, c, angle = 0) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    poly(
      g,
      [
        [0, -b],
        [a * 0.115, -b * 0.135],
        [a, 0],
        [a * 0.115, b * 0.135],
        [0, b],
        [-a * 0.115, b * 0.135],
        [-a, 0],
        [-a * 0.115, -b * 0.135],
      ],
      c,
    );
    g.restore();
  }
  function fog(g, x, y, rad, clr) {
    if (rad <= 0) return;
    const fill = g.createRadialGradient(x, y, 0, x, y, rad);
    fill.addColorStop(0, clr);
    fill.addColorStop(1, clr.slice(0, 7) + "00");
    g.fillStyle = fill;
    g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
  }
  // Unit cubes have six clipped faces, twelve bevel strips, and eight corner facets.
  const pips = [
    null,
    [[0, 0]],
    [
      [-1, -1],
      [1, 1],
    ],
    [
      [-1, -1],
      [0, 0],
      [1, 1],
    ],
    [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ],
    [
      [-1, -1],
      [-1, 1],
      [0, 0],
      [1, 1],
      [1, -1],
    ],
    [
      [-1, -1],
      [-1, 0],
      [-1, 1],
      [1, -1],
      [1, 0],
      [1, 1],
    ],
  ];
  const sides = [
      [-1, 1],
      [-1, -1],
      [1, -1],
      [1, 1],
    ],
    A = 0.421,
    B = 0.5;
  const bodies = [],
    trim = [],
    corner = [];
  for (let d = 0; d < 3; d++) {
    const i = (d + 1) % 3,
      j = (d + 2) % 3;
    const vertex = (x, y, z) => {
      const p = [];
      p[d] = z;
      p[i] = x;
      p[j] = y;
      return p;
    };
    for (const s of [-1, 1]) {
      const v = (x, y) => vertex(x, y, s * B);
      bodies.push({
        ps: sides.map(([a, b]) => v(a * A, b * A)),
        v,
        n: vertex(0, 0, s),
        num: [
          [4, 3],
          [5, 2],
          [6, 1],
        ][d][+(s > 0)],
      });
    }
    for (const [a, b] of sides) {
      trim.push({
        ps: [
          vertex(a * B, b * A, -A),
          vertex(a * A, b * B, -A),
          vertex(a * A, b * B, A),
          vertex(a * B, b * A, A),
        ],
        n: vertex(a, b, 0),
      });
    }
  }
  for (const [a, b] of sides)
    for (const c of [-1, 1])
      corner.push({
        ps: [
          [a * B, b * A, c * A],
          [a * A, b * B, c * A],
          [a * A, b * A, c * B],
        ],
        n: [a, b, c],
      });
  const model = [...corner, ...trim, ...bodies];
  const sphere = (n) =>
    Array.from({ length: n }, (_, i) => [C((T * i) / n), S((T * i) / n)]);
  const circles = {
    9: sphere(9),
    11: sphere(11),
    14: sphere(14),
    28: sphere(28),
  };
  function hull(points) {
    const pts = points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    function chain(p) {
      const out = [];
      for (const t of p) {
        while (out.length >= 2) {
          const n = out.length,
            a = out[n - 2],
            b = out[n - 1];
          if ((b[0] - a[0]) * (t[1] - a[1]) > (t[0] - a[0]) * (b[1] - a[1]))
            break;
          out.pop();
        }
        out.push(t);
      }
      out.pop();
      return out;
    }
    return chain(pts).concat(chain(pts.reverse()));
  }
  // Project all facets and the circular pip inlays with the same rotation + perspective.
  function die(g, x, y, size, rx = 0, ry = 0, rz = 0) {
    if (size < 0.6) return;
    const ax = C(rx),
      bx = S(rx),
      ay = C(ry),
      by = S(ry),
      az = C(rz),
      bz = S(rz);
    const rot = ([i, j, k]) => {
      const yy = j * ax - k * bx,
        zz = j * bx + k * ax,
        xx = i * ay + zz * by;
      return [az * xx - bz * yy, bz * xx + az * yy, zz * ay - i * by];
    };
    const project = (p) => {
      const [xx, yy, zz] = rot(p),
        f = 4.4 / (4.4 - zz);
      return [xx * f, yy * f];
    };
    const lw = 0.012 + 1.25 / size;
    g.save();
    g.translate(x, y);
    g.scale(size, size);
    g.lineCap = "round";
    g.lineJoin = "round";
    const panels = [],
      outline = [];
    for (const el of model) {
      const [i, j, k] = rot(el.n),
        len = sqrt(i * i + j * j + k * k);
      if (
        4.4 * k <=
        el.n[0] * el.ps[0][0] + el.n[1] * el.ps[0][1] + el.n[2] * el.ps[0][2]
      )
        continue;
      const coords = el.ps.map(project),
        a = (-0.38 * i - 0.78 * j + 0.54 * k) / len;
      panels.push({ el, coords, a, k, j, i });
      outline.push(...coords);
    }
    poly(g, hull(outline), ink, ink, lw * 2.4);
    for (const { el, coords, a, k, j, i } of panels) {
      let fill;
      if (!el.num)
        fill =
          a > 0.63
            ? "#fff9e1"
            : a > 0.35
              ? "#ffe590"
              : a > 0.12
                ? "#ffbe5d"
                : a > -0.38
                  ? "#c26bab"
                  : "#7d377b";
      else
        fill =
          a > 0.52
            ? "#fffcef"
            : a > 0.15
              ? "#ffeccf"
              : a > -0.17
                ? "#e9bdde"
                : a > -0.52
                  ? "#cc86ca"
                  : "#9b58ac";
      poly(g, coords, fill, ink, lw * 0.75);
      if (!el.num) continue;
      const face = (x, y) => project(el.v(x, y));
      if (size > 92) {
        const q = 0.398;
        poly(
          g,
          [face(-q, -q), face(q, -q), face(q, q), face(-q, q)],
          null,
          a > 0.2 ? "#bd712b83" : "#ffebc6a6",
          0.004,
        );
        for (const [sx, sy] of sides) {
          const t = 0.366;
          poly(
            g,
            [
              face(sx * t, sy * t),
              face(sx * (t - 0.096), sy * t),
              face(sx * t, sy * (t - 0.096)),
            ],
            a > 0.2 ? "#d89339" : "#ffda8e",
          );
        }
      }
      const count = el.num;
      for (const [dx, dy] of pips[count]) {
        const pr = count === 1 ? 0.175 : count === 6 ? 0.074 : 0.084;
        const ellipse = (radius, ox = 0, oy = 0, n = size > 120 ? 28 : 11) => {
          return circles[n].map(([a, b]) =>
            face(dx * 0.237 + ox + radius * a, dy * 0.237 + oy + radius * b),
          );
        };
        if (count === 1) {
          poly(g, ellipse(pr * 1.25), gold, ink, lw * 0.6);
          poly(g, ellipse(pr), "#da1376", ink, lw * 0.8);
          poly(
            g,
            [
              [0, -0.15],
              [0.032, -0.032],
              [0.135, 0],
              [0.032, 0.032],
              [0, 0.15],
              [-0.032, 0.032],
              [-0.135, 0],
              [-0.032, -0.032],
            ].map((p) => face(...p)),
            cream,
          );
        } else {
          poly(g, ellipse(pr), ink, a > 0.2 ? "#dc8b67" : "#ffeaca", 0.006);
          if (size > 100) {
            poly(g, ellipse(pr * 0.66, 0, pr * 0.17, 14), "#482553");
            poly(g, ellipse(pr * 0.2, -pr * 0.29, pr * 0.35, 9), "#ffe4ec");
          }
        }
      }
    }
    g.restore();
  }
  function space(g, u) {
    const wash = exp(-abs(u - 0.72) * 18);
    const b = g.createLinearGradient(0, 0, 0, 720);
    b.addColorStop(0, "#130b32");
    b.addColorStop(0.36, "#410f66");
    b.addColorStop(0.72, "#9d186d");
    b.addColorStop(1, "#150929");
    g.fillStyle = b;
    g.fillRect(-35, -35, 1350, 790);
    const horizon = 446 + 80 * ease(u, 0.35, 0.72);
    fog(g, 640, horizon - 130, 680, "#e6259789");
    g.save();
    g.globalAlpha = 0.43;
    for (let i = 0; i < 78; i++) {
      const a = r(i) * T + 0.18 * u,
        L = 240 + 560 * fract(r(i + 221) + u * (0.17 + r(i + 111) * 0.64));
      const x = 640 + L * C(a),
        y = 325 + L * S(a),
        v = 18 + r(i + 367) * 200,
        w = 0.4 + 5 * r(i + 88);
      poly(
        g,
        [
          [x, y],
          [x + v * C(a) - w * S(a), y + v * S(a) + w * C(a)],
          [x + v * C(a), y + v * S(a)],
        ],
        i % 8 === 0 ? "#ffbef2" : i % 2 ? "#982bb0" : "#291048",
      );
    }
    g.restore();
    for (let i = 0; i < 89; i++) {
      const x = fract(r(16 + i) + 0.045 * u) * 1400 - 60,
        y = fract(r(i + 190) + u * (0.05 + 0.28 * r(i + 64))) * 800 - 40;
      const s = 1 + 2 * r(i) + 2 * (0.5 + 0.5 * C(i + u * 11));
      if (i % 5 === 0) star(g, x, y, s * 1.4, s * 2, peach, 0.23);
      else {
        g.fillStyle = i % 2 ? "#ffa2dbaa" : "#ffd48bd6";
        g.fillRect(x, y, s * 0.72, s * 0.72);
      }
    }
    const floor = g.createLinearGradient(0, horizon, 0, 730);
    floor.addColorStop(0, "#ff81f0");
    floor.addColorStop(0.025, "#ce258f");
    floor.addColorStop(0.31, "#491152");
    floor.addColorStop(1, "#120c28");
    g.fillStyle = floor;
    g.fillRect(-40, horizon, 1360, 250 + (530 - horizon));
    for (let i = -19; i < 20; i++)
      stroke(g, 640 + i * 43, horizon, 640 + i * 268, 765, "#fc68ed56", 1.6);
    for (let i = 0; i < 10; i++) {
      const f = fract(i * 0.1 + u * 0.48),
        y = horizon + f * f * 260;
      stroke(g, -35, y, 1315, y, "#ffc0eb66", 0.6 + f * 1.4);
    }
    if (wash > 0.01) {
      g.save();
      g.globalAlpha = wash * 0.81;
      const blast = g.createLinearGradient(0, 175, 0, 700);
      blast.addColorStop(0, "#ffd6ab00");
      blast.addColorStop(0.83, "#fff3ba");
      blast.addColorStop(1, "#ee428f36");
      g.fillStyle = blast;
      g.fillRect(-35, 175, 1350, 590);
      g.restore();
    }
  }
  function orbit(g, x, y, u, rad, alpha) {
    if (alpha <= 0) return;
    g.save();
    g.translate(x, y);
    g.globalAlpha *= alpha;
    g.rotate(0.34 - u * 1.8);
    arc(g, 0, 0, rad, peach, 2);
    arc(g, 0, 0, rad * 0.938, "#ff82e3", 1.2);
    for (let i = 0; i < 60; i++) {
      const a = (T * i) / 60;
      if (i % 5 === 0) {
        star(g, C(a) * rad, S(a) * rad, 10, 21, peach, a + PI * 0.5);
        arc(g, 0, 0, rad * 1.075, gold, 3, a + 0.045, a + 0.43);
      } else
        stroke(
          g,
          rad * 1.02 * C(a),
          rad * 1.02 * S(a),
          rad * 1.04 * C(a),
          rad * 1.04 * S(a),
          gold,
          1.3,
        );
    }
    g.rotate(4 * u);
    for (let i = 0; i < 3; i++) {
      const a = 0.6 + (T * i) / 3;
      const p = [a, a + T / 3, a + (T * 2) / 3].map((t) => [
        C(t) * rad * 0.94,
        S(t) * rad * 0.94,
      ]);
      if (i === 0) poly(g, p, null, "#ffe1b2b7", 2.2);
      star(g, ...p[0], 20, 32, cream, u * 2);
    }
    g.restore();
  }
  function burst(g, x, y, radius, life, seeds, c) {
    g.save();
    g.translate(x, y);
    g.globalAlpha *= 1 - ease(life, 0.12, 1);
    for (let i = 0; i < seeds; i++) {
      const a = T * r(i + 132),
        s = radius * (0.28 + 0.72 * r(11 + i)) * (1 - (1 - life) ** 3),
        len = 3 + radius * (0.1 + 0.2 * r(i)) * (1 - life);
      const w = (3 + radius * r(i + 19) * 0.014) * (1 - life * 0.85);
      const end = s + len;
      poly(
        g,
        [
          [s * C(a), s * S(a)],
          [(end - w) * C(a) + w * S(a), (end - w) * S(a) - w * C(a)],
          [end * C(a), end * S(a)],
          [
            (end - len * 0.3) * C(a) - w * S(a),
            (end - len * 0.3) * S(a) + w * C(a),
          ],
        ],
        i % 3 === 0 ? cream : c,
      );
    }
    g.restore();
  }
  function hero(g, u, lead) {
    if (u > 0.322) return;
    const rise = ease(u, 0, 0.137),
      ret = ease(u, 0.137, 0.303);
    const x = lead ? lead.x : 640 + 101 * S(u * 19) * (1 - ret),
      y = lead ? lead.y : 371 - 18 * rise - 108 * ret - 48 * S(PI * rise);
    const size = lead ? lead.size : 182 + 189 * rise - 345 * ret;
    const t = lead ? lead.spin : 1 - (1 - unit(u, 0, 0.33)) ** 1.7;
    orbit(
      g,
      x,
      y,
      u,
      (lead ? lead.radius : 175) + 165 * rise + 420 * ret,
      1 - ease(u, 0.17, 0.32),
    );
    fog(g, x, y, size * 0.96, "#ff73e1e0");
    g.save();
    g.translate(x, y);
    g.rotate(-0.38 + u);
    arc(g, 0, 0, 0.85 * size, peach, 5, 0.49, 3.76, size * 0.43);
    arc(g, 0, 0, 0.94 * size, "#fb4eaf", 2, 1.39, 4.47, size * 0.5);
    g.restore();
    die(
      g,
      x,
      y,
      size,
      -0.55 + T * (t - 0.66),
      -0.51 - 1.35 * T * (t - 0.66),
      -0.25 + 0.76 * T * (t - 0.66),
    );
    star(
      g,
      x - size * 0.57,
      y - size * 0.37,
      25 + 50 * rise,
      54 + 42 * rise,
      cream,
      t,
    );
  }
  const counts = [1, 4, 6, 4, 1],
    floorY = 598;
  function land(g, x, y, u, j) {
    const a = unit(u, 0.71, 1);
    g.save();
    g.translate(x, y);
    if (a > 0) {
      const wave = 1 - (1 - a) ** 3;
      const f = 1 - ease(a, 0.1, 1);
      g.globalAlpha = f;
      arc(g, 0, 1, 188 * wave, peach, 4 * (1 - a), 0, T, 44 * wave);
      arc(g, 0, 1, 258 * wave, "#ff5cbb", 7 * (1 - a), 0, T, 53 * wave);
      for (let i = 0; i < 18; i++) {
        const q = i + 26 * j,
          sign = i % 2 ? -1 : 1;
        const th = PI / 2 + r(q) * 1.22,
          dist = (0.57 + 0.43 * r(q + 130)) * 294 * wave;
        const xx = sign * dist * C(th),
          yy = -dist * S(th) + 117 * a * a;
        const h = (21 + r(q + 372) * 45) * (1 - a),
          w = 3 + 6 * r(q + 122);
        poly(
          g,
          [
            [xx, yy],
            [xx - sign * w, yy + h * 0.46],
            [xx + sign * h * C(th), yy + h],
            [xx + sign * w, yy + h * 0.39],
          ],
          i % 2 ? peach : pink,
        );
      }
      g.globalAlpha = 1;
    }
    const energy = unit(u, 0.52, 0.71) * (0.47 + (1 - a) ** 3);
    g.globalAlpha = sat(energy);
    arc(g, 0, 0, 97, "#ff73dc", 6, 0, T, 20);
    arc(g, 0, 0, 83, peach, 2, 0, T, 17);
    fog(g, 0, -18, 128, "#ffd061ca");
    g.restore();
  }
  function finale(g, u) {
    const drop = unit(u, 0.53, 0.71),
      slam = drop ** 2.85,
      apex = 1 - (1 - unit(u, 0.271, 0.54)) ** 2.24;
    const entry = ease(u, 0.27, 0.343),
      after = max(0, u - 0.71);
    const scatter = [];
    for (let j = 0; j < 5; j++) {
      const targetX = 640 + (j - 2) * 237;
      land(g, targetX, floorY, u, j);
      for (let h = counts[j] - 1; h >= 0; h--) {
        const n = j * 8 + h,
          dx = targetX - 640,
          fall = entry * (1 - slam),
          height = 85 * h;
        const t = apex;
        const fallDistance = 242 - 35 * h;
        const y0 =
          mix(245, floorY - 42 - height - fallDistance, t) +
          fallDistance * slam;
        const angle = r(n + 6) * T,
          slide = S(t * PI);
        const x =
          mix(640, targetX, t) +
          slide * (S(angle) * 91 + dx * 0.14) +
          C(angle) * fall * 14 +
          after * 3 * S(n);
        const bounce = -(17 + 2 * h) * S(43 * after) * exp(-16 * after);
        const y = y0 - slide * (48 + 76 * r(114 + n)) * (1 - 0.11 * h) + bounce;
        const z = 58 + 4 * r(n + 66) + 49 * slide * r(870 + n) - 17 * fall;
        // As the rows settle, the leading faces also show the corresponding binomial coefficient.
        const yaw = counts[j] === 6 ? PI : counts[j] === 4 ? PI * 0.5 : 0;
        const rx =
          -0.36 +
          S(n * 4) * 0.087 +
          (1 - ease(u, 0.27, 0.75)) * T * (1 + 0.5 * r(n)) +
          after * S(n * 4) * 0.34;
        const ry =
          yaw +
          0.38 +
          C(n) * 0.12 +
          (1 - ease(u, 0.28, 0.75)) *
            T *
            (j % 2 ? 1 : -1) *
            (0.85 + 0.72 * r(n + 4)) +
          after * C(n) * 0.41;
        const rz =
          (1 - ease(u, 0.25, 0.74)) * T * (r(n + 117) - 0.5) +
          0.12 * S(n * 16) +
          after * 0.3 * C(n * 4);
        const scale =
          entry * z * (1 + 0.075 * exp(-28 * after) * S(66 * after));
        scatter.push({ x, y, rx, ry, rz, scale, n, angle });
      }
    }
    if (u < 0.67)
      orbit(g, 640, 245, u, 118 + apex * 449, (1 - ease(u, 0.31, 0.6)) * 0.85);
    if (u > 0.48 && u < 0.88) {
      const power = ease(u, 0.48, 0.69) * (1 - ease(u, 0.71, 0.88));
      g.save();
      g.globalAlpha = power;
      for (const { x, y, n } of scatter) {
        const length = 118 + r(n) * 320;
        poly(
          g,
          [
            [x - 42, y],
            [x - 24, y - length * 0.57],
            [x - 16, y - length * 0.25],
            [x + 12, y - length],
            [x + 25, y - length * 0.26],
            [x + 32, y - length * 0.49],
            [x + 42, y],
          ],
          "#ff81f55e",
        );
        stroke(g, x - 31, y, x - 31, y - length * 0.52, "#ffe6bbca", 2);
        stroke(g, x + 28, y, x + 28, y - length * 0.32, "#ffe8f9", 3);
      }
      g.restore();
    }
    scatter.sort((a, b) => a.scale - b.scale);
    for (const { x, y, rx, ry, rz, scale, n } of scatter) {
      if (y < -90) continue;
      if (u < 0.6) fog(g, x, y, scale * 1.1, "#ff9dfbcb");
      die(g, x, y, scale, rx, ry, rz);
      const glint = max(0, C(13 * u + 15 * n)) ** 8 * entry;
      if (glint > 0.01)
        star(
          g,
          x + scale * 0.48,
          y - scale * 0.29,
          20 * glint,
          32 * glint,
          cream,
          rz,
        );
    }
    if (after > 0) {
      const l = unit(after, 0, 0.16);
      g.save();
      g.globalAlpha = 1 - l;
      star(g, 640, 599, 1160, 98 * (1 - l), cream);
      for (let j = -2; j <= 2; j++)
        star(g, 640 + 237 * j, floorY, 155, 145, peach, 0.05);
      g.restore();
    }
  }
  function finish(g, t) {
    const u = sat(t),
      after = max(0, u - 0.707),
      shock = (u > 0.707 ? 1 : 0) * exp(-22 * after);
    g.save();
    g.lineJoin = "round";
    g.lineCap = "round";
    g.translate(S(after * 129) * 6 * shock, C(after * 102) * 14 * shock);
    g.translate(640, 360);
    const scale =
      1 +
      0.045 * (1 - ease(u, 0.26, 0.64)) +
      0.052 * shock +
      0.072 * ease(u, 0.77, 1);
    g.scale(scale, scale);
    g.translate(-640, -360);
    space(g, u);
    hero(g, u);
    if (u > 0.265) finale(g, u);
    if (u > 0.257 && u < 0.58) {
      const d = unit(u, 0.257, 0.58);
      burst(g, 640, 244, 990, d, 83, gold);
      fog(g, 640, 244, 492 * max(0, 1 - abs(u - 0.3) / 0.084), "#fff493f3");
      const pop = 1 - ease(abs(u - 0.302), 0, 0.054);
      star(g, 640, 244, 1320 * pop, 441 * pop, cream, -0.12);
      star(g, 640, 244, 340 * pop, 790 * pop, cream, -0.12);
    }
    g.restore();
  }
  // Same lens, ornaments and die as the next shot, evaluated before phase 0.
  window.ccDiceLead = (g, phase, lead) => {
    g.save();
    g.translate(640, 360);
    g.scale(1.045, 1.045);
    g.translate(-640, -360);
    if (lead) hero(g, phase, lead);
    else space(g, phase);
    g.restore();
  };
  window.ccDie = die;
  window.ccDice = finish;
})();
