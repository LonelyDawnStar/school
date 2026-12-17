// Theatre's foreground is sampled by elapsed time. Painting a frame (including
// an out-of-order replay) never pays a ledger or changes any combat state.
const CurtainCall = (() => {
  "use strict";
  const closeMs=360, openMs=410;
  const ramp=(a,b,t)=>clamp((t-a)/(b-a));
  const ease=x=>x*x*(3-2*x);
  const covered=t=>t>=closeMs && t<=HeritageCombat.encoreMs-openMs;
  function velvet(t){
    const closing=t<closeMs;
    const u=ease(closing?ramp(0,closeMs,t):ramp(HeritageCombat.encoreMs,HeritageCombat.encoreMs-openMs,t));
    if(!u)return;
    if(u===1 || lowMotion.matches){
      g.save();
      g.globalAlpha=u;
      g.drawImage(art.stageCurtain,0,0,W,H);
      g.restore();
      return;
    }
    // The runner at the top leads the heavier fringed hem. Sample the two
    // leaves independently, gathering the fabric toward the wings as it opens.
    const lag=(closing?1:-1)*Math.sin(Math.PI*u);
    for(let y=0;y<H;y+=9){
      const v=y/H;
      const fill=clamp(u-lag*(.085*v*v+.018*Math.sin(7*v+u*3)));
      const dx=Math.round(640*fill);
      const width=Math.round(640*(.56+.44*fill));
      if(!dx)continue;
      for(const side of [-1,1]){
        const x=side<0?dx-width:W-dx;
        g.drawImage(art.stageCurtain,side<0?0:640,y,640,9,x,y,width,9);
      }
    }
  }
  function glint(x,y,r){
    if(r<.5)return;
    g.save();
    g.translate(x,y);
    g.fillStyle="#fff9c7";
    g.shadowColor="#ffc34c";
    g.shadowBlur=r*.65;
    g.beginPath();
    g.moveTo(0,-r);
    for(let i=0;i<4;i++){
      g.quadraticCurveTo(0,0,r*.72,0);
      g.rotate(Math.PI/2);
    }
    g.fill();
    g.restore();
  }
  function goldText(label,x,y,size){
    g.save();
    g.translate(x,y);
    const face=g.createLinearGradient(0,-size*.43,0,size*.42);
    face.addColorStop(0,"#ffffdf");
    face.addColorStop(.48,"#ffe88a");
    face.addColorStop(.52,"#ffc537");
    face.addColorStop(1,"#ffad1d");
    say(label,0,4,size,"#8d3016","center",6,-.065,"#350d25");
    say(label,0,0,size,face,"center",1,-.065,"#fff0b1");
    g.restore();
  }
  function bill(t){
    const playersDue=players.filter(p=>p.encore);
    if(!playersDue.length || t<=closeMs)return;
    const pair=playersDue.length===2, reduce=lowMotion.matches;
    const enter=ramp(closeMs,HeritageCombat.landMs,t),exit=ease(ramp(1620,1790,t));
    const paid=t>=HeritageCombat.strikeMs;
    const beat=ramp(HeritageCombat.strikeMs,1200,t);
    const pulse=reduce?0:Math.sin(beat*Math.PI)*(1-beat);
    const light=reduce?0:ease(enter);
    const width=962,height=width*art.curtainScore.height/art.curtainScore.width;
    // A diagonal throw gathers speed before contact. Recoil and sparks
    // share the landing beat, independently of the later damage reveal.
    const flight=reduce?0:1-enter*(.62+.38*enter);
    const age=t-HeritageCombat.landMs;
    const rebound=reduce||age<0?0:Math.exp(-age/64)*Math.sin(age*.053);
    if(!reduce && age>=0 && age<285){
      const u=age/285;
      for(const side of [-1,1])for(let j=0;j<13;j++){
        const a=j*2.4, spread=(1-(1-u)**3)*(84+8*(j%6));
        glint(640+side*(433+spread*Math.cos(a)),520+spread*Math.sin(a)+100*u*u, (1-u)*(8+j%5*3));
      }
    }
    const zoom=reduce?1:1-.41*flight+.046*rebound-.08*exit+.017*pulse;
    g.save();
    g.globalAlpha=ease(ramp(closeMs,closeMs+130,t))*(1-exit);
    g.translate(640-1020*flight+18*rebound,349-520*flight+12*rebound-(reduce?0:exit*128));
    g.rotate(-.31*flight+.034*rebound);
    g.scale(zoom,zoom-.12*rebound);
    g.save();
    g.shadowBlur=26;g.shadowOffsetY=13;g.shadowColor="#080319d9";
    g.drawImage(art.curtainScore,-width/2,-height/2,width,height);
    g.restore();
    const trim="#ebbd68", yTitle=-75;
    g.save();
    g.translate(0,18);
    g.scale(1,.425);
    const glow=g.createRadialGradient(0,0,1,0,0,330);
    glow.addColorStop(0,"#70355b59");glow.addColorStop(1,"#24143300");
    box(-330,-330,660,660,glow);
    g.restore();
    for(const sign of [-1,1]){
      g.save();
      g.scale(sign,1);
      const stroke=g.createLinearGradient(130,0,310,0);
      stroke.addColorStop(0,"#fac568");stroke.addColorStop(1,"#ffda5800");
      box(142,yTitle-1,174,2,stroke);
      glint(137,yTitle,10);
      g.restore();
    }
    goldText("커튼콜",0,yTitle,73);
    const left=pair?-72:-157,right=pair?201:158;
    const labelY=pair?-6:5;
    say("피해량 총합",left,labelY,29,"#fff4d4","center",0,0);
    say("추가 공격",right,labelY,29,"#ffd878","center",0,0);
    box(pair?61:0,labelY-7,2,pair?145:123,"#d09b6155");
    const count=reduce?1:1-(1-ramp(545,910,t))**3;
    for(const [i,p] of playersDue.entries()){
      const y=pair?52+i*65:86, size=pair?62:106;
      const {damage,bonus}=p.encore;
      if(pair){
        say(ArcadeAI.tag(p.i),-256,y,40,colors[p.i]);
      }else{
        // Label the caster, even if the stage came from Random Call.
        say(ArcadeAI.tag(p.i),-230,yTitle+1,31,colors[p.i],"center",6,0,ink);
        say("5%",230,yTitle+1,31,trim,"center",6,0,ink);
      }
      say(String(Math.round(damage*count)),left,y,size,paper,"center",3,-.045);
      g.save();
      g.translate(right,y);
      if(paid){
        const scale=1+.33*pulse;
        g.scale(scale,scale);
        goldText("+"+bonus,0,0,size);
      }else say("—",0,0,size*.67,"#8d7484");
      g.restore();
    }
    if(light){
      for(const [x,y,delay] of [[-301,-161,530],[304,-160,720],[413,147,1030],[-388,171,1230],[9,-173,1380]]){
        glint(x,y,light*21*Math.sin(Math.PI*ramp(delay,delay+325,t)));
      }
      if(pulse>0)for(let i=0;i<10;i++){
        const a=i*Math.PI/5;
        glint(right+(79+beat*68)*Math.cos(a),84+(38+beat*40)*Math.sin(a),pulse*(i%2?11:19));
      }
    }
    g.restore();
  }
  function draw(t){
    g.save();
    velvet(t);
    if(covered(t)){
      const shade=g.createRadialGradient(640,334,174,640,334,740);
      shade.addColorStop(0,"#27052700");shade.addColorStop(1,"#110219b8");
      g.globalAlpha=ease(ramp(closeMs,550,t))*(1-ease(ramp(1590,1790,t)));
      box(0,0,W,H,shade);
      bill(t);
    }
    g.restore();
  }
  return Object.freeze({covered,draw});
})();
