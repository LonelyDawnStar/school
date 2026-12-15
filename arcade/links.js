// Pure button decisions shared by the offline search and the CPU. Each step
// needs a fresh hit confirmation. A block or a whiff ends the route.
const Links = (() => {
  const buttons={"5":"hit", "6":"skill1", "7":"skill2"};
  function open(route, distance) {
    return {route, next:0, normals:0, distance};
  }
  function step(path, p, o, locked) {
    if (!path || path.next>=path.route.length || p.stun || p.recover || o.guard && path.next) return;
    const last=path.route[path.next-1], cmd=path.route[path.next];
    if (last==="5" && !(p.action===32 && p.remain>0 && p.landed && p.chain===path.normals && o.stun>0)) return;
    if (last && last!=="5") {
      // A connected parabola can be cancelled. Ordinary skill follow-ups
      // wait for their real lock to enter the controller buffer. The opponent
      // must have lost health since this particular command, not a prior hit.
      if (!o.stun || o.hp>=path.hpBefore) return;
      const arcCancel=last==="6" && p.arc>0 && p.connected;
      if (!arcCancel && (p.arc || p.dash || p.lock>BUFFER-.025)) return;
    }
    if (cmd!=="5" && (locked || p.cd[cmd==="6"?0:1]>0)) return;
    path.normals=cmd==="5" ? path.normals+1 : 0;
    path.hpBefore=o.hp;
    path.next++;
    return buttons[cmd];
  }
  function best(p, o, allow=true) {
    const mask=allow ? (+!p.cd[0]) + 2*(+!p.cd[1]) : 0;
    const d=Math.abs(o.x-p.x), wall=Math.min(o.x-100,1180-o.x);
    const book=ArcadeBook[Roster[p.k].id];
    if (!book) return "555";
    const rows=book[wall<14?"wall":"open"];
    return (rows.find(r=>d<=r[0]) || rows.at(-1))[mask+1];
  }
  return {open,step,best};
})();
