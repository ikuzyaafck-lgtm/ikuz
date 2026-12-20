// neighbourFlatNB — the old ladies' flat one floor up (Frau Meyer & Frau Becker; Nachbar Teil 2 "Der Schrank", also Teil 1/3 visits).
//  layer 0: old-fashioned rose/olive floral wallpaper, dark wood wainscot, window with LACE curtains + heavy velvet drapes + geraniums,
//           cuckoo clock, framed family photos + a landscape painting, ceiling lamp with fringed shade, a doorway to the hall (right).
//  layer 1: parquet floor (herringbone hint) + red oriental carpet, green velvet sofa with crochet doilies, a wing chair, side table
//           with a fringed lamp + teapot, glass display cabinet (Vitrine) with porcelain, standing lamp, a cat basket.
//           The WARDROBE spot (WR) is kept FREE: draw the huge wardrobe yourself with wardrobe(c,x,y,s,ang,pivot) so it can wobble/fall.
//  layer 2: blurred fringed lamp edge left + a rubber plant right.
// wardrobe(c,x,y,s,ang,pivot): old dark oak wardrobe, centre bottom (x,y), s 1 = 470×900 px (taller than a 640-px person),
//   ang = rotation in radians around the bottom corner (pivot 'r' = bottom-right, 'l' = bottom-left); ang = PI/2 with pivot 'r' →
//   lying on its side to the right. wardrobeFallDust(c,x,y,s,u) = dust puff at the impact, u 0..1.
// Camera: Z .82–1.8; at Z .82 fx 1150..1450, fy 760..860. Characters 640 px at FLOOR 1430 (ladies ≈ 600).
// Day/night: lookBg(c,'inside'|'evening'|...) + neighbourLights(c,v,n) (lamps glow, window dark).
import {registerLoc,LW,LH,light} from '../../epMIL/kit'
const INK='#211424',{sin,cos,PI}=Math
export const FLOOR=1430
export const WR={x:1300,y:1420,s:1}, SOFA={x:500,y:1250}, WINDOW={x:620,y:260,w:520,h:560}, LAMPS=[[1300,120],[2180,860]]
// ladies stand RIGHT of the wardrobe (it falls to the left, pivot 'l', onto the carpet); Thomas lifts it standing in front at SPOTS.thomas
export const SPOTS={lady1:[1680,1430],lady2:[1930,1445],thomas:[860,1450]}
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
export function wardrobe(c,x,y,s=1,ang=0,pivot='r',open=0){
 const W=470,H=900;c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 const px=pivot==='r'?W/2:-W/2;c.translate(px,0);c.rotate(ang);c.translate(-px,0)
 const g=c.createLinearGradient(-W/2,0,W/2,0);g.addColorStop(0,'#5a3418');g.addColorStop(.5,'#7a4a24');g.addColorStop(1,'#4a2a12')
 R(c,-W/2+16,-60,W-32,60,'#3a2010',7,6)                 // plinth
 R(c,-W/2,-H+60,W,H-120,g,8,6)                        // body
 R(c,-W/2-24,-H,W+48,70,'#4a2a12',8,8);R(c,-W/2-10,-H+64,W+20,20,'#6a3c1c',6,4)   // crown moulding
 c.beginPath();c.moveTo(-90,-H);c.quadraticCurveTo(0,-H-70,90,-H);c.closePath();c.fillStyle='#4a2a12';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke()
 // two doors with carved panels
 for(const sd of [-1,1]){const dx=sd<0?-W/2+24:6,dw=W/2-30
  R(c,dx,-H+110,dw,H-260,'#6a3c1c',6,6);R(c,dx+26,-H+150,dw-52,(H-340)*.48,'#7e4c26',5,20);R(c,dx+26,-H+180+(H-340)*.5,dw-52,(H-340)*.42,'#7e4c26',5,20)
  O(c,dx+dw/2,-H+150+(H-340)*.24,26,40,'#8a5a30',4)}
 O(c,-18,-H/2-20,10,10,'#e0b55a',4);O(c,18,-H/2-20,10,10,'#e0b55a',4)
 R(c,-W/2+24,-150,W-48,80,'#6a3c1c',6,6);O(c,0,-110,14,8,'#e0b55a',4)   // drawer
 c.save();c.globalAlpha=.18;R(c,-W/2+30,-H+90,50,H-200,'#ffe0b0',0,10);c.restore()
 c.restore()}
