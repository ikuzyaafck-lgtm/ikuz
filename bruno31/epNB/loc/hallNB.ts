// hallNB — the KOCH-MEISTERSCHAFT hall (Nachbar Teil 3 finale): a big dark event hall, show lighting.
//  Painted as an indoor show at night: use look 'inside' (as painted). 'evening'/'night' make it moodier (only spots carry light).
//  layer 0: dark violet hall walls, lighting TRUSS with spot heads, GIANT red banner «KOCH-MEISTERSCHAFT» with gold letters,
//           LED backdrop screen behind the stage (big gold cup + «100.000 €»), side balconies with lights, haze.
//  layer 1: STAGE platform (floor y 760 back → 990 front edge, front face with LED strip down to 1060), centre steps, podium
//           with microphone (MIC), black polished hall floor 1060..1500 with reflections of the stage.
//           Cooking stations are NOT in the layer: draw them in the scene in depth order with hallStations(c,t,row) (see below).
//  layer 2: blurred speaker stacks at both lower edges.
// DEPTH: hallS(y) height factor (1 at y 1430). Character h = 640*hallS(feetY).
// STATIONS: 10 cooking stations, row 0 = back (feet y 830, 5 stations), row 1 = front (feet y 935, 5 stations). STATIONS[i]={x,y,s,row,n}.
//  A cook stands at (x,y) with h = 640*s, then hallStations(c,t,row) draws that row's counters (hides the cook's legs, flames + steam).
//  Order: cooks of row 0 → hallStations(c,t,0) → cooks of row 1 → hallStations(c,t,1). LENA_ST = Lena's station index (front centre).
// JURY: table on the hall floor in front of the stage (right). Draw the 3 jurors at JURY[k] (feet, h JURYH = seated look), then juryFront(c,t).
// AUDIENCE: AUD = rows [{y,h,x0,x1}] left/centre of the floor (feet y, fixed h: each row hides the legs of the row behind; draw back → front).
// Light: hallBeams(c,t,a) sweeping spotlight cones (inside v.mid), confetti(c,t,t0) screen-space confetti burst (after v.front()).
// Camera: Z .95 → fx 1250..1350, fy 700..900 (whole hall). Crane: from Z 1.1 fx 1300 fy 1150 (over the audience) to Z 1.4 fy 860 (stage).
//  Close: Z 2.2–2.8 on a station (e.g. Lena: fx STATIONS[LENA_ST].x, fy y-130). Layers filled -300..LW+300.
import {registerLoc,pen,LW,LH} from '../../epMIL/kit'
const {sin,cos,PI,max,min}=Math
export const HVP=560,HFLOOR=1430
export const hallS=(y:number)=>Math.max(.05,(y-HVP)/(HFLOOR-HVP))
export const STAGE={back:760,front:990,face:1060,x0:-320,x1:LW+320},MIC={x:1300,y:990}
export const STATIONS:any[]=[]
;[[830,[420,860,1300,1740,2180]],[935,[300,800,1300,1800,2300]]].forEach(([y,xs]:any,row)=>xs.forEach((x,i)=>STATIONS.push({x,y,s:hallS(y),row,n:row*5+i+1})))
export const LENA_ST=8                                             // front row, right of centre (x 1800)
export const JURY=[[2060,1235],[2260,1235],[2460,1235]],JURYH=300,JURYTABLE={x0:1950,x1:2570,top:1095,y:1250}
export const AUD=[{y:1330,h:290,x0:-260,x1:1760},{y:1415,h:320,x0:-280,x1:1800},{y:1505,h:350,x0:-300,x1:1840}]
export const TRUSS=[[300,70],[760,70],[1300,70],[1840,70],[2300,70]]   // spot heads (layer 1 coords, above the stage)
export const BANNER={x:1300,y:330},SCREEN={x:1300,y:650,w:1000,h:340}
registerLoc('hallNB',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-320,-20,LW+640,LH+40,grad(0,0,0,1100,'#120c28','#24183e','#34204a','#2a1a3a'),0)
  // side balconies with little lamps
  for(const sd of [-1,1]){const x0=sd<0?-320:1980;r(x0,560,940,26,'#3a2a54',5);r(x0,740,940,26,'#3a2a54',5);for(let k=0;k<9;k++){o(x0+60+k*100,600,10,10,'#ffcf7a',0);glow(x0+60+k*100,600,40,'#ffcf7a66');o(x0+60+k*100,780,10,10,'#ffcf7a',0)}}
  // LED backdrop screen: gold cup + 100.000 €
  const S=SCREEN;r(S.x-S.w/2-30,S.y-S.h/2-30,S.w+60,S.h+60,'#0c0818',7,10);r(S.x-S.w/2,S.y-S.h/2,S.w,S.h,grad(0,S.y-S.h/2,0,S.y+S.h/2,'#3a1a6a','#6a2a8a','#c0408a'),5)
  c.save();c.globalAlpha=.18;for(let x=S.x-S.w/2;x<S.x+S.w/2;x+=14)line('#000',2,x,S.y-S.h/2,x,S.y+S.h/2);c.restore()
  c.save();c.beginPath();c.rect(S.x-S.w/2,S.y-S.h/2,S.w,S.h);c.clip();for(let k=0;k<14;k++){const a=k/14*PI*2;c.globalAlpha=.25;p('#ffd84a',0,S.x,S.y-40,S.x+cos(a)*700,S.y-40+sin(a)*700,S.x+cos(a+.12)*700,S.y-40+sin(a+.12)*700)}c.restore()
  // cup
  const cx=S.x,cy=S.y-50;c.save();c.translate(cx,cy);c.scale(.62,.62);c.translate(-cx,-cy);p('#ffcf3f',7,cx-110,cy-110,cx+110,cy-110,cx+80,cy+20,cx+30,cy+50,cx+30,cy+90,cx+70,cy+110,cx-70,cy+110,cx-30,cy+90,cx-30,cy+50,cx-80,cy+20)
  o(cx-130,cy-50,40,50,'',12);o(cx+130,cy-50,40,50,'',12);o(cx-130,cy-50,40,50,'',0);line('#ffcf3f',8,cx-150,cy-90,cx-160,cy-40,cx-90,cy+10);line('#ffcf3f',8,cx+150,cy-90,cx+160,cy-40,cx+90,cy+10)
  line('#fff6c8',6,cx-60,cy-90,cx-50,cy-10);glow(cx,cy,300,'#ffd84a55');c.restore()
  txt('100.000 €',S.x,S.y+100,60,'#fff37a','#2a0c3a')
  // truss
  r(-320,30,LW+640,46,'#3a3a48',5);for(let x=-320;x<LW+320;x+=60)line('#6a6a7a',4,x,34,x+30,72,x+60,34)
  // giant banner
  const B=BANNER;line('#211424',5,B.x-560,76,B.x-560,B.y-70);line('#211424',5,B.x+560,76,B.x+560,B.y-70)
  p('#c0262e',8,B.x-640,B.y-70,B.x+640,B.y-70,B.x+610,B.y+70,B.x+640,B.y+96,B.x-640,B.y+96,B.x-610,B.y+70)
  r(B.x-630,B.y-60,1260,12,'#e8a62a',0);r(B.x-630,B.y+66,1260,12,'#e8a62a',0)
  txt('KOCH-MEISTERSCHAFT',B.x,B.y+6,92,'#ffd84a','#4a0a14')
  for(const sx of [-1,1]){o(B.x+sx*590,B.y+6,32,32,'#ffd84a',6);txt('★',B.x+sx*590,B.y+8,38,'#c0262e',0)}
  // haze
  c.save();c.globalAlpha=.12;for(let k=0;k<5;k++)o(300+k*520,800+(k%2)*80,520,120,'#c8b0ff',0);c.restore()
  r(-320,900,LW+640,620,'#140c22',0)
 }
 if(j===1){
  // hall floor (black polished) with stage reflections
  r(-320,STAGE.face-6,LW+640,LH-STAGE.face+30,grad(0,STAGE.face,0,1500,'#1a1228','#22182e','#2a1e36'),6)
  c.save();c.globalAlpha=.25;for(let x=-200;x<LW+300;x+=300)r(x,STAGE.face,140,440,grad(0,STAGE.face,0,1500,'#ff70c0','#ff70c000'),0);c.restore()
  c.save();c.globalAlpha=.25;for(let x=-3000;x<LW+3000;x+=220)line('#000',3,1300+(x-1300)*.35,STAGE.face,x,1500);c.restore()
  // stage floor (warm wood) + front face with LED strip
  r(-320,STAGE.back,LW+640,STAGE.front-STAGE.back,grad(0,STAGE.back,0,STAGE.front,'#5a3a3a','#8a5a46','#a06a4e'),6)
  c.save();c.globalAlpha=.35;for(let x=-3000;x<LW+3000;x+=180)line('#4a2a24',3,1300+(x-1300)*.6,STAGE.back,x,STAGE.front);c.restore()
  r(-320,STAGE.front,LW+640,STAGE.face-STAGE.front,'#120c1c',6);for(let x=-300;x<LW+300;x+=60){o(x,STAGE.front+22,10,6,(x/60)%2?'#ff70c0':'#ffd84a',0)}
  glow(1300,STAGE.front+20,900,'#ff70c022')
  // stage back wall (dark curtain with gold trim) — closes the stage at y 760
  r(-320,STAGE.back-110,LW+640,110,'#2a0e2a',0);for(let x=-320;x<LW+320;x+=70){c.save();c.globalAlpha=.5;r(x,STAGE.back-110,35,110,'#3a1438',0);c.restore()}
  line('#e8a62a',8,-320,STAGE.back-4,LW+320,STAGE.back-4)
  // centre steps
  for(let k=0;k<3;k++)r(1180-k*20,STAGE.front+k*24,240+k*40,24,'#3a2a3a',5,3)
  // podium + mic (right of the steps, back of stage)
  const M=MIC;p('#2a2a3a',6,2040,STAGE.back+70,2180,STAGE.back+70,2160,STAGE.back-90,2060,STAGE.back-90);r(2050,STAGE.back-110,120,26,'#e8a62a',5,6);txt('★',2110,STAGE.back-10,40,'#ffd84a',0)
  // side screens with station numbers
  for(const sx of [80,2520]){r(sx-90,330,180,220,'#0c0818',6,8);txt('LIVE',sx,380,34,'#ff3b4a',0);r(sx-70,410,140,110,'#3a1a6a',4,6);txt('🔥',sx,465,50,'#fff',0)}
 }
 if(j===2){
  for(const sx of [-1,1]){const x=sx<0?-80:2680;r(x-180,1100,360,520,'#0c0a12',8,14);for(const y of [1200,1380])o(x,y,110,110,'#1c1824',8);o(x,1200,40,40,'#2a2634',6)}
 }
})
// ---- scene helpers ----
function station(P,S,t,on=1){const {c,r,o,p,line,txt}=P,s=S.s,x=S.x,y=S.y,w=300*s,top=y-260*s
 r(x-w/2-8*s,top-10*s,w+16*s,26*s,'#dfe6ee',max(2,6*s),4*s);r(x-w/2,top+16*s,w,y-top-10*s,'#f4f2ec',max(2,6*s),4*s);r(x-w/2+12*s,top+30*s,w-24*s,24*s,'#c0262e',0)
 o(x,top+130*s,46*s,46*s,'#ffd84a',max(2,5*s));txt(String(S.n),x,top+132*s,52*s,'#211424',0)
 // burner + pot + steam
 const px=x-70*s;r(px-60*s,top-26*s,120*s,18*s,'#2a2a34',max(2,4*s),4*s)
 if(on){for(let k=0;k<5;k++){const hh=(14+8*sin(t*22+k*2+S.n))*s;c.beginPath();c.moveTo(px-40*s+k*20*s-6*s,top-26*s);c.quadraticCurveTo(px-40*s+k*20*s,top-26*s-hh*1.6,px-40*s+k*20*s+6*s,top-26*s);c.fillStyle=k%2?'#ff9a2a':'#ffcf3f';c.fill()}}
 r(px-50*s,top-110*s,100*s,82*s,'#b8c2cc',max(2,5*s),8*s);o(px,top-112*s,52*s,10*s,'#8a949e',max(2,4*s))
 c.save();for(let k=0;k<3;k++){const u=(t*.5+k/3+S.n*.13)%1;c.globalAlpha=.45*sin(u*PI);o(px+sin(t*2+k)*10*s,top-130*s-u*160*s,(18+u*30)*s,(12+u*18)*s,'#ffffff',0)}c.restore()
 // plate + board
 o(x+70*s,top-4*s,50*s,12*s,'#fffaf0',max(2,4*s));o(x+70*s,top-10*s,28*s,9*s,['#c8732e','#5aaa4a','#e5302a'][S.n%3],0)
 o(x,y+4*s,w*.6,10*s,'#0c081455',0)}
