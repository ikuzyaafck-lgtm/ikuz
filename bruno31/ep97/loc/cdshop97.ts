// cdshop97 — 90s record/CD shop: violet walls, CD wall racks, vinyl crates, listening station (left), counter (right),
// shop window with sun beams. Violet/pink + warm wood key. Owner: agent 3.
import {registerLoc,LW,LH,PI,sin,cos} from '../kit'
registerLoc('cdshop97',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 const cols=['#ff4f7a','#3ad0ff','#ffe14d','#fffaf0','#7cdd59','#c33ad2','#ff8a3d','#2a2238']
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,1200,'#5a2f8a','#8a3fa6','#c45a9a'),0)
  for(let x=0;x<LW;x+=180)line('#ffffff10',30,x,0,x,1200)
  // shop window (right) with sunlight
  r(2020,220,520,700,'#ffe9b0',8,8);r(2040,240,480,660,grad(0,240,0,900,'#9fdcff','#fff4c4'),6,4)
  for(let i=0;i<3;i++){r(2060+i*150,640,130,260,['#ffb38f','#8fd6b8','#f7c86a'][i],4)}
  line('#211424',8,2280,240,2280,900);txt('PLATTEN',2280,180,70,'#ffe14d')
  p('#fff6c033',0,2040,240,2520,240,1900,1500,1100,1500)
  // CD wall racks
  for(let s=0;s<2;s++){const x0=140+s*900
   r(x0,200,760,800,'#6a3a2a',8,10)
   for(let row=0;row<6;row++){const y=230+row*125;r(x0+20,y+100,720,16,'#9b5a2e',4)
    for(let k=0;k<30;k++){const cx=x0+28+k*24;r(cx,y+8,20,92,cols[(k*7+row*3+s)%8],3,2)}}
  }
  r(220,110,600,80,'#ffe14d',7,14);txt('NEU',520,150,56,'#e53b3b');r(1120,110,600,80,'#3ad0ff',7,14);txt('CHARTS',1420,150,56,'#fff')
  // posters
  r(1820,260,170,240,grad(0,260,0,500,'#2b1e5a','#ff4f7a'),6,4);txt('TECHNO',1905,330,30,'#ffe14d');txt('97',1905,420,70,'#fff')
  r(-20,1100,LW+40,420,'#2a2238',6)
  for(let x=-20,i=0;x<LW;x+=110,i++)for(let y=1100,k=0;y<LH;y+=90,k++)if((i+k)%2)r(x-(y-1100)*.25,y,110,90,'#f3eadc',0)
  p('#ffffff18',0,1100,1500,1900,1500,2040,1100,1700,1100)
 }
 if(j===1){
  // listening station (left): counter + headphones + discmen on display
  r(120,900,560,40,'#ffcf3f',7,10);r(140,940,520,330,'#c33ad2',7,10);txt('HÖRSTATION',400,1040,40,'#fff')
  for(let k=0;k<3;k++){const x=210+k*170;p('',9,x-40,880,x-40,820,x,790,x+40,820,x+40,880);o(x-40,880,18,26,'#2a2238',6);o(x+40,880,18,26,'#2a2238',6)}
  // vinyl crates (middle)
  for(let k=0;k<3;k++){const x=880+k*360
   for(let i=0;i<9;i++)r(x+20+i*30,940-(i%3)*10,26,170,cols[(i+k*3)%8],4,3)
   r(x,1040,320,190,'#a8582c',7,8);line('#7a3f22',5,x+10,1100,x+310,1100);r(x+30,1230,26,50,'#7a3f22',5);r(x+264,1230,26,50,'#7a3f22',5)}
  r(1000,860,400,70,'#ffe14d',6,10);txt('SINGLES 5 DM',1200,895,36,'#e53b3b')
  // counter (right)
  r(1950,1000,520,50,'#ffcf3f',7,10);r(1980,1050,460,260,'#3ad0ff',7,10)
  r(2180,900,180,110,'#d8d2c4',6,12);r(2200,920,140,40,'#7cdd59',4,6)
 }
 if(j===2){
  for(const x of [-60,LW+60]){r(x-50,700,100,800,'#3a1f4a',8,8);for(let i=0;i<8;i++)r(x-40,740+i*90,80,70,cols[i],5,4)}
 }
})
