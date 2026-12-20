// flatNB_living — the COSY FLAT of Thomas & Lena, part 1/2: HALLWAY (left) + LIVING ROOM (right) as one continuous wide interior.
// Main location of the whole Nachbar series (≈40 % of screen time). Kinds (registered): livingKind(tod) = 'flatNB_living:'+tod,
// tod 'day' | 'evening' | 'night' (only the view out of the window changes; grade the scene with lookBg/lookChars as usual and add the
// warm lamp light passes yourself: livingLights(c,a,t) inside v.mid(...)).
//  layer 0: houses across the street (flatNB_sky) — seen only through the living-room window.
//  layer 1: ceiling (warm white, crown moulding), HALLWAY x −300..900: sage wallpaper + white wainscot, front door (x 330–590) with
//           peephole + door mat, oval gold mirror + console with key bowl, coat rack with colourful jackets + shoe rack, runner rug,
//           ceiling lamp. Partition door frame x 900–985. LIVING x 985..2900: terracotta wallpaper, wedding photo (tiny Thomas t3 + Lena in
//           white, drawn with person()), floating shelves with books/frames/plants above the purple sofa (x 1200–1800), floor lamp
//           (x 1900), window (x 1990–2370, mustard curtains, radiator, plants on the sill), fairy-light garland, tall bookcase
//           (x 2450–2750), big monstera, patterned rug, side table with mug, honey wood floor in perspective.
//  layer 2: blurred monstera leaves bottom-right + a blurred armchair corner bottom-left (only seen at Z ≥ 1).
// Anchors (layer 1): FLOOR = feet line of characters in front (h ≈ 560). Use depth scale lvS(y) for people further back
// (lvS(1400)=1, lvS(1130)≈.74). DOOR = front door (Lena with suitcase stands at ≈ x 470, y 1180), MIRROR, COATS, LAMP (shade centre),
// SOFA (seat), WINDOW, GARLAND points, HALL / LIVING = good character spots [x,y].
// Camera limits (the layer canvas is exactly 2600×1500, nothing exists outside it): keep fx in [1000/Z, 2600−1000/Z] and fy in
// [562/Z, 1500−562/Z]. Whole set: Z .78, fx 1300, fy 720–780. Hallway: Z 1.2 fx 840–950; living: Z 1.0–1.2 fx 1500–1750. fy 760–900.
import {registerLoc,LW,LH} from '../../epMIL/kit'
import {person,THOMAS,LENA} from '../chars'
import {skyNB,TODS,TOD} from './flatNB_sky'
export const FLOOR=1400, WALLBASE=1080, CEIL=300, VPX=1300, VPY=700
export const lvS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const DOOR={x0:330,x1:590,top:590,base:1080}, MIRROR=[110,700], COATS=[700,860], LAMP=[1905,735], HALL_LAMP=[450,360]
export const SOFA={x0:1200,x1:1800,seat:1000,base:1110}, WINDOW={x0:1990,x1:2370,y0:430,y1:880}
export const GARLAND:number[][]=[];for(let k=0;k<16;k++){const u=k/15;GARLAND.push([1960+u*450,410+Math.sin(u*Math.PI*3)*14+u*0])}
export const HALL=[470,1190], LIVING=[1560,1400]
export const livingKind=(tod:TOD='night')=>'flatNB_living:'+tod
// shared room shell (ceiling + perspective wood floor) — also used by flatNB_kitchen
export function roomShell(c,P,floorCol='#c07a40',floorDark='#a0602e'){
 const {r,p,line,grad}=P
 r(-320,-320,LW+640,CEIL+330,grad(0,-300,0,CEIL,'#e9dccb','#f6ecdc'),0)
 for(let k=-8;k<=8;k++){const x=VPX+k*260;line('#d8c8b266',3,VPX+(x-VPX)*.55,CEIL-4,VPX+(x-VPX)*2.4,-320)}
 r(-320,CEIL-26,LW+640,30,'#fff8ec',5);line('#cbb89c',4,-320,CEIL+8,LW+320,CEIL+8)
 r(-320,WALLBASE,LW+640,LH-WALLBASE+320,grad(0,WALLBASE,0,LH,floorDark,floorCol,floorCol),0)
 const kk=(LH+200-VPY)/(WALLBASE-VPY)
 for(let x=-1400;x<=LW+1400;x+=120)line('#7a4a2433',4,x,WALLBASE,VPX+(x-VPX)*kk,LH+200)
 for(const y of [1110,1150,1205,1275,1365,1480])line('#7a4a2422',3,-320,y,LW+320,y)
 c.save();c.globalAlpha=.18;for(let k=0;k<14;k++){const x=(k*397)%2900-150,y=1100+(k*131)%380;r(x,y,180+(k%3)*60,8,'#fff4da',0)}c.restore()
 r(-320,WALLBASE-40,LW+640,42,'#f4ead8',5)
}
function photoFrame(P,x,y,w,h,col='#c9a04a',inner='#f6e6c6'){const {r}=P;r(x,y,w,h,col,5,4);r(x+10,y+10,w-20,h-20,inner,3)}
function books(P,x0,x1,base,rnd){const {r,line}=P;const cols=['#c4475a','#3e7ab0','#e0a83a','#4f9a6a','#8a5aa8','#e07a3a','#2a4a6a','#d8c8a8'];let x=x0
 while(x<x1-20){const w=16+rnd()*16,h=70+rnd()*40,cc=cols[Math.floor(rnd()*cols.length)];if(rnd()<.12&&x<x1-80){r(x,base-h+20,h,w,cc,4);x+=h+4;continue}
  r(x,base-h,w,h,cc,4);line('#ffffff66',2,x+4,base-h+12,x+w-4,base-h+12);x+=w+2}}
