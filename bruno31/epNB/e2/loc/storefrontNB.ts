// storefrontNB — the FRISCHMARKT discounter seen from OUTSIDE (Nachbar Teil 2, P2: «Wir haben von dir gehört.» — the glass sliding
// door closes in Thomas' face). Same brand colours as discountNB (green facade, orange sign board), single-storey box with flat roof.
// Kind 'storefrontNB' (day). Grade with lookBg/lookChars ('fresh' / 'test').
//  layer 0: skyNB('day') — sky + houses across (seen above the flat roof).
//  layer 1: shop building x 120–2480 (roof parapet y 360, orange sign board «FRISCHMARKT» y 400–560, green facade down to y 1170),
//           two shop windows W1 x 240–1040 / W2 x 1640–2360 (dim interior: shelves with packs, warm lamps; posters «ANGEBOTE» «−30 %»),
//           glass sliding DOOR x 1100–1580 (top 620, base 1170) with lit interior behind, sensor + «EINGANG», dog ring + sign
//           «HUNDE BITTE DRAUSSEN» left of the door, flower planters, bike rack (left), cart corral (right), grey pavers sidewalk to y 1500.
//           The door LEAVES are NOT in the layer: storeDoors(c,close) (0 open … 1 shut, draw AFTER the person in the doorway).
//           Window extras (in front of the window glass, drawn by functions): helpPoster(c,drop) («AUSHILFE GESUCHT» in W2, drop 0..1
//           slides it down out of view = taken away from inside), windowGlass(c,which) = reflections over people drawn behind a window.
//  layer 2: blurred bollard bottom-left + street-lamp post right.
// Anchors (layer 1): sfS(y) depth scale (sfS(1170)=.74 doorway, sfS(1420)=1) → h = 560*sfS(y). DOORWAY [1340,1172] person inside the door,
//   SIDEWALK spots: THOMAS [1050,1350], WURST [760,1300] (by the dog ring RING + sign «HUNDE BITTE DRAUSSEN»), PEEK spots behind W1 [[700,1040],[900,1050]] (clip to W1, draw
//   person h 560*.7 there, then windowGlass(c,1)). Camera: Z .9 fx 1300 fy 840 wide; door Z 1.3–1.5 fx 1300 fy 1000; keep
//   fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z].
import {registerLoc,pen,LW,LH,light} from '../../../epMIL/kit'
import {skyNB} from '../../loc/flatNB_sky'
export const BASE=1170
export const sfS=(y:number)=>Math.max(.3,.74+(y-1170)/(1420-1170)*.26)
export const DOOR={x0:1100,x1:1580,top:620,base:1170}, W1={x0:240,x1:1040,y0:640,y1:1000}, W2={x0:1640,x1:2360,y0:640,y1:1000}
export const DOORWAY=[1340,1172], THOMAS=[1050,1350], WURST=[760,1300], RING=[580,1060], PEEK=[[700,1040],[900,1050]]
const GREEN='#2f8a4a',GREEN2='#246e3a',ORANGE='#f28c28'
function interior(P,x0,x1,y0,y1,lit){const {r,o,line,glow,grad}=P;let s=31;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 r(x0,y0,x1-x0,y1-y0,grad(0,y0,0,y1,lit?'#f6eedc':'#d8d0bc',lit?'#e8dcc0':'#c4b89c'),0)
 const PC=['#e5302a','#ffcf3f','#3e7ab0','#4fa05a','#e07a3a','#8a5aa8','#2a9d8f']
 for(let y=y0+90;y<y1-40;y+=110){r(x0,y,x1-x0,10,'#9aa3ad',0);for(let x=x0+10;x<x1-30;){const w=26+rnd()*30,h=40+rnd()*40;r(x,y-h,w,h,PC[Math.floor(rnd()*PC.length)],3,3);x+=w+5}}
 r(x0,y1-60,x1-x0,60,'#b8b0a0',0)
 glow((x0+x1)/2,y0+40,(x1-x0)*.6,'#fff2d066')}
