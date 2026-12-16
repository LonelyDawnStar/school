// 교과대전 • Rendering only, in the original 1280 x 720 space.
// All game actions remain in core.js, gamepad.js and main.js.
const Visual07 = (() => {
  "use strict";
  const rose = "#ff195e", snow = "#fffdf3", navy = "#211937";
  const side = (i,x) => i ? W-x : x;
  const mirror = i => { if (i) { g.translate(W,0); g.scale(-1,1); } };
  const point = (x,y,w,h,fn) => buttons.push({x,y,w,h,fn,pointerOnly:true});
  const line = (pts,c,d) => {
    g.beginPath();
    for(const [x,y] of pts) g.lineTo(x,y);
    g.strokeStyle=c; g.lineWidth=d; g.stroke();
  };
  // A single repeating tile replaces thousands of per-frame dots on large panels.
  let tonePattern;
  function print(x,y,w,h) {
    if (!tonePattern && document.createElement && g.createPattern) {
      const tile = document.createElement("canvas");
      tile.width=tile.height=18;
      const t=tile.getContext("2d");
      t.fillStyle="#16073136";
      for(const p of [4,13]) { t.beginPath(); t.arc(p,p,2.8,0,7); t.fill(); }
      tonePattern=g.createPattern(tile,"repeat");
    }
    if (tonePattern) box(x,y,w,h,tonePattern);
    else dots(x,y,w,h,"#16073136",14);
  }
  function icon(which,x,y,c) {
    g.save();g.translate(x,y);g.lineJoin="round";
    if(which===0) {
      for (const dir of [-1,1]) {
        circle(10*dir,-5,5.5,c);
        poly([[3*dir,10],[5*dir,3],[10*dir,1],[16*dir,3],[19*dir,10]],c);
      }
      poly([[0,-14],[5,-14],[0,-2],[4,-2],[-4,14],[-1,2],[-5,2]],c);
    } else if (which===4) {
      badge(-16,-9,32,21,c,4,0);
      box(-11,-5,21,10,ink);box(-8,-2,4,5,c);box(3,-2,4,5,c);
      line([[0,-9],[2,-14]],c,3);circle(2,-15,3,c);
      box(-20,-3,3,8,c);box(16,-3,3,8,c);
    } else if (which===1) {
      circle(0,0,12,"transparent",3.5,c);
      circle(0,0,4,c); for(let i=0;i<4;i++){box(-1.6,-17,3.2,8,c);g.rotate(Math.PI/2);}
    } else if (which===2) {
      poly([[-17,6],[-14,-7],[-11,-10],[11,-10],[14,-7],[17,6],[15,10],[12,10],[7,5],[-7,5],[-12,10],[-15,10]],null,3.4,c);
      box(-11,-4,8,2.6,c);box(-8.3,-6.7,2.6,8,c);
      circle(5,-1,1.8,c);circle(10,-5,1.8,c);
    } else {
      poly([[-14,-11],[14,-11],[14,11],[-14,11]],null,3,c);
      circle(-6,-4,2.7,c);
      poly([[-13,8],[-6,1],[-2,5],[5,-4],[13,6],[13,10],[-13,10]],c);
    }
    g.restore();
  }
  // Keep controller entries first. main.js indexes this same array for pointer focus.
  function option(label,x,y,w,fn,h=56,accent=yellow,id=-1) {
    const on=cursor===buttons.length;
    buttons.push({x:x-w/2,y,w,h,fn});
    g.save();g.translate(x,y+h/2);
    const a=w/2+(on?10:0), b=h/2;
    const outline=[[-a+20,-b],[a,-b],[a-10,-3],[a-1,-6],[a-24,b],[-a,b],[-a+10,4],[-a,7]];
    g.translate(1,5);poly(outline,ink,5);g.translate(-1,-5);
    poly(outline,on?accent:snow,5);
    g.save();g.clip();
    print(a-81,-b,86,h);
    poly([[a-56,b],[a-23,-b],[a-12,-b],[a-45,b]],ink);
    if(id>=0) {
      poly([[-a,-b],[-a+92,-b],[-a+63,b],[-a,b]],ink);
      icon(id,-a+44,0,on?accent:paper);
    }
    g.restore();
    if(on) {
      for(let i=0;i<2;i++){
        const d=-a-44+i*19;
        poly([[d,-17],[d+29,0],[d-5,17],[d+3,0]],i?rose:yellow,3.5);
      }
    }
    say(label,id<0?0:10,1,Math.min(h*.58,33),ink);
    g.restore();
  }
  function tool(label,x,y,w,fn,shortcut=false){
    const on=hover===buttons.length;
    badge(x,y,w,36,on?yellow:ink,10,3);
    if(shortcut) padKey(Pad.key("View"),x+23,y+18,25);
    say(label,x+w/2+(shortcut?12:0),y+19,18,on?ink:paper);
    point(x,y,w,36,fn);
  }
  function arrow(x,y,d,r){
    poly([[x+d*r,y],[x-d*r*.65,y-r],[x-d*r*.65,y+r]],ink);
  }
  function home(){
    g.drawImage(art.vTitle,0,0,W,H);
    const rise=lowMotion.matches?0:2*Math.sin(2*world);
    g.drawImage(art.vLogo,250,26+rise,780,260);
    option("2인 대전",640,291,356,()=>change("select"),55,yellow,0);
    option("AI 대전",640,358,356,()=>change("cpu"),55,yellow,4);
    option("기술 연습",640,425,356,()=>Pad.count()?start(true):notifyPad("연습하려면 패드를 연결하고 버튼을 눌러 주세요"),55,yellow,1);
    option("조작법",640,492,356,()=>change("help"),55,yellow,2);
    option("아트룸",640,559,356,()=>{change("gallery");gallerySwitch(0);},55,yellow,3);
    const needsClick=sound&&(ctx?.state==="suspended"||(!ctx&&!navigator.userActivation?.hasBeenActive));
    tool("패드 테스트",20,18,127,()=>location.assign("test/index.html"));
    tool(needsClick?"소리 켜기":sound?"소리 켜짐":"소리 꺼짐",985,18,142,()=>{
      if(needsClick){audio(true); Cinema.volume();} else toggleSound();
    },true);
    tool(document.fullscreenElement?"화면 축소":"전체 화면",1136,18,124,fullScreen);
    Presentation.boothButton();
    const message=padNotice();
    badge(261,652,758,51,ink,20,3);
    for(const i of [0,1]) {
      const x=288+75*i;
      badge(x,660,70,35,Pad.present(i)?colors[i]:"#493f61",9,1);
      say((i+1)+"P",x+25,678,22,Pad.present(i)?ink:paper);
      if(Pad.present(i)) line([[x+41,677],[x+46,682],[x+56,671]],ink,3);
      else box(x+42,676,12,3,paper);
    }
    if(!message && (!Pad.count() || Pad.usingKeyboard()))
      say("키보드   W S 이동   J 확인   L 뒤로   ·   AI 대전 / 기술 연습",716,679,19,yellow);
    else if(message) say(message,714,679,20,yellow);
    else {
      say("상하 이동",502,679,20);
      promptKey(Pad.key("A"),"선택",581,678,28,20);
      promptKey(Pad.key("Y"),"컷인 보기",684,678,28,20);
      say(Pad.count()===1?"패드 1개 연결":"대전 가능",895,679,21,yellow);
    }
  }
  // Align by the near eye, not the edges of the hair, scarf or bow.
  function portrait(k,i,x,y,h){
    const img=art["portrait"+k];
    const [eyeX,eyeY,scale]=Roster[k].placement;
    const hh=h*scale, ww=hh*img.width/img.height;
    g.save();
    g.translate(x,y+h*.297);
    if(i) g.scale(-1,1);
    g.drawImage(img,-ww*eyeX,-hh*eyeY,ww,hh);
    g.restore();
  }
  // The selector and health bar use the same right-facing HUD crop.
  function face(k,x,y,w,h){
    g.drawImage(art["hud"+k],x,y,w,h);
  }
  function backdrop(){
    box(0,0,W,H,ink);
    for(let i=0;i<2;i++) {
      g.save();mirror(i);
      if(i){g.translate(0,H);g.scale(1,-1);}
      poly([[0,0],[570,0],[0,264]],i?"#5a184a":"#0b4863");
      print(0,0,467,85);
      poly([[0,225],[575,0],[648,0],[0,238]],colors[i]);
      poly([[0,250],[330,134],[0,265]],snow);g.restore();
    }
  }
  function health(p) {
    const {i,k}=p,c=colors[i], align=i?"right":"left";
    g.save();mirror(i);
    poly([[53,15],[539,15],[568,42],[591,42],[574,87],[43,87]],ink,5);
    poly([[123,43],[583,43],[570,82],[123,82]],paper);
    // Equal visible length from 0 to 1000, no hidden health under the portrait.
    const bar=(value,color)=>{
      const length=429*clamp(value/1000);
      if(!length)return;
      poly([[146,47],[146+length,47],[136+length,78],[136,78]],color);
    };
    bar(1000,"#3f3751");bar(p.lagHP,"#ff7d3c");bar(p.hp,c);
    g.save();
    poly([[146,47],[575,47],[565,78],[136,78]],null);g.clip();
    box(135,47,447,6,"#ffffff8a");box(135,70,447,9,"#14082446");
    for(let j=1;j<10;j++){
      const x=146+42.9*j;
      line([[x,47],[x-10,78]],"#130a2540",j===5?4:2);
    }
    g.restore();
    if(!practice)for(let j=0;j<Festival.goal;j++){
      const x=157+31*j;
      poly([[x,90],[x+25,90],[x+17,103],[x-8,103]],score[i]>j?yellow:"#453953",3);
    }
    const frame=[[31,10],[149,10],[119,105],[4,105]];
    poly(frame,c,8);
    g.save();
    poly([[34,14],[143,14],[116,101],[9,101]],paper,2);g.clip();
    print(6,12,140,90);
    face(k,7,8,139,99.2);
    g.restore();g.restore();
    const tx=side(i,151), x=side(i,45);
    badge(x-34,80,68,32,c,10,4);
    say(ArcadeAI.tag(i),x,97,24,ink);
    if(p.shield>0 && p.absorption>0) {
      const cx=side(i,374);
      badge(cx-52,86,104,27,ink,6,2,"#9ceaff");
      say("보호막 "+p.absorption,cx,101,17,"#a4f7ff");
    }
    if(ArcadeAI.cpu(i)){
      badge(W-307,86,82,25,ink,8,2);
      say(ArcadeAI.labels[ArcadeAI.grade],W-266,100,18,yellow);
    }
    say(names[k],tx,30,Math.min(26,260/names[k].length),snow,align);
    say(Math.ceil(Math.max(0,p.hp))+" HP",side(i,529),30,23,p.hp<200?yellow:c,i?"left":"right");
  }
  function clock(){
    g.save();g.translate(640,55);
    poly([[-72,-50],[76,-50],[56,-15],[75,-21],[45,38],[-45,38],[-74,-22],[-55,-15]],ink,3);
    poly([[-57,-41],[59,-41],[38,27],[-36,27]],yellow,2);
    if(practice){
      g.beginPath();g.moveTo(0,-7);
      g.bezierCurveTo(37,-51,37,37,0,-7);g.bezierCurveTo(-37,-51,-37,37,0,-7);
      g.lineWidth=7;g.strokeStyle=ink;g.stroke();
    } else say(String(Math.ceil(Math.max(0,time))).padStart(2,"0"),0,-6,58,time<=10?"#b20b40":ink);
    badge(-45,30,90,26,ink,8,0);
    say(mode==="demo"?"시범":practice?"연습":"ROUND "+(1+score[0]+score[1]-(mode==="end"&&winner>=0?1:0)),0,44,18,paper);
    g.restore();
  }
  // Draw the subject's icon in the actual skill slot, independent of player side.
  function glyph({k,i},j,c){
    const {id,iconRenderer}=Roster[k];
    // Leave the outside corner clear for the controller button, especially RT.
    if(!iconRenderer){
      const size=j===2?42:56, x=(i?-1:1)*(j===2?9:10);
      g.drawImage(art["skill"+k+"_"+j],x-size/2,-3-size/2,size,size);
      return;
    }
    g.save();
    g.translate((i?-1:1)*(j===2?7:4),j===2?0:2);
    const scale=j===2 ? .76 : .85;
    g.scale(scale,scale);
    iconRenderer.glyph(g,id,j,c);
    g.restore();
  }
  // Use the same lock on both skill slots and the ultimate. Keep cooldowns
  // and meter visible beneath the temporary restriction.
  function lockMark(x,y) {
    circle(x,y,14,ink,2,yellow);
    g.beginPath();
    g.arc(x,y-2,5,Math.PI,2*Math.PI);
    g.strokeStyle=yellow;
    g.lineWidth=3;
    g.stroke();
    box(x-7,y-2,14,10,yellow);
    box(x-1,y+1,2,4,ink);
  }
  function skillLockCue(){
    g.save();
    g.translate(W/2,Festival.watching?623:637);
    badge(-131,-32,262,62,ink,17,3);
    badge(-126,-37,252,52,yellow,14,4);
    lockMark(-66,-11);
    say("스킬 잠금",18,-9,28,ink);
    const length=102*Combat12.remaining/Combat12.rules.skillLockMs;
    box(-102,19,204,6,"#524965");
    box(-length,19,length,6,colors[0]);
    box(0,19,length,6,colors[1]);
    g.restore();
  }
  const showBinding = i => !ArcadeAI.cpu(i) && !(Pad.usingKeyboard() && i===1);
  function skill(p,j,locked) {
    const {i,k,lab}=p, c=colors[i],x=side(i,200+j*115),left=p.cd[j];
    const next=ScienceArt.hint(lab,j), enhanced=lab?.special>0;
    const duration=lab?ScienceCombat.rules.charge:
      Roster[k].id==="biology" && j===1?ScienceCombat.rules.seedCooldown:5+j;
    g.save();g.translate(x,lab?603:627);
    badge(-53,-39,109,96,ink,11,5);
    badge(-52,-42,107,92,enhanced?"#c47aff":c,11,4);
    g.save();badge(-46,-37,96,79,navy,10,0);g.clip();
    poly([[-57,35],[62,-25],[64,-18]],c);
    poly([[-39,18],[47,-34],[43,-26]],"#ffffff24");
    const icon=next && art["sci_chemistry_"+next.id];
    if(icon) {
      const dx=i?-5:5;
      g.drawImage(icon,dx-33,-34,66,66);
    } else glyph(p,j,c);
    if(enhanced) g.drawImage(art.sci_chemistry_special,i?-43:17,5,27,27);
    if(left>0 && lab) {
      const top=32-69*clamp(left/duration);
      box(-55,-37,112,69,"#0b042170");
      box(-55,top,112,86,"#04011885");
      box(-55,top,112,2,snow);
      say((Math.ceil(left*10)/10).toFixed(1),0,0,31,snow,"center",7);
    } else if(left>0){
      box(-55,-37,112,72,"#0b042180");
      const top=32-69*clamp(left/duration);
      box(-55,top,112,84,"#040118d9");
      box(-55,top,112,3,snow);
      say(Math.ceil(left),0,0,44,snow,"center",9);
    }
    g.restore();
    badge(-57,31,111,30,ink,6,2);
    const label=next?.label || Roster[k].skills[j];
    say(label,-2,48,Math.min(18,108/label.length),enhanced?"#efbcff":next?yellow:paper);
    if(showBinding(i))padKey(Pad.key(j?"B":"Y",i,"fight"),i?37:-35,-34,35);
    if(locked)lockMark(i?-31:34,-32);
    g.restore();
  }
  function reagentBar({i,k,lab}) {
    // Mirror the location only. Input order and charge progress read left to right.
    const subject=Roster[k], plate=subject.pack.science.plate;
    const width=208, x=side(i,257)-width/2, y=668, scale=width/plate.width;
    const mix=lab.reaction;
    const state=mix ? {...lab,first:mix.first,second:mix.second} : lab;
    if(!ScienceArt.chemistryBar(g,art,subject,state,x,y,width))return;
    if(lab.stock<2 && lab.recharge>0) {
      const r=plate.slots.stock[lab.stock],top=r.h*clamp(lab.recharge/ScienceCombat.rules.charge);
      if(top<r.h)g.drawImage(art.sci_chemistry_stockOn,0,top,r.w,r.h-top,
        x+r.x*scale,y+(r.y+top)*scale,r.w*scale,(r.h-top)*scale);
    }
    if(mix) {
      const icon=art["sci_chemistry_"+mix.id];
      if (mode==="demo") return;
      const cx=side(i,440), u=clamp(mix.ttl/ScienceCombat.rules.badgeTime);
      g.save();
      g.globalAlpha*=clamp(u*5);
      g.translate(cx,y+23+(lowMotion.matches?0:12*Math.pow(u,12)));
      badge(-73,-20,146,39,ink,9,2,mix.strong?"#e194ff":paper);
      if(icon)g.drawImage(icon,-64,-17,35,35);
      const a=mix.first===6?"A":"B",b=mix.second===6?"A":"B";
      say(a+" + "+b+" = "+(a===b?a+"2":"AB"),17,1,19,mix.strong?"#eeb4ff":yellow);
      g.restore();
    } else if(lab.first) {
      const r=plate.slots.formula[0];
      g.drawImage(art.sci_chemistry_focus,x+r.x*scale,y+r.y*scale,r.w*scale,r.h*scale);
    }
  }
  function ultimate(p,locked){
    const {i,k}=p,x=side(i,82),y=632,ready=p.meter>=100,c=ready?yellow:colors[i];
    g.save();g.translate(x,y);
    if(ready)burst(0,0,74,70,yellow,14);
    circle(0,0,58,ink,5);
    circle(0,0,52,navy,7,"#494260");
    g.beginPath();g.arc(0,0,52,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(p.meter/100));
    g.strokeStyle=c;g.lineWidth=8;g.stroke();
    g.translate(0,-12);glyph(p,2,c);g.translate(0,12);
    say(ready?"MAX":Math.floor(p.meter)+"%",0,23,27,ready?yellow:paper,"center",6);
    badge(-53,43,106,28,ready?yellow:ink,8,3);
    const label=Roster[k].ultimate;
    say(label,0,58,Math.min(19,95/label.length),ready?ink:snow);
    if(showBinding(i))padKey(Pad.key("RT",i,"fight"),i?39:-39,-41,35);
    if(locked)lockMark(i?-36:36,-32);
    else if(ready)spark(i?-36:36,-32,lowMotion.matches?10:11+2*Math.cos(world*5),snow);
    g.restore();
  }
  function hud(){
    const locked=mode==="fight" && Combat12.skillsLocked;
    for(const p of players){
      health(p);ultimate(p,locked);skill(p,0,locked);skill(p,1,locked);
      if(p.lab)reagentBar(p);
    }
    if(locked)skillLockCue();
    clock();
  }
  function pause(){
    const missing=Pad.missing();
    box(0,0,W,H,"#09051cb5");
    badge(157,131,966,452,ink,72,6);
    badge(342,101,596,79,yellow,26,5);
    say(missing?missing+" 패드 연결 끊김":"일시정지",640,143,50,ink);
    const rows=ArcadeAI.active || practice&&!Pad.present(1)?[0]:[0,1];
    rows.forEach((i,row)=>{
      const y=rows.length===1?278:237+row*75;
      const normal=Pad.present(i) && art["normal"+players[i].k];
      pill(i+1+"P",normal?224:266,y,67,37,colors[i],24);
      if(normal) g.drawImage(normal,266,y-20,40,40);
      if(!Pad.present(i)){say("패드 연결 대기 중",330,y,21,paper,"left");return;}
      const movement=Pad.stickUI(i)?["Dash","대시"]:["A","점프"];
      const commands=[["X","평타"],["Y","스킬 1"],["B","스킬 2"],["RT","궁극기"],movement,["LT","방어"]];
      if(practice)commands.push(["LB","과목"]);
      commands.forEach(([code,text],n)=>promptKey(Pad.key(code,i,"fight"),text,329+n*(practice?100:115),y,28,18));
    });
    const tip=Pad.usingKeyboard()?"A D 이동   ·   Space 또는 같은 방향 두 번으로 대시":rows.some(i=>Pad.stickUI(i))?"레버 위로 점프   ·   같은 방향으로 두 번 밀면 대시":"같은 방향으로 두 번 밀면 대시";
    say(missing?"패드를 다시 연결한 뒤 계속하기를 눌러 주세요":tip,640,370,22,yellow);
    option(missing?"연결 대기 중":"계속하기",640,408,298,Pad.resume,51,missing?"#c9c3d9":yellow);
    option("처음으로",640,477,298,()=>change("home"),51);
    promptKey(Pad.key("A"),"선택",535,559,28,19);
    if(!missing)promptKey(Pad.key("Menu"),"계속",685,559,28,19);
  }
  function overlay(elapsed){
    if(mode==="pause")return pause();
    if(mode==="result")return Presentation.result(elapsed);
    ArcadeType.overlay(elapsed);
  }
  return {home,hud,overlay,backdrop,option,arrow,portrait,print,point,face,tool};
})();
