// Printed menu panels, title cards and single-frame overlays. Draw in the
// same 1280 x 720 coordinate system as the battle and the pointer adapter.
sources.arcadeVS="assets/arcade/vs.webp?v=0.16.0";
sources.arcadeVictory="assets/arcade/victory.webp?v=0.16.0";
const Presentation=(()=>{
  "use strict";
  const {point,print,portrait,option,tabletOption,arrow,tool}=Visual07;
  const muted="#c4bbd8",navy="#27203f",rose="#ff146c";
  const ease=n=>1-(1-clamp(n))**3;
  const side=(i,x)=>i?W-x:x;
  const mirror=i=>{if(i){g.translate(W,0);g.scale(-1,1);}};
  // Idle scale, ready scale, inward shift. Fit the full pose sequence between
  // the player tag and nameplate, including the scarf, fan, parasol and drone.
  const framing={
    calculus:[1.31,1.20,10],
    statistics:[1.34,1.28,5],
    literature:[1.25,1.25,0],
    english:[1.35,1.22,0],
    japanese:[1.21,1.13,8],
    informatics:[1.33,1.32,44],
    biology:[1.27,1.28,5],
    art:[1.31,1.29,0],
    "world-history":[1.31,1.24,0],
    geography:[1.31,1.24,-6],
    politics:[1.31,1.24,-4],
    economics:[1.31,1.24,0],
    ethics:[1.31,1.23,0],
  };
  function logo(img,fallback,x,y,width){
    if(!img)return say(fallback,x,y,width/(fallback.length*.58),yellow,"center",18,-.2);
    const h=width*img.height/img.width;
    g.drawImage(img,x-width/2,y-h/2,width,h);
  }
  function accent(x,y,dir,c){
    g.save();g.translate(x,y);g.scale(dir,1);
    poly([[0,0],[37,-7],[22,6],[-51,3]],c);
    poly([[52,-6],[67,-10],[54,4],[40,5]],c);
    g.restore();
  }
  function rays(x,y,w,c,t=0){
    g.save();g.translate(x,y);g.rotate(t);
    const beams=27;
    for(let n=0;n<beams;n++){
      const r=w*(.24+.38*(n*37%23)/23);
      poly([[r,0],[w*1.37,-w*.12],[w*1.37,w*.04]],c);
      g.rotate(2*Math.PI/beams);
    }
    g.restore();
  }
  // Two facing portraits and a shared, full-width grid. Positions in the
  // lower half are also the hit rectangles used by tablet and mouse input.
  function panel(i,k,age){
    const c=colors[i],shape=[[-4,-5],[684,-5],[615,151],[673,130],[600,331],[-4,342]];
    g.save();mirror(i);
    poly(shape,c,8);g.clip();
    const wash=g.createLinearGradient(20,315,390,-70);
    wash.addColorStop(0,i?"#94145d":"#1555ce");
    wash.addColorStop(.6,i?"#ff3988":"#03c0ef");
    wash.addColorStop(1,c);
    box(0,0,690,346,wash);
    g.save();g.globalAlpha=.47;g.globalCompositeOperation="luminosity";
    g.drawImage(art.vStage,0,0,710,400);g.restore();
    rays(475,140,620,"#fffdf141");
    print(0,0,690,350);
    const math=Roster[k]?.id==="calculus",music=Roster[k]?.id==="music";
    if(math||music){
      for(let n=0;n<(math?2:5);n++){
        g.beginPath();g.moveTo(80,math?346:139+6*n);
        if(math)g.quadraticCurveTo(385,-120+n*9,692,115);
        else g.bezierCurveTo(212,220+6*n,457,-84+6*n,694,99+6*n);
        g.strokeStyle=n?"#fffeeaa1":paper;g.lineWidth=n?2:4;g.stroke();
      }
      if(math){
        g.beginPath();g.moveTo(40,236);g.lineTo(643,24);g.strokeStyle=yellow;g.stroke();
        spark(551,69,11);
      }else{
        for(const [x,y] of [[554,49],[597,69]]){
          g.save();g.translate(x,y);g.rotate(-.21);
          g.beginPath();g.ellipse(0,0,7,5,.52,0,7);g.fillStyle=yellow;g.strokeStyle=ink;g.lineWidth=4;g.stroke();g.fill();
          poly([[-6,0],[-6,-22],[-1,-22],[6,-13],[-2,-16],[-2,0]],yellow,2);
          g.restore();
        }
      }
    }
    if(!lowMotion.matches && age>=0 && age<390){
      const a=age/390;
      g.globalAlpha=1-a;
      rays(409,147,675,yellow,.11);
      const tip=60+820*ease(a);
      poly([[tip,0],[tip+100,0],[tip-112,318],[tip-268,318]],paper);
    }
    g.restore();
  }
  function nameplate(i,k){
    const c=colors[i],x=side(i,362),r=Roster[k];
    g.save();mirror(i);
    poly([[0,266],[470,312],[427,353],[0,353]],c);
    badge(-15,278,456,57,ink,20,3);
    g.restore();
    const name=r?.name||"무작위";
    g.save();g.translate(x,246);g.rotate(-.052);
    const size=Math.min(49,218/name.length);
    say(name,3,6,size,c,"center",10);
    say(name,0,0,size,paper,"center",7);g.restore();
    if(!r){
      say("확인할 때 과목이 정해져요",side(i,209),306,22,c);
      return;
    }
    const [style,difficulty]=Battle.profile(k);
    say(style,side(i,112),307,Math.min(21,202/style.length),c);
    say("난이도",side(i,252),307,18,paper);
    for(let n=0;n<5;n++)badge(side(i,350)-54+n*22,298,24,16,n<difficulty?yellow:"#494160",6,0);
  }
  function readyButton(i){
    Pick.toggle(i);Pick.begin();
  }
  function chooseSide(i,cpu){
    if(cpu)ArcadeAI.focus(i);
    else readyButton(i);
  }
  function fighterSide(i,now,cpu){
    const preview=Pick.previewFor(i),k=preview?.k??Pick.index(i);
    const frame=Roster[k],c=colors[i],age=Pick.lockedAt[i]<0?-1:now-Pick.lockedAt[i];
    const focus=cpu?ArcadeAI.row===i:!Pad.confirmed[i];
    const ready=!cpu && Pad.confirmed[i];
    let skill;
    if(frame){
      g.save();
      g.beginPath();g.rect(i?660:0,0,620,307);g.clip();
      skill=SelectionView.showcase({i,k,preview,ready,age,now,framing});
      g.restore();
      SelectionView.radar(i,k);
    }else{
      burst(side(i,340),126,113,108,ink);
      say("?",side(i,340),132,159,yellow);
    }
    nameplate(i,k);
    const state=preview?"미리 보기":cpu?(i?"AI 상대":"내 과목"):ready?"준비 완료":Pad.present(i)?"선택 중":"패드 대기";
    const title=skill||state,left=i?W-205:12,on=focus||ready;
    badge(left+1,13,193,40,ink,10,3);
    badge(left,9,193,40,on?yellow:paper,10,3);
    badge(left,9,62,40,c,10,3);
    say(cpu&&i?"AI":i+1+"P",left+30,30,23,ink);
    say(title,left+121,30,Math.min(20,115/title.length),ink);
    if(frame && Battle.profile(k)[1]<=2){
      badge(side(i,270)-54,13,108,33,yellow,8,3);
      say("초보 추천",side(i,270),31,18,ink);
    }
    point(i?W-560:0,0,560,275,()=>chooseSide(i,cpu));
  }
  function selectTile(cpu,k){
    const slot=cpu?(ArcadeAI.row===1?1:0):(Pad.confirmed[0]?1:0);
    Pick.choose(slot,k,true);
    if(cpu)ArcadeAI.focus(1);
  }
  function pickMarker(x,y,i,cpu){
    badge(x-23,y-10,46,22,colors[i],6,2.5);
    say(cpu&&i?"AI":i+1+"P",x,y+2,17,ink);
  }
  function grid(cpu){
    const pos=[Pick.index(0),Pick.index(1)];
    for(let k=0;k<Roster.length;k++){
      const {x,y,w,h}=Pick.tile(k),left=x-w/2,top=y-h/2;
      const item=Roster[k],both=pos[0]===k&&pos[1]===k,hot=hover===buttons.length;
      const idx=pos.indexOf(k),frame=idx<0?ink:colors[idx],d=10;
      g.save();
      badge(left+2,top+4,w,h,ink,d,2);
      badge(left,top,w,h,frame,d,3,frame);
      if(both)poly([[x+4,top],[left+w+1,top],[left+w-d+1,top+h],[x-6,top+h]],colors[1]);
      g.save();
      badge(left+2,top+2,w-4,h-28,idx<0?item.color:frame,d,0);g.clip();
      if(both)box(x-1,top,w/2,h-28,colors[1]);
      print(left,top,w,h);
      if(x>640){g.translate(2*x,0);g.scale(-1,1);}
      Visual07.face(k,left+3,top+2,w-6,h-28);
      g.restore();
      if(hot)badge(left-2,top-2,w+4,h+4,null,d,4,yellow);
      say(item.name,x-4,top+h-12,Math.min(21,(w-14)/item.name.length),idx<0?paper:ink);
      g.restore();
      for(const i of [0,1])if(pos[i]===k)pickMarker(x+(both?(i?24:-24):0)+4,top,i,cpu);
      const button=point(left,top,w,h,()=>selectTile(cpu,k));
      buttons[button-1].subject=k;
    }
  }
  function grades(tablet){
    const ai=ArcadeAI;
    say("AI 난이도",301,616,21,ai.row===2?yellow:paper);
    ai.labels.forEach((name,n)=>{
      const x=415+n*90,on=ai.grade===n,hot=hover===buttons.length;
      badge(x-43,592,86,46,on?yellow:hot?paper:"#41385b",9,2,on&&ai.row===2?paper:ink);
      say(name,x,617,22,on||hot?ink:paper);
      point(x-43,592,86,46,()=>{
        const side=ai.row;
        ai.choose(2,n);
        if(tablet)ai.focus(side);
      });
    });
    const tip=ai.tips[ai.grade];
    say(tip,1091,617,Math.min(18,335/tip.length),paper);
  }
  function controls(cpu){
    const tablet=globalThis.Tablet?.enabled;
    box(0,588,W,132,ink);
    if(cpu)grades(tablet);
    else{
      say(padNotice()||(Pad.count()<2?"2인 대전에는 패드 2개가 필요해요":"두 사람 모두 준비하면 시작해요"),640,615,22,yellow);
    }
    const chip=(x,w,text,fn,on=false)=>{
      const hot=hover===buttons.length;
      badge(x-w/2,644,w,58,on?yellow:hot?paper:"#312949",13,2,on?yellow:"#766f92");
      const fg=on||hot?ink:paper;
      if(text)say(text,x,676,22,fg);
      point(x-w/2,644,w,58,fn);
      return fg;
    };
    chip(85,144,"돌아가기",()=>change("home"));
    const r=Pick.tile(Roster.length);
    chip(r.x,r.w,"무작위",()=>selectTile(cpu,Roster.length));
    buttons[buttons.length-1].subject=Roster.length;
    for(let i=0;i<2;i++)if(Pick.index(i)===Roster.length)pickMarker(r.x+(i?25:-25),646,i,cpu);
    const sec=Pick.seconds(),timed=Pick.limit>0;
    chip(431,170,timed?"남은 시간  "+sec+"초":"시간 제한 끔",Pick.cycleTime,timed&&sec<=5);
    if(cpu){
      const note=padNotice();
      chip(1115,270,"대전 시작",ArcadeAI.startMatch,true);
      if(ArcadeAI.row===3)arrow(1008,673,1,8);
      arrow(1212,673,1,10);
      if(note)say(note,750,677,Math.min(20,421/note.length),yellow);
      else if(tablet)say("바꿀 쪽의 캐릭터를 누른 뒤 과목을 고르세요",748,677,20,paper);
      else{
        say("상하로 항목 이동   ·   좌우로 변경",664,677,17,paper);
        promptKey(Pad.key("A",0),ArcadeAI.row===3?"시작":"다음",822,673,28,18,yellow);
        promptKey(Pad.key("B",0),"뒤로",904,673,28,18);
      }
    }else{
      for(const i of [0,1]){
        const x=722+355*i;
        const on=Pad.confirmed[i];
        const fg=chip(x,329,"",()=>readyButton(i),on);
        say(i+1+"P",x-120,675,24,fg===ink?ink:colors[i]);
        promptKey(Pad.key("A",i),on?"준비 완료":"준비",x-66,673,29,20,fg);
        promptKey(Pad.key("B",i),"취소",x+61,673,29,20,fg);
      }
    }
    if(tablet)say("시간 버튼으로 제한 변경",118,616,18,muted);
    else promptKey(Pad.key("RB",0),"시간 변경",46,614,26,17);
  }
  function select(now){
    const cpu=mode==="cpu";
    box(0,0,W,H,"#fffaf0");
    for(let x=0;x<W;x+=32)box(x,342,1,246,"#19356522");
    for(let y=342;y<588;y+=32)box(0,y,W,1,"#19356522");
    for(const i of [0,1]){
      const k=Pick.previewFor(i)?.k??Pick.index(i);
      panel(i,k,Pick.lockedAt[i]<0?-1:now-Pick.lockedAt[i]);
    }
    poly([[655,0],[689,0],[634,153],[685,128],[596,345],[571,342],[623,180],[582,196]],ink);
    poly([[662,0],[677,0],[623,164],[670,142],[588,335],[635,169],[597,182]],paper);
    for(let i=0;i<2;i++)fighterSide(i,now,cpu);
    logo(art.arcadeVS,"VS",640,134,136);
    badge(444,277,392,68,ink,20,3);
    badge(451,273,378,64,yellow,20,5);
    say(cpu?"AI 대전":"과목 선택",640,307,41,ink);
    for(const i of [0,1]){
      g.save();mirror(i);
      for(let j=0;j<3;j++)badge(473+12*j,294,15,25,ink,8,0);
      g.restore();
    }
    grid(cpu);
    controls(cpu);
  }
  // Use move names rather than physical button numbers. The same cue must
  // make sense to a keyboard, touch player and either controller layout.
  const introTips={
    calculus:"평타 세 번 뒤 포물선 베기와 접선 돌진",
    statistics:"가까이서 산점도를 써서 여러 발 맞히기",
    "speech-language":"맞기 직전에 반론, 성공하면 바로 평타",
    english:"비교급으로 띄운 뒤 도치 구문으로 넘어가기",
    physics:"가속도로 파고들고 작용·반작용으로 후퇴",
    biology:"종자 발아로 발을 묶은 뒤 세포 분열",
    music:"멀리서 견제하고 상대가 붙으면 글리산도",
    "physical-education":"슬라이딩 토스로 띄운 뒤 스파이크",
    "world-history":"시대를 전환하면 문명의 유산을 바로 재사용",
    geography:"단층선을 한 번 더 눌러 멈춘 뒤 지각 융기",
    politics:"발의 후 상대가 막으면 불신임으로 잡기",
    economics:"조기 인출은 예금 대기 단축, 만기엔 피해 증가",
    ethics:"성찰로 거리 조절, 금빛 꽃이 피면 중용"
  };
  function introTip(k){
    const subject=Roster[k];
    return introTips[subject.id]||subject.tip;
  }
  const introCodes=["X","Y","B","RT"], introRoles=["평타","스킬 1","스킬 2","궁극기"];
  function introCard(i,slide,step){
    const k=players[i].k,r=Roster[k],c=colors[i],ai=ArcadeAI.cpu(i);
    const label=ArcadeAI.tag(i)+(ai?" "+ArcadeAI.labels[ArcadeAI.grade]:"");
    const [style]=Battle.profile(k),bind=!ai && !globalThis.Tablet?.enabled;
    const actions=r.pack.menu[r.id].labels;
    // Equal-width panels keep both hands' controls in the same reading
    // order. Mirror the fighter images, never reverse the button sequence.
    g.save();g.translate(i?646+slide:14-slide,0);
    const width=620;
    badge(2,399,width,80,c,21,5);
    badge(0,391,width,81,ink,21,4);
    badge(16,402,ai?135:98,58,c,12,2);
    say(label,ai?83:64,432,ai?24:34,ink);
    const nameX=ai?163:125, fitted=ai?209:248;
    say(r.name,nameX+2,439,Math.min(51,fitted/r.name.length),c,"left",5,-.12);
    say(r.name,nameX,435,Math.min(51,fitted/r.name.length),paper,"left",4,-.12);
    say(style,488,435,Math.min(24,207/style.length),c);
    box(10,486,598,143,navy);
    box(12,555,594,3,ink);box(303,486,3,143,ink);
    actions.forEach((name,j)=>{
      const x=30+j%2*296,y=521+Math.floor(j/2)*71;
      const active=j===step?.slot;
      if(active){
        const left=11+j%2*296;
        box(left,y-34,292,68,yellow);
        box(left,y+29,292*step.progress,5,rose);
      }
      const color=active?ink:j===3?yellow:c;
      const key=bind?Pad.key(introCodes[j],i,"fight"):null;
      const trigger=key==="RT";
      if(bind)padKey(key,x+(trigger?27:23),y,trigger?40:46);
      const left=x+(trigger?70:bind?59:0);
      const move=j===0 && name===introRoles[0]?"기본 공격":name;
      say(introRoles[j],left,y-15,18,color,"left");
      say(move,left,y+12,Math.min(27,(trigger?196:207)/move.length),active?ink:paper,"left");
    });
    badge(8,641,602,59,c,15,0);
    badge(13,646,91,49,ink,12,0);
    say("TIP",58,672,30,c);
    const tip=introTip(k);
    say(tip,117,672,Math.min(24,469/tip.replaceAll(" ","").length),ink,"left",0,-.04);
    g.restore();
  }
  function demonstrations(step,slide){
    for(const i of [0,1]){
      const k=players[i].k,subject=Roster[k],c=colors[i];
      g.save();
      g.translate(i?slide:-slide,0);
      MoveGuide.draw(i,k,step);
      const x=i?W-480:0, label=step.slot===0?"평타 3연타":subject.pack.menu[subject.id].labels[step.slot];
      badge(x-10,-6,500,64,ink,16,0);
      badge(x+10,7,117,41,step.slot===3?yellow:c,10,0);
      say("0"+(step.slot+1)+" / 04",x+69,29,24,ink);
      say(label,x+149,30,Math.min(31,305/label.length),paper,"left");
      g.restore();
    }
    poly([[642,0],[669,0],[639,185],[663,165],[636,399],[611,399],[639,218],[617,235]],yellow,7);
    logo(art.arcadeVS,"VS",640,203,111);
  }
  function skipButton(elapsed){
    if(!Battle.canSkip(elapsed))return;
    const keyboard=Pad.key("A",0);
    const key=globalThis.Tablet?.enabled?"탭":!ArcadeAI.cpu(1)&&Pad.mixed()?
      keyboard+" / "+Pad.key("A",1):keyboard;
    badge(534,8,212,52,ink,10,3);
    badge(540,13,200,42,paper,9,0);
    say(key+"   건너뛰기",640,35,23,ink);
    point(535,10,210,50,()=>Battle.skip());
  }
  function versus(elapsed){
    const t=lowMotion.matches?1000:elapsed,enter=ease(t/410);
    const step=MoveGuide.at(elapsed);
    const out=clamp((t-Battle.guideMs+200)/200)**3;
    const slide=(1-enter)*670+out*750;
    box(0,0,W,H,ink);
    if(enter<1 || out>0){
      rays(640,220,920,"#3b2352",t*.0012);
      const w=enter<1?1-enter:out;
      poly([[563+100*w,0],[737+90*w,0],[532,720],[497,720]],yellow);
    }
    if(step)demonstrations(step,slide);
    else faceOff(t,enter,slide);
    for(const i of [0,1])introCard(i,slide,step);
    if(!out)skipButton(elapsed);
  }
  function faceOff(t,enter,slide){
    for(const i of [0,1]){
      const k=players[i].k,c=Roster[k].color;
      const shape=i?[[738,0],[1280,0],[1280,468],[594,468]]:[[0,0],[724,0],[576,468],[0,468]];
      g.save();g.translate(i?slide:-slide,0);
      poly(shape,c);g.clip();
      g.save();mirror(i);
      print(0,0,780,H);rays(608,250,920,"#ffffff50",t*.000075);
      poly([[0,477],[381,298],[0,397],[0,244],[516,272],[0,215]],"#fff9");
      poly([[0,30],[701,173],[0,59]],ink);
      g.restore();
      const drift=lowMotion.matches?0:9*clamp(t/800);
      portrait(k,i,side(i,369+drift),-15-drift*.41,723+drift*1.8);
      g.restore();
      g.save();g.translate(i?slide:-slide,0);mirror(i);
      for(let n=0;n<7;n++){
        const y=14+n*5;
        poly([[0,y],[311-27*n,y+1],[0,y+3]],n%2?paper:ink);
      }
      g.restore();
    }
    // Carry the lock-in slash through the first few VS frames, even when
    // both players confirm simultaneously and leave selection in one tick.
    if(t<285){
      const u=1-ease(t/285);
      for(const i of [0,1]){
        g.save();mirror(i);g.translate(-u*73,0);
        poly([[0,114],[640*u,211],[236*u,197],[707*u,317],[0,288]],colors[i],7);
        poly([[0,136],[486*u,207],[148*u,194],[547*u,278],[0,247]],paper);
        g.restore();
      }
    }
    g.save();g.globalAlpha=enter;
    poly([[704,-18],[764,-18],[624,221],[697,178],[555,466],[519,465],[614,276],[552,303]],yellow,10);
    poly([[714,0],[743,0],[639,208]],paper);
    const shock=clamp(1-(t-410)/240);
    g.translate(640,217);
    const impact=ease((t-302)/162),zoom=impact*(1+.20*shock+.04*Math.sin(t*.035)*shock);
    g.scale(zoom,zoom);
    logo(art.arcadeVS,"VS",0,0,270);
    for(let n=0;n<5;n++){
      const u=(t/420+n*.211)%1;
      spark([-131,143,-63,71,38][n],[-76,52,87,-86,71][n],6+10*Math.sin(u*Math.PI),paper);
    }
    g.restore();
  }
  function result(elapsed){
    const k=players[winner].k,subject=Roster[k],c=colors[winner];
    const t=lowMotion.matches?1:ease(elapsed/345);
    Visual07.backdrop();
    g.save();
    poly([[0,0],[692,0],[484,571],[0,619]],subject.color,8);
    g.clip();print(0,0,692,601);rays(425,237,808,"#fff6");
    poly([[0,244],[604,206],[0,289]],paper);
    portrait(k,0,190-145*(1-t),8,620);
    poly([[406,0],[694,0],[515,530],[276,500],[355,255],[319,271]],"#140f35b8",6);
    poly([[406,0],[423,0],[324,256],[347,193]],paper);
    poly([[334,295],[355,256],[304,418]],c);
    g.restore();
    poly([[680,0],[710,0],[590,279],[631,251],[490,576],[552,330],[522,352]],yellow,6);
    // Replay the actual winner's gesture once, clear of the KO
    // lettering, then hold its final pose. No particles on reduced motion.
    const victory=MotionFighter.action(k,"victory");
    if(victory){
      const ms=lowMotion.matches?victory.ms-1:clamp(elapsed,0,victory.ms-1);
      // The drone floats well behind its owner's shoulder.
      const x=(subject.id==="informatics"?454:424)+38*(1-t);
      g.save();g.globalAlpha*=t;
      g.beginPath();g.ellipse(x,425,109,11,0,0,Math.PI*2);
      g.fillStyle="#151127bb";g.fill();
      MotionFighter.draw(k,"victory",ms,x,422,1,1.015,true,{outline:paper});
      if(!lowMotion.matches && elapsed>340 && elapsed<780){
        const shine=Math.sin(Math.PI*(elapsed-340)/440);
        spark(544,112,19*shine,yellow);spark(298,294,13*shine,paper);
      }
      g.restore();
    }
    g.save();g.translate(928,103);g.scale(1+.27*(1-t),1+.20*(1-t));
    logo(art.arcadeVictory,"VICTORY",0,0,551);
    g.restore();
    badge(85,457,408,87,ink,24,4);
    badge(101,427,143,42,c,13,4);
    say(ArcadeAI.tag(winner)+" 승리",173,450,25,ink);
    say(subject.name,286,505,54,paper);
    const cx=923;
    for(const i of [0,1]){
      const x=cx+(i?182:-182);
      badge(x-94,208,188,44,colors[i],15,3);
      say(ArcadeAI.tag(i)+"   "+names[players[i].k],x,232,22,ink);
    }
    say(score[0]+"   :   "+score[1],cx,228,52,yellow);
    const left=Battle.stats[0],right=Battle.stats[1];
    const rows=[["최대 콤보","max"," HIT"],["누적 피해","damage",""],["궁극기 사용","casts","회"],["퍼펙트 가드","guards","회"]];
    rows.forEach(([label,key,suffix],j)=>{
      const y=296+52*j;
      badge(cx-292,y-22,584,44,j%2?"#211a37":"#322747",12,0);
      say(label,cx,y+2,21,paper);
      for(const i of [0,1]){
        const val=Battle.stats[i][key];
        say(Math.round(val)+suffix,cx+(i?182:-182),y+2,27,val>Math.min(left[key],right[key])?colors[i]:paper);
      }
    });
    const secs=Math.round(Battle.seconds),pad=n=>String(n).padStart(2,"0");
    if(ArcadeAI.active){
      badge(cx-171,500,127,38,navy,12,2);
      say("AI "+ArcadeAI.labels[ArcadeAI.grade],cx-108,521,22,colors[1]);
    }
    say("전투 시간   "+pad(Math.floor(secs/60))+":"+pad(secs%60),cx+(ArcadeAI.active?69:0),520,24,yellow);
    box(0,565,W,155,ink);
    if(globalThis.Tablet?.enabled){
      tabletOption("재대결",299,635,300,80,ArcadeAI.startMatch,true);
      tabletOption("과목 다시 선택",640,635,300,80,()=>change("cpu"));
      tabletOption("처음으로",980,635,300,80,()=>change("home"));
      return;
    }
    const again=()=>ArcadeAI.active?ArcadeAI.startMatch():Pad.count()===2?start(false):change("select");
    option("재대결",299,593,276,again,53);
    option("과목 다시 선택",640,593,276,()=>change(ArcadeAI.active?"cpu":"select"),53);
    option("처음으로",980,593,276,()=>change("home"),53);
    promptKey(Pad.key("A"),"확인",516,687,29,20);
    promptKey(Pad.key("B"),"처음으로",681,687,29,20);
    const count=Festival.countdown();
    if(count)say(count+"초 후 처음으로",1222,689,20,yellow,"right");
    if(!Pad.required())say("패드를 다시 연결해 주세요",59,687,18,yellow,"left");
  }
  function booth(){
    Visual07.backdrop();
    badge(417,30,447,77,yellow,23,5);
    say("축제 부스 설정",640,70,47,ink);
    const s=Festival.settings,focus=Festival.focus,b=Festival.book;
    Festival.rows.forEach(([title,name,values,labels],j)=>{
      const y=179+78*j,hot=j===focus;
      badge(51,y-32,565,65,hot?yellow:navy,16,4);
      say(title,91,y+2,25,hot?ink:paper,"left");
      badge(333,y-22,251,45,hot?ink:"#413459",12,0);
      say(labels[values.indexOf(s[name])],454,y+2,24,hot?yellow:paper);
      for(const d of [-1,1]){
        const x=455+d*94;
        g.save();g.translate(x,y);g.scale(d,1);
        poly([[-7,-10],[7,0],[-7,10]],hot?yellow:paper);g.restore();
        point(x-47,y-28,94,56,()=>Festival.adjust(j,d));
      }
      point(53,y-29,270,58,()=>Festival.adjust(j,1));
    });
    say(s.enabled?"PC 모드 고정   ·   2인 대전과 AI 대전만 가능":"기본 대전은 60초 · 2선승이에요",325,561,21,s.enabled?yellow:muted);
    badge(672,143,542,57,colors[0],17,3);
    say("축제 대전 기록",713,174,27,ink,"left");
    say("총 "+b.matches+"경기",1178,174,25,ink,"right");
    // The two ledgers keep every subject above the footer at full row height.
    const rows=Math.ceil(Roster.length/2), step=290/rows;
    for(let col=0;col<2;col++){
      const x=664+281*col;
      say("과목",x+24,229,17,muted,"left");
      const cols=[x+140,x+187,x+235];
      ["선택","승리","승률"].forEach((label,n)=>say(label,cols[n],229,17,muted));
      for(let j=0;j<rows;j++){
        const entry=Roster[j+col*rows];
        if(!entry)break;
        const y=248+step*(j+.5),r=b.subjects[entry.id];
        badge(x,y-step/2+1,269,step-2,j%2?"#201a36":"#362c50",8,0);
        badge(x+9,y-9,9,18,entry.color,3,0);
        say(entry.name,x+24,y+1,Math.min(17,96/entry.name.length),paper,"left");
        const values=[r.pick,r.win,r.pick?Math.round(100*r.win/r.pick)+"%":"–"];
        values.forEach((value,n)=>say(value,cols[n],y+1,Math.min(18,68/String(value).length),n===2?yellow:paper));
      }
    }
    badge(698,543,484,37,ink,13,0);
    say("참가자 선택만 집계   ·   연습과 시범 대전 제외",935,562,19,muted);
    const hot=focus===Festival.rows.length||hover===buttons.length;
    badge(450,598,380,55,hot?yellow:paper,19,4);
    say("타이틀로 돌아가기",640,628,28,ink);
    point(450,597,380,57,()=>change("home"));
    say("상하로 이동   ·   좌우로 변경",237,684,19);
    promptKey(Pad.key("B"),"돌아가기",571,684,29,20);
    badge(848,664,390,38,ink,14,0);
    say(Festival.local?"이 기기에 자동 저장":"저장할 수 없어 이번 실행 동안만 유지돼요",1040,684,18,yellow);
  }
  function demoTag(){
    // Leave the post-cut lock and its countdown unobstructed above this strip.
    badge(412,666,456,42,ink,15,4,yellow);
    say("시범 대전   ·   버튼을 누르면 타이틀로",640,688,22,yellow);
  }
  function shade(){
    if(lowMotion.matches)return;
    let a=0;
    for(const e of effects)if(e.kind==="hit"&&e.strength>=3)
      a=Math.max(a,clamp(1-(e.dur-e.ttl)/.14)*(e.ultimate?.14:.08));
    if(a)box(-20,-20,W+40,H+40,"rgba(12,6,38,"+a+")");
  }
  function guardShards(e,u,v){
    // Fixed shard paths per impact make hit stop and replays stable.
    // Each sliver has an ink silhouette, a cold face and a white bevel.
    g.scale(-e.dir||1,1);
    const rim=64+64*u;
    for(const d of [0,Math.PI]){
      g.beginPath();g.arc(0,0,rim,d+.17,d+2.95);
      g.strokeStyle="#161338";g.lineWidth=10-4*v;g.stroke();
      g.strokeStyle="#38eeff";g.lineWidth=6-4*v;g.stroke();
    }
    for(let j=0;j<13;j++){
      const r=52+u*(79+(j*53%61));
      const a=j*Math.PI*2/13+.083*(j%3);
      const spin=lowMotion.matches?0:v*(j%2?1:-1);
      const h=(15+j*11%22)*(1-.42*v);
      g.save();
      g.translate(r*Math.cos(a),r*Math.sin(a)+(lowMotion.matches?0:24*v*v));
      g.rotate(a+spin);
      poly([[-13,2],[3,-8],[h,0],[0,7]],j%4?"#36eefa":yellow,2.5,"#151127");
      poly([[-10,2],[4,-6],[h-6,0],[1,-1]],paper);
      if(j%3===0)spark(h+8,0,8*(1-v),paper);
      g.restore();
    }
  }
  function contact(){
    for(const e of effects){
      const block=e.kind==="block",air=e.kind==="hit"&&e.air;
      if(!block && !air && !(e.kind==="hit"&&e.normal===3))continue;
      // ScienceContact owns both the core spark and the surrounding shell.
      if(!block && e.damage>0 && (e.scienceSource || Roster[e.k].pack.science))continue;
      const v=clamp(1-e.ttl/e.dur),u=lowMotion.matches?.48:ease(v);
      g.save();g.translate(e.x,e.y);g.globalAlpha*=1-v*v;
      if(block && e.perfect){
        guardShards(e,u,v);
      }else if(block){
        for(let i=0;i<6;i++){
          g.rotate(Math.PI/3);
          const r=30+u*(51+(i%3)*20);
          poly([[r,-3],[r+16,-7],[r+9,6]],i%2?"#aafffa":paper,1.4,"#253771");
        }
      }else{
        const color=Roster[e.k].color;
        g.rotate(air?-.55*e.dir:-.21*e.dir);
        for(let i=0;i<2;i++){
          const r=29+u*(i?96:128);
          g.beginPath();g.ellipse(0,0,r,r*(air?.44:.76),0,.15+i*3.14,3+i*3.14);
          g.strokeStyle=i?color:paper;g.lineWidth=(1-v)*8+1;g.stroke();
        }
        if(air)for(let i=-2;i<=2;i++)
          poly([[i*13,24],[i*43*u,52+103*u],[i*14+6,32]],i%2?color:paper);
      }
      g.restore();
    }
  }
  // Resolve the HUD once per frame. Subject captions stay attached to the
  // action in world space. Move a conflicting HUD badge toward the centre.
  function banners(zoom){
    const placed=[];
    function place(p,combo,x,y,w,h){
      const worldY=ground+(y-ground)/zoom;
      const clear=screenX=>{
        if(placed.some(b=>b.p!==p && Math.abs(screenX-b.x)<w+b.w+6))return false;
        const worldX=W/2+(screenX-W/2)/zoom;
        // reserved() includes half the height of a damage label.
        const edge=Math.max(0,h/zoom-18);
        const occupied=dy=>NewFX.reserved(worldX,worldY+dy,(w+12)/zoom);
        return !occupied(0) && !occupied(-edge) && !occupied(edge);
      };
      const target=[x,480,180,640,780].map(v=>side(p.i,v)).find(clear);
      placed.push({p,combo,x:target??side(p.i,x),y,w,h});
    }
    for(const p of players){
      const combo=p.combo.hits>=2 && ArcadeType.remaining(p.combo.ttl)>0;
      if(combo)place(p,true,260,comboY,150,56);
      if(p.sign && ArcadeType.remaining(p.sign.ttl)>0)
        place(p,false,218,combo?247:160,p.sign.text.length>11?169:133,36);
    }
    return placed;
  }
  function drawBanner({p,combo,x,y}){
    if(combo){
      g.save();g.translate(x-side(p.i,260),0);
      ArcadeType.combo(p);
      g.restore();
      return;
    }
    const {text,ttl,color}=p.sign,left=ArcadeType.remaining(ttl);
    const f=lowMotion.matches?1:ease((.78-left)/.14);
    const w=text.length>11?153:113;
    g.save();g.translate(x+(p.i?1:-1)*60*(1-f),y);
    g.rotate(-.056);g.globalAlpha*=clamp(left/.14);
    g.scale(.83+.17*f,1.30-.30*f);
    poly([[-w-4,22],[-w+22,1],[-w-10,-5],[-w+9,-10],[-w+18,-23],[w+5,-22],[w-10,-3],[w+10,-9],[w-12,20]],ink);
    poly([[-w-14,23],[w-18,20],[w-8,27]],color);
    if(text==="COUNTER!"){
      const detail=p.sign.detail;
      poly([[-108,-16],[-89,-16],[-103,14],[-122,14]],rose);
      poly([[92,-16],[111,-16],[97,14],[78,14]],rose);
      say(text,0,detail?-9:0,detail?31:39,color,"center",4,-.21);
      if(detail)say(detail,0,11,16,paper);
    }else say(text,0,0,text.length>11?32:36,color,"center",3,-.21);
    g.restore();
  }
  function finisher(ms){
    if(!Battle.finish.length||ms<178||ms>1510)return;
    const scale=lowMotion.matches?1:ease((ms-178)/115);
    g.save();g.translate(640,548);g.rotate(-.04);g.scale(scale,scale);
    g.globalAlpha*=clamp((1510-ms)/130);
    const w=Battle.finish.length===2?386:226;
    badge(-w/2,-25,w,54,yellow,18,5);
    say(Battle.finish.join("   "),0,4,39,ink,"center",0,-.18);
    g.restore();
  }
  return {booth,select,versus,result,demoTag,shade,contact,banners,drawBanner,finisher};
})();
