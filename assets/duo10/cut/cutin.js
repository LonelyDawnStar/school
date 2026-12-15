// Class Clash • v0.10.1 • Original eye director, continuous hinge and lens animation.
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
    const f = !!k;
    u = clamp(u);
    const c = {
      ink: f ? "#0b0a20" : "#140e21",
      ink2: f ? "#112139" : "#712337",
      dark: f ? "#112237" : "#6e2333",
      shade: f ? "#122036" : "#df343e",
      light: f ? "#2b7481" : "#ff7a74",
      lock: f ? "#233e58" : "#ff5b4d",
      flash: f ? "#c8f5fa" : "#ffd2aa",
      skin: f ? "#ffe1dc" : "#ffceb3",
      cool: f ? "#ffb832" : "#15f7d1",
      neon: f ? "#f38700" : "#00b9ae",
      accent: f ? "#ffef8b" : "#b3fff0",
      hot: f ? "#ffffb7" : "#a9fff5",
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

  const leaf = (x,y,s,spin) => {
    g.save();
    g.translate(x,y);g.rotate(spin);g.scale(s,s);
    const body = "M-3 32 C-19 7 -72 4 -81 -27 Q-80 -42 -65 -43 Q-64 -58 -44 -57 Q-37 -66 -16 -62 Q-9 -59 -7 -47 L-1 -20 L8 -55 Q11 -67 28 -64 Q47 -68 54 -54 Q72 -54 75 -40 Q89 -39 81 -20 C64 9 20 5 4 33 L9 66 Q10 73 3 73 L-3 34Z";
    fill(body,grad(0,-60,0,56,[0,"#fffada"],[.36,"#ffe069"],[1,"#e88600"]),c.ink2,4.2);
    for(let n=-4;n<=4;n++) {
      if(!n)continue;
      const p=n/4, x=73*p, y=-54+27*Math.pow(p,4);
      fill("M0 28 Q"+(p*15)+" -6 "+x+" "+y+" Q"+(p*21)+" -9 0 28Z",Math.abs(n)%2?"#db7722":"#fffbd8");
    }
    fill("M-7 29 Q-1 25 5 30 L7 38 -4 39Z","#fffbd8",c.ink2,2);
    g.restore();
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
      fill("M232 275 Q576 -50 1095 37 Q590 -97 232 275Z", "#193648", c.ink, 4);
      fill("M312 368 Q617 27 988 129 Q650 23 364 328Z", "#6b2646");
      fill("M228 324 Q474 86 730 83 Q472 96 228 324Z", "#862655");
    } else {
      fill(
        "M148 385 Q678 70 1103 81 Q899 73 711 135 L843 115 Q683 149 385 293 L449 254 Q298 368 148 385Z",
        c.dark,
        c.ink,
        6,
      );
      fill("M201 369 Q445 241 671 163 L354 289 449 235Z", "#c42e3f");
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
          [0.24, f ? "#421c10" : "#051c2b"],
          [0.57, f ? "#ab5009" : "#006063"],
          [0.79, f ? "#f29b10" : "#00b6a5"],
          [0.96, f ? "#fff1a4" : "#9cffe9"],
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
      if (f) {
        for (let j = 0; j < 2; j++) {
          g.beginPath();
          g.ellipse(0, 1, 154, 62 + j * 21, rot + u * 2.5 + j * 1.6, 0, full);
          g.strokeStyle = j ? "#fff9a891" : "#ffce4792";
          g.lineWidth = 2.6;
          g.stroke();
        }

        const spin = 0.53 + 1.74 * (1 - dart) - 0.62 * (u - 0.55) + burst * 1.43;
        const radius = 43 + 4 * pulse + burst * 14;
        glow(0, 0, 129, "#ffb917", 0.8);
        leaf(0,1,radius/53,spin-0.67);
        star(-52, 38, 31 + 14 * pulse, "#fff6c6", 1.1, -0.18);
        star(47, -51, 21, "white", 1.25, 0.24);
      } else {
        const x0 = -20 + 34 * dart;
        const drawTo = smooth(0.24, 0.555, u);
        g.save();
        g.translate(x0*.28,-1);
        g.rotate(-0.09);
        const wave = [-7,-17,-31,-14,-41,-68,-29,-78,-47,-21,-42,-15,-24,-14,-8];
        for(let n=0;n<3;n++){
          const r=38+n*35+8*pulse+10*burst;
          g.beginPath();
          g.arc(0,0,r,-1.5708,-1.5708+drawTo*full);
          g.strokeStyle=n===0?"#f96c70":n===1?"#ddffff":"#6afff5";
          g.lineWidth=n===2?2:3.2;
          g.stroke();
        }
        for(let j=0;j<wave.length;j++){
          const x=(j-7)*15;
          const waveIn=smooth(j/wave.length-.06,j/wave.length+.06,drawTo);
          const h=-wave[j]*waveIn*(.7+.25*cos(u*23-j*1.6)+pulse*.26);
          if(h<1)continue;
          line(x,-h,x,h,"#002931",11);
          line(x,-h,x,h,j===7||j===9?"#ff7063":"#e4ffff",6.5);
        }
        star(105*drawTo,0,23,"white",1.2);
        glow(0,0,83,"#2fffff",.25);
        g.restore();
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
      ribbon(seg(0.03), seg(0.34), f ? "#0a0b23b2" : "#8c1436bb");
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
        f ? "#528eabb3" : "#ffb78ac7",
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

      leaf(0,0,1.24,-.22);
      star(21,-31,29,"#fffde1",1);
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

/** 60 Hz editorial timeline. All cuts, effects and poses can be sampled out of order. */
(() => {
  const clamp = (x) => Math.min(1, Math.max(x, 0)),
    { sin, cos, PI } = Math;
  const ease = (a, b, t) => {
    let q = clamp((t - a) / (b - a));
    return q * q * (3 - 2 * q);
  };

  const paint = [
    ["#200e29", "#ff6476", "#ae1e41", "#62ffe6"],
    ["#041e30", "#ffc94b", "#075d78", "#ffdc56"]
  ];
  const name = [
    ["화법과 언어", "SPEECH & LANGUAGE", "최종 발언", "FINAL STATEMENT"],
    ["문학", "LITERATURE", "시적 허용", "POETIC LICENSE"]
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
    if(!plate.dots) { const dots = new Path2D();
    for (let j = 0; j < 50; j++)
      for (let i = 0; i < 90; i++) {
        if (j > 12 && j < 29) continue;
        const x = i * 15 + (j % 2) * 7,
          y = j * 15;
        dots.moveTo(x + 1.7, y);
        dots.arc(x, y, 1.7, 0, 2 * PI);
      }
    plate.dots=dots;}
    g.fillStyle=ivory;g.fill(plate.dots);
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
    const w = 449;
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
    const end = sw + (k ? 120 : 190);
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

// Analytic cetacean animation. Rebuild the contour, throat pleats, fins
// and forked tail for the current pitch, roll and caudal flexion.
function drawWhale(g,v){
  const {cos,sin,PI}=Math, tau=PI*2,ink='#042449',paper='#fffef2';
  const seed=n=>{let f=sin(n*23.878+2.19)*46243;return f-Math.floor(f)};
  const osc=t=>sin(v*6.9-t), tail=osc(2.8), y=tail*104, joint=osc(1.8)*42;
  const path=(d,c,w=0,s=ink)=>{
    let p=new Path2D(d);
    if(c){g.fillStyle=c;g.fill(p)}
    if(w){g.strokeStyle=s;g.lineWidth=w;g.stroke(p)}
    return p
  };
  const dot=(x,y,r,c,a=1)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r*a,r,0,0,tau);g.fill()};
  function grad(y0,y1,...colors){
    let gradient=g.createLinearGradient(0,y0,0,y1);colors.forEach((c,i)=>gradient.addColorStop(i/(colors.length-1),c));return gradient;
  }
  g.save();g.lineJoin='round';g.lineCap='round';
  // Offside pectoral rotating out of plane.
  const sweep=osc(-.2);
  g.save();g.translate(143,44);g.rotate(-.23+.26*sweep);g.scale(.8,.65-.18*sweep);
  path('M0 0 Q-88 52 -245 240 Q-130 224 -54 160 Q20 86 30 20Z',grad(30,240,'#052a65','#0e88ba','#b4fafa'),4);
  path('M-246 240 Q-145 197 -61 135 Q-95 191 -246 240','#e3fefd');g.restore();
  // Flukes, upper and lower surface.
  g.save();g.translate(-357,y);g.rotate(-.36*osc(2.1)+.19*osc(3.6));g.scale(1,.86+.21*osc(1.4));
  path('M22 -9 Q-18 -39 -62 -97 Q-115 -158 -184 -172 Q-144 -146 -124 -90 Q-107 -40 -80 -15 Q-54 3 -72 7 Q-130 15 -207 61 Q-141 58 -63 78 Q-15 73 27 8Z',grad(-152,80,'#c5ffff','#0eaacc','#0b4d99','#01245d','#077eb1'),4);
  path('M-178 -167 Q-121 -151 -63 -96 L-95 -120 Q-64 -97 -36 -55 C-101 -103 -100 -142 -178 -167 M-53 60 Q-137 43 -201 60 Q-132 60 -75 78 Q-31 80 7 33Z','#caffff');
  path('M-70 7 L-122 38 L-63 22 L-116 50 L-21 13 L-36 1 L-62 -11 L-103 -72 L-79 -17Z','#031b49');g.restore();
  // Tail peduncle, dorsal and fluted rostrum.
  let top=-70+joint*.57;
  const silhouette='M-369 '+(y-13)+' Q-296 '+(y-9)+' -207 '+(top+37)+' Q-189 '+(top+24)+' -221 '+(top-4)+' Q-198 '+(top-8)+' -155 '+(top+10)+' C-31 -104 67 -129 179 -115 Q233 -109 296 -94 Q368 -84 412 -61 Q437 -46 421 -32 Q432 -18 407 0 C361 65 258 123 140 119 Q3 119 -157 '+(50+joint*.6)+' Q-270 '+(joint+9)+' -365 '+(y+15)+' Q-350 '+y+' -369 '+(y-13)+'Z';
  const outline=path(silhouette,grad(-120,112,'#b0f9ff','#24cbd8','#0869b0','#04448b','#052762','#0a2352','#072957'),4);
  g.save();g.clip(outline);
  path('M-380 '+y+' Q-231 '+(y+20)+' -152 '+(top+42)+' Q49 -100 241 -72 Q135 -81 67 -54 L165 -70 Q-3 -17 -81 4 Q-203 28 -370 '+(y+33),'#004184');
  path('M-210 '+top+' Q-10 -156 239 -126 L410 -75 410 -57 Q321 -94 220 -87 L290 -81 Q256 -75 173 -88 L88 -78 L138 -92 Q-83 -77 -210 '+(top+25),'#53cedb');
  path('M-169 '+(top+12)+' Q20 -129 178 -115 L273 -100 L253 -90 Q186 -109 121 -104 L153 -99 Q36 -107 -169 '+(top+12),'#d3fcfe');
  path('M-216 '+(top-10)+' L-171 '+(top+6)+' L-193 '+(top+19)+' L-203 '+(top+12)+' L-193 '+(top+5)+' L-215 '+top,'#8ef2fb');
  // Turn of the jaw makes the lower jaw a separate warm-ivory plane.
  path('M-363 '+(y+11)+' Q-226 '+(joint-3)+' -133 '+(29+joint*.6)+' Q-10 49 98 26 Q132 8 177 6 L139 20 Q202 8 231 -11 L216 0 Q336 -12 420 -33 L468 -121 L442 130 L-148 122Z',grad(-20,110,'#fffde9','#ecfdff','#b6e6ff','#73b0db'),2.5);
  path('M428 -34 Q332 -2 211 0 Q131 37 56 42 Q220 52 318 22 L296 38 Q382 16 428 -34Z','#fffcdd');
  path('M-200 5 Q52 79 173 86 Q228 99 305 72 L249 111 L122 149 L-144 93Z','#3976ac');
  for(let i=0;i<10;i++){
    const a=i/9;
    path('M'+(407-143*a)+' '+(-23+25*a)+' Q'+(316-153*a)+' '+(81+36*a)+' '+(163-134*a)+' '+(126-17*a),null,1.8,'#28679b');
  }
  for(let i=0;i<160;i++){
    const x=-275+seed(i+5)*685, area=Math.max(0,1-((x-96)/368)**2);
    const h=-109*area+seed(102+i)*42+14*osc(2.4)*(x<0);
    dot(x,h,.6+seed(i+1)*1.65,i%4?'#a9fcffac':'#fcfff2fa',2+seed(i)*.8)
  }
  // Small scattered reflected swirls and wavelets.
  for(const p of ['M-263 '+(joint+23)+' Q-233 '+joint+' -170 '+(joint-14)+' L-199 '+joint+' Q-172 '+(joint-5)+' -137 '+joint+' L-251 '+(joint+16),
    'M-3 -71 L112 -85 L62 -72 L85 -73 L13 -58 L36 -69','M254 -60 Q278 -70 336 -63 L312 -61 L361 -58 Q292 -57 282 -51 L301 -60','M407 -51 Q385 -58 366 -54 L408 -45 L386 -45 L416 -44','M-30 -28 L-3 -37 L-7 -31 L35 -41 L-11 -23'])path(p,'#8dfcffad');
  g.restore();
  path('M221 4 Q271 -8 335 -10 Q397 -16 421 -33',null,3.8);
  path('M417 -30 Q344 -6 282 -4',null,2.4,paper);
  for(let i=0;i<7;i++){let x=297+i*17;let u=(x-297)/104;dot(x,-85+u*20+u*u*11,3.9,ink,1.44);dot(x,-86+u*20+u*u*11,2.2,'#9dfffb',1.6);}
  path('M183 -8 Q213 -31 245 -18 Q220 -19 185 -5','#75d6ff');
  path('M185 -3 Q207 -20 233 -12 L226 -10 Q212 12 185 -3Z',ink);
  dot(212,-6,7.3,'#fdd356');dot(212,-6,5.2,ink);dot(214,-9,2.6,'white');
  path('M208 6 L227 -3 L253 -4 L241 -1 L247 0 L223 4 L217 9Z',paper);
  // Humpback's long near flipper and leading-edge tubercles.
  g.save();g.translate(108,33);g.rotate(.2+.44*sweep);g.scale(1,.93+.15*osc(-.5));
  path('M-12 -19 Q-42 -9 -92 32 Q-174 76 -217 140 Q-239 163 -297 189 Q-301 200 -245 195 Q-177 188 -127 159 Q-95 147 -75 127 Q-40 119 -30 96 Q1 83 17 62 Q43 29 33 7 Q13 -12 -12 -19Z',grad(-20,174,'#023c7e','#074995','#087caa','#7adade','#f9fff5'),3.4);
  path('M-22 13 L-71 48 L-48 39 L-148 112 L-108 83 Q-149 118 -212 154 Q-120 133 -49 89 Q9 48 20 13 Q3 31 -14 33 L2 11Z','#122964');
  path('M28 18 Q0 65 -52 86 L-39 85 Q-143 156 -283 191 Q-151 185 -98 139 L-81 128 Q-36 116 -32 95 Q32 61 28 18Z','#fcffed');
  for(let j=0;j<19;j++){
    let a=seed(j+78);dot(-20-a*180,71+93*a-25*seed(j+47),1+seed(j+36)*1.9,'#addfeb',1.5);
  }
  g.restore();g.restore()
}

// Motion is evaluated from integer film frames. All random seeds are stable on seek.
function makeScene(resources, drawWhale){
  const {floor,sin,cos,PI,pow,abs,max,min,exp,sqrt}=Math,TAU=PI*2;
  const clamp=x=>max(0,min(x,1)),smooth=(a,b,x)=>{const z=clamp((x-a)/(b-a));return z*z*(3-2*z)};
  const rand=x=>{const n=sin(413.212*x+13.9)*97118.3;return n-floor(n)};
  const mix=(a,b,t)=>a+(b-a)*t, frac=n=>n-floor(n);
  const paper='#fffdef',ink='#100e27',peach='#ff3a5e',mint='#2efbe3',sun='#ffcf31';
  const swatches=[mint,peach,'#f060ff',sun,paper,'#2ad3ff'];
  function paint(g,c,w=0,s=ink){if(c){g.fillStyle=c;g.fill()}if(w>0){g.lineWidth=w;g.strokeStyle=s;g.stroke()}}
  function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function full(g,c){rect(g,0,0,1280,720,c)}
  function poly(g,p,c,d=0,s=ink){
    g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();paint(g,c,d,s)
  }
  function ring(g,x,y,r,w,c,start=0,end=TAU){
    if(r<.01||w<=0)return;
    g.beginPath();g.arc(x,y,r,start,end);paint(g,null,w,c);
  }
  function dot(g,x,y,r,c,s=1){
    g.beginPath();g.ellipse(x,y,max(.015,r*s),max(.015,r),0,0,TAU);paint(g,c)
  }
  function aura(g,x,y,r,shade,power=1){
    if(r<1||power<=0)return;
    const c=g.createRadialGradient(x,y,0,x,y,r);
    c.addColorStop(0,shade);c.addColorStop(1,shade.slice(0,7)+'00');g.save();g.globalAlpha*=clamp(power);g.globalCompositeOperation='screen';rect(g,x-r,y-r,r*2,r*2,c);g.restore();
  }
  function spark(g,x,y,r,c=paper,a=0){
    if(r<=0)return;
    g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);
    poly(g,[-1.3,0,-.12,-.11,0,-1,.1,-.1,1.22,0,.13,.1,0,1,-.1,.12],c);
    g.restore();
  }
  function leaf(g,x,y,w,r){
    g.save();g.translate(x,y);g.rotate(r);g.scale(w,w*(.25+.75*abs(cos(r*1.6))));
    g.beginPath();g.moveTo(3,16);g.bezierCurveTo(-1,0,-15,-4,-19,-5);
    g.bezierCurveTo(-19,-15,-3,-20,-3,-15);g.lineTo(-2,-9);
    g.bezierCurveTo(2,-17,15,-18,17,-6);g.quadraticCurveTo(-1,2,3,16);
    paint(g,'#ffd340',1.6,'#a76413');
    poly(g,[-16,-6,-8,-14,-4,-14,-2,0],'#ffef96');poly(g,[0,0,5,-10,15,-9],'#ff9f13');
    g.restore();
  }
  function speed(g,x,y,t,n,c,d=0){
    g.save();g.translate(x,y);g.beginPath();
    for(let i=0;i<n;i++){
      let a=i*2.3998+rand(i+663)*.08,cs=cos(a),sn=sin(a),
      r=frac(rand(i+14)+t*(.65+rand(i+121)*.54)),w=.0009+rand(i+99)*.011;
      let v=(170+d+610*r)*.84;
      g.moveTo(cs*v*1.35,sn*v*.93);g.lineTo((cs-w*sn)*1400,(sn+w*cs)*950);
      g.lineTo((cs+w*sn)*1400,(sn-w*cs)*950);
    }
    paint(g,c);g.restore()
  }
  function sky(g,f,angle=0,mag=1){
    g.save();g.translate(640,360);g.rotate(angle);
    const m=max(abs(cos(angle))+1.78*abs(sin(angle)),1)*mag;
    g.scale(m,m);g.drawImage(resources.sky,-640,-360,1280,720);g.restore()
  }
  function spray(g,t,xc,yc,amp,front=false){
    if(t<0||t>1)return;
    g.save();g.translate(xc,yc);g.scale(amp,amp);
    for(let i=0;i<155;i++){
      const u=(t-rand(i+23)*.355)*1.55;
      if(u<0||u>1)continue;
      let dir=i%2===0?-1:1,dist=rand(i+34)*660+100,h=rand(i+559)*540+30,
      x=dir*(u*dist+.06*dist),y=-h*3.4*u*(1-u);
      const length=1+rand(i+50)*56*pow(1-u,3);
      const radius=1.2+rand(i+1)*8*pow(1-u,1.3);
      g.save();g.translate(x,y);g.rotate(Math.atan2(-h*(1-2*u)*3.4,dist*dir));dot(g,0,0,radius,front?'#ffffff':(i%2?'#b9ffff':'#37ceff'),max(1,length/radius));g.restore()
    }g.restore()
  }
  function tide(g,f,t){
    // Two travelling ink waves, curved crests break into individually animated foam.
    for(let j=0;j<4;j++){
      const y=805-t*578+j*64;
      const sample=x=>y+63*sin(x*.005-f*.13+j*1.6)+28*cos(x*.012-f*.1+j)-.085*x;
      g.beginPath();g.moveTo(-30,780);
      for(let x=-30;x<1335;x+=7)g.lineTo(x,sample(x));
      g.lineTo(1335,790);g.closePath();paint(g,['#cefcff','#2adfff','#0d9bd8','#0864ad'][j],6,'#ffffee');
      for(let i=0;i<82;i++){
        let x=frac(rand(i+655*j)+f*.009)*1400-50;
        dot(g,x,sample(x)+8*sin(i+f*.31),3+6*rand(i*443),'#fffde8',2.9);
        if(i%2===0)dot(g,x,sample(x)-24-20*sin(f*.2+i),2+3*rand(i+3),'#fffef2');
      }
    }
  }
  function seaFinale(g,f){
    const a=clamp((f-151)/88);
    const travel=smooth(150,182,f),strike=smooth(185,220,f);
    const arc=-.74+.84*travel+.38*strike;
    sky(g,f,arc,1.07+.13*a);
    aura(g,554+300*a,307,410,'#61faff',.7);
    speed(g,586,321,a*1.3,60,'#ffffff4a',90);
    for(let i=0;i<5;i++){
      let v=frac(a*1.6+i*.156);
      g.save();g.translate(656,384);g.rotate(.28-v*.7);g.scale(1,.49+.24*v);
      ring(g,0,0,140+740*v,(i+1)*.9,'#fffadcaf',4*v+i*.5,4*v+i*.5+4.3);g.restore()
    }
    spray(g,(f-148)/52,385,691,1.15);
    const x=360+318*travel+385*strike+1480*pow(clamp((f-206)/33),2);
    const y=742-422*travel+181*strike-273*pow(clamp((f-212)/27),2);
    const s=.69+travel*.37+.27*smooth(180,206,f)+1.27*strike;
    const pitch=-.75+.47*travel+.28*smooth(176,202,f)+.42*strike;
    // Sudden dolly resolves the eye and flippers as the whale banks past us.
    g.save();g.translate(x,y);g.rotate(pitch);g.scale(s,s);
    g.shadowColor='#1efbff';g.shadowBlur=19;g.shadowOffsetY=-6;g.shadowOffsetX=0;
    g.beginPath();g.ellipse(126,2,219,81,0,0,TAU);paint(g,'#96feff');g.shadowBlur=0;g.shadowOffsetY=0;
    drawWhale(g,a*1.33);
    let hit=smooth(170,179,f)*(1-smooth(180,194,f));
    aura(g,212,-5,60,'#fffdeb',hit*.6);spark(g,212,-7,27*hit,paper,.1+a);
    g.restore();
    for(let i=0;i<75;i++){
      const xx=frac(rand(5*i)-a*(.56+rand(7*i)))*1350-40,yy=rand(i+45)*760-15+26*cos(i*.36+a*5);
      spark(g,xx,yy,3+7*pow(max(0,sin(f*.11+i*720)),4),i%2?paper:'#f8ec97',-.22+sin(i)*.25)
    }
    spray(g,(f-153)/50,389,690,.82,true);
    tide(g,f,.18+.06*sin(f*.2)+.83*smooth(197,235,f));
    spray(g,(f-198)/51,966,690,1.69,true);spray(g,(f-210)/49,612,629,1.52);
    for(let i=0;i<14;i++)leaf(g,frac(rand(i+90)-a*(.53+rand(i)))*1700-180,rand(i+44)*890-135+113*sin(5*a+i),.28+1.6*rand(i+2),i+a*6);
    aura(g,966,640,986,'#ddffff',.8*exp(-(((f-207)/5)**2)));
    if(f>=226)full(g,'rgba(241,255,255,'+smooth(226,239,f)+')');
  }
  function voiceBG(g,f,xc,yc,phase=0){
    const t=f/60;
    let grad=g.createRadialGradient(xc,yc,30,xc,yc,846);
    grad.addColorStop(0,phase?'#c2086b':'#ffb66a');grad.addColorStop(.37,'#fc305b');grad.addColorStop(.74,'#6d124c');grad.addColorStop(1,'#191339');full(g,grad);
    g.save();g.translate(xc,yc);g.rotate(t*.15);
    for(let i=0;i<36;i++){
      const a=i*TAU/36,d=104+94*rand(i);
      poly(g,[sin(a)*d,cos(a)*d,sin(a+.035)*1660,cos(a+.035)*1660,sin(a+.09)*1660,cos(a+.09)*1660],i%3?'#150a2844':'#ffcd9a40');
    }
    g.restore();
    for(let i=0;i<5;i++){
      let b=frac(i*.2+t*.51);
      const r=86+b*758;
      ring(g,xc,yc,r,3.8,'#ffdfd2bc');
      ring(g,xc,yc,r-15,5+14*b,swatches[(i+1)%4],i+t,3.7+i+t);
      ring(g,xc,yc,r+23,2,'#24103389',2+i-t,6+i-t)
    }
    speed(g,xc,yc,t*.81,71,'#fff6dfab',110);
    g.save();g.translate(xc,yc);g.rotate(-.12);
    for(let i=0;i<88;i++){
      const x=i*18-792, h=(69+36*sin(.07*x+.21*f)+34*cos(i))*abs(cos(.23*i-.135*f));
      rect(g,x,-h,10,h*2,i%4===3?'#fff9d4af':'#2efff979')
    }
    g.restore();
  }
  function mark(g,x,y,scale,angle,n,fill){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);
    if(n%4===0){
      poly(g,[-8,-31,10,-31,5,9,-4,11],fill,2);dot(g,0,22,7,fill)
    }else if(n%4===1){
      poly(g,[-9,-28,9,-28,9,-10,27,-10,27,9,9,9,9,28,-9,28,-9,9,-27,9,-27,-10,-9,-10],fill,2)
    }else if(n%4===2) {
      ring(g,0,0,18,10,fill);dot(g,0,0,6,paper)
    }else poly(g,[-21,-25,-1,-25,23,0,-1,25,-21,25,2,0],fill,2);
    g.restore();
  }
  function endSpeech(g,f){
    const x=640,y=360,t=clamp((f-147)/39),wave=smooth(192,204,f);
    const focus=smooth(146,181,f);
    full(g,paper);
    if(f<184){
      g.save();g.globalAlpha=1-smooth(152,181,f);
      voiceBG(g,f,x,y,1);g.restore()
    }
    if(f<181){
      for(let i=0;i<115;i++){
        const w=i*.11+2.35*focus, a=.7+rand(i)*.3;
        let r=(144+760*rand(i+44))*(1-smooth(144,164+17*a,f));
        mark(g,x+cos(w)*r*1.3,y+sin(w)*r,.34+rand(i*8)*1.45,w-1.57,i,swatches[i%6]);
      }
      for(let i=0;i<10;i++){
        const r=(129+73*i)*(1-focus);
        ring(g,x,y,r,3+11*rand(i),[peach,ink,'#ffc629','#14cfc6'][i%4],t*5+i,t*5+i+4.3)
      }
    }
    if(f<204){
      let r=38+(1-focus)*109+14*exp(-(((f-180)/2.4)**2));
      if(f>=182&&f<192)r+=4.7*sin(PI*(f-182)/10)*(1.4-.04*(f-182));
      if(f>=192)r=38-18*smooth(192,199,f)+80*smooth(200,204,f);
      if(f>=193)for(let i=0;i<2;i++)ring(g,x,y,r+26+78*frac(i*.5+wave),.6+wave*3,i?'#ff415b':'#06c2ae');
      dot(g,x,y,r,ink);
      if(f>=201)spark(g,x,y,32*(f-200),sun,.38)
    }else{
      const t=(f-204)/36;
      full(g,f<206?'#29102a':'#110a24');
      g.save();g.translate(x,y);g.rotate(-.115);g.scale(1.13,.94);
      for(let i=0;i<9;i++){
        const r=(32+pow(t,.87)*1610-99*i);if(r<=0)continue;
        ring(g,0,0,r,45+9*cos(t*4+i),[mint,'#fb3755',paper,'#ffb915','#824cff'][i%5]);
        ring(g,0,0,r-30,2,paper);
        for(let j=0;j<3;j++)ring(g,0,0,r+36,7,swatches[j+i%3],j*2+5*t+i,j*2+5*t+i+1.7);
      }
      g.restore();
      for(let i=0;i<83;i++){
        const b=i*2.3999,a=rand(i+466),c=cos(b),s=sin(b),r=pow(t,.65)*(360+1380*a);
        const d=50+t*77,z=r+d;
        poly(g,[x+c*r*1.4,y+s*r,x+c*1.4*z-6*s,y+s*z+6*c,x+c*1.4*(z+140),y+s*(z+140)],swatches[i%6]);
        if(i%4===0)mark(g,x+c*r,y+s*r,1+t*2,b+2*t,i%7,swatches[i%5])
      }
      speed(g,x,y,t*1.67,55,'#fffeca98',70*t);
      const b=pow(1-clamp(t*1.7),2);
      aura(g,x,y,700*b,'#ffdfbd',b);
      spark(g,x,y,530*b,paper,.17-.4*t);
      if(f>=220){let v=pow(clamp((f-221)/18),1.57);ring(g,x,y,67+655*v,19,mint);dot(g,x,y,35+630*v,paper,1.16)}
    }
  }
  // The opening, framing and shutters are supplied by the original director.
  // Film-space cameras track the eyes. All arm anchors are in the unscaled drawing.
  function clipCel(g,art,shape){
    g.save();g.clip(new Path2D(shape));g.drawImage(art,0,0);g.restore()
  }
  function armAt(g,x,y,angle,srcX,srcY){
    g.translate(x,y);g.rotate(angle);g.translate(-srcX,-srcY)
  }
  function folds(g,amount,f){
    if(amount<.004)return
    const art=resources.lit[13],n=18,span=2.52,phi=span/n,rx=1047,ry=239;
    g.save();g.translate(805,428);g.rotate(.61-.14*amount);
    // Each pleat rotates about the same rivet. Fold occlusion is back-to-front.
    for(let j=n-1;j>=0;j--){
      const a=-3.18+phi*j,b=a+phi+.017,r=275;
      const newA=-3.18+phi*j*amount;
      g.save();g.rotate(newA-a);g.beginPath();g.moveTo(0,0);
      g.lineTo(r*cos(a-.011),r*sin(a-.011));g.lineTo(r*cos(b),r*sin(b));g.closePath();g.clip();
      g.beginPath();g.moveTo(0,0);g.lineTo(137*cos(a-.025),137*sin(a-.025));g.lineTo(137*cos(b+.025),137*sin(b+.025));
      g.closePath();paint(g,j%2?'#e2f9ff':'#fffdf6');
      g.drawImage(art,765,18,496,236,765-rx,18-ry,496,236)
      g.restore()
    }
    for(let j=0;j<=n;j++){
      const a=-3.18+phi*j*amount,r=201+25*pow(cos(a),2);
      g.beginPath();g.moveTo(0,0);g.lineTo(cos(a)*r,sin(a)*r);
      paint(g,null,j===n||!j?4:1.2,j===n||!j?'#1a1830':'#14456b87');
      g.beginPath();g.moveTo(0,0);g.lineTo(cos(a)*92,sin(a)*92);
      paint(g,null,3.2,'#192131')
    }
    let glint=-3.18+span*amount;
    aura(g,212*cos(glint),212*sin(glint),93,'#ffca2a',.87);
    spark(g,213*cos(glint),213*sin(glint),26+11*sin(.29*f),paper,.04*f)
    g.restore()
  }
  function litAct(g,f){
    const c=resources.lit;
    if(f<111){
      const enter=smooth(45,81,f),lift=smooth(51,82,f),reveal=smooth(78,101,f),push=smooth(94,115,f);
      const s=1.565-.15*enter+.16*reveal+.79*push;
      const ex=707-92*enter-90*push,ey=277-43*enter-105*push;
      g.save();g.translate(ex,ey);g.rotate(-.035+.062*enter-.07*push);g.scale(s,s);g.translate(-645,-220);
      g.drawImage(c[0],0,0);
      // Lift the folded fan on the path of the wrist and turn it as it opens.
      let hx=723+89*lift+12*sin(PI*lift)-24*reveal-103*push;
      let hy=748-335*lift-5*sin(PI*lift)-21*reveal-41*push;
      g.save();armAt(g,hx,hy,.17-.17*lift-.33*sin(lift*PI)-.13*reveal-.36*push,805,428)
      clipCel(g,c[5],'M605 330 L612 303 626 282 643 291 754 372 771 369 835 366 902 459 903 494 968 551 1000 741 753 743 759 602 834 496 848 484 830 487 800 470 766 458 757 425Z')
      folds(g,reveal,f)
      if(reveal>.003)clipCel(g,c[5],'M735 395 Q744 378 771 371L805 374 829 372 896 454 896 481 850 480 821 465 786 471 772 459 765 440 772 401 783 391 767 393 749 400Z')
      g.restore()
      if(f>70){let q=smooth(70,93,f)*(1-push);aura(g,645,218,38,'#ffd359',q*.55);spark(g,648,218,14*q,ivoryLit,.1)}
      g.restore()
    }else{
      const pull=smooth(108,136,f),cast=smooth(108,143,f),kick=smooth(126,151,f)
      const s=1.395-.385*pull+.058*kick;
      g.save();g.translate(562-59*pull-14*kick,191+1*pull);g.scale(s,s);g.translate(-579,-192);
      const torso='M-20 -10H719L691 328 Q718 375 730 473 L739 584 775 743H-20Z';
      clipCel(g,c[13],torso);
      let angle=.738*(1-cast)-.041*sin(PI*cast);
      g.save();armAt(g,690,397,angle,690,397)
      clipCel(g,c[13],'M670 344 L644 354 Q680 373 690 409 L724 472 L747 557 968 595 1277 362 1277 3 760 3 765 288 707 318Z')
      const wrist=.124*(1-cast)
      if(f>=120){
        const a=smooth(120,148,f);
        aura(g,1147,130,105,'#fff9bc',a*.62);spark(g,1184,111,37*a,sun,wrist+f*.042)
      }
      g.restore();g.restore()
    }
  }
  const ivoryLit='#fffacc';
  function crest(g,f){
    if(f<98||f>123)return;
    let a=smooth(98,123,f),q=(f-98)/25;
    g.save();g.translate(640,360+1430*(1-2*a));g.rotate(-.32);
    const form=(y,c)=>{g.beginPath();g.moveTo(-1024,y+103);g.bezierCurveTo(-380,y+246,-135,y-291,183,y-141);g.bezierCurveTo(600,y+36,855,y-236,1147,y-113);g.lineTo(1147,575);g.lineTo(-1024,658);g.closePath();paint(g,c)}
    form(-545,'#003153');form(-530,'#ffce45');form(-500,'#fffadf');form(-422,'#5ff5fe');form(-368,'#148cd2');form(-248,'#0059a4')
    for(let j=0;j<46;j++){
      let x=-1100+2200*frac(rand(j+192)+q*(.35+rand(j)*.7)),y=-406+905*rand(j*377);
      g.save();g.translate(x,y);g.rotate(-.26+.38*sin(j*47+q*3));dot(g,0,0,5+14*rand(j+9),j%3?'#bafaff':'#fffbed',.6+rand(j)*11);g.restore()
    }
    for(let j=0;j<8;j++)leaf(g,-800+1600*frac(rand(j)+q*.7),840*rand(81+j)-409,2*rand(j*7+16)+.6,q*7+j)
    g.restore()
  }

  function actorLiterature(g,f){
    const t=clamp((f-45)/107);
    const wave=smooth(116,154,f),fan=smooth(88,102,f);
    sky(g,f,.048*sin(t*6)+.12*wave,1.25+.08*t);
    full(g,'rgba(9,63,128,'+(.31-fan*.16)+')');
    aura(g,795-225*wave,406,682,'#91faff',.89);
    const tx=614+100*(1-t),ty=352-45*wave;
    speed(g,tx,ty,t*.77,66,'#e2fbffa0',165-70*wave);
    g.save();g.translate(tx,ty);g.rotate(-t*.7);
    for(let j=0;j<3;j++){
      const r=255+57*j+70*t;
      ring(g,0,0,r,j===0?4:1.3,'#fff7c9de');
      ring(g,0,0,r+7,3.7,sun,1-j+t,2.6-j+t);
    }
    for(let i=0;i<68;i++){
      g.rotate(TAU/68);rect(g,395+70*t,-1,i%4===0?19:7,2,'#fffbd5');
    }
    g.restore();
    for(let i=0;i<20;i++)leaf(g,frac(rand(i-70)-.39*t)*1580-110,frac(rand(i+184)-t*.51)*1100-180,rand(31+i)+.15,i+t*8.3);
    litAct(g,f);
    for(let i=0;i<24;i++){
      let b=sin(12*t+i*31);
      spark(g,15+rand(i+445)*1220,rand(343+i)*777-70*t,(b+1)*7,'#fffedc',-.15);
    }
    // Foreground ginkgo spirals and rising brushwork follow the sweep.
    for(let i=0;i<7;i++){
      let a=i*1.81+2.1*t;
      leaf(g,598+627*cos(a),425+417*sin(a)+80*(1-t),.6+rand(i+218)*2.06,a*1.8+.7*sin(t*6));
    }
    if(f>=97){
      const p=smooth(97,146,f);
      for(let i=0;i<4;i++){
        let q=frac(.75*p+.075*i+.16);
        g.save();g.translate(643,497);g.rotate(-.29-.31*p);g.scale(1,.36+.035*i);
        ring(g,0,0,495+i*34,1+3*pow(1-q,2),i%2===0?'#fffca9':'#efffff',.7-2.5*q,3.03-2.1*q);
        g.restore()
      }
      aura(g,721+p*396,329-205*p,111,'#ffdc57',.52);
      spark(g,720+p*390,328-198*p,32+16*cos(f*.34),paper,.25)
    }
  }
  function speakingArm(g,f,c,i){
    const p=smooth(104,122,f),t=smooth(120,135,f)
    const a=.47-.68*p+1.08*t;
    const clenched=f>=124;
    const fore=clenched?c[15]:c[13];
    const elbowX=149+20*(1-p)+43*t, elbowY=520+36*t-16*(1-p)
    // Back of the sleeve below the moving forearm.
    const path=(s,col,w=0)=>{let v=new Path2D(s);g.fillStyle=col;g.fill(v);if(w){g.lineWidth=w;g.strokeStyle='#110d23';g.stroke(v)}}
    path('M263 348 Q221 339 160 427 L'+(elbowX-50)+' '+(elbowY-19)+' Q'+(elbowX-67)+' '+(elbowY+97)+' '+(elbowX+42)+' '+(elbowY+40)+' L264 537 310 446Z','#d12942',4)
    path('M238 357 Q190 362 148 470 L218 501 250 455Z','#fc4c59')
    path('M169 501 Q222 497 223 535L203 550 226 542 242 477Z','#891331')
    clipCel(g,c[13],'M247 332 L207 378 213 435 223 475 216 507 192 550 186 565 260 612 189 767H767V0H274L275 292Z')
    path('M173 398Q192 384 224 381 L245 410 205 444 177 425Z','#f64655')
    path('M191 390L210 386 231 415 204 435 189 426 210 413Z','#57cfbb',2)
    path('M238 486 Q228 532 190 564 Q239 538 251 509Z','#831631')
    // One elbow hinge on a fixed upper arm. Close the hand on the downbeat.
    g.save();armAt(g,elbowX,elbowY,a,clenched?153:149,clenched?543:522)
    clipCel(g,fore,clenched?'M143 237L266 231 260 336 228 333 215 376 213 403 227 445 226 498 Q206 561 136 605 L51 604 54 296Z':'M65 170 H268 L270 319 200 338 192 375 208 410 204 458 Q224 529 138 588 L58 602Z')
    g.restore()
  }
  function micLift(g,f,i){
    const c=resources.speech;
    let h=smooth(65,94,f),z=1-h,theta=.58*z-.044*sin(PI*h);
    const wx=600+22*z+36*sin(PI*h),wy=404+235*z;
    const elbowX=647+8*z+23*sin(h*PI),elbowY=539+118*z;
    const x=wx-90*cos(theta)+114*sin(theta),y=wy-90*sin(theta)-114*cos(theta)
    // The shoulder, elbow and cuff are separate points; the grasp stays rigid.
    g.save()
    const cloth=(d,fill,line=0,edge='#120e22')=>{const p=new Path2D(d);g.fillStyle=fill;g.fill(p);if(line){g.strokeStyle=edge;g.lineWidth=line;g.stroke(p)}}
    const ex=elbowX,ey=elbowY
    cloth('M513 416 Q551 366 599 460 L'+(ex+53)+' '+(ey-47)+' Q'+(ex+91)+' '+(ey+53)+' '+ex+' '+(ey+60)+' L531 '+(ey+32)+'Z','#a1203c',4)
    poly(g,[537,447,587,464,ex+38,ey-31,ex-4,ey,564,478],'#f54050')
    poly(g,[562,481,592,511,ex+9,ey-6,ex-32,ey+42,578,ey+39],'#591730')
    clipCel(g,c[11],'M0 310 L264 301 296 313 346 319 385 320 447 331 498 355 550 413 Q564 452 574 541L624 737 618 768H0Z')
    const rim=i<8?'L580 351 476 345':i===8?'L577 323 484 326 464 355':i===9?'L577 277 491 294 470 324 468 338':i===10?'L569 267 493 282 474 306 465 342':'L551 245 494 253 477 285 477 338'
    clipCel(g,c[i],'M0 0H594'+rim+' L449 369 407 355 369 357 321 382 275 404 228 362 0 362Z')
    const dx=ex-wx,dy=ey-wy,dist=Math.hypot(dx,dy),r=Math.atan2(-dx,dy)
    g.save();g.translate(wx,wy);g.rotate(r)
    const d=dist
    cloth('M-42 1 L-64 40 L-57 '+(d+20)+' Q-28 '+(d+72)+' 48 '+(d+47)+' L78 '+(d+4)+' L67 42 50 15Z','#bd233b',4)
    poly(g,[-55,31,-39,74,5,104,34,79,64,44,39,16],'#ff4853')
    poly(g,[-49,59,1,110,43,71,2,126,-25,105,15,d+39,-43,d+9],'#7b1931')
    poly(g,[56,48,65,d-4,47,d+19,19,d+35,46,d-26],'#ec3a49')
    poly(g,[-56,d-12,-24,d+33,4,d+46,32,d+51,-17,d+45,-46,d+29],'#4d132d')
    g.restore()
    g.save();armAt(g,wx,wy,theta,600,404)
    clipCel(g,c[11],'M481 293 C481 275 494 259 517 261 L610 265 622 347 639 391 651 424 Q651 474 589 467 L566 422 567 394 516 360 500 322 486 314Z')
    g.restore()
    g.restore()
    return [x,y]
  }
  function actorSpeech(g,f){
    const t=clamp((f-45)/113)
    const wind=smooth(52,89,f),shout=smooth(100,124,f),lean=smooth(123,150,f)
    // Track gaze and mic without jumping the focal length when poses change.
    const times=resources.speechTiming.frames.map(a=>a.start)
    const i=times.findLastIndex(t=>t<=f),data=resources.speechTiming.frames[i]
    const zoom=smooth(67,99,f),mag=1.24-.055*wind+.49*zoom-.56*shout+.44*lean
    let cx=641-36*wind-45*zoom-39*shout+185*lean,cy=195+62*wind-47*shout+86*lean
    const eyeX=[448,442,438,432,440,442,449,448,445,445,445,445,428,430,430,430,500,588][i]
    const eyeY=[217,224,229,229,235,252,228,225,222,219,217,216,237,217,217,217,255,267][i]
    let px=cx-mag*eyeX,py=cy-mag*eyeY
    py=max(py,728-740*mag)
    let mx=data.mic[0],my=data.mic[1]
    voiceBG(g,f,657-76*t,327+32*sin(t*5),0);
    for(let i=0;i<23;i++){
      let a=2.4*i+t*.82,d=466+79*sin(i+f*.08);
      mark(g,620+cos(a)*d*1.25,353+sin(a)*d*.87,.5+rand(214+i),i+f*.01,i,swatches[i%6]);
    }
    g.save();g.translate(px,py);g.scale(mag,mag);
    if(i>=6 && i<=11){[mx,my]=micLift(g,f,i)}
    else if(i>=13&&i<=15){speakingArm(g,f,resources.speech,i);mx=499;my=309}
    else g.drawImage(resources.speech[i],0,0)
    g.restore()
    mx=px+mx*mag;my=py+my*mag
    if(f>60&&f<91){
      let sub=(f-60)/31,ea=px+372*mag,eb=py+235*mag;
      for(let m=0;m<2;m++){
        let z=clamp(sub*1.25-.23*m);
        if(z>0&&z<1){g.save();g.globalAlpha=sin(PI*z);ring(g,ea,eb,35+223*z,5-4*z,m?'#fff9c8':'#24fbee');g.restore()}
      }
      spark(g,ea+8,eb-35,46*sin(sub*PI),paper,.12);
    }
    if(f>=93){
      let F=smooth(93,108,f);
      aura(g,mx+28,my,54+76*F,'#ffdf6b',.74*F);
      for(let i=0;i<4;i++){
        const q=frac((f-95)*.034+i/4);
        g.save();g.globalAlpha=pow(sin(q*PI),.8);g.translate(mx+42+512*q,my-58*q);g.rotate(-.17);g.scale(.32,1);
        let w=8+30*q;
        ring(g,0,0,49+236*q,w*F,swatches[i],-1.52,1.52);
        ring(g,0,0,65+236*q,4*F,paper,-1.45,1.45);g.restore()
      }
      spark(g,mx+27,my-7,34*F,paper,-.3);
    }
  }

  function wipe(g,k,f){
    if(k){
      if(f<146||f>165)return;
      let q=smooth(146,165,f),cx=mix(811,640,q),cy=mix(307,360,q);
      for(let i=0;i<5;i++){
        let b=q*2-.24*i;
        if(b<=0||b>=1)continue;
        ring(g,cx,cy,1330*b,355*sin(b*PI),[mint,ink,peach,sun,ink][i]);
      }
      if(f<156&&f>147)dot(g,cx,cy,128*smooth(147,155,f),ink);
    }else{
      if(f<141||f>165)return;
      let q=smooth(141,165,f);
      g.save();g.translate(640,360+1320*(1-2*q));g.rotate(-.28);
      for(let [w,c] of [[657,'#0d3679'],[602,'#18cef3'],[558,'#ffcd2d'],[532,'#fff9dc']]){
        let a=w*pow(sin(q*PI),1.8);
        poly(g,[-969,-a*.7,-435,-a+32,991,-a-64,1000,a-89,-164,a,-969,a*.75],c)
      }
      g.restore()
    }
  }
  return function body(g,k,f){
    g.save();g.lineCap='round';g.lineJoin='round';
    if(!k){if(f<153)actorLiterature(g,f);else seaFinale(g,f)}
    else if(f<155)actorSpeech(g,f);else endSpeech(g,f);
    if(!k)crest(g,f);
    wipe(g,k,f);
    g.restore()
  }
}

const keys={"speechTiming":{"id":"speech-language","size":[768,768],"anchor":[436,742],"frames":[{"file":"000.webp","start":45,"endExclusive":53,"phase":"headphones","eye":[448,217],"mic":[592,508],"mouth":[461,269],"bounds":[149,94,683,741]},{"file":"001.webp","start":53,"endExclusive":56,"phase":"headphones","eye":[442,224],"mic":[591,510],"mouth":[453,280],"bounds":[108,94,681,741]},{"file":"002.webp","start":56,"endExclusive":59,"phase":"headphones","eye":[438,229],"mic":[590,508],"mouth":[451,286],"bounds":[95,94,681,741]},{"file":"003.webp","start":59,"endExclusive":62,"phase":"headphones","eye":[432,229],"mic":[590,508],"mouth":[443,286],"bounds":[92,93,680,741]},{"file":"004.webp","start":62,"endExclusive":65,"phase":"headphones","eye":[440,235],"mic":[591,507],"mouth":[455,291],"bounds":[101,91,681,740]},{"file":"005.webp","start":65,"endExclusive":68,"phase":"headphones","eye":[442,252],"mic":[591,507],"mouth":[451,307],"bounds":[163,91,681,740]},{"file":"006.webp","start":68,"endExclusive":74,"phase":"mic lift","eye":[452,253],"mic":[542,562],"mouth":[461,298],"bounds":[166,103,697,741]},{"file":"007.webp","start":74,"endExclusive":80,"phase":"mic lift","eye":[448,233],"mic":[511,463],"mouth":[470,279],"bounds":[162,102,672,741]},{"file":"008.webp","start":80,"endExclusive":86,"phase":"mic lift","eye":[446,220],"mic":[502,366],"mouth":[470,266],"bounds":[165,101,679,742]},{"file":"009.webp","start":86,"endExclusive":90,"phase":"mic lift","eye":[444,216],"mic":[505,332],"mouth":[462,267],"bounds":[164,98,695,742]},{"file":"010.webp","start":90,"endExclusive":94,"phase":"mic lift","eye":[444,216],"mic":[503,321],"mouth":[463,270],"bounds":[164,98,701,742]},{"file":"011.webp","start":94,"endExclusive":104,"phase":"mic lift","eye":[444,216],"mic":[510,290],"mouth":[462,272],"bounds":[164,97,717,742]},{"file":"012.webp","start":104,"endExclusive":107,"phase":"release","eye":[428,241],"mic":[498,313],"mouth":[450,295],"bounds":[129,102,697,742]},{"file":"013.webp","start":107,"endExclusive":115,"phase":"gesture","eye":[430,217],"mic":[499,309],"mouth":[439,271],"bounds":[83,99,697,740]},{"file":"014.webp","start":115,"endExclusive":124,"phase":"gesture","eye":[419,226],"mic":[486,313],"mouth":[430,275],"bounds":[17,102,688,740]},{"file":"015.webp","start":124,"endExclusive":132,"phase":"gesture","eye":[433,227],"mic":[493,318],"mouth":[440,286],"bounds":[86,106,680,741]},{"file":"016.webp","start":132,"endExclusive":136,"phase":"lean","eye":[500,255],"mic":[546,341],"mouth":[494,311],"bounds":[120,110,719,741]},{"file":"017.webp","start":136,"endExclusive":155,"phase":"lean","eye":[588,267],"mic":[624,358],"mouth":[579,324],"bounds":[121,118,756,740]}],"gestureRig":{"time":[107,132],"body":13,"forearm":[13,15],"clench":124},"micRig":{"time":[68,104],"forearm":11,"lift":[65,94]}},"literature":{"slots":[0,5,13],"source":["00.webp","05.webp","13.webp"],"sky":"sky.webp","segments":[{"time":[45,111],"layers":["face","sleeve","grip","folding fan"],"lift":[51,82],"unfold":[78,101],"foldCount":18},{"time":[98,124],"layers":["crest"]},{"time":[111,153],"layers":["torso","shoulder","fan"]},{"time":[153,240],"layers":["whale","waves"]}]}};
const subjects=['literature','speech-language'], loaded=new Map(),pending=new Map();
const defaults=(typeof document!=='undefined' && document.currentScript?.src)?new URL('.',document.currentScript.src).href:'cut/';
function ensure(id){ if(!subjects.includes(id))throw new RangeError('Unknown DuoCut fighter '+id); }
function paths(id){
  ensure(id);
  return id==='literature'?keys.literature.source.concat(keys.literature.sky):keys.speechTiming.frames.map(k=>k.file);
}
function bind(id,imgs){
  if(imgs.length!==paths(id).length||imgs.some(im=>!im||!im.width))throw new Error('Incomplete DuoCut '+id);
  let res={speech:imgs.slice()};
  if(id==='literature'){
    const lit=[];keys.literature.slots.forEach((slot,i)=>lit[slot]=imgs[i]);
    res={lit,sky:imgs.at(-1)};
  }
  loaded.set(id,makeScene({...keys,...res},drawWhale));
}
async function load(id,base=defaults){
  ensure(id);
  if(loaded.has(id))return;
  if(pending.has(id))return pending.get(id);
  const root=String(base).replace(/\/?$/,'/');
  const batch=Promise.all(paths(id).map(name=>new Promise((resolve,reject)=>{
    const im=new Image();
    im.onload=()=>resolve(im);
    im.onerror=()=>reject(Error('Missing DuoCut '+id+'/'+name));
    im.src=root+id+'/'+name;
  }))).then(imgs=>bind(id,imgs)).finally(()=>pending.delete(id));
  pending.set(id,batch);return batch;
}
function draw(g,id,frame){
  const body=loaded.get(id);
  if(!body||!Number.isInteger(frame)||frame<0||frame>=240)return false;
  const k=subjects.indexOf(id);
  g.save();
  try{
    g.globalAlpha=1;g.globalCompositeOperation='source-over';
    if(frame>=96)body(g,k,frame);
    else {
      window.ccActor=ctx=>{ctx.save();try{body(ctx,k,frame)}finally{ctx.restore()}};
      try{window.ccCine(g,1-k,frame)}finally{window.ccActor=null}
    }
  }finally{g.restore()}
  return true;
}
root.DuoCut=Object.freeze({draw,load,paths,bind,ready:id=>loaded.has(id),unload:id=>loaded.delete(id),count:240,fps:60});

})(globalThis);