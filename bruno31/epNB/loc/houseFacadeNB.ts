// houseFacadeNB — «Haus 12» from OUTSIDE: the 5-storey Altbau of Thomas & Lena (ground floor + 4 upper floors + mansard roof) on a
// residential street, with its two neighbours. Kinds: facadeKind(tod) = 'houseFacadeNB:'+tod, tod 'day' | 'evening' | 'night'
// (sky, lit windows, lamp heads differ; grade with lookBg/lookChars as usual and add the light pass facadeLights(c,tod,a,t) inside
// v.mid AFTER lookBg — the flat window, the stairwell, lit windows, street lamps + cones, door lamp).
//  layer 0: sky per tod (night: stars + moon, evening: dusk sun, day: clouds) + a distant city silhouette (church spire, chimneys,
//           tree tops) — HORIZONTALLY TILEABLE: use facadeView(...) instead of view2(...) for Z < .9, it pre-fills the screen with
//           the sky colour and draws the far layer tiled at ±LW, so no edges show even at the very wide establishing shot.
//  layer 1: left neighbour (sage, BÄCKEREI with awning, arched windows), MAIN HOUSE x 790–1810 (ochre stucco, sandstone ground
//           floor, 5 axes x 900/1100/1300/1500/1700, middle axis = stairwell: entrance door + staggered stairwell windows, mansard
//           roof with dormers + chimneys, «12» plate), right neighbour (rosé, front gable). The flat of Thomas & Lena = 2nd upper floor
//           (2. OG), axis 1500 (WIN_FLAT, living room: mustard curtains, plants, garland) + axis 1700 (WIN_KITCHEN, red curtains).
//           Far sidewalk y 1120–1230 (two trees, two old lanterns, bike rack with 2 bikes, door steps), parking lane with 6 parked
//           cars (gap x 1000–1640 in front of the door), road y 1300–1415, near curb + near sidewalk y 1415–1500.
//  layer 2: blurred foreground — tree trunk + leaves on the right, bush + bollard bottom-left (seen at Z ≥ .78 at the edges).
// Anchors (layer 1): people at depth: h = 560*fcS(y) (fcS(1130)≈.21 → h≈118 at the house wall, fcS(1465)≈.33 → h≈185 front).
//  LANE_FAR 1175 (walk along the house: BEHIND the cars → call facadeCarsOver(c) after drawing people there), LANE_ROAD 1360
//  (bike / car driving), LANE_NEAR 1465 (in front of everything). DOOR {x0,x1,top,base}, DOORSTEP [x,y] (person in the doorway /
//  on the steps, h 560*fcS(1135)), WIN_FLAT / WIN_KITCHEN {x0,x1,y0,y1,cx,cy}, STAIR_WINS (rects), LAMPS [{x,base,head:[x,y]}],
//  TREES [{x,base}], RACK {x0,x1,base}, CARS [{x,y,s,col,dir}], parkedCar(c,x,y,s,col,dir) (reusable prop, also for a driving car).
// Camera: the mid layer is 2600×1500, open sky above the roofs is the far layer. Very wide establishing shot: facadeView Z .78
//  fx 1300 fy 760–780 (whole street, roof to near curb). Keep fx in [1000/Z, 2600−1000/Z], fy ≤ 1500−562/Z (fy can go as high as
//  you like with facadeView — looking up at the roof is fine). Entrance: Z 2.0–2.6 fx 1300 fy 1020–1080. Push into the flat window:
//  Z 1.4 fx 1450 fy 700 → Z 4–5 fx WIN_FLAT.cx fy WIN_FLAT.cy, then flash/cut into flatNB_living (the layer is upscaled there).
//  Street level / sidewalk walk: Z 1.6–2.0 fy 1150–1250.
import {registerLoc,LW,LH,light,cone,view2} from '../../epMIL/kit'
import {layer,K,P as PAR} from '../../ep97/kit'
import {TODS,TOD} from './flatNB_sky'
export const BASE=1120, CURB=1230, ROAD0=1300, ROAD1=1415, LANE_FAR=1175, LANE_ROAD=1360, LANE_NEAR=1465
export const fcS=(y:number)=>Math.max(.12,(118+(y-1130)*.2)/560)
const AX=[900,1100,1300,1500,1700]
// storey bands of the main house: [top,bottom] — GF, 1. OG … 4. OG
export const FLOORS=[[890,1120],[695,890],[500,695],[305,500],[110,305]]
export const DOOR={x0:1242,x1:1358,top:950,base:1120}, DOORSTEP=[1300,1136]
const fw=(ax:number,band:number[])=>({x0:ax-42,x1:ax+42,y0:band[0]+36,y1:band[0]+166,cx:ax,cy:band[0]+101})
export const WIN_FLAT=fw(1500,FLOORS[2]), WIN_KITCHEN=fw(1700,FLOORS[2])
export const STAIR_WINS=[790,595,400,205].map(y=>({x0:1270,x1:1330,y0:y-50,y1:y+50}))
export const LAMPS=[{x:800,base:1222,head:[800,760]},{x:1860,base:1222,head:[1860,760]}]
export const TREES=[{x:520,base:1214},{x:2230,base:1214}]
export const RACK={x0:1430,x1:1640,base:1180}
export const CARS=[{x:150,y:1300,s:.74,col:'#3e7ab0',dir:1},{x:470,y:1300,s:.72,col:'#e8e2d4',dir:-1},{x:830,y:1300,s:.74,col:'#c4475a',dir:1},
 {x:1790,y:1300,s:.72,col:'#4f9a6a',dir:-1},{x:2120,y:1300,s:.74,col:'#2a2a34',dir:1},{x:2450,y:1300,s:.72,col:'#e0a83a',dir:-1}]
