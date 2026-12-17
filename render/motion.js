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
// Different moves often start at the same atlas coordinates. Include image
// identity in the key without holding decoded sheets in the outline cache.
const sheetIds=new WeakMap(), outlines=new Map();
// Two different outline colors must both fit a full 16-cel running cycle.
const outlineLimit=2*16;
let nextId=0, brush;
function outline(g,img,src,w,h,px,py,color){
  if(!color)return;
  if(!sheetIds.has(img))sheetIds.set(img,++nextId);
  const pad=5, key=sheetIds.get(img)+":"+src.join(",")+":"+color;
  let target=outlines.get(key);
  if(target){
    outlines.delete(key);
  }else{
    // Recycle the oldest canvas. Maximum 32 x 394² pixels + one mask.
    if(outlines.size>=outlineLimit){
      const oldest=outlines.keys().next().value;
      target=outlines.get(oldest);
      outlines.delete(oldest);
    }else target=document.createElement("canvas");
    brush ||= document.createElement("canvas");
    if(brush.width!==w || brush.height!==h){brush.width=w;brush.height=h;}
    if(target.width!==w+2*pad || target.height!==h+2*pad){
      target.width=w+2*pad;target.height=h+2*pad;
    }
    const m=brush.getContext("2d"), a=target.getContext("2d");
    m.clearRect(0,0,w,h);
    m.drawImage(img,...src,0,0,w,h);
    m.globalCompositeOperation="source-in";
    m.fillStyle=color;m.fillRect(0,0,w,h);
    m.globalCompositeOperation="source-over";
    a.clearRect(0,0,target.width,target.height);
    for(let n=0;n<12;n++){
      const ang=n*Math.PI/6;
      a.drawImage(brush,pad+Math.round(4.5*Math.cos(ang)),pad+Math.round(4.5*Math.sin(ang)));
    }
  }
  outlines.set(key,target);
  g.drawImage(target,-px-pad,-py-pad);
}
function draw(g,img,a,i,x,y,dir=1,scale=1,color=null){
  if(!img || i<0 || i>=a.count || !Number.isInteger(i)) return false;
  const [w,h]=a.size||[384,384], [px,py]=a.pivot||[192,368];
  const src=a.frames?a.frames[i].rect:[w*(i%a.cols),h*Math.floor(i/a.cols),w,h];
  g.save();
  g.translate(x,y);
  g.scale(dir===-1?-scale:scale,scale);
  outline(g,img,src,w,h,px,py,color);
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
