// 0=skill1, 1=skill2, 2=ultimate. Origin is the center of the existing skill slot.
(function(root){
function glyph(g,id,j,c){
  const lit=id==='literature';
  if((!lit&&id!=='speech-language')||![0,1,2].includes(j))return false;
  const ink='#0c0922',w='#fffefa',gold='#ffd52b',a=c||(lit?'#23e6ff':'#ff5263');
  const path=(d,col,edge=0,line=ink)=>{let p=new Path2D(d);if(col){g.fillStyle=col;g.fill(p)}if(edge){g.lineWidth=edge;g.strokeStyle=line;g.stroke(p)}};
  const dot=(x,y,r,fill,edge=0,col=ink)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(fill){g.fillStyle=fill;g.fill()}if(edge){g.lineWidth=edge;g.strokeStyle=col;g.stroke()}};
  function star(x,y,s){g.save();g.translate(x,y);g.scale(s,s);path('M0 -9L2 -2L8 0L2 2L0 9L-2 2L-8 0L-2 -2Z',gold,1.4);g.restore()}
  g.save();g.lineJoin='round';g.lineCap='round';
  if(lit&&j===0){
    path('M-37 11 Q-18 -24 13 -20 L11 -28 L38 -14 L13 -1 L14 -10 Q-10 -15 -37 11Z',w,2.8);
    path('M36 -6 Q18 25 -13 20 L-13 28 L-38 15 L-11 2 L-13 10 Q11 15 36 -6Z',a,2.8);
    path('M-28 -9 Q-18 -21 -6 -23',null,3,a);star(1,0,.87);star(30,14,.7);
  }else if(lit&&j===1){
    path('M-15 26 L-36 -2 L-16 -27 L-16 -15 L19 -18 L19 -8 L-16 -4Z',a,2);
    path('M-11 23 L-6 11 L-1 14 L9 -23 L15 -15 L26 -30 L29 -3 L37 -5 L24 23Z',w,3);
    path('M2 21 Q14 13 19 -7 L20 7 L26 6 L19 21Z',a);star(34,-17,.58)
  }else if(lit){
    g.scale(.86,.86);
    path('M-22 5 Q-7 -17 26 -17 Q43 -18 39 -5 Q37 5 20 11 L3 13 L-3 20 L-5 11 L-24 12 Q-28 18 -39 19 L-33 8 L-41 -1 Q-27 -5 -22 5Z',w,3);
    path('M-25 8 Q1 -13 35 -13 Q27 1 7 1 L-2 6 L-12 5Z',a);
    path('M8 5 Q-1 24 -16 23 Q-7 12 -6 6',w,2.7);dot(26,-4,2.5,ink);
    path('M-38 27 Q-25 23 -18 26 Q-7 32 11 20 Q23 16 35 18',null,3,a);
    star(-14,-13,1.05);star(-29,-9,.48)
  }else if(j===0){
    g.save();g.translate(-10,0);g.rotate(.46);
    path('M-9 -6 L8 -6 L5 28 L-6 28Z',w,3);path('M-9 4H8V10H-9Z',a,1.8);
    dot(0,-12,15,w,3);path('M-13 -12H13',null,3,ink);g.restore();
    path('M36 -13 L20 1 L34 15 L23 15 L8 2 L24 -13 Z',a,2.5);star(29,-19,.76)
  }else if(j===1){
    path('M-36 -10 L13 -16 L8 17 L-4 18 L-23 28 L-20 19 L-36 20Z',a,3);
    path('M-17 -19 L35 -25 L31 10 L22 10 L26 22 L10 12 L-21 15Z',w,3);
    path('M2 -14 L14 -15 L9 0 L3 0Z',ink);dot(5,6,3.3,ink);star(-28,-19,.96)
  }else{
    g.rotate(-.16);g.scale(1,.83);
    dot(0,0,30,ink,4,a);dot(0,0,23,w,2.5,w);dot(0,0,17,a,3,ink);dot(0,0,11,ink);
    star(22,-21,1.12);star(-28,13,.69)
  }
  g.restore();return true
}
root.DuoIcons=Object.freeze({glyph});
})(globalThis);
