// bedroomNB — the COSY FLAT of Thomas & Lena, part 3: BEDROOM (same flat style as flatNB_living / flatNB_kitchen: roomShell ceiling
// + honey wood floor, ink line weight 4–7, warm lamp light passes). Kinds: bedroomKind(tod) = 'bedroomNB:'+tod, tod 'day' |
// 'evening' | 'night' (only the view out of the window changes — houses across the street, flatNB_sky). Grade with lookBg/lookChars
// as usual and add bedroomLights(c,a,t) inside v.mid (two bedside lamps + paper pendant).
//  layer 0: houses across the street (flatNB_sky) — only through the window.
//  layer 1: rosé wallpaper with tiny flowers + white skirting, open door to the hallway (x 60–320, sage hallway behind), WARDROBE
//           (x 390–830, mirror door, hat box on top), SUITCASE spot on the floor (x≈880), night stand L (x 960–1120: lamp, alarm
//           clock, book), DOUBLE BED frontal (wooden headboard x 1150–1850, two pillows, TEAL blanket hanging over the front, legs),
//           big landscape picture over the bed, night stand R (x 1880–2040: lamp + WEDDING PHOTO in a standing frame), window
//           (x 2140–2480, teal drapes + sheer, radiator, plant), chair with Thomas's mustard hoodie (x≈2440), round rug, pendant.
//  layer 2: blurred plant leaves bottom-left + blurred bed-throw corner bottom-right (seen at Z ≥ 1).
// Anchors (layer 1): FLOOR 1400 (front, h ≈ 560), bdS(y) depth scale (same as lvS: bdS(1130)≈.74). BED {x0,x1,…} geometry;
//  BED_HEAD = left pillow (Thomas) head centre, BED_HEAD2 = right pillow (Lena); BED_BODY = {x0,x1,y} blanket top edge.
//  inBed(c,x,L,t,o,sit) draws a person lying in bed (head on the pillow at x, body under the blanket; sit 0..1 = sits up / wakes
//  up), it re-draws the blanket over the body itself. DOORB {x0,x1,top,base,stand:[x,y]} (person in the doorway, h 560*bdS(y)),
//  WARDROBE, SUITCASE [x,y] + suitcaseB(c,x,y,s) prop (s 1 ≈ right size at that spot), NIGHTSTANDS, LAMPB (shade centres),
//  PHOTO (wedding photo centre), WINDOWB, STAND = good standing spots [x,y] at the front (h 560).
// Camera limits: fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z]. Whole room Z .78 fx 1300 fy 720–780; bed Z 1.3–1.6
//  fx 1450–1550 fy 900–980 (close on the pillows: Z 2 fx BED_HEAD[0] fy 980); wardrobe + door Z 1.2 fx 650 fy 860; window Z 1.3 fx 2150.
import {registerLoc,LW,LH,light} from '../../epMIL/kit'
import {person,Look,THOMAS,LENA} from '../chars'
import {skyNB,TODS,TOD} from './flatNB_sky'
import {roomShell,CEIL,WALLBASE} from './flatNB_living'
export const FLOOR=1400
export const bdS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const BED={x0:1150,x1:1850,head:770,backY:975,frontY:1215,fx0:1090,fx1:1910,hem:1300,legs:1335}
export const BED_HEAD=[1330,960], BED_HEAD2=[1670,960], BED_BODY={x0:1120,x1:1880,y:1050}
export const DOORB={x0:60,x1:320,top:590,base:1080,stand:[190,1110]}, WARDROBE={x0:390,x1:830,top:420,base:1100}
export const SUITCASE=[885,1165], NIGHTSTANDS=[{x0:960,x1:1120,top:960,base:1100},{x0:1880,x1:2040,top:960,base:1100}]
export const LAMPB=[[1030,880],[1935,880]], PHOTO=[2005,925], WINDOWB={x0:2140,x1:2480,y0:430,y1:860}, PENDANT=[1500,400]
export const STAND=[[640,1400],[2150,1400],[1500,1420]]
export const bedroomKind=(tod:TOD='night')=>'bedroomNB:'+tod
// teal blanket (from the blanket top edge over the mattress and down the front) — baked in the layer and re-drawn by inBed
export function bedBlanket(c,bump=0){
 const B=BED,y0=BED_BODY.y;c.save();c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#211424'
 // folded white sheet band
 c.beginPath();c.moveTo(B.x0+14,y0-12);c.lineTo(B.x1-14,y0-12);c.lineTo(B.x1-4,y0+16);c.lineTo(B.x0+4,y0+16);c.closePath();c.fillStyle='#fbf8f2';c.fill();c.stroke()
 // blanket top surface + front drape with a wavy hem
 c.beginPath();c.moveTo(B.x0+4,y0+14);c.quadraticCurveTo((B.x0+B.x1)/2-170,y0+6-bump,(B.x0+B.x1)/2,y0+14);c.lineTo(B.x1-4,y0+14);c.lineTo(B.fx1+12,B.frontY)
 for(let k=0;k<=8;k++){const x=B.fx1+12-(B.fx1-B.fx0+24)*k/8;c.lineTo(x,B.hem+(k%2?10:-4))}
 c.lineTo(B.fx0-12,B.frontY);c.closePath();const g=c.createLinearGradient(0,y0,0,B.hem);g.addColorStop(0,'#38b0a0');g.addColorStop(.62,'#2a9d8f');g.addColorStop(.63,'#1f7a70');g.addColorStop(1,'#1a6a62');c.fillStyle=g;c.fill();c.stroke()
 c.beginPath();c.moveTo(B.fx0-12,B.frontY);c.lineTo(B.fx1+12,B.frontY);c.lineWidth=4;c.stroke()
 // quilt stitching + soft folds
 c.globalAlpha=.35;c.lineWidth=3;c.strokeStyle='#e8fff8';for(let k=1;k<6;k++){const u=k/6;c.beginPath();c.moveTo(B.x0+(B.x1-B.x0)*u,y0+22);c.lineTo(B.fx0+(B.fx1-B.fx0)*u,B.frontY-6);c.stroke()}
 c.beginPath();c.moveTo(B.x0+30,y0+80);c.lineTo(B.x1-30,y0+80);c.moveTo(B.fx0+10,B.frontY-50);c.lineTo(B.fx1-10,B.frontY-50);c.stroke()
 c.globalAlpha=.25;c.strokeStyle='#0a3a34';c.lineWidth=5;for(const x of [1200,1500,1800]){c.beginPath();c.moveTo(x,B.frontY+8);c.lineTo(x-10,B.hem-6);c.stroke()}
 c.restore()}
