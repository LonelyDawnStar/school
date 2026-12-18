// Simulation only. Keep queued commands, contacts and sheet ages on the match clock.
const ShowtimeCombat = (() => {
  "use strict";
  const ART="art", MUSIC="music", PE="physical-education", eps=1e-8;
  // Target within the original spike's reach, including its landing radius.
  const spikeForward=300, spikeRadius=106, spikeRange=spikeForward+spikeRadius;
  const at=(x,d,step)=>clamp(x+d*step,100,W-100);
  const ease=u=>1-(1-clamp(u))**2;
  const subject=id=>Roster[subjectIndex(id)];
  const front=(p,o,r,h=180)=>(o.x-p.x)*p.dir>=0 && (o.x-p.x)*p.dir<=r && o.y<=h;
  const point=(p,key)=>ShowtimeFX.origin(Roster[p.k],key,p.x,ground-p.y,p.dir);
  const timeOf=(id,key)=>subject(id).pack.showtime.origins[key].ms/1000;
  const flowers=new Map(), beats=new Map(), balls=new Map(), finishers=[];
  function cue(p,id,key,pos,audio,dir=p.dir,duration=subject(id).pack.fx[key].ms/1000) {
    return effect("showtime",p,duration,{k:subjectIndex(id),id:key,x:pos.x,y:pos.y,owner:p.i,dir,audio});
  }
  function hide(e) {
    if (e) effects=effects.filter(a=>a!==e);
  }
  function cast(p,slot,run) {
    const r=Roster[p.k],move=slot?"skill2":"skill1",duration=r.pack.characters[r.id][move].ms/1000;
    p.cd[slot]=5+slot;
    p.lock=duration; p.vy=0; animate(p,48+8*slot,duration);
    const mark=timeOf(r.id,move);
    return p.cast={kind:r.id+(slot+1),dir:p.dir,x:p.x,active:mark,fired:false,
      tick(p,o,t) {
        const fire=!this.fired && t+eps>=mark;
        if(fire)this.fired=true;
        run(this,p,o,t,fire);
      }};
  }
  function normalFX(p,n) {
    const beat=beats.get(p.i), chord=beat?.armed && n===1;
    if (beat?.armed) beats.delete(p.i);
    cue(p,Roster[p.k].id,chord?"chord":n===1?"basic":"basic"+n,point(p,"normal"+n),chord?"bonus":"basic");
    return chord?24:0; // Add to the ordinary hit, with unchanged stun and hit count.
  }
  function art(p,slot) {
    cast(p,slot,(a,p,o,t,fire)=>{
      if(!fire)return;
      if(!slot){
        cue(p,ART,"skill1",point(p,"skill1"),"skill1");
        if(front(p,o,330,190))hit(p,92,124,{dir:a.dir});
      } else {
        hide(flowers.get(p.i)?.warn);
        const pos={x:at(p.x,a.dir,280),y:ground};
        const warn=cue(p,ART,"skill2",pos,"skill2");
        flowers.set(p.i,{p,pos,warn,dir:a.dir,open:world+subject(ART).pack.showtime.flowerDelay/1000});
      }
    });
  }
  function tickArt(){
    for(const [i,f] of flowers){
      if(world+eps<f.open)continue;
      flowers.delete(i);hide(f.warn);
      cue(f.p,ART,"bloom",f.pos,"bonus",f.dir);
      const o=players[1-i];
      if(Math.abs(o.x-f.pos.x)<=110 && o.y<244)
        hit(f.p,135,35,{dir:Math.sign(o.x-f.pos.x)||f.dir,lift:true});
    }
    // A copied ultimate keeps its source art and its original caster.
    for(let j=finishers.length-1;j>=0;j--){
      const a=finishers[j];
      if(world+eps<a.fire)continue;
      finishers.splice(j,1);
      const o=players[1-a.p.i], connected=front(a,o,a.range,245);
      const pos={x:connected?o.x:at(a.x,a.dir,260),y:ground-(a.id===ART?130:128)-(connected?o.y:0)};
      cue(a.p,a.id,"ultimate",pos,"ultimate",a.dir);
      if(connected)hit(a.p,a.damage,98,{ultimate:true,dir:a.dir,contactY:pos.y});
    }
  }
  const finish=(id,range,damage)=>p=>{
    finishers.push({p,id,range,damage,x:p.x,dir:p.dir,fire:world+timeOf(id,"ultimate")});
  };

  function music(p,slot){
    cast(p,slot,(a,p,o,t,fire)=>{
      if(slot){
        if(fire){
          a.from=p.x;
          cue(p,MUSIC,"skill2",point(p,"skill2"),"skill2");
          if(front(p,o,300,218))hit(p,98,75,{dir:a.dir});
        }
        if(a.fired)p.x=at(a.from,-a.dir,130*ease((t-a.active)/(p.duration-a.active)));
        return;
      }
      if(fire){
        cue(p,MUSIC,"skill1",point(p,"skill1"),"skill1");
        if(front(p,o,290))hit(p,54,10,{series:"staccato",dir:a.dir});
      }
      if(!a.second && t+eps>=timeOf(MUSIC,"skill1Second")){
        a.second=true;
        cue(p,MUSIC,"skill1",point(p,"skill1Second"));
        if(front(p,o,290))hit(p,56,14,{series:"staccato",dir:a.dir});
        const mark=cue(p,MUSIC,"beat",{x:p.x,y:ground-p.y-308});
        beats.set(p.i,{p,mark,until:world+subject(MUSIC).pack.showtime.chordWindow/1000});
      }
    });
  }
  function tickMusic(){
    for(const [i,b] of beats){
      const p=b.p;
      b.mark.x=p.x; b.mark.y=ground-p.y-308;
      if(b.ticket && !b.armed && !p.inputs.includes(b.ticket)){
        // The marked command, not merely any later normal, must have started.
        b.armed=p.action===32 && p.chain===1 && p.remain>0 && p.remain===p.duration;
        if(!b.armed)beats.delete(i);
      }
      if(p.stun || p.recover || (!b.ticket && world+eps>=b.until) || (b.armed && (!p.pending || p.action!==32))){
        hide(b.mark);beats.delete(i);
      }
    }
  }
  function capture(p,name){
    const b=beats.get(p.i);
    if(name==="hit" && b && !b.ticket && world+eps<b.until && !p.stun && !p.recover){
      hide(b.mark); b.ticket={name,ttl:Math.max(p.lock,0)+.09};
      p.inputs=[b.ticket]; return true;
    }
    const a=balls.get(p.i);
    if(name==="skill2" && a?.state==="toss" && a.confirmed && !a.ticket &&
       !p.cd[1] && !p.stun && !p.recover && !p.y && world<a.start+.66 && !Combat12.skillsLocked){
      a.ticket={name,ttl:.22};p.inputs=[a.ticket];return true;
    }
    return false;
  }

  function removeBall(i){
    const a=balls.get(i);
    if(a){hide(a.fx);hide(a.trail);balls.delete(i);}
  }
  function startBall(p,state,pos){
    removeBall(p.i);
    const fx=cue(p,PE,"ball",pos,undefined,p.dir,1.5);
    const a={p,state,fx,start:world,dir:p.dir,from:{x:pos.x,y:pos.y}};
    balls.set(p.i,a);return a;
  }
  function place(a,pos){
    a.fx.x=pos.x;a.fx.y=pos.y;
    if(a.trail){a.trail.x=pos.x;a.trail.y=pos.y;}
  }
  function toss(a,p,o,t,fire){
    if(!a.fired || fire){
      const dx=Math.max(0,(o.x-a.x)*a.dir-118);
      p.x=at(a.x,a.dir,Math.min(dx,148*ease(t/a.active)));
    }
    if(fire){
      const start=ShowtimeFX.world(Roster[p.k],subject(PE).pack.showtime.ball.skill1.launch,p.x,ground,p.dir);
      const v=startBall(p,"toss",start);
      v.to={x:at(p.x,p.dir,165),y:ground-18};
      cue(p,PE,"skill1",{x:start.x,y:ground},"skill1");
      v.confirmed=front(p,o,225,185) && hit(p,75,39,{dir:a.dir,lift:true});
    }
    if(a.fired && balls.get(p.i)?.ticket && !Combat12.skillsLocked){
      p.lock=0;p.remain=0;
    }
  }
  function spike(p,ultimate) {
    const prev=balls.get(p.i),link=!ultimate && prev?.state==="toss" && prev.confirmed;
    const key=ultimate?"ultimate":"skill2",actor=subject(PE);
    // The copied toss starts at the hologram's feet. Its range still belongs to the caster.
    const holo=ultimate && Roster[p.k].id!==PE && effects.slice().reverse().find(e=>
      e.fx==="hologram" && e.owner===p.i && e.copy===subjectIndex(PE));
    const x=holo?holo.x:p.x,y=holo?holo.y:ground-p.y;
    const pos=ShowtimeFX.selfToss(actor,key,0,x,y,p.dir);
    const a=startBall(p,"windup",link?prev.fx:pos);
    Object.assign(a,{ultimate,key,link,x,y,release:timeOf(PE,key)});
    if(ultimate){
      const o=players[1-p.i],d=(o.x-p.x)*p.dir;
      a.to={x:d>=0 && d<=780?o.x:at(p.x,p.dir,440),y:ground-18};
    } else {
      const active=cast(p,1,()=>{});
      active.threat=spikeRange;
      active.stop=()=>{if(a.state==="windup" && balls.get(p.i)===a)removeBall(p.i);};
    }
  }
  function tickPE(){
    for(const [i,a] of balls){
      const {p,dir}=a,o=players[1-i],t=world-a.start;
      if(a.state==="toss"){
        if(p.stun || p.recover)a.confirmed=false;
        if(t+eps>=.66)removeBall(i);
        else place(a,ShowtimeFX.arc(a.from,a.to,t/.66,150));
        continue;
      }
      if(a.state==="windup"){
        const s=subject(PE);
        if(!a.ultimate){a.x=p.x;a.y=ground-p.y;}
        const endpoint=ShowtimeFX.selfToss(s,a.key,Math.round(a.release*1000),a.x,a.y,dir);
        if(t+eps<a.release){
          place(a,a.link?ShowtimeFX.arc(a.from,endpoint,t/a.release,44)
            :ShowtimeFX.selfToss(s,a.key,t*1000,a.x,a.y,dir));
          continue;
        }
        a.state="flight";a.from=endpoint;
        if(!a.ultimate){
          // Aim only at hand contact. Moving after release can still dodge the ball.
          const distance=(o.x-p.x)*dir;
          a.to={x:distance>=0 && distance<=spikeRange?o.x:at(p.x,dir,spikeForward),y:ground-18};
          a.trail=cue(p,PE,"skill2",a.from,"skill2",dir);
        }
      }
      const flight=a.ultimate ? .205 : .20,u=(t-a.release)/flight;
      if(a.state==="flight"){
        const pt=ShowtimeFX.arc(a.from,a.to,u);
        place(a,pt);
        if(!a.ultimate && !a.hit && Math.abs(o.x-pt.x)<76 && pt.y>=ground-o.y-220 && pt.y<=ground-o.y+20){
          a.hit=true;hit(p,135,78,{dir,contactY:pt.y});
        }
        if(u+eps<1)continue;
        const land={x:a.to.x,y:ground};
        if(a.ultimate){
          removeBall(i);
          cue(p,PE,"ultimate",land,"ultimate",dir);
          if(Math.abs(o.x-land.x)<=136 && o.y<238)hit(p,300,98,{dir,ultimate:true});
          continue;
        }
        hide(a.trail);a.trail=null;
        cue(p,PE,"spike",land,"bonus",dir);
        if(!a.hit && Math.abs(o.x-land.x)<=spikeRadius && o.y<124)hit(p,135,78,{dir});
        a.state="bounce";
      }
      const b=(t-a.release-flight)/.22;
      if(b+eps>=1)removeBall(i);
      else place(a,ShowtimeFX.arc(a.to,{x:at(a.to.x,dir,92),y:a.to.y},b,62));
    }
  }
  registerCombat(ART,{
    normals:normalString([45,45,55],[245,260,280],[14,18,98],[169,194,186]),
    tones:[370,900],groundOnly:[true,true],normalFX,skill:art,tick:tickArt,
    resolve:finish(ART,790,280),reset(){flowers.clear();finishers.length=0;}
  });
  registerCombat(MUSIC,{
    normals:normalString([40,40,60],[228,242,268],[12,16,94],[145,165,200]),
    tones:[440,880],groundOnly:[true,true],mobility:["skill2"],normalFX,
    skill:music,tick:tickMusic,resolve:finish(MUSIC,800,280),reset(){beats.clear();}
  });
  registerCombat(PE,{
    normals:normalString([45,45,60],[225,240,250],[15,19,105],[145,180,114]),
    tones:[310,740],groundOnly:[true,true],mobility:["skill1"],normalFX,
    skill(p,slot){if(slot)spike(p,false);else cast(p,0,toss);},
    tick:tickPE,resolve(p){spike(p,true);},reset(){balls.clear();}
  });
  // Pure view of existing windows. Never arm an attack in a draw callback.
  function gauge(p){
    const b=beats.get(p.i), a=balls.get(p.i), f=flowers.get(p.i);
    if(b?.p===p && !b.ticket && !p.stun && !p.recover && b.until>world)
      return {label:"화음",value:b.until-world,max:subject(MUSIC).pack.showtime.chordWindow/1000};
    if(a?.p===p && a.state==="toss" && a.confirmed && !a.ticket && !p.cd[1] &&
       !p.stun && !p.recover && !p.y && !Combat12.skillsLocked && world<a.start+.66)
      return {label:"스파이크",value:a.start+.66-world,max:.66};
    if(f?.p===p && f.open>world)
      return {label:"개화",value:f.open-world,max:subject(ART).pack.showtime.flowerDelay/1000};
    return null;
  }
  return Object.freeze({capture,gauge,spikeRange});
})();
