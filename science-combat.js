// CHEMICAL REACTION. Simulation time owns all contacts. The renderer reads these
// same positions and ages without advancing a projectile or applying damage.
const ScienceCombat = (() => {
  "use strict";
  const eps=1e-8;
  const rules=Object.freeze({
    dash:425, dashTime:.32, dashReach:145, dashBase:75, dashBonus:70,
    recoil:140, recoilTime:.22, pet:555, petTime:.39, petDamage:105,
    period:.4, amplitude:184, travel:.15, pulse:45, final:75,
    orb:1150, orbRange:640, charge:2.5, refund:.30, releaseHold:1/30, red:55, blue:45,
    aa:120, aaPlus:180, ab:85, abPlus:120, bb:75, bbPlus:110,
    radius:158, bigRadius:224, shieldTime:2, shield:80, strongShield:150,
    slowTime:.8, slow:.75, strongRoot:1.5, badgeTime:.86, chainRange:720, chain:250,
    arrow:1550, arrowRange:790, splitTime:.175, splitSpeed:1200, slope:.17,
    splitRange:850, splitDamage:120, seedTime:.42, seedTrack:.27,
    seedRange:781, seedRadius:91, seedDamage:75, seedCooldown:7,
    dna:1450, dnaRange:990, dnaDamage:240, root:1,
  });
  const hazards=[], scheduled=[];
  const front=(x,dir,o,range,height)=>{
    const gap=(o.x-x)*dir;
    return gap>=0 && gap<=range && o.y<=height;
  };
  function init(p) {
    p.shield=p.absorption=p.root=p.slow=0;
    if (Roster[p.k].id==="chemistry")
      p.lab={stock:2,first:null,second:null,recharge:0,special:0,barrier:0,reaction:null};
  }
  function refill(p,dt) {
    const lab=p.lab;
    if (!lab || lab.stock===2) return;
    lab.recharge-=dt;
    while (lab.stock<2 && lab.recharge<=eps) {
      lab.stock++;
      lab.recharge=lab.stock===2?0:rules.charge+lab.recharge;
    }
    p.cd.fill(lab.stock?0:lab.recharge);
  }
  function age(p,dt) {
    if (p.shield && (p.shield-=dt)<=eps) p.shield=p.absorption=0;
    if (p.root) p.root=Math.max(0,p.root-dt);
    if (p.slow) p.slow=Math.max(0,p.slow-dt);
    const lab=p.lab;
    if (!lab) return;
    if (lab.reaction && (lab.reaction.ttl-=dt)<=eps) lab.reaction=null;
    refill(p,dt);
  }
  function power(p,o,damage,options) {
    // Ordinary guard is already applied. The perfect guard's zero never
    // consumes the shield. Piercing skills bypass it without erasing it.
    if (!o.shield || options.pierce || damage<=0) return damage;
    const blocked=Math.min(damage,o.absorption);
    o.absorption-=blocked;
    if (o.absorption<=0) o.shield=0;
    return damage-blocked;
  }
  function add(id,p,k,x,y,dir,extra={}) {
    const h={id,owner:p.i,k,x,y,dir,age:0,life:Roster[k].pack.fx[id].ms/1000,...extra};
    hazards.push(h);
    return h;
  }
  function later(delay,fire) {
    scheduled.push({at:world+delay,fire});
  }
  function reset() { hazards.length=scheduled.length=0; }
  function tick(dt) {
    // A splitting arrow or a landing seed can append new objects. They start
    // at age zero and have their first simulation step on the next tick.
    for (let i=hazards.length-1;i>=0;i--) {
      const h=hazards[i], p=players[h.owner], o=players[1-h.owner];
      const previous=h.age===0 && h.from!=null && !h.branch ? h.from:h.x;
      h.age+=dt;
      if (h.advance?.(h,p,o,previous)===false || h.age+eps>=h.life) hazards.splice(i,1);
    }
    for (let i=scheduled.length-1;i>=0;i--) {
      if (world+eps<scheduled[i].at) continue;
      scheduled.splice(i,1)[0].fire();
    }
  }
  function fade(dt) {
    // Knockout may leave visual tails, never run collision callbacks here.
    scheduled.length=0;
    for (let i=hazards.length-1;i>=0;i--) {
      const h=hazards[i];
      h.age+=dt;
      if (h.age+eps>=h.life || h.vfx?.finished(h.age*1000)) hazards.splice(i,1);
    }
  }
  function cast(p,slot,kind,release,move=slot ? "skill2":"skill1") {
    const {pack,id}=Roster[p.k];
    const duration=pack.characters[id][move].ms/1000;
    const a={kind,x:p.x,dir:p.dir,active:pack.science.origins[move].ms/1000,fired:false,
      tick(p,o,t) {
        if (t+eps<this.active) return;
        if (!this.fired) {
          this.fired=true;
          const point=ScienceArt.origin(Roster[p.k],move,p.x,ground-p.y,this.dir,SCALE);
          release(this,p,o,point);
        }
        this.move?.(p,o,t-this.active);
      }};
    p.cast=a;
    p.lock=duration;
    p.vy=0;
    animate(p,48+8*slot,duration);
  }
  // A shot can start slightly beyond a point-blank opponent's center. Sweep
  // from the fighter on its first step and from the last center thereafter.
  function crosses(h,o,previous,radius=32,x=h.x,y=h.y) {
    const gap=(o.x-h.from)*h.dir, height=ground-y-o.y;
    return gap>=0 && gap<=h.range && height>=-12 && height<=254 &&
      (o.x-previous)*h.dir>=-radius && (o.x-x)*h.dir<=radius;
  }
  function normal(p,o,n) {
    const subject=Roster[p.k], arrow=subject.id==="biology";
    if (!arrow && subject.id!=="chemistry") return false;
    const point=ScienceArt.origin(subject,"normal"+n,p.x,ground-p.y,p.dir,SCALE);
    const a=STRINGS[p.k][n-1], speed=arrow ? rules.arrow:rules.orb;
    const stamp=p.activeAt;
    add(arrow?"bio-arrow":"chem-shot",p,p.k,point.x,point.y,p.dir,{
      from:p.x,range:a.range,life:a.range/speed+.05,repeat:true,
      advance(h,p,o,previous) {
        h.x=point.x+h.dir*speed*h.age;
        if (crosses(h,o,previous)) {
          const landed=hit(p,a.damage,a.push,{normal:n,contactY:h.y,dir:h.dir});
          if (landed && !arrow) {
            refill(p,rules.refund);
            if (n===3) add("chem-aa",p,p.k,o.x,h.y,h.dir,{scale:.36});
          }
          if (!p.pending && p.activeAt===stamp && p.action===32 && p.chain===n)
            p.landed=landed && !p.stun;
          return false;
        }
        return (h.x-h.from)*h.dir<h.range;
      },
    });
    return true;
  }

  // The cast owns immunity, so a cut-in, KO or expiry cannot leave a timer
  // on the fighter. Already rooted fighters cannot start a movement skill.
  function armored(p) {
    return p.cast?.kind==="physics1" && p.remain>eps;
  }
  function accelerate(a,p) {
    const trail=add("phy-boost",p,p.k,p.x,ground-p.y,a.dir);
    let distance=0;
    a.move=(p,o,t)=>{
      trail.x=p.x;
      if (a.stopped || p.root>eps) return;
      const step=rules.dash*clamp(t/rules.dashTime)**2-distance;
      const room=(o.x-p.x)*a.dir-rules.dashReach;
      const before=p.x;
      p.x=clamp(p.x+a.dir*Math.max(0,Math.min(step,room)),100,W-100);
      trail.x=p.x;
      distance+=Math.abs(p.x-before);
      if (front(p.x,a.dir,o,rules.dashReach,205)) {
        a.stopped=true;
        hit(p,rules.dashBase+Math.round(rules.dashBonus*distance/rules.dash),80,{dir:a.dir});
      }
    };
    a.stop=()=>{trail.life=trail.age;};
  }
  function petPose(t) {
    const u=clamp(t/rules.petTime);
    const recoil=rules.recoil*(1-(1-clamp(t/rules.recoilTime))**2);
    const reach=rules.pet-105;
    const dx=u<.5 ? reach*Math.sin(u*Math.PI) : (reach+recoil)*Math.sin(u*Math.PI)-recoil;
    return {dx,dy:-33*Math.sin(u*Math.PI),dir:u<.5?1:-1,recoil};
  }
  function detach(a,p,o,point) {
    add("phy-recoil",p,p.k,point.x,point.y,a.dir);
    a.move=(p,o,t)=>{
      if (p.root<=eps) p.x=clamp(a.x-a.dir*petPose(t).recoil,100,W-100);
    };
    add("phy-puppy",p,p.k,point.x,point.y,a.dir,{
      life:rules.petTime,from:a.x,range:rules.pet,
      advance(h,p,o,previous) {
        const pose=petPose(h.age);
        h.x=point.x+a.dir*pose.dx;
        h.y=point.y+pose.dy;
        h.dir=a.dir*pose.dir;
        if (pose.dir===-1) {
          h.x+=(p.x-a.x+a.dir*pose.recoil)*clamp(2*h.age/rules.petTime-1);
        } else if (!h.spent && crosses(h,o,previous,36)) {
          h.spent=true;
          hit(p,rules.petDamage,62,{dir:h.dir,contactY:h.y});
        }
      },
    });
  }
  function orbit(t) {
    const angle=t*2*Math.PI/rules.period;
    return {dx:rules.amplitude*Math.cos(angle),dir:Math.sin(angle)>=0?-1:1};
  }
  function oscillation(p,k,point,dir,targetX) {
    const y=ground-141, life=3*rules.period;
    const pet=add("phy-puppy",p,k,point.x,point.y,dir,{
      life:rules.travel+life,scale:.65,repeat:true,passes:0,
      advance(h,p,o) {
        const t=h.age-rules.travel;
        if (t<0) {
          const u=h.age/rules.travel;
          h.x=point.x+(targetX+rules.amplitude-point.x)*u;
          h.y=point.y+(y-point.y)*u-45*Math.sin(Math.PI*u);
          h.scale=.65+.45*u;
          return;
        }
        const pose=orbit(t);
        h.x=targetX+pose.dx; h.y=y; h.dir=pose.dir; h.scale=1.1;
        // Each crossing has exactly one contact opportunity, even when
        // clock rounding would otherwise skip the center between two ticks.
        if (h.passes>=6 || t+eps<(h.passes+.5)*rules.period/2) return;
        const final=++h.passes===6;
        if (Math.abs(o.x-targetX)>95 || o.y>245) return;
        const landed=hit(p,final?rules.final:rules.pulse,final?105:0,{
          ultimate:true,dir:h.dir,contactY:y,scienceSource:"physics",scienceImpact:final?"final":"pulse",
        });
        if (landed && final) add("phy-final",p,k,o.x,y,h.dir);
      },
    });
    later(rules.travel,()=>{
      const duration=Roster[k].pack.fx["phy-oscillation"].ms/1000;
      add("phy-oscillation",p,k,targetX,y,1,{life,scale:rules.amplitude/215,repeat:true,
        fxAge:duration/4,advance(h){h.fxAge=duration*(.25+(pet.age-rules.travel)/rules.period);}});
    });
  }

  function status(p,k,id,target,time,offset=0) {
    add(id,p,k,target.x,ground-target.y-offset,p.dir,{life:time,repeat:true,
      advance(h){h.x=target.x; h.y=ground-target.y-offset;}});
  }
  function bind(p,k,o,id) {
    if (armored(o)) return;
    o.root=rules.root;
    o.stepTime=o.stepBuffered=o.jumpBuffer=0;
    if (id==="bio-bind") {
      const growth=Roster[k].pack.fx["bio-root"].ms/1000;
      later(growth,()=>status(p,k,id,o,Math.max(0,rules.root-growth)));
    } else status(p,k,id,o,rules.root);
  }
  // Only a marker that actually released a flask spends a charge. Both the
  // first shot and the reaction use the same swept check as the molecular orb.
  function shield(p,strong) {
    p.absorption=strong?rules.strongShield:rules.shield;
    p.shield=rules.shieldTime;
    const token=++p.lab.barrier;
    add(strong?"chem-ab-plus":"chem-shield",p,p.k,p.x,ground-p.y,p.dir,{
      life:p.shield,repeat:true,barrier:token,
      advance(h){
        h.x=p.x; h.y=ground-p.y;
        return p.shield>eps && h.barrier===p.lab.barrier;
      },
    });
  }
  function chime(id,strong) {
    const [start,end]=id==="aa"?[410,95]:id==="ab"?[525,790]:[910,1480];
    tone(start,end,.19,"triangle");
    tone(start*1.5,end*1.5,.12,"sine");
    if (strong) tone(985,1970,.23,"sine");
  }
  function impact(h,p,o,direct) {
    const {formula:id,strong,dir,reagent}=h;
    const x=direct?o.x:h.x, y=direct?ground-o.y-122:h.y;
    const blast=id==="aa";
    // A splash at maximum range only earns the reaction portion. An opponent
    // never takes both a direct packet and a second overlapping splash.
    const splash=blast && Math.hypot(o.x-x,ground-o.y-122-y)<=(strong?rules.bigRadius:rules.radius);
    if (blast) {
      add("chem-aa",p,p.k,x,y,dir,{scale:strong?1.15:.92});
      if (strong) add("chem-aa-plus",p,p.k,x,y,dir);
    } else if (id==="ab") {
      add("chem-ab",p,p.k,x,y,dir);
    } else if (id==="bb") {
      add("chem-bb",p,p.k,x,ground,dir,{life:.50});
    } else if (reagent===6) {
      add("chem-aa",p,p.k,x,y,dir,{scale:.37});
    } else {
      add("chem-load-b",p,p.k,x,y,dir,{scale:.53,life:.24});
    }
    if (!direct && !splash) return;
    const base=direct?(reagent===6?rules.red:rules.blue):0;
    const bonus=id?rules[id+(strong?"Plus":"")]:0;
    const neutral=Combat[p.k].neutralPush;
    const far=!strong && Math.abs(o.x-h.from)>=neutral.threshold;
    const push=blast?76:id==="ab"?(far?neutral.far:neutral.near):0;
    const landed=hit(p,base+bonus,push,{dir,contactY:y,scienceSource:"chemistry"});
    if (!landed || armored(o)) return;
    if (direct && reagent===7) o.slow=Math.max(o.slow,rules.slowTime);
    if (id==="bb") {
      const duration=strong?rules.strongRoot:rules.root;
      o.root=Math.max(o.root,duration);
      o.stepTime=o.stepBuffered=o.jumpBuffer=0;
      status(p,p.k,"chem-bb-plus",o,duration);
    }
  }
  function launchReagent(a,p,point,value) {
    const lab=p.lab;
    if (!lab.stock) return;
    if (lab.stock===2) lab.recharge=rules.charge;
    lab.stock--;
    p.cd.fill(lab.stock?0:lab.recharge);
    const formula=ScienceArt.combination(lab.first,value);
    const strong=Boolean(formula && lab.special>0);
    if (formula) {
      lab.reaction={first:lab.first,second:value,strong,ttl:rules.badgeTime,
        id:ScienceArt.combination(lab.first,value,strong)};
      lab.first=null;
      if (strong) lab.special--;
      if (formula==="ab") shield(p,strong);
      chime(formula,strong);
    } else {
      lab.first=value;
      lab.reaction=null;
    }
    add("chem-shot",p,p.k,point.x,point.y,a.dir,{
      reagent:value,formula,strong,from:p.x,range:rules.orbRange,repeat:true,
      life:rules.orbRange/rules.orb+.1,
      advance(h,p,o,previous) {
        const distance=Math.min(h.range,(point.x-h.from)*h.dir+rules.orb*h.age);
        h.x=h.from+h.dir*distance;
        h.y=point.y+(ground-134-point.y)*clamp(h.age/.14);
        const direct=crosses(h,o,previous,24);
        if (!direct && distance<h.range) return;
        impact(h,p,o,direct);
        return false;
      },
    });
  }
  function reagent(p,slot) {
    if (!p.lab.stock) return;
    const mix=p.lab.first!=null;
    // When cancelling the first throw, keep its contact cel visible for
    // 1/30 s. Count that time toward mixing instead of delaying the shot.
    const overlap=mix && p.cast?.fired ? rules.releaseHold:0;
    cast(p,slot,mix?"mix":"chemistry"+(slot+1),
      (a,p,o,point)=>launchReagent(a,p,point,6+slot),
      mix?"mix":"skill"+(slot+1));
    p.remain-=overlap;
    p.lock-=overlap;
  }
  function chain(p,k,point,dir,targetX,from) {
    add("chem-load-s",p,k,point.x-31,point.y,dir);
    add("chem-load-s",p,k,point.x+31,point.y,dir);
    const x=from+dir*clamp((targetX-from)*dir,0,rules.chainRange);
    for (let i=-1;i<=1;i++) later(.10*(i+1),()=>{
      add("chem-chain",p,k,x+i*92*dir,ground-133+(i===0?20:-20),dir);
    });
    const o=players[1-p.i];
    if (front(from,dir,o,rules.chainRange,260))
      hit(p,rules.chain,90,{dir,ultimate:true,pierce:true,scienceSource:"chemistry",scienceImpact:"final"});
  }

  function split(a,p,o,point) {
    // All branches share a single claim. Crossing several lanes on the same
    // frame cannot multiply damage or bypass a block.
    let spent=false;
    const fly=(x,y,slope,branch)=>{
      add("bio-arrow",p,p.k,x,y,a.dir,{
        life:1,from:a.x,range:rules.splitRange,branch,repeat:true,angle:Math.atan(slope)*a.dir,
        advance(h,p,o,previous) {
          h.x=x+a.dir*rules.splitSpeed*h.age;
          h.y=y+rules.splitSpeed*h.age*slope;
          if (!spent && crosses(h,o,previous)) {
            spent=true;
            hit(p,rules.splitDamage,66,{dir:a.dir,contactY:h.y});
            return false;
          }
          if (!branch && h.age+eps>=rules.splitTime) {
            add("bio-split",p,p.k,h.x,h.y,a.dir);
            for (const dy of [-rules.slope,0,rules.slope]) fly(h.x,h.y,dy,true);
            return false;
          }
          return (h.x-h.from)*a.dir<h.range && h.y<ground;
        },
      });
    };
    fly(point.x,point.y,0,false);
  }
  function seed(a,p,o,point) {
    // The bow can turn until release. Range stays anchored to that position.
    const dx=o.x-p.x, dir=Math.sign(dx)||a.dir;
    if (dir!==a.dir) {
      p.dir=a.dir=dir;
      point=ScienceArt.origin(Roster[p.k],"skill2",p.x,ground-p.y,dir,SCALE);
    }
    const from=p.x, born=world, dy=ground-point.y;
    const aim=x=>clamp(x,from-rules.seedRange,from+rules.seedRange);
    let previous=0, feet=o.x;
    add("bio-seed",p,p.k,point.x,point.y,a.dir,{
      life:rules.seedTime,repeat:true,from,target:aim(feet),locked:false,
      advance(h,p,o) {
        // The projectile is born during this tick. Count only subsequent
        // simulation time and interpolate the foot position at 270 ms.
        h.age=world-born;
        if (!h.locked && h.age>previous) {
          const fraction=clamp((rules.seedTrack-previous)/(h.age-previous));
          h.target=aim(feet+(o.x-feet)*fraction);
          h.locked=h.age+eps>=rules.seedTrack;
          feet=o.x;
        }
        const u=clamp(h.age/h.life), last=previous/h.life;
        const vx=(h.target-h.x)/(1-last);
        h.x+=vx*(u-last);
        h.y=point.y+dy*u-108*4*u*(1-u);
        h.angle=dir*Math.atan2(dy-432*(1-2*u),dir*vx);
        previous=h.age;
        if (u+eps<1) return;
        add("bio-root",p,p.k,h.target,ground,dir);
        if (Math.abs(o.x-from)<=rules.seedRange && Math.abs(o.x-h.target)<=rules.seedRadius && o.y<=62 &&
            hit(p,rules.seedDamage,0,{dir,contactY:ground-41})) bind(p,p.k,o,"bio-bind");
      },
    });
  }
  function dna(p,k,point,dir,targetX,from,origin) {
    const vfx=ScienceLife.create(p,1000,point);
    const travel=Math.max(1,Math.abs(targetX-origin.x));
    let settled=false, previous=from;
    add("bio-dna",p,k,point.x,point.y,dir,{
      vfx,life:2,from,range:rules.dnaRange,
      advance(h,p,o){
        const elapsed=h.age*1000;
        if (!settled) {
          // Motion during recovery moves the hand, never the cast's hitbox.
          const x=origin.x+dir*rules.dna*h.age;
          const y=origin.y+(ground-140-origin.y)*clamp(rules.dna*h.age/travel);
          const blend=1-clamp(h.age/.15);
          h.x=x+(point.x-origin.x)*blend;
          h.y=y+(point.y-origin.y)*blend;
          if (crosses(h,o,previous,43,x,y)) {
            const landed=hit(p,rules.dnaDamage,90,{dir,ultimate:true,contactY:y,
              scienceSource:"biology",scienceImpact:"final"});
            vfx.resolve(landed,elapsed,o.x,y);
            settled=true;
          } else if ((x-from)*dir>=h.range || x<0 || x>W) {
            vfx.resolve(false);
            settled=true;
          }
          previous=x;
        }
        return !vfx.finished(elapsed);
      },
    });
  }

  // Cut recovery clears casts. Independent scheduled releases survive that
  // transition, taking the donor's feet for a projection and the real owner
  // for damage, healing, guard checks and combo attribution.
  function ultimate(id,launch) {
    const k=subjectIndex(id);
    return (p,o)=>{
      const dir=p.dir, from=p.x, targetX=p.targetX ?? o.x, copy=p.k!==k;
      // Resolve the owner's inventory once at cut exit. A projection copies
      // the ultimate attack, never the donor's private controller state.
      if (id==="chemistry" && !copy && p.lab) {
        p.lab.stock=p.lab.special=2;
        p.lab.recharge=0;
        p.cd.fill(0);
      }
      const x=copy?clamp(from+105*dir,71,W-71):from, y=copy?ground:ground-p.y;
      later(Roster[k].pack.science.origins.ultimate.ms/1000,()=>{
        const feetX=copy?x:p.x, feetY=copy?y:ground-p.y;
        const point=ScienceArt.origin(Roster[k],"ultimate",feetX,feetY,dir,SCALE);
        launch(p,k,point,dir,targetX,from,{x:point.x+(x-feetX),y:point.y+(y-feetY)});
      });
    };
  }
  registerCombat("physics",{
    mobility:["skill1","skill2"],
    normals:normalString([45,45,60],[238,252,275],[14,19,106],[180,192,226]),
    tones:[187,795],groundOnly:[true,true],tick,reset,
    skill(p,slot) {
      p.cd[slot]=5+slot;
      if (!slot) p.recoil=p.force=0;
      cast(p,slot,"physics"+(slot+1),slot?detach:accelerate);
    },
    resolve:ultimate("physics",oscillation),
  });
  registerCombat("chemistry",{
    normalStun:[.28,.30,.18], normalRecovery:.15,
    neutralPush:{threshold:300,near:210,far:100},
    normals:normalString([35,35,35],Array(3).fill(rules.orbRange),[8,12,25],[202,216,224],0),
    tones:[409,1085],groundOnly:[true,true],skill:reagent,resolve:ultimate("chemistry",chain),
  });
  registerCombat("biology",{
    normalStun:[.28,.28,.18], normalRecovery:.15,
    normals:normalString([30,30,45],Array(3).fill(rules.arrowRange),[8,12,25],[161,220,131],0),
    tones:[583,952],groundOnly:[true,true],
    skill(p,slot) {
      p.cd[slot]=slot?rules.seedCooldown:5;
      cast(p,slot,"biology"+(slot+1),slot?seed:split);
    },
    resolve:ultimate("biology",dna),
  });
  return Object.freeze({rules,hazards,init,age,normal,power,fade,orbit,petPose,armored,
    speed:p=>p.slow>eps?rules.slow:1, rooted:p=>p.root>eps});
})();