function plant(P,x,y,s,pot='#e07a4a'){const {r,o,line}=P;line('#2f6a34',5,x,y-40*s,x-30*s,y-110*s);line('#2f6a34',5,x,y-40*s,x+34*s,y-120*s)
 for(const [dx,dy,a] of [[-40,-110,-.6],[40,-125,.6],[0,-150,0],[-60,-70,-1],[60,-80,1]])o(x+dx*s,y+dy*s,30*s,16*s,'#4fa05a',4,a)
 P.p(pot,5,x-34*s,y-48*s,x+34*s,y-48*s,x+26*s,y,x-26*s,y)}
function build(c,j,P,tod:TOD){
 const {r,o,p,line,glow,txt,grad}=P;let s=31;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 if(j===0){skyNB(c,P,tod);return}
 if(j===1){
  roomShell(c,P)
  // ---- HALLWAY back wall (sage) + wainscot
  r(-320,CEIL+4,1220+320,WALLBASE-CEIL-44,'#9dbb9f',0)
  for(let x=-300;x<900;x+=46)line('#8aa88c',6,x,CEIL+10,x,800)
  for(let y=CEIL+60;y<800;y+=90)for(let x=-300+((y/90)%2)*23;x<900;x+=46)o(x+23,y,4,4,'#b8d2b4',0)
  r(-320,800,1220+320,240,'#f2ece0',5);for(let x=-280;x<880;x+=200)r(x,830,170,170,'',4,6);line('#ffffff',6,-320,804,900,804)
  // front door
  const D=DOOR;r(D.x0-26,D.top-26,D.x1-D.x0+52,D.base-D.top+26,'#f6efe2',6);r(D.x0,D.top,D.x1-D.x0,D.base-D.top,grad(D.x0,0,D.x1,0,'#86522e','#9a6038','#7a4a2a'),6)
  r(D.x0+30,D.top+40,D.x1-D.x0-60,170,'',4,6);r(D.x0+30,D.top+240,D.x1-D.x0-60,200,'',4,6)
  o(D.x1-38,D.top+250,13,13,'#e0b55a',4);r(D.x1-60,D.top+262,46,12,'#e0b55a',3,4);o((D.x0+D.x1)/2,D.top+110,9,9,'#2a2a34',3)
  r(D.x0-30,D.base-4,D.x1-D.x0+60,34,'#7a5a3a',4,6);txt('HALLO',(D.x0+D.x1)/2,D.base+13,20,'#f0d9a8',0)
  // runner rug in the hallway
  p('#b0403a',5,240,1100,700,1100,820,1330,90,1330);p('',3,262,1112,680,1112,790,1316,122,1316);for(let k=0;k<6;k++)line('#e8b24a',3,280+k*80,1120,220+k*112,1310)
  // oval mirror + console + key bowl
  o(MIRROR[0],MIRROR[1],92,140,'#d8a84a',7);o(MIRROR[0],MIRROR[1],74,122,grad(0,560,0,840,'#cfe6ee','#9ec4d6','#7aa0b8'),4)
  c.save();c.globalAlpha=.5;line('#ffffff',10,MIRROR[0]-30,MIRROR[1]-60,MIRROR[0]+10,MIRROR[1]-100);line('#ffffff',6,MIRROR[0]-10,MIRROR[1]-30,MIRROR[0]+30,MIRROR[1]-72);c.restore()
  r(20,880,190,26,'#7a4a2a',5,4);line('#5a361e',6,40,906,48,1080);line('#5a361e',6,190,906,182,1080);o(80,872,30,10,'#3e7ab0',4);o(150,872,8,6,'#e0b55a',3);line('#e0b55a',3,150,872,166,862)
  // coat rack with colourful jackets + shoe rack
  r(630,600,240,24,'#7a4a2a',5,4);for(let k=0;k<4;k++)o(660+k*60,630,7,7,'#e0b55a',3)
  const JC=[['#e5302a','#b8221e'],['#2a9d8f','#1f7a70'],['#ffcf3f','#d9a91c'],['#8a5aa8','#6a4088']]
  JC.forEach(([a,b],k)=>{const x=660+k*60,len=230+(k%2)*50;p(a,5,x-8,632,x+8,632,x+40,660,x+36,632+len,x-36,632+len,x-40,660);line(b,4,x,640,x,630+len-10);o(x,646,10,8,b,3)})
  line('#f0d9a8',8,640,650,650,820);
  r(620,1000,260,16,'#7a4a2a',4,3);r(620,1050,260,16,'#7a4a2a',4,3);for(const [x,cc] of [[650,'#e5302a'],[715,'#3e7ab0'],[790,'#f4f0ea'],[845,'#2a2a34']]){o(x,994,26,10,cc,4);o(x,1044,24,9,cc==='#f4f0ea'?'#c4475a':'#6a4a2a',4)}
  // hall ceiling lamp (globe)
  line('#211424',4,HALL_LAMP[0],CEIL,HALL_LAMP[0],HALL_LAMP[1]-40);o(HALL_LAMP[0],HALL_LAMP[1],46,40,'#fff4d6',5)
  // light switch + small framed picture
  r(870,760,18,30,'#fff',3,3);photoFrame(P,300,400,130,100);P.p('#7fbf8a',0,320,480,360,440,400,470,410,480);o(390,430,12,12,'#ffcf3f',0)
  // ---- partition door frame
  r(900,CEIL+4,85,WALLBASE-CEIL,'#efe4d2',5);r(900,CEIL+4,22,WALLBASE-CEIL,'#d8c8b0',0);line('#211424',5,985,CEIL+4,985,WALLBASE)
  // ---- LIVING back wall (terracotta)
  r(985,CEIL+4,LW+320-985,WALLBASE-CEIL-44,'#dc946c',0)
  for(let y=CEIL+50;y<WALLBASE-60;y+=80)for(let x=1010+((y/80)%2)*40;x<LW+300;x+=80){o(x,y,6,9,'#e8a880',0)}
  line('#f6ecdc',10,985,CEIL+70,LW+320,CEIL+70)
  // wedding photo (tiny approved characters inside a white frame)
  photoFrame(P,1030,440,170,210,'#f8f2e8','#f4dcc8');c.save();c.beginPath();c.rect(1040,450,150,190);c.clip()
  r(1040,450,150,190,grad(0,450,0,640,'#bfe0f2','#f6e6ee'),0);o(1115,470,40,22,'#ffffffcc',0)
  person(c,1090,640,150,.4,{face:'smile'},THOMAS.t3)
  person(c,1145,640,145,.9,{face:'smile',flip:true},{...LENA.dress,patch:{...LENA.dress.patch,shirt:'#fbf8f2',shirtDark:'#e8e2d8'},skirt:{c:'#fbf8f2',len:250}})
  c.restore();r(1030,440,170,210,'',7,4);o(1115,452,14,10,'#e5302a',3)
  // floating shelves with books, frames, trailing plant
  for(const y of [560,700]){r(1250,y,560,18,'#8a5432',5,3);c.save();c.globalAlpha=.25;r(1250,y+18,560,18,'#5a2a1a',0);c.restore()}
  books(P,1270,1520,560,rnd);photoFrame(P,1540,470,90,90,'#2a2a34','#f0c8a8');o(1585,512,18,18,'#ffcf3f',0);plant(P,1720,560,.8,'#3e7ab0')
  books(P,1450,1700,700,rnd);photoFrame(P,1270,620,110,80,'#e0b55a','#cfe6ee');P.p('#7fbf8a',0,1280,690,1320,650,1360,690);plant(P,1405,700,.6,'#f4f0ea')
  for(let k=0;k<6;k++){const x=1760+k*6,y=718+k*30;o(x,y,14,8,'#4fa05a',3,.6)}
  // sofa (purple) with cushions + throw
  const S=SOFA;o((S.x0+S.x1)/2,S.base+6,330,24,'rgba(40,10,20,.35)',0)
  r(S.x0+20,880,S.x1-S.x0-40,150,grad(0,880,0,1030,'#8a5ab8','#6a3e98'),6,30)
  r(S.x0+40,990,S.x1-S.x0-80,80,'#7a4aa8',6,16);for(const x of [1300,1500,1700])line('#5a2e88',4,x,996,x,1066)
  r(S.x0-30,920,90,170,'#6a3e98',6,26);r(S.x1-60,920,90,170,'#6a3e98',6,26)
  r(S.x0,1060,S.x1-S.x0,50,'#5a2e88',6,10);for(const x of [S.x0+30,S.x1-30])r(x-8,1108,16,16,'#3a2014',3)
  P.p('#ffcf3f',5,1290,900,1390,890,1400,990,1300,995);P.p('#2a9d8f',5,1630,900,1720,912,1712,995,1625,990);o(1345,945,10,10,'#e5302a',0)
  P.p('#f0d9a8',5,1480,880,1600,884,1640,1070,1450,1074);for(let k=0;k<5;k++)line('#e07a3a',4,1470+k*3,900+k*38,1610+k*6,902+k*38)
  // side table with mug + plant
  r(1095,960,100,16,'#7a4a2a',5,4);line('#5a361e',6,1145,976,1145,1110);r(1110,1106,70,10,'#5a361e',4,3);r(1150,925,26,34,'#f4f0ea',4,4);plant(P,1120,960,.45,'#e5302a')
  // window: frame, sky hole cut out of the wall, mullions, sill, radiator, curtains
  const Wn=WINDOW;c.save();c.globalCompositeOperation='destination-out';r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'#000',0);c.restore()
  r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'',14,0,'#fbf6ec');r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'',5)
  line('#fbf6ec',12,(Wn.x0+Wn.x1)/2,Wn.y0,(Wn.x0+Wn.x1)/2,Wn.y1);line('#fbf6ec',12,Wn.x0,Wn.y0+170,Wn.x1,Wn.y0+170)
  r(Wn.x0-30,Wn.y1,Wn.x1-Wn.x0+60,22,'#fbf6ec',5,4);plant(P,Wn.x0+40,Wn.y1,.55,'#e07a4a');plant(P,Wn.x1-50,Wn.y1,.5,'#3e7ab0');o(Wn.x0+190,Wn.y1-18,22,18,'#e5302a',4)
  r(Wn.x0+20,930,Wn.x1-Wn.x0-40,110,'#f2ece0',5,8);for(let x=Wn.x0+40;x<Wn.x1-30;x+=26)line('#cfc6b6',4,x,940,x,1030)
  for(const sd of [-1,1]){const x=sd<0?Wn.x0-70:Wn.x1+70;P.p('#e0a83a',5,x-50*sd,Wn.y0-50,x+60*sd,Wn.y0-50,x+70*sd,Wn.y1+120,x+10*sd,Wn.y1+100,x-40*sd,Wn.y1+120);for(let k=0;k<3;k++)line('#c08a2a',4,x-30*sd+k*30*sd,Wn.y0-40,x-30*sd+k*36*sd,Wn.y1+100)}
  line('#7a4a2a',8,Wn.x0-140,Wn.y0-50,Wn.x1+140,Wn.y0-50)
  // fairy-light garland over the window
  c.save();c.strokeStyle='#3a2a1a';c.lineWidth=3;c.beginPath();GARLAND.forEach(([x,y],k)=>k?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.restore()
  GARLAND.forEach(([x,y],k)=>{glow(x,y+8,26,'#ffd77a99');o(x,y+8,6,8,k%3?'#ffe08a':'#ffb45a',2)})
  // floor lamp (anchor LAMP = shade centre)
  o(LAMP[0],1124,60,14,'#3a2a20',5);line('#3a2a20',8,LAMP[0],1120,LAMP[0],LAMP[1]+30);P.p('#f6e2b4',6,LAMP[0]-70,LAMP[1]+40,LAMP[0]+70,LAMP[1]+40,LAMP[0]+46,LAMP[1]-46,LAMP[0]-46,LAMP[1]-46)
  // tall bookcase right of the window
  r(2450,520,330,590,'#8a5432',7,4);for(let k=0;k<5;k++){const y=620+k*110;r(2465,y,300,12,'#6a3a22',4);if(k<4)books(P,2470,2760,y,rnd)}
  plant(P,2530,520,.6,'#f4f0ea');photoFrame(P,2620,420,100,90,'#2a2a34','#cfe6ee')
  // monstera in a pot
  const mx=2380;for(const [dx,dy,a] of [[-90,-210,-.6],[70,-240,.5],[-20,-330,-.2],[110,-120,.9],[-120,-100,-1]]){line('#2f6a34',6,mx,1110,mx+dx*.8,1110+dy*.8);o(mx+dx,1110+dy,58,32,'#3f9a4c',6,a)}
  P.p('#f4f0ea',6,mx-60,1060,mx+60,1060,mx+46,1150,mx-46,1150)
  // living-room rug
  p('#c4563a',6,1080,1160,1900,1160,2060,1370,920,1370);p('',4,1110,1176,1872,1176,2020,1352,960,1352);p('#e8b24a',4,1300,1210,1680,1210,1740,1320,1240,1320);o(1490,1265,90,28,'#2a9d8f',4)
  // contact shadows of furniture
  c.save();c.globalAlpha=.25;r(-320,WALLBASE+2,LW+640,26,'#3a1a10',0);c.restore()
 }
 if(j===2){
  c.save();c.filter='blur(2px)'
  for(const [x,y,a] of [[2620,1420,-.5],[2760,1480,.3],[2560,1560,-.9],[2840,1330,.8]]){o(x,y,190,80,'#2f7a3a',7,a);line('#1f5a2a',5,x-150*Math.cos(a),y-150*Math.sin(a),x+150*Math.cos(a),y+150*Math.sin(a))}
  r(-320,1380,420,300,'#8a5ab8',8,60);r(-320,1340,460,90,'#6a3e98',8,40)
  c.restore()
 }
}
for(const tod of TODS)registerLoc(livingKind(tod),(c,j,P)=>build(c,j,P,tod))
// warm light passes for the living room / hallway (call inside v.mid, a = 0..1 lamp strength, t for a tiny flicker of the garland)
import {light} from '../../epMIL/kit'
export function livingLights(c,a=1,t=0,hall=1){
 light(c,LAMP[0],LAMP[1]+30,620,'#ffb96a',.55*a);light(c,LAMP[0],LAMP[1],160,'#fff1c8',.7*a)
 light(c,HALL_LAMP[0],HALL_LAMP[1]+40,560,'#ffcf8a',.42*a*hall)
 GARLAND.forEach(([x,y],k)=>light(c,x,y+8,46,'#ffd77a',(.35+.15*Math.sin(t*3+k))*a))
}
