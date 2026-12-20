// bridgeMIL — the city bridge where the millionaire wakes up homeless. Two kinds in this file:
//  'bridgeMIL'     UNDER the bridge (hero scale: standing Bruno ≈ 640 px at FLOOR 1430). Overhead: concrete deck underside with
//                  rust-orange steel cross girders, a pipe with pigeons, the main girder band. Left: abutment wall (graffiti), 2 thick
//                  pillars (P1 left-centre, P2 at the right edge). Back: stone coping + railing, behind it (far layer) the teal river,
//                  the other bank with old houses + church tower, warm morning sun from the open right side (light shafts on the floor).
//                  Props: flattened cardboard bed + old blanket + bag pillow (BED), shopping cart with junk bags (CART), bottles at P1,
//                  puddles, pigeons, streetlamp (LAMP), weeds. Walkable strip x 1550..2300 kept free.
//  'bridgeWideMIL' the SAME bridge from outside, WIDE scale (people ≈ 250 px tall → ~20 % of frame at Z .9). Back: sky, skyline,
//                  big glass office tower (TOWER). Bridge across the frame: railing + lamps + tiny cars on top, rust-orange girder,
//                  stone piers in the river, right abutment with the dark arch (ARCH) — cardboard bed inside (BEDW, small).
//                  Front: sidewalk (WFLOOR) with lamps, bench, bin, street sign; curb; road with markings where the taxi stops (TAXI).
// Colour key: concrete grey-blue + rust-orange steel + teal river + warm morning sun. Text only German.
// Camera note (both kinds): at Z .8 use fx 1250..1350 and fy 800..870, otherwise the canvas edge shows. At Z 1: fx 1000..1600.
import {registerLoc,LW,LH,car,INK} from '../kit'
// ---- under the bridge (mid layer coords)
export const FLOOR=1430                                   // feet line for standing characters (640 px tall)
export const BED={x:1180,y:1345,x0:905,x1:1470}           // cardboard bed centre (lying Bruno: head at x0 side, blanket at x1 side)
export const CART={x:410,y:1345}                          // shopping cart (wheels on y)
export const BOTTLES={x:960,y:1222}                       // bottles at the foot of P1
export const P1={x:640,w:220},P2={x:2400,w:260}           // pillars front faces (y 455..1190)
export const DECK=385                                     // bottom edge of the main girder (everything above = bridge)
export const RIVER={y0:960,y1:1500,layer:0}               // river surface on the far layer (seen behind the railing)
export const RAIL={y:1045,x0:210,x1:2400}                 // railing top line (mid layer)
export const LAMP=[2150,585]                              // streetlamp head (mid layer) for night light passes
export const SUN=[2250,470]                               // sun on the far layer (morning)
export const PIGEONS=[[1650,1300],[1745,1318],[2260,1292]] // pigeons on the floor (mid); 2 more sit on the pipe at y 262
export const PUDDLE={x:1790,y:1388}                       // puddle in the walkable area (a dog can splash here)
// ---- wide view (mid layer coords)
export const WFLOOR=1272                                  // feet line on the sidewalk for wide shots (draw people ≈ 250 px tall)
export const TAXI={x:1150,y:1408,s:.8}                    // car(c,TAXI.x,TAXI.y,TAXI.s,col,dir) stops at the curb here
export const ROADW={y0:1322,y1:1500,lane:1462}            // road surface, dashed lane line
export const ARCH={x:2090,y:1195,w:460,top:670}           // dark arch under the bridge (centre x, ground y, width, top)
export const BEDW={x:2010,y:1188}                         // the cardboard bed inside the arch (small)
export const TOWER={x:1610,y:60,w:260}                    // glass office tower on the far layer (centre x, top y)
export const WLAMPS=[[760,640],[1560,640]],DECKLAMPS=[[160,175],[860,175],[1560,175],[2260,175]]

const tuft=(P,x,y,s=1,col='#5fa04a')=>{const {c,p}=P;c.save();c.translate(x,y);c.scale(s,s);p(col,4,-34,0,-24,-58,-12,-4,-2,-84,8,-4,22,-62,34,0);c.restore()}
const flower=(P,x,y,s=1)=>{const {line,o}=P;line('#4f8a3c',4,x,y,x+4*s,y-50*s);o(x+4*s,y-54*s,10*s,10*s,'#ffd23f',3)}
function pigeon(P,x,y,s=1,dir=1,peck=0){const {c,o,p,line}=P;c.save();c.translate(x,y);c.scale(s*dir,s)
 line('#e0705a',4,-8,-12,-10,0);line('#e0705a',4,8,-12,8,0)
 p('#5e647c',5,-30,-38,-74,-34,-36,-20);o(0,-32,40,25,'#8d93a8',5);o(-6,-36,22,14,'#a5abbe',0)
 const hy=peck?-22:-58,hx=peck?40:32;o(hx-10,hy+14,13,11,'#4fa98e',0);o(hx,hy,16,15,'#7f86a0',5);p('#e8a23a',3,hx+14,hy-2,hx+30,hy+4,hx+14,hy+8);o(hx+5,hy-4,3.5,3.5,INK,0)
 c.restore()}
