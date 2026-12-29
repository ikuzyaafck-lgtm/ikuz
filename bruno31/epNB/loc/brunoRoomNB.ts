// brunoRoomNB — BRUNO'S OWN ROOM (small, cosy, modern). Reusable: the «Nur ein Traum» wake-up at the end of episodes
// («Du machst die Augen auf. Dein Zimmer. Deine Kappe. Wurst auf der Decke.») + the TV with the news afterwards.
// Kinds: brunoRoomKind(tod) = 'brunoRoomNB:'+tod, tod 'day' | 'evening' | 'night' (only the view out of the window changes —
// houses across the street, flatNB_sky). Grade: day lookBg 'fresh' (or 'test'), evening 'evening', night 'inside' (room light is
// baked warm). Add brunoRoomLights(c,tod,a,t,tv) inside v.mid AFTER characters (fairy lights twinkle, bedside lamp, TV glow).
//  layer 0: houses across the street (flatNB_sky) — only through the window.
//  layer 1: oak floor + white ceiling (roomShell from flatNB_living), cream walls with a NAVY ACCENT WALL behind the bed.
//           LEFT: WINDOW (x 220–600, mustard curtains, plant on the sill, radiator), WALL HOOKS (x 660–760: the RED CAP on the
//           first hook, a yellow scarf + backpack), BED side view against the wall (x 820–1440, headboard left, orange-yellow
//           blanket), the question-mark POSTER over the bed (x 1000–1260), FAIRY LIGHTS swag over the accent wall, NIGHTSTAND
//           (x 1470–1610: lamp + alarm clock), RIGHT: shelf with a small cup + ball + books, TV (TV_RECT, dark screen) on a LOW
//           BOARD (x 1840–2440, game box, small plant), tall plant in the corner (x≈2540), round rug, pendant lamp.
//  layer 2: blurred monstera leaves bottom-left + blurred bean bag corner bottom-right (seen at Z ≥ 1).
// Anchors (layer 1): FLOOR 1400 (front, h ≈ 560), brS(y) depth scale (brS(1130) ≈ .74, brS(1400) = 1) → h = 560*brS(y).
//   BED {x0,x1,back,front,face,legs}; HEAD_X = pillow head centre x. inBed(c,x,t,o) draws Bruno (brunoFit 'clean') LYING in bed,
//   rotated like hospitalFB.onStretcher, head on the pillow at x (use HEAD_X), body under the blanket; o.sit 0..1 = sits up
//   (wakes up), o.wurst (default true) = Wurst on the blanket at his feet (o.wface / o.wpose for her), o.face/o.pose for Bruno;
//   it re-draws the blanket itself. CAP [x,y] (red cap on the hook) + capProp(c,x,y,s,rot) for a moving cap (s 1 ≈ size on the hook).
//   TV_RECT {x0,x1,y0,y1} (screen) + tvNews(c,t,headline,sub) draws a German news screen with the red «EILMELDUNG» bar into it
//   (mid coords; text shrinks to fit). POSTER, WINDOWR, LAMPR (bedside shade centre), PENDANT, STAND = good standing spots [x,y].
// Camera limits (canvas 2600×1500): fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z]; keep Z ≥ .9.
//   Whole room: Z .9 fx 1300 fy 780. Bed medium (Bruno + Wurst): Z 1.5 fx 1140 fy 1000. Wake-up close on the face: Z 2.4 fx HEAD_X+60
//   fy 1030. Cap on the hook: Z 2.2 fx 720 fy 700. TV news: Z 1.7 fx 2140 fy 780 (screen fills ≈ 45 % of the frame width); TV full
//   screen: Z 3.2 fx 2140 fy 735. Window: Z 1.4 fx 760 fy 800.
import {registerLoc,pen,LW,LH,light} from '../../epMIL/kit'
import {wurst} from '../../core/actors'
import {shadow} from '../../core/style'
import {brunoFit} from '../../epMIL/outfit'
import {skyNB,TODS,TOD} from './flatNB_sky'
import {roomShell,CEIL,WALLBASE} from './flatNB_living'
export const FLOOR=1400
export const brS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const brunoRoomKind=(tod:TOD='night')=>'brunoRoomNB:'+tod
export const BED={x0:820,x1:1440,back:1040,front:1170,face:1205,legs:1262}
export const HEAD_X=905
export const TV_RECT={x0:1900,x1:2380,y0:600,y1:870}
export const CAP=[680,640], POSTER={x0:1010,x1:1250,y0:430,y1:740}, WINDOWR={x0:220,x1:600,y0:420,y1:860}
export const LAMPR=[1540,880], PENDANT=[1300,430], NIGHTSTAND={x0:1470,x1:1610,top:1010,base:1110}
export const STAND=[[620,1390],[1650,1400],[2050,1300],[1250,1420]]
const INK='#211424'
const BH=560*brS(BED.front)            // body length of the lying person
const BODY_Y=1092                      // centre line of the lying body
// --- blanket (orange-yellow, lying over the body from x0b to the foot end, front drape with a wavy hem)
function blanket(c,x0b:number,bump=0){const B=BED;c.save();c.lineJoin='round';c.lineWidth=6;c.strokeStyle=INK
 const top=BODY_Y-BH*.14
 c.beginPath();c.moveTo(x0b,B.front+4);c.quadraticCurveTo(x0b-14,top+30,x0b+30,top+6);c.quadraticCurveTo((x0b+B.x1)/2,top-bump,B.x1-20,top+14)
 c.quadraticCurveTo(B.x1+16,top+30,B.x1+18,B.front);c.lineTo(B.x1+22,B.face+18)
 const n=8;for(let k=0;k<=n;k++){const x=B.x1+22-(B.x1+22-x0b+8)*k/n;c.lineTo(x,B.face+18+(k%2?9:-3))}
 c.closePath();const g=c.createLinearGradient(0,top,0,B.face+20);g.addColorStop(0,'#ffc24a');g.addColorStop(.55,'#f6a63a');g.addColorStop(.56,'#e48a2a');g.addColorStop(1,'#d47a22');c.fillStyle=g;c.fill();c.stroke()
 c.beginPath();c.moveTo(x0b-4,B.front+6);c.lineTo(B.x1+18,B.front+6);c.lineWidth=4;c.stroke()
 // pattern: small red squares + white stitching
 c.save();c.clip();c.globalAlpha=.5;for(let x=x0b+30;x<B.x1;x+=60)for(let y=top+30;y<B.face+10;y+=48){c.fillStyle=(Math.round(x/60+y/48)%2)?'#e5302a':'#fff3d0';c.fillRect(x,y,12,12)}
 c.globalAlpha=.35;c.strokeStyle='#fff6e0';c.lineWidth=3;c.setLineDash([10,8]);c.beginPath();c.moveTo(x0b+20,B.front+30);c.lineTo(B.x1,B.front+30);c.stroke();c.restore()
 c.restore()}
