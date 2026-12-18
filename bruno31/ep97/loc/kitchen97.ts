// 1997 long — kitchen97: orange/brown 70s–90s family kitchen (flower tiles, wall cabinets, big cream fridge, checkered table)
// mid layer: fridge x 1480..1860 y 540..1440 (note spot ≈ (1640,820)); floor line y≈1220, feet ~1440
import {registerLoc,LW,LH} from '../kit'
export const KITCHEN={note:[1640,830],fridge:[1480,540,380,900]}
registerLoc('kitchen97',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,1200,'#ffe0a0','#ffc978'),0)
  // tile band with flower tiles behind the counter
  r(-20,600,1460,420,'#fff1d6',0);for(let x=0;x<1440;x+=80)line('#e8c99a',3,x,600,x,1020);for(let y=600;y<1020;y+=80)line('#e8c99a',3,-20,y,1440,y)
  for(let a=0;a<5;a++)for(let b=0;b<9;b++)if((a+b)%2===0){const x=40+b*160,y=640+a*80;for(let k=0;k<5;k++)o(x+14*Math.cos(k*1.26),y+14*Math.sin(k*1.26),10,10,'#ff8a3d',0);o(x,y,8,8,'#9b5a2e',0)}
  // window with plants
  r(2000,170,470,440,'#c77a3d',8,10);r(2025,195,420,390,grad(0,195,0,585,'#4fb7f5','#a9e6ff','#fff4c4'),6);r(2228,195,14,390,'#fff4d5',4)
  p('#fffef93a',0,2025,585,2445,195,2700,900,2100,1400);glow(2235,390,380,'#fff7d0aa')
  r(2000,610,470,26,'#d68a4a',5,6);for(let k=0;k<3;k++){r(2050+k*140,540,70,70,'#e5734a',5,8);o(2085+k*140,515,50,40,'#4f9b49',5)}
  // wall cabinets
  for(let k=0;k<4;k++){r(60+k*340,160,320,330,'#d68a4a',7,10);r(85+k*340,185,270,280,'#e9a060',5,8);o(320+k*340,440,10,10,'#ffe14d',4)}
  // wall clock + calendar
  o(1700,260,90,90,'#fffaf0',7);line('#211424',6,1700,260,1700,200);line('#211424',6,1700,260,1745,280)
  r(-20,1210,LW+40,400,'#ffe8b0',6);for(let a=0;a<6;a++)for(let b=0;b<30;b++)if((a+b)%2)r(-20+b*90,1210+a*60,90,60,'#f2a05a',0)   // linoleum
 }
 if(j===1){
  for(let a=0;a<5;a++)for(let b=0;b<30;b++)r(-20+b*90,1330+a*60,90,60,(a+b)%2?'#f2a05a':'#ffe8b0',0)   // linoleum continues on mid
  // counter + stove + sink (left)
  r(-20,1010,1460,40,'#fff4dc',6,6);r(-20,1050,1460,190,'#b8602f',7,6)
  for(let k=0;k<4;k++){r(20+k*355,1075,330,140,'#d68a4a',5,8);o(185+k*355,1100,10,10,'#ffe14d',4)}
  r(420,960,280,52,'#e0e0e8',6,8);for(const x of [490,630])o(x,960,48,12,'#3a3a44',5)
  o(560,925,70,40,'#e5484d',6);r(610,910,90,14,'#211424',0,4)                             // pot
  r(950,980,300,32,'#c9cfd8',6,8);line('#c9cfd8',10,1100,980,1100,900,1150,900)
  r(160,930,90,80,'#fff',5,10);r(170,890,70,40,'#ffcf3f',5,8)                            // coffee machine
  // big cream fridge
  r(1480,540,380,900,'#fff4dc',8,40);line('#211424',7,1480,860,1860,860);r(1500,560,30,280,'#ffffff88',0,12)
  r(1810,640,20,160,'#c9cfd8',5,8);r(1810,900,20,200,'#c9cfd8',5,8)
  // magnets (fruit)
  o(1540,620,22,22,'#e5484d',5);o(1780,700,24,18,'#ffe14d',5);o(1560,980,20,20,'#7cdd59',5);r(1740,1010,40,40,'#3ad0ff',5,8)
  r(1520,1100,200,140,'#ffffff',5,6);for(let k=0;k<4;k++)line('#3ad0ff',4,1540,1130+k*26,1690,1130+k*26)   // kid drawing
  o(1600,1170,24,24,'#ffe14d',4)
  // table with checkered cloth (right) + chair
  p('#ffffff',7,1980,1080,2560,1080,2600,1220,1940,1220)
  for(let b=0;b<8;b++)p('#e5484d',0,1990+b*72,1085,2026+b*72,1085,2016+b*72+20,1215,1980+b*72+20,1215)
  r(2000,1220,24,220,'#9b5a2e',5);r(2500,1220,24,220,'#9b5a2e',5)
  r(2240,1010,60,70,'#ffcf3f',5,10);o(2160,1060,60,16,'#fffaf0',5)
 }
 if(j===2){
  // hanging herbs / pot plant left, chair back right
  r(-40,1100,220,500,'#e5734a',7,18);o(60,1040,200,150,'#4f9b49',7);o(-20,960,120,100,'#6dbb53',6)
  r(LW-120,900,40,700,'#9b5a2e',7,10);r(LW-60,900,40,700,'#9b5a2e',7,10);r(LW-140,900,160,60,'#c77a3d',7,10)
 }
})
