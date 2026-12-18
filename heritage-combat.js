// The five performers share contact timing with their motion atlases. All
// field changes, delayed hits and curtain calls are owned by fightTick.
const HeritageCombat = (() => {
  "use strict";
  const EPS=1e-8;
  const history="world-history", geo="geography", pol="politics", econ="economics", stage="theater";
  const relics=[
    {range:520,power:90,push:-140},
    {range:450,power:110,push:108,step:220},
    {range:790,power:120,push:89}
  ];
  const legacies=[
    {name:"모래의 심판",range:730,power:285,push:18,height:228},
    {name:"군단의 진격",range:640,power:300,push:156,height:236},
    {name:"신기전",range:915,power:261,push:74,height:290}
  ];
  const investments=[
    {range:240,power:76,push:30},
    {range:344,power:97,push:60},
    {range:370,power:119,push:46},
    {range:430,power:146,push:98}
  ];
  const profiles={
    [history]:{
      damage:[45,40,60],reach:[242,254,278],push:[14,16,92],tones:[408,820],cd:[5,6],
      shot:relics[0], slam:{range:305,power:95,push:148},
      ult:legacies[0],
      notes:["유물봉 3연타","모래 · 방패 · 화포","전환·스킬 1 준비","문명별 궁극기"]
    },
    [geo]:{
      damage:[41,42,57],reach:[252,267,286],push:[13,18,112],tones:[552,1130],cd:[5,6],
      shot:{range:560,power:83,push:22,duration:3.5},
      slam:{range:510,power:110,push:0,duration:.78,radius:220},
      ult:{range:790,power:282,push:114,height:265},
      notes:["바람 3연타","미끄러운 빙판","태풍으로 당기기","띄우고 내리꽂기"]
    },
    [pol]:{
      damage:[49,43,62],reach:[244,260,276],push:[12,18,96],tones:[231,510],cd:[4,6],
      shot:{range:352,power:135,push:55}, slam:{range:332,power:129,push:102,step:128},
      ult:{range:380,power:305,push:126,height:22},
      notes:["방패와 주먹","정면 공격 반격","방어 관통 잡기","근거리 필살 잡기"]
    },
    [econ]:{
      damage:[42,43,60],reach:[245,264,282],push:[13,16,82],tones:[725,1230],cd:[4.5,6],
      shot:{range:445,power:93,push:42,step:200}, slam:investments[0],
      ult:{range:730,power:280,push:95,height:212},
      notes:["3타로 코인 획득","돌진 적중 시 +1","최대 3코인 소비","금화 폭격"]
    },
    [stage]:{
      damage:[43,45,57],reach:[255,273,292],push:[14,16,96],tones:[349,988],cd:[4.5,5.5],
      shot:{range:540,power:95,pull:118,height:235},
      slam:{range:455,power:118,boost:35,push:82,height:170,reach:85,travel:.25},
      ult:{range:680,power:235,push:88,height:300},
      notes:["3타로 갈채 획득","당기고 갈채 +1","갈채로 강화·띄우기","5초 상대 궁 봉인"]
    }
  };
  const descriptions=Object.fromEntries(Object.entries(profiles).map(([id,s])=>[id,s.notes]));
  const keyFor=move=>({normal1:"basic",normal2:"basic2",normal3:"basic3"})[move] || move;
  function grip(subject,move) {
    const {pivot,scale,heritage}=subject.pack;
    const [x,y]=heritage.origins[move].grip;
    return {dx:(x-pivot[0])*scale,dy:(y-pivot[1])*scale};
  }
  function init(p){
    const id=Roster[p.k].id;
    if(id===history)p.era=0;
    if(id===econ)p.coins=0;
    if(id===stage)p.applause=0;
  }
  function range(p,slot){
    const id=Roster[p.k].id;
    if(!slot && id===history)return relics[p.era??0].range;
    if(slot && id===econ)return investments[Math.min(3,p.coins||0)].range;
    return profiles[id][slot?"slam":"shot"].range;
  }
  function ultimateSpec(p){
    const id=Roster[p.k].id;
    return id===history?legacies[p.era??0]:profiles[id]?.ult;
  }
  function life(s,key){return s.pack.fx[key].ms/1000;}
  function previewDuration(s,move){
    const action=s.pack.characters[s.id][move], mark=s.pack.heritage.origins[move];
    return mark ? Math.max(action.ms,mark.ms+s.pack.fx[keyFor(move)].ms) : action.ms;
  }
  function preview(s,move,ms,variant=0){
    const mark=s.pack.heritage.origins[move];
    if(!mark || ms<mark.ms)return null;
    const key=keyFor(move), age=ms-mark.ms, id=s.id;
    if(age>=s.pack.fx[key].ms)return null;
    let point;
    if(key==="skill1")point={dx:id===geo?240:id===stage?215:162,dy:id===geo||id===stage?0:-136};
    else if(key==="skill2" && id===stage)
      point={dx:55+155*clamp(age/(profiles[stage].slam.travel*1000)),dy:0};
    else if(key==="skill2")point={dx:190,dy:0,variant:id===econ?3:0};
    else if(key==="ultimate")point={dx:230,dy:-130};
    else point=grip(s,move);
    return {key,ms:age,variant,...point};
  }
  const distance=(a,o)=>(o.x-a.x)*a.dir;
  const ahead=(a,d)=>clamp(a.x+d*a.dir,68,W-68);
  const close=(a,o,d,h)=>distance(a,o)>=0 && distance(a,o)<=d+EPS && o.y<=h;
  function cue(s,p,key,x,y,dir,variant=0){
    return effect("showtime",p,life(s,key),{id:key,owner:p.i,k:subjectIndex(s.id),x,y,dir,audio:key,variant});
  }
  function normalFX(p,n){
    const s=Roster[p.k],move="normal"+n,{dx,dy}=grip(s,move);
    cue(s,p,keyFor(move),p.x+dx*p.dir,ground-p.y+dy,p.dir);
  }
  const earn=p=>{p.coins=Math.min(5,p.coins+1)};
  function confirm(p,o,n){
    if(n!==3)return;
    if(p.coins!=null)earn(p);
    if(p.applause!=null)applaud(p);
  }
  const later=[],zones=[],shows=[];
  // Every entry is independent of the current facing and of subsequently
  // cancelled animations. Clear them all on a round restart or practice swap.
  function schedule(delay,run){later.push({at:world+delay,run});}
  function reset(){later.length=zones.length=shows.length=0;}
  function zone(a,kind,x,radius,duration){
    zones.push({kind,owner:a.p.i,x,radius,duration,left:duration,born:world});
  }
  function fields(dt){
    for(let i=zones.length-1;i>=0;i--){
      const z=zones[i],o=players[1-z.owner];
      z.left=z.duration-(world-z.born);
      if(z.left<EPS){zones.splice(i,1);continue;}
      if(z.kind!=="typhoon" || o.recover || o.wake || o.dash || o.arc || o.guard || o.y>195 || ScienceCombat.armored(o))continue;
      const dx=z.x-o.x;
      if(Math.abs(dx)<=z.radius)o.x=clamp(o.x+clamp(dx,-310*dt,310*dt),100,1180);
    }
  }
  // Ice changes stopping distance only. Guard, dash, jump and attacking
  // always respond immediately. Normal movement outside the strip is untouched.
  function slide(p,move,dt,free){
    if(!free || p.y || p.stepTime || !zones.some(z=>z.kind==="ice" && z.owner!==p.i && Math.abs(p.x-z.x)<=z.radius)){
      p.slide=0;return;
    }
    if(move){p.slide=move*358;return;}
    if(!p.slide)return;
    const next=Math.sign(p.slide)*Math.max(0,Math.abs(p.slide)-1160*dt);
    p.x+=(p.slide+next)*.5*dt;
    p.slide=next||0;
  }
  function historyMove(a,o,slot){
    const {s,p,dir,spec,variant}=a;
    if(slot){
      cue(s,p,"skill2",ahead(a,166),ground,dir);
      // Commit at the release marker, even on a whiff. Keep L's own timer.
      p.era=(p.era+1)%relics.length;
      p.cd[0]=0;
      if(close(a,o,spec.range,171))hit(p,spec.power,spec.push,{dir});
      return;
    }
    if(variant===2){
      const start=grip(s,"skill1");
      const fx=cue(s,p,"skill1",p.x+start.dx*dir,ground+start.dy,dir,2);
      const launch=world, span=Math.min(.48,life(s,"skill1")*.95);
      let last=0;
      const travel=()=>{
        const t=clamp((world-launch)/span);
        const dx=start.dx+(spec.range-38-start.dx)*t, h=136+65*Math.sin(t*Math.PI);
        fx.x=a.x+dx*dir;fx.y=ground-h;
        const d=distance(a,o);
        if(d>=Math.max(0,last-38)&&d<=dx+38+EPS&&o.y<=h+15&&!o.wake&&!o.recover){
          hit(p,spec.power,spec.push,{dir,contactY:fx.y});fx.ttl=Math.min(fx.ttl,.08);return;
        }
        last=dx;
        if(t<1 && fx.x<1280 && fx.x>0)schedule(0,travel);
      };
      travel();return;
    }
    const reach=spec.range-(spec.step||0);
    cue(s,p,"skill1",ahead(a,variant?155:232),ground-133,dir,variant);
    if(close(a,o,reach,180)){
      const push=variant?spec.push:o.guard?0:-clamp(distance(a,o)-151,0,-spec.push);
      hit(p,spec.power,push,{dir});
    }
  }
  function climate(a,o,slot){
    const {s,p,dir,spec}=a, radius=slot?spec.radius:spec.range/2;
    const x=a.x+(spec.range-radius)*dir;
    cue(s,p,slot?"skill2":"skill1",clamp(x,68,W-68),ground,dir);
    zone(a,slot?"typhoon":"ice",x,radius,spec.duration);
    if(!slot){
      if(close(a,o,spec.range,65))hit(p,spec.power,spec.push,{dir});
    }else schedule(.1,()=>{
      if(Math.abs(o.x-x)<=radius+EPS && o.y<=195)hit(p,spec.power,0,{dir});
    });
  }
  function veto(p,attacker,options){
    const age=p.duration-p.remain;
    if(this.used||age+EPS<.045||age>=.32||options.counter||options.ultimate||
       !close(this,attacker,this.spec.range,205))return false;
    this.used=this.fired=true;this.counterReady=false;
    if(this.shown){
      this.shown.x=attacker.x;
      this.shown.y=ground-attacker.y-135;
    }else cue(this.s,p,"skill1",attacker.x,ground-attacker.y-135,this.dir);
    hit(p,this.spec.power,this.spec.push,{dir:this.dir,counter:true});
    return true;
  }
  function grab(a,o,ultimate){
    const {p,dir,spec}=a, reach=spec.range-(spec.step||0);
    if(!close(a,o,reach,ultimate?spec.height:8)||o.recover||o.wake||o.hp<=0)return;
    if(ScienceCombat.armored(o)){
      hit(p,spec.power,0,{dir,ultimate,contactY:ground-60});
      return;
    }
    // A throw bypasses guard and counter stances. An airborne target escapes.
    o.guard=false;o.justUntil=-1;
    o.cast?.stop?.();o.cast=null;
    clearCommands(o);o.lock=o.remain=o.stepTime=o.arc=o.dash=o.recoil=0;
    o.pending=false;o.volley=null;o.vy=0;
    o.x=clamp(a.x+dir*124,100,1180);
    o.stun=o.stunSpan=.13;
    const start=world;
    const toss=()=>{
      const u=clamp((world-start)/.125);
      o.y=76*Math.sin(Math.PI*u);
      if(u<1-EPS){schedule(0,toss);return;}
      o.y=0;
      hit(p,spec.power,spec.push,{dir,ultimate,contactY:ground-60});
    };
    schedule(0,toss);
  }
  function business(a,o,slot){
    const {s,p,dir,spec,variant}=a;
    if(!slot){
      cue(s,p,"skill1",ahead(a,127),ground-132,dir);
      if(close(a,o,spec.range-spec.step,155)&&hit(p,spec.power,spec.push,{dir,lift:true}))earn(p);
      return;
    }
    p.coins-=variant;
    const x=ahead(a,clamp(distance(a,o),120,spec.range));
    cue(s,p,"skill2",x,ground,dir,variant);
    if(variant===2){
      if(close(a,o,spec.range,172))hit(p,51,0,{dir,series:"invest"});
      schedule(.12,()=>{if(close(a,o,spec.range,172))hit(p,spec.power-51,spec.push,{dir,lift:true,series:"invest"})});
    }else if(variant===3){
      schedule(.12,()=>{if(close(a,o,spec.range,240)&&Math.abs(x-o.x)<=145)hit(p,spec.power,spec.push,{dir})});
    }else if(close(a,o,spec.range,163))hit(p,spec.power,spec.push,{dir});
  }
  function applaud(p){p.applause=Math.min(2,p.applause+1);}
  function perform(a,o,slot){
    const {s,p,dir,spec}=a;
    if(!slot){
      // Light snaps to the actor's mark at the active cel. No delayed trap.
      const d=distance(a,o);
      cue(s,p,"skill1",ahead(a,clamp(d,100,spec.range)),ground,dir);
      if(!close(a,o,spec.range,spec.height))return;
      const pull=o.guard?0:-clamp(d-156,0,spec.pull);
      if(hit(p,spec.power,pull,{dir}))applaud(p);
      return;
    }
    // The double is committed at release. Keep its travel independent of the
    // summoner, sweep the leading edge and consume applause only on a clean hit.
    const fx=cue(s,p,"skill2",a.x+60*dir,ground,dir), start=world;
    let previous=0;
    function rush(){
      const phase=clamp((world-start)/spec.travel);
      const body=60+(spec.range-spec.reach-60)*phase;
      fx.x=a.x+dir*body;
      const d=distance(a,o);
      if(d>=previous && d<=body+spec.reach+EPS && o.y<=spec.height && !o.wake && !o.recover){
        const boosted=p.applause>0;
        if(hit(p,spec.power+(boosted?spec.boost:0),spec.push,{dir,lift:boosted}) && boosted)p.applause--;
        return;
      }
      previous=body;
      if(phase<1 && fx.x>0 && fx.x<W)schedule(0,rush);
    }
    rush();
  }
  function skill(p,slot){
    const s=Roster[p.k], {id}=s, cfg=profiles[id], move=slot?"skill2":"skill1";
    const variant=id===history&&!slot?p.era:id===econ&&slot?Math.min(p.coins,3):0;
    const spec=id===history&&!slot?relics[variant]:id===econ&&slot?investments[variant]:slot?cfg.slam:cfg.shot;
    const counter=id===pol&&!slot;
    p.cd[slot]=cfg.cd[slot];
    p.lock=s.pack.characters[id][move].ms/1000;
    p.vy=0;
    animate(p,48+8*slot,p.lock);
    p.cast={kind:id+(slot+1),active:s.pack.heritage.origins[move].ms/1000,x:p.x,dir:p.dir,
      s,spec,variant,threat:counter?0:spec.range, fired:false,intercept:counter?veto:undefined,
      tick(p,o,t){
        if(this.fired)return;
        if(counter){
          this.counterReady=t+EPS>=.045 && t<.32;
          if(t+EPS>=this.active&&!this.shown){
            this.shown=cue(s,p,move,ahead(this,127),ground-132,this.dir);
          }
          if(t+EPS>=.32)this.fired=true;
          return;
        }
        if(spec.step&&!ScienceCombat.rooted(p)){
          const step=spec.step*(1-(1-clamp(t/this.active))**2);
          p.x=ahead(this,Math.max(distance(this,p),Math.min(step,distance(this,o)-118)));
        }
        if(t+EPS<this.active)return;
        this.fired=true;
        const a={s,spec,p,dir:this.dir,x:p.x,variant};
        if(id===history)historyMove(a,o,slot);
        if(id===geo)climate(a,o,slot);
        if(id===pol){cue(s,p,move,ahead(a,128),ground,this.dir);grab(a,o,false);}
        if(id===econ)business(a,o,slot);
        if(id===stage)perform(a,o,slot);
      }};
  }
  function openShow(p){
    const show={left:5,damage:0,start:world};
    shows.push({p,show});p.show=show;
  }
  function credit(p,power){
    // Damage is already reduced by guard, perfect guard, shields and lost HP.
    for(const row of shows)if(row.p===p && world-row.show.start<=5+EPS)row.show.damage+=power;
  }
  // The five-second ledger closes on the simulation tick. A separate,
  // input-locked presentation clock never advances the match or another show.
  const encoreMs=2200, landMs=610, strikeMs=950;
  let landed=false;
  function closeLedger(p,show){
    if(p.show===show)p.show=null;
    const damage=show.damage;
    p.encore={damage,bonus:Math.round(damage*.05),paid:false};
  }
  function advanceEncore(now){
    if(mode!=="encore")return;
    const elapsed=now-stamp;
    if(!landed && elapsed>=landMs){
      landed=true;
      if(elapsed<landMs+140){
        tone(162,44,.18,"triangle");
        tone(712,126,.066,"square");
      }
    }
    if(elapsed<strikeMs)return;
    let struck=false;
    for(const p of players){
      const entry=p.encore;
      if(!entry || entry.paid)continue;
      entry.paid=true;
      settle(p,entry.bonus);
      struck=true;
    }
    if(struck && elapsed<strikeMs+250){
      tone(392,523,.16,"triangle");
      tone(784,1046,.23,"triangle");
    }
    if(elapsed<encoreMs)return;
    for(const p of players)if(p.encore){
      p.encore=null;
      if(practice)p.meter=100;
    }
    change("fight");
    // Both ledgers are paid before judging even a simultaneous K.O.
    finish();
  }
  function settle(p,bonus){
    const o=players[1-p.i];
    if(!bonus || o.hp<=0)return;
    // Commission on confirmed damage is exact even through a guard or wake-up.
    // It cannot interrupt another move, add a third hit or earn another bonus.
    const power=Math.min(o.hp,bonus), guard=o.guard;
    o.guard=false;
    const opt={ultimate:true,dir:p.dir,pulse:true};
    registerHit(p,o,power,opt);
    Battle.contact(p,o,power,opt,false);
    o.guard=guard;
    o.hp-=power;
    effect("hit",o,.32,{damage:power,dir:p.dir,y:ground-o.y-130,impactKind:p.lastContact,
      strength:1,ultimate:true,k:p.k});
  }
  function legacy(a,o,fx,era){
    const {p,dir,spec}=a;
    // Sand drags the opponent to the caster. The legion covers one another
    // with overlapping shield bashes. The hwacha fires five separate volleys.
    const hits=[[73,212],[66,75,159],[43,43,43,43,89]][era];
    const step=[.21,.12,.09][era];
    const strike=i=>{
      if(!close(a,o,spec.range,spec.height))return;
      const last=i===hits.length-1;
      let push=last?spec.push:0;
      if(era===0&&!last&&!o.guard)push=-clamp(distance(a,o)-180,0,305);
      if(era===1&&!last){
        // The advancing shield line carries the target ahead. The initial
        // range check is made once for the charge, never increased on a miss.
        push=34;
        a.x+=dir*push;
      }
      fx.x=o.x;
      hit(p,hits[i],push,{dir,ultimate:true,pulse:!last,knockdown:last});
    };
    hits.forEach((_,i)=>i?schedule(i*step,()=>strike(i)):strike(i));
  }
  function strikeUltimate(s,p){
    const era=s.id===history && Roster[p.k].id===history ? p.castEra??p.era??0 : 0;
    if(s.id===history)delete p.castEra;
    const spec=s.id===history?legacies[era]:profiles[s.id].ult, o=players[1-p.i], dir=p.dir;
    const a={p,s,dir,spec,x:p.x};
    if(s.id===stage)openShow(p);
    schedule(s.pack.heritage.origins.ultimate.ms/1000,()=>{
      const caught=close(a,o,spec.range,spec.height);
      const fx=cue(s,p,"ultimate",caught?o.x:ahead(a,247),ground-130-(caught?o.y:0),dir,era);
      if(s.id===pol)return grab(a,o,true);
      if(s.id===stage){
        const power=spec.power+30*(p.applause||0);
        if(caught && hit(p,power,spec.push,{dir,ultimate:true}) && p.applause)p.applause=0;
        return;
      }
      if(!caught)return;
      if(s.id===history)return legacy(a,o,fx,era);
      const amounts=s.id===geo?[92,spec.power-92]:[75,67,spec.power-142];
      const step=s.id===geo?.235:.133;
      const strike=i=>{
        if(!close(a,o,spec.range,spec.height))return;
        const last=i===amounts.length-1;
        fx.x=o.x;
        if(last && s.id===geo && !ScienceCombat.armored(o))o.vy=-885;
        hit(p,amounts[i],last?spec.push:0,{dir,ultimate:true,pulse:!last,
          lift:!last&&i===0,knockdown:last});
      };
      amounts.forEach((_,i)=>i?schedule(i*step,()=>strike(i)):strike(i));
    });
  }
  function tick(dt){
    if(zones.length)fields(dt);
    for(let i=later.length-1;i>=0;i--){
      if(later[i].at>world+EPS)continue;
      later.splice(i,1)[0].run();
    }
    let closing=false;
    for(let i=shows.length-1;i>=0;i--){
      const {p,show}=shows[i];
      show.left=5-(world-show.start);
      if(show.left>EPS)continue;
      shows.splice(i,1);
      closeLedger(p,show);
      closing=true;
    }
    if(closing){
      landed=false;
      change("encore");
      tone(262,131,.27,"triangle");
    }
  }
  function incoming(p){
    return zones.some(z=>z.kind==="typhoon" && z.owner!==p.i && Math.abs(p.x-z.x)<=z.radius);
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
    registerCombat(s.id,{normals,normalFX,confirm,init,skill,groundOnly:[true,true],
      mobility:s.id===pol?["skill2"]:s.id===econ?["skill1"]:[],tones:cfg.tones,
      prepare:s.id===history?p=>{p.castEra=p.era}:undefined,
      resolve:p=>strikeUltimate(s,p),
      // One global scheduler for projectiles, doubles and post-cut scenes.
      ...(s.id===history?{tick,reset}:{})});
  }
  return Object.freeze({advanceEncore,encoreMs,landMs,strikeMs,preview,previewDuration,descriptions,profiles,incoming,range,ultimateSpec,zones,slide,credit,earn});
})();
