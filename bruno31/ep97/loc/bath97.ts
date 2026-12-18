// 1997 long — bath97: pastel 90s bathroom (mint + pink tiles, pedestal sink, mirror cabinet, tub with shower curtain)
// mid layer: sink at x≈1500 (basin top y≈1120), mirror x 1330..1670 y 640..1000, floor line y≈1180, feet ~1440
import {registerLoc,LW,LH} from '../kit'
registerLoc('bath97',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,700,'#fff3dc','#ffe6c8'),0)                       // upper wall: cream
  r(-20,560,LW+40,700,'#8fe0cf',0)                                                       // tiled lower wall: mint
  for(let x=-20;x<LW;x+=90)line('#5fb8a666',4,x,560,x,1260)
  for(let y=560;y<1260;y+=90)line('#5fb8a666',4,-20,y,LW+20,y)
  for(let i=0;i<30;i++){const x=40+((i*7)%29)*90,y=605+((i*5)%7)*90;r(x-38,y-38,76,76,'#ff9fbf',0);o(x,y,18,18,'#fff4f8',0)}  // pink décor tiles
  r(-20,548,LW+40,24,'#ff7fa8',5)                                                        // border strip
  // frosted window with light
  r(230,150,360,330,'#d9a066',8,10);r(250,170,320,290,grad(0,170,0,460,'#d8f3ff','#ffffff'),6)
  for(let k=0;k<5;k++)o(320+k*55,250+30*Math.sin(k*2),26,26,'#ffffffaa',0)
  p('#fffef93a',0,250,460,570,170,900,900,500,1300); glow(410,320,320,'#fff7d0aa')
  // tub (left) with shower curtain
  r(-40,900,980,300,grad(0,900,0,1200,'#ffffff','#e9f1ff'),8,40)
  line('#c9cfd8',10,60,120,880,120); for(let k=0;k<9;k++)o(90+k*90,128,14,14,'#fff',4)
  for(let k=0;k<6;k++){const x=640+k*45;p(k%2?'#ffd0e4':'#ff9fbf',5,x,130,x+45,130,x+52+6*Math.sin(k),880,x+4,880)}
  for(let k=0;k<6;k++)o(670+((k*3)%6)*42,300+k*95,10,10,'#fffbe0',0)
  // towel rail + towels (right)
  line('#c9cfd8',10,2050,620,2450,620); r(2080,620,150,280,'#ffcf3f',6,14); r(2260,620,160,240,'#3ad0ff',6,14)
  for(let k=0;k<3;k++)line('#ffffff88',6,2100,680+k*60,2210,680+k*60)
  // shelf with fictional bottles
  r(1780,500,420,20,'#d9a066',5,6)
  ;[['#ff4f7a',60,110],['#7cdd59',44,80],['#ffe14d',50,130],['#c33ad2',40,90],['#3ad0ff',56,100]].forEach(([f,w,h],i)=>{const x=1800+i*80;r(x,500-h,w,h,f,5,10);r(x+w*.3,500-h-18,w*.4,20,'#fff',4,4)})
  txt('SCHAUM',1890,420,20,'#fff')
  r(-20,1180,LW+40,400,grad(0,1180,0,LH,'#b9dce8','#94c3d6'),6)                        // floor
  for(let x=-20;x<LW;x+=110)line('#6f9fb566',4,x,1180,x-90,LH)
  for(let y=1230;y<LH;y+=70)line('#6f9fb566',3,-20,y,LW+20,y)
 }
 if(j===1){
  r(-20,1330,LW+40,250,grad(0,1180,0,LH,'#b9dce8','#94c3d6'),0);for(let x=-20;x<LW;x+=110)line('#6f9fb566',4,x+120,1330,x+30,LH)   // floor continues on mid (covers bottom at wide Z)
  // mirror cabinet above sink (mirror drawn sharp here; the scene adds the smear)
  r(1300,610,400,420,'#ffffff',8,16); r(1330,640,340,360,grad(1330,640,1670,1000,'#cfeffc','#9ad3ec','#e6f8ff'),6,10)
  p('#ffffff88',0,1360,660,1440,660,1360,760); p('#ffffff66',0,1470,660,1500,660,1380,880,1360,880)
  r(1360,580,280,34,'#ffe8a8',5,12); glow(1500,600,260,'#fff3b088')                      // lamp bar
  // pedestal sink
  p('#ffffff',7,1420,1160,1580,1160,1560,1440,1440,1440)
  r(1320,1080,360,90,'#ffffff',7,40); o(1500,1100,140,22,'#cfe7f2',5)
  r(1490,1030,20,60,'#c9cfd8',5,6); r(1470,1030,70,18,'#c9cfd8',5,6)
  // cup with toothbrushes on sink edge
  r(1610,1010,50,70,'#ff9fbf',5,10); line('#3ad0ff',8,1625,1010,1610,960); line('#ffe14d',8,1645,1010,1660,955)
  // toilet (right) with fluffy pink cover + bath mat
  r(2120,1020,180,260,'#ffffff',7,20); o(2210,1340,170,70,'#ffffff',7); o(2210,1310,160,50,'#ff9fbf',6); r(2150,1360,120,90,'#ffffff',6,20)
  for(let k=0;k<12;k++)o(2070+k*28,1316+6*Math.sin(k*3),10,8,'#ff7fa8',0)
  o(1500,1470,300,55,'#ff7fa8',6); for(let k=0;k<14;k++)o(1240+k*38,1470+8*Math.sin(k*2.3),10,10,'#ffc2d6',0)
  // washing basket left
  r(980,1220,190,230,'#ffcf3f',7,18); for(let k=0;k<4;k++)line('#e0a520',5,1000,1260+k*45,1150,1260+k*45)
  r(990,1180,170,60,'#3ad0ff',5,20)
 }
 if(j===2){
  // foreground: plant (left) + towel edge (right)
  r(-40,1180,180,420,'#d9a066',7,16); o(40,1120,200,170,'#4f9b49',7); o(-30,1030,120,110,'#6dbb53',6); o(140,1060,110,100,'#3f8a43',6)
  r(LW-160,-20,200,900,'#ff9fbf',7,20); for(let k=0;k<6;k++)line('#ffffff88',6,LW-140,60+k*130,LW,60+k*130)
 }
})