function bottle(P,x,y,col,ang=0,s=1){const {c,r,line}=P;c.save();c.translate(x,y);c.rotate(ang);c.scale(s,s)
 r(-15,-72,30,72,col,5,9);r(-7,-100,14,30,col,4,3);r(-9,-106,18,8,'#d9d4c8',3,2);r(-12,-50,24,22,'#f2e6c8',3,3);line('#ffffff99',4,-7,-62,-7,-12);c.restore()}
function cart(P,x,y,s=1){const {c,r,o,p,line}=P;c.save();c.translate(x,y);c.scale(s,s)
 o(-120,-14,17,17,'#2a2238',5);o(105,-14,17,17,'#2a2238',5)
 line('#9aa5b2',8,-150,-92,-128,-30);line('#9aa5b2',8,132,-92,110,-30);r(-140,-46,262,14,'#9aa5b2',5,5)
 p('#8a97a855',6,-185,-255,175,-255,135,-92,-150,-92)
 // junk: bags, cardboard, umbrella, blanket roll
 c.save();c.translate(-30,-300);c.rotate(-.18);r(-40,-90,130,150,'#c9965a',5,4);line('#a8763c',4,-30,-40,80,-40);c.restore()
 o(-95,-282,85,58,'#2a2d3a',6);line('#55596b',4,-150,-300,-60,-322);p('#2a2d3a',5,-110,-336,-96,-360,-80,-336)
 o(55,-296,92,66,'#3a7bd5',6);line('#6fa6ff',4,10,-330,80,-345);p('#3a7bd5',5,40,-358,56,-386,72,-358)
 o(140,-262,48,44,'#e8e0d0',5);o(-150,-246,40,36,'#d8483a',5)
 line(INK,7,150,-330,40,-430);line('#e5302a',5,150,-330,40,-430);p('#e5302a',5,20,-445,60,-440,52,-418)
 for(let k=0;k<7;k++)line('#c9d3dc',4,-176+k*52,-252,-148+k*45,-96)
 for(let k=0;k<3;k++)line('#c9d3dc',4,-178+k*14,-210+k*48,170-k*12,-210+k*48)
 p('',6,-185,-255,175,-255,135,-92,-150,-92)
 line('#9aa5b2',9,175,-255,240,-278);r(230,-300,26,46,'#e5302a',5,8)
 c.restore()}
function house(P,x,base,w,h,col,roof,win='#8cb8d8'){const {r,p,line}=P;const y=base-h
 r(x,y,w,h,col,5)
 if(roof===1)p('#c8644a',5,x-12,y,x+w/2,y-w*.42,x+w+12,y);else if(roof===2){p('#6a7488',5,x-10,y,x+18,y-46,x+w-18,y-46,x+w+10,y);r(x+w*.3,y-38,26,30,win,3,3)}else r(x-10,y-18,w+20,22,'#8a8494',4,3)
 const nx=Math.max(1,Math.floor((w-30)/62)),ny=Math.max(1,Math.floor((h-80)/78))
 for(let a=0;a<nx;a++)for(let b=0;b<ny;b++){const wx=x+22+a*((w-44)/nx)+((w-44)/nx-34)/2,wy=y+28+b*78;r(wx,wy,34,46,win,3,3);line('#fffaf088',3,wx+17,wy+3,wx+17,wy+43)}
 r(x+w/2-20,base-62,40,62,'#5a4a62',4,6)}