// a person lying in bed: head on the pillow at x (use BED_HEAD[0] / BED_HEAD2[0]), body under the blanket; sit 0..1 = sitting up
export function inBed(c,x,L:Look,t,o:any={},sit=0){
 const h=560*bdS(1100),feet=BED_HEAD[1]+h*.80-sit*h*.22
 c.save();c.beginPath();c.rect(x-h,feet-h*1.6,h*2,BED_BODY.y+20-(feet-h*1.6));c.clip();person(c,x,feet,h,t,o,L);c.restore()
 bedBlanket(c,sit>0?10:24)}
// suitcase prop (standing, handle up), s 1 ≈ right size at SUITCASE
export function suitcaseB(c,x,y,s=1,col='#c4475a'){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#211424'
 c.save();c.globalAlpha=.3;c.fillStyle='#1a1020';c.beginPath();c.ellipse(0,2,80,10,0,0,7);c.fill();c.restore()
 c.beginPath();c.moveTo(-22,-150);c.lineTo(-22,-186);c.lineTo(22,-186);c.lineTo(22,-150);c.lineWidth=8;c.stroke();c.lineWidth=5
 c.beginPath();c.roundRect(-64,-152,128,146,16);c.fillStyle=col;c.fill();c.stroke()
 for(const xx of [-30,0,30]){c.beginPath();c.moveTo(xx,-146);c.lineTo(xx,-12);c.lineWidth=3;c.stroke()}
 c.beginPath();c.roundRect(-58,-96,116,18,4);c.fillStyle='#e0b55a';c.fill();c.lineWidth=4;c.stroke()
 for(const xx of [-44,44]){c.beginPath();c.arc(xx,-4,8,0,7);c.fillStyle='#211424';c.fill()}c.restore()}
