// studioKitchenNB — «Lenas Küche – zu Hause»: Thomas & Lena's cosy home kitchen turned into a small chef studio (Nachbar Teil 3).
//  Painted in warm EVENING light (window shows dusk sky + stars). Use look 'inside' (as painted), 'evening' (darker) or 'night'
//  (only lamps) via lookBg/lookChars; add light passes with kitchenLights(c,a) (inside v.far) for the lamp glow.
//  layer 0: back wall: white subway tiles (counter zone) + warm terracotta wall above, hand-painted sign "LENAS KÜCHE · zu Hause",
//           window with red curtains + herb pots on the sill, open shelves with jars, magnetic KNIFE RAIL, ladle rail, ORDER SLIPS on a
//           line with pegs ("BESTELLUNG"), 3 pendant lamps (mustard enamel) with glow, hanging herb bundle.
//  layer 1: wooden plank floor in perspective (VP y 700), back counter run (top y 990) with the NEW STOVE (black glass top, steel hood,
//           oven door), sink under the window, paper delivery bags + stacked boxes on the right counter, tall white fridge (left edge)
//           with Lena's old trophy photo, dining corner (round table + 2 chairs) at the far right, Wurst's bowl + rug.
//  layer 2: blurred hanging plant top-left + chair back bottom-right (only visible at Z<1.1).
// DEPTH: kS(y) = height factor (1 at y 1430). Character h = 640*kS(feetY).
// Spots (layer 1 feet): LENA_SPOT next to the stove (flip:true faces the stove), THOMAS_SPOT behind the prep ISLAND (draw him, then
//  islandFront(c,t,chop) — it hides his legs and carries the cutting board + onions), WURST_SPOT on the floor left of the island.
// Animated helpers (inside v.mid): stoveFlames(c,t,a) gas flames under the pots, kitchenSteam(c,t,a) steam from the pots,
//  islandFront(c,t,chop 0..1 knife motion); kitchenLights(c,a) additive lamp glow (inside v.far: LAMPS are layer-0 coords).
// Camera: Z .9 → fx 1250..1350, fy 760..900 (whole room). Z 1.0 → fx 1000..1600. Medium: Z 1.5 around the stove (fx 760,fy 900)
//  or the island (fx 1880,fy 1000). Layers filled -300..LW+300.
import {registerLoc,pen,LW,LH} from '../../epMIL/kit'
const {sin,cos,PI,max}=Math
export const KVP=700,KFLOOR=1430
export const kS=(y:number)=>Math.max(.05,(y-KVP)/(KFLOOR-KVP))
export const FLOOR=1430,BACKBASE=1150,TOP=990
export const STOVE={x0:500,x1:880,top:TOP}
export const BURNERS=[[590,TOP-6],[790,TOP-6]]                    // pot / pan centres on the glass top (flames drawn there)
export const POTS=[[590,TOP-8,'pot'],[790,TOP-8,'pan']]            // [x, bottom y, type]
export const LENA_SPOT=[1010,1215],THOMAS_SPOT=[1900,1300],WURST_SPOT=[1360,1380]
export const ISLAND={x0:1560,x1:2280,top:1070,base:1350}
export const WINDOW={x:1150,y:250,w:520,h:430},SLIPS={x0:1760,x1:2380,y:560},KNIVES={x0:1790,x1:2110,y:760}
export const LAMPS=[[700,330],[1410,300],[2100,330]],SIGN={x:1410,y:140}
export const FRIDGE={x0:-200,x1:250,top:470},TABLE={x:2560,y:1230}

function pot(P,x,y,s=1){const {r,o,line}=P;r(x-90*s,y-120*s,180*s,120*s,'#b8c2cc',6,10);r(x-90*s,y-120*s,180*s,26*s,'#d8e0e8',5,6);o(x,y-122*s,96*s,14*s,'#8a949e',5)
 line('#211424',9,x-90*s,y-90*s,x-120*s,y-96*s);line('#211424',9,x+90*s,y-90*s,x+120*s,y-96*s);o(x,y-140*s,22*s,10*s,'#3a3a44',4)}
