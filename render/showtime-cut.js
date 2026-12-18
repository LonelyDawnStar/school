// SHOWTIME 0.19.3. The project CutDirector and the original ScienceCut blink share the same timebase.
(function(root){'use strict';const window={};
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
  window.ccEye = function ccEye(g, k, u, custom) {

    const f = k!==2;
    u = clamp(u);
    const [ink,ink2,dark,shade,light,hair,flash,skin,cool,neon,accent,hot] = custom?.palette ?? [
      ['#210e25','#883029','#8a2a17','#c54814','#ffbc4b','#fe6816','#fff8cc','#ffe3ce','#d1a0ff','#751ece','#e8c2ff','#fff3f8'],
      ['#090f26','#0e1d32','#102c36','#0b343a','#51c596','#11604e','#e4ffaf','#ffdec9','#83ffc3','#0ab275','#c0ffaf','#fffdcc'],
      ['#100c25','#241a38','#14132f','#252044','#695e9b','#2c2848','#ffd242','#ffb874','#ffce35','#ed8207','#fff48c','#fffbc4']
    ][k],c={ink,ink2,dark,shade,light,lock:hair,flash,skin,cool,neon,accent,hot};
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
      [0, k===2?"#8f3242":f?"#a44677":"#933e4c"],
      [0.38, k===2?"#d97250":f?"#ed94a6":"#f89575"],
      [0.76, c.skin],
      [1, k===2?"#ffba7c":f?"#fde5ea":"#fff1da"],
    );
    g.fillRect(-320, -380, 1960, 1480);
    fill(
      "M88 623 Q353 380 922 307 L1314 163 1283 940 44 897Z",
      c.skin,
    );
    fill(
      "M235 629 Q341 584 430 574 Q298 509 309 439 L220 469 175 579Z",
      k===2?"#da7656":f?"#ffbbca":"#ef9c7d",
    );
    fill(
      "M216 365 L325 476 303 414 402 367 443 463 421 583 355 475 328 497Z",
      k===2?"#c5624d":f?"#fac1ca":"#faaa86",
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
      fill("M232 275 Q576 -50 1095 37 Q590 -97 232 275Z", c.dark, c.ink, 4);
      fill("M312 368 Q617 27 988 129 Q650 23 364 328Z", "#6b2646");
      fill("M228 324 Q474 86 730 83 Q472 96 228 324Z", "#862655");
    } else {
      fill(
        "M148 385 Q678 70 1103 81 Q899 73 711 135 L843 115 Q683 149 385 293 L449 254 Q298 368 148 385Z",
        c.dark,
        c.ink,
        6,
      );
      fill("M201 369 Q445 241 671 163 L354 289 449 235Z", c.lock);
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

          [0.24, custom?.palette[1] ?? ["#44145e","#133940","#632339"][k]],
          [0.57, custom?.palette[9] ?? ["#9134e9","#09a571","#bd6206"][k]],
          [0.79, cool],
          [0.96, accent],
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
      oval(0, -8, 88, 94, ["#2e1048","#062a29","#351a19"][k]);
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

      for(let j=0;j<2;j++) {
        g.beginPath();g.ellipse(0,0,146,74+j*18,rot+u*2.5+j*1.5,0,full);
        g.strokeStyle=accent+"8a";g.lineWidth=2.3;g.stroke();
      }
      glow(0,0,111,accent,.6);
      if(custom)custom.emblem(g,u,pulse);else insignia(g,k,u,pulse);
      star(-53,37,29+14*pulse,"#fffbe2",1.13,-.16);
      star(53,-46,22,"white",1.27,.26);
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
    ribbon(rim, rim2, f ? "#584661" : "#742e41");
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
      f ? "#403353" : "#523543",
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
        [0.51, !custom && k===2 && n>=(13) && n<=(13)+1 ? "#ffbd1a" : c.lock],
        [0.8, c.shade],
        [1, c.ink2],
      );
      const p = ribbon(a, b, l, c.ink, thin ? 2 : 4.7);
      if (thin) return;
      ribbon(seg(0.03), seg(0.34), c.ink2+"91");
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
        c.flash+"ab",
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

const {PI,sin,cos,pow,sqrt,abs}=Math, TAU=2*PI, ink="#100d2b", white="#fffef6";
const ids=["art","music","physical-education"],cache=new Map(),files={"art":["stage.webp","poses-0.webp","poses-1.webp"],"music":["stage.webp","poses-0.webp","poses-1.webp"],"physical-education":["stage.webp","poses-0.webp","poses-1.webp","poses-2.webp","tiger.webp"]},tracks={"art":[{"page":0,"rect":[0,0,284,420],"head":[159,102],"unit":116,"tip":[213,393],"phase":"load","t":36},{"page":0,"rect":[284,0,304,419],"head":[185,102],"unit":116,"tip":[184,388],"phase":"load","t":39},{"page":0,"rect":[588,0,326,409],"head":[208,103],"unit":116,"tip":[169,378],"phase":"load","t":42},{"page":0,"rect":[914,0,321,402],"head":[209,101],"unit":117,"tip":[132,375],"phase":"load","t":45},{"page":0,"rect":[1235,0,330,403],"head":[226,108],"unit":117,"tip":[76,377],"phase":"load","t":48},{"page":0,"rect":[1565,0,365,395],"head":[265,116],"unit":117,"tip":[69,368],"phase":"load","t":51},{"page":0,"rect":[1930,0,369,395],"head":[273,122],"unit":118,"tip":[53,360],"phase":"load","t":54},{"page":0,"rect":[0,420,397,388],"head":[305,123],"unit":118,"tip":[42,329],"phase":"load","t":56},{"page":0,"rect":[397,420,451,389],"head":[366,132],"unit":118,"tip":[34,311],"phase":"load","t":58},{"page":0,"rect":[848,420,407,388],"head":[283,109],"unit":109,"tip":[11,203],"phase":"swing","t":60},{"page":0,"rect":[1255,420,407,389],"head":[272,110],"unit":109,"tip":[14,106],"phase":"swing","t":62},{"page":0,"rect":[1662,420,393,389],"head":[259,110],"unit":109,"tip":[21,56],"phase":"swing","t":63},{"page":0,"rect":[2055,420,348,401],"head":[218,122],"unit":109,"tip":[122,21],"phase":"swing","t":64},{"page":0,"rect":[0,821,317,413],"head":[179,133],"unit":109,"tip":[138,19],"phase":"swing","t":65},{"page":0,"rect":[317,821,308,400],"head":[170,120],"unit":109,"tip":[194,21],"phase":"swing","t":68},{"page":0,"rect":[625,821,283,388],"head":[148,108],"unit":109,"tip":[265,38],"phase":"swing","t":70},{"page":0,"rect":[908,821,333,366],"head":[159,108],"unit":111,"tip":[318,61],"phase":"turn","t":73},{"page":0,"rect":[1241,821,348,376],"head":[165,109],"unit":111,"tip":[332,139],"phase":"turn","t":76},{"page":0,"rect":[1589,821,312,375],"head":[169,112],"unit":111,"tip":[296,242],"phase":"turn","t":78},{"page":0,"rect":[1901,821,318,391],"head":[170,113],"unit":111,"tip":[241,361],"phase":"turn","t":80},{"page":0,"rect":[2219,821,351,409],"head":[196,128],"unit":111,"tip":[241,381],"phase":"turn","t":82},{"page":0,"rect":[0,1234,356,383],"head":[218,133],"unit":111,"tip":[243,336],"phase":"turn","t":84},{"page":0,"rect":[356,1234,321,403],"head":[172,106],"unit":119,"tip":[244,305],"phase":"thrust","t":88},{"page":0,"rect":[677,1234,311,402],"head":[169,105],"unit":119,"tip":[250,273],"phase":"thrust","t":92},{"page":0,"rect":[988,1234,292,402],"head":[167,105],"unit":119,"tip":[269,244],"phase":"thrust","t":96},{"page":0,"rect":[1280,1234,316,402],"head":[161,105],"unit":119,"tip":[301,225],"phase":"thrust","t":100},{"page":0,"rect":[1596,1234,353,402],"head":[176,105],"unit":119,"tip":[340,211],"phase":"thrust","t":104},{"page":0,"rect":[1949,1234,399,402],"head":[196,105],"unit":119,"tip":[386,192],"phase":"thrust","t":108},{"page":0,"rect":[0,1637,408,399],"head":[200,103],"unit":119,"tip":[394,187],"phase":"thrust","t":111},{"page":1,"rect":[0,0,491,369],"head":[188,114],"unit":120,"tip":[473,186],"phase":"strike","t":114},{"page":1,"rect":[491,0,624,367],"head":[260,114],"unit":120,"tip":[607,191],"phase":"strike","t":116},{"page":1,"rect":[1115,0,696,344],"head":[301,112],"unit":120,"tip":[678,172],"phase":"strike","t":117},{"page":1,"rect":[0,369,754,328],"head":[328,120],"unit":120,"tip":[738,174],"phase":"strike","t":118},{"page":1,"rect":[754,369,752,313],"head":[317,115],"unit":120,"tip":[735,175],"phase":"strike","t":124}],"music":[{"page":0,"rect":[2,2,488,488],"head":[273,80],"unit":115,"tip":[215,342],"phase":"ready","base":[264,324],"key":[217,342],"t":36},{"page":0,"rect":[514,2,480,489],"head":[271,91],"unit":115,"tip":[232,313],"phase":"ready","base":[256,324],"key":[232,334],"t":40},{"page":0,"rect":[1026,2,484,489],"head":[284,99],"unit":115,"tip":[233,329],"phase":"ready","base":[259,324],"key":[233,335],"t":44},{"page":0,"rect":[1538,2,494,489],"head":[306,117],"unit":115,"tip":[238,336],"phase":"play","base":[269,323],"key":[238,339],"t":48},{"page":0,"rect":[2,514,488,489],"head":[317,131],"unit":115,"tip":[242,338],"phase":"play","base":[263,323],"key":[242,338],"t":56},{"page":0,"rect":[514,514,495,489],"head":[327,145],"unit":115,"tip":[242,359],"phase":"play","base":[270,324],"key":[242,348],"t":64},{"page":0,"rect":[1026,514,486,497],"head":[268,123],"unit":127,"tip":[194,377],"phase":"glissando","base":[226,349],"key":[194,377],"t":72},{"page":0,"rect":[1538,514,493,485],"head":[293,134],"unit":127,"tip":[247,353],"phase":"glissando","base":[233,336],"key":[247,343],"t":80},{"page":0,"rect":[2,1026,491,488],"head":[311,145],"unit":127,"tip":[295,322],"phase":"glissando","base":[230,338],"key":[295,317],"t":88},{"page":0,"rect":[514,1026,491,473],"head":[334,157],"unit":127,"tip":[326,286],"phase":"glissando","base":[230,320],"key":[326,285],"t":96},{"page":0,"rect":[1026,1026,474,486],"head":[307,142],"unit":123,"tip":[287,334],"phase":"play","base":[234,330],"key":[287,318],"t":98},{"page":0,"rect":[1538,1026,470,488],"head":[298,132],"unit":123,"tip":[247,341],"phase":"play","base":[230,333],"key":[247,335],"t":99},{"page":0,"rect":[2,1538,473,493],"head":[303,120],"unit":123,"tip":[217,366],"phase":"play","base":[232,339],"key":[217,348],"t":100},{"page":0,"rect":[514,1538,473,491],"head":[283,106],"unit":123,"tip":[189,368],"phase":"play","base":[233,338],"key":[189,360],"t":101},{"page":0,"rect":[1026,1538,476,491],"head":[271,98],"unit":123,"tip":[192,292],"phase":"lift","base":[235,338],"key":[196,357],"t":103},{"page":0,"rect":[1538,1538,483,495],"head":[278,99],"unit":123,"tip":[212,250],"phase":"lift","base":[249,343],"key":[199,363],"t":105},{"page":1,"rect":[2,2,492,491],"head":[280,82],"unit":123,"tip":[220,107],"phase":"lift","base":[254,339],"key":[206,359],"t":107},{"page":1,"rect":[514,2,508,495],"head":[285,94],"unit":123,"tip":[314,9],"phase":"lift","base":[267,344],"key":[212,364],"t":109},{"page":1,"rect":[1026,2,490,491],"head":[295,74],"unit":121,"tip":[248,43],"phase":"lift","base":[261,353],"key":[210,366],"t":113},{"page":1,"rect":[1538,2,488,491],"head":[305,102],"unit":121,"tip":[236,197],"phase":"downswing","base":[256,352],"key":[208,365],"t":116},{"page":1,"rect":[2,514,493,482],"head":[338,115],"unit":121,"tip":[210,345],"phase":"downswing","base":[261,344],"key":[218,355],"t":119},{"page":1,"rect":[514,514,487,489],"head":[360,146],"unit":121,"tip":[210,379],"phase":"slam","base":[258,353],"key":[210,369],"t":120},{"page":1,"rect":[1026,514,493,498],"head":[356,189],"unit":121,"tip":[213,393],"phase":"slam","base":[262,362],"key":[213,383],"t":124},{"page":1,"rect":[1538,514,489,498],"head":[369,199],"unit":121,"tip":[213,391],"phase":"slam","base":[256,361],"key":[213,382],"t":125},{"page":1,"rect":[2,1026,468,498],"head":[329,212],"unit":119,"tip":[199,396],"phase":"slam","base":[238,359],"key":[199,382],"t":126},{"page":1,"rect":[514,1026,470,495],"head":[343,211],"unit":119,"tip":[131,383],"phase":"release","base":[242,352],"key":[152,388],"t":127},{"page":1,"rect":[1026,1026,470,494],"head":[339,181],"unit":119,"tip":[26,360],"phase":"release","base":[245,354],"key":[152,388],"t":128},{"page":1,"rect":[1538,1026,468,475],"head":[313,111],"unit":116,"tip":[43,284],"phase":"release","base":[245,334],"key":[198,352],"t":130},{"page":1,"rect":[2,1538,509,474],"head":[315,75],"unit":116,"tip":[40,263],"phase":"release","base":[285,331],"key":[232,350],"t":132},{"page":1,"rect":[514,1538,492,475],"head":[296,74],"unit":116,"tip":[20,208],"phase":"release","base":[268,335],"key":[216,359],"t":135},{"page":1,"rect":[1026,1538,498,476],"head":[305,66],"unit":116,"tip":[21,205],"phase":"release","base":[279,336],"key":[223,359],"t":138},{"page":1,"rect":[1538,1538,507,476],"head":[300,60],"unit":116,"tip":[31,221],"phase":"release","base":[280,334],"key":[224,357],"t":141}],"physical-education":[{"page":0,"rect":[1,1,339,392],"head":[263,75],"unit":107,"tip":[294,341],"phase":"toss","t":36},{"page":0,"rect":[421,1,347,393],"head":[239,72],"unit":104,"tip":[300,324],"phase":"toss","t":41},{"page":0,"rect":[841,1,355,393],"head":[223,65],"unit":97,"tip":[308,272],"phase":"toss","t":46},{"page":0,"rect":[1261,1,379,394],"head":[226,57],"unit":92,"tip":[335,192],"phase":"toss","t":50},{"page":0,"rect":[1681,1,398,398],"head":[209,58],"unit":90,"tip":[356,166],"phase":"toss","t":54},{"page":0,"rect":[2101,1,403,397],"head":[203,52],"unit":92,"tip":[362,125],"phase":"toss","t":58},{"page":0,"rect":[1,421,407,388],"head":[217,61],"unit":92,"tip":[368,129],"phase":"load","t":60},{"page":0,"rect":[421,421,394,383],"head":[213,60],"unit":92,"tip":[358,90],"phase":"load","t":63},{"rect":[0,0,315,403],"head":[207,36],"unit":56,"hip":[169,223],"foot":[35,398],"tip":[63,207],"guide":[288,126],"phase":"step","t":66,"page":1},{"rect":[400,0,395,397],"head":[229,37],"unit":55,"hip":[190,216],"foot":[45,394],"tip":[73,207],"guide":[364,198],"phase":"step","t":68,"page":1},{"rect":[800,0,352,400],"head":[218,35],"unit":54,"hip":[172,209],"foot":[279,397],"tip":[48,182],"guide":[320,221],"phase":"step","t":70,"page":1},{"rect":[1200,0,274,392],"head":[232,36],"unit":54,"hip":[162,214],"foot":[208,387],"tip":[34,154],"guide":[90,153],"phase":"plant","t":72,"page":1},{"rect":[1600,0,293,390],"head":[253,31],"unit":54,"hip":[157,211],"foot":[149,384],"tip":[39,152],"guide":[71,144],"phase":"plant","t":74,"page":1},{"rect":[0,410,302,379],"head":[253,36],"unit":56,"hip":[163,195],"foot":[168,374],"tip":[39,105],"guide":[50,109],"phase":"plant","t":76,"page":1},{"rect":[400,410,291,351],"head":[243,37],"unit":56,"hip":[127,196],"foot":[138,345],"tip":[35,196],"guide":[75,211],"phase":"plant","t":78,"page":1},{"rect":[800,410,267,357],"head":[182,39],"unit":55,"hip":[106,198],"foot":[93,353],"tip":[175,244],"guide":[242,240],"phase":"plant","t":81,"page":1},{"rect":[1200,410,308,396],"head":[156,35],"unit":53,"hip":[138,214],"foot":[112,392],"tip":[240,186],"guide":[277,165],"phase":"rise","t":83,"page":1},{"rect":[1600,410,308,404],"head":[141,30],"unit":51,"hip":[137,195],"foot":[77,398],"tip":[241,47],"guide":[280,64],"phase":"rise","t":85,"page":1},{"rect":[0,820,248,386],"head":[135,31],"unit":50,"hip":[139,211],"foot":[29,378],"tip":[74,64],"guide":[224,21],"phase":"cock","t":88,"page":1},{"rect":[400,820,274,378],"head":[141,41],"unit":51,"hip":[168,228],"foot":[73,374],"tip":[68,63],"guide":[247,26],"phase":"cock","t":91,"page":1},{"rect":[800,820,300,344],"head":[145,53],"unit":51,"hip":[180,235],"foot":[93,339],"tip":[71,56],"guide":[279,23],"phase":"cock","t":95,"page":1},{"rect":[3,3,516,479],"t":99,"head":[249,75],"unit":117,"tip":[107,120],"phase":"windup","page":2},{"rect":[524,3,509,477],"t":101,"head":[253,70],"unit":117,"tip":[84,99],"phase":"windup","page":2},{"rect":[1038,3,512,488],"t":103,"head":[246,64],"unit":116,"tip":[98,37],"phase":"windup","page":2},{"rect":[1555,3,486,477],"t":105,"head":[268,67],"unit":116,"tip":[122,40],"phase":"windup","page":2},{"rect":[2046,3,480,502],"t":107,"head":[274,89],"unit":116,"tip":[130,29],"phase":"windup","page":2},{"rect":[3,510,494,520],"t":108,"head":[286,107],"unit":116,"tip":[107,33],"phase":"windup","page":2},{"rect":[502,510,478,498],"t":109,"head":[263,119],"unit":114,"tip":[152,47],"phase":"windup","page":2},{"rect":[985,510,445,516],"t":111,"head":[265,173],"unit":111,"tip":[181,47],"phase":"windup","page":2},{"rect":[1435,510,455,691],"t":113,"head":[292,232],"unit":134,"tip":[304,76],"phase":"windup","page":2},{"rect":[1895,510,444,696],"t":114,"head":[293,260],"unit":135,"tip":[356,84],"phase":"windup","page":2},{"rect":[3,1211,483,702],"t":115,"head":[259,269],"unit":140,"tip":[395,84],"phase":"windup","page":2},{"rect":[491,1211,515,613],"t":116,"head":[223,171],"unit":142,"tip":[405,40],"phase":"contact","page":2},{"rect":[1011,1211,540,559],"t":120,"head":[218,116],"unit":137,"tip":[439,32],"phase":"follow","page":2},{"rect":[1556,1211,588,504],"t":121,"head":[312,72],"unit":134,"tip":[532,155],"phase":"follow","page":2},{"rect":[3,1918,507,444],"t":123,"head":[266,63],"unit":114,"tip":[469,180],"phase":"follow","page":2},{"rect":[515,1918,480,456],"t":125,"head":[300,74],"unit":116,"tip":[429,375],"phase":"follow","page":2},{"rect":[1000,1918,409,466],"t":127,"head":[345,69],"unit":116,"tip":[334,411],"phase":"follow","page":2},{"rect":[1414,1918,508,462],"t":130,"head":[433,156],"unit":118,"tip":[41,398],"phase":"follow","page":2}]};
const clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,t)=>a+(b-a)*t;
const fract=x=>x-Math.floor(x), seed=x=>fract(sin(137.35*x+.18)*1632.623);
const lin=(a,b,f)=>clamp((f-a)/(b-a));
function ease(a,b,f){const t=lin(a,b,f);return t*t*(3-2*t)}
function place(g,x,y,r=0,s=1,h=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,h)}
function box(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function shape(g,d,c,b,w=1){
 const p=typeof d==='string'?new Path2D(d):d;
 if(c){g.fillStyle=c;g.fill(p)}
 if(b){g.lineWidth=w;g.strokeStyle=b;g.stroke(p)}
 return p;
}
function poly(g,xy,col,b,w){
 const path=new Path2D();path.moveTo(xy[0],xy[1]);
 for(let i=2;i<xy.length;i+=2)path.lineTo(xy[i],xy[i+1]);path.closePath();return shape(g,path,col,b,w)
}
function dot(g,x,y,r,c,b,w,h=r){
 const path=new Path2D();path.ellipse(x,y,r,h,0,0,TAU);return shape(g,path,c,b,w)
}
function line(g,x,y,xx,yy,col,w){
 g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.strokeStyle=col;g.lineWidth=w;g.stroke()
}
function grad(g,x,y,w,h,...cs){const q=g.createLinearGradient(x,y,w,h);cs.forEach((s,i)=>q.addColorStop(i/(cs.length-1),s));return q}
function glow(g,x,y,r,c,alpha=.6){
 if(r<=0||alpha<=0)return;
 const h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,c);h.addColorStop(.29,c+'99');h.addColorStop(1,c+'00');
 g.save();g.globalCompositeOperation='screen';g.globalAlpha*=clamp(alpha);box(g,x-r,y-r,2*r,2*r,h);g.restore()
}
function spark(g,x,y,r,col=white,a=0,h=1){
 if(r<.1)return;
 place(g,x,y,a,r,r*h);shape(g,'M0 -1 Q.04 -.08 1 0 Q.04 .06 0 1 Q-.05 .07 -1 0 Q-.07 -.05 0 -1Z',col);g.restore();
}
function burst(g,x,y,f,weight,color=white,n=65){
 if(weight<=0)return;
 g.save();g.globalAlpha*=clamp(weight);g.translate(x,y);
 for(let i=0;i<n;i++){
  const a=seed(i)*TAU, r=180+fract(seed(i+5821)+f*.028)*890;
  g.save();g.rotate(a);poly(g,[r,0,r+45+236*seed(i+84),-2-i%4,r+296,2],i%3?color:'#ffffffac');g.restore()
 }
 g.restore()
}
function camera(g,img,z=1,ox=0,oy=0,angle=0){
 place(g,640+ox,360+oy,angle,z);g.drawImage(img,-640,-360,1280,720);g.restore();
}
const opening=CutDirector.timeline(window,[
 {colors:["#3c155c","#ffdb39","#b645f1","#ff9538"],width:585,labels:["미술","ART","살아난 화폭","LIVING CANVAS"]},
 {colors:["#093f46","#6ffdd1","#ff3667","#8aefbc"],width:692,labels:["음악","MUSIC","앙코르 웨이브","ENCORE WAVE"]},
 {colors:["#122866","#ffd242","#2070fb","#ffbf29"],width:593,labels:["체육","P.E.","매치 포인트","MATCH POINT"]}
]);
const fade=(g,a,fn)=>{if(a<=0)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()};
const beat=(f,t,s=5)=>Math.exp(-(((f-t)/s)**2));
const tg=(a,b,f)=>1-(1-lin(a,b,f))**3;
const gold='#ffda28',mint='#53ffce',pink='#ff3969',blue='#1761eb',violet='#9323d9';
function ring(g,x,y,r,c,w=3,h=1,a=0){
 if(r<.01||w<.01)return;
 g.beginPath();g.ellipse(x,y,r,r*h,a,0,TAU);g.strokeStyle=c;g.lineWidth=w;g.stroke();
}
function ball(g,x,y,r,a){
 if(r<.1)return;
 place(g,x,y,a,r/100);dot(g,0,0,99,white,ink,7);
 g.save();g.beginPath();g.arc(0,0,99,0,TAU);g.clip();
 for(let i=0;i<3;i++){
  g.rotate(TAU/3);
  shape(g,'M0 0 Q-30 -58 4 -106 A106 106 0 0 1 65 -84 Q20 -69 0 0Z',i===1?'#0c42d3':'#ffce00',ink,2.2);
  shape(g,'M0 0 Q20 -69 65 -84 Q89 -61 101 -34 Q34 -26 0 0Z',i===1?'#ffce00':'#1448c3',ink,2.2);
  shape(g,'M0 0 Q34 -26 101 -34 Q111 19 89 57 Q44 -3 0 0',white,ink,2.2);
  shape(g,'M0 0 Q-8 -42 27 -93 M0 0 Q26 -48 86 -59 M0 0 Q46 -14 102 12',null,'#050d46aa',1.6);
 }
 g.rotate(-a);
 const d=g.createRadialGradient(-20,-29,23,0,0,98);d.addColorStop(0,'#fffff665');d.addColorStop(.59,'#ffffff00');d.addColorStop(.91,'#14083870');d.addColorStop(1,'#142394a0');
 dot(g,0,0,100,d);
 shape(g,'M-89 -9 Q-83 -75 0 -92 Q-67 -68 -89 -9Z','#ffffffcf');
 shape(g,'M13 91 Q75 76 91 9 Q84 87 13 91Z','#ffdb2c');
 g.restore();g.restore()
}
function note(g,x,y,s,a,c,edge=ink){
 place(g,x,y,a,s);
 shape(g,'M-22 13 L-22 -27 31 -40 31 15 C32 29 8 36 2 25 Q-6 9 21 8 L21 -19 -12 -11 -12 26 C-12 43 -43 49 -43 32 Q-42 18 -22 18Z',c,edge,4);
 g.restore();
}
function flower(g,x,y,s,a,t,small=false){
 place(g,x,y,a,s);
 for(let j=0;j<8;j++){
  g.rotate(PI/4);
  const d=shape(g,'M0 0 Q-55 -49 -19 -83 C15 -114 68 -63 0 0',j%2?'#ff6c16':gold,ink,4);
  if(!small){
   g.save();g.clip(d);
   for(let i=-6;i<=6;i++)line(g,-45,i*8-32,45,i*8-64,j%2?'#ec3020':'#ff9118',3.6);
   shape(g,'M-17 -80 Q12 -98 27 -61 Q9 -84 -17 -80Z','#ffffdec7');
   g.restore();
  }
 }
 poly(g,Array.from({length:20},(_,j)=>{let r=j%2?39:56;return [r*cos(PI*j/10),r*sin(PI*j/10)]}).flat(),ink);
 place(g,0,0,-a,1,Math.max(.018,t));shape(g,'M-42 1 Q0 -42 42 1 Q0 42 -42 1Z','#fffdfa',ink,2);
 dot(g,0,0,18,'#553edd',ink,2);dot(g,0,0,10,ink);dot(g,-5,-6,5,white);
 g.restore();g.restore()
}
function insignia(g,k,u,pulse){
 if(k===0)flower(g,0,0,.62+.05*pulse,-.28+.53*u,1,true);
 if(k===1)note(g,3,-4,1.3+.12*pulse,-.26+.44*u,'#ffe459');
 if(k===2){
  g.save();g.beginPath();g.arc(0,0,83,0,TAU);g.clip();g.rotate(-.23+.22*u);
  for(let i=0;i<7;i++){line(g,-75+i*25,-35,-75+i*25,75,'#fffac5',2.3);line(g,-85,-35+i*25,85,-35+i*25,'#fffac5',2.3)}
  line(g,-78,-37,78,-37,white,6);ball(g,8,-13,41,u*4);g.restore()
 }
}
function background(g,k,f,bg){
 const v=ease(36,110,f),post=ease(116,155,f),hit=beat(f,k===1?168:166,4),attack=beat(f,[118,120,116][k],5);
 const z=1.28-.15*v+.1*post+.04*attack+.07*hit;
 let y=k===2?(-37+73*ease(55,103,f)-58*post):17*cos(f*.035);
 if(k===2&&f>=66&&f<99){const u=ease(84,98,f);camera(g,bg,1.08+.23*u,15-29*ease(66,92,f),-18+112*u,0)}else if(k===2&&f>=99&&f<141){const u=1-ease(119,141,f);camera(g,bg,z+.60*u,67-119*v+61*post+u*(105-7*(f-99)),y+175*u,0)}else camera(g,bg,z,67-119*v+61*post,y,.019*sin(.033*f));
 const c=[violet,mint,'#3971ff'][k];
 box(g,0,0,1280,720,['#21044047','#07203f35','#0116493a'][k]);
 fade(g,post*[.78,.59,.24][k],()=>box(g,0,0,1280,720,['#170737','#070b2c','#07063c'][k]));
 for(let i=0;i<29;i++){
   let x=fract(seed(i+7)+f*(.0003+.0008*seed(74+i)))*1330-25,y=fract(seed(i+17)-f*.0024)*800-40;
   let r=1.2+seed(i+3)*4.5;
   fade(g,.46+.27*sin(.084*f+i),()=>{if(i%4===0)spark(g,x,y,r*3,white,f*.013);else dot(g,x,y,r,i%3===0?c:'#fff6ad')})
 }
 burst(g,650,350,f,.08+.18*attack+.35*hit,white,38)
}

