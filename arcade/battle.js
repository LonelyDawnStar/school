// BATTLE EVOLUTION. All mutable state belongs to the match or to a fighter.
// Render functions only read these values. Time is measured on the combat clock.
const Battle = (() => {
  "use strict";
  const introMs=6800, portraitMs=700, windowSec=.150, rearmSec=.60, bonus=8;
  const rows=()=>[0,1].map(()=>({max:0,damage:0,casts:0,guards:0}));
  let stats=rows(), seconds=0, first=true, ended=false, finish=[], rounds=0;
  // Includes the opening meter. This is a per-fighter, per-round budget,
  // independent of the match's cumulative number of cut-ins.
  const roundMeter=280;
  let exhibition=false;
  let intro=0, introOffset=0, hitSound=false, finalSound=false;
  const waitingTone=[false,false];
  const profiles={
    calculus:["돌진 · 공중 연계",3,747,345,"sawtooth"],
    statistics:["긴 근접 · 중거리 견제",2,1220,850,"square"],
    literature:["중거리 운영",3,590,945,"sine"],
    "speech-language":["근접 반격",4,241,72,"square"],
    english:["위치 역전",4,383,828,"triangle"],
    japanese:["중거리 견제",1,1110,1420,"sine"],
    informatics:["설치 · 변칙",5,1540,360,"square"],
    physics:["근접 돌진형",2,191,514,"sawtooth"],
    chemistry:["원거리 폭발형",3,640,1210,"sine"],
    biology:["원거리 궁수",3,1110,611,"triangle"],
    art:["두 색 혼합",3,452,730,"sine"],
    music:["원거리 견제",3,523,784,"triangle"],
    "physical-education":["토스 · 스파이크",2,211,570,"square"],
    "world-history":["문명 교체 · 변칙",4,391,784,"triangle"],
    geography:["빙판 · 태풍 제어",3,783,1175,"sine"],
    politics:["반격 · 잡기",4,294,147,"square"],
    economics:["코인 축적 · 강화",3,659,1318,"triangle"],
    theater:["조명 · 대역 연계",3,493,739,"sine"],
  };
  function profile(k){return profiles[Roster[k].id]||["균형형",3,550,280,"triangle"];}
  function chime(k,select=false){
    const [,,a,b,wave]=profile(k);
    tone(a,b,select?.19:.085,wave);
    if(select)tone(a/2,b*1.5,.26,"triangle");
  }
  function start(){
    stats=rows();seconds=rounds=0;ended=false;
  }
  // A copied performance also owns the stage, regardless of the caster's ID.
  function ultState(p){
    if(p.show || p.encore)return "show";
    const rival=players[1-p.i];
    if(rival?.show || rival?.encore)return "sealed";
    return p.meter>=100?"ready":"charging";
  }
  function cast(i){
    const state=ultState(players[i]);
    if(state==="sealed" || state==="show")return false;
    waitingTone[i]=false;
    stats[i].casts++;
    return true;
  }
  // Only actual charge crossings (including perfect-guard credit) arm the
  // melody. Repainting MAX or unsealing an already full meter does not.
  function charged(p){
    if(practice || exhibition || ArcadeAI.cpu(p.i))return;
    waitingTone[p.i]=true;
    playReady(p);
  }
  function playReady(p){
    if(mode!=="fight" || Combat12.skillsLocked || ultState(p)!=="ready")return;
    waitingTone[p.i]=false;
    if(time<=0 || players.some(f=>f.hp<=0))return;
    const root=p.i?587:784;
    tone(root,root,.18,"triangle",0,.072);
    tone(root*1.25,root*1.25,.18,"triangle",.068,.066);
    tone(root*1.5,root*1.5,.37,"sine",.136,.057);
  }
  const deciding=()=>!practice&&!exhibition&&score.every(wins=>wins===Festival.goal-1);
  function round(demo){
    exhibition=demo || Festival.watching;
    first=true;finish=[];hitSound=finalSound=false;introOffset=0;
    waitingTone.fill(false);
    intro=!practice && !demo && !rounds && !Festival.watching ? introMs:0;
    if(!demo)rounds++;
  }
  function onChange(m,now){
    // Freeze a partially shown VS across disconnects. Once ROUND has
    // started, reconnection restarts the two signals without another VS.
    // Disconnects are sampled before the frame's loading hold. Even a
    // stalled frame cannot advance a still-loading guide during that pause.
    if(m==="pause" && intro && (MotionAssets.waiting || now-stamp<intro)){
      introOffset=clamp(now-stamp,0,MotionAssets.waiting?portraitMs:intro);
    }else if(m!=="intro"){
      intro=0;
      introOffset=0;
    }
    if(m==="cut" || m==="encore" || m==="pause"){
      for(const p of players){
        // Pad filters buttons held across the transition. Forget the sampled
        // edge so a release during the lock can be followed by a fresh press.
        p.guardingKey=false;
        p.justUntil=-1;
        if(m==="cut")p.sign=null;
      }
    }
    if(m==="result"&&!ended){
      ended=true;
      if(!practice && winner>=0 && score[winner]>=Festival.goal)Festival.record();
      tone(480,954,.36);tone(330,650,.52);
    }
  }
  // Skip only the demonstration. ROUND and FIGHT, including their input
  // quarantine, always use the normal countdown on both seats.
  const canSkip=elapsed=>mode==="intro" && elapsed>=600 && elapsed<intro && !MotionAssets.waiting;
  function skip(now=performance.now()){
    if(!canSkip(now-stamp))return;
    stamp=now-intro;
    buttons=[];
    hover=-1;
    canvas.style.cursor="default";
  }
  function soundIntro(age){
    if(!finalSound && age>=intro && deciding()){
      finalSound=true;
      if(age-intro<280){
        tone(181,66,.24,"triangle");
        tone(622,621,.34,"sine",.035,.065);
        tone(933,932,.36,"sine",.088,.043);
      }
    }
    if(intro && !hitSound && age>=410){
      hitSound=true;
      if(age<920){tone(224,40,.27,"sawtooth");tone(774,145,.12,"square");}
    }
  }
  // Sample before hit stop, even when no simulation tick can run. Holding
  // during recovery never creates another press when the fighter becomes free.
  function input(){
    for(const p of players){
      const down=held.has(controls[p.i].guard);
      if(!down)p.justUntil=-1;
      if(down && !p.guardingKey && mode==="fight"){
        if(!p.rearm&&!p.stun&&!p.recover&&!p.lock&&!p.blockTime&&!p.stepTime&&!p.y&&!p.arc&&!p.dash)
          p.justUntil=seconds+windowSec;
        p.rearm=rearmSec;
      }
      p.guardingKey=down;
    }
  }
  function tick(dt){
    if(mode!=="fight")return;
    seconds+=dt;
    for(const p of players){
      if(waitingTone[p.i])playReady(p);
      if(p.sign && (p.sign.ttl-=dt)<=0)p.sign=null;
      if((p.rearm-=dt)<1e-8)p.rearm=0;
    }
  }
  function signal(p,text,priority,color=yellow,detail){
    if(p.sign?.ttl>.36 && p.sign.priority>priority)return;
    p.sign={text,priority,color,ttl:.72,detail};
  }
  function punish(o){
    if(o.guard||o.stun||o.activeAt===world||o.lock<=0||o.pending||o.arc||o.dash)return false;
    if(o.action===32)return o.duration-o.remain>STRINGS[o.k][o.chain-1].start+1e-7;
    if(o.volley)return false;
    return o.cast ? !!o.cast.fired:o.action===48||o.action===56;
  }
  function contact(p,o,power,opt,perfect){
    if(mode==="demo")return;
    const row=stats[p.i];
    row.damage+=power;
    row.max=Math.max(row.max,p.combo.hits);
    if(perfect){
      stats[o.i].guards++;
      o.justUntil=-1;gainMeter(o,bonus);
      signal(o,"PERFECT GUARD!",6,colors[0]);
      // Split the metallic transient from two glassy, inharmonic overtones.
      tone(320,79,.095,"square",0,.047);
      tone(970,2000,.095,"triangle",.008,.067);
      tone(1492,1465,.32,"sine",.031,.059);
      tone(2241,2205,.23,"sine",.052,.034);
    }else if(!o.guard){
      chime(p.k);
      if(opt.armored)signal(o,"방해 면역",3,colors[o.i]);
      // A counter at combo hit five/eight still needs its own visible cue.
      if(opt.counter || opt.startupCounter)signal(p,"COUNTER!",6,yellow,opt.counterLabel);
      else if(opt.mixed)signal(p,"혼색 +45",3);
      else if(!opt.armored && punish(o))signal(p,"PUNISH!",3);
      else if(first)signal(p,"FIRST HIT!",1);
      first=false;
      if(p.combo.hits===5)signal(p,"GREAT!",4);
      if(p.combo.hits===8)signal(p,"AMAZING!",4);
    }
    if(o.hp<=power)o.ultKO=!!opt.ultimate;
  }
  function end(){
    if(winner<0)return;
    if(time>0&&players[1-winner].ultKO)finish.push("FINISH!");
    if(players[winner].hp===1000)finish.push("PERFECT!");
  }
  // Slow down only the first 220 ms of post-hit movement. Letter timing,
  // match length and frozen fight state are deliberately independent of it.
  function endingStep(dt){
    if(!Knockout.active()||lowMotion.matches)return dt;
    return dt-Math.min(dt,Math.max(0,.22-curtain))*.62;
  }
  return {profile,chime,start,round,input,tick,contact,end,onChange,soundIntro,endingStep,
    perfect(p){return p.guard && p.justUntil>=seconds-1e-8 && mode==="fight";},
    cast,ultState,charged,deciding,
    get meterBudget(){return practice || exhibition ? Infinity : roundMeter;},
    guideMs:introMs,canSkip,skip,
    get loadHold(){return intro?portraitMs:0;},
    get intro(){return intro},get introOffset(){return introOffset},
    get stats(){return stats},get seconds(){return seconds},get finish(){return finish}};
})();
