// station97 — train station forecourt, daylight: sandstone station hall with copper roof, rectangular fountain
// with a stone sphere (centre x 1300), station clock on a post (face centre 2080,560 r 100 — hands by the scene).
import {registerLoc,LW,LH} from '../kit'
registerLoc('station97',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P,S=Math.sin
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,1000,'#5fb4ec','#a6dcf6','#fff1cc'),0)
  for(let i=0;i<5;i++){const x=240+i*540,y=150+40*S(i*1.7);o(x,y,180,50,'#ffffffcc',0);o(x+90,y-26,110,44,'#ffffffcc',0)}
  // trees left/right behind
  for(const x of [80,260,2340,2520]){r(x-14,760,28,300,'#6b4a3a',5);o(x,700,150,170,'#5aa35a',6);o(x-50,640,80,80,'#77bd5e',0)}
  // station hall
  r(380,500,1840,580,'#ecc58f',8);p('#4fa892',8,340,510,620,340,1980,340,2260,510)
  for(let k=0;k<14;k++)line('#3d8a78',4,460+k*120,500,560+k*105,350)
  r(1060,330,480,190,'#ecc58f',8);p('#4fa892',8,1030,340,1300,250,1570,340);txt('BAHNHOF',1300,440,84,'#fff7e0','#7a3f22')
  r(380,1000,1840,40,'#c99a68',6)
  for(let k=0;k<5;k++){const x=520+k*330;c.beginPath();c.moveTo(x,1000);c.lineTo(x,640);c.arc(x+110,640,110,Math.PI,0);c.lineTo(x+220,1000);c.closePath();c.fillStyle=grad(0,540,0,1000,'#7fc2e6','#3a6f9c');c.fill();c.lineWidth=7;c.strokeStyle='#211424';c.stroke()
   line('#21142488',4,x+110,540,x+110,1000);line('#21142488',4,x,780,x+220,780);p('#ffffff44',0,x+20,980,x+80,620,x+120,620,x+60,980)}
  for(let k=0;k<6;k++)r(430+k*340,600,24,400,'#d9ad78',5)
  // flags
  for(const x of [300,2300]){line('#5b5f6b',7,x,1060,x,470);p('#ff6b62',5,x,480,x+120,505,x,530)}
  r(-20,1040,LW+40,LH,grad(0,1040,0,LH,'#c9bba6','#a99a88'),5)
 }
 if(j===1){
  r(-20,1040,LW+40,500,grad(0,1040,0,1520,'#e2d6c2','#c8b7a0'),6)
  for(let row=0;row<10;row++){const y=1060+row*row*4.4+row*8;line('#9c8a7466',3,-20,y,LW+20,y)}
  for(let i=0;i<30;i++)line('#9c8a7444',3,1300+(i-15)*60,1050,1300+(i-15)*130,1520)
  // rectangular fountain with three jets + stone sphere
  r(700,1150,1200,110,'#9aa4b0',7,8);r(720,1130,1160,40,grad(0,1130,0,1170,'#4fc6e8','#2a8ec0'),5,6);r(690,1120,1220,26,'#b9c2cc',6,6)
  r(1250,1020,100,110,'#8a93a0',6,6);o(1300,950,90,90,grad(1240,880,1360,1020,'#d8dde4','#8c96a4'),7);o(1270,920,26,18,'#ffffff88',0)
  for(const x of [880,1720]){line('#bfefff',12,x,1130,x,880);o(x,870,26,20,'#e8fbff',4)}
  // station clock on a post
  r(2068,560,24,840,'#2e3440',6);r(2030,1370,100,34,'#2e3440',6,8);r(1960,440,240,240,'#2e3440',7,30);o(2080,560,100,100,'#ffffff',6)
  for(let k=0;k<12;k++){const a=k*Math.PI/6;line('#211424',k%3?5:10,2080+Math.cos(a)*74,560+Math.sin(a)*74,2080+Math.cos(a)*90,560+Math.sin(a)*90)}
  // bike stand + bench + planters
  for(let k=0;k<4;k++){c.beginPath();c.arc(340+k*70,1330,34,Math.PI,0);c.lineWidth=7;c.strokeStyle='#5b5f6b';c.stroke()}
  r(2320,1250,240,22,'#3e7fb0',6,6);r(2320,1210,240,22,'#3e7fb0',6,6);for(const x of [2335,2530])r(x,1270,16,80,'#2e3440',5)
  for(const x of [560,2000]){r(x-70,1380,140,80,'#7f8a96',7,8);o(x,1365,80,40,'#4f9b49',6);for(let k=0;k<5;k++)o(x-50+k*25,1350-10*S(k*3),14,14,['#ff5f7a','#ffd34f','#fff'][k%3],3)}
 }
 if(j===2){
  o(-60,1450,320,220,'#4f8f4a',7);o(40,1340,160,120,'#62a856',6)
  r(LW-30,300,50,1300,'#2e3440',7);r(LW-110,260,170,70,'#2e3440',7,14);o(LW-20,340,46,26,'#fff0b0',5)
 }
})
