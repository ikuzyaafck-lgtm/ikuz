// zoneMIL — FUSSGÄNGERZONE in the city centre (used in P2 for the cart montage and again later, also at NIGHT).
// Layer 0 = sky + clouds/sun, a cluster of glass office towers behind (crane on one), a row of colourful 4-storey town houses
//           with shops on the ground floor (German signs, no brands: BUCHLADEN, APOTHEKE, EISCAFÉ, MODE, BLUMEN, SCHUHE,
//           OPTIKER, BÄCKEREI), awnings, display windows, flower boxes, a church spire between towers.
// Layer 1 = deep cobbled pedestrian street in perspective (zoneS(y): h = 640*zoneS(y)), granite centre band, fountain
//           (FOUNTAIN, animate with fountainWater), street lamps (ZLAMPS), benches, round planters with trees, bins, bike rack,
//           "FUSSGÄNGERZONE" sign, U-Bahn entrance (right back), pigeons. Cart spots ZCART[0..2] + walking lane kept FREE.
// Layer 2 = sparse foreground: lamp post + flower tub at the left/right edges (only visible at Z<1), blurred.
// NIGHT: draw lookBg(c,'night') then zoneLights(c,v,n,t) (n = nightAmt(L)): lit shop windows, upper flats, tower windows,
//        lamp heads + light cones. Works for 'evening' (n .35) too. Day: nothing extra needed.
// Camera: Z .8–2.2; at Z .8 use fy 700..820 (sky top / floor bottom are filled -300..LW+300).
import {registerLoc,LW,LH,light,cone} from '../kit'
const {sin,cos,PI,max,min}=Math
export const ZVP=830, ZFLOOR=1430
export const zoneS=(y:number)=>max(.05,(y-ZVP)/(ZFLOOR-ZVP))
// cart spots (layer 1): wurstCart(c,x,y,s,...) with s = zoneS(y)*1.05; staff behind at h 640*s. ZCART[0] = hero spot (front centre-right)
export const ZCART=[{x:1480,y:1330,s:zoneS(1330)},{x:560,y:1150,s:zoneS(1150)},{x:2120,y:1135,s:zoneS(1135)}]
// FOUNTAIN (layer 1): basin centre + rx/ry, jet top; benches, lamps (head [x,y], base y), planters with trees
export const FOUNTAIN={x:1060,y:1105,rx:250,ry:52,top:860}
export const ZLAMPS=[{x:300,y:1290,head:780},{x:1780,y:1060,head:780},{x:2440,y:1360,head:640}]
export const BENCHES=[[1640,1110],[180,1120]],PLANTERS=[[880,1290],[2560,1175]]
export const UBAHN={x:2330,y:1030},ZSIGN=[90,1200]
// walk lane for passers-by (layer 1): y 1390–1450 front, y 1020–1060 back (people at h 640*zoneS(y))
export const LANE_FRONT=1420,LANE_BACK=1040
// far layer: houses with shops (x,w,top), shop window rects, upper windows (lit at night: every 2nd/3rd), tower windows
const SH=[['BUCHLADEN','#2f6fd8'],['APOTHEKE','#2fa84f'],['EISCAFÉ','#ff6fa0'],['MODE','#7a4ad8'],['BLUMEN','#ff8a2a'],['SCHUHE','#e5302a'],['OPTIKER','#1fa0a8'],['BÄCKEREI','#c07a2a']]
const HCOL=['#f6d36b','#f19a82','#9fd0e8','#f4ead2','#b9e09a','#f7b8c8','#e8c9a0','#c9d4f2']
export const HOUSES=SH.map(([name,col],i)=>({x:-300+i*400,w:400,top:380+((i*73)%5)*34,col:HCOL[i],name,sc:col}))
export const SHOPWIN:number[][]=[],UPWIN:number[][]=[],TOWERWIN:number[][]=[]
HOUSES.forEach((H,i)=>{SHOPWIN.push([H.x+40,850,170,190]);SHOPWIN.push([H.x+250,850,110,190])
 for(let f=0;f<3;f++)for(let k=0;k<3;k++)UPWIN.push([H.x+48+k*112,H.top+120+f*130,80,92,(i*3+f*5+k*7)%3===0?1:0])})
