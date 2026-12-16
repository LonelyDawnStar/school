// SCIENCE IMPACT. Simulation time owns all contacts. The renderer reads these
// same positions and ages without advancing a projectile or applying damage.
const ScienceCombat = (() => {
  "use strict";
  const eps=1e-8;
  const rules=Object.freeze({
    dash:425, dashTime:.32, dashReach:145, dashBase:75, dashBonus:70,
    recoil:140, recoilTime:.22, pet:555, petTime:.39, petDamage:105,
    period:.4, amplitude:184, travel:.15, pulse:45, final:75,
    orb:1150, orbRange:640, charge:3, aa:145, aaExtra:70, ab:95,
    shieldTime:2, shield:.35, strongShield:.55, weaken:.25,
    iceTime:1.6, iceRange:595, iceTick:30, slow:.5, chainRange:720, chain:260,
    arrow:1550, arrowRange:790, splitTime:.175, splitSpeed:1200, slope:.17,
    splitRange:850, splitDamage:120, seedTime:.42, seedRange:690, seedDamage:75, seedCooldown:7,
    dna:1450, dnaRange:990, dnaDamage:240, root:1,
  });
  const hazards=[], scheduled=[];
  const front=(x,dir,o,range,height)=>{
    const gap=(o.x-x)*dir;
    return gap>=0 && gap<=range && o.y<=height;
  };
  function init(p) {
    p.shield=p.absorption=p.weaken=p.root=p.slow=0;
    if (Roster[p.k].id==="chemistry")
      p.lab={stock:2,first:null,second:null,recharge:0,special:0,reaction:null};
  }
  function age(p,dt) {
    if (p.shield) p.shield=Math.max(0,p.shield-dt);
    if (p.weaken) p.weaken=Math.max(0,p.weaken-dt);
    if (p.root) p.root=Math.max(0,p.root-dt);
    if (p.slow) p.slow=Math.max(0,p.slow-dt);
    const lab=p.lab;
    if (!lab) return;
    if (lab.reaction && (lab.reaction.ttl-=dt)<=0) lab.reaction=null;
    if (lab.stock<2) {
      lab.recharge-=dt;
      if (lab.recharge<=eps) lab.recharge=++lab.stock===2 ? 0 : rules.charge+lab.recharge;
      p.cd.fill(lab.stock ? 0 : lab.recharge);
    }
  }
  function power(p,o,damage,options) {
    // Perfect guard and ordinary guard have already been evaluated. Chain
    // Reaction ignores absorption, never the perfect-guard zero.
    if ((!o.shield || options.pierce) && !p.weaken) return damage;
    if (o.shield && !options.pierce) damage*=1-o.absorption;
    if (p.weaken) damage*=1-rules.weaken;
    return Math.round(damage);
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
          if (!p.pending && p.activeAt===stamp && p.action===32 && p.chain===n)
            p.landed=landed && !p.stun;
          return false;
        }
        return (h.x-h.from)*h.dir<h.range;
      },
    });
    return true;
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
    o.root=rules.root;
    o.stepTime=o.stepBuffered=o.jumpBuffer=0;
    if (id==="bio-bind") {
      const growth=Roster[k].pack.fx["bio-root"].ms/1000;
      later(growth,()=>status(p,k,id,o,Math.max(0,rules.root-growth)));
    } else status(p,k,id,o,rules.root);
  }
  function freeze(a,p,o,strong) {
    const x=a.x+a.dir*clamp((o.x-a.x)*a.dir,0,rules.iceRange);
    const ice=add("chem-bb",p,p.k,x,ground,a.dir,{life:rules.iceTime,repeat:true});
    let next=0, bound=false;
    ice.advance=(h,p,o)=>{
      const inside=Math.abs(o.x-x)<=176 && o.y<=70;
      if (inside && !strong && !o.guard && !o.wake && !o.recover) o.slow=.08;
      // The field keeps its cadence while empty. Missed pulses never queue.
      if (next>=4 || h.age+eps<next*rules.iceTime/4) return;
      next++;
      if (!inside) return;
      if (hit(p,rules.iceTick,0,{dir:a.dir,contactY:ground-44,scienceImpact:"tick"}) && strong && !bound) {
        bound=true;
        bind(p,p.k,o,"chem-bb-plus");
      }
    };
  }
  function mix(a,p,o,id,strong) {
    if (id==="bb") return freeze(a,p,o,strong);
    const center=a.x+a.dir*(id==="aa"?240:190), y=ground-137;
    if (id==="aa") {
      add("chem-aa",p,p.k,center,y,a.dir,{scale:strong ? 1.16:.9});
      const range=strong ? 480:400;
      if (front(a.x,a.dir,o,range,240)) hit(p,rules.aa,strong?0:75,{dir:a.dir});
      if (strong) later(.20,()=>{
        add("chem-aa-plus",p,p.k,center,y,a.dir);
        if (front(a.x,a.dir,o,range,240)) hit(p,rules.aaExtra,80,{dir:a.dir});
      });
    } else {
      add("chem-ab",p,p.k,center,y,a.dir);
      p.absorption=strong?rules.strongShield:rules.shield;
      p.shield=rules.shieldTime;
      status(p,p.k,strong?"chem-ab-plus":"chem-shield",p,p.shield);
      if (front(a.x,a.dir,o,395,218) && hit(p,rules.ab,210,{dir:a.dir}) && strong) {
        o.weaken=rules.shieldTime;
        status(p,p.k,"chem-weaken",o,o.weaken,281);
      }
    }
  }
  function reagent(p,slot) {
    const lab=p.lab, value=6+slot;
    if (!lab.stock) return;
    if (lab.stock===2) lab.recharge=rules.charge;
    lab.stock--;
    p.cd.fill(lab.stock?0:lab.recharge);
    if (lab.first===null) {
      lab.first=value;
      lab.reaction=null;
      cast(p,slot,"chemistry"+(slot+1),(a,p,o,point)=>{
        add(slot?"chem-load-b":"chem-load-a",p,p.k,point.x,point.y,a.dir,{
          advance(){return lab.first===value;},
        });
      });
      return;
    }
    const strong=lab.special>0;
    const id=ScienceArt.combination(lab.first,value);
    lab.reaction={id:ScienceArt.combination(lab.first,value,strong),first:lab.first,second:value,ttl:.86};
    lab.first=null;
    if (strong) lab.special--;
    cast(p,slot,"mix",(a,p,o)=>mix(a,p,o,id,strong),"mix");
  }
  function chain(p,k,point,dir,targetX,from) {
    if (p.lab) p.lab.special=2;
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
    const target=a.x+a.dir*clamp((o.x-a.x)*a.dir,0,rules.seedRange);
    add("bio-seed",p,p.k,point.x,point.y,a.dir,{
      life:rules.seedTime,repeat:true,
      advance(h,p,o) {
        const u=clamp(h.age/rules.seedTime), dy=ground-point.y;
        h.x=point.x+(target-point.x)*u;
        h.y=point.y+dy*u-108*4*u*(1-u);
        h.angle=a.dir*Math.atan2(dy-432*(1-2*u),Math.abs(target-point.x));
        if (u+eps<1) return;
        add("bio-root",p,p.k,target,ground,a.dir);
        if (Math.abs(o.x-target)<=91 && o.y<=62 &&
            hit(p,rules.seedDamage,0,{dir:a.dir,contactY:ground-41})) bind(p,p.k,o,"bio-bind");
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
      cast(p,slot,"physics"+(slot+1),slot?detach:accelerate);
    },
    resolve:ultimate("physics",oscillation),
  });
  registerCombat("chemistry",{
    normals:normalString([32,32,46],Array(3).fill(rules.orbRange),[8,12,77],[202,216,224],0),
    tones:[409,1085],groundOnly:[true,true],skill:reagent,resolve:ultimate("chemistry",chain),
  });
  registerCombat("biology",{
    normals:normalString([30,30,45],Array(3).fill(rules.arrowRange),[8,12,68],[161,220,131],0),
    tones:[583,952],groundOnly:[true,true],
    skill(p,slot) {
      p.cd[slot]=slot?rules.seedCooldown:5;
      cast(p,slot,"biology"+(slot+1),slot?seed:split);
    },
    resolve:ultimate("biology",dna),
  });
  return Object.freeze({rules,hazards,init,age,normal,power,fade,orbit,petPose,
    speed:p=>p.slow>eps?rules.slow:1, rooted:p=>p.root>eps});
})();
