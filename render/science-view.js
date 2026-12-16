// Science shots and fields are owned by the simulation. The arena never
// advances them or resolves a contact, even during a cut-in or hit stop.
const ScienceView=(()=>{
  "use strict";

  function draw(subject,id,ms,x,y,dir=1,scale,repeat=false,angle=0) {
    if (angle) {
      g.save();
      g.translate(x,y);
      g.rotate(angle);
      x=y=0;
    }
    ScienceArt.drawFX(g,subject,id,ms,x,y,dir,scale,repeat);
    if (angle) g.restore();
  }
  function hazards(behind) {
    for (const h of ScienceCombat.hazards) {
      const subject=Roster[h.k];
      if ((subject.pack.fx[h.id].layer==="behind")!==behind) continue;
      if (h.vfx) {
        const p=players[h.owner];
        h.vfx.draw(g,subject,h.age*1000,h.dir,h,{x:p.x,y:ground-p.y});
      } else {
        draw(subject,h.id,(h.fxAge??h.age)*1000,h.x,h.y,h.dir,h.scale,h.repeat,h.angle);
      }
    }
  }

  // The art room uses the same grips and trajectories, sampled in local
  // coordinates. Each mix is a separate page and requests just its branch.
  const combinations=new Map();
  for (const subject of Roster) {
    const icons=subject.pack.science?.icons;
    if (icons) combinations.set(subject,icons.filter(icon=>icon.special!=null));
  }
  const none=[];
  const reactions=subject=>combinations.get(subject)??none;
  function prepare(track,move,reaction) {
    const {subject}=track, {science,fx}=subject.pack;
    if (!science.origins[move]) return;
    const normal=move.startsWith("normal");
    const key=reaction ? reaction.key.split("|")[0]+(reaction.special?"+":"") :
      normal ? "5" : move==="skill1" ? "6" : move==="skill2" ? "7" : "4";
    for (const id of science.buttons[key]) MotionAssets.get(fx[id].file,subject.base);
    const start=ScienceArt.origin(subject,move,0,0,1,SCALE);
    Object.assign(track,{move,reaction,start});
    const r=ScienceCombat.rules, duration=id=>fx[id].ms/1000;
    let span;
    if (subject.id==="physics") {
      if (normal) {
        track.framing=[554,1.04];
        span=duration("phy-impact");
      } else if (move==="skill1") {
        track.framing=[436,.88];
        span=r.dashTime+duration("phy-impact");
      } else if (move==="skill2") {
        track.framing=[474,.83];
        span=r.petTime+.10;
      } else {
        track.framing=[354,.86];
        span=r.travel+2.75*r.period+duration("phy-final");
      }
    } else if (subject.id==="chemistry") {
      track.framing=normal ? [358,.97] : reaction || move==="ultimate" ? [457,.97] : [577,1.09];
      span=normal ? .50 : reaction ? ({aa:.5,aaPlus:.70,ab:r.shieldTime,abPlus:r.shieldTime,bb:r.iceTime,bbPlus:r.iceTime})[reaction.id]
        : move==="ultimate" ? .70 : .50;
    } else {
      track.framing=move==="skill2"?[418,.93]:[372,.88];
      span=normal ? .29+duration("bio-hit") : move==="skill1" ? r.splitTime+.245+duration("bio-hit")
        : move==="skill2" ? r.seedTime+r.root : .28+duration("bio-dna-rise");
      // A preview can sample the flight renderer in either direction without
      // calling resolve() or referencing an actual player's HP.
      if (move==="ultimate") track.flight=ScienceLife.create({hp:1000},1000,start);
    }
    track.duration=Math.max(track.duration,start.ms+span*1000);
  }
  function displacement(track,ms) {
    if (track.subject.id!=="physics") return 0;
    const r=ScienceCombat.rules, age=Math.max(0,(ms-track.start.ms)/1000);
    if (track.move==="skill1") return r.dash*clamp(age/r.dashTime)**2;
    if (track.move==="skill2") return -ScienceCombat.petPose(Math.min(age,r.petTime)).recoil;
    return 0;
  }

  function physics(track,age,emit) {
    const {move,start:p}=track, r=ScienceCombat.rules;
    if (move.startsWith("normal")) {
      emit("phy-impact",age,p.x,p.y);
    } else if (move==="skill1") {
      const dx=displacement(track,p.ms+age*1000);
      if (age<r.dashTime) emit("phy-boost",age,dx,0);
      emit("phy-impact",age-r.dashTime,dx+p.x,p.y);
    } else if (move==="skill2") {
      emit("phy-recoil",age,p.x,p.y);
      if (age<r.petTime) {
        const pet=ScienceCombat.petPose(age);
        emit("phy-puppy",age,p.x+pet.dx,p.y+pet.dy,pet.dir);
      }
    } else {
      const cx=412,cy=-141, orbit=age-r.travel;
      if (orbit<0) {
        const f=age/r.travel;
        emit("phy-puppy",age,p.x+(cx+r.amplitude-p.x)*f,p.y+(cy-p.y)*f-45*Math.sin(Math.PI*f),1,.65+.45*f);
        return;
      }
      if (orbit<3*r.period) {
        const pet=ScienceCombat.orbit(orbit);
        const period=track.subject.pack.fx["phy-oscillation"].ms/1000;
        emit("phy-oscillation",(orbit/r.period+.25)*period,cx,cy,1,r.amplitude/215,true);
        emit("phy-puppy",age,cx+pet.dx,cy,pet.dir,1.1,true);
      }
      emit("phy-final",orbit-2.75*r.period,cx,cy);
    }
  }
  function chemistry({move,start:p,reaction},age,emit) {
    if (move.startsWith("normal")) {
      emit("chem-shot",age,p.x+ScienceCombat.rules.orb*age,p.y);
    } else if (move==="ultimate") {
      for (let n=-1;n<=1;n++) emit("chem-chain",age-(n+1)*.1,289+n*92,-133+(n===0?20:-20));
      for (const dx of [-31,31]) emit("chem-load-s",age,p.x+dx,p.y);
    } else if (!reaction) {
      emit(move==="skill1"?"chem-load-a":"chem-load-b",age,p.x,p.y);
    } else if (reaction.id.startsWith("aa")) {
      emit("chem-aa",age,240,-137,1,reaction.special?1.16:.9);
      if (reaction.special) emit("chem-aa-plus",age-.20,240,-137);
    } else if (reaction.id.startsWith("ab")) {
      emit("chem-ab",age,190,-137);
      emit(reaction.special?"chem-ab-plus":"chem-shield",age,0,0,1,undefined,true);
      if (reaction.special) emit("chem-weaken",age,350,-281,1,undefined,true);
    } else {
      emit("chem-bb",age,318,0,1,undefined,true);
      if (reaction.special && age<ScienceCombat.rules.root) emit("chem-bb-plus",age,318,0,1,undefined,true);
    }
  }
  function biology({subject,move,start:p,flight},age,emit,behind) {
    if (behind) return;
    const r=ScienceCombat.rules;
    if (move.startsWith("normal")) {
      if (age<.29) emit("bio-arrow",age,p.x+r.arrow*age,p.y,1,undefined,true);
      else emit("bio-hit",age-.29,p.x+r.arrow*.29,p.y);
    } else if (move==="skill1") {
      const cx=p.x+r.splitSpeed*r.splitTime, fork=age-r.splitTime;
      if (fork<0) return emit("bio-arrow",age,p.x+r.splitSpeed*age,p.y);
      emit("bio-split",fork,cx,p.y);
      const dx=r.splitSpeed*Math.min(.245,fork);
      for (const m of [-r.slope,0,r.slope]) {
        if (fork<.245) emit("bio-arrow",fork,cx+dx,p.y+m*dx,1,undefined,false,Math.atan(m));
        else emit("bio-hit",fork-.245,cx+dx,p.y+m*dx);
      }
    } else if (move==="skill2") {
      const f=age/r.seedTime,dx=409-p.x;
      if (f<1) {
        const y=p.y*(1-f)-108*4*f*(1-f);
        emit("bio-seed",age,p.x+dx*f,y,1,undefined,true,Math.atan2(-p.y-432*(1-2*f),dx));
      } else {
        const t=age-r.seedTime;
        emit("bio-root",t,409,0);
        emit("bio-bind",t-subject.pack.fx["bio-root"].ms/1000,409,0,1,undefined,true);
      }
    } else {
      const t=.28, y=-140;
      if (age<t) flight.draw(g,subject,age*1000,1,{x:p.x+r.dna*age,y:p.y+(y-p.y)*age/t});
      else {
        emit("bio-dna-rise",age-t,p.x+r.dna*t,y);
        emit("bio-dna-heal",age-t,0,0);
      }
    }
  }
  const preview={physics,chemistry,biology};
  function gallery(track,behind,ms,origin,floor,dir,scale) {
    const {subject,start}=track;
    if (ms<start.ms) return;
    function emit(id,age,x,y,side=1,zoom,repeat,angle) {
      if (age<0 || (subject.pack.fx[id].layer==="behind")!==behind) return;
      draw(subject,id,age*1000,x,y,side,zoom,repeat,angle);
    }
    g.save();
    g.translate(origin,floor);
    g.scale(dir*scale,scale);
    preview[subject.id](track,(ms-start.ms)/1000,emit,behind);
    g.restore();
  }
  return Object.freeze({hazards,reactions,prepare,displacement,gallery});
})();