function photoFrame(P,x,y,w,h,col='#c9a04a',inner='#f6e6c6'){const {r}=P;r(x,y,w,h,col,5,4);r(x+8,y+8,w-16,h-16,inner,3)}
function plant(P,x,y,s,pot='#e07a4a'){const {o,line}=P;line('#2f6a34',5,x,y-40*s,x-30*s,y-110*s);line('#2f6a34',5,x,y-40*s,x+34*s,y-120*s)
 for(const [dx,dy,a] of [[-40,-110,-.6],[40,-125,.6],[0,-150,0],[-60,-70,-1],[60,-80,1]])o(x+dx*s,y+dy*s,30*s,16*s,'#4fa05a',4,a)
 P.p(pot,5,x-34*s,y-48*s,x+34*s,y-48*s,x+26*s,y,x-26*s,y)}
function lampB(P,x,base){const {o,line,p}=P;o(x,base-6,34,9,'#e0b55a',4);line('#c8a050',6,x,base-10,x,base-70);p('#f6e2b4',5,x-52,base-70,x+52,base-70,x+34,base-140,x-34,base-140)}
function build(c,j,P,tod:TOD){
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){skyNB(c,P,tod);return}
 if(j===1){
  roomShell(c,P)
  // rosé wallpaper with tiny flowers + picture rail
  r(-320,CEIL+4,LW+640,WALLBASE-CEIL-44,'#e2a9a0',0)
  for(let y=CEIL+50;y<WALLBASE-60;y+=74)for(let x=-300+((y/74)%2)*37;x<LW+300;x+=74){o(x,y,6,6,'#f4d0c4',0);o(x,y,2.5,2.5,'#c46a6a',0)}
  line('#f6ecdc',10,-320,CEIL+70,LW+320,CEIL+70)
  // door to the hallway (open, hallway sage wall + coat hook behind)
  const D=DOORB;r(D.x0-26,D.top-26,D.x1-D.x0+52,D.base-D.top+26,'#f6efe2',6);r(D.x0,D.top,D.x1-D.x0,D.base-D.top,'#7f9c82',5)
  for(let x=D.x0+20;x<D.x1;x+=46)line('#6e8a72',5,x,D.top+6,x,D.base-140);r(D.x0,D.base-140,D.x1-D.x0,140,'#d8d2c4',4);p('#86522e',5,D.x0,D.top,D.x0+60,D.top+30,D.x0+60,D.base+20,D.x0,D.base)
  o(D.x0+48,D.top+260,8,8,'#e0b55a',3);o(D.x1-70,D.top+120,9,9,'#e0b55a',3);p('#e5302a',4,D.x1-80,D.top+126,D.x1-60,D.top+126,D.x1-50,D.top+260,D.x1-90,D.top+260)
  c.save();c.globalAlpha=.35;r(D.x0+60,D.top,D.x1-D.x0-60,D.base-D.top,'#2a1a30',0);c.restore()
  // wardrobe + hat box (+ mirror door)
  const Wd=WARDROBE;r(Wd.x0,Wd.top,Wd.x1-Wd.x0,Wd.base-Wd.top,grad(Wd.x0,0,Wd.x1,0,'#9a6038','#a86a40','#8a5432'),7,6)
  r(Wd.x0-14,Wd.top-24,Wd.x1-Wd.x0+28,28,'#7a4a2a',6,4);line('#211424',5,(Wd.x0+Wd.x1)/2,Wd.top+10,(Wd.x0+Wd.x1)/2,Wd.base-60)
  r(Wd.x0+26,Wd.top+30,(Wd.x1-Wd.x0)/2-50,Wd.base-Wd.top-120,'',4,6);r((Wd.x0+Wd.x1)/2+24,Wd.top+30,(Wd.x1-Wd.x0)/2-50,Wd.base-Wd.top-120,grad(0,Wd.top,0,Wd.base,'#cfe6ee','#9ec4d6','#7aa0b8'),4,6)
  c.save();c.globalAlpha=.5;line('#ffffff',10,(Wd.x0+Wd.x1)/2+60,Wd.top+120,(Wd.x0+Wd.x1)/2+140,Wd.top+40);line('#ffffff',6,(Wd.x0+Wd.x1)/2+60,Wd.top+200,(Wd.x0+Wd.x1)/2+170,Wd.top+80);c.restore()
  for(const x of [(Wd.x0+Wd.x1)/2-16,(Wd.x0+Wd.x1)/2+16])o(x,Wd.top+340,8,8,'#e0b55a',3)
  r(Wd.x0+20,Wd.base-56,Wd.x1-Wd.x0-40,44,'#7a4a2a',4,4);o((Wd.x0+Wd.x1)/2,Wd.base-34,14,6,'#e0b55a',3)
  r(Wd.x0+40,Wd.base,20,12,'#3a2014',3);r(Wd.x1-60,Wd.base,20,12,'#3a2014',3)
  r(Wd.x0+50,Wd.top-110,150,86,'#e8b24a',5,10);r(Wd.x0+44,Wd.top-118,162,24,'#d89a2a',5,8);r(Wd.x0+230,Wd.top-70,130,46,'#3e7ab0',5,6)
  // big landscape picture above the bed
  photoFrame(P,1370,520,260,190,'#e0b55a','#bfe0f2');p('#7fbf8a',0,1380,700,1440,610,1500,660,1560,590,1620,700);o(1580,570,16,16,'#ffcf3f',0)
  // bed: headboard, mattress top, pillows (blanket via bedBlanket)
  const B=BED;r(B.x0,B.head,B.x1-B.x0,WALLBASE-B.head+10,'#8a5432',7,40);r(B.x0+30,B.head+30,B.x1-B.x0-60,170,'#a86a40',5,26)
  for(const x of [B.x0,B.x1-40])r(x,B.head-30,40,WALLBASE-B.head+40,'#6a3e22',6,10)
  c.save();c.globalAlpha=.3;o((B.fx0+B.fx1)/2,B.legs,460,22,'#2a1010',0);c.restore()
  p('#fbf6ec',6,B.x0+10,B.backY,B.x1-10,B.backY,B.fx1,B.frontY,B.fx0,B.frontY);r(B.fx0-4,B.frontY,B.fx1-B.fx0+8,B.hem-B.frontY+8,'#e8e2d6',6)
  r(B.fx0-16,B.hem-6,B.fx1-B.fx0+32,26,'#8a5432',6,6);for(const x of [B.fx0,B.fx1-24])r(x-6,B.hem+18,30,B.legs-B.hem-18,'#6a3e22',5,4)
  for(const [x,] of [BED_HEAD,BED_HEAD2]){o(x,B.backY+12,128,44,'#fbf8f2',6);line('#d8d2c4',4,x-90,B.backY+20,x+90,B.backY+20)}
  bedBlanket(c,24)
  // night stands + lamps, alarm clock, book, wedding photo
  NIGHTSTANDS.forEach((N,k)=>{r(N.x0,N.top,N.x1-N.x0,N.base-N.top,'#a86a40',6,6);r(N.x0-8,N.top-12,N.x1-N.x0+16,18,'#8a5432',5,4);r(N.x0+14,N.top+24,N.x1-N.x0-28,50,'',4,4);o((N.x0+N.x1)/2,N.top+49,8,6,'#e0b55a',3)
   r(N.x0+10,N.base,16,12,'#3a2014',3);r(N.x1-26,N.base,16,12,'#3a2014',3);lampB(P,LAMPB[k][0],N.top-12)})
  r(1060,926,48,34,'#e5302a',5,8);o(1084,942,12,12,'#fff8e6',3);line('#211424',3,1084,942,1084,934);r(970,938,60,14,'#3e7ab0',4,2)
  photoFrame(P,PHOTO[0]-30,PHOTO[1]-40,60,72,'#f8f2e8','#f4dcc8');c.save();c.beginPath();c.rect(PHOTO[0]-22,PHOTO[1]-32,44,56);c.clip()
  person(c,PHOTO[0]-8,PHOTO[1]+24,50,.4,{face:'smile'},THOMAS.t3);person(c,PHOTO[0]+10,PHOTO[1]+24,48,.9,{face:'smile',flip:true},{...LENA.dress,patch:{...LENA.dress.patch,shirt:'#fbf8f2',shirtDark:'#e8e2d8'},skirt:{c:'#fbf8f2',len:250}})
  c.restore();r(PHOTO[0]-30,PHOTO[1]-40,60,72,'',5,4)
  // window (sky hole), frame, sill, radiator, teal drapes + sheer, plant
  const Wn=WINDOWB;c.save();c.globalCompositeOperation='destination-out';r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'#000',0);c.restore()
  r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'',14,0,'#fbf6ec');r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'',5)
  line('#fbf6ec',12,(Wn.x0+Wn.x1)/2,Wn.y0,(Wn.x0+Wn.x1)/2,Wn.y1);line('#fbf6ec',12,Wn.x0,Wn.y0+160,Wn.x1,Wn.y0+160)
  c.save();c.globalAlpha=.35;p('#ffffff',0,Wn.x0+8,Wn.y0+8,Wn.x0+120,Wn.y0+8,Wn.x0+90,Wn.y1-8,Wn.x0+8,Wn.y1-8);p('#ffffff',0,Wn.x1-8,Wn.y0+8,Wn.x1-120,Wn.y0+8,Wn.x1-90,Wn.y1-8,Wn.x1-8,Wn.y1-8);c.restore()
  r(Wn.x0-30,Wn.y1,Wn.x1-Wn.x0+60,22,'#fbf6ec',5,4);plant(P,Wn.x1-50,Wn.y1,.5,'#f4f0ea');r(Wn.x0+30,Wn.y1-30,40,30,'#e0b55a',4,4)
  r(Wn.x0+20,920,Wn.x1-Wn.x0-40,110,'#f2ece0',5,8);for(let x=Wn.x0+40;x<Wn.x1-30;x+=26)line('#cfc6b6',4,x,930,x,1020)
  for(const sd of [-1,1]){const x=sd<0?Wn.x0-60:Wn.x1+60;P.p('#2a9d8f',5,x-50*sd,Wn.y0-50,x+56*sd,Wn.y0-50,x+64*sd,Wn.y1+110,x+10*sd,Wn.y1+90,x-40*sd,Wn.y1+110);for(let k=0;k<3;k++)line('#1f7a70',4,x-30*sd+k*28*sd,Wn.y0-40,x-30*sd+k*34*sd,Wn.y1+90)}
  line('#7a4a2a',8,Wn.x0-130,Wn.y0-50,Wn.x1+130,Wn.y0-50)
  // chair with Thomas's mustard hoodie
  const cx=2440,cb=1190;r(cx-70,cb-250,140,170,'#c4875a',6,14);r(cx-80,cb-90,160,26,'#a86a40',6,6);for(const x of [cx-70,cx+56])r(x,cb-64,14,64,'#7a4a2a',4,3)
  p('#8c6a36',5,cx-60,cb-240,cx+40,cb-250,cx+64,cb-110,cx+20,cb-60,cx-30,cb-70,cx-66,cb-120);o(cx-10,cb-150,14,10,'#6a4a22',0);o(cx+24,cb-110,9,7,'#6a4a22',0)
  // paper pendant + rug + skirting shadow
  line('#211424',4,PENDANT[0],CEIL,PENDANT[0],PENDANT[1]-50);o(PENDANT[0],PENDANT[1],56,52,'#fff4d6',5);for(const dy of [-25,0,25])line('#e8dcc0',3,PENDANT[0]-50,PENDANT[1]+dy,PENDANT[0]+50,PENDANT[1]+dy)
  o(1500,1395,560,70,'#e8b24a',6);o(1500,1395,500,56,'#f0c86a',4);o(1500,1395,420,44,'',4)
  c.save();c.globalAlpha=.25;r(-320,WALLBASE+2,LW+640,26,'#3a1a10',0);c.restore()
 }
 if(j===2){c.save();c.filter='blur(2px)'
  for(const [x,y,a] of [[-60,1420,-.5],[120,1500,.3],[-120,1300,-.9],[260,1440,.8]]){o(x,y,190,80,'#2f7a3a',7,a)}
  P.p('#2a9d8f',8,2400,1700,2900,1700,2900,1340,2560,1380)
  c.restore()}
}
for(const tod of TODS)registerLoc(bedroomKind(tod),(c,j,P)=>build(c,j,P,tod))
// lamp light: a = 0..1 (bedside lamps + pendant), t for a tiny warm breathing
export function bedroomLights(c,a=1,t=0,left=1,right=1){
 for(const [k,[x,y]] of LAMPB.entries()){const s=k?right:left;light(c,x,y+20,480,'#ffb96a',.5*a*s);light(c,x,y,110,'#fff1c8',.7*a*s)}
 light(c,PENDANT[0],PENDANT[1]+30,520,'#ffd890',.22*a)
}
