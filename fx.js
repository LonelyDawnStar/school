// CLASS CLASH · transparent, deterministic 1280×720 combat effects.
(() => {
  "use strict";
  const TAU = Math.PI * 2;
  const INK = "#151436",
    NAVY = "#003371",
    ICE = "#00eaff",
    WHITE = "#fffefa";
  const GOLD = "#ffce24",
    MAGENTA = "#fa3999";
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const smooth = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  };
  const rand = (n) => {
    const q = Math.sin(n * 45.879 + 15.72) * 12452.32;
    return q - Math.floor(q);
  };
  function polygon(g, pts, fill, edge, weight = 2) {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (edge) {
      g.strokeStyle = edge;
      g.lineWidth = weight;
      g.stroke();
    }
  }
  function stroke(g, pts, color, width = 1) {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke();
  }
  function gradient(g, x0, y0, x1, y1, stops) {
    const grad = g.createLinearGradient(x0, y0, x1, y1);
    for (const [at, color] of stops) grad.addColorStop(at, color);
    return grad;
  }
  function spark(g, x, y, r, color, rot = 0, lean = 0.52) {
    if (r < 0.4) return;
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    polygon(
      g,
      [
        [0, -r],
        [r * 0.14, -r * 0.15],
        [r * lean, 0],
        [r * 0.12, r * 0.11],
        [0, r],
        [-r * 0.11, r * 0.12],
        [-r * lean, 0],
        [-r * 0.1, -r * 0.14],
      ],
      color,
    );
    g.restore();
  }
  function crescent(g, cx, cy, rx, ry, start, end, w, fill, edge) {
    const outer = [],
      inner = [];
    for (let i = 0; i <= 32; i++) {
      const t = i / 32,
        a = start + (end - start) * t;
      const thick = w * Math.pow(Math.max(0, Math.sin(Math.PI * t)), 0.7);
      outer.push([
        cx + (rx + thick * 0.45) * Math.cos(a),
        cy + (ry + thick * 0.45) * Math.sin(a),
      ]);
      inner.push([
        cx + (rx - thick * 0.55) * Math.cos(a),
        cy + (ry - thick * 0.55) * Math.sin(a),
      ]);
    }
    polygon(g, outer.concat(inner.reverse()), fill, edge, 1.6);
  }
  function slash(g, p) {
    const a = -2.59 + smooth(p * 0.9) * 1.46;
    const b = a + 2.88 * (0.48 + 0.52 * Math.sin(Math.PI * p));
    const fill = gradient(g, 68, -220, 230, -65, [
      [0, "#2793ff"],
      [0.39, ICE],
      [0.66, "#e1ffff"],
      [1, "#1d68ff"],
    ]);
    for (let i = 2; i >= 0; i--) {
      const offset = i * 7;
      crescent(
        g,
        114 - offset,
        -132 + offset,
        119 + i * 2,
        76 - i * 3,
        a - offset * 0.014,
        b - offset * 0.006,
        18 - i * 4,
        i === 2 ? "#052f88" : i === 1 ? "#3395ff" : fill,
        i === 0 ? NAVY : null,
      );
    }
    crescent(g, 114, -132, 121, 78, a + 0.065, b - 0.035, 5.5, WHITE);
    crescent(g, 113, -132, 143, 87, a + 0.28, b - 0.18, 3.5, ICE);
    crescent(g, 116, -132, 96, 49, a + 0.25, b - 0.24, 2.6, "#d1ffff");
    const hx = 114 + 119 * Math.cos(b),
      hy = -132 + 76 * Math.sin(b);
    spark(g, hx, hy, 19 * (1 - p) + 8, WHITE, 0.31, 0.85);
    for (let i = 0; i < 13; i++) {
      const angle = a + (b - a) * rand(i + 22),
        rad = 127 + rand(i + 11) * 34;
      const x = 114 + Math.cos(angle) * rad,
        y = -132 + Math.sin(angle) * (rad * 0.63);
      spark(g, x, y, 2 + rand(i + 1) * 5, i % 2 ? WHITE : ICE, -angle);
    }
  }
  // Curved, tapered ribbons are oriented to the direction of each strike.
  function cutRibbon(g,p,lift,stats) {
    const u=smooth((p-.07)/.58);
    const cx=lift?92:105, cy=lift?-155:-128, rx=lift?196:175, ry=lift?164:139;
    const a=lift ? 1.19-2.88*u : -1.47+2.4*u;
    const sweep=(lift?-1:1)*(.48+1.45*Math.sin(p*Math.PI));
    const start=a-sweep, edge=stats?"#810850":NAVY, accent=stats?"#fff672":ICE;
    const fill=gradient(g,70,-260,290,-94,[[0,stats?"#ffa311":"#116ad4"],[.55,accent],[1,WHITE]]);
    crescent(g,cx,cy,rx,ry,start,a,27,fill,edge);
    crescent(g,cx,cy,rx+6,ry+5,start,a,5,WHITE);
    crescent(g,cx,cy,rx+18,ry+17,start+.12,a,3,accent);
    for(let i=1;i<13;i++) {
      const theta=a-sweep*i/13, r=(i%3===0?26:-25);
      const x=cx+(rx+r)*Math.cos(theta), y=cy+(ry+r)*Math.sin(theta);
      if(i%4===0) spark(g,x,y,8,WHITE,.35);
      else stroke(g,[[x,y],[x+Math.cos(theta)*7,y+Math.sin(theta)*7]],accent,2);
    }
    spark(g,cx+rx*Math.cos(a),cy+ry*Math.sin(a),20,WHITE,-.12);
  }
  function square(g,p,fx) {
    const {frame}=fx;
    const hand=fx.hand ?? palm(SQUARE_GRIP,frame);
    const ext=smooth(p/.37)*(1-smooth((p-.60)/.34));
    const len=24+(STRINGS[fx.k][2].range-hand.x-24)*ext;
    g.translate(hand.x,hand.y);
    g.rotate(fx.rotationRad ?? [.24,.10,.04,0,-.04,-.09,-.17,-.22][frame]);
    g.scale(len/185, .15+.85*ext);
    for(let j=0;j<5;j++){
      const y=(j-2)*32;
      polygon(g,[[-30,y],[175,y-4],[130,y+4]],j%2?MAGENTA:"#ffcf19");
    }
    const outer=[[0,0],[185,-80],[185,0],[185,76]];
    const inner=[[62,0],[159,40],[159,-42]];
    const fill=gradient(g,0,-75,0,80,[[0,"#fff9b7"],[.4,GOLD],[.67,"#ff9912"],[1,"#ffe06b"]]);
    // An open set-square with ruler ticks. The palm covers the narrow tip.
    g.beginPath();
    for(const pts of [outer,inner]){
      g.moveTo(...pts[0]);
      for(const pt of pts.slice(1)) g.lineTo(...pt);
      g.closePath();
    }
    g.fillStyle=fill;g.fill("evenodd");g.strokeStyle=INK;g.lineWidth=4;g.stroke();
    stroke(g,[[15,0],[181,-72],[181,72]],WHITE,3);
    for(let j=0;j<19;j++){
      const x=37+j*7.8, y=-80*x/185+3;
      stroke(g,[[x,y],[x+3,y+(j%4===0?13:7)]],INK,1.8);
    }
    for(let j=-6;j<=6;j++)stroke(g,[[182,j*9],[j%3?174:168,j*9]],INK,1.9);
    stroke(g,[[58,2],[161,45],[161,-44]],"#fff8ba",2);
    spark(g,183,-79,22,WHITE,.33);
    spark(g,180,73,13,WHITE,.29);
    spark(g,117,-28,8,WHITE);
  }
  function impactColor(k, fallback) {
    const actor = Roster[k];
    if (!actor || actor.id==="calculus") return fallback;
    return actor.id==="statistics" ? MAGENTA : actor.color;
  }
  function fracture(g,p,fx) {
    const s=fx.strength, accent=impactColor(fx.k, ICE);
    const t=1-(1-p)**3, spread=fx.point ? .72 : 1;
    const radius=spread*(31+(65+s*23)*t);
    g.save();
    g.globalAlpha*=1-p;
    g.rotate(fx.lift?-.96:fx.normal===2 ? .52:-.12);
    if(s>=1) {
      for(let i=0;i<3;i++) {
        const a=-1.12+i*2.094+p*.36;
        crescent(g,0,0,radius,radius*.72,a,a+1.62,5+s,WHITE,accent);
      }
    }
    if(fx.point) {
      crescent(g,0,0,radius,radius,-Math.PI,Math.PI,7,"#e3a5ff",WHITE);
    }
    const count=6+s*3;
    for(let i=0;i<count;i++) {
      const a=(i/count)*TAU-1.2;
      const d=radius*(.61+rand(42+i)*.86);
      g.save(); g.translate(d*Math.cos(a),d*Math.sin(a)*.79+p*p*54);
      g.rotate(a+p*(i%2?4:-3));
      const r=(2.5+s*.75)*(.65+rand(31+i));
      polygon(g,[[r*2.6,0],[-r,r],[-r*2,-r*.5],[0,-r]],i%3===0?WHITE:accent,INK,1.3);
      if (i%2===0) stroke(g,[[r*-3,0],[r*-6,0]],WHITE,2);
      g.restore();
    }
    g.restore();
  }
  function ruler(g, p, fx, swing=false) {
    const {frame} = fx;
    const hand = fx.hand ?? palm(swing ? SWING_GRIP : RULER_GRIP,frame);
    const thrust = smooth(p / .25) * (1 - smooth((p - .59) / .37));
    g.translate(hand.x, hand.y);
    const angle = swing ? [-.18,-.5,-.64,-.12,.28,.36,.25,.14][frame] : [.28,.16,-.025,-.035,-.045,-.04,-.015,.2][frame];
    g.rotate(fx.rotationRad ?? angle);
    const end=swing?STRINGS[fx.k][1].range:RULER_REACH;
    const reach = 24 + (end - hand.x - 28)*thrust*(swing && frame===2 ? .57 : 1);
    // Keep the raised wind-up under the HUD; the active frame reaches full length.
    const length = swing && fx.hand && (frame===3 || frame===4) ? Math.min(reach,118*SCALE) : reach;
    for (let i = 0; i < 7; i++) {
      const yy = -21 + i * 7;
      polygon(
        g,
        [
          [4 + rand(i + 70) * 10, yy],
          [length * (0.77 + rand(i + 82)*.22), yy - 1.5],
          [8 + rand(i + 92) * 11, yy + 2],
        ],
        i % 2 ? "#fff4ae" : "#f6a700",
      );
    }

    const fill = gradient(g, 0, -12, 0, 13, [
      [0, "#fff9a5"],
      [0.25, "#ffe845"],
      [0.68, GOLD],
      [1, "#ff9c15"],
    ]);
    polygon(
      g,
      [
        [0, -8],
        [length - 13, -12],
        [length + 4, -6],
        [length, 12],
        [0, 12],
      ],
      fill,
      INK,
      3.5,
    );
    stroke(
      g,
      [
        [3, -5],
        [length - 13, -9],
        [length, -5],
      ],
      WHITE,
      2.4,
    );
    for (let i = 6; i < length - 5; i += 7) {
      const n = Math.floor((i - 6) / 7);
      stroke(
        g,
        [
          [i, 10],
          [i + 1, n % 5 === 0 ? -1 : n % 2 === 0 ? 3 : 6],
        ],
        INK,
        n % 5 === 0 ? 2 : 1.25,
      );
    }
    stroke(
      g,
      [
        [5, 13],
        [length - 2, 13],
      ],
      "#fdfbcd",
      1.4,
    );
    for (let i = 0; i < 3; i++) {
      const x = length + 9 + i * 4,
        yy = i * 13 - 12;
      spark(
        g,
        x,
        yy,
        (i === 1 ? 14 : 5) * Math.sin(Math.PI * p),
        i === 1 ? WHITE : GOLD,
        0.34,
      );
    }
  }
  function arc(g, p) {
    // The ribbon stays behind the airborne fighter and moves from rise to descent.
    const len = 36 + 178 * smooth(p / 0.38);
    const height = u => 4*u*(1-u)*228;
    const above = [];
    for (let i = 0; i <= 39; i++) {
      const t = i / 39;
      const prev = Math.max(0,p-len*t/(660*.78));
      above.push([-len*t, -117+height(p)-height(prev)]);
    }
    const body = above.concat(
      [...above]
        .reverse()
        .map(([x, y], i) => [x, y + 15 * Math.sin((Math.PI * i) / 39)]),
    );
    polygon(g, body, "#28deff", NAVY, 2);
    stroke(g, above, WHITE, 2.8);
    stroke(
      g,
      above.slice(2, 30).map(([x, y]) => [x, y - 6]),
      ICE,
      1.75,
    );
    for (let i = 4; i < 38; i += 5) {
      const [x, y] = above[i];
      stroke(
        g,
        [
          [x - 4, y + 8],
          [x + 3, y - 9],
        ],
        "#91fbff",
        1.6,
      );
      if (i % 2) spark(g, x, y, 6, WHITE, 0.5);
    }
    g.save();
    g.globalAlpha *= 0.4 + 0.6 * smooth((p - 0.24) / 0.25);
    g.translate(22, 4);
    g.scale(0.78, 0.83);
    slash(g, clamp(0.3 + 0.67 * p));
    g.restore();
  }
  function dash(g, p, fx) {
    const hand = fx.hand ?? palm(TANGENT_GRIP,fx.frame);
    g.translate(hand.x-87,hand.y+116);
    const phase = 0.62 + 0.38 * Math.sin(Math.PI * p);
    const length = 160 + 108 * phase;
    for (let i = 0; i < 14; i++) {
      const y = -209 + rand(i + 120) * 171,
        near = 22 + rand(i + 71) * 38;
      const far = length * (0.3 + rand(i + 90) * 0.65),
        w = 2 + rand(i + 137) * 8;
      polygon(
        g,
        [
          [near, y],
          [-far, y + w * 0.55],
          [-far * 0.42, y + w * 0.8],
          [near - 16, y + w],
        ],
        i % 3 === 0 ? NAVY : i % 3 === 1 ? ICE : "#d3fdff",
      );
    }
    polygon(
      g,
      [
        [-length, -112],
        [-38, -123],
        [46, -118],
        [79, -111],
        [43, -106],
        [-62, -105],
      ],
      "#45e7ff",
      NAVY,
      1.5,
    );
    polygon(
      g,
      [
        [-length + 15, -112],
        [51, -117],
        [76, -111],
        [38, -111],
      ],
      WHITE,
    );
    crescent(g, 52, -116, 33, 53, -1.23, 1.18, 8, ICE, NAVY);
    crescent(g, 53, -116, 33, 53, -1.2, 1.1, 2, WHITE);
    spark(g, 87, -116, 15, WHITE, 0.32);
    for (let i = 0; i < 9; i++)
      spark(
        g,
        -length * rand(i + 133),
        -211 + 175 * rand(i + 165),
        2 + 6 * rand(i + 387),
        ICE,
        0.44,
      );
  }
  function dataPoint(g, age, n) {
    const q = pointAt(n, age);
    g.translate(q.x, q.y);
    const tail = Math.min(90, age * SCATTER.speed), c = ["#bc76ff","#ef87ff","#9963ff"][n];
    const glow = g.createRadialGradient(0,0,6,0,0,37);
    glow.addColorStop(0,"#fffaff");glow.addColorStop(.36,"#e178ffe1");glow.addColorStop(1,"#8216ff00");
    g.fillStyle=glow;g.fillRect(-37,-37,74,74);
    for (let j = 0; j < 3; j++) {
      const y = (j-1)*9;
      polygon(g, [[0,y-4],[-tail*(j===1?1:.71),y*1.4],[0,y+4]],
        j===1 ? WHITE : c, "#461880", 1.5);
    }
    for (let j=0;j<3;j++) {
      const dx = 24+j*17;
      if (tail>dx) spark(g,-dx,12*Math.sin(j*3.6+age*14),5-j,WHITE,0,1);
    }
    const grad=g.createRadialGradient(-6,-7,1,0,0,17);
    grad.addColorStop(0,WHITE);grad.addColorStop(.32,c);
    grad.addColorStop(.68,"#9533ff");grad.addColorStop(1,"#47148f");
    for (const [r,col] of [[19,INK],[16,WHITE],[14,grad]]) {
      g.beginPath();g.arc(0,0,r,0,TAU);g.fillStyle=col;g.fill();
    }
    spark(g,8,-11,8,WHITE,.22,.83);
  }
  function hist(g, age) {
    const rise = smooth((age-HIST.rise)/(HIST.active-HIST.rise));
    const fade = 1-smooth((age-HIST.end)/(HIST.duration-HIST.end));
    const w=HIST.width;
    g.globalAlpha*=fade;
    g.fillStyle="#ad0077";g.fillRect(0,-3,3*w,7);
    g.fillStyle=WHITE;g.fillRect(0,-4,3*w,3);
    for (let i=0;i<3;i++) {
      const x=w*i, h=HIST.heights[i]*rise;
      if (rise>0) {
        const fill=gradient(g,0,-h,0,0,[[0,"#fff7c7"],[.08,"#ff75ce"],[.32,"#fb24a6d9"],[1,"#7118dc93"]]);
        const bar=[[x,0],[x,-h],[x+w,-h],[x+w,0]];
        polygon(g,bar,fill,INK,5);
        stroke(g,bar,"#ffd6f6",2);
        polygon(g,[[x+4,-h+4],[x+15,-h+4],[x+9,0],[x+4,0]],"#fffbee88");
        for(let j=0;j<h-20;j+=28)
          stroke(g,[[x+w-6,-j-8],[x+w-(j%56?13:19),-j-8]],"#fce2ff",2);
        for(let j=0;j<3;j++){
          const u=x+w/2, v=-h+Math.min(h*.5,25+23*j);
          if(h>122)stroke(g,[[u-17,v+8],[u,v-3],[u+17,v+8]],j===0?WHITE:"#fff7ef74",4);
        }
        stroke(g,[[x+2,-h],[x+w-2,-h]],WHITE,6);
      }
      const lift=age*365;
      for(let j=0;j<4;j++) {
        const u=x+8+(w-16)*rand(71+i*5+j);
        spark(g,u,-h-((lift+j*12)%45),j%2?7:11,j%2?WHITE:GOLD,.32);
      }
    }
  }
  function columns(g, age) {
    const w=BINOMIAL.width, ready=age>=BINOMIAL.delay;
    const u=clamp(age/BINOMIAL.delay), p=clamp((age-BINOMIAL.delay)/.48);
    const alpha=1-smooth((p-.48)/.52);
    const palette=["#7a32e4","#d2188c","#fb4135","#d2188c","#7a32e4"];
    g.globalAlpha*=alpha;
    for(let i=0;i<5;i++) {
      const x=(i-2)*w, l=x-w/2, r=x+w/2, c=palette[i];
      const h=[238,334,412,334,238][i];
      if(!ready) {
        const z=gradient(g,0,0,0,-h,[[0,c+"d0"],[.27,c+"51"],[1,c+"00"]]);
        g.fillStyle=z;g.fillRect(l,-h,w,h);
        for(let j=0;j<2;j++) {
          const v=-68-((1-u)*70)-j*24;
          stroke(g,[[x-18,v-9],[x,v+1],[x+18,v-9]],WHITE,4);
        }
        stroke(g,[[l,-67],[l,0],[r,0],[r,-67]],INK,5);
        stroke(g,[[l,-67],[l,0],[r,0],[r,-67]],"#fff9c7",2);
        g.fillStyle=INK;g.fillRect(l,1,w,10);
        g.fillStyle=i===2?GOLD:WHITE;g.fillRect(l+2,3,(w-4)*u,5);
      } else {
        const height=h*(1+.06*Math.sin(Math.PI*p));
        const fill=gradient(g,0,-height,0,0,[[0,WHITE],[.05,c+"dd"],[.65,c+"a6"],[1,"#fffdea"]]);
        const rect=[[l+3,0],[l+3,-height],[r-3,-height],[r-3,0]];
        polygon(g,rect,fill,INK,5);stroke(g,rect,WHITE,2);
        g.fillStyle="#fff9";g.fillRect(l+9,-height+8,7,height-10);
        for(let j=0;j<7;j++){
          const z=90*i+j, dx=l+20+(w-40)*rand(z+42), yy=-(height-16)*((rand(z+4)+p*.94)%1);
          stroke(g,[[dx,yy],[dx,Math.max(-height+4, yy-54)]],"#fff8",3);
          spark(g,dx,yy,7+11*rand(z+14),j%2?WHITE:GOLD,.25,.72);
        }
        const count=[1,4,6,4,1][i];
        for(let j=0;j<count;j++) {
          const dx=x+(j-(count-1)/2)*20;
          die(g,dx,-height+36+((j%2)*20)+p*height*.6,15,.35+p+j,j+1);
        }
        spark(g,x,-6,38*(1-p),WHITE,0,2.0);
      }
    }
  }
  function integral(g, p) {
    const width = 820,
      maxH = 420,
      rise = smooth(p / 0.32),
      top = [];
    const Y = (t) => -maxH * rise * 4 * t * (1 - t);
    for (let i = 0; i <= 80; i++) top.push([(width * i) / 80, Y(i / 80)]);
    const fill = gradient(g, 0, -maxH * rise - 1, 0, 6, [
      [0, "#1ec2ff9c"],
      [0.44, "#51def744"],
      [0.84, "#159be961"],
      [1, "#23edf6b5"],
    ]);
    polygon(g, top, fill);
    g.save();
    g.beginPath();
    g.moveTo(0, 0);
    for (const [x, y] of top) g.lineTo(x, y);
    g.closePath();
    g.clip();
    for (let i = 0; i < 31; i++) {
      const t = i / 31,
        x = width * t,
        y = Y(t + 0.5 / 31),
        w = width / 31;
      const col = i % 2 ? "#25cbe728" : "#5af6ff24";
      g.fillStyle = col;
      g.fillRect(x, y, w, -y);
      stroke(
        g,
        [
          [x, -1],
          [x, y],
          [x + w - 1, y],
        ],
        i % 3 ? "#afffff68" : "#dbffffaf",
        1.6,
      );
      if (i % 3 === 0)
        stroke(
          g,
          [
            [x, 4],
            [x + 82, y + 22],
          ],
          "#e4ffff39",
          2,
        );
    }
    for (let i = 0; i < 7; i++)
      stroke(
        g,
        [
          [0, -52 * i],
          [width, -52 * i],
        ],
        "#a1f7ff40",
        1,
      );
    for (let i = 0; i < 25; i++) {
      const t = rand(i + 300),
        x = width * t,
        yy = Y(t) * rand(i + 258);
      spark(g, x, yy, 2 + 4 * rand(i + 322), i % 2 ? WHITE : ICE, 0.4);
    }
    g.restore();
    stroke(g, top, NAVY, 8);
    stroke(g, top, ICE, 5.5);
    stroke(g, top, WHITE, 2.5);
    stroke(
      g,
      [
        [0, 0],
        [width, 0],
      ],
      NAVY,
      7,
    );
    stroke(
      g,
      [
        [0, -1],
        [width, -1],
      ],
      ICE,
      4,
    );
    for (let i = 1; i <= 9; i++) {
      const t = i / 10,
        x = width * t,
        h = Y(t),
        r = i === 5 ? 9 : 4;
      spark(g, x, h, r * 1.8, i === 5 ? GOLD : ICE, 0.1);
      g.fillStyle = WHITE;
      g.beginPath();
      g.arc(x, h, r * 0.55, 0, TAU);
      g.fill();
    }
    const t = clamp(p / 0.72),
      hx = width * t,
      hy = Y(t);
    spark(g, hx, hy, 13, WHITE, 0.57);
  }
  function pip(g, x, y, r) {
    g.beginPath();
    g.ellipse(x, y, r, r * 0.91, -0.08, 0, TAU);
    g.fillStyle = INK;
    g.fill();
  }
  function die(g, x, y, r, spin, value) {
    g.save();
    g.translate(x, y);
    g.rotate(spin);
    const faces = [
      [
        [-0.72, -0.37],
        [0.13, -0.7],
        [0.85, -0.43],
        [0.05, -0.04],
      ],
      [
        [-0.72, -0.37],
        [0.05, -0.04],
        [0.05, 0.76],
        [-0.67, 0.38],
      ],
      [
        [0.05, -0.04],
        [0.85, -0.43],
        [0.74, 0.36],
        [0.05, 0.76],
      ],
    ];
    for (let i = 0; i < 3; i++)
      polygon(
        g,
        faces[i].map(([px, py]) => [px * r, py * r]),
        [WHITE, "#ffe2ec", "#f39acb"][i],
        INK,
        Math.max(1.25, r * 0.075),
      );
    pip(g, 0.05 * r, -0.37 * r, 0.1 * r);
    if (value % 2) pip(g, -0.32 * r, 0.14 * r, 0.08 * r);
    else {
      pip(g, -0.52 * r, -0.08 * r, 0.072 * r);
      pip(g, -0.13 * r, 0.37 * r, 0.073 * r);
    }
    pip(g, 0.25 * r, 0.32 * r, 0.075 * r);
    pip(g, 0.62 * r, -0.12 * r, 0.075 * r);
    if (value > 3) pip(g, 0.43 * r, 0.115 * r, 0.065 * r);
    g.restore();
  }
  function impact(g, p, k, shield) {
    const shock = smooth(p / 0.32),
      reach = (shield ? 56 : 76) * (0.38 + 0.64 * shock + 0.14 * p);
    const bright = shield ? ICE : GOLD,
      mid = shield ? "#2768e4" : impactColor(k, "#fd752a");
    if (shield) {
      g.save();
      g.scale(0.8, 1);
      crescent(g, 0, 0, reach * 0.86, reach * 1.03, -1.52, 1.44, 9, mid, INK);
      crescent(
        g,
        0,
        0,
        reach * 0.86 + 2,
        reach * 1.03,
        -1.54,
        1.38,
        3.7,
        WHITE,
      );
      const hex = Array.from({ length: 6 }, (_, i) => [
        Math.cos((i * Math.PI) / 3) * reach * 0.77,
        Math.sin((i * Math.PI) / 3) * reach * 0.77,
      ]);
      polygon(g, hex, "#26a4ff30", ICE, 2.6);
      g.restore();
    }
    for (let i = 0; i < (shield ? 9 : 15); i++) {
      const a = (i * TAU) / (shield ? 9 : 15) + rand(i + 200) * 0.23;
      const rad = reach * (0.52 + rand(i + 185) * 0.66),
        w = (0.045 + rand(i + 111) * 0.064) * (1 - 0.6 * p);
      const start = rad * (0.21 + p * 0.41);
      const cv = (r, off = 0) => [
        Math.cos(a + off) * r,
        Math.sin(a + off) * r * 0.87,
      ];
      polygon(
        g,
        [cv(start), cv(rad * 0.67, -w), cv(rad), cv(rad * 0.6, w * 0.7)],
        i % 4 === 0 ? WHITE : bright,
        i % 3 ? null : mid,
        1.4,
      );
    }
    if (!shield) {
      const pts = [];
      for (let i = 0; i < 24; i++) {
        const a = (TAU * i) / 24,
          r =
            reach *
            (i % 2 ? 0.16 + rand(i + 305) * 0.1 : 0.4 + rand(i + 199) * 0.31) *
            (1 - 0.42 * p);
        pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.83]);
      }
      polygon(g, pts, mid, INK, 2.0);
      polygon(
        g,
        pts.map(([x, y]) => [x * 0.8, y * 0.8]),
        bright,
      );
      polygon(
        g,
        pts.map(([x, y]) => [x * 0.42, y * 0.42]),
        WHITE,
      );
    }
    spark(g, 0, 0, reach * (shield ? 0.45 : 0.3), WHITE, 0.41);
  }
  function land(g, p) {
    for (const dir of [-1, 1]) {
      g.save();
      g.scale(dir, 1);
      for (let i = 0; i < 5; i++) {
        const u = (i + 1) / 5,
          x = 8 + u * (15 + 52 * p),
          y = -2 - (6 + 13 * p) * Math.sin(Math.PI * u);
        const s = (3 + 6 * (1 - u * 0.6)) * (1 - 0.45 * p);
        polygon(
          g,
          [
            [x - s * 1.6, y + 2],
            [x - s * 0.85, y - s * 0.45],
            [x - s * 0.42, y - s],
            [x + s * 0.36, y - s * 0.85],
            [x + s * 0.55, y - s * 0.35],
            [x + s * 1.45, y],
          ],
          "#f7eff0ca",
          "#746e91",
          0.85,
        );
      }
      for (let i = 0; i < 4; i++) {
        const x = 13 + i * 15 + 22 * p;
        polygon(
          g,
          [
            [x, -1 - (i % 2) * 3],
            [x + 12 + i * 2, -4 - i * 3],
            [x + 4, -1 - (i % 2) * 3],
          ],
          i % 2 ? "#e7f4ff" : "#8987a2",
        );
      }
      g.restore();
    }
  }
  window.drawFX = function drawFX(g, fx, phase) {
    if (!g || !fx || !Number.isFinite(phase)) return;
    const p = clamp(phase),
      kind = fx.kind;
    if (globalThis.MotionFX?.worldFX(g, fx) || globalThis.MotionFX?.contact(g, fx, p)) return;
    const timed = kind === "point" || kind === "hist" || kind === "columns";
    const early = kind === "land" ? 0.16 : 0.065,
      tail = 0.26;
    const opacity = timed || kind==="hit" || kind==="block" ? 1 : Math.min(
      0.22 + 0.78 * smooth(p / early),
      1 - smooth((p - (1 - tail)) / tail),
    );
    if (opacity <= 0) return;
    g.save();
    g.globalAlpha *= opacity;
    g.lineJoin = "round";
    g.lineCap = "round";
    g.translate(fx.x ?? 0, fx.y ?? 550);
    g.scale(fx.dir === -1 ? -1 : 1, 1);
    switch (kind) {
      case "reverse":
      case "upper":
        cutRibbon(g,p,kind==="upper",false);
        break;
      case "swing":
        cutRibbon(g,p,false,true);
        ruler(g,p,fx,true);
        break;
      case "square":
        square(g,p,fx);
        break;
      case "slash":
        slash(g, p);
        break;
      case "ruler":
        ruler(g, p, fx);
        break;
      case "arc":
        arc(g, p);
        break;
      case "dash":
        dash(g, p, fx);
        break;
      case "point":
        dataPoint(g,fx.age,fx.n);
        break;
      case "hist":
        hist(g,fx.age);
        break;
      case "integral":
        integral(g, p);
        break;
      case "columns":
        columns(g,fx.age);
        break;
      case "hit":
        if (fx.strength!=null) fracture(g,p,fx);
        g.globalAlpha*=1-smooth((p-.48)/.52);
        const scale=fx.point ? .70 : 1+(fx.strength||0)*.105;
        g.scale(scale,scale);
        impact(g, .13+.87*p, fx.k, false);
        break;
      case "block":
        g.globalAlpha*=1-smooth((p-.60)/.4);
        impact(g, .11+.89*p, fx.k, true);
        break;
      case "land":
        land(g, p);
        break;
    }
    g.restore();
  };
})();