export const TOWERS=[{x:-200,w:420,top:120,col:'#7fb4e0'},{x:330,w:300,top:250,col:'#9cc6e6'},{x:900,w:380,top:40,col:'#5f9fd6'},{x:1500,w:300,top:200,col:'#8fbfe3'},{x:1950,w:440,top:70,col:'#6aa8dc'},{x:2500,w:420,top:180,col:'#8ab8de'}]
TOWERS.forEach((T,i)=>{for(let y=T.top+40;y<620;y+=48)for(let x=T.x+24;x<T.x+T.w-40;x+=56)TOWERWIN.push([x,y,(x*7+y*3+i)%9===0?1:0])})
const INK='#211424'
registerLoc('zoneMIL',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-320,-320,LW+640,LH+640,grad(0,-300,0,900,'#2a62c8','#5aa2ea','#bfe6ff','#fff4dc'),0)
  glow(2250,170,420,'#fff6d0cc');o(2250,170,64,64,'#fff6cc',0)
  for(let i=0;i<7;i++){const x=-150+i*460,y=120+50*sin(i*1.9);o(x,y,150,40,'#ffffff',0);o(x+60,y-24,90,40,'#ffffff',0);o(x-55,y+6,70,26,'#f2f8ff',0)}
  for(let i=0;i<6;i++){const x=600+i*60+(i%2)*24,y=200+(i%3)*24;line(INK,4,x-12,y,x,y+7,x+12,y)}
  // church spire between towers
  p('#9a5a4a',6,1700,640,1760,160,1820,640);r(1690,640,140,400,'#c9b49a',6);o(1760,520,28,28,'#fffaf0',5)
  // office towers (glass, mullions, reflections), crane on tower 2
  TOWERS.forEach((T,i)=>{r(T.x,T.top,T.w,1100-T.top,grad(T.x,0,T.x+T.w,0,T.col,'#d8ecfa',T.col),7)
   c.save();c.beginPath();c.rect(T.x,T.top,T.w,1100-T.top);c.clip()
   for(let x=T.x+50;x<T.x+T.w;x+=56)line('#ffffff66',3,x,T.top,x,1100)
   for(let y=T.top+40;y<1100;y+=48)line('#3a6a9a55',3,T.x,y,T.x+T.w,y)
   p('#ffffff40',0,T.x+T.w*.15,T.top,T.x+T.w*.45,T.top,T.x+T.w*.05,1100,T.x-T.w*.25,1100);c.restore()
   r(T.x-8,T.top-26,T.w+16,30,'#5a6a82',6,4)
   if(i===2){r(T.x+T.w*.3,T.top-120,T.w*.4,100,'#4a5870',5);line('#ff4a3a',5,T.x+T.w/2,T.top-120,T.x+T.w/2,T.top-180);o(T.x+T.w/2,T.top-186,8,8,'#ff4a3a',3)}})
  // crane
  line('#ffcf3f',14,2200,60,2200,620);line(INK,4,2192,60,2192,620);line(INK,4,2208,60,2208,620);line('#ffcf3f',12,1980,70,2560,70);line(INK,4,1980,62,2560,62)
  for(let x=2000;x<2560;x+=40)line(INK,3,x,62,x+20,78);line(INK,3,2420,70,2420,260);r(2400,260,40,30,'#5a6070',4)
  // row of town houses with shops
  HOUSES.forEach((H,i)=>{const {x,w,top}=H
   r(x,top,w,1260-top,H.col,7)
   // gable / roof
   if(i%2)p('#b0483a',7,x-10,top+10,x+w/2,top-150,x+w+10,top+10);else{r(x-10,top-40,w+20,50,'#8a4a3a',7,6);r(x+w*.6,top-110,40,80,'#8a4a3a',5)}
   if(i%2)o(x+w/2,top-50,34,34,'#fffaf0',5)
   // upper windows with flower boxes (some)
   for(let f=0;f<3;f++)for(let k=0;k<3;k++){const wx=x+48+k*112,wy=top+120+f*130;r(wx-6,wy-6,92,104,'#fffaf0',5,6);r(wx,wy,80,92,grad(0,wy,0,wy+92,'#8fc6ec','#4f86c0'),4,4)
    line('#fffaf0',5,wx+40,wy,wx+40,wy+92);if((i+f+k)%3===0){r(wx-4,wy+88,88,18,'#8a5a3a',4,4);for(let m=0;m<4;m++)o(wx+8+m*22,wy+84,10,10,['#ff4f7a','#ffcf3f','#ff8a3a','#c45bff'][(m+i)%4],3)}}
   // sign band + awning
   r(x+10,760,w-20,78,H.sc,6,8);txt(H.name,x+w/2,800,H.name.length>8?40:48,'#fff',INK)
   for(let k=0;k<8;k++){const a=x+20+k*(w-40)/8,b=a+(w-40)/8;c.beginPath();c.moveTo(a,840);c.lineTo(b,840);c.lineTo(b-4,880);c.quadraticCurveTo((a+b)/2,898,a+4,880);c.closePath();c.fillStyle=k%2?'#fffaf0':H.sc;c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke()}
   // display windows + door
   r(x+40,850,170,190,grad(0,850,0,1040,'#d9f0ff','#9cc6e0'),6,4);r(x+250,850,110,190,grad(0,850,0,1040,'#d9f0ff','#9cc6e0'),6,4)
   r(x+220,870,22,170,'#5a4a3a',4);
   // wares by shop type (in the big window)
   const wx=x+40,wy=850
   if(i===0)for(let k=0;k<6;k++)r(wx+16+k*24,wy+100-(k%3)*12,20,80+(k%3)*12,['#e5302a','#2f6fd8','#ffcf3f','#2fa84f'][k%4],3)
   if(i===1){r(wx+60,wy+50,50,90,'#2fa84f',4,4);line('#fff',10,wx+85,wy+70,wx+85,wy+120);line('#fff',10,wx+62,wy+95,wx+108,wy+95)}
   if(i===2)for(let k=0;k<3;k++){p('#e8b060',3,wx+30+k*50,wy+170,wx+48+k*50,wy+110,wx+12+k*50,wy+110);o(wx+30+k*50,wy+100,20,20,['#ffb3c8','#fff3c0','#8a5a3a'][k],3)}
   if(i===3)for(let k=0;k<2;k++){o(wx+55+k*70,wy+50,16,16,'#f2d0b0',3);p(['#7a4ad8','#ff6fa0'][k],3,wx+35+k*70,wy+70,wx+75+k*70,wy+70,wx+85+k*70,wy+180,wx+25+k*70,wy+180)}
   if(i===4)for(let k=0;k<7;k++){line('#2fa84f',4,wx+30+k*20,wy+180,wx+30+k*20,wy+110);o(wx+30+k*20,wy+104,12,12,['#ff4f7a','#ffcf3f','#c45bff','#ff8a3a'][k%4],3)}
   if(i===5)for(let k=0;k<3;k++)p(['#e5302a','#2a2a34','#ffcf3f'][k],3,wx+20+k*48,wy+170-k*30,wx+60+k*48,wy+170-k*30,wx+64+k*48,wy+150-k*30,wx+36+k*48,wy+140-k*30,wx+20+k*48,wy+150-k*30)
   if(i===6)for(let k=0;k<3;k++){o(wx+50+k*36,wy+80+k*30,12,10,'#cfe8f5',3);o(wx+76+k*36,wy+80+k*30,12,10,'#cfe8f5',3)}
   if(i===7)for(let k=0;k<5;k++)o(wx+28+k*28,wy+150-(k%2)*30,22,14,['#d89a50','#c07a3a','#e8b060'][k%3],3)
   // little A-board in front of every 2nd shop
   if(i%2===0){p('#2a2a34',5,x+300,1100,x+330,1010,x+360,1100);txt(['ANGEBOT','HEUTE','-20 %','NEU'][i/2|0],x+330,1050,16,'#fff',0)}
   r(x,1040,w,220,'#cbb79a',0)})
  for(let k=0;k<=8;k++)line(INK,6,-300+k*400,380,-300+k*400,1040)
  line(INK,7,-320,1040,2920,1040)
 }
 if(j===1){
  // floor: perspective cobbles
  const y0=980
  r(-320,y0,LW+640,LH-y0+340,grad(0,y0,0,1500,'#cdb89c','#dcc6a6','#e6d2b2'),0)
  line(INK,6,-320,y0,LW+320,y0)
  // cobble rows (spacing grows with depth scale) + converging joints
  c.save();c.beginPath();c.rect(-320,y0,LW+640,LH);c.clip()
  let y=y0+6,row=0
  while(y<1600){const s=zoneS(y),dy=34*s+3;line('#b39c7e',2+3*s,-320,y,LW+320,y)
   const step=110*s+12;for(let x=-320+(row%2)*step/2;x<LW+320;x+=step)line('#b39c7e',2+2*s,x,y,x,y+dy);y+=dy;row++}
  // granite centre band (lighter slabs) converging to VP
  const vx=1300,band=(yy)=>[vx-(700)*zoneS(yy),vx+(700)*zoneS(yy)]
  c.beginPath();const [a0,b0]=band(y0),[a1,b1]=band(1600);c.moveTo(a0,y0);c.lineTo(b0,y0);c.lineTo(b1,1600);c.lineTo(a1,1600);c.closePath();c.fillStyle='#ece2d0';c.fill()
  for(let yy=y0+10;yy<1600;yy+=60*zoneS(yy)+6){const [a,b]=band(yy);line('#c9bba4',2+3*zoneS(yy),a,yy,b,yy)}
  line('#b9a88e',5,a0,y0,a1,1600);line('#b9a88e',5,b0,y0,b1,1600)
  // drain gutter lines
  for(const sx of [-1,1]){const bx=(yy)=>vx+sx*1250*zoneS(yy);line('#9a8a72',8,bx(y0),y0,bx(1600),1600)}
  c.restore()
  // corner buildings at both edges (nearer than the shop row; they hide the far-layer edges at Z .8)
  for(const sd of [-1,1]){const x0=sd<0?-320:2370,w=550,cx=sd<0?x0+w:x0
   r(x0,-320,w,1340,sd<0?'#c0583e':'#7aa0c8',8);for(let yy=-300;yy<1000;yy+=44)line(sd<0?'#a0442e55':'#5a80a855',3,x0,yy,x0+w,yy)
   for(let f=0;f<5;f++){const wy=-200+f*190,wx=sd<0?x0+w-190:x0+60;r(wx-8,wy-8,146,156,'#fffaf0',6,6);r(wx,wy,130,140,grad(0,wy,0,wy+140,'#8fc6ec','#4f86c0'),5,4);line('#fffaf0',6,wx+65,wy,wx+65,wy+140)}
   r(sd<0?x0+w-230:x0+40,800,190,200,grad(0,800,0,1000,'#d9f0ff','#9cc6e0'),6,4)
   r(sd<0?x0+w-250:x0+20,730,230,64,sd<0?'#2a2a34':'#ffcf3f',6,8);txt(sd<0?'KIOSK':'CAFÉ',sd<0?x0+w-135:x0+135,762,40,sd<0?'#ffcf3f':INK,0)
   line(INK,8,cx,-320,cx,1000)}
  // shop-front shadow strip
  r(-320,y0,LW+640,16,'#00000022',0)
  const S=(x,yy,fn)=>{const s=zoneS(yy);c.save();c.translate(x,yy);c.scale(s,s);fn(s);c.restore()}
  const shadowE=(x,yy,w)=>{c.save();c.globalAlpha=.22;o(x,yy,w,w*.16,INK,0);c.restore()}
  // FUSSGÄNGERZONE sign (left back)
  S(ZSIGN[0],ZSIGN[1],()=>{line('#7a8494',14,0,0,0,-520);line(INK,4,-7,0,-7,-520);r(-120,-640,240,150,'#ffffff',7,10);r(-110,-630,220,130,'#2f6fd8',4,8)
   o(-40,-585,14,14,'#fff',0);line('#fff',10,-40,-570,-40,-530);line('#fff',8,-40,-530,-56,-505);line('#fff',8,-40,-530,-24,-505);o(30,-585,12,12,'#fff',0);line('#fff',9,30,-572,30,-536)
   r(-140,-470,280,56,'#fffaf0',5,6);txt('FUSSGÄNGERZONE',0,-442,26,INK,0)})
  // U-Bahn entrance (right back)
  S(UBAHN.x,UBAHN.y,()=>{r(-210,-40,420,60,'#8a93a6',6,4);for(let k=0;k<4;k++)line('#5a6070',5,-200,-30+k*14,200,-30+k*14)
   line('#c9ccd6',10,-210,-40,-210,-160);line('#c9ccd6',10,210,-40,210,-160);line('#c9ccd6',10,-210,-160,210,-160)
   line('#7a8494',14,-260,0,-260,-420);r(-310,-520,100,100,'#2f6fd8',6,10);txt('U',-260,-470,70,'#fff',0)})
  // bike rack (back right)
  S(1960,1050,()=>{for(let k=0;k<4;k++){c.beginPath();c.arc(k*90,-60,50,PI,0);c.lineWidth=10;c.strokeStyle='#8a93a6';c.stroke();c.lineWidth=3;c.strokeStyle=INK;c.stroke()}
   for(const k of [0,2]){c.save();c.translate(k*90+20,-10);o(-60,-40,46,46,'',7);o(60,-40,46,46,'',7);line(['#e5302a','#2fa84f'][k/2],9,-60,-40,0,-90,60,-40,-20,-40,0,-90);line(INK,6,0,-90,-10,-120);line(INK,8,-30,-124,10,-124);c.restore()}})
  // lamps
  ZLAMPS.forEach((L,i)=>S(L.x,L.y,(s)=>{const H=(L.y-L.head)/s;shadowE(0,0,70);r(-26,-30,52,30,'#2a3a4a',5,6);line('#2a3a4a',16,0,-30,0,-H+40);line('#4a5a6a',6,4,-30,4,-H+40)
   p('#2a3a4a',6,-50,-H+40,50,-H+40,30,-H-20,-30,-H-20);r(-38,-H+40,76,40,'#fff6c8',5,6);p('#2a3a4a',6,-34,-H-20,34,-H-20,0,-H-60);o(0,-H-66,8,8,'#2a3a4a',3)
   if(i===0){r(30,-H+180,130,180,'#e5302a',5,6);txt('SALE',95,-H+270,30,'#fff',0)}}))
  // benches
  BENCHES.forEach(([x,yy])=>S(x,yy,()=>{shadowE(0,0,200);for(const k of [-150,150]){line('#2a3a4a',12,k,0,k,-90);line('#2a3a4a',12,k,-90,k-10,-190)}
   for(let k=0;k<3;k++)r(-190,-110+k*26-60*(k>1?1:0),380,20,'#b0703a',5,6);r(-190,-200,380,22,'#b0703a',5,6);r(-190,-160,380,22,'#c0803a',5,6)}))
  // planters with trees
  PLANTERS.forEach(([x,yy])=>S(x,yy,()=>{shadowE(0,0,180);line('#6a4a2a',30,0,-140,0,-520);line(INK,5,-15,-140,-15,-520)
   o(0,-640,230,180,'#3fa04a',7);o(-90,-560,130,100,'#4fb85a',0);o(90,-700,120,90,'#5cc866',0);for(let k=0;k<6;k++)o(-120+k*50,-620+(k%2)*60,16,16,'#ff7aa0',3)
   r(-150,-160,300,160,'#9aa3ad',7,14);r(-150,-160,300,30,'#b9c0c8',5,10);for(let k=0;k<5;k++)o(-100+k*50,-168,22,18,['#ff4f7a','#ffcf3f','#c45bff','#ff8a3a','#fff'][k],4)}))
  // bins
  for(const [x,yy] of [[1300,1060],[700,1395]])S(x,yy,()=>{shadowE(0,0,60);r(-40,-150,80,150,'#ff8a2a',6,8);r(-46,-160,92,20,'#5a6070',5,6);r(-20,-120,40,30,'#2a2a34',0,4)})
  // fountain basin (stone) — the water is drawn by fountainWater()
  S(FOUNTAIN.x,FOUNTAIN.y,()=>{const F=FOUNTAIN,s=zoneS(F.y),rx=F.rx/s,ry=F.ry/s
   shadowE(0,10,rx);o(0,0,rx,ry,'#b8b0a4',8);o(0,-34,rx,ry,'#d8d0c4',8);o(0,-34,rx-30,ry-10,'#4fb0d8',6);o(0,-38,rx-60,ry-20,'#7ccbe8',0)
   r(-60,-200,120,166,'#d8d0c4',7,8);o(0,-200,110,26,'#c8c0b4',7);r(-24,-300,48,100,'#d8d0c4',6,6);o(0,-300,60,16,'#c8c0b4',6)})
  // pigeons
  for(const [x,yy] of [[1230,1180],[1290,1200],[640,1260]])S(x,yy,()=>{o(0,-30,40,26,'#9aa3ad',5);o(34,-56,18,18,'#8a93a6',5);p('#ffcf3f',3,50,-56,66,-52,50,-48);line(INK,4,-6,-6,-6,0);line(INK,4,8,-6,8,0)})
 }
 if(j===2){
  // left: blurred lamp post + flower tub; right: tub + bollard (outside the usual frame at Z ≥ 1)
  line('#22303e',60,-120,1700,-120,-100);r(-230,-160,220,140,'#2a3a4a',8,12)
  r(-60,1260,400,300,'#8a6a5a',8,24);for(let k=0;k<6;k++)o(-20+k*70,1250,46,40,['#ff4f7a','#ffcf3f','#c45bff','#ff8a3a','#fff','#ff4f7a'][k],5)
  r(2340,1300,420,300,'#8a6a5a',8,24);for(let k=0;k<6;k++)o(2380+k*70,1290,46,40,['#ffcf3f','#ff4f7a','#fff','#c45bff','#ff8a3a','#ffcf3f'][k],5)
 }
})
// animated fountain water (layer-1 coords, inside v.mid)
export function fountainWater(c,t,a=1){const F=FOUNTAIN,s=zoneS(F.y);c.save();c.globalAlpha=.85*a;c.lineCap='round'
 for(let k=0;k<7;k++){const d=(k-3)*.32,u=(t*.9+k*.13)%1;c.strokeStyle='#cfeeff';c.lineWidth=7*s;c.beginPath();c.moveTo(F.x,F.y-310*s)
  c.quadraticCurveTo(F.x+d*160*s,F.y-(470+40*sin(t*3+k))*s,F.x+d*300*s,F.y-60*s);c.stroke()
  c.fillStyle='#ffffff';c.beginPath();c.arc(F.x+d*300*s*u,F.y-310*s-(1-(2*u-1)**2)*150*s+u*250*s,5*s,0,7);c.fill()}
 c.strokeStyle='#ffffffaa';c.lineWidth=4*s;for(let k=0;k<3;k++){const u=(t*.6+k/3)%1;c.globalAlpha=(1-u)*.7*a;c.beginPath();c.ellipse(F.x,F.y-36*s,(60+u*150)*s,(14+u*30)*s,0,0,7);c.stroke()}
 c.restore()}
