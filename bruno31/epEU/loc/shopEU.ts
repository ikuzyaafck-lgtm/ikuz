// shopEU — electronics shop inside at night: TV wall, bright ceiling panels, dark night windows left, checkout right.
import {registerLoc,LW,LH} from '../kit'
// SHOPWIN = window glass (layer 0): at night darken it with a dark-blue rect + lamp dots (see tpaint S3)
export const SHOPWIN={x:62,y:282,w:516,h:716}
export const COUNTER={x:1700,top:1130},TERM={x:1800,y:1090}
registerLoc('shopEU',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,LH,'#eef2f6','#d8dee6'),0)
  r(-20,-20,LW+40,190,'#f8fafc',5);for(let k=0;k<6;k++){r(120+k*430,60,300,50,'#ffffff',4,6);glow(270+k*430,110,260,'#ffffffaa')}
  // night windows (left) — outside dark blue with lamp dots
  r(40,260,560,760,'#4a5568',8,6);r(62,282,516,716,grad(0,282,0,998,'#5fb6f0','#cfeeff'),5)
  for(let k=0;k<3;k++)r(90+k*170,600-k*60,140,400+k*60,['#f2c9a0','#cfd8f0','#e8b8c8'][k],4)
  r(62,860,516,140,'#8a8f9a',0);line('#4a5568',10,320,282,320,998);line('#4a5568',10,62,640,578,640)
  // TV wall
  const sc=['#3a7bff','#ff6a3d','#4fd17a','#c45bff','#ffcf3f','#2fd0e0']
  for(let a=0;a<4;a++)for(let b=0;b<3;b++){const x=760+a*300,y=280+b*210;r(x,y,260,170,'#15151f',7,8);r(x+12,y+12,236,146,grad(x,y,x+236,y+146,sc[(a+b)%6],sc[(a+b+2)%6]),0,4);o(x+90,y+80,30,30,'#ffffff66',0)}
  r(720,940,1280,70,'#c9ced6',6,6);txt('TV & SOUND',1360,976,40,'#2b3a8a',0)
  r(2080,300,440,90,'#2b3a8a',6,10);txt('KASSE',2300,346,54,'#ffffff','#14183a')
  r(-20,1010,LW+40,40,'#b8c0cc',5)
 }
 if(j===1){
  r(-20,1040,LW+40,500,grad(0,1040,0,1520,'#e6e9ee','#c4cad4'),6)
  for(let x=-200;x<LW;x+=200)line('#a8b0bc77',3,x,1040,x-160,1520);for(let y=1100;y<1520;y+=90)line('#a8b0bc77',3,0,y,LW,y)
  // shelf with headphones (left-mid)
  r(620,1000,420,330,'#8a96a8',6,6);for(let k=0;k<3;k++){r(640,1030+k*100,380,12,'#5a6478',4);for(let m=0;m<4;m++){c.beginPath();c.arc(690+m*90,1080+k*100,26,Math.PI,0);c.lineWidth=12;c.strokeStyle=['#e5302a','#211424','#2fb8d0','#ffcf3f'][m];c.stroke()}}
  // checkout counter + terminal + register, "Bin gleich zurück" sign
  r(1600,1130,900,300,'#5a6478',7,10);r(1580,1110,940,40,'#8a96a8',7,8)
  r(2120,980,240,130,'#2a2a38',6,8);r(2140,995,200,80,'#8cd0ff',4,4)
  r(1770,1040,70,80,'#2a2a38',5,10);r(1782,1052,46,30,'#9ff0b0',3,4)
  p('#fffaf0',6,1900,1110,1960,1000,2020,1110);txt('BIN GLEICH',1960,1060,15,'#211424',0);txt('ZURÜCK',1960,1085,15,'#211424',0)
 }
 if(j===2){r(-20,1420,LW+40,120,'#9aa4b4',7);for(let k=0;k<8;k++)r(k*340,1380,200,60,['#e5302a','#2fb8d0','#ffcf3f'][k%3],6,8)}
})
