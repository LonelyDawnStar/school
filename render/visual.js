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
  const dark="#151127", lemon="#ffdc19", sheet="#fffaf0";
  function titlePaper(){
    box(0,0,W,H,sheet);
    for(let x=0;x<W;x+=32)box(x,0,1,H,"#65749024");
    for(let y=8;y<H;y+=32)box(0,y,W,1,"#65749024");
    for(const i of [0,1]){
      g.save();mirror(i);
      const light=i?"#facbde":"#b6ecff", mid=i?"#f63175":"#048ed9",deep=i?"#c31861":"#166abc";
      if(i){
        poly([[0,0],[282,0],[83,218],[0,393]],light);
        poly([[0,0],[229,0],[68,216],[0,395]],dark);
        poly([[0,0],[214,0],[52,216],[0,432]],mid);
        poly([[0,0],[156,0],[0,240]],"#ff77ac");
        poly([[0,0],[89,0],[0,122]],deep);
        poly([[0,720],[315,720],[0,462]],dark);
        poly([[0,720],[305,720],[0,473]],sheet);
        poly([[0,720],[297,720],[0,474]],deep);
        poly([[0,720],[238,720],[0,508]],mid);
        poly([[0,720],[148,720],[0,534]],"#ff77ac");
      }else{
        poly([[0,0],[316,0],[0,270]],light);
        poly([[0,0],[314,0],[0,258]],dark);
        poly([[0,0],[304,0],[0,247]],light);
        poly([[0,0],[295,0],[0,247]],deep);
        poly([[0,0],[242,0],[0,210]],mid);
        poly([[0,0],[151,0],[0,188]],"#13d0f5");
        poly([[0,720],[0,310],[83,502],[281,720]],light);
        poly([[0,720],[0,305],[68,504],[229,720]],dark);
        poly([[0,720],[0,286],[54,505],[215,720]],mid);
        poly([[0,720],[0,480],[156,720]],i?"#ff75ae":"#13d0f5");
        poly([[0,720],[0,598],[90,720]],deep);
      }
      for(let y=0;y<13;y++)for(let x=0;x<16-y;x++){
        const r=(16-y-x)*.21;
        circle(x*13,y*11,r,deep+"88");circle(x*13,H-y*11,r,deep+"88");
      }
      const sx=i?303:300,sy=i?97:193;
      poly([[sx,sy-14],[sx+3,sy-3],[sx+14,sy],[sx+3,sy+3],[sx,sy+14],[sx-3,sy+3],[sx-14,sy],[sx-3,sy-3]],i?"#ff4480":"#0fc6e7");
      g.restore();
    }
    g.save();g.lineCap="round";g.lineJoin="round";
    const blue="#118cc344",pink="#d6438044";
    g.translate(150,440);g.rotate(-.19);
    line([[-48,0],[101,0],[90,-6]],blue,3);line([[101,0],[90,7]],blue,3);
    line([[0,50],[0,-99],[9,-87]],blue,3);line([[0,-99],[-8,-87]],blue,3);
    const curve=[];
    for(let x=-39;x<=85;x+=2)curve.push([x,26-(x-23)**2*.025]);
    line(curve,blue,5);circle(57,-16,5,blue);
    g.restore();
    g.save();g.translate(1108,243);g.rotate(.27);g.lineJoin="round";
    line([[-24,0],[24,0]],pink,6);
    line([[-16,0],[-16,38],[-60,111],[-57,118],[57,118],[60,111],[16,38],[16,0]],pink,5);
    line([[-40,79],[-24,74],[-10,74],[12,80],[27,81],[40,77]],pink,5);
    circle(10,-19,7,"transparent",4,pink);
    for(const [x,y,r] of [[-15,-44,4],[-2,55,4],[-16,92,4],[1,102,5]])circle(x,y,r,pink);
    g.restore();
  }
  // Touch targets use the same logical pixels as the battle canvas.
  function tabletOption(label,x,y,w,h,fn,primary=false){
    const l=x-w/2,t=y-h/2;
    badge(l+3,t+5,w,h,primary?rose:ink,16,4);
    badge(l,t,w,h,primary?lemon:snow,16,4);
    if(primary){
      g.save();g.clip();print(l+w-73,t,73,h);g.restore();
      arrow(l+w-40,y,1,10);
    }
    say(label,x-(primary?9:0),y+2,Math.min(32,h*.4),ink);
    point(l,t,w,h,fn);
  }
  function modeSwitch(){
    const tablet=globalThis.Tablet?.enabled;
    const x=tablet?21:26, y=tablet?100:77, w=223, h=56;
    const hot=Title.mouse && hover===buttons.length;
    badge(x+2,y+4,w,h,dark,14,3);
    badge(x,y,w,h,hot?lemon:snow,14,4);
    badge(x,y,61,h,dark,14,0);
    g.save();g.translate(x+31,y+28);
    for(let i=0;i<2;i++){
      line([[-13,-6],[12,-6],[5,-13]],i?rose:colors[0],4);
      g.rotate(Math.PI);
    }
    g.restore();
    say(tablet?"PC로 전환":"태블릿으로 전환",x+133,y+29,22,dark);
    point(x,y,w,h,Tablet.switchMode);
  }
  function tabletHome(){
    badge(21,26,223,60,dark,15,0);
    box(51,43,39,27,colors[0]);box(54,46,29,21,dark);
    circle(86.5,56.5,1.6,dark);
    say("태블릿 모드",159,57,24,snow);
    modeSwitch();
    if(globalThis.ClassClashWindow || document.fullscreenEnabled && document.documentElement?.requestFullscreen)
      tabletOption(screenLabel(),1015,56,137,60,fullScreen);
    tabletOption(sound?"소리 켜짐":"소리 꺼짐",1165,56,158,60,toggleSound);
    badge(384,311,514,104,rose,28,5);
    badge(378,303,514,104,dark,28,5);
    badge(492,303,400,104,lemon,28,5);
    g.save();g.clip();print(752,303,140,104);g.restore();
    g.save();g.translate(449,356);g.scale(1.68,1.68);icon(4,0,0,lemon);g.restore();
    say("AI 대전",663,358,57,dark);
    for(const x of [793,816])line([[x,339],[x+14,355],[x,371]],dark,9);
    point(378,303,514,104,()=>change("cpu"));
    for(const i of [0,1]){
      const x=side(i,436);
      badge(x-192,510,384,83,snow,18,4);
      badge(x-78,486,156,43,colors[i],12,4);
      say(i?"오른손":"조이스틱",x,509,24,dark);
      say(i?"평타 · 스킬 1 · 스킬 2 · 궁극기":"좌우 이동 · 위 점프 · 아래 방어",x,559,25,dark);
    }
    say("조이스틱을 왼쪽이나 오른쪽으로 빠르게 두 번 밀면 대시합니다",640,656,23,dark);
  }
  let lastFocus="",focusTime=0;
  function home(){
    Title.sync();
    titlePaper();
    g.drawImage(art.vLogo,346,48,588,196);
    if(globalThis.Tablet?.enabled)return tabletHome();
    const panel=Title.settings, booth=Festival.settings.enabled, items=Title.items;
    const key=panel+":"+cursor, now=performance.now();
    if(lastFocus!==key){lastFocus=key;focusTime=now;}
    const t=lowMotion.matches?1:1-(1-Math.min(1,(now-focusTime)/145))**3;
    const keyboard=!Title.devices;
    const hint=code=>keyboard?({A:"J",B:"L",RB:"E",Y:"K"})[code]:Pad.key(code);
    const stripe=(x,y,w,h,c,d=9)=>poly([[x+d,y],[x+w,y],[x+w-d,y+h],[x,y+h]],c);
    stripe(26,23,154,40,dark);box(101,34,1,18,"#ffffff55");
    for(const i of [0,1]){
      const x=48+67*i,connected=!keyboard&&Pad.present(i);
      circle(x,43,5,connected?(i?"#ff4480":"#0ce2fe"):"#686579");
      say((i+1)+"P",x+27,44,20,connected?snow:"#c5c3ce");
    }
    if(!panel){
      const scale=booth?1.14:1;
      items.slice(0,3).forEach(({label,fn},i)=>{
        const on=cursor===i, y=booth?326+i*94:318+i*80, a=on?t:0, w=(430+26*a)*scale;
        buttons.push({x:640-w/2,y:y-32*scale,w,h:65*scale,fn});
        g.save();g.translate(640,y);g.scale(scale*(1+.06*a),scale*(1+.025*a));
        stripe(-214,-27,430,64,dark,16);
        stripe(-215,-33,430,65,dark,16);
        stripe(-129,-29,339,57,on?lemon:"#fffef7",15);
        if(on){
          g.save();g.clip();print(109,-30,108,63);g.restore();
          poly([[-241,-15],[-215,0],[-249,16]],lemon,4,dark);
        }
        g.save();g.translate(-164,0);g.scale(1.14,1.14);icon([0,4,1][i],0,0,on?lemon:snow);g.restore();
        say(label,27,2,33,dark);
        g.restore();
      });
      if(booth){
        stripe(485,516,310,42,dark);
        stripe(490,520,122,34,lemon);
        say("축제 모드",551,539,21,dark);
        say(Festival.time+"초   ·   "+(Festival.goal===1?"단판":"2선승"),697,539,21,snow);
      }else box(639,557,2,23,"#15112755");
      items.slice(3).forEach(({label,fn},i)=>{
        const x=550+i*180,on=cursor===3+i;
        buttons.push({x:x-82,y:543,w:164,h:50,fn});
        g.save();g.translate(x,568-(on?3*t:0));
        if(on){g.scale(1+.05*t,1+.05*t);stripe(-77,-20,154,40,lemon);}
        icon(2+i,-51,0,dark);say(label,15,2,24,dark);g.restore();
      });
    }else{
      items.forEach(({label,fn},i)=>{
        const y=275+66*i;
        g.save();g.translate(640,y+27);
        if(i===cursor)g.scale(1+.06*t,1);
        stripe(-201,-27,402,56,dark,14);
        stripe(-196,-23,392,45,i===cursor?lemon:snow,12);
        say(label,0,1,24,dark);g.restore();
        buttons.push({x:439,y,w:402,h:56,fn});
      });
    }
    const hot=hover===buttons.length&&Title.mouse;
    if(booth)stripe(1113,63,135,5,lemon);
    stripe(1113,23,142,40,hot?lemon:dark);
    const fg=hot?dark:snow;
    g.save();g.translate(1138,43);
    for(let i=0;i<8;i++){box(-1.8,-11,3.6,6,fg);g.rotate(Math.PI/4);}
    circle(0,0,8,fg);circle(0,0,4,hot?lemon:dark);g.restore();
    say(panel?"닫기":"설정",1199-(Title.mouse?8:18),44,18,fg);
    if(!Title.mouse){circle(1228,43,14,fg);say(hint("RB"),1228,45,14,hot?lemon:dark);}
    point(1113,23,142,40,()=>Title.toggle());
    if(globalThis.Tablet && !booth)modeSwitch();
    const message=padNotice();
    if(message)say(message,640,663,18,dark);
    else if(Title.mouse){
      say("클릭   선택",panel||booth?640:570,663,17,dark);
      if(!panel && !booth){stripe(646,643,144,39,dark);say("컷인 보기",718,664,17,snow);point(646,643,144,39,openCuts);}
    }else{
      g.save();
      if(booth && !panel)g.translate(58,0);
      if(keyboard)say("W S   이동",528,663,17,dark);
      else{
        circle(505,654,6,dark);line([[505,656],[502,670]],dark,4);
        box(489,669,26,4,dark);say("이동",543,663,18,dark);
      }
      for(const [x,code,label] of [[627,"A","선택"],[750,panel?"B":"Y",panel?"뒤로":"컷인 보기"]]){
        if(booth && code==="Y")continue;
        box(x-41,651,2,20,"#15112755");circle(x,661,14,dark);
        say(hint(code),x,663,16,snow);say(label,x+23,663,17,dark,"left");
      }
      g.restore();
    }
  }
  // Align by the near eye, not the edges of the hair, scarf or bow.
  function portrait(k,i,x,y,h){
    if(FaceFrame.large(k,i,x,y,h))return;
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
    FaceFrame.draw(k,x,y,w,h);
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
    bar(1000,"#3f3751");bar(p.lagHP,"#f82842");bar(p.hp,c);
    g.save();
    poly([[146,47],[575,47],[565,78],[136,78]],null);g.clip();
    box(135,47,447,6,"#ffffff8a");box(135,70,447,9,"#14082446");
    for(let j=1;j<10;j++){
      const x=146+42.9*j;
      line([[x,47],[x-10,78]],"#130a2540",j===5?4:2);
    }
    g.restore();
    Feedback.health(p);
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
    const critical=Feedback.critical(p);
    if(critical)say("위기",side(i,404),29,18,paper);
    say(Math.ceil(Math.max(0,p.hp))+" HP",side(i,529),30,23,critical?yellow:c,i?"left":"right");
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
  function glyph({k,i,era},j,c){
    const {id,iconRenderer}=Roster[k];
    // Leave the outside corner clear for the controller button, especially RT.
    if(!iconRenderer){
      const size=j===2?42:56, x=globalThis.Tablet?.enabled?0:(i?-1:1)*(j===2?9:10);
      const alternate=j!==1 && era>0 && art[(j===2?"eraUlt":"era")+k+"_"+era];
      g.drawImage(alternate||art["skill"+k+"_"+j],x-size/2,-3-size/2,size,size);
      return;
    }
    g.save();
    g.translate(globalThis.Tablet?.enabled?0:(i?-1:1)*(j===2?7:4),j===2?0:2);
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
  const showBinding = i => !globalThis.Tablet?.enabled && !ArcadeAI.cpu(i) && !(Pad.usingKeyboard() && i===1);
  function skill(p,j,locked) {
    const {i,k,lab}=p, c=colors[i],x=side(i,210+j*119),left=p.cd[j];
    const next=ScienceArt.hint(lab,j), enhanced=lab?.special>0;
    const duration=HeritageCombat.profiles[Roster[k].id]?.cd?.[j] ?? (lab?ScienceCombat.rules.charge:
      Roster[k].id==="biology" && j===1?ScienceCombat.rules.seedCooldown:5+j);
    g.save();g.translate(x,lab?610:627);
    // The extra reagent strip sits below the two skills. Give it its own
    // row without raising the bindings over the character's feet.
    if(lab)g.scale(.94,.94);
    badge(-53,-39,109,96,ink,11,5);
    badge(-52,-42,107,92,enhanced?"#c47aff":c,11,4);
    g.save();badge(-46,-37,96,79,navy,10,0);g.clip();
    poly([[-57,35],[62,-25],[64,-18]],c);
    poly([[-39,18],[47,-34],[43,-26]],"#ffffff24");
    const icon=next && art["sci_chemistry_"+next.id];
    if(icon) {
      const dx=globalThis.Tablet?.enabled?0:i?-5:5;
      g.drawImage(icon,dx-33,-34,66,66);
    } else glyph(p,j,c);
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
      if(duration<2)say((Math.ceil(left*10)/10).toFixed(1),0,0,36,snow,"center",8);
      else say(Math.ceil(left),0,0,44,snow,"center",9);
    }
    g.restore();
    Feedback.ready(p,j,locked);
    badge(-57,31,111,30,ink,6,2);
    const label=next?.label || Roster[k].skills[j];
    say(label,-2,48,Math.min(18,108/label.length),enhanced?"#efbcff":next?yellow:paper);
    if(showBinding(i))padKey(Pad.key(j?"B":"Y",i,"fight"),i?37:-35,-34,35);
    if(locked)lockMark(i?-31:34,-32);
    g.restore();
  }
  function reagentBar({i,k,lab},gauge) {
    // Mirror the location only. Input order and charge progress read left to right.
    const subject=Roster[k], plate=subject.pack.science.plate;
    const width=208, x=side(i,269.5)-width/2, y=669, scale=width/plate.width;
    const mix=lab.reaction;
    const state=mix ? {...lab,first:mix.first,second:mix.second} : lab;
    if(!ScienceArt.chemistryBar(g,art,subject,state,x,y,width))return;
    if(lab.stock<2 && lab.recharge>0) {
      const r=plate.slots.stock[lab.stock],top=r.h*clamp(lab.recharge/ScienceCombat.rules.charge);
      if(top<r.h)g.drawImage(art.sci_chemistry_stockOn,0,top,r.w,r.h-top,
        x+r.x*scale,y+(r.y+top)*scale,r.w*scale,(r.h-top)*scale);
    }
    if(!mix && lab.first) {
      const r=plate.slots.formula[0];
      g.drawImage(art.sci_chemistry_focus,x+r.x*scale,y+r.y*scale,r.w*scale,r.h*scale);
    }
    if(mode==="demo" || Festival.watching)return;
    if(mix) {
      const icon=art["sci_chemistry_"+mix.id];
      const cx=side(i,456), u=clamp(mix.ttl/ScienceCombat.rules.badgeTime);
      g.save();
      g.globalAlpha*=clamp(u*5);
      // Keep the whole formula above the bottom edge at the first frame.
      g.translate(cx,y+24);
      badge(-73,-20,146,39,ink,9,2,mix.strong?"#e194ff":paper);
      if(icon)g.drawImage(icon,-64,-17,35,35);
      const a=mix.first===6?"A":"B",b=mix.second===6?"A":"B";
      say(a+" + "+b+" = "+(a===b?a+"2":"AB"),17,1,19,mix.strong?"#eeb4ff":yellow);
      g.restore();
    } else if(gauge?.plate==="reagent" && mode!=="end") {
      // The two purple diamonds already count charges. Share the formula
      // caption slot, leaving the clock row for timed status effects only.
      const cx=side(i,434);
      badge(cx-51,y+6,102,35,ink,8,2,"#e194ff");
      say(gauge.label,cx,y+25,19,"#eeb4ff");
    }
  }
  function performanceClock(p,left){
    const fraction=clamp(left/5),gold=left<=1?"#ff6848":"#ffda61";
    const start=-Math.PI/2;
    g.save();
    g.translate(side(p.i,82),632);
    circle(0,0,60,ink,4);
    circle(0,0,51,"#30132e",10,"#633048");
    g.beginPath();
    g.arc(0,0,51,start,start+fraction*2*Math.PI);
    g.strokeStyle=gold;g.lineWidth=10;g.stroke();
    for(let i=0;i<5;i++){
      box(-1.5,-57,3,12,ink);
      g.rotate(Math.PI*2/5);
    }
    say("남은 시간",0,-19,15,"#ffeac2","center",0,0);
    say((Math.ceil(left*10-1e-7)/10).toFixed(1)+"초",0,10,35,paper,"center",3);
    badge(-53,43,106,28,"#6f152c",8,3,gold);
    say("대단원",0,58,19,gold);
    g.restore();
  }
  function ultimate(p,locked){
    const state=Battle.ultState(p);
    if(state==="show")return performanceClock(p,p.show?.left || 0);
    const {i,k}=p,x=side(i,82),y=632,ready=state==="ready",sealed=state==="sealed";
    const exhausted=p.meterEarned>=Battle.meterBudget;
    const c=ready?yellow:exhausted?"#a299b9":colors[i];
    g.save();g.translate(x,y);
    if(ready && !locked)Feedback.glow();
    if(ready)burst(0,0,67,66,yellow,14);
    circle(0,0,58,ink,5);
    // A full ring stays filled even while the stage suppresses its MAX glow.
    const full=p.meter>=100;
    circle(0,0,52,navy,full?8:7,full?c:"#494260");
    if(!full && p.meter>0){
      g.beginPath();g.arc(0,0,52,-Math.PI/2,-Math.PI/2+Math.PI*2*p.meter/100);
      g.strokeStyle=c;g.lineWidth=8;g.stroke();
    }
    g.translate(0,-12);glyph(p,2,c);g.translate(0,12);
    say(ready?"MAX":Math.floor(p.meter)+"%",0,23,27,ready?yellow:paper,"center",6);
    const name=Roster[k].pack.heritage?.eraUltimates?.[p.era] || Roster[k].ultimate;
    const label=sealed?"궁극기 봉인":exhausted?"충전 종료":name;
    badge(-53,43,106,28,ready?yellow:sealed?"#6f152c":ink,8,3,sealed?"#ffda61":ink);
    say(label,0,58,Math.min(19,95/label.length),ready?ink:sealed?"#ffda61":snow);
    if(showBinding(i))padKey(Pad.key("RT",i,"fight"),i?39:-39,-41,35);
    if(locked || sealed || exhausted)lockMark(i?-36:36,-32);
    else if(ready)spark(i?-36:36,-32,lowMotion.matches?10:11+2*Math.cos(world*5),snow);
    g.restore();
  }
  function hud(){
    const locked=mode==="fight" && Combat12.skillsLocked;
    for(const p of players){
      health(p);ultimate(p,locked);skill(p,0,locked);skill(p,1,locked);
      const gauge=Feedback.status(p);
      if(p.lab)reagentBar(p,gauge);
      Feedback.meter(p,gauge);
    }
    if(locked)skillLockCue();
    Feedback.playbill(locked);
    clock();
  }
  function pause(){
    if(globalThis.Tablet?.enabled){
      box(0,0,W,H,"#09051cb5");
      badge(299,122,682,511,ink,66,6);
      badge(401,85,478,88,yellow,27,5);
      say("일시정지",640,132,50,ink);
      tabletOption("계속하기",640,256,419,75,Pad.resume,true);
      tabletOption("과목 다시 선택",640,353,419,75,()=>change("cpu"));
      tabletOption(sound?"소리 켜짐":"소리 꺼짐",640,450,419,75,toggleSound);
      tabletOption("처음으로",640,547,419,75,()=>change("home"));
      return;
    }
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
  return {home,hud,overlay,backdrop,option,tabletOption,arrow,portrait,print,point,face,tool};
})();
