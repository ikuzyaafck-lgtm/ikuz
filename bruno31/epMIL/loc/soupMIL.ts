// soupMIL — the SUPPENKÜCHE: a cosy charity soup kitchen in an old brick hall, evening. Two kinds in this file:
//  'soupMIL'        hall: brick wall with 3 arched windows (evening sky), banner "SUPPENKÜCHE – Für alle", notice board, donation box,
//                   coat hooks, tiled counter wall with chalk menu "Heute: Linsensuppe" + swing door to the kitchen, mustard enamel
//                   pendant lamps under timber trusses. Long tables with oilcloth + benches in 5 rows into depth:
//                   rows 0–2 on the FAR layer (tiny people, wide shot ≈10 % height), rows 3–4 on the MID layer (row 4 = hero table).
//                   Serving counter (right) with 3 big steaming pots, ladles, bowl stack, bread basket. Colour key: brick red + cream + mustard light.
//  'soupKitchenMIL' back kitchen at night: tiled wall, small window with moon, shelves with jars, pans on a rail, hood over a stove island
//                   (4 burners, 2 big pots + saucepan), prep table with vegetables, sink. One warm bulb.
// Seats: people are drawn STANDING behind the table at seat (x,y,h) — the table front (oilcloth to the floor) hides the legs, so they read as seated.
// Draw order per row (back → front): people of row k, then soupFront(c,k). Rows 0–2 inside v.far(), rows 3–4 inside v.mid().
// Counter: Felix stands at FELIX behind it, then counterFront(c) (inside v.mid) covers his legs (pots + bowls included). potSteam(c,t) = animated steam.
import {registerLoc,pen,LW,LH} from '../kit'
const {sin,PI,max}=Math
// ---- rows: layer 0 = far, 1 = mid; yF = floor line of the table front, h = height of a seated person drawn standing behind it
export const ROWS=[
 {layer:0,yF:830,h:150,tables:[[150,780],[880,1560]]},
 {layer:0,yF:915,h:180,tables:[[90,760],[860,1600]]},
 {layer:0,yF:1010,h:215,tables:[[40,740],[840,1640]]},
 {layer:1,yF:1190,h:360,tables:[[640,1610]]},
 {layer:1,yF:1450,h:600,tables:[[190,1060]]},
]
// table top y (front edge) of a row: people's upper body (~55 %) shows above it
export const tableTop=(R)=>R.yF-.06*R.h-.45*R.h
// SEATS[k] = [[x, feetY, h],...] free seats of row k (in that row's layer coords). Bruno's seat in the wide shot: SEATS[1][2] (far layer).
export const SEATS=ROWS.map(R=>{const out=[];const sp=R.h*(R.layer?0.52:0.62)
 for(const [a,b] of R.tables){const n=max(1,Math.floor((b-a-R.h*.3)/sp));const st=(a+b)/2-(n-1)*sp/2;for(let i=0;i<n;i++)out.push([Math.round(st+i*sp),Math.round(R.yF-.06*R.h),R.h])}
 return out})
// HERO = Bruno's seat at the hero table (mid, row 4, right seat [781,1414,600]); BOWL_HERO = bottom of his soup bowl on the table (mid); WALK = floor y for standing people (mid)
export const HERO=SEATS[4][1],BOWL_HERO=[SEATS[4][1][0],1129],WALK=1430
// counter (mid): x range + top; POTS [x, topOfCounter] 2 big pots (rim at y-135); FELIX = feet of Felix behind the counter (h 600), free gap between the pots
// BACKPOT = third pot on the back counter (far layer, rim y) ; FRIDGE = tall steel fridge at the right edge (mid)
export const COUNTER={x0:1790,x1:2470,top:1100},POTS=[[1920,1100],[2350,1100]],FELIX=[2135,1392,600]
// far layer: windows [cx, top, w, sill], banner, menu board, door to kitchen, donation box; mid layer: lamp bulbs
export const WINS=[[330,250,260,600],[830,250,260,600],[1330,250,260,600]],BANNER={x:330,y:118,w:1000,h:110}
export const BACKPOT=[2330,880],FRIDGE={x0:2440,x1:2660,top:60}
export const MENU={x:1700,y:190,w:470,h:380},KDOOR={x:2260,y:330,w:250,h:440},DONATE=[580,520],LAMPS=[[330,470],[760,450],[1200,470],[1640,450],[2135,420]]
// ---- small props (x,y = bottom centre, s = scale; s 1 ≈ mid hero table size)
const lw=(s)=>max(2.5,6*s)
function bowl(P,x,y,s,soup='#c8732e'){const {c,o}=P;c.beginPath();c.moveTo(x-44*s,y-34*s);c.quadraticCurveTo(x-40*s,y+2*s,x,y);c.quadraticCurveTo(x+40*s,y+2*s,x+44*s,y-34*s);c.closePath();P.end('#fff6e4',lw(s))
 o(x,y-34*s,44*s,11*s,soup?soup:'#f2e2c4',lw(s)*.8);if(soup){o(x-10*s,y-36*s,8*s,3*s,'#ffcf7a',0);o(x+14*s,y-33*s,5*s,2*s,'#7a3a18',0)}
 c.beginPath();c.moveTo(x-30*s,y-18*s);c.quadraticCurveTo(x,y-8*s,x+30*s,y-18*s);c.lineWidth=5*s;c.strokeStyle='#d8433a';c.stroke()}