// the bed without the blanket (frame, mattress, pillow) — baked in layer 1
function bedBase(P){const {r,o,p,line}=P,B=BED
 P.c.save();P.c.globalAlpha=.28;o((B.x0+B.x1)/2,B.legs+4,360,18,'#2a1010',0);P.c.restore()
 // headboard (left) + low footboard (right)
 r(B.x0-34,850,52,B.legs-850,'#c48a52',6,14);r(B.x0-24,870,32,180,'#d8a066',4,10)
 r(B.x1+6,1010,38,B.legs-1010,'#c48a52',6,10)
 // mattress (top band + front face) + frame
 p('#fbf8f2',6,B.x0,B.back,B.x1+10,B.back,B.x1+20,B.front,B.x0-10,B.front);r(B.x0-10,B.front,B.x1-B.x0+30,B.face-B.front,'#eeeae2',6,4)
 r(B.x0-18,B.face,B.x1-B.x0+46,30,'#b07a46',6,6);for(const x of [B.x0-6,B.x1+12])r(x,B.face+28,22,B.legs-B.face-28,'#8a5a32',5,3)
 // pillow
 o(HEAD_X-10,BODY_Y-6,86,40,'#fbf8f2',6,-.08);line('#d8d2c4',4,HEAD_X-70,BODY_Y+4,HEAD_X+50,BODY_Y-2)
}
// a small red cap (side view): s 1 ≈ the size on the hook; rot in radians
export function capProp(c,x,y,s=1,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round';c.lineWidth=5;c.strokeStyle=INK
 c.beginPath();c.moveTo(-46,10);c.quadraticCurveTo(-44,-50,4,-52);c.quadraticCurveTo(48,-50,50,10);c.closePath();c.fillStyle='#e3262f';c.fill();c.stroke()
 c.beginPath();c.moveTo(40,4);c.quadraticCurveTo(80,0,98,14);c.quadraticCurveTo(70,22,40,16);c.closePath();c.fillStyle='#c41c24';c.fill();c.stroke()
 c.beginPath();c.moveTo(-46,10);c.lineTo(50,10);c.lineWidth=4;c.stroke()
 c.beginPath();c.arc(2,-52,7,0,7);c.fillStyle='#c41c24';c.fill();c.lineWidth=3;c.stroke()
 c.lineWidth=3;c.strokeStyle='#a8161e';c.beginPath();c.moveTo(4,-48);c.quadraticCurveTo(-14,-20,-14,8);c.moveTo(4,-48);c.quadraticCurveTo(24,-20,24,8);c.stroke()
 c.restore()}
