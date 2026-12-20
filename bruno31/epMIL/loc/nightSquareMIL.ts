// nightSquareMIL — old-town square at NIGHT in light rain (day 50, 20:00 → 24:00). Painted directly in night colours: use look
//  'inside' (no extra grade) or lookChars only lightly; add light passes at LAMPS / SHOPGLOW / CLOCK and rain(c,t,a) from props.
//  layer 0: deep navy sky with low rain clouds, distant roofs + church spire, a few lit windows.
//  layer 1: a row of gabled houses across the back with CLOSED shops on the ground floor (shutters, "GESCHLOSSEN" signs, one bakery
//           with a dim window, a pharmacy green cross), deep WET cobbled square in perspective with long lamp reflections and puddles,
//           a tall PUBLIC CLOCK on a cast-iron post (face WITHOUT hands → scene draws sqClockHands), bus stop shelter (left) with a lit
//           ad panel + "H" sign, 3 street lamps, bench, bin.
//  layer 2: a dark lamp post at the right edge + blurred wet bollard bottom-left (only at Z<.9).
// Depth: the square is deep. Character height = 640*sqS(y) (s = 1 at y 1430, ≈.33 at the shop fronts y 1010).
// Camera: use Z ≥ .9 (the sky is on the far layer only: at Z .8 the top corners show the canvas edge). Z .9 → fx 1250..1350; Z 1 → fx 1000..1600.
import {registerLoc,LW,LH} from '../kit'
const INKC='#211424'
export const SVP=800, SQFLOOR=1430
export const sqS=(y:number)=>Math.max(.05,(y-SVP)/(SQFLOOR-SVP))
export const SHOPBASE=1010                                         // ground line of the house row (layer 1)
export const CLOCK={x:1840,y:430,r:120,base:1150}                  // public clock face centre/radius (layer 1) + post foot y
export const LAMPS=[[700,560],[2330,470],[120,520]]                // lamp heads (layer 1) for light passes
export const SHOPGLOW=[[1180,880],[1990,880]]                      // dim lit shop windows (bakery, pharmacy)
export const BUS={x0:-60,x1:520,base:1260,top:820}                 // bus stop shelter (layer 1); people can stand inside at y≈1240
export const BENCH=[1320,1230]                                     // bench centre (feet y) — free spot for Bruno sitting/standing
export const PUDDLES=[[1100,1330,170],[1600,1400,220],[700,1240,120],[2050,1290,150]] // [x,y,rx] ripple spots for the scene
export function sqClockHands(c,h,m,s=-1,X=CLOCK.x,Y=CLOCK.y,R=CLOCK.r){c.save();c.lineCap='round';c.strokeStyle=INKC
 const ha=((h%12)+m/60)/12*Math.PI*2-Math.PI/2,ma=m/60*Math.PI*2-Math.PI/2
 c.lineWidth=R*.1;c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(ha)*R*.48,Y+Math.sin(ha)*R*.48);c.stroke()
 c.lineWidth=R*.065;c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(ma)*R*.76,Y+Math.sin(ma)*R*.76);c.stroke()
 if(s>=0){const sa=s/60*Math.PI*2-Math.PI/2;c.strokeStyle='#e5302a';c.lineWidth=R*.028;c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(sa)*R*.84,Y+Math.sin(sa)*R*.84);c.stroke()}
 c.fillStyle='#c9a24a';c.beginPath();c.arc(X,Y,R*.08,0,7);c.fill();c.lineWidth=3;c.strokeStyle=INKC;c.stroke();c.restore()}