function mug(P,x,y,s,col){const {c,r}=P;c.beginPath();c.arc(x+20*s,y-26*s,13*s,-PI/2,PI/2);c.lineWidth=lw(s)*1.4;c.strokeStyle=P.INK;c.stroke();r(x-18*s,y-50*s,38*s,50*s,col,lw(s),6*s)}
function bread(P,x,y,s){const {o,p}=P;p('#b07a3e',lw(s),x-56*s,y-34*s,x+56*s,y-34*s,x+44*s,y,x-44*s,y);for(let k=0;k<4;k++)P.line('#8a5a2a',3*s,x-48*s+k*30*s,y-30*s,x-40*s+k*30*s,y-4*s)
 o(x-22*s,y-42*s,30*s,16*s,'#e0a058',lw(s),-.3);o(x+20*s,y-44*s,32*s,17*s,'#d89048',lw(s),.25);for(const d of [-30,-18,10,26])P.line('#a0602a',3*s,x+d*s,y-50*s,x+(d+6)*s,y-38*s)}
function spoon(P,x,y,s){P.line('#9aa3ad',5*s,x,y,x+40*s,y-6*s);P.o(x+46*s,y-7*s,9*s,5*s,'#c9d0d8',2.5*s)}
// one long table: top surface + oilcloth front to the floor + empty front bench + props (deterministic per table)
function table(P,x0,x1,R,seed){const {c,r,o,line}=P,h=R.h,s=h/600,top=tableTop(R),d=.11*h,yF=R.yF,W=x1-x0,L=lw(s)
 // top surface (seen slightly from above) — light oak
 c.beginPath();c.moveTo(x0+d*.5,top-d);c.lineTo(x1-d*.5,top-d);c.lineTo(x1,top);c.lineTo(x0,top);c.closePath();P.end('#d9a066',L)
 for(let k=1;k<3;k++)line('#b97f4a',2.5*s+1,x0+d*.5*(1-k/3)+6,top-d+k*d/3,x1-d*.5*(1-k/3)-6,top-d+k*d/3)
 // oilcloth front: red/cream gingham
 c.save();c.beginPath();c.rect(x0-6*s,top,W+12*s,yF-top);c.clip();c.fillStyle='#fbefd9';c.fillRect(x0-10,top,W+20,yF-top)
 const q=36*s;c.fillStyle='#d8433acc';for(let a=0;a*q<W+q;a++)if(a%2===0)c.fillRect(x0-6*s+a*q,top,q,yF-top)
 c.fillStyle='#b8302a99';for(let b=0;b*q<yF-top;b++)if(b%2===0)c.fillRect(x0-10,top+b*q,W+20,q)
 c.fillStyle='#00000018';c.fillRect(x0-10,top+.55*(yF-top),W+20,(yF-top))
 c.restore();r(x0-6*s,top,W+12*s,yF-top,'',L)
 c.beginPath();for(let x=x0-6*s;x<x1+6*s;x+=q){c.moveTo(x,yF);c.quadraticCurveTo(x+q/2,yF+7*s,x+q,yF)}c.lineWidth=L;c.strokeStyle=P.INK;c.stroke()
 // props on top: bowls at the seats, mugs, bread baskets, salt + pepper, a little vase
 const sp=h*(R.layer?0.52:0.62),n=max(1,Math.floor((W-h*.3)/sp)),st=(x0+x1)/2-(n-1)*sp/2,ty=top-d*.35
 let z=seed;const rr=()=>{z=(z*9301+49297)%233280;return z/233280}
 for(let i=0;i<n;i++){const x=st+i*sp;bowl(P,x,ty+8*s,s*1.05,rr()<.15?'':'#c8732e');spoon(P,x+44*s,ty+4*s,s);if(rr()<.6)mug(P,x-70*s,ty+4*s,s*.9,['#f2b53a','#6fa8d8','#fff6e4','#7cc55a'][i%4])}
 for(let i=0;i<n-1;i++){const x=st+(i+.5)*sp;if(i%2===0)bread(P,x,ty+2*s,s*.75);else{r(x-14*s,ty-34*s,12*s,34*s,'#fff',lw(s)*.6,4*s);r(x+4*s,ty-34*s,12*s,34*s,'#5a4a4a',lw(s)*.6,4*s)}}
 if(n===1){bread(P,x1-60*s,ty,s*.7)}
 // jar vase with a flower at one end
 r(x0+30*s,ty-46*s,26*s,46*s,'#bfe6ee99',lw(s)*.6,6*s);line('#4f8a4c',3*s+1,x0+43*s,ty-46*s,x0+46*s,ty-80*s);o(x0+46*s,ty-86*s,9*s,9*s,'#ffcf3f',lw(s)*.6)
 // empty front bench (in front of the cloth)
 const by=yF+.07*h,bt=by-.2*h;r(x0+30*s,bt,W-60*s,22*s,'#a8683a',L,5*s);r(x0+30*s,bt+22*s,W-60*s,10*s,'#7a4a2a',L*.7)
 for(const bx of [x0+60*s,x1-60*s,(x0+x1)/2])r(bx-11*s,bt+30*s,22*s,by-bt-30*s,'#7a4a2a',L*.8);o((x0+x1)/2,by+2*s,W*.48,7*s,'#00000022',0)
}
// draw table fronts (+ their props/benches) of row k — call after drawing that row's people, inside v.far() (k 0–2) or v.mid() (k 3–4)
export function soupFront(c,k){const P=pen(c),R=ROWS[k];R.tables.forEach(([a,b],i)=>table(P,a,b,R,17+k*31+i*7))}
// big pot (x = centre, y = counter top), soup surface + ladle + handles
function pot(P,x,y,s,soup){const {c,r,o,line}=P;o(x,y,98*s,12*s,'#00000030',0)
 r(x-92*s,y-150*s,184*s,150*s,P.grad(x-92*s,0,x+92*s,0,'#9aa3ad','#e8eef4','#b8c0ca','#7a828c'),7*s,18*s)
 r(x-104*s,y-110*s,16*s,26*s,'#5a6270',5*s,5*s);r(x+88*s,y-110*s,16*s,26*s,'#5a6270',5*s,5*s)
 o(x,y-150*s,92*s,18*s,'#cfd6de',7*s);o(x,y-148*s,80*s,13*s,soup,0);o(x-24*s,y-150*s,16*s,4*s,'#ffffff55',0)
 line('#c9d0d8',9*s,x+30*s,y-150*s,x+70*s,y-250*s);line(P.INK,3*s,x+30*s,y-150*s,x+70*s,y-250*s);o(x+72*s,y-256*s,9*s,9*s,'#5a6270',4*s)
 line('#ffffff66',8*s,x-60*s,y-130*s,x-60*s,y-30*s)}