registerLoc('storefrontNB',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){skyNB(c,P,'day')}
 if(j===1){
  // roof + parapet
  r(100,340,LW-200,60,'#8a9098',6,4);line('#6a7078',4,100,372,LW-100,372)
  // sign board
  r(120,398,LW-240,170,ORANGE,7,6);r(140,414,LW-280,138,'',3,10,'#ffffff')
  o(780,484,52,38,'#4fc06a',6,-.6);line('#211424',5,752,508,810,456)
  txt('FRISCHMARKT',1340,486,118,'#ffffff','#211424')
  // facade
  r(120,566,LW-240,BASE-566,grad(0,566,0,BASE,'#3a9a56',GREEN),7)
  r(120,1100,LW-240,22,ORANGE,0);line('#211424',4,120,1100,LW-120,1100);line('#211424',4,120,1122,LW-120,1122)
  for(const x of [170,LW-170])r(x-40,566,80,BASE-566,GREEN2,5)
  // windows (interior + frame + reflections)
  for(const W of [W1,W2]){interior(P,W.x0,W.x1,W.y0,W.y1,false)
   c.save();c.globalAlpha=.22;p('#ffffff',0,W.x0+80,W.y0,W.x0+220,W.y0,W.x0+60,W.y1,W.x0-80,W.y1);p('#ffffff',0,W.x0+420,W.y0,W.x0+470,W.y0,W.x0+310,W.y1,W.x0+260,W.y1);c.restore()
   r(W.x0-14,W.y0-14,W.x1-W.x0+28,W.y1-W.y0+28,'',14,0,'#5a5e62');r(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0,'',5);line('#5a5e62',10,(W.x0+W.x1)/2,W.y0,(W.x0+W.x1)/2,W.y1)}
  // posters on W2
  r(1920,680,240,110,ORANGE,5,10);txt('ANGEBOTE',2040,735,36,'#fff','#211424')
  r(2180,680,160,200,'#ffcf3f',5,10);txt('−30 %',2260,760,44,'#e5302a','#211424');txt('NUR',2260,822,26,'#211424',0);txt('HEUTE',2260,852,26,'#211424',0)
  // door: frame + bright interior
  const D=DOOR;interior(P,D.x0,D.x1,D.top,D.base,true)
  r(D.x0-20,D.top-20,D.x1-D.x0+40,D.base-D.top+20,'',16,0,'#5a5e62');r(D.x0,D.top,D.x1-D.x0,D.base-D.top,'',5)
  r(D.x0+120,D.top-74,240,50,GREEN2,5,10);txt('EINGANG',(D.x0+D.x1)/2,D.top-49,28,'#fff',0)
  r((D.x0+D.x1)/2-40,D.top-12,80,14,'#2a2a30',3,4);o((D.x0+D.x1)/2,D.top-5,6,4,'#e5302a',0)
  // dog ring + sign
  const [rx,ry]=RING;r(rx-10,ry-6,20,12,'#9aa3ad',4,4);o(rx,ry+18,16,16,'',6);o(rx,ry+18,16,16,'',3,0,'#c8ced6')
  r(640,1010,250,80,'#ffffff',5,10);o(672,1056,16,14,'#8a4a22',0);for(const [a,b] of [[-14,-20],[-4,-26],[8,-26],[18,-20]])o(672+a,1056+b,5,6,'#8a4a22',0)
  txt('HUNDE BITTE',780,1034,22,'#211424',0);txt('DRAUSSEN',780,1066,24,'#e5302a',0)
  // sidewalk
  r(-40,BASE,LW+80,LH-BASE+40,grad(0,BASE,0,LH,'#b8b4aa','#a29e94'),0);line('#211424',5,-40,BASE,LW+40,BASE)
  const VPX=1300,VPY=700,kk=(LH-VPY)/(BASE-VPY)
  c.save();c.globalAlpha=.5;for(let x=-2400;x<LW+2400;x+=140)line('#8a867c',3,x,BASE,VPX+(x-VPX)*kk,LH+20)
  for(const y of [1200,1240,1292,1356,1436])line('#8a867c',3,-40,y,LW+40,y);c.restore()
  c.save();c.globalAlpha=.25;r(120,BASE,LW-240,24,'#1a1a1a',0);c.restore()
  // light spilling out of the door onto the pavement
  c.save();c.globalAlpha=.25;p('#fff4d8',0,D.x0,BASE,D.x1,BASE,D.x1+160,1500,D.x0-160,1500);c.restore()
  // planters with flowers
  for(const x of [1000,1680]){p('#7a5a3a',6,x-60,1100,x+60,1100,x+48,1200,x-48,1200);for(let k=0;k<7;k++){const a=-1.2+k*.4;o(x+Math.sin(a)*50,1080-Math.cos(a)*40,18,16,'#4fa05a',4)}
   for(const [a,b,col] of [[-30,1050,'#e5302a'],[10,1036,'#ffcf3f'],[40,1060,'#ff7ab0'],[-10,1074,'#ffffff']])o(x+a,b,10,10,col as string,3)}
  // bike rack (left) with one bike
  for(let k=0;k<4;k++){const x=260+k*80;line('#211424',12,x,1236,x,1180,x+40,1150,x+80,1180,x+80,1236);line('#9aa3ad',6,x,1236,x,1180,x+40,1150,x+80,1180,x+80,1236)}
  {const bx=420,by=1236;for(const wx of [-80,80]){o(bx+wx,by-52,52,52,'',8);o(bx+wx,by-52,8,8,'#9aa3ad',3)}line('#211424',10,bx-80,by-52,bx,by-52,bx+40,by-130,bx-40,by-130,bx-80,by-52);line('#3e7ab0',6,bx-80,by-52,bx,by-52,bx+40,by-130,bx-40,by-130,bx-80,by-52);line('#211424',8,bx+40,by-130,bx+80,by-52);r(bx-70,by-150,50,12,'#2a2a34',3,4)}
  // cart corral (right)
  line('#5a5e62',10,1980,1250,1980,1150,2380,1150,2380,1250)
  for(let k=0;k<4;k++){const x=2020+k*60;p('',6,x,1160,x+200,1160,x+186,1230,x+20,1230);for(let a=0;a<5;a++)line('#9aa3ad',3,x+20+a*38,1164,x+28+a*34,1228);o(x+30,1244,10,10,'#2a2a34',3);o(x+176,1244,10,10,'#2a2a34',3)}
  r(2140,1090,160,44,ORANGE,4,8);txt('WAGEN',2220,1112,24,'#fff',0)
  // bin
  r(1820,1110,70,110,'#5a5e62',5,10);r(1810,1100,90,16,'#3a3e42',4,6)
 }
 if(j===2){
  r(40,1180,90,420,'#5a5e62',8,14);r(40,1220,90,24,'#e5302a',0);r(40,1270,90,24,'#e5302a',0)
  o(-20,1560,240,120,'#3a7a3a',0);o(160,1600,180,100,'#4a8a4a',0)
  r(2480,-100,60,1700,'#3a3e42',8,6);r(2460,1200,100,40,'#2a2e32',6,6)
 }
})
// sliding glass leaves (mid coords): close 0 = open (in the wall pockets) … 1 = shut. Draw AFTER the person in the doorway.
export function storeDoors(c,close:number){const {r,line,p}=pen(c),D=DOOR,k=Math.max(0,Math.min(1,close)),hw=(D.x1-D.x0)/2,w=hw*k
 if(k<=0)return
 for(const [x,dir] of [[D.x0,1],[D.x1,-1]] as any[]){const a=dir>0?x:x-w
  c.save();c.globalAlpha=.32;r(a,D.top,w,D.base-D.top,'#bfe4ff',0);c.restore()
  c.save();c.beginPath();c.rect(a,D.top,w,D.base-D.top);c.clip();c.globalAlpha=.45;p('#ffffff',0,a+20,D.top,a+70,D.top,a-80,D.base,a-130,D.base);c.restore()
  r(a,D.top,w,D.base-D.top,'',10,0,'#8a9098');r(a,D.top,w,D.base-D.top,'',3)
  if(w>60)r(a+(dir>0?w-30:16),D.top+250,14,90,'#c8d0d8',3,6)}}