// Camera and accents are closed functions of the current frame. No accumulated shake.
function punchCamera(g,k,f){
 const accents=[
 [[65,625,154,.40],[84,583,112,.30],[118,845,411,1],[144,640,340,.39],[166,640,360,1.22]],
 [[48,530,440,.2],[64,524,515,.22],[80,524,515,.25],[96,520,464,.37],[120,458,247,1],[132,540,410,.22],[140,628,360,.33],[148,654,334,.4],[156,652,350,.58],[168,633,355,1.16]],
 [[58,623,301,.36],[85,477,600,.22],[116,605,181,.88],[166,920,487,1.2]]
 ][k];
 for(const [frame,x,y,q] of accents){
   const d=f-frame;
   if(d<0||d>=15)continue;
   const h=q*(1-ease(0,15,d)),wide=d<4?1-.055*d:.82*(1-ease(4,14,d)),z=1+.146*wide*q;
   const recoil=d<3?[1,.72,.48][d]:.5*cos((d-1)*1.21)*Math.exp(-.17*(d-3));
   const dx=(k===0?-17:k===2?9:4)*recoil*h,dy=(k===0?6:16)*h*recoil;
   g.translate(x+dx,y+dy);g.rotate((k===0?-.011:.009)*h*recoil);g.scale(z,z);g.translate(-x,-y);
 }
}
// Ink shapes travel out from the actual point of contact.
function hitMarks(g,x,y,t,c,a=0,strength=1,dur=14){
 if(t<0||t>=dur)return;
 const life=t/dur,burst=1-(1-life)**4,fast=1-(1-life)**2;
 place(g,x,y,a,strength);g.globalAlpha*=1-ease(.32,1,life);
 for(let i=0;i<21;i++){
  const angle=TAU*(i+seed(73+i)*.7)/21;
  const r=67+seed(96+i)*185,h=(.18+fast)*r*.61,b=(.73+burst*1.24)*r;
  const w=(5+23*seed(i+2))*(1-life);
  place(g,0,0,angle);const col=i%4===0?ink:i%3===0?c:white;
  poly(g,[h,-1,b*.70,-w*.93,b,0,b*.64,w*.4,h+w*1.6,w*.48],col,ink,i%4===0?4:1.9);
  if(i%3===0)poly(g,[b*.7,-w*.2,b*1.38,1,b*.77,w*.23],c);
  g.restore()
 }
 const r=58+260*burst;
 ring(g,0,0,r,c,Math.max(.1,14*(1-life)),.5,.23);
 ring(g,0,0,r*1.06,white,4*(1-life),.5,.23);
 glow(g,0,0,165*(1-life),c,.66);spark(g,0,0,148*(1-life),white,.09,.77);
 g.restore()
}
function focus(g,x,y,t,lead,c){
 if(t<-lead||t>11)return;
 const h=ease(-lead,0,t),e=1-ease(0,11,t),v=t<=0?h:1;
 fade(g,h*e,()=>{
   const w=1-h;
   for(let i=0;i<80;i++){
    let a=TAU*(i+.24*seed(10+i))/80,base=152+340*seed(i*7.3);
    let r=base*(.83+.45*w)+292*(1-e),d=880+seed(43+i)*627;
    place(g,x,y,a);let m=5+46*seed(736+i);
    poly(g,[r,0,d,-m,d,m],i%8===0?c:i%4===0?'#fff4baaa':'#080620aa');
    if(i%5===2)poly(g,[r-37,0,d,-3,d,4],white);g.restore()
   }
 });
}
function impactPlate(g,k,f,p){
 const time=[118,120,116][k],t=f-time;
 const c=[gold,mint,gold][k],{x,y}=k===1?position(1,time).key:position(k,time).tip;
 // Leave the silhouette legible for a beat before the color returns.
 const a=ease(-8,-1,t)*(1-ease(1,9,t));
 if(!a)return;
 fade(g,.7*a,()=>{box(g,-100,-70,1510,860,['#1b0636','#071733','#071449'][k])});
 focus(g,x,y,t,7,c);
 if(t>=0&&t<6)fade(g,(1-ease(1,6,t))*.82,()=>{
  place(g,x,y,k===2?.25:-.16);
  for(let i=0;i<6;i++){
   const h=24+i*15;
   poly(g,[-1490,-h*1.32,570,-h*.13,750,h*.47,-930,h,-1420,h*.91],i%2?c:ink);
  }
  poly(g,[-1200,-10,780,0,-1370,19],white);g.restore()
 })
}


