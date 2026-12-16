// 교과대전 SCIENCE 0.17.3 — draw-only helpers. The game owns input, clocks, HP and collision.
(function(root){
  "use strict";
  const reaction = Object.freeze({"66":"aa", "67":"ab", "76":"ab", "77":"bb"});
  const row = (values,n,on,off) => values.map((v,i)=>[v,i<n?on:off]);
  function combination(first,second,enhanced=false) {
    const k=reaction[String(first)+String(second)];
    return k ? k+(enhanced?"Plus":"") : null;
  }
  function registerSources(sources,subject) {
    const {id,base,pack}=subject;
    if(pack.style!=="science")return;
    const dir="sci_"+id+"_";
    for(const icon of pack.science.icons){
      sources[dir+icon.id]=base+icon.path;
    }
    const images=pack.science.plate?.images||{};
    for(const [key,im] of Object.entries(images))sources[dir+key]=base+im.path;
  }
  // Feed the same state object to both 6 and 7. Never mirror the glyph order on 2P.
  function chemistryBar(g,art,subject,state,x,y,width=208) {
    const b=subject.pack.science?.plate;
    if (!b || !state || width<=0)return false;
    const first=state.first===6?"a":state.first===7?"b":"pending";
    const second=state.second===6?"a":state.second===7?"b":"pending";
    const layers=[[{x:0,y:0,w:b.width,h:b.height},"plate"],
      ...row(b.slots.stock,state.stock,"stockOn","stockOff"),
      [b.slots.formula[0],first],[b.slots.formula[1],second],
      ...row(b.slots.special,state.special,"specialOn","specialOff")];
    const src=key=>art["sci_chemistry_"+key];
    if(layers.some(([,key])=>!src(key)))return false;
    const scale=width/b.width;
    for(const [r,key] of layers)g.drawImage(src(key),x+r.x*scale,y+r.y*scale,r.w*scale,r.h*scale);
    return true;
  }
  // World-space attachment at the tagged release frame. x,y are already in screen pixels.
  // Cache this ONCE at release and advance the projectile independently afterwards.
  function origin(subject,move,x,y,dir=1,scale=subject.pack.scale){
    const src=subject.pack.science.origins[move];
    if(!src)return null;
    const [x0,y0]=subject.pack.pivot;
    return {x:x+(dir<0?-1:1)*(src.grip[0]-x0)*scale,y:y+(src.grip[1]-y0)*scale,
      frame:src.frame,ms:src.ms};
  }
  // ms is relative to this effect cue, not to the beginning of a cut.
  function drawFX(g,subject,name,ms,x,y,dir=1,scale,repeat=false){
    const fx=subject.pack.fx[name];
    if(!fx||!Number.isFinite(ms)||ms<0)return false;
    const image=MotionAssets.get(fx.file,subject.base);
    if(!image)return false;
    return subject.fxRenderer.draw(g,fx,image,repeat?ms%fx.ms:ms,x,y,dir,scale??fx.recommendedScale??1);
  }
  root.ScienceArt=Object.freeze({combination,registerSources,chemistryBar,origin,drawFX});
})(globalThis);
