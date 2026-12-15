// The KO clock starts on the decisive hit, including hit stop. The round
// timer and fighter poses still use the independent post-freeze curtain.
sources.arcadeKO = "assets/arcade/ko.webp?v=0.14.0";
const Knockout = (() => {
  "use strict";
  const times = Object.freeze({k:150, o:350, punch:450, settle:600, exit:1400, clear:1680});
  const flight = 80, width = 767;
  const active = () => mode === "end" && winner >= 0 && time > 0;
  const cache = new WeakMap();

  // [row, first O pixel] in the original 1472 x 491 image. Follow the
  // negative space, then divide the shared navy shadow around the first dot.
  const seam = [[0,880],[50,838],[140,748],[270,699],[287,714],[289,723],
                [304,726],[383,705],[426,721],[491,724]];
  function masks(image) {
    if (cache.has(image)) return cache.get(image);
    const {width:w,height:h} = image;
    // Trim only guaranteed empty columns from the two cached layers.
    const cuts = seam.map(([,x]) => Math.round(w*x/1472));
    const layers = [0, Math.min(...cuts)].map((x,i) => {
      const canvas = document.createElement("canvas");
      canvas.width = (i ? w : Math.max(...cuts)) - x;
      canvas.height = h;
      const c = canvas.getContext("2d");
      c.drawImage(image,-x,0);
      return {canvas,x};
    });
    const [left,right] = layers.map(l => l.canvas.getContext("2d"));
    // Complementary binary alpha masks. No antialiasing along the seam,
    // no pixel reads (also works on local files), no edits to source alpha.
    for (let row=0, n=1; row<h; row++) {
      const y = row*491/h;
      while (y >= seam[n][0]) n++;
      const [y0,x0] = seam[n-1], [y1,x1] = seam[n];
      const edge = Math.round((x0+(x1-x0)*(y-y0)/(y1-y0))*w/1472);
      left.clearRect(edge,row,w,1);
      right.clearRect(0,row,edge-layers[1].x,1);
    }
    cache.set(image,layers);
    return layers;
  }

  function pulse(ms) {
    if (lowMotion.matches || ms < times.punch || ms >= times.settle) return 0;
    const u = (ms-times.punch)/(times.settle-times.punch);
    return u < .24 ? 1-(1-u/.24)**3 : (1-(u-.24)/.76)**2;
  }
  function shake(ms) {
    const strength = pulse(ms);
    if (!strength) return;
    const t = ms-times.punch;
    const bleed = 1+.023*strength;
    g.translate(W/2+10*Math.sin(t*.17)*strength,H/2+6*Math.cos(t*.22)*strength);
    g.scale(bleed,bleed);
    g.translate(-W/2,-H/2);
  }

  function impact(age,side) {
    if (age < 0 || age >= 180 || lowMotion.matches) return;
    const t = age/180, grow = 1-(1-t)**3;
    const accent = side < 0 ? "#10dcff" : "#ff146c";
    g.save();
    g.translate(side*164,5);
    g.rotate(-.083);
    g.globalAlpha *= 1-t*t;
    // Spiked halftone print with offset ink and a white core.
    const w = 209+83*grow, h = 142+72*grow;
    burst(-side*8,5,w,h,accent,15);
    g.save();
    g.clip();
    dots(-w,-h,w*2,h*2,"#140b3966",12);
    g.restore();
    burst(0,0,w*.86,h*.85,paper,15);
    burst(0,0,w*.78,h*.75,yellow,15);
    for (let i=0;i<10;i++) {
      g.save();
      g.rotate(i*Math.PI/5+.14);
      const r = 170+grow*102+(i%3)*14;
      poly([[r,-10],[r+88-47*t,-9],[r+18,9]],i%2 ? accent : paper,3);
      g.restore();
    }
    g.restore();
  }
  function draw(ms) {
    if (ms < times.k || ms >= times.clear) return;
    const reduced = lowMotion.matches;
    const exit = clamp((ms-times.exit)/(times.clear-times.exit));
    const zoom = 1+.22*pulse(ms);
    const slide = reduced ? 0 : exit**3;
    const logo = art.arcadeKO;
    g.save();
    g.globalAlpha *= 1-exit*exit;
    box(0,0,W,H,"#0d062c62");
    g.translate(W/2,350);
    if (!reduced) {
      impact(ms-times.k-flight,-1);
      impact(ms-times.o-flight,1);
    }
    g.translate(193*slide,-26*slide);
    g.scale(zoom*(1+.09*slide),zoom*(1-.54*slide));
    const unit = logo && width/logo.width;
    if (logo && ms >= times.o+(reduced ? 0 : flight)) {
      // Sample the original once at rest and during the joint zoom. This
      // prevents a translucent hairline from filtered edges at noninteger scales.
      const h = logo.height*unit;
      g.drawImage(logo,-width/2,-h/2,width,h);
    } else {
      for (const [i,start] of [times.k,times.o].entries()) {
        if (ms < start) continue;
        const side = i ? 1 : -1;
        const travel = reduced ? 0 : (1-clamp((ms-start)/flight))**2;
        const offset = side*234*travel;
        if (logo) {
          const {canvas,x} = masks(logo)[i], h = canvas.height*unit;
          g.drawImage(canvas,offset-width/2+x*unit,-h/2,canvas.width*unit,h);
        } else {
          const x = offset+side*91, text = i ? "O." : "K.";
          say(text,x+4,8,155,"#ff146c","center",26,-.2);
          say(text,x,0,155,yellow,"center",14,-.2);
        }
      }
    }
    g.restore();
  }
  return {active,times,masks,draw,shake};
})();
