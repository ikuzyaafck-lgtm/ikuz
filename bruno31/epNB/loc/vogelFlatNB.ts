// vogelFlatNB — Herr Vogel's flat (retired lawyer, the neighbour who knows the law: Nachbar Teil 1–3). Two registered parts:
//  A) DOOR view from the stairwell: vogelDoorKind(tod) = 'vogelFlatNB:door:'+tod (same stairwell look as stairsNB: cream wall, green
//     dado, red/beige checker floor, globe lamp). His door stands ajar, warm lamp light and books inside; Vogel peeks out.
//     layer 0: his dark-wood hallway (bookcase with law books, framed diploma, coat stand with hat, runner rug, warm lamp) — only seen
//              through the doorway. layer 1: stairwell wall WITH A HOLE at DOORWAY, frame, brass plate «Dr. H. VOGEL», bell, doormat
//              «Salve», neighbour door «6» (left), radiator, plant. layer 2: blurred banister post right + bin left.
//     ORDER: v=view2(c,vogelDoorKind(tod),...); lookBg; v.mid(()=>Vogel at DOOR_PEEK, h 560*vS(y)); vogelDoorFront(c,v,tod,open)
//     (draws the inward-swung door leaf over him and re-draws the stairwell layer so the frame clips him); v.mid(()=>stairwell people at
//     FLOOR, h 560; vogelDoorLights(c,a,n)); v.front(); lookChars. open 0 = closed .. 1 = wide; DOOR_PEEK fits the default .74
//     (leaf hides his right side, the jamb his left — "peeking"). Use peekX(open) for other openings.
//  B) ROOM (his study) interior: vogelRoomKind(tod) = 'vogelFlatNB:room:'+tod (tod changes only the window view, flatNB_sky).
//     layer 0: houses across the street. layer 1: deep green striped wallpaper over dark wood wainscot, floor-to-ceiling BOOKSHELVES with
//     law books («BGB», «StGB», «ZPO», «NJW» binders) + library ladder (x −20..800), three framed DIPLOMAS (x 980–1620), WINDOW with
//     burgundy velvet curtains (x 1700–2060), grandfather clock (x 2130–2270), open doorway to his hall (x 2340–2560), brass chandelier,
//     Persian rug, dark parquet. The DESK front and the ARMCHAIR front are NOT in the layer: deskFrontV(c,t) (green leather top, green
//     banker's lamp, files, fountain pen) and armchairFront(c) — draw them AFTER the seated characters (they hide the legs).
//     layer 2: blurred desk-globe bottom-left + a fern right.
// Anchors (layer 1, both parts): FLOOR 1400 (h ≈ 560), vS(y) depth scale (vS(1400)=1, vS(1130)≈.74).
//   door: DOORWAY {x0,x1,top,base}, DOOR_PEEK [x,y], HALL_SPOT [700,1400] (Thomas in the stairwell), PLATE, LAMP_ST.
//   room: DESK, deskSeat() → [x,feetY,h] (Vogel behind the desk), ARMCHAIR, armchairSeat() → [x,feetY,h],
//         SPOTS {stand:[640,1400], window:[1880,1240], door:[2450,1180], desk:[1250,1400] (in front of the desk)}, LAMP (banker's lamp).
// Camera limits (2600×1500): fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z]; keep Z ≥ .9.
//   door: wide Z .9 fx 1300 fy 800; peek medium Z 1.4 fx 1250 fy 860; peek close Z 2.2 fx 1290 fy 820.
//   room: wide Z .9 fx 1300 fy 820; desk Z 1.5 fx 1200 fy 880; bookshelf Z 1.6 fx 650 fy 760; armchair Z 1.6 fx 2050 fy 960.
import {registerLoc,pen,LW,LH,light,layer} from '../../epMIL/kit'
import {skyNB,TODS,TOD} from './flatNB_sky'
export const FLOOR=1400, WALLBASE=1080, CEIL=260, VPX=1300, VPY=700
export const vS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
// ---- door part
export const DOORWAY={x0:1080,x1:1380,top:560,base:1080}, PLATE=[1470,760], LAMP_ST=[700,330], HALL_SPOT=[700,1400]
export const peekX=(open=.74)=>{const D=DOORWAY,W=D.x1-D.x0,xf=D.x0+W*Math.cos(open*1.4);return (xf+D.x1)/2+14}
export const DOOR_PEEK=[peekX(.74),1074]
export const vogelDoorKind=(tod:TOD='day')=>'vogelFlatNB:door:'+tod
// ---- room part
export const DESK={x0:860,x1:1600,top:1010,base:1260}, LAMP=[1000,860]
export const deskSeat=()=>{const y=1180;return [1240,y,560*vS(y)]}
export const ARMCHAIR={x0:1860,x1:2300,seat:1170,base:1340}
export const armchairSeat=()=>{const y=1290;return [(ARMCHAIR.x0+ARMCHAIR.x1)/2,y+80,560*vS(y)]}
export const SPOTS={stand:[640,1400],window:[1880,1240],door:[2450,1180],desk:[1250,1400]}
export const WINDOW={x0:1700,x1:2060,y0:380,y1:860}
export const vogelRoomKind=(tod:TOD='day')=>'vogelFlatNB:room:'+tod
const LAWC=['#6a1e22','#2a4a34','#1e2a4a','#5a3a1e','#7a2a2a','#24402e']
function lawBooks(P,x0,x1,base,rnd,labels=false){const {r,line,txt}=P;let x=x0,i=0
 while(x<x1-16){const w=22+rnd()*14,h=86+rnd()*22,cc=LAWC[Math.floor(rnd()*LAWC.length)]
  if(labels&&i%7===3&&x<x1-90){const lab=['BGB','StGB','ZPO','NJW','GG'][Math.floor(rnd()*5)];r(x,base-120,70,120,'#e8dcc0',4,3);r(x,base-120,70,24,'#7a2a2a',0);r(x,base-120,70,120,'',4,3);txt(lab,x+35,base-70,lab.length>3?18:22,'#211424',0);x+=74;i++;continue}
  r(x,base-h,w,h,cc,4);line('#d8b45a',3,x+3,base-h+14,x+w-3,base-h+14);line('#d8b45a',3,x+3,base-h+22,x+w-3,base-h+22);line('#d8b45a',3,x+3,base-20,x+w-3,base-20);x+=w+1;i++}}
