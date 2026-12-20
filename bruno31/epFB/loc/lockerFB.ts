// lockerFB — FC BLITZ locker room (warm inside light). Layer 0 = back wall: blue upper wall with white stripe, "FC BLITZ" lettering +
// crest, pendant lamps (LAMPS, glow baked), wooden open lockers left and right with hanging jerseys (white/blue, numbers 1–11 —
// No. 9 is locker NINE, nameplates), the tactics board in the middle (green pitch, X/O, arrows, "FINALE!"), a wall clock.
// Layer 1 = floor (warm wood planks) in depth, back bench along the lockers (seat top y 1005, feet y 1110), boots + towels + ball,
// a water crate, a laundry basket. Bench FRONT for sitting characters: benchFront(c,x0,x1) (draw it AFTER a seated character, whose
// lower body is clipped with sitClip(c) — see SIT). Layer 2 = blurred door frame edges.
// Depth: lockS(y)=(y-LVP)/(LFLOOR-LVP) → h = 640*lockS(y). Standing team: y 1180–1420. SIT = {y feet, seatY} for the back bench.
// Camera: Z .8–2.0, fx 900–1700, fy 820–1000.
import {registerLoc,LW,LH} from '../../epMIL/kit'
export const LVP=520,LFLOOR=1430
export const lockS=(y:number)=>Math.max(.05,(y-LVP)/(LFLOOR-LVP))
export const BENCHY=1110,SEATY=1005,LAMPS=[[520,200],[1300,170],[2080,200]],NINE={x:2085,y:640}
// seated character on the back bench: draw with feet at SIT.y (h = SIT.h), inside sitClip, then benchFront.
export const SIT={y:1100,h:640*lockS(BENCHY)}
export function sitClip(c){c.beginPath();c.rect(-400,-400,LW+800,SEATY+30+400);c.clip()}
export function benchFront(c,x0=80,x1=2520){c.save();c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#211424'
 c.beginPath();c.roundRect(x0,SEATY,x1-x0,34,6);c.fillStyle='#c8874e';c.fill();c.stroke()
 c.beginPath();c.rect(x0+10,SEATY+34,x1-x0-20,BENCHY-SEATY-34);c.fillStyle='#8a5a34';c.fill();c.stroke()
 for(let x=x0+60;x<x1-40;x+=160){c.beginPath();c.moveTo(x,SEATY+40);c.lineTo(x,BENCHY-6);c.lineWidth=3;c.strokeStyle='#6a4226';c.stroke()}
 c.restore()}
