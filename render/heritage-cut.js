// The movie, gallery and decoded-layer fallback all sample this same 60 Hz timeline.
(function(root) {
  'use strict';
  const cache = new Map();
  const paths = id => [id==='world-history'?'stage.webp':'scenes.webp','actor-0.webp','actor-1.webp',id==='economics'?'market.webp':'motifs.webp',...(id==='world-history'?['eras.webp']:[])];
  function bind(id, sheets) {
    if (sheets.length !== paths(id).length || !sheets.every(s=>s.width && s.height)) throw Error('컷인 레이어 누락 '+id);
    cache.set(id,sheets);
  }
  function draw(g,id,f,form=0){
    const images=cache.get(id);
    if(!images || !Number.isInteger(f) || f<0 || f>=192)return false;
    g.save();
    try {scene(g,id,f,images,form)} finally {g.restore()}
    return true;
  }
  root.HeritageCut=Object.freeze({paths,bind,ready:id=>cache.has(id),draw,
    load:CutDirector.layerLoader(cache,paths,bind),
    unload:id=>cache.delete(id),count:192,fps:60});
  const subjects=['world-history','geography','politics','economics','ethics'];
  // BEGIN ACTOR DATA
  const points={
    "world-history":[[306,77,140,473,363,3,507],[321,86,150,468,287,3,502],[328,80,151,465,229,6,509],[342,78,148,451,175,17,509],[317,86,137,270,175,3,497],[302,92,135,220,181,3,489],[330,98,161,464,156,3,496],[312,120,147,469,172,3,469],[261,147,119,474,193,3,426],[249,152,137,474,191,3,432],[258,155,125,477,198,3,422],[242,156,124,477,205,3,419]],
    "geography":[[222,96,182,426,396,9,509],[229,93,175,414,319,21,509],[239,92,171,395,243,42,509],[243,91,171,395,206,39,509],[246,91,168,148,200,24,509],[217,99,160,90,188,3,496],[280,94,177,138,142,65,509],[235,93,179,400,218,36,509],[239,131,171,443,221,3,482],[226,134,167,443,185,3,484],[189,130,174,440,182,3,493],[169,135,165,445,192,3,481]],
    "politics":[[250,82,154,402,424,13,509],[252,80,153,400,365,17,509],[251,79,146,402,309,15,509],[249,74,142,402,275,20,509],[219,72,139,405,232,5,509],[202,82,134,413,230,3,498],[285,110,152,425,329,3,481],[284,130,148,425,319,3,459],[270,152,138,432,291,3,430],[234,152,138,443,260,3,430],[213,150,140,440,262,3,433],[206,157,135,443,261,3,424]],
    "economics":[[253,70,131,183,474,39,509],[254,75,140,232,411,36,509],[243,73,135,263,276,35,509],[254,74,138,258,198,40,509],[255,74,135,179,187,11,509],[231,92,124,141,184,3,486],[271,91,165,152,170,34,509],[305,89,165,251,233,39,509],[357,98,184,451,278,25,509],[255,132,151,477,242,3,458],[223,134,144,476,245,3,452],[188,136,136,475,247,3,446]],
    "ethics":[[314,133,185,456,98,38,509],[311,129,194,53,148,23,509],[335,137,175,484,126,3,488],[356,136,178,20,222,3,497],[248,191,186,272,41,31,509],[280,170,166,491,140,3,463]]
  };
  // END ACTOR DATA
  const cards=[
    {labels:['세계사','HISTORY','모래의 심판','JUDGEMENT OF SAND'],width:555,colors:['#301329','#ffce37','#ff654a','#fffdaa'],hair:['#20112c','#1a1026','#382044','#755982','#231634','#ffefdc']},
    {labels:['지리','GEOGRAPHY','판게아','PANGAEA'],width:365,colors:['#041535','#47ffd1','#ec5faa','#ffefa1'],hair:['#123044','#081e32','#093956','#238b96','#11505d','#ffb5d3']},
    {labels:['정치','POLITICS','만장일치','UNANIMOUS VOTE'],width:462,colors:['#041929','#58ee91','#ffd263','#fff6c2'],hair:['#223247','#41394c','#877d95','#fffefa','#c8c2d1','#fbfaff']},
    {labels:['경제','ECONOMICS','총결산','FINAL SETTLEMENT'],width:365,colors:['#081b32','#ffe645','#20e4cc','#fff190'],hair:['#191329','#14112c','#242242','#50516b','#161633','#ffc112']},
    {labels:['윤리','ETHICS','화이부동','HARMONY IN DIFFERENCE'],width:459,colors:['#101639','#6fcfff','#ff765c','#fff29d'],hair:['#143559','#373f67','#c9c9ed','#fffefa','#eaf1ff','#fff8e5']},
    {labels:['세계사','HISTORY','군단의 진격','MARCH OF THE LEGION'],width:555,colors:['#2c091e','#ff5952','#fcac2d','#fff7b1']},
    {labels:['세계사','HISTORY','신기전','SINGIJEON'],width:365,colors:['#091633','#42dbff','#fc5848','#fff7cd']}
  ];
  const {PI,sin,cos}=Math, tau=2*PI;
  const clamp=t=>Math.min(1,Math.max(0,t));
  function ramp(a,b,f){const t=clamp((f-a)/(b-a));return t*t*(3-2*t)}
  function shape(g,c,...v){
    g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);
    g.closePath();g.fillStyle=c;g.fill();
  }
  function star(g,x,y,r,color,a=0){
    g.save();g.translate(x,y);g.rotate(a);
    shape(g,color,0,-r,r*.09,-r*.12,1.34*r,0,r*.09,r*.12,0,r,-r*.09,r*.12,-1.34*r,0,-r*.09,-r*.12);
    g.restore();
  }
  function flare(g,x,y,r,color){
    if(r<1)return;
    const l=g.createRadialGradient(x,y,0,x,y,r);
    l.addColorStop(0,'#fffff3');l.addColorStop(.22,color+'da');l.addColorStop(1,color+'00');
    g.fillStyle=l;g.fillRect(x-r,y-r,2*r,2*r);
  }
  function ring(g,x,y,r,h,a,color,w){
    g.beginPath();g.ellipse(x,y,r,h,a,0,tau);g.strokeStyle=color;g.lineWidth=w;g.stroke();
  }
  function prop(g,sheets,n,x,y,size,rot=0,sx=1){
    if(size<.5)return;
    g.save();g.translate(x,y);g.rotate(rot);g.scale(sx,1);
    const i=n%6;
    g.drawImage(sheets[n<6?3:4],512*(i%2),512*(i>>1),512,512,-size/2,-size/2,size,size);g.restore();
  }
  const emblem=[4,3,5,0,0,6,9];
  const opening=CutDirector.timeline({
    ccEye(g,k,t){
      const index=k>4?0:k, {colors:[bg,c,d,h]}=cards[k];
      ShowtimeCut.eye(g,Math.min(2,index),t,{
        palette:['#130e28',...cards[index].hair,index<2?'#ffe1ce':'#ffd1ad',d,c,h,'#fffcec'],
        emblem(ctx,v,pulse){prop(ctx,cache.get(subjects[index]),emblem[k],0,0,163+24*pulse,-.4+.49*v)}
      });
    }
  },cards);
  // World coordinates are derived only from the sampled frame. No particle
  // history is required to view the film out of order in the art room.
  function environment(g,k,f,s){
    const [dark,c,d]=cards[k].colors, t=f-45, end=ramp(106,136,f);
    const tilt=.018*sin(t*.036);
    g.fillStyle=dark;g.fillRect(0,0,1280,720);
    g.save();g.globalAlpha=k===5||k===6?.23:.54;
    const z=1.28+.15*end+.06*cos(t*.039);
    g.translate(640+125-225*ramp(45,190,f),366);g.rotate(tilt);g.scale(z,z);
    g.drawImage(s[0],-640,-360,1280,720);g.restore();
    const light=g.createRadialGradient(640,355,0,640,355,810);
    light.addColorStop(0,c+'9e');light.addColorStop(.54,dark+'12');light.addColorStop(1,dark+'ed');
    g.fillStyle=light;g.fillRect(0,0,1280,720);
    g.save();g.translate(636,343);
    for(let j=0;j<72;j++){
      g.rotate(tau/72);
      const r=460+142*cos(j*233+t*.075)-121*ramp(89,105,f);
      shape(g,j%3?c+'50':'#fffee894',r,0,863,-j%5,835,2+(j%6));
    }
    g.restore();
    for(let i=0;i<32;i++){
      const v=(i*39.13+3*t*(1+i%3))%1440;
      const x=v-70,y=32+(i*113)%668+26*cos(.044*f+i);
      star(g,x,y,(i%4+1)*(2+1.7*sin(.13*f+i)),i%2?'#fffce5':c,.32*i+t*.014);
    }
  }
  // The measured eye line, weapon grip and lower crop, rather than the
  // outline's width, govern the close-up framing of each hand-drawn key.
  function upper(g,k,f,s){
    const n=k>4?0:k,[dark,c,d]=cards[k].colors;
    const beats=[45,54,61,68,75,82,89,93,97,101,107,114];
    const j=beats.findLastIndex(v=>v<=f);
    const i=[0,1,2,3,4,5,4,3,7,8,9,10][j], [hx,hy,h,tx,ty,l,b]=points[subjects[n]][i];
    const prep=ramp(53,86,f),push=ramp(88,105,f),pass=ramp(106,127,f);
    let H=249+26*prep-17*push+38*pass;
    const headY=218-24*prep+65*push+sin(.09*f)*8;
    const scale=Math.max(H/h,(750-headY)/(b-hy));
    let headX=510+82*ramp(45,70,f)-92*prep-67*push-380*pass;
    const x=headX-hx*scale,y=headY-hy*scale,wx=x+tx*scale,wy=y+ty*scale;
    const force=ramp(55,100,f),kick=ramp(95,109,f);
    flare(g,headX+126,410,504,c);
    g.drawImage(s[1+(i>=6?1:0)],i%3*512,((i%6)/3|0)*512,512,512,x,y,512*scale,512*scale);
    if(f<54)return;
    g.save();
    g.globalAlpha*=force;
    const radius=46+44*force+201*kick;
    for(let a=0;a<3;a++){
      ring(g,wx,wy,radius*(.72+.25*a),radius*.27,.069*f+1.25*a,a?c:'#fffcdf',a+2);
    }
    flare(g,wx,wy,radius*1.35,c);
    star(g,wx,wy,radius*(.77+.16*cos(f*.44)),'#ffffdf',-f*.041);
    if(f>98){
      const x1=wx+(1410-wx)*ramp(98,117,f),h1=14+153*ramp(102,118,f);
      shape(g,c,wx,wy,x1,wy-h1,x1,wy+h1*.55);
      shape(g,'#fffce0',wx,wy,x1,wy-h1*.5,x1,wy+h1*.3);
    }
    g.restore();
  }
  function history(g,k,f,s){
    const t=f-111, r=ramp(111,139,f),hit=ramp(153,171,f);
    const [dark,c,d]=cards[k].colors;
    g.save();g.globalAlpha*=.65;
    prop(g,s,3,636,357,404+330*r,-1.2+t*.025);
    g.restore();
    if(k===0){
      prop(g,s,0,440,910-477*r,835);
      for(let j=0;j<3;j++){
        const arc=sin(.085*t+j);
        prop(g,s,10,1210+314*j-(680+288*j)*r+144*arc,697-126*r+33*arc,838+j*41,-.12*j,-1);
      }
      prop(g,s,11,40+827*r-215*hit,140+170*hit+42*sin(.16*t),313+420*hit,-.28+.35*r-.27*hit);
      star(g,690,295,101*hit,'#fff2ad',.035*t);
    }else if(k===5){
      prop(g,s,1,966,862-448*r,898);
      for(let i=0;i<7;i++){
        const u=ramp(110+i*3,148+i*3,f),bob=16*sin(t*.32+i);
        const x=-367+129*i+u*421+hit*148;
        prop(g,s,7,x-21,303+bob+Math.cos(.19*t+i)*13,167+i*11,-.16+.24*hit);
        prop(g,s,6,x,545+bob,299+i*22,.16*hit);
      }
      for(let i=0;i<5;i++){
        const a=clamp((f-156-i*2)/13);
        shape(g,i%2?d:'#fff5be',922,530,956+452*a,174+i*111,954+450*a,199+i*112);
      }
    }else{
      prop(g,s,2,380,820-407*r,812);
      prop(g,s,8,250,1000-456*r,421,.07*sin(f*1.4)*hit);
      for(let i=0;i<14;i++){
        const u=clamp((f-125-i*2.65)/30);
        if(!u||u===1)continue;
        const x=378+1212*u,y=488-318*sin(u*2.78)+(i%4-2)*67;
        g.save();g.translate(x,y);g.rotate(-.66*cos(2.78*u));
        shape(g,'#ffb126bb',-629,12,-37,-17,-37,27);
        prop(g,s,9,0,0,241+217*u,0);g.restore();
      }
    }
  }
  // CROSSROADS. Frame-addressable shots for both the movie and the gallery.
  // Each background sheet carries an establishing plate and the impact drawing.
  function plate(g,s,row,z=1,x=640,y=360){
    g.drawImage(s[0],0,row*720,1280,720,x-640*z,y-360*z,1280*z,720*z);
  }
  function pose(g,s,k,n,x,y,h,flip=1) {
    const [hx,hy,unit,tx,ty,,bottom]=points[subjects[k]][n];
    const z=Math.max(h/unit,(733-y)/(bottom-hy));
    g.save();g.translate(x,y);g.scale(z*flip,z);
    g.drawImage(s[n>=6?2:1],n%3*512,Math.floor(n%6/3)*512,512,512,-hx,-hy,512,512);
    g.restore();
    return [x+(tx-hx)*z*flip,y+(ty-hy)*z];
  }
  function light(g,x,y,r,c){
    g.save();g.globalCompositeOperation='screen';flare(g,x,y,r,c);g.restore();
  }
  function rays(g,x,y,f,n,color,reach=1){
    g.save();g.translate(x,y);
    for(let i=0;i<n;i++){
      g.rotate(tau/n);
      const r=reach*(390+174*cos(i*97+f*.23));
      shape(g,i%3?color:'#ffffdc9c',r,0,1410,3,1410,-9-(i%4)*5);
    }
    g.restore();
  }
  // A hand-driven armillary, a plunge through the globe, then a low angle
  // cross-section. Each plate moves as a rigid body along the fault normal.
  function fault(g,s,f){
    const t=f-45;
    if(f<97){
      const aim=ramp(50,77,f),drop=ramp(74,93,f),dive=ramp(83,98,f);
      plate(g,s,0,1.22+.15*aim,635-90*aim,336+55*aim);
      g.fillStyle='#09123d5c';g.fillRect(0,0,1280,720);
      const [wx,wy]=pose(g,s,1,Math.min(11,Math.floor(t/3.9)),354+176*aim,212-54*aim+143*drop,254+46*aim);
      const x=wx+(640-wx)*dive,y=(wy-135+87*drop)*(1-dive)+360*dive,r=56+97*aim+871*dive;
      light(g,x,y,r*1.6,'#47ffd1');
      prop(g,s,3,x,y,r*2.73,-.84+.039*t);
      for(let j=0;j<3;j++){
        const a=.043*t+j*PI/3;
        ring(g,x,y,r*1.16,r*(.26+.2*sin(.08*t)),a,j?'#baffdf':'#ff70b9',5);
        star(g,x+r*1.16*cos(a),y+r*1.16*sin(a),23,'#fffcef',a);
      }
      return;
    }
    const gap=ramp(97,129,f)*(1-ramp(134,147,f)),hit=ramp(143,147,f)*(1-ramp(147,175,f));
    const z=1.05+.18*gap-.035*ramp(147,183,f);
    // Follow the exposed seam to the RIGHT of the globe, including the
    // perspective of the camera. Keep the hand and the instrument on one slab.
    const center=640+gap*24,base=360+55*gap;
    const seam=y=>center+(223-.46*(y-base)/z)*z;
    // A moving cross-section behind the plates is revealed as they part.
    g.fillStyle='#552244';g.fillRect(0,0,1280,720);
    for(let j=0;j<20;j++){
      const y=(j*64+f*6)%1280-300;
      shape(g,['#9c3d4e','#fc8052','#ffc074','#d45059'][j%4],
        0,y-300,411,y,825,y+100,1280,y-182,1280,y-115,825,y+166,411,y+65,0,y-233);
    }
    for(let j=0;j<10;j++){
      const y=j*92-96;
      shape(g,'#ffed9d',seam(y)-4,y-22,seam(y+48)+18,y+48,seam(y+104),y+146,seam(y+66)-10,y+64);
    }
    for(const sign of [-1,1]){
      const gapX=sign*gap*117;
      g.save();g.translate(gapX+hit*9*sin(f*1.7),hit*10*cos(f*1.4));
      g.beginPath();g.moveTo(-100,-64);if(sign>0)g.moveTo(1590,-64);
      for(let j=0;j<=31;j++){
        const y=j*28-48;
        g.lineTo(seam(y)+13*sin(j*29)+6*cos(j*8),y);
      }
      g.lineTo(sign<0?-110:1650,819);g.closePath();g.clip();
      plate(g,s,1,z,center,base+9*sign*hit);
      g.restore();
    }
    const r=16+gap*91+hit*95;
    g.save();g.translate(seam(360),360);g.rotate(.43);g.scale(1,7);
    light(g,0,0,r,'#ff8234');g.restore();
    for(let i=0;i<54;i++){
      const u=((i*31+f*1.34)%75)/75,sg=i%2?1:-1;
      const v=(i%6+1)*(1.5+u*2.9),y=783-899*u;
      const x=seam(y)+sg*(22+(760*u*u+36*sin(i))*Math.abs(cos(49*i)));
      g.save();g.translate(x,y);g.rotate(i+.05*f);
      shape(g,'#261636',-v,-v*.63,v,-v,v*.57,v,-v*.92,v*.45);
      shape(g,i%3?'#ed7d77':'#ffa757',-v,-v*.63,v,-v,v*.23,-v*.28,-v*.92,v*.45);
      g.restore();
    }
    if(f>=145){
      const u=ramp(144,169,f);
      ring(g,seam(423),423,15+1070*u,5+190*u,-.13,'#fffdd6',15*(1-u)+1);
      rays(g,seam(365),365,f,58,'#ffb784a0',1.74-.75*hit);
    }
  }

  // The vote. The camera comes to a complete stop when the wolves arrive.
  // Unlit ballots are concealed by their own hinged covers until their cue.
  function assembly(g,s,f){
    const t=f-45;
    if(f<84){
      const glide=ramp(44,78,f);
      plate(g,s,0,1.18,660,380);
      g.fillStyle='#021421a8';g.fillRect(0,0,1280,720);
      const [wx,wy]=pose(g,s,2,Math.min(11,Math.floor(t/3.4)),272+274*glide,164+22*glide,256);
      light(g,wx,wy,120,'#efb138');
      for(const sign of [-1,1]){
        const u=ramp(53,84,f),x=640+sign*(935-564*u);
        prop(g,s,[1,2,3,4,0][Math.floor(t/3)%5],x,573-44*sin(t*.42),364+391*u,.08*sign,-sign);
      }
      return;
    }
    const slam=ramp(150,156,f),beat=slam*(1-ramp(156,172,f));
    const settle=1-ramp(84,101,f);
    g.save();g.translate(640,360+beat*10*cos(f*1.7));g.scale(1+.16*settle+.044*beat,1+.16*settle+.044*beat);g.translate(-640,-360);
    plate(g,s,1);
    const shadow=.19+.28*settle-.17*slam;
    for(const sign of [-1,1]){
      const nod=(1-ramp(84,106,f))*.159+.017*sin(f*.14)+.045*beat;
      g.save();g.translate(640,0);g.scale(-sign,1);g.translate(-640,0);
      g.fillStyle='#061714';
      g.beginPath();g.moveTo(59,208);g.lineTo(177,76);g.lineTo(312,251);g.lineTo(259,324);g.lineTo(74,352);g.fill();
      g.translate(115,329);g.rotate(nod);g.translate(-115,-329);
      g.beginPath();g.moveTo(22,239);g.lineTo(208,66);g.lineTo(307,272);g.lineTo(212,391);g.lineTo(36,357);g.closePath();g.clip();
      if(sign>0){g.translate(1280,0);g.scale(-1,1)}
      plate(g,s,1);g.restore();
    }
    // Lift the gloved hand, cuff and lantern together. The elbow remains
    // planted. The base returns to the table on the sound of the fifth vote.
    const rise=ramp(117,149,f)*(1-slam);
    if(rise){
      g.save();
      g.fillStyle='#292021';g.fillRect(577,354,100,158);
      g.translate(421,377);g.rotate(-rise*.182);g.translate(-421,-377);
      g.beginPath();g.moveTo(410,315);g.lineTo(615,257);g.lineTo(715,362);
      g.lineTo(683,528);g.lineTo(565,528);g.lineTo(553,417);g.lineTo(409,406);g.clip();
      plate(g,s,1);
      g.restore();
    }
    // Moonlight washes across the two muzzles before the votes glow.
    g.fillStyle='rgba(0,11,23,'+shadow+')';g.fillRect(0,0,1280,720);
    for(const sign of [-1,1]){
      const q=ramp(85,101,f);
      light(g,640+sign*413,213+17*(1-q),5+11*q,'#f1da78');
    }
    for(const [i,[x,y]] of [[185,656],[420,688],[640,711],[859,688],[1090,656]].entries()){
      const v=ramp(98+i*8,103+i*8,f);
      g.save();g.translate(x,y);g.transform(1,0,(640-x)*.00028,1,0,0);
      const h=81*v+7;
      if(v<1){
        const mask=g.createLinearGradient(0,-94,0,4);
        mask.addColorStop(0,'#311c15');mask.addColorStop(1,'#553223');
        shape(g,mask,-27,-93,27,-93,26,0,-28,0);
      }
      shape(g,'#241328',-27,-h-6,25,-h-6,33,14,-29,14);
      shape(g,'#a9600e',-20,-h,16,-h,25,8,-22,8);
      shape(g,'#ffd254',-20,-h,14,-h,14,5,-20,8);
      if(v>0){
        light(g,0,-h/2,v*88,'#ffac13');
        star(g,-2,-h*.52,13*v,'#fffbe3');
      }
      g.restore();
    }
    const lamp=470-40*rise;
    light(g,628+11*rise,lamp,96+14*cos(.48*t)+299*beat,'#ffac26');
    for(let j=0;j<24;j++){
      const u=((j*59+f)%81)/81;
      star(g,639+sin(j*29+u*3)*(53+u*219),lamp-u*490,5*(1-u),'#fff4a0',u*2);
    }
    if(f>=153){
      const v=ramp(152,158,f),z=1+2.8*(1-v);
      g.save();g.translate(640,536);g.scale(z,z*.58);
      for(let i=0;i<3;i++)ring(g,0,0,131+i*12,131+i*12,0,'#ffdb68',i===1?9:3);
      g.fillStyle='#241c23e6';g.beginPath();g.arc(0,0,129,0,tau);g.fill();
      g.font='92px Pop';g.textBaseline='middle';g.textAlign='center';g.fillStyle='#fff2ae';g.fillText('가결',0,8);
      g.restore();
      const u=ramp(155,181,f);ring(g,640,536,124+988*u,52+278*u,0,'#ffdd7b',13-12*u);
    }
    g.restore();
  }

  // Low tracking shot. The receipt has a curved centre line and perspective
  // depth. Each barcode stripe is projected from its own distance down the roll.
  function receipt(g,s,f){
    const t=f-45;
    if(f<82){
      plate(g,s,0,1.4,588-3*t,380);
      const u=ramp(45,76,f);
      const [x,y]=pose(g,s,3,Math.min(11,Math.floor(t/3.18)),372+103*u,184+46*u,270);
      light(g,x,y,54+99*u,'#ffd849');
      for(let i=0;i<4;i++){
        const v=ramp(48+6*i,54+6*i,f);
        prop(g,s,i%2,1260-172*i-70*v,894-704*v,180*v,.32*sin(i+t*.21),.16+.84*Math.abs(cos(.16*t+i)));
      }
      // Readout snapped to the wrist. The register keys click in time.
      if(t>=3&&t<=32){
        g.save();g.translate(1006,451);g.rotate(-.081);
        g.fillStyle='#07122a';g.fillRect(-208,-62,416,124);
        g.lineWidth=7;g.strokeStyle='#ffe137';g.strokeRect(-202,-56,404,112);
        g.font='82px ImpactCC';g.textAlign='center';g.textBaseline='middle';
        g.fillStyle='#88ffd2';g.fillText(['000,005','000,050','000,500','005,000','050,000','500,000'][Math.floor((t-3)/5)],0,4);
        g.restore();
      }
      const pull=ramp(74,84,f);
      prop(g,s,4,x+(640-x)*pull,y+(390-y)*pull,1890*pull,-.38*pull);
      return;
    }
    if(f<126){
      const u=ramp(82,127,f);
      plate(g,s,0,1.14+.38*u,656+83*sin(t*.144),316);
      for(let j=0;j<12;j++){
        const v=((f*1.66+j*17)%102)/102,sign=j%2?1:-1;
        prop(g,s,2,640+sign*(152+660*v),403-112*v,113+904*v,sign*.12*(1-v),sign);
      }
      function road(z){
        return [640+400*z*sin(4.7*z-t*.137),308+482*z*z,19+686*z*z];
      }
      for(let j=0;j<102;j++){
        const a=j/96,b=(j+1.08)/96;
        const [x,y,w]=road(a),[p,q,v]=road(b);
        const bar=(j-Math.floor(t*2.8)+999)%13;
        shape(g,'#fffbee',x-w,y,x+w,y,p+v,q,p-v,q);
        if(bar<9&&bar!==1&&bar!==5){
          shape(g,'#111326',x-.9*w,y,x+.9*w,y,p+.9*v,q,p-.9*v,q);
        }
      }
      for(let i=0;i<7;i++){
        const z=((f*1.98+i*9)%63)/63,[x,y,w]=road(z);
        prop(g,s,i%2,x+w*(i%2?-1:1),y-155*z,302*z,-z,.12+.88*Math.abs(sin(i+f*.18)));
      }
      if(f>=99){
        // Crouch, leap off the receipt and tuck on approach to the lens.
        const jump=ramp(99,126,f),i=Math.min(5,Math.floor((f-99)/4.5));
        const w=185+557*jump;
        g.save();g.translate(696+107*jump,269-95*sin(PI*jump)+85*jump);
        g.scale(-1,1);
        g.drawImage(s[3],512*(i%2),1536+512*Math.floor(i/2),512,512,-w/2,-w/2,w,w);g.restore();
      }
      rays(g,640,334,f,56,'#fff967be',1.28);
      return;
    }
    const fall=ramp(125,154,f),kick=fall*(1-ramp(154,178,f));
    g.save();g.translate(640+kick*9*sin(2*f),360+kick*13*cos(f));
    g.scale(1.06+.19*kick,1.06+.19*kick);g.translate(-640,-360);
    plate(g,s,1,1.55-.55*fall,314+326*fall,457-97*fall);
    for(let j=0;j<15;j++){
      const u=(f-125+j*3)%37/37;
      const x=92+77*j+100*cos(j*6);
      shape(g,j%2?'#fffbdacc':'#ffdc27df',x,717*u,x+18,717*u-23,x+331,-108+717*u);
    }
    rays(g,542,388,f,63,'#2117367b',1.35);
    g.restore();
    if(f>=151){
      const z=1+1.52*(1-ramp(151,155,f))+.13*kick;
      g.save();g.translate(418,479);g.rotate(-.19);g.scale(z,z);
      g.strokeStyle='#391728';g.lineWidth=17;g.strokeRect(-182,-61,364,122);
      g.fillStyle='#e83432';g.fillRect(-180,-60,360,120);
      g.lineWidth=4;g.strokeStyle='#fffbdc';g.strokeRect(-170,-50,340,100);
      g.font='89px Pop';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fffbdc';g.fillText('총결산',0,8);
      g.restore();
      for(let i=0;i<12;i++){
        const a=i*tau/12,b=ramp(154,189,f),r=124+731*b;
        prop(g,s,i%2,420+r*cos(a),449+r*sin(a)-84*sin(b*PI),99+87*b,a,.08+.92*Math.abs(cos(.23*f+i)));
      }
    }
  }

  // Opposite shores. The lake reflects the city under the mountains, then the
  // two batons join their wakes. Runner, reflection and stones share one foot line.
  function accord(g,s,f){
    const t=f-45,foot=472;
    if(f<100){
      const u=ramp(45,101,f);
      plate(g,s,0,1.14,720-160*u,343);
      g.save();g.globalAlpha=.57;
      for(let j=0;j<248;j+=4){
        const d=4*sin(.15*j+.18*f)+.06*j*sin(.26*f+.31*j);
        g.drawImage(s[0],0,389-j,1280,4,d+2+124*u-164,foot+j,1440,4);
      }
      g.restore();
      const walk=t/9,x=182+t*16,step=(t%9)/9;
      const n=[0,1,2,3,0,4,2,5][Math.floor(t/2.25)%8];
      for(let i=0;i<9;i++){
        const v=ramp(-6+i*9,i*9+2,t);
        const px=214+i*144;
        if(v>0){
          prop(g,s,4,px,foot+20+36*(1-v),138*v);
          ring(g,px,foot+9,26+167*(1-v),6+13*v,0,'#fffecf',4);
        }
      }
      for(let i=0;i<2;i++){
        g.save();g.translate(x,foot);g.scale(1,i?-.73:1);
        g.globalAlpha=i?.62:1;
        const w=[318,294,300,320,291,322][n];
        g.drawImage(s[2],n%3*512,Math.floor(n/3)*512,512,512,-w*.5,-w+4-21*sin(PI*step),w,w);
        g.restore();
      }
      const splash=1.2*step;
      prop(g,s,5,183+144*Math.floor(walk),foot-34,116*sin(PI*step)+8,-.12+splash*.16);
      for(let i=0;i<4;i++)ring(g,x-50-i*89,foot+5,49+54*step+23*i,8+8*step,0,'#fcffdd9f',3);
    }else if(f<142){
      const v=ramp(100,141,f),n=[0,1,2,3,4,5][[100,106,113,119,125,133].findLastIndex(a=>a<=f)];
      plate(g,s,0,1.47,547,304);
      g.fillStyle='#1d13464f';g.fillRect(0,0,1280,720);
      prop(g,s,3,990-551*v,438,809,.4+t*.039);
      prop(g,s,2,276+474*v,550,910,-.12*t);
      const [x,y]=pose(g,s,4,n,580+149*v,238+32*sin(v*tau),285,1);
      light(g,x,y,108+50*sin(t*.3),n===4?'#ff654a':'#44aaff');
      star(g,x,y,110,'#ffffdb',t*.2);
      rays(g,630,373,f,53,'#eafcffa4',1.57);
    }else{
      const hit=ramp(142,160,f),surge=hit*(1-ramp(160,182,f));
      plate(g,s,1,1.03+.17*surge,641-72*surge,360+7*sin(f)*surge);
      for(const sign of [-1,1]){
        const a=(f-142)*.051+sign*PI*.5;
        const r=576-412*hit;
        const x=640+r*cos(a),y=380+r*sin(a);
        light(g,x,y,108+94*surge,sign===1?'#00a8ff':'#ff452e');
      }
      if(f>=157){
        const v=ramp(157,191,f);
        ring(g,640,423,16+1066*v,10+471*v,-.14,'#fff7de',22*(1-v)+1);
        const z=(1-ramp(165,185,f))*ramp(156,164,f);
        light(g,640,413,284*z,'#ffbe6a');
        prop(g,s,0,640,413,307*z,.034*t);
      }
    }
    for(let j=0;j<18;j++){
      const v=(j*47+t*2.42)%164/164;
      prop(g,s,1,1376-1510*v,((j*133+362*v)%801)-56,16+(j%5)*11,j+.1*t,.3+.7*Math.abs(sin(t*.062+j)));
    }
  }
  const directors=[null,fault,assembly,receipt,accord];
  function crossroads(g,k,f,s){
    g.fillStyle=cards[k].colors[0];g.fillRect(0,0,1280,720);
    directors[k](g,s,f);
    const close=ramp(181,194,f);
    if(close){
      const [dark,ink]=cards[k].colors;
      for(const sign of [-1,1]){
        g.save();g.translate(640,360);g.scale(sign,sign);
        for(const [color,d]of [[ink,0],[dark,22]]){
          const x=941-861*close+d;
          shape(g,color,x-209,401,x+125,-401,1372,-401,1372,401);
        }
        g.restore();
      }
    }
  }
  function passage(g,k,f,s){
    const [night,c,d]=cards[k].colors;
    environment(g,k,f,s);
    if(f<121)upper(g,k,f,s);
    if(f>=111){
      g.save();
      // From the point of contact the iris opens over the subject's own set.
      if(f<121){
        const r=14+1400*ramp(110,121,f);
        g.beginPath();g.arc(896,332,r,0,tau);g.clip();environment(g,k,f,s);
      }
      const beat=ramp(157,168,f)*(1-ramp(169,182,f)),t=f-168;
      const scale=1+beat*.092;
      g.translate(640+beat*6*sin(t*1.72),360+beat*6*cos(t*1.378));
      g.scale(scale,scale);g.translate(-640,-360);
      history(g,k,f,s);
      g.restore();
      if(f<124)ring(g,896,332,14+1400*ramp(110,121,f),14+1400*ramp(110,121,f),0,c,22);
      const u=ramp(182,194,f);
      if(u)for(const sign of [1,-1]){
        g.save();g.translate(640,360);g.scale(sign,sign);
        shape(g,c,-942,-400,-788+787*u,-400,-519+787*u,400,-942,400);
        shape(g,night,-942,-400,-836+787*u,-400,-567+787*u,400,-942,400);g.restore();
      }
    }
  }
  function scene(g,id,f,images,form){
    const k=id==='world-history' && (form===1||form===2)?form+4:subjects.indexOf(id);
    const play=k>0&&k<=4?crossroads:passage;
    if(f<96)opening(g,k,f,()=>play(g,k,f,images));
    else play(g,k,f,images);
  }
})(globalThis);
