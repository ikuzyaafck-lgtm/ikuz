// spielhalleNB — dim little German «Spielhalle» / casino (Nachbar flashbacks: the old Thomas gambling everything away). Fictional,
// no brands. Kinds: spielhalleKind(tod) = 'spielhalleNB:'+tod, tod 'day' | 'evening' | 'night' — inside it is ALWAYS night-like;
// tod only changes the street seen through the small frosted glass of the exit door (far layer = flatNB_sky) and the daylight
// shaft from it. Grade with lookBg/lookChars 'inside' (the palette is already dark) or 'night' for extra gloom; then the light pass
// spielLights(c,a,tod,t) inside v.mid AFTER the characters, smokeHaze(c,t) on top.
//  layer 0: houses across the street (skyNB) — only through the door glass (x 210–350, y 560–800).
//  layer 1: dark ceiling with small spots, burgundy damask walls with gold trim, dark-red carpet with a gold pattern in perspective.
//           Left: exit DOOR (x 180–380, «AB 18» plate) with green «AUSGANG» sign; cashier window «KASSE» (x 450–750, glass y 540–880, back room
//           visible behind it; draw the cashier, then kasseFrontS(c) for the wall below the window + glass + bars).
//           Centre: neon «SPIELHALLE» (x ~1260, y 330) over the BACK ROW of 7 slot machines (x 820–1750, reels with cherries/7/bells,
//           toppers) + 7 empty bar stools in front of them. Right: neon «CASINO» on the wall, pendant lamp with a green shade over the
//           ROULETTE table (the table is NOT in the layer: rouletteFront(c,t) after the croupier/players behind it, wheel spins with t).
//           A dusty plant between KASSE and the slots. Static haze bands.
//           Front ISLAND of 4 slot machines seen from the back (players sit behind them, facing the camera, faces lit by the screens)
//           is NOT in the layer: slotFront(c,t) AFTER the players (hides everything below the shoulders).
//  layer 2: blurred bar stool bottom-left + blurred standing ashtray bottom-right.
// Animation: slotLights(c,t) (blinking bulbs/toppers/reels of the back row; call inside v.mid BEFORE the characters),
//   slotFront(c,t) (island machines + their blinking light strips), rouletteFront(c,t), smokeHaze(c,t), spielLights(c,a,tod,t).
// Anchors (layer 1): FLOOR 1400 (front, h ≈ 560), sS(y) depth scale (sS(1400)=1, sS(1130)≈.74).
//   ISLAND {xs,base,top,w}; slotSeat(i) → [x,feetY,h] for i = 0..3 (draw the person at feetY with h — seated look: feet hidden
//     below the machine — then slotFront(c,t)). BACK_SLOTS = x centres of the back row; backStand(i) → [x,y,h] standing at a back slot.
//   ROULETTE {cx,cy,rx,ry,top,croupier:[x,y],behind:[[x,y]..],side:[[x,y]..]}: croupier + 2 players BEHIND the table
//     (rouletteFront hides their legs), 2 standing spots at the table ends (in front, draw them after rouletteFront).
//   CASHIER [600,1062] (h 560*sS(1062)), then kasseFrontS(c). DOOR, ENTRY [300,1120] (someone coming in).
// Camera limits (layer canvas = exactly 2600×1500): fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z]; keep Z ≥ .9.
//   Wide: Z .9 fx 1300 fy 800–860. Gambler at the island: Z 1.6 fx 1000–1300 fy 1000. Face close (emotional peak): Z 2.4 fx slotSeat x
//   fy ≈ feetY−.85h. Roulette: Z 1.5 fx 1900 (right limit 2600−1000/Z) fy 980–1000 (look 'inside'; 'night' gets too dark). Kasse: Z 1.6 fx 650 fy 820.
import {registerLoc,pen,LW,LH,light,cone} from '../../epMIL/kit'
import {skyNB,TODS,TOD} from './flatNB_sky'
export const FLOOR=1400, WALLBASE=1060, CEIL=200, VPX=1300, VPY=680
export const sS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const DOOR={x0:180,x1:380,top:500,base:1060}, DOORGLASS={x0:210,x1:350,y0:560,y1:800}
export const KASSE={x0:450,x1:750,y0:540,y1:880}, CASHIER=[600,1062], ENTRY=[300,1120]
export const BACK_SLOTS=[880,1015,1150,1285,1420,1555,1690]
export const backStand=(i:number)=>{const y=1110;return [BACK_SLOTS[i],y,560*sS(y)]}
export const ISLAND={xs:[760,980,1200,1420],base:1400,top:1170,w:190}
export const slotSeat=(i:number)=>{const h=560*sS(1290);return [ISLAND.xs[i],1290+.2*h,h]}
export const ROULETTE={cx:2100,cy:1200,rx:280,ry:70,top:1170,croupier:[2130,1150],behind:[[1940,1150],[2300,1150]],side:[[1760,1330],[2440,1330]]}
export const PENDANT=[2100,560]
export const NEON={spiel:[1270,330],casino:[2150,330]}
export const spielhalleKind=(tod:TOD='night')=>'spielhalleNB:'+tod
const BULB=['#ffcf3f','#ff4a6a','#4ae0ff','#7aff7a']
function machine(P,x,top,base,k){const {r,o,txt,line,grad}=P,w=124,x0=x-w/2
 o(x,base+4,w/2+10,10,'#00000055',0)
 r(x0,top,w,base-top,grad(x0,0,x0+w,0,'#3a1830','#6a2a50','#3a1830'),6,12)
 r(x0+8,top-56,w-16,60,['#c0262e','#2a6ab0','#7a2a9a','#c08a1a'][k%4],6,14)
 r(x0+14,top+30,w-28,150,'#14101a',5,6)
 r(x0+10,top+200,w-20,60,'#2a1a2a',5,6);for(let a=0;a<3;a++)o(x0+30+a*32,top+230,11,11,['#e5302a','#ffcf3f','#4fa05a'][a],4)
 r(x0+20,top+280,w-40,180,'#241420',5,8);line('#c9a24a',4,x0+20,top+300,x0+w-20,top+300)
 r(x0+4,base-90,w-8,90,'#1c1018',5,6)}
