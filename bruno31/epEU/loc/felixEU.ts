// felixEU — Felix's room today: purple walls, LED strip under the ceiling, gaming posters, big whiteboard (left),
// window with evening sky (right), desk with two monitors. Gaming chair is drawn by the scene (so a sitter can be occluded).
import {registerLoc,LW,LH} from '../kit'
// light sources: BOARD (layer 0, whiteboard writing area), FWIN (layer 0 window glass), LED (layer 0 strip y), MONS (layer 1 screens [x,y,w,h])
export const BOARD={x:300,y:300,w:820,h:520},FWIN={x:2010,y:250,w:420,h:440},LEDY=128,MONS=[[1985,800,230,140],[2245,800,230,140]],FFLOOR=1440
registerLoc('felixEU',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,LH,'#8b74d6','#6c58b8'),0)
  for(let x=0;x<LW;x+=180)r(x,150,90,880,'#ffffff0d',0)                                   // soft wallpaper stripes
  r(-20,110,LW+40,36,'#3b2f6a',5);r(-20,LEDY-6,LW+40,12,'#ff5fd8',0);line('#7ff7ff',4,-20,LEDY+8,LW+20,LEDY+8)  // LED strip
  // whiteboard (scene writes on it)
  r(BOARD.x-30,BOARD.y-30,BOARD.w+60,BOARD.h+60,'#c9ced8',8,10);r(BOARD.x,BOARD.y,BOARD.w,BOARD.h,'#fbfcff',5,4)
  r(BOARD.x+40,BOARD.y+BOARD.h+30,BOARD.w-80,22,'#9aa3ad',5,6);for(let k=0;k<3;k++)r(BOARD.x+120+k*90,BOARD.y+BOARD.h+18,60,14,['#e5302a','#2f5bff','#211424'][k],3,6)
  // posters
  r(1260,240,300,410,'#1f2a5a',7,6);o(1410,400,95,95,'#ff8a3d',6);o(1440,380,30,30,'#ffcf3f',0);p('#7ff7ff',5,1300,610,1410,480,1520,610);txt('LEVEL UP',1410,600,40,'#ffffff','#14183a')
  r(1640,300,250,330,'#ffcf3f',7,6);for(let k=0;k<4;k++)r(1670+k*52,560-k*60,40,60+k*60,['#e5302a','#2fb8d0','#c45bff','#4fd17a'][k],5,4);txt('PIXEL',1765,350,44,'#211424',0)
  // window: evening sky + rooftops
  r(FWIN.x-26,FWIN.y-26,FWIN.w+52,FWIN.h+52,'#e8e4f4',8,8);r(FWIN.x,FWIN.y,FWIN.w,FWIN.h,grad(0,FWIN.y,0,FWIN.y+FWIN.h,'#ff9a6a','#ffcf8a','#ffe6b0'),5)
  for(let k=0;k<5;k++){const x=FWIN.x+10+k*84,h=90+(k*61)%140;r(x,FWIN.y+FWIN.h-h,74,h,['#7a5a8a','#5a4a7a','#8a6a9a'][k%3],4);r(x+24,FWIN.y+FWIN.h-h+30,22,26,'#ffd27a',0)}
  line('#e8e4f4',8,FWIN.x+FWIN.w/2,FWIN.y,FWIN.x+FWIN.w/2,FWIN.y+FWIN.h)
  // shelf with figures
  r(1250,760,560,22,'#3b2f6a',6);for(let k=0;k<5;k++){o(1300+k*110,725,26,34,['#7ff7ff','#ff5fd8','#ffcf3f','#4fd17a','#ff8a3d'][k],5);o(1300+k*110,682,18,18,'#f4d0ae',5)}
  r(-20,1010,LW+40,34,'#3b2f6a',5)
 }
 if(j===1){
  r(-20,1040,LW+40,500,grad(0,1040,0,1520,'#3c8a8c','#2b6a70'),6)                          // teal carpet
  for(let y=1080;y<1520;y+=60)line('#00000018',3,0,y,LW,y)
  o(1300,1400,420,70,'#ff5fd8',6);o(1300,1400,330,50,'#c43fb0',0)                          // round rug
  // desk + two monitors + PC tower (right)
  r(1920,960,620,36,'#2a2438',7,6);r(1950,996,26,330,'#2a2438',6);r(2490,996,26,330,'#2a2438',6)
  for(const [x,y,w,h] of MONS){r(x-14,y-14,w+28,h+28,'#14141c',7,8);r(x,y,w,h,grad(x,y,x+w,y+h,'#3a7bff','#c45bff'),0,4);r(x+w/2-12,y+h+14,24,30,'#14141c',5)}
  r(2050,950,300,14,'#3a3a4a',4,4)
  r(2380,1000,110,240,'#14141c',7,8);for(let k=0;k<3;k++)o(2435,1050+k*50,14,14,['#ff5fd8','#7ff7ff','#ffcf3f'][k],3)
  // low couch left with pillows
  r(-40,1130,520,160,'#ff8a3d',7,18);r(-40,1270,540,70,'#7a4a2a',7,10);r(40,1080,180,90,'#ffcf3f',6,26);r(240,1090,170,80,'#7ff7ff',6,26)
 }
 if(j===2){r(2380,1380,420,200,'#2a2438',7,12);o(2520,1330,90,40,'#ffcf3f',6)}
})