export function hallStations(c,t,row,on=1){const P=pen(c);STATIONS.filter(S=>S.row===row).forEach(S=>station(P,S,t,on))}
export function juryFront(c,t=0){const P=pen(c),{r,o,txt,line}=P,{x0,x1,top,y}=JURYTABLE
 r(x0-20,top-12,x1-x0+40,30,'#2a1a3a',6,6);r(x0,top+18,x1-x0,y-top-18,'#c0262e',6);r(x0,top+18,x1-x0,16,'#e8a62a',0);txt('JURY',(x0+x1)/2,top+90,54,'#ffd84a','#4a0a14')
 for(const [jx] of JURY){o(jx+40,top-6,40,10,'#fffaf0',4);o(jx+40,top-12,22,7,'#c8732e',0);r(jx-60,top-50,18,44,'#cfe6ff',3,4)}}
export function hallBeams(c,t,a=1){if(a<=0)return;c.save();c.globalCompositeOperation='lighter'
 TRUSS.forEach(([x,y],i)=>{const tx=x+sin(t*.8+i*1.7)*260,ty=880,col=i%2?'#ffe6a8':'#c8b0ff'
  c.globalAlpha=a*.33;const g=c.createLinearGradient(0,y,0,ty);g.addColorStop(0,col+'cc');g.addColorStop(1,col+'00');c.fillStyle=g
  c.beginPath();c.moveTo(x-18,y);c.lineTo(x+18,y);c.lineTo(tx+190,ty);c.lineTo(tx-190,ty);c.closePath();c.fill()
  c.globalAlpha=a*.4;const e=c.createRadialGradient(tx,ty-20,0,tx,ty-20,220);e.addColorStop(0,col+'88');e.addColorStop(1,col+'00');c.fillStyle=e;c.beginPath();c.ellipse(tx,ty-20,220,60,0,0,7);c.fill()})
 c.restore()
 c.save();TRUSS.forEach(([x,y])=>{c.fillStyle='#1c1c26';c.strokeStyle='#211424';c.lineWidth=5;c.beginPath();c.roundRect(x-30,y-40,60,50,8);c.fill();c.stroke();c.fillStyle='#fff6d8';c.beginPath();c.ellipse(x,y+10,24,8,0,0,7);c.fill()});c.restore()}
// confetti burst (screen space, 1920×1080): starts at t0, falls ~3 s
const CC=['#ff3b4a','#ffd84a','#2fd0ff','#7cf03a','#ff70c0','#ffffff']
export function confetti(c,t,t0,n=160,W=1920){const u=t-t0;if(u<0||u>4)return;c.save()
 for(let i=0;i<n;i++){const sx=((i*397)%W),side=i%2?1:-1,vx=side*(80+(i*13)%260),vy=-(500+(i*71)%500)
  const x=(i<n/2?(i%4<2?80:W-80):sx)+(i<n/2?-side*-vx*u*.0:0)+vx*u*(i<n/2?1:.15),y=(i<n/2?1000:-40)+(i<n/2?vy*u+420*u*u:(160+(i*29)%160)*u)
  if(y>1120)continue;c.save();c.translate(x+sin(u*6+i)*18,y);c.rotate(u*(4+i%5)+i);c.scale(1,cos(u*9+i));c.fillStyle=CC[i%6];c.globalAlpha=min(1,(4-u)*1.5);c.fillRect(-9,-5,18,10);c.restore()}
 c.restore()}
