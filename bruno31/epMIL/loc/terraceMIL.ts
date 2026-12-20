// terraceMIL — rooftop terrace of the glass tower (the skyscraper Bruno buys) at SUNSET, finale moral + CTA. Two kinds in this file:
//  'terraceMIL'  layer 0: sunset sky (navy → violet → pink → orange → gold), sun sinking at the horizon, pink clouds, birds; the city FAR
//                BELOW seen from above: rooftop blocks with lit windows, the river (sunset reflection) and the rust-orange BRIDGE (BRIDGEF)
//                where Bruno lived — visible small through the glass balustrade. Two navy neighbour towers rise left/right.
//                layer 1: wooden deck (planks converge to the horizon), glass balustrade with steel top rail (RAIL), left edge = penthouse
//                glass wall with warm interior light, right edge = wooden pergola post + beam with festoon string lights, olive trees in
//                planters, lounge chair, small table with lantern. Walkable strip x 850..1950 kept free (hero scale 640 px at FLOOR).
//                layer 2: blurred olive leaves bottom-left, planter corner bottom-right.
//  'towerMIL'    street-level view of the SAME glass tower (vision: soup kitchen on the ground floor). Sunny. Glass curtain wall up to the
//                top of the frame, ground floor with big glass doors (DOOR) and an empty sign board (SIGN) the scene fills with text,
//                sidewalk (TFLOOR, hero scale 640), neighbour Altbau left/right, bench, bike stand, planters, lamp.
// Camera: terrace — at Z .8 use fx 1250..1350, fy 800..880 (mid-layer edges cover the far layer). Far-layer point (X,Y) is centred with
//         fx = 1300+(X-1300)/.55, fy = 930+(Y-930)/.55. tower — Z ≥ .82, fx 1100..1500.
import {registerLoc,LW,LH,INK} from '../kit'
export const FLOOR=1430                       // feet line on the deck (hero 640 px)
export const RAIL=1035                        // top of the steel balustrade rail (mid layer); glass from RAIL to DECKY
export const DECKY=1215                       // where the deck meets the balustrade
export const SUNF=[1720,800]                  // sun on the far layer (half sunk at HORIZ)
export const HORIZ=820                        // horizon on the far layer
export const BRIDGEF={x:1060,y:1080}          // the old bridge far below (far layer centre of the girder)
export const BOTTLE=[1560,1425]               // spot on the deck where an empty bottle lies (mid layer)
export const LIGHTS=[[300,120],[2380,120]]    // festoon string ends (mid layer) — bulbs drawn in layer 1
// tower street view
export const TFLOOR=1430
export const DOOR={x:1300,y:1215,w:520,h:360} // glass entrance (centre x, bottom y)
export const SIGN={x:1300,y:760,w:1040,h:150} // sign board above the entrance (centre) — empty, the scene writes on it
export const QUEUE=[[620,1430],[820,1440],[1010,1425]] // where people line up toward the door (mid)

const birds=(P,x,y,s)=>{const {line}=P;line(INK,4,x-14*s,y-6*s,x,y,x+14*s,y-6*s)}
function olive(P,x,y,s=1){const {r,o,line}=P
 r(x-90*s,y-150*s,180*s,150*s,'#e9e2d6',6,10);r(x-96*s,y-160*s,192*s,24*s,'#cfc6b8',5,6)
 line('#6a4a2a',12*s,x,y-150*s,x-10*s,y-330*s,x+8*s,y-420*s)
 for(const [dx,dy,a,b] of [[-80,-420,90,60],[60,-450,100,64],[-10,-520,110,70],[100,-370,70,46],[-110,-350,70,46],[20,-400,80,50]])o(x+dx*s,y+dy*s,a*s,b*s,'#7a9a52',6)
 for(let k=0;k<14;k++)o(x+((k*53)%200-100)*s,y+(-340-(k*37)%190)*s,12*s,7*s,'#a8c47a',0,k)}
