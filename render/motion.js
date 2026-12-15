// Draw-only helpers. The caller owns the simulation clock and the image cache.
(function(root){
'use strict';
function at(a,ms){
  const elapsed = Math.max(0,ms);
  const t = a.repeat === 'loop' ? elapsed % a.ms : Math.min(elapsed,a.ms);
  if(!a.edges) return Math.min(a.count-1,Math.floor(t*a.count/a.ms));
  let lo=0, hi=a.count;
  while(lo+1<hi) {
    const mid=(lo+hi)>>1;
    if(t<a.edges[mid])hi=mid;
    else lo=mid;
  }
  return lo;
}
function draw(g,img,a,i,x,y,dir=1,scale=1){
  if(!img || i<0 || i>=a.count || !Number.isInteger(i)) return false;
  const [w,h]=a.size||[384,384], [px,py]=a.pivot||[192,368];
  const src=a.frames?a.frames[i].rect:[w*(i%a.cols),h*Math.floor(i/a.cols),w,h];
  g.save();
  g.translate(x,y);
  g.scale(dir===-1?-scale:scale,scale);
  g.drawImage(img,...src,-px,-py,w,h);
  g.restore();
  return true;
}
function grip(a,i,x,y,dir=1,scale=1){
  const p=a.frames?.[i]?.grip;
  if(!p)return null;
  return {x:x+(dir===-1?-1:1)*scale*(p[0]-192),y:y+scale*(p[1]-368)};
}
root.CCMotion={at,draw,grip};
})(globalThis);
