// Draw-only impact and HUD. All effects share one clock with simulation or
// the existing camera. Never delay gameplay with a timer or a CSS animation.
const Feedback=(()=>{
  "use strict";
  const still=()=>lowMotion.matches;
  function health(p){
    if(p.lagHP-p.hp>6 && p.hp>0){
      const x=146+429*p.hp/1000;
      poly([[x-2,47],[x+1,47],[x-9,78],[x-12,78]],paper);
    }
    if(p.hp<=0||p.hp>250)return;
    // Stripe the surviving segment and leave its 1P/2P colour intact.
    const end=146+429*p.hp/1000;
    const alpha=still()?.76:.67+.23*Math.sin(world*5);
    g.save();
    poly([[146,47],[end,47],[end-10,78],[136,78]],null);
    g.clip();g.globalAlpha*=alpha;
    for(let x=129;x<end+12;x+=18)
      poly([[x,47],[x+7,47],[x-3,78],[x-10,78]],"#6a082cb0");
    g.restore();
    g.save();g.globalAlpha*=alpha;
    poly([[146,47],[575,47],[565,78],[136,78]],null,3,"#ff304c");
    g.restore();
    // Keep alert and HP value independent even when only a pixel is left.
    poly([[397,16],[412,40],[382,40]],yellow,2);
    poly([[394,23],[400,23],[399,31],[395,31]],ink);
    circle(397,35,2,ink);
  }
  function ready(p,j,locked){
    const left=p.flashReady?.[j]||0;
    if(locked || left<=0 || p.cd[j]>0)return;
    // Keep both simultaneous charge flashes within the skill plates.
    // Chemistry's two buttons recover at the same instant, below the feet.
    const u=clamp(1-left/.34);
    g.save();
    g.globalAlpha*=still()?.85:clamp((1-u)*1.7);
    badge(-50,-40,103,87,null,10,5,yellow);
    if(!still()){
      badge(-46,-37,96,68,null,10,0);
      g.clip();
      const x=-83+167*u;
      poly([[x,-37],[x+19,-37],[x-7,31],[x-26,31]],"#fffbd16b");
    }
    g.restore();
  }
  function glow(){
    const u=still()?.6:.5+.5*Math.cos(world*4);
    const gradient=g.createRadialGradient(0,0,54,0,0,80);
    gradient.addColorStop(0,"#ff8b10");gradient.addColorStop(.54,"#ffdc167a");gradient.addColorStop(1,"#ffd20e00");
    g.save();
    g.globalAlpha*=.64+.36*u;
    circle(0,0,80,gradient);
    circle(0,0,69+6*u,"transparent",2.5,"#fff7a9");
    g.restore();
  }
  // Persistent mechanics are painted in the arena's coordinates. Contact
  // sheets can expire early, but a trap or climate boundary must not vanish.
  function fields(){
    if(mode==="end"||mode==="intro")return;
    const t=still()?0:world;
    for(const field of HeritageCombat.zones||[]){
      const {x,radius:r,left,duration,kind,owner}=field;
      const ice=kind==="ice", c=ice?"#9bf9ff":"#ff98c1", s=colors[owner];
      const k=players[owner].k, glyph=art["skill"+k+"_"+(ice?0:1)];
      g.save();g.translate(x,ground);
      g.globalAlpha*=clamp(left/.15);
      const rad=ice?14:22;
      g.beginPath();g.ellipse(0,0,r,rad,0,0,Math.PI*2);
      g.fillStyle=ice?"#38caff98":"#0a384499";g.fill();
      g.strokeStyle=ink;g.lineWidth=6;g.stroke();
      g.strokeStyle=c;g.lineWidth=3;g.stroke();
      if(ice){
        // The edge marks the exact start and end of the slide.
        for(const dir of [-1,1]){
          g.save();g.scale(dir,1);
          for(let i=0;i<6;i++){
            const dx=r*(.13+.14*i),dy=-2-3*Math.sin(i*3.1+t*4);
            poly([[dx-10,dy-4],[dx+17,dy-4],[dx+4,dy+2],[dx-21,dy+2]],"#d5fcff92");
          }
          g.drawImage(glyph,r-45,-44,49,49);g.restore();
        }
      }else{
        for(let j=0;j<4;j++){
          const u=(.57*t+j*.25)%1,w=r*(.45+u*.53),h=158*u;
          g.beginPath();g.ellipse(0,-h,w,17,-.16,u*11,u*11+4.95);
          g.strokeStyle=j%2?"#85ffe3b0":"#ffb7dca6";g.lineWidth=5*(1-u)+2;g.stroke();
        }
        g.drawImage(glyph,-62,-136,124,124);
      }
      const width=Math.min(88,r*1.34), py=owner?7:-7;
      badge(-width/2,py-4,width,8,ink,3,1);
      badge(-width/2,py-3,width*clamp(left/duration),6,s,2,0);
      g.restore();
    }
    if(!players.some(p=>p.traps?.length))return;
    const markers=[];
    for(const p of players){
      if(!p.traps?.length)continue;
      const count=p.traps.length, image=art["skill"+p.k+"_0"];
      for(const [i,x] of p.traps.entries()){
        const lane=count===2&&Math.abs(p.traps[1]-p.traps[0])<72?i:0;
        g.save();g.translate(x,ground);
        const c=colors[p.i], r=HeritageCombat.profiles.theater.slam.radius;
        const top=-387, beam=g.createLinearGradient(0,top,0,0);
        beam.addColorStop(0,"#fff9ce00");beam.addColorStop(.38,"#fff29b44");beam.addColorStop(1,"#fff2ba91");
        poly([[-10,top],[10,top],[r,0],[-r,0]],beam);
        g.beginPath();g.ellipse(0,0,r,14,0,0,Math.PI*2);
        g.fillStyle="#fff2bfab";g.fill();g.strokeStyle=ink;g.lineWidth=6;g.stroke();
        g.strokeStyle=c;g.lineWidth=3;g.stroke();
        // The trap is placed under the opponent. Offset its sequence
        // marker towards the rim so a standing fighter cannot hide it.
        const marker=clamp(x+(p.i?1:-1)*(r-40),32,W-51);
        markers.push({marker,image,c,i,y:ground-38-p.i*39-78*lane+Math.sin(3*t)*2});
        g.restore();
      }
    }
    // Draw all labels above both players' beams in mirror matches.
    for(const {marker:x,image,c,i,y} of markers){
      circle(x,y,18,ink,2,c);g.drawImage(image,x-17,y-17,34,34);
      badge(x+13,y-11,27,21,c,5,2);
      say(i+1,x+26,y+1,16,ink);
    }
  }
  function subjectGauge(p){
    switch(Roster[p.k].id){
      case "world-history":return {plate:"era",label:["이집트","로마","조선"][p.era||0],value:p.era||0,max:3};
      case "economics":return {plate:"coins",label:"자본",value:p.coins||0,max:5};
      case "theater":return {plate:"traps",label:"무대 장치",value:p.traps?.length||0,max:2};
      case "politics":
        if(p.cast?.kind==="politics1" && p.cast.counterReady)
          return {label:"반격",value:1,max:1};
        break;
      case "geography":{
        const field=HeritageCombat.zones?.find(a=>a.owner===p.i);
        if(field)return {label:field.kind==="ice"?"빙판":"태풍",value:field.left,max:field.duration};
      }
    }
    return null;
  }
  function inventory(p,{label,plate,value,max}){
    const c=colors[p.i];
    g.save();g.translate(p.i?W-462:462,100);
    badge(-106,-14,212,28,ink,8,2);
    if(plate==="era"){
      for(const [i,name] of ["이집트","로마","조선"].entries()){
        const x=-65+65*i;
        if(i===value)badge(x-32,-11,64,22,yellow,7,0);
        say(name,x,2,16,i===value?ink:"#c6bfd8");
      }
    }else{
      say(label,-86,1,17,paper,"left");
      if(plate==="coins"){
        for(let i=0;i<max;i++){
          const x=-25+22*i, active=i<value;
          circle(x,0,8,active?"#ffac23":"#3d3455",1.5,active?"#fff090":"#786f90");
          if(active){
            circle(x,0,5,yellow,1,"#d76600");
            poly([[x,-4],[x+3,0],[x,4],[x-3,0]],"#ae4202");
          }
        }
      }else{
        for(let i=0;i<max;i++){
          const x=-9+41*i;
          badge(x,-6,36,12,i<value?c:"#4c4662",4,0);
        }
      }
      say(value,86,1,17,value===max?yellow:paper);
    }
    g.restore();
  }
  // Each simultaneous performance has its own total. The lower middle is
  // reserved for the 500 ms lock and demo controls while those are visible.
  function playbill(locked){
    const acts=players.filter(p=>p.show?.left>0||p.encore?.left>0);
    const narrow=compactBill(locked);
    for(const [i,p] of acts.entries()){
      const end=p.encore?.left>0, state=end?p.encore:p.show;
      const c=colors[p.i], gold="#ffdf79", timer=(Math.ceil(10*state.left)/10).toFixed(1);
      const damage=Math.round(state.damage),bonus=state.bonus;
      g.save();
      if(narrow){
        g.translate(p.i?W-443:443,100);
        badge(-128,-14,256,28,ink,7,2);
        say(end?"커튼콜":"무대 "+timer+"초",-114,1,16,gold,"left");
        say(end?damage+" 피해  +"+bonus:"누적 "+damage,111,1,17,paper,"right");
      }else{
        const y=(Festival.watching?624:644)+(acts.length>1?(i-.5)*60:0);
        g.translate(W/2,y);
        if(!still() && end){
          const pop=1+.035*Math.sin(Math.PI*clamp((1.5-state.left)/.26));g.scale(pop,pop);
        }
        badge(-211,-25,422,52,ink,13,3,ink);
        badge(-208,-25,416,49,end?"#65122e":"#261531",12,2,gold);
        badge(-207,-22,64,43,c,11,2);
        say(ArcadeAI.tag(p.i),-175,1,23,ink);
        if(end){
          say("커튼콜",-102,2,24,gold);
          say("누적 "+damage,-44,2,21,paper,"left");
          badge(59,-18,137,36,yellow,10,2);
          say("추가 +"+bonus,128,2,23,ink);
        }else{
          say("대단원",-100,-1,23,gold);
          say(timer+"초",-15,-1,24,state.left<1?yellow:paper);
          say("누적 피해",77,-1,19,"#fff1d2");
          say(damage,178,-1,26,yellow,"right");
          badge(-143,14,327,6,"#65506e",2,0);
          const w=327*clamp(state.left/5);
          if(w>2)badge(-143,14,w,6,c,2,0);
        }
      }
      g.restore();
    }
  }
  function compactBill(locked){
    return locked || mode==="demo" || (Festival.watching && players.every(p=>p.show || p.encore));
  }

  function status(p){
    const direct=p.passiveGauge;
    if(direct && Number.isFinite(direct.value) && Number.isFinite(direct.max) && direct.max>0 && direct.label)
      return direct;
    if(typeof ShowtimeCombat!=="undefined"){
      const win=ShowtimeCombat.gauge?.(p);
      if(win)return win;
    }
    if(p.lab?.special>0)return {label:"특수 시약",value:p.lab.special,max:2,plate:"reagent"};
    return subjectGauge(p);
  }
  function meter(p,item=status(p)){
    if(!item||item.plate==="reagent"||mode==="end")return;
    if(compactBill(mode==="fight"&&Combat12.skillsLocked) && (p.show||p.encore))return;
    if(["era","coins","traps"].includes(item.plate))return inventory(p,item);
    const t=clamp(item.value/item.max), x=p.i?W-501:501;
    const y=99;
    g.save();g.translate(x,y);
    badge(-66,-12,132,24,ink,7,2);
    const label=String(item.label);
    say(label,-30,1,Math.min(16,64/label.replaceAll(" ","").length),paper);
    badge(5,-5,53,10,"#4c4662",3,0);
    if(t>0)badge(5,-5,53*t,10,yellow,Math.min(3,53*t),0);
    g.restore();
  }
  const zoom=k=>{
    if(!k?.focus||still())return 0;
    const amount=k.kind==="ko"?.093:k.kind==="ultimate"?.064:.042;
    return amount*(1-clamp(k.age/k.duration))**2;
  };
  function outline(r,y,angle,span,c,lw) {
    g.beginPath();g.ellipse(0,0,r,r*y,-.22,angle,angle+span);
    g.strokeStyle=c;g.lineWidth=lw;g.stroke();
  }
  function contact(){
    // Inversion appears once at the point of contact. Restrict it to a small
    // ink shape and use camera age so it cannot repeat throughout hit stop.
    if(!still() && kick && kick.decisiveUlt && kick.age<.064){
      g.save();g.translate(kick.x,kick.y);
      g.globalCompositeOperation="difference";
      g.globalAlpha*=.8*(1-kick.age/.064);
      poly([[-120,36],[-45,1],[-93,-39],[-17,-23],[34,-105],[27,-19],[128,-46],
        [60,-2],[103,38],[17,19],[-37,101],[-30,21]],"#fff");
      g.restore();
    }
    for(const e of effects){
      if(e.kind!=="hit" || e.damage<=0 || e.impactKind==="pulse")continue;
      const kind=e.impactKind, hard=kind==="ko"||kind==="ultimate";
      const u=clamp((e.dur-e.ttl)/(hard?.30:kind==="normal"?.135:.22));
      if(u>=1)continue;
      const accent=Roster[e.k].color, t=still()?.45:1-(1-u)**2;
      const r=(hard?156:kind==="counter"?127:kind==="ender"?106:kind==="normal"?56:92)*(.43+.64*t);
      g.save();g.translate(e.x,e.y);g.scale(e.dir||1,1);
      g.globalAlpha*=(1-u)*(still()?.48:.91);
      if(kind==="normal"){
        outline(r,.74,.4,1.7,paper,3);
        outline(r,.74,3.54,1.7,accent,3);
      }else if(kind==="counter"){
        for(let i=0;i<6;i++){
          const y=(i-2.5)*28,x=-r-19*(i%3);
          poly([[x,y],[x+102,y-7],[x+23,y+3]],i%2?yellow:paper,1.5);
        }
      }else if(kind==="ender"||hard){
        const n=hard?13:9;
        for(let j=0;j<n;j++){
          g.rotate(2*Math.PI/n);
          const length=hard?56:31, s=r+14+(j%2)*14;
          poly([[s,-4],[s+length*(1-u),-8],[s+8,3],[s-8,7]],j%3?accent:paper,1.7);
        }
      }else{
        outline(r,.74,.22,2.6,accent,6);
        outline(r,.74,3.36,2.6,accent,6);
        outline(r+6,.74,.24,2.2,paper,2);
      }
      g.restore();
    }
  }
  return {health,ready,glow,status,meter,zoom,contact,fields,playbill};
})();
