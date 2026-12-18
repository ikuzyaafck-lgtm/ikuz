// drogerie97 — drugstore with photo service: mint tiles, pink shelves of bottles, photo counter right. (segment P)
import {registerLoc,LW,LH} from '../kit'
const BOT=['#ff6fa8','#3ad0ff','#ffe14d','#7cdd59','#ffffff','#c37cff','#ff8a3d']
const bottles=(P,x0,y0,w)=>{for(let i=0;i*56<w-40;i++){const k=(i*5+x0)%7,h=70+((i*37)%3)*22,x=x0+20+i*56
 P.r(x,y0-h,42,h,BOT[k],4,10);P.r(x+12,y0-h-18,18,20,BOT[(k+3)%7],4,3);P.r(x+6,y0-h*.6,30,h*.3,'#ffffffaa',0,4)}}
// photo counter (drawn by the scene in v.mid after the clerk)
export function photoCounter(P,x=1980){
 const {r,txt,line}=P
 r(x,1030,620,400,P.grad(0,1030,0,1430,'#ffffff','#d8f0ea'),7,10);r(x-20,1000,660,44,'#ff6fa8',7,10)
 r(x+40,1080,540,120,'#2a8f8a',6,10);txt('FOTO-SERVICE',x+310,1140,52,'#fff')
 for(let i=0;i<5;i++)r(x+40+i*112,1240,96,130,['#ffe14d','#ff6fa8','#3ad0ff','#7cdd59','#ff8a3d'][i],5,6)   // film-box display
 for(let i=0;i<5;i++)P.txt('FILM',x+88+i*112,1300,22,'#211424',0)
}
registerLoc('drogerie97',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,1150,'#bff0e0','#e9fff4'),0)
  for(let x=0;x<LW;x+=80)line('#8fcfbf66',3,x,0,x,1150);for(let y=0;y<1150;y+=80)line('#8fcfbf66',3,0,y,LW,y)  // tiles
  // window with sun at the left
  r(80,140,560,560,'#ff6fa8',8,12);r(110,170,500,500,grad(0,170,0,670,'#5fc4ff','#c8f0ff','#fff4c4'),6);r(352,170,16,500,'#fff',4);r(110,410,500,16,'#fff',4)
  p('#fff9d038',0,110,670,610,170,1300,1150,520,1150)
  // big shelf wall with bottles, price tags
  for(let s=0;s<2;s++){const x0=760+s*720;r(x0,260,660,880,'#ff9cc4',7,10);r(x0+20,280,620,840,'#ffe3ef',0)
   for(let k=0;k<4;k++){bottles(P,x0+20,470+k*200,620);r(x0+10,470+k*200,640,22,'#e0508a',5,4)
    for(let q=0;q<5;q++)r(x0+40+q*120,494+k*200,60,26,'#fff',3,3)}}
  r(820,160,1220,80,'#2a8f8a',7,14);txt('DROGERIE',1430,202,66,'#fff')
  // poster at photo corner: "In 7 Tagen fertig!"
  r(2140,240,400,520,'#ffe14d',7,10);r(2190,300,300,220,'#3ad0ff',6,6);o(2340,410,70,70,'#fff',6);o(2340,410,36,36,'#211424',0)
  txt('FOTOS',2340,580,64,'#e5484d');txt('IN 7 TAGEN',2340,660,44,'#211424',0)
  // floor: checker lino
  r(-20,1150,LW+40,400,'#f6e3c4',6)
  for(let y=1150,i=0;y<LH;y+=70,i++)for(let x=(i%2)*90;x<LW;x+=180)r(x,y,90,70,'#e8b98f',0)
  glow(360,1250,500,'#fff3c066')
 }
 if(j===1){
  r(-20,1420,LW+40,120,'#efcfa8',0)                                       // floor continues under the near edge (wide shots)
  // low gondola with baskets (left) + pyramid of toilet paper rolls
  r(40,1000,640,320,'#ff6fa8',7,12);r(20,980,680,34,'#ffb0d0',6,8)
  for(let i=0;i<5;i++){o(110+i*120,980,52,40,BOT[i],5)}
 }
 if(j===2){
  for(const x of [-70,LW-110]){r(x,1100,180,500,'#e0508a',7,14);for(let i=0;i<3;i++)o(x+90,1120+i*40,70,18,BOT[i+2],5)}
 }
})