// counter (mid layer coords): call AFTER Felix so the counter + pots + bowl stack hide his legs
export function counterFront(c){const P=pen(c),{r,o,p,line,txt}=P,{x0,x1,top}=COUNTER
 r(x0,top+30,x1-x0,1440-top-30,'#a8683a',7,6);for(let k=0;k<3;k++)r(x0+40+k*270,top+80,230,250,'#f1dcb2',6,10)
 for(let k=0;k<3;k++)r(x0+60+k*270,top+100,190,210,'#e9cf9e',3,8)
 r(x0+330,top+150,170,110,'#fffaf0',5,8);txt('Guten',x0+415,top+185,30,'#c0392b',0);txt('Appetit!',x0+415,top+225,30,'#c0392b',0)
 r(x0,1400,x1-x0,40,'#5a3424',6);r(x0-20,top,x1-x0+40,34,P.grad(0,top,0,top+34,'#e8eef4','#9aa3ad'),7,6)
 // bowl stack + bread basket + ladle rail on the counter
 for(let k=0;k<6;k++){const y=top-k*22;c.beginPath();c.moveTo(x0+30,y-24);c.quadraticCurveTo(x0+34,y,x0+80,y);c.quadraticCurveTo(x0+126,y,x0+130,y-24);c.closePath();P.end(k%2?'#fff6e4':'#f6e6c4',5)}
 o(x0+80,top-132,50,10,'#f6e6c4',5)
 POTS.forEach(([x,y],i)=>pot(P,x,y,.9,['#c8732e','#e2a83a'][i]))
 for(let k=0;k<3;k++){line('#9aa3ad',6,x1-40+k*16,top-10,x1-40+k*16,top-110);o(x1-40+k*16,top-114,9,6,'#c9d0d8',3)}
 r(x1-60,top-56,64,56,'#7a4a2a',5,6)
 // price tent card: everything free
 p('#fff6e4',5,1720,top+30-30,1770,top-50,1820,top);txt('0 €',1770,top-18,22,'#c0392b',0)}
// animated steam over the pots (mid coords); t in seconds; pots = POTS (hall counter) or SK_POTS (back kitchen)
export function potSteam(c,t,a=1,pots=POTS){c.save();c.globalAlpha=.55*a;c.lineCap='round'
 pots.forEach(([x,y0],i)=>{const y=y0+15;for(let k=0;k<3;k++){const ph=t*1.6+k*2.1+i;const u=(t*.35+k/3+i*.2)%1;c.globalAlpha=.6*a*sin(u*PI)
  c.beginPath();c.moveTo(x-40+k*40,y-170-u*60);c.bezierCurveTo(x-60+k*40+20*sin(ph),y-220-u*80,x-20+k*40-20*sin(ph),y-270-u*80,x-40+k*40,y-320-u*100);c.lineWidth=16;c.strokeStyle='#ffffff';c.stroke()}})
 c.restore()}

function bricks(P,x0,y0,x1,y1,base='#b4553f',seed=3){const {c}=P;c.fillStyle=base;c.fillRect(x0,y0,x1-x0,y1-y0)
 let z=seed;const rr=()=>{z=(z*9301+49297)%233280;return z/233280}
 for(let y=y0,row=0;y<y1;y+=34,row++)for(let x=x0-(row%2)*45;x<x1;x+=90){const v=rr();if(v<.28){c.fillStyle=v<.12?'#c8674a':'#9e4433';c.fillRect(x+3,y+3,84,28)}}
 c.strokeStyle='#e8b69a66';c.lineWidth=4;c.beginPath();for(let y=y0,row=0;y<y1;y+=34,row++){c.moveTo(x0,y);c.lineTo(x1,y);for(let x=x0-(row%2)*45;x<x1;x+=90){c.moveTo(x,y);c.lineTo(x,y+34)}}c.stroke()}
function archWin(P,cx,top,w,sill){const {c,r,o,line,grad,glow}=P,R=w/2,x=cx-R
 const path=(e)=>{c.beginPath();c.moveTo(x-e,sill);c.lineTo(x-e,top+R);c.arc(cx,top+R,R+e,PI,0);c.lineTo(x+w+e,sill);c.closePath()}
 path(26);P.end('#f6e6c4',7);path(0);P.end(grad(0,top,0,sill,'#5a4a9a','#c06a9a','#ff9a5a','#ffd27a'),6)
 c.save();path(0);c.clip()
 o(cx+50,top+R+40,34,34,'#fff0c0',0);glow(cx+50,top+R+40,110,'#fff0c099')
 for(let k=0;k<5;k++){const hx=x-20+k*62,hh=80+((k*53+cx)%70);r(hx,sill-hh,64,hh+10,'#4a2e5a',0);if(k%2)r(hx+22,sill-hh+22,14,18,'#ffd27a',0);p2(P,hx-4,sill-hh,hx+68,sill-hh,hx+32,sill-hh-30)}
 c.restore()
 line('#f6e6c4',12,cx,top+6,cx,sill);line('#f6e6c4',10,x,top+R+30,x+w,top+R+30);line('#f6e6c4',8,x,sill-120,x+w,sill-120)
 path(0);P.end('',6);r(x-46,sill,w+92,26,'#f6e6c4',6,6)}
