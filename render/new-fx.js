// NEW CLASS · all draw functions sample simulation time. Pausing or seeking
// must not create a new instance, roll an ultimate, advance a hit or play audio.
const NewFX=(()=>{
  "use strict";
  const {path,flower,letter,tennis,wing,sparkle}=NewIcons;
  const neon="#c9ff1a",sky="#46fff6",pink="#ff78b7",plum="#49209e",orange="#ff7d16";
  function pose(x,y,dir,fn) {
    g.save();g.translate(x,y);g.scale(dir,1);g.lineJoin="round";fn();g.restore();
  }
  function ring(x,y,w,h,c,lw=3){
    g.beginPath();g.ellipse(x,y,Math.max(1,w),Math.max(1,h),0,0,Math.PI*2);
    g.lineWidth=lw;g.strokeStyle=c;g.stroke();
  }
  const ribbonX=(x,w)=>clamp(x,w*.52,W-w*.52);
  const ribbonY=y=>Math.max(y,125);
  function phrase(first,n,y,t) {
    const msg=["I","play","tennis."].slice(first-1,n).join(" ");
    return {msg,w:Math.max(68,15*msg.length+31),y:y-267-t*24};
  }
  function ribbon(s,x,y,size,c,w) {
    g.save();g.translate(ribbonX(x,w),ribbonY(y));g.rotate(-.055);
    badge(-w/2,-size*.63,w,size*1.3,ink,10,2,c);
    say(s,0,1,size,c);g.restore();
  }
  function pixel(x,y,dir,sc,t,id,age) {
    const sending=id==="skill1"||id==="ultimate";
    const leap=sending?Math.sin(Math.PI*clamp(age/540)):0;
    const bob=lowMotion.matches?0:Math.sin(t*4.5);
    const dx=(-110+leap*42)*sc,dy=(-192-43*leap+6*bob)*sc;
    pose(clamp(x+dir*dx,42,W-42),y+dy,dir,()=>{
      g.scale(sc,sc);g.rotate(.06*bob+.12*leap);
      path("M-18 14 L-9 36 3 17 11 29 16 15Z",sky,2);
      path("M-14 -17 L-18 -37 -6 -31 3 -15Z",orange,3);
      path("M-28 -12 Q-27 -25 -8 -24 L14 -21 Q28 -19 28 -7 L27 9 Q25 21 8 22 L-14 20 Q-28 18 -28 3Z",paper,3.2);
      path("M-25 -13 Q-14 -17 -16 8 L-11 17 Q-28 19 -25 -13Z","#b1a8d8");
      path("M-9 -14 L18 -14 Q26 -14 25 -3 L24 8 Q23 15 11 14 L-8 13 Q-15 11 -14 1 Q-14 -10 -9 -14Z","#151632",2);
      path("M1 -7 H-5 V6 H1 M10 -7 H16 V6 H10",null,3.8,sky);
      circle(-25,1,6,orange,2);circle(-25,1,2,paper);
      if(sending)sparkle(31,2,5+9*leap,sky);
    });
  }
  function motes(x,y,n,u,c) {
    for(let k=0;k<n;k++) {
      const dx=Math.sin(11.7*k)*(50+k*3),dy=((k*39+210*u)%234);
      box(x+dx,y-dy,3+k%5,3+k%5,k%3?c:paper);
    }
  }
  function beam(a,u) {
    const w=98*clamp(u*13)*(1-u*.4);
    g.save();g.translate(a.x,ground);g.globalAlpha*=clamp(4-4*u);
    const shade=g.createLinearGradient(0,0,0,-320);
    shade.addColorStop(0,"#b4fffbdb");shade.addColorStop(1,"#1dafff11");
    box(-w,-320,w*2,322,shade);
    for(const d of [-1,1]) {
      poly([[d*w,0],[d*(w+16),-204],[d*w,-350],[d*(w-6),-104]],sky,2);
      box(d*(w-13),-310,4,303,paper);
    }
    for(let i=0;i<4;i++) ring(0,-((70*i+205*u)%290),w+6,12,paper,2);
    motes(0,0,18,u,sky);g.restore();
  }
  function mark(a) {
    const panel=a.kind==="panel",u=a.t;
    const x=a.x,y=ground;
    const w=panel?95:112,lit=panel?u>=.18:u>=.42;
    const c=panel?orange:sky;
    g.save();g.translate(x,y);
    g.globalAlpha*=clamp((a.life-u)*6)*clamp(u*14+.22);
    poly([[-w-6,3],[-w+19,-14],[w+5,-14],[w-14,5]],ink,3);
    poly([[-w,1],[-w+20,-10],[w,-10],[w-16,1]],lit?c:"#67689b");
    for(const d of [-1,1]) {
      const lift=21+Math.sin(u*14)*5;
      poly([[d*w,-lift-24],[d*(w-11),-lift-18],[d*w,-lift+1],[d*(w+11),-lift-18]],c,3);
      if(!panel) box(d*w,-276,2,252,"#91fff8a4");
    }
    if(panel) {
      badge(-31,-52,62,31,ink,10,2,c);say("IF",0,-35,23,c);
    } else {
      badge(-63,-394,126,35,ink,9,2,c);
      say("FOR  ×  3",0,-376,23,c);
      for (let i=0;i<3;i++) box(-45+i*31,-356,26,5,i<(a.index||0)?orange:sky);
    }
    g.restore();
  }
  function ball(a) {
    const {x,y,dir,t}=a;
    const fast=t>=.14;
    pose(x,ground-y,dir,()=>{
      for(let j=1;j<=7;j++){
        const old=NewClass.path(Math.max(0,t-j*.012));
        const x=old.dx-NewClass.path(t).dx;
        circle(x,y-old.y,13-j*1.25,j%2?"#eaff56b0":"#adff3890");
      }
      tennis(0,0,fast?1.22:1,t*20);
    });
    ribbon(fast?"FASTER":"FAST",x,ground-y-42,20,neon,fast?96:74);
  }
  function smash(a) {
    const u=clamp(a.t/.28),v=clamp((a.t-.28)/.4);
    const x=a.x,dir=a.dir;
    g.save();
    g.globalAlpha*=clamp(3-3*v);
    pose(a.origin,ground-190,dir,()=>{
      g.scale(1.1+.33*u,1.1+.33*u);
      for(let d of [-1,1]){
        g.save();g.scale(d,1);g.rotate(-.18+u*.3);wing(3.4);g.restore();
      }
    });
    ring(x,ground-3,138,16,ink,9);ring(x,ground-3,138,16,neon,5);
    if(!v){
      // The VS header sits over the sky. Bring the ball in below it.
      const start=a.guide?178:113;
      const by=start+u*u*(526-start),bx=x-(1-u)*110*dir;
      poly([[bx-24,by-4],[bx-dir*115,by-265],[bx+22,by]],neon,3);
      tennis(bx,by,2.4,u*8);sparkle(bx+29,by,15);
      for(let i=0;i<3;i++) ring(bx-dir*(i*17),by-i*55,42-i*5,9,paper,3);
    }else{
      ring(x,ground-12,143+120*v,20+33*v,neon,9-7*v);
      for(let i=-5;i<=5;i++) {
        const dx=(39+21*v)*i,dy=-(244+83*Math.cos(i*3))*(1-v*.48);
        poly([[x-19,ground-6],[x+dx,ground+dy],[x+25,ground]],i%2?neon:paper,2.6);
      }
    }
    g.restore();
  }
  function petals(a) {
    const u=clamp(a.t/.69),w=clamp(.39+u*4);
    pose(a.x,ground-115,a.dir,()=>{
      g.globalAlpha*=clamp((1-u)*3);
      for(let j=0;j<4;j++){
        g.save();g.translate(50,j*36-50);g.scale(w,1);
        g.rotate(-.16+Math.sin(j*3+u*7)*.19);
        path("M0 0 Q120 -90 268 -37 T565 -55 Q451 56 259 -16 Q129 -65 0 0",j%2?"#ffaee0c0":"#fffdfae8",2,pink);
        g.restore();
      }
      for(let j=0;j<35;j++){
        const r=(u*1.82+j*.147)%1;
        const x=60+r*542*w,y=Math.sin(j*19.63+u*10)*(42+r*96)-14;
        if(j%6===0)flower(x,y,.42+r*.32,8*u+j);
        else{
          g.save();g.translate(x,y);g.rotate(j+9*u);
          path("M-14 0 Q-6 -12 9 -4 L6 0 13 1 Q4 11 -14 0",j%2?"#ffe3ee":pink,1.6);
          g.restore();
        }
      }
    });
  }
  function reserved(x,y,half=30) {
    if (NewClass.hazards.some(a=>a.kind==="loop" && !a.cancelled &&
      Math.abs(a.x-x)<half+63 && Math.abs(ground-375-y)<46)) return true;
    return effects.some(e=>{
      if(e.fx==="letter" && e.id==="english") {
        // Include the tilted banner's edge, not just the letters inside it.
        const b=phrase(e.first,e.n,e.y,e.dur-e.ttl);
        return Math.abs(ribbonX(e.x,b.w)-x)<half+b.w/2+2 && Math.abs(ribbonY(b.y)-y)<52;
      }
      return (e.fx==="vowel" && Math.abs(clamp(e.x,135,W-135)+(e.n-3)*53-x)<half+23 &&
        Math.abs(e.y-271-y)<52) || (e.fx==="hologram" && Math.abs(e.x-x)<half+149 &&
        Math.abs(e.y-364-y)<43);
    });
  }
  function hazards(behind) {
    for(const a of NewClass.hazards) {
      if (mode==="end" && a.kind!=="smash" && a.kind!=="sakura") continue;
      if(behind) {
        if(a.kind==="sakura")petals(a);
        if(a.kind==="smash")smash(a);
        if(a.kind==="loop"&&!a.cancelled)mark(a);
      }else{
        if(a.kind==="ball")ball(a);
        if(a.kind==="panel")mark(a);
      }
    }
  }
  let layer;
  function hologram(e,t) {
    const k=e.copy,cel=MotionFighter.sheet(k,"ultimate"),r=Roster[k];
    if (!layer) {layer=document.createElement("canvas");layer.width=layer.height=394;}
    const h=layer.getContext("2d");
    h.clearRect(0,0,394,394);
    if(cel){
      const {image,entry}=cel;
      const frame=CCMotion.at(entry,t*1000);
      CCMotion.draw(h,image,entry,frame,197,373,e.dir,1,sky);
      h.save();h.globalCompositeOperation="source-atop";
      h.fillStyle="#03e9ff70";h.fillRect(0,0,394,394);
      h.fillStyle="#cdfffa99";
      for(let i=0;i<394;i+=6)h.fillRect(0,(i+t*120)%394,394,1.5);
      h.fillStyle="#ffffff88";h.fillRect(0,(t*540)%390,394,7);h.restore();
    }
    const x=e.x,y=e.y,alpha=clamp((e.dur-t)*5);
    g.save();g.globalAlpha*=alpha;
    ring(x,y-4,93,12,sky,4);
    poly([[x-74,y],[x-111,y-279],[x+111,y-279],[x+74,y]],"#19dffb35");
    motes(x,y,22,t,sky);
    g.save();g.globalAlpha*=.86;
    if(cel)g.drawImage(layer,x-197*SCALE,y-373*SCALE,394*SCALE,394*SCALE);
    if(cel && r.id==="biology")ScienceLife.drawCharge(g,r,t*1000,{x,y},e.dir,SCALE);
    g.restore();
    ribbon(r.name+"  ·  "+r.ultimate,x,y-364,21,sky,Math.max(192,25*(r.name.length+r.ultimate.length)+56));
    g.restore();
  }
  function normal(id,n,t,first,x,y,dir) {
    if(id==="english") {
      const b=phrase(first,n,y,t);
      ribbon(b.msg,x,b.y,28,neon,b.w);
    } else if(id==="japanese"){
      flower(x,y-254-t*21,1.1,t);letter(n-1,x,y-252-t*21,.73,paper);
    }
  }
  function paint(e,u) {
    const {fx,x,y,dir,n}=e,t=u*e.dur;
    if(fx==="hologram") return hologram(e,t);
    g.save();g.globalAlpha*=clamp((1-u)*4);
    if(fx==="letter")normal(e.id,n,t,e.first,x,y,dir);
    else if(fx==="pulse"||fx==="pop")beam(e,u);
    else if(fx==="stopMark")letter(5,x,y-224-15*u,.97,pink);
    else if(fx==="vowel"){
      letter(n-1,clamp(x,135,W-135)+(n-3)*53,y-260-12*Math.sin(n)-22*u,.92,paper);
    }else pose(x,y,dir,()=>{
      if(fx==="bounce") {
        ring(0,-3,17+62*u,7,neon,5);
        for(let j=-2;j<3;j++)sparkle(j*31*u,-50*u-8,8,neon);
      }else if(fx==="line") {
        g.translate(136,-134);
        const h=clamp(1-u*u);
        g.scale(1,h);
        poly([[0,-4],[320,-12],[391,-9],[401,0],[389,11],[176,12],[0,4]],pink,4);
        poly([[0,0],[393,-6],[384,3],[33,4]],paper);
        for(let j=0;j<5;j++)flower(60*j+33+90*u,Math.sin(j*47+u*4)*26,.36,u*5+j);
        sparkle(379,0,20);
      }else if(fx==="stop"){
        ring(137,-158,24+91*u,16+86*u,pink,8);
        for(let i=0;i<7;i++){
          const a=i*2*Math.PI/7+u*.9;
          flower(137+(54+42*u)*Math.cos(a),-158+(54+42*u)*Math.sin(a),.52,a);
        }
      }else if(fx==="flip"){
        g.translate(109,-148);g.rotate(-.9+u*3.85);
        path("M-128 49 C-178 -120 44 -210 129 -33 Q20 -143 -68 -73 Q-131 -18 -128 49Z",neon,4);
        path("M-127 25 Q-110 -113 30 -112 Q-115 -94 -127 25",paper);
        sparkle(90,-73,20);
      }
    });
    g.restore();
  }
  function hands(id,act,ms,x,y,dir,scale) {
    const n=Number(act.slice(-1));
    if(!act.startsWith("normal")) return;
    const age=ms-[100,128,180][n-1];
    if(age < -43 || age>159) return;
    const u=(age+43)/202;
    pose(x,y,dir,()=>{
      g.globalAlpha*=clamp(4-4*u);g.scale(scale,scale);
      if(id==="informatics") {
        const [dx,dy]=[[168,-244],[127,-241],[177,-192]][n-1];
        const w=n===3?99:54;
        g.translate(dx+32*u,dy);g.scale(dir,1);
        badge(-w/2,-12,w,42,orange,6,3);
        badge(-w/2,-21,w,42,sky,6,4);say(["0","1","ENTER"][n-1],0,2,n===3?23:31,ink);
      }else{
        const jp=id==="japanese";
        g.translate(58,-151);g.rotate((n===2?1:-1)*(.62-u*1.64));
        g.scale(1.1,.9);
        path("M40 -120 Q222 -51 93 125 Q170 -26 40 -120",jp?pink:neon,2.8);
        sparkle(131,-41+82*u,11);
      }
    });
  }
  const durations={english:{skill1:735,ultimate:680},japanese:{ultimate:690},informatics:{skill1:990,skill2:950,ultimate:840}};
  function gallery(k,act,ms,x,y,dir,sc,behind,guide=false) {
    const {id}=Roster[k],t=ms/1000,s=sc/SCALE;
    if (id==="english" && act==="skill1" && !behind && t>=.15) {
      const age=t-.15,{dx,y:height}=NewClass.path(age);
      ball({x:x+dx*dir*s,y:height*s+ground-y,dir,t:age});
    }else if (act==="ultimate"&&behind) {
      if(id==="english")smash({x:x+dir*405,origin:x,t,dir,guide});
      if(id==="japanese")petals({x,t,dir});
      // Fixed example for frame stepping. Never draw from the match RNG.
      if(id==="informatics")hologram({x:x+dir*219,y,dir,copy:subjectIndex("calculus"),dur:.84},t);
    }else if(!behind) {
      if(id==="informatics" && act==="skill1") {
        const a={x:x+dir*363,kind:"loop",t,life:.99,index:Math.floor(clamp((t-.22)/.6)*3)};
        mark(a);
        if(t>=.42)beam(a,(t-.42)%.2/.2);
      }
      if(id==="informatics" && act==="skill2" && t>.15)mark({kind:"panel",x:x+dir*175,t:t-.15,life:1});
      const cfg={english:{skill2:["flip",.165,.36]},japanese:{skill1:["line",.17,.37],skill2:["stop",.12,.31]}}[id]?.[act];
      if(cfg&&t>=cfg[1])paint({fx:cfg[0],dur:cfg[2],x,y,dir},clamp((t-cfg[1])/cfg[2]));
    }
  }
  return Object.freeze({hazards,reserved,paint,pixel,gallery,durations,hands});
})();
