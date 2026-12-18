// NEW CLASS. Physics belongs to the fighter and the round, never to a drawn
// sprite. The gallery samples the same paths without creating any hitboxes.
const NewClass = (() => {
  "use strict";
  const eps=1e-8;
  let hazards=[];
  const front=(a,b,reach,h)=> {
    const dx=(b.x-a.x)*a.dir;
    return dx>=0 && dx<=reach && b.y<=h;
  };
  function cast(p,slot,duration,active,onFire,follow) {
    const a={kind:Roster[p.k].id+(slot+1),x:p.x,dir:p.dir,fired:false,active,
      tick(p,o,t) {
        if (t+eps<active) return;
        if (!this.fired) { this.fired=true; onFire(this,p,o); }
        follow?.(this,p,o,clamp((t-active)/(duration-active)));
      }};
    p.cd[slot]=5+slot;
    p.lock=duration; p.vy=0;
    animate(p,48+slot*8,duration);
    p.cast=a;
    return a;
  }
  function add(kind,owner,x,life,extra={}) {
    const a={kind,owner,x,y:0,dir:owner.dir,t:0,life,...extra};
    hazards.push(a);
    return a;
  }
  function hold(o,t) {
    if (ScienceCombat.armored(o)) return false;
    o.stunSpan=o.stun=Math.max(o.stun,t);
    return true;
  }
  const cue=(p,fx,dur,props={})=>effect("class",p,dur,{fx,...props});
  function confirm(p,o,n) {
    // A blocked or missed word cannot complete the sentence.
    const id=Roster[p.k].id;
    const last=p.spell;
    p.spell=(n===1||!last||last.n+1!==n||world-last.time>.8)?{first:n,n,time:world}:{...last,n,time:world};
    effects=effects.filter(e=>e.fx!=="letter"||e.owner!==p.i);
    cue(p,"letter",n===3?.55:.4,{owner:p.i,id,n,first:p.spell.first,x:o.x,y:ground-o.y,dir:p.dir});
  }
  function path(t) {
    const r=Math.max(0,t-.14);
    return {dx:85+125*clamp(t/.14)+1500*r,
      y:t<.14?138-120*(t/.14)**1.6:18+920*r-1600*r*r};
  }
  function ball(a,p,o) {
    const {dx,y}=path(a.t), previous=a.x;
    a.x=a.origin+a.dir*dx; a.y=y;
    if (!a.bounced && a.t+eps>=.14) {
      a.bounced=true;
      cue(p,"bounce",.28,{x:a.origin+a.dir*210,y:ground,dir:a.dir});
      tone(520,1180,.105);
    }
    if ((o.x-a.origin)*a.dir<=860 && (o.x-previous)*a.dir>=-32 && (o.x-a.x)*a.dir<=32 &&
        o.y<=y+14 && o.y+243>=y && !o.wake && !o.recover) {
      if (hit(p,a.bounced?94:75,a.bounced?19:48,{lift:!!a.bounced,dir:a.dir,contactY:ground-y}) && a.bounced)
        hold(o,.44);
      return false;
    }
    return a.x>-30 && a.x<W+30 && dx<860;
  }
  function invert(a,p,o) {
    cue(p,"flip",.36,{dir:a.dir});
    if (!front(a,o,320,235) || !hit(p,105,0,{dir:a.dir}) || !hold(o,.42)) return;
    a.airborne=a.crossing=true;
    a.from=o.x;
    // At the wall make room during the arc, rather than stacking both
    // characters on the boundary. The defender never changes sides on guard.
    a.end=clamp(o.x+a.dir*135,100,W-100);
    a.other=a.dir>0?Math.min(o.x,a.end-118):Math.max(o.x,a.end+118);
    tone(235,970,.21);
  }
  function cross(a,p,o,t) {
    if (!a.crossing) return;
    const s=t*t*(3-2*t);
    p.x=a.x+(a.end-a.x)*s;
    p.y=t>=1-eps?0:181*Math.sin(t*Math.PI);
    if (a.other!==a.from) o.x=a.from+(a.other-a.from)*s;
    if (t>=1-eps) { p.dir=-a.dir; o.dir=a.dir; }
  }
  function longVowel(a,p,o) {
    cue(p,"line",.37);
    if (front(a,o,520,129)) hit(p,116,198,{dir:a.dir,contactY:ground-134});
    tone(920,260,.16);
  }
  function shortStop(a,p,o) {
    cue(p,"stop",.31);
    if (front(a,o,235,218) && hit(p,73,0,{dir:a.dir}) && hold(o,.56)) {
      cue(p,"stopMark",.53,{x:o.x,y:ground-o.y});
    }
    tone(382,104,.07,"square");
  }
  function install(a,p) {
    hazards=hazards.filter(h=>h.owner!==p||h.kind!=="panel");
    add("panel",p,clamp(a.x+a.dir*175,100,W-100),3);
    tone(770,415,.095);
  }
  function tick(dt) {
    hazards=hazards.filter(a=>{
      a.t+=dt;
      const p=a.owner, o=players[1-p.i];
      if (o.hp<=0 || p.hp<=0) return false;
      switch(a.kind) {
        case "ball": return ball(a,p,o);
        case "panel":
          if (a.t>=.18 && Math.abs(o.x-a.x)<=95 && o.y<=22 && !o.wake && !o.recover) {
            cue(p,"pop",.34,{x:a.x,y:ground});
            if (hit(p,78,16,{lift:true,contactY:ground-30})) hold(o,.59);
            tone(285,880,.135);
            return false;
          }
          break;
        case "loop":
          if (a.cancelled) return false;
          if (a.ready && a.index<3 && a.t+eps>=.42+.2*a.index) {
            const n=++a.index;
            cue(p,"pulse",.22,{x:a.x,y:ground,n});
            if (Math.abs(o.x-a.x)<=112 && o.y<=244) hit(p,40,n===3?72:0,{series:"loop",contactY:ground-o.y-105});
            tone(358+89*n,860+80*n,.105);
          }
          break;
        case "smash":
          if (!a.fired && a.t+eps>=.28) {
            a.fired=true;
            if (Math.abs(o.x-a.x)<=138) hit(p,290,105,{ultimate:true,dir:a.dir});
            tone(241,55,.2,"sawtooth");
          }
          break;
        case "sakura":
          if (a.index<5 && a.t+eps>=.078*a.index) blossom(a,p,o);
          break;
      }
      return a.t+eps<a.life;
    });
  }
  function blossom(a,p,o) {
    const n=++a.index;
    if (front(a,o,610,279)) {
      cue(p,"vowel",.54,{x:o.x,y:ground-o.y,dir:a.dir,n});
      hit(p,56,n===5?105:0,{ultimate:true,pulse:n<5,dir:a.dir,contactY:ground-o.y-[105,178,139,190,122][n-1]});
    }
    tone(465+n*91,1050+n*89,.09);
  }
  registerCombat("english",{
    mobility:["skill2"],
    normals:normalString([45,45,55],[245,260,274],[14,19,101],[140,175,147]),
    tones:[410,970],groundOnly:[true,true],confirm,
    // A new sentence starts at the first swing, even if it misses or is guarded.
    normalFX(p,n) { if (n===1) p.spell=null; },
    skill(p,slot) {
      if (slot) cast(p,slot,.56,.165,invert,cross);
      else cast(p,slot,.48,.15,(a,p)=>{
        add("ball",p,a.x+a.dir*85,.59,{origin:a.x,y:138});
        tone(590,260,.118);
      });
    },
    resolve(p) {
      add("smash",p,p.targetX,.68,{origin:p.x});
    },
    tick,reset(){hazards=[];},
  });
  registerCombat("japanese",{
    normals:normalString([43,42,60],[252,267,290],[14,19,95],[125,175,152]),
    tones:[620,1045],groundOnly:[true,true],confirm,
    skill(p,slot) {
      if (slot) cast(p,slot,.43,.12,shortStop);
      else cast(p,slot,.54,.17,longVowel);
    },
    resolve(p,o) { blossom(add("sakura",p,p.x,.69,{index:0}),p,o); },
  });
  function candidates() {
    return Roster.flatMap(({id},i)=>id==="informatics"?[]:[i]);
  }
  function prepare(p) {
    const choices=candidates();
    const k=choices[Math.floor(Math.random()*choices.length)];
    p.callK=k;
    // Request just the borrowed animation and its associated attack art.
    // Neither the chooser nor the cinema ever renders this ID.
    const {pack,id,base}=Roster[k];
    MotionAssets.get(pack.characters[id].ultimate.file,base);
    globalThis.ShowtimeAudio?.prepareMove?.(k,"ultimate");
    for (const s of Object.values(pack.fx)) if (s.action==="ultimate" && s.file) MotionAssets.get(s.file,base);
  }
  registerCombat("informatics",{
    normals:normalString([40,40,65],[230,245,265],[14,18,140],[144,158,130]),
    tones:[535,1240],groundOnly:[true,true],prepare,
    skill(p,slot) {
      if (slot) return cast(p,slot,.43,.15,install);
      const mark=add("loop",p,players[1-p.i].x,.99,{index:0});
      const a=cast(p,slot,.53,.17,()=>{mark.ready=true; tone(535,1290,.15);});
      a.stop=()=>{if(!a.fired)mark.cancelled=true;};
    },
    resolve(p,o,dist) {
      const k=p.callK;
      delete p.callK;
      if (k==null || k===p.k) return;
      cue(p,"hologram",.84,{copy:k,owner:p.i,y:ground,origin:p.x,x:clamp(p.x+105*p.dir,71,W-71)});
      // Deliberately call only the payload. Attribute damage, combos and
      // lingering fields to the original player, with the original range.
      Combat[k].resolve(p,o,dist);
    },
  });
  function fade(dt) {
    hazards=hazards.filter(a=>(a.kind==="sakura" || a.kind==="smash") && (a.t+=dt)<a.life);
  }
  return Object.freeze({path,candidates,fade,get hazards(){return hazards;}});
})();
