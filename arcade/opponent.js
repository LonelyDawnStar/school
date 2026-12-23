// ARCADE. Controllers see committed combat state, never the other player's
// inputs. Output is limited to the same two sets used by the pad adapter.
const ArcadeAI=(()=>{
  "use strict";
  // name, decision interval in seconds, guard, skill use, dash, hesitation,
  // maximum input length, chance to complete a hit-confirmed string.
  const profiles=[
    ["5등급",.42,.06,.13,.04,.40,1,0],
    ["4등급",.31,.18,.28,.18,.27,2,.54],
    ["3등급",.21,.34,.44,.32,.16,3,.69],
    ["2등급",.135,.53,.64,.54,.09,3,.82],
    ["1등급",.105,.76,.83,.77,.03,5,.94],
    ["올백",.033,1,1,1,0,5,1],
  ];
  const tips=[
    "천천히 다가와 한 번씩 공격해요",
    "두 번씩 이어 치고 가끔 방어해요",
    "기본 콤보와 스킬을 섞어 써요",
    "대시로 거리를 좁히고 빈틈을 노려요",
    "방어에 성공하면 곧바로 반격해요",
    "거리와 스킬 재사용 시간에 맞춰 콤보를 완성해요",
  ];
  let active=false, grade=2, row=0, bot;
  const labels=profiles.map(p=>p[0]);
  const cpu=i=>active && i===1;
  const spellReach={call:467,counter:315,linebreak:238,english1:350,english2:320,japanese1:520,japanese2:235,
    physics1:300,physics2:255,chemistry1:410,chemistry2:410,mix:410,biology1:245,
    art1:ShowtimeCombat.blueReach,music1:270,music2:300,"physical-education1":370};
  const ultReach={calculus:CALCULUS.width-5,statistics:1081,literature:836,"speech-language":478,
    english:1081,japanese:606,informatics:380,physics:1081,chemistry:715,biology:985,
    art:780,music:ShowtimeCombat.sound.ultimate.range-30,"physical-education":700};
  const projectiles=new Set(["phy-puppy","chem-shot","bio-arrow","bio-seed","bio-dna"]);
  function hazards(){
    return typeof NewClass==="undefined" ? [] : NewClass.hazards;
  }
  function incoming(p,o,d) {
    if(typeof HeritageCombat!=="undefined" && HeritageCombat.incoming(p) &&
        !HeritageCombat.field(o,"pangaea") && !HeritageCombat.field(o,"vote"))return true;
    if(ShowtimeCombat.incoming(p))return true;
    const ranged=o.lab || Roster[o.k].id==="biology" || Roster[o.k].id==="music";
    if(o.pending && d<(ranged?270:STRINGS[o.k][o.chain-1].range+26) && Math.abs(o.y-p.y)<165) return true;
    if((o.dash || o.arc) && !o.connected && d<318) return true;
    if(o.cast && !o.cast.fired && d<(o.cast.threat||spellReach[o.cast.kind]||0))return true;
    if(o.volley && d<SCATTER.reach[0]) return true;
    for(const h of ScienceCombat.hazards) {
      if(h.owner===p.i || !projectiles.has(h.id))continue;
      const distance=(p.x-h.x)*h.dir;
      if(distance>=-30 && distance<225)return true;
    }
    for(const h of hazards()) {
      if(h.owner===p)continue;
      const dx=p.x-h.x;
      if(h.kind==="ball" && dx*h.dir>=-40 && dx*h.dir<219) return true;
      if(h.kind==="smash" && !h.fired && Math.abs(dx)<=138) return true;
      if(h.kind==="sakura" && h.index<5 && dx*h.dir>=0 && dx*h.dir<=610) return true;
      if(h.kind==="panel" && Math.abs(dx)<=95 && h.t>.09) return true;
      if(h.kind==="loop" && Math.abs(dx)<=112 && h.t>.25 && h.t<.82) return true;
    }
    if(shots.some(s=>s.owner!==p.i && Math.abs((p.x-s.x)*s.dir-pointAt(s.n,s.age).x)<166))return true;
    if(pillars.some(h=>h.owner!==p.i && !h.fired && h.age<HIST.end && d<299))return true;
    return waves.some(w=>w.owner!==p.i && Math.abs(w.x-p.x)<155 &&
      !w.hits[world-w.start<w.out?0:1]);
  }
  function controller(i, level, random=Math.random){
    const [,delay,block,skills,dash,idle,limit,finish]=profiles[level];
    const keys=controls[i], top=level===5;
    let wait=delay, move=0, guard=false, sequence=null, retreat=0, bait=0;
    let warning=null, response=1;
    const chance=rate=>random()<rate;
    const press=key=>taps.add(keys[key]);
    function hold(){
      if(guard)held.add(keys.guard);
      else if(move)held.add(move>0?keys.right:keys.left);
    }
    function chain(route,d,p,o,unlocked){
      const length=chance(finish)?limit:1;
      sequence=Links.open(route.slice(0,length),d);
      const first=Links.step(sequence,p,o,!unlocked);
      if(first)press(first);
    }
    function think(p,o){
      const id=Roster[p.k].id, dx=o.x-p.x, d=Math.abs(dx), dir=Math.sign(dx)||p.dir;
      const reach=STRINGS[p.k][0].range;
      const heritage=Roster[p.k].pack.heritage && HeritageCombat.profiles[id];
      const unlocked=!Combat12.skillsLocked;
      const usable=j=>unlocked && !p.cd[j] && (!p.y || !Combat[p.k].groundOnly?.[j]);
      move=0;guard=false;
      // Follow our own visible cue using the same button edges as a human player.
      if(level>=1 && !p.inputs.length && !p.stun && !p.recover && !p.guard && unlocked){
        if(id==="physical-education" && p.cast?.kind==="physical-education1" &&
           p.cast.fired && o.stun && usable(1) && chance(finish)){
          press("skill2");return;
        }
      }
      if(p.stun || p.recover || p.lock || p.arc || p.dash || p.inputs.length)return;
      if(id==="speech-language" && p.counterTime>0 && p.action===56 && o.stun>.1 && d<reach && p.dir===dir){
        press("hit");return;
      }
      const field=fields.find(f=>f.owner!==i && !f.fired && Math.abs(f.x-p.x)<401);
      if(field && level>=3 && !p.y && !p.root && field.age<.3) {
        // Escape the delayed centre column, even following a cinematic.
        move=(p.x<300?1:p.x>980?-1:Math.sign(p.x-field.x)||-dir);
        if(!p.stepTime)press("step");
        return;
      }
      if(!p.y && !p.root && level>=3 && !p.blockTime) {
        for(const h of hazards()) {
          if(h.owner===p) continue;
          const dx=h.x-p.x;
          if(h.kind==="smash" && !h.fired && h.t<.18 && Math.abs(dx)<=138) {
            const away=p.x<250 ? 1 : p.x>1030 ? -1 : -Math.sign(dx)||-dir;
            if(away!==dir || d>270){
              move=away;
              if(!p.stepTime)press("step");
              return;
            }
          }
          if(h.kind==="loop" && Math.abs(dx)<114 && h.t<.70) {
            // The marker stays put. Escape by the nearer edge when possible.
            move=p.x<290 ? 1 : p.x>990 ? -1 : -Math.sign(dx)||-dir;
            if(!p.stepTime)press("step");
            return;
          }
          if(h.kind==="panel" && h.t<2.96 && dx*dir>=-94 && dx*dir<250 &&
              (d>reach+12 || Math.abs(dx)<97 && h.t<.14)) {
            move=dir;press("jump");return;
          }
        }
      }
      if(top && !p.y && !p.root && d>305 && d<620 && !p.blockTime &&
         (o.volley || ["refrain","english1"].includes(o.cast?.kind) && !o.cast.fired)){
        // Advance over a telegraphed low projectile instead of trading into it.
        move=dir;press("jump");return;
      }
      // These boundaries are visible after a cut-in, including copied attacks.
      // Jump over the unguardable seal, dash out of the fixed fault line.
      if(level>=2 && !p.y && !p.blockTime && !p.root && typeof HeritageCombat!=="undefined"){
        const vote=HeritageCombat.field(o,"vote"), boundary=HeritageCombat.field(o,"pangaea");
        // Decide once per cue. Re-rolling on every think tick would make even
        // mid-level opponents avoid almost every clearly telegraphed attack.
        const cue=vote||boundary;
        if(cue && cue!==warning){warning=cue;response=random();}
        const dodge=response<block*dash;
        if(dodge && vote && Math.abs(p.x-vote.x)<=vote.radius){
          press("jump");return;
        }
        if(level>=3 && dodge && boundary){
          // Once outside, don't run back across the line before it erupts.
          if(Math.abs(p.x-boundary.x)>boundary.radius)return;
          const away=boundary.x<100+boundary.radius?1:boundary.x>1180-boundary.radius?-1:-dir;
          if(boundary.left>.16 && (away!==dir || d>boundary.radius+118)){
            move=away;
            if(!p.stepTime)press("step");
            return;
          }
        }
        if(response<block && boundary && Math.abs(p.x-boundary.x)<=boundary.radius){guard=true;return;}
        if(p.guard && o.cast?.kind==="politics2" && !o.cast.fired &&
          d<=HeritageCombat.range(o,1) && chance(block)){
          press("jump");return;
        }
      }
      if(!p.y && incoming(p,o,d) && chance(block)){
        if(id==="speech-language" && usable(1) && !p.blockTime && d<=298 && !p.wake && chance(skills))
          press("skill2");
        else guard=true;
        return;
      }
      if(p.blockTime || chance(idle))return;
      const invulnerable=o.wake>0 || o.recover>0;
      if(invulnerable || level>=3 && o.cast?.kind==="listen"){
        if(d>reach-28)move=dir;
        else if(d<reach-65)move=-dir;
        return;
      }
      // Random Call targets a safe distance for all donors. Its draw is
      // deliberately absent here and in all other controller decisions.
      const ultimate=id==="world-history" ? HeritageCombat.ultimateSpec(p) : heritage?.ult;
      const maxRange=ultimate ? ultimate.range-30 : ultReach[id]||400;
      const opportunity=o.stun || o.lock || o.y || !o.guard || o.hp<=65 || id==="chemistry" || id==="politics";
      const height={calculus:4*(d/CALCULUS.width)*(1-d/CALCULUS.width)*CALCULUS.height+25,literature:180,"speech-language":280,japanese:279,informatics:180,biology:135}[id]??ultimate?.height??350;
      if(unlocked && Battle.ultState(p)==="ready" && d<=maxRange && o.y<=height &&
        opportunity && p.dir===dir && chance(.36+.64*skills)) { press("ult");return; }
      const closing=(o.moveDir===-dir && !o.lock && !o.guard);
      if(p.dir===dir && !p.y && o.y<145 && unlocked){
        if(heritage && chance(skills)){
          const first=HeritageCombat.range(p,0), second=HeritageCombat.range(p,1);
          const gap=Math.max(118,d-(closing ? 60 : 0));
          if(id==="politics"){
            // Keep the wolf in play unless a grounded defender commits to guard.
            const armed=HeritageCombat.field(p,"wolf");
            if(armed && o.guard && !o.y && usable(1) && gap<=second){press("skill2");return;}
            if(!armed && usable(0) && gap<=first && (d>reach+105 || o.guard || o.lock)){
              press("skill1");return;
            }
            if(!armed && usable(1) && d>=reach && gap<=second && !closing){press("skill2");return;}
          }else if(id==="ethics"){
            if(usable(0) && HeritageCombat.balanced(p)){press("skill1");return;}
            if(usable(1) && !p.root && gap<=second && (d>heritage.shot.max || d<heritage.shot.min)){
              press("skill2");return;
            }
            if(usable(0) && gap<=first && d>reach){press("skill1");return;}
          }else if(id==="economics"){
            // Early withdrawal is valuable while the receipt is on cooldown.
            // Hold near-mature savings unless an immediate strike can finish.
            const state=HeritageCombat.deposit(p);
            if(usable(1) && gap<=second && (state===2 || state===1 &&
              (o.hp<=heritage.slam.early || d>=reach && p.cd[0]>heritage.slam.refund+2))){
              press("skill2");return;
            }
            if(usable(0) && gap<=first && d>=reach){press("skill1");return;}
          }else if(id==="world-history"){
            if(d>=reach && usable(0) && gap<=first && !(p.era===1 && p.root)){
              press("skill1");return;
            }
            if(usable(1) && d>=reach && gap<=second){press("skill2");return;}
          }else if(id==="geography"){
            const fault=HeritageCombat.field(p,"fault");
            if(usable(1) && fault && Math.abs(o.x-fault.x)<=fault.radius){press("skill2");return;}
            if(usable(0) && d>=reach && gap<=first && o.y<=heritage.shot.height && (!closing || d>reach+95)){
              press("skill1");return;
            }
            if(usable(1) && !fault && d>=reach && gap<=second && !closing){press("skill2");return;}
          }
        }
        if(id==="art" && chance(skills)) {
          const blue=usable(0) && d<=ShowtimeCombat.blueReach;
          const red=usable(1) && d<=ShowtimeCombat.sealReach+ShowtimeCombat.radius;
          // Prefer the complementary colour. A stationary target can be
          // opened with the seal, then hit with the faster brushstroke.
          if(red && (!blue || o.stun || o.lock>.28)){press("skill2");return;}
          if(blue){press("skill1");return;}
        }
        if(id==="music" && chance(skills)) {
          if(usable(1) && !p.root && d<290 && (d<200 || closing)){press("skill2");return;}
          if(usable(0) && d<=ShowtimeCombat.sound.skill1.range-14){press("skill1");return;}
        }
        if(id==="physical-education" && chance(skills)) {
          if(usable(0) && d<362 && !p.root){press("skill1");return;}
          if(usable(1) && d<=ShowtimeCombat.spikeRange){press("skill2");return;}
        }
        if(id==="physics" && d>reach && d<=550 && chance(skills)){
          // Accelerate through a long gap, or send the pet while stepping back.
          if(usable(0) && !p.root && (!closing || !usable(1))){press("skill1");return;}
          if(usable(1) && d<=535){press("skill2");return;}
        }
        if(id==="chemistry" && p.lab.stock && d<585 && chance(skills)){
          // Re-read the actual first reagent after an interruption. The second
          // input can finish a formula even if the opponent never took damage.
          const defend=!p.shield && (closing || p.hp<o.hp-100);
          const close=d<385;
          const first=p.lab.first;
          let route;
          if(first===6)route=defend?"7":"6";
          else if(first===7)route=defend?"6":"7";
          else if(!first)route=!close?"77":defend?"67":"66";
          if(route){chain(route,d,p,o,unlocked);return;}
        }
        if(id==="biology" && chance(skills)){
          if(usable(1) && !o.root && d<=ScienceCombat.rules.seedRange && d>230){press("skill2");return;}
          if(usable(0) && d<830 && (o.root || d>317)){press("skill1");return;}
        }
      }
      if(level>=2 && !p.y && o.stun && p.dir===dir) {
        // Confirm a lifted opponent before following up a bounced ball or
        // triggered tile. Both follow-ups use the ordinary pad command path.
        if(id==="english" && usable(1) && p.cd[0]>3.8 && o.y && d<308 && o.y<208 &&
           chance(skills)){press("skill2");return;}
        if(id==="informatics" && usable(0) && p.cd[1]>1.9 && o.y && chance(skills)){
          press("skill1");return;
        }
      }
      // At point blank, give a free opponent a short opening to swing.
      // Punish visible recovery. Do not wait on a defender or loop forever.
      if(top && d<reach+36 && !o.y && !p.y && !o.guard && !o.lock && !o.stun &&
        !o.blockTime && !p.wake && bait<.150 && time>2){
        bait+=delay;
        if(d>reach-18)move=dir;
        return;
      }
      if(top && !p.y && d<reach+15 && !o.lock && !o.stun && !o.guard && !o.y && !o.blockTime &&
         id==="speech-language" && usable(1) && closing){press("skill2");return;}
      if(top && !p.y && !p.root && d>reach && d<reach+70 && !o.stun && !o.lock && !p.stepTime && !closing){
        move=dir;press("step");return;
      }
      if(d<reach+(closing && level>=3 ? 32 : -1) && Math.abs(o.y-p.y)<143 && p.dir===dir) {
        bait=0;
        const useSkills=unlocked && !p.y && chance(skills);
        let route=Links.best(p,o,useSkills);
        if(id==="calculus"){
          // A jab queued too early expires before the launcher recovery ends.
          if(p.normalWait>BUFFER-.025){
            wait=Math.min(wait,p.normalWait-BUFFER+.025);
            return;
          }
          // Keep the hit-confirmed arc inside the grade's two/three inputs.
          // A normal-only choice or a locked skill keeps the ordinary string.
          if((limit===2 || limit===3) && route.startsWith("5556"))
            route=limit===2?"56":"556";
        }
        if(heritage && useSkills){
          // Training starts on bare ground. A placed fault redirects L, and
          // a waiting wolf should not be canceled by a normal hit confirm.
          const placed=route.includes("7") && (id==="geography" && HeritageCombat.field(p,"fault") ||
            id==="politics" && HeritageCombat.field(p,"wolf"));
          const movement=id==="world-history" && p.era===1 && route.includes("6") ||
            id==="ethics" && route.includes("7");
          const save=id==="economics" && route.includes("7") && !HeritageCombat.deposit(p);
          if(placed || save || movement && p.root)route=Links.best(p,o,false);
        }
        if(o.guard && level>=2 && !p.y){
          // Defended moves do chip damage but cannot start a true combo.
          if(d<reach-45 && !p.root && retreat<=0 && chance(.27)){
            retreat=.85; move=-dir; press("step");return;
          }
          if(id==="statistics" && usable(0) && chance(skills)){press("skill1");return;}
        }
        chain(route,d,p,o,unlocked);
        return;
      }
      if(!o.wake && o.y<165 && p.dir===dir && chance(skills)){
        if(id==="japanese" && usable(0) && d>reach+48 && d<514 && (!top || !closing || o.lock)){
          press("skill1");return;
        }
        if(id==="english" && usable(0) && d>385 && d<815 && (!top || o.stun || o.lock>.12 || d>785 && !closing)){
          press("skill1");return;
        }
        if(id==="informatics"){
          if(usable(1) && d>382 && d<625 && closing){press("skill2");return;}
          if(usable(0) && d>450 && (!closing || o.lock || !top)){press("skill1");return;}
        }
        if(id==="statistics" && usable(0) && (!top || o.lock || o.stun || closing || d<=SCATTER.reach[0]) && d>285 && d<=SCATTER.reach[2]){press("skill1");return;}
        if(id==="literature" && usable(0) && d>(top?490:310) && d<552 && !closing){press("skill1");return;}
        if(id==="speech-language" && usable(0) && d>320 && d<455 && !closing && (!top || o.lock || o.stun) && !o.volley && o.cast?.kind!=="refrain"){press("skill1");return;}
        if(id==="calculus" && usable(1) && d>260 && d<CALCULUS.dashDistance+CALCULUS.contact-28 &&
           (o.lock>.1 || o.stun || !top && chance(.36))){press("skill2");return;}
      }
      if(o.y>150 && d<reach+30 && !p.y && level>=2){
        guard=o.vy<0;
        if(!guard && d<135)move=-dir;
        return;
      }
      move=dir;
      if(!p.y && !p.root && !p.stepTime && d>reach+73 && chance(dash))press("step");
    }
    return function tick(dt){
      const p=players[i],o=players[1-i];
      if(mode!=="fight" || !p || !o || dt<=0)return;
      if(p.stun || p.recover){sequence=null;move=0;guard=false;wait=Math.min(wait,delay);return;}
      if(sequence){
        const cmd=Links.step(sequence,p,o,Combat12.skillsLocked);
        if(cmd){press(cmd);return;}
        if(!p.lock && !p.arc && !p.dash && !p.inputs.length)sequence=null;
      }
      if(hitStop>0){hold();return;}
      wait-=dt;retreat-=dt;
      if(wait<=1e-8){
        wait=Math.max(0,wait+delay);
        think(p,o);
      }
      hold();
    };
  }
  function onChange(m){
    if(["home","select","demo","gallery","help"].includes(m))active=false;
    if(m==="cpu"){active=true;row=0;MotionAssets.load(selected);}
    // A fresh controller never replays an unfinished input after an interruption.
    bot=active && m==="fight"?controller(1,grade):null;
  }
  function choose(field,value){
    if(mode!=="cpu")return;
    row=field;
    if(field<2)return Pick.choose(field,value);
    if(field===2)grade=value;
    tone(425,690,.062);
  }
  function startMatch(){
    if(!Pad.present(0))return notifyPad("패드를 연결하고 버튼을 한 번 눌러 주세요");
    for(let i=0;i<2;i++)if(Pick.index(i)===Roster.length)Pick.confirm(i);
    start(false);
  }
  function input(keys){
    if(keys.has("B"))return change("home");
    if(keys.has("A")){if(row===3)return startMatch();if(row<2)Pick.confirm(row);row++;tone(500,720,.075);return;}
    const dy=+keys.has("Down")-keys.has("Up"),dx=+keys.has("Right")-keys.has("Left");
    if(dy){row=(row+dy+4)%4;tone(405,590,.06);}
    else if(dx && row<2)Pick.cycle(row,dx);
    else if(dx && row===2)choose(2,(grade+dx+labels.length)%labels.length);
  }
  return {labels,tips,cpu,onChange,input,choose,startMatch,controller,tick(dt){bot?.(dt);},
    focus(i){if(mode==="cpu" && (i===0 || i===1))row=i;},
    get active(){return active}, get row(){return row},get grade(){return grade},
    tag(i){return cpu(i)?"AI":i+1+"P"}};
})();
