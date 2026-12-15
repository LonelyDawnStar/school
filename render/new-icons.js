// The same vector motifs are used in the HUD, the arena and the art room.
// Curves, including the five syllables, are independent of installed fonts.
const NewIcons=(()=>{
  "use strict";
  const dark="#110c28",white="#fffef5",green="#caff19",rose="#ff74ac",ice="#43fffb";
  const cache=new Map();
  function path(d,fill,width=0,line=dark) {
    if (!cache.has(d)) cache.set(d,new Path2D(d));
    const shape=cache.get(d);
    if (fill){g.fillStyle=fill;g.fill(shape);}
    if (width){g.strokeStyle=line;g.lineWidth=width;g.stroke(shape);}
  }
  const kana=[
    "M-21 -13 Q-6 -11 16 -17 M-6 -24 Q-13 2 -3 21 M10 -9 C7 4 -17 26 -21 15 C-26 -3 12 -12 20 1 Q28 16 7 22",
    "M-21 -17 Q-20 10 -10 16 Q-7 18 -2 5 M9 -14 Q20 -7 22 10",
    "M-8 -22 L8 -18 M-17 -5 C16 -17 24 -1 9 15 Q5 19 -6 23",
    "M-8 -23 L9 -20 M-17 -6 L13 -11 L-19 20 Q-2 0 3 10 Q5 22 21 17",
    "M-22 -10 Q-7 -10 3 -14 M-9 -23 L-9 14 C-9 28 -37 11 -12 3 C23 -12 27 20 5 18 M12 -19 Q21 -14 23 -9",
    "M-19 -1 C20 -21 28 11 -2 15"
  ];
  function letter(n,x,y,s,c=white){
    g.save();g.translate(x,y);g.scale(s,s);g.lineCap=g.lineJoin="round";
    path(kana[n],null,12,dark);path(kana[n],null,5.7,c);g.restore();
  }
  function sparkle(x,y,r,c=white) {
    g.save();g.translate(x,y);g.scale(r/10,r/10);
    path("M0 -13 L3 -3 11 0 3 3 0 13 -3 3 -11 0 -3 -3Z",c,1.4);
    g.restore();
  }
  function flower(x,y,s,a=0) {
    g.save();g.translate(x,y);g.scale(s,s);g.rotate(a);
    for(let i=0;i<5;i++){
      path("M0 3 Q-17 -15 -4 -26 L0 -20 4 -26 Q17 -15 0 3",i%2?rose:"#ffd4e9",2.4);
      g.rotate(Math.PI*.4);
    }
    circle(0,0,5,"#ffed69",2);
    g.restore();
  }
  function tennis(x,y,s,a=0) {
    g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);
    circle(0,0,14,green,3);
    path("M-13 0 Q0 4 2 13 M-2 -13 Q1 -2 13 0",null,3.6,white);
    g.restore();
  }
  function wing(s=1) {
    g.save();g.scale(s,s);
    path("M0 7 Q12 -26 46 -25 L32 -11 42 -13 Q39 -3 20 2 L30 3 Q21 15 7 13Z",white,2.8);
    path("M4 8 Q13 -16 35 -20 L15 -4 27 -8 16 1 23 1 8 11Z",green);
    g.restore();
  }
  function glyph(ctx,id,j,c) {
    g.save();g.lineJoin="round";g.lineCap="round";
    if (id==="english") {
      if (!j) {
        path("M-39 6 L-23 -1 -10 17 12 -15 20 -7 -7 30 -16 30Z",white,3);
        path("M-32 16 L-18 24 -27 24 M-6 5 L3 -21 7 -18",green);
        tennis(18,-11,1.09);sparkle(35,-24,6);
      } else if (j===1) {
        path("M-32 1 Q-26 -27 5 -20 L5 -30 34 -13 3 -2 4 -11 Q-21 -17 -32 1Z",white,3);
        path("M31 -2 Q27 24 -4 20 L-5 29 -34 13 -4 2 -4 10 Q20 16 31 -2Z",green,3);
        sparkle(0,0,7);
      } else {
        g.scale(.89,.89);wing();g.scale(-1,1);wing();tennis(0,3,1.2);
        sparkle(0,-19,8);
      }
    } else if (id==="japanese") {
      if (!j) {
        g.rotate(-.35);
        path("M-38 -5 L24 -4 42 0 24 5 -38 9Z",white,3);
        path("M-35 -1 L25 0 -35 5Z",rose); flower(22,-5,.66);
      } else if (j===1) {
        path("M-32 9 Q-33 -23 0 -25 Q30 -23 34 9 L24 4 13 9 -1 4 -13 9 -24 5Z","#9bcaff",3);
        path("M-13 7 Q-12 -16 0 -24 Q10 -14 13 6",white,2);
        letter(5,2,10,1.04,rose);sparkle(-31,-18,7);
      } else {
        path("M-37 8 Q-10 36 37 -27 Q28 13 -22 23Z",white,2.7);
        flower(-5,-6,.96,-.33);flower(23,9,.54,.44);sparkle(24,-21,6);
      }
    } else if (id==="informatics") {
      if(!j){
        path("M-32 2 A32 28 0 0 1 16 -25 L22 -32 30 -8 7 -9 12 -16 A21 20 0 0 0 -22 2Z",ice,2.6);
        path("M32 -1 A32 28 0 0 1 -16 25 L-22 32 -30 8 -7 9 -12 16 A21 20 0 0 0 22 -1Z",white,2.6);
        say("3",0,0,32,white,"center",4);
      }else if(j===1){
        path("M-36 14 L0 -2 36 14 0 31Z",ice,3);
        path("M-25 14 L0 4 25 14 0 24Z",dark);
        path("M-27 -10 L0 -29 27 -10 0 10Z",white,3);
        say("IF",0,-8,22,dark);
      }else{
        path("M-23 8 L-33 -27 33 -27 23 8Z","#21e5ff61",2,ice);
        path("M-35 19 L-21 8 21 8 35 19 15 26 -15 26Z",white,3);
        path("M-22 17 L-13 12 13 12 22 17 12 21 -12 21Z",ice,2);
        say("?",0,-6,43,white,"center",6);sparkle(23,-9,7);
      }
    }
    g.restore();
  }
  return {path,glyph,flower,tennis,letter,wing,sparkle};
})();
