// discountNB — «FRISCHMARKT», the SECOND supermarket (Nachbar Teil 1: 2 km away, where nobody knows Thomas; bread, milk, veg and
// the last 2 € for a small bag of dog food — «Für deinen Hund?» «Für Wurst. Sie hat Hunger.»). Deliberately different from shopNB
// (white/red/blue, tall shelves): a green/orange DISCOUNTER with a dark industrial ceiling, pallets of goods, LOW shelves, warm wood
// bakery corner, ONE cash desk on the right in front of the shop windows. No brands. Kinds: discountKind(tod) = 'discountNB:'+tod,
// tod 'day' | 'evening' | 'night' — only the street seen through the windows + door changes (far layer = flatNB_sky).
// Grade with lookBg/lookChars ('inside' for day, 'evening', 'night') and add discountLights(c,a,tod) inside v.mid AFTER the people.
//  layer 0: houses across the street (skyNB) — seen only through the WINDOW (x 2140–2420) and the glass DOOR (x 2440–2580).
//  layer 1: dark charcoal ceiling with a silver air duct and green pendant lamps; big orange sign board «FRISCHMARKT» (x 760–1840);
//           green walls with an orange stripe; polished warm-grey concrete floor in perspective.
//           Back wall left→right: BAKERY corner (x −20–580: wood wall, bread shelves, glass self-service counter, «FRISCHES BROT»),
//           cold shelf «MILCH · KÄSE» (x 620–1100), PET FOOD shelf «TIERFUTTER» (x 1140–1600: big dog-food sacks, small bags, cans,
//           paw sign, price tags), fruit & veg crates «OBST & GEMÜSE» (x 1640–2080), shop window + door «EINGANG» (x 2140–2580).
//           Floor: low shelf (x 380–900, front y 1320), pallet of drink packs with an «AKTION» card on top (x 950–1220, base 1190),
//           pallet of kitchen-roll packs bottom-left (x 60–360, base 1340), basket stack by the door.
//           The cash COUNTER is NOT in the layer: draw discountKasseFront(c,t,goods) AFTER the cashier (hides her legs).
//  layer 2: blurred orange basket bottom-right + blurred lettuce crate bottom-left.
// Anchors (layer 1): FLOOR 1400 (front, h ≈ 560), dS(y) depth scale (dS(1400)=1, dS(1130)≈.74) → h = 560*dS(y).
//   CASHIER [2120,1265] friendly cashier behind the counter (h 560*dS ≈ 487) → then discountKasseFront(c,t,goods).
//   PAY [1590,1300] customer at the counter (Thomas pays, faces right). KASSE {x0,x1,top,front}; BELT = [x,y] spots on the belt
//   for goods (drawn by discountKasseFront when goods > 0: bread, milk, carrots, dog food).
//   PET_SPOT [1330,1140] customer in front of the pet shelf; PET_BAG [1535,905] where the small dog-food bag stands on the shelf
//   (draw dogFood(c,...PET_BAG,.9) if he has not taken it yet). BAKERY_SPOT [330,1150], MILK_SPOT [860,1120],
//   AISLE spots [[700,1180],[1620,1170],[1250,1380],[520,1400]] for customers (customer() from epNB/t1/nb1kit = long trousers; AISLE[1] collides with PAY — not both).
//   dogFood(c,x,y,s,label) = small dog-food bag prop (bottom on y, s 1 ≈ 80 px tall = right size in the hand of a person h 560).
// Camera limits (layer canvas = exactly 2600×1500): fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z]; keep Z ≥ .9.
//   Wide: Z .9 fx 1300 fy 820–860. Cash desk two-shot: Z 1.4 fx 1880 fy 960 (right limit!). Pet shelf: Z 1.7 fx 1380 fy 880.
//   Bakery: Z 1.4 fx 720 fy 920 (left limit!). Dog food close: Z 2.6 fx 1500 fy 880.
import {registerLoc,pen,LW,LH,light} from '../../epMIL/kit'
import {skyNB,TODS,TOD} from './flatNB_sky'
export const FLOOR=1400, WALLBASE=1050, CEIL=230, VPX=1300, VPY=680
export const dS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const WINDOW={x0:2140,x1:2420,y0:420,y1:990}, DOOR={x0:2440,x1:2580,top:470,base:1050}
export const KASSE={x0:1700,x1:2380,top:1180,front:1380}, CASHIER=[2120,1265], PAY=[1590,1300]
export const BELT=[[1780,1130],[1870,1130],[1950,1130],[2010,1130]]
export const PET={x0:1140,x1:1600,shelves:[640,775,905,1035]}, PET_SPOT=[1330,1140], PET_BAG=[1535,905]
export const BAKERY_SPOT=[330,1150], MILK_SPOT=[860,1120]
export const AISLE=[[700,1180],[1620,1170],[1250,1380],[520,1400]]
export const LAMPS=[[300,210],[800,210],[1300,210],[1800,210],[2300,210]]
export const discountKind=(tod:TOD='day')=>'discountNB:'+tod
const GREEN='#2f8a4a',GREEN2='#246e3a',ORANGE='#f28c28',ORANGE2='#d66d12'
// ---------- props
// small bag of dog food (bottom centre on y). s 1 ≈ 80 px tall. label default 'HUND'
export function dogFood(c,x,y,s=1,label='HUND'){const {r,o,p,line,txt}=pen(c)
 c.save();c.translate(x,y);c.scale(s,s)
 o(0,2,34,5,'#14142a40',0)
 p('#f28c28',4,-28,0,28,0,30,-62,22,-74,-22,-74,-30,-62)
 r(-24,-82,48,10,'#d66d12',4,3)
 o(0,-38,17,15,'#ffffff',3);c.fillStyle='#8a4a22'
 for(const [px,py,rr] of [[0,-34,5.5],[-8,-43,2.8],[-3,-48,2.8],[3,-48,2.8],[8,-43,2.8]]){c.beginPath();c.ellipse(px,py,rr,rr*1.1,0,0,7);c.fill()}
 r(-26,-20,52,14,'#2f8a4a',0);txt(label,0,-13,10,'#fff',0)
 c.save();c.globalAlpha=.35;p('#ffffff',0,-24,-6,-18,-6,-14,-66,-20,-66);c.restore()
 c.restore()}