registerLoc('bridgeMIL',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  // sky (morning), sun, clouds
  r(-20,-20,LW+40,LH+40,grad(0,0,0,930,'#7ec2ec','#c6e6f5','#ffdcae'),0)
  glow(SUN[0],SUN[1],620,'#fff0bccc');o(SUN[0],SUN[1],86,86,'#fff7d6',0);glow(SUN[0],SUN[1],200,'#ffffffcc')
  for(const [x,y,s] of [[300,380,1],[900,300,.8],[1500,420,.7],[2500,260,.9]]){o(x,y,170*s,46*s,'#ffffffdd',0);o(x+60*s,y-28*s,90*s,48*s,'#ffffffdd',0);o(x-70*s,y-10*s,70*s,36*s,'#ffffffdd',0)}
  // far city across the river: back row (pale) then front row with roofs, church tower, trees
  for(let k=0;k<16;k++){const x=-80+k*180,h=330+(k*97)%220;r(x,930-h,170,h,['#c9d6e4','#d9cfe0','#e2d9cc'][k%3],0)}
  r(760,330,90,600,'#e8dccb',5);p('#4f8a8a',5,750,330,805,170,860,330);line(INK,5,805,170,805,130);line(INK,5,790,145,820,145);o(805,420,34,34,'#fffaf0',4);line(INK,3,805,420,805,400,818,420)
  const HC=['#f2c9a0','#bcd9e8','#e9b8c4','#d3e6b8','#f3e2a0','#cbbbe6','#f0b49a']
  let x=-60;for(let k=0;x<LW+40;k++){const w=150+((k*53)%90),h=200+((k*71)%170);if(x+w>740&&x<880){x=890;continue}house(P,x,930,w,h,HC[k%7],k%3);x+=w+10}
  for(let k=0;k<18;k++)o(-40+k*155,925,70+(k%3)*12,48,k%2?'#5f9a52':'#4c8848',5)
  // quay wall of the other bank + river
  r(-20,915,LW+40,50,'#b9ad9c',5);for(let k=0;k<30;k++)line('#8d8273',3,k*90,918,k*90,962)
  r(-20,962,LW+40,560,grad(0,962,0,1500,'#53c4ba','#1f8a8e','#16727a'),5)
  for(let k=0;k<26;k++){const y=990+((k*37)%420),xx=(k*211)%LW;line('#bff3ea99',4,xx,y,xx+60+(k%4)*20,y)}
  for(let k=0;k<9;k++)line('#fff4c4cc',6,SUN[0]-70+k*14-(k%2)*20,980+k*34,SUN[0]-20+k*12,980+k*34)
  // small barge on the river
  p('#c84b3a',5,1260,1010,1560,1010,1530,1050,1290,1050);r(1440,975,80,36,'#f2e6c8',4,4);r(1300,995,120,16,'#6a5a72',3,3)
 }
 if(j===1){
  // ---- floor: embankment footpath (concrete slabs), stone coping, railing
  r(-20,1182,LW+40,340,grad(0,1182,0,1520,'#b6b2ba','#948fa0'),6)
  for(const y of [1228,1290,1366,1456])line('#7f7a8c66',3,-20,y,LW+20,y)
  for(let x=-1200;x<3900;x+=230)line('#7f7a8c55',3,1300+(x-1300)*.32,1186,x,1520)
  for(let k=0;k<7;k++){const x=150+k*380;line('#6f6a7c77',3,x,1240+(k%3)*60,x+40,1262+(k%3)*60,x+30,1290+(k%3)*60)}
  // morning sun patches on the floor (open right side)
  c.save();c.globalAlpha=.22;for(const [a,b] of [[1050,1500],[1650,2150]])p('#ffd894',0,a,1190,b,1190,b-360,1520,a-420,1520);c.restore()
  r(-20,1160,LW+40,26,'#cbc2b4',5)
  // litter: autumn leaves, cigarette butts, gum spots, drain grate, crushed can, paper cup
  for(let k=0;k<22;k++){const x=60+((k*389)%2500),y=1215+((k*173)%280);if(x>880&&x<1500&&y<1400)continue;const t=k%3
   if(t===0){c.save();c.translate(x,y);c.rotate(k);P.o(0,0,13,7,k%2?'#e0903a':'#c8643a',3);c.restore()}else if(t===1){P.line('#f2ead8',5,x,y,x+16,y-3);P.line('#e0a050',5,x+12,y-2,x+16,y-3)}else P.o(x,y,6,4,'#7f7a8c',0)}
  r(2005,1395,150,40,'#6f6a7c',5,6);for(let k=1;k<6;k++)line('#3a3650',4,2005+k*25,1398,2005+k*25,1432)
  c.save();c.translate(1560,1250);c.rotate(.4);r(-24,-16,48,32,'#2fb8d0',4,8);c.restore()
  c.save();c.translate(2330,1230);c.rotate(-1.3);p('#fffaf0',4,-18,-30,18,-30,12,24,-12,24);r(-20,-36,40,8,'#e5302a',3,3);c.restore()
  for(let x=230;x<RAIL.x1;x+=150){r(x-7,RAIL.y,14,118,'#3d6676',4,3);o(x,RAIL.y-4,10,8,'#3d6676',4)}
  line('#3d6676',10,RAIL.x0,RAIL.y,RAIL.x1,RAIL.y);line('#3d6676',7,RAIL.x0,RAIL.y+55,RAIL.x1,RAIL.y+55)
  line(INK,3,RAIL.x0,RAIL.y-6,RAIL.x1,RAIL.y-6);line('#7fb3c4',3,RAIL.x0,RAIL.y-2,RAIL.x1,RAIL.y-2)
  // ---- bridge deck overhead: slab underside, converging cross girders, pipe, main girder band
  r(-20,-20,LW+40,325,grad(0,-20,0,305,'#34405a','#55657e'),6)
  const vx=1300,vy=-900,at=(X,Y)=>vx+(X-vx)*((Y-vy)/(305-vy))
  for(let X=-700;X<=3300;X+=330){const a=X-34,b=X+34;p('#b8582f',5,a,305,b,305,at(b,-20),-20,at(a,-20),-20);p('#8a4024',0,b,305,b+22,305,at(b+22,-20),-20,at(b,-20),-20)
   for(let t=0;t<5;t++){const Y=20+t*60;o(at(X,Y),Y,3,3,'#e8a070',0)}}
  r(-20,150,LW+40,26,'#3a4660',5);line('#6e7c96',3,-20,156,LW+20,156)
  r(-20,244,LW+40,24,'#8a98aa',5,10);for(let x=60;x<LW;x+=340){r(x,236,18,40,'#5a667a',4,3)}
  line('#ffffff55',3,-20,250,LW+20,250)
  r(-20,300,LW+40,86,grad(0,300,0,386,'#d8763e','#b85a30'),6);r(-20,294,LW+40,16,'#e8955a',5);r(-20,374,LW+40,16,'#9a4a28',5)
  for(let x=20;x<LW;x+=120){line('#9a4a2899',6,x,312,x,374);o(x-30,322,3,3,'#ffd0a0',0);o(x-30,360,3,3,'#ffd0a0',0)}
  for(let k=0;k<14;k++){const x=(k*197)%LW;line('#7a3a2077',5,x,386,x+3,410+(k%4)*16)}
  glow(2300,340,520,'#ffd89066')
  pigeon(P,1210,244,.55,1);pigeon(P,1300,244,.55,-1);pigeon(P,520,244,.5,1)
  // ---- left abutment wall + sloped paving cone (graffiti)
  r(-20,386,236,800,grad(0,386,0,1186,'#8c97a6','#a4aebb'),6)
  for(let y=470;y<1160;y+=110)line('#76819066',3,-20,y,216,y)
  p('#b8c0ca',6,216,520,345,1172,216,1172);for(let k=1;k<6;k++)line('#93a0ae',3,216,520+k*110,216+k*21,1172)
  c.save();c.translate(105,780);c.rotate(-Math.PI/2);txt('HEIMAT?',0,0,62,'#ff6fae',INK);c.restore()
  o(100,1030,70,44,'#2fc4c4',5);o(150,1000,46,34,'#ffd23f',5);txt('JA',118,1022,40,'#ffffff',INK)
  line('#5a667a',5,60,470,60,620);line('#5a667a',5,60,620,140,640)
  // ---- pillars (front face grey-blue, right face warm in the sun), capital, plinth, stains, graffiti
  const pillar=(x,w)=>{o(x+w/2+40,1192,w*.85,18,'rgba(20,16,36,.35)',0)
   r(x-26,386,w+52+40,66,'#bcc4ce',6);p('#e2c9a2',6,x+w,452,x+w+42,440,x+w+42,1160,x+w,1176)
   r(x,452,w,724,grad(x,0,x+w,0,'#94a0ae','#aeb8c4'),6)
   for(let k=0;k<4;k++){const sx=x+20+k*w/4;c.save();c.globalAlpha=.25;r(sx,452,16+(k%2)*10,120+k*70,'#4a5266',0,8);c.restore()}
   for(let y=560;y<1150;y+=150)line('#7c879566',3,x+4,y,x+w-4,y)
   r(x-22,1128,w+44+42,58,'#868f9e',6,4)}
  pillar(P1.x,P1.w);pillar(P2.x,P2.w)
  // P1 graffiti: abstract bubbles + short word, a torn notice
  o(P1.x+80,820,62,40,'#7a5cff',5);o(P1.x+150,850,52,36,'#ff8a3d',5);txt('NIX',P1.x+112,836,52,'#ffffff',INK)
  c.save();c.translate(P1.x+110,620);c.rotate(.05);r(-60,-70,120,140,'#fffaf0',4,3);line('#b9b2a4',4,-40,-30,40,-30);line('#b9b2a4',4,-40,0,40,0);line('#b9b2a4',4,-40,30,20,30);p('#e9e2d2',3,30,70,60,70,60,40);c.restore()
  line('#5c3aa0',6,P2.x+40,700,P2.x+90,640,P2.x+140,720,P2.x+200,650);o(P2.x+130,900,70,42,'#2fc4c4',5);txt('LOS!',P2.x+130,900,48,'#ffd23f',INK)
  // weeds at walls and pillar feet
  for(const [x,y,s] of [[250,1178,1],[330,1180,.8],[P1.x-30,1186,.9],[P1.x+P1.w+70,1186,1.1],[P2.x-30,1186,1],[1420,1186,.7],[2020,1184,.8]])tuft(P,x,y,s)
  flower(P,P1.x+P1.w+90,1186,1);flower(P,280,1180,.9);flower(P,P2.x-50,1186,.8)
  // streetlamp (old lantern) at the railing
  r(LAMP[0]-12,LAMP[1]+70,24,1176-LAMP[1]-70,'#3d4a5c',5,4);r(LAMP[0]-26,1140,52,40,'#3d4a5c',5,6)
  p('#3d4a5c',5,LAMP[0]-40,LAMP[1],LAMP[0]+40,LAMP[1],LAMP[0]+26,LAMP[1]+70,LAMP[0]-26,LAMP[1]+70);r(LAMP[0]-24,LAMP[1]+8,48,52,'#fff1c4',4,4)
  p('#3d4a5c',5,LAMP[0]-50,LAMP[1],LAMP[0],LAMP[1]-40,LAMP[0]+50,LAMP[1]);o(LAMP[0],LAMP[1]-46,8,8,'#3d4a5c',4)
  // puddles (reflect the sky)
  for(const [x,y,a,b] of [[PUDDLE.x,PUDDLE.y,170,26],[560,1478,120,18],[2320,1452,90,14]]){o(x,y,a,b,'#9fd4ea',4,0,'#6f8aa0');line('#ffffffcc',4,x-a*.5,y-4,x-a*.1,y-6);line('#ffffff88',3,x+a*.2,y+6,x+a*.45,y+5)}
  // shopping cart, bottles, pigeons
  o(CART.x+20,CART.y+4,200,20,'rgba(20,16,36,.3)',0);cart(P,CART.x,CART.y,1)
  bottle(P,BOTTLES.x,BOTTLES.y,'#3f9a5a');bottle(P,BOTTLES.x+44,BOTTLES.y+6,'#9a5a2a',0,.9);bottle(P,BOTTLES.x+110,BOTTLES.y+20,'#3f9a5a',1.45,.9)
  r(BOTTLES.x-70,BOTTLES.y-40,44,46,'#c9ced6',4,6);line('#9aa3ad',3,BOTTLES.x-70,BOTTLES.y-26,BOTTLES.x-26,BOTTLES.y-26)
  pigeon(P,PIGEONS[0][0],PIGEONS[0][1],.9,1,1);pigeon(P,PIGEONS[1][0],PIGEONS[1][1],.9,-1);pigeon(P,PIGEONS[2][0],PIGEONS[2][1],.85,1)
  for(let k=0;k<8;k++)o(1690+k*16,1320+(k%3)*8,4,3,'#e8d6a0',0)
  // ---- the cardboard bed: flattened boxes, bag pillow, old blanket, newspaper, can with candle
  o(BED.x,BED.y+26,330,30,'rgba(20,16,36,.35)',0)
  p('#c08a4e',6,BED.x0,BED.y+30,BED.x0+30,BED.y-26,BED.x+10,BED.y-34,BED.x+20,BED.y+34)
  p('#cf9a5c',6,BED.x-20,BED.y+34,BED.x-30,BED.y-30,BED.x1-30,BED.y-24,BED.x1,BED.y+28)
  r(BED.x-40,BED.y-28,24,60,'#e6d6b4',0);line('#a06a34',3,BED.x0+60,BED.y-10,BED.x-80,BED.y-14)
  txt('OBEN ↑',BED.x+150,BED.y-2,28,'#7a4a24',0);txt('ZERBRECHLICH',BED.x0+170,BED.y+10,22,'#7a4a24',0)
  o(BED.x0+70,BED.y-26,72,32,'#2a2d3a',5);p('#2a2d3a',4,BED.x0+130,BED.y-40,BED.x0+152,BED.y-52,BED.x0+142,BED.y-28)
  c.save();c.translate(BED.x1-80,BED.y-6);c.beginPath();c.moveTo(-120,30);c.bezierCurveTo(-130,-40,-40,-58,10,-40);c.bezierCurveTo(60,-60,110,-30,100,30);c.closePath()
  c.fillStyle='#6f8a6a';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.restore()
  r(BED.x1-150,BED.y-40,46,34,'#b8604a',4,4);r(BED.x1-70,BED.y-30,40,30,'#d9b25a',4,4);line('#4f6a4c',3,BED.x1-190,BED.y,BED.x1-120,BED.y-30,BED.x1-60,BED.y+10)
  c.save();c.translate(BED.x0-60,BED.y+14);c.rotate(-.12);r(-50,-20,100,40,'#ece6da',4,2);line('#a8a294',3,-40,-8,40,-8);line('#a8a294',3,-40,4,30,4);c.restore()
  r(BED.x1+30,BED.y-36,34,44,'#c9ced6',4,4);r(BED.x1+42,BED.y-60,10,26,'#fffaf0',3,3);o(BED.x1+47,BED.y-70,5,8,'#ffb040',0)
  // light shafts from the open side (soft haze)
  c.save();for(const [a,b] of [[1500,1700],[1880,2120],[2230,2380]]){c.globalAlpha=.1;p(grad(0,386,0,1500,'#fff0c0','#fff0c000'),0,a,386,b,386,b-420,1500,a-520,1500)};c.restore()
 }
 if(j===2){
  tuft(P,40,1520,1.8,'#4c8848');tuft(P,150,1530,1.3,'#5fa04a');tuft(P,2520,1525,1.7,'#4c8848');tuft(P,2420,1530,1.2,'#5fa04a')
  c.save();c.translate(2250,1500);c.rotate(.3);r(-34,-22,68,44,'#d8483a',5,8);line('#f2e6c8',4,-20,-6,20,-6);c.restore()
  p('#c08a4e',6,-40,1490,220,1470,260,1540,-40,1540)
 }
})