const p2=(P,...a)=>P.p('#4a2e5a',0,...a)
function lamp(P,x,y,s=1){const {line,p,o,glow}=P;line(P.INK,4,x,-30,x,y-60*s);glow(x,y+60*s,420*s,'#ffcf6a66')
 p('#f2b53a',6,x-80*s,y,x+80*s,y,x+28*s,y-58*s,x-28*s,y-58*s);P.r(x-14*s,y-74*s,28*s,18*s,'#5a3424',4,4);o(x,y+4,46*s,14*s,'#fff6d0',5);glow(x,y+14,120*s,'#fff2c0cc')}

registerLoc('soupMIL',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,'#a04a36',0)
  bricks(P,-20,100,LW+20,640)
  // timber ceiling + trusses
  r(-20,-20,LW+40,124,'#5a3424',6);for(let x=60;x<LW;x+=260)line('#7a4a2a',10,x,-20,x,100);r(-20,96,LW+40,20,'#3e2418',5)
  // cream wainscot + wall base
  r(-20,620,LW+40,150,'#f1dcb2',6);for(let x=20;x<LW;x+=180)r(x,646,150,100,'#ead0a0',3,6);r(-20,610,LW+40,20,'#e2c08a',5);r(-20,762,LW+40,14,'#5a3424',4)
  // arched windows with evening sky + warm light falling on the floor
  WINS.forEach(([cx,t,w,s])=>archWin(P,cx,t,w,s))
  // banner across the top
  const B=BANNER;line('#5a3424',4,B.x-60,104,B.x+20,B.y+10);line('#5a3424',4,B.x+B.w+60,104,B.x+B.w-20,B.y+10)
  c.beginPath();c.moveTo(B.x,B.y);c.lineTo(B.x+B.w,B.y);c.lineTo(B.x+B.w,B.y+B.h);for(let k=0;k<12;k++){const x=B.x+B.w-(k+.5)*B.w/12;c.quadraticCurveTo(x,B.y+B.h-22,x-B.w/24,B.y+B.h)}c.closePath();P.end('#fff6e4',7)
  r(B.x+12,B.y+12,B.w-24,8,'#d8433a',0);txt('SUPPENKÜCHE – Für alle',B.x+B.w/2,B.y+54,58,'#c0392b','')
  o(B.x+34,B.y+54,12,12,'#f2b53a',4);o(B.x+B.w-34,B.y+54,12,12,'#f2b53a',4)
  // notice board (left) with notes + a child's drawing
  r(10,300,190,250,'#c89a62',7,6);r(26,316,158,218,'#d9b07a',0)
  for(const [x,y,w,h,col,rot] of [[40,330,60,70,'#fff6a8',-.1],[110,326,62,58,'#ffd0d8',.08],[44,420,58,60,'#cfe8ff',.06],[110,400,64,90,'#fffaf0',-.05],[60,488,90,36,'#d8f0c0',0]] as any){c.save();c.translate(x+w/2,y+h/2);c.rotate(rot);r(-w/2,-h/2,w,h,col,3,2);o(0,-h/2+6,5,5,'#d8433a',2);for(let k=1;k<4;k++)line('#7a6a6a',2,-w/2+8,-h/2+12+k*h/5,w/2-8,-h/2+12+k*h/5);c.restore()}
  txt('DANKE!',142,448,15,'#c0392b',0)
  // donation box on a shelf + framed photo
  const [dx,dy]=DONATE;r(dx-90,dy,180,18,'#7a4a2a',5,4);r(dx-60,dy-110,120,110,'#c0392b',6,8);r(dx-30,dy-112,60,10,'#211424',0,4)
  txt('SPENDEN',dx,dy-62,22,'#fff6e4',0);txt('♥',dx,dy-32,26,'#f2b53a',0);r(dx+64,dy-60,24,60,'#bfe6ee',4,6);for(let k=0;k<3;k++)o(dx+76,dy-10-k*12,8,4,'#f2b53a',2)
  r(dx-70,300,140,110,'#f2b53a',6,4);r(dx-56,314,112,82,'#9ad0e8',0);o(dx-10,370,22,26,'#ffd1a4',3);o(dx+28,372,20,24,'#ffd1a4',3);r(dx-56,380,112,16,'#7cc55a',0)
  // coat hooks with coats, scarf, hat
  const hx=960;r(hx,430,240,22,'#7a4a2a',5,4);for(let k=0;k<4;k++)o(hx+30+k*60,460,7,7,'#c9a24a',3)
  p('#5a6e9a',5,hx+10,462,hx+50,462,hx+66,640,hx-6,640);line(P.INK,3,hx+30,470,hx+30,630)
  p('#8a5a3a',5,hx+72,462,hx+108,462,hx+122,610,hx+58,610);r(hx+80,462,14,170,'#d8433a',3,4)
  p('#4f7a4c',5,hx+132,462,hx+168,462,hx+186,660,hx+116,660);o(hx+210,452,30,12,'#3a3a4a',4);r(hx+192,422,36,30,'#3a3a4a',4,6)
  // clock + radiator right of window 3
  o(1560,330,52,52,'#fff6e4',7);line(P.INK,6,1560,330,1560,298);line(P.INK,6,1560,330,1584,344);r(1480,520,160,90,'#e8eef4',5,8);for(let k=0;k<7;k++)line('#9aa3ad',4,1495+k*21,530,1495+k*21,600)
  // counter wall: cream subway tiles, shelf with bowls + jars, chalk menu, kitchen swing door
  r(1660,100,LW+40-1660,670,'#fbf1dc',6);c.strokeStyle='#e0d2b866';c.lineWidth=3;c.beginPath();for(let y=120;y<770;y+=30){c.moveTo(1660,y);c.lineTo(LW+20,y);for(let x=1660+((y/30)%2)*30;x<LW;x+=60){c.moveTo(x,y);c.lineTo(x,y+30)}}c.stroke()
  r(1660,100,LW+40-1660,40,'#f2b53a',6);r(1660,600,LW+40-1660,26,'#c0392b',5)
  const M=MENU;r(M.x-14,M.y-14,M.w+28,M.h+28,'#7a4a2a',7,8);r(M.x,M.y,M.w,M.h,'#2c3a34',4,6)
  txt('Heute:',M.x+M.w/2,M.y+56,48,'#ffe9a8','');txt('Linsensuppe',M.x+M.w/2,M.y+128,58,'#ffffff','')
  txt('mit Brot',M.x+M.w/2,M.y+196,36,'#f4f1e6','','700 ');txt('Tee · Kaffee',M.x+M.w/2,M.y+250,36,'#f4f1e6','','700 ');txt('Alles gratis ♥',M.x+M.w/2,M.y+320,40,'#ffb0a0','')
  line('#f4f1e680',3,M.x+50,M.y+90,M.x+M.w-50,M.y+90)
  r(2200,250,420,22,'#7a4a2a',5,4);for(let k=0;k<5;k++){const x=2230+k*78;if(k%2){r(x,190,50,60,'#f2b53a',4,10);r(x+4,180,42,14,'#d8433a',3,4)}else for(let m=0;m<3;m++)o(x+26,246-m*12,30,8,'#fff6e4',4)}
  const D=KDOOR;r(D.x-18,D.y-18,D.w+36,D.h+18,'#7a4a2a',6,4);r(D.x,D.y,D.w,D.h,'#c98c52',6,4);line(P.INK,5,D.x+D.w/2,D.y,D.x+D.w/2,D.y+D.h)
  for(const k of [0,1]){o(D.x+D.w/4+k*D.w/2,D.y+130,40,40,'#ffd27a',6);glow(D.x+D.w/4+k*D.w/2,D.y+130,60,'#fff2c088');r(D.x+20+k*D.w/2,D.y+260,D.w/2-40,14,'#9aa3ad',3,6)}
  r(D.x+40,D.y-80,D.w-80,50,'#c0392b',5,8);txt('KÜCHE',D.x+D.w/2,D.y-55,30,'#fff6e4',0)
  // far floor: warm wooden planks + window light pools
  r(-20,770,LW+40,LH,grad(0,770,0,1300,'#a86a3e','#c08250'),0)
  c.strokeStyle='#8a5430aa';c.lineWidth=3;c.beginPath();for(let k=0,y=790;y<LH;k++,y+=16+k*6){c.moveTo(-20,y);c.lineTo(LW+20,y)}for(let x=-400;x<LW+400;x+=130){c.moveTo(x,770);c.lineTo(1300+(x-1300)*1.9,LH)}c.stroke()
  WINS.forEach(([cx])=>{c.save();c.globalAlpha=.22;p('#ffd27a',0,cx-130,776,cx+130,776,cx+260,960,cx-60,960);c.restore()})
  // rows 0–2 (far): drawn back to front
  for(let k=0;k<3;k++)soupFront(c,k)
  // far end of the counter zone: crates + bread rack against the tiles
  r(1680,770,LW+40-1680,200,'#f1dcb2',6);for(let x=1700;x<LW;x+=180)r(x,800,150,140,'#ead0a0',3,6);r(1660,750,LW+40-1660,30,'#9aa3ad',6,6)
  for(let k=0;k<3;k++){r(1720+k*90,700,80,50,'#a8683a',5,6);o(1740+k*90,698,18,10,'#d89048',3);o(1775+k*90,696,18,10,'#e0a058',3)}
  pot(P,BACKPOT[0],750,.75,'#b8502a');for(let k=0;k<5;k++)o(2560,745-k*16,40,9,'#fff6e4',4);r(2050,660,120,90,'#c0392b',5,8);txt('TEE',2110,705,26,'#fff6e4',0);r(2140,700,16,24,'#9aa3ad',3,3)
 }
 if(j===1){
  // floor (soft top edge so it melts into the far floor)
  r(-20,1020,LW+40,LH+40,grad(0,1020,0,1090,'#b8794a00','#b8794a'),0);r(-20,1090,LW+40,LH,grad(0,1090,0,LH,'#b8794a','#c88a56'),0)
  c.strokeStyle='#8a543088';c.lineWidth=4;c.beginPath();for(let k=0,y=1100;y<LH;k++,y+=40+k*14){c.moveTo(-20,y);c.lineTo(LW+20,y)}for(let x=-900;x<LW+900;x+=230){c.moveTo(1300+(x-1300)*.7,1050);c.lineTo(1300+(x-1300)*1.3,LH)}c.stroke()
  for(let k=0;k<6;k++)o(200+k*460,1300+(k%2)*80,60,8,'#8a543055',0)
  // ceiling beam + trusses (cover the top of the frame) + mustard enamel lamps
  r(-60,-40,LW+120,96,'#4a2a1c',7);for(let x=200;x<LW;x+=440)r(x-30,40,60,26,'#3e2418',5,4)
  LAMPS.forEach(([x,y])=>lamp(P,x,y))
  // cast-iron columns at the frame edges (hold the trusses)
  bricks(P,-20,40,170,LH,'#a84c38',11);r(-20,40,190,LH,'',7);r(-30,40,210,40,'#5a3424',6,4);r(-30,1300,210,30,'#f1dcb2',6,4);r(-30,1330,210,200,'#7a4a2a',6)
  r(30,600,90,90,'#f2b53a',6,8);o(75,620,14,14,'#fff6d0',3);txt('NOTAUSGANG',95,720,15,'#4fd17a','',"800 ")
  const F=FRIDGE;r(F.x0,F.top,F.x1-F.x0,1440-F.top,P.grad(F.x0,0,F.x1,0,'#e8eef4','#b8c0ca'),7,12);for(const y of [F.top+420,F.top+770])line(P.INK,5,F.x0,y,F.x1,y);r(F.x0+24,F.top+520,14,150,'#7a828c',4,6);r(F.x0+24,F.top+850,14,200,'#7a828c',4,6)
  for(let k=0;k<3;k++)r(F.x0+20,F.top+60+k*120,180,90,'#cfeef088',4,6);for(let k=0;k<3;k++)for(let m=0;m<3;m++)r(F.x0+34+m*56,F.top+80+k*120,40,60,['#f2b53a','#7cc55a','#d8433a'][(k+m)%3],3,6)
  r(F.x0+70,F.top+460,90,70,'#fff6a8',4,3);r(F.x0+80,F.top+560,60,60,'#ffd0d8',4,3);o(F.x0+115,F.top+470,8,8,'#d8433a',3)
  // rows 3–4 (mid)
  soupFront(c,3);soupFront(c,4)
  // queue sign between tables and counter
  p('#2c3a34',6,1630,1440,1665,1200,1735,1200,1770,1440);r(1644,1226,112,124,'#2c3a34',0);txt('BITTE',1700,1258,24,'#ffe9a8','');txt('HIER',1700,1290,24,'#ffe9a8','');txt('ANSTELLEN',1700,1324,16,'#ffffff','')
  counterFront(c)
 }
 if(j===2){
  // bottom-left: corner of a front bench + mug; bottom-right: apple crate
  r(-80,1330,560,46,'#a8683a',7,8);r(-80,1376,560,20,'#7a4a2a',6);r(360,1390,40,200,'#7a4a2a',6)
  r(2140,1300,480,220,'#a8683a',7,8);for(let k=0;k<6;k++)o(2190+k*72,1300,40,34,k%2?'#d8433a':'#7cc55a',6);for(let k=0;k<3;k++)line('#7a4a2a',6,2150,1350+k*50,2610,1350+k*50)
 }
})