const INK='#211424'
registerLoc('lockerFB',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-320,-320,LW+640,LH+640,grad(0,0,0,1100,'#1d3f8f','#2552b0','#2a5bbd'),0)
  r(-320,300,LW+640,28,'#ffffff',0);r(-320,336,LW+640,10,'#ffd23f',0)
  txt('FC BLITZ',1300,110,120,'#ffffff',INK);o(940,110,58,58,'#ffffff',7);p('#ffd23f',4,948,70,920,116,942,116,928,156,966,100,944,100,958,70);o(1660,110,58,58,'#ffffff',7);p('#ffd23f',4,1668,70,1640,116,1662,116,1648,156,1686,100,1664,100,1678,70)
  // lockers: two banks
  const locker=(x,n)=>{r(x,380,190,680,'#b77a45',7,6);r(x+14,394,162,640,'#5a3620',4,4)
   // hook + jersey
   line('#cfd5de',6,x+95,410,x+95,440)
   const jy=450;c.beginPath();c.moveTo(x+40,jy+10);c.lineTo(x+75,jy);c.quadraticCurveTo(x+95,jy+18,x+115,jy);c.lineTo(x+150,jy+10);c.lineTo(x+170,jy+70);c.lineTo(x+145,jy+80);c.lineTo(x+142,jy+230);c.lineTo(x+48,jy+230);c.lineTo(x+45,jy+80);c.lineTo(x+20,jy+70);c.closePath()
   c.fillStyle='#f4f6fb';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
   r(x+45,jy+196,97,18,'#1f56c8',0);p('#1f56c8',3,x+20,jy+70,x+40,jy+10,x+48,jy+24,x+38,jy+76);p('#1f56c8',3,x+170,jy+70,x+150,jy+10,x+142,jy+24,x+152,jy+76)
   txt(String(n),x+95,jy+120,n===9?84:70,'#1f56c8',INK)
   r(x+30,700,130,36,'#f4ead0',4,4);txt(n===9?'BRUNO':['','TOBI','LUKAS','PAUL','MAX','ELIAS','FINN','JONAS','BEN','','LEON','NOAH'][n]||'',x+95,718,22,INK,0)
   // shelf with boots / bag
   r(x+14,860,162,14,'#8a5a34',3);o(x+65,900,34,16,'#1e1e26',4);o(x+125,900,34,16,'#1e1e26',4);r(x+40,950,110,70,n%3?'#26324f':'#1f56c8',4,10)}
  const L=[1,2,3,4,5],R=[7,8,9,10,11]
  L.forEach((n,i)=>locker(60+i*200,n));R.forEach((n,i)=>locker(1590+i*200,n))
  r(-320,380,370,680,'#b77a45',7,6);r(2590,380,340,680,'#b77a45',7,6)
  glow(NINE.x,NINE.y-60,180,'#ffe9a066')
  // tactics board (centre)
  r(1080,400,440,340,'#f4f4f0',8,10);r(1100,420,400,260,'#3fae4a',4,4);line('#ffffff',3,1300,420,1300,680);o(1300,550,46,46,'',3,0,'#ffffff')
  r(1100,500,40,100,'',3,0,'#ffffff');r(1460,500,40,100,'',3,0,'#ffffff')
  for(const [x,y] of [[1180,480],[1210,600],[1260,520],[1350,460],[1380,630]] as any){line('#211424',5,x-10,y-10,x+10,y+10);line('#211424',5,x+10,y-10,x-10,y+10)}
  for(const [x,y] of [[1420,520],[1440,600],[1330,560]] as any)o(x,y,11,11,'',5,0,'#e3262f')
  c.beginPath();c.moveTo(1260,520);c.quadraticCurveTo(1340,480,1420,500);c.lineWidth=5;c.strokeStyle='#ffd23f';c.setLineDash([12,10]);c.stroke();c.setLineDash([])
  p('#ffd23f',0,1420,500,1398,486,1402,512)
  txt('FINALE!',1300,710,48,'#e3262f',0);r(1160,740,16,300,'#8a8f9a',5);r(1424,740,16,300,'#8a8f9a',5)
  // lamps (pendants) with warm glow
  for(const [lx,ly] of LAMPS){line('#211424',4,lx,-320,lx,ly-40);p('#2a2f48',6,lx-70,ly,lx+70,ly,lx+40,ly-50,lx-40,ly-50);o(lx,ly+4,40,14,'#fff3c0',4);glow(lx,ly+40,420,'#ffd89a88')}
  r(-320,1040,LW+640,500,'#6a4226',0)
 }
 if(j===1){
  r(-320,1050,LW+640,LH,grad(0,1050,0,1500,'#b9824c','#d39a5e'),0)
  for(let k=-14;k<=14;k++){const xb=1300+k*240,xt=1300+(xb-1300)*(1050-LVP)/(1500-LVP);line('#9a6a3c',3,xt,1050,xb,1500)}
  for(let y=1060,d=14;y<1500;y+=d,d*=1.18)line('#a8743f88',2,-320,y,LW+320,y)
  r(-320,1040,LW+640,22,'#4a2e1a',4)
  // back bench (baked; seated characters get benchFront drawn over them)
  c.beginPath();c.roundRect(80,SEATY,2440,34,6);c.fillStyle='#c8874e';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
  r(90,SEATY+34,2420,BENCHY-SEATY-34,'#8a5a34',6)
  for(let x=140;x<2480;x+=160)line('#6a4226',3,x,SEATY+40,x,BENCHY-6)
  // stuff on the bench: towels, boots, ball
  for(const [x,col] of [[300,'#ffffff'],[1000,'#ffd23f'],[1720,'#ffffff'],[2350,'#9fd8ff']] as any){r(x,SEATY-40,120,42,col,5,12);line('#00000022',3,x+10,SEATY-20,x+110,SEATY-20)}
  for(const x of [640,1500]){o(x,SEATY-18,30,16,'#1e1e26',4);o(x+56,SEATY-18,30,16,'#1e1e26',4)}
  o(2000,SEATY-34,34,34,'#ffffff',5);o(2000,SEATY-34,11,11,'#22202a',0)
  // water crate (front left) + laundry basket (front right)
  const S=(x,y,s,fn)=>{c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()}
  S(260,1420,lockS(1420),()=>{r(-150,-170,300,170,'#1f56c8',6,10);for(let k=0;k<5;k++)r(-130+k*54,-250,40,110,'#9fe2ff',4,10)})
  S(2380,1440,lockS(1440),()=>{p('#e9d4a0',6,-170,-220,170,-220,140,0,-140,0);for(let k=0;k<6;k++)line('#b89a62',4,-150+k*60,-210,-125+k*52,-10);r(-130,-270,200,70,'#f4f6fb',5,20);txt('9',-30,-236,40,'#1f56c8',0)})
 }
 if(j===2){for(const x of [-60,2560]){r(x,-300,100,1900,'#3a2418',8);r(x+(x<0?100:-30),-300,30,1900,'#6a4226',0)}}
})
