// street97 — sunny side street: pastel townhouses, lime trees, cobbles, yellow phone booth (generic, no logo).
import {registerLoc,LW,LH,PI} from '../kit'
// phone booth on the mid layer: body x0..x1, floor y; scenes draw Bruno inside, then boothFront() over him
export const PB97={x0:1560,x1:1960,top:560,floor:1430}
export function boothFront(c,open=0){
 const {x0,x1,top,floor}=PB97;c.save();c.lineJoin='round';c.lineWidth=8;c.strokeStyle='#211424'
 // glass tint + frame (door = front panel; open slides it right)
 const dx=open*300
 c.fillStyle='#bfe6ff33';c.fillRect(x0+30+dx,top+90,x1-x0-60,floor-top-140)
 c.fillStyle='#ffcf2f';for(const r of [[x0+dx,top+70,30,floor-top-70],[x1-30+dx,top+70,30,floor-top-70],[x0+dx,floor-60,x1-x0,60],[x0+dx,top+520,x1-x0,22]]){c.beginPath();c.rect(r[0],r[1],r[2],r[3]);c.fill();c.stroke()}
 c.globalAlpha=.5;c.strokeStyle='#ffffff';c.lineWidth=10;c.beginPath();c.moveTo(x1-110+dx,top+140);c.lineTo(x1-60+dx,top+240);c.stroke();c.restore()}
registerLoc('street97',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,900,'#58b4f0','#bfe8ff','#fff1d0'),0)
  glow(300,140,420,'#fff8c8dd')
  for(let i=0;i<4;i++){const x=600+i*600,y=170+40*Math.sin(i*1.7);o(x,y,150,44,'#fff',0);o(x+60,y-24,80,40,'#fff',0)}
  // pastel townhouses (mint / lilac / peach / sky)
  for(let i=0;i<7;i++){const x=-80+i*390,w=380,h=720+(i%2)*120,y=1020-h,col=['#9fe0c8','#d6b8f0','#ffc8a0','#a8d8ff','#fff0a0','#f4b0c8','#9fe0c8'][i]
   r(x,y,w,h,col,6);r(x-10,y-30,w+20,40,'#7a5a7a',6,6)
   for(let a=0;a<2;a++)for(let b=0;b<Math.floor((h-200)/180);b++){const wx=x+60+a*170,wy=y+60+b*170;r(wx,wy,100,120,'#5a8ac8',5,6);r(wx-10,wy+120,120,14,'#fffaf0',4);if((i+a+b)%3===0){r(wx-6,wy+90,112,30,'#e53b3b',4,6);for(let m=0;m<4;m++)o(wx+10+m*27,wy+88,10,10,['#ff4f7a','#ffe14d'][m%2],3)}}
   r(x+w/2-60,1020-220,120,220,'#7a4426',6,50);o(x+w/2+35,1020-110,8,8,'#ffcf3f',3)}
  for(let i=0;i<5;i++){const x=120+i*600;line('#5a3a2a',24,x,1060,x,760);o(x,620,190,170,'#5fa84a',6);o(x-80,700,110,80,'#7cc55a',5);o(x+90,600,110,90,'#4f9b49',5);glow(x-60,560,160,'#fff6b044')}
  r(-20,1020,LW+40,520,grad(0,1020,0,LH,'#c8b8c8','#b0a0b4'),6)                                   // cobbled pavement
  for(let y=1040;y<LH;y+=38)for(let x=((y/38)%2)*30;x<LW;x+=60)o(x,y,26,14,'#a896aa',0)
  r(-20,1015,LW+40,22,'#8a7a8c',5)
 }
 if(j===1){
  const {x0,x1,top,floor}=PB97
  r(-20,1390,LW+40,130,grad(0,1390,0,1500,'#d8cfc2','#c4b8a8'),6);for(let x=0;x<LW;x+=160)line('#8a7a8c66',4,x,1395,x-30,1500)
  // booth body: back wall glass, roof, phone unit inside
  r(x0,top+60,x1-x0,floor-top-60,'#fff1b0',8,6);r(x0+30,top+90,x1-x0-60,floor-top-150,'#d8f0ff',5,4)
  r(x0-20,top,x1-x0+40,90,'#ffcf2f',8,12);r(x0+60,top+18,x1-x0-120,52,'#fffaf0',5,8);txt('TELEFON',(x0+x1)/2,top+46,40,'#211424',0)
  r(x0+250,top+230,110,200,'#4a4a58',6,10);r(x0+265,top+250,80,40,'#9ccf8a',4,4);for(let k=0;k<9;k++)r(x0+268+(k%3)*26,top+310+Math.floor(k/3)*28,20,20,'#cfd3dc',3,3)
  r(x0+232,top+250,26,130,'#2e3038',5,10)                                                           // receiver hanging
  line('#211424',6,x0+245,top+380,x0+260,top+420,x0+300,top+430)
  // street sign + post box
  line('#5a5a68',12,600,1300,600,700);r(480,640,240,90,'#fffaf0',6,8);txt('LINDENWEG',600,686,34,'#211424',0)
  r(900,1050,140,260,'#ffcf2f',7,30);r(925,1110,90,16,'#211424',0);o(970,1200,30,30,'#211424',4)
  // flower tubs
  for(const x of [1200,2300]){r(x-90,1250,180,120,'#c9643a',7,10);for(let k=0;k<6;k++)o(x-60+k*24,1230-(k%2)*20,22,22,['#ff4f7a','#ffe14d','#fff'][k%3],4)}
 }
 if(j===2){
  for(const x of [-60,LW+40]){r(x-30,1050,60,500,'#5a3a2a',7);o(x,980,260,200,'#4f9b49',7);o(x+80,900,140,110,'#6dbb53',6)}
 }
})
