// The five subjects share contact markers with the gallery. A copied finisher
// borrows the donor's profile and graphics, never its player or controller.
const HeritageCombat = (() => {
  "use strict";
  const EPS=1e-8;
  const history="world-history", geo="geography", pol="politics", econ="economics", stage="theater";
  const profiles={
    [history]:{
      damage:[45,40,60], reach:[242,254,278], push:[14,16,92], tones:[408,820],
      shot:{range:530,power:86,push:38,life:.72}, slam:{at:380,radius:82,power:124,push:80},
      ult:{range:760,power:285,push:96,height:228},
      notes:["유물로 세 번","왕복 중 한 번","낙하 전 이동 가능","지정한 곳에 폭발"]
    },
    [geo]:{
      damage:[41,42,57], reach:[252,267,286], push:[13,18,112], tones:[552,1130],
      shot:{range:650,power:90,push:26,life:.56}, slam:{at:296,radius:128,power:123,push:18,lift:true},
      ult:{range:830,power:280,push:114,height:160},
      notes:["지구의로 밀어내기","물결치는 고리","중거리 띄우기","전진하는 파도"]
    },
    [pol]:{
      damage:[49,43,62], reach:[244,260,276], push:[12,18,96], tones:[231,510],
      shot:{range:296,power:95,push:58,life:.30}, slam:{at:175,radius:75,power:140,push:115},
      ult:{range:550,power:300,push:126,height:252},
      notes:["방패로 세 번","정면 평타 1회 차단","근접 강타","가까울 때 판결"]
    },
    [econ]:{
      damage:[42,43,60], reach:[245,264,282], push:[13,16,82], tones:[725,1230],
      shot:{range:600,power:84,push:32,life:.50}, slam:{at:150,radius:65,power:115,push:33,lift:true,step:120},
      ult:{range:730,power:275,push:95,height:212},
      notes:["계산기 연타","한 번 튀는 동전","전진 후 띄우기","멀리서 피해 증가"]
    },
    [stage]:{
      damage:[43,45,57], reach:[255,273,292], push:[14,16,96], tones:[349,988],
      shot:{range:560,power:96,push:46,life:.45,delay:.11}, slam:{at:260,radius:100,power:110,push:0},
      ult:{range:695,power:290,push:88,height:300},
      notes:["왕홀로 세 번","잠시 후 출발","중거리 끌어오기","공중까지 장악"]
    }
  };
  const descriptions=Object.fromEntries(Object.entries(profiles).map(([id,s])=>[id,s.notes]));
  const keyFor=move=>({normal1:"basic",normal2:"basic2",normal3:"basic3"})[move] || move;
  function grip(subject,move) {
    const {pivot,scale,heritage}=subject.pack;
    const [x,y]=heritage.origins[move].grip;
    return {dx:(x-pivot[0])*scale,dy:(y-pivot[1])*scale};
  }
  // The muzzle may cross a close target. Test the whole first swept segment
  // from the actor, then only the interval travelled since the previous tick.
  const radius=40;
  function flight(id,start,range,u){
    if(id===pol)return {dx:range,dy:-145};
    const t=id===history ? Math.sin(u*Math.PI) : u;
    const dx=start.dx+(range-start.dx)*t;
    const dy=start.dy+(-136-start.dy)*clamp(u*5);
    if(id===geo)return {dx,dy:dy+43*Math.sin(u*2*Math.PI)};
    if(id===econ){
      const y=u<.47 ? start.dy-(start.dy+34)*(u/.47)**2 :
        -34-105*Math.sin((u-.47)/.53*Math.PI);
      return {dx,dy:y};
    }
    return {dx,dy};
  }
  const life=(s,key)=>key==="skill1"?profiles[s.id].shot.life:s.pack.fx[key].ms/1000;
  function previewDuration(s,move){
    const action=s.pack.characters[s.id][move], mark=s.pack.heritage.origins[move];
    return mark ? Math.max(action.ms,mark.ms+life(s,keyFor(move))*1000) : action.ms;
  }
  function preview(s,move,ms){
    const mark=s.pack.heritage.origins[move];
    if(!mark || ms<mark.ms)return null;
    const key=keyFor(move), conf=profiles[s.id], t=(ms-mark.ms)/1000, duration=life(s,key);
    if(t>=duration)return null;
    const u=t/duration;
    let point;
    if(key==="skill1"){
      const delay=conf.shot.delay||0;
      point=flight(s.id,grip(s,move),s.id===pol?185:310,clamp((t-delay)/(duration-delay)));
    }else if(key==="skill2")point={dx:Math.min(225,conf.slam.at),dy:0};
    else if(key==="ultimate")point={dx:s.id===geo?102+195*clamp(t/.43):260,dy:-130};
    else point=grip(s,move);
    return {key,ms:u*s.pack.fx[key].ms,...point};
  }
  const distance=(a,o)=>(o.x-a.x)*a.dir;
  const ahead=(a,d)=>clamp(a.x+d*a.dir,68,W-68);
  const close=(a,o,d,h)=>distance(a,o)>=0 && distance(a,o)<=d && o.y<=h;
  function cue(s,p,key,x,y,dir){
    return effect("showtime",p,life(s,key),{id:key,owner:p.i,k:subjectIndex(s.id),x,y,dir,audio:key});
  }
  function normalFX(p,n){
    const s=Roster[p.k],move="normal"+n,{dx,dy}=grip(s,move);
    cue(s,p,keyFor(move),p.x+dx*p.dir,ground-p.y+dy,p.dir);
  }
  // Each attack keeps its own origin even if the caster changes facing.
  const pending=[];
  function shoot(a,spec,s){
    const {p,x,dir}=a,o=players[1-p.i],start=grip(s,"skill1");
    if(s.id===pol){
      const connect=close(a,o,spec.range,178);
      cue(s,p,"skill1",connect?o.x:ahead(a,185),ground-145,dir);
      if(connect)hit(p,spec.power,spec.push,{dir,contactY:ground-145});
      return;
    }
    const path=Math.min(spec.range-radius,dir>0?W-64-x:x-64);
    const fx=cue(s,p,"skill1",x+start.dx*dir,ground+start.dy,dir);
    pending.push({...a,type:"shot",s,spec,start,path,fx,last:0,born:world});
  }
  function tickShot(a,t,o){
    const {p,spec,s,dir,fx}=a;
    const delay=spec.delay||0;
    if(t+EPS<delay)return false;
    const u=clamp((t-delay)/(spec.life-delay));
    const {dx,dy}=flight(s.id,a.start,a.path,u);
    fx.x=a.x+dx*dir;fx.y=ground+dy;
    const d=distance(a,o), high=o.y+232;
    // Preserve the full reach even when a simulation step straddles the turn.
    const turning=s.id===history && u>=.5 && !a.turned;
    if(turning)a.turned=true;
    const limit=turning ? a.path : Math.max(a.last,dx);
    const crossing=d>=Math.max(0,Math.min(a.last,dx)-radius) && d<=limit+radius+EPS;
    const back=dx<a.last;
    a.last=dx;
    if(crossing && o.y<=-dy+12 && -dy<=high && !o.wake && !o.recover){
      fx.x=o.x;
      // Shorten the tail without skipping the current visual frame.
      if(fx.ttl>.072){
        fx.dur*=.072/fx.ttl;
        fx.ttl=.072;
      }
      hit(p,spec.power,spec.push,{dir:back?-dir:dir,contactY:fx.y});
      return true;
    }
    return u>=1-EPS;
  }
  function slam(a,spec,s){
    const {p,dir}=a,o=players[1-p.i];
    // The pyramid marks the current position. All other slams commit to
    // a lane, leaving a space to approach or retreat through.
    const dx=s.id===history ? clamp(distance(a,o),118,spec.at) : spec.at;
    const x=a.x+dir*dx;
    cue(s,p,"skill2",clamp(x,68,W-68),ground,dir);
    pending.push({...a,spec,s,type:"slam",target:x,born:world});
  }
  function tickSlam(a,t,o){
    if(t+EPS<.10)return false;
    const {p,dir,spec,s}=a, gap=distance(a,o);
    if(gap>=0 && Math.abs(o.x-a.target)<=spec.radius+EPS && o.y<=(spec.lift?152:217)){
      const pull=s.id===stage && !o.guard ? -clamp(gap-155,0,120) : spec.push;
      hit(p,spec.power,pull,{dir,lift:!!spec.lift});
    }
    return true;
  }
  function intercept(p,attacker,options){
    const t=p.duration-p.remain;
    if(!options.normal || this.used || t+EPS<.04 || t>=this.active || distance(this,attacker)<0)return false;
    this.used=true;
    effect("block",p,.20,{x:p.x+this.dir*76,y:ground-143});
    tone(275,93,.1,"triangle");
    return true;
  }
  function skill(p,slot){
    const s=Roster[p.k], move=slot?"skill2":"skill1", spec=profiles[s.id];
    const {characters,heritage}=s.pack;
    p.cd[slot]=5+slot;
    p.lock=characters[s.id][move].ms/1000;
    p.vy=0;
    animate(p,48+8*slot,p.lock);
    p.cast={kind:s.id+(slot+1),active:heritage.origins[move].ms/1000,x:p.x,
      threat:slot ? spec.slam.at+spec.slam.radius+(spec.slam.step||0) : (s.id===pol ? spec.shot.range : 275),
      dir:p.dir,fired:false,intercept:!slot && s.id===pol?intercept:undefined,
      tick(p,o,t){
        if(this.fired)return;
        if(slot && spec.slam.step && !ScienceCombat.rooted(p)){
          const step=spec.slam.step*(1-(1-clamp(t/this.active))**2);
          p.x=ahead(this,Math.max(distance(this,p),Math.min(step,distance(this,o)-118)));
        }
        if(t+EPS<this.active)return;
        this.fired=true;
        const origin={p,x:p.x,dir:this.dir};
        if(slot)slam(origin,spec.slam,s);
        else shoot(origin,spec.shot,s);
      }};
  }
  function finish(s,p,o=players[1-p.i]){
    const wait=s.pack.heritage.origins.ultimate.ms/1000;
    pending.push({type:"ultimate",s,p,x:p.x,dir:p.dir,born:world+wait,
      spec:profiles[s.id].ult,target:o.x});
  }
  function tickUlt(a,t,o){
    const {p,s,spec,dir}=a;
    if(t+EPS<0)return false;
    const d=distance(a,o);
    if(s.id===geo){
      const u=clamp(t/.43),dx=105+(spec.range-105)*u;
      if(!a.fx)a.fx=cue(s,p,"ultimate",a.x,ground-118,dir);
      a.fx.x=a.x+dx*dir;
      if(d<dx-90 || d>Math.min(spec.range,dx+64) || o.y>spec.height)return u>=1;
    }else if(s.id===history){
      if(!a.fx){
        a.target=a.x+clamp((a.target-a.x)*dir,85,spec.range-90)*dir;
        a.fx=cue(s,p,"ultimate",a.target,ground-130,dir);
      }
      if(t+EPS<.18)return false;
      if(!close(a,o,spec.range,spec.height) || Math.abs(o.x-a.target)>100)return true;
    }else{
      const caught=close(a,o,spec.range,spec.height);
      cue(s,p,"ultimate",caught?o.x:ahead(a,260),ground-130-(caught?o.y:0),dir);
      if(!caught)return true;
    }
    const bonus=s.id===econ && d>=480 ? 20:0;
    hit(p,spec.power+bonus,spec.push,{dir,ultimate:true});
    return true;
  }
  function tick(){
    for(let j=pending.length-1;j>=0;j--){
      const a=pending[j],t=world-a.born,o=players[1-a.p.i];
      const done=a.type==="ultimate"?tickUlt(a,t,o):a.type==="shot"?tickShot(a,t,o):tickSlam(a,t,o);
      if(done)pending.splice(j,1);
    }
  }
  function incoming(p){
    for(const a of pending){
      if(a.p.i===p.i)continue;
      if(a.type==="shot" && Math.abs(a.fx.x-p.x)<175)return true;
      if(a.type==="slam" && Math.abs(a.target-p.x)<=a.spec.radius)return true;
      if(a.type==="ultimate" && close(a,p,a.spec.range,a.spec.height))return true;
    }
    return false;
  }
  for(const s of Roster){
    if(!s.pack.heritage)continue;
    const cfg=profiles[s.id];
    const normals=normalString(cfg.damage,cfg.reach,cfg.push,[145,172,155]);
    normals.forEach((n,i)=>{
      const move="normal"+(i+1);
      n.start=s.pack.heritage.origins[move].ms/1000;
      n.duration=s.pack.characters[s.id][move].ms/1000;
    });
    registerCombat(s.id,{normals,normalFX,skill,groundOnly:[true,true],
      mobility:cfg.slam.step?["skill2"]:[], tones:cfg.tones,
      resolve:(p,o)=>finish(s,p,o),
      // All subjects use the same queue. Advance and reset it exactly once.
      ...(s.id===history?{tick,reset:()=>{pending.length=0;}}:{})});
  }
  return Object.freeze({preview,previewDuration,descriptions,profiles,incoming});
})();
