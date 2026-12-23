// Draw-only impact and HUD. All effects share one clock with simulation or
// the existing camera. Never delay gameplay with a timer or a CSS animation.
const Feedback=(()=>{
  "use strict";
  const still=()=>lowMotion.matches;
  const critical=p=>p.hp>0 && p.hp<=200;
  function health(p){
    if(p.lagHP-p.hp>6 && p.hp>0){
      const x=146+429*p.hp/1000;
      poly([[x-2,47],[x+1,47],[x-9,78],[x-12,78]],paper);
    }
    if(!critical(p))return;
    // Stripe the surviving segment and leave its 1P/2P colour intact.
    const end=146+429*p.hp/1000;
    const alpha=still()?.76:.74+.14*Math.sin(world*4);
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
    badge(348,16,91,25,"#ca1747",8,0);
    poly([[363,17],[376,39],[350,39]],yellow,1.8);
    poly([[360,23],[366,23],[365,31],[361,31]],ink);
    circle(363,34.5,1.8,ink);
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
  // Ground warnings use the simulation's pinned origins and radii. Travelling
  // effects are already painted by MotionFX and must never leave a second trail.
  function fieldRing(r,h,c,fill){
    g.beginPath();g.ellipse(0,0,r,h,0,0,Math.PI*2);
    if(fill){g.fillStyle=fill;g.fill();}
    g.strokeStyle=ink;g.lineWidth=6;g.stroke();
    g.strokeStyle=c;g.lineWidth=3;g.stroke();
  }
  function fields(){
    if(mode==="end"||mode==="intro")return;
    const t=still()?0:world;
    for(const {x,radius:r,left,duration,kind,owner} of HeritageCombat.zones){
      if(!r)continue;
      const terrain=kind==="fault", vote=kind==="vote", u=clamp(left/duration);
      const c=terrain?"#4cffe2":vote?"#ffde35":"#ff82bf";
      g.save();g.translate(x,ground);
      if(terrain)g.globalAlpha*=clamp(left/.18);
      fieldRing(r,17,c,vote?"#08493ccc":"#170931cb");
      if(!terrain)fieldRing(r*(1-u),15*(1-u),paper);
      for(const d of [-1,1]){
        g.save();g.scale(d,1);
        if(vote){
          // Notches close in towards the seal, like the votes in the cut.
          for(let j=0;j<7;j++){
            const a=j*.21;
            const dx=r*Math.sin(a),y=17*Math.cos(a);
            poly([[dx-6,y-5],[dx+4,y-5],[dx+6,y+4],[dx-3,y+4]],u<1-j/7?c:ink,1.5);
          }
        }else{
          // Branching offset fault with an inset luminous vein.
          poly([[0,-5],[r*.28,1],[r*.51,-9],[r*.47,-2],[r*.71,-5],[r,0],[r*.7,2],[r*.32,7],[r*.19,1],[0,4]],"#ff3a8b",2);
          poly([[0,-4],[r*.28,4],[r*.44,-2],[r*.41,2],[r,0],[r*.28,6]],paper);
        }
        const y=-23+(terrain?2*Math.sin(8*t):-28*(1-u));
        poly([[r-8,y-10],[r+8,y-10],[r,y+5]],c,3);
        poly([[r-3,1],[r-1,y+10],[r+2,1]],paper,2);
        if(!terrain){
          const h=152*(1-u);
          poly([[r-9,0],[r-2,-h],[r,0]],vote?"#ffe57299":"#ff7fcdaa");
          poly([[r-21,0],[r-16,-h*.65],[r-15,0]],"#fffdce90");
        }
        g.restore();
      }
      // Time and team identity remain separate in a mirror match.
      const y=owner?7:-7;
      badge(-39,y-4,78,8,ink,2,1);
      if(u>.03)badge(-38,y-3,76*u,6,colors[owner],2,0);
      g.restore();
    }
  }
  function flower(x,y,size){
    g.save();g.translate(x,y);g.scale(size,size);
    for(let i=0;i<8;i++){
      g.rotate(Math.PI/4);
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-.44,-.75,0,-1);
      g.quadraticCurveTo(.44,-.75,0,0);g.closePath();
      g.strokeStyle=ink;g.lineWidth=.106;g.stroke();
      g.fillStyle=yellow;g.fill();
      poly([[0,-.82],[-.14,-.55],[0,-.26]],paper);
      poly([[0,-.19],[.14,-.43],[0,-.57]],i%2?"#ff505a":"#1d70f5");
    }
    circle(0,0,.23,paper,.1,ink);
    g.restore();
  }
  // The lantern must stay readable over the fighter who invoked it.
  function cues(){
    if(mode==="end"||mode==="intro")return;
    const pulse=still()?0:Math.sin(9*world);
    for(const {x,owner,kind,dir,left,duration} of HeritageCombat.zones){
      if(kind!=="wolf")continue;
      const u=clamp(left/duration),c=colors[owner];
      g.save();g.translate(x,ground);g.scale(dir,1);
      const y=-46+2*pulse;
      g.drawImage(art.lantern,-54,y-32,108,58);
      spark(0,y+6,8+2*pulse,paper);
      badge(-39,-20,78,9,ink,4,2);
      if(u>.05)badge(-38,-19,76*u,7,u>.23?c:yellow,3,0);
      // The direction is fixed on cast, even when the owner crosses over.
      for(let n=0;n<2;n++){
        const dx=47+n*19;
        poly([[dx,-21],[dx+10,-21],[dx+19,-31],[dx+10,-41],[dx,-41],[dx+8,-31]],n?c:yellow,3);
      }
      g.restore();
    }
  }
  function bloom(p,tip){
    if(!tip || mode==="end" || mode==="intro" || !HeritageCombat.balanced(p))return;
    const [px,py]=Roster[p.k].pack.pivot;
    flower(p.x+p.dir*(tip[0]-px)*SCALE,ground-p.y+(tip[1]-py)*SCALE,
      still()?18:18+2*Math.sin(9*world));
  }
  function subjectGauge(p){
    switch(Roster[p.k].id){
      case "world-history":return {plate:"era",label:["이집트","로마","조선"][p.era||0],value:p.era||0,max:3};
      case "economics":{
        const state=HeritageCombat.deposit(p), max=HeritageCombat.profiles.economics.shot.maturity;
        return {plate:"deposit",label:["예금 없음","예금","만기"][state],state,max,
          value:state===0?0:state===2?max:clamp(max-(p.deposit-world),0,max)};
      }
      case "ethics":{
        const gap=Math.abs(players[1-p.i].x-p.x),{min,max}=HeritageCombat.profiles.ethics.shot;
        return {plate:"mean",label:HeritageCombat.balanced(p)?"중용 강화":gap<min?"거리 벌리기":"다가가기",
          value:clamp(gap,0,max+min),max:max+min,minRange:min,maxRange:max};
      }
      case "politics":
      case "geography":{
        const zone=HeritageCombat.field(p,"wolf")||HeritageCombat.field(p,"fault");
        if(zone)return {label:zone.kind==="wolf"?"발의":"단층",value:zone.left,max:zone.duration};
        break;
      }
    }
    return null;
  }
  // One receipt, with a barcode that turns gold as the deposit matures.
  function receipt(state){
    g.save();g.translate(77,0);g.rotate(.13);
    const mature=state===2;
    const stock=mature?yellow:state?paper:"#615975";
    poly([[-9,-10],[8,-10],[8,10],[4,7],[1,10],[-2,7],[-5,10],[-9,7]],stock,1.6);
    box(-6,-7,11,2,state?"#007571":ink);
    box(-6,-3,7,1.5,ink);
    for(const dx of [-6,-3,-1,2,5])box(dx,0,dx%2?1:2,5,ink);
    if(mature)spark(8,-5,5,paper);
    g.restore();
  }
  function inventory(p,{label,plate,value,max,minRange,maxRange,state}){
    const c=colors[p.i];
    g.save();g.translate(p.i?W-462:462,100);
    badge(-106,-14,212,28,ink,8,2);
    if(plate==="era"){
      for(const [i,name] of ["이집트","로마","조선"].entries()){
        const x=-65+65*i;
        if(i===value)badge(x-32,-11,64,22,yellow,7,0);
        say(name,x,2,16,i===value?ink:"#c6bfd8");
      }
    }else if(plate==="mean"){
      const active=value>=minRange && value<=maxRange;
      const x=-4+92*clamp(value/max);
      badge(-4,-4,92,8,"#585072",2,0);
      badge(-4+92*minRange/max,-7,92*(maxRange-minRange)/max,14,yellow,2,0);
      if(active)flower(x,0,13);
      else circle(x,0,5,c,1.5,paper);
      say(label,-90,2,16,active?yellow:paper,"left");
    }else{
      const mature=state===2;
      say(label,-88,2,17,mature?yellow:paper,"left");
      badge(-10,-5,70,10,"#4b4365",3,0);
      if(value>.03)badge(-10,-5,70*value/max,10,mature?yellow:"#3de4cb",Math.min(3,70*value/max),0);
      receipt(state);
    }
    g.restore();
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
    if(["era","mean","deposit"].includes(item.plate))return inventory(p,item);
    const t=clamp(item.value/item.max), x=p.i?W-501:501;
    const y=99;
    g.save();g.translate(x,y);
    badge(-66,-12,132,24,ink,7,2);
    const label=String(item.label);
    say(label,-30,1,Math.min(16,64/label.replaceAll(" ","").length),paper);
    badge(5,-5,53,10,"#4c4662",3,0);
    if(t>0)badge(5,-5,53*t,10,item.color||yellow,Math.min(3,53*t),0);
    g.restore();
  }
  const zoom=k=>{
    if(!k?.focus||still())return 0;
    const amount=k.kind==="ko"?.072:k.kind==="ultimate"?.052:.034;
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
      g.globalAlpha*=.54*(1-kick.age/.064);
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
  return {health,critical,ready,glow,status,meter,zoom,contact,fields,cues,bloom};
})();