export function wardrobeFallDust(c,x,y,s,u){if(u<0||u>1)return;c.save();for(let k=0;k<18;k++){const a=PI+k/17*PI,d=u*s*(260+(k%3)*90);c.globalAlpha=(1-u)*.75;O(c,x+cos(a)*d*1.4,y+sin(a)*d*.35,s*(40+(k%4)*16)*(1+u),s*(26+(k%3)*10)*(1+u),k%2?'#d8ccb8':'#c4b49a',0)}c.restore()}
registerLoc('neighbourFlatNB',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-320,-320,LW+640,LH+640,'#c9b98e',0)
  // floral wallpaper: stripes + small rose motifs
  for(let x=-300;x<LW+300;x+=120){r(x,-320,60,1500,'#d2c398',0)}
  for(let y=-260;y<1000;y+=110)for(let x=-280+((y/110)%2)*60;x<LW+300;x+=120){o(x,y,14,12,'#c4707a',0);o(x-12,y+10,8,5,'#7a9a5a',0);o(x+12,y+10,8,5,'#7a9a5a',0)}
  r(-320,-320,LW+640,90,'#efe6cc',5);line('#a88a5a',6,-320,-220,LW+320,-220)
  // wainscot
  r(-320,1000,LW+640,520,'#6a4224',6);r(-320,990,LW+640,26,'#8a5a30',5);for(let x=-280;x<LW+300;x+=240)r(x,1050,190,110,'#5a361c',4,6)
  // window + lace + drapes
  const Wn=WINDOW;r(Wn.x-20,Wn.y-20,Wn.w+40,Wn.h+40,'#f4efe0',7,4);r(Wn.x,Wn.y,Wn.w,Wn.h,grad(0,Wn.y,0,Wn.y+Wn.h,'#9cc8ec','#cfe6f8','#f6ead0'),5)
  for(let k=0;k<4;k++)r(Wn.x+40+k*120,Wn.y+Wn.h-200+((k*37)%60),90,200,['#d8c8b0','#e8b8a0','#c8d0d8','#e0d0a8'][k],3)   // houses across
  line(INK,8,Wn.x+Wn.w/2,Wn.y,Wn.x+Wn.w/2,Wn.y+Wn.h);line(INK,8,Wn.x,Wn.y+Wn.h*.4,Wn.x+Wn.w,Wn.y+Wn.h*.4)
  c.save();c.globalAlpha=.72;r(Wn.x-10,Wn.y-10,Wn.w+20,Wn.h*.62,'#fbf8f0',0);c.globalAlpha=1
  for(let x=Wn.x;x<Wn.x+Wn.w;x+=38)for(let y=Wn.y+10;y<Wn.y+Wn.h*.6;y+=38)o(x+((y/38)%2)*19,y,11,11,'',2.5)
  c.beginPath();for(let x=Wn.x-10;x<=Wn.x+Wn.w+10;x+=30)c.arc(x+15,Wn.y+Wn.h*.62-10,15,0,PI);c.fillStyle='#fbf8f0';c.fill();c.restore()
  for(const sd of [-1,1]){const x0=sd<0?Wn.x-150:Wn.x+Wn.w+10;c.beginPath();c.moveTo(x0,Wn.y-60);c.lineTo(x0+140,Wn.y-60);c.quadraticCurveTo(x0+70+sd*-30,Wn.y+Wn.h*.5,x0+70+sd*20,Wn.y+Wn.h+120);c.lineTo(x0+(sd<0?0:140),Wn.y+Wn.h+120);c.closePath()
   c.fillStyle='#8a2a3a';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();for(let k=1;k<4;k++)line('#6a1a2a',4,x0+k*35,Wn.y-50,x0+k*30+sd*10,Wn.y+Wn.h+110)}
  r(Wn.x-180,Wn.y-80,Wn.w+360,24,'#c99a3a',5,10)
  r(Wn.x-30,Wn.y+Wn.h+10,Wn.w+60,26,'#f4efe0',5,4)
  for(let k=0;k<3;k++){const x=Wn.x+80+k*180;r(x-40,Wn.y+Wn.h-40,80,52,'#c8603a',4,6);for(let q=0;q<5;q++)o(x-30+q*15,Wn.y+Wn.h-60-(q%2)*14,16,14,q%2?'#e5302a':'#ff5a6a',3);o(x,Wn.y+Wn.h-44,40,14,'#3f8a3c',0)}
  // cuckoo clock
  p('#5a3418',6,1300,380,1380,320,1460,380);r(1310,380,140,170,'#6a3c1c',6,4);o(1380,450,46,46,'#f4efe0',5);line(INK,5,1380,450,1380,416);line(INK,5,1380,450,1402,462)
  line('#c99a3a',4,1350,550,1350,700);line('#c99a3a',4,1410,550,1410,660);o(1350,712,14,20,'#c99a3a',4);o(1410,672,14,20,'#c99a3a',4)
  // photos + painting
  r(1620,300,380,260,'#c99a3a',8,6);r(1645,325,330,210,grad(0,325,0,535,'#9cc8ec','#cfe6b0','#6a9a4a'),4);p('#8a9ab0',3,1660,500,1760,380,1860,500);p('#a8b8c8',3,1780,500,1880,400,1960,500)
  for(const [x,y,w,h] of [[2120,360,140,180],[2300,420,120,150],[2140,600,110,130],[2290,620,150,110]]){r(x,y,w,h,'#3a2010',6,4);r(x+14,y+14,w-28,h-28,'#e8dcc0',3);o(x+w/2,y+h*.45,w*.15,h*.15,'#d8a888',3);r(x+w*.3,y+h*.6,w*.4,h*.25,'#8a8aa8',2)}
  // doorway right
  r(2460,260,300,760,'#3a2a20',7);r(2440,240,340,40,'#8a5a30',6);r(2480,280,260,740,grad(0,280,0,1020,'#7a6a58','#5a4a3a'),0)
  // ceiling lamp
  line(INK,5,1300,-320,1300,60);p('#f0d8a0',6,1180,160,1230,60,1370,60,1420,160);for(let x=1185;x<1420;x+=18)line('#c99a3a',4,x,162,x,190);glow(1300,180,420,'#ffe6a066')
 }
 if(j===1){
  // parquet floor
  r(-320,1150,LW+640,450,grad(0,1150,0,1500,'#a8703a','#8a5a2a'),6)
  for(let y=1150,k=0;y<1520;y+=40,k++)for(let x=-320+(k%2)*60;x<LW+320;x+=120){line('#7a4a22',3,x,y,x+60,y+40)}
  r(-320,1140,LW+640,22,'#5a361c',5)
  // oriental carpet (front of the sofa, the wardrobe spot stays on the bare floor)
  p('#a8242e',6,160,1290,1240,1290,1300,1480,80,1480);p('',4,200,1305,1205,1305,1255,1462,130,1462);line('#e0b55a',4,200,1305,1205,1305,1255,1462,130,1462,200,1305)
  for(let k=0;k<5;k++){o(380+k*200,1385,50,26,k%2?'#2a4a7a':'#e0b55a',4)}
  for(let x=90;x<1300;x+=22)line('#e8dcc0',3,x,1480,x-4,1496)
  // vitrine with porcelain (left back)
  r(-260,560,420,640,grad(-260,0,160,0,'#5a3418','#7a4a24'),7,6);r(-230,600,360,440,'#d8e6ea',5,4);for(let s=0;s<3;s++){const y=740+s*140;line(INK,5,-230,y,130,y)
   for(let k=0;k<5;k++){const x=-200+k*68;if((k+s)%2)O(c,x+20,y-34,26,30,'#f8f4ec',4);else{R(c,x+4,y-50,36,50,'#f8f4ec',4,6);O(c,x+22,y-30,8,8,'#4f7ac8',0)}}}
  c.save();c.globalAlpha=.3;line('#ffffff',18,-200,620,80,1020);c.restore();r(-230,1060,360,110,'#5a3418',5,4);o(-50,1110,12,8,'#e0b55a',3)
  // sofa with doilies
  const S=SOFA;r(S.x-330,S.y-330,660,200,'#4f7a4a',7,40);for(let k=0;k<3;k++)r(S.x-310+k*210,S.y-180,200,100,'#5a8a54',6,20)
  r(S.x-400,S.y-230,90,240,'#4f7a4a',7,30);r(S.x+310,S.y-230,90,240,'#4f7a4a',7,30);r(S.x-380,S.y,760,40,'#3a2010',6,6)
  for(const x of [S.x-360,S.x+340])r(x,S.y+40,24,50,'#3a2010',4)
  for(const x of [S.x-180,S.x+180]){O(c,x,S.y-300,60,34,'#fbf8f0',3);for(let k=0;k<10;k++){const a=k/10*PI*2;O(c,x+cos(a)*60,S.y-300+sin(a)*34,8,8,'#fbf8f0',2)}}
  r(S.x-260,S.y-250,110,90,'#c4707a',5,20);r(S.x+150,S.y-250,110,90,'#e0b55a',5,20)
  // side table with lamp + teapot (between sofa and wardrobe)
  r(950,1040,160,20,'#5a3418',5,4);line('#3a2010',10,970,1060,960,1240);line('#3a2010',10,1090,1060,1100,1240)
  R(c,1000,1000,40,40,'#e8dcc0',4,6);p('#f0c890',5,960,1000,990,900,1050,900,1080,1000);for(let x=964;x<1080;x+=14)line('#c99a3a',3,x,1002,x,1020)
  O(c,1080,1020,26,20,'#f8f4ec',4);line(INK,4,1104,1015,1118,1002)
  // wing chair right of the wardrobe spot + standing lamp
  r(1880,980,300,300,'#a8503a',7,60);r(1850,1100,70,220,'#a8503a',7,30);r(2140,1100,70,220,'#a8503a',7,30);r(1900,1180,260,100,'#c06048',6,20);r(1890,1310,280,30,'#3a2010',5,6)
  for(let k=0;k<5;k++)line('#8a3a2a',4,1910+k*60,1000,1910+k*60,1170)
  line('#3a2010',10,2180,860,2180,1400);o(2180,1410,60,14,'#3a2010',5);p('#f0d8a0',6,2100,860,2130,760,2230,760,2260,860);for(let x=2104;x<2260;x+=16)line('#c99a3a',3,x,862,x,890)
  // cat basket + ball of wool
  o(2420,1380,140,40,'#c8a060',6);o(2420,1365,110,26,'#8a2a3a',0);o(2340,1420,30,28,'#c4707a',5);line('#c4707a',3,2340,1420,2290,1450)
  // small rug where the wardrobe stands
  o(WR.x,WR.y+6,300,26,'rgba(0,0,0,.18)',0)
 }
 if(j===2){
  p('#f0d8a0',8,-120,200,-80,60,80,60,120,200);for(let x=-110;x<120;x+=20)line('#c99a3a',5,x,204,x,240);line('#3a2010',14,0,240,0,1600)
  r(2440,1360,200,240,'#c8603a',8,10);for(const [dx,dy,a] of [[-60,-160,-.5],[50,-210,.4],[0,-300,0],[90,-110,.9]])o(2540+dx,1360+dy,60,30,'#2f6a34',7,a)
 }
})
export function neighbourLights(c,v,n){if(n<=0)return;v.mid(()=>{light(c,1020,940,360,'#ffd890',.5*n);light(c,2180,820,380,'#ffd890',.5*n)});v.far(()=>{light(c,1300,180,520,'#ffe0a0',.4*n);c.save();c.globalAlpha=.6*n;c.fillStyle='#1c2350';c.fillRect(WINDOW.x,WINDOW.y,WINDOW.w,WINDOW.h*.38);c.restore()})}