// night/evening light pass: call right after lookBg (before characters). n = nightAmt(L) 0..1
export function zoneLights(c,v,n,t=0){if(n<=0)return
 v.far(()=>{c.save();c.globalCompositeOperation='lighter'
  for(const [x,y,w,h] of SHOPWIN){c.globalAlpha=.5*n;const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#ffcf7a');g.addColorStop(1,'#ff9a3a');c.fillStyle=g;c.fillRect(x,y,w,h)}
  for(const [x,y,w,h,on] of UPWIN)if(on){c.globalAlpha=.6*n;c.fillStyle='#ffd88a';c.fillRect(x,y,w,h)}
  for(const [x,y,on] of TOWERWIN)if(on){c.globalAlpha=.55*n;c.fillStyle='#ffe6a8';c.fillRect(x,y,36,22)}
  c.restore()
  for(const [x,y,w,h] of SHOPWIN)light(c,x+w/2,y+h,w*1.3,'#ffb050',.5*n)
  for(const H of HOUSES)light(c,H.x+H.w/2,800,160,'#ffffff',.25*n)})
 v.mid(()=>{for(const L of ZLAMPS){const s=zoneS(L.y),hy=L.head+ (L.y-L.head)*0+0;cone(c,L.x,hy+30*s,L.y,300*s,'#fff2c8',.4*n);light(c,L.x,hy+20*s,170*s,'#fff6d0',.9*n)}
  light(c,FOUNTAIN.x,FOUNTAIN.y-40,260,'#7fe0ff',.35*n)})}
