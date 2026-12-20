// All ratings describe play style on a five-step scale. They never
// modify combat data. Motion samples reuse the gallery and fighter renderers.
const SelectionView=(()=>{
  "use strict";
  // Ratings (power, mobility, reach), skill slot, local x in the 344 px
  // panel, full-body scale, then combo potential, counters and zoning.
  const cards=Object.freeze({
    calculus:             [4,5,3,1, 122,.72, 5,2,2],
    statistics:           [4,2,3,2, 119,.79, 3,3,4],
    literature:           [3,4,4,2, 183,.73, 3,2,4],
    "speech-language":    [4,3,3,2, 110,.84, 4,5,2],
    english:              [3,5,4,1, 146,.76, 4,3,2],
    japanese:             [3,3,4,1, 136,.78, 3,2,4],
    informatics:          [3,2,4,1, 138,.79, 3,3,4],
    physics:              [5,4,3,1, 116,.76, 4,3,1],
    chemistry:            [4,2,5,1, 108,.79, 4,2,4],
    biology:              [3,2,5,2, 121,.74, 3,2,5],
    art:                  [4,2,3,2, 114,.80, 4,2,3],
    music:                [3,3,5,1, 108,.75, 2,3,5],
    "physical-education": [4,4,3,2, 101,.76, 4,2,3],
    "world-history":      [4,4,4,1, 126,.78, 4,3,3],
    geography:            [3,3,4,2, 121,.76, 3,3,5],
    politics:             [5,2,2,2, 132,.77, 3,5,2],
    economics:            [4,4,3,2, 130,.78, 4,2,3],
    theater:              [4,3,4,2, 130,.77, 4,3,4]
  });
  const config=k=>cards[Roster[k].id]||[3,3,3,1,146,.78,3,3,3];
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
  // Six axes clockwise from the top. All grading is descriptive, not combat math.
  const axes=["공격력","기동성","연계","반격","견제","사거리"];
  function ratings(k){
    const [power,mobility,range,,,,chain,response,pressure]=config(k);
    return [power,mobility,chain,response,pressure,range];
  }
  function radar(i,k){
    const scores=ratings(k), color=i?"#b00050":"#0060a6", edge=colors[i];
    const step=Math.PI/3;
    const polar=(n,r)=>[Math.sin(n*step)*r,-Math.cos(n*step)*r];
    function ring(r,c,w,start=0,end=2*Math.PI){
      g.beginPath();g.arc(0,0,r,start,end);
      g.strokeStyle=c;g.lineWidth=w;g.stroke();
    }
    g.save();g.translate(i?W-124:124,157);
    circle(2,4,111,ink);
    circle(0,0,110,"#fff5dc",3);
    ring(106,ink,1.5);
    for(let j=0;j<12;j++){
      const a=j*step/2;
      ring(108,ink,4,a-.20,a+.20);
      if(!(j%2))ring(102,edge,2,a+.09,a+step-.09);
    }
    const r=57;
    circle(0,0,r,"#ffedc3",1.5);
    for(let j=1;j<5;j++)ring(j*r/5,"#baaa87",.7);
    for(let j=0;j<6;j++){
      g.beginPath();g.moveTo(0,0);g.lineTo(...polar(j,r));g.strokeStyle="#43374a";g.lineWidth=1;g.stroke();
    }
    const points=scores.map((score,j)=>polar(j,r*score/5));
    poly(points,i?"#ff227c77":"#00b9f585",2.5,color);
    for(const p of points)circle(...p,3,color,1,paper);
    circle(0,0,1.8,ink);
    axes.forEach((name,j)=>{
      const dir=j<3?1:-1, up=j===1||j===5;
      const [x,y]=j%3?[dir*69,up?-50:50]:polar(j,91);
      const [a,b]=j%3?[dir*71,up?-31:31]:polar(j,71);
      say(name,x,y+1,13.5,ink,"center",0,0);
      say(" EDCBA"[scores[j]],a,b+1,22,color);
      const [sx,sy]=polar(j+.5,83);
      box(sx-3,sy-.6,6,1.2,ink);box(sx-.6,sy-3,1.2,6,ink);
    });
    g.restore();
  }

  // Keep the existing 344-unit animation camera inside the comic panel. The
  // portrait stays up between demos, including while the local sheets load.
  function showcase({i,k,preview,ready,age,now,framing}){
    const r=Roster[k],d=i?-1:1,x=i?W-404:404;
    const [idle,victory,inset]=framing[r.id]||[1.37,1.31,0];
    const chosen=!preview && age>=0 && age<1440 && !lowMotion.matches;
    // A tap plays the victory pose. Start the next demo from its first
    // frame instead of jumping into the middle of the action at pose end.
    const elapsed=preview?now-preview.at:age>=0?age-1440:now-Pick.previewAt[i];
    const s=!ready && !chosen && !lowMotion.matches && elapsed>=760 ? sample(k):null;
    const ms=s?elapsed%(s.track.duration+6900)-1020:-2000;
    const demo=s && ms>=-260 && ms<s.track.duration+510 && MotionFighter.sheet(k,s.id);
    const pose=chosen&&MotionFighter.sheet(k,"victory");
    const fade=pose?clamp((1440-age)/165):demo?
      Math.min(clamp((ms+260)/148),clamp((s.track.duration+510-ms)/148)):0;
    if(fade<1){
      g.save();
      g.globalAlpha=1-fade;
      const ratio=(r.id==="english"||r.id==="art") ? .195 : .229;
      const height=304*ratio/.201;
      FaceFrame.large(k,i,i?W-438:438,128-height*.297,height);
      g.restore();
    }
    if(!fade)return;
    g.save();
    g.globalAlpha=fade;
    g.translate(x,221);g.scale(.626,.626);g.translate(-x,-410);
    if(pose){
      const px=x+d*inset*.8;
      g.beginPath();g.ellipse(px,411,108,11,0,0,7);g.fillStyle="#16102499";g.fill();
      MotionFighter.draw(k,"victory",age,px,410,d,victory*.836,true);
    }else motion(s,i,x,ms,idle*.836,inset*.8);
    g.restore();
    if(demo && ms>=0 && ms<s.track.duration)return r.skills[s.slot-1];
  }
  return {cards,config,sample,motion,ratings,radar,showcase};
})();
