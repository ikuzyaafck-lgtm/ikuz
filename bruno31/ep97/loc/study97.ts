// study97 — dad's 90s study: olive-orange wallpaper, wood shelves with folders + floppies, blinds with sun stripes,
// desk with beige PC tower, CRT monitor (screen drawn by the scene at SCR), modem + phone. (segment R)
import {registerLoc,LW,LH} from '../kit'
export const SCR={x:1665,y:745,w:330,h:250}          // monitor screen area in mid-layer coords
registerLoc('study97',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,1150,'#c9a24a','#e8c070'),0)
  for(let x=0;x<LW;x+=110){for(let y=40;y<1150;y+=130)o(x+(y/130%2)*55,y,26,34,'#b0803a66',0)}           // 70s wallpaper dots
  r(-20,780,LW+40,370,grad(0,780,0,1150,'#8a5a32','#6e4426'),6)                                          // wood panelling
  for(let x=0;x<LW;x+=130)line('#4e2c1688',4,x,790,x,1150)
  // window with blinds (left) + sun stripes
  r(160,150,620,560,'#7a4a2a',8,8);r(190,180,560,500,grad(0,180,0,680,'#7fc8ff','#fff0c0'),6)
  for(let y=190;y<680;y+=34)r(190,y,560,18,'#f4e6c0',3)
  for(let k=0;k<6;k++)p('#fff7c826',0,190,200+k*80,750,180+k*80,1500,1000+k*80,900,1050+k*80)
  // bookshelf with folders + floppy boxes
  r(980,120,620,640,'#7a4a2a',7,6)
  for(let s=0;s<3;s++){r(1000,140+s*205,580,190,'#4e2c16',0)
   for(let i=0;i<9;i++){const f=['#3a7bd5','#e5484d','#ffcf3f','#2a8f5a','#f4f0e0'][(i+s*2)%5];if(s<2)r(1012+i*62,170+s*205,54,155,f,5,4)
    if(s<2)r(1024+i*62,270+s*205,30,30,'#fff',3,15)}
   r(990,330+s*205,600,16,'#a5653e',4)}
  for(let i=0;i<6;i++){r(1020+i*92,480,80,80,['#211424','#3a7bd5','#e5484d','#211424','#ffcf3f','#7cdd59'][i],5,3);r(1040+i*92,484,40,26,'#c8c8d0',3);r(1034+i*92,520,52,30,'#fff',0)}   // floppies
  // framed certificate + calendar 1997
  r(2120,200,300,220,'#ffcf3f',7,6);r(2140,220,260,180,'#fffaf0',5);txt('URKUNDE',2270,280,34,'#7a4a2a',0);line('#c9a24a',5,2170,330,2370,330)
  r(2160,480,220,280,'#fff',7,6);r(2160,480,220,70,'#e5484d',7,6);txt('1997',2270,515,40,'#fff',0);for(let i=0;i<20;i++)r(2178+(i%5)*40,570+Math.floor(i/5)*44,30,32,'#eee',2)
  // carpet floor
  r(-20,1150,LW+40,400,grad(0,1150,0,LH,'#7a6a4a','#9a8458'),6)
  for(let y=1170;y<LH;y+=40)line('#5a4a3255',4,0,y,LW,y)
 }
 if(j===1){
  r(-20,1420,LW+40,120,'#9a8458',0)                                       // floor continues under the near edge (wide shots)
  // desk right: top at y 1010
  r(1450,1010,940,40,'#9b5a2e',7,8);r(1470,1050,40,330,'#7a3f22',6);r(2330,1050,40,330,'#7a3f22',6);r(2040,1050,290,280,'#8a4a26',6,6)
  for(let k=0;k<3;k++){r(2060,1070+k*85,250,72,'#9b5a2e',5,4);o(2185,1106+k*85,18,8,'#ffcf3f',3)}
  // PC tower (left of monitor, on the desk)
  r(1480,640,150,370,'#e6dcc4',7,10);r(1500,680,110,22,'#211424',4,3);r(1500,720,110,22,'#cfc4a8',4,3);r(1500,770,110,30,'#cfc4a8',4,3)
  o(1555,880,26,26,'#d8ccb0',6);r(1510,950,22,10,'#3a3',0)                                         // power button + LED
  // CRT monitor
  r(1640,700,380,340,'#e6dcc4',8,28);r(1700,1040,260,0,'',0);r(1720,1000,220,30,'#d6ccb0',6,8)
  r(1665,725,330,290,'#1c1a24',6,30)
  // keyboard + mouse + modem + phone
  r(1660,990,0,0,'',0);r(1660,995,340,30,'#e6dcc4',6,6)
  r(2050,960,170,50,'#2e3038',6,8);for(let i=0;i<5;i++)o(2075+i*30,985,6,6,'#5f6370',0)                // modem
  r(2240,940,120,70,'#e5484d',6,14);o(2300,935,50,16,'#e5484d',6)                                  // phone
 }
 if(j===2){
  r(-60,1180,200,420,'#6b3b2a',7,10);o(40,1120,200,170,'#4f9b49',7);o(-40,1040,120,100,'#6dbb53',6)  // rubber plant
  r(LW-120,1080,200,500,'#c77a3d',7,10);o(LW-20,1060,130,40,'#ffcf3f',6)                         // lamp stand
 }
})
