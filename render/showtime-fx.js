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
function draw(g,subject,key,ms,x,y,dir=1,scale=subject.pack.scale,image){
  const s=subject.pack.fx[key];
  if(!s||ms<0||!Number.isFinite(ms))return false;
  if(!image&&typeof MotionAssets!=="undefined")image=MotionAssets.get(s.file,subject.base);
  const elapsed=key==="ball"?ms%s.ms:ms;
  return !!image&&subject.fxRenderer.draw(g,s,image,elapsed,x,y,dir,scale*(s.recommendedScale??1));
}
root.ShowtimeFX=Object.freeze({origin,world,selfToss,arc,draw});
})(globalThis);