// One timebase drives actor, prop, camera and contact cues. All coordinates in 1280 x 720.
const cameraKeys=[
 [[36,608,279,308],[49,594,221,213],[60,642,246,211],[70,776,295,215],[80,721,316,218],[89,612,267,224],[100,540,247,214],[106,494,277,223],[110,465,281,224],[126,332,253,225],[134,337,283,218],[141,381,372,213],[150,401,391,216],[166,79,407,228],[183,-450,425,262]],
 [[36,550,718,249],[52,509,563,180],[68,532,536,178],[81,542,551,182],[101,497,569,209],[118,543,553,182],[132,578,585,173],[140,543,566,178],[147,535,571,181],[153,534,585,180],[156,519,578,186],[169,480,586,178],[187,111,651,206]],
 [[36,469,189,257],[52,408,186,222],[66,409,234,218],[77,381,268,226],[94,325,369,239],[108,330,282,210],[124,315,269,209],[134,349,314,218],[141,349,336,225],[147,306,334,222],[156,208,350,221],[168,-260,454,220]]
];
function curve(keys,f){
 if(f<=keys[0][0])return keys[0].slice(1);
 let i=0;while(i+1<keys.length&&keys[i+1][0]<=f)i++;
 if(i===keys.length-1)return keys[i].slice(1);
 let a=keys[i],b=keys[i+1],p=keys[Math.max(0,i-1)],q=keys[Math.min(i+2,keys.length-1)],delta=b[0]-a[0],u=lin(a[0],b[0],f),v=1-u;
 return a.slice(1).map((_,j)=>{const l=j+1;
  const h=(b[l]-p[l])/(b[0]-p[0]),m=(q[l]-a[l])/(q[0]-a[0]);
  return mix(a[l],b[l],u*u*(3-2*u))+delta*u*v*(v*h-u*m)
 })
}
function position(k,f){
 const seq=tracks[ids[k]];let i=0;while(i+1<seq.length&&seq[i+1].t<=f)i++;
 if(k===2&&f>=66)return spikerPose(f,seq[i],i);
 const camStops=[
   [[36,36],[48,55],[58,69],[65,80],[67,80],[73,89],[78,96],[84,106],[87,107],[96,120],[111,133],[118,141],[121,141],[124,149],[136,162],[146,179]],
   [[36,36],[48,54],[64,72],[80,90],[96,108],[101,117],[109,133],[113,136],[116,139],[120,144],[123,144],[126,152],[132,160],[141,178],[149,187]],
   [[36,36],[46,51],[54,64],[58,69],[60,72],[74,90],[83,102],[93,116],[99,124],[107,131],[113,137],[116,141],[119,141],[122,145],[128,152],[136,160],[142,168]]
 ][k];
 const hit=[118,120,116][k],ref=[141,144,141][k],clock=(f>=hit&&f<hit+4)?ref:curve(camStops,f)[0];
 const cel=seq[i], [x,y,d]=curve(cameraKeys[k],clock);
 const pin=cel.base||cel.head;
 // Follow the downward brush stroke to the paint ledge below the frame.
 const pan=k===0?ease(73,81,f)*(1-ease(86,96,f)):0;
 const s=d/cel.unit*(1-pan*.135),ox=x-pin[0]*s,oy=(y-pin[1]*d/cel.unit)*(1-pan*.4)+pan*12;

 const to=(pt)=>({x:ox+pt[0]*s,y:oy+pt[1]*s});
 return {x,y,s,ox,oy,d,tip:to(cel.tip),key:to(cel.key||cel.tip),cel,i};
}
function actor(g,k,f,p,images){
 const {s,ox,oy,cel}=p;
 const [l,t,w,h]=cel.rect,im=images["poses-"+cel.page+".webp"];
 fade(g,1-ease(...[[127,145],[129,149],[125,141]][k],f),()=>{
  g.drawImage(im,l,t,w,h,ox,oy,w*s,h*s);
 })
}
function volley(k,f){
 const p=position(k,f),r= Math.min(100,p.d*.342);
 if(f<=58){let q=curve([[36,576,771],[41,561,711],[46,585,628],[48,626,576],[50,665,492],[52,708,446],[54,766,410],[58,792,350]],f);return {x:mix(p.tip.x+10,q[0],.29),y:mix(p.tip.y-r*.90,q[1],.19),r}}
 const from=volley(k,58),end=position(k,116),to={x:end.tip.x+79,y:end.tip.y-44,r:77};
 let u=lin(58,116,f);
 return {x:mix(from.x,to.x,u)+147*4*u*(1-u),y:mix(from.y,to.y,u)-4*u*(1-u)*(220-136*u),r:mix(from.r,to.r,u)}
}
function shock(g,x,y,f,c,z=1){
 if(f<0||f>25)return;
 let q=tg(0,25,f),v=1-lin(0,25,f);
 place(g,x,y,-.12,z);g.globalAlpha*=v;
 ring(g,0,0,9+213*q,white,6*v,1);ring(g,0,0,32+264*q,c,8*v,.66,-.29);
 for(let i=0;i<25;i++){
  g.save();g.rotate(i*TAU/25);
  let r=(18+141*q)*(1+seed(i)*.56),w=3+seed(i+31)*6;
  poly(g,[r,0,r+22,-w,r+q*(36+seed(i+102)*147)+54,0,r+11,w*.3],i%3?white:c);g.restore()
 }
 glow(g,0,0,184*v,c,.92);spark(g,0,0,172*v,white,.21,.65);g.restore()
}
const runCamera=[[66,241,454.375,61],[68,290,447.5818181818182,61],[70,351,432.6296296296296,61],[72,412,449.5740740740741,61],[74,469,449.5740740740741,61],[76,476,450.0178571428571,61],[78,473,482.69642857142856,61],[81,492,473.0909090909091,61],[83,511,443.49056603773585,60],[85,535,410.156862745098,59],[88,552,376,58],[91,563,349,58],[95,571,326,58],[99,580,322,58]],hitCamera=[[99,370,294,158],[103,329,265,162],[107,349,248,165],[109,353,266,166],[111,345,307,167],[113,326,359,170],[114,311,378,174],[115,287,381,178],[116,306,337,197],[119,306,337,197],[120,289,316,188],[121,317,266,182],[122,334,285,174],[123,357,284,169],[125,403,251,165],[127,443,279,167],[130,533,347,173],[133,465,408,177],[136,209,484,184],[142,-415,594,191]];
// Only the PE actor switches from the toss to a full-body run-up, then to a close swing.
// These anchors belong to the art, never to game hitboxes.
function spikerPose(f,cel,i){
 const wide=cel.page===1;
 const [x,y,d]=wide?curve(runCamera,f):curve(hitCamera,f>=116&&f<120?116:f);
 const pin=wide?cel.hip:cel.head;
 const s=d/cel.unit,ox=x-pin[0]*s,oy=wide&&f<86?645-cel.foot[1]*s:y-pin[1]*s;
 const to=pt=>({x:ox+pt[0]*s,y:oy+pt[1]*s});
 return {x,y,d,s,ox,oy,tip:to(cel.tip),head:to(cel.head),base:cel.hip?to(cel.hip):null,cel,i};
}
function serve(f){
 const n=position(2,116),contact={x:n.tip.x+83,y:n.tip.y+80,r:90};
 if(f<=58)return volley(2,f);
 if(f<66){
  const q=volley(2,58),v=(f-58)/8;
  return {x:q.x+v*84,y:q.y-232*v+48*v*v,r:q.r-v*9}
 }
 const v=lin(66,98,f);
 if(f<99)return {x:606+186*v-34*v*v,y:174-362*v+270*v*v,r:29+3*v};
 const t=lin(99,116,f);
 return {x:contact.x+196*(1-t*t),y:contact.y-81*(1-t*t),r:contact.r-17*(1-t)}
}
function onCourt(g,f,p){
 const t=f-85,x=477,y=645+113*ease(86,101,f);
 const bx=f<83?p.x:x+(f-83)*5;
 fade(g,.62*(1-ease(83,96,f)),()=>{
  dot(g,bx,y+2,129-65*ease(83,98,f),'#24144984',null,0,15-4*ease(83,98,f));
  dot(g,bx,y,70-39*ease(83,98,f),'#15082e91',null,0,8)
 });
 if(f<84){
   for(let i=0;i<3;i++){
     const h=f-[69,72,76][i]; if(h<0||h>7)continue;
     const u=lin(0,7,h),x=[173,468,489][i];
     fade(g,(1-u)*.82,()=>{
       for(let j=0;j<11;j++){
         const sx=x-171*u*seed(j*21),sy=y-62*seed(j+23)*u+24*u*u;
         poly(g,[sx,sy,sx+79*(1-u),sy+7,sx+13,sy+7],j%3?'#fff9d3':'#ffcd19')
       }
     })
   }
 }
 if(t>=0){
  const u=tg(0,17,t),a=1-ease(2,14,t);
  fade(g,a,()=>{
    for(let j=0;j<2;j++)ring(g,x,y,14+u*(266+j*72),j?gold:white,10*(1-u)+1,.13,-.02);
    for(let j=0;j<39;j++){
     const dir=j%2?1:-1,l=seed(6+j)*240+75,dx=x+dir*l*u,dy=y-(15+124*seed(j*31))*u+.58*t*t;
     poly(g,[dx,dy,dx-dir*(11+63*seed(j)),dy+10,dx-dir*31,dy+1],j%3?gold:white)
    }
  })
 }
 fade(g,.54*ease(78,90,f),()=>{
  for(let i=0;i<51;i++){
   const x=seed(i*67)*1340-50,yy=fract(seed(41+i)+t*(.022+seed(i)*.019))*1300-296;
   if(Math.abs(x-p.head.x)<136)continue;
   poly(g,[x,yy,x+2,yy+156,x+13+seed(71+i)*7,yy+430],i%4?'#fff6b69a':'#1886f7a2')
  }
 });
}
function swingTrace(g,f){
 if(f<108||f>128)return;
 // Smooth the tip path in world coordinates; the actor itself is drawn from discrete cells.
 const pt=t=>position(2,t).tip,origin=pt(108),contact=pt(116),end=pt(125);
 const pts=[],progress=(t)=>t<=116?lin(108,116,t)**1.36:t<120?1:1+lin(119,125,t)**.81;
 for(let t=Math.max(108,f-9);t<=Math.min(f,125);t+=.25){
   const u=progress(t),v=1-u;
   if(u<1)pts.push({x:mix(origin.x,contact.x,u),y:v*v*origin.y+2*u*v*53+u*u*contact.y});
   else if(t===116||t>=120){
     const q=u-1,r=1-q;
     pts.push({x:r*r*contact.x+2*q*r*757+q*q*end.x,y:r*r*contact.y+2*q*r*252+q*q*end.y})
   }
 }
 fade(g,.80*ease(107,112,f)*(1-ease(120,128,f)),()=>{
  for(let l=-2;l<=2;l++){
    let q=pts.map((p,i)=>({x:p.x+l*(15-i*.38),y:p.y+l*(18-i*.40)}));
    bristle(g,q,l===0?19:3,l===0?'#ffe559c6':l%2?white:gold)
  }
 })
}
function impactRim(g,a,t){
 if(t<0||t>11)return;
 // The centre is deliberately left empty so the palm, edge of ball and fingertips remain visible.
 const e=tg(0,11,t),u=1-lin(0,12,t),x=a.x-50,y=a.y-52;

 fade(g,u,()=>{
  for(let j=0;j<19;j++){
    let ang=TAU*(j+seed(18+j)*.35)/19,r=95+e*238,l=42+(1.16-u*.7)*205*seed(j*7),w=u*(5+21*seed(j+2));
    if(ang>1.32&&ang<3.08)continue;
    place(g,x,y,ang);
    poly(g,[r,0,r+l*.37,-w,r+l*1.48,0,r+l*.45,w*.25],j%4===0?gold:white,ink,2);
    g.restore()
  }
  ring(g,x,y,113+227*e,gold,6*u,.81,-.43);
  ring(g,x,y,126+245*e,white,3*u,.82,-.43)
 });
}
function scene(g,k,id,f,images){
 const p=position(k,f);
 if(k===0)paintBack(g,f,p);
 if(k===1)musicBack(g,f,p);
 if(k===2){
  if(f>=66&&f<99)onCourt(g,f,p);
  if(f>=99&&f<116)burst(g,640,329,f,.09+.21*ease(101,116,f),'#ffd45c',38)
 }
 impactPlate(g,k,f,p);
 if(k===2)swingTrace(g,f);
 if(k===2&&f<116){
   const q=serve(f);
   glow(g,q.x,q.y,q.r*2.11,'#ffdf61',.31);ball(g,q.x,q.y,q.r,(f-116)*.088);
 }
 if(k===2&&f>=116)impactRim(g,serve(116),f-116);
 if(k!==2||f<116||f>=120)actor(g,k,f,p,images);
 if(k===2&&f>=116&&f<120){
   const a=serve(116),q=[.115,.16,.11,.045][f-116];
   g.save();g.translate(a.x,a.y);g.rotate(.78);g.scale(1-q,1+.76*q);ball(g,0,0,a.r,-.78);g.restore();actor(g,k,f,p,images);if(f<118)spark(g,a.x-49,a.y-66,f===116?38:22,white,.28,.74)
 }

 if(k===0)paintFront(g,f,p);
 if(k===1)musicFront(g,f,p);
 if(k===2){
  if(f<66){const cut=serve(58);hitMarks(g,cut.x,cut.y+.76*cut.r,f-58,'#ffde65',-.39,.4,10)}
  if(f>=116){
    const a=serve(116);
    if(f>=120)tigerFinish(g,f,images,a,ball);

  }
 }
}

