// villaFrontFB — the star's villa from OUTSIDE at night (P4: «In der Nacht sitzt du allein auf der Treppe vor der Villa»).
// Same palette as villaFB (travertine, walnut, warm light, night sky + lit city far away).
//  layer 0: night sky (stars, moon), city skyline glow on the horizon, palm silhouettes, hedge.
//  layer 1: modern white villa facade (flat roof slab, big lit windows with sheer curtains, walnut entrance door with a glowing glass
//           strip, two wall lamps), wide stone STAIRS (4 steps) in the middle, olive trees in planters left/right, garden bollard lamps,
//           paved forecourt, lawn edges, a garden ball lies far right.
//  layer 2: blurred hedge leaves bottom corners.
// Anchors (layer 1): STEP(k) = {y:front edge (riser bottom), top:tread y, x0,x1} for k=1..4 (1 = lowest), LANDING 1010, FLOOR 1330.
//   vfS(y) depth scale (h = 560*vfS(y)): use h ≈ 430 for a person sitting on step 3. DOOR {x0,x1,top,base}. LAMPS (wall lamps [x,y]).
//   BOLLARDS [[x,y]] (draw lights with villaFrontLights(c,a,t) in v.mid after the characters).
// Camera (canvas 2600×1500): wide Z .9 fx 1300 fy 820; stairs medium Z 1.5 fx 1250 fy 1050; close Z 2.2 fx 1220 fy 1000.
import {registerLoc,LW,LH,light} from '../../../epMIL/kit'
export const FLOOR=1330, LANDING=1010, RISER=46
export const vfS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const STEP=(k:number)=>{const y=FLOOR-(k-1)*80;return {y,top:y-RISER,back:y-80,x0:760+k*30,x1:1840-k*30}}
export const DOOR={x0:1150,x1:1450,top:500,base:LANDING}
export const LAMPS=[[1080,700],[1520,700]], BOLLARDS=[[620,1420],[1980,1420],[360,1300],[2240,1300]]
const INK='#211424'
registerLoc('villaFrontFB',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-320,-320,LW+640,LH+640,grad(0,-300,0,1000,'#050a22','#0e1844','#24306a','#3a3f7a'),0)
  for(let k=0;k<150;k++){const x=-300+rnd()*3200,y=-300+rnd()*900;c.globalAlpha=.4+rnd()*.6;o(x,y,1.5+rnd()*2.5,1.5+rnd()*2.5,'#fff6d8',0)}c.globalAlpha=1
  glow(2150,120,260,'#dfe6ff66');o(2150,120,58,58,'#f6f0d6',4);o(2128,104,12,10,'#e2dcc0',0);o(2170,140,8,7,'#e2dcc0',0)
  // city glow + skyline on the horizon
  glow(700,900,700,'#ffb45a33')
  let x=-300;while(x<LW+300){const w=50+rnd()*90,h=60+rnd()*200;r(x,900-h,w,h+60,'#1c2652',0);for(let a=8;a<w-8;a+=16)for(let b=900-h+10;b<900;b+=20)if(rnd()<.4)r(x+a,b,7,9,rnd()<.5?'#ffd77a':'#ffeab0',0);x+=w+6+rnd()*30}
  const palm=(px,base,h)=>{c.save();c.lineCap='round';c.strokeStyle='#161a34';c.lineWidth=24;c.beginPath();c.moveTo(px,base);c.quadraticCurveTo(px+40,base-h*.5,px+20,base-h);c.stroke()
   for(let k=0;k<7;k++){const a=-Math.PI+k*Math.PI/6;c.beginPath();c.moveTo(px+20,base-h);c.quadraticCurveTo(px+20+Math.cos(a)*160,base-h-90+Math.sin(a)*40,px+20+Math.cos(a)*240,base-h+30);c.lineWidth=22;c.strokeStyle='#0e1a2a';c.stroke()}c.restore()}
  palm(80,1000,620);palm(2500,1000,680);palm(2300,1000,500)
  r(-320,940,LW+640,600,'#0c2216',0);for(let x2=-320;x2<LW+320;x2+=70)o(x2,960,60,46,'#0a1e14',0)
 }
 if(j===1){
  // forecourt: paving + lawn edges
  r(-320,1000,LW+640,LH,'#173a24',0)
  p(grad(0,1280,0,1500,'#6a6470','#4e4a58'),0,-320,1290,LW+320,1290,LW+320,1520,-320,1520)
  for(let k=0;k<8;k++){const y=1300+k*28;line('#00000030',3,-320,y,LW+320,y)}
  for(let x=-300;x<LW+300;x+=150)line('#00000025',3,x,1290,x+(x-1300)*.25,1520)
  // facade
  r(240,140,2120,880,grad(0,140,0,1010,'#d9d2c6','#c8bfb0'),7)
  for(let k=0;k<9;k++)line('#00000018',3,240,220+k*90,2360,220+k*90)                    // travertine courses
  r(200,96,2200,64,'#2a2a34',7,4);r(200,152,2200,10,'#c9a24a',0)                       // flat roof slab with gold edge
  const win=(x0,x1,y0,y1)=>{r(x0-14,y0-14,x1-x0+28,y1-y0+28,'#2a2a34',6,4);r(x0,y0,x1-x0,y1-y0,grad(0,y0,0,y1,'#ffd98a','#ffbf62','#f09a4a'),0)
   glow((x0+x1)/2,(y0+y1)/2,(x1-x0)*.6,'#ffcf7a55')
   c.save();c.globalAlpha=.35;for(let x=x0+20;x<x1;x+=46)line('#fff3d8',10,x,y0,x+8,y1);c.restore()                 // sheer curtains
   for(let x=x0+(x1-x0)/3;x<x1-10;x+=(x1-x0)/3)line('#2a2a34',10,x,y0,x,y1)}
  win(360,1000,300,920);win(1600,2240,300,920)
  // arc lamp silhouette + a sofa back seen through the left window
  c.save();c.beginPath();c.rect(360,300,640,620);c.clip();r(420,760,520,160,'#e9e2d4',5,30);line('#3a2a20',10,900,920,880,500,700,440);o(690,470,60,40,'#c9a24a',5);c.restore()
  // trophy glints in the right window
  c.save();c.beginPath();c.rect(1600,300,640,620);c.clip();for(let k=0;k<4;k++){const tx=1700+k*140;p('#f2c84a',4,tx-30,640,tx+30,640,tx+14,700,tx-14,700);r(tx-8,700,16,50,'#f2c84a',4);r(tx-30,750,60,20,'#6a4226',4)}r(1640,770,560,16,'#6a4226',4);c.restore()
  // door + side glass
  const D=DOOR;r(D.x0-40,D.top-40,D.x1-D.x0+80,D.base-D.top+40,'#2a2a34',6,4)
  r(D.x0,D.top,D.x1-D.x0,D.base-D.top,grad(D.x0,0,D.x1,0,'#6a4226','#8a5a34','#6a4226'),6)
  for(let k=1;k<6;k++)line('#4a2e1a',4,D.x0+k*(D.x1-D.x0)/6,D.top+10,D.x0+k*(D.x1-D.x0)/6,D.base-10)
  r(D.x0+40,D.top+40,30,D.base-D.top-80,'#ffd98a',4,4);glow(D.x0+55,(D.top+D.base)/2,160,'#ffcf7a55')
  r(D.x1-60,(D.top+D.base)/2-60,14,120,'#c9a24a',4,6)
  txt('9',(D.x0+D.x1)/2,D.top-80,60,'#c9a24a',INK)                                    // house number 9 (gold)
  for(const [lx,ly] of LAMPS){r(lx-22,ly-60,44,90,'#2a2a34',5,8);r(lx-14,ly-50,28,70,'#ffe3a0',3,6)}
  // landing + stairs (4 steps, from the forecourt up to the door)
  r(820,LANDING-14,960,30,'#d8d0c2',6)
  for(let k=4;k>=1;k--){const S=STEP(k)
   p('#e6dfd2',6,S.x0+12,S.back,S.x1-12,S.back,S.x1,S.top,S.x0,S.top)                      // tread
   r(S.x0,S.top,S.x1-S.x0,RISER,grad(0,S.top,0,S.y,'#bdb4a6','#a69d90'),6)            // riser
   line('#ffffff55',4,S.x0+16,S.top+4,S.x1-16,S.top+4)}
  // planters with olive trees
  for(const [px,dir] of [[560,1],[2040,-1]] as any){r(px-130,1150,260,190,'#3a3a44',7,10);r(px-130,1150,260,26,'#4a4a56',5,6)
   line('#5a4030',20,px,1150,px-dir*10,860);for(let k=0;k<26;k++){const a=k*.8;o(px+Math.cos(a)*(70+k*5),830+Math.sin(a)*90-30,34,16,k%2?'#4a6a44':'#3a5636',3,a)}}
  // bollards (heads lit by villaFrontLights)
  for(const [bx,by] of BOLLARDS){const s=vfS(by);r(bx-16*s,by-120*s,32*s,120*s,'#2a2a34',5,4);r(bx-20*s,by-132*s,40*s,22*s,'#ffe3a0',4,4)}
  // a garden ball far right
  o(2400,1380,30,30,'#ffffff',5);o(2400,1380,10,10,'#22202a',0)
 }
 if(j===2){for(const [x,d] of [[-40,1],[LW+40,-1]] as any){o(x,1480,300,220,'#0c2a18',7);o(x+d*160,1360,150,120,'#12361e',6)}}
})
// light pass (mid coords, after the characters): a = strength. Wall lamps, door strip, bollards, window spill on the stairs.
export function villaFrontLights(c,a=1,t=0){if(a<=0)return
 for(const [lx,ly] of LAMPS){light(c,lx,ly-10,260,'#ffd08a',.7*a);light(c,lx,ly-10,90,'#fff4d0',.8*a)}
 for(const [bx,by] of BOLLARDS){const s=vfS(by);light(c,bx,by-122*s,140*s,'#ffd890',.8*a)}
 light(c,DOOR.x0+55,(DOOR.top+DOOR.base)/2,300,'#ffcf7a',.25*a)
 light(c,680,980,520,'#ffb860',.18*a);light(c,1920,980,520,'#ffb860',.18*a)}
