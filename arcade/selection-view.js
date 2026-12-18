// v0.20 • All ratings describe play style on a five-step scale. They never
// modify combat data. Motion samples reuse the gallery and fighter renderers.
const SelectionView=(()=>{
  "use strict";
  // Ratings (power, mobility, reach), skill slot, local x in the 344 px
  // panel and full-body scale. Keep the same camera for every cel of a move.
  const cards=Object.freeze({
    calculus:             [4,5,3,1, 122,.72],
    statistics:           [4,2,3,2, 119,.79],
    literature:           [3,4,4,2, 183,.73],
    "speech-language":    [4,3,3,2, 110,.84],
    english:              [3,5,4,1, 146,.76],
    japanese:             [3,3,4,1, 136,.78],
    informatics:          [3,2,4,1, 138,.79],
    physics:              [5,4,3,1, 116,.76],
    chemistry:            [4,2,4,1, 108,.79],
    biology:              [3,2,5,2, 121,.74],
    art:                  [4,2,3,2, 114,.80],
    music:                [3,3,5,1, 108,.75],
    "physical-education": [4,4,3,2, 101,.76],
    "world-history":      [4,4,4,1, 126,.78],
    geography:            [3,3,4,2, 121,.76],
    politics:             [5,2,2,2, 132,.77],
    economics:            [4,4,3,2, 130,.78],
    theater:              [4,3,4,2, 130,.77]
  });
  const config=k=>cards[Roster[k].id]||[3,3,3,1,146,.78];
  const smooth=t=>{const x=clamp(t);return x*x*(3-2*x)};
  function sample(k){
    const r=Roster[k], [,,,slot,start,scale]=config(k);
    const id="skill"+slot, action=MotionFighter.action(k,id);
    if(!action)return null;
    const track=galleryTrack(k,id,action);
    return {k,r,slot,id,action,track,start,scale};
  }
  // The gallery has room for the entire attack range. On the narrower
  // selection cards, frame detached effects separately from the fighter.
  // Only change the visual path after release, preserving the hand contact.
  function effects(s,u,ax,dy,ox,d,behind){
    const {k,r,id,track}=s;
    g.save();
    const fit=(ratio,x=ax,y=ground)=>{
      g.translate(x,y);g.scale(ratio,ratio);g.translate(-x,-y);
    };
    switch(r.id){
      case "statistics":
        fit(.66);
        if(behind)drawFX(g,{kind:"hist",x:ax,y:ground,dir:d,age:clamp(u/s.action.ms)*HIST.duration,k},0);
        break;
      case "literature": fit(.78,ox);break;
      case "speech-language": fit(.76);break;
      case "informatics": fit(.54,ax-136*d);break;
      case "japanese":{
        const hilt=ax+136*d;
        g.translate(hilt,0);g.scale(.21,1);g.translate(-hilt,0);
        break;
      }
      case "english":{
        const flight=NewClass.path(Math.max(0,u/1000-.15)).dx-85;
        g.translate(-d*flight*.89,0);
        break;
      }
      case "chemistry":
      case "biology":{
        const chemistry=r.id==="chemistry";
        const travel=chemistry?(342-track.start.x)/ScienceCombat.rules.orb:ScienceCombat.rules.seedTime;
        const progress=clamp((u-track.start.ms)/(1000*travel));
        g.translate(-d*progress*(chemistry?68:130),0);
        fit(1-progress*.24,ax,chemistry?ground-134:ground);
        break;
      }
      case "art": fit(.66);break;
      case "music": fit(.82,ax+d*104,ground-137);break;
      case "physical-education":{
        const release=r.pack.showtime.origins[id].ms;
        fit(1-.39*clamp((u-release)/200));
        break;
      }
    }
    if(track.heritage)heritageGallery(track,behind,u,ax,ground+dy,d,1,true);
    else if(r.fxRenderer===NewFX)NewFX.gallery(k,id,u,ax,ground+dy,d,SCALE,behind);
    else galleryEffects(track,behind,u,ax,ground+dy,ox,ground,d,1,true);
    g.restore();
  }
  function motion(s,i,x,ms,baseScale,inset){
    const {k,r,id,action,track,start,scale}=s;
    const d=i?-1:1;
    const playing=ms>=0 && ms<track.duration;
    const u=playing?ms:ms<0?0:track.duration;
    const phase=clamp(u/action.ms);
    const t=smooth((ms+260)/260)*smooth((track.duration+290-ms)/290);
    const sc=(baseScale+(scale-baseScale)*t)/SCALE;
    let dx=0,dy=0,travel=0,view;
    if(r.id==="calculus"){
      const arc={distance:86/sc,height:66,slashScale:.60};
      travel=phase*arc.distance*sc;
      dy=-4*phase*(1-phase)*arc.height;
      view={arc};
    }
    if(track.move){
      dx=ScienceView.displacement(track,u);
      travel=dx*.14;
    }
    if(r.id==="literature"){
      const q=linebreakPose(clamp((u/1000-LINEBREAK.active)/LINEBREAK.retreat));
      travel=q.dx*.32;
      dx=travel/sc;dy=-q.y;
    }
    // The English ribbon clamps its world coordinate to the arena edges.
    const ox=r.id==="english"?x:W/2, ax=ox+d*dx;
    const dest=x+d*(inset*(1-t)+(start-172+travel)*t);
    g.save();
    g.translate(dest,410-17*t);g.scale(sc,sc);g.translate(-ax,-ground);
    g.beginPath();g.ellipse(ax,ground,108,11,0,0,7);g.fillStyle="#10102a83";g.fill();
    if(playing)effects(s,u,ax,dy,ox,d,true);
    // PE's idle pose holds a ball. Wait for the detached bounce to finish.
    const move=playing && u<Math.max(action.ms,track.ballEnd??0);
    if(!MotionFighter.draw(k,move?id:"idle",move?u:world*1000,ax,ground+dy,d,SCALE,true,view))
      waitingFighter(k,ax,ground+dy,d,SCALE);
    if(playing)effects(s,u,ax,dy,ox,d,false);
    g.restore();
  }
  function bars(x,y,n,c) {
    for(let j=0;j<5;j++)badge(x+j*35,y-6,32,12,j<n?c:"#4a4161",5,0);
  }
  function stats(k,x,i,focus){
    const c=colors[i],r=Roster[k],[style,difficulty]=Battle.profile(k);
    const scores=config(k);
    badge(x-159,428,318,49,ink,14,3);
    say(r.name,x,454,Math.min(41,262/r.name.length),paper,"center",3);
    badge(x-157,476,314,166,focus?"#231c3f":"#1d1834",11,3,focus?c:"#423955");
    const easy=difficulty<=2;
    say(style,x+(easy?-48:0),499,Math.min(21,(easy?183:260)/style.length),c);
    if(easy) {
      badge(x+50,485,94,26,yellow,6,0);say("초보 추천",x+96,499,18,ink);
    }
    box(x-128,518,254,2,"#4d4664");
    const rows=["난이도","공격력","기동성","사거리"];
    for(let j=0;j<4;j++){
      const y=537+28*j;
      say(rows[j],x-125,y,18,j?paper:yellow,"left");
      bars(x-44,y,j?scores[j-1]:difficulty,j?c:yellow);
    }
  }
  function side({i,k,item,center,now,age,ready,framing,focus,preview}){
    const c=colors[i],d=i?-1:1;
    if(!item){
      burst(center,241,114,124,ink,13);
      say("?",center,242,184,yellow,"center",9);
      badge(center-159,428,318,49,ink,14,3);
      say("무작위",center,454,39,paper);
      badge(center-151,504,302,62,ink,14,3);
      say("확인할 때 과목이 정해져요",center,536,20,c);
      return;
    }
    const [idle,victory,inset]=framing[item.id]||[1.37,1.31,0];
    const chosen=ready&&!lowMotion.matches;
    const size=(chosen?victory:idle)*.836;
    const s=!chosen&&!lowMotion.matches?sample(k):null;
    const elapsed=Math.max(0,now-(preview?.at??Pick.previewAt[i]));
    const ms=s?elapsed%(s.track.duration+4900)-1020:-2000;
    const demo=s && ms>=-260 && ms<s.track.duration+290 && MotionFighter.sheet(k,s.id);
    g.save();g.beginPath();g.rect(center-172,63,344,371);g.clip();
    if(demo)motion(s,i,center,ms,size,inset*.8);
    else {
      const modelX=center+d*inset*.8;
      g.beginPath();g.ellipse(modelX,411,108,11,0,0,7);g.fillStyle="#16102499";g.fill();
      if(!MotionFighter.draw(k,chosen?"victory":"idle",chosen?Math.max(0,age):lowMotion.matches?0:world*1000,modelX,410,d,size,true))
        waitingFighter(k,modelX,410,d,size);
    }
    g.restore();
    stats(k,center,i,focus);
    if(demo && ms>=0 && ms<s.track.duration)return item.skills[s.slot-1];
  }
  return {cards,config,sample,motion,side};
})();