// ---------------- back kitchen at night ----------------
// SK_WIN small window (far), SK_BULB bulb (mid), STOVE island (mid): top y + x range, BURNERS [x,y] (mid, on the stove top),
// SK_POTS big pots [x, stoveTop] (outer burners), SAUCEPAN = small red sauce pan (burner 3); burner 2 (in front of the cook) stays free; COOK = feet of the cook behind the stove island (h 600) → stoveFront(c) after him, SK_FLOOR
export const SK_WIN={x:300,y:230,w:300,h:260},SK_BULB=[1300,300],STOVE={x0:880,x1:1760,top:1110},BURNERS=[[1000,1100],[1210,1100],[1430,1100],[1640,1100]]
export const SK_POTS=[[1000,1110],[1640,1110]],SAUCEPAN=[1430,1110],COOK=[1210,1392,600],SK_FLOOR=1430,PREP={x0:210,x1:830,top:1150},SINK={x0:1900,x1:2380,top:1150}
function jar(P,x,y,s,col){const {r,o}=P;r(x-20*s,y-54*s,40*s,54*s,'#cfeef088',4,8*s);r(x-17*s,y-40*s,34*s,38*s,col,0,6*s);r(x-18*s,y-64*s,36*s,12*s,'#c0392b',4,3*s);r(x-14*s,y-30*s,28*s,14*s,'#fff6e4',2,2)}
export function stoveFront(c,t=-1){const P=pen(c),{r,o,line,grad}=P,{x0,x1,top}=STOVE
 r(x0,top+20,x1-x0,1430-top-20,grad(0,top,0,1430,'#d8dee6','#9aa3ad'),7,8);r(x0-16,top-10,x1-x0+32,36,'#5a6270',7,6)
 for(let k=0;k<2;k++){r(x0+40+k*(x1-x0)/2,top+120,(x1-x0)/2-80,200,'#2a2a38',6,10);r(x0+60+k*(x1-x0)/2,top+140,(x1-x0)/2-120,40,'#ffb05455',0,6);line('#c9d0d8',10,x0+70+k*(x1-x0)/2,top+100,x0-70+(k+1)*(x1-x0)/2,top+100)}
 for(let k=0;k<4;k++)o(x0+110+k*(x1-x0-220)/3,top+60,20,20,'#2a2a38',5)
 r(x0,1400,x1-x0,30,'#3a3a44',6)
 BURNERS.forEach(([x,y])=>{o(x,y-4,66,13,'#3a3a44',5);line('#211424',5,x-60,y-6,x+60,y-6)})
 if(t>=0)flames(c,t)
 // pots + saucepan on the burners (flames peek out underneath)
 SK_POTS.forEach(([x,y],i)=>pot(P,x,y-14,.95,i?'#c8732e':'#e2a83a'))
 const [sx,sy0]=SAUCEPAN,sy=sy0-14;r(sx-66,sy-80,132,80,P.grad(sx-66,0,sx+66,0,'#9aa3ad','#e8eef4','#7a828c'),6,10);o(sx,sy-80,66,12,'#c0392b',6);line(P.INK,14,sx+66,sy-60,sx+180,sy-74);line('#3a3a44',8,sx+66,sy-60,sx+180,sy-74)}
