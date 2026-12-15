// 교과대전 FLOW • 60 fps. Use a private host for the existing eye, cards and finish.
;(function(root){
'use strict'
const window=Object.create(null);

/** Procedural opening close-up. Coordinates are in the game's 1280 × 720 space.
 * u is local shot time (0…1). Every strand, lid, reflection and pupil uses the
 * same clock so that sampling a frame twice gives exactly the same result. */
(() => {
  "use strict";
  const full = Math.PI * 2,
    { sin, cos, exp, pow } = Math;
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, t) => {
    const z = clamp((t - a) / (b - a));
    return z * z * (3 - 2 * z);
  };
  const seed = (n) => {
    const x = sin(n * 347.91 + 1.76) * 5734.223;
    return x - Math.floor(x);
  };
  const pt = (p, t) => {
    const b = 1 - t,
      b2 = b * b,
      t2 = t * t;
    return [0, 1].map(
      (j) =>
        b * b2 * p[j] +
        3 * b2 * t * p[j + 2] +
        3 * b * t2 * p[j + 4] +
        t * t2 * p[j + 6],
    );
  };
  const blend = (a, b, z) => a.map((x, i) => mix(x, b[i], z));
  let stipple;
  function dots(g) {
    if (!stipple) {
      const c = document.createElement("canvas");
      c.width = c.height = 8;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#2b0c41";
      ctx.beginPath();
      ctx.arc(2, 2, 1.22, 0, full);
      ctx.arc(6, 6, 1.22, 0, full);
      ctx.fill();
      stipple = c;
    }
    return g.createPattern(stipple, "repeat");
  }
  window.ccEye = function ccEye(g, k, u) {
    const f = !!k;
    u = clamp(u);
    const c = {
      ink: f ? "#24102f" : "#090923",
      ink2: f ? "#501848" : "#181544",
      dark: f ? "#732a77" : "#18163d",
      shade: f ? "#9e589c" : "#39458e",
      light: f ? "#ffc5ff" : "#6b97f7",
      lock: f ? "#dda4f7" : "#27346e",
      flash: f ? "#fff2fa" : "#b7efff",
      skin: f ? "#ffe1dc" : "#ffceb3",
      cool: f ? "#ef71ff" : "#1aeefe",
      neon: f ? "#ff0bc4" : "#00abff",
      accent: f ? "#ffde6c" : "#86faff",
      hot: f ? "#ffb3fb" : "#c4feff",
    };
    const fill = (s, F, stroke, w = 1) => {
      const p = typeof s === "string" ? new Path2D(s) : s;
      if (F) {
        g.fillStyle = F;
        g.fill(p);
      }
      if (stroke) {
        g.strokeStyle = stroke;
        g.lineWidth = w;
        g.stroke(p);
      }
    };
    const poly = (arr, col, s, w) => {
      let p = new Path2D();
      p.moveTo(...arr[0]);
      for (let i = 1; i < arr.length; i++) p.lineTo(...arr[i]);
      p.closePath();
      fill(p, col, s, w);
    };
    const line = (x, y, X, Y, col, w = 1) => {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(X, Y);
      g.lineWidth = w;
      g.strokeStyle = col;
      g.stroke();
    };
    const oval = (x, y, rx, ry, col, angle = 0, S = null, w = 1) => {
      if (rx <= 0 || ry <= 0) return;
      let p = new Path2D();
      p.ellipse(x, y, rx, ry, angle, 0, full);
      fill(p, col, S, w);
    };
    const grad = (x, y, X, Y, ...stops) => {
      const a = g.createLinearGradient(x, y, X, Y);
      stops.forEach(([p, col]) => a.addColorStop(p, col));
      return a;
    };
    const glow = (x, y, r, col, op = 1) => {
      if (!op || r < 0.1) return;
      const a = g.createRadialGradient(x, y, 0, x, y, r);
      a.addColorStop(0, col + "ff");
      a.addColorStop(0.25, col + "8a");
      a.addColorStop(0.56, col + "39");
      a.addColorStop(1, col + "00");
      g.save();
      g.globalAlpha *= op;
      g.fillStyle = a;
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
      g.restore();
    };
    const star = (x, y, r, col, ratio = 0.75, rot = 0) => {
      if (r < 0.5) return;
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.scale(r, r * ratio);
      fill(
        "M-1 0 Q-.08 -.042 0 -1 Q.06 -.07 1 0 Q.07 .068 0 1 Q-.078 .055 -1 0Z",
        col,
      );
      g.restore();
    };
    const ribbon = (a, b, C, S = null, w = 1) => {
      let p = new Path2D();
      p.moveTo(a[0], a[1]);
      p.bezierCurveTo(...a.slice(2));
      p.lineTo(b[6], b[7]);
      p.bezierCurveTo(b[4], b[5], b[2], b[3], b[0], b[1]);
      p.closePath();
      fill(p, C, S, w);
      return p;
    };
    const tone = dots(g);
    const blink =
      smooth(0.07, 0.42, u) +
      0.038 * Math.exp(-Math.pow((u - 0.425) / 0.043, 2)) -
      0.055 * smooth(0.54, 0.72, u);
    const dart = smooth(0.37, 0.495, u),
      burst = smooth(0.73, 1, u),
      wind = smooth(0.1, 0.55, u);
    const pulse = Math.exp(-Math.pow((u - 0.61) / 0.11, 2));
    const cam =
      1 +
      0.09 * (1 - smooth(0, 0.46, u)) +
      0.025 * u +
      0.87 * pow(clamp((u - 0.68) / 0.32), 2.3);
    const gaze =
      (1 - dart) * (f ? 44 : -63) +
      (f ? -8 : 13) * Math.sin(clamp((u - 0.49) / 0.2) * Math.PI);
    const ix = (f ? 662 : 704) + gaze,
      iy = (f ? 312 : 313) + 34 * (1 - blink) - 12 * dart;
    g.save();
    g.lineCap = "round";
    g.lineJoin = "round";
    g.translate(671 + 16 * (1 - dart), 329 + 44 * (1 - wind));
    g.rotate((f ? 0.017 : -0.027) + 0.044 * (1 - wind) - 0.067 * burst);
    g.scale(cam, cam);
    g.translate(-662 - (ix - 662) * burst, -318 - (iy - 318) * burst);
    // Skin planes and the shadows of locks resting against the brow.
    g.fillStyle = grad(
      555,
      15,
      762,
      699,
      [0, f ? "#a44677" : "#933e4c"],
      [0.38, f ? "#ed94a6" : "#f89575"],
      [0.76, c.skin],
      [1, f ? "#fde5ea" : "#fff1da"],
    );
    g.fillRect(-320, -380, 1960, 1480);
    fill(
      "M88 623 Q353 380 922 307 L1314 163 1283 940 44 897Z",
      f ? "#ffdde0" : "#ffccb0",
    );
    fill(
      "M235 629 Q341 584 430 574 Q298 509 309 439 L220 469 175 579Z",
      f ? "#ffbbca" : "#ef9c7d",
    );
    fill(
      "M216 365 L325 476 303 414 402 367 443 463 421 583 355 475 328 497Z",
      f ? "#fac1ca" : "#faaa86",
    );
    fill("M272 511 Q305 507 359 564 L316 538Z", "#fff0df");
    fill(
      "M913 551 Q1040 422 1157 361 L1346 278 1252 574 Q1052 564 914 651 L833 695Z",
      f ? "#fff4ee" : "#fff3db",
    );
    fill(
      "M311 697 Q729 480 1088 355 Q1085 587 1353 702 L1285 1042 -205 923 Z",
      f ? "#fff1ea66" : "#fffbec60",
    );
    g.save();
    g.globalAlpha = 0.19;
    fill(
      "M85 482 L130 274 Q669 27 1150 114 L1085 346 Q955 534 865 586 Q621 507 464 527 L219 635Z",
      tone,
    );
    g.restore();
    fill(
      "M59 412 Q219 529 488 264 L373 394 Q678 56 1109 115 L1065 -170 -65 -185Z",
      f ? "#ae46705a" : "#982e4068",
    );
    fill(
      "M230 288 Q539 158 721 -61 Q709 54 595 144 Q659 100 730 78 Q321 288 314 357Z",
      f ? "#9b254c78" : "#97354f75",
    );
    fill(
      "M329 376 Q529 140 934 123 Q1025 111 1107 156 L1002 244 330 443 316 439Z",
      f ? "#9c39577a" : "#99343a8e",
    );
    const shut = f
      ? [346, 414, 534, 483, 851, 454, 1009, 262]
      : [337, 429, 547, 484, 879, 406, 1024, 266];
    const low = blend(
      shut,
      f
        ? [352, 418, 500, 515, 855, 613, 1006, 197]
        : [338, 447, 524, 426, 886, 627, 1021, 216],
      blink,
    );
    const high = blend(
      shut,
      f
        ? [352, 418, 459, 222, 691, 102, 1006, 197]
        : [338, 447, 480, 234, 834, 185, 1021, 216],
      blink,
    );
    // Brow and crease echo the opening arc but settle a fraction later.
    g.save();
    g.translate(0, 46 * (1 - wind) + 9 * dart);
    if (f) {
      fill("M232 275 Q576 -50 1095 37 Q590 -97 232 275Z", "#75386f", c.ink, 4);
      fill("M312 368 Q617 27 988 129 Q650 23 364 328Z", "#6b2646");
      fill("M228 324 Q474 86 730 83 Q472 96 228 324Z", "#862655");
    } else {
      fill(
        "M148 385 Q678 70 1103 81 Q899 73 711 135 L843 115 Q683 149 385 293 L449 254 Q298 368 148 385Z",
        c.dark,
        c.ink,
        6,
      );
      fill("M201 369 Q445 241 671 163 L354 289 449 235Z", "#5962b2");
      fill("M118 401 Q470 281 792 121 Q533 259 118 401Z", c.ink);
      fill("M290 400 Q644 105 1003 162 Q681 92 290 400Z", "#8e3d36");
    }
    g.restore();
    // Etched motion hatching near the temple.
    for (let i = 0; i < 32; i++) {
      const z = (i + 0.45) / 34,
        p = pt(high, z),
        d = seed(i + 8);
      line(
        p[0] - 22,
        p[1] - 13 - 16 * d,
        p[0] - 19 + 18 * d,
        p[1] - 36 - 32 * d,
        "#59092b88",
        0.7 + 1.3 * d,
      );
    }
    const under = low.slice();
    under[3] += 15;
    under[5] += 9;
    under[4] += 19;
    under[6] += 6;
    ribbon(low, under, f ? "#df819c" : "#dd755b");
    const aperture = ribbon(
      high,
      low,
      grad(
        451,
        122,
        540,
        485,
        [0, f ? "#a785cc" : "#7b8abe"],
        [0.53, f ? "#ffe6f8" : "#eeeefe"],
        [0.76, "#fffdfb"],
        [1, "#fffffa"],
      ),
    );
    if (blink > 0.0001) {
      g.save();
      g.clip(aperture);
      const irisShadow = high.slice();
      irisShadow[0] -= 8;
      irisShadow[1] += 31;
      irisShadow[3] += 103;
      irisShadow[5] += 106;
      irisShadow[7] += 74;
      ribbon(high, irisShadow, f ? "#5d1d6166" : "#3131746e");
      const clip = irisShadow.slice();
      clip[3] += 20;
      clip[5] += 15;
      g.save();
      g.globalAlpha = 0.12;
      ribbon(high, clip, tone);
      g.restore();
      fill("M877 218 L1034 209 971 419 896 400 941 341 837 310Z", "#b996d133");
      g.save();
      g.translate(ix, iy);
      g.rotate(-0.12 + 0.08 * dart);
      const ir = (f ? 1.04 : 1) - 0.1 * dart + 0.035 * pulse;
      g.scale(ir, ir * 1.03);
      // Iris with a deep indigo rim, prismatic wedges and moving caustics.
      oval(0, 0, 177, 182, c.ink);
      g.save();
      g.beginPath();
      g.ellipse(0, 0, 171, 177, 0, 0, full);
      g.clip();
      oval(
        0,
        0,
        171,
        177,
        grad(
          9,
          -174,
          -13,
          173,
          [0, "#0e0829"],
          [0.24, f ? "#220344" : "#0c123f"],
          [0.57, f ? "#6d0cb2" : "#003fb0"],
          [0.79, f ? "#ee36db" : "#00b2ff"],
          [0.96, f ? "#ffe2ff" : "#b8ffff"],
          [1, "#edffff"],
        ),
      );
      oval(0, 10, 163, 168, null, 0, c.neon + "75", 2);
      const rot = (f ? 1 : -1) * (0.65 * (1 - dart) + 0.32 * u);
      for (let i = 0; i < 105; i++) {
        const a = (i * full) / 105 + rot,
          r = seed(i + 0.1),
          cc = cos(a),
          ss = sin(a),
          inner = 49 + 71 * r;
        const x = (L, off = 0) => [L * cc - off * ss, L * ss + off * cc + 2];
        poly(
          [x(inner), x(135 + 32 * r, 1), x(153 + 13 * r, 2 + 5 * r)],
          i % 4 ? c.cool + "51" : c.ink + "89",
        );
        if (i % 5 === 1)
          line(...x(inner + 20, 6), ...x(163, 6), c.flash + "84", 1.2);
      }
      oval(0, -8, 88, 94, f ? "#31054a" : "#060b45");
      oval(0, -8, 83, 89, null, 0, c.neon, 1.2);
      oval(0, -8, 56, 67, c.ink);
      fill(
        "M-165 -5 Q-152 -206 32 -176 Q157 -158 164 -52 L122 -49 137 -63 Q26 -28 -99 -41 L-90 -21Z",
        "#0c052c8e",
      );
      fill(
        "M-146 44 Q-115 147 -17 154 L-41 149 Q69 168 135 83 Q84 195 -29 167 Q-102 156 -146 44Z",
        c.hot + "ca",
      );
      fill("M-118 72 Q-120 104 -79 124 L-72 117 -94 97 -102 98Z", c.flash);
      glow(0, 133, 130, c.cool, 0.6);
      for (let i = 0; i < 39; i++) {
        const a = (i + seed(i + 15)) * 0.071 + 0.14,
          r = 120 + seed(i + 41) * 51;
        const p = seed(i + 419);
        oval(
          r * cos(a),
          r * sin(a),
          2 + p * 14,
          p * 3.2 + 0.7,
          i % 2 ? "#fffaffb0" : c.hot,
          a,
        );
      }
      glow(0, 0, 155, c.neon, 0.3 + pulse * 0.4);
      // The signature reflection forms as focus snaps into place.
      const on = smooth(0.233, 0.45, u);
      g.save();
      g.globalAlpha *= on;
      g.scale(0.56 + 0.44 * on, 0.56 + 0.44 * on);
      g.rotate(0.12 - 0.08 * dart);
      if (f) {
        for (let j = 0; j < 2; j++) {
          g.beginPath();
          g.ellipse(0, 1, 154, 62 + j * 21, rot + u * 2.5 + j * 1.6, 0, full);
          g.strokeStyle = j ? "#fee4f28c" : "#ff8eee92";
          g.lineWidth = 2.6;
          g.stroke();
        }
        // Three-dimensional die, with pip coordinates projected on each face.
        let spin = 0.53 + 1.74 * (1 - dart) - 0.62 * (u - 0.55) + burst * 1.43,
          tilt = 0.538 + 0.33 * (1 - dart) + 0.08 * sin(4 * u);
        let project = ([x, y, z]) => {
          const a = x * cos(spin) - z * sin(spin),
            b = x * sin(spin) + z * cos(spin),
            e = y * cos(tilt) + b * sin(tilt),
            d = b * cos(tilt) - y * sin(tilt);
          return [a, e, d];
        };
        let radius = 43 + 4 * pulse + burst * 14;
        const scr = (p) => {
          let [x, y, z] = project(p),
            s = (radius * 5.3) / (5.3 - z);
          return [s * (x * 0.97 - y * 0.24), s * (x * 0.24 + y * 0.97)];
        };
        const layouts = [
          [[0, 0]],
          [
            [-0.4, 0.4],
            [0.4, -0.4],
          ],
          [
            [-0.5, -0.5],
            [0, 0],
            [0.5, 0.5],
          ],
          [
            [-0.45, -0.45],
            [0.45, 0.45],
            [-0.45, 0.45],
            [0.45, -0.45],
          ],
          [
            [-0.5, -0.5],
            [0.5, 0.5],
            [-0.5, 0.5],
            [0.5, -0.5],
            [0, 0],
          ],
          [
            [-0.5, 0.5],
            [-0.5, 0],
            [-0.5, -0.5],
            [0.5, 0.5],
            [0.5, 0],
            [0.5, -0.5],
          ],
        ];
        glow(0, 0, 129, "#ff51c3", 0.96);
        for (let face = 0; face < 6; face++) {
          const axis = face % 3,
            sgn = face < 3 ? 1 : -1;
          const vec = (x, y) => {
            const v = [0, 0, 0];
            v[axis] = sgn;
            v[(axis + 1) % 3] = x;
            v[(axis + 2) % 3] = y;
            return v;
          };
          if (project(vec(0, 0))[2] < 1 / 5.3) continue;
          const proj = (x, y) => scr(vec(x, y));
          poly(
            [proj(-1, -1), proj(-1, 1), proj(1, 1), proj(1, -1)],
            ["#ff9ee5", "#ffcb79", "#fff0aa", "#ffc0e2", "#fff8fd", "#fffbe8"][
              face
            ],
            c.ink2,
            3,
          );
          for (const [x, y] of layouts[[2, 5, 1, 3, 0, 4][face]]) {
            let pip = [];
            for (let j = 0; j < 12; j++)
              pip.push(
                proj(
                  x + 0.154 * cos((j * full) / 12),
                  y + 0.154 * sin((j * full) / 12),
                ),
              );
            poly(pip, c.ink2);
          }
        }
        star(-52, 38, 31 + 14 * pulse, "#fff6c6", 1.1, -0.18);
        star(47, -51, 21, "white", 1.25, 0.24);
      } else {
        const x0 = -20 + 34 * dart,
          y0 = 83;
        for (let i = -6; i <= 6; i++) {
          const x = x0 + 28 * i;
          line(x, -173, x, 179, "#49e8ff97", 1.3);
          line(-178, y0 + 28 * i, 178, y0 + 28 * i, "#4ffcff98", 1.2);
        }
        g.save();
        g.shadowColor = "#2bffff";
        g.shadowBlur = 9;
        line(-184, y0, 183, y0, "#d6ffff", 3);
        line(x0, -167, x0, 180, "#f5ffff", 3);
        poly(
          [
            [x0, -169],
            [x0 - 9, -149],
            [x0 + 9, -149],
          ],
          "white",
        );
        const curve = (t) => [x0 + t * 125, y0 - 139 * (1 - t * t)];
        const drawTo = mix(-1, 1, smooth(0.24, 0.555, u));
        g.beginPath();
        for (let j = 0; j <= 60; j++) {
          const p = curve(mix(-1, drawTo, j / 60));
          g.lineTo(...p);
        }
        g.strokeStyle = "#07f3ff";
        g.lineWidth = 10;
        g.stroke();
        g.strokeStyle = "#fff";
        g.lineWidth = 4;
        g.stroke();
        g.restore();
        for (let i = 0; i < 15; i++) {
          const t = i / 7 - 1;
          if (t > drawTo) continue;
          const [a, b] = curve(t);
          g.fillStyle = "#78feff52";
          g.fillRect(a - 7, b, 14, y0 - b);
        }
        const mark = curve(drawTo);
        star(...mark, 28, "white", 1.2);
        glow(x0, -56, 57, "#2fffff", 0.9);
        oval(x0, -56, 8, 8, "white");
        star(x0, -56, 38, "white", 0.86);
        glow(0, 85, 76, "#22ffff", 0.8);
      }
      g.restore();
      // Catchlights sit on the corneal plane, moving less than the pupil.
      g.restore();
      const hx = -95 - gaze * 0.63 + 26 * burst,
        hy = -49 - 13 * dart;
      glow(hx, hy, 69, c.cool, 0.97);
      oval(hx, hy, 22, 32, "#fff", 0.51);
      oval(hx + 19, hy - 35, 7, 10, "#fff", 0.36);
      oval(hx - 19, hy + 44, 4, 7, "#fff", 0.49);
      star(hx, hy, 29 + 56 * pulse, "#fff", 1.26, -0.14);
      const rightX = 123 - gaze * 0.37;
      fill("M103 -34 L165 -63 164 -30 129 -18 132 -27Z", c.flash + "ad");
      glow(rightX, 58, 55, c.cool, 0.84);
      star(rightX, 58, 30 + 5 * sin(u * 33), "#fff", 1.34, 0.28);
      star(-74, 124, 15 + 4 * cos(u * 24), c.accent, 1.55, 0.1);
      g.restore();
      // Thin angular white reflection passes once across the eye.
      const sx = -20 + 1560 * smooth(0.28, 0.89, u);
      poly(
        [
          [sx - 75, 522],
          [sx + 63, 62],
          [sx + 131, 70],
          [sx + 41, 297],
          [sx + 62, 267],
          [sx - 6, 514],
        ],
        "#ffffff21",
      );
      g.restore();
    }
    // Lid contour, upper lash mass and articulated hairline lashes.
    const lash = high.slice();
    lash[0] -= 34;
    lash[1] += 29;
    lash[2] += 5;
    lash[3] -= 14 + 19 * blink;
    lash[4] += 10;
    lash[5] -= 41;
    lash[6] += 69;
    lash[7] -= 48;
    const edge = high.slice();
    edge[0] -= 34;
    edge[1] += 29;
    edge[2] -= 2;
    edge[3] += 10;
    edge[4] += 29;
    edge[5] += 3;
    edge[6] += 36;
    edge[7] -= 2;
    ribbon(edge, lash, c.ink, c.ink, 1.8);
    const rim = blend(lash, high, 0.4);
    rim[0] += 104;
    rim[1] -= 101;
    rim[2] += 65;
    rim[3] -= 28;
    rim[6] -= 36;
    rim[7] += 6;
    let rim2 = rim.slice();
    rim2[5] += 9;
    rim2[2] -= 10;
    ribbon(rim, rim2, f ? "#ae457f" : "#3c4b8a");
    for (let n = 0; n < 24; n++) {
      const t = 0.15 + n * 0.036,
        [x, y] = pt(lash, t),
        d = seed(n * 0.8),
        len = (f ? 58 : 24) * (0.35 + 0.7 * d) * (0.58 + 0.62 * t);
      const [x1, y1] = pt(high, t - 0.021);
      const a = (t - 0.5) * 1.9 + 0.18 * d,
        r = len * (0.28 + 0.72 * blink);
      const tipX = x + r * sin(a) + d * t * 22,
        tipY = y - r * cos(a) + (1 - blink) * len * 1.5;
      ribbon(
        [
          x1,
          y1,
          x - 12,
          y,
          x + (tipX - x) * 0.66,
          tipY + (y - tipY) * 0.64,
          tipX,
          tipY,
        ],
        [
          x1 + 14,
          y1 - 4,
          x + 9,
          y,
          x + (tipX - x) * 0.89,
          tipY + (y - tipY) * 0.49,
          tipX,
          tipY,
        ],
        c.ink,
      );
    }
    const [ax, ay] = high.slice(6);
    g.save();
    g.translate(ax, ay);
    g.rotate((1 - blink) * 0.28);
    fill("M-71 -14 Q35 -28 112 -85 Q54 -11 12 5 L77 5 Q19 17 -19 12Z", c.ink);
    fill("M-133 -24 Q-18 -46 39 -93 Q13 -47 -40 -14Z", c.ink);
    fill(
      "M-114 -17 Q-1 -28 60 -61 Q-31 -4 -114 -17Z",
      f ? "#9f307a" : "#323969",
    );
    g.restore();
    let edge2 = low.slice();
    edge2[3] += 3;
    edge2[5] += 10;
    edge2[6] += 14;
    ribbon(low, edge2, c.ink);
    for (let n = 0; n < 28; n++) {
      let a = seed(n + 5),
        t = 0.234 + (0.745 * (n + 0.48 * a)) / 28,
        [x, y] = pt(low, t),
        s = (f ? 30 : 17) * (0.42 + 0.83 * a) * (0.77 + 0.31 * t);
      const tipX = x + (t - 0.34) * s * 2.4 + 3 * sin(n),
        tipY = y + s * (1.17 - 0.6 * t);
      ribbon(
        [x, y, x + 4, y + 5, tipX - 6, tipY - 3, tipX, tipY],
        [x + 4 + 3 * a, y - 1, x + 7, y + 4, tipX - 4, tipY - 6, tipX, tipY],
        c.ink,
      );
    }
    let crease = high.slice(),
      crease2 = high.slice();
    crease[0] -= 39;
    crease[1] += 6;
    crease[3] -= 84;
    crease[5] -= 59;
    crease[7] -= 44;
    crease2[0] -= 39;
    crease2[1] += 6;
    crease2[3] -= 76;
    crease2[5] -= 63;
    crease2[7] -= 44;
    ribbon(crease, crease2, "#571937d2");
    for (let n = 0; n < 28; n++) {
      let a = seed(1 + n * 9),
        t = n / 28;
      let x = 288 + t * 121,
        y = 466 + 98 * t - 20 * a;
      const len = f ? 38 : 65;
      line(
        x,
        y,
        x + (0.28 + a) * len,
        y + len * 0.24,
        "#7919495a",
        0.8 + 1.2 * a,
      );
    }
    fill("M329 471 Q450 488 516 520 Q454 503 329 471Z", "#7e354986");
    fill("M753 550 Q893 496 918 450 Q883 511 753 550Z", "#ad4e6194");
    // Hair locks are paired cubic boundaries. Flame-shaped ends swing with a delay.
    let nHair = 0;
    const lock = (A, B, amp = 45, thin = false) => {
      let n = ++nHair;
      const phase = n * 1.24;
      let dx =
        amp *
        (0.47 * sin(5 * u + phase) +
          0.85 * sin(3.7 * u + phase * 0.19) -
          0.94 * wind);
      let dy =
        amp * (0.2 * cos(4.1 * u + phase) + 0.19 * sin(5 * u) - 0.22 * wind);
      function drift(a) {
        return a.map(
          (x, i) =>
            x + (i % 2 ? dy : dx) * [0, 0.12, 0.46, 1][Math.floor(i / 2)],
        );
      }
      let a = drift(A),
        b = drift(B);
      const seg = (t) => blend(a, b, t);
      if (!thin) {
        g.save();
        g.translate(20, 32);
        ribbon(a, b, f ? "#6d144962" : "#5216417c");
        g.restore();
      }
      const [X, Y] = a.slice(6);
      const l = grad(
        a[0],
        a[1],
        X,
        Y,
        [0, c.ink],
        [0.27, c.shade],
        [0.51, c.lock],
        [0.8, c.shade],
        [1, c.ink2],
      );
      const p = ribbon(a, b, l, c.ink, thin ? 2 : 4.7);
      if (thin) return;
      ribbon(seg(0.03), seg(0.34), f ? "#6a287aa3" : "#0b0c31b8");
      ribbon(seg(0.11), seg(0.19), c.ink2);
      ribbon(seg(0.72), seg(0.93), c.light);
      ribbon(seg(0.92), seg(0.96), c.flash);
      g.save();
      g.clip(p);
      g.globalAlpha *= 0.19;
      g.fillStyle = tone;
      g.fillRect(-240, -300, 1800, 1140);
      g.restore();
      g.save();
      g.clip(p);
      let z = 0.44 + 0.125 * sin(4.2 * u + phase * 0.17) + 0.076 * wind;
      let pc = (h, t) => pt(seg(h), clamp(t + z));
      poly(
        [
          pc(0.12, -0.06),
          pc(0.67, -0.1),
          pc(1, -0.15),
          pc(0.89, -0.07),
          pc(0.71, 0.066),
          pc(0.64, -0.036),
          pc(0.54, 0.074),
          pc(0.51, -0.013),
          pc(0.18, 0.116),
          pc(0.27, 0.03),
        ],
        f ? "#ffe5feb5" : "#7d93ffc4",
      );
      poly(
        [pc(0, -0.072), pc(0.35, -0.1), pc(0.67, -0.118), pc(0.35, -0.084)],
        c.flash,
      );
      for (let i = 0; i < 7; i++) {
        const h = seed(i + n * 2),
          base = seg(h),
          gap = seg(h + 0.015),
          p0 = 0.43 + 0.39 * seed(n * 7 + i);
        let P1 = pt(base, p0),
          P2 = pt(gap, p0 + 0.05),
          P3 = pt(base, p0 + 0.16);
        poly([P1, P2, P3], i % 2 ? c.flash + "af" : c.ink + "ba");
      }
      g.restore();
    };
    lock(
      [-256, -205, 12, 113, 158, 480, -65, 937],
      [147, -161, 368, 231, 132, 428, -65, 937],
      47,
    );
    lock(
      [1296, -268, 917, 230, 1412, 361, 1134, 917],
      [1655, -255, 1194, 485, 1302, 654, 1134, 917],
      62,
    );
    lock(
      [1257, -117, 1278, 383, 1047, 407, 853, 637],
      [1628, -148, 1493, 393, 1142, 431, 853, 637],
      74,
    );
    lock(
      [1130, -114, 1189, 279, 1102, 480, 1258, 756],
      [1407, -117, 1349, 115, 1182, 543, 1258, 756],
      66,
    );
    lock(
      [1047, -179, 1097, 33, 1265, 261, 944, 472],
      [1271, -172, 1383, 347, 1178, 390, 944, 472],
      63,
    );
    lock(
      [1016, -210, 900, 21, 1072, 300, 1300, 368],
      [1222, -245, 1052, 49, 1127, 220, 1300, 368],
      48,
    );
    lock(
      [1117, -150, 1049, 248, 1297, 204, 1410, 196],
      [1104, -163, 1117, 227, 1342, 238, 1410, 196],
      36,
      true,
    );
    lock(
      [865, -253, 750, -10, 802, 170, 1282, 388],
      [994, -234, 857, -38, 926, 242, 1282, 388],
      52,
    );
    lock(
      [1289, 167, 1329, 283, 1074, 439, 948, 569],
      [1292, 161, 1361, 267, 1091, 441, 948, 569],
      36,
      true,
    );
    if (f) {
      lock(
        [225, -164, 20, 130, 50, 475, 341, 736],
        [509, -156, 112, 145, 27, 391, 341, 736],
        76,
      );
      lock(
        [531, -121, 432, 219, 43, 371, -120, 598],
        [669, -172, 535, 313, 72, 393, -120, 598],
        90,
      );
      lock(
        [400, -189, 236, 131, 228, 445, 321, 593],
        [512, -168, 397, 96, 234, 343, 321, 593],
        63,
      );
      lock(
        [629, -178, 522, 81, 447, 317, 299, 407],
        [819, -206, 572, 155, 404, 375, 299, 407],
        69,
      );
      lock(
        [659, -164, 422, 206, 266, 376, 181, 623],
        [694, -161, 425, 218, 239, 430, 181, 623],
        71,
        true,
      );
      lock(
        [110, -58, 241, 96, 122, 453, -67, 562],
        [290, -146, 286, 130, 84, 470, -67, 562],
        61,
      );
    } else {
      lock(
        [133, -241, 93, 183, 89, 659, 395, 796],
        [366, -206, 284, 214, 85, 613, 395, 796],
        69,
      );
      lock(
        [504, -127, 349, 143, 155, 296, -136, 382],
        [714, -139, 637, 124, 260, 359, -136, 382],
        82,
      );
      lock(
        [338, -121, 220, 162, 94, 283, -81, 311],
        [612, -121, 379, 203, 177, 340, -81, 311],
        57,
      );
      lock(
        [239, -130, 143, 274, 152, 321, 17, 638],
        [493, -182, 483, 154, 237, 314, 17, 638],
        81,
      );
      lock(
        [78, -153, 166, 142, 374, 309, 486, 374],
        [225, -142, 221, 91, 410, 269, 486, 374],
        54,
      );
      lock(
        [386, -294, 253, 113, 262, 344, 110, 506],
        [510, -190, 512, 192, 252, 468, 110, 506],
        52,
      );
    }
    lock(
      [641, -204, 670, 35, 513, 202, 402, 313],
      [873, -131, 755, 35, 604, 219, 402, 313],
      55,
    );
    lock(
      [720, -192, 624, 81, 542, 96, 392, 269],
      [755, -220, 654, 61, 556, 81, 392, 269],
      36,
      true,
    );
    lock(
      [958, -220, 939, 27, 742, 87, 595, 185],
      [1047, -259, 1013, 22, 834, 110, 595, 185],
      49,
    );
    if (f) {
      g.save();
      g.translate(1180 + 14 * sin(4 * u), 166 + 7 * cos(5 * u));
      g.rotate(-0.22 + 0.16 * sin(5 * u));
      star(0, 0, 126, c.ink, 1);
      star(0, 0, 116, "#ee8c24", 1);
      star(0, 0, 95, "#ffe144", 1);
      star(0, 0, 72, "#fff7d1", 1);
      star(71, 57, 55, c.ink, 1);
      star(71, 57, 49, "#ffad36", 1);
      star(71, 57, 36, "#fff6ad", 1);
      g.restore();
    }
    g.save();
    g.globalCompositeOperation = "screen";
    let beam = exp(-pow((u - 0.57) / 0.1, 2));
    glow(ix + 103, iy - 36, 225, c.neon, 0.38 * beam);
    g.translate(ix - 84 + 80 * u, iy - 10);
    g.rotate(-0.18);
    g.globalAlpha *= beam * 0.87;
    const h = grad(
      -663,
      0,
      519,
      0,
      [0, c.cool + "00"],
      [0.32, c.cool],
      [0.42, "#fff"],
      [0.59, "#ffdfff"],
      [1, c.cool + "00"],
    );
    poly(
      [
        [-680, 0],
        [-15, -3.5],
        [570, 0],
        [5, 3],
      ],
      h,
    );
    star(29, 0, 108, "#fff", 0.3, 0.05);
    g.restore();
    const streaks = wind * 0.18 + burst * 0.58;
    g.save();
    g.globalAlpha *= streaks;
    for (let i = 0; i < 29; i++) {
      let s = i % 2 ? 1 : -1,
        yy = seed(i + 79) * 810 - 108,
        x = 650 + s * (323 + seed(i + 87) * 452),
        xx = x + s * (55 + 144 * seed(i + 115) + 169 * burst);
      poly(
        [
          [x, yy],
          [xx, yy + (yy - 318) * 0.42],
          [xx, yy + (yy - 318) * 0.42 + 12 * seed(i + 41)],
        ],
        i % 3 ? "#ffffffd2" : c.light,
      );
    }
    g.restore();
    g.restore();
  };
})();


;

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


;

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


;

/** 60 Hz editorial timeline. All cuts, effects and poses can be sampled out of order. */
(() => {
  const clamp = (x) => Math.min(1, Math.max(x, 0)),
    { sin, cos, PI } = Math;
  const ease = (a, b, t) => {
    let q = clamp((t - a) / (b - a));
    return q * q * (3 - 2 * q);
  };
  const paint = [
    ["#090e2b", "#15e3ff", "#1747ac", "#ffdc54"],
    ["#210e34", "#ff57d3", "#731f92", "#ffd951"],
  ];
  const name = [
    ["미적분", "CALCULUS", "정적분", "DEFINITE INTEGRAL"],
    ["확률과 통계", "STATISTICS", "이항분포", "BINOMIAL DISTRIBUTION"],
  ];
  const ivory = "#fffef2",
    black = "#0e0922";
  function poly(g, arr, col) {
    g.fillStyle = col;
    g.beginPath();
    for (let i = 0; i < arr.length; i += 2) g.lineTo(arr[i], arr[i + 1]);
    g.closePath();
    g.fill();
  }
  function box(g, x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  }
  function star(g, x, y, z, c, a) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(z, z);
    poly(
      g,
      [
        0, -1, 0.11, -0.1, 1.5, 0, 0.1, 0.09, 0, 1, -0.1, 0.1, -1.5, 0, -0.13,
        -0.12,
      ],
      c,
    );
    g.restore();
  }
  function plate(g, k, t) {
    const [bg, c, d] = paint[k];
    const l = g.createLinearGradient(100, 680, 1030, 30);
    l.addColorStop(0, bg);
    l.addColorStop(0.47, "#101125");
    l.addColorStop(1, d);
    box(g, 0, 0, 1280, 720, l);
    g.save();
    g.globalAlpha = 0.14;
    for (let i = 0; i < 61; i++) {
      let x = ((i * 53 + t * (196 + (i % 3) * 195)) % 1863) - 180;
      poly(g, [x - 282, 720, x + 93, 0, x + 95 + (i % 7), 0, x - 250, 720], c);
    }
    g.beginPath();
    for (let j = 0; j < 50; j++)
      for (let i = 0; i < 90; i++) {
        if (j > 12 && j < 29) continue;
        const x = i * 15 + (j % 2) * 7,
          y = j * 15;
        g.moveTo(x + 1.7, y);
        g.arc(x, y, 1.7, 0, 2 * PI);
      }
    g.fillStyle = ivory;
    g.fill();
    g.restore();
  }
  function title(g, k, t) {
    if (t < 0.06 || t > 1.59) return;
    const [bg, c, d, gold] = paint[k],
      [subject, tag, nm, en] = name[k];
    const entry = clamp((t - 0.06) / 0.24),
      exit = ease(1.29, 1.59, t);
    const x =
      58 -
      554 * (1 - entry) ** 3 +
      16 * sin(entry * PI) +
      14 * t -
      670 * exit ** 2;
    g.save();
    g.translate(x, 631 - 18 * exit);
    g.rotate(-0.054);
    g.transform(1, 0, -0.13, 1, 0, 0);
    g.textBaseline = "middle";
    g.textAlign = "left";
    g.lineJoin = "round";
    const w = k ? 405 : 312;
    poly(
      g,
      [
        -60,
        -47,
        w - 30,
        -86,
        w + 36,
        -69,
        w - 15,
        -50,
        w + 54,
        -46,
        w - 14,
        21,
        w + 25,
        22,
        w - 51,
        46,
        -84,
        59,
      ],
      black,
    );
    for (let i = 0; i < 3; i++)
      poly(
        g,
        [
          w - 34 + 20 * i,
          -40,
          w + 10 + 20 * i,
          -64,
          w - 28 + 20 * i,
          21,
          w - 48 + 20 * i,
          32,
        ],
        i === 0 ? c : i === 1 ? d : black,
      );
    g.font = "25px Pop";
    const sw = g.measureText(subject).width;
    const end = sw + 120;
    poly(g, [-6, -120, end + 3, -120, end - 12, -83, -19, -83], black);
    poly(g, [-2, -116, end - 5, -116, end - 18, -87, -12, -87], c);
    g.fillStyle = black;
    g.fillText(subject, 8, -100);
    g.font = "19px ImpactCC";
    g.fillText(tag, 16 + sw, -102);
    g.font = "115px Pop";
    g.textBaseline = "alphabetic";
    const titleWidth = g.measureText(nm).width;
    for (let [off, outline, width] of [
      [8, black, 19],
      [6, c, 11],
      [0, black, 7],
    ]) {
      g.lineWidth = width;
      g.strokeStyle = outline;
      g.strokeText(nm, off, off + 25);
    }
    let f = g.createLinearGradient(0, -66, 0, 28);
    f.addColorStop(0, ivory);
    f.addColorStop(0.68, "#fff9e1");
    f.addColorStop(1, gold);
    g.fillStyle = f;
    g.fillText(nm, 0, 25);
    box(g, -3, 46, w - 14, 27, bg);
    g.font = "21px ImpactCC";
    g.fillStyle = c;
    g.fillText(en, 8, 65);
    box(
      g,
      g.measureText(en).width + 23,
      56,
      w - g.measureText(en).width - 48,
      3,
      c,
    );
    star(
      g,
      Math.min(w, titleWidth - 4),
      -65,
      22 * sin(PI * ease(0.17, 0.74, t)),
      gold,
      0.07 + t * 0.76,
    );
    g.restore();
  }
  function drawInside(g, k, t) {
    if (t < 0.75) window.ccEye(g, k, t / 0.75);
    else if (t < 2.5) window.ccActor(g, k, (t - 0.75) / 1.75);
    else {
      const delay = k ? 0.707 : 0.72;
      // Let the hit land at 3.40s in both sequences, stretch only the recovery.
      const v = clamp((t - 3.4) / 0.6);
      const phase =
        t < 3.4
          ? ((t - 2.5) * delay) / 0.9
          : delay + (1 - delay) * (v + 0.63 * v * (1 - v));
      if (k) window.ccDice(g, phase);
      else window.ccIntegral(g, phase);
    }
  }
  function strip(g, k, t) {
    const [, c] = paint[k];
    const open = ease(0, 0.136, t),
      spread = ease(0.71, 1.15, t);
    const h = 10 + open * 211 + spread * 276;
    const cy = 320 + 40 * spread;
    const tilt = (1 - spread) * 0.149;
    const band = (pad, col) => {
      let hh = h + pad;
      poly(
        g,
        [
          -1,
          cy - hh - 640 * tilt,
          1281,
          cy - hh + 640 * tilt,
          1281,
          cy + hh + 640 * tilt,
          -1,
          cy + hh - 640 * tilt,
        ],
        col,
      );
    };
    plate(g, k, t);
    band(13, black);
    band(6, c);
    band(2, ivory);
    g.save();
    band(0, black);
    g.clip();
    drawInside(g, k, t);
    g.restore();
    for (let j of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const x = ((t * 1710 + 132 * i + 381 * j + 4500) % 1640) - 220;
        const y = cy + j * (h + 5) + (x - 640) * tilt;
        poly(
          g,
          [x, y, x - 35, y - 35 * tilt + j * 7, x + 92, y + 92 * tilt],
          i % 3 ? ivory : c,
        );
      }
  }
  function shutter(g, k, t) {
    const [bg, c] = paint[k];
    if (t > 0.64 && t < 0.86) {
      const p = (t - 0.64) / 0.22,
        x = -1650 + p * 3300;
      g.save();
      g.translate(640, 360);
      g.rotate(0.14);
      g.translate(x, 0);
      g.transform(1, 0, -0.43, 1, 0, 0);
      const w = 811 * (1 - 0.21 * Math.abs(1 - 2 * p));
      box(g, -w, -700, 2 * w, 1400, bg);
      box(g, w - 78, -700, 72, 1400, c);
      box(g, -w + 6, -700, 15, 1400, c);
      for (let i = 0; i < 10; i++)
        poly(
          g,
          [
            w - 66,
            i * 110 - 655,
            w + 220,
            i * 110 - 722,
            w - 74,
            i * 110 - 620,
          ],
          c,
        );
      poly(g, [-890, -7, 792, 0, -895, 13], ivory);
      star(g, 83, 0, 149, c, 0);
      star(g, 83, 0, 91, ivory, 0);
      g.restore();
    }
    if (!k && t > 2.34 && t < 2.65) {
      const q = (t - 2.34) / 0.31;
      g.save();
      g.translate(640, 360 - 1900 * (q - 0.51));
      g.rotate(-0.38);
      g.scale(1, Math.pow(sin(q * PI), 3));
      for (let [w, col] of [
        [592, "#0491fa"],
        [516, c],
        [398, "#eaffff"],
      ]) {
        poly(
          g,
          [
            -1800,
            284 - w,
            -290,
            -w,
            1630,
            -w - 275,
            1630,
            w - 100,
            180,
            w,
            -1800,
            w + 175,
          ],
          col,
        );
      }
      g.restore();
    }
  }
  window.ccCine = (g, k, frame) => {
    const t = clamp(frame / 240) * 4;
    g.save();
    g.lineCap = "round";
    g.lineJoin = "round";
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    g.beginPath();
    g.rect(0, 0, 1280, 720);
    g.clip();
    if (t < 1.14) strip(g, k, t);
    else drawInside(g, k, t);
    shutter(g, k, t);
    title(g, k, t);
    g.restore();
  };
})();


