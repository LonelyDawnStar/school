// Graphics and gallery helpers only. Coordinates use right-facing 384px cells.
(function(root){
"use strict";
function world(subject,xy,x,y,dir=1,scale=subject.pack.scale){
  const [px,py]=subject.pack.pivot;
  return {x:x+(dir<0?-1:1)*(xy[0]-px)*scale, y:y+(xy[1]-py)*scale};
}
function origin(subject,move,x,y,dir=1,scale=subject.pack.scale){
  const mark=subject.pack.showtime?.origins[move];
  if(!mark)return null;
  return {...world(subject,mark.grip,x,y,dir,scale),ms:mark.ms,frame:mark.frame};
}
// Sample the self-toss before contact. Once the ball detaches, use simulation
// coordinates instead. The 6 -> 7 link uses one airborne ball, never a self-toss.
function selfToss(subject,move,ms,x,y,dir=1,scale=subject.pack.scale){
  const samples=subject.pack.showtime?.ball?.[move]?.soloToss;
  if(!samples || !Number.isFinite(ms) || ms<0 || ms>samples[samples.length-1][0])return null;
  let j=1;
  while(samples[j][0]<ms)j++;
  const a=samples[j-1],b=samples[j],f=(ms-a[0])/(b[0]-a[0]);
  return world(subject,[a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f],x,y,dir,scale);
}
function arc(a,b,t,height=0){
  const u=Math.min(1,Math.max(0,t));
  return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u-4*height*u*(1-u)};
}
// Pass the visual scale used by CCMotion. 'image' optionally bypasses the game's cache.
function draw(g,subject,key,ms,x,y,dir=1,scale=subject.pack.scale,image,variant=0){
  const s=subject.pack.fx[key];
  if(!s||ms<0||!Number.isFinite(ms))return false;
  if(!image&&typeof MotionAssets!=="undefined")image=MotionAssets.get(s.file,subject.base);
  const elapsed=key==="ball"?ms%s.ms:ms;
  return !!image&&subject.fxRenderer.draw(g,s,image,elapsed,x,y,dir,scale*(s.recommendedScale??1),variant);
}
// Wind-up keys are in the original 384 px actor cells. At the active cel
// always defer to the pack's contact mark. No inferred motion between poses.
const brush={
  normal1:[[111,276],[91,228],[92,195]],
  normal2:[[218,360],[251,316],[312,245]],
  normal3:[[94,282],[107,113],[130,93]],
  skill1:[[300,190],[288,161],[267,200]],
  skill2:[[94,256],[88,181],[107,88]],
  ultimate:[[93,276],[87,128],[121,78],[356,180]]
};
// Keyboard bridge and headstock. The second strum starts on cel four.
const fret={
  normal1:[[177,199,296,158],[179,199,299,166],[194,214,300,183],[190,230]],
  normal2:[[180,214,296,195],[180,226,307,193],[198,201,304,173],[185,205]],
  normal3:[[187,209,288,182],[183,206,291,182],[187,203,309,165],[192,191]],
  skill1:[[193,213,291,174],[172,210,303,158],[169,219,295,182],[196,226],
    [190,211,309,184],[180,214,294,161],[196,226]],
  skill2:[[188,225,291,190],[209,221,300,158],[213,221,316,151],[210,215]],
  ultimate:[[196,240,294,224],[182,213,295,179],[190,213,301,153],
    [212,207,319,150],[210,201,313,108],[207,203]]
};
// Leading wrist, or the striking arm pulling back before a spike.
const wrist={
  normal1:[[224,241],[219,249],[253,248]],
  normal2:[[263,155],[272,161],[288,160]],
  normal3:[[207,264],[220,269],[250,270]],
  skill1:[[232,159],[246,190],[270,221]],
  skill2:[[196,282],[105,235],[316,135],[139,55]],
  ultimate:[[120,222],[95,220],[105,145],[135,60]]
};
const paths={art:brush,music:fret,"physical-education":wrist};
const ink="#100f25",white="#fffaf2",cyan="#00edf6",yellow="#ffdb17",pink="#ff1b79";
function fill(g,color,width){
  g.fillStyle=color;
  if(width){g.lineJoin="round";g.lineWidth=width;g.strokeStyle=ink;g.stroke();}
  g.fill();
}
function glint(g,x,y,r,color){
  g.beginPath();
  g.moveTo(x,y-r);
  g.lineTo(x+r*.19,y-r*.21);g.lineTo(x+r*.79,y);
  g.lineTo(x+r*.16,y+r*.18);g.lineTo(x,y+r);
  g.lineTo(x-r*.2,y+r*.18);g.lineTo(x-r*.8,y);
  g.lineTo(x-r*.18,y-r*.21);g.closePath();
  fill(g,color,r>5?2:0);
}
// Tip at (0,0), travel along +x. The long edge tapers to a dry point.
function ribbon(g,length,bow,y,w,color,outline){
  g.beginPath();
  g.moveTo(-length,y);
  g.quadraticCurveTo(-length*.32,bow+y-w,-1,y-w*.3);
  g.lineTo(0,y+w*.4);
  g.quadraticCurveTo(-length*.36,bow+y+w,-length,y);
  g.closePath();
  fill(g,color,outline);
}
function strum(g,p,tip,phase,charge,ultimate){
  const [x,y]=p, dx=tip[0]-x,dy=tip[1]-y;
  const d=Math.hypot(dx,dy);
  g.translate(x,y);g.rotate(Math.atan2(dy,dx));
  // A single travelling harmonic and two short string vibrations.
  const length=d*(.37+.55*charge);
  g.translate(length,0);
  const w=3+Math.sin(charge*Math.PI)*4;
  ribbon(g,length,-w,-1,3,cyan,2);
  ribbon(g,length*.82,w,2,2.6,pink,2);
  glint(g,0,0,(ultimate?18:12)*(.55+.45*charge),white);
  glint(g,-14,-6-w,4+2*charge,yellow);
  if(ultimate||charge>.72)glint(g,5,11,3+2*phase,cyan);
}
function swing(g,p,q,phase,paint,heavy,high){
  const dx=q[0]-p[0],dy=q[1]-p[1];
  const distance=Math.hypot(dx,dy);
  const len=Math.min(heavy?186:114,Math.max(distance,34))*(1-.27*phase);
  const bend=high?-15:Math.min(50,len*.34)*(dx<0?-1:1);
  g.translate(...q);g.rotate(Math.atan2(dy,dx));
  if(paint){
    const w=(heavy?21:14)*(1-phase*.39);
    ribbon(g,len,bend,0,w,"#173afe",3);
    ribbon(g,len*.91,bend*.95,-w*.23,w*.42,cyan,0);
    ribbon(g,len*.77,bend*.81,w*.38,w*.42,yellow,1.5);
    ribbon(g,len*.69,bend*.89,-w*.36,2.7,white,0);
    for(let n=0;n<3;n++){
      const side=n===1?1:-1;
      g.beginPath();
      g.ellipse(-len*(.33+n*.24+phase*.09),bend*.46+side*(w*.86+phase*7),
        (heavy?8:6)-n,4-.7*n,-side*.13,0,2*Math.PI);
      fill(g,[pink,cyan,yellow][n],2);
    }
  }else{
    // Three short tiger-stripe speed marks on the striking arm.
    const w=heavy?9:6;
    ribbon(g,len,bend,-w,w,"#1552ed",2);
    ribbon(g,len*.87,bend*.89,0,w,yellow,2.5);
    ribbon(g,len*.69,bend*.76,w,w*.65,white,2);
    ribbon(g,len*.63,bend*.89,-1,1.9,white,0);
  }
}
function windup(g,subject,id,a,frame,ms,x,y,dir,scale){
  if(typeof lowMotion!=="undefined"&&lowMotion.matches)return;
  const music=subject.id==="music", paint=subject.id==="art";
  const keys=paths[subject.id]?.[id];
  if(!keys || ms<0)return;
  const key=keys[frame],grip=a.frames[frame].grip;
  // A missing frame after contact is recovery, not a new stroke.
  if(music ? (!key || (!grip && key.length<4)) : (!keys[frame-1] || (!grip && !key)))return;
  const phase=(ms-a.edges[frame])/(a.edges[frame+1]-a.edges[frame]);
  // The active cel is already held during hitstop. Fade just the trailing ink.
  const ultimate=id==="ultimate", heavy=ultimate||id==="normal3";
  const [px,py]=subject.pack.pivot;
  g.save();
  g.translate(x,y);g.scale(dir*scale,scale);g.translate(-px,-py);
  g.globalAlpha*=Math.min(1,ms/18);
  if(grip)g.globalAlpha*=1-phase;
  if(music){
    const head=grip||[key[2],key[3]];
    const first=frame>3&&id==="skill1"?4:0;
    const active=subject.pack.showtime.origins[first?"skill1Second":id].frame;
    const charge=Math.min(1,(ms-a.edges[first])/(a.edges[active]-a.edges[first]));
    strum(g,key,head,phase,charge,ultimate);
  }else{
    const q=grip||key;
    const high=!paint&&frame===4;
    // At takeoff the visible hand changes from the forward arm to the
    // bent one. Start its streak at the elbow to keep the face clear.
    const back=!paint && id==="skill2" && frame===3?[116,111]:keys[frame-1];
    swing(g,back,q,phase,paint,heavy,high);
  }
  g.restore();
}
root.ShowtimeFX=Object.freeze({origin,world,selfToss,arc,draw,windup});
})(globalThis);