function frameD(P,x,y,w,h,t1,t2,seal=true){const {r,o,line,txt}=P;r(x,y,w,h,'#2a1a10',5,4);r(x+10,y+10,w-20,h-20,'#c9a04a',3,3);r(x+20,y+20,w-40,h-40,'#fbf4e2',3)
 txt(t1,x+w/2,y+58,Math.min(30,w/7),'#3a2a1a',0);if(t2)txt(t2,x+w/2,y+98,Math.min(22,w/10),'#5a4a3a',0,'800 ');for(let k=0;k<3;k++)line('#a89a86',3,x+40,y+h*.55+k*16,x+w-40,y+h*.55+k*16)
 if(seal){o(x+w-56,y+h-50,22,22,'#c0262e',4);line('#c0262e',6,x+w-66,y+h-28,x+w-72,y+h-6);line('#c0262e',6,x+w-46,y+h-28,x+w-40,y+h-6)}}
function floorParquet(P,c,y0=WALLBASE,col1='#5a3418',col2='#6e4222'){const {r,line,grad}=P
 r(-20,y0,LW+40,LH-y0+20,grad(0,y0,0,LH,'#3e2410',col1,col2),0);const kk=(LH+40-VPY)/(y0-VPY)
 for(let x=-1400;x<=LW+1400;x+=110)line('#2a160a55',4,x,y0,VPX+(x-VPX)*kk,LH+40)
 for(const y of [y0+28,y0+64,y0+112,y0+176,y0+260,y0+370])line('#2a160a44',3,-20,y,LW+20,y)
 c.save();c.globalAlpha=.14;for(let k=0;k<10;k++){const x=(k*397)%2700-100,y=y0+30+(k*131)%380;r(x,y,200,8,'#ffd8a0',0)}c.restore()}