// burner flames (mid coords): blue rings + orange tips; t seconds
export function flames(c,t,a=1){c.save();c.globalAlpha=a;BURNERS.forEach(([x,y],i)=>{for(let k=0;k<7;k++){const dx=(k-3)*20,hh=18+8*sin(t*20+k*1.7+i)
 c.beginPath();c.moveTo(x+dx-6,y-4);c.quadraticCurveTo(x+dx,y-4-hh*2,x+dx+6,y-4);c.fillStyle=k%2?'#4aa8ff':'#ffb030';c.fill()}});c.restore()}
registerLoc('soupKitchenMIL',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,LH,'#3a4a48','#2a3436'),0)
  // tiled wall (sage tiles, warm grout), dark ceiling
  r(-20,80,LW+40,700,'#8fb0a0',0);c.strokeStyle='#6a8a7a';c.lineWidth=3;c.beginPath();for(let y=80;y<780;y+=50){c.moveTo(-20,y);c.lineTo(LW+20,y)}for(let x=0;x<LW;x+=50){c.moveTo(x,80);c.lineTo(x,780)}c.stroke()
  r(-20,-20,LW+40,104,'#2a2228',6);r(-20,560,LW+40,24,'#c0392b',5);r(-20,770,LW+40,20,'#3a2a2a',5)
  // small window: night sky, moon, rooftop
  r(SK_WIN.x-20,SK_WIN.y-20,SK_WIN.w+40,SK_WIN.h+40,'#f6e6c4',7,6);r(SK_WIN.x,SK_WIN.y,SK_WIN.w,SK_WIN.h,grad(0,SK_WIN.y,0,SK_WIN.y+SK_WIN.h,'#141c44','#2c3466'),5)
  c.save();c.beginPath();c.rect(SK_WIN.x,SK_WIN.y,SK_WIN.w,SK_WIN.h);c.clip();o(SK_WIN.x+210,SK_WIN.y+70,34,34,'#fff4c8',0);glow(SK_WIN.x+210,SK_WIN.y+70,100,'#fff4c855')
  for(let k=0;k<12;k++)o(SK_WIN.x+20+(k*67)%280,SK_WIN.y+20+(k*41)%120,2.5,2.5,'#fff',0);p('#0c1030',0,SK_WIN.x,SK_WIN.y+200,SK_WIN.x+120,SK_WIN.y+150,SK_WIN.x+220,SK_WIN.y+190,SK_WIN.x+300,SK_WIN.y+170,SK_WIN.x+300,SK_WIN.y+260,SK_WIN.x,SK_WIN.y+260)
  r(SK_WIN.x+60,SK_WIN.y+205,14,18,'#ffc870',0);c.restore();line('#f6e6c4',10,SK_WIN.x+SK_WIN.w/2,SK_WIN.y,SK_WIN.x+SK_WIN.w/2,SK_WIN.y+SK_WIN.h)
  r(SK_WIN.x-40,SK_WIN.y+SK_WIN.h+20,SK_WIN.w+80,22,'#f6e6c4',6,6);for(let k=0;k<3;k++){r(SK_WIN.x+30+k*100,SK_WIN.y+SK_WIN.h-24,50,44,'#d8703a',4,6);o(SK_WIN.x+55+k*100,SK_WIN.y+SK_WIN.h-36,26,22,'#4f9a4c',4)}
  // hood over the stove + pan rail
  p('#c9d0d8',7,900,520,1740,520,1640,250,1000,250);r(1060,110,520,150,'#b8c0ca',7);line('#9aa3ad',5,920,500,1720,500)
  r(960,520,720,22,'#5a6270',5);for(let k=0;k<4;k++)line('#9aa3ad',5,1100+k*130,300,1100+k*130,480)
  // knife strip, hanging garlic, tea towel, extinguisher
  r(250,620,360,20,'#3a3a44',4,6);for(let k=0;k<5;k++){r(270+k*66,640,14,70,'#c9d0d8',3,4);r(268+k*66,610,18,34,'#3a2a2a',3,4)}
  for(let k=0;k<5;k++)o(2420,300+k*44,26,24,'#f4f0e0',4);line('#c8a46a',6,2420,250,2420,300);r(2200,610,90,130,'#d8433a',5,6);for(let k=0;k<3;k++)line('#fff6e4',6,2200,630+k*30,2290,630+k*30)
  r(2480,600,60,140,'#c0392b',5,20);r(2494,580,32,26,'#3a3a44',4,4)
  line('#5a6270',8,1820,250,2560,250);for(let k=0;k<6;k++){const x=1860+k*120;line(P.INK,4,x,250,x,300);if(k%2){o(x,350,50,50,'#3a3a44',6);line('#3a3a44',12,x,300,x,300)}else{p('#c9a24a',5,x-14,300,x+14,300,x+30,400,x-30,400)}}
  // shelves with jars (left, above the prep table) + spice tins
  for(const y of [440,640]){r(700,y,560,20,'#7a4a2a',5,4);for(let k=0;k<7;k++)jar(P,740+k*76,y,1,['#d8433a','#f2b53a','#7cc55a','#c8732e','#e8e0c0','#9a3a6a','#ff8a3a'][(k+y/40)%7])}
  r(40,300,200,300,'#7a4a2a',6,6);for(let k=0;k<3;k++)r(52,320+k*94,176,10,'#5a3424',0);for(let a=0;a<3;a++)for(let b=0;b<4;b++)r(60+b*42,346+a*94,34,52,['#f2b53a','#c0392b','#fff6e4'][(a+b)%3],4,6)
  // clock + recipe note + calendar (right)
  o(2280,420,56,56,'#fff6e4',7);line(P.INK,6,2280,420,2280,384);line(P.INK,6,2280,420,2250,436);r(1900,380,240,160,'#fff6a8',5,4);txt('REZEPT',2020,410,26,'#c0392b',0)
  for(let k=0;k<4;k++)line('#7a6a6a',3,1924,446+k*22,2116,446+k*22)
  // far floor
  r(-20,780,LW+40,LH,'#5a4a48',0);c.strokeStyle='#3e3232';c.lineWidth=3;c.beginPath();for(let y=780,k=0;y<LH;k++,y+=24+k*8){c.moveTo(-20,y);c.lineTo(LW+20,y)}c.stroke()
  // back counter run under the window + shelves (behind the stove island)
  r(-20,780,LW+40,200,'#c9d0d8',6);r(-20,770,LW+40,26,'#7a4a2a',6);for(let x=40;x<LW;x+=260)r(x,820,220,140,'#b8c0ca',4,8)
 }
 if(j===1){
  r(-20,980,LW+40,LH,grad(0,980,0,LH,'#6a5450','#8a6a5e'),0)
  for(let y=1000,row=0;y<LH;y+=70,row++)for(let x=-200+(row%2)*70;x<LW+200;x+=140)r(x,y,140,70,(row+Math.floor(x/140))%2?'#7a5e56':'#6a524c',2,0,'#4a3a3a')
  r(-60,-40,LW+120,90,'#2a2228',7)
  // tall pantry cabinet (left edge) + tall fridge (right edge) frame the room
  r(-30,30,210,1430,'#5f8a7a',7,8);line(P.INK,5,-30,700,180,700);for(const y of [200,760])r(130,y+150,16,120,'#c9a24a',4,6);r(-30,1400,210,60,'#3a2a2a',6)
  r(2440,30,220,1420,P.grad(2440,0,2660,0,'#e8eef4','#b8c0ca'),7,12);line(P.INK,5,2440,620,2660,620);r(2466,320,14,200,'#7a828c',4,6);r(2466,680,14,260,'#7a828c',4,6);r(2520,700,90,80,'#fff6a8',4,3)
  // warm bulb
  line(P.INK,4,SK_BULB[0],-20,SK_BULB[0],SK_BULB[1]-40);r(SK_BULB[0]-14,SK_BULB[1]-44,28,24,'#3a3a44',4,4);o(SK_BULB[0],SK_BULB[1],26,32,'#fff2b8',5);glow(SK_BULB[0],SK_BULB[1],520,'#ffcf6a55');glow(SK_BULB[0],SK_BULB[1],120,'#fff6d0dd')
  // prep table with board, onions, tomatoes, garlic, knife; potato sack + tomato crate on the floor
  const T=PREP;r(T.x0,T.top,T.x1-T.x0,28,'#c98c52',7,6);for(const x of [T.x0+30,T.x1-60])r(x,T.top+28,30,1430-T.top-28,'#7a4a2a',6);r(T.x0+30,1300,T.x1-T.x0-60,18,'#7a4a2a',5)
  r(T.x0+120,T.top-24,260,24,'#e0b070',5,6);for(let k=0;k<3;k++)o(T.x0+170+k*60,T.top-34,24,14,'#d8433a',4);line('#c9d0d8',8,T.x0+400,T.top-14,T.x0+500,T.top-20);line(P.INK,10,T.x0+500,T.top-20,T.x0+550,T.top-22)
  for(let k=0;k<3;k++)o(T.x0+80+k*26,T.top-26,22,24,'#e8c070',4);o(T.x0+560,T.top-26,24,22,'#f4f0e0',4);for(let k=0;k<3;k++)o(T.x0+470+k*40,T.top-22,18,18,'#c0392b',4)
  p('#c8a46a',6,T.x0+40,1430,T.x0+60,1330,T.x0+100,1310,T.x0+150,1330,T.x0+170,1430);for(let k=0;k<3;k++)o(T.x0+80+k*36,1312,18,14,'#b8864a',3)
  r(T.x0+250,1340,220,90,'#a8683a',6,4);for(let k=0;k<5;k++)o(T.x0+280+k*40,1336,22,20,'#d8433a',4)
  // sink unit (right) with dish rack
  const S=SINK;r(S.x0,S.top,S.x1-S.x0,1430-S.top,'#c9d0d8',7,6);r(S.x0-10,S.top-10,S.x1-S.x0+20,30,'#9aa3ad',6,6);r(S.x0+60,S.top+70,(S.x1-S.x0)/2-80,200,'#b8c0ca',5,6);r(S.x0+(S.x1-S.x0)/2+20,S.top+70,(S.x1-S.x0)/2-80,200,'#b8c0ca',5,6)
  line('#9aa3ad',12,S.x0+120,S.top-10,S.x0+120,S.top-120,S.x0+200,S.top-120);for(let k=0;k<5;k++)o(S.x0+300+k*36,S.top-50,8,44,'#fff6e4',4)
  stoveFront(c,.4)
 }
 if(j===2){r(-80,1340,440,60,'#c98c52',7,6);for(let k=0;k<3;k++)o(40+k*90,1320,40,30,['#d8433a','#f2b53a','#7cc55a'][k],6);r(2260,1260,420,300,'#c9d0d8',7,10)}
})
