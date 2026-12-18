// 교과대전 • v0.11 • Draw-only, seekable math FX. 1280 × 720 logical pixels, milliseconds.
(function(root) {
'use strict'
const PI=Math.PI,TAU=2*PI,{sin,cos,min,max,abs,pow}=Math
const ink='#141132',navy='#102b66',ice='#13eaff',blue='#235ce7',mint='#aaffff',
      paper='#fffdf4',plum='#3a174c',purple='#8d3bdf',pink='#ff499e',gold='#ffbf27',lemon='#fff395'
const sat=n=>min(1,max(0,n)),frac=n=>n-Math.floor(n),rand=n=>frac(sin(31*n+.2)*34809.821)
function ease(l,r,n){const t=sat((n-l)/(r-l));return t*t*(3-2*t)}
const fade=(t,start,end,tail)=>ease(start,end,t)*(1-ease(tail[0],tail[1],t))
function scope(g,x,y,d,opacity,callback){
  if(!(opacity>0))return
  g.save()
  try{
    g.translate(x,y);if(d<0)g.scale(-1,1);g.globalAlpha*=sat(opacity)
    g.lineJoin='round';g.lineCap='round'; callback()
  }finally{g.restore()}
}
function style(g,fill,stroke,width=1){
  if(fill){g.fillStyle=fill;g.fill('evenodd')}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
function path(g,p,closed=false){
  g.beginPath();g.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
  if(closed)g.closePath()
}
function poly(g,p,c,edge,w=1){path(g,p,true);style(g,c,edge,w)}
function line(g,p,c,w=1){path(g,p);style(g,null,c,w)}
function dot(g,x,y,r,c,s,w){
  if(r<=.025)return
  g.beginPath();g.arc(x,y,r,0,TAU);style(g,c,s,w)
}
function oval(g,x,y,rx,ry,angle,c,w,lo=0,hi=TAU){
  if(rx<=.01||ry<=.01)return
  g.beginPath();g.ellipse(x,y,rx,ry,angle,lo,hi);style(g,null,c,w)
}
function grad(g,x,y,X,Y,...colors){
  const a=g.createLinearGradient(x,y,X,Y);colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a
}
function halo(g,x,y,r,c){
  if(r<.1)return
  const v=g.createRadialGradient(x,y,0,x,y,r)
  v.addColorStop(0,paper);v.addColorStop(.26,c+'af');v.addColorStop(1,c+'00')
  g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2)
}
function star(g,x,y,r,c,angle=0,wide=.7,edge=null){
  if(r<.18)return
  g.save();g.translate(x,y);g.rotate(angle);g.scale(r*wide,r)
  poly(g,[0,-1,.18,-.2,1,0,.18,.16,0,1,-.18,.17,-1,0,-.17,-.19],c,edge,.10)
  g.restore()
}
function splinters(g,x,y,elapsed,size,n,c,seed=1,rot=0,spread=TAU){
  if(elapsed<0||elapsed>=1)return
  for(let i=0;i<n;i++){
    const u=sat(elapsed*1.17-.17*rand(seed+32*i)),a=rot+spread*(rand(33*seed+i)-.5),
      d=size*(.19+(1-(1-u)**2)*(.18+rand(13*i+seed))),len=size*(.16+rand(i*51+9)*.21)*(1-u)
    if(len<=.6)continue
    const c1=cos(a),s1=sin(a),b=x+d*c1,h=y+d*s1+u*u*size*.18
    if(i%3===2)star(g,b,h,min(9,len*.32),i%2?paper:c,a+u*1.5)
    else {
      const w=.13*len
      poly(g,[b,h,b-len*c1-s1*w,h-len*s1+c1*w,b-len*c1*.7+s1*w,h-len*s1*.7-c1*w],i%3?c:paper)
    }
  }
}
function at(entry,t){
  if(entry.repeat==='loop')t%=entry.ms
  const e=entry.edges
  if(!e)return min(entry.count-1,Math.floor(t*entry.count/entry.ms))
  let lo=0,hi=entry.count
  while(lo+1<hi){let m=(lo+hi)>>1;if(t<e[m])hi=m;else lo=m}
  return lo
}
function hand(entry,ms,scale=.88){
  const n=at(entry,ms),f=entry.frames?.[n]
  if(!f?.grip)return null
  return {x:scale*(f.grip[0]-192),y:scale*(f.grip[1]-368),angle:f.rotationRad??0,penLength:f.penLength>0?f.penLength*scale:undefined,n}
}
// Rulers always pivot around the actual cel's palm. The existing attack system owns reach.
function drawRuler(g,x,y,dir,angle,L,triangle=false,phase=0){
  if(!(L>4))return
  scope(g,x,y,dir,1,()=>{
    g.rotate(angle)
    const h=triangle?min(78,.39*L):10
    const fill=grad(g,0,-h,0,h,'#fffff4',lemon,'#ffcc65ee','#ffeeb3',gold)
    const ring=grad(g,0,0,L,0,'#994313',gold,paper,gold,'#d97317')
    if(triangle){
      path(g,[-3,-5,L,-h,L,h,-3,5],true)
      if(L>54){g.moveTo(.35*L,0);g.lineTo(L-17,-.55*h);g.lineTo(L-17,.55*h);g.closePath()}
      style(g,fill,plum,3)
      line(g,[3,-4,L-3,-h+4,L-3,h-4,3,4],ring,4)
      line(g,[2,-6,L-3,-h+2,L-3,h-2],paper,2)
    }else{
      poly(g,[-8,-6,-4,-10,L-6,-10,L,-5,L,6,L-5,10,-3,10,-8,7],fill,plum,3.2)
      line(g,[-5,-8,L-6,-8,L-2,-4],paper,2.7)
      line(g,[0,8,L-6,8],ring,3.2)
      line(g,[0,4,L-6,4],paper,1.2)
    }
    const count=Math.max(3,Math.round((L-25)/7.3))
    for(let i=0;i<=count;i++){
      const v=i/count,X=8+v*(L-27),y0=triangle?-5-(h-5)*X/L:-9
      line(g,[X,y0+1,X+(triangle?2:0),y0+(i%5===0?11:i%2?6:8)],i%5?plum:purple,i%5?1.25:2.15)
    }
    const mark=triangle?9:6
    star(g,L-10,0,mark,plum,.12,.9);star(g,L-10,0,mark*.50,paper,.12,.9)
    const X=L*sat((phase-.12)/.67)
    star(g,X,triangle?-5-(h-5)*X/L:-8,8+4*sin(PI*phase),paper,.23,1.3)
  })
}
function measure(g,m,entry,ms,chain,duration,o){
  const active=o.active??entry.events?.find(e=>e.tag==='active')?.ms??[0,100,128,180][chain],appear=ease(0,active*.84,ms),recoil=ease(active+46,duration,ms)
  const longitudinal=(o.reach??[0,265,279,305][chain])-m.x
  const L=max(17,min(o.maxLength??270,longitudinal/max(.78,cos(m.angle))))*(.36+.64*appear-.64*recoil)
  const t=(ms-active+27)/185
  scope(g,m.x,m.y,1,fade(ms,-1,47,[duration-73,duration]),()=>{
    if(t>=0&&t<=1){
      g.save();g.rotate(m.angle)
      for(let i=0;i<6;i++){
        const dy=(i%2?1:-1)*(13+8*Math.floor(i/2)+t*18),d=L*(.80+rand(i+61)*.24)
        poly(g,[d,dy,d*.23,dy+2,d*.7,dy+4*(1-t)],i%2?paper:gold)
      }
      halo(g,L,0,30*(1-t),gold)
      splinters(g,L,0,t,54,12,gold,54,0,3.7)
      g.restore()
    }
    drawRuler(g,0,0,1,m.angle,L,chain===3,ms/duration)
  })
}
// A broad nib, a returning hairline and an uppercut have different paths.
function nib(g,chain,age,tip){
  // The first stroke is almost horizontal. The return starts high. The third rises.
  const u=sat(age),w=chain===3?37:chain===1?18:27,reverse=chain===3
  const cx=chain===3?116:104,cy=chain===3?-139:chain===1?-165:-159,
        rx=chain===3?136:142,ry=chain===3?147:chain===1?39:104,
        start=reverse?1.23:-2.16,end=reverse?-1.71:1.42
  const a=start+(end-start)*ease(.29,1,u)*.87,b=start+(end-start)*(.32+.68*ease(0,.71,u))
  const ray=(l,r)=>[cx+cos(l)*(rx+r),cy+sin(l)*(ry+r)]
  const ribbon=(offset,width,color,outline=null,shrink=0)=>{
    const outer=[],inner=[]
    for(let j=0;j<=28;j++){
      const t=j/28,angle=a+(b-a)*(shrink+t*(1-shrink*2)),d=width*pow(sin(PI*t),.64)
      outer.push(...ray(angle,offset+d*.44));inner.unshift(...ray(angle,offset-d*.56))
    }
    poly(g,outer.concat(inner),color,outline,1.8)
  }
  ribbon(-7,w*1.33,'#146be599')
  ribbon(0,w,grad(g,cx,cy-ry,cx+rx,cy+ry,navy,blue,ice,mint,ice),navy)
  ribbon(4,w*.34,paper,null,.03)
  ribbon(20,w*.12,ice,navy,.09)
  ribbon(-18,4,blue,null,.16)
  for(let j=1;j<17;j++){
    const t=j/17,angle=a+(b-a)*t
    line(g,[...ray(angle,7),...ray(angle,j%4===0?17:11)],j%4===0?lemon:paper,1.6)
  }
  const [x,y]=ray(b,0)
  if(tip){
    scope(g,0,0,1,1-ease(.36,.68,u),()=>{
      const [hx,hy]=ray(a+(b-a)*.78,-5)
      const pts=[tip.x,tip.y,hx,hy]
      line(g,pts,ice,6);line(g,pts,paper,2.5)
      halo(g,tip.x,tip.y,24,ice);star(g,tip.x,tip.y,13,paper,u)
    })
  }
  halo(g,x,y,29,ice);star(g,x,y,23,paper,.18)
  splinters(g,x,y,u,60,11,ice,22,b+1.3,3.1)
}
function arcTrail(g,ms,m,o){
  const t=ms/(o.duration??780),X=o.distance??420,Y=o.height??228,head=ease(.01,.26,t),dist=min(t,.56)
  const curve=[],underside=[],goldEdge=[]
  for(let j=0;j<=32;j++){
    const u=j/32,s=t-u*dist,x=-X*u*dist,y=-116+4*Y*(t*(1-t)-s*(1-s)),
      w=(7+13*sin(u*PI))*(1-u)
    curve.push(x,y);underside.unshift(x,y+w);goldEdge.push(x,y-6)
    if(j%4===2)star(g,x,y-1,6*(1-u),paper,t)
  }
  if(head>0){
    poly(g,curve.concat(underside),grad(g,0,0,-X*.56,0,ice,'#46edffef','#027cd1a0','#1144e500'),navy,1.4)
    line(g,curve,paper,3);line(g,goldEdge,gold,1)
  }
  if(m){halo(g,m.x,m.y,44,ice);star(g,m.x,m.y,21+sin(t*TAU)*6,paper,.42)}
  if(t>.16&&t<.95)scope(g,0,0,1,fade(t,.16,.24,[.84,.95]),()=>{
    // Scale the free slash to the contact boundary. The glow stays on the pen.
    const sx=o.slashScale??(o.reach??155)/246,sy=o.slashScale??1
    g.translate(0,-159*(1-sy));g.scale(sx,sy)
    nib(g,2,(t-.16)/.79)
  })
}
function tangency(g,ms,m,o){
  const t=ms/(o.dashMs??220),angle=Math.atan2(o.vy??0,o.speed??1200),u=ms/430
  scope(g,m?.x??69,m?.y??-133,1,1-ease(223,379,ms),()=>{
    g.rotate(angle)
    const tip=m?.x??69,end=max(0,(o.reach??155)-tip)
    const L=tip+(o.distance??264)*sat(t)
    for(let i=0;i<12;i++){
      let x=frac(rand(i)+u*2)*L,y=(rand(i+71)-.5)*171,z=min(L-x,rand(i+64)*L*.58)
      poly(g,[-x,y,-x-z,y+2,-x-.12*z,y+3+i%4],i%3===0?navy:i%3===1?ice:paper)
    }
    poly(g,[-L,0,-29,-9,end,0,-44,10],ice,navy,2)
    poly(g,[-L,0,-6,-4,end,0,-14,3],paper)
    g.translate(end-76,0)
    for(let j=0;j<3;j++){
      const a=-.3+.2*j,dx=42-j*25
      oval(g,dx,0,10+6*j,57+j*15,a,j===1?ice:paper,4-j,-1.88,1.84)
    }
    star(g,66,0,26,paper,.4);halo(g,46,0,44,ice)
  })
}
// A scatter point is drawn at its current simulation position. No velocity is integrated here.
function point(g,x,y,dir,age,n=0,opts={}){
  if(age<0)return
  const release=1-ease(0,opts.alignMs??90,age)
  scope(g,x+release*(opts.offsetX??0),y+release*(opts.offsetY??0),dir,1,()=>{
    const expire=opts.expire??0,phase=age*.01+n*.8
    const r=(opts.radius??15)*(1-.65*expire),l=12+86*ease(0,90,age)*(1-expire)
    g.rotate(opts.angle||0)
    if(expire>0){
      oval(g,0,0,8+17*expire,11+23*expire,-.35,gold,3*(1-expire))
      splinters(g,0,0,expire,38,9,pink,581+n)
    }
    const body=grad(g,-l,0,0,0,'#a400ff00','#862be8d9',pink,paper)
    poly(g,[-l,0,-6,-11,7,0,-5,11],body)
    line(g,[-.69*l,-9,-.06*l,-14],gold,2.3)
    line(g,[-.86*l,10,-.11*l,6],paper,2.7)
    halo(g,0,0,35,pink);dot(g,0,0,r,plum,paper,2)
    dot(g,0,0,r*.79,grad(g,0,-r,0,r,paper,gold,pink))
    star(g,0,0,r*.72,paper,phase,.84)
    oval(g,0,0,r+5,r+5,0,gold,2.6,phase,phase+PI*.8)
    star(g,r*.66,-r*.76,6,paper,-phase)
  })
}
function scatter(g,a,ms,scale,o){
  const shots=o.shots??[150,245,338]
  shots.forEach((start,n)=>{
    let age=ms-start;if(age<0)return
    const p=hand(a,start,scale)
    if(!p)return
    if(age<105){
      const z=age/105
      scope(g,p.x,p.y,1,1-z,()=>{
        oval(g,0,0,10+z*27,12+z*34,-.35,gold,4)
        splinters(g,0,0,z,76,16,pink,581)
        halo(g,0,0,39,pink)
      })
    }
    if(o.world!==false){
      const fadeOut=o.previewFade??57
      scope(g,0,0,1,1-ease(a.ms-fadeOut,a.ms,ms),()=>point(g,p.x+age*(o.speed??990)/1000,p.y,1,age,n,o))
    }
  })
}
// Extruded glass columns keep each active edge parallel to the real field.
function prism(g,x,w,height,u,index,warm=false){
  if(height<1||w<4)return
  const y=-height,l=x-w*.5,r=x+w*.5,k=min(13,w*.14,height*.38),
    rim=warm?gold:pink,highlight=warm?lemon:'#ffb2dd'
  poly(g,[l,0,l,y+k,l+k,y,r-k,y,r,y+k,r,0],
    grad(g,0,y,0,2,warm?'#ffb931ea':'#ff63a7ed','#c83eeea5','#7038ba6f','#21135ab2'),plum,3.5)
  poly(g,[r-k,y,r,y+k,r,0,r-k,0],warm?'#fc8b24b8':'#7527b5a8')
  poly(g,[l,y+k,l+k,y,r-k,y,r,y+k],highlight)
  line(g,[l+2,0,l+2,y+k,l+k,y+1,r-k,y+1,r-2,y+k,r-2,-1],rim,3)
  line(g,[l+k*.53,-3,l+k*.53,y+k+2,l+k,y+3,r-k-1,y+3],paper,2.4)
  if(height>34){
    const c=frac(u*1.6+.19*index)
    path(g,[l,y+k,l+k,y,r-k,y,r,y+k,r,0,l,0],true)
    g.save();g.clip()
    for(let i=0;i<3;i++){
      const v=frac(c+i*.11),h=-height*v
      poly(g,[l,h,l,h-3-(i===2?14:0),r,h-w*.64-4-(i===2?14:0),r,h-w*.64],'#ffffff55')
    }
    for(let i=0;i<6;i++){
      let h=y+20+i*9
      for(let j=0;j<Math.floor((w-20)/9);j++)dot(g,l+13+j*9+i%2*4,h,1.9-i*.26,'#fdf8ff60')
    }
    g.restore()
    for(let i=0;i<3;i++)star(g,x+(i-1)*w*.34,y+5,5+3*cos(19*u+i),paper,.25)
  }
  line(g,[l,0,r,0],plum,6)
  line(g,[l,0,r,0],rim,2.7)
}
function histogram(g,x,y,dir,ms,o={}){
  const t0=o.rise??90,t1=o.active??170,t2=o.end??320,dur=o.duration??530
  const bars=o.bars??[{x:115,width:83,height:145},{x:201,width:83,height:263},{x:287,width:83,height:192}]
  scope(g,x,y,dir,fade(ms,-1,43,[t2+33,dur]),()=>{
    bars.forEach((b,i)=>{
      const r=b.width*.49,
        p=ease(t0,t1,ms)*(1-ease(t2,dur,ms)),
        h=b.height*p,burst=(ms-t1)/244
      if(ms<t1){
        const a=1-ease(t0,t1,ms)
        oval(g,b.x,0,r,10*a,0,plum,6)
        oval(g,b.x,0,r,10*a,0,gold,3.3)
        line(g,[b.x-r+3,0,b.x+r-3,0],paper,2)
        for(let j=0;j<3;j++){
          const v=frac(.31*j+ms/230+.31*i)
          star(g,b.x+r*.75*(j-1),-v*62,8*(1-v),gold,.5)
        }
      }
      prism(g,b.x,b.width-3,h,ms/dur,i,i===1)
      if(ms>=t0&&ms<t2){
        halo(g,b.x,-h,23+12*sin(p*PI),gold)
        star(g,b.x,-h,11+12*sin(p*PI),paper,.27,1.24)
        splinters(g,b.x,-h,burst,85,14,pink,i+17,-PI/2,2.68)
      }
    })
  })
}
// Five slots are centered at x, matching drawColumnLabels. Their real values come from the game.
function dice(g,x,y,rad,angle,face){
  if(rad<1)return
  scope(g,x,y,1,1,()=>{
    g.rotate(angle);g.scale(rad,rad)
    poly(g,[-1,-.72,-.61,-1,1,-1,1,.65,.65,1,-1,1],gold,plum,.15)
    line(g,[-.73,-.74,-.58,-.96,.92,-.96,.68,-.7],paper,.09)
    poly(g,[-1,-.72,.72,-.72,.72,1,-1,1],grad(g,0,-.9,0,1,paper,lemon,'#ff9f48'),plum,.11)
    const pips=[[-.43,-.41],[.43,.41],[.43,-.41],[-.43,.41],[-.43,0],[.43,0]]
    if(face%2)dot(g,-.14,.14,.17,plum)
    for(let i=0;i<face-face%2;i++)dot(g,pips[i][0]-.14,pips[i][1]+.14,.149,plum)
  })
}
function distribution(g,x,y,ms,o={}){
  const W=o.width??150,D=o.resolve??400,dur=o.duration??880,u=ms/dur,
    tops=o.heights??[68,246,368,246,68],a=ease(0,D*.56,ms),
    burst=(ms-D)/319,p=ease(D*.82,D,ms)*(1-ease(D+(dur-D)*.43,dur,ms))
  scope(g,x,y,1,fade(ms,-1,58,[D+(dur-D)*.38,dur]),()=>{
    if(ms<D+130){
      scope(g,0,0,1,1-ease(D,D+130,ms),()=>{
        const arch=[]
        for(let j=0;j<=60;j++){
          const z=j/12-2.5
          arch.push(z*W,-46-a*(35+tops[2]*Math.exp(-z*z*.5)))
        }
        line(g,arch,plum,5);line(g,arch,gold,3)
        for(let i=0;i<5;i++){
          let cx=(i-2)*W,cy=-46-a*(35+tops[2]*Math.exp(-((i-2)**2)*.5))
          line(g,[cx,cy,cx,-45],paper,1.3)
          star(g,cx,cy,21,gold,.07,.7,plum);star(g,cx,cy,13,paper)
          line(g,[cx-W*.48,-1,cx+W*.48,-1],plum,8)
          line(g,[cx-W*.48,-1,cx+W*.48,-1],i===2?gold:pink,4)
        }
      })
    }
    for(let i=0;i<5;i++){
      const cx=W*(i-2),h=tops[i]*p
      prism(g,cx,W-5,h,u,i,i===2)
      if(ms<D+44){
        const z=ease(20,D,ms),cy=-(76+tops[i]*.68)*(1-z)-148*sin(z*PI)-60
        dice(g,cx,cy,(i===2?26:19)*(1-ease(D-40,D+44,ms)),z*4.84+.54*i,[1,4,6,4,1][i])
      }
      if(ms>=D){
        halo(g,cx,-h,(i===2?87:47)*(1-sat(burst)),i===2?gold:pink)
        splinters(g,cx,-h,burst,139,19,i===2?gold:pink,i*7+18,-PI/2,3.6)
        star(g,cx,-h,(i===2?47:23)*(1-sat(burst)),paper,.12,1.3)
      }
    }
  })
}
// Definite integral. Fill, ticks, tangent and midpoint rectangles share the exact same parabola.
function integral(g,x,y,dir,ms,o={}){
  const W=o.width??680,H=o.height??420,dur=o.duration??680,
    u=ms/dur,p=ease(0,.32,u),Y=t=>-4*H*t*(1-t)*p,
    graph=[],ribbon=[],stripe=[],n=26
  scope(g,x,y,dir,fade(u,-.02,.08,[.68,1]),()=>{
    for(let i=0;i<=80;i++){
      const t=i/80,h=Y(t)
      graph.push(t*W,h);ribbon.push(t*W,h+14*sin(t*PI));stripe.push(t*W,h-11*sin(t*PI))
    }
    path(g,graph,true)
    style(g,grad(g,0,-H*p-1,0,0,'#28ecffcb','#2a95ff77','#153ec862','#172fa39c'))
    g.save();g.clip()
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,w=W/n,l=w*i,h=Y(t),z=frac(t-.86*u)
      poly(g,[l,0,l,h,l+w,h,l+w,0],i%2?'#16dcfb38':'#003de825')
      line(g,[l,0,l,h,l+w,h],i%5?'#adffff9d':paper,i%5?1.3:2)
      if(z<.17)poly(g,[l,0,l,h,l+w,h,l+w,0],`rgba(154,255,255,${.47*(1-z/.17)})`)
    }
    for(let i=1;i<8;i++)line(g,[0,-H*i/8,W,-H*i/8],'#e6ffff58',1.35)
    for(let i=0;i<26;i++){
      const t=rand(i+130),h=Y(t)*frac(rand(i+82)+u)
      star(g,t*W,h,2+7*rand(18*i+3),i%3?paper:gold,u)
    }
    line(g,ribbon,ice,4.2);line(g,ribbon,paper,1.8)
    g.restore()
    line(g,stripe,gold,1.8)
    line(g,graph,navy,10);line(g,graph,ice,7.2);line(g,graph,paper,3.5)
    line(g,[0,0,W,0],navy,8);line(g,[0,0,W,0],ice,4);line(g,[0,0,W,0],paper,1.6)
    for(let j=1;j<20;j++){
      const t=j/20,m=j%5===0,X=W*t
      line(g,[X,0,X,m?-15:-8],m?gold:paper,m?3:1.8)
      dot(g,X,Y(t),m?6.1:2.5,m?gold:paper,navy,1.3)
      if(m)star(g,X,Y(t),j===10?22:11,paper,.15)
    }
    const t=sat(u/.75),cx=t*W,cy=Y(t)
    scope(g,cx,cy,1,1-ease(.71,.83,u),()=>{
      g.rotate(Math.atan2(4*H*p*(2*t-1),W));halo(g,0,0,66,ice)
      star(g,0,0,27,lemon,.09,3);star(g,0,0,26,paper,0,2.68)
      splinters(g,0,0,.3,76,17,ice,422,PI,1.58)
    })
  })
}
// Contact is emitted only by the host when it receives its own hit or block event.
function contact(g,x,y,dir,ms,kind='hit1',o={}){
  const guard=kind==='block',lime=o.character==='statistics'?pink:ice,
    dur=o.duration??({hit1:170,hit2:200,hit3:280,block:250}[kind]??190),
    t=ms/dur,a=1-(1-t)**3,r=(o.radius??(kind==='hit3'?91:kind==='hit2'?75:60))
  if(t<0||t>=1)return
  scope(g,x,y,dir,1-ease(.48,1,t),()=>{
    if(guard){
      const w=r*.56*(.73+.34*a),h=r*1.34*(.77+.33*a)
      poly(g,[0,-h,w,-.5*h,w,.5*h,0,h,-w,.5*h,-w,-.5*h],lime+'66',navy,5)
      line(g,[w,.5*h,0,h,-w,.5*h,-w,-.5*h,0,-h,w,-.5*h],paper,3)
      oval(g,0,0,w*.78,h*.81,.04,lime,3)
      splinters(g,-w*.83,0,t,108,16,lime,322,PI,3.2)
    }else{
      const burst=[]
      for(let i=0;i<24;i++){
        const k=i*PI/12+.2*t,z=i%2?.27:.68+.58*rand(i+122),L=r*z*(.65+.48*a)*(1-.59*t)
        burst.push(L*cos(k),L*sin(k))
      }
      poly(g,burst,lime,ink,3.5)
      poly(g,burst.map(z=>z*.73),lemon)
      star(g,0,0,r*(1.18-t),paper,-.34,1.73)
      splinters(g,0,0,t,1.95*r,39,lime,31)
    }
    halo(g,0,0,47*(1-t),guard?lime:gold)
  })
}
function dust(g,x,y,dir,ms,color,land=false,o={}){
  const t=ms/(o.duration??260)
  if(t<0||t>=1)return
  scope(g,x,y,dir,1-ease(.49,1,t),()=>{
    const a=1-(1-t)**3
    for(let i=0;i<(land?2:1);i++){
      scope(g,0,0,i?-1:1,1,()=>{
        const L=(o.length??(land?127:193))*a
        poly(g,[26,1,-L,-1,-L*.68,-5,-L*.93,-22*(1-t),-L*.56,-9,-L*.68,-32*(1-t),-L*.37,-8],paper,navy,1.65)
        poly(g,[13,0,-L,-1,-L*.68,-2,-L*.62,-7,-L*.54,-3,-L*.53,-12*(1-t),-L*.3,-5],color)
        splinters(g,-L*.24,-1,t,93,11,color,i*40+23,PI+.46,.72)
      })
    }
    if(land)oval(g,0,0,162*a,21*a,0,paper,3*(1-t))
  })
}
function flee(g,ms,back,c,o){
  const t=sat(ms/150)
  scope(g,0,0,back?-1:1,fade(t,0,.18,[.65,1]),()=>{
    for(let j=0;j<11;j++){
      const x=-23-rand(73*j+1)*101,y=-42-rand(j+99)*165,
        L=(o.length??241)*(.29+.64*rand(31*j+3))*(.5+t)
      poly(g,[x,y,x-L,y+9,x-40,y+5+(j%3)],j%3?c:paper,navy,.9)
    }
  })
}
// Actor FX. Pass {world:false} in play. Auto trajectories exist only to make offline previews useful.
function draw(g,id,action,ms,x,y,dir,entry,layer='front',o={}){
  const stats=id==='statistics',front=layer==='front'
  if((!stats&&id!=='calculus')||(!front&&layer!=='back')||!entry||!(ms>=0))return false
  const chain=/^normal[123]$/.test(action)?Number(action.slice(-1)):0,
    c=stats?pink:ice,phase=ms/entry.ms,m=hand(entry,ms,.88),
    world=o.world!==false,sc=(o.scale??.88)/.88,move=o.duration??entry.ms,
    tip=m&&!stats?{x:m.x+(o.penLength??m.penLength??40.48)*cos(m.angle),y:m.y+(o.penLength??m.penLength??40.48)*sin(m.angle)}:m
  scope(g,x,y,dir,1,()=>{
    g.scale(sc,sc)
    if(chain&&ms<move){
      const active=o.active??entry.events?.find(e=>e.tag==='active')?.ms??[0,100,128,180][chain]
      if(stats){
        if(m&&!front)measure(g,m,entry,ms,chain,move,o)
      }else if(front){
        const t=(ms-active+61)/min(248,move-active+61)
        scope(g,0,0,1,fade(t,0,.15,[.66,1]),()=>{
          const stretch=o.reach?o.reach/(chain===3?252:246):1
          g.scale(stretch,1)
          nib(g,chain,t,tip&&{x:tip.x/stretch,y:tip.y})
        })
      }
    }else if(action==='skill1'){
      if(stats&&front&&ms<move)scatter(g,entry,ms,.88,o)
      if(!stats&&!front)scope(g,0,0,1,fade(phase,0,.12,[.79,1]),()=>arcTrail(g,ms,tip,o))
    }else if(action==='skill2'){
      if(stats&&!front&&world)histogram(g,0,0,1,ms,o)
      if(!stats&&!front)scope(g,0,0,1,ease(0,33,ms),()=>tangency(g,ms,tip,o))
    }else if(action==='ultimate'&&!front&&world){
      if(stats)distribution(g,o.center??375,0,ms,o)
      else integral(g,0,0,1,ms,o)
    }else if(!front&&(action==='dashForward'||action==='dashBack')){
      const back=action==='dashBack'
      flee(g,ms,back,c,o)
      if(o.dust!==false)dust(g,0,0,back?-1:1,ms,c,false,o)
    }else if(!front&&action==='jump'&&o.dust!==false){
      const landing=entry.edges?.[entry.landingIndex]??1018
      dust(g,0,0,1,ms-landing,c,true,o)
    }
    if(front&&tip&&phase<1&&['ultimate','skill2'].includes(action)){
      // Contract the glow with the foreshortened pen as it passes the chest.
      // Keep the hand, ring and face readable even in the enlarged gallery.
      const spread=!stats && action==='ultimate'
        ? min(1,(m.penLength??40)/40,max(.24,abs(tip.x)/52)) : 1
      const gain=spread*fade(phase,0,.23,[.52,.97])
      halo(g,tip.x,tip.y,35*gain,stats?gold:c)
      star(g,tip.x,tip.y,20*gain,paper,phase*PI,1.21)
    }
  })
  return true
}
root.FlowFX=Object.freeze({draw,drawRuler,hand,point,integral,histogram,distribution,contact,dust})
})(globalThis)