registerLoc('terraceMIL',(c,j,P)=>{
 const {r,o,p,line,glow,grad,rnd}=P
 if(j===0){
  r(-20,-20,LW+40,HORIZ+40,grad(0,0,0,HORIZ,'#232a66','#5a3f8e','#c0558a','#ff7a5a','#ffb04a','#ffe08a'),0)
  glow(SUNF[0],SUNF[1],900,'#ffcf7ab0');glow(SUNF[0],SUNF[1],360,'#fff0c0ff')
  o(SUNF[0],SUNF[1],130,130,'#fff3c0',0)
  for(const [x,y,w] of [[300,260,300],[820,170,240],[1400,330,320],[2250,240,280],[1000,520,200],[2050,560,240],[520,600,180],[1650,640,260]]){
   o(x,y,w,28,'#ff9fa6aa',0);o(x-w*.3,y-20,w*.45,24,'#ffc0b4aa',0);o(x+w*.35,y-12,w*.35,20,'#ffd6c0aa',0)}
  for(const [x,y,s] of [[700,380,1],[760,350,.8],[820,400,.9],[1250,300,.7],[1290,280,.6]])birds(P,x,y,s)
  // city far below: haze band, rows of rooftop blocks getting bigger toward the bottom, lit windows
  r(-20,HORIZ-6,LW+40,LH-HORIZ+30,grad(0,HORIZ,0,LH,'#b0709a','#6a4a86','#3a2f62'),0)
  for(let row=0;row<9;row++){const y=HORIZ+12+row*row*9+row*14,h=16+row*9,s=.4+row*.18
   for(let x=-60+((row*97)%120);x<LW+60;){const w=(60+rnd()*90)*s
    r(x,y,w,h,['#5a4a86','#6a4a7e','#4a3e74','#7a5a8a'][(row+Math.floor(x))%4],row>3?3:0)
    r(x,y,w,Math.max(3,h*.22),'#ff9a6a66',0)
    if(row>1)for(let a=0;a<w/22-1;a++)if(rnd()<.45)r(x+8+a*22,y+h*.45,8*s+2,6*s+2,rnd()<.5?'#ffd77a':'#ffb45a',0)
    x+=w+6*s}}
  // river winding from the bottom left to the horizon (sunset reflection)
  c.save();c.beginPath();c.moveTo(1290,HORIZ+8);c.bezierCurveTo(1200,900,1260,960,1080,1030);c.bezierCurveTo(880,1110,760,1250,520,LH+30);c.lineTo(980,LH+30)
  c.bezierCurveTo(1100,1260,1180,1130,1240,1060);c.bezierCurveTo(1320,970,1300,900,1320,HORIZ+8);c.closePath()
  c.fillStyle=grad(0,HORIZ,0,LH,'#ffcf8a','#4fb8c0','#2a8a9a');c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
  c.globalAlpha=.7;for(let k=0;k<16;k++){const y=HORIZ+30+k*k*2.6;line('#fff2c8',3,1180-k*22,y,1230-k*18,y)}c.restore()
  // the old bridge (rust-orange girder, piers, tiny lamps) across the river
  const B=BRIDGEF
  for(const dx of [-220,0,220])r(B.x+dx-14,B.y+10,28,70,'#9a8e80',3)                         // stone piers in the water
  for(const dx of [-330,-110,110]){c.beginPath();c.moveTo(B.x+dx,B.y+4);c.quadraticCurveTo(B.x+dx+110,B.y-40,B.x+dx+220,B.y+4);c.lineTo(B.x+dx+220,B.y+16);c.quadraticCurveTo(B.x+dx+110,B.y-20,B.x+dx,B.y+16);c.closePath();c.fillStyle='#d0642e';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke()}
  r(B.x-350,B.y-34,700,16,'#b9ad9c',4);r(B.x-350,B.y-18,700,20,'#d0642e',4)                 // deck + rust-orange girder
  for(let k=0;k<8;k++){line(INK,3,B.x-320+k*91,B.y-34,B.x-320+k*91,B.y-56);o(B.x-320+k*91,B.y-58,5,5,'#ffe6a0',2)}
  line(INK,3,B.x-350,B.y-46,B.x+350,B.y-46)
  r(B.x-200,B.y-50,30,14,'#e5302a',2,3);r(B.x+120,B.y-50,30,14,'#3a7bd5',2,3)                  // tiny cars
  glow(B.x,B.y,220,'#ffd08a55')
  // two navy neighbour towers (left and right), lit windows, warm rim
  for(const [x,w,top] of [[-40,330,260],[2260,380,180]]){r(x,top,w,LH-top+20,grad(x,0,x+w,0,'#2b2f63','#1c2148'),6)
   r(x+(x<0?w*.72:0),top,w*.28,LH-top+20,'#ff9a5a40',0)
   for(let a=0;a<Math.floor(w/40)-1;a++)for(let b=0;b<Math.floor((LH-top)/52)-1;b++)if(rnd()<.45)r(x+22+a*40,top+30+b*52,18,26,rnd()<.5?'#ffd77a':'#ffb45a',0)
   line(INK,5,x+w/2,top,x+w/2,top-110);o(x+w/2,top-112,7,7,'#ff5a5a',3)}
 }
 if(j===1){
  // deck: warm wooden planks converging to the horizon, sunset sheen
  r(-20,DECKY,LW+40,LH-DECKY+30,grad(0,DECKY,0,LH,'#c27a46','#a05e34','#7a4426'),6)
  for(let k=-14;k<=14;k++){const x=1300+k*150;line('#5a3018',4,1300+k*60,DECKY,x+(x-1300)*.9,LH)}
  for(const y of [1250,1300,1365,1450])line('#5a301866',3,-20,y,LW+20,y)
  c.save();c.globalAlpha=.4;o(1720,1290,520,60,'#ffd08a',0);c.restore()
  // balustrade: glass panels (tinted, reflections) between steel posts, top rail
  c.save();c.globalAlpha=.22;r(-20,RAIL,LW+40,DECKY-RAIL,'#bfe8ff',0);c.restore()
  c.save();c.globalAlpha=.25;for(let x=-100;x<LW;x+=260)p('#ffffff',0,x+40,RAIL+12,x+80,RAIL+12,x+30,DECKY-6,x-10,DECKY-6);c.restore()
  for(let x=-60;x<LW+60;x+=260)r(x-9,RAIL,18,DECKY-RAIL,'#8a93a8',5)
  r(-20,RAIL-14,LW+40,22,grad(0,RAIL-14,0,RAIL+8,'#e8ecf2','#9aa3b8'),5,8);line('#fff6d0',3,-20,RAIL-10,LW+20,RAIL-10)
  r(-20,DECKY-10,LW+40,16,'#6a7088',4)
  // left edge: penthouse glass wall with warm interior (covers the far layer edge)
  r(-40,-40,330,DECKY+50,grad(-40,0,290,0,'#3a2a3a','#5a3a3a'),7)
  for(let y=40;y<DECKY;y+=170){r(-20,y,290,150,grad(0,y,0,y+150,'#ffcf8a','#ff9a5a'),5,4)}
  for(let y=60;y<DECKY;y+=170)o(130,y+20,26,10,'#fff6d0',3),glow(130,y+40,120,'#fff0c088')
  c.save();c.globalAlpha=.3;for(let k=0;k<4;k++)p('#ffffff',0,k*80-20,0,k*80+20,0,k*80-80,DECKY,k*80-120,DECKY);c.restore()
  r(270,-40,30,DECKY+50,'#1e1a2a',6)
  // right edge: pergola post + beam (covers the far layer edge)
  r(2330,-40,320,DECKY+60,grad(2330,0,2650,0,'#7a4a2a','#5a341c'),7);for(let y=80;y<DECKY;y+=140)line('#4a2a14',4,2350,y,2630,y)
  r(-20,40,LW+40,60,grad(0,40,0,100,'#8a5a32','#5a341c'),7);for(let x=60;x<LW;x+=240)r(x-14,30,28,80,'#4a2a14',4)
  // festoon string lights (two sagging strings)
  for(const [y0,sag] of [[100,140],[100,250]]){c.beginPath();c.moveTo(300,y0);c.quadraticCurveTo(1340,y0+sag*2,2380,y0);c.lineWidth=4;c.strokeStyle=INK;c.stroke()
   for(let k=1;k<20;k++){const u=k/20,x=(1-u)*(1-u)*300+2*u*(1-u)*1340+u*u*2380,y=(1-u)*(1-u)*y0+2*u*(1-u)*(y0+sag*2)+u*u*y0
    line(INK,3,x,y,x,y+14);glow(x,y+28,60,'#ffe6a0aa');o(x,y+28,11,14,'#fff2b0',3)}}
  // olive trees in planters, lounge chair, side table with lantern
  olive(P,520,1300,1.05);olive(P,2160,1310,1.1)
  p('#e9e2d6',6,1990,1250,2120,1250,2150,1330,1960,1330);p('#f4efe6',6,1990,1250,1960,1330,1930,1240,1960,1160);r(1940,1330,14,50,'#5a341c',4);r(2130,1330,14,50,'#5a341c',4)
  o(780,1280,70,14,'#3a2a2a',5);r(774,1280,12,110,'#3a2a2a',4);o(780,1392,46,10,'#3a2a2a',4)
  r(752,1214,56,66,'#2a2a34',5,8);r(760,1222,40,50,'#ffd878',3,4);glow(780,1246,140,'#ffd07a99');p('#2a2a34',4,748,1214,780,1190,812,1214)
  // soft contact shadows of the planters
  c.save();c.globalAlpha=.25;o(520,1306,140,16,'#000',0);o(2160,1316,150,16,'#000',0);c.restore()
 }
 if(j===2){
  c.save();c.filter='blur(2px)';for(const [x,y,a] of [[-60,1420,-.5],[80,1490,.3],[-100,1290,-.9],[170,1420,.8],[30,1360,0]])o(x,y,170,64,'#5f7a3c',7,a)
  r(2380,1360,320,200,'#e9e2d6',7,10);o(2480,1330,120,60,'#6f8a44',6);c.restore()
 }
})
// ---- street view of the tower (vision: SUPPENKÜCHE on the ground floor)
registerLoc('towerMIL',(c,j,P)=>{
 const {r,o,p,line,glow,grad,rnd}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,1100,'#5fb6ea','#a8dcf6','#ffe6b0'),0)
  glow(2200,200,500,'#fff3c8cc');o(2200,200,80,80,'#fff7d6',0)
  for(const [x,y,s] of [[500,200,1],[1700,140,.8]]){o(x,y,170*s,44*s,'#ffffffdd',0);o(x+60*s,y-26*s,90*s,46*s,'#ffffffdd',0)}
  for(let k=0;k<16;k++){const x=-80+k*175,h=300+(k*113)%400;r(x,1150-h,160,h,['#c4d2e2','#d6cde0','#dfd6ca'][k%3],0)}
 }
 if(j===1){
  // sidewalk + curb
  r(-20,1200,LW+40,330,grad(0,1200,0,1500,'#d8cfc0','#b8ae9e'),6)
  for(let x=-200;x<LW+200;x+=180)line('#9a907f',3,x,1205,1300+(x-1300)*1.5,LH)
  for(const y of [1260,1340,1440])line('#9a907f88',3,-20,y,LW+20,y)
  // neighbour Altbau left and right (cover the edges)
  for(const [x0,col] of [[-40,'#f2c9a0'],[2140,'#bcd9e8']]){r(x0,-40,500,1250,col,7)
   for(let a=0;a<3;a++)for(let b=0;b<6;b++){const wx=x0+60+a*150,wy=60+b*190;r(wx,wy,90,130,'#5a7a9a',5,4);line('#ffffff88',3,wx+15,wy+15,wx+15,wy+110);r(wx-10,wy+130,110,14,'#e8e0d0',4)}
   r(x0,1080,500,130,'#8a6a5a',6)}
  // the glass tower: curtain wall up to the top
  r(440,-40,1720,1260,grad(440,0,2160,0,'#4f9ed8','#bfe8ff','#5fb6ea','#3f86c0'),7)
  for(let x=440;x<2160;x+=172)line('#2f6f9e',5,x,-40,x,1060)
  for(let y=40;y<1060;y+=110)line('#2f6f9e99',3,440,y,2160,y)
  c.save();c.globalAlpha=.4;for(let k=0;k<5;k++)p('#ffffff',0,560+k*330,-40,640+k*330,-40,460+k*330,1060,380+k*330,1060);c.restore()
  // ground floor band: stone base, warm interior, glass doors
  r(440,1040,1720,180,'#3a3446',7)
  r(480,1060,1640,150,grad(0,1060,0,1210,'#ffd89a','#ffb86a'),5)
  for(let x=480;x<2120;x+=205)line('#3a3446',8,x,1060,x,1210)
  // tables + bowls visible inside (warm silhouettes)
  for(let k=0;k<7;k++){const x=560+k*230;r(x-60,1150,120,14,'#9a5a3a',3);o(x-20,1146,16,7,'#fff',2);o(x+22,1146,16,7,'#fff',2)}
  const D=DOOR;r(D.x-D.w/2-20,D.y-D.h-20,D.w+40,D.h+20,'#2a2a34',7)
  r(D.x-D.w/2,D.y-D.h,D.w,D.h,grad(0,D.y-D.h,0,D.y,'#fff0c8','#ffcf8a'),5);line(INK,6,D.x,D.y-D.h,D.x,D.y)
  for(const s of [-1,1])r(D.x+s*40-8,D.y-D.h*.55,16,90,'#c9ced6',4,6)
  glow(D.x,D.y-D.h*.4,380,'#ffe0a066')
  // sign board (empty)
  const S=SIGN;r(S.x-S.w/2,S.y-S.h/2,S.w,S.h,'#1e2a4a',8,24);r(S.x-S.w/2+12,S.y-S.h/2+12,S.w-24,S.h-24,'',4,18,'#ffd24a')
  line(INK,6,S.x-S.w/2+80,S.y+S.h/2,S.x-S.w/2+80,1040);line(INK,6,S.x+S.w/2-80,S.y+S.h/2,S.x+S.w/2-80,1040)
  // canopy over the door
  p('#e5302a',7,D.x-D.w/2-60,D.y-D.h-30,D.x+D.w/2+60,D.y-D.h-30,D.x+D.w/2+20,D.y-D.h-110,D.x-D.w/2-20,D.y-D.h-110)
  // planters, bench, bike stand, lamp
  for(const x of [560,2040]){r(x-80,1150,160,90,'#e9e2d6',6,8);for(let k=0;k<5;k++)o(x-60+k*30,1140-(k%2)*20,34,26,'#5aa04a',5)}
  r(1780,1290,300,24,'#7a4a2a',6,6);r(1790,1314,16,70,'#3a3446',4);r(2054,1314,16,70,'#3a3446',4);r(1780,1240,300,18,'#7a4a2a',5,6)
  line('#2a2a34',14,240,1430,240,700);o(240,690,40,24,'#2a2a34',5);o(240,712,24,10,'#fff3c0',3)
 }
 if(j===2){c.save();c.filter='blur(2px)';for(const [x,y,a] of [[2560,1450,.5],[2440,1500,-.3],[2620,1330,.9]])o(x,y,170,64,'#4c8848',7,a);c.restore()}
})
