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
  const paint=new Map(), seals=new Map(), balls=new Map(), finishers=[], notes=[];
  const colorLife=4, sealDelay=.30, blueReach=490, sealReach=460, radius=104;
  // Source-relative limits include the guitar neck. Travel begins at the grip.
  const sound=Object.freeze({
    basic:{range:615,speed:1450}, skill1:{range:805,speed:1430},
    ultimate:{range:990,speed:1480}
  });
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
    cue(p,Roster[p.k].id,n===1?"basic":"basic"+n,point(p,"normal"+n),"basic");
  }
  // A painter owns the wet pigment on the other fighter. Mirror matches
  // need two independent marks. Guarding neither paints nor consumes one.
  function dab(p,o,slot,dir) {
    const prior=paint.get(p.i);
    const mix=prior && prior.until>world+eps && prior.slot!==slot;
    const base=slot?112:98;
    if(!hit(p,base+(mix && !o.guard?45:0),mix?99:26,{dir,mixed:!!mix}))return;
    if(mix){
      paint.delete(p.i);
      cue(p,ART,"mix",{x:o.x,y:ground-o.y-125},"bonus",dir,.40);
      return true;
    }else paint.set(p.i,{p,slot,until:world+colorLife});
  }
  function art(p,slot) {
    cast(p,slot,(a,p,o,t,fire)=>{
      if(!fire)return;
      if(!slot){
        cue(p,ART,"skill1",point(p,"skill1"),"skill1");
        if(front(a,o,blueReach,190))dab(p,o,0,a.dir);
      }else{
        // Lock on once. Moving out of the visible splash evades the hit.
        const gap=(o.x-p.x)*a.dir;
        const x=at(p.x,a.dir,gap<0?sealReach:Math.min(gap,sealReach));
        const pos={x,y:ground};
        hide(seals.get(p.i)?.warn);
        const warn=cue(p,ART,"skill2",pos,"skill2",a.dir,sealDelay);
        seals.set(p.i,{p,pos,warn,dir:a.dir,open:world+sealDelay});
      }
    });
  }
  function tickArt(){
    for(const [i,c] of paint)if(c.until<=world+eps)paint.delete(i);
    for(const [i,f] of seals){
      if(world+eps<f.open)continue;
      seals.delete(i);hide(f.warn);
      const o=players[1-i];
      const mixed=Math.abs(o.x-f.pos.x)<=radius && o.y<=230 && dab(f.p,o,1,f.dir);
      if(!mixed)cue(f.p,ART,"bloom",f.pos,undefined,f.dir);
    }
    // Delayed attacks also run when the artist is an Informatics hologram.
    for(let j=finishers.length-1;j>=0;j--){
      const a=finishers[j];
      if(world+eps<a.fire)continue;
      const o=players[1-a.p.i];
      if(a.id===MUSIC){
        launch(a.p,"ultimate",{x:a.x+a.dir*96,y:ground-128},a.dir,280,98,{ultimate:true},a.x);
        finishers.splice(j,1);continue;
      }
      if(!a.index){
        a.x=front(a,o,790,245)?o.x:at(a.x,a.dir,500);
        cue(a.p,ART,"ultimate",{x:a.x,y:ground-130},"ultimate",a.dir);
      }
      const last=a.index===2;
      if(Math.abs(o.x-a.x)<=135 && o.y<=245)
        hit(a.p,last?180:50,last?98:0,{ultimate:true,pulse:!last,dir:a.dir,contactY:ground-130});
      if(last)finishers.splice(j,1);
      else {a.index++;a.fire+=.15;}
    }
  }
  const finish=id=>p=>{
    finishers.push({p,id,index:0,x:p.x,dir:p.dir,fire:world+timeOf(id,"ultimate")});
  };

  function launch(p,key,pos,dir,damage,push,opt,from=p.x){
    const type=opt.normal?"basic":opt.ultimate?"ultimate":"skill1";
    const {range,speed}=sound[type];
    const fx=cue(p,MUSIC,key,pos,key==="chord"?undefined:type,dir);
    notes.push({p,key,from,dir,damage,push,opt,fx,range,speed,x:from,start:world,
      stamp:p.activeAt,origin:pos.x,height:ground-pos.y});
  }
  function pluck(p,o,n){
    const a=STRINGS[p.k][n-1];
    launch(p,n===1?"basic":"basic"+n,point(p,"normal"+n),p.dir,a.damage,a.push,{normal:n});
    return true;
  }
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
      if(fire)launch(p,"skill1",point(p,"skill1"),a.dir,48,8,{series:"melody"});
      if(!a.second && t+eps>=timeOf(MUSIC,"skill1Second")){
        a.second=true;
        launch(p,"chord",point(p,"skill1Second"),a.dir,66,94,{series:"melody"});
      }
    });
  }
  function tickMusic(){
    for(let j=notes.length-1;j>=0;j--){
      const a=notes[j],{p,from,dir,fx,opt,range}=a,o=players[1-p.i];
      const age=world-a.start, prior=a.x;
      const dist=Math.min(range,(a.origin-from)*dir+a.speed*age);
      fx.x=a.x=from+dir*dist;
      // The two strings diverge from the neck into high and low lanes.
      if(opt.series)fx.y=ground-a.height+((a.key==="chord"?76:183)-a.height)*-clamp(age/.10);
      const gap=(o.x-from)*dir,dy=ground-fx.y-o.y;
      const contact=gap>=0 && gap<=range && (o.x-prior)*dir>=-28 && gap<=dist+28 &&
        (opt.ultimate?o.y<=245:dy>=-12 && dy<=256);
      if(contact){
        const landed=hit(p,a.damage,a.push,{...opt,dir,contactY:fx.y});
        if(opt.normal && !p.pending && p.activeAt===a.stamp && p.action===32 && p.chain===opt.normal)
          p.landed=landed && !p.stun;
        cue(p,MUSIC,opt.ultimate?"encore":"beat",{x:o.x,y:fx.y},opt.ultimate?"bonus":undefined,dir,opt.ultimate?.46:.33);
        // Keep a brief tail even when the neck is already in contact.
        fx.fade=fx.ttl=Math.min(fx.ttl,.10);
        fx.frame=age;
      }
      if(!contact && (dist>=range || a.x<0 || a.x>W))hide(fx);
      else if(!contact)continue;
      notes.splice(j,1);
    }
  }
  function incoming(p){
    const seal=seals.get(1-p.i);
    if(seal && seal.open-world<.20 && Math.abs(seal.pos.x-p.x)<=radius)return true;
    return notes.some(a=>a.p!==p && (p.x-a.x)*a.dir>=-28 && (p.x-a.x)*a.dir<220 && (p.x-a.from)*a.dir<=a.range);
  }
  function capture(p,name){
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
    normals:normalString([43,47,60],[250,265,285],[14,18,98],[169,194,186]),
    tones:[370,900],groundOnly:[true,true],normalFX,skill:art,tick:tickArt,
    resolve:finish(ART),reset(){paint.clear();seals.clear();finishers.length=0;}
  });
  registerCombat(MUSIC,{
    normalStun:[.28,.30,.18],normalRecovery:.15,
    normals:normalString([34,34,46],Array(3).fill(sound.basic.range),[8,12,25],[145,165,200],0),
    tones:[440,880],groundOnly:[true,true],mobility:["skill2"],projectile:pluck,
    skill:music,tick:tickMusic,resolve:finish(MUSIC),reset(){notes.length=0;}
  });
  registerCombat(PE,{
    normals:normalString([45,45,60],[225,240,250],[15,19,105],[145,180,114]),
    tones:[310,740],groundOnly:[true,true],mobility:["skill1"],normalFX,
    skill(p,slot){if(slot)spike(p,false);else cast(p,0,toss);},
    tick:tickPE,resolve(p){spike(p,true);},reset(){balls.clear();}
  });
  // Pure view of existing windows. Never arm an attack in a draw callback.
  function gauge(p){
    const a=balls.get(p.i), c=paint.get(p.i);
    if(c?.p===p && c.until>world+eps)
      return {label:c.slot?"홍색":"청색",value:c.until-world,max:colorLife,color:c.slot?"#ff4e8c":"#29e6ff"};
    if(a?.p===p && a.state==="toss" && a.confirmed && !a.ticket && !p.cd[1] &&
       !p.stun && !p.recover && !p.y && !Combat12.skillsLocked && world<a.start+.66)
      return {label:"스파이크",value:a.start+.66-world,max:.66};
    return null;
  }
  return Object.freeze({capture,gauge,spikeRange,incoming,sound,sealDelay,blueReach,sealReach,radius});
})();