// Filaments are sampled from recorded brush endpoints. Each mark stays on the canvas.
const paints=['#493fff','#ff6143','#ffcb18','#12d9ea','#ff3579'];
function bristle(g,list,width,c){
 if(list.length<2||width<.1)return;
 g.beginPath();g.moveTo(list[0].x,list[0].y);
 for(let j=1;j<list.length-1;j++){
  let a=list[j],b=list[j+1];
  g.quadraticCurveTo(a.x,a.y,.5*(a.x+b.x),.5*(a.y+b.y))
 }
 const b=list[list.length-1];g.lineTo(b.x,b.y);g.strokeStyle=c;g.lineWidth=width;g.stroke()
}
function spray(g,x,y,f,i,col,power=1){
 if(f<0||f>48)return;
 const u=f/48;
 for(let j=0;j<i;j++){
  let a=TAU*seed(j*5.2+3),b=seed(j*84.1+6),s=power*(.44+seed(j+84)*.7)*(1-u*u);
  const r=power*(17+(123+465*b)*tg(0,61,f));
  if(s<.05)continue;
  place(g,x+r*cos(a),y+r*sin(a)+210*u*u,a+.51*u,s);
  const color=Array.isArray(col)?col[j%col.length]:col;
  shape(g,'M-25 0 Q-12 -2 -4 -6 C19 -18 16 18 -3 6 Q-13 1 -25 0Z',color,ink,1.4);
  shape(g,'M2 -4 Q9 -7 8 2 Q6 -2 2 -4Z',white);
  if(j%3===0)dot(g,-38,0,4,color,ink,1);
  g.restore()
 }
}
function paintBack(g,f,p){
 let q=ease(48,72,f)*(1-ease(106,132,f));
 if(q<=0)return;
 fade(g,.68*q,()=>{
  for(let j=0;j<3;j++){
   const line=[];
   for(let i=0;i<93;i++){
    let t=i/92,a=-1.65+TAU*(t*.82-.42)+f*.042+j*2.094,rx=485-130*t;
    line.push({x:p.x+60+cos(a)*rx-156*sin(a),y:p.y+104+sin(a)*(338-113*t)-85*cos(a)})
   }
   bristle(g,line.slice(20),30+j*13,ink);
   bristle(g,line.slice(19),26+j*13,paints[j]);
   bristle(g,line.slice(1,64),5+j*2,paints[j]);
   bristle(g,line.slice(48),5,'#ffffd4')
  }
 })
}
function paintFront(g,f,p){
 const pan=ease(73,81,f)*(1-ease(86,96,f));
 if(pan>0){
  const y=725-115*pan;
  place(g,0,y);
  poly(g,[-20,5,113,18,254,3,462,8,781,17,1083,30,1340,5,1340,160,-20,160],ink);
  poly(g,[-20,22,300,19,685,36,1057,39,1290,24,1320,162,-20,161],'#4826ab');
  for(let i=0;i<23;i++){
   const x=fract(1+seed(102+i)-f*.026)*1930-330,y=42+seed(i+63)*73;
   poly(g,[x-60,y,x+55,y-5,x+106+seed(i+84)*266,y+2,x+20,y+6],i%3?'#221448':'#8152f1')
  }
  poly(g,[-12,8,153,16,367,9,811,17,1219,12,780,30,355,19,124,21],gold);
  g.restore()
 }
 let keys=tracks.art.map(c=>{let m=position(0,c.t).tip;return [c.t,m.x,m.y]});

 const end=position(0,118).tip;
 if(f<142){
  for(let [lo,hi,col,alt] of [[46,74,'#1552ff','#34e4ff'],[73,98,'#ff5822',gold],[99,123,'#ffcc18','#fffba8']]){
   const age=f-lo;
   if(age<0||f>hi+18)continue;
   let pts=[];
   for(let at=Math.max(f-14,lo);at<=Math.min(hi,f);at+=1){
    let prev=curve(keys,at),q=position(0,at).tip;
    const u=ease(f-3,f,at);
    let pt={x:mix(prev[0],q.x,u),y:mix(prev[1],q.y,u)};
    if(at>=78&&at<86)pt.y=Math.min(pt.y,622);
    if(pts.length>1&&Math.hypot(pt.x-pts.at(-1).x,pt.y-pts.at(-1).y)<7&&at!==f)continue;
    pts.push(pt)
   }
   const factor=ease(lo,lo+7,f)*(1-ease(hi,hi+16,f));
   const width=(lo===99?48:65)*factor+2;
   fade(g,factor,()=>{
    bristle(g,pts,width+6,ink);bristle(g,pts,width,col);
    for(let i=0;i<5;i++){
     const q=pts.map((a,j)=>({x:a.x+sin(i*.9)*factor*18,y:a.y+factor*(i*18-39)+7*sin(.29*j)}));
     bristle(g,q,i===2?7:i%2===0?3:1.9,i===1?white:alt)
    }
   })
  }
  for(let [time,col] of [[65,['#2adaff','#3e43ff']],[84,['#ffa039','#ff4514']],[118,paints]]){
   const q=position(0,time).tip;
   if(f>=time){spray(g,q.x,q.y,f-time,29,col,.9);if(time<110)hitMarks(g,q.x,q.y,f-time,col[0],time===84?-.61:.25,time===84?.76:.46,11)}
  }
  fade(g,ease(43,58,f)*(1-ease(118,124,f)),()=>{
   let r=16+47*beat(f,65,3)+42*beat(f,84,3)+91*beat(f,118,4);
   const paintY=(f>=78&&f<86)?Math.min(622,p.tip.y):p.tip.y;glow(g,p.tip.x,paintY,70+r,'#ffbd20',.69);spark(g,p.tip.x,paintY,r,white,.16+.02*f)
  })
 }
 if(f>=84&&f<99){
   const u=tg(83,99,f),a=position(0,84).tip;
   fade(g,1-ease(89,99,f),()=>{
   for(const dir of [-1,1]){
    place(g,a.x,a.y,.05,dir,1);
    for(let j=0;j<9;j++){
      const d=(238+644*seed(j))*u,h=81*seed(91+j);
      poly(g,[0,8,d*.51,-h*(1-u),d,12-2.5*h*(1-u),d*.73,7,d*.43,28],j%3===0?gold:j%3===1?'#ff5d24':white);
      dot(g,d,-h*(2-u),3+12*seed(j+8),j%2?white:gold,ink,1.5)
    } g.restore()
   }})
 }
 if(f<118)return;
 const t=f-118,H=f-166;
 // A brush makes the centre of a print. The eight separate petals hit the surface before the pupil opens.
 const fly=ease(121,141,f),snap=lin(144,147,f),store=ease(151,165,f),pop=tg(166,172,f);
 const x=mix(end.x,640,fly), y=mix(end.y,358,fly);
 const spin=-.18+1.12*(1-tg(122,145,f))-.52*store+.35*pop;
 fade(g,ease(121,144,f),()=>{
  const t0=f-144;
  place(g,x,y,spin);
  for(let j=0;j<24;j++){
    g.rotate(TAU/24);
    const r=418+96*sin(j*4.33)-230*store+pop*232;
    const w=36+41*seed(j);
    let d=r+167;
    poly(g,[r,-4,d,-w,d+685,-w*1.69,d+365,w*.92,d,w*.42],j%3===0?'#6e2dff':j%3===1?'#0b1038':'#32115c');
    line(g,r,0,d+494,0,j%3===0?'#ac5eff':'#6238a0',3)
  }
  g.restore()
 });
 // Wet strokes rake the foreground diagonally, all originating at the stamp.
 for(let j=0;j<8;j++){
  const u=tg(120+2*j,130+2*j,f);
  if(u<=0)continue;
  const alpha=u*(1-ease(148,166,f));
  place(g,x,y,spin+j*PI/4);g.globalAlpha*=alpha;
  const r=u*(515+185*seed(10+j))*(1-.73*store);
  const w=55+47*seed(279+j);
  const col=paints[(j+2)%5];
  poly(g,[-15,-16,.62*r,-w*.4,r,-w,r*.88,-w*.26,r*1.06,0,r*.71,w*.27,.88*r,w*.42,.55*r,w*.45,.36*r,w*.18],col,ink,6);
  line(g,31,-4,r*.96,-w*.39,white,4);
  for(let i=0;i<13;i++){
   const q=seed(i+78*j)*.47-.24;
   line(g,.32*r,w*q,r*(.49+seed(i+57*j)*.73),q*w*3.4,i%3?col:white,i%3?3:1.3)
  }
  dot(g,r*1.07,w*.32,17,col,ink,3);
  g.restore()
 }
 if(t<=11)hitMarks(g,end.x,end.y,t,gold,-.3,1.24,12);
 if(f<123)return;
 const sz=.08+2.35*tg(123,141,f)+.55*beat(f,145,3)-.93*store+1.63*pop;
 let eye=ease(141,145,f)*(1-ease(158,165,f))+ease(165,167,f);
 if(f>=144&&f<165){
   const d=f-144;
   for(let i=0;i<3;i++)ring(g,x,y,228+11*i+(1-Math.exp(-.2*d))*311-408*store,i===1?white:gold,i===1?6:2,.75,.05);
   spray(g,x,y,d,39,paints,1.3)
 }
 focus(g,x,y,H,7,gold);
 if(H>=0) {
   const speed=1-Math.exp(-.4*(1+H));
   place(g,x,y,-.23-.14*pop);
   for(let j=0;j<54;j++){
     const v=(426+769*seed(j*56))*speed,w=16+66*seed(j*72);
     g.rotate(TAU/54);
     poly(g,[21,-w*.48,v,-w*.96,v-72,0,v*1.13,w*.24,v*.69,w*.52,v*.5,w*.23,20,w*.69],paints[j%5],ink,4);
     if(j%3===0)line(g,232,0,v,4,white,5);
     if(j%4===1)dot(g,v*.81,-w*.1,w*.39,ink)
   }
   g.restore();
   spray(g,x,y,H,61,paints,1.94);
 }
 const crash=H<0?1:1+.47*(1-tg(168,175,f))+.12*ease(176,192,f);
 glow(g,x,y,113*sz,'#ffdf52',.48);
 flower(g,x,y,sz*crash,spin,eye);
 if(f>=143&&f<=156){
   spark(g,x+32,y-32,122*beat(f,144,3),white,-.13);
   ring(g,x,y,36+125*tg(143,152,f),gold,7*(1-ease(145,156,f))+.1)
 }
 if(H>=0){
   // Project the iris through broken lacquer. Keep the eye visible, including the peak frame.
   for(let j=0;j<22;j++){
    const a=j*TAU/22+.07*H*.05,d=106+330*tg(166,183,f),r=d+59*seed(j*9);
    const w=9+21*seed(j*12.6);
    place(g,x,y,a);
    poly(g,[r,0,r+w*5,-w*.66,r+w*15,-w,r+w*6,w*.41],j%4?white:gold,ink,2.3);
    g.restore()
   }
   for(let i=0;i<4;i++){
    const u=lin(166+i*3,178+i*4,f);
    if(u>0&&u<1)ring(g,x,y,90+880*(1-(1-u)**2),i%2?gold:white,16*(1-u),.93,-.12)
   }
   spark(g,x+44,y-37,105*(1-ease(166,178,f)),white,.06,.87);
   burst(g,x,y,f,.62*(1-ease(176,196,f)),white,43);
   for(let i=0;i<25;i++){
    const a=TAU*seed(i),k=H-3-seed(i+19)*8;
    if(k<0)continue;
    const r=119+tg(0,32,k)*(260+505*seed(i*412));
    place(g,x+cos(a)*r*1.38,y+sin(a)*r+.31*k*k,k*.15+i*PI);
    const col=paints[i%5];
    if(i%3===0)dot(g,0,0,23,col,ink,5);else poly(g,[-25,14,8,-31,32,12],col,ink,5);
    g.restore()
   }
 }
}

