// plazaEU — station forecourt / shopping street (gold midday): brick station building with glass sliding doors (left),
// BÄCKEREI with striped awning (middle), green KIOSK with dog-food offer poster (right), cobbles, bollards, LED lamps.
import {registerLoc,LW,LH} from '../kit'
// SDOOR = station glass doors (layer 0), BAKERY / KIOSK fronts (layer 0), DOGSIGN = dog-food poster (layer 0), PLAMP = lamps (layer 1)
export const SDOOR={x:300,y:700,w:360,h:330},BAKERY={x:900,y:650,w:620,h:380},KIOSK={x:1760,y:620,w:700,h:410},DOGSIGN={x:2070,y:660,w:290,h:330}
export const PLAMPS=[[820,560],[1640,560]],PGROUND=1430
registerLoc('plazaEU',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,900,'#5aa8e8','#a8dcf8','#fff0c8'),0);glow(2100,160,420,'#fff4c0cc')
  for(let i=0;i<4;i++){const x=300+i*650,y=170+30*Math.sin(i*1.7);o(x,y,140,40,'#fff',0);o(x+60,y-22,80,36,'#fff',0)}
  // station building (brick, arch window, clock, sign)
  r(-40,180,800,850,'#c0583e',7);for(let y=220;y<1020;y+=40)line('#a0442e66',3,-40,y,760,y)
  p('#7a2e22',6,-60,190,360,60,780,190);r(-60,180,840,30,'#7a2e22',6)
  r(120,300,480,300,'#cfe8f5',7,0);c.beginPath();c.arc(360,300,240,Math.PI,0);c.fillStyle='#cfe8f5';c.fill();c.lineWidth=7;c.strokeStyle='#211424';c.stroke()
  for(let k=1;k<4;k++)line('#fffaf0',8,120+k*120,90+Math.abs(k-2)*30,120+k*120,600);line('#fffaf0',8,120,450,600,450)
  o(360,150,60,60,'#fffaf0',7);line('#211424',6,360,150,360,110);line('#211424',6,360,150,390,160)
  r(140,620,440,60,'#1d3a8a',6,8);txt('BAHNHOF',360,652,46,'#fff',0)
  r(SDOOR.x-20,SDOOR.y-10,SDOOR.w+40,SDOOR.h+10,'#5a6070',6,4);r(SDOOR.x,SDOOR.y,SDOOR.w,SDOOR.h,grad(0,700,0,1030,'#9ccbe2','#6a9ab8'),5)
  line('#fffaf0',6,SDOOR.x+SDOOR.w/2,SDOOR.y,SDOOR.x+SDOOR.w/2,SDOOR.y+SDOOR.h);r(SDOOR.x+90,SDOOR.y+30,180,40,'#4fd17a',4,6);txt('AUSGANG',SDOOR.x+180,SDOOR.y+50,26,'#fff',0)
  // houses above shops
  r(780,150,980,880,'#f2e2b0',6);r(1740,120,900,910,'#cfe6d0',6)
  for(let a=0;a<4;a++)for(let b=0;b<2;b++){const wx=840+a*230,wy=210+b*170;r(wx,wy,100,120,'#6fa0d0',5,4);line('#fff',5,wx+50,wy+4,wx+50,wy+116)}
  for(let a=0;a<4;a++)for(let b=0;b<2;b++){const wx=1800+a*210,wy=190+b*160;r(wx,wy,100,110,'#6fa0d0',5,4);line('#fff',5,wx+50,wy+4,wx+50,wy+106)}
  // bakery front
  r(BAKERY.x,BAKERY.y,BAKERY.w,BAKERY.h,'#fff3d8',6)
  for(let k=0;k<8;k++)p(k%2?'#fffaf0':'#c84b3a',5,BAKERY.x-20+k*82,BAKERY.y,BAKERY.x+62+k*82,BAKERY.y,BAKERY.x+62+k*82,BAKERY.y+90,BAKERY.x-20+k*82,BAKERY.y+90)
  r(BAKERY.x+80,BAKERY.y-90,460,80,'#8a4a2a',6,10);txt('BÄCKEREI',BAKERY.x+310,BAKERY.y-50,50,'#ffe8b0',0)
  r(BAKERY.x+40,BAKERY.y+110,360,240,'#fff8e0',6,4);for(let k=0;k<3;k++){r(BAKERY.x+60,BAKERY.y+180+k*60,320,10,'#c9a070',3)
   for(let m=0;m<4;m++)o(BAKERY.x+100+m*75,BAKERY.y+165+k*60,28,16,['#d89a50','#c07a3a','#e8b060'][k],4)}
  r(BAKERY.x+440,BAKERY.y+110,140,270,'#8a4a2a',6,6);o(BAKERY.x+460,BAKERY.y+250,8,8,'#ffcf3f',3)
  // kiosk (green booth with newspapers + dog food poster)
  r(KIOSK.x,KIOSK.y,KIOSK.w,KIOSK.h,'#3f8a5a',7,10);r(KIOSK.x-20,KIOSK.y-60,KIOSK.w+40,80,'#2f6a44',7,10);txt('KIOSK',KIOSK.x+KIOSK.w/2,KIOSK.y-20,56,'#fff6c0',0)
  r(KIOSK.x+30,KIOSK.y+40,260,230,'#ffe9a8',6,6);for(let k=0;k<3;k++)r(KIOSK.x+45+k*80,KIOSK.y+55,65,100,['#fffaf0','#ffd0d0','#d0e8ff'][k],4)
  for(let k=0;k<4;k++)r(KIOSK.x+45+k*60,KIOSK.y+175,48,70,['#e5302a','#2fb8d0','#ffcf3f','#c45bff'][k],4,4)
  r(KIOSK.x+30,KIOSK.y+290,260,120,'#8a6a4a',6,6);r(KIOSK.x+640,KIOSK.y+60,40,340,'#2f6a44',5,6)
  // dog food poster: bag with a dachshund silhouette, 'HUNDEFUTTER', 'ANGEBOT'
  const D=DOGSIGN;r(D.x,D.y,D.w,D.h,'#fffaf0',7,8);r(D.x+10,D.y+10,D.w-20,60,'#e5302a',4,6);txt('ANGEBOT!',D.x+D.w/2,D.y+42,38,'#fff',0)
  p('#d8a050',6,D.x+70,D.y+110,D.x+230,D.y+110,D.x+245,D.y+270,D.x+55,D.y+270);r(D.x+60,D.y+100,180,26,'#b07a30',5,6)
  o(D.x+150,D.y+200,60,24,'#8a4a2a',4);o(D.x+205,D.y+185,22,18,'#8a4a2a',4);line('#8a4a2a',8,D.x+110,D.y+220,D.x+105,D.y+240);line('#8a4a2a',8,D.x+190,D.y+220,D.x+195,D.y+240)
  txt('HUNDEFUTTER',D.x+D.w/2,D.y+300,32,'#211424',0)
  for(let i=0;i<14;i++){const x=i*200-60;o(x,1035,90,50,i%2?'#4f8a4c':'#3f7a46',5)}
  r(-20,1030,LW+40,30,'#8a7a6a',5)
 }
 if(j===1){
  r(-20,1050,LW+40,480,grad(0,1050,0,1520,'#e2cfae','#c8b08a'),6)
  for(let x=-200;x<LW+200;x+=150)line('#a8906a66',3,x,1055,x-90,1520);for(const y of [1130,1240,1380])line('#a8906a55',3,-20,y,LW,y)
  PLAMPS.forEach(([x,y])=>{r(x-10,y,20,1400-y,'#3a4352',5);r(x-10,y-10,110,26,'#3a4352',5,8);r(x+40,y+14,56,10,'#fff6d8',3,4)})
  for(const x of [700,1180,1640,2560])r(x-18,1290,36,110,'#5a6478',5,10)
  r(1250,1240,300,150,'#a8744a',6,8);o(1300,1220,70,50,'#4f8a4c',5);o(1400,1200,80,60,'#5a9a56',5);o(1500,1220,60,46,'#4f8a4c',5)   // planter
  for(let k=0;k<3;k++){line('#8a93a0',10,2050+k*90,1380,2050+k*90,1300);c.beginPath();c.arc(2080+k*90,1300,30,Math.PI,0);c.lineWidth=10;c.strokeStyle='#8a93a0';c.stroke()}
  p('#fffaf0',6,1060,1390,1110,1240,1160,1390);txt('BREZEL',1110,1330,22,'#211424',0)        // bakery A-frame
 }
 if(j===2){for(const x of [-100,LW+80]){o(x,1440,300,220,'#3e6d3f',7);o(x+60,1340,170,130,'#4f8a4c',6)}}
})
