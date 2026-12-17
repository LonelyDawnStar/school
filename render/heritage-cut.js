// The movie, gallery and decoded-layer fallback all sample this same 60 Hz timeline.
(function(root) {
  'use strict';
  const cache = new Map();
  const paths = id => ['stage.webp','actor-0.webp','actor-1.webp','motifs.webp',...(id==='world-history'?['eras.webp']:[])];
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
    load:CutDirector.layerLoader(cache,paths,bind,(id,name) =>
      id==='theater' && name==='stage.webp' && typeof art!=='undefined' ? art.playhouse : null),
    unload:id=>cache.delete(id),count:192,fps:60});
  const subjects=['world-history','geography','politics','economics','theater'];
  // BEGIN ACTOR DATA
  const points={
    "world-history":[[306,77,140,473,363,3,507],[321,86,150,468,287,3,502],[328,80,151,465,229,6,509],[342,78,148,451,175,17,509],[317,86,137,270,175,3,497],[302,92,135,220,181,3,489],[330,98,161,464,156,3,496],[312,120,147,469,172,3,469],[261,147,119,474,193,3,426],[249,152,137,474,191,3,432],[258,155,125,477,198,3,422],[242,156,124,477,205,3,419]],
    "geography":[[222,96,182,426,396,9,509],[229,93,175,414,319,21,509],[239,92,171,395,243,42,509],[243,91,171,395,206,39,509],[246,91,168,148,200,24,509],[217,99,160,90,188,3,496],[280,94,177,138,142,65,509],[235,93,179,400,218,36,509],[239,131,171,443,221,3,482],[226,134,167,443,185,3,484],[189,130,174,440,182,3,493],[169,135,165,445,192,3,481]],
    "politics":[[250,82,154,402,424,13,509],[252,80,153,400,365,17,509],[251,79,146,402,309,15,509],[249,74,142,402,275,20,509],[219,72,139,405,232,5,509],[202,82,134,413,230,3,498],[285,110,152,425,329,3,481],[284,130,148,425,319,3,459],[270,152,138,432,291,3,430],[234,152,138,443,260,3,430],[213,150,140,440,262,3,433],[206,157,135,443,261,3,424]],
    "economics":[[253,70,131,183,474,39,509],[254,75,140,232,411,36,509],[243,73,135,263,276,35,509],[254,74,138,258,198,40,509],[255,74,135,179,187,11,509],[231,92,124,141,184,3,486],[271,91,165,152,170,34,509],[305,89,165,251,233,39,509],[357,98,184,451,278,25,509],[255,132,151,477,242,3,458],[223,134,144,476,245,3,452],[188,136,136,475,247,3,446]],
    "theater":[[329,77,129,470,311,3,503],[323,73,129,468,237,3,509],[298,80,124,430,206,3,499],[291,85,121,406,164,3,489],[308,74,131,252,152,3,508],[258,90,117,153,169,3,483],[273,92,123,426,112,3,490],[266,100,123,443,116,3,481],[229,129,106,475,113,3,453],[214,138,107,473,103,3,457],[185,144,105,475,82,3,476],[185,146,96,472,77,3,475]]
  };
  // END ACTOR DATA
  const cards=[
    {labels:['세계사','HISTORY','모래의 심판','JUDGEMENT OF SAND'],width:555,colors:['#301329','#ffce37','#ff654a','#fffdaa'],hair:['#20112c','#1a1026','#382044','#755982','#231634','#ffefdc']},
    {labels:['지리','GEOGRAPHY','대기 대순환','GLOBAL CIRCULATION'],width:555,extra:145,colors:['#041535','#47ffd1','#ec5faa','#ffefa1'],hair:['#123044','#081e32','#093956','#238b96','#11505d','#ffb5d3']},
    {labels:['정치','POLITICS','권력 이양','TRANSFER OF POWER'],width:462,colors:['#041929','#58ee91','#ffd263','#fff6c2'],hair:['#223247','#41394c','#877d95','#fffefa','#c8c2d1','#fbfaff']},
    {labels:['경제','ECONOMICS','경제 대호황','ECONOMIC BOOM'],width:555,extra:145,colors:['#081b32','#ffe645','#20e4cc','#fff190'],hair:['#191329','#14112c','#242242','#50516b','#161633','#ffc112']},
    {labels:['연극','THEATER','대단원','GRAND FINALE'],width:365,colors:['#260626','#ff536d','#ffba32','#fff3af'],hair:['#48182e','#3c1522','#742132','#e48450','#8b332f','#ffcf87']},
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
    g.save();g.globalAlpha=k===4?.75:k===5||k===6?.23:.54;
    const z=1.28+.15*end+.06*cos(t*.039);
    g.translate(640+125-225*ramp(45,190,f),366);g.rotate(tilt);g.scale(z,z);
    g.drawImage(s[0],-640,-360,1280,720);g.restore();
    const light=g.createRadialGradient(640,355,0,640,355,810);
    light.addColorStop(0,c+'9e');light.addColorStop(.54,dark+'12');light.addColorStop(1,dark+'ed');
    g.fillStyle=light;g.fillRect(0,0,1280,720);
    if(k===4){
      g.save();g.globalCompositeOperation='screen';
      for(let i=0;i<5;i++){
        g.save();g.translate(98+i*269,-52);g.rotate(.45*sin(t*.041+i*2.63));
        const l=g.createLinearGradient(0,0,0,890);
        l.addColorStop(0,'#fff6c2cf');l.addColorStop(1,'#ffbc5000');
        shape(g,l,-14,0,14,0,189,863,-189,863);g.restore();
      }
      g.restore();
    }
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
  const normal=[0,1,2,3,4,5,6,7,8,9,10,11];
  const sequences=[
    [0,1,2,3,4,5,4,3,7,8,9,10],normal,
    [0,1,2,3,4,5,4,3,7,8,9,11],normal,
    [0,1,2,3,6,7,8,9,10,11,10,11]
  ];
  // The measured eye line, weapon grip and lower crop, rather than the
  // outline's width, govern the close-up framing of each hand-drawn key.
  function upper(g,k,f,s){
    const n=k>4?0:k,[dark,c,d]=cards[k].colors;
    const beats=[45,54,61,68,75,82,89,93,97,101,107,114];
    const j=beats.findLastIndex(v=>v<=f);
    const i=sequences[n][j], [hx,hy,h,tx,ty,l,b]=points[subjects[n]][i];
    const prep=ramp(53,86,f),push=ramp(88,105,f),pass=ramp(106,127,f);
    let H=[249,280,270,253,222][n]+26*prep-17*push+38*pass;
    const headY=218-24*prep+65*push+sin(.09*f)*8+(n===4?54*push:0);
    const scale=Math.max(H/h,(750-headY)/(b-hy));
    let headX=510+82*ramp(45,70,f)-92*prep-67*push-380*pass;
    if((n===1||n===2)&&j>=6)headX=Math.min(headX,(hx-l-8)*scale);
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
  function climate(g,f,s) {
    const t=f-111, formation=ramp(110,147,f),fall=ramp(152,169,f);
    prop(g,s,5,1070,885-404*formation,786);
    prop(g,s,4,792,122+47*cos(.083*t),1100,-.15);
    prop(g,s,3,682,365+22*cos(.074*t),687*formation,t*.019);
    prop(g,s,2,47+264*formation,631-146*fall,778,.05*sin(.17*t));
    for(let j=0;j<8;j++){
      const a=t*.091+j*PI*.25;
      ring(g,673,361,267+j*36,71+j*17,-.38+.12*sin(a),j%2?'#5ffdf3a0':'#e7fcffad',2+j%4);
      star(g,662+cos(a)*(314+j*38),365+121*sin(a)-157*cos(a),25,'#fff8ef',a);
    }
    const x=1021-410*fall, y=122+244*fall;
    prop(g,s,f>160?1:0,x,y,337+552*fall,.41+.16*cos(.13*t));
  }
  function wolf(g,f,s){
    const t=f-111,launch=ramp(146,174,f),path=ramp(110,167,f);
    for(let i=0;i<28;i++){
      const x=(10012-38*t+i*111)%1830-250,y=87+(i*211)%568;
      shape(g,i%3?'#ffe08a90':'#80ffd7ab',x,y,x+380,y-8,x+257,y);
    }
    const run=[1,2,3,3,4,0];
    const i=t<8?0:t>44?5:run[Math.floor((t-8)/3)%6];
    const x=-180+1022*path-226*launch,y=421-54*launch-43*sin(t*PI/9)*(1-launch);
    flare(g,x-65,y,490,'#40ffaf');
    for(let j=0;j<6;j++)ring(g,x-37,y,420-j*26,93+16*j,.08*cos(t*.06+j),j%2?'#ecffed63':'#ffd349a1',4);
    prop(g,s,i,x,y,661+193*path+138*launch,-.2*launch);
    if(launch>0){
      for(let j=0;j<3;j++){
        const q=ramp(157+3*j,168+3*j,f),u=980-730*q+j*126;
        shape(g,'#ffdf95d7',u,749,u+499*q,-23,u+409*q,-23);
        shape(g,'#ffffea',u+13,713,u+463*q,-23,u+427*q,-23);
      }
    }
  }
  function boom(g,f,s){
    const t=f-111,r=ramp(111,146,f),rise=ramp(132,169,f);
    prop(g,s,2,258,1092-689*r,809);
    prop(g,s,2,1042,1022-614*r,794,0,-1);
    for(let i=0;i<12;i++){
      const h=-rise*(87+i*48+77*sin(i*2.65));
      g.fillStyle=i%2?'#11c7c496':'#ffeb60cf';g.fillRect(i*109,720,89,h);
    }
    g.save();g.translate(-1459*(1-r),615+410*(1-r));
    shape(g,'#ffef4a',0,24,332,-234,564,-142,1024,-487,920,-497,1220,-585,1136,-321,1094,-417,588,-54,349,-158,0,86);
    g.restore();
    prop(g,s,3,635,104+138*r,327,.11*sin(.4*t));
    prop(g,s,5,647,956-383*rise,568);
    for(let i=0;i<24;i++){
      const u=(t*4+2700-37*i)%110/110;
      const x=640+sin(197*i)*(166+539*u);
      const y=691-712*sin(PI*u);
      const angle=.48*sin(i*151+u*10);
      prop(g,s,i%2,x,y,83+7*(i%7),angle,.16+.84*Math.abs(cos(t*.21+i)));
    }
  }
  function finale(g,f,s){
    const v=ramp(111,143,f),t=f-111, u=ramp(139,169,f);
    for(const sign of [-1,1]){
      prop(g,s,3,640+sign*(881-416*v),390,631);
      prop(g,s,5,640+sign*431,78,196,.56*sign,-sign);
      prop(g,s,4,640+sign*369,-314+337*v,792,0,sign);
    }
    prop(g,s,2,640,921-507*v,489);
    for(const sign of [-1,1]){
      const x=640+sign*(692-514*v+61*u),y=355+sin(.144*t+sign)*49;
      const size=344+166*u;
      g.save();g.globalAlpha*=v;
      flare(g,x,y,302,'#ffb537');
      prop(g,s,sign<0?1:0,x,y,size,-sign*(.38-u*.49));
      g.restore();
    }
    for(let j=0;j<39;j++){
      const x=(j*331+26*sin(.19*t+j))%1280,y=(j*67+6*t)%830-48;
      g.save();g.translate(x,y);g.rotate(j+t*.081);
      g.fillStyle=j%3?'#fed457':'#ffa392';g.fillRect(-4,-8,8,5+9*Math.abs(sin(t*.21+j)));g.restore();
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
      if(k===0||k>4)history(g,k,f,s);
      else if(k===1)climate(g,f,s);
      else if(k===2)wolf(g,f,s);
      else if(k===3)boom(g,f,s);
      else finale(g,f,s);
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
    if(f<96)opening(g,k,f,()=>passage(g,k,f,images));
    else passage(g,k,f,images);
  }
})(globalThis);