// Pitched light and keyboard perspective, timed to the recorded keytar player's accents.
function staves(g,f,x,y,alpha,scale,angle){
 place(g,x,y,angle,scale);g.globalAlpha*=clamp(alpha);
 for(let j=-2;j<=2;j++){
  g.beginPath();
  for(let a=-960;a<=960;a+=12){
   let b=135*sin(a*.0055-f*.048)+j*(16+6*cos(f*.05+a*.006));
   if(a===-960)g.moveTo(a,b);else g.lineTo(a,b)
  }
  g.lineWidth=j===0?3.8:2;g.strokeStyle=j===0?white:mint;g.stroke()
 }
 for(let i=0;i<10;i++){
  const x=fract(i*.1+f*.00285)*1900-950,y=135*sin(x*.0055-f*.048)+(i%3-1)*22;
  note(g,x,y,.32+.25*seed(i+16),.47*cos(x*.0055-f*.048),[gold,mint,white][i%3]);
 }
 g.restore()
}
function pianoArc(g,x,y,f,r,open,flash){
 if(open<=0)return;
 place(g,x,y,-.28);
 const n=42,step=TAU/n;
 g.rotate(.07+f*.018+.19*ease(152,166,f));
 for(let i=0;i<n;i++){
  g.rotate(step);
  const o=tg(0,.22,open-.77*i/n);if(o<=0)continue;
  const key=beat(f,127+((i*5)%34),2.6),lift=key*30,ri=r+lift+9*flash,ro=ri+(115+27*key)*o;
  const a=step*.486,black=i%7!==2&&i%7!==6;
  poly(g,[ri,-ri*a,ro,-ro*a,ro,ro*a,ri,ri*a],key>.25?gold:grad(g,ri,0,ro,0,'#48dcca','#fafbff',white),ink,2.8);
  poly(g,[ro-12,-ro*a,ro,-ro*a,ro,ro*a,ro-12,ro*a],key>.25?'#ff8844':'#7fa1d4');
  if(black){
    let outer=mix(ri,ro,.57),inner=ri;
    poly(g,[inner,0,outer,outer*a*.19,outer,outer*a*1.22,inner,inner*a*1.26],ink);
    line(g,inner+3,inner*a*.18,outer-3,outer*a*.33,'#735599',2)
  }
 }
 g.restore()
}
function clef(g,x,y,s,a,gl){
 if(s<.006)return;
 place(g,x,y,a,s);
 const d='M-28 113 C-16 141 43 151 38 96 C36 74 -5 -84 -3 -105 C-2 -130 14 -153 22 -155 C63 -106 11 -67 -33 -20 C-139 94 67 112 63 23 C60 -32 -34 -18 -19 27 Q-14 40 0 45';
 const h=grad(g,0,-143,0,123,'#fffdf1','#ffca1c','#ff904e','#fff2a4',gold);
 g.save();g.shadowBlur=25;g.shadowColor='#42ebff';shape(g,d,null,ink,30);g.restore();
 shape(g,d,null,h,20);shape(g,d,null,white,3);
 dot(g,-21,110,20,gold,ink,5);dot(g,-27,103,6,white);
 spark(g,21,-145,14+36*gl,white);spark(g,-49,44,9+35*gl,white,.1);g.restore()
}
function musicBack(g,f,p){
 const accent=beat(f,120,5)+.6*beat(f,168,4),scroll=ease(42,92,f);
 const amp=(1+cos((f-48)*TAU/8))*.5;
 fade(g,.34+accent*.45,()=>{
  for(let i=0;i<7;i++){
   const x=i*212+12,x2=x+395*sin(f*.033+i*.83);
   const gradient=grad(g,x,0,x2,720,i%3===0?'#ff598c':mint,'#69a3ff00');
   poly(g,[x-7,-10,x+11,-10,x2+115,780,x2-124,780],gradient)
  }
 });
 if(scroll>0)staves(g,f,630,372,.6*scroll,1.09,-.38);
 for(let i=0;i<54;i++){
  const x=i*25-33,y=706-(53+179*seed(i+19))*(.42+.42*sin(.37*i+.235*f)+.47*amp+.61*accent);
  fade(g,(.24+.37*scroll)*(1-ease(150,169,f)),()=>{
   box(g,x,y,17,746-y,grad(g,0,y,0,732,i%4===0?'#ff4099':'#5affef','#1e34e7'));
   box(g,x,y-9,17,4,white)
  })
 }
}
// A short step in the chord changes the pitch colour and knocks the piano keys outward.
function chords(g,x,y,f){
 const tick=[132,140,148,156,168];
 for(const [j,b] of tick.entries()){
   let t=f-b;if(t<0||t>=23)continue;
   const q=tg(0,20,t),w=(1-lin(0,23,t)),a=.13*j-.21;
   const col=[mint,gold,pink,mint,white][j];
   fade(g,w,()=>{
     ring(g,x,y,97+672*q,col,12*w+.1,.62,a);
     ring(g,x,y,80+570*q,white,4*w+.1,.62,a);
     for(let h=0;h<5;h++){
       const theta=h*TAU/5+j*1.17,r=81+q*(481+208*seed(h+15*j));
       const X=x+1.21*r*cos(theta),Y=y+.8*r*sin(theta);
       note(g,X,Y,.52+.83*q,.1+.6*sin(h+.071*f),col);
       spark(g,X-15,Y-31,34*(1-q),white)
     }
   })
 }
}
function musicFront(g,f,p){
 // After the hand leaves the keys the glissando continues along the music staff.
 const taps=[48,56,64,72,80,88,96,100,103,106,109,112,114];
 for(let i=0;i<taps.length;i++){
  const frame=taps[i],t=f-frame;if(t<0||t>=30)continue;
  const a=position(1,frame),src=i<=7?a.key:{x:755+47*(i-7),y:515-51*(i-7)};
  const u=lin(0,30,t),x=src.x+(260+196*seed(i+58))*u,y=src.y-u*(259+158*seed(i+8))-82*sin(PI*u);
  fade(g,(1-ease(13,30,t))*(1-ease(115,124,f)),()=>{
    glow(g,x,y,45+15*sin(u*PI),mint,.73);
    note(g,x,y,.31+.56*tg(0,12,t),-.24+.93*u,[mint,white,gold][i%3]);
    if(i<=7){glow(g,src.x,src.y,81*(1-u),mint,.81);spark(g,src.x,src.y,104*beat(t,1,2.8),white,-.28)}
  });
  if(i%2===0&&i<=6)hitMarks(g,src.x,src.y,t,mint,-.35,.26,7)
 }
 if(f<120)return;
 const a=position(1,120).key,lead=ease(122,151,f),H=f-168;
 const x=mix(a.x,645,lead),y=mix(a.y,360,lead);
 let pulse=0;
 for(const b of [132,140,148,156])if(f>=b)pulse+=beat(f,b,3.2);
 const store=ease(155,167,f),release=tg(167,174,f),resolve=ease(174,184,f);
 let r=60+155*tg(123,150,f)+34*pulse-93*store+159*release-48*resolve;
 hitMarks(g,a.x,a.y,f-120,mint,-.24,1.38,13);
 if(f<123)return;
 const fan=ease(123,146,f);
 fade(g,fan,()=>{
   // The stage lights converge inward, then expand in separate steps with each chord.
   for(let j=0;j<28;j++) {
    place(g,x,y,j*TAU/28+(.003*f));
    const R=r+42,W=26+108*seed(j);
    const len=(465+466*seed(j+59))*(.69+.31*pulse);
    poly(g,[R,-2,R+len,-W,R+len*1.12,W*.31,R+64,4],grad(g,R,0,R+len,0,'#12204500',j%2?'#131438df':'#0c0a35cc',j%3?'#33becebc':'#cb337dbe'));
    g.restore()
   }
 });
 if(f>=143){
   fade(g,ease(143,151,f),()=>{
    for(let i=0;i<56;i++){
     const a=i*TAU/56+.003*f;
     const h=(34+193*seed(i+9))*(.72+.53*pulse+.3*sin(.31*f+.92*i))*(1-.71*store+.97*release);
     const r0=r+96;
     place(g,x,y,a);box(g,r0,-5,h,10,i%4===1?pink:mint);box(g,r0+h+6,-5,5,10,white);g.restore()
    }
   })
 }
 focus(g,x,y,H,9,mint);
 chords(g,x,y,f);
 fade(g,ease(123,129,f),()=>{
    glow(g,x,y,r*1.8,mint,.73);
    dot(g,x,y,r,grad(g,x,y-r,x,y+r,'#0a1529','#102956','#004252'),mint,5);
    ring(g,x,y,r-16,gold,4);ring(g,x,y,r-24,white,1.7);
    const spin=H>=0?.24*tg(169,187,f):0;
    fade(g,1-ease(0,5,H),()=>{place(g,x,y,spin);pianoArc(g,0,0,f,r,tg(124,154,f),pulse+beat(f,168,3));g.restore()});
    if(H>=0){
      // The keyboard breaks up. A live radial spectrum remains around the brass clef.
      const kick=tg(0,5,H);
      for(let i=0;i<57;i++){
        const q=seed(243+i),theta=TAU*i/57+.009*H;
        const m=(60+295*q+54*sin(i*1.55+H*.44))*(.36+.64*ease(0,13,H))*kick;
        place(g,x,y,theta);
        const w=3+13*seed(i+531);
        poly(g,[r+5,-w,r+18+.53*m,-.95*w,r+9+m,w*.72,r+5,w],i%7===0?gold:i%3?mint:pink,ink,3);
        if(i%3===1)poly(g,[r+10,-2,r+m*2,0,r,6],white);
        g.restore()
      }
      ring(g,x,y,r+7,mint,7);ring(g,x,y,r+26,white,2);
    }
    // Individual keys separate from the wheel, coming towards the viewer at varying speeds.
    if(H>=0){
     for(let j=0;j<32;j++){
       let t=H-(j%4)*2.53;if(t<0||t>19)continue;
       let u=lin(0,19,t),v=u*(1.8-.8*u),d=r+31+v*(506+seed(j)*478);
       const w=15+v*58,ln=86+v*182;
       place(g,x,y,j*TAU/32+.127+.25*v);
       g.translate(d,0);g.rotate((seed(j*2)-.5)*u*.92);
       poly(g,[0,-w,ln,-1.42*w,ln,1.42*w,0,w],j%3?grad(g,0,0,ln,0,'#33c9c6','#fffefb'):'#ffe13d',ink,4);
       box(g,0,-w,ln*.58,w*.64,ink);
       line(g,ln-12,-1.29*w,ln-12,1.29*w,j%3?mint:pink,5);g.restore()
     }
    }
    for(let i=0;i<48;i++){
      const a=TAU*i/48+.006*f,b=r-8;
      line(g,x+cos(a)*b,y+sin(a)*b,x+cos(a)*(b-5-i%3*3),y+sin(a)*(b-5-i%3*3),i%4===1?gold:mint,2)
    }
    clef(g,x,y,(.33+.91*lead+.15*pulse-.66*store+1.03*release-.33*resolve),-.38+.5*lead-.29*release+.12*resolve,beat(f,150,5)+beat(f,168,3));
 });
 if(H>=0){
   const u=lin(0,23,H);
   spark(g,x-41,y-17,182*(1-ease(0,6,H)),white,-.27,.67);
   for(let i=0;i<3;i++){
    const v=lin(0,19,H-i*3);if(v>0)ring(g,x,y,114+966*(1-(1-v)**2),i%2?mint:white,21*(1-v)+.01,.84,-.28)
   }
   burst(g,x,y,f,.8*(1-u),white,48);
   if(H>=4)staves(g,f,x,y+260,.92*ease(4,11,H),1.14,.19-.44*u)
 }
}