function buildDoor(c,j,P,tod:TOD){const {r,o,p,line,glow,txt,grad}=P;let s=41;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 if(j===0){ // Vogel's hallway (far)
  r(-20,-20,LW+40,LH+40,grad(0,0,0,1100,'#24382c','#2f4a3a'),0);for(let x=0;x<LW;x+=36)line('#2a4434',8,x,0,x,780)
  r(-20,780,LW+40,320,'#4a2a14',5);for(let x=20;x<LW;x+=170)r(x,810,140,240,'',4,6)
  floorParquet(P,c,1100);p('#7a2a2a',5,1050,1110,1450,1110,1560,1520,940,1520);p('',4,1080,1120,1420,1120,1520,1510,980,1510)
  // bookcase
  r(1280,380,420,720,'#3a2010',6);for(let b=0;b<5;b++){lawBooks(P,1300,1680,500+b*130,rnd);line('#211424',8,1280,502+b*130,1700,502+b*130)}
  // framed diploma + lamp
  frameD(P,940,470,280,220,'DIPLOM','Dr. jur.');glow(1050,380,420,'#ffcf7a88');o(1050,380,60,40,'#e0b860',5);line('#211424',4,1050,0,1050,340)
  // coat stand with hat + umbrella
  line('#3a2010',14,880,1100,880,560);o(880,560,60,18,'#2a2a30',5);r(840,520,80,44,'#2a2a30',5,10);p('#6a5a4a',5,860,600,900,600,930,860,830,860)
 }
 if(j===1){
  r(-20,0,LW+40,WALLBASE,'#efe2c0',0);for(let y=40;y<WALLBASE;y+=70)line('#e6d6b0',3,-20,y,LW+20,y)
  const dh=260;r(-20,WALLBASE-dh,LW+40,dh,'#3f7a5a',0);line('#2a5a40',8,-20,WALLBASE-dh,LW+20,WALLBASE-dh);line('#4f8a68',4,-20,WALLBASE-dh+8,LW+20,WALLBASE-dh+8)
  r(-20,-20,LW+40,60,'#f6ecd6',5)
  // floor: checker tiles (as stairsNB)
  const rows=[1080,1120,1170,1232,1310,1400,1500,1560];r(-20,WALLBASE,LW+40,LH-WALLBASE+20,'#e8d4b4',0)
  for(let i=0;i+1<rows.length;i++){const y0=rows[i],y1=rows[i+1],f0=(y0-VPY)/(WALLBASE-VPY),f1=(y1-VPY)/(WALLBASE-VPY)
   for(let k=-30;k<30;k++){if((k+i)%2)continue;p('#b8503a',0,VPX+(k*90)*f0,y0,VPX+((k+1)*90)*f0,y0,VPX+((k+1)*90)*f1,y1,VPX+(k*90)*f1,y1)}}
  for(const y of rows)line('#8a3a2a55',2,-20,y,LW+20,y)
  // doorway hole + frame
  const D=DOORWAY;c.save();c.globalCompositeOperation='destination-out';r(D.x0,D.top,D.x1-D.x0,D.base-D.top,'#000',0);c.restore()
  r(D.x0-26,D.top-26,D.x1-D.x0+52,D.base-D.top+26,'',0);c.lineWidth=26;c.strokeStyle='#f6eedc';c.strokeRect(D.x0-13,D.top-13,D.x1-D.x0+26,D.base-D.top+13)
  r(D.x0-26,D.top-26,D.x1-D.x0+52,D.base-D.top+26,'',6);r(D.x0,D.top,D.x1-D.x0,D.base-D.top,'',6)
  r((D.x0+D.x1)/2-30,D.top-90,60,40,'#f8f2e4',4,6);txt('5',(D.x0+D.x1)/2,D.top-70,30,'#211424',0)
  r(D.x0-40,D.base-6,D.x1-D.x0+80,26,'#7a5a3a',4,6);txt('Salve',(D.x0+D.x1)/2,D.base+8,20,'#e8d0a0',0)
  // brass plate + bell
  r(PLATE[0]-70,PLATE[1]-30,140,60,'#d8b45a',5,6);r(PLATE[0]-60,PLATE[1]-20,120,40,'',2,4,'#a8842a');txt('Dr. H. VOGEL',PLATE[0],PLATE[1],18,'#3a2a10',0)
  o(PLATE[0],PLATE[1]+70,16,16,'#d8b45a',4);o(PLATE[0],PLATE[1]+70,7,7,'#fff8e6',2)
  // neighbour door 6 (closed)
  const N={x0:260,x1:500,top:590,base:1080};r(N.x0-22,N.top-22,N.x1-N.x0+44,N.base-N.top+22,'#f6eedc',5);r(N.x0,N.top,N.x1-N.x0,N.base-N.top,grad(N.x0,0,N.x1,0,'#7a4a2a','#8e5a34','#6a3e22'),6)
  r(N.x0+26,N.top+34,N.x1-N.x0-52,170,'',4,6);r(N.x0+26,N.top+226,N.x1-N.x0-52,216,'',4,6);o(N.x1-34,N.top+245,11,11,'#e0b55a',3)
  r((N.x0+N.x1)/2-30,N.top-62,60,40,'#f8f2e4',4,6);txt('6',(N.x0+N.x1)/2,N.top-42,30,'#211424',0);r(N.x0-20,N.base-6,N.x1-N.x0+40,26,'#7a5a3a',4,6)
  // radiator, plant, globe lamp, small framed print
  r(1700,960,240,100,'#f2ece0',5,8);for(let x=1716;x<1930;x+=24)line('#cfc6b6',4,x,970,x,1050)
  p('#e07a4a',5,2160,1020,2250,1020,2236,1090,2174,1090);for(const [dx,dy,a] of [[-50,-60,-.6],[40,-80,.5],[0,-110,0],[-60,-20,-1],[60,-30,1]])o(2205+dx,1020+dy,40,18,'#4fa05a',4,a)
  r(1900,420,260,190,'#c9a04a',5,4);r(1912,432,236,166,'#9ec8e0',3);p('#6aa060',0,1912,560,1990,500,2060,540,2148,480,2148,598,1912,598);o(2090,470,20,20,'#fff2c0',0)
  line('#211424',4,LAMP_ST[0],40,LAMP_ST[0],LAMP_ST[1]-46);o(LAMP_ST[0],LAMP_ST[1],50,46,'#fff2cc',5);r(LAMP_ST[0]-16,LAMP_ST[1]-56,32,14,'#8a8a9a',3,4)
  c.save();c.globalAlpha=.25;r(-20,WALLBASE+2,D.x0+20,24,'#3a1a10',0);r(D.x1,WALLBASE+2,LW-D.x1+20,24,'#3a1a10',0);c.restore()
 }
 if(j===2){c.save();c.filter='blur(2px)'
  r(2470,860,110,700,'#4a2a16',8,10);o(2525,850,70,30,'#6a3e22',7);line('#211424',30,2525,900,2700,780);line('#6a3e22',20,2525,900,2700,780)
  r(-20,1330,200,260,'#5a6a7a',8,12);r(-30,1310,220,40,'#4a5a6a',7,8);c.restore()}
}
function buildRoom(c,j,P,tod:TOD){const {r,o,p,line,glow,txt,grad}=P;let s=53;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 if(j===0){skyNB(c,P,tod);return}
 if(j===1){
  // ceiling + crown moulding
  r(-20,-20,LW+40,CEIL+20,grad(0,0,0,CEIL,'#d8c8a8','#e8dcc0'),0);r(-20,CEIL-30,LW+40,34,'#f4ead4',5);line('#c8b898',4,-20,CEIL+8,LW+20,CEIL+8)
  // wallpaper (deep green stripes) + wainscot
  r(-20,CEIL+4,LW+40,WALLBASE-CEIL,'#2f4a3a',0);for(let x=0;x<LW;x+=60){r(x,CEIL+4,22,WALLBASE-CEIL,'#355240',0);for(let y=CEIL+60;y<760;y+=110)o(x+41,y,6,10,'#4a6a52',0)}
  r(-20,760,LW+40,320,'#4a2a14',5);line('#6a3e22',6,-20,770,LW+20,770);for(let x=10;x<LW;x+=180)r(x,800,150,240,'#5a3418',4,6)
  floorParquet(P,c)
  // Persian rug under the desk (perspective)
  p('#8a2a2a',5,700,1150,1800,1150,2000,1460,500,1460);p('',4,740,1170,1760,1170,1940,1440,560,1440)
  p('#c8a04a',0,1100,1220,1400,1220,1460,1380,1040,1380);p('#1e2a4a',0,1180,1260,1320,1260,1350,1340,1150,1340);c.save();for(let k=0;k<14;k++)o(560+k*100,1446,8,8,'#d8b45a',0);c.restore()
  // ---- bookshelves (floor to ceiling) + ladder
  r(-20,CEIL+10,820,WALLBASE-CEIL-10,'#3a2010',6);const sh=[400,530,660,790,920,1050]
  for(let b=0;b<sh.length;b++){lawBooks(P,0,780,sh[b],rnd,b%2===1);r(-20,sh[b],820,16,'#5a3418',5)}
  r(-20,CEIL+10,820,40,'#5a3418',5);line('#211424',10,380,CEIL+60,380,WALLBASE)
  line('#2a160a',14,560,CEIL+40,470,1100);line('#2a160a',14,700,CEIL+40,630,1100);for(let k=0;k<7;k++){const u=(k+1)/8;line('#6e4222',10,560-90*u,CEIL+40+800*u,700-70*u,CEIL+40+800*u)};line('#c9a24a',6,-20,CEIL+46,800,CEIL+46)
  // ---- diplomas
  frameD(P,990,400,300,230,'DIPLOM','Rechtswissenschaft');frameD(P,1320,380,280,250,'Dr. jur.','Promotion');frameD(P,1160,660,260,120,'ZULASSUNG','',false)
  // ---- window with velvet curtains (sky in layer 0)
  const W=WINDOW;c.save();c.globalCompositeOperation='destination-out';r(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0,'#000',0);c.restore()
  r(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0,'',14,4,'#e8dcc0');r(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0,'',5);line('#e8dcc0',10,(W.x0+W.x1)/2,W.y0,(W.x0+W.x1)/2,W.y1);line('#e8dcc0',10,W.x0,W.y0+170,W.x1,W.y0+170)
  r(W.x0-40,W.y1+10,W.x1-W.x0+80,24,'#5a3418',5,4)
  for(const [x0,d] of [[W.x0-90,1],[W.x1+90,-1]]){p('#7a1e2a',5,x0,W.y0-60,x0+d*150,W.y0-60,x0+d*100,W.y0+300,x0+d*160,W.y1+120,x0,W.y1+150);for(let k=1;k<4;k++)line('#5a1420',5,x0+d*k*36,W.y0-40,x0+d*k*30,W.y1+120)
   o(x0+d*110,W.y0+300,24,14,'#c9a24a',4)}
  r(W.x0-130,W.y0-80,W.x1-W.x0+260,30,'#c9a24a',5,10)
  // ---- grandfather clock
  r(2130,330,140,750,'#4a2a14',6,8);o(2200,430,56,56,'#3a2010',5);o(2200,430,46,46,'#fbf4e2',4);line('#211424',5,2200,430,2200,398);line('#211424',5,2200,430,2222,440)
  r(2150,520,100,440,'#3a2010',5,6);r(2168,540,64,400,'#2a160a',3,4);line('#c9a24a',4,2200,540,2200,840);o(2200,860,24,24,'#d8b45a',4);r(2120,1040,160,40,'#3a2010',5)
  // ---- doorway to the hall
  r(2330,500,240,580,'#f4ead4',6);r(2350,520,200,560,grad(0,520,0,1080,'#1a1208','#2a1a10'),5);glow(2450,700,200,'#ffcf7a33')
  // ---- chandelier
  line('#211424',5,1260,0,1260,180);o(1260,190,60,16,'#c9a24a',5);for(const dx of [-80,-40,0,40,80]){line('#c9a24a',5,1260,196,1260+dx,230);r(1250+dx,214,20,30,'#fffaf0',3,3);o(1260+dx,206,6,10,'#ffd870',0)}
  // armchair back (front part in armchairFront)
  const A=ARMCHAIR;r(A.x0+40,A.seat-330,A.x1-A.x0-80,340,'#6a2a1a',6,60);for(let a=0;a<4;a++)for(let b=0;b<3;b++)o(A.x0+110+a*75,A.seat-270+b*80,5,5,'#3a140a',0)
  // side table with whisky decanter + pipe
  r(1660,1060,140,20,'#3a2010',5,4);line('#211424',8,1730,1080,1730,1190);o(1730,1192,50,10,'#3a2010',4);p('#c8e0e8',4,1696,1060,1716,1000,1744,1000,1764,1060);o(1730,990,10,8,'#c8e0e8',3)
  c.save();c.globalAlpha=.3;r(-20,WALLBASE+2,LW+40,22,'#1a0a04',0);c.restore()
 }
 if(j===2){c.save();c.filter='blur(3px)'
  line('#3a2010',18,140,1700,140,1380);o(140,1290,110,110,'#3e7ab0',8);p('#5aaa4a',0,70,1250,150,1220,190,1300,110,1340);p('#5aaa4a',0,160,1360,210,1300,230,1340);line('#c9a24a',10,30,1290,140,1180,250,1290)
  for(let l=0;l<9;l++)o(2540+(l%3)*40,1340+Math.floor(l/3)*60,90,24,l%2?'#2a5a2a':'#3a7a3a',6,(l-4)*.35)
  c.restore()}
}
for(const tod of TODS){registerLoc(vogelDoorKind(tod),(c,j,P)=>buildDoor(c,j,P,tod));registerLoc(vogelRoomKind(tod),(c,j,P)=>buildRoom(c,j,P,tod))}
// door leaf swung INTO his flat (hinge left) — mid coords, AFTER Vogel (hides his right side)
export function vogelDoorLeaf(c,open=.74){if(open<=0)open=0;const {r,p}=pen(c),D=DOORWAY,W=D.x1-D.x0,th=open*1.4,xf=D.x0+W*Math.cos(th),sh=.12*W*Math.sin(th)
 const g=c.createLinearGradient(D.x0,0,xf,0);g.addColorStop(0,'#6a3e22');g.addColorStop(1,'#8e5a34')
 p(g,7,D.x0,D.top,xf,D.top+sh,xf,D.base-sh*.6,D.x0,D.base)
 const q=(u,v)=>[D.x0+(xf-D.x0)*u,D.top+(D.base-D.top)*v+sh*u*(v<.5?1-2*v:-(2*v-1)*.6)]
 for(const [a,b] of [[.07,.4],[.48,.92]]){const A=q(.14,a),B=q(.86,a),C=q(.86,b),E=q(.14,b);p('',5,A[0],A[1],B[0],B[1],C[0],C[1],E[0],E[1])}
 const K=q(.88,.5);c.beginPath();c.arc(K[0],K[1],10,0,7);c.fillStyle='#e0b55a';c.fill();c.lineWidth=4;c.strokeStyle='#211424';c.stroke()}