function plant(P,x,y,s,pot='#e07a4a'){const {o,line}=P;line('#2f6a34',5,x,y-40*s,x-30*s,y-110*s);line('#2f6a34',5,x,y-40*s,x+34*s,y-120*s)
 for(const [dx,dy,a] of [[-40,-110,-.6],[40,-125,.6],[0,-150,0],[-60,-70,-1],[60,-80,1]])o(x+dx*s,y+dy*s,30*s,16*s,'#4fa05a',4,a)
 P.p(pot,5,x-34*s,y-48*s,x+34*s,y-48*s,x+26*s,y,x-26*s,y)}
// fairy light garland points (accent wall)
export const FAIRY:number[][]=[];for(let k=0;k<22;k++){const u=k/21;FAIRY.push([800+u*900,400+Math.abs(Math.sin(u*Math.PI*3))*70])}
const BULB=['#ffd85a','#ff8a5a','#fff2c0','#8ad8ff','#ffb0d0']
function build(c,j,P,tod:TOD){
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){skyNB(c,P,tod);return}
 if(j===1){
  roomShell(c,P,'#d4a26a','#b8834e')
  // cream walls + navy accent wall behind the bed
  r(-320,CEIL+4,LW+640,WALLBASE-CEIL-44,'#efe4d2',0)
  r(770,CEIL+4,960,WALLBASE-CEIL-44,grad(770,0,1730,0,'#2f4a72','#36557f','#2f4a72'),0)
  line('#211424',4,770,CEIL+4,770,WALLBASE-40);line('#211424',4,1730,CEIL+4,1730,WALLBASE-40)
  // poster: big yellow question mark on red
  const Q=POSTER;r(Q.x0-8,Q.y0-8,Q.x1-Q.x0+16,Q.y1-Q.y0+16,'#fbf8f2',5,4);r(Q.x0+6,Q.y0+6,Q.x1-Q.x0-12,Q.y1-Q.y0-12,grad(0,Q.y0,0,Q.y1,'#f0453a','#d8262a'),4,2)
  txt('?',(Q.x0+Q.x1)/2,(Q.y0+Q.y1)/2+6,230,'#ffd23f',INK)
  for(const [x,y] of [[Q.x0+4,Q.y0+4],[Q.x1-4,Q.y0+4]])o(x,y,7,7,'#e0b55a',3)
  // small framed photo (Bruno + Wurst silhouettes, no faces) next to the poster
  r(1320,520,150,120,'#e0b55a',5,4);r(1332,532,126,96,'#bfe0f2',3);o(1370,630,22,40,'#e3262f',0);o(1370,575,16,16,'#f4d0ae',0);o(1425,622,24,12,'#a0603a',0)
  r(1520,470,110,150,'#fbf8f2',5,4);r(1532,482,86,126,'#ffd23f',3);txt('TOR!',1575,545,26,'#1f56c8',0)
  // window (sky hole)
  const Wn=WINDOWR;c.save();c.globalCompositeOperation='destination-out';r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'#000',0);c.restore()
  r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'',14,0,'#fbf6ec');r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'',5)
  line('#fbf6ec',12,(Wn.x0+Wn.x1)/2,Wn.y0,(Wn.x0+Wn.x1)/2,Wn.y1)
  c.save();c.globalAlpha=.3;p('#ffffff',0,Wn.x0+8,Wn.y0+8,Wn.x0+110,Wn.y0+8,Wn.x0+80,Wn.y1-8,Wn.x0+8,Wn.y1-8);c.restore()
  r(Wn.x0-30,Wn.y1,Wn.x1-Wn.x0+60,22,'#fbf6ec',5,4);plant(P,Wn.x0+70,Wn.y1,.55,'#f4f0ea');r(Wn.x1-90,Wn.y1-40,50,40,'#3e7ab0',4,4)
  r(Wn.x0+20,920,Wn.x1-Wn.x0-40,110,'#f2ece0',5,8);for(let x=Wn.x0+40;x<Wn.x1-30;x+=26)line('#cfc6b6',4,x,930,x,1020)
  for(const sd of [-1,1]){const x=sd<0?Wn.x0-50:Wn.x1+50;p('#e8b83a',5,x-46*sd,Wn.y0-50,x+50*sd,Wn.y0-50,x+58*sd,Wn.y1+110,x+8*sd,Wn.y1+90,x-36*sd,Wn.y1+110);for(let k=0;k<3;k++)line('#c99a2a',4,x-26*sd+k*26*sd,Wn.y0-40,x-26*sd+k*30*sd,Wn.y1+90)}
  line('#3a2a20',8,Wn.x0-120,Wn.y0-50,Wn.x1+120,Wn.y0-50)
  // wall hooks: red cap, yellow scarf, backpack
  r(640,600,150,22,'#c48a52',5,6);for(const x of [670,715,760])line(INK,7,x,612,x+4,640)
  capProp(c,CAP[0]+4,CAP[1]+30,1,-.15)
  p('#ffd23f',5,712,640,730,640,744,820,724,830,708,700);p('#e3262f',4,722,800,746,800,748,830,724,834)
  r(740,650,70,110,'#3e7ab0',5,16);r(750,700,50,40,'#2f5f90',4,8);line(INK,5,760,650,764,636)
  // fairy light wire + bulbs (glow added in brunoRoomLights)
  c.save();c.beginPath();FAIRY.forEach(([x,y],k)=>k?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=3;c.strokeStyle='#1a1a22';c.stroke();c.restore()
  FAIRY.forEach(([x,y],k)=>{o(x,y+8,7,9,BULB[k%5],3)})
  // bed
  bedBase(P);blanket(c,1030,8)
  // nightstand + lamp + alarm clock
  const N=NIGHTSTAND;r(N.x0,N.top,N.x1-N.x0,N.base-N.top,'#fbf8f2',6,6);r(N.x0+12,N.top+24,N.x1-N.x0-24,40,'',4,4);o((N.x0+N.x1)/2,N.top+44,8,5,'#e0b55a',3)
  r(N.x0+10,N.base,14,12,'#3a2014',3);r(N.x1-24,N.base,14,12,'#3a2014',3)
  o(LAMPR[0],N.top-4,30,7,'#2a2a30',4);line('#2a2a30',6,LAMPR[0],N.top-8,LAMPR[0],LAMPR[1]+40);p('#f6e2b4',5,LAMPR[0]-46,LAMPR[1]+40,LAMPR[0]+46,LAMPR[1]+40,LAMPR[0]+30,LAMPR[1]-26,LAMPR[0]-30,LAMPR[1]-26)
  r(1576,976,30,30,'#e3262f',4,6);o(1591,990,8,8,'#fff8e6',2)
  // shelf over the TV: little cup, ball, books
  r(1880,470,520,18,'#c48a52',5,4);for(const x of [1900,2370])p('#8a5a32',4,x,488,x+12,488,x+12,510)
  r(1910,400,22,70,'#e3262f',4,3);r(1934,410,22,60,'#3e7ab0',4,3);r(1958,394,22,76,'#ffd23f',4,3)
  {const cx=2160;r(cx-30,450,60,20,'#3a2a20',4,3);r(cx-8,420,16,30,'#e0b23a',4,2);c.beginPath();c.moveTo(cx-36,360);c.lineTo(cx+36,360);c.quadraticCurveTo(cx+34,414,cx,420);c.quadraticCurveTo(cx-34,414,cx-36,360);c.closePath();c.fillStyle='#f2c84a';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()}
  o(2320,432,36,36,'#ffffff',5);for(const [dx,dy] of [[0,0],[-18,-20],[20,-16],[-20,18],[18,20]])o(2320+dx,432+dy,8,8,'#22202a',0)
  // TV + low board
  const V=TV_RECT;r(V.x0-14,V.y0-14,V.x1-V.x0+28,V.y1-V.y0+28,'#14141a',6,8);r(V.x0,V.y0,V.x1-V.x0,V.y1-V.y0,grad(V.x0,V.y0,V.x1,V.y1,'#1c2232','#0c1018','#1c2232'),0)
  c.save();c.globalAlpha=.12;p('#ffffff',0,V.x0+40,V.y0,V.x0+170,V.y0,V.x0+50,V.y1,V.x0-80,V.y1);c.restore()
  r(2110,884,60,40,'#14141a',4,4);r(2070,920,140,14,'#14141a',4,4)
  r(1840,934,600,130,'#fbf8f2',6,8);r(1840,934,600,16,'#e8e2d6',0);r(1840,934,600,130,'',6,8)
  for(const x of [2040,2240])line('#c8c0b0',4,x,954,x,1056);r(1880,1064,18,22,'#c48a52',4);r(2384,1064,18,22,'#c48a52',4)
  r(1890,970,120,60,'#2a2a34',4,6);o(1950,1000,8,8,'#4af07a',0);r(2270,980,90,34,'#2a2a34',4,8);o(2296,997,6,6,'#ffd23f',0);o(2334,997,6,6,'#e3262f',0)
  plant(P,2400,934,.45,'#3e7ab0')
  // tall plant in the right corner
  r(2480,940,130,140,'#e8e2d6',6,12);for(let k=0;k<9;k++){const a=-2.4+k*.25;c.beginPath();c.moveTo(2545,960);c.quadraticCurveTo(2545+Math.cos(a)*100,960+Math.sin(a)*200,2545+Math.cos(a)*200,960+Math.sin(a)*360);c.lineWidth=24;c.strokeStyle=k%2?'#2f7a3a':'#3f9a46';c.stroke()}
  // left corner: bean-bag-ish laundry basket
  r(-60,970,170,120,'#d8c8a0',6,14);for(let x=-40;x<100;x+=24)line('#b8a880',4,x,980,x,1080);o(30,968,80,16,'#e3262f',5)
  // pendant lamp + round rug + skirting shadow
  line(INK,4,PENDANT[0],CEIL,PENDANT[0],PENDANT[1]-40);p('#2a2a30',5,PENDANT[0]-60,PENDANT[1]+10,PENDANT[0]+60,PENDANT[1]+10,PENDANT[0]+24,PENDANT[1]-40,PENDANT[0]-24,PENDANT[1]-40);o(PENDANT[0],PENDANT[1]+12,40,8,'#fff4d6',3)
  o(1300,1330,560,76,'#3e7ab0',6);o(1300,1330,500,62,'#5a90c0',4);o(1300,1330,420,48,'',4)
  c.save();c.globalAlpha=.25;r(-320,WALLBASE+2,LW+640,26,'#3a1a10',0);c.restore()
 }
 if(j===2){c.save();c.filter='blur(2px)'
  for(let k=0;k<6;k++){const a=-1.5+k*.3;c.save();c.translate(-90,1700);c.rotate(a);c.beginPath();c.ellipse(0,-300,80,180,0,0,7);c.fillStyle=k%2?'#2c6a34':'#357a3c';c.fill();c.restore()}
  c.beginPath();c.ellipse(2760,1640,360,260,-.2,0,7);c.fillStyle='#e3262f';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke()
  c.restore()}
}
for(const tod of TODS)registerLoc(brunoRoomKind(tod),(c,j,P)=>build(c,j,P,tod))
// Bruno lying in his bed (mid coords). x = head centre on the pillow (HEAD_X). o.sit 0..1 sits up; o.wurst=false hides Wurst.
export function inBed(c,x=HEAD_X,t=0,o:any={}){
 const h=BH,sit=Math.max(0,Math.min(1,o.sit||0)),hipX=x+h*.58,ang=-Math.PI/2*(1-sit*.88)
 const oo={pose:'idle',face:'neutral',...o};delete oo.sit;delete oo.wurst;delete oo.wface;delete oo.wpose
 c.save();if(sit>0){c.beginPath();c.rect(x-h*2,0,h*4,BED.front);c.clip()}
 c.translate(hipX,BODY_Y);c.rotate(ang);brunoFit(c,0,h*.42,h,t,oo,'clean');c.restore()
 blanket(c,1030,sit>0?4:10)
 if(o.wurst!==false){const wh=560*brS(1300)*.28,wx=BED.x1-80,wy=BODY_Y-BH*.14+20
  shadow(c,wx,wy+4,wh*.6);wurst(c,wx,wy,wh,t,{pose:o.wpose||'idle',face:o.wface||'sleepy',flip:true})}}
