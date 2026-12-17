(() => {
  "use strict";

  const width = 1280;
  const height = 720;
  const tau = 2 * Math.PI;
  const paperColors = ["#fa277e", "#ffe04d", "#5be4eb", "#fefbf0", "#779bff"];
  const paper = Array.from({ length: 39 }, (_, i) => ({
    x: ((i * 927 + 31) % 1472) - 55,
    y: (i * 113 + 19) % 420,
    size: 1.6 + (i % 4) * 0.7,
    drift: 10 + ((i * 3) % 14),
    fall: 8 + ((i * 7) % 17),
    phase: i * 1.87,
    color: paperColors[i % paperColors.length],
  }));

  function drawFlags(g,t) {
    for(const flip of [false,true]){
      g.save();
      if(flip) {g.translate(width,0);g.scale(-1,1);}
      const count=flip?6:8, end=flip?81:199;
      const anchor = n => {
        const q=n/count;
        return [end*q,133+(flip?146:110)*q+12*Math.sin(q*Math.PI)];
      };
      for(let j=0;j<count;j++){
        const [x,y]=anchor(j), [x2,y2]=anchor(j+1);
        const wind=3*Math.sin(t*3+j*.8);
        g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);
        g.lineTo(x+4+wind,y2+20);g.closePath();
        g.fillStyle=paperColors[(j+(flip?1:0))%5];g.fill();
        g.strokeStyle="#22162b";g.lineWidth=1.8;g.stroke();
      }
      const [x,y]=anchor(count);
      g.beginPath();g.moveTo(x,y-6);g.lineTo(x,flip?322:270);
      g.strokeStyle="#251e46";g.lineWidth=3;g.stroke();
      g.restore();
    }
  }

  // Poses are held like animation cels. Height correction keeps shoes planted
  // while the airborne pose follows an arc above that same point on the deck.
  const poses = [
    [0, 0.45],
    [1, 0.24],
    [3, 0.16],
    [2, 0.22],
    [3, 0.19],
    [1, 0.29],
    [0, 0.31],
    [1, 0.21],
    [3, 0.17],
    [2, 0.25],
    [3, 0.18],
    [1, 0.34],
  ];
  const period = poses.reduce((sum, pose) => sum + pose[1], 0);
  const foot = [553 / 627, 553 / 627, 531 / 627, 570 / 627];
  const groupCenters = [0.47, 0.495, 0.49, 0.495];
  function cheer(g, img, x, floor, size, t, mirror, reaction) {
    const clock = t % period;
    let cursor = 0,
      frame = 0,
      progress = 0;
    if (reaction) {
      frame = reaction.pose;
      progress = reaction.progress;
    } else {
      for (const [index, duration] of poses) {
        if (clock < cursor + duration) {
          frame = index;
          progress = (clock - cursor) / duration;
          break;
        }
        cursor += duration;
      }
    }
    const bounce =
      frame === 2
        ? 6.8 + 2.7 * Math.sin(progress * Math.PI)
        : frame === 3
          ? 1.8
          : 0.5 * Math.sin(t * 7);
    const sw = img.width / 2,
      sh = img.height / 2;
    g.save();
    g.translate(x, floor);
    if (mirror) g.scale(-1, 1);
    g.fillStyle = "rgba(53,63,106,.15)";
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.ellipse(
        (i - 1.5) * size * 0.19,
        0,
        9.2 - bounce * 0.14,
        1.8,
        0,
        0,
        tau,
      );
      g.fill();
    }
    g.drawImage(
      img,
      (frame % 2) * sw,
      (frame >> 1) * sh,
      sw,
      sh,
      -size * groupCenters[frame],
      -size * foot[frame] - bounce,
      size,
      size,
    );
    if (reaction) MotionFX.overlay(g, reaction, size);
    g.restore();
  }

  function drawPaper(g, t) {
    for (const p of paper) {
      const y = ((p.y + t * p.fall) % 432) - 10;
      const x =
        ((p.x + t * p.drift + Math.sin(t * 1.4 + p.phase) * 12 + 1472) % 1472) -
        76;
      let alpha = Math.min(1, (431 - (y + 10)) / 40, (y + 12) / 26);
      // Keep the area behind the two fighters visually quiet.
      if (x > 297 && x < 995 && y > 325) alpha *= 0.38;
      g.save();
      g.globalAlpha = Math.max(0, alpha) * 0.77;
      g.translate(x, y);
      g.rotate(0.4 + Math.sin(t * 1.3 + p.phase));
      const width =
        (0.15 + 0.85 * Math.abs(Math.cos(t * 2.2 + p.phase))) * p.size;
      g.fillStyle = p.color;
      g.beginPath();
      g.moveTo(-width, -p.size * 0.53);
      g.lineTo(width, -p.size * 0.33);
      g.lineTo(width * 0.54, p.size * 0.72);
      g.lineTo(-width, p.size * 0.38);
      g.closePath();
      g.fill();
      g.restore();
    }
  }

  // World time stops in a cut-in or pause. Derive the reveal and the curtain
  // entirely from each owner's combat timers, including overlapping shows.
  function playhouse(g,art,t,actors){
    const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
    const reduce=lowMotion.matches;
    let live=false, close=0;
    for(const p of actors){
      if(p.show?.left>0){
        live=true;
        close=Math.max(close,smooth(1-p.show.left/.28));
      }
      if(p.encore?.left>0)close=Math.max(close,smooth((p.encore.left-.96)/.4));
    }
    if(!live && close<=0)return false;
    // Paint the stage behind both fighters. Curtains part to reveal the roof
    // unless the other player is still performing on the same stage.
    if(live){
      g.drawImage(art.playhouse,0,0,width,height);
      const shade=g.createLinearGradient(0,54,0,675);
      shade.addColorStop(0,"#17032615");shade.addColorStop(.53,"#22072e63");
      shade.addColorStop(1,"#0d05147f");
      g.fillStyle=shade;g.fillRect(0,0,width,height);
      const beat=reduce?0:Math.sin(1.62*t);
      for(const side of [1,-1]){
        const x=640+side*(246+89*beat),y=545,source=640+side*465;
        const light=g.createLinearGradient(source,185,x,y);
        light.addColorStop(0,"#fffbd786");light.addColorStop(1,"#ffdd792d");
        g.beginPath();g.moveTo(source-11,170);g.lineTo(source+11,170);
        g.lineTo(x+154,y);g.lineTo(x-154,y);g.closePath();
        g.fillStyle=light;g.fill();
        g.beginPath();g.ellipse(x,y,154,19,0,0,tau);
        g.fillStyle="#ffed9c50";g.fill();
      }
      if(!reduce)drawPaper(g,t);
    }else g.drawImage(art.vStage,0,0,width,height);
    if(close>0){
      g.save();
      if(reduce)g.globalAlpha*=close;
      const gap=reduce?0:Math.floor(width/2*(1-close));
      for(const half of [0,1]){
        const x=half*width/2;
        g.drawImage(art.stageCurtain,x,0,width/2,height,x+(half?gap:-gap),0,width/2,height);
      }
      g.restore();
    }
    return true;
  }
  window.drawStage = function drawStage(g, art, t, actors) {
    g.save();
    if(actors && playhouse(g,art,t,actors)){g.restore();return;}
    g.drawImage(art.vStage,0,0,width,height);
    // The new skyline stays fixed. Thin inked clouds drift above the roof.
    g.save();
    g.fillStyle="rgba(255,255,255,.36)";
    for (let n=0;n<4;n++) {
      const x=((n*419+t*(5+n))%1700)-235, y=[149,198,127,175][n];
      g.beginPath();g.moveTo(x,y);
      g.lineTo(x+56,y-5);
      g.quadraticCurveTo(x+76,y-19,x+100,y-12);
      g.lineTo(x+127,y-14);
      g.quadraticCurveTo(x+155,y-43,x+203,y-27);
      g.lineTo(x+247,y-31);g.lineTo(x+146,y-15);
      g.lineTo(x+208,y-18);g.closePath();g.fill();
    }
    g.restore();
    // Pennants connect the screen edges to the two rooftop fixtures.
    drawFlags(g,t);
    const reaction = MotionFX.crowd(t);
    cheer(g, art.crowd, 145, 464, 129, 0.89 * t + 1.2, false, reaction);
    cheer(g, art.crowd, 1132, 462, 129, 1.04 * t + 3.1, true, reaction);
    drawPaper(g, t);
    const opacity = MotionFX.dim();
    if (opacity > 0) {
      g.globalAlpha *= opacity;
      g.fillStyle = CC_MOTION.stage.cues.cutin.dim;
      g.fillRect(0, 0, width, height);
    }
    g.restore();
  };
})();
