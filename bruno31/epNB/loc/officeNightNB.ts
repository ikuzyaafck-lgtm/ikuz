// officeNightNB — the registration office of the cooking championship at NIGHT (Nachbar Teil 3, 21:52 → 21:59).
//  Painted at night inside: cool neon ceiling light + warm desk lamp. Use look 'inside' (as painted); 'night' for darker.
//  layer 0: back wall (grey-beige top, green panel bottom like the reference), big WINDOW with the night city and a roll shutter
//           (the scene closes it: officeShutter(c,k) inside v.far), notice board with posters «ANMELDUNG» / «KOCH-MEISTERSCHAFT»,
//           WALL CLOCK (face without hands → officeClock(c,h,m,s) inside v.far), open DOOR (right) to a dark corridor, neon tubes.
//  layer 1: blue-grey linoleum floor in perspective, a row of waiting chairs (left), water cooler, ficus, the RECEPTION DESK frame:
//           a «SCHALTER» sign beam above the desk with the counter roll-shutter box. The desk itself is drawn by deskFront(c,t,k)
//           (after the clerk: hides her legs; forms, stamp, monitor, desk lamp; k = counter shutter 0 open .. 1 closed to y 740).
//  layer 2: blurred ficus leaves bottom-left, queue rope post bottom-right.
// DEPTH: oS(y) height factor (1 at y 1430). Character h = 640*oS(feetY).
// Spots (layer 1 feet): CLERK behind the desk (h 640*oS), DOOR_IN where someone rushes in (right), FRONT = in front of the desk.
// Camera: Z .95 → fx 1250..1350, fy 760..880. Z 1.0 fx 1000..1600. Medium on the clerk: Z 1.6 fx 1180 fy 900. Clock: Z 2.4 fx/fy ≈ CLOCK.
import {registerLoc,pen,LW,LH} from '../../epMIL/kit'
const {sin,cos,PI,max}=Math
export const OVP=700,OFLOOR=1430
export const oS=(y:number)=>Math.max(.05,(y-OVP)/(OFLOOR-OVP))
export const FLOOR=1430,WALLBASE=1150
export const DESK={x0:760,x1:1640,top:1080,base:1300},CLERK=[1180,1250],FRONT=[1500,1380],DOOR_IN=[2250,1230]
export const CLOCK={x:1420,y:330,r:100},WIN={x:60,y:240,w:560,h:520},DOOR={x:2080,y:520,w:300,h:630},SHUTBOX={x0:740,x1:1660,y:620}
registerLoc('officeNightNB',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-320,-20,LW+640,LH+40,grad(0,0,0,900,'#a8a496','#c4c0b0','#cfcabb'),0)
  r(-320,880,LW+640,300,'#4a7a6a',0);line('#211424',6,-320,880,LW+320,880);r(-320,872,LW+640,16,'#3a5e52',4)
  for(let x=-300;x<LW+300;x+=200)line('#3a6a5a',3,x,890,x,1150)
  // ceiling + neon tubes
  r(-320,-20,LW+640,60,'#8a8678',5);for(const x of [300,1000,1700,2400]){r(x-180,40,360,24,'#f4fbff',5,10);glow(x,70,300,'#e8f6ff88')}
  // window with night city + exterior roll shutter (drawn by the scene)
  const W=WIN;r(W.x-24,W.y-24,W.w+48,W.h+48,'#e8e4d8',7,6);r(W.x,W.y,W.w,W.h,grad(0,W.y,0,W.y+W.h,'#0c1030','#1a2250','#3a3a70'),6)
  rnd();for(let x=W.x;x<W.x+W.w;){const w=50+rnd()*70,h=120+rnd()*260;r(x,W.y+W.h-h,w,h,'#141a3a',0);for(let a=0;a<3;a++)for(let b=0;b<6;b++)if(rnd()<.35)r(x+8+a*16,W.y+W.h-h+12+b*30,9,14,'#ffcf7a',0);x+=w+6}
  o(W.x+W.w-90,W.y+80,30,30,'#fff2c8',0);line('#e8e4d8',12,W.x+W.w/2,W.y,W.x+W.w/2,W.y+W.h);r(W.x,W.y,W.w,W.h,'',6)
  r(W.x-40,W.y-70,W.w+80,50,'#9a968a',6,6)
  // notice board
  r(760,330,520,380,'#b8875a',7,6);r(776,346,488,348,'#d4a878',0)
  const post=(x,y,w,h,rot,col,t1,t2)=>{c.save();c.translate(x,y);c.rotate(rot);r(-w/2,-h/2,w,h,'#fffaf0',4,3);r(-w/2,-h/2,w,h*.28,col,0);txt(t1,0,-h/2+h*.14,Math.min(26,w/8),'#fff',0);if(t2)txt(t2,0,h*.12,Math.min(22,w/9),'#211424',0,'800 ');o(0,-h/2+4,7,7,'#e5302a',2);c.restore()}
  post(900,470,210,250,-.04,'#c0262e','KOCH-','MEISTERSCHAFT');post(1120,450,190,180,.05,'#2f6b8a','ANMELDUNG','bis 22 Uhr');post(1150,620,150,110,-.03,'#e8a62a','INFO','');post(880,640,140,100,.06,'#5aaa4a','HALLE 3','')
  // wall clock (hands drawn by the scene)
  const C=CLOCK;o(C.x,C.y,C.r+16,C.r+16,'#211424',6);o(C.x,C.y,C.r,C.r,'#fffaf0',5);for(let k=0;k<12;k++){const a=k/12*PI*2;line('#211424',k%3?4:9,C.x+cos(a)*(C.r-8),C.y+sin(a)*(C.r-8),C.x+cos(a)*(C.r-(k%3?20:30)),C.y+sin(a)*(C.r-(k%3?20:30)))}
  // door (open, dark corridor)
  const D=DOOR;r(D.x-24,D.y-24,D.w+48,D.h+24,'#e8e4d8',7,4);r(D.x,D.y,D.w,D.h,grad(0,D.y,0,D.y+D.h,'#141428','#24243a'),6);glow(D.x+D.w*.5,D.y+80,180,'#9ab0ff33')
  p('#7a5a3e',6,D.x+D.w,D.y,D.x+D.w+110,D.y+40,D.x+D.w+110,D.y+D.h+30,D.x+D.w,D.y+D.h);o(D.x+D.w+90,D.y+D.h*.55,10,10,'#e8c87a',3)
  r(D.x+D.w/2-110,D.y-110,220,60,'#2f7a4a',5,8);txt('AUSGANG',D.x+D.w/2,D.y-80,28,'#fff',0)
  // plants / poster right
  r(2550,300,260,340,'#fffaf0',6,4);r(2566,316,228,160,'#ff9a5a',0);txt('KOCHEN',2680,540,34,'#211424',0);txt('verbindet',2680,585,26,'#7a6a5a',0,'700 ')
 }
 if(j===1){
  r(-320,WALLBASE-8,LW+640,LH-WALLBASE+30,grad(0,WALLBASE,0,1500,'#5a6a7a','#6a7a8a','#74848e'),6)
  c.save();c.globalAlpha=.35;for(let x=-3000;x<LW+3000;x+=200)line('#3a4a5a',3,1300+(x-1300)*.4,WALLBASE,x,1500);for(let y=WALLBASE+20,k=0;y<1500;k++,y+=22+k*10)line('#3a4a5a',3,-320,y,LW+320,y);c.restore()
  c.save();c.globalAlpha=.18;for(const x of [300,1000,1700,2400])o(x,1260,260,40,'#e8f6ff',0);c.restore()
  // waiting chairs (left)
  for(let k=0;k<4;k++){const x=-120+k*150;r(x,1010,120,22,'#2f6b8a',5,6);r(x+6,890,108,120,'#3a7a9a',5,10);line('#211424',6,x+10,1030,x+10,1170);line('#211424',6,x+110,1030,x+110,1170)}
  // water cooler + ficus
  r(560,930,110,250,'#e8eef2',6,10);o(615,880,52,62,'#9ad0ff',6);r(585,1010,20,30,'#5a9aff',3);r(625,1010,20,30,'#e5302a',3)
  r(1840,1060,120,120,'#c8603a',6,8);for(let l=0;l<12;l++)o(1900+(l%4-1.5)*50,860+Math.floor(l/4)*70,40,26,l%2?'#3a7a3a':'#4a9a4a',4,(l-6)*.3);line('#5a3a24',8,1900,1060,1900,880)
  // SCHALTER beam + shutter box above the desk
  const B=SHUTBOX;r(B.x0-30,B.y-90,B.x1-B.x0+60,90,'#2f4a6a',6,6);txt('ANMELDUNG',(B.x0+B.x1)/2,B.y-44,50,'#fff6dc','#1a2a3a')
  line('#211424',10,B.x0-14,B.y,B.x0-14,DESK.top);line('#211424',10,B.x1+14,B.y,B.x1+14,DESK.top);line('#9aa3ad',6,B.x0-14,B.y,B.x0-14,DESK.top);line('#9aa3ad',6,B.x1+14,B.y,B.x1+14,DESK.top)
  // the bench behind the desk (back counter with folders)
  r(700,980,1000,170,'#8a6a4a',6);for(let k=0;k<10;k++)r(720+k*96,900,40+(k%3)*10,80,['#c0262e','#2f6b8a','#e8a62a','#5aaa4a'][k%4],4,3)
 }
 if(j===2){const {o:O,r:R,line:Ln}=P;for(let l=0;l<8;l++)O(-40+l*36,1420-(l%3)*70,50,90,l%2?'#2a5a2a':'#3a7a3a',6,(l-4)*.3)
  Ln('#14121a',22,2600,1600,2600,1240);O(2600,1230,34,34,'#c9a24a',6);Ln('#c0262e',16,2600,1260,2900,1330)}
})
export function officeClock(c,h,m,s=-1){const {x:X,y:Y,r:R}=CLOCK;c.save();c.lineCap='round';c.strokeStyle='#211424'
 const ha=((h%12)+m/60)/12*PI*2-PI/2,ma=m/60*PI*2-PI/2
 c.lineWidth=R*.1;c.beginPath();c.moveTo(X,Y);c.lineTo(X+cos(ha)*R*.5,Y+sin(ha)*R*.5);c.stroke()
 c.lineWidth=R*.065;c.beginPath();c.moveTo(X,Y);c.lineTo(X+cos(ma)*R*.78,Y+sin(ma)*R*.78);c.stroke()
 if(s>=0){const sa=s/60*PI*2-PI/2;c.strokeStyle='#e5302a';c.lineWidth=R*.03;c.beginPath();c.moveTo(X,Y);c.lineTo(X+cos(sa)*R*.86,Y+sin(sa)*R*.86);c.stroke()}
 c.fillStyle='#e5302a';c.beginPath();c.arc(X,Y,R*.08,0,7);c.fill();c.restore()}
