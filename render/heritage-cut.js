// The movie, gallery and decoded-layer fallback all sample this same 60 Hz timeline.
(function(root) {
  'use strict';
  const cache = new Map();
  const paths = () => ['stage.webp','poses-0.webp','poses-1.webp','finale.webp'];
  function bind(id, sheets) {
    if (sheets.length !== 4 || !sheets.every(s=>s.width && s.height)) throw Error('컷인 레이어 누락 '+id);
    cache.set(id,sheets);
  }
  function draw(g,id,f){
    const images=cache.get(id);
    if(!images || !Number.isInteger(f) || f<0 || f>=192)return false;
    g.save();
    try {scene(g,id,f,images)} finally {g.restore()}
    return true;
  }
  root.HeritageCut=Object.freeze({paths,bind,ready:id=>cache.has(id),draw,
    load:CutDirector.layerLoader(cache,paths,bind),unload:id=>cache.delete(id),count:192,fps:60});
  const subjects=['world-history','geography','politics','economics','theater'];
  const cards=[
    {labels:['세계사','HISTORY','문명의 여명','DAWN OF CIVILIZATION'],width:557, colors:['#16102f','#ffca25','#ff606f','#fff07d'],hair:['#20112c','#1a1026','#382044','#755982','#231634','#ffefdc']},
    {labels:['지리','GEOGRAPHY','하나의 지구','ONE EARTH'],width:557, colors:['#091c36','#47ffd1','#ff68a5','#ffefa1'],hair:['#123044','#081e32','#093956','#238b96','#11505d','#ffb5d3']},
    {labels:['정치','POLITICS','균형의 판결','THE VERDICT'],width:557, colors:['#061f20','#58ee91','#ffd263','#fff6c2'],hair:['#223247','#41394c','#877d95','#fffefa','#c8c2d1','#fbfaff']},
    {labels:['경제','ECONOMICS','황금 호황','GOLD RUSH'],width:475, colors:['#081b32','#ffde25','#20e4cc','#fff190'],hair:['#191329','#14112c','#242242','#50516b','#161633','#ffc112']},
    {labels:['연극','THEATER','마지막 커튼콜','CURTAIN CALL'],width:674, colors:['#260626','#ff4867','#ffba32','#fff3af'],hair:['#48182e','#3c1522','#742132','#e48450','#8b332f','#ffcf87']}
  ];
  const pi=Math.PI, {cos,sin}=Math;
  function ramp(a,b,f){const t=Math.max(0,Math.min(1,(f-a)/(b-a)));return t*t*(3-2*t)}
  function polygon(g,color,...p){
    g.beginPath();g.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.closePath();g.fillStyle=color;g.fill();
  }
  function glow(g,x,y,r,c){
    const beam=g.createRadialGradient(x,y,1,x,y,r);
    beam.addColorStop(0,'#ffffec');beam.addColorStop(.3,c+'b8');beam.addColorStop(1,c+'00');
    g.fillStyle=beam;g.fillRect(x-r,y-r,r*2,r*2);
  }
  function emblem(g,img,n,x,y,size,rot){
    g.save();g.translate(x,y);g.rotate(rot);
    g.drawImage(img,n*256,720,256,256,-size/2,-size/2,size,size);g.restore();
  }
  const opening=CutDirector.timeline({
    ccEye(g,k,u){
      const {hair,colors:[bg,c,d,h]}=cards[k],atlas=cache.get(subjects[k])[3];
      ShowtimeCut.eye(g,Math.min(2,k),u,{
        palette:['#130e28',...hair,k<2?'#ffe1ce':'#ffd1ad',d,c,h,'#fffcec'],
        emblem(ctx,v,pulse){emblem(ctx,atlas,3,0,0,165+pulse*15,-.24+.31*v)}
      });
    }
  },cards);
  // Scenes are sampled in absolute frames. Neither random state nor previous draws
  // are needed when audio sync skips a frame or the gallery seeks backwards.
  function world(g,k,f,c,d){
    const t=f-36;
    g.save();
    if(k===0){
      g.translate(884,201);g.rotate(.006*t);glow(g,0,0,148,c);
      for(let i=0;i<24;i++){
        g.rotate(pi/12);polygon(g,i%3?c+'84':'#fff4b9b3',-7,-90,0,-240-65*sin(.1*t+i),7,-90);
      }
    }else if(k===1){
      g.translate(920,310);g.rotate(-.34);g.strokeStyle=c+'b6';g.lineWidth=6;
      for(let i=0;i<6;i++){
        g.beginPath();g.ellipse(0,0,17+214*Math.abs(sin(t*.041+i*pi/6)),231,0,0,pi*2);g.stroke();
      }
      g.strokeStyle=d;g.beginPath();g.ellipse(0,0,284,62,-.25,0,pi*2);g.stroke();
    }else if(k===2){
      g.translate(784,219);g.rotate(.22*sin(t*.094)*(1-ramp(64,94,t)));
      for(const s of [1,-1]){
        g.save();g.scale(s,1);
        polygon(g,d,0,-10,262,-5,255,6,0,12);
        g.translate(215,0);
        polygon(g,'#fff3a4',0,0,-84,144,-76,144,0,15,76,144,84,144);
        g.beginPath();g.ellipse(0,144,88,38,0,0,pi);g.fillStyle=d;g.fill();g.restore();
      }
      glow(g,0,0,68,d);
    }else if(k===3){
      const z=ramp(38,112,f);g.translate(0,600);
      for(let i=0;i<12;i++){
        const h=-z*(42+i*37+56*sin(i*2));
        g.fillStyle=i%2?d+'9c':c+'a7';g.fillRect(360+i*72,h,54,-h);
      }
      g.translate(-1050+1050*z,390-390*z);
      polygon(g,'#fffcaa',174,-34,611,-257,733,-183,1052,-440,992,-453,1172,-532,1118,-353,1090,-409,741,-112,608,-189);
    }else{
      g.globalCompositeOperation='screen';
      for(let j=0;j<4;j++){
        const x=175+311*j;g.save();g.translate(x,-50);
        g.rotate(.66*sin(.046*t+j*2.8));
        const l=g.createLinearGradient(0,0,0,860);
        l.addColorStop(0,'#fff9b9fa');l.addColorStop(1,'#ffd78826');
        polygon(g,l,-12,0,12,0,194,919,-194,919);g.restore();
      }
    }
    g.restore();
  }
  function speed(g,f,color,strong){
    for(let j=0;j<38;j++){
      const x=1460-((f*(17+j%9*4)+j*331)%2180),y=8+(j*163)%702;
      if(!strong&&y>113&&y<572)continue;
      polygon(g,j%3?color+'b2':'#fff9e4ae',x,y,x+92+j%6*52,y-3,x+212+j%7*53,y-8);
    }
  }
  function flare(g,x,y,t,c,d){
    if(t<0||t>=17)return;
    const size=.35+1.04*ramp(-1,11,t);
    g.save();g.globalAlpha*=1-ramp(4,17,t);g.translate(x,y);g.scale(size,size);
    for(let i=0;i<21;i++){
      g.rotate(pi*2/21);const r=124+65*sin(i*15)+62*cos(i*9);
      polygon(g,i%3===0?d:c,0,10,16,-70,0,-r*1.6,-15,-68);
    }
    glow(g,0,0,176,'#fff7c1');g.restore();
  }
  const cue=[36,40,44,47,50,53,56,59,62,65,69,72,75,79,82,85,88,90,92,96,100,103,105,107,109,112,115,119,123,126,130,134];
  function actor(g,k,f,[bg,a,b,art]){
    const [night,c,d]=cards[k].colors;
    const run=ramp(36,66,f),leap=ramp(60,76,f),strike=ramp(78,84,f),rush=ramp(116,131,f);
    const jump=sin(pi*leap),finish=sin(pi*ramp(111,132,f));
    const x=180+258*run+99*leap+97*strike-122*ramp(84,112,f)+377*rush;
    const y=645-139*jump-114*finish-8*Math.abs(sin((f-36)*pi/7))*(1-leap);
    const z=1.64+.22*strike-.25*ramp(87,95,f)+.27*rush;
    const kick=[82,100,124].reduce((r,v)=>r+Math.max(0,1-Math.abs(v-f)/6),0);
    g.save();g.translate(10*kick*sin(3*f),7*kick*cos(2*f));
    const pan=ramp(36,134,f);
    g.drawImage(bg,-28-pan*196,-69+34*jump,1536,864);
    g.fillStyle=night+'65';g.fillRect(-20,-20,1320,760);
    world(g,k,f,c,d);
    speed(g,f,c,rush>0||f<61);glow(g,x,y-203,363,c);
    g.fillStyle=night+'95';g.beginPath();g.ellipse(x,645,217-jump*94,23,0,0,pi*2);g.fill();
    const i=cue.findLastIndex(t=>t<=f);
    const body=(n,X,Y)=>{
      const span=384*z;
      g.drawImage(n<16?a:b,n%4*384,((n%16)>>2)*384,384,384,X-span/2,Y-368*z,span,span);
    };
    if(f>=60&&f<=72||f>=117&&f<130){
      g.save();g.globalAlpha*=.24;body(i-1,x-96,y+13);g.restore();
    }
    body(i,x,y);
    for(const [n,time,X,Y] of [[1,82,x+247+22*(f-82),y-355],[2,100,x+249,570],[3,123,x+304,y-252]]){
      const age=f-time;
      if(age< -4||age>16)continue;
      const size=[0,324,381,450][n]*ramp(-5,2,age);
      g.save();g.globalAlpha*=1-ramp(7,15,age);
      flare(g,X,Y,age,c,d);
      const phase=Math.min(4,Math.floor((age+4)/3));
      g.drawImage(art,phase*256,976+(n-1)*256,256,256,X-size*.5,Y-size*(n===2?.73:.5),size,size);
      g.restore();
    }
    g.restore();
  }
  function finale(g,k,f,img){
    const [ink,c,d]=cards[k].colors,enter=ramp(128,139,f);
    const impact=1-ramp(135,144,f),t=f-128;
    g.save();
    if(enter<1){
      const x=1650*enter;
      polygon(g,c,-5,-5,x+42,-5,x-316,724,-5,724);
      g.beginPath();g.moveTo(-5,-5);g.lineTo(x,-5);g.lineTo(x-358,725);g.lineTo(-5,725);g.closePath();g.clip();
    }
    const w=1280*(1.02+.115*impact+.065*t/64);
    g.drawImage(img,0,0,1280,720,(1280-w)*.5,(1280-w)*.23,w,w*9/16);
    speed(g,f,d,false);
    const cut=ramp(136,147,f);
    g.save();g.translate(-1040*(1-cut)+t*.48,646);g.transform(1,-.056,-.15,1,0,0);
    const name=cards[k].labels[2];g.font='100px Pop';g.textAlign='left';g.textBaseline='alphabetic';g.lineJoin='round';
    const label=g.measureText(name).width;
    polygon(g,ink,-100,-104,label+89,-105,label+10,-59,label+126,-43,label+43,-20,label+64,16,-100,39);
    polygon(g,c,-120,37,label+94,9,label+44,23,-112,54);
    for(const [x,y,color,width] of [[55,9,c,14],[49,0,'#110d23',10]]){
      g.lineWidth=width;g.strokeStyle=color;g.strokeText(name,x,y);
    }
    const grad=g.createLinearGradient(0,-81,0,9);
    grad.addColorStop(0,'white');grad.addColorStop(.49,'#fffbe8');grad.addColorStop(.5,c);grad.addColorStop(1,d);
    g.fillStyle=grad;g.fillText(name,49,0);g.restore();
    if(f>=181){
      const e=ramp(181,191,f)*1690;
      polygon(g,c,1280-e,-5,1290,-5,1290,725,1630-e,725);
      polygon(g,'#0c0818',1320-e,-5,1290,-5,1290,725,1680-e,725);
    }
    g.restore();
  }
  function scene(g,id,f,images){
    const k=subjects.indexOf(id);
    if(f<43)opening(g,k,f,()=>{});
    if(f>=36&&f<139){
      g.save();
      if(f<43){
        const x=ramp(35,43,f)*1710;
        polygon(g,cards[k].colors[1],-2,-2,x+32,-2,x-329,724,-2,724);
        g.beginPath();g.moveTo(-3,-3);g.lineTo(x,-3);g.lineTo(x-361,724);g.lineTo(-3,724);g.closePath();g.clip();
      }
      actor(g,k,f,images);g.restore();
    }
    if(f>=128)finale(g,k,f,images[3]);
  }
})(globalThis);
