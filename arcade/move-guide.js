// The two panels share a clock, but each subject has its own animation lengths.
// No synthetic inputs, cut-in players or modifications to the live fighters.
const MoveGuide=(()=>{
  "use strict";
  const starts=[800,2100,3500,4900];
  const sequences=[["normal1","normal2","normal3"],["skill1"],["skill2"],["ultimate"]];
  const saved=new WeakMap();
  function at(elapsed){
    const slot=starts.findLastIndex(t=>elapsed>=t);
    if(slot<0)return null;
    const length=(starts[slot+1]??Battle.guideMs-200)-starts[slot];
    return {slot,length,progress:clamp((elapsed-starts[slot])/length)};
  }
  function clips(k){
    const subject=Roster[k];
    if(saved.has(subject))return saved.get(subject);
    const moves=sequences.map(ids=>{
      let start=0,end=0;
      const parts=ids.map(id=>{
        const action=MotionFighter.action(k,id);
        // The gallery's long music lanes would make the actor tiny on
        // half a screen. Preserve the hand origin and the impact time.
        const track={...galleryTrack(k,id,action),guide:true};
        if(track.notes && id==="ultimate"){
          track.framing=[320,.86];track.travelScale=.54;
        }else if(track.notes && id==="skill1"){
          track.framing=[320,.89];track.travelScale=.72;
        }
        const part={id,action,track,flow:subject.flow,start};
        end=Math.max(end,start+track.duration);
        start+=action.ms;
        return part;
      });
      return {parts,end};
    });
    saved.set(subject,moves);
    return moves;
  }
  function sample(k,step){
    const {parts,end}=clips(k)[step.slot];
    // Time-stretch the complete move so that its last travelling effect
    // finishes before the two players advance to the next button together.
    const time=Math.min(step.progress*end,end-.01);
    const active=parts.findLastIndex(p=>p.start<=time);
    const frames=[];
    for(let j=0;j<=active;j++){
      const part=parts[j],ms=time-part.start;
      if(ms<part.track.duration)
        frames.push({...part,ms,phase:clamp(ms/part.action.ms),tail:j!==active});
    }
    return frames;
  }
  function draw(i,k,step,elapsed){
    const dir=i?-1:1, center=i?968:312;
    const stage=step.slot===3 && Roster[k].id==="theater";
    const time=lowMotion.matches?0:elapsed/1000;
    g.save();
    g.beginPath();g.rect(i?656:0,0,624,400);g.clip();
    g.translate(center,0);g.scale(.6,.6);g.translate(-640,0);
    if(stage)drawStage(g,art,time,[{show:{left:5}}]);
    else {
      g.drawImage(art.vStage,0,0,W,H);
      box(0,0,W,H,i?"#521e505c":"#1227684d");
    }
    g.restore();
    g.save();
    g.beginPath();g.rect(i?656:0,0,624,400);g.clip();
    g.translate(center,337);
    const id=Roster[k].id;
    // Leave headroom for the ruler on the high second swing, and keep
    // fast incoming projectiles clear of the central VS mark.
    const scale=step.slot===0 ? (id==="statistics" ? .54 : .65) : .615;
    if((id==="chemistry" && step.slot===0) || (id==="english" && step.slot===1)
      || (id==="physics" && step.slot>=2))g.translate(-dir*22,0);
    g.scale(scale,scale);
    const samples=sample(k,step);
    for(const frame of samples){
      const {track}=frame;
      const floor=track.move || track.showtime || (track.heritage && step.slot!==0) ? 550:573;
      g.save();g.translate(-640,-floor);
      drawMoveSample(k,frame,dir,true,frame.tail);
      g.restore();
    }
    g.restore();
  }
  return Object.freeze({at,sample,draw});
})();