// exterior roll shutter on the window, k 0 = open … 1 = closed (inside v.far)
export function officeShutter(c,k){if(k<=0)return;const P=pen(c),{r,line}=P,W=WIN,h=W.h*Math.min(1,k);r(W.x-10,W.y-20,W.w+20,h+10,'#8a8e96',5)
 for(let y=W.y-10;y<W.y-20+h;y+=22)line('#6a6e76',3,W.x-10,y,W.x+W.w+10,y);r(W.x-10,W.y-20+h-6,W.w+20,16,'#5a5e66',5)}
// the reception desk (after the clerk). k = counter shutter 0 open .. 1 down to y 740 (stays above a standing clerk's head)
export function deskFront(c,t=0,k=0){const P=pen(c),{r,o,p,line,txt,glow}=P,D=DESK,B=SHUTBOX
 if(k>0){const yb=B.y+(740-B.y)*Math.min(1,k);r(B.x0,B.y,B.x1-B.x0,yb-B.y,'#9aa0aa',5);for(let y=B.y+18;y<yb;y+=18)line('#7a808a',3,B.x0,y,B.x1,y);r(B.x0,yb-10,B.x1-B.x0,16,'#6a707a',5)}
 r(D.x0-30,D.top-14,D.x1-D.x0+60,32,'#e8dcc8',6,6);r(D.x0,D.top+18,D.x1-D.x0,D.base-D.top-18,'#2f6b8a',6);r(D.x0,D.top+18,D.x1-D.x0,18,'#3f8aaa',0)
 for(let x=D.x0+40;x<D.x1-60;x+=220)r(x,D.top+60,180,D.base-D.top-90,'#3a7a9a',5,8)
 o((D.x0+D.x1)/2,D.base+6,(D.x1-D.x0)/2+50,16,'#14142a44',0)
 // monitor (left), forms + stamp, sign, desk lamp (right)
 r(D.x0+30,D.top-180,190,130,'#1c1c26',6,8);r(D.x0+44,D.top-166,162,100,'#3a6aaa',0);r(D.x0+110,D.top-50,30,40,'#1c1c26',4)
 for(let k2=0;k2<4;k2++)r(D.x1-330+k2*4,D.top-16-k2*6,150,14,'#fffaf0',3,2);r(D.x1-330,D.top-70,150,40,'#fffaf0',4,3);txt('FORMULAR',D.x1-255,D.top-50,18,'#2f6b8a',0)
 r(D.x1-150,D.top-56,40,46,'#c0262e',4,6);o(D.x1-130,D.top-62,22,10,'#211424',3)
 r(D.x0+260,D.top-60,170,48,'#fffaf0',5,6);txt('22:00 ZU',D.x0+345,D.top-36,24,'#c0262e',0)
 line('#211424',8,D.x1-60,D.top-10,D.x1-40,D.top-150,D.x1-100,D.top-200);p('#e8a62a',5,D.x1-150,D.top-170,D.x1-60,D.top-230,D.x1-40,D.top-196,D.x1-120,D.top-140);glow(D.x1-110,D.top-120,170,'#ffcf7a88')}