// fit text into a width
function fitTxt(c,s,x,y,n,w,col,weight='900 ',align:CanvasTextAlign='left'){let k=n;c.font=weight+k+'px Montserrat, sans-serif';while(c.measureText(s).width>w&&k>8){k-=1;c.font=weight+k+'px Montserrat, sans-serif'}
 c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y)}
// German news screen into TV_RECT (mid coords). headline / sub short German text. t animates the ticker + LIVE blink.
export function tvNews(c,t=0,headline='Nachbar wird Held',sub='Die ganze Stadt spricht darüber',R=TV_RECT){
 const w=R.x1-R.x0,h=R.y1-R.y0,u=h/270;c.save();c.beginPath();c.rect(R.x0,R.y0,w,h);c.clip()
 const g=c.createLinearGradient(R.x0,R.y0,R.x1,R.y1);g.addColorStop(0,'#1c3a7a');g.addColorStop(.6,'#24508f');g.addColorStop(1,'#16295a');c.fillStyle=g;c.fillRect(R.x0,R.y0,w,h)
 // studio: light panels + globe-ish circle
 c.globalAlpha=.18;c.fillStyle='#ffffff';for(let k=0;k<5;k++)c.fillRect(R.x0+k*w/5+10*u,R.y0+10*u,w/5-20*u,h*.45);c.globalAlpha=1
 c.beginPath();c.arc(R.x1-70*u,R.y0+80*u,52*u,0,7);c.fillStyle='#3a6ab8';c.fill();c.lineWidth=3*u;c.strokeStyle='#8ab8f0';c.stroke()
 c.beginPath();c.ellipse(R.x1-70*u,R.y0+80*u,22*u,52*u,0,0,7);c.moveTo(R.x1-122*u,R.y0+80*u);c.lineTo(R.x1-18*u,R.y0+80*u);c.stroke()
 // LIVE chip + clock
 const on=Math.sin(t*5)>-.3;c.fillStyle='#e3262f';c.beginPath();c.roundRect(R.x0+14*u,R.y0+14*u,70*u,28*u,5*u);c.fill()
 if(on){c.fillStyle='#ffffff';c.beginPath();c.arc(R.x0+28*u,R.y0+28*u,5*u,0,7);c.fill()}
 fitTxt(c,'LIVE',R.x0+38*u,R.y0+29*u,18*u,42*u,'#ffffff');fitTxt(c,'20:00',R.x0+96*u,R.y0+29*u,18*u,60*u,'#ffffff','800 ')
 // red EILMELDUNG bar + white headline bar
 const yb=R.y0+h*.50;c.fillStyle='#e3262f';c.fillRect(R.x0,yb,w*.62,40*u);c.fillStyle='#b81a22';c.beginPath();c.moveTo(R.x0+w*.62,yb);c.lineTo(R.x0+w*.62+24*u,yb);c.lineTo(R.x0+w*.62,yb+40*u);c.fill()
 fitTxt(c,'EILMELDUNG',R.x0+16*u,yb+21*u,30*u,w*.58,'#ffffff')
 c.fillStyle='#fbf8f2';c.fillRect(R.x0,yb+40*u,w,56*u);fitTxt(c,headline,R.x0+16*u,yb+69*u,34*u,w-32*u,'#14213d')
 // sub ticker
 c.fillStyle='#0c1a3a';c.fillRect(R.x0,yb+96*u,w,h-(yb+96*u-R.y0));const ty=yb+96*u+(h-(yb+96*u-R.y0))/2
 c.save();c.beginPath();c.rect(R.x0+64*u,yb+96*u,w-64*u,h);c.clip();c.font='800 '+(20*u)+'px Montserrat, sans-serif';const tw=c.measureText(sub+'   +++   ').width
 const off=(t*60*u)%tw;for(let k=-1;k<3;k++)fitTxt(c,sub+'   +++   ',R.x0+64*u-off+k*tw,ty,20*u,9999,'#ffffff','800 ');c.restore()
 c.fillStyle='#ffd23f';c.fillRect(R.x0,yb+96*u,58*u,h);fitTxt(c,'NEWS',R.x0+29*u,ty,16*u,50*u,'#0c1a3a','900 ','center')
 c.restore()}
// light pass (mid coords, AFTER characters): tod as the kind, a = strength, tv = TV glow 0..1
export function brunoRoomLights(c,tod:TOD='night',a=1,t=0,tv=0){const N=tod==='night',E=tod==='evening',k=N?1:E?.8:.35
 FAIRY.forEach(([x,y],i)=>{const tw=.75+.25*Math.sin(t*3+i*1.7);light(c,x,y+8,46,BULB[i%5].length===7?BULB[i%5]:'#ffd85a',.55*a*k*tw)})
 light(c,1250,460,520,'#ffd890',.14*a*k)
 light(c,LAMPR[0],LAMPR[1]+10,380,'#ffb96a',.45*a*(N?1:E?.7:.2));light(c,LAMPR[0],LAMPR[1],90,'#fff1c8',.6*a*(N?1:E?.7:.3))
 if(!N)light(c,(WINDOWR.x0+WINDOWR.x1)/2,900,700,E?'#ffb070':'#fff6e0',(E?.25:.3)*a)
 if(tv>0)light(c,(TV_RECT.x0+TV_RECT.x1)/2,(TV_RECT.y0+TV_RECT.y1)/2,560,'#6aa0ff',.22*a*tv)}
