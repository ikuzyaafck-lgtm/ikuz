// restaurantNB — Lena's small NEW restaurant «LENAS KÜCHE» in another town at SUNSET (Nachbar Teil 3 finale).
//  Painted at golden sunset: use look 'inside' or 'gold' (as painted), 'evening' (dusk), 'night' (fairy lights + windows carry light;
//  add restaurantLights(c,t,a) inside v.mid for the glow + twinkle).
//  layer 0: sunset sky (violet → pink → gold), low sun (SUN) behind the street end, pastel town skyline with a church tower + hills.
//  layer 1: the restaurant facade (2 storeys, warm ochre, flower boxes), big lit sign «LENAS KÜCHE», red/cream striped awning, 2 big lit
//           windows with guests' tables inside (no people), glass door with «OFFEN» sign; neighbour houses left; a CORNER house right
//           (alley gap at x ≈ 2200: Felix peeks out there → CORNER), wooden TERRACE with 3 tables (candles, chairs), strings of FAIRY
//           LIGHTS (bulbs) from the facade to 3 poles, potted olive trees, menu board «HEUTE», sidewalk + cobbled street, a street lamp.
//  layer 2: blurred flower pot bottom-left, lamp post at the right edge.
// DEPTH: rS(y) height factor (1 at y 1430). Character h = 640*rS(feetY). Sidewalk feet line y 1330..1460.
// Spots (layer 1 feet): MEET = two people face to face (left/right of MEET.x ± 150, y MEET.y); WURST_SPOT; CORNER = Felix half hidden by the
//  corner house (draw Felix, then cornerFront(c) to cover his left side); TERRACE tables [x,y] (seat people behind with terraceFront(c)).
// Camera: Z .92 → fx 1250..1350, fy 760..880 (whole street). Z 1.0 → fx 1000..1600. Couple: Z 1.6–2.0 around MEET (fy 1060).
import {registerLoc,pen,LW,LH} from '../../epMIL/kit'
const {sin,cos,PI,max}=Math
export const RVP=640,RFLOOR=1430
export const rS=(y:number)=>Math.max(.05,(y-RVP)/(RFLOOR-RVP))
export const FLOOR=1430,FACADE={x0:520,x1:2060,base:1120},SUN=[1300,640]
export const MEET={x:1300,y:1400},WURST_SPOT=[1650,1440],CORNER={x:2210,y:1250,x0:2290},TERRACE=[[760,1220],[1080,1210],[1840,1220]]
export const POLES=[[620,1250],[1300,1250],[1980,1250]],SIGNXY=[1290,520]
let BULBS:number[][]=[]
export function getBulbs(){return BULBS}
registerLoc('restaurantNB',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-320,-20,LW+640,LH+40,grad(0,0,0,1000,'#3a2a6a','#8a3a7a','#e8607a','#ff9a5a','#ffd27a'),0)
  glow(SUN[0],SUN[1]+60,900,'#ffd27acc');o(SUN[0],SUN[1]+80,120,120,'#fff2c0',0)
  for(const [x,y,w] of [[300,260,300],[900,180,240],[1700,240,340],[2300,320,260],[1200,420,200]]){o(x,y,w,30,'#ff9aa6aa',0);o(x-w*.3,y-18,w*.5,24,'#ffc0b4aa',0)}
  // hills + pastel skyline
  p('#b0608a',0,-320,900,200,760,700,840,1200,740,1800,820,2400,730,LW+320,820,LW+320,1100,-320,1100)
  rnd();for(let x=-320;x<LW+320;){const w=90+rnd()*120,h=120+rnd()*180,y=940-h;p('#8a4a7a',4,x,950,x,y,x+w/2,y-60,x+w,y,x+w,950);for(let k=0;k<3;k++)if(rnd()<.5)r(x+16+k*(w/3),y+30+rnd()*60,16,22,'#ffcf7a',0);x+=w+6}
  p('#7a3a6a',5,1880,950,1880,560,1920,400,1960,560,1960,950);o(1920,620,18,18,'#ffe0a0',4)
  r(-320,930,LW+640,200,'#6a3a5a',0)
 }
 if(j===1){
  // street + sidewalk
  r(-320,1110,LW+640,410,grad(0,1110,0,1500,'#c8a08a','#d8b090','#e0b898'),6)
  c.save();c.globalAlpha=.35;for(let y=1130,k=0;y<1500;k++,y+=16+k*6)line('#a8806a',3,-320,y,LW+320,y);for(let x=-3000;x<LW+3000;x+=140)line('#a8806a',3,1300+(x-1300)*.4,1110,x,1500);c.restore()
  r(-320,1335,LW+640,14,'#8a6a5a',5);c.save();c.globalAlpha=.25;r(-320,1110,LW+640,300,grad(0,1110,0,1410,'#ffd27a','#ffd27a00'),0);c.restore()
  // neighbour houses (left) + corner house (right)
  p('#7a9ab0',7,-320,FACADE.base,-320,240,60,120,440,240,520,240,520,FACADE.base)
  for(let fl=0;fl<3;fl++)for(let k=0;k<2;k++){const x=-120+k*260,y=330+fl*250;r(x,y,110,160,fl===2?'#3a3a5a':'#ffcf7a',5,4);line('#211424',4,x+55,y,x+55,y+160)}
  p('#c86a5a',7,2060,FACADE.base,2060,260,2140,260,2140,FACADE.base)
  r(2300,200,LW+20,FACADE.base-200+250,'#8ab08a',7);p('#5a7a5a',6,2280,200,LW+320,200,LW+320,140,2320,140)
  for(let fl=0;fl<3;fl++)for(let k=0;k<2;k++){const x=2400+k*230,y=300+fl*240;r(x,y,110,160,fl?'#ffcf7a':'#3a3a5a',5,4);line('#211424',4,x+55,y,x+55,y+160);r(x-10,y+160,130,18,'#7a5a3a',4)}
  // alley gap between the restaurant and the corner house (dark, Felix peeks out of it)
  r(2140,300,160,FACADE.base-300+230,grad(0,300,0,1350,'#3a2a4a','#5a3a5a'),6)
  // restaurant facade
  const F=FACADE;r(F.x0,180,F.x1-F.x0,F.base-180,'#e8b870',7);p('#b8563a',7,F.x0-30,190,F.x1+30,190,F.x1-60,90,F.x0+60,90)
  for(let k=0;k<4;k++){const x=F.x0+110+k*360,y=240;r(x,y,180,200,'#ffd890',6,6);line('#211424',5,x+90,y,x+90,y+200);line('#211424',5,x,y+100,x+180,y+100);r(x-14,y+200,208,30,'#8a5a3a',5);for(let l=0;l<6;l++)o(x+l*36-2,y+190,20,16,l%2?'#e5302a':'#ff70a0',3);for(let l=0;l<5;l++)o(x+18+l*36,y+208,22,12,'#4a8a3a',2)}
  // sign
  const [sx,sy]=SIGNXY;r(sx-470,sy-70,940,140,'#2a1a14',8,20);r(sx-454,sy-54,908,108,'#3a241c',3,14);txt('LENAS KÜCHE',sx,sy+4,92,'#ffd84a','#6a2a0a');glow(sx,sy,560,'#ffd27a44')
  for(let k=0;k<8;k++)o(sx-420+k*120,sy-62,6,6,'#fff6d0',0)
  // ground floor: windows (lit, tables inside) + door
  const gy=700;for(const [x0,x1] of [[F.x0+60,F.x0+600],[F.x1-600,F.x1-60]]){r(x0,gy,x1-x0,F.base-gy-20,'#ffcf7a',7,6);glow((x0+x1)/2,gy+200,360,'#fff2c088')
   for(let k=0;k<3;k++){const tx=x0+100+k*170;o(tx,gy+300,60,14,'#fffaf0',4);line('#211424',5,tx,gy+300,tx,gy+380);o(tx,gy+286,8,14,'#fff6d0',0)}
   for(let k=0;k<3;k++){const lx=x0+90+k*180;line('#211424',3,lx,gy,lx,gy+70);o(lx,gy+80,24,14,'#fff6d0',3)}
   line('#211424',6,(x0+x1)/2,gy,(x0+x1)/2,F.base-20);r(x0-10,F.base-30,x1-x0+20,20,'#8a5a3a',5)}
  r(1190,gy+20,200,F.base-gy-20,'#5a3a2a',7,6);r(1210,gy+40,160,280,'#ffcf7a',5,6);o(1360,gy+220,9,9,'#e8c87a',3);r(1230,gy+110,120,46,'#2f7a4a',4,6);txt('OFFEN',1290,gy+133,26,'#fff',0)
  // awning (striped) over the ground floor
  c.save();const aw=[F.x0+20,640,F.x1-20,640,F.x1+40,720,F.x0-40,720];p('#fffaf0',7,...aw);c.beginPath();c.moveTo(aw[0],aw[1]);for(let i=2;i<8;i+=2)c.lineTo(aw[i],aw[i+1]);c.closePath();c.clip()
  for(let x=F.x0-60;x<F.x1+60;x+=80){c.fillStyle='#c0262e';c.beginPath();c.moveTo(x,640);c.lineTo(x+40,640);c.lineTo(x+40+(x-1300)*.04,720);c.lineTo(x+(x-1300)*.04,720);c.fill()}c.restore()
  for(let x=F.x0-40;x<F.x1+40;x+=80)o(x+20,724,22,14,x%160?'#c0262e':'#fffaf0',4,0)
  // terrace (wooden deck) + tables
  p('#9a6a44',6,F.x0-60,F.base,F.x1+60,F.base,F.x1+90,1260,F.x0-90,1260);for(let y=F.base+20;y<1260;y+=24)line('#7a4a2e',3,F.x0-80,y,F.x1+80,y)
  r(F.x0-90,1258,F.x1-F.x0+180,20,'#7a4a2e',5)
  for(const [tx,ty] of TERRACE){o(tx,ty-150,90,22,'#fffaf0',5);line('#211424',8,tx,ty-140,tx,ty);o(tx,ty,46,9,'#5a3418',0);r(tx-10,ty-206,20,44,'#fffaf0',3,4);o(tx,ty-214,7,12,'#ffcf3f',0);glow(tx,ty-214,90,'#ffcf7a99')
   for(const sd of [-1,1]){r(tx+sd*130-36,ty-210,72,20,'#2a5a4a',5,6);line('#211424',6,tx+sd*130-28,ty-190,tx+sd*130-28,ty);line('#211424',6,tx+sd*130+28,ty-190,tx+sd*130+28,ty);r(tx+sd*130-40,ty-110,80,16,'#2a5a4a',4,4)}}
  // menu board + olive trees
  p('#3a2a24',6,1480,1300,1600,1300,1580,1100,1500,1100);r(1494,1116,92,120,'#1c1c22',3,4);txt('HEUTE',1540,1140,18,'#ffd84a',0);for(let k=0;k<3;k++)line('#e8e4d8',3,1510,1170+k*20,1570,1170+k*20)
  for(const x of [440,2120]){r(x-50,1180,100,90,'#c86a3a',6,8);line('#5a3a24',8,x,1180,x,1040);for(let l=0;l<9;l++)o(x+(l%3-1)*46,960+Math.floor(l/3)*44,40,26,l%2?'#7a9a5a':'#8aaa6a',4,(l-4)*.3)}
  // fairy light poles + strings
  BULBS=[];for(const [px,py] of POLES){line('#211424',10,px,py,px,800);o(px,py+4,24,7,'#5a3a3a55',0)}
  const strings=[[F.x0+40,760,POLES[0][0],800],[1000,770,POLES[1][0],800],[1600,770,POLES[1][0],800],[F.x1-40,760,POLES[2][0],800],[POLES[0][0],800,POLES[1][0],800],[POLES[1][0],800,POLES[2][0],800]]
  for(const [ax,ay,bx,by] of strings){c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo((ax+bx)/2,Math.max(ay,by)+70,bx,by);c.lineWidth=3;c.strokeStyle='#211424';c.stroke()
   for(let k=1;k<10;k++){const u=k/10,x=(1-u)*(1-u)*ax+2*u*(1-u)*(ax+bx)/2+u*u*bx,y=(1-u)*(1-u)*ay+2*u*(1-u)*(Math.max(ay,by)+70)+u*u*by;o(x,y+8,7,9,'#fff2b0',3);BULBS.push([x,y+8])}}
  // street lamp (left)
  line('#2a2a34',14,250,1420,250,760);p('#2a2a34',6,210,760,290,760,276,700,224,700);o(250,770,30,10,'#fff2c0',3);glow(250,790,200,'#ffcf7a66')
 }
 if(j===2){const {o:O,r:R,line:Ln}=P;R(-120,1320,300,260,'#c86a3a',8,20);for(let l=0;l<9;l++)O(-60+l*40,1300-(l%3)*50,40,70,l%2?'#e5302a':'#4a8a3a',6,(l-4)*.3)
  Ln('#14121a',36,2700,1600,2700,-60)}
})
// corner house edge drawn over Felix (he peeks out of the alley)
export function cornerFront(c){const P=pen(c),{r,line}=P;r(CORNER.x0,200,LW+40-CORNER.x0,1300,'#8ab08a',7);for(let fl=0;fl<3;fl++){r(2400,300+fl*240,110,160,fl?'#ffcf7a':'#3a3a5a',5,4);line('#211424',4,2455,300+fl*240,2455,460+fl*240);r(2390,460+fl*240,130,18,'#7a5a3a',4)}
 r(2320,1060,180,190,'#c86a5a',6,6)}
// glow of the fairy lights + windows, gentle twinkle (inside v.mid, additive)
export function restaurantLights(c,t,a=1){if(a<=0)return;c.save();c.globalCompositeOperation='lighter'
 BULBS.forEach(([x,y],i)=>{const k=.7+.3*sin(t*3+i*1.3);c.globalAlpha=a*k;const g=c.createRadialGradient(x,y,0,x,y,46);g.addColorStop(0,'#fff2b0cc');g.addColorStop(1,'#fff2b000');c.fillStyle=g;c.fillRect(x-46,y-46,92,92)})
 c.globalAlpha=a*.5;for(const [x,y] of [[FACADE.x0+330,900],[FACADE.x1-330,900],[1290,520]]){const g=c.createRadialGradient(x,y,0,x,y,420);g.addColorStop(0,'#ffcf7a66');g.addColorStop(1,'#ffcf7a00');c.fillStyle=g;c.fillRect(x-420,y-420,840,840)}
 c.restore()}
