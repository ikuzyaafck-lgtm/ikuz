// vetMIL — vet clinic treatment room (P3: Wurst on the table, "Operation. Sofort."). Clean cool mint + white, warm surgery lamp.
//  layer 0: back wall with mint tiles, window with blinds (evening light), glass cabinet with bottles/boxes, x-ray light box
//           (XRAY) showing a dachshund skeleton, posters in German ("IMPFEN SCHÜTZT", "Zecken? Wir helfen!"), wall clock, door.
//  layer 1: floor (grey vinyl), steel treatment table (TABLE: top surface y, x range) with a towel, big round surgery lamp on an
//           arm from the ceiling (LAMP head centre), side cart with instruments + bowl, dog scale with display, sink + soap, stool,
//           green "TIERARZTPRAXIS" sign.
//  layer 2: blurred IV stand left edge, a plant right edge.
// Camera: at Z .8 fx 1150..1450, fy 780..880; at Z 1 fx 1000..1600. Characters 640 px at FLOOR 1430.
import {registerLoc,LW,LH,INK} from '../kit'
export const FLOOR=1430
export const TABLE={x0:1020,x1:1620,y:1060,cx:1320}   // Wurst lies on TABLE.y (draw her ≈ 260 tall at s 1)
export const LAMP=[1320,300],XRAY={x:500,y:420,w:380,h:280}
registerLoc('vetMIL',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-300,-300,LW+600,LH+600,'#dff2ec',0)
  for(let y=560;y<1200;y+=60)line('#c4e2d8',3,-300,y,LW+300,y);for(let x=-300;x<LW+300;x+=60)line('#c4e2d8',3,x,560,x,1200)
  r(-300,540,LW+600,22,'#7cc8b0',4);r(-300,-300,LW+600,180,'#f6fbf9',5)
  for(let x=0;x<LW;x+=520){r(x+120,-120,300,30,'#ffffff',4,6);glow(x+270,-90,260,'#ffffffaa')}
  // window with blinds
  r(1820,220,560,520,grad(0,220,0,740,'#ffb47a','#ffd8a8','#b8d8f0'),7,4);for(let y=240;y<730;y+=26)line('#f4efe6',10,1830,y,2370,y)
  r(1800,740,600,26,'#f4efe6',5,4)
  // x-ray light box with a dachshund skeleton
  const X=XRAY;r(X.x-14,X.y-14,X.w+28,X.h+28,'#dfe6ea',6,8);r(X.x,X.y,X.w,X.h,'#1e2a3a',4,4);glow(X.x+X.w/2,X.y+X.h/2,260,'#9fd8ff55')
  c.save();c.strokeStyle='#e8f6ff';c.lineCap='round';c.lineWidth=7;const sx=X.x+60,sy=X.y+150
  c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(sx+130,sy-24,sx+250,sy);c.stroke()
  for(let k=0;k<9;k++){c.beginPath();c.moveTo(sx+40+k*22,sy-10);c.lineTo(sx+40+k*22,sy+22+(k%2)*6);c.lineWidth=4;c.stroke()}
  c.lineWidth=6;for(const lx of [sx+20,sx+50,sx+210,sx+240]){c.beginPath();c.moveTo(lx,sy+4);c.lineTo(lx-6,sy+80);c.stroke()}
  c.beginPath();c.ellipse(sx+290,sy-20,44,28,-.2,0,7);c.stroke();c.beginPath();c.moveTo(sx,sy);c.lineTo(sx-40,sy-30);c.stroke()
  c.restore();o(X.x+170,X.y+170,22,18,'',5,0,'#ff5a5a');txt('RÖNTGEN',X.x+X.w/2,X.y+X.h+40,30,'#2f6a5a',0)
  // posters
  r(1040,300,260,340,'#ffffff',5,6);r(1040,300,260,70,'#2fa86a',5,6);txt('IMPFEN',1170,335,40,'#ffffff',INK);o(1170,470,70,70,'#ffe0b0',5);txt('SCHÜTZT!',1170,590,34,'#2f6a5a',0)
  r(1360,330,240,260,'#fff6d8',5,6);txt('Zecken?',1480,380,36,'#e5302a',0);o(1480,460,40,30,'#6a4a3a',4);for(let k=0;k<4;k++){line(INK,4,1450+k*20,470,1440+k*22,500)}txt('Wir helfen!',1480,545,30,INK,0)
  // clock
  o(1700,170,60,60,'#ffffff',6);line(INK,6,1700,170,1700,130);line(INK,6,1700,170,1730,180)
  // glass cabinet
  r(-200,260,520,840,'#f4fbf8',6,6);for(let s=0;s<4;s++){const y=380+s*170;r(-190,y+120,500,12,'#c4d8d0',4)
   for(let k=0;k<8;k++){const h=50+((k*7+s*3)%4)*16;r(-170+k*60,y+120-h,42,h,['#ff9aa0','#9fd8ff','#ffe08a','#b8f0c0','#ffffff'][(k+s)%5],4,6)}}
  c.save();c.globalAlpha=.25;line('#ffffff',20,-150,300,250,1000);c.restore()
  // door
  r(2420,380,240,820,'#c8e8dc',6,4);o(2450,800,12,12,'#a0a8b0',4);r(2470,450,140,60,'#ffffff',4,4);txt('OP',2540,480,36,'#e5302a',0)
 }
 if(j===1){
  r(-300,1180,LW+600,400,grad(0,1180,0,1500,'#c8d4d8','#a8b8bc'),6)
  for(let x=-1500;x<4100;x+=200)line('#98a8ac66',3,1300+(x-1300)*.3,1182,x,1500)
  r(-300,1170,LW+600,20,'#7cc8b0',5)
  // sign
  r(1840,860,520,110,'#2fa86a',6,10);txt('TIERARZTPRAXIS',2100,900,44,'#ffffff',INK);txt('Notfall · 24 h',2100,945,24,'#eaffea',0,'800 ')
  // surgery lamp on an arm
  line('#9aa4ac',16,LAMP[0],-200,LAMP[0],120);line('#9aa4ac',12,LAMP[0],120,LAMP[0]-60,LAMP[1]-40)
  o(LAMP[0],LAMP[1],190,70,'#e9eef2',7);o(LAMP[0],LAMP[1]+16,150,42,'#fffbe0',5);for(const dx of [-80,0,80])o(LAMP[0]+dx,LAMP[1]+16,26,14,'#ffffff',3)
  c.save();c.globalAlpha=.16;p('#fff6c8',0,LAMP[0]-150,LAMP[1]+30,LAMP[0]+150,LAMP[1]+30,TABLE.x1+60,TABLE.y,TABLE.x0-60,TABLE.y);c.restore()
  // treatment table (steel)
  const T=TABLE;o(T.cx,FLOOR-140,360,20,'rgba(0,0,0,.2)',0)
  r(T.cx-40,T.y+30,80,FLOOR-170-T.y,'#9aa4ac',5,4);r(T.cx-200,FLOOR-180,400,40,'#7a848c',5,8)
  r(T.x0,T.y,T.x1-T.x0,40,grad(0,T.y,0,T.y+40,'#f2f6f8','#b8c2ca'),6,8);line('#ffffff',4,T.x0+20,T.y+8,T.x1-20,T.y+8)
  r(T.x0+40,T.y-12,220,16,'#7cc8e8',4,4)
  // instrument cart
  r(1780,1000,260,20,'#dfe6ea',5,4);r(1780,1130,260,16,'#dfe6ea',5,4);for(const x of [1790,2020])r(x,1000,14,240,'#9aa4ac',3);o(1797,1250,14,14,'#3a3f58',3);o(2027,1250,14,14,'#3a3f58',3)
  o(1850,990,46,14,'#c8d0d8',4);line('#9aa4ac',6,1920,990,1990,980);line('#9aa4ac',5,1930,980,1980,996);r(1880,1100,90,30,'#ffffff',4,4);txt('+',1925,1115,26,'#e5302a',0)
  // dog scale + display
  r(360,1270,420,40,'#3a3f58',5,6);r(380,1250,380,26,'#6a7480',5,6);r(780,980,140,100,'#2a3040',5,6);txt('0,0 kg',850,1030,28,'#7cf03a',0);line('#9aa4ac',8,850,1080,770,1260)
  // sink
  r(2250,1000,320,200,'#f4fbf8',6,6);r(2280,990,260,26,'#dfe6ea',5,6);line('#9aa4ac',10,2410,990,2410,930,2460,930,2460,960);r(2520,950,40,40,'#ff9ad0',4,8)
  // stool
  o(700,1240,80,22,'#2fa86a',5);line('#9aa4ac',8,700,1260,700,1360);line('#9aa4ac',6,640,1390,760,1390)
 }
 if(j===2){
  line('#c8ccd4',16,80,300,80,1600);line('#c8ccd4',10,10,320,150,320);r(30,330,80,130,'#bff0ff',6,20)
  r(2420,1340,220,240,'#c8743a',8,10);o(2470,1250,140,110,'#3f9a4a',8);o(2600,1200,120,120,'#4fae50',8)
 }
})
