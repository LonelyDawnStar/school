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
  // Reagent animation uses the shot's existing world position and age.
  // A paused canvas, gallery scrub or hit stop has no independent particle clock.
  function flask(value,strong,age,x,y,dir) {
    const hot=value===6, c=hot?"#ff3e3a":"#19dfff";
    const icon=art["sci_chemistry_"+(hot?"skill1":"skill2")];
    g.save();g.translate(x,y);g.scale(dir,1);
    const length=clamp(age/.086);
    g.save();g.scale(Math.max(.001,length),1);
    poly([[-102,-13],[-49,-10],[-68,-24],[8,-14],[3,17],[-86,19],[-65,6],[-117,2]],
      strong?"#9333f5":c,3,ink);
    poly([[-93,-2],[7,-9],[3,10],[-67,13],[-41,1]],hot?"#ffda4b":"#dcffff");
    for (let i=0;i<5;i++) {
      const t=(age*4+i*.227)%1;
      spark(-23-84*t,(i%2?1:-1)*(10+t*15),6*(1-t)+1,i%2?paper:c);
    }
    g.restore();
    g.rotate(lowMotion.matches?0:.21*Math.sin(age*17));
    if (icon) g.drawImage(icon,-31,-31,62,62);
    else circle(0,0,18,c,4,ink);
    if (strong) g.drawImage(art.sci_chemistry_special,-6,-38,36,36);
    g.restore();
  }
  // Centers of the liquid in the original 384 px cells. A dash or hit
  // pose has no registered flask and never leaves a glow over the face.
  const bottleCenters={
    idle:[[265,178],[265,176],[262,171],[262,164],[261,164],[263,167],[265,174],[266,178]],
    skill1:[[254,176],[244,151],[266,158],[310,167]],
    skill2:[[253,183],[265,160],[265,124],[259,96]],
    mix:[[248,177],[256,185],[280,175],[257,151]],
  };
  function enhancedFlask(p) {
    if (!p.lab?.special) return;
    const {id,ms}=MotionFighter.pose(p);
    if (!bottleCenters[id]) return;
    const a=MotionFighter.action(p.k,id);
    const xy=bottleCenters[id][CCMotion.at(a,ms)];
    if (!xy) return;
    const x=p.x+p.dir*(xy[0]-192)*SCALE, y=ground-p.y+(xy[1]-368)*SCALE;
    g.save();
    const size=lowMotion.matches?35:35+3*Math.sin(world*5);
    const halo=g.createRadialGradient(x,y,0,x,y,size);
    halo.addColorStop(0,"#f9d9ffef");halo.addColorStop(.4,"#b028ffdb");halo.addColorStop(1,"#8507ff00");
    circle(x,y,size,halo);
    g.drawImage(art.sci_chemistry_special,x-13,y-15,26,26);
    g.restore();
  }
  // A moving broken outline becomes a solid gold footprint on lock.
  function seedMark(subject,h) {
    const {seedRadius,seedRange}=ScienceCombat.rules;
    const left=Math.max(h.from-seedRange,h.target-seedRadius);
    const right=Math.min(h.from+seedRange,h.target+seedRadius);
    const r=(right-left)/2, center=(left+right)/2;
    g.save();
    g.translate(center,ground);
    g.beginPath();
    g.ellipse(0,0,r,16,0,0,2*Math.PI);
    g.fillStyle=h.locked?"#ffb81a70":"#1effb44d";g.fill();
    if (!h.locked) {
      g.setLineDash([19,7]);
      if (!lowMotion.matches) g.lineDashOffset=-h.age*90;
    }
    g.strokeStyle=ink;g.lineWidth=6;g.stroke();
    g.strokeStyle=h.locked?"#ffe25c":"#38ffdf";g.lineWidth=3;g.stroke();
    if (h.locked) {
      for (const side of [-1,1])
        poly([[side*r,-10],[side*(r-15),0],[side*r,10]],"#ffe25c",3);
    }
    g.restore();
    draw(subject,"bio-root",0,h.target,ground,h.dir,.63);
  }
  function hazards(behind) {
    if (!behind) for (const p of players) enhancedFlask(p);
    for (const h of ScienceCombat.hazards) {
      const subject=Roster[h.k];
      if (behind && h.id==="bio-seed") seedMark(subject,h);
      if ((subject.pack.fx[h.id].layer==="behind")!==behind) continue;
      if (h.barrier && (!players[h.owner].shield || players[h.owner].lab.barrier!==h.barrier)) continue;
      if (h.reagent) {
        flask(h.reagent,h.strong,h.age,h.x,h.y,h.dir);
      } else if (h.vfx) {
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
      span=normal ? .55 : reaction ? ({aa:.82,aaPlus:.92,ab:r.shieldTime,abPlus:r.shieldTime,bb:r.root+.27,bbPlus:r.strongRoot+.27})[reaction.id]
        : move==="ultimate" ? .70 : .68;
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
  function chemistry({move,start:p,reaction},age,emit,behind) {
    const r=ScienceCombat.rules;
    if (move.startsWith("normal")) {
      const x=p.x+r.orb*age;
      if (move==="normal3" && x>=350) emit("chem-aa",age-(350-p.x)/r.orb,350,p.y,1,.36);
      else emit("chem-shot",age,x,p.y);
      return;
    }
    if (move==="ultimate") {
      for (let n=-1;n<=1;n++) emit("chem-chain",age-(n+1)*.1,289+n*92,-133+(n===0?20:-20));
      for (const dx of [-31,31]) emit("chem-load-s",age,p.x+dx,p.y);
      return;
    }
    const val=reaction?Number(reaction.key[1]):move==="skill1"?6:7;
    const target=342, t=age-(target-p.x)/r.orb;
    if (reaction?.id.startsWith("ab") && age<r.shieldTime)
      emit(reaction.special?"chem-ab-plus":"chem-shield",age,0,0,1,undefined,true);
    if (t<0) {
      if (!behind) flask(val,reaction?.special,age,p.x+r.orb*age,p.y+(-134-p.y)*clamp(age/.14),1);
      return;
    }
    if (!reaction) {
      emit(val===6?"chem-aa":"chem-load-b",t,target,-134,1,val===6?.37:.53);
    } else if (reaction.id.startsWith("aa")) {
      emit("chem-aa",t,target,-134,1,reaction.special?1.15:.92);
      if (reaction.special) emit("chem-aa-plus",t,target,-134);
    } else if (reaction.id.startsWith("ab")) {
      emit("chem-ab",t,target,-134);
    } else {
      if (t<.50) emit("chem-bb",t,target,0);
      if (t<(reaction.special?r.strongRoot:r.root)) emit("chem-bb-plus",t,target,0,1,undefined,true);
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
