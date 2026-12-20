// bathNB — small cosy bathroom in Thomas & Lena's flat (Nachbar Teil 2: shaving scene "Neuer Thomas"; reusable in Teil 1/3).
//  layer 0: back wall — white/mint tiles up to 1080, warm cream wall above, small frosted window top-right (sky colour follows
//           daylight; at night use bathLights), tiled border with a coloured stripe, little shelf with plants + toothbrush cup.
//  layer 1: tiled floor in perspective, pedestal sink + vanity cabinet (SINK) with a big MIRROR above (the mirror shows the room:
//           blurred tiles + lamp glow, never a face), lamp bar over the mirror, towel rail with a red towel (TOWEL), bathtub with a
//           striped shower curtain on the left, washing machine + laundry basket on the right (no toilet: the mat area stays free), shaving foam can + razor + cup on the
//           sink (CAN), round bath MAT in front of the washing machine (Wurst sits there: h ≈ 180 at s 1).
//  layer 2: blurred door frame edge right + towel hook left (only visible at Z < 1).
// Thomas stands in front of the sink/mirror at SPOT (his head covers the lower mirror; feet on FLOOR). Wurst on MAT.
// Camera: Z .82–1.9. At Z .82 use fx 1150..1450, fy 760..860 (wall/floor filled −300..LW+300). Close-up: Z 1.6, fx SPOT.x, fy 900.
// Day/night: lookBg(c,'inside') (bathroom light on) — for 'evening'/'night' call bathLights(c,v,n) after the characters (mirror lamp glow
// + dark window). Characters 640 px at FLOOR 1430.
import {registerLoc,LW,LH,light} from '../../epMIL/kit'
export const FLOOR=1430
export const SINK={x:1220,top:1060,w:420}, MIRROR={x:1010,y:430,w:420,h:520}, LAMPBAR=[1220,400]
export const SPOT={x:1220,y:1430}, MAT={x:1880,y:1400}, CAN=[1400,1040], TOWEL={x:700,y:760}, WINDOW={x:1980,y:300,w:300,h:330}
const INK='#211424'
registerLoc('bathNB',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-320,-320,LW+640,LH+640,'#f6ead2',0)
  // wallpaper stripes (cream) above the tiles
  for(let x=-300;x<LW+300;x+=80)r(x,-320,36,1400,'#f1e0c2',0)
  r(-320,-320,LW+640,120,'#efe4d0',0);line('#d8c8a8',6,-320,-200,LW+320,-200)
  // tiles
  r(-320,640,LW+640,900,'#e8f4f0',0)
  for(let y=640;y<1520;y+=70)line('#c6ddd6',4,-320,y,LW+320,y)
  for(let y=640,k=0;y<1520;y+=70,k++)for(let x=-320+(k%2)*35;x<LW+320;x+=70)line('#c6ddd6',3,x,y,x,y+70)
  r(-320,628,LW+640,28,'#4fb0b8',5);r(-320,860,LW+640,16,'#ffb05a',0)
  // window (frosted, with sky)
  const Wn=WINDOW;r(Wn.x-18,Wn.y-18,Wn.w+36,Wn.h+36,'#fdfaf2',6,6);r(Wn.x,Wn.y,Wn.w,Wn.h,grad(0,Wn.y,0,Wn.y+Wn.h,'#9fd0f2','#d8eefc','#fff2d8'),5,4)
  c.save();c.globalAlpha=.35;for(let k=0;k<10;k++)o(Wn.x+30+((k*67)%Wn.w),Wn.y+30+((k*41)%Wn.h),40,30,'#ffffff',0);c.restore()
  line(INK,6,Wn.x+Wn.w/2,Wn.y,Wn.x+Wn.w/2,Wn.y+Wn.h);line(INK,6,Wn.x,Wn.y+Wn.h*.45,Wn.x+Wn.w,Wn.y+Wn.h*.45)
  r(Wn.x-30,Wn.y+Wn.h+14,Wn.w+60,22,'#fdfaf2',5,6)
  for(const [x,col] of [[Wn.x+40,'#5aa55a'],[Wn.x+Wn.w-50,'#7ac25a']]){r(x-22,Wn.y+Wn.h-30,44,44,'#d8743a',4,6);o(x,Wn.y+Wn.h-48,30,24,col,4)}
  // shelf with things (left of mirror)
  r(260,560,340,18,'#b07a4a',5,4);r(300,480,60,80,'#ffffff',4,8);r(310,460,8,30,'#4fb0e8',3);r(330,455,8,36,'#ff6f8a',3)
  r(400,500,50,60,'#9fd8c8',4,10);o(520,530,34,30,'#5aa55a',4);r(495,530,50,30,'#e8a060',4,4)
  // little framed picture (duck)
  r(1720,420,160,130,'#fffaf0',6,4);o(1800,500,40,26,'#ffd84a',4);o(1830,470,18,16,'#ffd84a',4);r(1736,436,128,98,'',3)
  // ceiling light glow
  o(1300,-150,120,26,'#fff8e0',5);glow(1300,-120,500,'#fff3d066')
 }
 if(j===1){
  // floor tiles (checker, perspective)
  r(-320,1180,LW+640,420,'#d8e4e8',5)
  const VPx=1300,VPy=300
  for(let k=-14;k<=14;k++){const xb=VPx+k*230;line('#b8c8cc',4,VPx+(xb-VPx)*.62,1180,VPx+(xb-VPx)*1.0,1500+((LH)-1500))}
  for(const y of [1180,1236,1300,1374,1460,1560])line('#b8c8cc',4,-320,y,LW+320,y)
  c.save();c.globalAlpha=.25;for(let k=0;k<14;k++){const y=1236+((k%4)*1)*0;const x=-200+k*220;p('#ffffff',0,x,1190,x+90,1190,x+60,1230,x-30,1230)}c.restore()
  r(-320,1160,LW+640,26,'#4fb0b8',5)
  // bathtub + curtain (left)
  r(-320,900,760,300,grad(0,900,0,1200,'#ffffff','#dfe9ee'),7,30);r(-300,890,720,34,'#f4f8fa',6,16)
  line('#b8c2ca',8,-300,170,470,170);for(let x=-280;x<460;x+=40)o(x,176,10,10,'#c8d0d8',3)
  c.save();c.beginPath();c.moveTo(-300,180);for(let x=-300;x<=330;x+=30)c.lineTo(x,180+(x%60?0:6));c.lineTo(300,900);c.quadraticCurveTo(0,930,-300,900);c.closePath();c.clip()
  for(let x=-320;x<360;x+=60){r(x,170,30,760,'#ffd0dc',0);r(x+30,170,30,760,'#fffaf6',0)}c.restore()
  c.beginPath();c.moveTo(-300,180);c.lineTo(330,180);c.lineTo(300,900);c.quadraticCurveTo(0,930,-300,900);c.lineWidth=6;c.strokeStyle=INK;c.stroke()
  for(let x=-240;x<300;x+=90)line('#e8b0bc',4,x+10,200,x-10+((x/90)%2)*20,880)
  o(380,880,36,20,'#ffd84a',5);o(405,858,16,14,'#ffd84a',4);o(414,856,6,4,'#ff8a2a',0)   // rubber duck
  // towel rail + towel
  const T=TOWEL;line('#b8c2ca',10,T.x-120,T.y,T.x+120,T.y);o(T.x-120,T.y,10,10,'#c8d0d8',4);o(T.x+120,T.y,10,10,'#c8d0d8',4)
  r(T.x-95,T.y-6,190,300,grad(T.x-95,0,T.x+95,0,'#e5302a','#c4202a'),6,10);for(let k=0;k<3;k++)line('#ffffffaa',6,T.x-90,T.y+220+k*24,T.x+90,T.y+220+k*24)
  // mirror (shows the room: tiles, lamp glow, window light — no face)
  const M=MIRROR;r(M.x-26,M.y-26,M.w+52,M.h+52,'#c99a5a',7,24);r(M.x,M.y,M.w,M.h,grad(0,M.y,0,M.y+M.h,'#d8eef0','#bfe0e4','#e4f2ee'),5,14)
  c.save();c.beginPath();c.roundRect(M.x,M.y,M.w,M.h,14);c.clip()
  for(let y=M.y+250;y<M.y+M.h;y+=46)line('#a8ccd0',3,M.x,y,M.x+M.w,y);for(let x=M.x+20;x<M.x+M.w;x+=46)line('#a8ccd0',3,x,M.y+250,x,M.y+M.h)
  r(M.x,M.y+240,M.w,14,'#7cc4c8',0);r(M.x+M.w-120,M.y+40,90,120,'#f2fbff',0);glow(M.x+M.w/2,M.y,200,'#ffffffaa')
  c.globalAlpha=.4;for(let k=0;k<3;k++)p('#ffffff',0,M.x+40+k*140,M.y,M.x+90+k*140,M.y,M.x-60+k*140,M.y+M.h,M.x-110+k*140,M.y+M.h);c.restore()
  // lamp bar
  r(LAMPBAR[0]-190,LAMPBAR[1]-26,380,30,'#e8e2d4',5,12);for(let k=-1;k<=1;k++){o(LAMPBAR[0]+k*120,LAMPBAR[1]+6,30,18,'#fff6d0',4)}
  glow(LAMPBAR[0],LAMPBAR[1]+60,320,'#fff0c066')
  // vanity + sink
  const S=SINK;r(S.x-S.w/2+30,S.top+50,S.w-60,FLOOR-130-S.top,grad(S.x-200,0,S.x+200,0,'#7ab8c8','#5a98ac'),6,10)
  line(INK,4,S.x,S.top+80,S.x,FLOOR-110);o(S.x-30,S.top+200,8,8,'#e8e2d4',3);o(S.x+30,S.top+200,8,8,'#e8e2d4',3)
  o(S.x,FLOOR-80,S.w*.55,22,'rgba(0,0,0,.2)',0)
  r(S.x-S.w/2,S.top,S.w,60,'#ffffff',6,20);o(S.x,S.top+22,S.w*.32,18,'#d8e8ec',4)
  line('#b8c2ca',12,S.x,S.top-6,S.x,S.top-50,S.x+50,S.top-50);o(S.x+52,S.top-46,9,9,'#c8d0d8',3);r(S.x-34,S.top-28,22,16,'#c8d0d8',3,4)
  // things on the sink: foam can, cup with brushes, razor, soap
  const [cx,cy]=CAN;r(cx-20,cy-110,40,110,grad(cx-20,0,cx+20,0,'#4f9ae8','#2f6ac8'),5,8);r(cx-14,cy-132,28,24,'#e8eef4',4,6);r(cx-18,cy-80,36,30,'#ffffff',3,3);o(cx,cy-66,8,6,'#4f9ae8',0)
  r(S.x-180,S.top-70,50,64,'#ffb0c0',4,10);line('#4fb0e8',8,S.x-168,S.top-70,S.x-175,S.top-118);line('#ffd84a',8,S.x-145,S.top-70,S.x-138,S.top-112)
  r(S.x+110,S.top-14,60,14,'#3a3f58',3,4);r(S.x+160,S.top-26,30,36,'#c8d0d8',3,4)
  o(S.x-90,S.top-6,30,12,'#f0e0b0',3)
  // washing machine + laundry basket (right)
  r(2140,960,360,470,'#f4f6f8',7,18);r(2160,980,320,70,'#e0e6ea',4,10);o(2420,1015,18,18,'#c8d0d8',4);r(2190,1000,120,30,'#2f3a4a',3,4);o(2320,1220,120,120,'#c8d0d8',7);o(2320,1220,90,90,'#9fc8e0',5)
  c.save();c.globalAlpha=.5;o(2290,1190,30,20,'#ffffff',0);c.restore();o(2320,1430,190,18,'rgba(0,0,0,.2)',0)
  p('#c8a060',6,2520,1180,2700,1180,2680,1420,2540,1420);for(let y=1210;y<1420;y+=36)line('#a88040',4,2525,y,2695,y);o(2600,1170,80,26,'#6aa8e8',5);o(2560,1160,40,20,'#ff8a9a',4)
  // bath mat (round, fluffy)
  o(MAT.x,MAT.y,230,46,'#6ac4b0',6);o(MAT.x,MAT.y,190,36,'#8ad8c4',0);for(let k=0;k<26;k++){const a=k/26*Math.PI*2;line('#6ac4b0',4,MAT.x+Math.cos(a)*226,MAT.y+Math.sin(a)*44,MAT.x+Math.cos(a)*244,MAT.y+Math.sin(a)*50)}
  // plant on the floor left of sink
  r(860,1280,110,150,'#d8743a',6,10);for(const [dx,dy,a] of [[-50,-120,-.5],[40,-150,.4],[0,-200,0],[70,-80,.9],[-80,-60,-1]]){line('#2f7a3a',5,915,1280,915+dx,1280+dy);o(915+dx,1280+dy,46,22,'#3f9a4c',5,a)}
 }
 if(j===2){
  r(2560,-300,200,1900,grad(2560,0,2760,0,'#c99a5a','#a8784a'),8);line('#8a5a30',5,2600,-300,2600,1600)
  r(-120,600,60,40,'#c8d0d8',6,8);r(-140,640,120,300,'#ffd84a',7,20)
 }
})
// evening/night: the lamp bar + mirror glow and the dark window (n = night amount 0..1). Call after the characters.
export function bathLights(c,v,n){if(n<=0)return;v.mid(()=>{light(c,LAMPBAR[0],LAMPBAR[1]+40,520,'#ffe0a0',.35*n)})
 v.far(()=>{c.save();c.globalAlpha=.7*n;c.fillStyle='#1c2350';c.fillRect(WINDOW.x,WINDOW.y,WINDOW.w,WINDOW.h);c.restore()})}
