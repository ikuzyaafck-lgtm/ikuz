// tankeEU — petrol-station shop (TANKSTELLE 24/7) at night. Two kinds in this file:
//  'tankeEU'    inside: ceiling LED panels, big glass front (left) onto the dark forecourt, glass door, counter + card terminal (right),
//               tobacco/snack wall behind the counter, coffee machine, chips shelf. Colour key: mint-grey walls, teal + yellow.
//  'tankeExtEU' outside: forecourt with canopy + 2 pump islands, shop building with lit glass front + "TANKSTELLE 24/7" band, price pylon.
// The inside window is drawn as night (only used at night). The exterior is drawn bright like streetEU → lookBg(c,'night') darkens it,
// then the scene re-lights SHOPG / CANOPY / PYLON (light positions below).
import {registerLoc,LW,LH} from '../kit'
// inside (layer 0): glass front, door, ceiling panels [x,y]; layer 1: counter top, terminal screen centre, till
export const TWIN={x:60,y:250,w:900,h:790},TDOOR={x:1010,y:330,w:300,h:710},PANELS=[[300,95],[900,95],[1500,95],[2100,95]]
export const TCOUNTER={x0:1560,x1:2560,top:1120},TTERM=[1700,1050],TTILL=[2180,1030],TFLOOR=1430
// outside (layer 0): shop glass, door; layer 1: canopy LED points, pump islands; layer 0: pylon box
export const SHOPG={x:1340,y:600,w:820,h:430},EDOOR={x:2200,y:620,w:220,h:410},CANOPY=[[180,300],[520,300],[860,300],[1200,300]],PUMPS=[420,980],PYLON={x:90,y:260,w:240,h:420},EFLOOR=1420
registerLoc('tankeEU',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,LH,'#d9e6e2','#c3d4cf'),0)
  r(-20,-20,LW+40,190,'#eef4f2',5);for(const [x,y] of PANELS){r(x-200,y-26,400,52,'#ffffff',4,8);glow(x,y+30,300,'#ffffffaa')}
  // glass front: night forecourt outside (canopy LED strip, pump island, dark houses)
  r(TWIN.x-22,TWIN.y-22,TWIN.w+44,TWIN.h+30,'#5a6870',8,6)
  r(TWIN.x,TWIN.y,TWIN.w,TWIN.h,grad(0,TWIN.y,0,TWIN.y+TWIN.h,'#0c1430','#1c2648'),5)
  for(let k=0;k<5;k++)r(TWIN.x+30+k*180,TWIN.y+300-(k%2)*50,140,260+(k%2)*50,'#141b38',0)
  for(let k=0;k<5;k++)r(TWIN.x+70+k*180,TWIN.y+360-(k%2)*50,30,40,k%2?'#ffc870':'#2a3458',0)
  r(TWIN.x,TWIN.y+20,TWIN.w,70,'#c9d2dc',0);r(TWIN.x,TWIN.y+90,TWIN.w,12,'#fffbe0',0)              // canopy edge + LED strip
  r(TWIN.x,TWIN.y+600,TWIN.w,TWIN.h-600,'#3a4258',0)                                                  // forecourt
  r(TWIN.x+160,TWIN.y+430,90,190,'#e9eef4',5,8);r(TWIN.x+175,TWIN.y+450,60,40,'#7fe0c8',3,4);r(TWIN.x+130,TWIN.y+610,150,22,'#9aa3ad',4,4)  // pump
  line('#5a6870',12,TWIN.x+TWIN.w/2,TWIN.y,TWIN.x+TWIN.w/2,TWIN.y+TWIN.h)
  txt('24/7',TWIN.x+TWIN.w*.25,TWIN.y+180,60,'#ffcf3f','#211424')
  // glass door (automatic) with push bar
  r(TDOOR.x-14,TDOOR.y-14,TDOOR.w+28,TDOOR.h+14,'#5a6870',7,6);r(TDOOR.x,TDOOR.y,TDOOR.w,TDOOR.h,grad(0,TDOOR.y,0,TDOOR.y+TDOOR.h,'#101a3a','#26304e'),5)
  line('#5a6870',8,TDOOR.x+TDOOR.w/2,TDOOR.y,TDOOR.x+TDOOR.w/2,TDOOR.y+TDOOR.h);r(TDOOR.x+20,TDOOR.y+300,TDOOR.w-40,18,'#c9d2dc',4,8)
  r(TDOOR.x+30,TDOOR.y-90,TDOOR.w-60,60,'#0b9a8a',6,10);txt('AUSGANG',TDOOR.x+TDOOR.w/2,TDOOR.y-60,30,'#ffffff',0)
  // behind the counter: tobacco/snack wall + coffee machine + KASSE sign
  r(1480,280,1060,560,'#2e3a44',7,10);for(let a=0;a<10;a++)for(let b=0;b<5;b++)r(1510+a*102,310+b*104,86,84,['#e5302a','#ffcf3f','#2fb8d0','#ffffff','#7cc55a','#ff6a3d'][(a*3+b*5)%6],4,6)
  r(1460,190,520,80,'#0b9a8a',6,12);txt('KASSE',1720,232,50,'#ffffff','#14183a')
  r(2020,190,520,80,'#ffcf3f',6,12);txt('KAFFEE TO GO',2280,232,40,'#211424',0)
  r(-20,1030,LW+40,30,'#8a9aa0',5)
 }
 if(j===1){
  r(-20,1050,LW+40,480,grad(0,1050,0,1520,'#eef2f0','#c8d2ce'),6)
  for(let x=-300;x<LW;x+=180)line('#a8b4b077',3,x,1050,x-150,1520);for(let y=1110;y<1520;y+=95)line('#a8b4b077',3,0,y,LW,y)
  // chips shelf (in front of the window, low)
  r(180,1150,640,230,'#ffcf3f',6,8);for(let k=0;k<2;k++){r(200,1170+k*100,600,10,'#c99a20',3);for(let m=0;m<6;m++)r(214+m*98,1186+k*100-60+60,80,70,['#e5302a','#2fb8d0','#7cc55a','#ff6a3d','#c45bff','#ffffff'][(m+k)%6],4,10)}
  // fridge door edge with drinks (between door and counter)
  r(1330,980,190,400,'#9fe0ff',6,8);for(let k=0;k<4;k++)for(let m=0;m<2;m++)r(1350+m*85,1000+k*90,70,70,['#e5302a','#ffcf3f','#2fb8d0','#7cc55a'][(k+m)%4],4,10)
  // counter: top + teal front, card terminal, till
  r(TCOUNTER.x0,TCOUNTER.top,TCOUNTER.x1-TCOUNTER.x0,300,'#0b9a8a',7,10);r(TCOUNTER.x0-20,TCOUNTER.top-24,TCOUNTER.x1-TCOUNTER.x0+40,40,'#e9eef4',7,8)
  for(let k=0;k<4;k++)r(TCOUNTER.x0+60+k*240,TCOUNTER.top+60,180,180,'#0a8a7b',4,12)
  r(TTERM[0]-46,TTERM[1]-60,92,170,'#2a2a38',6,14);r(TTERM[0]-32,TTERM[1]-46,64,52,'#cfeee0',3,6);for(let a=0;a<3;a++)for(let b=0;b<3;b++)r(TTERM[0]-30+a*22,TTERM[1]+20+b*20,16,14,'#5a6478',0,3)
  r(TTILL[0]-130,TTILL[1]-80,260,170,'#2a2a38',6,10);r(TTILL[0]-110,TTILL[1]-64,220,90,'#8cd0ff',4,6)
 }
 if(j===2){r(-20,1440,LW+40,120,'#8a9aa0',7);for(let k=0;k<6;k++)r(80+k*460,1395,260,70,['#ffcf3f','#2fb8d0','#e5302a'][k%3],6,10)}
})
registerLoc('tankeExtEU',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,1000,'#5aa8e8','#b8e0ff','#ffe8c0'),0)
  for(let k=0;k<9;k++){const x=k*300-40,h=200+(k*71)%160;r(x,1030-h,260,h,['#cfd8f0','#e8c8d0','#d8e8c8'][k%3],5)}       // houses behind
  for(let k=0;k<12;k++)o(k*230,1030,110,70,k%2?'#4f8a4c':'#3f7a46',5)
  // price pylon (left)
  r(PYLON.x+100,PYLON.y+PYLON.h,40,1030-PYLON.y-PYLON.h,'#5a6870',5);r(PYLON.x,PYLON.y,PYLON.w,PYLON.h,'#0b9a8a',7,12)
  txt('24/7',PYLON.x+PYLON.w/2,PYLON.y+70,64,'#ffcf3f','#211424')
  for(const [k,s,v] of [[0,'SUPER','1,79'],[1,'DIESEL','1,69']]){r(PYLON.x+16,PYLON.y+150+k*130,PYLON.w-32,110,'#14183a',4,8);txt(s as string,PYLON.x+PYLON.w/2,PYLON.y+180+k*130,26,'#ffffff',0);txt(v as string,PYLON.x+PYLON.w/2,PYLON.y+225+k*130,46,'#ffcf3f',0)}
  // shop building
  r(1290,380,1290,660,'#e9eef0',7);r(1270,360,1330,40,'#5a6870',6,6)
  r(1340,420,1060,120,'#0b9a8a',7,12);txt('TANKSTELLE 24/7',1870,482,76,'#ffffff','#14183a')
  r(SHOPG.x,SHOPG.y,SHOPG.w,SHOPG.h,grad(0,SHOPG.y,0,SHOPG.y+SHOPG.h,'#f2fbf8','#cfe6e0'),7)
  for(let a=0;a<7;a++)r(SHOPG.x+40+a*112,SHOPG.y+90,90,240,['#e5302a','#ffcf3f','#2fb8d0','#7cc55a','#ff6a3d','#ffffff','#c45bff'][a],4,6)
  r(SHOPG.x,SHOPG.y+SHOPG.h-90,SHOPG.w,90,'#0b9a8a',5);line('#5a6870',8,SHOPG.x+SHOPG.w/2,SHOPG.y,SHOPG.x+SHOPG.w/2,SHOPG.y+SHOPG.h)
  r(EDOOR.x,EDOOR.y,EDOOR.w,EDOOR.h,grad(0,EDOOR.y,0,EDOOR.y+EDOOR.h,'#e8f6f2','#c4e0d8'),7);line('#5a6870',7,EDOOR.x+EDOOR.w/2,EDOOR.y,EDOOR.x+EDOOR.w/2,EDOOR.y+EDOOR.h)
  r(-20,1030,LW+40,30,'#8a9aa0',5)
 }
 if(j===1){
  r(-20,1050,LW+40,480,grad(0,1050,0,1520,'#c8ccd2','#a8aeb8'),6)
  for(let x=-200;x<LW;x+=260)line('#8a909a66',3,x,1050,x-200,1520)
  line('#fffaf0',8,-20,1300,1250,1300);line('#fffaf0',8,1250,1300,1250,1520)
  // canopy (overhead, left part of the frame): pillars, roof slab, LED points underneath
  for(const x of [140,1240])r(x-26,240,52,1170,'#e9eef0',6,4)
  r(-40,130,1340,120,'#e9eef0',7,8);r(-40,210,1340,40,'#0b9a8a',6);r(-40,250,1340,18,'#c9d2dc',4)
  for(const [x,y] of CANOPY)r(x-60,y-34,120,14,'#fffbe0',3,6)
  // pump islands
  for(const x of PUMPS){r(x-140,1330,280,40,'#9aa3ad',6,8);r(x-70,1020,140,320,'#e9eef4',6,12);r(x-50,1050,100,70,'#14183a',4,6);r(x-40,1060,80,50,'#7fe0c8',0,4)
   r(x-70,1150,140,40,'#0b9a8a',5);line('#211424',8,x+70,1200,x+110,1220,x+110,1300);r(x+92,1180,36,50,'#2a2a38',5,6)}
  // bins + air
  r(2440,1270,90,140,'#5a6870',6,10)
 }
 if(j===2){for(const x of [-80,LW+60])o(x,1470,280,200,'#3e6d3f',7)}
})
