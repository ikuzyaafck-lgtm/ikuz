// streetEU — today's town street (generic, no city/brand names): plaster facades, an electronics shop with big
// glass front, bakery, LED street lamps, e-scooter, bike stand. Layer 0 = sky + facades, 1 = pavement/road/lamps, 2 = foreground.
import {registerLoc,LW,LH} from '../kit'
// light sources for the night pass: windows on layer 0 [x,y,w,h], lamps on layer 1 [x,y(head)], shop glass on layer 0
export const WIN0:number[][]=[],LAMPS=[[380,640],[1900,640]],SHOP={x:880,y:620,w:820,h:400},GROUND=1440
registerLoc('streetEU',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  WIN0.length=0
  r(-20,-20,LW+40,LH+40,grad(0,0,0,900,'#4fb0f0','#b8e6ff','#fff0cc'),0)
  glow(2250,150,380,'#fff8c8cc')
  for(let i=0;i<5;i++){const x=200+i*560,y=150+40*Math.sin(i*1.3);o(x,y,150,44,'#fff',0);o(x+60,y-24,80,40,'#fff',0)}
  const cols=['#f6d7b0','#b9d8ea','#e8c4d8','#cfe6c0','#f2e6a8','#d8c8f0']
  const H=[[-120,760],[300,640],[1740,700],[2180,820]]
  H.forEach(([x,h],i)=>{const w=440,y=1030-h;r(x,y,w,h,cols[i%6],6);r(x-14,y-26,w+28,34,'#6a5a72',6,4)
   for(let a=0;a<3;a++)for(let b=0;b<Math.floor((h-260)/170);b++){const wx=x+50+a*130,wy=y+60+b*170;r(wx,wy,90,120,'#6fa0d0',5,4);line('#ffffff',6,wx+45,wy+4,wx+45,wy+116);r(wx-8,wy+118,106,12,'#fffaf0',4);WIN0.push([wx,wy,90,120,(i*7+a*3+b*5)%4])}
   r(x+170,1030-210,100,210,'#5a4660',6,8);o(x+250,1030-100,7,7,'#ffcf3f',3)})
  // electronics shop (big glass front, TVs inside) — x 740..1740
  r(740,300,1000,730,'#e9e4dc',6);r(726,280,1028,36,'#5a5a68',6,4)
  for(let a=0;a<6;a++){const wx=780+a*160;r(wx,340,110,150,'#6fa0d0',5,4);line('#ffffff',6,wx+55,344,wx+55,486);WIN0.push([wx,340,110,150,a%3])}
  r(760,520,960,90,'#2b3a8a',6,8);txt('ELEKTRO',1240,566,64,'#ffffff','#14183a')
  r(SHOP.x,SHOP.y,SHOP.w,SHOP.h,grad(0,620,0,1020,'#cfe8f5','#a8cde0'),7)
  for(let k=0;k<4;k++){const tx=920+k*190,ty=660;r(tx,ty,160,100,'#1e1e2a',6,6);r(tx+10,ty+10,140,80,['#3a7bff','#ff6a3d','#4fd17a','#c45bff'][k],0,3)}
  r(930,800,720,40,'#9aa3ad',5,4);for(let k=0;k<5;k++)r(950+k*140,770,90,30,'#2a2a38',4,4)
  r(1650,640,0,0,'',0);r(1630,700,90,320,'#3d4a5e',6,4);o(1640,870,6,6,'#cfd3dc',2)        // door
  // bakery awning between
  r(300,850,440,30,'#c84b3a',5,4)
  for(let i=0;i<14;i++){const x=i*200-60;o(x,1035,90,60,i%2?'#4f8a4c':'#3f7a46',5)}
  r(-20,1030,LW+40,30,'#8a7a8c',5)
 }
 if(j===1){
  r(-20,1050,LW+40,340,grad(0,1050,0,1390,'#cbbfc6','#b6a8b4'),6)                         // wide pavement
  for(let x=0;x<LW;x+=130)line('#8a7a8c55',3,x,1055,x-60,1385)
  r(-20,1385,LW+40,140,grad(0,1385,0,1520,'#57506a','#463f5a'),6)                          // road edge
  r(-20,1380,LW+40,16,'#d8d0c8',4)
  // LED street lamps (modern: slim pole + flat head)
  LAMPS.forEach(([x,y])=>{r(x-10,y,20,1390-y,'#3a4352',5);r(x-10,y-10,110,26,'#3a4352',5,8);r(x+40,y+14,56,10,'#fff6d8',3,4)})
  // e-scooter + bike stand
  line('#211424',10,2350,1380,2400,1180);line('#2fb8d0',8,2350,1380,2400,1180);r(2300,1370,200,18,'#2fb8d0',6,8);o(2310,1395,22,22,'#211424',5);o(2490,1395,22,22,'#211424',5);r(2380,1170,60,12,'#211424',4,4)
  for(let k=0;k<3;k++){line('#8a93a0',10,560+k*90,1370,560+k*90,1290);c.beginPath();c.arc(560+k*90+30,1290,30,Math.PI,0);c.lineWidth=10;c.strokeStyle='#8a93a0';c.stroke()}
  // A-frame sign in front of the bakery
  p('#fffaf0',6,420,1380,470,1230,520,1380);txt('KAFFEE',470,1320,26,'#211424',0)
 }
 if(j===2){
  for(const x of [-80,LW+60]){o(x,1440,300,220,'#3e6d3f',7);o(x+90,1360,160,120,'#4f8a4c',6)}
 }
})