// Ball, tiger and court share a deterministic camera. No game-state mutations.
function tigerFinish(g,f,images,start,ball){
 if(f<116||f>191)return;
 const {cos:C,sin:S,PI}=Math,TAU=2*PI,
 sat=x=>Math.max(0,Math.min(x,1)),lin=(a,b,t=f)=>sat((t-a)/(b-a)),E=(a,b,t=f)=>{let x=lin(a,b,t);return x*x*(3-2*x)},
 out=(a,b,t=f)=>1-(1-lin(a,b,t))**3,mix=(a,b,t)=>a+(b-a)*t,
 rand=n=>{let h=S(n*443.87+2.73)*34825.1;return h-Math.floor(h)},
 gold='#ffcf23',orange='#ff770a',cream='#fffbc5',w='#fffffa',navy='#0a123c',sky='#5cf6ff',cobalt='#155bff',blue='#1333b4';
 function place(x,y,a=0,s=1,h=s,alpha=1){g.save();g.translate(x,y);g.rotate(a);g.scale(s,h);g.globalAlpha*=sat(alpha)}
 function done(){g.restore()}
 function poly(arr,fill,edge,lw=1){
  g.beginPath();g.moveTo(arr[0],arr[1]);for(let i=2;i<arr.length;i+=2)g.lineTo(arr[i],arr[i+1]);g.closePath();
  if(fill){g.fillStyle=fill;g.fill()}if(edge){g.strokeStyle=edge;g.lineWidth=lw;g.stroke()}
 }
 function ray(x,y,a,r,b,h,c){
  const cs=C(a),sn=S(a);poly([x+cs*r,y+sn*r,x+cs*b-sn*h,y+sn*b+cs*h,x+cs*b+sn*h,y+sn*b-cs*h],c)
 }
 function glow(x,y,r,c,op=1,h=1){
  if(r<.01||op<.005)return;
  place(x,y,0,1,h,op);const s=g.createRadialGradient(0,0,0,0,0,r);s.addColorStop(0,c);s.addColorStop(.32,c+'a8');s.addColorStop(1,c+'00');g.fillStyle=s;g.fillRect(-r,-r,2*r,2*r);done()
 }
 function star(x,y,r,h=1,a=.14){
  if(r<.5)return;place(x,y,a,r,r*h);
  poly([-1,0,-.12,-.08,0,-1,.12,-.08,1,0,.12,.07,0,1,-.1,.08],w);done()
 }
 function orbit(x,y,r,h,a,c,weight,from=0,to=TAU){
  if(r<1||h<1||weight<.1)return;
  g.beginPath();g.ellipse(x,y,r,h,a,from,to);g.lineWidth=weight;g.strokeStyle=c;g.stroke()
 }
 function zap(x,y,length,height,seed,time,fill,edge){
  const a=[x,y],b=[];
  for(let j=1;j<=7;j++){
   let dx=length*j/8,dy=height*(j%2?1:-.2)*(.6+.4*rand(seed+j))*(.74+.52*S(seed+j*2.76+time));
   a.push(x+dx,y+dy);
   b.unshift(x+dx*.995,y+dy+height*(.5-.055*j))
  }
  poly([...a,x+length,y,...b],fill,edge,2)
 }
 const px=1000,py=574,H=f-166;
 // Fast take-off. The apparent speed multiplies as the lens tracks into the spike.
 const lead=out(119,128),drive=E(120,156),dive=lin(155,166),sink=dive**2.8;
 const x=mix(start.x,px,.52*lead+.19*drive+.29*sink);
 const y=mix(start.y,py-76,.46*lead+.14*drive+.40*sink);
 const swell=E(125,155),r=mix(start.r,98,lead)+53*swell-75*dive**1.55;
 const age=Math.max(0,f-119),roll=(start.angle||0)+.267*age+.0052*age*age;
 const race=E(122,132),cat=E(129,135)*(1-E(164,169)),ground=E(155,165);
 const speed=race*(1-E(166,175)),angle=.31+.46*dive**1.9,focus=E(161,166)*(1-E(168,177));
 g.save();g.lineJoin='round';g.lineCap='round';
 function tint(c,v){place(0,0,0,1,1,v);g.fillStyle=c;g.fillRect(-70,-70,1420,860);done()}
 function streaks(cx,cy,weight,seed,dist,run,rad=1){
  place(cx,cy,0,1,rad,weight);
  for(let i=0;i<54;i++){
   let u=rand(i+seed),a=TAU*(i+.73*u)/54;
   let c=i%6===0?cream:i%4===2?gold:i%4===0?sky:blue;
   const p=(rand(i+seed+100)+run)%1;
   ray(0,0,a,dist*(.38+.68*p),dist*(1.42+p),(.65+u*u*23)*(.42+p),c)
  }
  done()
 }
 if(race>0){
  tint('#060e36',race*.55+.19*drive);
  place(640,360,angle,1,1,speed);
  const travel=age*24+age*age*.92;
  for(let j=0;j<86;j++){
   const d=rand(129+j),h=rand(77+j),yy=h*1550-780,
     xx=((1971*d-travel*(.38+.65*rand(652+j))+11000)%2200)-1100;
   ray(xx,yy,0,312+321*d,0,(j%8===0?37:7)*d,j%3===0?'#34deff83':j%4===1?'#ffe363a2':'#2346e592')
  }
  done()
 }
 if(ground>0){
  // Floor moves up in perspective; a separate horizon line avoids flashing at contact.
  const z=E(154,167),h=723-371*z+36*E(170,192);
  place(0,0,0,1,1,ground);
  const gd=g.createLinearGradient(0,h-12,0,780);
  gd.addColorStop(0,sky);gd.addColorStop(.14,'#214ff3');gd.addColorStop(.52,'#2134a6');gd.addColorStop(1,navy);
  g.fillStyle=gd;g.fillRect(-74,h,1430,500);
  for(let j=-14;j<14;j++){
   let xx=648+j*143;
   poly([680+j*13,h,xx,816,xx+6,816,681+j*13,h],j%5?'#2f81edba':'#899ef4c1')
  }
  for(let j=0;j<16;j++){
   const y0=h+(j/15)**2.34*(816-h);poly([-100,y0,1450,y0-19,1450,y0-15,-100,y0+.5],'#c3f8ff54')
  }
  poly([434,h,451,h,-53,752,-100,752],cream);
  poly([776,h,789,h,1350,746,1314,746],gold);
  poly([-80,h+155,1400,h+94,1400,h+107,-80,h+176],w);
  glow(660,h,1060,sky,.8,.045);
  glow(px,py,240*ground,sky,.65,.18);
  done()
 }
 if(f<170&&speed>0){
  // Braided current wrapped around a moving cylinder in camera space.
  place(x,y,angle,1,1,speed*(1-E(165,170)));
  const D=1900*out(119,128),R=r*(1+.91*cat);
  for(let j=0;j<28;j++){
   let d=rand(j+20)*2-1,off=d*R,dy=(1.4+.49*S(f*.31+j))*off,z=64*rand(j+214)*S(.39*f+j+1);
   poly([-D,dy*1.4+z,-302,off*1.42,-r*.18,d*r*.26,-195,off*.75,-D,dy*.65],
    ['#1438e0ca','#006bf6ae','#45eafddc','#fff3afa6','#ffc21acf'][j%5]);
  }
  glow(-198,0,911,'#168cff',.78,.48);
  glow(-111,0,519,'#ffcb3a',.83,.45);
  for(let j=0;j<6;j++){
   const phase=(j/6+age*.089)%1,n=phase*1490,rho=R*(.71+phase*.84),
    a=f*.29+j*.97;
   orbit(-n,0,rho*.41,rho,.06,j%2?w:sky,(1.3+4.5*phase)*(1-phase),a,a+4.7);
   orbit(-n+10,0,rho*.41,rho,.06,gold,(3+13*phase)*(1-phase),a+2,a+4.4)
  }
  done()
 }
 if(f<172&&race>0)streaks(x,y,.41*speed,63,590,.065*age);
 if(cat>.001&&images['tiger.webp']){
  const eye=[[309,263],[741,234],[1169,207],[329,609],[741,589],[1146,565],[308,972],[719,954],[1158,1040]];
  const scale=[1,.99,.98,.98,.95,.95,1,1,1.03];
  const tick=[129,133,136,139,142,145,148,151,158];
  let k=0;while(k<8&&f>=tick[k+1])k++;
  const [ex,ey]=eye[k],cellX=k%3*418,cellY=Math.floor(k/3)*418;
  const z=(1+1.38*out(128,145)+.44*E(144,156)-.93*E(157,166))*scale[k];
  const rush=out(129,143),grip=E(144,156);
  const xx=x-r-168-201*(1-rush)+13*dive,yy=y-89-73*rush-16*grip-31*dive;
  const spin=-.14+.23*rush+.047*grip+.34*dive*dive;
  glow(xx-131,yy+16,796,'#4ba6ff',.87*cat,.65);
  place(xx,yy,spin,z,z,cat);
  g.drawImage(images['tiger.webp'],cellX,cellY,418,418,cellX-ex,cellY-ey,418,418);
  done();
  place(xx,yy,spin+.14,1,1,cat);
  const L=1221*rush;
  poly([10,2,-52,-20,-L,7,-120,0,-45,8],orange);
  poly([24,3,-32,-12,-L*1.12,-2,-90,1,-33,6],gold);
  glow(1,0,109,gold,.61);star(0,0,56+24*S(rush*PI),.43,.07);
  done();
  // Three sharp paw strokes entering in sequence.
  for(let i=0;i<3;i++){
   let u=out(150+i*1.6,160+i*1.6);
   if(u>0){
    place(xx-66,yy+167+i*31,.39+.13*dive,1,1,cat*u*(1-E(158,167)));
    poly([-733,-36,-155,-17,228*u,0,-194,8],gold,navy,4);
    poly([-561,-24,-97,-9,222*u,0,-112,2],cream);
    star(226*u,0,38*u,.64);
    done()
   }
  }
 }
 if(f>=163){
  // Ink absorbs the speed lines before the hard three-frame gold outline.
  tint('#040822',.85*focus);
  const v=out(163,165);
  place(px,py,0,1,1,focus);
  for(let j=0;j<32;j++){
   const th=j*TAU/32;
   const dist=281+910*rand(j+12);
   ray(0,0,th,dist,2+dist*(1-v)*.9,j%3?9:18,j%2?gold:sky)
  }
  done()
 }
 if(f<166){
  const helix=(front)=>{
   place(x,y,angle,1,1,race);
   for(let j=0;j<2;j++){
    let prev;
    for(let i=0;i<=74;i++){
     const t=i/74,d=.44+9.8*t-age*.36+j*PI,
      ry=(1.05+.62*t)*r,x0=ry*.29*C(d)-1001*t-r*.26,y0=ry*S(d),ht=18*(1-t);
     if(prev&&((C(d)>0)===front))poly([prev[0],prev[1],x0,y0,x0-8,y0+ht,prev[0]-8,prev[1]+ht],j?gold:sky);
     prev=[x0,y0]
    }
   }
   done()
  };
  helix(false);
  glow(x,y,2.21*r+24,orange,.85*race);
  if(race>0){
   orbit(x,y,r*1.04,r*1.04,0,cream,8*race);
   const theta=age*.26;
   for(let i=0;i<3;i++)orbit(x,y,r*(1.14+i*.085),r*(1.14+i*.085),0,i===1?sky:gold,7*race,theta+2.1*i,theta+2.1*i+1.77);
  }
  ball(g,x,y,r,roll);
  helix(true);
  place(x,y,0,1,1,race);star(.57*r,-.72*r,r*.63,.8,.14);done()
 }
 if(H>=0){
  place(px,py);
  const hold=1-E(168,171),ex=out(168,183),rest=E(173,192);
  const breakage=.4+.6*out(168,179);
  // Court tiles thrust away from the central pit.
  place(0,0,0,1,.31,1);
  for(let j=0;j<32;j++){
   const th=j*TAU/32;
   place(0,0,th);
   const R=(104+rand(j)*135)*breakage,D=R+(193+rand(j+11)*580)*breakage;
   poly([R,-.08*R,D,-.09*D,D,.09*D,R,.1*R],navy);
   const lift=(44+156*rand(j+81))*ex*(1-rest*.66);
   poly([R+.8*lift,-.07*R-lift,D,-.08*D,D,.08*D,R+.8*lift,.08*R-lift],j%3?blue:cobalt,navy,7);
   poly([R+.8*lift,-.07*R-lift,R+.8*lift,.08*R-lift,R,.1*R,R,-.07*R],j%3?gold:sky,navy,5);
   zap(5,0,D*(1.12+.65*rand(j+10)),17+25*rand(j+16),j,.056*H,j%3?gold:sky,navy);
   done()
  }
  done();
  // Freeze: compressed ball and ink-edged impact fan. Release: radial plasma.
  place(0,0,0,1,1,hold);
  for(let i=0;i<28;i++){
   const th=(.38+rand(i+51)*.24+i)*PI/28;
   const d=150+327*rand(i+9)+(i>19?251:0);
   place(0,0,-th);
   poly([0,0,d*.22,-34,d*.33,-11,d,0,d*.27,16,d*.34,34],i%4===2?sky:gold,navy,8);
   ray(0,0,0,d*.77,0,14,w);done()
  }
  place(0,-59,0,1.3,.75);
  ball(g,0,0,76,roll);done();
  star(0,-3,337,.17,0);done()
  // Broad asymmetric shock fans wrap the footprint in three waves.
  if(H>=3){
   const u=out(168,175),decay=1-.57*rest;
   glow(0,0,908*u,orange,.87-.42*rest,.31);
   for(let j=0;j<4;j++){
    const a=out(167+j*3.1,184+j*5),fade=1-E(178+j*3,196+j*2);
    orbit(0,0,1371*a,226*a,-.045,j%2?sky:orange,41*(1-a)*fade);
    orbit(0,0,1361*a,218*a,-.045,j%2?w:cream,17*(1-a)*fade);
   }
   for(let j=0;j<3;j++)for(let i=0;i<29;i++){
    const ang=-PI*(.01+.978*(i+rand(i)*.46)/29),
     stretch=1+E(13,29,i)*.84,
     d=(234+512*rand(i+73))*out(168,171+7*rand(i+34))*decay*stretch,
     side=i%2?1:-1;
    place(0,0,ang,1,1);
    const col=j===0?navy:j===1?(i%2?sky:gold):cream;
    const ht=(46+39*rand(i+15))*(1-.31*j)*decay,rr=d*(1-.13*j);
    poly([-28,0,rr*.41,-ht,rr*.38,-ht*.30,rr,ht*.13*side,rr*.63,ht*.34,rr*.7,ht*.54,rr*.2,ht*.61],col);
    done()
   }
   place(0,0,0,1,1,1-rest);
   for(let i=0;i<63;i++){
    const ang=-.015-rand(i+100)*3.11;
    const len=(259+891*rand(i+55))*u;
    const rr=len*(.13+.6*rest+.21*rand(i+32));
    ray(0,0,ang,len,rr,1+(1-rest)*rand(i+15)*16,i%2?gold:w)
   }
   done();
   glow(0,-92,412*decay,cream,.86,.8);glow(0,-43,171,w,1,.83);
   star(0,-17,719*decay,.38,-.039);
   // Independent parabolic shards with leading illuminated faces.
   for(let j=0;j<117;j++){
    const age=H-2-7*rand(j+124);
    if(age<0)continue;
    const vx=(rand(j+103)-.64)*108,vy=-15-52*rand(j+97),dx=age*vx,dy=age*vy+1.49*age*age;
    if(dy>77)continue;
    const sz=(1.05-.23*rest)*(3+24*rand(110+j))*Math.max(.01,E(0,2,age));
    const theta=j+age*.19;
    if(j%4===0){star(dx,dy,sz*1.7,.87,theta);continue}
    place(dx,dy,theta,sz,sz);
    poly([-1,-.61,.78,-.17,1.78,.76,-.97,.61],j%3?blue:orange,navy,3/sz);
    poly([-1,-.61,.78,-.17,1.78,.76,.12,.23],j%3?sky:gold);
    poly([-1,-.61,.78,-.17,1.78,.76,.34,-.07],w);done()
   }
  }
  done();
  streaks(px,py,(1-rest)*.51,35,625,.085*H)
 }
 g.restore()
}

