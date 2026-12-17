/** 60 Hz editorial timeline. All cuts, effects and poses can be sampled out of order. */
const CutDirector = (() => {
  "use strict";
  // Loader scoped to a renderer, shared across the gallery, matches and mirrors.
  function layerLoader(loaded, files, bind, shared) {
    const pending = new Map();
    return function load(id, base) {
      if (loaded.has(id)) return Promise.resolve();
      if (pending.has(id)) return pending.get(id);
      const images = files(id).map(name => new Promise((resolve, reject) => {
        const ready = shared?.(id, name);
        if (ready) return resolve(ready);
        const image = new Image();
        image.decoding = "async";
        image.onload = () => {
          image.onload = image.onerror = null;
          resolve(image);
        };
        image.onerror = () => {
          image.onload = image.onerror = null;
          reject(Error("Missing cut-in layer " + id + "/" + name));
        };
        image.src = base + name;
      }));
      const job = Promise.all(images)
        .then(images => bind(id, images))
        .finally(() => pending.delete(id));
      pending.set(id, job);
      return job;
    };
  }
  let dots;
  function timeline(host, cards) {
    const clamp = (x) => Math.min(1, Math.max(x, 0)),
      { sin, cos, PI } = Math;
    const ease = (a, b, t) => {
      let q = clamp((t - a) / (b - a));
      return q * q * (3 - 2 * q);
    };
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
      const [bg, c, d] = cards[k].colors;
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
      if (!dots) {
        dots = new Path2D();
        for (let j = 0; j < 50; j++) {
          if (j > 12 && j < 29) continue;
          for (let i = 0; i < 90; i++) {
            const x = i * 15 + (j % 2) * 7, y = j * 15;
            dots.moveTo(x + 1.7, y);
            dots.arc(x, y, 1.7, 0, 2 * PI);
          }
        }
      }
      g.fillStyle = ivory;
      g.fill(dots);
      g.restore();
    }
    function title(g, k, t) {
      if (t < 0.06 || t > 1.59) return;
      const [bg, c, d, gold] = cards[k].colors,
        [subject, tag, nm, en] = cards[k].labels;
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
      const w = cards[k].width;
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
      const end = sw + (cards[k].extra || 120);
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
    function drawInside(g, k, t, actor) {
      if (t < 0.75) host.ccEye(g, k, t / 0.75);
      else if (t < 2.5) actor(g);
      else {
        const delay = k ? 0.707 : 0.72;
        // Let the hit land at 3.40s in both sequences, stretch only the recovery.
        const v = clamp((t - 3.4) / 0.6);
        const phase =
          t < 3.4
            ? ((t - 2.5) * delay) / 0.9
            : delay + (1 - delay) * (v + 0.63 * v * (1 - v));
        if (k) host.ccDice(g, phase);
        else host.ccIntegral(g, phase);
      }
    }
    function strip(g, k, t, actor) {
      const [, c] = cards[k].colors;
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
      drawInside(g, k, t, actor);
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
      const [bg, c] = cards[k].colors;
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
    return function draw(g, k, frame, actor) {
      const t = clamp(frame / 240) * 4;
      g.save();
      g.lineCap = "round";
      g.lineJoin = "round";
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
      g.beginPath();
      g.rect(0, 0, 1280, 720);
      g.clip();
      if (t < 1.14) strip(g, k, t, actor);
      else drawInside(g, k, t, actor);
      shutter(g, k, t);
      title(g, k, t);
      g.restore();
    };
  }
  return Object.freeze({layerLoader, timeline});
})();
