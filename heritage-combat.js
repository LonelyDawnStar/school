// Use the same action markers in combat, the gallery and the pre-match guide.
// Projectiles, fields and resources advance only on the fight clock.
const HeritageCombat = (() => {
  "use strict";
  const EPS=1e-8;
  const history="world-history", geo="geography", pol="politics", econ="economics", ethics="ethics";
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
  const profiles={
    [history]:{
      damage:[48,43,63],reach:[242,254,278],push:[14,16,92],tones:[408,820],cd:[5,6],
      shot:relics[0], slam:{range:305,power:95,push:148},
      ult:legacies[0],
      notes:["유물봉 3연타","모래 · 방패 · 화포","전환·스킬 1 준비","문명별 궁극기"]
    },
    [geo]:{
      damage:[41,42,57],reach:[252,267,286],push:[13,18,112],tones:[552,1130],cd:[5,6],
      shot:{range:560,power:80,push:22,travel:.38,height:65,duration:3},
      slam:{range:290,power:105,remote:125,push:64,radius:115},
      ult:{range:790,power:282,push:114,height:265,radius:145},
      notes:["바람 3연타","다시 눌러 단층 고정","단층 위에서 강화","발밑의 경계 고정"]
    },
    [pol]:{
      damage:[49,43,62],reach:[244,260,276],push:[12,18,96],tones:[231,510],cd:[4.5,6],
      shot:{range:505,power:105,push:55,delay:1.3,travel:.32,height:95},
      slam:{range:305,power:90,grab:130,pullTo:145,push:102},
      ult:{range:410,power:290,push:126,height:0},
      notes:["방패와 주먹","1.3초 뒤 늑대 돌진","늑대 대기 중 방어 잡기","지상 방어 관통"]
    },
    [econ]:{
      damage:[42,43,60],reach:[245,264,282],push:[13,16,82],tones:[725,1230],cd:[5,6],
      shot:{range:475,power:90,push:42,travel:.28,height:155,maturity:2},
      slam:{range:380,power:85,early:100,mature:145,refund:2,push:60},
      ult:{range:730,power:280,push:95,height:212},
      notes:["3타 적중 시 예금","적중 2초 뒤 만기","조기 단축 · 만기 강화","바코드 2타와 도장"]
    },
    [ethics]:{
      damage:[42,43,55],reach:[245,260,280],push:[14,16,96],tones:[349,988],cd:[5,6],
      shot:{range:440,power:90,sweet:125,push:54,min:220,max:340},
      slam:{range:320,power:85,push:0,step:160,target:280},
      ult:{range:660,power:285,push:88,height:235},
      notes:["문답 3연타","거리 220~340 강화","간격 280을 향해 이동","방어 가능한 단일 타격"]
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
    if(id===econ)p.deposit=null;
  }
  function range(p,slot){
    const id=Roster[p.k].id, {shot,slam}=profiles[id];
    if(!slot)return id===history?relics[p.era??0].range:shot.range;
    if(id===ethics)return slam.range+slam.step;
    const fault=id===geo && field(p,"fault");
    return fault?Math.abs(fault.x-p.x)+fault.radius:slam.range;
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
    if(key==="skill1"){
      const travel=profiles[id].shot.travel;
      const dx=travel ? 50+220*clamp(age/(1000*travel)) : id===ethics?220:162;
      point={dx,dy:id===geo||id===pol?0:-135};
    }else if(key==="skill2")point={dx:id===geo?175:id===pol?152:id===ethics?160:190,dy:0};
    else if(key==="ultimate")point={dx:id===pol?205:230,dy:-130};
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
  function save(p){
    // A second clean hit cannot restart a nearly mature deposit.
    p.deposit??=world+profiles[econ].shot.maturity;
  }
  function deposit(p){
    return p.deposit==null?0:world+EPS<p.deposit?1:2;
  }
  function confirm(p,o,n){
    if(n===3 && Roster[p.k].id===econ)save(p);
  }
  function balanced(p){
    const d=Math.abs(players[1-p.i].x-p.x), {min,max}=profiles[ethics].shot;
    return d+EPS>=min && d<=max+EPS;
  }
  const later=[],zones=[];
  function schedule(delay,run){later.push({at:world+delay,run});}
  function reset(){later.length=zones.length=0;}
  function field(p,kind){
    return zones.find(z=>z.owner===p.i && z.kind===kind && world+EPS<z.born+z.duration);
  }
  function remove(z){
    const i=zones.indexOf(z);
    if(i>=0)zones.splice(i,1);
  }
  function zone(a,kind,x,radius,duration){
    const z={kind,owner:a.p.i,dir:a.dir,x,radius,duration,left:duration,born:world};
    zones.push(z);
    return z;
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
  // The second press is accepted during the first cast's recovery and cooldown.
  // Record the request during hitstop, but do not change the field until play resumes.
  function capture(p,name){
    if(name!=="skill1" || Roster[p.k].id!==geo || p.stun || p.recover || Combat12.skillsLocked)return false;
    const wave=field(p,"wave");
    if(!wave)return false;
    wave.plant=true;
    return true;
  }
  // Sweep the leading edge on each simulation slice. Direction and origin
  // belong to the launch, even if the owner is subsequently hit or turns.
  function launch(a,o,kind){
    const {s,p,dir,spec}=a, receipt=s.id===econ;
    const fx=cue(s,p,"skill1",a.x,ground-(receipt?132:0),dir);
    const z=zone(a,kind,a.x,0,spec.travel);
    let prev=0, priorTarget=distance(a,o);
    function fly(){
      const next=z.plant?prev:spec.range*clamp((world-z.born)/spec.travel);
      const d=distance(a,o);
      const contact=!z.plant && !o.wake && !o.recover && o.y<=spec.height &&
        priorTarget>=prev-EPS && d<=next+EPS;
      z.x=fx.x=clamp(a.x+dir*(contact?d:next),0,W);
      if(!contact && !z.plant && next+EPS<spec.range && z.x>0 && z.x<W){
        prev=next;priorTarget=d;
        schedule(0,fly);
        return;
      }
      remove(z);
      fx.frame=world-z.born;
      fx.fade=fx.ttl=Math.min(fx.ttl,.1);
      if(contact && hit(p,spec.power,spec.push,{dir}) && receipt)save(p);
      if(s.id===geo){
        remove(field(p,"fault"));
        zone(a,"fault",z.x,profiles[geo].slam.radius,spec.duration);
      }
    }
    fly();
  }
  function geography(a,o,slot){
    const {s,p,dir,spec}=a;
    if(!slot)return launch(a,o,"wave");
    const fault=field(p,"fault");
    const x=fault?fault.x:a.x+(spec.range-spec.radius)*dir;
    remove(fault);
    cue(s,p,"skill2",x,ground,dir,fault?1:0);
    if(Math.abs(o.x-x)<=spec.radius+EPS && o.y<=195)
      hit(p,fault?spec.remote:spec.power,spec.push,{dir});
  }
  function politics(a,o,slot){
    const {s,p,dir,spec}=a;
    if(!slot){
      const wolf=zone(a,"wolf",a.x,0,spec.delay);
      schedule(spec.delay,()=>{
        if(!zones.includes(wolf))return;
        remove(wolf);
        launch(a,o,"rush");
      });
      return;
    }
    const grab=a.wolf && o.guard;
    cue(s,p,"skill2",ahead(a,spec.range/2),ground,dir,grab?1:0);
    if(!close(a,o,spec.range,a.wolf?0:145) || o.recover || o.wake)return;
    if(grab){
      o.guard=false;
      o.justUntil=-1;
    }
    const push=grab?Math.min(0,spec.pullTo-distance(a,o)):spec.push;
    hit(p,grab?spec.grab:spec.power,push,{dir});
  }
  function economics(a,o,slot){
    const {s,p,dir,spec}=a;
    if(!slot)return launch(a,o,"receipt");
    const state=deposit(p);
    p.deposit=null;
    if(state===1)p.cd[0]=Math.max(0,p.cd[0]-spec.refund);
    cue(s,p,"skill2",ahead(a,spec.range/2),ground,dir,state);
    const power=[spec.power,spec.early,spec.mature][state];
    if(close(a,o,spec.range,172))hit(p,power,spec.push,{dir});
  }
  function dialogue(a,o,slot){
    const {s,p,dir,spec}=a, sweet=!slot && balanced(p);
    cue(s,p,slot?"skill2":"skill1",ahead(a,spec.range/2),ground-(slot?0:135),dir,+sweet);
    if(close(a,o,spec.range,170))hit(p,sweet?spec.sweet:spec.power,spec.push,{dir});
  }
  const actions={[history]:historyMove,[geo]:geography,[pol]:politics,[econ]:economics,[ethics]:dialogue};
  function skill(p,slot){
    const s=Roster[p.k], {id}=s, cfg=profiles[id], move=slot?"skill2":"skill1";
    const variant=id===history&&!slot?p.era:0;
    const spec=id===history&&!slot?relics[variant]:slot?cfg.slam:cfg.shot;
    // Reserve a waiting wolf at command time, before L's windup can expire it.
    const wolf=id===pol && slot && field(p,"wolf");
    if(wolf)remove(wolf);
    const shift=id===ethics && slot ?
      clamp(distance(p,players[1-p.i])-spec.target,-spec.step,spec.step):0;
    p.cd[slot]=cfg.cd[slot];
    p.lock=s.pack.characters[id][move].ms/1000;
    p.vy=0;
    animate(p,48+8*slot,p.lock);
    p.cast={kind:id+(slot+1),active:s.pack.heritage.origins[move].ms/1000,x:p.x,dir:p.dir,
      s,spec,variant,threat:id===pol&&!slot?0:range(p,slot),fired:false,
      tick(p,o,t){
        if(this.fired)return;
        if(spec.step&&!ScienceCombat.rooted(p)){
          const progress=1-(1-clamp(t/this.active))**2;
          if(id===ethics){
            p.x=clamp(this.x+this.dir*shift*progress,100,1180);
          }else{
            const step=spec.step*progress;
            p.x=ahead(this,Math.max(distance(this,p),Math.min(step,distance(this,o)-118)));
          }
        }
        if(t+EPS<this.active)return;
        this.fired=true;
        actions[id]({s,spec,p,dir:this.dir,x:p.x,variant,wolf:!!wolf},o,slot);
      }};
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
    const delay=s.pack.heritage.origins.ultimate.ms/1000;
    // Pin the boundary on return from the film. It does not follow a dash,
    // even when a copied Geography ultimate belongs to Informatics.
    const pinned=s.id===geo && distance(a,o)>=0 && distance(a,o)<=spec.range+EPS;
    const x=pinned?o.x:s.id===pol?a.x+dir*spec.range/2:ahead(a,247);
    if(pinned)zone(a,"pangaea",x,spec.radius,delay);
    if(s.id===pol){
      // A cut can pre-empt the exact slice when a waiting wolf would launch.
      remove(zones.find(z=>z.owner===p.i && z.kind==="wolf"));
      zone(a,"vote",x,spec.range/2,delay);
    }
    schedule(delay,()=>{
      const caught=close(a,o,spec.range,spec.height);
      const area=s.id===pol || s.id===geo;
      const fx=cue(s,p,"ultimate",!area && caught?o.x:x,ground-130-(!area && caught?o.y:0),dir,era);
      if(s.id===geo){
        if(pinned && Math.abs(o.x-x)<=spec.radius+EPS && o.y<=spec.height)
          hit(p,spec.power,spec.push,{dir,ultimate:true});
        return;
      }
      if(s.id!==econ && !caught)return;
      if(s.id===history)return legacy(a,o,fx,era);
      if(s.id===pol && !o.recover && !o.wake){
        o.guard=false;
        o.justUntil=-1;
      }
      if(s.id!==econ)return hit(p,spec.power,spec.push,{dir,ultimate:true});
      // Recheck the range for each barcode and the stamp, even after a miss.
      const strike=last=>{
        if(!close(a,o,spec.range,spec.height))return;
        fx.x=o.x;
        hit(p,last?spec.power-140:70,last?spec.push:0,{dir,ultimate:true,pulse:!last,knockdown:last});
      };
      strike(false);
      schedule(.133,()=>strike(false));
      schedule(.266,()=>strike(true));
    });
  }
  function tick(){
    for(let i=later.length-1;i>=0;i--){
      if(later[i].at>world+EPS)continue;
      later.splice(i,1)[0].run();
    }
    for(let i=zones.length-1;i>=0;i--){
      const z=zones[i];
      z.left=z.duration-(world-z.born);
      if(z.left<EPS)zones.splice(i,1);
    }
  }
  function incoming(p){
    return zones.some(z=>{
      if(z.owner===p.i)return false;
      if(z.kind==="fault")return false;
      if(z.radius)return Math.abs(p.x-z.x)<=z.radius;
      const d=(p.x-z.x)*z.dir;
      return d>=0 && (z.kind==="wolf"?z.left<.28 && d<=profiles[pol].shot.range:d<260);
    });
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
      mobility:s.id===ethics?["skill2"]:[],tones:cfg.tones,
      prepare:s.id===history?p=>{p.castEra=p.era}:undefined,
      resolve:p=>strikeUltimate(s,p),
      // One global scheduler for projectiles, fields and post-cut impacts.
      ...(s.id===history?{tick,reset}:{})});
  }
  return Object.freeze({preview,previewDuration,descriptions,profiles,incoming,range,ultimateSpec,
    zones,field,capture,balanced,deposit});
})();
