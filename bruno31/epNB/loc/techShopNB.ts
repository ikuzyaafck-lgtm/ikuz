// techShopNB — «ELEKTRO · HAUSHALT» store (Nachbar: Teil 2 Thomas buys the new fridge for Lena, Teil 3 cookware for her cooking).
// No brands. Kinds: techShopKind(tod) = 'techShopNB:'+tod, tod 'day' | 'evening' | 'night' — only the street seen through the shop
// window + glass entrance door changes (far layer = flatNB_sky). Grade with lookBg/lookChars ('inside' for day, 'evening', 'night')
// and add the light pass techLights(c,a,tod) inside v.mid AFTER the characters.
//  layer 0: houses across the street (skyNB) — visible only through the WINDOW (x 150–335) and the glass DOOR (x 360–560).
//  layer 1: white ceiling with LED panels, red sign band «ELEKTRO · HAUSHALT» hanging in the centre, pale walls, glossy light-grey
//           tile floor in perspective. Back wall left→right: shop window (x 150–335) + glass door «EINGANG» with «GEÖFFNET» sticker; FRIDGE ROW
//           (x 610–1690: white, silver, glass-door freezer, the BIG stainless double-door fridge BIGF x 1190–1490 with water
//           dispenser, retro red one); WASHERS (two front-loaders x 1720–2070) with 3 TVs on the wall above (big TV + 2 small,
//           simple landscape picture); KITCHEN wall (x 2110–2600): pegboard with hanging pans, shelves with pots, knife blocks,
//           stand mixers, toasters, «KÜCHE» sign; promo table «TOPF-SET» (x 2060–2390, top y 1150) with stacked pots in front of it.
//           Cash desk back: «KASSE» sign hanging at x 710, shelf with small boxed appliances. A stack of 3 carts by the door.
//           The cash COUNTER itself is NOT in the layer: draw techKasseFront(c,t) AFTER the seller (hides the legs).
//           The price tag + red «ANGEBOT» sticker of the big fridge are NOT in the layer: draw fridgeTag(c,'499 €') (any text).
//  layer 2: blurred cardboard box bottom-left + blurred plant leaves bottom-right.
// Anchors (layer 1): FLOOR 1400 (front, h ≈ 560), tS(y) depth scale (tS(1400)=1, tS(1130)≈.74).
//   SELLER [430,1250] behind the counter (h 560*tS(1250) ≈ 480) → then techKasseFront(c,t). KASSE {x0,x1,top,front}.
//   BIGF {x0,x1,top,base,cx} the big fridge; FRIDGE_SPOT [1340,1190] customer standing in front of it (h 560*tS(1190)).
//   TV {x0,x1,y0,y1} big TV screen (tvShow(c,t) animates all 3 screens); TVS = all 3 screen rects.
//   KITCHEN_SPOT [1980,1240] customer at the cookware wall; POTS_TABLE {x0,x1,top}; ENTRY [460,1080] (someone at the door, h 560*tS(1080)).
//   AISLE spots for customers [[900,1200],[1600,1230],[2300,1300],[1100,1340]].
//   cart(c,x,y,s,flip,load) = shopping trolley prop (wheels on y, s 1 = next to a person of h 560; load '' | 'pots' | 'box').
// Camera limits (layer canvas = exactly 2600×1500): fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z]; keep Z ≥ .9.
//   Wide: Z .9 fx 1300 fy 800–860. Fridge two-shot: Z 1.4 fx 1300 fy 900. Fridge price close: Z 2.2 fx 1330 fy 870.
//   Cash desk: Z 1.5 fx 700 fy 900 (left limit!). Kitchen wall / pots: Z 1.4–1.5 fx 1900 fy 880 (right limit!). TVs: Z 2.0 fx 1890 fy 620.
import {registerLoc,pen,LW,LH,light} from '../../epMIL/kit'
import {skyNB,TODS,TOD} from './flatNB_sky'
export const FLOOR=1400, WALLBASE=1060, CEIL=200, VPX=1300, VPY=680
export const tS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const WINDOW={x0:150,x1:335,y0:330,y1:1000}, DOOR={x0:360,x1:560,top:420,base:1060}
export const BIGF={x0:1190,x1:1490,top:400,base:1060,cx:1340}
export const KASSE={x0:120,x1:780,top:1165,front:1340}, SELLER=[430,1250]
export const TVS=[{x0:1730,x1:2050,y0:400,y1:580},{x0:1730,x1:1880,y0:620,y1:715},{x0:1900,x1:2050,y0:620,y1:715}], TV=TVS[0]
export const POTS_TABLE={x0:2060,x1:2390,top:1150}
export const FRIDGE_SPOT=[1340,1190], KITCHEN_SPOT=[1980,1240], ENTRY=[460,1080]
export const AISLE=[[900,1200],[1600,1230],[2300,1300],[1100,1340]]
export const LAMPS=[[450,70],[1300,70],[2150,70]]
export const techShopKind=(tod:TOD='day')=>'techShopNB:'+tod
// simple TV picture: sky, sun, hills (t moves the clouds)
function tvPic(P,R,t=0){const {r,o,p,c}=P,{x0,x1,y0,y1}=R,w=x1-x0,h=y1-y0
 c.save();c.beginPath();c.rect(x0,y0,w,h);c.clip()
 r(x0,y0,w,h,P.grad(0,y0,0,y1,'#4aa8ec','#bfe4fa'),0);o(x0+w*.75,y0+h*.3,h*.13,h*.13,'#ffe066',0)
 const cx=x0+((w*.3+t*30)%(w+120))-60;o(cx,y0+h*.22,w*.1,h*.07,'#ffffff',0);o(cx+w*.07,y0+h*.18,w*.07,h*.07,'#ffffff',0)
 p('#4fa05a',0,x0,y1,x0,y0+h*.7,x0+w*.3,y0+h*.55,x0+w*.6,y0+h*.72,x0+w,y0+h*.6,x1,y1)
 p('#2f7a44',0,x0,y1,x0+w*.2,y0+h*.8,x0+w*.5,y0+h*.86,x0+w*.8,y0+h*.78,x1,y0+h*.85,x1,y1)
 c.restore()}