// «AUSHILFE GESUCHT» poster inside W1 (near the door); drop 0..1 = it is pulled down out of the window (taken away)
export function helpPoster(c,drop=0){const {r,txt}=pen(c),d=Math.max(0,Math.min(1,drop))
 if(d>=1)return;c.save();c.beginPath();c.rect(W2.x0,W2.y0,W2.x1-W2.x0,W2.y1-W2.y0);c.clip();c.translate(0,d*d*420)
 c.rotate(d*.05);r(1680,680,200,230,'#ffffff',5,6);r(1680,680,200,46,'#e5302a',0,6);txt('AUSHILFE',1780,704,30,'#fff',0);txt('GESUCHT',1780,770,32,'#211424',0)
 txt('KASSE',1780,820,26,'#2f8a4a',0);txt('AB SOFORT',1780,864,22,'#211424',0);c.restore()}
// glass reflections over W1 (which 1) / W2 (2) — draw after people peeking from behind the window
export function windowGlass(c,which=1){const {p,r,line}=pen(c),W=which===1?W1:W2
 c.save();c.beginPath();c.rect(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0);c.clip();c.globalAlpha=.16;r(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0,'#d8f0ff',0)
 c.globalAlpha=.25;p('#ffffff',0,W.x0+80,W.y0,W.x0+220,W.y0,W.x0+60,W.y1,W.x0-80,W.y1);c.restore()
 r(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0,'',5);line('#5a5e62',10,(W.x0+W.x1)/2,W.y0,(W.x0+W.x1)/2,W.y1)}
export function storeLights(c,a=1){light(c,(DOOR.x0+DOOR.x1)/2,900,420,'#fff4d8',.18*a)}
