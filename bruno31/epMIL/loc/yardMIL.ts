// yardMIL — back yard behind the supermarket at early evening (Tag 1: Bruno meets the hungry dachshund → Wurst).
//  layer 0: evening sky (orange → violet), backs of old apartment houses with lit windows, chimneys, TV aerials, birds on wires,
//           the supermarket's rear brick wall (right half) with the loading dock: grey roller shutter, yellow/black dock bumpers,
//           "ANLIEFERUNG" sign, "Einfahrt freihalten!" sign, wall lamp, drain pipe, air-con boxes, overhead power wires.
//  layer 1: DEEP cracked asphalt yard in perspective (VP y 760, s=1 at the front 1430) with puddles (sky reflections), oil stains,
//           painted parking lines, a clean red-brick boundary wall (left, no graffiti) with a lamp post, big wheeled bins
//           (blue PAPIER, yellow WERTSTOFFE, grey RESTMÜLL), a green container, wooden pallets, stacked bread crates, a cardboard bale,
//           dandelions in the cracks, a lost carton.
//  layer 2: blurred pallet + crate corner bottom-left, a bin edge bottom-right.
// DEPTH: use yardS(y) for character size (Bruno h = 640*yardS(y), Wurst ≈ 180*yardS(y)).
// Colour key: warm brick red + evening orange sky + teal-violet shadows + yellow lamp light.
// Camera: at Z .8 use fx 1200..1400, fy 760..880 (layers filled -300..LW+300). Medium two-shot: Z 1.5 at fx≈1150, fy≈1150.
import {registerLoc,LW,LH,INK} from '../kit'
export const YVP=760, YFLOOR=1430
export const yardS=(y:number)=>Math.max(.05,(y-YVP)/(YFLOOR-YVP))
// WSPOT: where the hungry dachshund sits (layer 1, free spot right of the crates); HERO: Bruno stands/crouches here facing left
export const WSPOT={x:1060,y:1330},HERO={x:1460,y:1360}
// PATH: walk-away path (Bruno + Wurst walk from the front into the depth towards the yard exit EXIT)
export const PATH=[[1500,1380],[1700,1200],[1880,1060]],EXIT=[2050,930]
// LAMP: lamp post head (layer 1) and wall lamp (layer 0) for light passes; DOCK: roller shutter (layer 0)
export const LAMP=[560,560],WLAMP=[2130,560],DOCK={x:1720,y:560,w:560,h:420}
export const PUDDLES=[[1250,1410,190],[1820,1180,120],[760,1140,90]]
const BRICK='#b5523a',BRICK2='#9a4330'
function bricks(P,x0,y0,x1,y1,bw=60,bh=26,col=BRICK,col2=BRICK2){const {c,r,line}=P;r(x0,y0,x1-x0,y1-y0,col,6)
 c.save();c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.clip()
 for(let y=y0,k=0;y<y1;y+=bh,k++){line('#7a3424',2,x0,y,x1,y);for(let x=x0+(k%2?bw/2:0);x<x1;x+=bw){line('#7a3424',2,x,y,x,y+bh);if(((x*7+y*3)|0)%5===0){c.fillStyle=col2;c.fillRect(x+2,y+2,bw-4,bh-4)}}}
 c.restore()}
