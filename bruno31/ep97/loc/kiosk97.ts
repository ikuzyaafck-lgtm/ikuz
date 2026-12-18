// kiosk97 — corner "Büdchen" outside: green kiosk with striped awning, sales window with candy jars, newspaper stand, sunny street.
import {registerLoc,LW,LH} from '../kit'
// sales window opening (mid coords): kiosk man stands inside, clipped above the ledge LEDGE
export const KW97={x:1180,y:620,w:760,ledge:1040}
registerLoc('kiosk97',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,900,'#3fa8f0','#9fdcff','#e8f6ff'),0)
  for(let i=0;i<5;i++){const x=200+i*560,y=150+50*Math.sin(i*2.3);o(x,y,140,46,'#fff',0);o(x+70,y-26,90,44,'#fff',0)}
  glow(2350,120,420,'#fff6c0cc')
  // houses behind (brick red + plaster pink)
  for(let i=0;i<6;i++){const x=-60+i*460,w=440,h=640+(i%3)*90,y=1000-h,col=['#c45a44','#f2a6a0','#e9c27a','#b85a6a','#f0b98a','#c45a44'][i]
   r(x,y,w,h,col,6);p('#7a3a3a',6,x-20,y,x+w/2,y-110,x+w+20,y)
   for(let a=0;a<3;a++)for(let b=0;b<Math.floor(h/170);b++){r(x+50+a*130,y+50+b*160,80,100,'#bfe6ff',5,4);line('#fff',4,x+90+a*130,y+50+b*160,x+90+a*130,y+150+b*160)}}
  for(let i=0;i<4;i++){const x=150+i*720;line('#5a3a2a',22,x,1000,x,760);o(x,640,170,150,'#4f9b49',6);o(x-60,700,100,80,'#6dbb53',5);o(x+70,600,100,90,'#3f8a43',5)}
  r(-20,980,LW+40,560,grad(0,980,0,LH,'#d8c2b0','#c2a690'),6)                                  // pavement
  for(let x=-200;x<LW;x+=150)line('#8a6a5a55',4,x,985,x-120,LH);for(let y=1060;y<LH;y+=90)line('#8a6a5a55',4,0,y,LW,y)
  // kiosk building
  r(950,430,1240,730,'#2f9a6a',8,10)
  r(1180,620,760,420,'#4a2a3a',7,6)                                                              // window opening (dark warm interior)
  glow(1560,700,420,'#ffcf7a66')
  for(let s=0;s<3;s++){r(1190,700+s*115,740,14,'#a8582c',4);for(let k=0;k<14;k++){const x=1205+k*52,h=50+(k*7+s*3)%30;r(x,700+s*115-h,40,h,['#ff4f7a','#ffe14d','#3ad0ff','#7cdd59','#fff','#ff8a3d','#c33ad2'][(k+s)%7],4,4)}}
  // awning stripes
  for(let i=0;i<14;i++){const x=900+i*97;p(i%2?'#fffaf0':'#e53b3b',6,x,400,x+97,400,x+97+8,500,x+8,500)}
  for(let i=0;i<14;i++)o(948+i*97+8,500,48,22,i%2?'#fffaf0':'#e53b3b',5)
  r(1300,520,520,86,'#ffe14d',7,14);txt('BÜDCHEN',1560,564,64,'#e53b3b')
  // posters on the kiosk side
  r(990,580,160,220,'#fffaf0',6,4);txt('EIS',1070,640,50,'#3a7bd5');o(1070,730,40,40,'#ff8ac0',5);p('#e9a06a',5,1040,750,1100,750,1070,800)
  r(1990,580,170,230,'#ffe14d',6,4);txt('LOTTO',2075,640,40,'#e53b3b');for(let k=0;k<6;k++)o(2030+(k%3)*45,710+Math.floor(k/3)*50,16,16,'#fff',4)
 }
 if(j===1){
  // counter ledge + lower kiosk wall with candy jars
  r(950,1040,1240,250,'#278558',8,6);r(1150,1020,820,40,'#e8c46c',7,8)
  for(let i=0;i<3;i++){const x=1220+i*90;r(x-36,940,72,82,'#bfe6ff88',5,12);r(x-28,925,56,18,'#e53b3b',4,4);for(let k=0;k<6;k++)o(x-18+(k%3)*18,975+Math.floor(k/3)*24,10,10,['#ff4f7a','#ffe14d','#7cdd59'][k%3],2)}
  for(let i=0;i<2;i++){const x=1800+i*95;r(x-36,940,72,82,'#bfe6ff88',5,12);r(x-28,925,56,18,'#3a7bd5',4,4);for(let k=0;k<6;k++)o(x-18+(k%3)*18,975+Math.floor(k/3)*24,10,10,['#ff8a3d','#fff','#c33ad2'][k%3],2)}
  // sticker packs display
  r(1590,960,150,62,'#fffaf0',5,6);for(let k=0;k<4;k++)r(1600+k*34,968,28,44,['#3ad0ff','#ff4f7a','#ffe14d','#7cdd59'][k],3,3)
  // newspaper stand (fictional papers)
  r(2230,880,300,420,'#a8582c',7,8);for(let k=0;k<3;k++){r(2250,900+k*130,260,110,'#fffaf0',5,3);txt(['MORGENPOST','ABENDBLATT','SPORT HEUTE'][k],2380,930+k*130,30,'#211424',0);for(let m=0;m<3;m++)line('#88888888',4,2265,960+k*130+m*14,2495,960+k*130+m*14)}
  r(-20,1395,LW+40,130,grad(0,1395,0,1500,'#cdb4a0','#b8987e'),6);for(let x=0;x<LW;x+=150)line('#8a6a5a55',4,x,1400,x-40,1500)
  // trash bin + bike rack left
  r(560,1120,120,200,'#e9732e',7,14);r(550,1110,140,24,'#b8551c',6,6)
  for(let k=0;k<4;k++)line('#cfd3dc',10,140+k*90,1330,140+k*90,1210,200+k*90,1210,200+k*90,1330)
 }
 if(j===2){
  for(const x of [-80,LW+60]){o(x,1500,320,200,'#4f9b49',7);for(let k=0;k<7;k++)o(x+200*Math.cos(k)*.8,1380+80*Math.sin(k*2),34,34,['#ffe14d','#fff','#ff5f7a'][k%3],4)}
 }
})