function pan(P,x,y,s=1){const {o,line,r}=P;o(x,y-14*s,100*s,22*s,'#2a2a34',6);o(x,y-20*s,86*s,15*s,'#c8732e',0);for(let k=0;k<5;k++)o(x-50*s+k*25*s,y-22*s+(k%2)*4*s,9*s,5*s,k%2?'#5a9a3a':'#e5302a',2)
 r(x+96*s,y-26*s,150*s,16*s,'#2a2a34',5,6)}
registerLoc('studioKitchenNB',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  // wall: warm terracotta above, subway tiles in the counter zone
  r(-320,-20,LW+640,LH+40,grad(0,0,0,900,'#c8704a','#d8875a','#e09a68'),0)
  c.save();c.globalAlpha=.12;for(let x=-300;x<LW+300;x+=120)r(x,0,60,700,'#fff0d8',0);c.restore()
  r(-320,700,LW+640,420,'#f4efe6',0)
  c.save();for(let y=700;y<1120;y+=44)line('#d6cfc2',3,-320,y,LW+320,y);for(let y=700,k=0;y<1120;y+=44,k++)for(let x=-320+(k%2)*45;x<LW+320;x+=90)line('#d6cfc2',3,x,y,x,y+44);c.restore()
  line('#211424',6,-320,700,LW+320,700);r(-320,690,LW+640,14,'#b05a38',5)
  // ceiling beam
  r(-320,-20,LW+640,70,'#6a3a24',6);for(let x=-200;x<LW+300;x+=420)r(x,-20,60,90,'#7a4a2e',5)
  // sign
  const S=SIGN;r(S.x-380,S.y-62,760,124,'#2a2a30',7,16);r(S.x-366,S.y-48,732,96,'#34343c',3,12);txt('LENAS KÜCHE',S.x,S.y-10,58,'#fff6dc','#2a2a30');txt('· zu Hause ·',S.x,S.y+34,26,'#ffcf7a',0,'700 italic ')
  line('#211424',4,S.x-300,50,S.x-300,S.y-62);line('#211424',4,S.x+300,50,S.x+300,S.y-62)
  // window with dusk sky + red curtains
  const Wn=WINDOW;r(Wn.x-20,Wn.y-20,Wn.w+40,Wn.h+40,'#f6f0e4',7,6);r(Wn.x,Wn.y,Wn.w,Wn.h,grad(0,Wn.y,0,Wn.y+Wn.h,'#2a2f6a','#6a4a8e','#e88a6a','#ffc27a'),6)
  for(const [sx,sy] of [[1200,290],[1290,330],[1560,280],[1620,350],[1400,300],[1500,340]])o(sx,sy,4,4,'#fff6d0',0)
  o(1580,320,26,26,'#fff2c8',0);o(1592,312,24,24,'#4a3f7e',0)
  for(let x=Wn.x;x<Wn.x+Wn.w;)
  {const w=40+((x*7)%50),h=60+((x*13)%90);r(x,Wn.y+Wn.h-h,w,h,'#3a2f5a',0);if((x%3)<2)r(x+10,Wn.y+Wn.h-h+16,10,14,'#ffcf7a',0);x+=w+4}
  line('#f6f0e4',14,Wn.x+Wn.w/2,Wn.y,Wn.x+Wn.w/2,Wn.y+Wn.h);line('#f6f0e4',12,Wn.x,Wn.y+Wn.h*.45,Wn.x+Wn.w,Wn.y+Wn.h*.45);r(Wn.x,Wn.y,Wn.w,Wn.h,'',6)
  r(Wn.x-60,Wn.y-50,Wn.w+120,20,'#6a3a24',5,8)
  for(const sd of [-1,1]){const x0=sd<0?Wn.x-70:Wn.x+Wn.w-30;p('#c0262e',6,x0,Wn.y-40,x0+100,Wn.y-40,x0+(sd<0?70:30),Wn.y+Wn.h+30,x0-(sd<0?0:0),Wn.y+Wn.h+40)
   for(let k=1;k<4;k++)line('#8a141c',4,x0+k*24,Wn.y-34,x0+k*20+(sd<0?-10:10),Wn.y+Wn.h+20)}
  r(Wn.x-40,Wn.y+Wn.h+16,Wn.w+80,22,'#f6f0e4',6,6)
  for(let k=0;k<4;k++){const x=Wn.x+60+k*130,y=Wn.y+Wn.h+16;p('#c8603a',5,x-34,y,x+34,y,x+26,y-50,x-26,y-50);for(let l=0;l<6;l++)o(x-22+l*9,y-70-(l%2)*16,14,22,l%2?'#3a8a3a':'#5aaa4a',3,(l-3)*.3)}
  // open shelves with jars (left + right)
  for(const [x0,x1,y] of [[-260,420,420],[-260,420,560],[2150,2880,400],[2150,2880,540]]){r(x0,y,x1-x0,20,'#7a4a2e',5,4)
   rnd();for(let x=x0+30;x<x1-40;){const w=40+rnd()*30,h=50+rnd()*60,col=['#ffcf3f','#e5302a','#5aaa4a','#c8873a','#f4efe6'][Math.floor(rnd()*5)];r(x,y-h,w,h,'#e8f4f6',4,8);r(x+4,y-h*.7,w-8,h*.7-4,col,0);r(x-2,y-h-12,w+4,14,'#3a3a44',4,4);x+=w+14}}
  // pendant lamps
  for(const [x,y] of LAMPS){line('#211424',4,x,40,x,y-60);p('#e8a62a',6,x-70,y,x+70,y,x+34,y-60,x-34,y-60);o(x,y,40,12,'#fff6d0',4);glow(x,y+40,260,'#ffd27a88')}
  // order slips on a line with pegs
  line('#211424',4,SLIPS.x0,SLIPS.y,SLIPS.x1,SLIPS.y+10)
  for(let k=0;k<6;k++){const x=SLIPS.x0+50+k*100,y=SLIPS.y+k*1.6;c.save();c.translate(x,y);c.rotate((k%2?.05:-.06));r(-38,8,76,104,'#fffaf0',5,4);r(-38,8,76,22,k<2?'#e5302a':'#ffcf3f',0);txt('#'+(12+k),0,19,16,'#fff',0);for(let l=0;l<4;l++)line('#9a8a7a',3,-26,44+l*16,10+((k+l)%3)*8,44+l*16);r(-8,-6,16,26,'#c8873a',4,3);c.restore()}
  txt('BESTELLUNGEN',(SLIPS.x0+SLIPS.x1)/2,SLIPS.y-34,24,'#fff6dc','#6a3a24')
  // magnetic knife rail + ladle rail
  r(KNIVES.x0,KNIVES.y,KNIVES.x1-KNIVES.x0,24,'#3a3a44',5,6)
  for(let k=0;k<6;k++){const x=KNIVES.x0+30+k*50,L=90+((k*37)%50);r(x-7,KNIVES.y-10,14,46,'#2a1a14',4,4);p('#dfe6ee',4,x-11,KNIVES.y+34,x+11,KNIVES.y+34,x+(k%2?11:4),KNIVES.y+34+L,x-11,KNIVES.y+34+L*.8)}
  line('#9aa3ad',8,2180,780,2700,780);for(let k=0;k<5;k++){const x=2220+k*100;line('#9aa3ad',6,x,780,x,880);o(x,895,k%2?26:20,k%2?16:22,'#9aa3ad',5)}
  // hanging herb bundle
  line('#211424',3,1000,60,1000,200);for(let l=0;l<7;l++)o(1000+(l-3)*12,230+(l%3)*14,10,34,l%2?'#4a8a3a':'#6aa24a',3,(l-3)*.2)
 }
 if(j===1){
  // floor: warm wooden planks in perspective
  r(-320,BACKBASE-10,LW+640,LH-BACKBASE+30,grad(0,BACKBASE,0,1500,'#a8673a','#b8743e','#c88446'),6)
  c.save();c.globalAlpha=.5;for(let x=-3000;x<LW+3000;x+=170)line('#7a4422',3,1300+(x-1300)*.38,BACKBASE,x,1500)
  for(let y=BACKBASE+20,k=0;y<1500;k++,y+=24+k*9)for(let x=-300+(k*97)%200;x<LW+300;x+=420)line('#7a4422',3,x,y,x+60,y);c.restore()
  // rug
  p('#2f6b8a',6,1120,1260,2400,1260,2560,1480,980,1480);line('#ffcf7a',4,1170,1280,2360,1280,2500,1460,1040,1460,1170,1280)
  for(let k=0;k<7;k++)o(1240+k*180,1370,30,10,k%2?'#e5302a':'#ffcf7a',0)
  // back counter run (base cabinets) left + right of the stove
  const cab=(x0,x1)=>{r(x0,TOP+18,x1-x0,BACKBASE-TOP-18,'#3f7a7a',6);for(let x=x0;x<x1-20;x+=160){r(x+10,TOP+36,140,BACKBASE-TOP-56,'#4a8a8a',5,6);line('#e8c87a',6,x+60,TOP+60,x+90,TOP+60)}r(x0-10,TOP-4,x1-x0+20,26,'#e8dcc8',6,4)}
  cab(-320,STOVE.x0);cab(STOVE.x1,LW+320)
  // new stove (black glass top, oven) + steel hood
  const {x0,x1}=STOVE;r(x0,TOP-6,x1-x0,BACKBASE-TOP+6,'#d8dee4',6,6);r(x0,TOP-14,x1-x0,24,'#1a1a22',6,6)
  r(x0+30,TOP+70,x1-x0-60,BACKBASE-TOP-100,'#2a2a34',6,10);r(x0+50,TOP+90,x1-x0-100,BACKBASE-TOP-150,'#3a3a48',4,8);glow((x0+x1)/2,TOP+130,120,'#ff8a3a66')
  line('#9aa3ad',10,x0+60,TOP+50,x1-60,TOP+50);for(let k=0;k<5;k++)o(x0+60+k*65,TOP+22,11,11,'#9aa3ad',4)
  p('#c8d0d8',6,x0-30,560,x1+30,560,x1-40,470,x0+40,470);r(x0+40,470-10,x1-x0-80,20,'#aab3bd',5);r((x0+x1)/2-70,40,140,420,'#b8c2cc',6);line('#e8eef2',6,(x0+x1)/2-40,60,(x0+x1)/2-40,450)
  c.save();c.globalAlpha=.5;glow((x0+x1)/2,600,200,'#fff2c0aa');c.restore()
  // pots on the stove (pot left, pan right)
  pot(P,POTS[0][0],POTS[0][1],1);pan(P,POTS[1][0],POTS[1][1],1)
  // sink under the window + tap
  r(1260,TOP-8,300,22,'#c8d0d8',5,6);line('#9aa3ad',12,1410,TOP-10,1410,TOP-100,1460,TOP-100);o(1460,TOP-92,10,10,'#9aa3ad',4)
  // cutting boards, oil bottles, spice rack on the left counter
  r(150,TOP-150,120,140,'#c8873a',5,10);o(210,TOP-140,14,8,'#211424',0);for(let k=0;k<3;k++){const x=320+k*46;r(x,TOP-110+k*8,30,96-k*8,k?'#6aa24a':'#ffcf3f',4,6);r(x+8,TOP-130+k*8,14,22,'#3a3a44',3,3)}
  // right counter: delivery bags + boxes, a plated dish under a warming lamp
  for(let k=0;k<4;k++){const x=2330+k*120;r(x,TOP-150,96,150,'#d8b88a',5,4);p('#c8a878',4,x,TOP-150,x+96,TOP-150,x+80,TOP-170,x+16,TOP-170);txt('LK',x+48,TOP-80,30,'#c0262e',0);line('#211424',3,x+28,TOP-150,x+36,TOP-180,x+60,TOP-180,x+68,TOP-150)}
  for(let k=0;k<2;k++){o(1820+k*190,TOP-2,80,16,'#fffaf0',5);o(1820+k*190,TOP-12,46,16,k?'#c8732e':'#5aaa4a',3);o(1806+k*190,TOP-22,14,8,'#e5302a',0)}
  line('#211424',4,1915,560,1915,820);p('#c8d0d8',5,1860,820,1970,820,1950,790,1880,790);glow(1915,900,160,'#ff9a5a55')
  // fridge (white, tall) at the left edge with trophy photo + magnets
  const F=FRIDGE;r(F.x0,F.top,F.x1-F.x0,BACKBASE-F.top+6,'#f4f6f8',7,18);line('#211424',6,F.x0,F.top+300,F.x1,F.top+300);line('#9aa3ad',10,F.x1-40,F.top+80,F.x1-40,F.top+220);line('#9aa3ad',10,F.x1-40,F.top+340,F.x1-40,F.top+520)
  r(F.x0+80,F.top+90,150,180,'#fffaf0',4,4);r(F.x0+92,F.top+102,126,120,'#ffcf7a',0);p('#e8a62a',3,F.x0+130,F.top+190,F.x0+180,F.top+190,F.x0+175,F.top+140,F.x0+135,F.top+140);o(F.x0+155,F.top+130,22,16,'#ffd84a',3);txt('2019',F.x0+155,F.top+245,20,'#211424',0)
  for(const [mx,my,mc] of [[F.x0+60,F.top+60,'#e5302a'],[F.x0+260,F.top+150,'#2f8cff'],[F.x0+120,F.top+380,'#5aaa4a']])o(mx,my,12,12,mc,3)
  // dining corner (right): round table + chairs, candle
  const T=TABLE;o(T.x,T.y-200,230,46,'#8a5a3a',6);r(T.x-20,T.y-200,40,200,'#6a4024',5);o(T.x,T.y,90,14,'#5a3418',4)
  for(const sx of [-260,260]){r(T.x+sx-50,T.y-330,100,26,'#c0262e',5,6);line('#211424',8,T.x+sx-40,T.y-310,T.x+sx-40,T.y);line('#211424',8,T.x+sx+40,T.y-310,T.x+sx+40,T.y);r(T.x+sx-60,T.y-180,120,20,'#c0262e',5,4)}
  r(T.x-10,T.y-290,20,60,'#fffaf0',4,4);o(T.x,T.y-300,8,14,'#ffcf3f',0);glow(T.x,T.y-300,120,'#ffcf7a88')
  // Wurst's bowl
  o(1190,1395,70,18,'#e5302a',5);o(1190,1388,50,10,'#8a5a3a',0);txt('WURST',1190,1412,14,'#fff',0)
 }
 if(j===2){
  // hanging plant (top-left) + chair back (bottom-right)
  line('#211424',5,40,-40,40,140);const {o:O,r:R}=P;R(-60,130,200,140,'#c8603a',7,20);for(let l=0;l<9;l++)O(-60+l*30,300+(l%3)*60,26,70,l%2?'#3a7a3a':'#4a9a4a',5,(l-4)*.25)
  R(2400,1250,360,40,'#7a3a24',8,10);R(2420,1290,30,300,'#6a3020',7);R(2700,1290,30,300,'#6a3020',7);for(let k=0;k<3;k++)R(2470+k*80,1300,30,200,'#7a3a24',6)
 }
})
// ---- animated helpers (inside v.mid) ----
export function stoveFlames(c,t,a=1){if(a<=0)return;c.save();c.globalAlpha=a
 BURNERS.forEach(([x,y],i)=>{for(let k=0;k<9;k++){const dx=(k-4)*20,hh=20+10*sin(t*22+k*1.9+i*3)+6*sin(t*37+k)
  c.beginPath();c.moveTo(x+dx-9,y+2);c.quadraticCurveTo(x+dx-6,y-hh*.6,x+dx+2*sin(t*30+k),y-hh);c.quadraticCurveTo(x+dx+6,y-hh*.6,x+dx+9,y+2);c.closePath()
  c.fillStyle=k%3?'#3a8aff':'#8ad0ff';c.fill();c.beginPath();c.moveTo(x+dx-4,y+2);c.quadraticCurveTo(x+dx,y-hh*.5,x+dx+4,y+2);c.fillStyle='#e8f6ff';c.fill()}
  c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,140);g.addColorStop(0,'#5aa0ff66');g.addColorStop(1,'#5aa0ff00');c.fillStyle=g;c.fillRect(x-140,y-140,280,280);c.restore()})
 // pan flare (a burst of orange flame now and then)
 const f=(t*.7)%1;if(f<.35){const x=POTS[1][0],y=POTS[1][1]-30,k=sin(f/.35*PI);for(let n=0;n<6;n++){const dx=(n-2.5)*24,hh=(60+30*sin(t*25+n))*k
  c.beginPath();c.moveTo(x+dx-14,y);c.quadraticCurveTo(x+dx-10,y-hh*.6,x+dx+6*sin(t*30+n),y-hh);c.quadraticCurveTo(x+dx+10,y-hh*.6,x+dx+14,y);c.closePath();c.fillStyle=n%2?'#ffb02a':'#ff6a1a';c.fill()}
  c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y-40,0,x,y-40,260);g.addColorStop(0,'#ffa04a'+Math.round(k*140).toString(16).padStart(2,'0'));g.addColorStop(1,'#ffa04a00');c.fillStyle=g;c.fillRect(x-260,y-300,520,520);c.restore()}
 c.restore()}