// leaf + re-draw of the stairwell layer (frame clips him). v = the view2 result.
export function vogelDoorFront(c,v,tod:TOD='day',open=.74){v.mid(()=>vogelDoorLeaf(c,open));v.mid(()=>c.drawImage(layer(vogelDoorKind(tod),1,0),0,0))}
// stairwell lamp + warm spill from his doorway (mid coords). a = lamp strength, n = night amount (spill stronger at night)
export function vogelDoorLights(c,a=1,n=0){light(c,LAMP_ST[0],LAMP_ST[1]+20,600,'#ffd890',.45*a);light(c,LAMP_ST[0],LAMP_ST[1],110,'#fff6d8',.8*a)
 const D=DOORWAY;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.18+.2*n;const g=c.createLinearGradient(0,D.base,0,1500);g.addColorStop(0,'#ffcf7a');g.addColorStop(1,'#ffcf7a00');c.fillStyle=g
 c.beginPath();c.moveTo(D.x0,D.base);c.lineTo(D.x1,D.base);c.lineTo(D.x1+240,1500);c.lineTo(D.x0-160,1500);c.closePath();c.fill();c.restore()}
// desk front (mid coords, AFTER the person behind the desk): mahogany, green leather top, banker's lamp, files, pen, papers
export function deskFrontV(c,t=0){const {r,o,p,line,txt,glow}=pen(c),D=DESK
 // banker's lamp (left), files (right), papers
 r(D.x0+70,D.top-24,130,24,'#c9a24a',4,6);line('#211424',8,D.x0+135,D.top-24,D.x0+135,D.top-110);line('#c9a24a',5,D.x0+135,D.top-24,D.x0+135,D.top-110)
 p('#1e7a4a',6,D.x0+40,D.top-110,D.x0+230,D.top-110,D.x0+205,D.top-160,D.x0+65,D.top-160);c.save();c.globalAlpha=.35;p('#7ae0a0',0,D.x0+70,D.top-150,D.x0+120,D.top-150,D.x0+100,D.top-118,D.x0+55,D.top-118);c.restore()
 r(D.x0+50,D.top-112,170,8,'#fff2b0',3,3)
 for(let k=0;k<4;k++)r(D.x1-200+k*4,D.top-22-k*14,170,14,['#6a1e22','#2a4a34','#1e2a4a','#e8dcc0'][k],4,2)
 r(D.x0+330,D.top-12,170,12,'#fbf4e2',3,2);r(D.x0+340,D.top-20,160,10,'#fbf4e2',3,2);line('#211424',6,D.x0+420,D.top-26,D.x0+500,D.top-40)
 // top + front
 r(D.x0-30,D.top,D.x1-D.x0+60,30,'#5a2a14',6,6);r(D.x0+10,D.top+4,D.x1-D.x0-20,10,'#2a6a40',0)
 r(D.x0-10,D.top+30,D.x1-D.x0+20,D.base-D.top-30,'#6a3418',6);r(D.x0-10,D.top+30,D.x1-D.x0+20,14,'#7a4222',0)
 for(const x of [D.x0+20,D.x1-230])r(x,D.top+70,210,D.base-D.top-100,'#5a2a12',4,8);r(D.x0+270,D.top+60,D.x1-D.x0-540,70,'#5a2a12',4,6);o((D.x0+D.x1)/2,D.top+95,12,8,'#c9a24a',3)
 o((D.x0+D.x1)/2,D.base+6,(D.x1-D.x0)/2+50,16,'#14080444',0)}
