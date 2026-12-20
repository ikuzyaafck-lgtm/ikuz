// pfandMIL — bottle-return (Pfand) corner inside a German supermarket entrance, bright day.
//  layer 0: the store further in — white ceiling with LED light rows, hanging aisle signs (GETRÄNKE, OBST & GEMÜSE, BACKWAREN, MOLKEREI),
//           back wall + gondola shelves full of colourful products (no brands), yellow German price tags, red "WOCHENANGEBOTE" banner,
//           fruit crates on the far floor.
//  layer 1: white/grey floor tiles with green "LEERGUT →" floor arrow, entrance glass wall with automatic sliding door (daylight street
//           outside, left, covers the far layer edge), row of nested shopping carts, the LEERGUT wall (right): big green sign,
//           2 reverse-vending machines (hole with light ring + rollers, screen, green BON button, receipt slot, "PFAND" label),
//           crate-return slot with roller conveyor + rubber flaps, price info poster, stacked crates, bin.
//  layer 2: blurred cart handle (bottom-left) and a bag of bottles (bottom-right).
// Colour key: fresh supermarket green + white + yellow.
import {registerLoc,LW,LH} from '../kit'
// FLOOR = feet line (layer 1). DOOR = automatic sliding door opening (layer 1, daylight inside it). CARTS = cart row x range.
export const FLOOR=1430,DOOR={x:110,y:330,w:440,h:930},CARTS={x0:640,x1:1080,base:1330}
// PWALL = Leergut wall (layer 1, x0..LW, top/base). SIGN = big green LEERGUT sign centre.
export const PWALL={x0:1420,base:1262},SIGN=[1990,215]
// MACHINE1/2: centre x of each reverse-vending machine; HOLE1/2 = bottle hole centre (r 66), MSCREEN1/2 = small screen centre,
// BUTTON1/2 = green BON button, SLOT1/2 = receipt slot. Hero inserts a bottle into HOLE1 standing at x≈1430 facing right.
export const MACHINE1=1760,MACHINE2=2125
export const HOLE1=[1760,960],HOLE2=[2125,960],MSCREEN1=[1760,762],MSCREEN2=[2125,762],BUTTON1=[1850,1090],BUTTON2=[2215,1090],SLOT1=[1740,1099],SLOT2=[2105,1099]
// CRATE = crate-return opening (layer 1) with roller shelf
export const CRATE={x:2345,y:930,w:250,h:250}
const PC=['#e5302a','#ffcf3f','#2fb8d0','#7cc55a','#ff6a3d','#ffffff','#c45bff','#2b5fd0','#ff8ab0']
registerLoc('pfandMIL',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-20,-20,LW+40,LH+40,grad(0,0,0,LH,'#f6f8f4','#e4ebe2'),0)
  // ceiling + LED rows (perspective)
  r(-20,-20,LW+40,250,'#fbfcfa',5);for(let x=-200;x<LW+200;x+=260)line('#dfe6dc',3,x,0,1300+(x-1300)*.6,230)
  for(const [y,w] of [[40,330],[120,260],[185,200]])for(let x=-100;x<LW+100;x+=w*1.6){r(x,y,w,y<100?26:18,'#ffffff',4,6);glow(x+w/2,y+20,w*.7,'#ffffffbb')}
  r(-20,228,LW+40,16,'#2fa84f',4)
  // back wall with shelves full of products
  r(-20,244,LW+40,800,'#eef3ec',0);r(-20,250,LW+40,56,'#2fa84f',5);for(const x of [250,1300,2350])txt('FRISCH · REGIONAL · GÜNSTIG',x,279,32,'#ffffff',0)
  for(let s=0;s<5;s++){const y=400+s*120;r(-20,y+96,LW+40,14,'#cfd6cc',4)
   for(let x=-10;x<LW;){const w=30+rnd()*36,h=50+rnd()*44,col=PC[Math.floor(rnd()*PC.length)]
    if(rnd()<.35){r(x,y+96-h,w*.8,h,col,3,10);r(x+w*.25,y+96-h-16,w*.3,18,col,3,3)}else r(x,y+96-h,w,h,col,3,3)
    if(rnd()<.5)r(x+4,y+96-h*.6,w-8,h*.25,'#ffffffaa',0);x+=w+4}
   for(let x=80;x<LW;x+=330)if(rnd()<.6){r(x,y+102,74,26,'#ffe14d',3,3);txt(['0,99 €','1,49 €','2,29 €','0,79 €','3,99 €'][Math.floor(rnd()*5)],x+37,y+115,15,'#e5302a',0)}}
  // gondola ends (aisle shelves pointing at us) + hanging aisle signs
  const AIS=[['TIEFKÜHL','#5a7ad0'],['GETRÄNKE','#2b5fd0'],['OBST & GEMÜSE','#2fa84f'],['BACKWAREN','#d8892a'],['MOLKEREI','#2fb8d0'],['KONSERVEN','#e5302a']]
  AIS.forEach(([n,col],k)=>{const x=k*560-360
   line('#8a9a8a',3,x+110,0,x+110,350);line('#8a9a8a',3,x+330,0,x+330,350);r(x+40,350,360,66,col as string,5,10);txt(n as string,x+220,384,n.length>10?28:34,'#ffffff',0)
   r(x+40,560,360,480,'#dfe6dc',6,6);for(let s=0;s<4;s++){const y=600+s*110;r(x+52,y+86,336,10,'#b8c4b6',3)
    for(let m=0;m<7;m++)r(x+60+m*47,y+86-(56+((m*7+s*3+k)%4)*10),40,56+((m*7+s*3+k)%4)*10,PC[(m+s*2+k*3)%PC.length],3,4)}
   r(x+150,540,140,36,'#ffe14d',4,6);txt('ANGEBOT',x+220,558,20,'#e5302a',0)})
  r(1050,450,400,60,'#e5302a',6,10);txt('WOCHENANGEBOTE',1250,481,34,'#ffffff','#211424')
  // floor far + fruit crates
  r(-20,1040,LW+40,480,grad(0,1040,0,1500,'#e6ebe4','#d4dbd2'),5)
  for(let k=0;k<6;k++){const x=120+k*430;r(x,960,170,90,'#2fa84f',5,6);for(let m=0;m<5;m++)o(x+22+m*31,958,17,15,['#ff8a1a','#e5302a','#ffe14d','#7cc55a'][(k+m)%4],3)
   r(x+40,1000,90,28,'#ffe14d',3,3);txt(['1,99 €','0,89 €','2,49 €'][k%3],x+85,1014,16,'#e5302a',0)}
 }
 if(j===1){
  // floor tiles
  r(-20,1040,LW+40,480,grad(0,1040,0,1500,'#f2f5f0','#d2dacf'),6)
  for(let x=-1300;x<LW+1300;x+=170)line('#b8c4b680',3,x,1040,1300+(x-1300)*1.6,1500)
  for(const y of [1080,1130,1190,1260,1340,1430])line('#b8c4b680',3,-20,y,LW+20,y)
  c.save();c.globalAlpha=.12;for(let k=0;k<12;k++)p('#9aa89a',0,100+k*230,1190,270+k*230,1190,285+k*230,1260,105+k*230,1260);c.restore()
  // daylight spill from the door
  c.save();c.globalAlpha=.35;p('#fff6c8',0,DOOR.x,1262,DOOR.x+DOOR.w,1262,DOOR.x+DOOR.w+260,1500,DOOR.x+80,1500);c.restore()
  // green floor arrow LEERGUT →
  p('#2fa84f',5,820,1360,1150,1360,1150,1330,1240,1385,1150,1440,1150,1410,820,1410);txt('LEERGUT',985,1386,30,'#ffffff',0)
  // entrance glass wall + automatic sliding door with daylight street
  r(-60,-30,700,1292,'#cfd8d4',7);const D=DOOR
  r(D.x,D.y,D.w,D.h,grad(0,D.y,0,D.y+D.h,'#6ec4ff','#bfe8ff','#fff6d8'),5)
  r(D.x,D.y+560,D.w,D.h-560,'#c9ccd2',0);r(D.x,D.y+540,D.w,24,'#9aa0aa',0)                                           // pavement + kerb
  r(D.x+20,D.y+300,180,260,'#f2c9a0',4);for(let a=0;a<2;a++)for(let b=0;b<2;b++)r(D.x+40+a*80,D.y+330+b*100,50,60,'#6fa0d0',3,3)   // house across
  r(D.x+270,D.y+360,30,200,'#7a5a3a',4);o(D.x+285,D.y+320,90,80,'#5ab04c',5);o(D.x+250,D.y+290,50,45,'#6cc05a',4)                  // tree
  o(D.x+80,D.y+690,34,34,'',6);o(D.x+170,D.y+690,34,34,'',6);line('#e5302a',7,D.x+80,D.y+690,D.x+120,D.y+640,D.x+170,D.y+690,D.x+110,D.y+690,D.x+120,D.y+640)  // bicycle
  glow(D.x+D.w/2,D.y+D.h-200,420,'#fffbe0aa')
  // sliding panels (opened a bit), frames
  for(const [x,w] of [[D.x-40,150],[D.x+D.w-110,150]]){c.save();c.globalAlpha=.35;r(x,D.y,w,D.h,'#e8f6ff',0);c.restore();r(x,D.y,w,D.h,'',6);line('#ffffff',4,x+20,D.y+40,x+60,D.y+200)}
  r(D.x-10,D.y-80,D.w+20,80,'#9aa4a0',6);r(D.x+D.w/2-50,D.y-60,100,40,'#2a2a38',4,8);o(D.x+D.w/2,D.y-40,8,8,'#ff4a4a',2)
  r(D.x+120,D.y+400,200,50,'#ffffff',4,25);txt('Automatiktür',D.x+220,D.y+425,20,'#211424',0,'800 ')
  r(30,120,560,120,'#2fa84f',6,12);txt('EINGANG',310,180,56,'#ffffff','#14361e')
  r(560,330,60,930,'#b8c4c0',5);r(D.x-20,1262,D.w+60,70,'#4a5058',5,6);for(let x=D.x;x<D.x+D.w+20;x+=30)line('#3a4048',3,x,1268,x,1326)   // door mat
  // shopping carts (nested row) + corral sign
  r(CARTS.x0-30,700,40,630,'#9aa4a0',4);r(CARTS.x0-60,640,320,70,'#ffcf3f',5,10);txt('EINKAUFSWAGEN',CARTS.x0+100,675,24,'#211424',0)
  r(CARTS.x0,1300,CARTS.x1-CARTS.x0,10,'#7a8a8a',3)
  for(let k=5;k>=0;k--){const x=CARTS.x0+k*60
   p('#c8d4d8',5,x,1020,x+260,1020,x+230,1240,x+30,1240);c.save();c.beginPath();c.moveTo(x,1020);c.lineTo(x+260,1020);c.lineTo(x+230,1240);c.lineTo(x+30,1240);c.clip()
   for(let g=0;g<10;g++)line('#8a9aa0',2,x+g*28,1020,x+g*26,1240);for(let g=0;g<6;g++)line('#8a9aa0',2,x,1050+g*36,x+260,1050+g*36);c.restore()
   line('#7a8a8a',5,x+250,1020,x+262,990);line('#2fa84f',12,x+240,990,x+300,990);line('#7a8a8a',5,x+30,1240,x+20,1300,x+240,1300,x+230,1240)
   if(k===0){o(x+30,1310,14,14,'#2a2a38',4);o(x+230,1310,14,14,'#2a2a38',4)}}
  o(CARTS.x0+200,1322,240,12,'rgba(0,0,0,.18)',0)
  // Leergut wall (right)
  const W=PWALL;p('#d8e2d6',5,W.x0-60,60,W.x0,0,W.x0,W.base,W.x0-60,W.base-30)                            // wall return (thickness)
  r(W.x0,-30,LW-W.x0+40,W.base+30,'#f8faf6',6)
  for(let y=60;y<W.base;y+=80)line('#e2e8e0',2,W.x0,y,LW+20,y);for(let x=W.x0;x<LW;x+=80)line('#e2e8e0',2,x,0,x,W.base)
  r(W.x0,520,LW-W.x0+40,44,'#2fa84f',0);r(W.x0,W.base-30,LW-W.x0+40,30,'#cfd8cc',5)
  // big LEERGUT sign
  r(SIGN[0]-520,SIGN[1]-110,1040,220,'#1f9a42',7,22);r(SIGN[0]-500,SIGN[1]-90,1000,180,'',4,16,'#bff0c8')
  txt('LEERGUT',SIGN[0]+60,SIGN[1],120,'#ffffff','#0e4a20');glow(SIGN[0],SIGN[1],600,'#9cffb044')
  const bot=(x,y,s,col)=>{r(x-14*s,y-30*s,28*s,60*s,col,4,8*s);r(x-7*s,y-52*s,14*s,24*s,col,4,3*s);r(x-8*s,y-58*s,16*s,8*s,'#ffcf3f',3,2)}
  bot(SIGN[0]-420,SIGN[1]+10,1.6,'#bff0ff');c.beginPath();c.arc(SIGN[0]-420,SIGN[1]+10,78,-2.6,1.2);c.lineWidth=10;c.strokeStyle='#ffcf3f';c.stroke()
  p('#ffcf3f',0,SIGN[0]-420+78*Math.cos(1.2)-14,SIGN[1]+10+78*Math.sin(1.2)-14,SIGN[0]-420+78*Math.cos(1.2)+22,SIGN[1]+10+78*Math.sin(1.2)+4,SIGN[0]-420+78*Math.cos(1.2)-18,SIGN[1]+10+78*Math.sin(1.2)+22)
  // price poster (left of machine 1)
  r(1445,620,135,200,'#ffffff',5,8);r(1445,620,135,40,'#ffcf3f',5,8);txt('PFAND',1512,641,22,'#211424',0)
  txt('Flasche',1512,690,15,'#211424',0,'700 ');txt('0,25 €',1512,712,22,'#1f9a42',0);txt('Dose',1512,745,15,'#211424',0,'700 ');txt('0,25 €',1512,767,22,'#1f9a42',0);txt('Mehrweg 0,08 €',1512,800,13,'#211424',0,'700 ')
  // two reverse-vending machines
  for(const [mx,n] of [[MACHINE1,1],[MACHINE2,2]]){const hx=mx,hy=960
   o(mx,W.base+8,190,16,'rgba(0,0,0,.25)',0)
   r(mx-170,600,340,W.base-600,grad(mx-170,0,mx+170,0,'#ffffff','#e4eae6','#cfd8d2'),7,14)
   r(mx-170,600,340,100,'#2fa84f',7,14);txt('PFAND',mx,640,48,'#ffffff','#0e4a20');txt('Leergut-Automat '+n,mx,682,16,'#eaffea',0,'700 ')
   r(mx-120,712,240,100,'#14183a',6,10);r(mx-108,722,216,80,grad(0,722,0,802,'#1e3a7a','#2b5fd0'),0,6)
   txt('Bitte Flasche',mx,748,19,'#ffffff',0,'800 ');txt('einlegen ↓',mx,774,19,'#ffe14d',0,'800 ')
   // hole: housing, light ring, dark tunnel, rollers
   r(mx-130,850,260,220,'#dfe6e2',6,16);glow(hx,hy,150,'#7dffa0aa')
   o(hx,hy,82,82,'#3fe07a',6);o(hx,hy,70,70,'#c8ffd8',0);o(hx,hy,62,62,'#1a1e2a',5)
   o(hx+6,hy+6,46,46,'#2a3040',0);for(let k=-2;k<=2;k++)line('#5a6478',6,hx-34+k*4,hy+18+k*9,hx+38+k*4,hy+18+k*9)
   o(hx-20,hy-26,12,7,'#ffffff88',0,-.5)
   // conveyor lip under the hole
   p('#9aa4a0',5,hx-80,hy+70,hx+80,hy+70,hx+100,hy+100,hx-100,hy+100);for(let k=0;k<5;k++)line('#5a6478',4,hx-70+k*35,hy+76,hx-78+k*40,hy+96)
   // receipt slot + green BON button + Spende button
   r(mx-80,1088,120,22,'#2a2a38',4,6);r(mx-70,1094,100,6,'#5a6478',0);txt('Bon',mx-20,1126,14,'#211424',0,'700 ')
   o(mx+90,1090,30,30,'#2fd060',6);o(mx+84,1083,12,8,'#bfffd0',0);txt('BON',mx+90,1132,16,'#1f9a42',0)
   o(mx+90,1180,18,18,'#ffcf3f',5);txt('Spende',mx+40,1180,13,'#211424',0,'700 ')
   r(mx-150,1210,300,30,'#cfd8d2',4,6);for(let k=0;k<6;k++)line('#aab4ae',3,mx-140+k*55,1214,mx-140+k*55,1236)
   // can/bottle icons sticker
   r(mx-150,820,70,26,'#ffcf3f',3,4);txt('0,25 €',mx-115,833,14,'#211424',0)}
  // crate-return slot with rubber flaps + roller conveyor + crate
  const C=CRATE;r(C.x-30,C.y-110,C.w+60,90,'#2fa84f',6,10);txt('KÄSTEN',C.x+C.w/2,C.y-78,38,'#ffffff','#0e4a20');txt('hier einschieben',C.x+C.w/2,C.y-42,16,'#eaffea',0,'700 ')
  r(C.x-20,C.y-10,C.w+40,C.h+20,'#9aa4a0',6,8);r(C.x,C.y,C.w,C.h,'#1a1e2a',5,4)
  for(let k=0;k<8;k++)r(C.x+4+k*31,C.y+4,27,C.h-60,'#3a4250',2,2)
  r(C.x-40,C.y+C.h-40,C.w+70,30,'#b8c0bc',5,6);for(let k=0;k<9;k++)o(C.x-25+k*32,C.y+C.h-25,12,12,'#7a8a8a',3)
  r(C.x-20,C.y+C.h-10,30,W.base-C.y-C.h+10,'#7a8a8a',4);r(C.x+C.w-10,C.y+C.h-10,30,W.base-C.y-C.h+10,'#7a8a8a',4)
  r(C.x+10,C.y+110,170,100,'#2fa84f',6,8);for(let k=0;k<4;k++)r(C.x+20+k*40,C.y+120,30,30,'#1f8a3b',3,4)
  for(let k=0;k<4;k++){r(C.x+25+k*40,C.y+66,22,52,'#a8601a',3,6);r(C.x+30+k*40,C.y+50,12,20,'#a8601a',3,3)}
  glow(C.x+C.w/2,C.y+40,200,'#7dffa055');r(C.x+C.w/2-14,C.y+18,28,28,'#3fe07a',4,14)
  // stacked empty crates + bin by the wall
  for(let k=0;k<3;k++){r(1445,1190-k*62,130,62,k%2?'#2fa84f':'#e5302a',5,6);for(let m=0;m<3;m++)r(1457+m*40,1200-k*62,30,22,k%2?'#1f8a3b':'#b8221e',2,4)}
  o(1510,1268,85,10,'rgba(0,0,0,.25)',0)
 }
 if(j===2){
  line('#2fa84f',26,-80,1300,300,1240);line('#9aa4a0',10,260,1250,320,1500);line('#9aa4a0',10,-40,1300,-20,1500)
  r(2250,1290,300,260,'#e9eef0',7,16);for(let k=0;k<4;k++){r(2275+k*65,1200-(k%2)*30,44,120,['#7fd0ff','#9fe8b0','#ffcf8a','#7fd0ff'][k],5,12);r(2286+k*65,1170-(k%2)*30,22,34,'#e9f6ff',4,4)}
  r(2250,1290,300,40,'#2fa84f',6,8)
 }
})