export function kitchenSteam(c,t,a=1){c.save();c.lineCap='round'
 for(const [x,y] of [[POTS[0][0],POTS[0][1]-150],[POTS[1][0],POTS[1][1]-40]])for(let k=0;k<6;k++){const u=((t*.45+k/6)%1),yy=y-u*300,xx=x+(k-2.5)*14+sin(t*2+k+u*5)*26
  c.globalAlpha=a*.5*sin(u*PI);c.fillStyle='#ffffff';c.beginPath();c.ellipse(xx,yy,26+u*50,18+u*30,0,0,7);c.fill()}
 c.restore()}
export function islandFront(c,t,chop=0){const P=pen(c),{r,o,p,line,txt}=P,{x0,x1,top,base}=ISLAND
 r(x0-20,top-10,x1-x0+40,34,'#e8dcc8',6,6);r(x0,top+24,x1-x0,base-top-24,'#3f7a7a',6);for(let x=x0+20;x<x1-40;x+=180){r(x,top+50,160,base-top-80,'#4a8a8a',5,8);o(x+80,top+80,10,10,'#e8c87a',3)}
 o((x0+x1)/2,base+4,(x1-x0)/2+40,16,'#5a341855',0)
 // cutting board + onion halves + slices, knife (chop motion)
 const bx=THOMAS_SPOT[0],by=top-6;r(bx-150,by-20,300,26,'#c8873a',5,8)
 for(let k=0;k<3;k++)o(bx+80+k*26,by-30,22,18,'#f4e0c8',4);o(bx-110,by-34,30,26,'#e8c890',4);o(bx-110,by-34,18,15,'#f6ecd8',2)
 const ky=by-24-Math.abs(sin(chop*PI*6))*40;c.save();c.translate(bx+10,ky);c.rotate(-.15);p('#dfe6ee',4,-70,0,40,0,40,-26,-50,-20);r(40,-24,70,22,'#2a1a14',4,6);c.restore()
 // basket with vegetables + oil
 o(x1-120,top-30,70,34,'#c8873a',5);for(let k=0;k<4;k++)o(x1-160+k*28,top-58-(k%2)*10,18,18,['#e5302a','#ff9a2a','#5aaa4a','#e5302a'][k],3)
 r(x0+60,top-120,36,110,'#e8c84a',4,8);r(x0+68,top-146,20,30,'#3a3a44',3,4)}
export function kitchenLights(c,a=1){if(a<=0)return;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a
 for(const [x,y] of LAMPS){const g=c.createRadialGradient(x,y+80,0,x,y+80,520);g.addColorStop(0,'#ffcf7a55');g.addColorStop(1,'#ffcf7a00');c.fillStyle=g;c.fillRect(x-520,y-440,1040,1040)}c.restore()}
