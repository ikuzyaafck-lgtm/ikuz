// cafeEU — small modern coffee bar / to-go counter: sage-green wall, chalk menu board, terracotta floor, light-oak counter,
// big red espresso machine, brass pendant lamps, street window left. Owner: agent 2.
// counterFront(c) = counter front panel (call in v.mid AFTER the barista so her legs are hidden).
import {registerLoc,pen,LW,LH} from '../kit'
export const CAFEWIN={x:110,y:250,w:640,h:740},PEND=[[1560,600],[1960,600],[2360,600]],TERMINAL=[1420,1030],FLOOR=1440
registerLoc('cafeEU',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,1040,'#d6ead8','#b9d6c0'),0)
  for(let x=-20;x<LW;x+=64)line('#ffffff30',3,x,0,x,1030)                                   // wall panelling
  // street window (morning street outside)
  r(CAFEWIN.x-24,CAFEWIN.y-24,CAFEWIN.w+48,CAFEWIN.h+48,'#3a4a44',8,10)
  r(CAFEWIN.x,CAFEWIN.y,CAFEWIN.w,CAFEWIN.h,grad(0,250,0,990,'#7cc6f2','#d6f0ff'),5)
  for(let k=0;k<3;k++){const x=CAFEWIN.x+30+k*215,h=330+(k*77)%140;r(x,990-h-120,190,h,['#f6d7b0','#e8c4d8','#cfe6c0'][k],5);for(let a=0;a<2;a++)for(let b=0;b<2;b++)r(x+30+a*80,990-h-90+b*110,50,70,'#6fa0d0',4,3)}
  r(CAFEWIN.x,870,CAFEWIN.w,120,'#a8a0a8',0);line('#3a4a44',10,CAFEWIN.x+CAFEWIN.w/2,CAFEWIN.y,CAFEWIN.x+CAFEWIN.w/2,CAFEWIN.y+CAFEWIN.h)
  p('#ffffff40',0,170,280,300,280,180,600,120,600);txt('KAFFEE · TO GO',430,430,46,'#ffffff','#2c5a48')
  // glass door
  r(840,360,250,680,'#3a4a44',8,8);r(862,382,206,620,grad(0,380,0,1000,'#9fd8f6','#e2f6ff'),5);r(1040,640,16,120,'#c9a24a',4,6)
  // chalk menu board
  r(1260,140,900,420,'#223a32',9,12);r(1280,160,860,380,'#2c4a40',0,8);txt('KARTE',1710,215,56,'#ffe9a8','')
  const M=[['ESPRESSO','2,20'],['CAPPUCCINO','2,80'],['LATTE','3,40'],['CROISSANT','1,90']]
  M.forEach(([a,b],i)=>{c.font='700 44px Montserrat, sans-serif';c.textAlign='left';c.fillStyle='#f4f1e6';c.fillText(a,1340,290+i*66);c.textAlign='right';c.fillText(b+' €',2080,290+i*66)})
  line('#f4f1e680',4,1340,250,2080,250)
  // shelf with cups + bean jars
  r(1240,640,960,26,'#c99a62',6,6);for(let k=0;k<8;k++){const x=1280+k*112;if(k%3===2){r(x,560,70,80,'#f2e6c8',5,10);o(x+35,600,18,18,'#6a3f22',0)}else{r(x,590,64,50,['#ffffff','#ff7a5a','#ffcf3f'][k%3],5,8)}}
  // back counter + big red espresso machine + grinder
  r(1180,880,1440,160,'#e8d9bf',7,6);r(1160,860,1480,30,'#b98a5a',6,6)
  r(1460,700,420,170,'#e5302a',7,16);r(1480,716,380,40,'#ffd0c0',4,8);for(let k=0;k<3;k++){o(1530+k*140,800,22,22,'#cfd3dc',5);r(1515+k*140,825,30,40,'#3a3a44',4,4)}
  r(1980,700,110,170,'#3a3a44',7,12);p('#9aa3ad',6,1980,700,2090,700,2060,640,2010,640)
  r(2200,780,260,90,'#ffffff',6,8);for(let k=0;k<4;k++)o(2240+k*60,800,20,10,'#e8e2d2',4)
  o(2470,420,90,110,'#4f8a4c',6);r(2430,500,80,90,'#d9886a',6,8)
  r(-20,1030,LW+40,20,'#8a6a52',5)
 }
 if(j===1){
  r(-20,1040,LW+40,500,'#e9d8c4',6)
  for(let y=1040,row=0;y<LH;y+=90,row++)for(let x=-200+(row%2)*110;x<LW+200;x+=220){p('#d9886a',0,x,y,x+110,y,x+110-40,y+90,x-40,y+90)}
  // pendant lamps (brass shades)
  PEND.forEach(([x,y])=>{line('#211424',5,x,-20,x,y-60);p('#c9a24a',6,x-70,y,x+70,y,x+30,y-70,x-30,y-70);o(x,y+6,40,12,'#fff6d8',4)})
  // standing table at the window
  r(330,1060,420,36,'#c99a62',7,10);r(525,1096,30,330,'#3a3a44',6);o(540,1430,110,18,'#3a3a44',6)
  r(430,1004,46,56,'#ffffff',5,6);o(453,1004,24,8,'#7a4a2a',3)
  // potted plant by the door
  r(1000,1250,130,170,'#d9886a',7,10);for(let k=0;k<5;k++)o(1065+(k-2)*40,1180-(k%2)*50,50,90,'#3f7a46',6,(k-2)*.35)
 }
 if(j===2){o(-40,1480,240,190,'#3e6d3f',7);o(80,1380,130,110,'#4f8a4c',6);r(2420,1300,260,40,'#c99a62',7,10);r(2450,1340,30,240,'#3a3a44',6)}
})
// counter front (mid layer coords): light oak slats + mint tile band, terminal + cup stack + pastry case on top
export function counterFront(c){const {r,o,line}=pen(c)
 r(1250,1080,1360,360,'#e2c39a',7,8);for(let x=1290;x<2600;x+=70)line('#b98a5a90',4,x,1130,x,1430);r(1250,1080,1360,46,'#8fd0b0',6,4)
 r(1230,1050,1400,40,'#f6efe2',7,8)
 r(2050,900,360,150,'#dff4ff99',6,8);for(let k=0;k<4;k++)o(2110+k*85,1015,34,20,['#f2b64a','#e8a070','#f2b64a','#c97a4a'][k],5)
 r(1390,960,70,94,'#2a2a38',6,10);r(1400,972,50,36,'#9ff0b0',3,4);for(let k=0;k<3;k++)r(1400+k*18,1018,12,10,'#cfd3dc',0,2)
 for(let k=0;k<4;k++)r(2470,990-k*30,60,34,'#ffffff',5,4)
}
// to-go coffee cup (x,y = bottom centre, s=1 ≈ 100 px tall), with steam
export function cup(c,x,y,s,t,steam=1){const {r,p,line}=pen(c);c.save();c.translate(x,y);c.scale(s,s)
 p('#ffffff',6,-30,0,30,0,38,-80,-38,-80);r(-34,-58,68,26,'#8fd0b0',5,3);r(-42,-96,84,18,'#3a3a44',5,6)
 if(steam){c.globalAlpha=.7;for(let k=0;k<2;k++){const ph=t*2+k*2;line('#ffffff',6,-10+k*20,-104,-18+k*20+8*Math.sin(ph),-140,-8+k*20,-176-8*Math.sin(ph))}}
 c.restore()}
