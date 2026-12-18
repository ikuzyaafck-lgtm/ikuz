// 1997 long — hall97: narrow family hallway (green striped wallpaper, wood panelling, runner rug, doors)
// mid layer: front door x 150..520, VCR cabinet x 700..1180 (TV top / VCR display at ~ (940,1000)), kitchen door 1330..1660,
// wall phone plate x 1900..2020 y 740..970 (keypad y≈858..936) (scene draws handset + cable), bath door 2200..2520. Floor line y≈1200, feet ~1440.
import {registerLoc,LW,LH} from '../kit'
export const HALL={vcr:[940,1010],phone:[1960,860],doors:[[1330,1660],[2200,2520]]}
registerLoc('hall97',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,1200,'#cfe3a0','#b6d28a'),0)                        // wallpaper: sage green
  for(let x=0;x<LW;x+=110){r(x,-20,40,1100,'#a9c77e',0);for(let y=60;y<1000;y+=140)o(x+75,y+((x/110)%2)*70,12,12,'#f6d36a',0)}
  r(-20,980,LW+40,230,grad(0,980,0,1210,'#b9763f','#9b5a2e'),6)                         // wood panelling
  for(let x=0;x<LW;x+=70)line('#7a3f2266',4,x,985,x,1205)
  r(-20,968,LW+40,22,'#d68a4a',5)
  // ceiling lamp + warm pool of light
  line('#211424',5,1300,-20,1300,110);o(1300,150,120,60,'#ffe9a8',7);glow(1300,260,700,'#ffe7a066')
  // framed pictures (fictional) + key board + calendar
  r(560,300,220,170,'#d9a066',7,6);r(580,320,180,130,grad(0,320,0,450,'#6fc3ff','#ffe08a'),5);p('#4f9b49',5,580,450,640,380,700,430,760,370,760,450)
  r(1760,230,160,200,'#fffaf0',6,6);txt('1997',1840,265,34,'#e5484d','');for(let a=0;a<4;a++)for(let b=0;b<5;b++)r(1775+b*28,300+a*30,20,20,(a*5+b)%7?'#ffe8c8':'#ff9f7f',2)
  r(1720,560,150,90,'#9b5a2e',6,10);for(let k=0;k<4;k++){line('#c9cfd8',5,1745+k*32,600,1745+k*32,630);o(1745+k*32,640,9,12,['#ffcf3f','#e5484d','#3ad0ff','#7cdd59'][k],4)}
  r(-20,1200,LW+40,400,grad(0,1200,0,LH,'#c06b3c','#e29a5c'),6)                         // parquet
  for(let x=0;x<LW;x+=120)line('#8f4a2a66',4,x,1200,x-100,LH)
  p('#c33a4a',6,-20,1300,LW+20,1300,LW+20,1500,-20,1500)                                 // runner rug
  for(let x=0;x<LW;x+=80)p('#ffcf3f',0,x,1330,x+40,1310,x+80,1330,x+40,1350)
  for(let x=0;x<LW;x+=80)o(x+40,1450,12,12,'#ffcf3f',0)
 }
 if(j===1){
  r(-20,1340,LW+40,240,'#c33a4a',0);for(let x=0;x<LW;x+=80)o(x+40,1450,12,12,'#ffcf3f',0)   // rug continues on mid (covers bottom at wide Z)
  // front door with frosted glass (left)
  r(150,380,370,820,'#7a3f22',8,8);r(180,410,310,790,'#b8602f',7,6);r(240,460,190,300,grad(0,460,0,760,'#fff4c8','#ffd68a'),6,8);glow(335,610,280,'#fff0b066')
  o(450,820,18,18,'#ffcf3f',5);r(230,1080,90,20,'#c9cfd8',4,4)
  // VCR cabinet with small TV + video recorder (display drawn by scene)
  r(700,1040,480,180,'#9b5a2e',7,10);line('#7a3f22',5,940,1045,940,1215);o(900,1130,10,10,'#ffcf3f',4);o(980,1130,10,10,'#ffcf3f',4)
  r(735,975,410,70,'#2e3038',7,10);r(760,990,150,16,'#14161c',4,4);r(980,988,140,42,'#14161c',5,6);for(let k=0;k<4;k++)r(770+k*32,1016,24,14,'#8a8f9c',3,3)
  r(760,700,360,275,'#d8d2c4',7,26);r(790,725,250,220,grad(0,725,0,945,'#3b4c6b','#1d2438'),6,30);p('#ffffff22',0,805,740,920,740,805,870)
  for(let k=0;k<3;k++)o(1080,780+k*50,14,14,'#8a8f9c',4)
  line('#c9cfd8',5,880,700,820,600);line('#c9cfd8',5,900,700,980,590)                    // antenna
  // kitchen door (open → warm light), bath door (ajar)
  r(1310,360,370,850,'#7a3f22',8,8);r(1340,390,310,820,grad(0,390,0,1210,'#ffe39a','#ffc56a'),6);glow(1495,800,380,'#fff0b088')
  r(1360,520,120,160,'#ffffffaa',0,6);r(1360,900,270,24,'#d68a4a',0)
  r(2180,360,370,850,'#7a3f22',8,8);r(2210,390,310,820,'#5c6a8a',6);p('#b8602f',7,2210,390,2380,430,2380,1170,2210,1210);o(2360,800,14,14,'#ffcf3f',4)
  // wall phone plate (handset drawn by scene)
  r(1900,740,120,230,'#f2ecdc',7,16);r(1915,760,90,40,'#d8d2c4',5,8);for(let a=0;a<4;a++)for(let b=0;b<3;b++)o(1930+b*30,858+a*26,10,9,'#d8d2c4',3)
  // telephone bench + huge phone book / shoe rack under phone
  r(1820,1080,300,40,'#d68a4a',6,8);r(1840,1120,30,100,'#9b5a2e',5);r(2070,1120,30,100,'#9b5a2e',5)
  r(1830,960,270,120,'#ffe14d',7,8);for(let k=1;k<6;k++)line('#e0b020',3,1835,960+k*20,2095,960+k*20);r(1850,990,230,44,'#fff8d0',4,6);txt('TELEFONBUCH',1965,1012,26,'#211424','')
  for(let k=0;k<3;k++)o(1870+k*90,1210,38,16,['#e5484d','#3ad0ff','#ffffff'][k],5)
 }
 if(j===2){
  // coat rack (left edge) + umbrella stand (right edge)
  line('#7a3f22',22,40,-20,40,1600);for(const y of [380,520])line('#7a3f22',14,40,y,170,y-40)
  r(-120,320,260,520,'#3ad0ff',7,40);r(-80,560,240,560,'#ffcf3f',7,40)
  r(LW-170,1150,200,400,'#c33a4a',7,16);line('#211424',10,LW-120,1150,LW-140,800);line('#211424',10,LW-60,1150,LW-30,860)
 }
})
