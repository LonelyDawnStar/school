// Three additional subjects · shared v0.14 blink and speed-line choreography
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

    const f = k!==2;
    u = clamp(u);
    const [ink,ink2,dark,shade,light,hair,flash,skin,cool,neon,accent,hot] = [
      ['#211026','#6e3719','#bb6619','#e78624','#ffda64','#ffb52a','#fffae6','#ed945a','#26ec93','#009d60','#affd7a','#ffffdd'],
      ['#130d21','#351529','#381726','#672838','#ae5953','#81313c','#ffdebb','#ffe1dc','#fb6091','#b62f5a','#ffadd0','#fffbee'],
      ['#161422','#4e3563','#674f91','#a685cd','#f8f6ff','#c6bbed','#ffffff','#ffc9aa','#ffa021','#ff6510','#ffeca6','#fffcdf']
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

          [0.24, ["#072532","#401126","#4c1630"][k]],
          [0.57, ["#00866d","#922047","#c54d0a"][k]],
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
      glow(0,0,111,k===2?"#04fffa":accent,.69);
      if(k===0)tennis(g,-1,16-38*dart,46+7*pulse,-4*u);
      if(k===1)bloom(g,2,0,60+6*pulse,.42+u*1.4);
      if(k===2)brackets(g,0,1,50+8*pulse,smooth(.24,.46,u));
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

    if(k===1)bloom(g,1160+21*sin(4*u),154+11*cos(4*u),86,.2*sin(5*u));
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

// World clock expressed in frames for deterministic scrubbing and replay.
const {PI,sin,cos,pow,sqrt,abs}=Math, TAU=2*PI, ink="#100d2b", white="#fffef6";
const ids=["english","japanese","informatics"], cache=new Map();
const opening=CutDirector.timeline(window,[
 {colors:["#291149","#cfff32","#5d1ab1","#bdf968"],width:521,labels:["영어","ENGLISH","가정법 과거","IF I HAD WINGS"]},
 {colors:["#19143f","#ff8fbc","#2868a9","#ffaaba"],width:443,labels:["일본어","JAPANESE","벚꽃보라","CHERRY BLIZZARD"]},
 {colors:["#200e43","#40fafe","#bf2063","#63f6ff"],width:459,extra:160,labels:["정보","INFORMATICS","랜덤 호출","RANDOM CALL"]}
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
function swipe(g,f,when,color){
 const t=lin(when-6,when+6,f);if(t<=0||t>=1)return;
 place(g,2040*t-360,360,.34);
 for(const [a,w] of [[0,469],[-105,312],[132,128],[378,24]])poly(g,[a-w,-750,a+w,-778,a+w*.58,712,a-w*.78,971],a?white:color)
 g.restore()
}
function camera(g,img,z=1,ox=0,oy=0,angle=0){
 place(g,640+ox,360+oy,angle,z);g.drawImage(img,-640,-360,1280,720);g.restore();
}
function shot(g,im,index,x,y,r,z,pivot,before,after){
 place(g,x,y,r,z);g.translate(-pivot[0],-pivot[1]);
 if(before)before(g);
 const ax=(index%2)*350,ay=Math.floor(index/2)*350;
 const iw=im.width/700,ih=im.height/700;
 g.drawImage(im,ax*iw,ay*ih,350*iw,350*ih,0,0,350,350);
 if(after)after(g);
 g.restore()
}
function tennis(g,x,y,r,a=0){
 place(g,x,y,a,r/50);dot(g,0,0,50,grad(g,-25,-42,20,47,'#fbffe5','#e0ff04','#9dd503','#339056'),ink,3);
 shape(g,'M-41 -29C-4 -20 -4 21 -41 29 M41 -29 C4 -20 4 21 41 29',null,white,5.4);
 shape(g,'M-9 -42Q8 -46 26 -31Q1 -36 -9 -32Z',white);g.restore()
}
function bloom(g,x,y,r,angle,stroke='#722145'){
 place(g,x,y,angle,r/50);
 const face=grad(g,0,0,0,-52,'#fe5598','#ffa0c8','#fff5fc');
 for(let i=0;i<5;i++){
   g.rotate(TAU/5);
   shape(g,'M0 3Q-32 -18 -10 -51L0 -44L10 -51Q32 -18 0 3Z',face,stroke,2);
   shape(g,'M0 0L-9 -26L-3 -20L2 -35L2 -17L10 -26L5 -6Z','#ffeced');
 }
 dot(g,0,0,6,'#fff2a7',stroke,1);g.restore()
}
function brackets(g,x,y,r,open=1){
 place(g,x,y,0,r/50);g.lineCap='square';g.lineJoin='miter';
 for(let s of [-1,1]){
   place(g,s*48*open,0,0,s,1);
   for(const [c,w] of [[ink,22],['#0dfdff',14],['#faffff',4]])shape(g,'M-20 -39H0V39H-20',null,c,w);
   g.restore()
 }
 g.restore()
}

// Primaries fan from separate quills. The wrist then folds ahead of the elbow.
function pinions(g,x,y,f,s){
 const open=ease(97,127,f), load=ease(123,140,f),launch=ease(139,160,f),catchup=ease(167,196,f);
 if(!open)return;
 glow(g,x,y,130*open,'#c6ff11',.92);
 for(let side of [1,-1]){
  const fold=1-open,beat=load-launch+catchup;
  place(g,x,y,-side*(.05+.1*cos(f*.072)),s*side*(side===1?.8:1)*open,s*open);
  const joint=1.26*fold+.36+.55*beat;
  const ax=118*cos(joint),ay=-118*sin(joint);
  for(let j=9;j>=0;j--){
   const spread=1-.75*fold, i=j/9;
   const a=-.86*beat-.87*spread +1.95*spread*i+.15*sin(f*.053-j*.24)-.74*fold;
   const l=205-87*i,w=28-10*i;
   place(g,ax-39*i,ay+32*i,a,l/200,w/30);
   shape(g,'M-22 5Q40 -35 103 -19Q157 -15 207 -39Q164 -3 117 10L132 0Q42 43 -22 5Z',grad(g,0,0,162,-12,'#009e60','#beff0c','#f8ffb9'),'#0a693f',2.2);
   shape(g,'M-4 4Q61 -23 134 -13L183 -26L90 -2L103 -10Z',white);
   g.restore()
  }
  place(g,0,0,-joint);
  shape(g,'M0 9Q47 -32 91 -25Q142 -15 196 -46L156 -12L170 -10L102 8L118 13L24 31Z',grad(g,0,0,65,-25,'#188357','#c9ff0e','#fbffae'),'#13663f',3);
  shape(g,'M7 -4L88 -21L156 -28L82 -5L99 -14Z',white);
  g.restore();g.restore()
 }
}
function caption(g,str,x,y,size,t,off=0){
 if(t<=0||off>=1)return;
 place(g,x-510*(1-t)**3-1000*off,y+13*(1-t),-.064,.92+.08*t+.13*sin(PI*t));
 g.transform(1,0,-.15,1,0,0);
 g.font=size+'px ImpactCC';g.textAlign='left';g.textBaseline='alphabetic';g.lineJoin='round';
 const w=g.measureText(str).width;
 poly(g,[-60,-size*.55,w+26,-size*.86,w+3,-size*.31,w+53,-size*.4,w+6,6,-24,22,7,3],ink);
 poly(g,[-70,22,w+17,6,w+2,13,1,26],'#bffc00');
 g.strokeStyle=ink;g.lineWidth=10;g.strokeText(str,0,0);g.fillStyle=grad(g,0,-size*.6,0,0,'#fffef5','#ecff94','#caff0e');g.fillText(str,0,0);
 g.restore()
}
function english(g,f,[im,bg]){
 const tumble=ease(73,121,f),leap=ease(123,171,f),reach=ease(167,211,f);
 camera(g,bg,1.33+.47*leap-.17*tumble,84*tumble-160*leap,-4+164*leap,-.091+.193*tumble-.2*leap);
 box(g,0,0,1280,720,'#14073f24');
 const p=ease(45,92,f),prep=ease(89,137,f),fly=ease(123,166,f),swing=ease(187,221,f);
 let x=968,y=82,r=31;
 if(f<87){
  const a=-.11+.069*p+.24*ease(76,88,f),z=2.71-.31*p+.67*ease(76,88,f);
  const headX=474-97*p,headY=372+52*p-69*ease(76,88,f);
  shot(g,im,0,headX,headY,a,z,[173,112],null,ctx=>{
    // A handle crosses the palm with the grip sandwiched underneath the fingers.
    place(ctx,123,265,-.74-.28*p);
    line(ctx,0,22,0,-53,ink,13);line(ctx,0,21,0,-53,'#7d21d5',8);
    line(ctx,0,21,0,-26,white,7);
    dot(ctx,0,-88,26,null,ink,8,43);dot(ctx,0,-88,26,'#32115c99','#8f20df',5,43);
    ctx.clip();for(let i=-45;i<50;i+=6){line(ctx,i,-140,i,-40,white,.8);line(ctx,-30,i-88,30,i-88,white,.8)}
    ctx.restore();
    ctx.save();ctx.beginPath();ctx.rect(103,247,43,38);ctx.clip();
    ctx.drawImage(im,0,0,im.width/2,im.height/2,0,0,350,350);ctx.restore()
  });
  x=810+182*p;y=155-88*p-33*sin(p*PI);r=37-14*p;
 }else if(f<137){
  const q=ease(126,138,f),z=3.64-.31*prep+.52*q;
  shot(g,im,1,844+103*prep,329+75*prep-130*q,-.126+.182*prep-.082*q,z,[276,193],ctx=>pinions(ctx,158,168,f,1.03));
  x=957+70*prep;y=62-80*prep;r=23;
 }else if(f<193){
  const u=ease(134,172,f),v=ease(175,195,f),z=1.87+.18*u+.22*v;
  const hx=494+107*u+61*v,hy=750-469*u-15*v;
  shot(g,im,2,hx,hy,-.22+.12*u+.13*v,z,[158,101],ctx=>pinions(ctx,134,115,f,.93));
  x=965+38*u;y=64+11*u+17*v;r=42+14*u;
 }else{
  const strike=ease(222,240,f),z=2.36+.17*swing+.62*strike;
  const hx=572+65*swing-84*strike,hy=284+66*swing-52*strike;
  shot(g,im,3,hx,hy,-.119+.11*swing+.19*strike,z,[150,95],ctx=>pinions(ctx,110,123,f,1));
  x=1018-73*swing+44*strike;y=74+108*swing+41*strike;r=59+27*swing+64*strike;
 }
 burst(g,x,y,f,.61*fly,'#f4ff89aa');
 for(let i=0;i<43;i++){
   const t=fract(seed(i)-f*(.005+.009*seed(i+30))),xx=seed(i+36)*1380-50,yy=t*856-70;
   const w=13+33*seed(i+61);
   place(g,xx,yy,-.68+.36*sin(i+f*.067),w*prep);
   if(prep)poly(g,[0,0,.51,-.2,1,-.19,.33,.06],i%3?'#dbfe33':'#faffea');
   g.restore()
 }
 glow(g,x,y,r*2.66,'#e8ff1e',.95);tennis(g,x,y,r,-f*.079);
 spark(g,x-r*.56,y-r*.7,r*.73*(1+.53*sin(f*.19)),white,-.16);
 if(f<141)caption(g,'If I had wings,',61,641,104,ease(87,99,f),ease(130,141,f));
 if(f>=166)caption(g,'I could reach that ball.',73,658,86,ease(166,184,f));
 swipe(g,f,87,'#723edd');swipe(g,f,137,'#adff27');swipe(g,f,193,'#abed23');
 const q=ease(231,240,f);glow(g,x,y,870*q,'#e4ff33',q);
 spark(g,x,y,910*q,white,-.17,.54)
}

// Transform the umbrella in the actor's grip, so it spins around the real shaft.
function parasol(g,x,y,rot,spin,radius,reach,tilt) {
 place(g,x,y,rot);
 const cx=0,cy=-reach;
 place(g,cx,cy,0,radius,radius*tilt);g.rotate(spin);
 const h=grad(g,0,-1,0,1,'#4059c2','#51beff','#b5f2ff','#605fc0');
 dot(g,0,0,1,h,ink,.033);dot(g,0,0,.91,null,'#ff5090',.15);
 dot(g,0,0,.224,'#ff578f',ink,.018);
 for(let i=0;i<20;i++){
   g.rotate(TAU/20);line(g,0,0,1,0,ink,.012);
   poly(g,[.07,.005,.931,.01,.843,.127],'#a1ffff2e');
   poly(g,[.1,0,.817,.1,.783,.13],'#affdff5c');
   for(let j of [.011,.167])bloom(g,.9,j,.087+.018*cos(i),i*.75,'#ffffff');
   if(i%4===0)bloom(g,.643,.08,.157,i,'#fff7ff');
 }
 dot(g,0,0,.076,ink);g.restore();
 line(g,0,-reach,0,10,ink,7);line(g,-.4,-reach,-.4,9,'#8580ba',3.5);
 line(g,-1.3,-reach,-1.3,4,'#b0e3ff',1.3);
 g.restore()
}
function hook(g,x,y,rot){
 place(g,x,y,rot);
 const d='M0 10V43C0 65 26 64 26 48';
 shape(g,d,null,ink,10);shape(g,d,null,'#fa527b',6);shape(g,'M-1 12V42C-1 55 9 58 14 57',null,'#ffdae1',1.5);
 g.restore()
}
function petal(g,x,y,s,a){
 place(g,x,y,a,s,s*(.35+.64*abs(cos(a*.8))));
 shape(g,'M-1 .5Q-.6 -1 .93 -.74L.72 -.32L1 -.19Q.94 .7 -1 .5Z','#ffbfd8','#ce3363',.045);
 shape(g,'M-1 .5Q.1 -.48 .93 -.74Q-.46 -.31 -1 .5Z','#fff9ff');g.restore()
}
const kana=[
 'M-35 -24 Q-17 -22 18 -29 M-8 -42Q-20 3 -4 30 M20 -18Q6 24 -25 29C-42 32 -41 8 -22 -3C-1 -17 39 -15 37 11Q37 31 10 37',
 'M-35 -26Q-35 3 -29 15Q-17 42 -9 11 M18 -24Q34 -14 37 14',
 'M-9 -40L14 -33 M-30 -4C26 -38 42 13 -9 39',
 'M-8 -41L14 -34 M-27 -11Q-6 -11 16 -20L-33 34M-12 11Q4 0 6 18Q6 36 33 30',
 'M-36 -18Q-21 -15 -1 -24 M-16 -42L-14 27Q-15 38 -33 25Q-42 18 -16 5C18 -14 43 1 32 19Q26 32 8 27 M18 -31Q31 -29 38 -18'
];
function vowel(g,i,x,y,t,sz){
 if(t<=0)return;
 const q=ease(0,12,t),s=sz*(q+.25*sin(q*PI));
 place(g,x,y,(-.49+.11*i)*(1-q)-.12+.073*sin(t*.08),s);
 glow(g,0,0,168,'#ff9fd8',.9);
 dot(g,5,8,81,ink);
 dot(g,0,0,78,'#ffd9ed',ink,5);
 dot(g,0,0,71,'#ff639b');bloom(g,0,0,65,.15,'#fff4fc');
 const d=kana[i];shape(g,d,null,white,18);shape(g,d,null,ink,11);
 spark(g,-57,-38,29+14*cos(t*.23),white,.28);
 for(let j=0;j<9;j++){
   const a=j*TAU/9+.17*i,s=95+t*4;
   petal(g,s*cos(a),s*sin(a),Math.max(.01,24*(1-ease(5,29,t))),a+t*.15)
 }
 g.restore()
}
function japanese(g,f,[im,bg]){
 const focus=ease(45,96,f),spin=ease(63,145,f),wind=ease(81,123,f),sky=ease(150,234,f);
 camera(g,bg,1.53-.12*focus-.34*sky,113-200*spin+75*sky,33-56*spin+29*sky,-.087+.153*spin-.058*sky);
 const turn=.004*(f-40)+5*spin+4.4*wind;
 if(f<150){
  box(g,0,0,1280,720,'#11326d30');
  let i,x,y,angle,z,piv,gx,gy,rot,len,w,tilt;
  if(f<79) {
    const a=ease(45,82,f);
    [i,x,y,angle,z,piv,gx,gy,rot,len,w,tilt]=[0,828-111*a,247+31*a,-.069+.039*a,3.42-.61*a,[230,92],190,177,-.65-.22*a,127,170,.83]
  }else if(f<109){
    const a=ease(74,112,f);
    [i,x,y,angle,z,piv,gx,gy,rot,len,w,tilt]=[1,737+32*a,254-21*a,.059-.13*a,2.75+.18*a,[224,74],124,123,-1.09+.45*a,107,154,.81-.09*a]
  }else if(f<129){
    const a=ease(105,132,f);
    [i,x,y,angle,z,piv,gx,gy,rot,len,w,tilt]=[2,527+118*a,243+22*a,-.15+.21*a,2.89-.16*a,[255,95],300,152,.74+1.18*a,165,142,.55+.19*a]
  }else{
    const a=ease(129,153,f);
    [i,x,y,angle,z,piv,gx,gy,rot,len,w,tilt]=[3,760+43*a,284-44*a,-.096+.11*a,2.84+.83*a,[234,98],292,170,.62+.69*a,130,176,.73+.11*a];
  }
  shot(g,im,i,x,y,angle,z,piv,ctx=>parasol(ctx,gx,gy,rot,turn,w,len,tilt),ctx=>{
    // The open canopy is behind her. Keep the shaft in front of hair and collar.
    place(ctx,gx,gy,rot);
    line(ctx,0,-len,0,-13,ink,6);line(ctx,-.5,-len,-.5,-13,'#9ab8fd',3);ctx.restore();
    hook(ctx,gx,gy+(i===0?22:6),rot)
  });
  burst(g,x,y,f,.24*wind,'#ffe0ed');
 }
 // Petals travel on spirals of different radii and depths as the gust clears the bridge.
 const energy=ease(87,161,f),closing=ease(214,240,f);
 for(let j=0;j<104;j++){
   const q=seed(j+12),front=seed(j+318),z=seed(j+94),d=f*.009*(.76+front)+.41*wind+.5*closing;
   const t=fract(q+d),a=t*TAU+z*6.1+f*.033;
   const xx=-154+t*1590,yy=313+(z-.46)*767+(66+123*energy)*sin(a);
   if(f<150&&j>37+62*energy)continue;
   petal(g,xx,yy,(3+22*front**3)*(.62+.74*energy),a+f*.025)
 }
 if(f>=150){
  const impulse=ease(220,239,f);
  for(let i=0;i<5;i++){
    const t=f-151-i*12;
    const xx=174+i*235+22*sin(t*.045),yy=220+52*sin(i*1.28+t*.058)-123*(1-ease(0,12,t));
    vowel(g,i,xx+impulse*(i-2)*6,yy+impulse*102,t,1.03+impulse*.15)
  }
  for(let i=0;i<15;i++){
    const p=fract(seed(i)+f*.02);
    spark(g,seed(i+82)*1280,486+206*seed(i+49),22*sin(p*PI),white,.19)
  }
 }
 for(let j=0;j<9;j++){
   const t=fract(seed(j+77)+f*.026+.21*closing);
   petal(g,1790*t-256,720*seed(j+29)+166*sin(7*t),18+32*energy+88*closing,14*t+j)
 }
 for(const at of [79,109,129,150]){
   const t=lin(at-4,at+4,f);if(t>0&&t<1){
    const x=-1000+3280*t;
    petal(g,x,389,at===150?1150:428,2.18+t*.49);
    petal(g,x+123,24,410,1.09+t*.41);
    petal(g,x-86,648,421,3.14+t*.49)
   }
 }
 glow(g,697,356,899*closing,'#ffc7ee',closing);
}

// The selected subject is deliberately absent. Pixel only opens the projector.
function pixel(g,x,y,r,a,f){
 place(g,x,y,a,r);
 const pearl=grad(g,0,-68,0,83,'#fff','#f0eaff','#a280d4','#452558');
 const flame=grad(g,0,-63,0,-33,'#ffe562','#ff9227','#f14b2b');
 shape(g,'M-22 -32L-41 -73Q-8 -68 5 -37Z',flame,ink,5);
 shape(g,'M-46 -20 Q-14 -64 35 -23 Q57 1 30 34 Q0 48 -35 32 Q-62 14 -46 -20Z',pearl,ink,5);
 shape(g,'M-43 18Q-54 -11 -21 -24Q-31 -12 -25 14Z','#8f6da0');
 for(let side of [1,-1]){
   place(g,side*36,5,side*.16*cos(f*.17),side,1);
   shape(g,'M0 5L39 -5Q29 11 3 15Z',pearl,ink,4);
   shape(g,'M6 6L29 1L9 9Z','#ff7b0b');g.restore()
 }
 shape(g,'M-19 -18Q-7 -27 21 -22Q42 -20 35 12Q31 24 -8 19Q-27 16 -19 -18Z',ink,ink,3);
 brackets(g,8,-1,10,.87+.13*sin(f*.24));glow(g,12,-3,28,'#07f2ff',.42);
 dot(g,0,37,11,ink,null,0,6);dot(g,0,37,7,'#49fff5',null,0,4);g.restore()
}
function orbit(g,x,y,u,h){
 place(g,x,y,0,1,h);
 for(let j=0;j<3;j++){
  const rr=98+j*39;
  place(g,0,0,(j%2?1:-1)*u*.067);
  for(let i=0;i<6;i++){
    g.rotate(PI/3);g.beginPath();g.arc(0,0,rr,0,.84);g.lineWidth=j===1?5:2;g.strokeStyle=j===1?'#27f7ff':'#fff9d9';g.stroke();
    box(g,rr-16,-2,13,4,white)
  }
  g.restore()
 }
 g.restore()
}
function informatics(g,f,[im,bg]){
 const bow=ease(64,81,f),active=ease(76,102,f),push=ease(99,134,f),wire=ease(115,179,f),reset=ease(204,238,f);
 camera(g,bg,1.19+.22*push-.34*wire,64-134*active+68*wire,12,-.03+.08*push-.05*wire);
 box(g,0,0,1280,720,'#16043354');
 g.save();g.globalAlpha=.42*wire;
 const h=314;
 for(let i=-21;i<=21;i++){
   const x=650+i*136;
   line(g,640+4*i,h,x,720,'#3ddffb',1.9);
   const y=h+446*fract(i/43-f*.003)**3;
   line(g,0,y,1280,y,'#2affed',1.3)
 }
 g.restore();
 for(let i=0;i<67;i++){
   const x=seed(77+i)*1330,y=fract(seed(822+i)-f*.004)*760-13;
   box(g,x,y,3+6*seed(i),2+i%6,i%3?'#82fdffbd':'#ffa775b0')
 }
 if(f<102){
  const z=3.55-.62*ease(45,82,f)+.54*ease(90,107,f),rot=-.086+.28*bow;
  const x=656+89*bow,y=266+85*bow;
  shot(g,im,f<73?0:1,x,y,rot,z,f<73?[199,87]:[205,108]);
  const t=ease(74,86,f),v=ease(86,103,f);
  if(f>=73){
   glow(g,x,y,170,'#ff7f25',t*.6);
   spark(g,x+63-149*v,y-24+43*v,270*sin(t*PI*.57)*(1-v),white,.35,.26);
   g.save();g.globalAlpha=t;orbit(g,x,y,f,.63);g.restore()
  }
 }else if(f<124){
  const q=ease(98,126,f),x=619+39*q,y=389+76*q;
  shot(g,im,2,x,y,.07-.12*q,2.9+1.12*q,[144,143]);
  orbit(g,x,y,f,1);glow(g,x,y,174,'#14e2ff',q);spark(g,x,y,q*120,white,.29,.45)
 }else if(f<150){
  const q=ease(120,148,f),x=717+261*q,y=328-15*q;
  shot(g,im,3,x,y,-.07,.028+2.55+.25*q,[311,125]);
  orbit(g,x,y,f,.74);glow(g,x,y,193,'#08fdf9',.77);
  pixel(g,1210-186*q,176+45*q,.95+.5*q,-.05-.56*q,f)
 }else{
  const t=ease(149,179,f),open=ease(174,200,f),arm=ease(164,179,f),fire=ease(222,240,f);
  const x=904-268*t-6*cos(.12*f),y=231-122*t+9*sin(.15*f),z=3.18-1.49*t;
  if(arm){
   const base=y+37*z,w=62+343*open+162*fire,h=184+347*open;
   const channel=grad(g,x,base,x,h,'#97fffccc','#02eeff24');
   poly(g,[x-8,base,x+8,base,x+w,h,x-w,h],channel);
   for(let i=0;i<8;i++)line(g,x,base,x+(i/7-.5)*2*w,h,'#6cffffa5',1.3);
   glow(g,x,base,137,'#56fff0',arm);
   place(g,x,377+31*open,0,.084*arm+.99*open+.43*fire,.05+.75*arm+.37*open);
   const panel='M-355 -183H295L361 -125V186H-307L-359 125Z';
   shape(g,panel,'#071c42bb','#92fff4',5);
   shape(g,'M-359 23V-184H-189M212 186H360V65M-266 189H-192M220 -184H282L363 -111',null,'#1ffbff',14);
   for(let i=0;i<34;i++){
     const y=-172+fract(i/34+f*.014)*349;
     line(g,-316,y,314,y,'#6dfbff39',1.45)
   }
   for(let m of [1,-1]){
    place(g,0,0,0,m,1);
    shape(g,'M-227 -91H-279V91H-227',null,'#18e3ff',10);
    shape(g,'M-227 -91H-279V91H-227',null,white,3);
    g.restore()
   }
   const ay=156*sin(f*.104);
   box(g,-308,ay,614,4,'#aaffff');
   spark(g,307,ay,39,white,.1,.6);
   g.restore()
  }
  if(open){
    place(g,x,618,0,2.3*open,2.3*open);
    orbit(g,0,0,f,.159);g.restore();
  }
  pixel(g,x,y,z,-.33+.38*t+.07*sin(f*.126),f);
  burst(g,x,365,f,fire,'#d8fff6');
  glow(g,x,377,971*fire,'#4cffff',fire);
  spark(g,x,377,926*fire,white,-.08,.58)
 }
 for(let at of [73,102,124,150]){
   const q=lin(at-5,at+5,f);
   if(q<=0||q>=1)continue;
   for(let j=0;j<25;j++){
      const x=2581*q-731+271*seed(j+at);
      box(g,x-293,j*29,568,30,j%3?'#07cfe4':'#7bfffb');box(g,x-125,j*29,245,31,white);
      box(g,x+289,j*29,123*seed(j),8,'#97f6ff')
   }
 }
}

const scenes=[english,japanese,informatics];
function paths(id){
 if(!ids.includes(id))throw RangeError("Unknown NewCut subject "+id);
 return ["poses.webp","stage.webp"];
}
function bind(id,images){
 if(images.length!==paths(id).length||images.some(x=>!x||!x.width))throw Error('Incomplete NewCut '+id);
 cache.set(id,images)
}
function draw(g,id,frame){
 const layers=cache.get(id),k=ids.indexOf(id);
 if(!layers||!Number.isInteger(frame)||frame<0||frame>=240)return false;
 g.save();
 try{
   g.lineJoin=g.lineCap='round';g.globalAlpha=1;g.globalCompositeOperation='source-over';
   if(frame<96)opening(g,k,frame,ctx=>scenes[k](ctx,frame,layers));
   else scenes[k](g,frame,layers)
 }finally{g.restore()}
 return true
}
root.NewCut=Object.freeze({draw,paths,bind,load:CutDirector.layerLoader(cache,paths,bind),ready:id=>cache.has(id),unload:id=>cache.delete(id),count:240,fps:60});
})(globalThis);
