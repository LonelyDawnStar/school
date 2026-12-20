// Stop-motion printed shapes, timed in seconds. This render pass does not
// advance a fight, reset a combo, play audio or capture any inputs.
sources.arcadeFight="assets/arcade/fight.webp?v=0.14.0";
const ArcadeType=(()=>{
  "use strict";
  const pink="#ff146c", blue="#10dcff";
  const ease=t=>1-(1-clamp(t))**3;
  function streaks(age,wide,finish){
    const t=lowMotion.matches ? 0.55:clamp(age/.45);
    g.save();
    g.rotate(-.065);
    g.globalAlpha*=lowMotion.matches ? 0.55:1-.66*t;
    for(const side of [-1,1]){
      g.save();g.scale(side,1);
      for(let n=0;n<11;n++){
        const u=(n*73%19)/19;
        const start=wide*(.10+.24*u+.22*t);
        const end=start+(100+u*330)*(1-.18*t);
        const y=(n-5)*16, slope=(n-5)*(10+5*t);
        const c=n%3===0?paper:n%3===1?(finish?yellow:ink):(side<0?blue:pink);
        poly([[start,y],[end,y+slope],[start+21,y+5+8*u]],c);
      }
      g.restore();
    }
    g.restore();
  }
  function finalRound(age){
    // Both sides are one win from the match. Fit the print between the
    // portraits and the fighters, on the same 780 ms clock as ROUND.
    const reduced=lowMotion.matches;
    const enter=reduced?1:ease(age/.16);
    const exit=reduced?0:clamp((age-.60)/.18)**3;
    const pop=reduced?0:Math.sin(Math.PI*clamp((age-.1)/.2));
    g.save();
    g.translate(640,208);
    g.globalAlpha*=enter*(1-exit);
    g.rotate(-.048);
    g.scale(.72+.28*enter+.055*pop,1-exit);
    for(const d of [-1,1]){
      const c=d<0?blue:pink;
      g.save();g.scale(d,1);
      const x=126*(1-enter);
      g.translate(x,0);
      poly([[-4,-72],[334,-71],[307,-24],[578,-61],[419,-4],[503,3],[294,41],[349,71],[-4,69]],ink);
      poly([[221,-5],[553,-52],[328,3],[467,-1],[229,46]],c);
      poly([[313,-75],[418,-94],[340,-66],[480,-89],[352,-56]],c,3);
      poly([[300,48],[518,45],[384,63],[410,73],[350,71]],c,3);
      poly([[298,2],[423,-6],[328,14]],paper);
      spark(354,42,13+pop*6,paper);
      g.restore();
    }
    say("FINAL ROUND",-6,9,121,blue,"center",18,-.23);
    say("FINAL ROUND",7,5,121,pink,"center",13,-.23);
    say("FINAL ROUND",0,-1,121,yellow,"center",8,-.23);
    g.restore();
  }
  function round(age){
    if(Battle.deciding())return finalRound(age);
    const reduced=lowMotion.matches;
    const enter=reduced?1:ease(age/.18), exit=reduced?0:clamp((age-.61)/.17)**3;
    const num=1+score[0]+score[1];
    g.save();
    g.globalAlpha*=reduced?1:clamp(age/.06)*(1-exit);
    g.translate(640,222);
    g.rotate(-.07);
    g.save();
    g.scale(enter,1-exit);
    poly([[-500,33],[-268,-7],[-376,-26],[-180,-28],[-354,-63],[375,-41],[280,-9],[510,-27],[235,18],[333,55],[-322,56],[-228,34]],ink);
    poly([[-467,18],[-274,-8],[-291,10]],blue);
    poly([[457,-13],[233,29],[300,-1]],pink);
    g.restore();
    const word=practice?"연습":"ROUND";
    const x=practice?0:-43;
    g.translate(-440*(1-enter)+455*exit,0);
    say(word,x-4,8,117,blue,"center",17,-.23);
    say(word,x+5,6,117,pink,"center",12,-.23);
    say(word,x,0,117,paper,"center",7,-.23);
    if(!practice){
      const k=reduced?1:ease((age-.065)/.14);
      g.translate(145+720*(1-k),-2);
      const pulse=reduced?1:1+.145*Math.sin(37*age)*Math.exp(-4*age);
      g.scale(pulse,pulse);
      say(String(num),6,8,164,pink,"center",21,-.235);
      say(String(num),0,0,164,yellow,"center",11,-.235);
      spark(58,-62,13,paper);
    }
    g.restore();
  }
  function splash(logo,age,span,finish,label){
    if(age<0 || age>span)return;
    const reduced=lowMotion.matches;
    const fade=reduced?1:clamp(age/.04)*clamp((span-age)/.14);
    const t=reduced ? 0.4:age;
    const impact=1-ease(t/.136);
    const slide=reduced?0:clamp((t-span+.145)/.145)**2;
    const bounce=reduced?0:Math.cos(36*t)*Math.exp(-t*10);
    const base=finish?767:626;
    g.save();g.globalAlpha*=fade;
    box(0,0,W,H,finish?"#0d062c62":"#130c302d");
    g.translate(640,finish ? 350 : 229);
    streaks(t,base,finish);
    g.translate(460*slide,-14*slide);
    const sx=1+(finish ? 0.34:.13)*impact+.09*bounce+.17*slide;
    const sy=1+(finish ? 0.43:.15)*impact+.16*bounce-.42*slide;
    g.scale(sx,sy);
    if(logo){
      const w=base*(1+(reduced?0:.035*clamp(t/span)));
      const h=w*logo.height/logo.width;
      g.drawImage(logo,-w/2,-h/2,w,h);
    }else{
      g.rotate(-.063);
      say(label,4,9,126,pink,"center",28,-.2);
      say(label,0,0,126,yellow,"center",14,-.2);
    }
    if(!reduced){
      for(let j=0;j<4;j++){
        const phase=(t-.09-j*.052)*5.4;
        if(phase>0&&phase<1)spark([-249,265,-158,117][j],[63,-84,-72,62][j],Math.sin(phase*Math.PI)*20,paper);
      }
    }
    g.restore();
  }
  function overlay(elapsed){
    if(mode==="intro"){
      const {fightMs,playMs}=RoundTiming;
      if(elapsed<fightMs)round(elapsed/1000);
      else splash(art.arcadeFight,(elapsed-fightMs)/1000,(playMs-fightMs)/1000,false,"FIGHT!");
    }else if(mode==="end"){
      if (Knockout.active()) return Knockout.draw(elapsed);
      const label=winner<0?"DRAW":"TIME OVER";
      const {finishCue,finishEnd}=RoundTiming;
      splash(null,curtain-finishCue,finishEnd-finishCue,true,label);
    }
  }
  // The combat clock freezes on the last hit. Finish both HUD animations
  // against the end-of-round clock without changing the combat state.
  const remaining=ttl=>ttl-(mode==="end"?curtain:0);
  function combo(p){
    const {hits,damage}=p.combo;
    const ttl=remaining(p.combo.ttl);
    if(hits<2 || ttl<=0)return;
    const age=COMBO_TIME-ttl, reduced=lowMotion.matches;
    const up=reduced?0:1-ease(age/.155), fade=clamp(ttl/.17);
    const c=colors[p.i], s=p.i?-1:1;
    g.save();
    g.globalAlpha*=fade;
    g.translate((p.i?W-260:260)+s*(reduced?0:8*up-45*(1-fade)),comboY+4);
    g.rotate(-.058);
    poly([[-118,-6],[-71,-25],[111,-28],[81,-5],[122,-3],[54,22],[-105,23],[-83,4]],ink,3);
    poly([[-72,-19],[96,-24],[78,1],[-74,9]],c);
    poly([[72,5],[109,0],[55,19]],c);
    badge(-32,7,106,30,ink,9,3);
    say("COMBO",17,-8,32,ink,"center",0,-.21);
    say(Math.round(damage)+" 피해",20,23,18,paper);
    g.save();
    g.translate(-65,-1);
    const pop=1+.29*up;
    g.scale((hits<10?1:.84)*pop,pop);
    if(!reduced && age<.14 && hits>2){
      g.save();g.globalAlpha*=up*.66;
      say(String(hits-1),-14-23*(1-up),-15-18*(1-up),65,c,"center",6,-.25);
      g.restore();
    }
    say(String(hits),3,5,84,c,"center",14,-.2);
    say(String(hits),0,0,84,hits>=5?"#ffb80c":yellow,"center",8,-.2);
    g.restore();
    spark(88,-19,8+10*up,paper);
    if(up>0){
      for(let j=-1;j<2;j++)poly([[-101,-4],[-114-22*up,j*21],[-102,3]],c);
    }
    g.restore();
  }
  return {overlay,combo,remaining};
})();