function fridge(P,x,w,top,col,kind){const {r,o,line,grad}=P,B=WALLBASE
 o(x+w/2,B+4,w/2+16,12,'#14142a33',0)
 r(x,top,w,B-top,kind==='steel'?grad(x,0,x+w,0,'#b8c0c8','#e8eef2','#a8b0b8'):col,6,14)
 if(kind==='glass'){r(x+14,top+14,w-28,B-top-60,'#cfe6f0',5,8);for(let k=1;k<5;k++)line('#9ab8c8',4,x+16,top+k*(B-top-60)/5,x+w-16,top+k*(B-top-60)/5)
  for(let k=0;k<4;k++)for(let a=0;a<3;a++)r(x+24+a*(w-48)/3,top+30+k*(B-top-60)/5,(w-60)/3,40,['#e5302a','#ffcf3f','#4fa05a','#3e7ab0'][(k+a)%4],3,4)
  line('#211424',6,x+w-26,top+200,x+w-26,top+320)}
 else{const split=top+(B-top)*.36;line('#211424',5,x+4,split,x+w-4,split);line('#211424',8,x+w-22,top+50,x+w-22,split-40);line('#211424',8,x+w-22,split+40,x+w-22,split+200)
  P.c.save();P.c.globalAlpha=.35;P.p('#ffffff',0,x+16,top+16,x+46,top+16,x+26,B-30,x+16,B-30);P.c.restore()}
 r(x+8,B-36,w-16,30,'#5a6470',4,4)}
