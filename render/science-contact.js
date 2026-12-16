// Class Clash 0.17.3. A replacement for the generic hit spark on the existing hit event.
// No new event, clock, RNG, audio, hitstop, camera impulse or damage.
(function (root) {
  "use strict";
  const ink="#17142e", paper="#fffcee";
  // Outer tint, inner tint. The outline must read against both sky and rooftop.
  const colors = {
    physics:["#ff327a","#ffda28"], chemistry:["#ff7055","#cf95ff"],
    biology:["#0bd4bd","#ffdf59"]
  };
  // Radius in arena pixels, lifetime in simulation milliseconds.
  const levels = {
    tick:[21,85], normal:[38,121], second:[46,139], ender:[66,186],
    skill:[54,159], pulse:[43,119], final:[86,225]
  };
  function paint(g,e,phase,source,reduced=false) {
    const id=e.scienceSource ?? source;
    if (e.kind!=="hit" || e.perfect || !(e.damage>0) ||
        !Object.hasOwn(colors,id) || ![phase,e.x,e.y].every(Number.isFinite)) return false;
    const level=Object.hasOwn(levels,e.scienceImpact) ? e.scienceImpact :
      e.ultimate ? (id==="physics" ? "pulse" : "final") :
      e.normal===3 ? "ender" : e.normal===2 ? "second" : e.normal ? "normal" : "skill";
    const [r,ms]=levels[level], t=phase*(e.dur??.32)*1000/ms;
    // Claim the rest of the event as well so the original spark cannot reappear.
    if(t<0 || t>=1) return true;
    const [accent,trim]=colors[id];
    const u=reduced ? 0 : t*(2-t);
    function shape(points,fill,line=0) {
      g.beginPath();
      g.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
      g.closePath();
      g.fillStyle=fill;g.fill();
      if(line) {g.lineWidth=line;g.stroke()}
    }
    g.save();
    try {
      g.translate(e.x,e.y);
      const s=reduced ? Math.min(r,36) : r;
      g.scale(e.dir<0?-s:s,s);
      g.strokeStyle=ink;
      g.lineJoin="round";
      g.globalAlpha*=1-Math.max(0,(t-.32)/.68)**1.5;
      if (!reduced && level!=="tick") {
        // A wake on the incoming side collapses as the leading edge opens.
        const tail=-1.83+u*1.35;
        shape([tail,.12, -.12,-.19, .31,.01, -.51,.15],accent,.057);
        shape([tail+.2,.1, .13,-.06, -.42,.053],paper);
        // Rotated fragments carry the direction through the impact.
        for(let i=-2;i<=2;i++) {
          const a=i*.52-.13, z=.49+u*(i===0?1.32:.98), w=.14*(1-u*.62);
          const h=i===0?.68:.36;
          g.save();
          g.rotate(a);
          if(id==="chemistry") {
            g.beginPath();g.arc(z,0,w*1.17,0,Math.PI*2);
            g.fillStyle=i%2?trim:accent;g.fill();g.lineWidth=.045;g.stroke();
            g.beginPath();g.arc(z-.31*w,-.37*w,.41*w,0,Math.PI*2);
            g.fillStyle=paper;g.fill();
          } else if(id==="biology") {
            shape([z-h,0,z,-w,z+h*.69,-w*1.32,z+w,w],i%2?trim:accent,.04);
          } else {
            shape([z-h,-w*.2,z,-w,z+h*.7,0,z-.05,w],i%2?trim:accent,.05);
          }
          g.restore();
        }
      }
      // Inked core at full extension on the contact frame, then a smooth release.
      const c=1-.85*u;
      g.scale(c,c);
      const burst=[-1,-.31,-.32,-.3,-.54,-.93,.05,-.36,.48,-.76,.34,-.21,
        1.21,-.25,.45,.11,.79,.61,.15,.36,-.18,.91,-.3,.35,-.85,.48,-.45,.03];
      shape(burst,accent,.075);
      g.scale(.74,.74);shape(burst,trim);
      shape([-.98,.09,-.17,-.14,-.31,-.89,.12,-.18,1.2,-.19,.19,.14,.25,.65,-.16,.16],paper);
    } finally {g.restore()}
    return true;
  }
  root.ScienceContact=Object.freeze({paint});
})(globalThis);
