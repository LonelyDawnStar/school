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
    theater:[1.30,1.22,17],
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
  function tag(i,ready,focus,cpu,skill){
    const x=side(i,172),color=colors[i],half=skill?130:106;
    if(globalThis.Tablet?.enabled){
      badge(x-144,10,288,53,ink,15,3);
      badge(x-137,14,116,45,focus?yellow:color,12,0);
      say(i?"AI 상대":"내 과목",x-79,39,23,ink);
      say(skill||(focus?"선택 중":"바꾸기"),x+51,39,skill?Math.min(21,142/skill.length):22,focus?yellow:paper);
      point(x-168,5,336,637,()=>ArcadeAI.focus(i));
      return;
    }
    const title=Pick.previewFor(i)?"미리 보기":cpu?(i?"AI 상대":"내 과목"):ready?"준비 완료":Pad.present(i)?"선택 중":"패드 대기";
    // Reuse the player tag for the move name, clear of the toss and note.
    badge(x-half,15,2*half,48,ink,15,4);
    badge(x-half+9,20,77,38,color,11,0);
    say(cpu&&i?"AI":i+1+"P",x-half+48,40,30,ink);
    say(skill||title,x+34,40,skill?Math.min(22,154/skill.length):22,skill||ready||focus?yellow:paper);
    point(x-half,15,2*half,48,()=>{
      if(cpu)ArcadeAI.choose(i,Pick.index(i));
      else{Pick.toggle(i);Pick.begin();}
    });
  }
  function fighterSide(i,now,cpu){
    const preview=Pick.previewFor(i), k=preview?.k??Pick.index(i),item=Roster[k],c=colors[i],center=side(i,172);
    const tablet=globalThis.Tablet?.enabled;
    const age=now-Pick.lockedAt[i],focus=cpu&&ArcadeAI.row===i;
    const ready=cpu?!tablet&&ArcadeAI.row>i:Pad.confirmed[i];
    g.save();mirror(i);
    poly([[0,0],[415,0],[362,349],[393,317],[338,556],[0,541]],c);
    g.clip();
    print(0,0,425,540);
    rays(195,301,450,"#ffffff46",.1);
    poly([[0,304],[293,203],[179,266],[380,206],[0,439]],"#fff9");
    poly([[0,147],[137,186],[0,165]],ink);
    poly([[0,431],[178,355],[0,482]],ink);
    poly([[0,453],[92,418],[0,469]],paper);
    if(ready&&!lowMotion.matches && age<330)box(0,0,422,541,"rgba(255,255,255,"+clamp(1-age/330)*.85+")");
    g.restore();
    g.save();mirror(i);
    poly([[367,73],[405,68],[354,270],[377,247],[333,475],[343,302],[317,335]],ink);
    poly([[383,112],[362,236],[373,220],[347,328],[357,255],[346,266]],paper);
    g.restore();
    const skill=SelectionView.side({i,k,item,center,now,age,ready,framing,focus,preview});
    tag(i,ready,focus,cpu,skill);
  }
  function grid(cpu){
    const pos=[Pick.index(0),Pick.index(1)];
    for(let k=0;k<=Roster.length;k++){
      const {x,y,w,h}=Pick.tile(k),left=x-w/2,top=y-h/2;
      const item=Roster[k],both=pos[0]===k&&pos[1]===k,hot=hover===buttons.length;
      const i=pos.indexOf(k),c=i<0?(hot?yellow:"#5b5079"):colors[i];
      g.save();
      badge(left,top,w,h,c,12,0);g.clip();
      if(both)poly([[x-15,top+h],[x+15,top],[left+w,top],[left+w,top+h]],colors[1]);
      badge(left+4,top+4,w-8,h-8,ink,10,1);g.clip();
      if(item){
        const portraitH=h-26;
        box(left,top,w,portraitH,item.color);
        print(left,top,w,portraitH);
        g.save();
        if(x>640){g.translate(2*x,0);g.scale(-1,1);}
        Visual07.face(k,left+2,top+3,w-4,portraitH-3);
        g.restore();
        box(left,top+portraitH,w,26,ink);
        g.save();g.translate(x-4,top+h-14);
        g.scale(Math.min(1,(w-18)/(15*item.name.length)),1);
        say(item.name,0,0,18,paper);
        g.restore();
      }else{
        rays(x,y,w*.6,"#513f78");
        say("?",x-53,y+1,31,yellow,"center",4);
        say("무작위",x+12,y+2,23,paper,"center",4);
      }
      g.restore();
      for(const n of [0,1])if(pos[n]===k){
        const compact=item && both && w<82;
        const half=compact?14:19, offset=item?(both?w/4:0):w/2-38;
        const tx=x+(n?offset:-offset),ty=item?top+1:y;
        badge(tx-half,ty-11,half*2,22,colors[n],5,2);
        say(cpu&&n?"AI":n+1+"P",tx,ty+1,compact?16:19,ink);
      }
      const pad=globalThis.Tablet?.enabled&&!item?6:0;
      const button=point(left,top-pad,w,h+2*pad,()=>{
        if(globalThis.Tablet?.enabled){
          Pick.choose(ArcadeAI.row,k);
          ArcadeAI.focus(1);
          return;
        }
        const slot=cpu?(ArcadeAI.row===1?1:0):(Pad.confirmed[0]?1:0);
        if(cpu)ArcadeAI.choose(slot,k);else Pick.choose(slot,k);
      });
      buttons[button-1].subject=k;
    }
  }
  function tabletMatch(){
    const ai=ArcadeAI;
    say("AI 난이도",640,441,20,muted);
    ai.labels.forEach((name,n)=>{
      const x=415+n*90,on=ai.grade===n;
      badge(x-43,455,86,60,on?yellow:"#41385b",9,2,on?paper:ink);
      say(name,x,487,23,on?ink:paper);
      point(x-43,455,86,60,()=>{
        const side=ai.row;
        ai.choose(2,n);
        ai.focus(side);
      });
    });
    say(ai.tips[ai.grade],640,538,20,paper);
    tabletOption("대전 시작",640,600,340,72,ai.startMatch,true);
    box(0,652,W,68,navy);
    tabletOption("돌아가기",112,684,181,52,()=>change("home"));
    say("바꿀 쪽의 캐릭터를 누른 뒤 과목을 선택하세요",640,688,22,paper);
  }
  function select(now){
    const cpu=mode==="cpu",ai=ArcadeAI;
    box(0,0,W,H,ink);
    poly([[358,0],[870,0],[533,639],[334,639]],"#1c1534");
    poly([[823,0],[993,0],[653,640],[484,640]],"#17122b");
    for(let i=0;i<2;i++)fighterSide(i,now,cpu);
    const title=globalThis.Tablet?.enabled?(ai.row===0?"내 과목 선택":"AI 상대 선택"):cpu?"AI 대전":"과목 선택";
    accent(493,42,-1,colors[0]);accent(787,42,1,colors[1]);
    say(title,644,52,46,rose,"center",9,-.16);
    say(title,640,47,46,paper,"center",7,-.16);
    grid(cpu);
    if(globalThis.Tablet?.enabled)return tabletMatch();
    if(cpu){
      const row=ai.row;
      say("AI 난이도",640,441,21,row===2?yellow:muted);
      ai.labels.forEach((name,n)=>{
        const x=448+n*77,on=ai.grade===n;
        badge(x-37,463,75,39,on?yellow:hover===buttons.length?paper:"#3e345c",9,2,on && row===2?paper:ink);
        say(name,x,484,21,on||hover===buttons.length?ink:paper);
        point(x-37,461,75,44,()=>ai.choose(2,n));
      });
      const note=padNotice(),hot=row===3||hover===buttons.length;
      say(note||ai.tips[ai.grade],640,533,19,note?yellow:paper);
      badge(495,566,290,53,hot?yellow:paper,17,4);
      say("대전 시작",632,594,29,ink);arrow(751,592,1,10);
      point(495,566,290,53,ai.startMatch);
    }else{
      logo(art.arcadeVS,"VS",640,494,153);
      for(const i of [0,1]){
        const x=side(i,486),on=Pad.confirmed[i];
        badge(x-71,469,142,48,on?yellow:navy,13,3,colors[i]);
        say(on?"준비 완료":i+1+"P",x,494,26,on?ink:colors[i]);
        point(x-71,469,142,48,()=>{Pick.toggle(i);Pick.begin();});
      }
      say(padNotice()|| (Pad.count()<2?"2인 대전에는 패드 2개가 필요해요":"두 사람 모두 준비하면 시작해요"),640,596,21,yellow);
    }
    box(0,652,W,68,navy);
    tool("돌아가기",23,668,123,()=>change("home"));
    if(cpu){
      say("상하로 항목 이동   ·   좌우로 변경",487,688,20,paper);
      promptKey(Pad.key("A",0),ai.row===3?"시작":"다음",781,686,31,20,yellow);
      promptKey(Pad.key("B",0),"뒤로",925,686,31,20);
    }else{
      say("방향으로 이동",640,688,20,paper);
      for(const i of [0,1]){
        const x=side(i,363);
        say(i+1+"P",x-116,688,22,colors[i]);
        promptKey(Pad.key("A",i),"준비",x-49,686,31,20);
        promptKey(Pad.key("B",i),"취소",x+58,686,31,20);
      }
    }
  }
  function versus(elapsed){
    const t=lowMotion.matches?1000:elapsed,enter=ease(t/410);
    const out=clamp((t-2230)/270)**3;
    const slide=(1-enter)*670+out*750;
    box(0,0,W,H,ink);
    if(enter<1 || out>0){
      rays(640,336,920,"#3b2352",t*.0012);
      const w=enter<1?1-enter:out;
      poly([[563+100*w,0],[737+90*w,0],[532,720],[497,720]],yellow);
    }
    for(const i of [0,1]){
      const p=players[i],k=p.k,c=Roster[k].color;
      const shape=i?[[738,0],[1280,0],[1280,H],[544,H]]:[[0,0],[724,0],[526,H],[0,H]];
      g.save();g.translate(i?slide:-slide,0);
      poly(shape,c);g.clip();
      g.save();mirror(i);
      print(0,0,780,H);rays(608,329,920,"#ffffff50",t*.000075);
      poly([[0,477],[381,298],[0,397],[0,244],[516,272],[0,215]],"#fff9");
      poly([[0,30],[701,173],[0,59]],ink);
      poly([[0,676],[643,444],[0,565]],ink);
      g.restore();
      const drift=lowMotion.matches?0:24*clamp(t/2230);
      portrait(k,i,side(i,375+drift),-7-drift*.41,789+drift*1.8);
      g.restore();
      g.save();g.translate(i?slide:-slide,0);mirror(i);
      for(let n=0;n<7;n++){
        const y=14+n*5;
        poly([[0,y],[311-27*n,y+1],[0,y+3]],n%2?paper:ink);
      }
      poly([[0,679],[434,624],[0,707]],paper);
      g.restore();
    }
    g.save();g.globalAlpha=enter*(1-out);
    poly([[704,-18],[764,-18],[610,322],[697,276],[517,754],[483,750],[611,389],[545,429]],yellow,10);
    poly([[714,0],[743,0],[639,208]],paper);
    const shock=clamp(1-(t-410)/240);
    if(t>410&&shock>0)box(0,0,W,H,"rgba(255,255,255,"+(.45*shock)+")");
    g.translate(640,332);
    const impact=ease((t-302)/162),zoom=impact*(1+.27*shock+.04*Math.sin(t*.035)*shock);
    g.scale(zoom,zoom);
    logo(art.arcadeVS,"VS",0,0,356);
    for(let n=0;n<5;n++){
      const u=(t/420+n*.211)%1;
      spark([-131,143,-63,71,38][n],[-76,52,87,-86,71][n],6+10*Math.sin(u*Math.PI),paper);
    }
    g.restore();
    for(const i of [0,1]){
      const k=players[i].k,c=Roster[k].color,tag=ArcadeAI.tag(i);
      const x=side(i,291),off=slide+370*(1-ease((t-310)/310));
      g.save();g.translate(x+(i?off:-off),582);g.rotate(-.054);
      badge(-267,-46,538,104,ink,37,5);
      badge(-250,-87,145,48,colors[i],15,4);
      say(tag+(ArcadeAI.cpu(i)?" "+ArcadeAI.labels[ArcadeAI.grade]:""),-178,-61,ArcadeAI.cpu(i)?24:33,ink);
      say(names[k],4,15,Math.min(77,455/names[k].length),c,"center",8,-.16);
      say(names[k],0,10,Math.min(77,455/names[k].length),paper,"center",6,-.16);
      badge(-180,56,360,41,c,14,4);
      say("궁극기  "+moves[k],0,79,23,ink);
      g.restore();
    }
  }
  function result(elapsed){
    const k=players[winner].k,subject=Roster[k],c=colors[winner];
    const t=lowMotion.matches?1:ease(elapsed/345);
    Visual07.backdrop();
    g.save();
    poly([[0,0],[692,0],[484,571],[0,619]],subject.color,8);
    g.clip();print(0,0,692,601);rays(425,237,808,"#fff6");
    poly([[0,244],[604,206],[0,289]],paper);
    portrait(k,0,324-190*(1-t),-3,682);
    g.restore();
    poly([[680,0],[710,0],[590,279],[631,251],[490,576],[552,330],[522,352]],yellow,6);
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
    say(s.enabled?"설정은 다음 대전부터 적용돼요":"기본 대전은 60초 · 2선승이에요",325,561,21,s.enabled?yellow:muted);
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
      a=Math.max(a,clamp(1-(e.dur-e.ttl)/.14)*(e.ultimate?.25:.15));
    if(a)box(-20,-20,W+40,H+40,"rgba(12,6,38,"+a+")");
  }
  function contact(){
    for(const e of effects){
      const block=e.kind==="block",air=e.kind==="hit"&&e.air;
      if(!block && !air && !(e.kind==="hit"&&e.normal===3))continue;
      // ScienceContact owns both the core spark and the surrounding shell.
      if(!block && e.damage>0 && (e.scienceSource || Roster[e.k].pack.science))continue;
      const v=clamp(1-e.ttl/e.dur),u=lowMotion.matches?.48:ease(v);
      g.save();g.translate(e.x,e.y);g.globalAlpha*=1-v*v;
      if(block){
        const color=e.perfect?"#00ffff":"#aafffa";
        if(e.perfect){
          for(const r of [59+u*79,54+u*65]){
            g.lineWidth=6*(1-v)+2;g.strokeStyle=r>55+u*69?color:paper;
            g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke();
          }
        }
        for(let i=0;i<(e.perfect?12:6);i++){
          g.rotate(e.perfect?.524:1.047);
          const r=(e.perfect?71:30)+u*(51+(i%3)*20);
          poly([[r,-3],[r+16,-7],[r+9,6]],i%2?color:paper,1.4,"#253771");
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
    say(text,0,0,text.length>11?32:36,color,"center",3,-.21);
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