function build(c,j,P,tod:TOD){
 const {r,o,p,line,glow,txt,grad}=P;let s=41;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 if(j===0){skyNB(c,P,tod);return}
 if(j===1){
  // ceiling + LED panels
  r(-20,-20,LW+40,CEIL+20,grad(0,0,0,CEIL,'#ecefee','#f8faf8'),0)
  for(let x=0;x<LW;x+=160)line('#d8dcda',3,x,0,x,CEIL-16)
  for(const [x,y] of LAMPS){r(x-230,y-24,460,60,'#ffffff',5,8);r(x-214,y-12,428,36,'#f4fbff',0,6)}
  r(-20,CEIL-18,LW+40,22,'#dfe3e2',5)
  // walls
  r(-20,CEIL+4,LW+40,WALLBASE-CEIL-4,grad(0,CEIL,0,WALLBASE,'#f2f0ea','#e6e4dc'),0)
  r(-20,WALLBASE-24,LW+40,26,'#8a929a',5)
  // floor: glossy tiles in perspective + light reflections
  r(-20,WALLBASE,LW+40,LH-WALLBASE+20,grad(0,WALLBASE,0,LH,'#cfd3d4','#e6e9ea','#f0f2f2'),0)
  const kk=(LH+40-VPY)/(WALLBASE-VPY)
  c.save();c.globalAlpha=.45;for(let x=-1600;x<=LW+1600;x+=150)line('#aab0b4',3,x,WALLBASE,VPX+(x-VPX)*kk,LH+40)
  for(const y of [1085,1120,1165,1225,1300,1395])line('#aab0b4',3,-20,y,LW+20,y);c.restore()
  c.save();c.globalAlpha=.3;for(const [x] of LAMPS)p('#ffffff',0,x-110,1075,x+110,1075,x+240,LH+20,x-240,LH+20);c.restore()
  // --- shop window + glass entrance door (holes → street)
  const W=WINDOW,D=DOOR
  c.save();c.globalCompositeOperation='destination-out';r(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0,'#000',0);r(D.x0+18,D.top+18,D.x1-D.x0-36,D.base-D.top-40,'#000',0);c.restore()
  c.save();c.beginPath();c.rect(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0);c.rect(D.x0+18,D.top+18,D.x1-D.x0-36,D.base-D.top-40);c.clip()
  c.globalAlpha=.12;r(-20,W.y0,700,800,'#cfe8ff',0);c.globalAlpha=.25;p('#ffffff',0,W.x0+40,W.y0,W.x0+130,W.y0,W.x0+20,W.y0+420,W.x0-60,W.y0+420);p('#ffffff',0,D.x0+40,D.top,D.x0+100,D.top,D.x0+20,D.top+300,D.x0-30,D.top+300);c.restore()
  r(W.x0-16,W.y0-16,W.x1-W.x0+32,W.y1-W.y0+32,'',12,0,'#8a929a');r(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0,'',5);line('#8a929a',10,W.x0,W.y0+230,W.x1,W.y0+230)
  r(W.x0-30,W.y1+10,W.x1-W.x0+60,24,'#c8ccd0',5,4)
  r(D.x0,D.top,D.x1-D.x0,D.base-D.top,'',18,0,'#8a929a');r(D.x0,D.top,D.x1-D.x0,D.base-D.top,'',5);r(D.x0+18,D.top+18,D.x1-D.x0-36,D.base-D.top-40,'',4)
  r(D.x0+36,D.top+330,D.x1-D.x0-72,20,'#c8d0d8',5,10)
  r(D.x0+30,D.top+60,D.x1-D.x0-60,56,'#4fa05a',5,10);txt('GEÖFFNET',(D.x0+D.x1)/2,D.top+89,24,'#fff',0)
  r(D.x0-20,D.top-90,D.x1-D.x0+40,64,'#3e7ab0',5,10);txt('EINGANG',(D.x0+D.x1)/2,D.top-58,32,'#fff',0)
  r(W.x0+60,W.y0+260,W.x1-W.x0-80,64,'#e5302a',5,8);txt('SALE',(W.x0+W.x1)/2+10,W.y0+293,34,'#fff','#211424')
  // --- big sign band «ELEKTRO · HAUSHALT»
  for(const x of [880,1720])line('#8a929a',5,x,CEIL,x,250)
  r(780,240,1040,110,'#e5302a',6,14);r(796,254,1008,82,'',3,10,'#ffffff');txt('ELEKTRO · HAUSHALT',1300,297,64,'#ffffff','#211424')
  // --- fridge row
  fridge(P,610,170,520,'#f4f4f2','white');fridge(P,795,175,500,'','steel');fridge(P,985,190,540,'#e8eef2','glass')
  // BIG stainless double-door fridge
  const F=BIGF;o(F.cx,F.base+6,(F.x1-F.x0)/2+30,14,'#14142a44',0)
  r(F.x0,F.top,F.x1-F.x0,F.base-F.top,grad(F.x0,0,F.x1,0,'#a8b0b8','#eef3f6','#c8d0d6','#9aa2aa'),6,16)
  line('#211424',5,F.cx,F.top+6,F.cx,F.top+420);line('#211424',5,F.x0+6,F.top+420,F.x1-6,F.top+420)
  line('#211424',10,F.cx-22,F.top+90,F.cx-22,F.top+330);line('#211424',10,F.cx+22,F.top+90,F.cx+22,F.top+330);line('#211424',8,F.x0+40,F.top+460,F.x1-40,F.top+460)
  r(F.x0+34,F.top+70,90,130,'#2a2a34',5,10);r(F.x0+44,F.top+80,70,40,'#5ac8ff',0,4);r(F.x0+58,F.top+140,42,44,'#1a1a22',3,6)
  c.save();c.globalAlpha=.45;p('#ffffff',0,F.x0+150,F.top+20,F.x0+190,F.top+20,F.x0+170,F.top+400,F.x0+150,F.top+400);p('#ffffff',0,F.x1-70,F.top+20,F.x1-46,F.top+20,F.x1-60,F.base-40,F.x1-80,F.base-40);c.restore()
  r(F.x0+8,F.base-38,F.x1-F.x0-16,32,'#5a6470',4,4)
  fridge(P,1510,170,520,'#d8433a','retro');o(1595,570,30,30,'#f4f0ea',4);txt('★',1595,572,30,'#d8433a',0)
  // --- washers + TVs
  for(const x of [1720,1900]){const top=830;o(x+80,WALLBASE+4,96,12,'#14142a33',0);r(x,top,165,WALLBASE-top,'#f6f6f4',6,12);r(x+8,top+8,149,34,'#e4e6e8',4,6);o(x+125,top+25,10,10,'#5a6470',3)
   o(x+82,top+130,58,58,'#9aa4ae',6);o(x+82,top+130,42,42,'#3a6a9a',5);c.save();c.globalAlpha=.5;o(x+70,top+118,14,10,'#ffffff',0);c.restore()}
  for(const R of TVS){r(R.x0-12,R.y0-12,R.x1-R.x0+24,R.y1-R.y0+24,'#1a1a22',6,8);tvPic(P,R,0)}
  r(1830,598,120,10,'#5a6470',3,4)
  // --- kitchen wall: pegboard with pans, shelves with pots, knife blocks, mixers, toasters
  r(2110,300,490,190,'#d8c8a8',6,4);for(let x=2130;x<2600;x+=30)for(let y=320;y<480;y+=30)o(x,y,3,3,'#a8987a',0)
  for(const [x,rad,col] of [[2160,44,'#2a2a34'],[2265,54,'#c0462a'],[2370,44,'#2a2a34'],[2480,40,'#3e7ab0']]){line('#5a6470',5,x,316,x,340);line('#211424',12,x,340,x,400-rad);o(x,400,rad,rad,col,6);o(x,400,rad*.6,rad*.6,'',3)}
  r(2160,215,180,64,'#3e7ab0',5,10);txt('KÜCHE',2250,248,36,'#fff',0);line('#8a929a',4,2180,CEIL,2180,215);line('#8a929a',4,2320,CEIL,2320,215)
  r(2110,500,490,560,'#e4e0d8',5);for(const y of [640,790,940]){r(2100,y,510,16,'#9aa3ad',4)}
  const pot=(x,y,w,h,col)=>{r(x-w/2,y-h,w,h,col,5,8);r(x-w/2-6,y-h-10,w+12,14,col,4,6);o(x,y-h-18,12,7,'#211424',0);line('#211424',6,x-w/2-6,y-h*.6,x-w/2-20,y-h*.6);line('#211424',6,x+w/2+6,y-h*.6,x+w/2+20,y-h*.6)}
  pot(2165,640,80,64,'#c0462a');pot(2270,640,90,78,'#9aa4ae');pot(2375,640,70,56,'#2a9d8f');pot(2490,640,88,70,'#c0462a')
  // knife blocks
  for(const x of [2150,2225]){p('#8a5a2a',5,x-34,790,x+34,790,x+24,710,x-44,722);for(let k=0;k<4;k++)line('#211424',8,x-30+k*16,716-k*3,x-34+k*16,690-k*3)}
  r(2275,700,120,90,'#ffffff',5,6);txt('MESSER',2335,735,22,'#211424',0);txt('SET',2335,765,22,'#e5302a',0)
  // mixers
  const mix=(x,col)=>{r(x-46,930,92,12,col,4,4);r(x+20,830,26,104,col,5,8);r(x-50,820,110,40,col,5,14);o(x-24,880,34,24,'#c8ccd2',5);r(x-58,868,68,14,'#c8ccd2',0)}
  mix(2170,'#e5302a');mix(2300,'#f4f0ea');mix(2430,'#3e7ab0')
  // toasters + kettles on the low shelf
  for(const [x,col] of [[2440,'#ffcf3f'],[2550,'#9aa4ae']]){r(x-46,1010,92,50,col,5,12);line('#211424',5,x-20,1010,x-20,1000);line('#211424',5,x+20,1010,x+20,1000)}
  // promo table TOPF-SET
  const T=POTS_TABLE;o((T.x0+T.x1)/2,T.top+70,(T.x1-T.x0)/2+20,14,'#14142a33',0)
  r(T.x0,T.top,T.x1-T.x0,64,'#3e7ab0',6,6);r(T.x0-10,T.top-14,T.x1-T.x0+20,18,'#f4f0ea',5,4)
  pot(2120,T.top-14,90,60,'#9aa4ae');pot(2120,T.top-84,70,48,'#9aa4ae');pot(2230,T.top-14,100,66,'#c0462a');pot(2335,T.top-14,84,58,'#9aa4ae');pot(2335,T.top-82,64,44,'#c0462a')
  r(T.x0+40,T.top+14,T.x1-T.x0-80,38,'#ffcf3f',4,6);txt('TOPF-SET 49 €',(T.x0+T.x1)/2,T.top+34,26,'#211424',0)
  // --- cash desk back: shelf with boxed small appliances + KASSE sign
  r(640,560,150,470,'#e4e0d8',5,4);for(let k=0;k<4;k++){const y=660+k*110;r(632,y,166,12,'#9aa3ad',3);for(let a=0;a<2;a++){const col=['#e5302a','#3e7ab0','#ffcf3f','#4fa05a'][(k+a)%4];r(650+a*68,y-80,60,80,'#f4f0ea',4,4);r(650+a*68,y-56,60,26,col,0)}}
  line('#8a929a',4,670,CEIL,670,420);line('#8a929a',4,750,CEIL,750,420);r(620,420,180,64,'#ffcf3f',5,10);txt('KASSE',710,453,34,'#211424',0)
  // cart stack by the door
  for(let k=0;k<3;k++)cart(c,580+k*26,1100,.62,false,'')
  c.save();c.globalAlpha=.22;r(-20,WALLBASE+2,LW+40,18,'#1a1a2a',0);c.restore()
 }
 if(j===2){c.save();c.filter='blur(3px)'
  r(-60,1330,340,300,'#c8945a',8,6);r(-60,1330,340,50,'#d8a66a',0);line('#8a5a2a',6,110,1330,110,1380)
  for(let k=0;k<7;k++){c.save();c.translate(2560,1640);c.rotate(-1.9+k*.28);o(0,-230,50,190,k%2?'#3e8a4a':'#2f7a44',6);c.restore()}
  c.restore()}
}
for(const tod of TODS)registerLoc(techShopKind(tod),(c,j,P)=>build(c,j,P,tod))
// shopping trolley (wheels on y). s 1 ≈ next to a person of h 560. load: '' | 'pots' | 'box' (a big cardboard box)
export function cart(c,x,y,s=1,flip=false,load=''){const {r,o,line,p}=pen(c)
 c.save();c.translate(x,y);c.scale(flip?-s:s,s)
 o(0,4,200,16,'#14142a33',0)
 if(load==='box'){r(-170,-420,300,250,'#c8945a',6,6);line('#8a5a2a',6,-170,-370,130,-370);r(-110,-330,180,50,'#ffffff',4,4)}
 if(load==='pots'){for(const [ax,col] of [[-120,'#c0462a'],[-30,'#9aa4ae'],[60,'#2a9d8f']]){r(ax-36,-300,72,58,col,5,8);r(ax-42,-308,84,12,col,4,6)}}
 p('#c8ccd2',6,-190,-270,170,-270,140,-110,-150,-110)
 c.save();c.lineWidth=3;c.strokeStyle='#5a6470';for(let k=-160;k<160;k+=34){c.beginPath();c.moveTo(k,-266);c.lineTo(k*.92-4,-114);c.stroke()}for(const yy of [-220,-165]){c.beginPath();c.moveTo(-178,yy);c.lineTo(160,yy);c.stroke()}c.restore()
 line('#211424',8,170,-270,210,-330);r(196,-342,40,20,'#e5302a',4,6)
 line('#211424',8,-150,-110,-160,-30);line('#211424',8,140,-110,150,-30);line('#211424',8,-170,-30,160,-30)
 for(const wx of [-150,140]){o(wx,-14,16,16,'#2a2a34',5)}
 c.restore()}
