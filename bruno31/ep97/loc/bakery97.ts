// bakery97 — bakery inside: pastel pink tiles, bread shelves, glass counter with rolls and cakes, checkered floor, shop window with sun.
import {registerLoc,LW,LH} from '../kit'
export const BK97={ledge:1080}   // counter top (mid coords): baker stands behind it, clipped above
registerLoc('bakery97',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 const roll=(x,y,s=1,f='#e3a04a')=>{o(x,y,46*s,30*s,f,5);line('#a0602a',4,x-20*s,y-10*s,x+10*s,y-18*s);line('#a0602a',4,x-8*s,y+2*s,x+22*s,y-6*s)}
 if(j===0){
  r(-20,-20,LW+40,LH+40,'#ffd6d6',0)
  for(let y=0;y<1150;y+=70)for(let x=(y/70%2)*35;x<LW;x+=70)r(x,y,68,68,(x/70+y/70)%2<1?'#ffe4e0':'#ffd0cc',2)
  r(-20,0,LW+40,150,'#fffaf0',6);txt('BÄCKEREI · KONDITOREI',1500,78,72,'#e57a9a')
  // shop window left with sun
  r(80,230,620,760,'#fffaf0',8,8);r(110,260,560,700,grad(0,260,0,960,'#6ac8f8','#c6ecff','#fff4cc'),6)
  for(let i=0;i<3;i++){const hx=130+i*180;r(hx,640,160,320,['#f0b98a','#e9c27a','#c45a44'][i],5);for(let k=0;k<2;k++)r(hx+30,680+k*110,40,60,'#bfe6ff',4)}
  line('#fffaf0',14,390,260,390,960);txt('FRISCH',390,330,56,'#e57a9a','#fff')
  p('#fff6c044',0,110,960,670,260,1350,900,700,1500)
  // bread shelves behind the counter
  r(820,260,1680,820,'#b8743e',8,8)
  for(let s=0;s<4;s++){const y=420+s*190;r(840,y,1640,22,'#8a4a22',5)
   for(let k=0;k<11;k++){const x=920+k*150;if(s<2){o(x,y-50,62,48,['#c9843a','#a8622a','#e3a04a'][(k+s)%3],5);for(let m=0;m<3;m++)line('#6b3b1a',4,x-30+m*25,y-80,x-20+m*25,y-25)}else roll(x,y-35,1.2,s===2?'#e8b05a':'#c98a3a')}}
  r(1500,120,360,100,'#fffaf0',6,10)
  glow(1600,300,500,'#fff2c066')
  r(-20,1150,LW+40,400,'#fff',6)                                                                  // checkered floor
  for(let y=1150;y<LH;y+=90)for(let x=((y-1150)/90%2)*90;x<LW;x+=180)r(x,y,90,90,'#3a3440',0)
 }
 if(j===1){
  r(-20,1395,LW+40,130,'#fff',6);for(let x=-45;x<LW;x+=180)r(x,1395,90,130,'#3a3440',0);line('#211424',6,-20,1395,LW+20,1395)
  // glass counter
  r(800,1080,1720,300,'#fffaf0',8,10)
  r(830,1100,1660,170,'#cdeefc',6,8);p('#ffffff66',0,860,1100,960,1100,880,1270,830,1270)
  for(let k=0;k<12;k++)roll(900+k*135,1220,.9,k%3?'#e3a04a':'#c9843a')
  for(let k=0;k<5;k++){const x=950+k*320;o(x,1150,90,26,'#ffcfe0',5);r(x-80,1110,160,40,['#ff9ac0','#ffe14d','#a8622a','#fff','#ff8a3d'][k],5,8);o(x,1100,12,12,'#e53b3b',4)}
  r(800,1270,1720,110,'#e57a9a',7,6)
  // price tags (fictional, Pfennig/Mark)
  const pr=['0,25','0,35','1,20','0,60','2,50']
  for(let k=0;k<5;k++){r(910+k*320,1290,120,62,'#fffaf0',5,6);txt(pr[k],970+k*320,1322,36,'#211424',0)}
  // cash register on the counter (right)
  r(2200,960,240,120,'#cfd3dc',7,10);r(2230,900,180,70,'#3a3440',6,6);txt('0,00',2320,936,40,'#7cdd59',0);for(let k=0;k<6;k++)r(2220+(k%3)*65,995+Math.floor(k/3)*35,50,26,'#fff',4,4)
 }
 if(j===2){
  r(-60,1180,260,400,'#8a4a22',7,10);o(70,1170,170,60,'#e3a04a',6);for(let k=0;k<4;k++)o(10+k*40,1160,30,18,'#c9843a',4)
  o(LW+20,1430,260,160,'#e57a9a',7)
 }
})