export const facadeKind=(tod:TOD='night')=>'houseFacadeNB:'+tod
const SKYTOP:any={day:'#6fb4ec',evening:'#2e2f6e',night:'#0b1230'}
// parked car, side view (wheels on y): s ≈ .72 at the curb, dir 1 = facing right
export function parkedCar(c,x,y,s,col,dir=1,night=false){
 c.save();c.translate(x,y);c.scale(s*dir,s);c.lineJoin='round';c.lineCap='round';c.lineWidth=6;c.strokeStyle='#211424'
 c.save();c.globalAlpha=.35;c.fillStyle='#1a1020';c.beginPath();c.ellipse(0,2,210,16,0,0,7);c.fill();c.restore()
 const P0=(...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath()}
 P0(-118,-104,-74,-170,78,-170,132,-104);c.fillStyle=col;c.fill();c.stroke()
 P0(-96,-106,-64,-156,2,-156,2,-106);c.fillStyle=night?'#1a2040':'#9fcbe6';c.fill();c.stroke()
 P0(14,-106,14,-156,70,-156,110,-106);c.fillStyle=night?'#1a2040':'#9fcbe6';c.fill();c.stroke()
 if(!night){c.save();c.globalAlpha=.6;c.strokeStyle='#ffffff';c.lineWidth=5;c.beginPath();c.moveTo(-60,-114);c.lineTo(-36,-148);c.moveTo(30,-114);c.lineTo(50,-146);c.stroke();c.restore()}
 c.beginPath();c.roundRect(-192,-108,384,78,24);c.fillStyle=col;c.fill();c.stroke()
 c.beginPath();c.moveTo(8,-104);c.lineTo(8,-38);c.moveTo(-104,-100);c.lineTo(-104,-40);c.moveTo(118,-100);c.lineTo(118,-40);c.lineWidth=4;c.stroke()
 c.fillStyle='#211424';c.fillRect(-60,-88,26,6);c.fillRect(50,-88,26,6)
 c.beginPath();c.roundRect(-198,-52,40,16,6);c.fillStyle='#8a8a9a';c.fill();c.stroke();c.beginPath();c.roundRect(158,-52,40,16,6);c.fill();c.stroke()
 c.beginPath();c.ellipse(182,-86,10,9,0,0,7);c.fillStyle='#fff3b0';c.fill();c.stroke();c.beginPath();c.roundRect(-194,-94,14,18,4);c.fillStyle='#e5302a';c.fill();c.stroke()
 for(const w of [-114,114]){c.beginPath();c.arc(w,-30,36,0,7);c.fillStyle='#2a2238';c.fill();c.stroke();c.beginPath();c.arc(w,-30,15,0,7);c.fillStyle='#cfd3dc';c.fill();c.lineWidth=3;c.stroke();c.lineWidth=6}
 c.restore()}