// price tag + «ANGEBOT» sticker on the big fridge (mid coords). price = any text, e.g. '499 €', '399 €', 'VERKAUFT'. t = sticker wobble
export function fridgeTag(c,price='499 €',t=0){const {r,o,p,line,txt}=pen(c),F=BIGF
 const x=F.x0+130,y=F.top+520
 r(x-110,y,220,120,'#ffffff',6,10);r(x-110,y,220,34,'#ffcf3f',0,0);r(x-110,y,220,120,'',6,10);txt('NUR',x,y+17,22,'#211424',0)
 c.font='900 50px Montserrat, sans-serif';const w=c.measureText(price).width,n=w>190?50*190/w:50;txt(price,x,y+76,n,'#e5302a',0)
 c.save();c.translate(F.x1-30,F.top+470);c.scale(.8,.8);c.rotate(.18+Math.sin(t*2)*.02)
 const sp=[];for(let k=0;k<24;k++){const a=k/24*Math.PI*2,rr=k%2?62:78;sp.push(Math.cos(a)*rr*1.25,Math.sin(a)*rr)}p('#e5302a',6,...sp)
 txt('ANGEBOT',0,-4,26,'#ffffff',0);txt('%',0,28,24,'#ffcf3f',0);c.restore()}
// cash counter front (mid coords, AFTER the seller): counter, register, card terminal, gift-bag hook. t = register screen blink
export function techKasseFront(c,t=0){const {r,o,p,line,txt}=pen(c),K=KASSE
 o((K.x0+K.x1)/2,K.front+6,(K.x1-K.x0)/2+50,16,'#14142a44',0)
 r(K.x0-30,K.top,K.x1-K.x0+60,36,'#f4f0ea',6,6)
 r(K.x0-10,K.top+36,K.x1-K.x0+20,K.front-K.top-36,'#3e7ab0',6,4);r(K.x0-10,K.top+36,K.x1-K.x0+20,14,'#5a92c8',0)
 r(K.x0+60,K.top+80,K.x1-K.x0-120,60,'#e5302a',5,8);txt('DANKE FÜR IHREN EINKAUF',(K.x0+K.x1)/2,K.top+111,26,'#ffffff',0)
 r(K.x1-210,K.top-110,160,100,'#e4e6ea',6,8);r(K.x1-196,K.top-98,132,58,Math.floor(t*2)%4===0?'#3ab8a8':'#2a9d8f',5,4);r(K.x1-180,K.top-24,100,24,'#5a6470',5,4)
 r(K.x0+70,K.top-66,60,66,'#2a2a34',5,10);r(K.x0+80,K.top-56,40,24,'#7fd0a0',0,3)
 r(K.x0+190,K.top-30,160,30,'#ffffff',4,4)}
// TV screens animated (mid coords): moving clouds
export function tvShow(c,t=0){const P=pen(c);for(const R of TVS)tvPic(P,R,t+R.x0*.01)}
// light pass (mid coords): LED panels + daylight from the window (day 1/0) + street light at night
export function techLights(c,a=1,tod:TOD='day'){for(const [x,y] of LAMPS){light(c,x,y+60,620,'#f4fbff',.26*a);light(c,x,y+40,180,'#ffffff',.4*a)}
 const d=tod==='day'?1:tod==='evening'?.4:0;light(c,(WINDOW.x0+DOOR.x1)/2,900,560,tod==='evening'?'#ffc890':'#fff4d8',.3*d)
 light(c,BIGF.cx,BIGF.top+200,260,'#eaf6ff',.18*a);light(c,TV.x0+160,TV.y0+90,260,'#8ad0ff',.22*a)}
