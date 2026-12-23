// v0.20 • Portrait framing in a 400-unit drawing space. All current masters
// are square. The width and height of a destination never distort the head.
const FaceFrame=(()=>{
  "use strict";
  // Near pupil x / y, underside of chin y. Measured on the original portrait
  // rather than the small hud.webp, several of which already crop the chin.
  const marks=Object.freeze({
    calculus:              [324,126,195],
    statistics:            [308,116,179],
    literature:            [325,107,169],
    "speech-language":     [256,117,190],
    english:               [329,134,196],
    japanese:              [336,113,179],
    informatics:           [294,126,193],
    physics:               [293,175,265],
    chemistry:             [295,169,261],
    biology:               [348,149,222],
    art:                   [285,183,264],
    music:                 [325,159,248],
    "physical-education":  [290,158,264],
    "world-history":       [304,137,230],
    geography:             [289,154,239],
    politics:              [285,159,255],
    economics:             [293,159,261],
    ethics:                [283,164,253]
  });
  function layout(k,w,h,large=false){
    const m=marks[Roster[k].id], img=art["portrait"+k];
    if(!m||!img?.width||!img.height)return null;
    const [px,py,chin]=m;
    // Keep the character's original jaw angle, not the volume of hair or hats.
    const size=h*(large ? .201 : .404)*400/(chin-py);
    const width=size*(img.width/img.height);
    const eyeX=large?0:w*.5+Math.min(.147*h,.16*w);
    const eyeY=h*(large ? .297 : .449);
    return {img,x:eyeX-px*width/400,y:eyeY-py*size/400,
      width,height:size,eyeX,eyeY};
  }
  function paint(r,ctx=g){
    ctx.imageSmoothingEnabled=true;
    ctx.imageSmoothingQuality="high";
    ctx.drawImage(r.img,r.x,r.y,r.width,r.height);
  }
  // Cache only menu/HUD crops at double resolution. No pixel readback is
  // required, including when the game is opened from a local Windows folder.
  const thumbs=new WeakMap();
  function small(r,w,h){
    if(typeof document==="undefined"||!document.createElement||w>170||h>120)return paint(r);
    let tiles=thumbs.get(r.img);
    if(!tiles){tiles=new Map();thumbs.set(r.img,tiles);}
    const key=w+"x"+h;
    let tile=tiles.get(key);
    if(!tile){
      tile=document.createElement("canvas");
      tile.width=Math.ceil(w*2);tile.height=Math.ceil(h*2);
      const ctx=tile.getContext("2d");
      if(!ctx?.scale)return paint(r);
      ctx.scale(tile.width/w,tile.height/h);
      paint(r,ctx);
      if(tiles.size>=4)tiles.delete(tiles.keys().next().value);
      tiles.set(key,tile);
    }
    g.drawImage(tile,0,0,w,h);
  }
  function draw(k,x,y,w,h){
    const r=layout(k,w,h);
    g.save();
    g.translate(x,y);
    g.beginPath();g.rect(0,0,w,h);g.clip();
    if(r)small(r,w,h);
    else{
      const src=art["hud"+k]||art["portrait"+k];
      if(src?.width && src.height){
        const s=Math.max(w/src.width,h/src.height);
        g.drawImage(src,(w-src.width*s)/2,(h-src.height*s)/2,src.width*s,src.height*s);
      }
    }
    g.restore();
  }
  function large(k,i,x,y,h){
    const r=layout(k,h,h,true);
    if(!r)return false;
    g.save();g.translate(x,y);if(i)g.scale(-1,1);
    paint(r);g.restore();return true;
  }
  return {marks,layout,draw,large};
})();