let transition;
function draw(g,id,f){
 const k=ids.indexOf(id),images=cache.get(id);
 if(k<0||!images||f<0||f>191||!Number.isInteger(f))return false;
 g.save();
 try{
  g.imageSmoothingEnabled=true;if("imageSmoothingQuality" in g)g.imageSmoothingQuality="high";
  g.lineJoin=g.lineCap="round";g.globalAlpha=1;g.globalCompositeOperation="source-over";
  if(f<36)opening(g,k,f,()=>{});
  else{
   g.save();
   punchCamera(g,k,f);
   background(g,k,f,images["stage.webp"]);
   if(tracks[id].length)scene(g,k,id,f,images);
   g.restore();
   if(f<46){
    const p=ease(35,46,f);
    if(!transition){transition=document.createElement("canvas");transition.width=1280;transition.height=720}
    const b=transition.getContext("2d");
    b.clearRect(0,0,1280,720);
    opening(b,k,36+2.39*p,()=>{});
    place(g,640,360,0,1+.15*p);
    g.globalAlpha=1-p;g.drawImage(transition,-640,-360);g.restore()
   }
  }
 }finally{g.restore()}
 return true
}
function paths(id){if(!files[id])throw Error('unknown SHOWTIME id');return files[id].slice()}
function bind(id,images){
 if(images.length!==paths(id).length||images.some(i=>!i?.width))throw Error('incomplete SHOWTIME '+id);
 cache.set(id,Object.fromEntries(files[id].map((n,i)=>[n,images[i]])));
}
root.ShowtimeCut=Object.freeze({eye:window.ccEye,paths,bind,ready:id=>cache.has(id),draw,load:CutDirector.layerLoader(cache,paths,bind),unload:id=>cache.delete(id),count:192,fps:60});
})(globalThis);