function reels(P,x,top,k,t){const {r,o,txt,c}=P,w=124,x0=x-w/2,sym=['7','♥','★','7','●','♦']
 for(let a=0;a<3;a++){const rx=x0+18+a*30,s0=Math.floor(t*6+k*1.7+a*2.3)
  r(rx,top+38,28,134,'#fffaf0',3,4)
  for(let b=0;b<3;b++){const sy=sym[(s0+b+a*2)%sym.length];txt(sy,rx+14,top+62+b*42,26,sy==='7'?'#e5302a':sy==='♥'?'#c0262e':sy==='★'?'#e0a020':'#2a6ab0',0)}}
 P.r(x0+14,top+100,w-28,6,'#ff4a6a',0)}
function build(c,j,P,tod:TOD){
 const {r,o,p,line,glow,txt,grad}=P;let s=59;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 if(j===0){skyNB(c,P,tod);return}
 if(j===1){
  // ceiling: dark, small spots
  r(-20,-20,LW+40,CEIL+20,grad(0,0,0,CEIL,'#120c12','#1e141c'),0)
  for(let x=120;x<LW;x+=260){o(x,150,22,10,'#3a2a30',4);o(x,154,12,5,'#ffe6b0',0)}
  r(-20,CEIL-14,LW+40,18,'#2a1a20',5)
  // walls: burgundy damask + gold trim + dark dado
  r(-20,CEIL+4,LW+40,WALLBASE-CEIL-4,grad(0,CEIL,0,WALLBASE,'#3a121c','#4e1a26','#3a121c'),0)
  c.save();c.globalAlpha=.22;for(let y=260;y<880;y+=110)for(let x=(y/110%2)*60;x<LW;x+=120){p('#c9a24a',0,x,y-30,x+18,y,x,y+30,x-18,y);o(x,y,6,6,'#c9a24a',0)}c.restore()
  line('#c9a24a',6,-20,880,LW+20,880);r(-20,884,LW+40,WALLBASE-884,'#24101a',0);for(let x=40;x<LW;x+=160)r(x,910,120,120,'',3,6,'#3a1a26')
  // carpet: dark red + gold pattern in perspective
  r(-20,WALLBASE,LW+40,LH-WALLBASE+20,grad(0,WALLBASE,0,LH,'#3a0c16','#5a1420','#6a1a28'),0)
  const kk=(y)=>(y-VPY)/(WALLBASE-VPY)
  c.save();c.globalAlpha=.32;for(const y of [1090,1130,1185,1255,1345,1460]){const f=kk(y);for(let x=-1500;x<LW+1500;x+=150){const X=VPX+(x-VPX)*f;o(X,y,12*f,4*f,'#c9a24a',0);p('#2a8a8a',0,X+75*f,y-6*f,X+87*f,y,X+75*f,y+6*f,X+63*f,y)}}c.restore()
  r(-20,WALLBASE-20,LW+40,22,'#1a0a10',5)
  // haze bands (static)
  c.save();c.globalAlpha=.10;for(const [y,h] of [[420,140],[640,180],[960,120]])r(-20,y,LW+40,h,'#d8c8d8',0);c.restore()
  // --- exit door with frosted glass (hole → street)
  const D=DOOR,G=DOORGLASS
  c.save();c.globalCompositeOperation='destination-out';r(G.x0,G.y0,G.x1-G.x0,G.y1-G.y0,'#000',0);c.restore()
  c.save();c.beginPath();c.rect(G.x0,G.y0,G.x1-G.x0,G.y1-G.y0);c.clip();c.globalAlpha=.45;r(G.x0,G.y0,G.x1-G.x0,G.y1-G.y0,'#c8c0c8',0);c.globalAlpha=.35;for(let y=G.y0;y<G.y1;y+=16)line('#ffffff',3,G.x0,y,G.x1,y);c.restore()
  r(D.x0,D.top,D.x1-D.x0,D.base-D.top,'',22,0,'#2a1a1e');r(D.x0,D.top,D.x1-D.x0,D.base-D.top,'',5)
  r(D.x0+11,G.y1+10,D.x1-D.x0-22,D.base-G.y1-20,'#3a2228',4);r(G.x0,G.y0,G.x1-G.x0,G.y1-G.y0,'',5)
  r(D.x1-70,820,40,16,'#c9a24a',4,6)
  r(D.x0+10,D.top-78,D.x1-D.x0-20,58,'#1a8a4a',5,8);txt('AUSGANG',(D.x0+D.x1)/2,D.top-49,28,'#eaffea',0)
  const mx=(D.x0+D.x1)/2;o(mx,900,40,40,'#e8e0d0',5);o(mx,900,32,32,'',5,0,'#c0262e');txt('18',mx,902,28,'#c0262e',0);txt('AB 18',mx,970,24,'#e8d8c0',0)
  // --- cashier window KASSE (back room behind the glass)
  const K=KASSE;r(K.x0-20,K.y0-20,K.x1-K.x0+40,K.y1-K.y0+40,'#2a1a1e',6,8)
  r(K.x0,K.y0,K.x1-K.x0,K.y1-K.y0,grad(0,K.y0,0,K.y1,'#5a4a3a','#3a2e28'),5)
  r(K.x0+30,K.y0+40,120,160,'#7a6a5a',4,4);r(K.x1-130,K.y0+30,90,110,'#2a2a2a',4,6);o(K.x1-85,K.y0+85,24,24,'#c9a24a',4)
  r(K.x0-10,K.y0-110,K.x1-K.x0+20,76,'#1a1014',5,10);txt('KASSE',(K.x0+K.x1)/2,K.y0-72,46,'#ffcf3f','#211424')
  // --- neon SPIELHALLE over the back row
  const [nx,ny]=NEON.spiel;r(nx-470,ny-70,940,140,'#1a0c14',5,16);txt('SPIELHALLE',nx,ny+4,96,'#ffd0ea','#ff3a9a')
  // --- back row of slot machines + stools
  BACK_SLOTS.forEach((x,k)=>{machine(P,x,560,WALLBASE,k);reels(P,x,560,k,0)})
  for(const x of BACK_SLOTS){o(x,1100,10,6,'#00000055',0);line('#14101a',8,x,1100,x,1000);o(x,1100,26,7,'#2a2a2a',4);o(x,996,40,14,'#8a1a2a',5);o(x,990,34,8,'#a8283a',0)}
  // --- CASINO neon + pendant lamp over the roulette (table itself in rouletteFront)
  const [cx2,cy2]=NEON.casino;txt('CASINO',cx2,cy2,92,'#fff0b0','#ffb020')
  line('#14101a',5,PENDANT[0],CEIL,PENDANT[0],PENDANT[1]-60);p('#2a6a3a',6,PENDANT[0]-140,PENDANT[1],PENDANT[0]+140,PENDANT[1],PENDANT[0]+50,PENDANT[1]-70,PENDANT[0]-50,PENDANT[1]-70);o(PENDANT[0],PENDANT[1]+4,100,10,'#fff3c0',4)
  // wall behind the roulette: a framed «PLATZ NEHMEN» board + red curtain
  r(1820,620,140,250,'#7a1424',5,4);for(let x=1830;x<1960;x+=22)line('#5a0e1a',4,x,630,x+4,865)
  r(2400,640,190,210,'#c9a24a',6,6);r(2414,654,162,182,'#1a3a2a',0);txt('ROULETTE',2495,700,24,'#ffcf3f',0);for(let k=0;k<3;k++)line('#c9a24a',3,2430,750+k*26,2560,750+k*26)
  // dusty plant by the KASSE
  r(775,960,60,100,'#3a2a20',5,6);for(let k=0;k<6;k++){c.save();c.translate(805,960);c.rotate(-1.2+k*.48);o(0,-80,22,78,'#2a5a30',4);c.restore()}
  c.save();c.globalAlpha=.25;r(-20,WALLBASE+2,LW+40,22,'#000000',0);c.restore()
 }
 if(j===2){c.save();c.filter='blur(4px)'
  o(130,1430,120,30,'#8a1a2a',8);line('#14101a',24,130,1450,130,1700);o(130,1430,100,18,'#a8283a',0)
  line('#14101a',22,2520,1700,2520,1320);o(2520,1300,90,26,'#3a3a3a',8);o(2520,1290,60,12,'#1a1a1a',0)
  c.globalAlpha=.25;o(2400,1250,220,60,'#d8c8d8',0);c.restore()}
}
for(const tod of TODS)registerLoc(spielhalleKind(tod),(c,j,P)=>build(c,j,P,tod))
// back-row animation (mid coords, BEFORE the characters): spinning reels, blinking bulbs on toppers/frames
export function slotLights(c,t=0){const P=pen(c),{o,r,glow}=P
 BACK_SLOTS.forEach((x,k)=>{reels(P,x,560,k,t)
  const x0=x-62;for(let b=0;b<6;b++){const on=Math.floor(t*8+b+k)%3===0;o(x0+18+b*18,530,5,5,on?BULB[(b+k)%4]:'#3a2a30',2)}
  for(let b=0;b<8;b++){const on=Math.floor(t*6-b+k*2)%4<2;o(x0+6,600+b*18,4,4,on?'#ffcf3f':'#3a2a30',0);o(x0+118,600+b*18,4,4,on?'#ffcf3f':'#3a2a30',0)}
  if(Math.floor(t*2+k)%5===0)glow(x,620,90,'#ff4a9a55')})}