function sack(P,x,base,w,h,col,band){const {r,p,o,txt}=P
 p(col,5,x-w/2,base,x+w/2,base,x+w/2+4,base-h+16,x+w/2-6,base-h,x-w/2+6,base-h,x-w/2-4,base-h+16)
 r(x-w/2+6,base-h*.45,w-12,h*.22,band,0);o(x,base-h*.7,w*.18,w*.15,'#ffffff',3)}
function can(P,x,base,col){const {r,o}=P;r(x-14,base-30,28,30,col,4,3);o(x,base-30,14,4,'#d8dce0',3)}
function priceTag(P,x,y,s){const {r,txt}=P;r(x-34,y,68,26,'#ffcf3f',3,3);txt(s,x,y+13,16,'#211424',0)}
function bread(P,x,y,w,k){const {o,line,p}=P
 if(k===0){o(x,y-w*.28,w/2,w*.3,'#c88440',5);for(let a=-1;a<=1;a++)line('#8a5426',4,x+a*w*.18-6,y-w*.45,x+a*w*.18+6,y-w*.15)}
 else if(k===1){o(x,y-w*.2,w*.3,w*.22,'#d89a52',4);line('#8a5426',3,x,y-w*.38,x,y-w*.05)}
 else{P.c.save();P.c.lineWidth=12;P.c.strokeStyle='#211424';P.c.beginPath();P.c.moveTo(x-w*.4,y-w*.1);P.c.quadraticCurveTo(x,y-w*.8,x+w*.4,y-w*.1);P.c.moveTo(x-w*.3,y-w*.45);P.c.lineTo(x+w*.2,y-w*.12);P.c.moveTo(x+w*.3,y-w*.45);P.c.lineTo(x-w*.2,y-w*.12);P.c.stroke()
  P.c.lineWidth=7;P.c.strokeStyle='#a8622a';P.c.stroke();P.c.restore()}}
function packStack(P,x0,base,w,rows,cols,col,cap,rnd){const {r,o}=P,cw=w/cols
 for(let k=0;k<rows;k++)for(let a=0;a<cols;a++){const x=x0+a*cw,y=base-k*64-64;r(x+3,y,cw-6,62,col,4,6);r(x+3,y+18,cw-6,16,'#ffffff',0)
  for(let b=0;b<3;b++)o(x+cw*(b+.5)/3,y+4,cw/9,5,cap,2)}}
