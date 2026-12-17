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
  // Optional passive interface for future profiles. Today, use only live data.
  function status(p){
    const direct=p.passiveGauge;
    if(direct && Number.isFinite(direct.value) && Number.isFinite(direct.max) && direct.max>0 && direct.label)
      return direct;
    if(typeof ShowtimeCombat!=="undefined"){
      const win=ShowtimeCombat.gauge?.(p);
      if(win)return win;
    }
    if(p.lab?.special>0)return {label:"특수 시약",value:p.lab.special,max:2,plate:"reagent"};
    return null;
  }
  function meter(p,item=status(p)){
    if(!item||item.plate==="reagent"||mode==="end")return;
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
  return {health,ready,glow,status,meter,zoom,contact};
})();
