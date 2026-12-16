// ScienceCut · 240 frames, 1280x720, requires the project's CutDirector.
// Based on the game's original blink & ink renderer. Keep NewCut registered.
// Load after render/cut-director.js. Layers are relative to each subject's cut/ directory.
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
  window.ccEye = function ccEye(g, k, u) {

    const f = k!==0;
    u = clamp(u);
    const [ink,ink2,dark,shade,light,hair,flash,skin,cool,neon,accent,hot] = [
      ['#170c23','#3e142d','#29102f','#4a2350','#87608e','#321238','#fff9cb','#f8aa72','#ffe746','#ee6b0c','#ffe15e','#fffad3'],
      ['#180e27','#661529','#831839','#da354f','#ff9d8c','#fa4157','#fff5ca','#ffddd1','#ffe28d','#f52540','#ff7383','#fffacc'],
      ['#100e23','#172942','#095768','#088787','#affbdd','#52c7ac','#e6ffc8','#efa06b','#abffed','#007f94','#36f7fa','#fff6ad']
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
      [0, k===0?"#8f3242":f?"#a44677":"#933e4c"],
      [0.38, k===0?"#d97250":f?"#ed94a6":"#f89575"],
      [0.76, c.skin],
      [1, k===0?"#ffba7c":f?"#fde5ea":"#fff1da"],
    );
    g.fillRect(-320, -380, 1960, 1480);
    fill(
      "M88 623 Q353 380 922 307 L1314 163 1283 940 44 897Z",
      c.skin,
    );
    fill(
      "M235 629 Q341 584 430 574 Q298 509 309 439 L220 469 175 579Z",
      k===0?"#da7656":f?"#ffbbca":"#ef9c7d",
    );
    fill(
      "M216 365 L325 476 303 414 402 367 443 463 421 583 355 475 328 497Z",
      k===0?"#c5624d":f?"#fac1ca":"#faaa86",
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

          [0.24, ["#632339","#401126","#173c43"][k]],
          [0.57, ["#bd6206","#922047","#00a2a8"][k]],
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
      oval(0, -8, 88, 94, f ? "#331522" : "#05202b");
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
      insignia(g,k,u,pulse);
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
        [0.51, c.lock],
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
const ids=["physics","chemistry","biology"], cache=new Map();
const opening=CutDirector.timeline(window,[
 {colors:["#26113f","#ffdf3f","#e52079","#ffd34a"],width:348,labels:["물리학","PHYSICS","단진동","SIMPLE HARMONIC MOTION"]},
 {colors:["#28102d","#ffcd7f","#eb275c","#ff9d73"],width:450,extra:150,labels:["화학","CHEMISTRY","연쇄 반응","CHAIN REACTION"]},
 {colors:["#06364b","#ffdf69","#12b9bf","#5ffacc"],width:571,extra:170,labels:["생명과학","LIFE SCIENCE","생명의 순환","CYCLE OF LIFE"]}
]);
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
// Draw subject motifs directly in the iris; the shared blink transitions to the new art at F36.
function insignia(g,k,u,pulse){
  place(g,0,-1,-.08,.92+.1*pulse);
  if(!k){
    for(const [c,w] of [[ink,13],[white,7]]){
      g.beginPath();for(let i=-60;i<=60;i++){const y=29*sin(PI*i/49-u*5);if(i===-60)g.moveTo(i,y);else g.lineTo(i,y)}
      g.strokeStyle=c;g.lineWidth=w;g.stroke();
    }
    let x=36*sin(u*5);dot(g,x,29*sin(PI*x/49-u*5),13,'#ffeb40',ink,4);
  }else if(k===1){
    g.rotate(2.5*u);atom(g,0,0,1,'#ffffff','#FF5579','#60dffc');
  }else{spiral(g,0,0,u*8,.96)}
  g.restore();
}
function spiral(g,x,y,s,z){
 place(g,x,y,-.48,z);
 let helix=t=>[29*sin(.061*t+s),t];
 for(let i=-57;i<58;i+=12){let p=helix(i);line(g,p[0],i,-p[0],i,'#ffdd59',4)}
 for(const [c,w] of [[ink,13],[white,7]]){
  for(let j of [1,-1]){
   g.beginPath();for(let i=-62;i<=62;i++){let a=helix(i);if(i===-62)g.moveTo(a[0]*j,i);else g.lineTo(a[0]*j,i)}
   g.strokeStyle=c;g.lineWidth=w;g.stroke();
  }
 }
 g.restore();
}
function atom(g,x,y,s,c1,c2,c3){
 place(g,x,y,0,s);
 for(let [dx,dy] of [[-35,28],[42,23],[10,-39]]){
   line(g,0,0,dx,dy,ink,15);line(g,0,0,dx,dy,c1,8);
   dot(g,dx,dy,14,dy<0?c1:dx>0?c2:c3,ink,4);
   dot(g,dx-4,dy-5,4,white);
 }
 dot(g,0,0,20,c1,ink,5);dot(g,-4,-6,6,white);
 g.restore();
}

function pulse(f,c,w){return Math.exp(-((f-c)*(f-c))/(w*w))}
function fade(g,a,fn){if(a<.002)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()}
function ring(g,x,y,r,c,w,ratio=1,angle=0) {
 if(r<1)return;
 const p=new Path2D();p.ellipse(x,y,r,r*ratio,angle,0,TAU);shape(g,p,null,c,w)
}
function prismatic(g,x,y,f,amp,col,n=20){
 fade(g,amp,()=>{
  for(let i=0;i<n;i++){
   let a=seed(i+91)*TAU+.002*f;
   let d=35+fract(seed(i+237)+f*.012)*610;
   let tx=x+d*cos(a),ty=y+d*sin(a);
   let r=(3+16*seed(i+23))*(.46+.54*sin(f*.122+i));
   spark(g,tx,ty,r,col,a*.12+.03*f,1.25);
  }
 })
}
function glint(g,x,y,f,when,r,col){
 let s=pulse(f,when,5.3);
 if(s<.01)return;
 glow(g,x,y,210*s,col,.84);spark(g,x,y,r*s,col,-.29+(f-when)*.027,.7);spark(g,x,y,.71*r*s,white,.07,.73);
}
function wave(g,x,y,t,c,a=1){
 if(t<=0||t>=1)return;
 let z=1-(1-t)**2;
 fade(g,(1-t)*a,()=>{
  ring(g,x,y,55+z*585,c,32*(1-z)+1,.886,-.32);
  ring(g,x,y,43+z*539,white,5,.886,-.32);
  ring(g,x,y,54+z*568,c,3,.886,-.32);
 })
}
function energy(g,x,y,f,r,c,alpha=1){
 fade(g,alpha,()=>{
  glow(g,x,y,r*1.23,c,.53);
  for(let i=0;i<3;i++){
   let q=f*.068+i*TAU/3;
   let z=r*(.88+.11*sin(f*.081+i));
   ring(g,x,y,z,i%2?c:white,2,.48,q);
   dot(g,x+z*cos(q),y+z*sin(q),7,c,white,3);
  }
  for(let i=0;i<26;i++){
   let a=seed(i)*TAU+.009*f;let d=1-fract(f/37+seed(i+233));
   let ds=r*(.2+d*1.28),x0=x+ds*cos(a),y0=y+ds*sin(a);
   line(g,x0,y0,x0+cos(a)*12*d,y0+sin(a)*12*d,i%3?c:white,2);
  }
 })
}
function glyph(g,x,y,w,c,stroke=null){
 poly(g,[x,y-w,x+w*.2,y-w*.19,x+w,y,x+w*.18,y+w*.2,x,y+w,x-w*.18,y+w*.21,x-w,y,x-w*.2,y-w*.21],c,stroke,2)
}
function energyOrb(g,x,y,r,c,fill,spin){
 if(r<=1)return;
 glow(g,x,y,r*1.65,c,.72);
 place(g,x,y,spin,r/100);
 dot(g,0,0,100,grad(g,-30,-120,30,100,white,c,fill,ink),ink,6.2);
 dot(g,-18,-47,37,'#ffffffa6',null,1,25);dot(g,18,-35,8,white);dot(g,-39,18,4,white);
 shape(g,'M-78 39Q-42 117 44 72 Q-33 96 -78 39Z',c);
 ring(g,0,0,92,white,3.7);
 spark(g,-60,-58,31,white,spin);g.restore()
}
const palettes=['#ffe24e','#ffc078','#8dffcc'];
function petFlight(g,pet,x,y,z,v,r,trail=true){
 if(z<1)return;
 place(g,x,y,r,v,1);
 if(trail)fade(g,Number(trail),()=>{for(let j=0;j<5;j++){
  let ty=z*(.075+j*.049),dx=z*(.58+.052*j);
  poly(g,[-z*.2,ty-z*.05,-dx-z*.6,ty+z*.18,-z*.28,ty+z*.032],j%2?'#ffe53d':'#fe4169')
 }});
 g.drawImage(pet,-z*.5,-z/3,z,2*z/3);g.restore();
}
// White gull. Wings hinge at the shoulder, tips trail the flapping phase.
function gull(g,x,y,z,f,tilt){
 place(g,x,y,tilt,z);
 const edge='#0b344a';
 function wing(s){
  const phase=f*.136+(s<0?.53:0);
  const amp=.62+.34*sin(phase);
  const fx=62*cos(phase-.31),fy=(81*amp+45*sin(phase-.54));
  const root=s===1?-19:0;
  place(g,root,-6,0,1,s===1?.78:-.77);
  const p=new Path2D();
  p.moveTo(-37,0);p.quadraticCurveTo(-62,-.7*fy,-115+fx*.41,-fy*.82);
  p.lineTo(-101+fx*.31,-fy-.31*fy);
  p.quadraticCurveTo(-68+fx*.45,-fy*1.22,-32+fx*.38,-fy*1.18);
  p.quadraticCurveTo(43+fx*.17,-.88*fy,47,5);
  p.lineTo(-37,0);
  shape(g,p,s===1?'#c9e9f0':white,edge,5);
  let j=new Path2D();j.moveTo(-42+fx*.22,-fy*1.23);
  j.quadraticCurveTo(-71+fx*.32,-fy*1.66,-183+fx*.41,-fy*1.5);
  j.quadraticCurveTo(-143+fx*.38,-fy*1.4,-133+fx*.31,-fy*1.27);
  j.lineTo(-162+fx*.41,-fy*1.23);j.lineTo(-103+fx*.41,-fy*.79);j.lineTo(-74+fx*.36,-fy*.98);j.closePath();
  shape(g,j,edge);
  for(let i=1;i<4;i++){
   shape(g,'M'+(-28+fx*.24)+' '+(-fy*.88)+' Q'+(-41-i*12+fx*.31)+' '+(-fy*(.92+.061*i))+' '+(-85-i*18+fx*.3)+' '+(-fy*(1+.1*i)),null,s===1?'#a5cbd6':'#b2dae0',4)
  }
  g.restore();
 }
 wing(-1);
 shape(g,'M -45 -11 L-124 -31 L-105 -3 L-140 21 L-36 17Z',white,edge,4);
 shape(g,'M-91 4 Q-62 -26 23 -27 Q69 -63 88 -17 Q84 13 57 8 Q-2 46 -91 4Z',white,edge,5);
 shape(g,'M-87 6 Q-3 12 54 0 Q-4 38 -87 6Z','#8ecbd7');
 shape(g,'M81 -22 L121 -14 L86 -6 L75 -11Z','#ffcb44',edge,4);
 dot(g,63,-23,5.4,edge);
 wing(1);g.restore()
}
function sea(g,f,d,z){
 const amp=31+14*d;
 const iw=49+27*d;
 const base=530+114*d-137*z;
 const y=x=>base+amp*sin((x/(120+d*17))-f*.089+d)+12*sin((x/64)-f*.103+1.2*d);
 const trace=()=>{const p=new Path2D();p.moveTo(-100,950);for(let x=-100;x<=1395;x+=8)p.lineTo(x,y(x));p.lineTo(1395,950);p.closePath();return p};
 const wavePath=trace();
 shape(g,wavePath,grad(g,120,base-67,140,805,['#3af5e3','#26c6dc','#34c6b7'][d],['#00a3b1','#0060bc','#00628a'][d],['#106cbd','#08468e','#0e2256'][d]),'#fffde1',4+4*d);
 for(let i=0;i<14;i++){
   let tx=(seed(i+d*37)*1730+f*(2+d))%1730-195,ty=y(tx);
   let k=1+.21*sin(f*.057+i);
   place(g,tx,ty,Math.atan2(y(tx+4)-y(tx-4),8),k);
   shape(g,'M-43 11Q-20 -11 8 0Q40 13 63 -25Q111 -62 102 -29Q91 -40 81 -32 Q63 31 15 13 Q-10 5 -43 11Z',white);
   shape(g,'M-58 37Q-36 28 -5 35Q28 43 32 34Q17 53 -58 37Z','#bcefce');
   dot(g,27,-11,4,white);dot(g,48,-19,7,white);g.restore()
 }
}
// Biology. Vector layers in a 1280x720 scene, 60 frames/s. No image dependencies.
function dnaShot(g,x,y,len,angle,phase,alpha=1){dnaShot.paint(g,x,y,len,angle,phase,alpha,0)}
function lifeFinal(g,f,start){lifeFinal.paint(g,f,start)}
;(function(shot,finale){
  const P=Math.PI,T=2*P,S=Math.sin,C=Math.cos,N='#101b40',W='#fbffff',B='#00edee',Y='#ffcf34',M='#2df1a9';
  const sat=t=>Math.max(0,Math.min(1,t)),ease=t=>(t=sat(t),t*t*(3-2*t)),ramp=(t,a,b)=>ease((t-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t,fract=v=>v-Math.floor(v);
  function at(g,x,y,a=0,s=1,o=1){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);g.globalAlpha*=sat(o);g.lineJoin='round';g.lineCap='round'}
  function outline(g,c,w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
  function shape(g,c,edge,w){if(c){g.fillStyle=c;g.fill()}if(w>0)outline(g,edge,w)}
  function poly(g,pts,c,n=N,w=0){g.beginPath();g.moveTo(pts[0],pts[1]);for(let k=2;k<pts.length;k+=2)g.lineTo(pts[k],pts[k+1]);g.closePath();shape(g,c,n,w)}
  function orb(g,x,y,r,c,edge=N,w=0){g.beginPath();g.arc(x,y,r,0,T);shape(g,c,edge,w)}
  function ring(g,x,y,rx,ry,a,c,w){g.beginPath();g.ellipse(x,y,rx,ry,a,0,T);outline(g,c,w)}
  function haze(g,x,y,rx,ry,c,o){
    at(g,x,y,0,1,o);g.scale(rx,ry);
    let grad=g.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,c);grad.addColorStop(1,c+'00');orb(g,0,0,1,grad);g.restore()
  }
  function twinkle(g,x,y,s,c=W,a=.18){
    if(s<.15)return;
    at(g,x,y,a,s);poly(g,[0,-1,.18,-.15,.82,0,.17,.15,0,1,-.17,.15,-.82,0,-.18,-.15],c);g.restore()
  }
  function bands(g,p,open){
    // Each backbone passes behind the paired bases for half a turn.
    const half=274+74*open, turns=2.25-.38*open, freq=T*turns;
    const A=u=>(63+66*open)*mix(.1+.9*ramp(Math.min(u,1-u),0,.112),1,open);
    function pt(u,i){return [(u-.5)*2*half,(i?-1:1)*S(u*freq-p)*A(u)]}
    const cut=[0,1];
    for(let j=Math.floor((-p-P/2)/P);j<Math.ceil((freq-p-P/2)/P);j++){let u=(j*P+p+P/2)/freq;if(u>.00001&&u<.99999)cut.push(u)}
    cut.sort((a,b)=>a-b);
    function strand(i,front){
      let pal=i?(front?['#ea661c',Y,'#fff8aa']:['#b44024','#f78c20','#ffd24a']):(front?['#0088ae',B,W]:['#114f7d','#0096b5','#66eacb']);
      for(let j=1;j<cut.length;j++){
        const u0=cut[j-1],u1=cut[j];if(((i?-1:1)*C(freq*(u0+u1)*.5-p)>0)!==front)continue;
        let q=Math.max(3,Math.ceil((u1-u0)*210));
        g.beginPath();
        for(let k=0;k<=q;k++){let [x,y]=pt(mix(u0,u1,k/q),i);if(k===0)g.moveTo(x,y);else g.lineTo(x,y)}
        let w=front?25:21;
        outline(g,N,w+5*open);outline(g,pal[0],w-7+5*open);
        g.save();g.translate(0,-2);outline(g,pal[1],w-12+5*open);g.translate(0,-3);outline(g,pal[2],3.7+open);g.restore()
      }
    }
    strand(0,false);strand(1,false);
    const paints=['#fb5896','#8afe6a','#ffb031','#43cbff'];
    for(let j=0;j<21;j++){
      let u=(j+.5)/21,[x,y]=pt(u,0),a=j%4,b=a^1, h=6+open;
      at(g,x,0);if(y<0)g.scale(1,-1);
      y=Math.abs(y);g.beginPath();g.moveTo(0,-y);g.lineTo(0,y);outline(g,N,2*h+4);
      for(let side=0;side<2;side++){
        if(side)g.scale(1,-1);
        let color=paints[side?a:b];g.fillStyle=color;g.fillRect(-h,.8,h*2,Math.max(y-.8,0));g.fillStyle=W;g.fillRect(-h+1,2,2.5,Math.max(0,y-3));
      }
      g.restore()
    }
    strand(0,true);strand(1,true);
    for(let j=0;j<6;j++){
      let u=(j+.3)/6, i=j%2, [x,y]=pt(u,i), z=(i?-1:1)*C(u*freq-p);
      twinkle(g,x,y-5,16*ramp(z,.1,.96),W,.15+.15*S(p))
    }
  }
  function tips(g,p){
    at(g,-274,0);
    for(const d of [-1,1]){
      g.save();g.scale(1,d);
      poly(g,[-126,55,-65,55,9,0,-42,0],W,N,6);
      poly(g,[-115,53,-70,50,0,4,-34,4,-60,23,-43,21],d<0?B:Y);
      poly(g,[-70,51,-12,34,12,0,-16,0],d<0?'#05b9d8':'#ff952d',N,5);
      g.restore()
    }
    poly(g,[-105,-6,-6,-10,16,0,-6,10,-105,6],Y,N,5);poly(g,[-102,-3,-6,-7,6,0],W);
    g.restore();
    at(g,274,0);
    // Swept fins with a luminous blue cut stone.
    poly(g,[-51,-79,124,0,-51,79,-14,19,-35,0,-14,-19],Y,N,8);
    poly(g,[-43,-72,116,-1,8,-14],W);
    poly(g,[-42,68,112,3,18,15], '#ff892b');
    poly(g,[-24,-42,92,0,-24,42,0,0], '#00798f',N,5);
    poly(g,[-15,-34,81,0,1,-6],B);poly(g,[-14,33,81,0,9,11], '#55ffce');
    poly(g,[-14,-4,107,0,-14,4],W);
    poly(g,[-27,0,0,-33,34,0,0,33],Y,N,6);
    poly(g,[-16,0,0,-20,21,0,0,20],B,N,4);
    poly(g,[-13,0,0,-16,3,0],W);poly(g,[-12,0,18,0,0,16],'#077fa1');
    twinkle(g,2,-10,12+2*S(p),W);g.restore()
  }
  shot.paint=function(g,x,y,len,ang,p,alpha=1,open=0){
    if(alpha<=0||len<=0)return;
    at(g,x,y,ang,len/800,alpha);
    haze(g,0,0,450,150+140*open,'#00feee',.68);
    haze(g,0,0,400,85+95*open,'#f0ffff',.74);
    for(let j=0;j<18;j++){
      let d=fract(j*.618034+p/T),a=-333+d*666,b=(j%2?1:-1)*(76+66*open+24*S(j*1.7+2*p)),o=S(d*P);
      if(j%4===0)twinkle(g,a,b,o*11,j%3?W:Y);
      else orb(g,a,b,(j%3+1)*1.4*o,j%3?W:Y)
    }
    bands(g,p,open);
    if(open<1){at(g,0,0,0,1,1-ramp(open,0,.65));tips(g,p);g.restore()}
    g.restore()
  };
  function spark(g,x,y,v,c){
    at(g,x,y,.06,v);
    poly(g,[-4,-13,4,-13,4,-4,13,-4,13,4,4,4,4,13,-4,13,-4,4,-13,4,-13,-4,-4,-4],c,N,2.8);
    poly(g,[-3,-11,2,-11,2,-9,-1,-9,-1,-1,-11,-1,-11,-3,-3,-3],W);
    g.restore()
  }
  function halo(g,x,y,t,scale){
    if(t<=0||t>=1)return;
    at(g,x,y,0,scale,1-ramp(t,.48,1));
    let z=1-(1-t)**2, r=21+125*z;
    haze(g,0,0,r,r,'#8dfef5',.64);
    for(let j=0;j<3;j++){
      let q=r*(1-.18*j);
      ring(g,0,0,q,q*.31,j*P/3+t*.82,j===1?Y:W,4-2*t)
    }
    for(let j=0;j<21;j++){
      let a=j*T/21+.15*S(2*j)+.13*t, h=z*(110+45*C(j*12.6)+28*S(j*7.3));
      at(g,C(a)*h,S(a)*h,a);
      poly(g,[-34*(1-t),0,3,-4,22,0,3,4],j%3?W:Y,N,1.4);
      g.restore()
    }
    g.restore()
  }
  function recover(g,x,y,t,scale){
    if(t<=0||t>=1)return;
    at(g,x,y,0,scale,ramp(t,0,.15)*(1-ramp(t,.77,1)));
    let z=1-(1-t)**2;
    haze(g,0,-113,130,150,'#38ffb7',.6);
    for(let j=0;j<3;j++){
      let q=fract(t*.82+j/3),w=125*(1-.43*q);
      at(g,0,-4-q*57,0,1,S(q*P));ring(g,0,0,w,w*.21,0,j===0?Y:W,4);g.restore()
    }
    for(let j=0;j<15;j++){
      let u=sat(t*1.26-.23*fract(j*.614)),a=j*2.4+u*1.55,h=-(152+88*fract(j*.733))*u,
      X=(53+47*fract(j*.758))*C(a),Y0=h-7+8*S(a),s=Math.max(.001,S(P*u));
      if(j%3===0)twinkle(g,X,Y0,15*s,W);else spark(g,X,Y0,s*(1.12+.39*S(j)),j%4?M:Y)
    }
    for(let j=0;j<18;j++){let a=j*2.24+z;orb(g,118*C(a),(-50-j*11)*z,3.5*S(P*t),j%3?W:M)}
    g.restore()
  }
  finale.halo=halo;finale.recover=recover;
  finale.path=function(f,start){
    const t=f-98, u=ramp(f,98,161), move=ramp(f,151,191), rise=ramp(f,190,214), fade=ramp(f,219,239);
    const follow=ramp(f,98,112),push=ramp(f,106,155);
    const x=mix(start.x,699,follow)-35*push+101*move-125*rise,
    y=mix(start.y,310,follow)+45*push-25*move+32*rise-20*fade,
    ang=mix(start.a,-.09,follow)+.045*u-.083*move-(P/2-.128)*rise,
    len=mix(start.len,912,push)-75*move-133*rise-58*fade,
    p=T*t/47, open=ramp(f,190,211);
    return {x,y,ang,len,t,p,open};
  };
  finale.paint=function(g,f,start){
    if(f<=98||f>239)return;
    const {x,y,len,ang,t,p,open}=finale.path(f,start);
    let w=ramp(f,102,124)*(1-ramp(f,184,200));

    if(w>0){
      at(g,x,y,ang,len/800,w);
      for(let j=0;j<24;j++){
        let v=fract(j*.618-.016*t),h=540*v-734,q=(j%2?-1:1)*(44+109*fract(j*.442)+10*C(.05*t+j));
        at(g,h,q,0,1,S(P*v)*.82);
        poly(g,[-270,0,2,-2.5,60+12*(j%4),0,2,2.5],j%3===0?Y:W);
        g.restore()
      }
      g.restore()
    }
    at(g,x,y,ang);g.scale(1,.48+.52*ramp(f,98,124));shot.paint(g,0,0,len,0,p,1-fade,open);g.restore();
    halo(g,1171-538*ramp(f,190,217),275+82*ramp(f,190,217),(f-187)/30,1.33);
    let a=(f-208)/31;
    if(a>0&&a<1){
      at(g,x,y,0,1,ramp(a,0,.32)*(1-ramp(a,.65,1)));
      for(let j=0;j<32;j++){
        let h=j*2.4+a*.88, d=(115+177*a)*(.77+.22*S(j)), X=C(h)*d, Y0=S(h)*d-32*a;
        if(j%8)twinkle(g,X,Y0,6+8*(1+C(j*.23+a*3)),j%2?W:Y);else spark(g,X,Y0,1.6+.3*C(j),M)
      }
      g.restore()
    }
    recover(g,636,595,(f-212)/27,1.86)
  }
})(dnaShot,lifeFinal);

// Continuous eye-registered cel track. An exact frame lookup works on seeks and dropped RAFs.
// The keys carry time, atlas index and the tracked eye in normalized cell pixels.
// Original HD sprite cells are 887². Coordinates in the art tables use a 400×400 registration grid.
// Each texture has only 2×2 cells, decoded once. Never re-scale the entire atlas on RAF.
const tracks=[[[38,0,256,116,1],[46,1,256,114,1],[51,2,257,110,1.01],[56,3,257,110,1.01],[62,4,257,109,1.018],[68,5,257,108,1.018],[75,6,258,106,1.04],[82,7,258,106,1.04],[88,8,260.2,105.5,1.05],[92,9,259.2,106.2,1.05],[94,10,239.65,91.2,1.03],[96,11,238.05,91.7,1.03],[97,12,234,92,1.01],[98,13,235,92,1.01],[99,14,235.4,92.1,1.01],[100,15,234.8,92.1,1.01]],[[38,0,239,117,1],[44,1,238,115,1],[50,2,242,107,1],[55,3,241.3,100.3,1],[62,4,247.2,96.2,1],[67,5,250,96,1],[72,6,261.2,84.2,0.99],[76,7,237,83.95,0.99],[79,8,237.2,84.1,0.99],[82,9,261.7,84.4,0.99],[85,10,237.2,83.2,1.04],[88,11,237.2,83.2,1.04],[92,12,244,95,1],[97,13,244,95,1],[101,14,240,96,1],[107,15,240,96,1]],[[38,0,260,78,1],[45,1,260,78,1],[51,2,266,79,0.95],[56,3,266,79,0.95],[61,4,259.8,80.25,0.94],[66,5,260,81,0.94],[71,6,250.3,85.2,1.025],[76,7,250,86.1,1.025],[83,8,241.45,92.75,1.015],[89,9,235.8,89.9,1.015],[95,10,245,95,1],[98,11,245,95,1],[101,12,245,96,1],[104,13,245,96,1],[108,14,245,96,1],[113,15,245,96,1]]];
function readTrack(k,f) {
 const seq=tracks[k];let i=0;
 while(i+1<seq.length && seq[i+1][0]<=f)i++;
 return seq[i];
}
function toWorld(art,x,y,unit,angle,u,v){
 const dx=(u-art[2])*unit,dy=(v-art[3])*unit;
 return [x+dx*cos(angle)-dy*sin(angle),y+dx*sin(angle)+dy*cos(angle)]
}
function actor(g,k,f,im,x,y,unit,degrees,opacity){
 if(opacity<.001)return;
 const idx2=k===0 ? reachCel(f) : -1;
 if(idx2>=0) {
   const [,ex,ey]=followCels[idx2];
   place(g,x,y,degrees,unit);
   g.globalAlpha*=opacity;
   g.drawImage(im[4+idx2],-ex,-ey,768,512);
   g.restore();return
 }
 const [,idx,ex,ey]=readTrack(k,f),page=im[idx>>2],span=page.width>>1;
 place(g,x,y,degrees,unit);
 g.globalAlpha*=opacity;
 g.drawImage(page,span*(idx%2),span*((idx>>1)%2),span,span,-ex,-ey,400,400);
 g.restore()
}


function back(g,k,f,bg) {
 const u=ease(36,137,f),zoom=ease(101,193,f);
 // Background perspective reacts, but the characters and all active contact points
 // remain in stable screen space. Ease out instead of alternating camera offsets.
 const beats=k===0?[105,145,158,171,184,197,210]:k===1?[107,148,169,190,210]:[99,190,208];
 const power=k===0?[1,.34,.38,.42,.48,.57,1.12]:k===1?[.28,.62,.73,.84,1]:[.2,.93,.84];
 let push=0,move=0;
 for(let n=0;n<beats.length;n++) {
   const age=f-beats[n],z=power[n]*ease(-2,1,age)*(1-ease(1,11,age));
   push+=z;move+=z*(k===0&&n%2===1?-1:1);
 }
 camera(g,bg,1.22-.09*u+.15*zoom+.039*push,66-109*u+38*zoom-11*move,18*cos(.034*f)+4*push,.022*sin(f*.033));
 const dusk=ease(98,157,f)*[.19,.52,.28][k];
 fade(g,dusk,()=>box(g,0,0,1280,720,["#220c3f","#19092c","#072a48"][k]));
 fade(g,.13,()=>{for(let n=0;n<19;n++){
  const x=-445+((2480+n*177-f*8)%2370+2370)%2370,y=seed(n+2)*784;
  poly(g,[x-530,y+102,x+208,y-38,x-376,y+79],white);
 }});
 burst(g,596+66*u,339,f,.21,palettes[k],36);
}
// Each graphic has a fixed origin on the 60 Hz film clock. No frame-wide overlay,
// simulation state, extra hit events, random samples, camera jolts or audio triggers.
function contactMark(g,age,x,y,style,size=1,theta=0,duration=15,profile='electric',inner=0) {
 if(age<0 || age>=duration)return;
 const [rim,tone,light]=style;
 const u=age/duration,t=1-(1-u)**3, power=(1-ease(.12,1,u));
 const burstR=27+164*t, span=(1-u)**1.55;
 const leaf=profile==='leaf',ion=profile==='ion';
 place(g,x,y,theta,size);
 g.globalAlpha*=power;
 // Broken facets fly away from the touch point. The inner radius is kept
 // clear when the mascot, reagent, or the helix has to remain legible.
 const n=leaf?12:ion?9:11;
 for(let i=0;i<n;i++){
   const a=TAU*(i+.04)/n+.174*seed(i*73+1)+t*(leaf?.34:.045);
   const reach=(i%3===0?182:94)+seed(i+260)*93;
   const r=inner+(16+161*t)*(.73+.5*seed(i*4+9));
   const L=reach*(.09+.91*span),h=(i%3===0?19:12)*(1-.73*u);
   const tint=i%3?tone:light;
   place(g,cos(a)*r,sin(a)*r,a);
   if(leaf){
     place(g,0,0,.07,.62*L/116,h/19);
     shape(g,'M0 2 Q28 -30 119 -2 Q71 35 0 2Z',i%2?light:tone,rim,2);
     shape(g,'M2 2 Q59 -7 99 -2 Q39 -2 2 5Z',white);
     g.restore()
   }else if(ion){
     poly(g,[0,0,L*.25,-h,L*.59,-h*.84,L,0,L*.56,h,L*.22,h*.77],tint,rim,3);
     poly(g,[0,0,L*.25,-h,L*.78,0],white)
   }else{
     poly(g,[-9,0,L*.47,-h,L*.42,-h*.23,L,-h*.57,L*.32,h*.96,L*.35,h*.32],tint,rim,3.6);
     poly(g,[1,0,L*.4,-h*.67,L*.29,.3*h,L*.67,0,L*.21,.48*h],white)
   }
   g.restore()
 }
 const arc=inner+burstR;
 ring(g,0,0,arc,rim,11*span+1,leaf?.73:.87,theta*.2);
 ring(g,0,0,arc,light,6*span+1,leaf?.73:.87,theta*.2);
 ring(g,0,0,arc*.91,white,4*span+.3,leaf?.73:.87,theta*.2);
 for(let j=0;j<17;j++){
  const a=TAU*seed(j+9)+u*.23, r=inner+(63+231*t)*(1+seed(j+35)*.39);
  const s=(5+9*seed(j+68))*(.63+.37*sin(PI*t));
  place(g,r*cos(a),r*sin(a),a+u*5);
  if(ion)dot(g,0,0,s*.78,j%2?tone:light,rim,1.7);
  else if(j%4===0)spark(g,0,0,2.13*s,white,.21,.53);
  else poly(g,[-s,0,0,-s*.46,s*2.18,0,0,s*.58],j%2?tone:light,rim,1.45);
  g.restore()
 }
 if(!inner){
   const p=1-ease(.12,.63,u);
   fade(g,p,()=>{
     const R=1+123*(1-u);
     glow(g,0,0,R*1.4,tone,.72);
     spark(g,0,0,R*1.02,light,-.17,1.38);
     spark(g,0,0,R*.63,white,.79,1.42);
     spark(g,0,0,R*1.5,white,-.17,.34);
     dot(g,0,0,14,white)
   })
 }
 g.restore()
}
const sparkP=['#35112c','#ff3863','#fff256'],sparkB=['#06374c','#2af3d9','#fff383'];
function elementHits(g,k,f) {
 if(k===1) {
   contactMark(g,f-107,846,366,['#560c4c','#f86b91','#ffde72'],.45,-.16,11,'ion',38);
   const hits=[[148,275,427,'#bd1738','#ff4735','#fff16c'],[169,645,273,'#710556','#ffae27','#fff58c'],[190,989,417,'#153370','#17b1ff','#adffff']];
   hits.forEach(([beat,x,y,...pal],i)=>contactMark(g,f-beat,x,y,pal,.72+i*.07,.15-.53*i,14,'ion',114));
   contactMark(g,f-210,640,305,['#430e72','#ba57ff','#ffe072'],1.11,-.42,20,'ion',211)
 }
 if(k===2){
   if(f>=99&&f<110){
     const at=lifeRig(98).j;
     contactMark(g,f-99,at[0]+13,at[1],sparkB,.49,-.28,11,'leaf',73)
   }
   contactMark(g,f-190,1171,275,sparkB,1.04,-.085,16,'leaf');
   contactMark(g,f-208,640,352,sparkB,1.1,-1.35,23,'leaf',131);
 }
}


// Five wide cels in half-resolution registration space. Use the same eye transform
// for the sleeve, the front of the glove and the point of separation.
const followCels=[
 [101,318,158,496,268,534,269],
 [103,318,158,576,233,611,233],
 [104,318,158,673,237,707,237],
 [105,318,158,730,228,765,228],
 [110,318,158,668,232,760,231]
];
function reachCel(f){
 for(let i=followCels.length-1;i>=0;i--)if(f>=followCels[i][0])return i;
 return -1;
}
function punchRig(f){
 // Settle into the recoil on frame 109. Only the illustrated pose holds for
 // four samples. The trails, the set and the sound retain their own clock.
 const load=ease(41,85,f),pull=ease(80,98,f),snap=ease(97,105,f),coast=ease(108,114,f);
 const leave=ease(112,144,f),wide=reachCel(f);
 const x=716-202*load-133*pull+87*snap-28*coast-1040*leave;
 const y=278-18*load+29*pull-24*snap+10*coast-27*leave;
 const angle=.028-.057*load+.063*pull-.054*snap+.036*coast-.112*leave;
 const z=(2.43-.13*load-.16*pull+.15*snap-.022*coast)*readTrack(0,f)[4];
 const track=wide<0?readTrack(0,f):[0,0,followCels[wide][1],followCels[wide][2]];
 const scale=wide<0?z:1.42+.082*snap-.026*coast;
 const u=ease(49,67,f),fling=ease(92,100,f);
 const ctr=wide<0?[track[2]+58-18*u+53*fling,track[3]+92+38*u-23*fling]:followCels[wide].slice(3,5);
 const edge=wide<0?[ctr[0]+46,ctr[1]]:followCels[wide].slice(5);
 const pin=pt=>toWorld(track,x,y,scale,angle,...pt);
 return {x,y,angle,scale,glove:pin(ctr),edge:pin(edge),wide,opacity:1-ease(118,139,f)}
}
function punchTrails(g,f,r) {
 const a=ease(98,104,f)*(1-ease(106,114,f));
 if(a<=0)return;
 fade(g,a,()=>{
   place(g,...r.glove,-.061);
   for(let i of [-1,1])for(let j=0;j<6;j++) {
     const lag=(f-101)*9;
     const y=i*(76+j*17);
     const x=-30-j*43+lag*(.91-j*.03),len=147+seed(182+i*j)*351;
     const w=1+6*(j%3);
     poly(g,[x,y,x-len*.63,y+w,x-len,y+18,x-len*.48,y-w],j%2?'#ff2266':'#ffe853',ink,1.5);
     poly(g,[x-7,y,x-len*.59,y+2,x-len*.84,y+8],white)
   }
   g.restore()
 })
}
function launchPose(g,f,im,pet){
 const r=punchRig(f);
 punchTrails(g,f,r);
 const main=punchRig(105),[px,py]=main.edge;
 contactMark(g,f-105,px,py,sparkP,1.18,-.11,15);
 actor(g,0,f,im,r.x,r.y,r.scale,r.angle,r.opacity);
 energy(g,...r.glove,f,91+43*ease(89,101,f),'#ffe75e',ease(47,76,f)*.66*(1-ease(98,104,f)));
 if(f<106)prismatic(g,...r.glove,f,.56*(1-ease(101,106,f)),'#ffe54b',28);
 if(f>=105&&f<113){
   const a=1-ease(107,113,f);
   glow(g,px,py,97,'#ffcd5d',a*.68);
   spark(g,px+9,py,62*a,white,-.21,2.12);
   spark(g,px+7,py,46*a,'#ffde46',.88,.69)
 }
 if(f>=110&&f<139) {
   const begin=punchRig(110).glove;
   const t=lin(110,138.5,f),s=1-(1-t)**2;
   const x=mix(begin[0]+27,1002,s)+86*sin(PI*s);
   const y=mix(begin[1]+18,246,s)-59*sin(PI*s);
   const z=mix(265,365,ease(110,136,f));
   const tilt=-.38+.34*ease(110,138.5,f);
   fade(g,1-ease(110,120,f),()=>{
     ring(g,...r.glove,46+235*ease(108,121,f),'#ffe853',8,.43,1.42);
     ring(g,...r.glove,44+222*ease(108,121,f),white,3,.43,1.42)
   });
   petFlight(g,pet,x,y,z,1,tilt,1-ease(.48,.86,t))
 }
}


function physics(g,f,[im,bg,pet]){
 back(g,0,f,bg);
 launchPose(g,f,im,pet);
 let band=ease(111,142,f)*(1-ease(211,239,f));
 fade(g,band,()=>{
  for(let j=0;j<3;j++){
   ring(g,640,345,314+j*19,j===1?white:'#fff560',j===1?2:4,.8,-.16);
   const angle=f*.04+PI*j;
   dot(g,640+334*cos(angle),344+266*sin(angle),7,'#fff560',ink,2)
  }
  place(g,640,345,-.174);
  for(let i=0;i<7;i++)line(g,-700,(3-i)*34,700,(3-i)*34,i===3?'#fffce5ab':'#ffc54f66',i===3?5:1.5);
  for(let u=-432;u<=432;u+=36)line(g,u,u%108?11:35,u,u%108?-11:-35,'#fff5c2',u%108?1:4);
  g.restore();
 });
 if(f>=139){
  // The pet keeps its facing while the counter-motion carries it back. No mirrored frame popping.
  const angle=PI*(f-145)/13+PI,z=sin(angle),s=ease(139,210,f);
  const x=f<=210?640+362*z:640+235*(1-Math.exp(-(f-210)*.34))+660*pow(lin(210,240,f),4);
  const y=f<=210?345-99*z:345-62*(1-Math.exp(-(f-210)*.34))-176*pow(lin(210,240,f),3);
  const size=365+80*s+285*ease(210,230,f);
  const c='#fff560';
  for(let j=0;j<6;j++){
   const v=lin(145+j*13,167+j*13,f);
   if(v>0&&v<1)wave(g,640,345,v,j%2?c:'#ffb4b3',.38*sin(PI*v));
  }
  const trailPower=abs(cos(angle));
  if(f>140&&f<207)fade(g,.6*ease(139,148,f)*(1-ease(194,208,f)),()=>{
   place(g,640,345,-.267);
   for(let j=0;j<9;j++)line(g,376*z,22*(j-4),376*z-220*cos(angle)*(1-.05*j)*trailPower,22*(j-4),j%2?'#ffda35':'#ff7188',7-j*.4);
   g.restore()
  });
  for(let i=0;i<6;i++){
    const age=f-145-13*i;
    const power=i===5?1.5:.78+.065*i;
    contactMark(g,age,640,345,sparkP,power,-.267+(i%2?0:PI),i===5?21:11,'electric',103);
   }
   petFlight(g,pet,x,y,size,1,-.21+.17*sin(angle),false);
  let r=ease(203,210,f)*(1-ease(210,224,f));
  wave(g,640,345,lin(210,236,f),c,r*.53);
  burst(g,640,345,f,r*.59,c,77);
  glow(g,x,y,221,c,.21*r);
  prismatic(g,640,310,f,.75,c,32);
 }
}
function chemistry(g,f,[im,bg]){
 const coral='#ff6857',ice='#5cffff',purple='#ed94ff',amber='#ffde60';
 back(g,1,f,bg);
 const lift=ease(38,67,f),pour=ease(64,86,f),reach=ease(89,116,f),leave=ease(114,147,f);
 const xf=676-68*lift-95*pour+29*reach-946*leave,yf=257-34*lift+15*pour-12*reach;
 actor(g,1,f,im,xf,yf,(2.43-.12*lift+.11*reach)*readTrack(1,f)[4],-.008+.025*pour-.026*reach,1-ease(117,141,f));
 const transfer=ease(69,85,f),meet=ease(65,77,f);const a=xf+113-143*meet-294*transfer,b=yf+272+200*meet-177*transfer;
 if(f<122){
   energy(g,a,b,f,100,pour>.63?purple:coral,.52*(1-ease(95,116,f)));
   for(let j=0;j<8;j++){
    let u=fract(j/8+.015*f);
    const xx=a+66*cos(j*2+u),yy=b-250*u;
    fade(g,sin(PI*u)*(1-ease(94,119,f)),()=>energyOrb(g,xx,yy,(10+j)*sin(PI*u),j%2?ice:coral,j%2?'#086fc2':'#cf103f',u));
   }
 }
 // One orbit for each reagent, followed through from the raised hand to its reaction point.
 const hits=[148,169,190],colors=[coral,amber,ice];
 const sub=[['#ffbc77','#f01b35'],['#fcfb83','#ff4970'],['#d3fff7','#0073ee']];
 const coords=[[275,427],[645,273],[989,417]];
 fade(g,.14*ease(86,141,f),()=>{
  for(let j=0;j<11;j++){
   let z=17+seed(j)*88,x=seed(j*93)*1340-40,y=890-1150*fract(seed(j)+f*.004);
   atom(g,x,y,z*.012,white,coral,ice)
  }
 });
 for(let i=0;i<3;i++){
  const n=ease(93+4*i,117+4*i,f);
  if(n===0)continue;
  const t=ease(116+i*4,143+i*14,f),ang=TAU*i/3+1.17+(f-122)*.035;
  const ox=771+163*n*cos(ang),oy=325+121*n*sin(ang)-38*sin(.085*f);
  const x=mix(ox,coords[i][0],t),y=mix(oy,coords[i][1],t)-71*sin(t*PI);
  const after=lin(hits[i],hits[i]+17,f),before=lin(hits[i]-14,hits[i],f);
  if(i>0&&f<209){
   let u=ease(hits[i]-19,hits[i]-4,f)*(1-ease(189,204,f));
   let [px,py]=coords[i-1],dx=mix(px,x,u),dy=mix(py,y,u);
   fade(g,ease(0,.15,u),()=>{line(g,px,py,dx,dy,ink,36);line(g,px,py,dx,dy,colors[i],23);line(g,px,py,dx,dy,white,7)});
  }
  let z=1.53*sin(PI*before)+.13,alive=1-ease(192,211,f);
  fade(g,alive,()=>{
   energyOrb(g,x,y,(44+39*before+11*z)*n,...sub[i],.19*sin(f*.063));
   let vel=sin(PI*after),c=colors[i],p=1-(1-after)**2;
   place(g,x,y,.013*f);
   for(let j=0;j<12;j++){
    place(g,0,0,TAU*j/12);
    let len=62+137*vel+31*cos(j*2)*vel;
    fade(g,.61*vel,()=>{
      if(i===0)shape(g,'M47 -24 Q133 -78 179 -55 Q118 -69 247 0 Q119 12 44 30Z',coral,'#ffa633',6);
      if(i===1)shape(g,'M72 -20 L132 -34 L203 0 L132 34 L72 20Z',j%2?'#52f4ee':'#ff6e63',white,4);
      if(i===2)poly(g,[54,-4,127,-23,len+54,-3,120,22,52,26],ice,white,4);
      poly(g,[66,-12,len,0,61,12],white);
    });g.restore()
   }
   g.restore();
   if(i===1)fade(g,ease(143,165,f),()=>{
    for(let z=0;z<2;z++) ring(g,x,y,128+8*z+29*sin(f*.13),z?white:'#4cfcf4',4,.65,.8+f*.033+z)
   });
   wave(g,x,y,after,c,sin(PI*after)*.94);
   glint(g,x,y,f,hits[i],96,c);
   prismatic(g,x,y,f,vel,c,31);
   if(after>.61)fade(g,(after-.61)/.39,()=>atom(g,x,y,.8,c,white,c));
  });
 }
 let charge=ease(188,210,f),hold=ease(211,230,f);
 fade(g,charge,()=>{
   let y=360-55*charge+50*hold;
   let a=PI*(1.5+1.5*charge)+.07*hold;
   let r=328-180*charge+50*hold;
   let z=88*charge+38*hold;
   ring(g,640,y,r,ink,23,.97);ring(g,640,y,r,'#e791ff',14,.97);ring(g,640,y,r,white,4,.97);
   for(let i of [-1,1]){
    let x=640+cos(a)*r*i,dy=y+sin(a)*r*i;
    let q=1-pulse(f,208+i*3,4);
    energy(g,x,dy,f,1.41*z,purple,.89);
    energyOrb(g,x,dy,z*(1.13-.13*q),purple,'#7820d0',.13*i*sin(f*.14));
    glyph(g,x,dy,.55*z,white);
    glint(g,x,dy,f,210+i*4,98,purple)
   }
   let t=ease(205,235,f);wave(g,640,328,t,purple);burst(g,640,328,f,.51*charge,purple,35);prismatic(g,640,328,f,.84*charge,white,66);
 });
}

// Art pins in each illustration. Pairs identify the mint crest, gold crest, blue jewel
// and the hand spark. The same transform is applied to all character layers.
const lightPins=[[321,116,264,368,327,232,115,318],[316,111,271,362,326,223,115,318],[316,107,284,377,335,222,115,318],[311,97,288,374,334,215,246,245],[305,69,296,359,344,191,246,201],[301,46,301,340,352,165,248,160],[295,24,297,293,340,133,221,134],[291,19,299,284,344,124,215,134],[286,19,304,288,340,124,213,133],[286,20,303,292,341,127,211,131],[300,24,303,327,351,142,222,143],[300,24,303,327,352,142,215,143],[300,24,303,327,351,142,221,143],[300,24,303,327,352,142,190,143],[299,27,302,329,353,145,162,150],[299,27,302,329,353,145,99,150]];
const releaseCel=98;
function lifeRig(f) {
 const track=readTrack(2,f),i=track[1],p=lightPins[i];
 const enter=ease(37,78,f),raise=ease(50,94,f),turn=ease(94,106,f);
 const pan=ease(100,132,f);
 const z=(2.38-.234*enter-.010*turn)*track[4];
 const rot=-.014+.021*enter-.01*turn;
 const x=686-163*enter-57*raise-945*pan;
 const y=181+21*enter-17*raise+2*turn-9*pan;
 const map=(a,b)=>toWorld(track,x,y,z,rot,a,b);
 const a=map(p[0],p[1]),b=map(p[2],p[3]),j=map(p[4],p[5]),hand=map(p[6],p[7]);
 return {x,y,z,rot,a,b,j,hand,opacity:1-ease(112,133,f)};
}
function heldGlyph(r){
 const [hx,hy]=r.hand,dx=r.j[0]-hx,dy=r.j[1]-hy;
 const a=Math.atan2(dy,dx),len=(Math.hypot(dx,dy)+104)/.971;
 return {x:hx+len*379/800*cos(a),y:hy+len*379/800*sin(a),a,len};
}
function lightLine(g,u,v,color,alpha){
 fade(g,alpha,()=>{
  line(g,...u,...v,'#0d465e',5.2);
  line(g,...u,...v,color,3.4);
  line(g,...u,...v,'#e8ffff',1.5);
 });
}
function biology(g,f,[im,bg]){
 back(g,2,f,bg);
 const r=lifeRig(f),hold=heldGlyph(r),r0=lifeRig(releaseCel),start=heldGlyph(r0);
 fade(g,.61*ease(101,145,f),()=>{
  place(g,0,98);sea(g,f,0,-.15);sea(g,f,1,-.06);g.restore();
  for(let n=0;n<2;n++)gull(g,-230+11*(f-109)+204*n,136+58*n+27*sin(f*.052+n),.30-.085*n,f+13*n,-.12)
 });

 // Keep the glow at the two enamel ends and the fingertip. Release changes the
 // pressure of these graphic arcs over time without displacing the character.
 const charge=ease(57,78,f),exit=ease(98,107,f),after=ease(102,120,f);
 if(f>=53&&f<121){
   const mid=[(r.a[0]+r.b[0])*.5,(r.a[1]+r.b[1])*.5];
   const path=lifeFinal.path(f,start), d=path.len*379/800;
   const tail=[path.x-d*cos(path.ang),path.y-d*sin(path.ang)];
   const knot=f<=releaseCel?r.hand:[Math.min(tail[0],mid[0]),mix(tail[1],mid[1],ease(106,112,f))];
   const shine=ease(55,70,f)*(1-after)*r.opacity;
   const strand=charge*(1-after)*r.opacity;
   const fadeUp=ease(58,71,f);
   for(const xy of [r.a]){
     glow(g,...xy,34,'#1cfcee',shine*.47);
     const end=xy.map((q,i)=>mix(q,knot[i],fadeUp));
     lightLine(g,xy,end,'#25f6ff',strand*.89);
   }
   actor(g,2,f,im,r.x,r.y,r.z,r.rot,r.opacity);
   // The upper arc crosses behind the face. The lower glow stays over the cape.
   const endB=r.b.map((q,i)=>mix(q,knot[i],fadeUp));
   lightLine(g,r.b,endB,'#25f6ff',strand*.86);
   glow(g,...r.b,34,'#1cfcee',shine*.47);
   glow(g,...r.j,68,'#1beacc',shine*.62);
   glow(g,...knot,35,'#fff495',shine*.62);
   fade(g,shine,()=>{spark(g,...knot,13+9*exit,white,f*.03);spark(g,...r.j,12+6*sin(f*.16),'#f9ffd5',f*.014)});
   if(f>=98) {
    const z=lin(98,119,f);
    fade(g,(1-z)*.77,()=>{
      ring(g,...r.j,14+151*z,'#b0ffff',4*(1-z)+1,.33,1.48);
      ring(g,...r.j,8+102*z,'#ffc946',2,.33,1.48)
    });
   }
 }
 else actor(g,2,f,im,r.x,r.y,r.z,r.rot,r.opacity);
 if(f<=releaseCel){
  const grow=ease(68,90,f);
  if(grow>0) {
   // Reveal along the fully registered path. Shape never floats into the picture independently.
   const p=TAU*(f-releaseCel)/47;
   place(g,hold.x,hold.y,hold.a,1,.26+.22*grow);
   dnaShot(g,0,0,hold.len,0,p,grow);
   g.restore()
  }
 }else {
  lifeFinal(g,f,start);
 }
 prismatic(g,672,349,f,.43,'#b7fff1',29);
}


let transition=null;
const scenes=[physics,chemistry,biology];
function paths(id){
 if(!ids.includes(id))throw RangeError("Unknown ScienceCut subject "+id);
 return ["poses-hd-0.webp","poses-hd-1.webp","poses-hd-2.webp","poses-hd-3.webp","stage.webp",...(id==="physics"?["pet.webp","reach-a.webp","reach-b.webp","reach-c.webp","strike.webp","release.webp"]:[])];
}
function bind(id,images){
 if(images.length!==paths(id).length||images.some(x=>!x||!x.width))throw Error('Incomplete ScienceCut '+id);
 cache.set(id,[images.slice(0,4).concat(images.slice(6)),...images.slice(4,6)])
}
function draw(g,id,frame){
 const layers=cache.get(id),k=ids.indexOf(id);
 if(!layers||!Number.isInteger(frame)||frame<0||frame>=240)return false;
 g.save();
 try{
   g.imageSmoothingEnabled=true;if('imageSmoothingQuality' in g)g.imageSmoothingQuality='high';
   g.lineJoin=g.lineCap='round';g.globalAlpha=1;g.globalCompositeOperation='source-over';

   if(frame<36){opening(g,k,frame,()=>{});}
   else{
    scenes[k](g,frame,layers);
    if(k>0)elementHits(g,k,frame);
    // Retain the common eye opener up to the change of shot, without the old shutter.
    if(frame<54){
      const p=ease(35,54,frame);
      if(!transition){transition=document.createElement("canvas");transition.width=1280;transition.height=720}
      const b=transition.getContext("2d");
      b.clearRect(0,0,1280,720);
      opening(b,k,36+2.35*p,()=>{});
      place(g,640,360,0,1+.06*p);
      g.globalAlpha=1-p;g.drawImage(transition,-640,-360);g.restore();
    }
   }
 }finally{g.restore()}
 return true
}
root.ScienceCut=Object.freeze({draw,paths,bind,load:CutDirector.layerLoader(cache,paths,bind),ready:id=>cache.has(id),unload:id=>cache.delete(id),count:240,fps:60});
})(globalThis);