// island of 4 slot machines seen from the BACK (mid coords, AFTER the players). Screens light the players' faces.
export function slotFront(c,t=0){const {r,o,p,line,glow}=pen(c),I=ISLAND
 for(const [i,x] of I.xs.entries()){const col=BULB[i%4]
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.22+.06*Math.sin(t*9+i);const g=c.createRadialGradient(x,I.top-110,0,x,I.top-110,170);g.addColorStop(0,col);g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(x-170,I.top-280,340,340);c.restore()}
 o((I.xs[0]+I.xs[3])/2,I.base+6,(I.xs[3]-I.xs[0])/2+150,22,'#00000066',0)
 for(const [i,x] of I.xs.entries()){const w=I.w,x0=x-w/2
  p('#2a1424',6,x0,I.base,x0+w,I.base,x0+w-6,I.top,x0+6,I.top-14)
  r(x0+20,I.top+30,w-40,90,'#3a1c30',4,6);for(let k=0;k<4;k++)line('#1a0c16',4,x0+36,I.top+46+k*20,x0+w-36,I.top+46+k*20)
  r(x0+4,I.top-24,w-8,22,'#14101a',4,6)
  for(let b=0;b<7;b++){const on=Math.floor(t*7+b+i*3)%3!==0;o(x0+22+b*24,I.top-13,6,6,on?BULB[(b+i)%4]:'#3a2a30',2)}
  r(x0+10,I.base-40,w-20,32,'#1a0c14',4,4)}
 line('#c9a24a',6,I.xs[0]-I.w/2,I.top+140,I.xs[3]+I.w/2,I.top+140)}