registerLoc('yardMIL',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 const S=(x,y,s,fn)=>{c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()}
 if(j===0){
  r(-400,-400,LW+800,LH+800,grad(0,-300,0,980,'#5a4a9a','#b06a9a','#ff9a5a','#ffd08a'),0)
  glow(700,760,500,'#ffd890aa');o(700,800,90,90,'#ffe0a0',0)
  for(let i=0;i<5;i++){const x=200+i*560,y=140+50*Math.sin(i*1.9);o(x,y,200,36,'#ffb08a',0);o(x+80,y-20,120,32,'#ffc09a',0)}
  // backs of apartment houses (left half)
  const hs=[['#d9a878',-400,420],['#c98f6a',40,340],['#e0b88a',420,460],['#b77e62',820,380],['#d2a07a',1160,300]]
  hs.forEach(([col,x,top]:any,k)=>{r(x,top,400,1000,col,6);p('#7a4a3a',6,x-20,top,x+200,top-120,x+420,top);r(x+300,top-180,40,120,'#7a4a3a',5)
   for(let a=0;a<3;a++)for(let b=0;b<6;b++){const lit=((a*5+b*3+k)%4)===0;r(x+40+a*120,top+60+b*110,70,80,lit?'#ffe08a':'#5a5f8a',4,4);if(lit)glow(x+75+a*120,top+100+b*110,70,'#ffd06055')}
   line(INK,4,x+320,top-180,x+320,top-260);line(INK,4,x+290,top-240,x+350,top-240);line(INK,4,x+300,top-220,x+340,top-220)})
  // power wires with birds
  c.beginPath();c.moveTo(-400,300);c.quadraticCurveTo(900,420,3000,260);c.lineWidth=4;c.strokeStyle=INK;c.stroke()
  c.beginPath();c.moveTo(-400,340);c.quadraticCurveTo(900,470,3000,300);c.stroke()
  for(const bx of [420,520,610,1500]){const by=bx<1000?352+((bx-420)/600)*20:380;o(bx,by-14,14,12,INK,0);o(bx+10,by-22,7,7,INK,0)}
  // supermarket rear wall (right part): bricks, flat roof edge, dock
  bricks(P,1250,250,3000,1000)
  r(1230,220,1800,50,'#7a8088',6);for(let x=1300;x<3000;x+=180)r(x,180,120,40,'#9aa0a8',5,4)
  const D=DOCK;r(D.x-D.w/2-40,D.y-60,D.w+80,D.h+60,'#8a9098',7)
  r(D.x-D.w/2,D.y,D.w,D.h,grad(0,D.y,0,D.y+D.h,'#b8bec6','#8a9098'),6);for(let y=D.y+20;y<D.y+D.h;y+=26)line('#6a7078',3,D.x-D.w/2,y,D.x+D.w/2,y)
  r(D.x-60,D.y+D.h-40,120,24,'#5a6068',4,6)
  for(const sd of [-1,1]){r(D.x+sd*(D.w/2+20)-25,D.y+D.h-160,50,120,'#211424',5,6);for(let k=0;k<4;k++)r(D.x+sd*(D.w/2+20)-25,D.y+D.h-160+k*30,50,15,'#ffcf3f',0)}
  r(D.x-260,D.y-200,520,100,'#2fa84f',7,12);txt('ANLIEFERUNG',D.x,D.y-150,58,'#ffffff','#0e4a20')
  r(2210,640,300,150,'#ffffff',6,10);r(2210,640,300,40,'#e5302a',6,10);txt('ACHTUNG',2360,661,24,'#ffffff',0);txt('Einfahrt',2360,712,30,INK,0);txt('freihalten!',2360,750,30,INK,0)
  r(1320,360,110,90,'#cfd5de',6,6);for(let k=0;k<4;k++)line('#8a93a6',4,1330,372+k*20,1420,372+k*20);r(1320,470,110,90,'#cfd5de',6,6);o(1375,515,30,30,'#8a93a6',5)
  r(2600,250,40,760,'#7a8088',5);for(let y=300;y<1000;y+=160)r(2590,y,60,20,'#5a6068',4)
  // wall lamp
  const [lx,ly]=WLAMP;r(lx-20,ly-30,40,40,'#3a4352',5);p('#3a4352',5,lx-60,ly+10,lx+60,ly+10,lx+40,ly+40,lx-40,ly+40);r(lx-36,ly+36,72,10,'#fff6c8',3,4);glow(lx,ly+60,280,'#ffe9a0aa')
  r(-400,960,LW+800,600,'#6a6470',0)
 }
 if(j===1){
  // deep asphalt yard
  r(-400,880,LW+800,700,grad(0,880,0,1520,'#7a7088','#8a7f8e','#6e6678'),0)
  for(let k=0;k<160;k++){const y=890+rnd()*620,s=yardS(y),x=-300+rnd()*3200;c.save();c.globalAlpha=.25;o(x,y,6*s+2,3*s+1,k%2?'#5a5262':'#a69cae',0);c.restore()}
  // cracks
  for(let k=0;k<9;k++){let x=-100+k*330+rnd()*80,y=980+rnd()*400;c.beginPath();c.moveTo(x,y);for(let m=0;m<5;m++){x+=40+rnd()*60;y+=(rnd()-.5)*50;c.lineTo(x,y)}c.lineWidth=3;c.strokeStyle='#3a3440';c.stroke()}
  // parking lines in perspective
  for(let k=0;k<6;k++){const xb=1450+k*260,xt=1300+(xb-1300)*(900-YVP)/(1520-YVP);c.save();c.globalAlpha=.7;line('#f4f0e0',10*(1),xt,905,xb,1520);c.restore()}
  // oil stains
  for(const [x,y,s] of [[1650,1300,1],[2100,1120,.6],[900,1400,1.1]] as any){c.save();c.globalAlpha=.35;o(x,y,120*s,30*s,'#2a2430',0);c.restore()}
  // puddles with sky reflection
  for(const [x,y,w] of PUDDLES){const s=yardS(y);o(x,y,w,w*.2,grad(0,y-w*.2,0,y+w*.2,'#ffb07a','#9a7ab0'),4);c.save();c.globalAlpha=.6;line('#ffe0b0',4,x-w*.5,y-w*.05,x+w*.2,y-w*.05);c.restore()}
  // kerb along the back + strip under the walls
  r(-400,870,LW+800,30,'#a69cae',5)
  // brick boundary wall on the left (clean, no graffiti) in perspective + lamp post
  c.save();c.beginPath();c.moveTo(-400,280);c.lineTo(1180,700);c.lineTo(1180,905);c.lineTo(-400,1250);c.closePath();c.clip()
  r(-400,200,1600,1100,BRICK,0);for(let k=0;k<28;k++){const u=k/28,y0=280+u*420,y1=1250-u*345;line('#7a3424',2,-400+u*1580,y0,-400+u*1580,y1)}
  for(let m=0;m<14;m++){const v=m/14;c.beginPath();c.moveTo(-400,280+v*970);c.lineTo(1180,700+v*205);c.lineWidth=2;c.strokeStyle='#7a3424';c.stroke()}
  c.restore();p('',7,-400,280,1180,700,1180,905,-400,1250);p('#8a3a2a',6,-400,250,1180,690,1180,710,-400,290)
  const lamp=(x,y)=>S(x,y,yardS(y),()=>{r(-18,-1400,36,1400,'#3a4352',6);r(-40,-60,80,60,'#3a4352',6,6);line('#3a4352',12,0,-1380,120,-1420);p('#3a4352',6,60,-1440,200,-1440,180,-1400,80,-1400);r(80,-1404,100,14,'#fff6c8',3,4)})
  lamp(470,1210)
  // bins: blue PAPIER, yellow WERTSTOFFE, grey RESTMÜLL (wheeled, lids)
  const bin=(x,y,col,lab,dk)=>S(x,y,yardS(y)*1.4,()=>{o(0,0,130,18,'rgba(0,0,0,.25)',0);r(-110,-300,220,290,col,7,10);r(-120,-330,240,40,dk,7,10);r(-40,-338,80,14,dk,5,6)
   for(let k=0;k<3;k++)line(dk,5,-80+k*80,-260,-80+k*80,-60);r(-90,-220,180,50,'#ffffff',4,6);txt(lab,0,-195,lab.length>8?22:28,INK,0);o(-80,-6,22,22,'#2a2a38',5);o(80,-6,22,22,'#2a2a38',5)})
  bin(330,1020,'#2b5fd0','PAPIER','#1b3f90');bin(600,1040,'#ffcf3f','WERTSTOFFE','#c8a020');bin(860,1060,'#7a8088','RESTMÜLL','#4a5058')
  // green container (dumpster) right in front of the dock
  S(2250,1030,yardS(1030)*1.3,()=>{p('#2f8a4a',7,-300,-320,300,-320,270,0,-270,0);p('#226a38',7,-320,-360,320,-360,300,-320,-300,-320);for(let k=0;k<5;k++)line('#1f5a30',5,-220+k*110,-300,-210+k*105,-30);txt('NUR KARTON',0,-170,40,'#ffffff',INK)
   o(-220,10,24,24,'#2a2a38',5);o(220,10,24,24,'#2a2a38',5)})
  // pallets + bread crates stack + cardboard bale (left-centre, behind WSPOT)
  const pallet=(x,y,s)=>S(x,y,s,()=>{for(let k=0;k<3;k++)r(-160,-24-k*0,320,0,'',0);r(-160,-30,320,22,'#c9a66b',5);for(const xx of [-150,-20,110])r(xx,-8,40,8,'#a8844a',4);for(let k=0;k<5;k++)r(-160+k*66,-52,56,22,'#d8b67a',4)})
  pallet(1700,980,yardS(980)*1.3);pallet(1700,960,yardS(960)*1.3)
  const crates=(x,y,s,n)=>S(x,y,s,()=>{for(let k=0;k<n;k++){const yy=-k*70,cc=['#e5302a','#2fa84f','#2b5fd0','#ffcf3f'][k%4];r(-90,yy-70,180,70,cc,6,6);for(let m=0;m<3;m++)r(-74+m*54,yy-56,40,22,'#00000033',0,4);txt('BROT',0,yy-18,18,'#ffffff',0)}})
  crates(800,1270,yardS(1270),5);crates(630,1240,yardS(1240),3)
  S(1080,1110,yardS(1110),()=>{r(-150,-200,300,200,'#c9a06a',6,6);for(let k=0;k<4;k++)line('#3a2a20',5,-150,-170+k*45,150,-170+k*45);line('#8a6a4a',4,-100,-200,-100,0);line('#8a6a4a',4,60,-200,60,0)})
  // dandelions + weeds in cracks, a lost carton
  for(const [x,y] of [[980,1420],[1580,1440],[2300,1350],[400,1300],[1900,1250]]){const s=yardS(y);line('#4f8a3c',4*s,x,y,x+5*s,y-50*s);o(x+5*s,y-54*s,10*s,10*s,'#ffd23f',3*s);p('#5fa04a',3*s,x-24*s,y,x-10*s,y-30*s,x,y)}
  S(2000,1420,1,()=>{c.save();c.rotate(-.2);r(-70,-50,140,60,'#d8b67a',5,4);line('#a8844a',4,-70,-30,70,-30);c.restore()})
  // yard exit (gap on the far right) with a gate post
  r(2440,620,50,300,'#4a5058',6);r(2500,700,700,180,'#8a7f8e',0)
  for(const sd of [-1,1]){const x0=sd<0?-400:2900;r(x0,-300,500,1250,'#7a3424',6)}
 }
 if(j===2){
  // blurred pallet + crate corner bottom-left, bin edge bottom-right
  r(-300,1360,700,60,'#c9a66b',7);r(-300,1420,700,200,'#d8b67a',7);for(let k=0;k<4;k++)r(-260+k*160,1360,40,260,'#a8844a',5)
  r(-260,1160,320,200,'#e5302a',7,8);r(-240,1180,280,60,'#00000033',0,6)
  r(2450,1150,400,500,'#7a8088',8,14);r(2430,1120,440,60,'#4a5058',8,10)
 }
})
