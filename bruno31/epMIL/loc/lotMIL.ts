// lotMIL — night depot / fenced parking lot behind the market hall where Bruno parks his WURST carts (P3: reserve envelope,
// break-in at night). Drawn as a dusky blue evening; use lookBg 'evening' (dusk) or 'night' + the lamp light passes below.
//  layer 0: dusk sky (deep blue → violet → orange rim), moon, stars, city skyline silhouettes with lit windows, harbour crane,
//           distant warehouse roofs.
//  layer 1: chain-link fence across the back with barbed wire + gate (GATE), "DEPOT" booth with lit window, stacked shipping
//           containers left (red/blue/green), sodium lamps on posts (LAMPS), wet asphalt with parking bays (white lines,
//           numbers), puddles reflecting the lamps (PUDDLES), oil stains, pallets, a skip/container bin, traffic cones, sign
//           "STELLPLATZ · PRIVAT". The scene draws the WURST carts itself (wurstCart at CARTS[i]).
//  layer 2: blurred fence post + cone bottom-left, blurred pallet bottom-right.
// Camera: at Z .8 use fx 1150..1450, fy 780..880. At Z 1 fx 1000..1600. Characters: 640 px at FLOOR 1430.
import {registerLoc,LW,LH,INK} from '../kit'
export const FLOOR=1430
// CARTS: parking spots for wurstCart(c,x,y,s,…) (centre bottom). HERO = Bruno's own cart (cash box, broken into later).
export const CARTS=[{x:520,y:1240,s:.62},{x:950,y:1250,s:.66},{x:2180,y:1250,s:.66}]
export const HERO={x:1500,y:1400,s:.95}
// LAMPS: sodium lamp heads (layer 1) — add light(c,x,y,…) in v.mid at night. BOOTHWIN: lit booth window centre (layer 1).
export const LAMPS=[[300,520],[1300,470],[2350,520]],BOOTHWIN=[2010,880]
export const GATE={x0:1560,x1:1900,y:1160},FENCE={y0:640,y1:1170}
export const PUDDLES=[[860,1420,200,26],[1900,1350,170,22],[2350,1460,150,20],[300,1330,130,18]]
export const MOON=[1980,220]
registerLoc('lotMIL',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-300,-300,LW+600,LH+600,grad(0,-300,0,1150,'#141a44','#2b2f6e','#5a3f84','#c4677a','#f0a070'),0)
  for(let k=0;k<70;k++){const x=rnd()*LW,y=rnd()*560;o(x,y,2+rnd()*2.5,2+rnd()*2.5,'#fff6d8',0)}
  glow(MOON[0],MOON[1],260,'#fff4d055');o(MOON[0],MOON[1],62,62,'#fff4d6',5);o(MOON[0]+22,MOON[1]-10,12,10,'#e8dcb8',0);o(MOON[0]-18,MOON[1]+18,9,8,'#e8dcb8',0)
  // harbour crane
  line('#20204a',14,380,1000,380,300);line('#20204a',12,200,330,860,330);line('#20204a',6,380,300,860,330);line('#20204a',6,380,300,200,330);line('#20204a',4,700,330,700,560);o(380,300,8,8,'#ff4a4a',0)
  // skyline: back row + front row with lit windows
  for(let k=0;k<20;k++){const x=-300+k*170,h=260+(k*83)%240;r(x,1000-h,160,h,'#2c2a5e',0)}
  let x=-300;for(let k=0;x<LW+300;k++){const w=150+((k*61)%120),h=180+((k*97)%300);r(x,1060-h,w,h,['#232250','#2a2858','#1e1d48'][k%3],4,0,'#16153a')
   for(let a=0;a<Math.floor(w/42);a++)for(let b=0;b<Math.floor(h/56)-1;b++)if(((a*7+b*13+k*5)%5)<2)r(x+12+a*42,1060-h+16+b*56,22,30,(a+b+k)%3?'#ffd27a':'#ffe9a8',0)
   x+=w+14}
  r(-300,1050,LW+600,500,'#1a1a3c',0)
 }
 if(j===1){
  // wet asphalt
  r(-300,1150,LW+600,500,grad(0,1150,0,1550,'#4a4c66','#363852','#2c2d44'),6)
  for(let k=0;k<40;k++){const x=rnd()*LW,y=1180+rnd()*300;o(x,y,20+rnd()*50,4+rnd()*8,'rgba(20,18,34,.35)',0)}   // oil stains / wet patches
  // parking bay lines + numbers
  for(let k=-1;k<7;k++){const xb=180+k*430;line('#e8e6f0cc',8,xb,1180,xb-140+k*10,1500)}
  line('#e8e6f0aa',6,-300,1180,LW+300,1180)
  for(let k=0;k<6;k++)txt(String(k+1),395+k*430,1470,46,'#e8e6f099',0)
  // back: warehouse wall behind the fence
  r(-300,720,LW+600,440,'#3e4a6a',6);for(let k=-3;k<30;k++)line('#33405e',4,k*100,720,k*100,1160)
  r(-300,700,LW+600,30,'#56607e',5)
  r(560,860,300,300,'#2c3550',6);for(let k=1;k<8;k++)line('#3c4766',4,560,860+k*37,860,860+k*37);txt('TOR 3',710,830,34,'#ffcf3f',INK)
  // containers (left), stacked
  const cont=(x,y,w,h,col)=>{r(x,y,w,h,col,6,4);for(let k=1;k<w/34;k++)line('#00000033',5,x+k*34,y+8,x+k*34,y+h-8);r(x+w-70,y+16,50,h-32,'',4)}
  cont(-260,880,620,280,'#b8402e');cont(-200,600,560,280,'#2f6aa8');cont(380,980,300,180,'#3f8a5a')
  txt('MIETLAGER',60,1010,40,'#ffe9d8',INK)
  // DEPOT booth (right) with lit window
  r(1860,760,320,400,'#d8d2c0',6,6);p('#8a4a3a',6,1840,770,2020,700,2200,770);r(BOOTHWIN[0]-90,BOOTHWIN[1]-60,180,120,'#ffd87a',6,6);line(INK,4,BOOTHWIN[0],BOOTHWIN[1]-60,BOOTHWIN[0],BOOTHWIN[1]+60)
  glow(BOOTHWIN[0],BOOTHWIN[1],260,'#ffd07a66');r(1900,700,240,56,'#2f6aa8',5,6);txt('DEPOT',2020,728,40,'#ffffff',INK)
  r(2100,990,50,170,'#8a8a96',4,4);o(2140,1080,6,6,'#ffcf3f',0)
  // chain-link fence + barbed wire + gate
  const fence=(x0,x1)=>{c.save();c.globalAlpha=.55;for(let x=x0;x<x1;x+=26){line('#b8c0d8',2,x,FENCE.y0+40,x+60,FENCE.y1);line('#b8c0d8',2,x+60,FENCE.y0+40,x,FENCE.y1)}c.restore()
   line('#9aa4c0',8,x0,FENCE.y0+40,x1,FENCE.y0+40);line('#9aa4c0',6,x0,FENCE.y1-20,x1,FENCE.y1-20)
   for(let x=x0;x<=x1;x+=260){r(x-9,FENCE.y0,18,FENCE.y1-FENCE.y0,'#7a84a0',4,4)}
   for(let x=x0;x<x1;x+=30){line('#c8cce0',3,x,FENCE.y0+8,x+15,FENCE.y0-6,x+30,FENCE.y0+8)}}
  fence(900,GATE.x0);fence(GATE.x1,2700)
  // gate (slightly open) with sign + padlock chain
  r(GATE.x0+20,FENCE.y0+60,GATE.x1-GATE.x0-60,FENCE.y1-FENCE.y0-80,'',7,0,'#c8cce0');line('#c8cce0',6,GATE.x0+20,FENCE.y0+60,GATE.x1-40,FENCE.y1-20)
  r(GATE.x0+60,FENCE.y0+190,240,120,'#fffaf0',6,6);txt('STELLPLATZ',GATE.x0+180,FENCE.y0+232,30,'#e5302a',0);txt('PRIVAT',GATE.x0+180,FENCE.y0+276,36,INK,0)
  // pallets + skip
  for(let k=0;k<3;k++){r(2300,1110-k*34,240,30,'#a8784a',5,3)}
  r(1150,1040,300,130,'#2fa86a',6,6);p('#258a56',6,1140,1040,1460,1040,1430,1000,1170,1000);txt('BAUSCHUTT',1300,1100,28,'#ffffff',INK)
  // sodium lamps
  for(const [lx,ly] of LAMPS){r(lx-10,ly,20,1180-ly,'#5a6078',5,4);line('#5a6078',10,lx,ly,lx+70,ly-20);p('#3a3f58',5,lx+40,ly-34,lx+120,ly-30,lx+110,ly-8,lx+50,ly-10);o(lx+80,ly-8,26,8,'#ffd27a',4);r(lx-24,1160,48,30,'#5a6078',5,4)}
  // cones
  for(const [cx,cy] of [[1120,1290],[1180,1300],[2470,1300]]){p('#ff7a1a',5,cx-22,cy,cx,cy-70,cx+22,cy);r(cx-30,cy-6,60,12,'#ff7a1a',4,3);line('#ffffff',6,cx-12,cy-30,cx+12,cy-30)}
  // puddles reflecting the lamps
  for(const [px,py,a,b] of PUDDLES){o(px,py,a,b,'#5d6a9a',4,0,'#2a2c44');o(px-a*.2,py-2,a*.35,b*.4,'#ffd27a88',0);line('#ffffff66',3,px+a*.2,py+4,px+a*.5,py+3)}
 }
 if(j===2){
  r(-120,700,80,900,'#3a3f58',8,6);for(let k=0;k<6;k++)line('#9aa4c0',4,-40,800+k*120,200,860+k*120)
  p('#ff7a1a',7,60,1520,150,1340,240,1520);line('#ffffff',14,110,1430,190,1430)
  for(let k=0;k<3;k++)r(2380,1420-k*44,360,40,'#a8784a',7,4)
 }
})