registerLoc('nightSquareMIL',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-320,-20,LW+640,LH+40,grad(0,0,0,1000,'#0b1030','#1a2250','#2c3466','#3a3f6e'),0)
  for(const [x,y,w] of [[200,160,420],[900,110,380],[1600,190,460],[2400,130,400],[-200,260,300],[1250,300,300]]){o(x,y,w,50,'#2a3060',0);o(x+w*.3,y-24,w*.4,40,'#323a6c',0)}
  glow(1500,120,500,'#5a64a033')
  // distant roofs + spire
  rnd();for(let x=-320;x<LW+320;){const w=120+rnd()*160,h=220+rnd()*200,y=980-h;p('#1a1f42',4,x,980,x,y,x+w/2,y-90,x+w,y,x+w,980);for(let k=0;k<3;k++)if(rnd()<.4)r(x+20+k*(w/3),y+40+rnd()*100,22,30,'#ffcf7a',0);x+=w}
  p('#151a3a',5,520,980,520,420,560,140,600,420,600,980);o(560,470,20,20,'#ffe0a0',3)
  r(-320,930,LW+640,200,'#12163a',0)
 }
 if(j===1){
  // ---- house row (gabled facades) with closed shops
  const H=[[-300,330,'#3a3a64',380],[30,360,'#4a3a5e',300],[390,330,'#2f4a5e',350],[720,420,'#5a3a4a',270],[1140,360,'#3a4a5a',330],[1500,280,'#4a4060',380],[1780,400,'#2f4258',300],[2180,340,'#503a52',360],[2520,400,'#3a4460',310]]
  rnd()
  for(const [x,w,col,top] of H){const base=SHOPBASE
   p(col,7,x,base,x,top,x+w/2,top-150,x+w,top,x+w,base)
   for(let fl=0;fl<2;fl++)for(let k=0;k<3;k++){const wx=x+w*(.18+k*.28)-26,wy=top+40+fl*170,lit=rnd()<.35
    r(wx,wy,52,90,lit?'#ffcf7a':'#1a1e3c',5,4);if(lit)glow(wx+26,wy+45,90,'#ffcf7a55');line('#0e1028',3,wx+26,wy,wx+26,wy+90);r(wx-6,wy+90,64,10,'#2a2440',3)}
   // ground floor: shop with rolled-down shutter
   r(x+20,top+360,w-40,base-top-360,'#262640',5)
   const sx=x+40,sw=w-80,sy=Math.max(top+420,base-250);r(sx,sy,sw,base-sy,'#7a7e8e',6);for(let yy=sy+14;yy<base;yy+=18)line('#5a5e6e',3,sx,yy,sx+sw,yy)
   r(sx,sy-60,sw,46,'#1a1a30',4,4)}
  // shop signs
  txt('BÄCKEREI',1320,SHOPBASE-300,30,'#ffd98a','#1a1a30');txt('MODE',580,SHOPBASE-300,30,'#e8c0d0','#1a1a30');txt('BÜCHER',890,SHOPBASE-300,30,'#c0e0ff','#1a1a30');txt('APOTHEKE',1980,SHOPBASE-300,28,'#9affb0','#1a1a30')
  // closed signs on shutters
  for(const x of [580,890,2350,180]){r(x-70,SHOPBASE-170,140,46,'#fff4e0',4,6);txt('GESCHLOSSEN',x,SHOPBASE-147,17,'#c0392b',0)}
  // bakery: dim lit window instead of a shutter (warm), pharmacy green cross
  r(1180-110,SHOPBASE-220,220,200,'#ffcf7a',6);glow(1180,SHOPBASE-120,260,'#ffcf7a66');for(let k=0;k<3;k++)o(1110+k*70,SHOPBASE-70,26,16,'#c8873a',4)
  r(1990-110,SHOPBASE-220,220,200,'#2a3a4a',6);glow(1990,SHOPBASE-120,200,'#9affb044');p('#3aff7a',4,1975,780,2005,780,2005,805,2030,805,2030,835,2005,835,2005,860,1975,860,1975,835,1950,835,1950,805,1975,805)
  // ---- wet cobbled square (perspective)
  r(-320,SHOPBASE,LW+640,LH-SHOPBASE+20,grad(0,SHOPBASE,0,1500,'#2a2c4c','#33365a','#3c3e62'),6)
  c.save();c.globalAlpha=.4;for(let x=-2400;x<LW+2400;x+=150)line('#1e2040',3,1300+(x-1300)*.3,SHOPBASE,x,1500)
  for(let y=SHOPBASE+10,k=0;y<1500;k++,y+=10+k*5)line('#1e2040',3,-320,y,LW+320,y);c.restore()
  // long reflections of the lamps, shop windows and clock (wet ground)
  c.save();c.globalCompositeOperation='lighter'
  for(const [x,w,col] of [[700,90,'#ffcf7a'],[2330,110,'#ffcf7a'],[120,90,'#ffcf7a'],[1180,120,'#ffcf7a'],[1990,90,'#5aff9a'],[1840,60,'#fff2d0'],[260,70,'#9ad0ff']]){
   const g=grad(0,SHOPBASE,0,1500,col+'66',col+'00');c.fillStyle=g;for(let k=0;k<6;k++){c.globalAlpha=.6-k*.08;c.fillRect(x-w/2+(k%2?8:-8),SHOPBASE+10+k*70,w*(1-k*.08),60)}}
  c.restore()
  for(const [x,y,rx] of PUDDLES){o(x,y,rx,rx*.16,'#1a1e44',0);c.save();c.globalAlpha=.5;o(x-rx*.2,y-2,rx*.5,rx*.05,'#7a84c0',0);c.restore()}
  // ---- bus stop shelter (left)
  const B=BUS;r(B.x0,B.top,B.x1-B.x0,24,'#5a6270',6);line('#9aa3ad',10,B.x0+20,B.top,B.x0+20,B.base);line('#9aa3ad',10,B.x1-20,B.top,B.x1-20,B.base)
  c.save();c.globalAlpha=.25;r(B.x0+30,B.top+24,B.x1-B.x0-60,B.base-B.top-60,'#bfe6ff',0);c.restore()
  r(B.x1-200,B.top+70,150,260,'#fff6d8',6,4);glow(B.x1-125,B.top+200,240,'#fff2c066');txt('WURST',B.x1-125,B.top+130,28,'#e5302a','#211424');txt('SOSSE?',B.x1-125,B.top+170,24,'#211424',0)
  txt('bald',B.x1-125,B.top+220,22,'#7a6a6a',0,'700 ')
  r(B.x0+60,B.base-130,300,26,'#7a4a2a',5,4);line('#3a3a44',8,B.x0+90,B.base-104,B.x0+90,B.base);line('#3a3a44',8,B.x0+330,B.base-104,B.x0+330,B.base)
  line('#9aa3ad',10,B.x1+60,B.base,B.x1+60,B.top-60);o(B.x1+60,B.top-90,46,46,'#ffd21e',6);txt('H',B.x1+60,B.top-90,46,'#1f7a3a',0)
  // ---- street lamps
  for(const [x,y] of LAMPS){const base=x<200?1200:x<1000?1110:1280;line('#1a1a2a',14,x,base,x,y+20);p('#2a2a3a',6,x-40,y+20,x+40,y+20,x+26,y-40,x-26,y-40);o(x,y+14,30,12,'#fff2c0',4);glow(x,y+30,260,'#ffcf7a88');glow(x,y+20,70,'#fff6d8ee')
   o(x,base+4,50,10,'#14142a',0)}
  // ---- public clock on a cast-iron post
  const C=CLOCK;line('#14142a',22,C.x,C.base,C.x,C.y+C.r);r(C.x-36,C.base-60,72,60,'#1a1a2a',6,8);o(C.x,C.base+4,70,12,'#101024',0)
  for(let k=0;k<4;k++)o(C.x,C.y+C.r+40+k*90,26,14,'#24243a',5)
  o(C.x,C.y,C.r+26,C.r+26,'#1e2a24',8);o(C.x,C.y,C.r+12,C.r+12,'#c9a24a',6);o(C.x,C.y,C.r,C.r,'#fff6dc',5);glow(C.x,C.y,C.r*2.2,'#fff2c044')
  for(let k=0;k<12;k++){const a=k/12*Math.PI*2;line(INKC,k%3?4:8,C.x+Math.cos(a)*(C.r-8),C.y+Math.sin(a)*(C.r-8),C.x+Math.cos(a)*(C.r-(k%3?22:32)),C.y+Math.sin(a)*(C.r-(k%3?22:32)))}
  for(const [n,a] of [['XII',-Math.PI/2],['III',0],['VI',Math.PI/2],['IX',Math.PI]])txt(n,C.x+Math.cos(a)*C.r*.66,C.y+Math.sin(a)*C.r*.66,C.r*.2,INKC,0,'800 ')
  p('#1e2a24',6,C.x-30,C.y-C.r-26,C.x+30,C.y-C.r-26,C.x,C.y-C.r-80);o(C.x,C.y-C.r-86,10,10,'#c9a24a',4)
  // ---- bench + bin
  const [bx,by]=BENCH;r(bx-150,by-70,300,22,'#5a3a2a',5,4);r(bx-150,by-130,300,18,'#5a3a2a',5,4);line('#1a1a2a',8,bx-120,by-48,bx-120,by);line('#1a1a2a',8,bx+120,by-48,bx+120,by);o(bx,by+4,170,10,'#14142a',0)
  r(2560,1220,90,120,'#2a4a3a',6,10);r(2552,1206,106,20,'#1a2a24',5,6)
 }
 if(j===2){line('#0c0c18',40,2560,1600,2560,-60);o(2560,-40,70,40,'#0c0c18',0)
  r(-60,1360,120,220,'#14142a',7,30);o(0,1360,62,20,'#2a2a44',5)}
})
