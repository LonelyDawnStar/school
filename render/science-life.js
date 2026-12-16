// One instance per cast, including an informatics projection. The simulation confirms contact.
(function(root) {
  "use strict";
  // Optional charge layer on the last anticipation cel. Uses the same sprite, facing and
  // orientation on both sides of the release boundary. No changes to simulation or collisions.
  function paintDna(g,subject,dir,ms,point,zoom,angle,opacity=1) {
    if(!point||opacity<=0)return false;
    if(!g||!g.save)return root.ScienceArt.drawFX(g,subject,"bio-dna",ms,point.x,point.y,dir,zoom,true);
    g.save();
    try {
      g.translate(point.x,point.y);g.rotate(angle*(dir<0?-1:1));g.globalAlpha*=opacity;
      return root.ScienceArt.drawFX(g,subject,"bio-dna",ms,0,0,dir,zoom,true);
    } finally {g.restore()}
  }
  function smooth(t){t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
  function drawCharge(g,subject,actionMs,feet,dir=1,scale=subject?.pack?.scale??.88) {
    if(subject?.id!=="biology" || !feet || !Number.isFinite(actionMs))return false;
    const action=subject.pack.characters.biology.ultimate;
    const mark=subject.pack.science.origins.ultimate;
    const lead=action.edges[mark.frame-1];
    if(actionMs<lead||actionMs>=mark.ms)return false;
    const p=(actionMs-lead)/(mark.ms-lead),shift=1-smooth((p-.66)/.34);
    const focus=root.ScienceArt.origin(subject,"ultimate",feet.x,feet.y,dir,scale);
    const point={x:focus.x-(dir<0?-1:1)*48*scale*shift,y:focus.y+20*scale*shift};
    return paintDna(g,subject,dir,actionMs-mark.ms+subject.pack.fx["bio-dna"].ms,point,scale*.353,-.398,smooth(p*2.8));
  }

  function create(owner, maxHP=1000, origin=null) {
    const x0=origin?.x;
    if (!owner || !Number.isFinite(owner.hp) || !(Number.isFinite(maxHP) && maxHP > 0))
      throw TypeError("ScienceLife.create requires the real player and positive max HP");
    let state="flight", at=0, point=null, restored=0;
    function resolve(accepted, ms, x, y) {
      if (state!=="flight") return 0;
      if (!accepted) {state="miss";return 0}
      if (![ms,x,y].every(Number.isFinite) || ms<0) throw RangeError("Expected contact time in ms and screen point");
      at=ms;point={x,y};state="hit";
      if (owner.hp>0 && owner.hp<maxHP) {
        restored=Math.min((maxHP-owner.hp)*.2, maxHP*.08);
        owner.hp+=restored;
        if(Number.isFinite(owner.lagHP)) owner.lagHP=Math.max(owner.hp,owner.lagHP);
      }
      return restored;
    }
    // Read-only. Coordinates are screen pixels. ms starts at release and follows the simulation.
    function draw(g, biology, ms, dir, projectile, feet) {
      if (ms<0 || !Number.isFinite(ms) || state==="miss" || biology?.id!=="biology") return false;
      const paint=(name,elapsed,p,repeat=false)=>!!p && root.ScienceArt.drawFX(g,biology,name,elapsed,p.x,p.y,dir,undefined,repeat);
      if (state==="flight") {
        const u=smooth(ms/235),scale=biology.pack?.scale??.88;
        const full=biology.pack?.fx?.["bio-dna"]?.recommendedScale??.93;
        const base=scale*.353;
        const limit=Number.isFinite(x0) && projectile ? base+Math.abs(projectile.x-x0)*.0024 : full;
        return paintDna(g,biology,dir,ms,projectile,Math.min(limit,base*(1-u)+full*u),-.398*(1-smooth(ms/121)));
      }
      if(ms<at)return false;
      const age=ms-at;
      const rise=age<800 && paint("bio-dna-rise",age,point);
      const heal=restored>0 && age<667 && paint("bio-dna-heal",age,feet);
      return rise || heal;
    }
    return Object.freeze({resolve,draw,finished:ms=>state==="miss" || (state==="hit" && ms>=at+800)});
  }
  root.ScienceLife=Object.freeze({create,drawCharge});
})(globalThis);
