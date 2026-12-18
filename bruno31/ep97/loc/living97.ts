// living97 — 90s living room: olive/mustard wallpaper, Schrankwand, CRT TV on a cabinet, sofa with crochet blanket, teal carpet.
import {registerLoc,LW,LH,PI} from '../kit'
// TV screen rect (mid-layer coords) — scenes draw the TV picture into it
export const TV97={x:1636,y:806,w:292,h:212}
registerLoc('living97',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,1150,'#d9b45a','#e8c46c'),0)                       // wallpaper
  for(let y=60;y<1150;y+=150)for(let x=(y/150%2)*90;x<LW;x+=180){o(x,y,46,46,'#b98a3c',0);o(x,y,26,26,'#e8c46c',0);o(x,y,12,12,'#c9643a',0)}
  r(-20,1110,LW+40,46,'#7a4a2a',6)                                                       // skirting
  // window + net curtain, sun beam
  r(90,210,560,620,'#8a5a32',8,8);r(115,235,510,570,grad(0,235,0,805,'#5fc4f5','#bfeaff','#fff6cc'),6)
  for(let i=0;i<3;i++)o(220+i*160,330+40*Math.sin(i*2),70,28,'#fff',0)
  for(let i=0;i<3;i++){const hx=140+i*170;r(hx,560,150,245,['#ffc78d','#fff1c7','#e9a06a'][i],5);p('#c64f42',5,hx-10,560,hx+75,480,hx+160,560)}
  c.save();c.globalAlpha=.55;for(let x=120;x<625;x+=22)line('#ffffff',3,x,235,x+6,805);c.restore()
  r(110,235,520,90,'#fffaf0cc',5);for(let x=130;x<620;x+=40)o(x,325,20,12,'#fffaf0',3)
  p('#fff4c03a',0,115,805,625,235,1100,700,700,1350)
  r(70,830,600,30,'#7a4a2a',6,6);for(const x of [170,330,520]){r(x-30,770,60,60,'#c9643a',5,6);o(x,740,50,40,'#4f9b49',5);o(x-25,715,24,30,'#6dbb53',4)}
  // picture above the sofa: deer on a hill (classic)
  r(820,300,460,300,'#b8862f',10,6);r(845,325,410,250,grad(0,325,0,575,'#ffb070','#ffe2a8','#7fb35a'),5)
  p('#5c8f45',5,845,520,1000,470,1150,500,1255,480,1255,575,845,575);o(1060,480,26,18,'#7a4a2a',4);line('#7a4a2a',5,1050,470,1040,440,1030,430);line('#7a4a2a',5,1070,470,1080,440,1092,428)
  // sofa (corduroy orange) + crochet blanket on the back
  r(520,840,1000,240,'#c76a2e',8,40)
  for(let x=560;x<1500;x+=26)line('#a2531f88',4,x,860,x,1070)
  r(470,930,110,290,'#b65c26',8,36);r(1460,930,110,290,'#b65c26',8,36)
  r(560,1030,920,150,'#d97a36',8,26);line('#211424',5,1020,1035,1020,1175)
  for(let i=0;i<6;i++)for(let k=0;k<2;k++){const x=700+i*95,y=790+k*95,cols=['#ff4f7a','#ffe14d','#3ad0ff','#7cdd59','#c33ad2','#ff8a3d'];r(x,y,95,95,cols[(i+k*3)%6],5);r(x+22,y+22,51,51,cols[(i+k*3+2)%6],4);o(x+47,y+47,12,12,'#fffaf0',3)}
  for(let x=700;x<1270;x+=30)line('#ffe14d',4,x,980,x+4,1000)
  o(640,1000,70,50,'#3ad0ff',6,.3);o(1360,1000,70,50,'#7cdd59',6,-.3)                         // cushions
  // floor lamp
  line('#211424',10,1660,1120,1660,520);o(1660,1125,60,14,'#5a3a2a',5);p('#ffcf7a',6,1590,520,1730,520,1700,420,1620,420);glow(1660,520,260,'#ffd27a88')
  // Schrankwand (dark oak), glass cabinet, books, porcelain
  const sx=1820,sw=760
  r(sx,180,sw,950,grad(sx,0,sx+sw,0,'#6b3b22','#874c2a'),8,6)
  r(sx+30,210,220,380,'#5a311c',6,4);r(sx+sw-250,210,220,380,'#5a311c',6,4)
  r(sx+280,210,200,380,'#ffe7b066',6,4);glow(sx+380,260,200,'#fff0b088')
  for(let i=0;i<3;i++){o(sx+330+i*50,330,18,26,'#fffaf0',4);r(sx+300,380,160,8,'#fff6',0)}
  for(let i=0;i<3;i++)o(sx+330+i*50,470,22,16,'#ffd0e0',4)
  for(let i=0;i<9;i++)r(sx+45+i*22,250+(i%3)*8,20,130-(i%3)*8,['#c33ad2','#3ad0ff','#ffe14d','#e53b3b','#7cdd59','#fff'][i%6],4,2)
  for(let i=0;i<8;i++)r(sx+sw-235+i*24,430+(i%2)*10,22,150-(i%2)*10,['#e53b3b','#ffe14d','#3a7bd5','#fff','#ff8a3d'][i%5],4,2)
  r(sx+30,620,sw-60,500,'#5a311c',6,4)
  for(let i=0;i<3;i++){r(sx+50+i*235,640,215,460,'#7a4426',5,6);o(sx+150+i*235,880,10,10,'#ffcf3f',3)}
  r(-20,1150,LW+40,400,grad(0,1150,0,LH,'#2d8a86','#3aa39a'),6)                          // teal carpet
  for(let i=0;i<500;i++){const x=rnd()*LW,y=1160+rnd()*340;line('#24706c66',3,x,y,x+4,y+10)}
  o(1150,1360,760,110,'#c9643a',7);o(1150,1360,640,85,'#e8c46c',0);o(1150,1360,500,62,'#c9643a',0)   // oval rug
 }
 if(j===1){
  // TV cabinet + CRT TV with rabbit ears
  r(1520,1070,520,200,'#7a4426',7,10);r(1550,1100,220,140,'#5a311c',5,6);r(1790,1100,220,140,'#5a311c',5,6);o(1760,1170,8,8,'#ffcf3f',3);o(1800,1170,8,8,'#ffcf3f',3)
  r(1560,1270,30,40,'#5a311c',5);r(1970,1270,30,40,'#5a311c',5)
  r(1590,760,440,310,'#3a3440',8,30);r(1600,775,360,280,'#2a2430',5,30)
  r(1965,800,52,250,'#4a4250',5,8);for(let k=0;k<4;k++)o(1991,840+k*50,14,14,['#cfd3dc','#cfd3dc','#e5484d','#7cdd59'][k],4)
  line('#211424',7,1780,760,1700,600);line('#211424',7,1800,760,1900,610);o(1700,600,10,10,'#cfd3dc',4);o(1900,610,10,10,'#cfd3dc',4);o(1790,758,40,16,'#3a3440',5)
  // VHS recorder on the shelf below
  r(1580,1115,170,40,'#2e3038',5,4);r(1600,1125,90,10,'#111',0);o(1720,1135,6,6,'#7cdd59',0)
  r(-20,1400,LW+40,120,grad(0,1400,0,1500,'#3aa39a','#2d8a86'),0);c.save();c.globalAlpha=.5;for(let x=0;x<LW;x+=36)line('#24706c',3,x,1404,x+6,1416);c.restore()
  // coffee table with tiled top
  r(560,1250,520,40,'#7a4426',7,8);for(let i=0;i<8;i++)r(580+i*60,1222,58,32,i%2?'#e8c46c':'#c9643a',4)
  r(600,1290,26,90,'#5a311c',5);r(1014,1290,26,90,'#5a311c',5)
  o(700,1210,40,12,'#fffaf0',4);r(680,1160,40,50,'#fffaf0',4,6)                               // coffee cup
 }
 if(j===2){
  o(-40,1460,300,200,'#3f6b49',7);for(let k=0;k<6;k++)o(-60+60*Math.cos(k*1.3)*2,1300+50*Math.sin(k*2),90,40,'#4f9b49',5,k)
  r(LW-180,1250,260,300,'#c9643a',7,20);o(LW-60,1240,180,50,'#e5484d',6)
 }
})