// armchair front (mid coords, AFTER the seated person): cushion, arms, skirt, feet
export function armchairFront(c){const {r,o,line}=pen(c),A=ARMCHAIR
 r(A.x0+50,A.seat-20,A.x1-A.x0-100,70,'#7a3420',6,24);r(A.x0+40,A.seat+40,A.x1-A.x0-80,A.base-A.seat-70,'#6a2a1a',6,14)
 for(const x of [A.x0,A.x1-90]){r(x,A.seat-150,90,A.base-A.seat+110,'#7a3420',6,34);o(x+45,A.seat-150,50,30,'#8a3e26',6)}
 for(const x of [A.x0+30,A.x1-50])r(x,A.base-20,20,34,'#2a160a',4,4);o((A.x0+A.x1)/2,A.base+14,(A.x1-A.x0)/2+20,14,'#14080444',0)}
// study lights (mid coords): banker's lamp, chandelier, daylight from the window (day 0..1)
export function vogelLights(c,a=1,day=0){light(c,DESK.x0+135,DESK.top-100,380,'#ffd890',.45*a);light(c,DESK.x0+135,DESK.top-100,90,'#fff6d0',.6*a)
 light(c,1260,220,520,'#ffd890',.3*a);light(c,(WINDOW.x0+WINDOW.x1)/2,WINDOW.y1+100,620,'#fff4d8',.3*day)}