// re-draw the parked cars over people walking on LANE_FAR (call inside v.mid after the people)
export function facadeCarsOver(c,tod:TOD='day'){for(const k of CARS)parkedCar(c,k.x,k.y,k.s,k.col,k.dir,tod==='night')}
// camera for the facade: like view2, but pre-fills the screen + tiles the far layer so very wide shots (Z ≥ .78) have no edges
export function facadeView(c,kind,Z,fx,fy,blur=0,W=1920,H=1080){
 const tod=kind.split(':')[1]||'night',s=.96*Z*K[0],px=LW/2+(fx-LW/2)*PAR[0],py=LH*.62+(fy-LH*.62)*PAR[0]
 c.save();c.fillStyle=SKYTOP[tod]||'#0b1230';c.fillRect(0,0,W,H);c.translate(W/2-px*s,H/2-py*s);c.scale(s,s);const L=layer(kind,0,blur);c.drawImage(L,-LW+2,0);c.drawImage(L,LW-2,0);c.restore()
 return view2(c,kind,Z,fx,fy,blur,W,H)}
// ---------------- far layer: sky + distant city (periodic over LW so it tiles)
function farSky(c,P,tod:TOD){
 const {r,o,p,line,glow,grad}=P;let s=23;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 const N=tod==='night',E=tod==='evening'
 r(-10,-10,LW+20,LH+20,N?grad(0,0,0,1100,'#0b1230','#1b2856','#34406e'):E?grad(0,0,0,1100,'#2e2f6e','#7a4a8e','#e0788a','#ffb26a'):grad(0,0,0,1100,'#6fb4ec','#a6d4f4','#e4f2fa'),0)
 if(N){for(let k=0;k<120;k++){const x=rnd()*LW,y=rnd()*800;o(x,y,1.5+rnd()*2.4,1.5+rnd()*2.4,'#fff6d8',0)};glow(1950,320,280,'#dfe6ff55');o(1950,320,64,64,'#f6f0d6',4);o(1930,305,14,10,'#e2dbbd',0);o(1975,342,10,8,'#e2dbbd',0)}
 else if(E){glow(2050,700,720,'#ffcf8a88');o(2050,700,96,96,'#ffe6b0',0)}
 else{{const g=c.createRadialGradient(1900,400,0,1900,400,330);g.addColorStop(0,'#fff6c888');g.addColorStop(1,'#fff6c800');c.fillStyle=g;c.beginPath();c.arc(1900,400,330,0,7);c.fill()}for(const [x,y,w] of [[500,250,230],[1350,160,280],[2150,330,200],[2550,210,160],[60,210,160]]){o(x,y,w,40,'#ffffffcc',0);o(x-w*.35,y-26,w*.5,36,'#ffffffdd',0);o(x+w*.3,y-18,w*.4,30,'#ffffffdd',0)}}
 // distant city band (20 blocks × 130 px = LW, heights periodic → seamless tiling)
 const C1=N?'#1c2450':E?'#6a4a86':'#a9bcd6',C2=N?'#151c40':E?'#5a3a72':'#93a8c6'
 for(let i=0;i<20;i++){const x=i*130,h=150+70*Math.sin(i*1.9)+50*Math.sin(i*.9+1),top=700-h
  r(x,top,132,LH,C1,0);if(i%3===0)r(x+30,top-40,22,44,C1,0)
  for(let a=0;a<3;a++)for(let b=0;b<4;b++){const lit=N?((i*7+a*3+b*5)%4===0):E?((i*5+a+b*3)%6===0):false;r(x+18+a*36,top+30+b*48,16,22,lit?'#ffd77a':N?'#10163a':E?'#4e3466':'#b8c8de',0)}}
 // church spire + tree tops in front of the band
 p(C2,0,600,700,600,360,630,320,660,360,660,700);p(C2,0,590,330,645,120,700,330);r(612,420,36,40,N?'#ffd77a':C1,0)
 for(let i=0;i<26;i++){const x=i*100,yy=720+18*Math.sin(i*2.3);o(x+50,yy,70,46,N?'#121a3a':E?'#4a3a62':'#7fa08a',0)}
 r(0,720,LW,LH,N?'#121a3a':E?'#4a3a62':'#7fa08a',0)
}
// ---------------- window helpers
const LITW:any={day:[],evening:[],night:[]};let curLit:number[][]=[]
function win(P,x0,y0,w,h,st:string,cur='#f4efe6',arch=false){ // st: 'day' | 'dark' | 'dusk' | 'lit' | 'warm'
 if((st==='lit'||st==='warm')&&!TREES.some(T=>Math.abs(x0+w/2-T.x)<290&&y0+h/2>T.base-820&&y0+h/2<T.base-330))curLit.push([x0+w/2,y0+h/2,w])
 const {r,line,p,o,c}=P,col=st==='day'?'#8fb8d8':st==='dark'?'#182040':st==='dusk'?'#6a5a8a':st==='lit'?'#ffd77a':'#ffb45a'
 c.save();c.beginPath();if(arch){c.moveTo(x0,y0+h);c.lineTo(x0,y0+w/2);c.arc(x0+w/2,y0+w/2,w/2,Math.PI,0);c.lineTo(x0+w,y0+h);c.closePath()}else c.rect(x0,y0,w,h)
 c.fillStyle=col;c.fill();c.clip()
 if(st==='lit'||st==='warm'){p(cur,0,x0,y0,x0+w*.28,y0,x0+w*.16,y0+h,x0,y0+h);p(cur,0,x0+w,y0,x0+w*.72,y0,x0+w*.84,y0+h,x0+w,y0+h)}
 if(st==='day'){c.globalAlpha=.65;line('#ffffff',5,x0+w*.15,y0+h*.5,x0+w*.4,y0+h*.12);line('#ffffff',3,x0+w*.3,y0+h*.6,x0+w*.55,y0+h*.22);c.globalAlpha=1}
 if(st==='dusk'){c.globalAlpha=.5;line('#ffb26a',6,x0,y0+h*.75,x0+w,y0+h*.35);c.globalAlpha=1}
 c.restore()
 c.lineJoin='round';c.beginPath();if(arch){c.moveTo(x0,y0+h);c.lineTo(x0,y0+w/2);c.arc(x0+w/2,y0+w/2,w/2,Math.PI,0);c.lineTo(x0+w,y0+h);c.closePath()}else c.rect(x0,y0,w,h)
 c.lineWidth=9;c.strokeStyle='#fbf6ec';c.stroke();c.lineWidth=4;c.strokeStyle='#211424';c.stroke()
 line('#fbf6ec',6,x0+w/2,y0+(arch?w/2:0)+4,x0+w/2,y0+h-3);line('#fbf6ec',6,x0+3,y0+h*.3,x0+w-3,y0+h*.3)
}
// ---------------- build
function build(c,j,P,tod:TOD){
 const {r,o,p,line,glow,txt,grad}=P;let s=41;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 const N=tod==='night',E=tod==='evening',D=!N&&!E
 const wst=(litP:number)=>{const q=rnd();return D?'day':(q<litP?(rnd()<.5?'lit':'warm'):(N?'dark':'dusk'))}
 if(j===0){farSky(c,P,tod);return}
 if(j===1){
  curLit=LITW[tod]=[]
  // ======== LEFT NEIGHBOUR (sage, 4 storeys, BÄCKEREI)
  const LX0=-40,LX1=790
  p(N?'#3a3a52':'#6a6a80',5,LX0,260,LX1,260,LX1-30,150,LX0+20,150);for(let y=170;y<260;y+=22)line('#55556a',3,LX0+10,y,LX1-10,y)
  r(560,90,40,80,'#b06a52',5);r(552,82,56,16,'#8a4a3a',4)
  r(LX0,250,LX1-LX0,BASE-250,'#9fc4b4',5);r(LX0-10,240,LX1-LX0+20,22,'#f2ece0',5)
  for(const y of [460,670])r(LX0,y-8,LX1-LX0,14,'#e8e2d4',4)
  const LAX=[60,250,440,630]
  for(const [t0,] of [[290],[500],[710]])for(const ax of LAX){win(P,ax-40,t0,80,135,wst(N?.5:.3),'#f4efe6',true);r(ax-52,t0+135,104,12,'#f2ece0',4)}
  // bakery ground floor
  r(LX0,880,LX1-LX0,BASE-880,'#d8cfb8',5);for(let y=900;y<BASE;y+=30)line('#c4b89c',3,LX0,y,LX1,y)
  const shopLit=!D;r(70,960,560,150,shopLit?'#ffd890':'#9ac4dc',5);line('#211424',4,350,960,350,1110)
  if(shopLit)glow(350,1030,300,'#ffcf6a88');for(const [x,col] of [[120,'#c08a3a'],[180,'#e0b060'],[240,'#a8682a'],[420,'#c08a3a'],[490,'#e0b060'],[560,'#d89a4a']]){o(x as number,1080,26,14,col as string,4)}
  r(660,960,100,160,'#7a4a2a',5);o(742,1040,6,6,'#e0b55a',2)
  for(let k=0;k<9;k++)p(k%2?'#ffffff':'#d8343a',4,60+k*64,890,124+k*64,890,124+k*64+6,948,60+k*64+6,948)
  for(let k=0;k<9;k++)o(92+k*64+3,950,32,10,k%2?'#ffffff':'#d8343a',3)
  txt('BÄCKEREI',350,864,40,'#fff8e6','#211424')
  // firewall shadow
  c.save();c.globalAlpha=.3;r(LX1-24,250,24,BASE-250,'#2a1a20',0);c.restore()
  // ======== RIGHT NEIGHBOUR (rosé, 5 lower storeys + gable)
  const RX0=1810,RX1=2660
  p(N?'#3a3a52':'#6a6a80',5,RX0,180,RX1,180,RX1-30,90,RX0+20,90)
  r(RX0,180,RX1-RX0,BASE-180,'#e0a08a',5);p('#e0a08a',5,2080,182,2200,40,2320,182);o(2200,120,22,22,'#f2ece0',4);r(RX0-10,170,RX1-RX0+20,20,'#f6ece0',5)
  r(2410,40,40,70,'#b06a52',5)
  for(const y of [360,540,720,900])r(RX0,y-6,RX1-RX0,12,'#f2d6c8',4)
  const RAX=[1930,2110,2290,2470]
  for(const t0 of [215,395,575,755])for(const ax of RAX){win(P,ax-38,t0,76,120,wst(N?.5:.3),'#f8e8d0');r(ax-50,t0+120,100,10,'#f6ece0',4);r(ax-48,t0-14,96,12,'#f6ece0',4)}
  r(RX0,900,RX1-RX0,BASE-900,'#c88a74',5);for(let y=920;y<BASE;y+=30)line('#b07a64',3,RX0,y,RX1,y)
  for(const ax of [1930,2110,2470])win(P,ax-38,940,76,110,wst(N?.4:.2),'#f8e8d0')
  r(2245,950,100,170,'#3e5a7a',5,0);r(2235,940,120,14,'#f6ece0',4);o(2330,1040,6,6,'#e0b55a',2);r(2235,1112,120,10,'#a89a8a',4)
  c.save();c.globalAlpha=.25;r(RX0,180,26,BASE-180,'#2a1a20',0);c.restore()
  // ======== MAIN HOUSE (ochre stucco, 5 storeys + mansard)
  const MX0=790,MX1=1810
  // mansard roof + dormers + chimneys
  r(980,-10,46,70,'#b06a52',5);r(972,-14,62,14,'#8a4a3a',4);r(1600,-20,46,80,'#b06a52',5);r(1592,-24,62,14,'#8a4a3a',4)
  p(N?'#3a3c56':'#5e6078',6,MX0+10,112,MX1-10,112,MX1-50,20,MX0+50,20);for(let y=34;y<110;y+=18)line(N?'#2c2e46':'#4c4e66',3,MX0+30,y,MX1-30,y)
  for(const ax of [900,1300,1700]){p('#f2ece0',5,ax-46,96,ax+46,96,ax+46,42,ax,14,ax-46,42);win(P,ax-28,46,56,48,wst(N?.6:.3))}
  r(MX0,110,MX1-MX0,BASE-110,'#e8c48a',6)
  // stucco: cornice, floor bands, pilaster strips at the corners
  r(MX0-18,96,MX1-MX0+36,26,'#fbf3e2',6);for(let x=MX0;x<MX1;x+=28)r(x,122,16,12,'#fbf3e2',3)
  for(const [t,] of FLOORS.slice(0,4))r(MX0-6,t-8,MX1-MX0+12,14,'#f6ead2',4)
  r(MX0,110,34,780,'#f0d6a6',4);r(MX1-34,110,34,780,'#f0d6a6',4)
  // upper floors: windows with stucco headers + sills; middle axis = stairwell windows (staggered)
  FLOORS.slice(1).forEach((band,fi)=>{for(const ax of AX){if(ax===1300)continue
   const w=fw(ax,band),flat=fi===1&&(ax===1500||ax===1700)
   let st=wst(N?.55:.3);if(flat)st=D?'day':'warm'
   win(P,w.x0,w.y0,84,130,st,flat?(ax===1500?'#e0a83a':'#d8343a'):'#f4efe6')
   p('#fbf3e2',4,w.x0-14,w.y0-6,w.x1+14,w.y0-6,w.x1+4,w.y0-26,w.x0-4,w.y0-26);if(fi%2===0)p('#fbf3e2',4,w.x0-6,w.y0-26,ax,w.y0-46,w.x1+6,w.y0-26)
   r(w.x0-12,w.y1,108,12,'#fbf3e2',4);r(w.x0+6,w.y1+12,72,8,'#e0c090',3)}})
  for(const sw of STAIR_WINS){win(P,sw.x0,sw.y0,60,100,D?'day':N?'lit':'dusk','#f4efe6',true);r(sw.x0-10,sw.y1,80,10,'#fbf3e2',4)}
  // the flat of Thomas & Lena (2. OG): flower box + garland on WIN_FLAT, herbs on the kitchen sill, wrought-iron balcony rail
  {const w=WIN_FLAT;r(w.x0-6,w.y1-2,96,22,'#7a4a2a',4,3);for(let k=0;k<5;k++){o(w.x0+8+k*18,w.y1-8,10,10,k%2?'#e5302a':'#ffcf3f',3);o(w.x0+4+k*18,w.y1-2,9,6,'#4fa05a',2)}
   if(!D)for(let k=0;k<7;k++){const xx=w.x0+6+k*12,yy=w.y0+14+Math.sin(k*1.1)*5;o(xx,yy,3,4,'#fff2a0',0)}
   const k2=WIN_KITCHEN;for(let k=0;k<3;k++){r(k2.x0+8+k*26,k2.y1-24,18,20,'#e07a4a',3);o(k2.x0+17+k*26,k2.y1-32,10,10,'#4fa05a',3)}}
  // ground floor: sandstone rustication, plinth, windows (Felix's flat left), entrance
  r(MX0,890,MX1-MX0,BASE-890,'#d4a874',6);for(let y=920;y<1062;y+=34)line('#b8885a',4,MX0,y,MX1,y)
  for(let y=920,k=0;y<1062;y+=34,k++)for(let x=MX0+(k%2?60:0);x<MX1;x+=120)line('#b8885a',3,x,y-34,x,y)
  r(MX0,1062,MX1-MX0,58,'#a88a68',5);for(const ax of [900,1100,1500,1700]){r(ax-26,1078,52,24,'#3a3030',3,4)}
  for(const ax of [900,1100,1500,1700]){win(P,ax-42,920,84,124,wst(N?.5:.2));r(ax-54,1044,108,12,'#fbf3e2',4)}
  // entrance: portal, arched door with fanlight, steps, number plate, bell panel, door lamp
  const Dr=DOOR;r(Dr.x0-30,Dr.top-40,Dr.x1-Dr.x0+60,Dr.base-Dr.top+40,'#e8d6b4',5);c.save();c.beginPath();c.moveTo(Dr.x0,Dr.base);c.lineTo(Dr.x0,Dr.top+20);c.arc(1300,Dr.top+20,58,Math.PI,0);c.lineTo(Dr.x1,Dr.base);c.closePath()
  c.fillStyle=grad(Dr.x0,0,Dr.x1,0,'#4a2e1e','#6a4028','#4a2e1e');c.fill();c.lineWidth=5;c.strokeStyle='#211424';c.stroke();c.restore()
  c.save();c.beginPath();c.moveTo(Dr.x0+8,Dr.top+30);c.arc(1300,Dr.top+30,50,Math.PI,0);c.closePath();c.fillStyle=D?'#9fcbe6':'#ffd890';c.fill();c.lineWidth=4;c.strokeStyle='#211424';c.stroke();c.restore()
  for(const a of [-.6,0,.6])line('#211424',3,1300,Dr.top+30,1300+Math.sin(a)*48,Dr.top+30-Math.cos(a)*48)
  line('#211424',4,1300,Dr.top+34,1300,Dr.base-4);for(const x of [1252,1306])r(x,Dr.top+50,42,52,D?'#9fcbe6':'#ffd890',3,4);for(const x of [1252,1306])r(x,Dr.top+116,42,44,'',3,4)
  o(1318,1040,5,5,'#e0b55a',2);o(1282,1040,5,5,'#e0b55a',2)
  r(Dr.x0-24,Dr.base,Dr.x1-Dr.x0+48,10,'#c8b8a0',4);r(Dr.x0-40,Dr.base+8,Dr.x1-Dr.x0+80,12,'#b8a88e',4)
  r(1190,985,36,30,'#2a4a8a',3,4);txt('12',1208,1001,20,'#ffffff',0);r(1378,975,24,50,'#c8a050',3,3);for(let k=0;k<5;k++)o(1390,985+k*9,3,3,'#211424',0)
  line('#211424',3,1300,Dr.top-40,1300,Dr.top-30);o(1300,Dr.top-50,10,12,N||E?'#fff2c0':'#f4f0ea',3)
  // ======== SIDEWALK (far): pavers, curb, tree pits
  r(-320,BASE,LW+640,CURB-BASE,'#b8b0a4',0);for(let y=BASE+22;y<CURB;y+=24)line('#a49c90',2,-320,y,LW+320,y)
  for(let k=0;k*24+BASE<CURB;k++)for(let x=-300+(k%2)*30;x<LW+300;x+=60)line('#a49c90',2,x,BASE+k*24,x+((x-1300)*.02),BASE+k*24+24)
  r(-320,CURB,LW+640,16,'#d8d2c6',4);r(-320,CURB+16,LW+640,10,'#8a8478',0)
  c.save();c.globalAlpha=.22;r(-320,BASE,LW+640,14,'#2a1a20',0);c.restore()
  // ======== ROAD (parking lane + driving lane)
  r(-320,CURB+26,LW+640,ROAD1-CURB-26,grad(0,CURB,0,ROAD1,'#5a5a68','#4e4e5c'),0)
  for(let x=-280;x<LW+300;x+=180)r(x,1356,90,8,'#e8e4d8',0);o(1760,1392,40,8,'#3a3a46',3)
  for(let k=0;k<16;k++){const x=(k*331)%2900-150,y=CURB+40+(k*71)%140;c.save();c.globalAlpha=.25;r(x,y,40+(k%3)*30,4,'#2a2a34',0);c.restore()}
  // near curb + near sidewalk
  r(-320,ROAD1,LW+640,14,'#d8d2c6',4);r(-320,ROAD1+14,LW+640,LH-ROAD1+320,'#c0b8ac',0)
  for(let y=ROAD1+40;y<LH+20;y+=34)line('#aca498',2,-320,y,LW+320,y);for(let k=0;k*34+ROAD1+14<LH;k++)for(let x=-300+(k%2)*40;x<LW+300;x+=80)line('#aca498',2,x,ROAD1+14+k*34,x,ROAD1+48+k*34)
  // ======== TREES (trunk + crown) in pits
  for(const T of TREES){r(T.x-56,T.base-10,112,22,'#5a4030',4,4)
   p('#6a4a30',5,T.x-16,T.base,T.x+16,T.base,T.x+12,T.base-330,T.x+40,T.base-420,T.x+26,T.base-426,T.x,T.base-360,T.x-26,T.base-430,T.x-40,T.base-420,T.x-12,T.base-330)
   const G=N?['#2a4a3a','#33573f','#3c6446']:E?['#4a6a44','#5a7a4a','#6a8a52']:['#3f8a4a','#4fa05a','#62b46a']
   for(const [dx,dy,rx,ry,k] of [[-150,-460,130,110,0],[140,-470,130,110,0],[0,-560,170,130,1],[-90,-640,120,100,1],[100,-650,120,100,2],[0,-720,110,80,2],[-190,-560,90,80,1],[190,-570,90,80,2]] as number[][]){o(T.x+dx,T.base+dy,rx,ry,G[k],5)}
   for(let k=0;k<10;k++){const a=k*.63,rr=150*rnd();o(T.x+Math.cos(a)*rr,T.base-560+Math.sin(a)*rr*.8,20,14,G[2],0)}}
  // ======== BIKE RACK + 2 bikes
  const bike=(x,col,fl)=>{c.save();c.translate(x,RACK.base);c.scale(fl*.42,.42);c.lineWidth=8;c.strokeStyle='#211424';for(const wx of [-80,80]){c.beginPath();c.arc(wx,-60,58,0,7);c.stroke()}
   c.strokeStyle=col;c.lineWidth=10;c.beginPath();c.moveTo(-80,-60);c.lineTo(0,-60);c.lineTo(50,-140);c.lineTo(-40,-140);c.lineTo(-80,-60);c.moveTo(0,-60);c.lineTo(-50,-160);c.moveTo(50,-140);c.lineTo(80,-60);c.moveTo(50,-140);c.lineTo(44,-176);c.stroke()
   c.strokeStyle='#211424';c.lineWidth=9;c.beginPath();c.moveTo(26,-178);c.lineTo(70,-182);c.stroke();c.fillStyle='#211424';c.fillRect(-74,-172,46,12);c.restore()}
  for(let x=RACK.x0;x<=RACK.x1;x+=70){c.save();c.lineWidth=6;c.strokeStyle='#211424';c.beginPath();c.moveTo(x-22,RACK.base);c.lineTo(x-22,RACK.base-52);c.arc(x,RACK.base-52,22,Math.PI,0);c.lineTo(x+22,RACK.base);c.stroke();c.lineWidth=3;c.strokeStyle='#c8ccd4';c.stroke();c.restore()}
  bike(1480,'#e5302a',1);bike(1590,'#2a9d8f',-1)
  // ======== LAMP POSTS (old lanterns)
  for(const L of LAMPS){const lit=!D;r(L.x-14,L.base-30,28,34,'#2a3a34',4,4);line('#211424',14,L.x,L.base-28,L.x,L.head[1]+40);line('#2a3a34',8,L.x,L.base-28,L.x,L.head[1]+40)
   p('#2a3a34',4,L.x-26,L.head[1]+40,L.x+26,L.head[1]+40,L.x+16,L.head[1]+26,L.x-16,L.head[1]+26)
   p(lit?'#fff2c0':'#dfe8ec',5,L.x-24,L.head[1]+26,L.x+24,L.head[1]+26,L.x+32,L.head[1]-30,L.x-32,L.head[1]-30)
   p('#2a3a34',5,L.x-40,L.head[1]-30,L.x+40,L.head[1]-30,L.x,L.head[1]-62);o(L.x,L.head[1]-66,7,7,'#2a3a34',3)
   line('#211424',3,L.x,L.head[1]+26,L.x,L.head[1]-30)}
  // a small sign + bin at the curb
  r(1150,1110,40,54,'#f4c430',4,6);r(1146,1104,48,10,'#3a3a3a',3,3)
  // ======== PARKED CARS (baked; re-draw with facadeCarsOver for people behind)
  facadeCarsOver(c,tod)
 }
 if(j===2){
  c.save();c.filter='blur(2px)'
  // right: tree trunk + leaves
  p('#4a3426',6,2260,1520,2350,1520,2340,300,2380,80,2330,80,2300,260,2270,80,2225,80,2268,300)
  for(const [x,y,rx,ry] of [[2200,60,220,130],[2420,20,240,140],[2560,160,200,120],[2120,200,150,90]])o(x,y,rx,ry,N?'#1c3a2a':'#2f7a3a',6)
  // left bottom: bush + bollard
  for(const [x,y,rx,ry] of [[300,1290,170,100],[470,1320,150,90],[150,1340,180,110],[380,1400,200,110]])o(x,y,rx,ry,N?'#1c3a2a':'#3f8a4a',6)
  c.restore()
 }
}
for(const tod of TODS)registerLoc(facadeKind(tod),(c,j,P)=>build(c,j,P,tod))
// light pass (inside v.mid, after lookBg): flat window, stairwell, other lit windows, street lamps with cones, door lamp, bakery.
// a = 0..1 strength, t = time (tiny flicker of the garland). Day: does nothing.
export function facadeLights(c,tod:TOD='night',a=1,t=0){
 if(tod==='day'||a<=0)return
 const N=tod==='night',k=N?1:.6
 if(!LITW[tod].length)layer(facadeKind(tod),1,0)
 for(const [x,y,w] of LITW[tod]){light(c,x,y,w*1.5,'#ffc870',.45*a);light(c,x,y,w*.6,'#ffe8b0',.35*a)}
 light(c,WIN_FLAT.cx,WIN_FLAT.cy,170,'#ffc070',.8*a);light(c,WIN_FLAT.cx,WIN_FLAT.cy,60,'#fff1c8',.5*a*(.9+.1*Math.sin(t*3)))
 light(c,WIN_KITCHEN.cx,WIN_KITCHEN.cy,140,'#ffb060',.55*a)
 for(const sw of STAIR_WINS)light(c,(sw.x0+sw.x1)/2,(sw.y0+sw.y1)/2,90,'#ffe0a0',.3*a*k)
 for(const L of LAMPS){light(c,L.head[0],L.head[1],200,'#ffd890',.7*a*k);light(c,L.head[0],L.head[1],50,'#fffbe8',.8*a);cone(c,L.head[0],L.head[1]+20,L.base,170,'#ffd890',.3*a*k)}
 light(c,1300,DOOR.top-50,150,'#ffe2a0',.5*a);light(c,350,1030,320,'#ffcf6a',.35*a*k)
}