// roulette table (mid coords, AFTER croupier + players behind it). t = wheel spin
export function rouletteFront(c,t=0){const {r,o,p,line,txt}=pen(c),R=ROULETTE
 o(R.cx,R.cy+120,R.rx+40,22,'#00000066',0)
 r(R.cx-R.rx+40,R.cy+10,R.rx*2-80,120,'#3a1a10',6,10)
 o(R.cx,R.cy,R.rx+16,R.ry+16,'#6a3a1a',6);o(R.cx,R.cy,R.rx,R.ry,'#1f7a3e',5)
 c.save();c.beginPath();c.ellipse(R.cx,R.cy,R.rx,R.ry,0,0,7);c.clip()
 for(let a=0;a<12;a++)for(let b=0;b<3;b++){const X=R.cx-60+a*28,Y=R.cy-40+b*28;r(X,Y,26,26,(a+b)%2?'#c0262e':'#1a1a1a',2)}
 r(R.cx-60,R.cy+46,336,18,'#1f7a3e',2);txt('1–18',R.cx,R.cy+56,14,'#ffffff',0);txt('19–36',R.cx+140,R.cy+56,14,'#ffffff',0)
 c.restore()
 // wheel at the left end
 const wx=R.cx-R.rx+120,wy=R.cy;o(wx,wy,92,32,'#4a2a12',6);o(wx,wy,74,25,'#1a1a1a',4)
 for(let k=0;k<12;k++){const a=t*4+k/12*Math.PI*2;c.save();c.beginPath();c.moveTo(wx,wy);c.ellipse(wx,wy,72,24,0,a,a+Math.PI/12);c.closePath();c.fillStyle=k%2?'#c0262e':'#1a1a1a';c.fill();c.restore()}
 o(wx,wy,24,9,'#c9a24a',3);o(wx+Math.cos(-t*6)*58,wy+Math.sin(-t*6)*18,5,4,'#ffffff',2)
 // chips
 for(const [x,y,col] of [[R.cx+40,R.cy-8,'#ffcf3f'],[R.cx+120,R.cy+6,'#2a6ab0'],[R.cx+210,R.cy-20,'#e5302a']])for(let k=0;k<3;k++)o(x,y-k*5,12,5,col,3)}