registerLoc('bridgeWideMIL',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,960,'#6fb8ea','#bfe3f6','#ffdcae'),0)
  glow(360,330,560,'#fff0bccc');o(360,330,80,80,'#fff7d6',0)
  for(const [x,y,s] of [[900,220,1],[1900,160,.8],[2400,330,.7],[150,520,.6]]){o(x,y,170*s,44*s,'#ffffffdd',0);o(x+60*s,y-26*s,90*s,46*s,'#ffffffdd',0);o(x-70*s,y-10*s,70*s,34*s,'#ffffffdd',0)}
  // far skyline (pale), crane, glass office tower, second tower, front row of houses
  for(let k=0;k<18;k++){const x=-80+k*160,h=260+(k*113)%300;r(x,960-h,150,h,['#c4d2e2','#d6cde0','#dfd6ca'][k%3],0);for(let b=0;b<Math.floor(h/60)-1;b++)r(x+20,960-h+20+b*60,110,10,'#b0bfd2',0)}
  line('#e8a23a',8,420,960,420,260);line('#e8a23a',8,330,270,620,270);line('#e8a23a',4,420,280,600,330);line('#e8a23a',3,600,272,600,420);r(590,420,20,26,'#5a6870',3)
  r(2050,360,200,600,grad(0,360,0,960,'#9fc0dc','#7ea2c4'),5);r(2090,330,120,34,'#6f8aa8',4);for(let a=0;a<4;a++)line('#cfe6f888',4,2070+a*50,380,2070+a*50,950)
  const tx=TOWER.x-TOWER.w/2,ty=TOWER.y
  p('#2f5f8c',5,tx+TOWER.w,ty+40,tx+TOWER.w+60,ty+70,tx+TOWER.w+60,960,tx+TOWER.w,960)
  r(tx,ty+40,TOWER.w,920-ty,grad(tx,0,tx+TOWER.w,0,'#5fb6ea','#bfe8ff','#4f9ed8'),6)
  p('#8ad0f4',5,tx,ty+40,tx+TOWER.w*.55,ty-30,tx+TOWER.w,ty+40);line(INK,4,tx+TOWER.w*.55,ty-30,tx+TOWER.w*.55,ty-90)
  for(let a=1;a<6;a++)line('#2f6f9e88',3,tx+a*TOWER.w/6,ty+50,tx+a*TOWER.w/6,958);for(let y=ty+90;y<950;y+=46)line('#2f6f9e66',2,tx+4,y,tx+TOWER.w-4,y)
  c.save();c.globalAlpha=.45;p('#ffffff',0,tx+30,ty+80,tx+90,ty+80,tx+20,ty+520,tx+4,ty+520);p('#ffffff',0,tx+130,ty+300,tx+160,ty+300,tx+110,ty+700,tx+90,ty+700);c.restore()
  r(tx+40,ty+120,TOWER.w-80,46,'#1e3a5a',4,6)
  const HC=['#f2c9a0','#bcd9e8','#e9b8c4','#d3e6b8','#f3e2a0','#cbbbe6','#f0b49a']
  let x=-60;for(let k=0;x<LW+40;k++){const w=120+((k*53)%80),h=150+((k*71)%120);house(P,x,960,w,h,HC[k%7],k%3);x+=w+8}
  for(let k=0;k<20;k++)o(-40+k*140,955,60+(k%3)*10,38,k%2?'#5f9a52':'#4c8848',5)
  r(-20,950,LW+40,40,'#b9ad9c',5);for(let k=0;k<30;k++)line('#8d8273',3,k*90,952,k*90,988)
  r(-20,988,LW+40,540,grad(0,988,0,1500,'#53c4ba','#1f8a8e','#16727a'),5)
  for(let k=0;k<30;k++){const y=1010+((k*37)%440),xx=(k*211)%LW;line('#bff3ea99',4,xx,y,xx+60+(k%4)*20,y)}
  for(let k=0;k<8;k++)line('#fff4c4cc',6,320+k*10-(k%2)*20,1010+k*30,370+k*8,1010+k*30)
  p('#3a7bd5',5,1350,1060,1620,1060,1595,1095,1375,1095);r(1500,1030,70,32,'#f2e6c8',4,4)
 }
 if(j===1){
  // left edge: old embankment house corner (keeps the frame edge painted)
  r(-20,-20,220,1220,'#f0dca6',6);r(-30,-30,240,30,'#8a6a5a',5)
  for(let b=0;b<5;b++){r(40,60+b*210,100,140,'#7fb0d6',5,4);line('#fffaf0',5,90,64+b*210,90,196+b*210);r(32,198+b*210,116,14,'#fffaf0',4)}
  r(50,1060,90,135,'#6a4a3a',5,6)
  // right edge: Altbau behind the bridge end
  r(2380,-20,260,420,'#e9b8c4',6);for(let b=0;b<2;b++)for(let a=0;a<2;a++){r(2420+a*110,40+b*150,70,100,'#7fb0d6',5,4);line('#fffaf0',4,2455+a*110,44+b*150,2455+a*110,136+b*150)}
  // bridge: lamps + tiny cars on top, balustrade, slab, rust-orange girder with haunches, stone piers, abutment with arch
  for(const [lx,ly] of DECKLAMPS){line('#3d4a5c',8,lx,350,lx,ly);line('#3d4a5c',6,lx,ly,lx+30,ly-10);o(lx+34,ly-4,14,10,'#fff1c4',4)}
  car(c,560,350,.32,'#e5302a',1);car(c,1180,350,.3,'#ffcf3f',-1);car(c,1900,350,.32,'#2fb8d0',1)
  r(-20,300,LW+40,14,'#d9dde4',5);for(let xx=0;xx<LW;xx+=44)line('#9aa3ad',5,xx,314,xx,346);r(-20,342,LW+40,14,'#c9ced6',5)
  r(-20,356,LW+40,30,'#c4cad3',6)
  const piers=[[380,130],[1180,140]],spans=[[-400,380],[510,1180],[1320,1770]]
  r(-20,386,LW+40,96,grad(0,386,0,482,'#d8763e','#b85a30'),6);for(let xx=10;xx<LW;xx+=70)line('#9a4a2899',5,xx,396,xx,474)
  for(const [a,b] of spans){c.beginPath();c.moveTo(a,480);for(let t=0;t<=20;t++){const X=a+(b-a)*t/20;c.lineTo(X,482+110*(1-Math.sin(Math.PI*t/20))**2)}c.lineTo(b,480);c.closePath();c.fillStyle='#b85a30';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()}
  for(const [px,w] of piers){r(px-16,590,w+32,40,'#d3c8b8',5);r(px,628,w,560,grad(px,0,px+w,0,'#bdb2a2','#d6ccbe'),6)
   for(let y=680;y<1180;y+=60)line('#9a8f80',3,px,y,px+w,y);for(let y=650;y<1180;y+=120){line('#9a8f80',3,px+w/2,y,px+w/2,y+60)}
   c.save();c.globalAlpha=.3;r(px+8,628,20,300,'#5a5a66',0,6);c.restore()}
  // abutment
  r(1770,386,LW+20-1770,810,grad(0,386,0,1196,'#c8bcac','#b4a896'),6)
  for(let y=440;y<1190;y+=62){line('#9a8f80',3,1770,y,LW,y);for(let xx=1770+((y/62)%2)*60;xx<LW;xx+=120)line('#9a8f80',3,xx,y,xx,y+62)}
  r(1760,380,LW,26,'#d9ced0',5)
  const ax=ARCH.x,aw=ARCH.w/2,spr=ARCH.top+aw
  c.beginPath();c.moveTo(ax-aw,ARCH.y);c.lineTo(ax-aw,spr);c.arc(ax,spr,aw,Math.PI,0);c.lineTo(ax+aw,ARCH.y);c.closePath()
  c.fillStyle=grad(0,ARCH.top,0,ARCH.y,'#14182a','#262c40');c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke()
  c.save();c.clip()
  c.beginPath();c.moveTo(ax-80,1130);c.lineTo(ax-80,1030);c.arc(ax,1030,80,Math.PI,0);c.lineTo(ax+80,1130);c.closePath();c.fillStyle=grad(0,950,0,1130,'#cfeefc','#7fd0c8');c.fill();c.lineWidth=4;c.strokeStyle='#0c0f1c';c.stroke()
  p('#3a3e52',0,ax-aw,ARCH.y,ax+aw,ARCH.y,ax+80,1130,ax-80,1130)
  glow(ax,1080,200,'#bfe8ff55')
  // bed inside (small): cardboard, blanket, cart, bottle
  p('#b8884f',4,BEDW.x-135,BEDW.y,BEDW.x-118,BEDW.y-18,BEDW.x+118,BEDW.y-18,BEDW.x+135,BEDW.y);o(BEDW.x+80,BEDW.y-18,50,16,'#5f7a5c',3);o(BEDW.x-100,BEDW.y-18,28,11,'#2a2d3a',3)
  cart(P,ARCH.x+150,1180,.3);bottle(P,BEDW.x-120,BEDW.y,'#3f9a5a',0,.3)
  c.restore()
  // voussoir ring around the arch
  c.beginPath();c.arc(ax,spr,aw+34,Math.PI,0);c.lineWidth=30;c.strokeStyle='#d6ccbe';c.stroke();c.lineWidth=5;c.strokeStyle=INK;c.beginPath();c.arc(ax,spr,aw+50,Math.PI,0);c.stroke()
  for(let k=0;k<=12;k++){const a=Math.PI+k*Math.PI/12;line('#9a8f80',3,ax+Math.cos(a)*(aw+6),spr+Math.sin(a)*(aw+6),ax+Math.cos(a)*(aw+48),spr+Math.sin(a)*(aw+48))}
  o(1910,560,64,38,'#ff6fae',5);txt('NIX',1910,560,40,'#ffffff',INK);txt('HEIMAT?',2380,560,44,'#2fc4c4',INK);line('#5c3aa0',5,1840,900,1880,860,1910,920,1940,870)
  // tree on the sidewalk (left)
  r(300,880,40,330,'#7a5236',5,6);for(const [tx,ty,rr] of [[320,640,170],[230,760,120],[430,760,130],[320,830,110]])o(tx,ty,rr,rr*.82,'#5aa04e',6);o(280,600,70,50,'#7cc062',0);o(400,700,50,36,'#7cc062',0)
  // embankment railing + coping (left of the abutment)
  r(190,1168,1580,28,'#d3cabc',5)
  for(let xx=210;xx<1770;xx+=110)r(xx-5,1090,10,80,'#3d6676',3,3);line('#3d6676',8,190,1092,1770,1092);line('#3d6676',5,190,1134,1770,1134)
  // sidewalk, curb, road
  r(-20,1195,LW+40,110,grad(0,1195,0,1305,'#ddd5cc','#c8beb6'),6);for(let xx=-200;xx<LW+200;xx+=120)line('#a8a09866',3,xx,1198,xx-20,1302)
  r(-20,1300,LW+40,22,'#eee8e0',5)
  r(-20,1322,LW+40,200,grad(0,1322,0,1520,'#5c586e','#47435a'),6)
  for(let xx=-40;xx<LW;xx+=220)r(xx,ROADW.lane-6,120,12,'#f4f0e8',3,3)
  r(-20,1336,LW+40,6,'#f4f0e8',0)
  o(1900,1410,70,16,'#3a3650',4);for(let k=-2;k<=2;k++)line('#2a2640',3,1900+k*24,1398,1900+k*24,1422)
  r(620,1324,90,14,'#2a2640',3,2)
  // street furniture on the sidewalk
  for(const [lx,ly] of WLAMPS){r(lx-8,ly,16,1250-ly,'#3d4a5c',4,4);r(lx-18,1236,36,20,'#3d4a5c',4,4);c.beginPath();c.moveTo(lx,ly+10);c.quadraticCurveTo(lx,ly-40,lx+60,ly-36);c.lineWidth=12;c.strokeStyle=INK;c.stroke();c.lineWidth=7;c.strokeStyle='#3d4a5c';c.stroke();r(lx+44,ly-36,48,16,'#fff1c4',4,6)}
  r(400,1200,170,14,'#9a6a3a',4,4);r(400,1180,170,14,'#9a6a3a',4,4);r(400,1214,170,14,'#9a6a3a',4,4);line('#3d4a5c',6,410,1228,410,1258);line('#3d4a5c',6,560,1228,560,1258)
  r(1000,1180,60,80,'#2f8a5a',5,8);r(994,1172,72,14,'#24704a',4,4)
  r(1694,1040,10,220,'#5a6878',4,3);r(1610,1030,180,48,'#2b5fa8',5,6);txt('UFERSTRASSE',1700,1055,22,'#ffffff',0)
  for(const xx of [1240,1340,1440])r(xx-10,1236,20,40,'#8a93a0',4,6)
  pigeon(P,880,1088,.28,1);pigeon(P,940,1088,.28,-1);pigeon(P,700,298,.25,1)
 }
 if(j===2){
  o(-60,1520,260,170,'#3e6d3f',7);o(80,1470,150,100,'#4f8a4c',6)
  r(2470,1360,40,170,'#8a93a0',6,10);r(2462,1380,56,12,'#e5302a',4,4)
 }
})