function pallet(P,x0,x1,base){const {r,line}=P;r(x0-6,base-30,x1-x0+12,30,'#c8945a',5,3);for(let x=x0+10;x<x1;x+=(x1-x0)/4)r(x,base-22,36,22,'#8a5a2a',3)
 line('#8a5a2a',4,x0,base-30,x1,base-30)}
function basket(P,x,y,s,col){const {p,line}=P;const c=P.c;c.save();c.translate(x,y);c.scale(s,s)
 p(col,5,-80,-70,80,-70,66,0,-66,0);for(let k=-50;k<=50;k+=25)line('#211424',3,k,-60,k*.9,-8);line('#211424',3,-74,-36,74,-36);line('#211424',8,-60,-70,-40,-104,40,-104,60,-70);c.restore()}
function build(c,j,P,tod:TOD){
 const {r,o,p,line,glow,txt,grad}=P;let s=59;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 if(j===0){skyNB(c,P,tod);return}
 if(j===1){
  // ---- dark industrial ceiling + duct + pendant lamps
  r(-20,-20,LW+40,CEIL+20,grad(0,0,0,CEIL,'#24282c','#3a3f44'),0)
  for(let x=-20;x<LW;x+=210)line('#2e3236',10,x,0,x+60,CEIL)
  r(-20,40,LW+40,70,grad(0,40,0,110,'#c8ced4','#eef2f4','#9aa2aa'),5,30);for(let x=60;x<LW;x+=260)line('#8a929a',4,x,42,x,108)
  r(-20,CEIL-14,LW+40,18,'#1c1f22',0)
  // ---- walls: green with orange stripe
  r(-20,CEIL+4,LW+40,WALLBASE-CEIL-4,grad(0,CEIL,0,WALLBASE,'#3a9a56',GREEN,'#2a7a42'),0)
  r(-20,560,LW+40,26,ORANGE,0);r(-20,WALLBASE-30,LW+40,32,'#4a4e52',5)
  // ---- floor: warm-grey polished concrete, big slabs in perspective + lamp reflections
  r(-20,WALLBASE,LW+40,LH-WALLBASE+20,grad(0,WALLBASE,0,LH,'#a8a49a','#c4c0b4','#d4d0c4'),0)
  const kk=(LH+40-VPY)/(WALLBASE-VPY)
  c.save();c.globalAlpha=.4;for(let x=-2000;x<=LW+2000;x+=260)line('#8a867c',3,x,WALLBASE,VPX+(x-VPX)*kk,LH+40)
  for(const y of [1095,1160,1250,1370])line('#8a867c',3,-20,y,LW+20,y);c.restore()
  c.save();c.globalAlpha=.22;for(const [x] of LAMPS)p('#fff4d8',0,x-60,1070,x+60,1070,x+170,LH+20,x-170,LH+20);c.restore()
  c.save();c.globalAlpha=.25;r(-20,WALLBASE,LW+40,16,'#1a1a1a',0);c.restore()
  // ---- shop window + door (holes → street)
  const W=WINDOW,D=DOOR
  c.save();c.globalCompositeOperation='destination-out';r(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0,'#000',0);r(D.x0+14,D.top+14,D.x1-D.x0-28,D.base-D.top-30,'#000',0);c.restore()
  c.save();c.beginPath();c.rect(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0);c.rect(D.x0+14,D.top+14,D.x1-D.x0-28,D.base-D.top-30);c.clip()
  c.globalAlpha=.14;r(W.x0,W.y0,LW-W.x0,700,'#d8f0ff',0);c.globalAlpha=.28;p('#ffffff',0,W.x0+60,W.y0,W.x0+150,W.y0,W.x0+30,W.y0+400,W.x0-60,W.y0+400);p('#ffffff',0,D.x0+30,D.top,D.x0+80,D.top,D.x0+10,D.top+300,D.x0-40,D.top+300);c.restore()
  r(W.x0-14,W.y0-14,W.x1-W.x0+28,W.y1-W.y0+28,'',12,0,'#5a5e62');r(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0,'',5);line('#5a5e62',10,(W.x0+W.x1)/2,W.y0,(W.x0+W.x1)/2,W.y1)
  r(D.x0,D.top,D.x1-D.x0,D.base-D.top,'',14,0,'#5a5e62');r(D.x0,D.top,D.x1-D.x0,D.base-D.top,'',5)
  r(D.x0+24,D.top+340,D.x1-D.x0-48,16,'#c8d0d8',4,8)
  r(W.x0+30,W.y0+40,W.x1-W.x0-60,70,ORANGE,5,10);txt('ANGEBOTE',(W.x0+W.x1)/2,W.y0+76,34,'#fff','#211424')
  r(D.x0-10,D.top-80,D.x1-D.x0+20,60,GREEN2,5,10);txt('EINGANG',(D.x0+D.x1)/2,D.top-50,26,'#fff',0)
  // ---- big sign board FRISCHMARKT
  for(const x of [880,1720])line('#5a5e62',5,x,CEIL-10,x,280)
  r(760,270,1080,140,ORANGE,6,20);r(776,284,1048,112,'',3,14,'#ffffff')
  o(870,340,40,30,'#4fc06a',5,-.6);line('#211424',4,850,360,895,318)
  txt('FRISCHMARKT',1340,342,86,'#ffffff','#211424')
  // ---- BAKERY corner: wood wall, bread shelves, warm lamps, glass counter
  r(-20,CEIL+4,600,WALLBASE-CEIL-4,grad(0,CEIL,0,WALLBASE,'#d8a466','#c08a4e'),5)
  for(let x=0;x<580;x+=58)line('#a8743e',3,x,CEIL+10,x,WALLBASE-30)
  r(215,300,350,84,'#7a4a2a',5,12);txt('FRISCHES BROT',390,342,38,'#fff2d0','#211424')
  for(const y of [560,700,840]){r(30,y,520,16,'#7a4a2a',4);for(let x=70,k=0;x<520;x+=72,k++)bread(P,x,y,64,(k+y/140)%3|0)}
  // counter with slanted glass drawers
  r(30,940,520,170,'#7a4a2a',6,6);for(let k=0;k<4;k++){const x=46+k*126;p('#e8f4f8',4,x,950,x+116,950,x+110,1030,x+6,1030);for(let a=0;a<3;a++)bread(P,x+22+a*36,1024,34,(k+a)%3)}
  r(20,1030,540,18,'#5a3420',4);r(60,1060,460,30,'#ffcf3f',4,6);txt('BRÖTCHEN 0,25 €',290,1075,20,'#211424',0)
  // ---- cold shelf MILCH · KÄSE
  r(620,440,480,WALLBASE-440,'#e4ecf0',6,8);r(640,470,440,520,'#cfe6f0',4,6)
  for(const y of [600,730,860,985]){line('#9ab8c8',5,640,y,1080,y);for(let x=652;x<1070;x+=36){const k=Math.floor(rnd()*3);if(k===0){r(x,y-70,28,70,'#ffffff',3,3);r(x,y-46,28,18,'#3e7ab0',0);p('#ffffff',3,x,y-70,x+14,y-82,x+28,y-70)}else if(k===1){r(x,y-40,30,40,'#ffcf3f',3,4);r(x,y-30,30,10,'#e07a3a',0)}else{o(x+14,y-16,15,16,'#f4f0ea',3);r(x,y-22,28,10,'#4fa05a',0)}}}
  c.save();c.globalAlpha=.3;p('#ffffff',0,670,470,720,470,680,990,640,990);c.restore()
  r(660,380,400,54,'#3e7ab0',5,10);txt('MILCH · KÄSE',860,408,32,'#fff',0)
  // ---- PET FOOD shelf TIERFUTTER
  const PF=PET;r(PF.x0,500,PF.x1-PF.x0,WALLBASE-500,'#3a5a46',6,4)
  for(const y of PF.shelves)r(PF.x0+6,y,PF.x1-PF.x0-12,14,'#c8ccd0',4)
  r(PF.x0+10,400,PF.x1-PF.x0-20,80,'#c0462a',5,10);txt('TIERFUTTER',(PF.x0+PF.x1)/2+24,441,40,'#fff','#211424')
  c.fillStyle='#ffffff';for(const [px,py,rr] of [[1192,448,12],[1176,428,6],[1186,418,6],[1198,418,6],[1208,428,6]]){c.beginPath();c.ellipse(px,py,rr,rr*1.1,0,0,7);c.fill()}
  // top shelf: cans; 2nd: cat food boxes; 3rd: small dog bags; bottom: big sacks
  for(let x=PF.x0+30;x<PF.x1-20;x+=36)can(P,x,PF.shelves[0],['#e5302a','#3e7ab0','#ffcf3f','#8a5aa8'][((x/36)|0)%4])
  for(let x=PF.x0+20;x<PF.x1-60;x+=70){r(x,PF.shelves[1]-90,60,90,['#8a5aa8','#2a9d8f','#e07a3a'][((x/70)|0)%3],4,6);o(x+30,PF.shelves[1]-56,14,11,'#ffffff',2)}
  {const c0=P.c;for(let x=PF.x0+60;x<PF.x1-30;x+=78){if(Math.abs(x-PET_BAG[0])<40)continue;dogFood(c0,x,PF.shelves[2],.95,'')}}
  for(let x=PF.x0+64;x<PF.x1-40;x+=110)sack(P,x,WALLBASE-20,96,PF.shelves[3]>0?220:200,['#e5302a','#3e7ab0','#4fa05a','#e0a83a'][((x/110)|0)%4],'#ffffff')
  priceTag(P,1260,PF.shelves[2]+16,'1,99 €');priceTag(P,PET_BAG[0],PF.shelves[2]+16,'1,99 €');priceTag(P,1220,PF.shelves[1]+16,'0,89 €')
  // ---- OBST & GEMÜSE crates on stands
  r(1660,470,400,60,'#4fa05a',5,10);txt('OBST & GEMÜSE',1860,500,32,'#fff','#211424')
  for(const [x,y,col] of [[1720,820,'#e5302a'],[1860,820,'#ffcf3f'],[2000,820,'#e07a3a'],[1720,960,'#4fa05a'],[1860,960,'#8a5aa8'],[2000,960,'#f4e0a0']] as any[]){
   p('#c48a52',5,x-66,y-60,x+66,y-60,x+58,y+10,x-58,y+10);for(let a=0;a<5;a++)for(let b=0;b<2;b++)o(x-46+a*23,y-62-b*14,12,11,col,3);line('#8a5a2a',4,x-62,y-24,x+62,y-24)}
  line('#5a5e62',8,1660,1050,1660,760);line('#5a5e62',8,2060,1050,2060,760)
  // ---- basket stack by the door
  for(let k=0;k<4;k++)basket(P,2470,1120-k*16,.7,ORANGE)
  // ---- floor goods: AKTION pallet of drink packs
  pallet(P,950,1220,1190);packStack(P,960,1160,250,4,2,'#3e7ab0','#e5302a',rnd)
  r(1020,816,130,90,ORANGE,5,10);txt('AKTION',1085,846,22,'#fff',0);txt('0,99 €',1085,881,26,'#ffffff','#211424')
  // low shelf (waist-high gondola)
  r(380,1180,520,140,'#e4e0d8',6,6);r(370,1166,540,20,'#5a5e62',5,4)
  for(let x=396;x<890;x+=46){const col=['#e5302a','#ffcf3f','#4fa05a','#3e7ab0','#e07a3a','#8a5aa8'][((x/46)|0)%6];r(x,1196,38,54,col,4,4);r(x+4,1210,30,12,'#ffffff',0)}
  r(390,1262,500,12,'#9aa3ad',3);for(let x=396;x<890;x+=62)r(x,1276,52,36,['#f4f0ea','#c88440','#e5302a'][((x/62)|0)%3],4,4)
  r(560,1244,140,28,'#ffcf3f',3,4);txt('NUR 1,49 €',630,1258,16,'#211424',0)
  // pallet of kitchen-roll packs bottom-left
  pallet(P,60,360,1340);for(let k=0;k<3;k++)for(let a=0;a<2;a++){const x=72+a*144,y=1310-k*90;r(x,y-88,136,88,'#f4f6f8',5,10);for(let b=0;b<3;b++)o(x+24+b*44,y-60,18,22,'#ffffff',3);r(x,y-30,136,16,GREEN,0)}
  // cash desk back: KASSE sign + candy shelf
  line('#5a5e62',4,2030,CEIL,2030,660);line('#5a5e62',4,2210,CEIL,2210,660);r(2000,650,240,72,'#ffcf3f',6,10);txt('KASSE',2120,686,40,'#211424',0)
  discountLamps(c)
 }
 if(j===2){c.save();c.filter='blur(3px)'
  basket(P,2120,1500,1.6,ORANGE)
  p('#c48a52',8,380,1330,760,1330,740,1560,400,1560);for(let a=0;a<6;a++)o(420+a*62,1320,40,32,a%2?'#4fa05a':'#62b46a',4)
  c.restore()}
}
for(const tod of TODS)registerLoc(discountKind(tod),(c,j,P)=>build(c,j,P,tod))
// cash counter front (mid coords, AFTER the cashier): top with conveyor belt, register, card terminal, front panel.
// goods 0..4 = number of items on the belt (bread, milk, carrots, dog food) — use it for «the last coins» beat. t = register blink
export function discountKasseFront(c,t=0,goods=0){const P=pen(c),{r,o,p,line,txt}=P,K=KASSE
 o((K.x0+K.x1)/2,K.front+6,(K.x1-K.x0)/2+40,16,'#14142a44',0)
 // top surface (slanted), belt
 p('#d8dcd8',6,K.x0+30,K.top-80,K.x1-20,K.top-80,K.x1+20,K.top,K.x0-20,K.top)
 p('#2a2a30',5,K.x0+40,K.top-74,K.x0+390,K.top-74,K.x0+380,K.top-8,K.x0+10,K.top-8)
 c.save();c.globalAlpha=.5;for(let x=K.x0+60;x<K.x0+380;x+=40)line('#5a5a64',3,x+((t*40)%40),K.top-72,x-10+((t*40)%40),K.top-10);c.restore()
 // front panel
 r(K.x0-20,K.top,K.x1-K.x0+40,K.front-K.top,'#2f8a4a',6,4);r(K.x0-20,K.top,K.x1-K.x0+40,16,'#4fae6a',0)
 r(K.x0+40,K.top+50,K.x1-K.x0-80,64,'#f28c28',5,10);txt('DANKE & BIS BALD!',(K.x0+K.x1)/2,K.top+83,30,'#ffffff','#211424')
 for(let x=K.x0+20;x<K.x1;x+=120)line('#246e3a',4,x,K.top+140,x,K.front-10)
 // register + screen + card terminal
 r(K.x1-250,K.top-170,170,100,'#e4e6ea',6,8);r(K.x1-236,K.top-158,142,58,Math.floor(t*2)%4===0?'#5ad0a0':'#2a9d8f',5,4);r(K.x1-220,K.top-80,110,14,'#5a6470',4,3)
 r(K.x0+420,K.top-120,54,60,'#2a2a34',5,10);r(K.x0+430,K.top-112,34,20,'#7fd0a0',0,3)
 // goods on the belt
 const B=BELT
 if(goods>0)bread(P,B[0][0],B[0][1],80,0)
 if(goods>1){r(B[1][0]-20,B[1][1]-80,40,80,'#ffffff',4,4);r(B[1][0]-20,B[1][1]-54,40,22,'#3e7ab0',0);p('#ffffff',4,B[1][0]-20,B[1][1]-80,B[1][0],B[1][1]-96,B[1][0]+20,B[1][1]-80)}
 if(goods>2){for(let k=0;k<3;k++){p('#f28c28',4,B[2][0]-30+k*10,B[2][1]-8-k*6,B[2][0]+34+k*6,B[2][1]-20-k*6,B[2][0]+34+k*6,B[2][1]-30-k*6);line('#4fa05a',5,B[2][0]-30+k*10,B[2][1]-10-k*6,B[2][0]-48+k*10,B[2][1]-22-k*6)}}
 if(goods>3)dogFood(c,B[3][0]+20,B[3][1],.9)}
// light pass (mid coords): pendant lamps, warm bakery glow, daylight from the windows (day 1 / evening .4 / night 0)
export function discountLights(c,a=1,tod:TOD='day'){
 for(const [x,y] of LAMPS){light(c,x,y+40,560,'#fff2d0',.22*a);light(c,x,y+10,120,'#ffffff',.45*a)}
 light(c,290,700,520,'#ffb860',.3*a);light(c,860,700,300,'#e8f6ff',.15*a)
 const d=tod==='day'?1:tod==='evening'?.45:0;light(c,(WINDOW.x0+DOOR.x1)/2,820,520,tod==='evening'?'#ffc890':'#fff4d8',.32*d)
 light(c,2120,686,200,'#fff2a0',.3*a)}
// pendant lamp heads (baked into layer 1)
function discountLamps(c){const {line,p,o}=pen(c);for(const [x,y] of LAMPS){line('#111',4,x,110,x,y-36);p('#2f8a4a',5,x-60,y,x+60,y,x+26,y-40,x-26,y-40);o(x,y+2,40,9,'#fff8e0',3)}}