// cashier window front (mid coords, AFTER the cashier): wall below the window, counter ledge, glass with bars + speaking hole
export function kasseFrontS(c){const {r,o,line}=pen(c),K=KASSE
 r(K.x0-20,K.y1,K.x1-K.x0+40,WALLBASE-K.y1,'#2a1a1e',6);r(K.x0,K.y1+40,K.x1-K.x0,WALLBASE-K.y1-60,'#3a2228',4,6)
 r(K.x0-30,K.y1-10,K.x1-K.x0+60,26,'#c9a24a',5,4)
 c.save();c.globalAlpha=.18;r(K.x0,K.y0,K.x1-K.x0,K.y1-K.y0,'#cfe8ff',0);c.globalAlpha=.3;P0(c,K);c.restore()
 for(let x=K.x0+40;x<K.x1;x+=60)line('#8a7a5a',5,x,K.y0,x,K.y0+120)
 o((K.x0+K.x1)/2,K.y1-130,36,36,'#ffffff22',4);r((K.x0+K.x1)/2-80,K.y1-24,160,16,'#1a1014',3,4)
 r(K.x0,K.y0,K.x1-K.x0,K.y1-K.y0,'',6)}
function P0(c,K){c.fillStyle='#ffffff';c.beginPath();c.moveTo(K.x0+190,K.y0);c.lineTo(K.x0+250,K.y0);c.lineTo(K.x0+150,K.y1);c.lineTo(K.x0+90,K.y1);c.closePath();c.fill()}
// drifting smoke (mid coords, last inside v.mid)
export function smokeHaze(c,t=0,a=1){c.save();c.globalAlpha=.07*a
 for(let k=0;k<9;k++){const x=((k*330+t*(14+k*3))%(LW+600))-300,y=380+(k*157)%560+Math.sin(t*.4+k)*30
  const g=c.createRadialGradient(x,y,0,x,y,320);g.addColorStop(0,'#e8dce8');g.addColorStop(1,'#e8dce800');c.fillStyle=g;c.fillRect(x-320,y-320,640,640)}
 c.restore()}
// light pass (mid coords): neon glows (flicker with t), pendant cone over the roulette, cashier lamp, door daylight (tod)
export function spielLights(c,a=1,tod:TOD='night',t=0){const fl=.85+.15*Math.sin(t*23)*Math.sin(t*7)
 light(c,NEON.spiel[0],NEON.spiel[1],620,'#ff3a9a',.26*a*fl);light(c,NEON.casino[0],NEON.casino[1],420,'#ffb020',.22*a)
 cone(c,PENDANT[0],PENDANT[1],ROULETTE.cy+40,360,'#fff0c0',.16*a);light(c,ROULETTE.cx,ROULETTE.cy,380,'#fff0c0',.16*a)
 light(c,(KASSE.x0+KASSE.x1)/2,KASSE.y0+120,260,'#ffd890',.18*a)
 for(const x of BACK_SLOTS)light(c,x,640,140,'#ff6ab0',.10*a)
 const d=tod==='day'?1:tod==='evening'?.5:.15;light(c,(DOORGLASS.x0+DOORGLASS.x1)/2,(DOORGLASS.y0+DOORGLASS.y1)/2,260,tod==='night'?'#8aa8ff':'#fff4d8',.3*d)}