;(function(globalThis){
/** 미적분 • 정적분 / Actor pass, frame 45 through 149 at 60 Hz.
 * Sampleable, order independent. All coordinates below use 1280 x 720.
 * Pose guides are in source pixels, anchored to the visible eye, rolled cuffs
 * and compass pin. A pin is evaluated through its parent before drawing FX.
 */
(function(root){
  'use strict';
  const {cos,sin,PI}=Math, TAU=PI*2;
  const sat=v=>Math.max(0,Math.min(1,v));
  function ease(a,b,f){const u=sat((f-a)/(b-a));return u*u*(3-2*u)}
  function sweep(a,b,f){return sat((f-a)/(b-a))}
  function noise(n){const u=sin(n*217.378+166.02)*43662.223;return u-Math.floor(u)}
  const ice='#9afcff', gold='#ffe880', white='#fffdf2', sky='#04ebff';
  const color=(c,a)=>c+Math.round(255*sat(a)).toString(16).padStart(2,'0');
  function path(g,points){g.beginPath();for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);g.closePath()}
  function poly(g,points,c){path(g,points);g.fillStyle=c;g.fill()}
  function line(g,x,y,X,Y,c,w){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
  function circle(g,x,y,r,c){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()}
  function flash(g,x,y,r,c,a) {
    if(r<1||a<.005)return;
    const glow=g.createRadialGradient(x,y,.01,x,y,r);
    glow.addColorStop(0,color(c,a));glow.addColorStop(.34,color(c,a*.47));glow.addColorStop(1,color(c,0));
    g.fillStyle=glow;g.fillRect(x-r,y-r,2*r,2*r)
  }
  function spark(g,x,y,w,h,angle,c) {
    if(w<.5||h<.5)return;
    g.save();g.translate(x,y);g.rotate(angle);
    const a=Math.min(w,h)*.10;
    poly(g,[0,-h,a,-a,w,0,a,a,0,h,-a,a,-w,0,-a,-a],c);g.restore()
  }
  function orbit(g,x,y,w,h,rot,start,span,c,wt) {
    g.beginPath();g.ellipse(x,y,w,h,rot,start,start+span);g.strokeStyle=c;g.lineWidth=wt;g.stroke()
  }

  // Wrist, trailing hand and neck use separate pivots. The sleeve hides each joint.
  const scarfPins=[
    [306,136,263,183], [272,137,230,182], [314,144,247,199],
    [285,137,233,182], [264,133,209,182], [278,137,227,178], [282,142,226,169]
  ];
  const T=[
    // open palm, pin arm, head. The last two pin coordinates stay on the compass.
    {eye:[475,105],arm:[550,369,625,350],other:[242,334],
      grip:[578,301,688,301,688,474,552,462,549,394,535,385,532,377,532,371,536,360,544,352,555,347,562,348,578,353],
      palm:[210,321,222,315,239,316,254,321,265,331,270,343,195,452,258,500,94,500,94,342,192,337],
      neck:[435,121],hair:[370,1,550,1,550,170,497,170,478,158,444,130,420,118,389,111,387,111]},
    {eye:[442,103],arm:[487,335,529,247],other:[217,332],
      grip:[494,182,582,186,580,374,523,361,513,320,504,338,489,346,473,342,470,321,471,299,476,284,483,273,498,270],
      palm:[186,322,198,315,213,315,229,321,244,334,245,343,168,452,208,500,65,500,65,340,157,336]},
    {eye:[481,105],arm:[537,306,525,179],other:[263,339],
      grip:[503,144,582,144,580,273,543,271,551,295,551,310,547,321,539,326,529,328,521,326,521,283,510,275,501,266,496,245,494,218,502,210,493,199,493,160],
      palm:[230,333,242,322,256,321,270,324,282,331,292,344,293,354,208,460,250,502,96,502,103,339,214,338]},
    {eye:[441,77],arm:[547,283,522,130],other:[204,321],
      grip:[483,86,626,87,626,258,565,262,569,283,568,294,560,302,550,304,541,302,532,296,525,287,524,279,533,246,531,230,518,210,509,180,510,160,482,161],
      palm:[173,310,185,301,196,302,208,307,220,317,227,327,223,337,128,446,153,499,13,499,12,339,148,332],
      neck:[409,123],hair:[307,1,486,1,484,159,454,146,442,156,417,141,389,123,355,117,307,94]},
    {eye:[436,118],arm:[546,290,617,179],other:[170,311],
      grip:[552,122,687,123,690,340,579,304,561,312,548,319,539,316,531,308,527,298,527,287,530,276,536,269,557,259,565,249],
      palm:[143,298,153,290,165,289,177,294,186,304,189,313,187,324,114,409,149,479,2,479,0,301,121,299]},
    {eye:[462,130],arm:[585,248,685,165],other:[175,298],
      grip:[604,195,607,115,735,113,736,300,594,268,583,274,575,270,569,262,567,252,568,241,573,230,580,224,587,223,607,224],
      palm:[147,289,155,282,165,279,177,282,191,292,195,303,193,312,113,388,131,402,138,469,4,469,2,302,136,293]},
    {eye:[494,155],arm:[632,211,744,150],other:[176,266],
      grip:[642,168,646,104,774,104,775,276,651,236,633,240,622,235,615,226,612,216,613,204,617,195,624,186,634,181,644,181],
      palm:[145,258,154,250,164,247,176,251,188,261,193,274,189,282,107,332,118,379,135,397,1,395,1,252,135,252]}
  ];
  let cells;
  const files=Object.freeze(['B0','B1','B2','C0','C1','C2','C3'].map(n=>n+'.webp'));
  function bind(images){
    if(!images||images.length!==T.length||images.some(i=>!i||!i.width))throw new Error('FlowCalc requires seven loaded cels');
    cells=Array.from(images)
  }
  function pivot(g,x,y,a){g.translate(x,y);g.rotate(a);g.translate(-x,-y)}
  function turn(x,y,a,px,py){return [x+(px-x)*cos(a)-(py-y)*sin(a),y+(px-x)*sin(a)+(py-y)*cos(a)]}
  function pose(f){
    const i=f<62?0:f<66?1:f<76?2:f<102?3:f<108?4:f<114?5:6;
    const r=T[i],e=(a,b)=>ease(a,b,f),l=(a,b)=>sweep(a,b,f);
    const a=[
      .13+.08*e(46,52)-1.61*e(51,64),
      .04-.39*l(61,66),
      -.004-.052*e(65,69)+.094*e(70,77),
      -.063+.195*e(75,90)-.187*e(90,97)+.337*e(97,104),
      -.31+.51*l(101,108),
      .22-.41*l(107,114),
      -.032+.21*e(113,122)-.49*e(122,147)
    ][i];
    const b=[-.04+.20*e(50,64),.16,.16-.18*e(66,77),-.06-.21*e(76,90)+.31*e(92,104),
      .094-.21*l(102,108),-.095-.1*l(108,114),-.24+.38*e(113,145)][i];
    const n=i===3?.041-.067*e(76,91)+.094*e(92,104):0;
    const eye=r.neck?turn(...r.neck,n,...r.eye):r.eye;
    const [ax,ay,mx,my]=r.arm;
    const [u,v]=turn(ax,ay,a,mx,my);
    // The internal camera follows the eyes through anticipation, then the casting hand.
    const tilt=.058-.078*e(49,71)-.061*e(70,89)+.135*e(94,116)-.081*e(123,150);
    const zoom=2.13-.51*e(43,64)+.4*e(65,98)-.34*e(100,118)+.145*e(115,147);
    const x=737-200*e(44,74)-78*e(74,100)+66*e(99,116)-76*e(117,150);
    const y=220+23*e(44,66)-66*e(69,81)+16*e(81,97)+138*e(95,117)-57*e(119,150);
    const [dx,dy]=turn(0,0,tilt,u-eye[0],v-eye[1]);
    return {i,r,a,b,n,eye,x,y,tilt,zoom,X:x+dx*zoom,Y:y+dy*zoom}
  }

  function actor(g,p,f){
    const {i,r,a,b,n,eye,x,y,tilt,zoom}=p, image=cells[i];
    const [ax,ay,mx,my]=r.arm;
    g.save();
    g.translate(x,y);g.rotate(tilt);g.scale(zoom,zoom);g.translate(-eye[0],-eye[1]);
    // The rear ends of the scarf swing independently about the knot.
    const [sx,sy,sb,sz]=scarfPins[i],scarf=[-5,-6,sx,-6,sx,sy,sb,sz,sb-19,sz+24,175,300,-5,300];
    scarf[2]=sx-16; // stop short of the hair
    scarf[8]=sb-42;scarf[10]=121;
    const wave=.078*sin((f-50)*.157)+.038*sin(f*.27)+.052*ease(104,121,f);
    g.save();pivot(g,sx,sy,wave);
    path(g,[-5,-6,sx-9,-6,sx+9,sy,sb+8,sz+2,sb-27,sz+33,122,308,-5,308]);
    g.clip();g.drawImage(image,0,0);g.restore();
    // Isolate the trailing arm and the compass wrist against the body cel.
    g.save();g.beginPath();g.rect(-10,-10,802,535);
    for(const mask of [r.grip,r.palm,i===3?r.hair:null,scarf])if(mask){
      g.moveTo(mask[0],mask[1]);
      for(let j=2;j<mask.length;j+=2)g.lineTo(mask[j],mask[j+1]);
      g.closePath()
    }
    g.clip('evenodd');g.drawImage(image,0,0);g.restore();
    function joint(mask,cx,cy,angle,rad){
      g.save();g.translate(cx,cy);g.rotate(angle+1.05);
      g.beginPath();g.ellipse(0,0,rad,rad*.93,0,0,TAU);
      g.fillStyle='#1b1640';g.fill();g.restore();
      g.save();pivot(g,cx,cy,angle);path(g,mask);g.clip();g.drawImage(image,0,0);g.restore()
    }
    joint(r.palm,r.other[0],r.other[1],b,19);
    if(i===3){
      g.save();pivot(g,...r.neck,n);
      path(g,[307,1,486,1,484,159,455,146,443,158,417,149,389,129,355,125,307,94]);
      g.clip();g.drawImage(image,0,0);g.restore()
    }else if(i===0){
      g.save();path(g,[462,95,495,103,491,114,464,115]);g.clip();g.drawImage(cells[1],33,2);g.restore()
    }
    if(i===1)poly(g,[491,269,509,296,505,334,481,344,468,340,468,298,484,273],'#282035');
    if(i===2)poly(g,[488,185,515,204,531,278,516,289,493,270,490,210],'#342033');
    joint(r.grip,ax,ay,a,[23,16,19,23,28,31,32][i]);
    g.save();pivot(g,ax,ay,a);g.translate(mx,my);
    // A single rotating needle remains in register with the handle on all cels.
    g.rotate(f*.028+ease(87,127,f)*TAU);
    const rotor=cells[5];
    g.beginPath();g.arc(0,0,i===6?31.6:23,0,TAU);g.clip();
    g.drawImage(rotor,652,132,66,66,-33,-33,66,66);
    g.restore();g.restore()
  }

  // Three focal planes: an outer print burst, a rotating gold astrolabe
  // and a field of luminous graph paper that sweeps behind the silhouette.
  function world(g,p,f){
    const force=ease(96,126,f), push=ease(108,147,f);
    const cx=586-48*ease(49,87,f)+207*force,cy=405-68*ease(45,82,f)+30*push;
    const r=740+52*cos(f*.061);
    const skyFill=g.createRadialGradient(cx,cy,10,cx,cy,r);
    for(const [n,c] of [[0,'#e7ffef'],[.18,'#84fcff'],[.35,'#27b4f9'],[.61,'#1559c4'],[.84,'#101f72'],[1,'#080f40']])
      skyFill.addColorStop(n,c);
    g.fillStyle=skyFill;g.fillRect(0,0,1280,720);
    g.save();g.translate(cx,cy);g.scale(1.27,1);
    const t=(f-45)*.002+force*.15;
    for(let i=0;i<90;i++){
      let a=i*TAU/90+t,da=.008+noise(i)*.051, d=80+noise(i+692)*280-43*push;
      poly(g,[d*cos(a),d*sin(a),1060*cos(a),1060*sin(a),1060*cos(a+da),1060*sin(a+da)],
        i%3===0?'#b3faff36':i%3===1?'#06144839':'#beffff1b')
    }
    g.restore();

    g.save();g.translate(cx,cy);g.rotate(-.21+.1*force);
    const grad=g.createLinearGradient(-800,0,820,0);
    grad.addColorStop(0,'#49adff77');grad.addColorStop(.41,'#adffff0d');grad.addColorStop(.58,'#acffff08');grad.addColorStop(1,'#55dfff77');
    g.beginPath();
    const pan=(f*1.14+force*343)%63;
    for(let i=-16;i<=16;i++){
      const v=i*63-pan;g.moveTo(v*1.22,-650);g.lineTo(v*.78,650);
      g.moveTo(-980,v);g.lineTo(980,v)
    }
    g.strokeStyle=grad;g.lineWidth=1.1;g.stroke();
    const d=390+.94*(f-45)+31*push;
    orbit(g,0,0,d*1.24,d,0,0,TAU,'#ffdc6499',2.1);
    orbit(g,0,0,d*1.24-11,d-11,0,0,TAU,'#fbffff66',1.1);
    orbit(g,0,0,d*1.24-44,d-39,0,f*.025,.8*PI,'#fff7acb8',3);
    orbit(g,0,0,d*1.24+40,d+38,0,-f*.03,.65*PI,'#88faff9a',1.6);
    g.beginPath();
    for(let i=0;i<120;i++){
      const a=i*TAU/120+f*.004+force*.23, l=i%5===0?29:6;
      g.moveTo((d*1.24-2)*cos(a),(d-2)*sin(a));g.lineTo((d*1.24-l)*cos(a),(d-l)*sin(a))
    }
    g.strokeStyle='#fff4abb3';g.lineWidth=1.5;g.stroke();g.restore();

    // Halftone opacity is concentrated at the edges; the face stays clear.
    for(const side of [0,1]){
      g.beginPath();
      for(let j=0;j<42;j++)for(let i=0;i<9;i++){
        const x=side?1280-i*17-(j%2)*8.5:i*17+(j%2)*8.5, y=j*17;
        const q=(1-i/9)*(.72+.28*cos(j*.094+f*.026))*4.5;
        g.moveTo(x-q,y);g.lineTo(x,y-q);g.lineTo(x+q,y);g.lineTo(x,y+q);g.closePath()
      }
      g.fillStyle='#03144677';g.fill()
    }
    // Moving graph of an antiderivative enters behind the shoulder.
    const reveal=sweep(52,95,f), arcY=60*cos(f*.06)-90*push;
    g.save();g.translate(0,arcY);
    g.beginPath();g.rect(0,-160,1280*reveal,1040);g.clip();
    const h=x=>325+.00083*(x-939)**2;
    for(let j=0;j<24;j++){
      const x=j*38+400-((f*1.5)%38),y=h(x);
      if(y>606)continue;
      const v=(1-Math.abs(x-891)/600)*.22;
      g.fillStyle=color(j%2?ice:sky,v);
      g.fillRect(x,y+3,35,607-y);
    }
    line(g,383,611,1310,611,'#b2ffff85',1.6);
    g.beginPath();g.moveTo(140,h(140));g.quadraticCurveTo(939,325-.00083*799*799,1738,h(1738));
    g.lineWidth=4;g.strokeStyle='#a7ffff99';g.stroke();
    const dot=387+((f-45)*9.5)%975;
    flash(g,dot,h(dot),24,sky,.85);circle(g,dot,h(dot),5,white);g.restore();

    for(let i=0;i<64;i++){
      const z=(noise(i*31)+.006*f+.19*push)%1,a=i*2.399-.002*f;
      const u=cos(a),v=sin(a),l=42+z*945,L=l+(18+128*noise(i))*z;
      poly(g,[cx+l*u,cy+l*v,cx+L*u-v*1.62,cy+L*v+u*1.62,cx+L*u+v,cy+L*v-u],i%4?'#cbfbff98':'#fff693c5')
    }
    for(let i=0;i<32;i++){
      let q=noise(i*29),a=i*2.4-.003*f,r=220+(q*355+f*1.39+109*push)%530;
      const x=cx+cos(a)*r*1.32,y=cy+sin(a)*r;
      const s=(.5+.5*sin(f*.119+i*6.87))*(6+q*13);
      spark(g,x,y,s*.82,s,a*.06-.47, i%3===0?gold:white)
    }
  }

  // Integral stroke. A travelling lower and upper bound enclose a luminous
  // area; all samples pass exactly through the gem at the release point.
  function projection(g,p,f){
    const reveal=ease(111,128,f), thrust=ease(119,149,f);
    if(!reveal)return;
    const {X,Y}=p,span=860*reveal,dy=.31-.83*thrust;
    const height=d=>Y+dy*d-.00147*d*d;
    const gradient=g.createLinearGradient(X,Y,X+183,Y+383);
    gradient.addColorStop(0,color('#90ffff',.44*reveal));
    gradient.addColorStop(.55,color('#0ed8ff',.22*reveal));
    gradient.addColorStop(1,'#38dafa00');
    g.beginPath();g.moveTo(X,Y);
    g.quadraticCurveTo(X+span*.5,Y+dy*span*.5,X+span,height(span));
    g.lineTo(X+span,800);g.lineTo(X,800);g.closePath();g.fillStyle=gradient;g.fill();
    for(let i=0;i<18;i++){
      const z=(i*30+f*3)%540;
      if(z>span)continue;
      line(g,X+z,height(z),X+z,765,color(ice,.47*reveal),i%4?1:3)
    }
    g.save();g.globalCompositeOperation='screen';
    for(const [weight,c] of [[72,'#0485ff6e'],[37,'#00d8ff9d'],[15,sky],[6,white]]){
      g.beginPath();g.moveTo(X,Y);
      g.quadraticCurveTo(X+span*.5,Y+dy*span*.5,X+span,height(span));g.strokeStyle=c;g.lineWidth=weight*reveal;g.stroke()
    }
    for(const q of [-1,1]){
      g.beginPath();g.moveTo(X,Y);
      g.quadraticCurveTo(X+span*.5,Y+dy*span*.5+q*71,X+span,height(span)+q*190);g.lineWidth=2.8*reveal;g.strokeStyle=gold;g.stroke()
    }
    for(let i=0;i<15;i++){
      const d=(noise(i*23)+f*.023)%1*span;
      const x=X+d,y=height(d)+sin(i*5.83+f*.1)*74;
      line(g,x,y,x+14,y+(dy-.00294*d)*14,i%3?ice:gold,2.4);
      spark(g,x,y,8,14,f*.015+1,white)
    }
    g.restore()
  }

  function energy(g,p,f){
    const x=p.X,y=p.Y;
    const power=ease(51,88,f), draw=ease(58,101,f), thrust=ease(108,131,f);
    const chime=sin(PI*ease(58,70,f))*.72+sin(PI*ease(70,81,f))*.9+sin(PI*ease(96,108,f))+sin(PI*ease(107,122,f));
    if(power<.001)return;
    // Faint after-trail at the exact past lens locations, no ghost character.
    if(f>55){
      for(let i=1;i<=8;i++){
        const prev=pose(f-i),next=pose(f-i+1);
        line(g,prev.X,prev.Y,next.X,next.Y,color(sky,.4*(1-i/9)),(12-i)*1.9);
        line(g,prev.X,prev.Y,next.X,next.Y,color(white,.77*(1-i/9)),(12-i)*.3)
      }
    }
    g.save();g.globalCompositeOperation='screen';
    const radius=53+power*42+45*thrust+chime*12;
    flash(g,x,y,149+chime*39,sky,.39*power+.28*chime);
    // Each orbit has a separate tilt and a moving specular highlight.
    for(let i=0;i<3;i++){
      const rot=f*.025+i*2.06+thrust*1.2;
      const v=f*.075+i*2.75+thrust*2.45;
      const w=radius*(.99+i*.22),h=radius*(.27+.095*i+.07*cos(f*.118+i));
      orbit(g,x,y,w,h,rot,v,TAU,color(i===0?sky:gold,power*.45),1.1);
      orbit(g,x,y,w,h,rot,v,3.31,color(i===0?ice:gold,power*.93),2.4);
      const xx=w*cos(v),yy=h*sin(v);
      const px=x+xx*cos(rot)-yy*sin(rot),py=y+xx*sin(rot)+yy*cos(rot);
      flash(g,px,py,19,ice,power*.8);spark(g,px,py,12*power,19*power,rot,white)
    }
    const lens=(.23*power+.62*chime+.72*thrust);
    const tilt=-.22-.13*sin(f*.07);
    spark(g,x,y,280*lens,121*lens,tilt,'#3bffffdc');
    spark(g,x,y,213*lens,99*lens,tilt,white);
    spark(g,x,y,64*lens,40*lens,tilt+.7,gold);
    flash(g,x,y,42+11*lens,white,.5*power+.39*chime);
    const scatter=1+draw+thrust*1.1;
    for(let i=0;i<31;i++){
      const z=(noise(i+37)+f*.019+.22*thrust)%1, angle=i*2.398+f*.012;
      const r=(24+z*86)*scatter,dx=cos(angle),dy=sin(angle);
      const a=sin(z*PI)*draw,s=(5+10*z)*a;
      spark(g,x+r*dx,y+r*dy,s*.55,s,.25+angle,i%3?ice:gold)
    }
    g.restore()
  }

  function rush(g,f){
    const speed=ease(94,120,f)+.28*ease(126,146,f);
    if(!speed)return;
    for(let i=0;i<28;i++){
      let v=noise(i+429),x=1850-((v*2100+f*17*(i%3+1)+speed*303)%2100);
      const y=(i%2?11:729)+(i%2?1:-1)*(v*202)+(x-640)*(-.07-.12*speed);
      const w=speed*(82+v*311),h=(.07+.12*speed)*w;
      poly(g,[x,y,x+w,y-h,x+12,y+1+3*speed],color(i%4?ice:gold,.56*speed))
    }
  }

  function draw(g,frame){
    if(!cells)throw new Error('Call FlowCalc.bind(images) before draw');
    const f=Math.max(45,Math.min(149,frame)),p=pose(f);
    g.save();g.lineCap='round';g.lineJoin='round';g.globalCompositeOperation='source-over';g.globalAlpha=1;
    g.beginPath();g.rect(0,0,1280,720);g.clip();
    world(g,p,f);actor(g,p,f);projection(g,p,f);energy(g,p,f);rush(g,f);
    g.restore()
  }
  root.FlowCalc=Object.freeze({files,bind,draw});
})(globalThis);

;
/** 확률과 통계 • 이항분포. 60 Hz actor pass between the eye and dice director.
 * Every transform is a function of the frame, including when seeking backward.
 * The face, palm, and collar positions are measured on the 627x627 cels.
 */
(function (root) {
  'use strict';
  const {sin:S, cos:C, PI, max, min, abs}=Math, circle=PI*2;
  const ivory='#fffcef', honey='#ffda62', pink='#ff67cc';
  const sat=n=>min(1,max(0,n)), lin=(a,b,t)=>sat((t-a)/(b-a));
  const ease=(a,b,t)=>{const q=lin(a,b,t);return q*q*(3-2*q)};
  const rand=i=>{let f=S(137.871*i+15.4)*7434.37;return f-Math.floor(f)};
  const alpha=(c,a)=>c+Math.round(sat(a)*255).toString(16).padStart(2,'0');
  let images=[];
  // Timing, focus eye, then an optional pivot, amplitude, and matte polygon.
  // The matte terminates inside the rim of each cuff to give the wrist overlap.
  const cels=[
    [45,'A0',296,164],
    [53,'A1',296,164,94,476,.13,[4,397,100,397,110,444,119,464,116,482,109,496,96,505,81,502,60,516,4,516]],
    [59,'A2',292,125,108,375,.21,[56,268,158,268,158,332,131,355,127,376,117,385,105,387,95,383,68,360]],
    [65,'A3',292,123,122,331,.13,[0,221,148,221,143,330,130,340,111,343,101,340,83,324,0,311]],
    [74,'C0',284,133,122,331,.09,[0,221,148,221,143,330,130,340,111,343,101,340,83,324,0,311]],
    [78,'C1',283,133,122,331,.10,[0,221,148,221,143,330,130,340,111,343,101,340,83,324,0,311]],
    [82,'C2',278,133],
    [88,'C3',282,146,107,247,.10,[23,72,145,72,151,160,189,183,188,206,133,236,130,252,120,261,105,264,93,260,62,235,22,221]],
    [98,'D0',371,187,178,304,.17,[145,261,187,240,187,170,251,169,270,192,252,244,287,260,286,281,206,310,190,320,170,317,154,308]],
    [108,'D1',392,199],
    [112,'D2',404,168],
    [121,'D3',389,252]
  ];
  const files=cels.map(c=>c[1]+'.webp');
  function points(g,pts){
    for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
    g.closePath();
  }
  function poly(g,pts,c){
    g.beginPath();points(g,pts);g.fillStyle=c;g.fill();
  }
  function ellipse(g,x,y,a,b,r,t,v,w,c){
    g.beginPath();g.ellipse(x,y,a,b,r,t,t+v);g.strokeStyle=c;g.lineWidth=w;g.stroke();
  }
  function spark(g,x,y,w,h,r,c){
    if(w<.2||h<.2)return;
    g.save();g.translate(x,y);g.rotate(r);
    let d=min(w,h)*.115;
    poly(g,[0,-h,d,-d,w,0,d,d,0,h,-d,d,-w,0,-d,-d],c);
    g.restore();
  }
  function glow(g,x,y,r,c,a){
    if(r<1||a<.001)return;
    const l=g.createRadialGradient(x,y,0,x,y,r);
    l.addColorStop(0,alpha(c,a));l.addColorStop(.32,alpha(c,.40*a));l.addColorStop(1,alpha(c,0));
    g.fillStyle=l;g.fillRect(x-r,y-r,2*r,2*r);
  }
  // Concentric paper rays, twin engraved dials, and drifting foil fragments.
  function sky(g,f){
    const turn=ease(83,108,f),push=ease(107,123,f),x=612-125*turn+82*push,y=335+43*S(f*.075);
    let l=g.createRadialGradient(x,y,12,x,y,754);
    l.addColorStop(0,'#fff7c9');l.addColorStop(.16,'#ffa9bd');l.addColorStop(.35,'#de3c90');
    l.addColorStop(.62,'#76238a');l.addColorStop(1,'#180e47');
    g.fillStyle=l;g.fillRect(0,0,1280,720);
    g.save();g.translate(x,y);g.rotate(.0038*f+.14*turn);
    for(let j=0;j<93;j++){
      let a=55+363*rand(j+34),b=1080,w=12+27*rand(j*57);
      g.rotate(circle/93);
      poly(g,[a,0,b,-w,b,w*.36],j%2?'#ffcdff21':'#2a075131');
      let k=201+((f*(2+j%5+push*8)+rand(66+j)*700)%758);
      poly(g,[k,0,k+160,-1.5,k+200,1.4],j%4?'#fffced4a':'#ffe190df');
    }
    g.restore();
    for(let j=0;j<2;j++){
      g.save();g.translate(x+62-j*26,y);g.rotate((j?1:-1)*f*.012);
      let r=397+95*j+31*C(f*.048)+push*89;
      ellipse(g,0,0,r,r,0,0,circle,j?3:1.4,'#ffeb9fad');
      ellipse(g,0,0,r-9,r-9,0,.8,3.62,1.3,'#fff6c485');
      for(let n=0;n<64;n++){
        g.rotate(circle/64);
        if(n%8===0)spark(g,r,0,21,16,0,honey);
        else if(!j){g.fillStyle='#ffefc384';g.fillRect(r,-1,n%4?9:22,2)}
      }
      g.restore();
    }
  }
  function dust(g,f){
    for(let i=0;i<50;i++){
      let x=1360-((f*(1+rand(i+72)*1.8)+rand(i)*1410)%1410),y=780-((f*(1+rand(i+39)*2.4)+rand(i+13)*845)%845);
      let w=3+14*(C(f*.066+i*2)**8)*rand(i+4);
      if(x>633&&x<1080&&y<415)continue;
      spark(g,x,y,w,1.55*w,i+f*.018,i%4?'#fff7ccd9':'#ff83ca');
    }
  }
  // Track the near eye through the anticipation, pull back for the toss, then
  // follow the throwing shoulder. No scale changes along a single axis.
  function camera(f){
    const pull=ease(44,70,f),wind=ease(73,96,f),release=ease(95,111,f),punch=ease(106,115,f),lower=ease(116,124,f),exit=ease(124,145,f);
    let x=783+97*pull-44*wind+206*release-76*punch-12*lower+621*exit;
    let y=271-73*pull+21*wind-7*release-44*punch+115*lower-72*exit;
    let z=2.61-1.06*pull+.36*wind-.36*release+.17*punch-.17*lower+.18*exit;
    let r=-.08+.09*pull-.083*wind+.096*release-.049*punch+.055*lower;
    return {x,y,z,r};
  }
  function actor(g,f){
    let i=0;
    while(i+1<cels.length&&f>=cels[i+1][0])i++;
    const [start,name,ex,ey,px,py,amp,cut]=cels[i],end=cels[i+1]?.[0]||139;
    const frame=images[i],{x,y,z,r}=camera(f),v=lin(start,end,f);
    const tilt=(i===2||i===7||i===8||i===10?-1:1)*(amp||0)*(1-2*ease(0,1,v));
    g.save();g.translate(x,y);g.rotate(r);g.scale(z,z);g.translate(-ex,-ey);
    const draw=()=>g.drawImage(frame,0,0,627,619,0,0,627,619);
    if(cut){
      // Rigid joint with overlap along the sleeve to conceal the pivot.
      // Sleeve lining remains behind the wrist at large rotation angles.
      g.beginPath();g.ellipse(px,py+2,i===8?23:20,13,0,0,circle);g.fillStyle='#351639';g.fill();
      g.save();g.beginPath();g.rect(-2,-2,632,632);g.moveTo(cut[0],cut[1]);points(g,cut);
      g.clip('evenodd');draw();g.restore();
      g.save();g.translate(px,py);g.rotate(tilt);g.translate(-px,-py);
      g.beginPath();points(g,cut);g.clip();draw();g.restore();
    }else draw();
    if(i>=2){
      let glint=max(0,1-abs(f-64)/5)+max(0,1-abs(f-95)/5);
      glow(g,ex,ey,43,'#fd8dee',glint*.67);
      spark(g,ex,ey,56*glint,15*glint,-.15,ivory);
    }
    g.restore();
  }
  // Cubic Hermite paths give a single tangent across each toss, catch and shot.
  // Column order: frame, x, y, projected edge, dx, dy, dEdge (per frame).
  const track=[
    [60,570,483,0,-15,-18,0],
    [66,441,317,70,-12,-21,7],
    [75,430,210,104,1,-3,2],
    [83,417,164,119,-8,-2,2],
    [91,336,221,141,1,14,2],
    [99,481,340,127,17,2,-4],
    [105,602,322,91,3,-5,-4],
    [109,538,297,82,-33,-4,2],
    [115,311,274,124,-23,3,11],
    [124,227,331,211,-2,6,6],
    [134,278,366,219,14,0,-4],
    [150,640,371,182,25.2,-1,0]
  ];
  function path(f){
    let i=0;
    while(i<track.length-2&&f>track[i+1][0])i++;
    const a=track[i],b=track[i+1],h=b[0]-a[0],v=lin(a[0],b[0],f),q=v*v*(3-2*v);
    const p=j=>a[j]*(1-q)+b[j]*q+h*v*(1-v)*((1-v)*a[j+3]-v*b[j+3]);
    return {x:p(1),y:p(2),size:p(3)};
  }
  function streak(g,f,k,col,w){
    g.beginPath();
    for(let m=0;m<=32;m++){
      let t=m/32,{x,y,size}=path(f-k*t);
      g.lineTo(x,y+size*w*t);
    }
    g.lineWidth=abs(w)>1.3?2:4;g.strokeStyle=col;g.stroke();
  }
  function cast(g,f,host){
    if(f<=60)return;
    const {x,y,size}=path(f),phase=(f-150)*.707/54;
    const charge=ease(60,70,f),fade=1-ease(132,147,f);
    const spin=(f-150)*.067+.51*fade*S(.084*(f-103));
    if(f<147){
      let swish=(ease(106,114,f)+ease(61,65,f)*(1-ease(65,74,f)))*fade;
      if(swish>.01){
        streak(g,f,7.3,alpha('#ffe374',swish*.88),.86);
        streak(g,f,8.1,alpha('#ffc6ef',swish*.78),1.38);
        streak(g,f,4.6,alpha('#fff8cd',swish*.86),-.62);
      }
      glow(g,x,y,size*1.8,'#ff75d4',.53*charge*fade);
    }
    // Lead and finale use the exact same model, perspective, highlights and lens.
    let lead=ease(104,117,f);
    if(lead>0){
      const s=1+.045*lead;
      g.save();g.globalAlpha=lead;host.ccDiceLead(g,phase,{x:640+(x-640)*s/1.045,y:360+(y-360)*s/1.045,size:size*s/1.045,spin,radius:175-(1-lead)*67});g.restore();
    }
    if(lead<1){
      if(size>.04)host.ccDie(g,640+(x-640)*(1+.045*lead),360+(y-360)*(1+.045*lead),size*(1+.045*lead),-.55+circle*(spin-.66),-.51-1.35*circle*(spin-.66),-.25+.76*circle*(spin-.66));
      for(let i=0;i<2;i++){
        const a=f*.097+PI*i;
        ellipse(g,x,y,size*1.07,size*.57,.65*S(f*.05)+i*1.42,a,4.2,2.8,alpha(i?honey:ivory,charge*.89*(1-lead)));
      }
      spark(g,x-size*.53,y-size*.39,size*.27,size*.43,f*.04,alpha(ivory,1-lead));
    }
    let burst=S(PI*ease(103,116,f)),wave=ease(106,122,f);
    if(burst>0){
      glow(g,x,y,344*burst,'#fff5bf',.44*burst);
      spark(g,x,y,610*burst,59*burst,.04,alpha(ivory,.86*burst));
      spark(g,x,y,68*burst,330*burst,.04,alpha(honey,.68*burst));
    }
    if(wave>0&&wave<1){
      for(let j=0;j<27;j++){
        let a=rand(j+38)*circle,r=wave*(335+365*rand(2*j+61));
        spark(g,564+C(a)*r,307+S(a)*r,(1-wave)*(43+72*rand(j)),7*(1-wave),a,j%2?honey:ivory);
      }
    }
  }
  function draw(g,frame,host=globalThis.window||root){
    if(!images.length)throw new Error('FlowStat.bind must run before the actor pass');
    const f=min(150,max(45,frame)),enter=ease(123,138,f);
    g.save();g.lineCap='round';g.lineJoin='round';g.imageSmoothingEnabled=true;
    g.beginPath();g.rect(0,0,1280,720);g.clip();
    if(enter>0)host.ccDiceLead(g,(f-150)*.707/54,null);
    if(enter<1){
      if(enter>0){
        g.save();
        let left=1770*enter-320;
        poly(g,[left-16,0,1550,0,1550,720,left+232,720],honey);
        g.beginPath();points(g,[left,0,1550,0,1550,720,left+250,720]);g.clip();
      }
      sky(g,f);actor(g,f);dust(g,f);
      if(enter>0)g.restore();
    }
    cast(g,f,host);g.restore();
  }
  root.FlowStat={files,bind(a){if(a.length!==files.length||a.some(v=>!v))throw new Error('Incomplete statistics cels');images=a.slice()},draw};
})(globalThis);

;

})(window)
const ids=['calculus','statistics'],films=[window.FlowCalc,window.FlowStat],loaded=new Set(),busy=new Map()
function files(id){
 const a=films[ids.indexOf(id)]
 if(!a)throw Error('Unknown subject '+id)
 return [...a.files]
}
function bind(id,imgs){
 if(imgs.length!==files(id).length||imgs.some(v=>!v))throw Error('Missing cinema source '+id)
 films[ids.indexOf(id)].bind(imgs);loaded.add(id)
}
async function load(id,base='cut/'){
 if(loaded.has(id))return true
 if(!busy.has(id))busy.set(id,Promise.all(files(id).map(file=>new Promise((resolve,reject)=>{
   const img=new Image()
   img.onerror=()=>reject(Error('컷인 원화를 찾을 수 없어. '+id+'/'+file))
   img.onload=()=>resolve(img)
   img.src=base+(base&&!base.endsWith('/')?'/':'')+id+'/'+file
 }))).then(imgs=>{bind(id,imgs);return true}).finally(()=>busy.delete(id)))
 return busy.get(id)
}
function draw(g,id,f){
 if(!loaded.has(id)||!Number.isFinite(f))return false
 const k=ids.indexOf(id)
 f=Math.max(0,Math.min(239,Math.floor(f)))
 window.ccActor=ctx=>{ctx.save();try{films[k].draw(ctx,f,window)}finally{ctx.restore()}}
 try{window.ccCine(g,k,f)}finally{window.ccActor=null}
 return true
}
root.FlowCut=Object.freeze({files,bind,load,ready:id=>loaded.has(id),draw,frames:240,fps:60})
})(globalThis)
