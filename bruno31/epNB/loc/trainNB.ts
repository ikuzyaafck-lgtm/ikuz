// trainNB — inside a German regional train (Regionalexpress, Nachbar Teil 3 finale: Bruno/Thomas rides to Lena's new town; passengers).
// Kinds: trainKind(tod) = 'trainNB:'+tod, tod 'day' | 'evening' (sunset) | 'night'. The landscape outside is ANIMATED and drawn by the
// scene: trainWindows(c,t,speed,tod) inside v.mid(...) FIRST (it is clipped to the window glass, so it never covers the frames/seats).
//  layer 0: plain sky colour of the tod (fallback only — everything outside is drawn by trainWindows).
//  layer 1: light-grey curved ceiling with an LED strip, hanging display «NÄCHSTER HALT · Hauptbahnhof», LUGGAGE RACK along the wall
//           (glass shelf with suitcases, backpack, a bag), three big WINDOWS (x 180–900, 1000–1720, 1820–2540, glass y 360–760), grey
//           wall with a heater grill, six red DB-Regio-style seats in pairs (backs with white headrest covers + seat numbers) against the
//           window wall, blue-grey floor with a dotted pattern, the car end doors at the far left/right edges.
//           Seat cushions + fronts are drawn by seatFront(c) AFTER seated passengers (hides the legs → seated look).
//  layer 2: blurred near-side seat backs (bottom-left / bottom-right).
// trainWindows(c,t,speed=1,tod='day'): scrolling landscape — sky (day blue / evening sunset with low sun / night navy with stars),
//   far hills (slow), villages with red roofs + church tower and tree lines (middle), fields + fence posts + catenary masts (fast).
//   speed 1 ≈ normal regional speed, 0 = standing in a station (no scroll), 2 = fast. Night adds faint reflections of the interior.
// Anchors (layer 1): FLOOR 1400 (standing in the aisle, h ≈ 560), tS(y) depth scale (tS(1400)=1, tS(1130)≈.74).
//   SEATS = seat centre x (6 seats, indices 0..5 left→right), seatPt(i) → [x,feetY,h] (draw the passenger standing at feetY with h,
//   then seatFront(c)). Bruno's seat: index 1 (BRUNO_SEAT). STAND [1300,1400] = standing in the aisle (front), STAND2 [2050,1300].
//   WINDOWS [{x0,x1,y0,y1}], RACK y, DISPLAY.
// Camera limits (2600×1500): fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z]; keep Z ≥ .9.
//   Wide: Z .9 fx 1300 fy 800. Bruno at his seat: Z 1.5 fx 800 fy 860 (window behind him). Close: Z 2.2 fx 710 fy 860.
import {registerLoc,pen,LW,LH,light} from '../../epMIL/kit'
import {TODS,TOD} from './flatNB_sky'
export const FLOOR=1400, WALLBASE=1160, VPX=1300, VPY=720
export const tS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const WINDOWS=[{x0:180,x1:900,y0:360,y1:760},{x0:1000,x1:1720,y0:360,y1:760},{x0:1820,x1:2540,y0:360,y1:760}]
export const SEATS=[370,710,1190,1530,2010,2350], SEAT={back:770,seat:1030,front:1150,w:290}
export const seatPt=(i:number)=>{const y=1165;return [SEATS[i],1190,560*tS(y)]}
export const BRUNO_SEAT=1, STAND=[1300,1400], STAND2=[2050,1300], RACK=300, DISPLAY={x:1300,y:250}
export const trainKind=(tod:TOD='day')=>'trainNB:'+tod
const INK='#211424'
function build(c,j,P,tod:TOD){const {r,o,p,line,glow,txt,grad}=P;let s=61;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 if(j===0){r(-20,-20,LW+40,LH+40,tod==='night'?'#0e1430':tod==='evening'?'#e88a5a':'#9ccff2',0);return}
 if(j===1){const N=tod==='night'
  // ceiling (curved look) + LED strip
  r(-20,-20,LW+40,260,grad(0,-20,0,240,'#b8bec6','#dfe3e8','#eef0f2'),0);for(let x=-20;x<LW;x+=260)line('#c8ced6',3,x,0,x+60,236)
  r(-20,30,LW+40,22,'#ffffff',4,10)
  // wall (window band) + lower wall + heater
  r(-20,236,LW+40,WALLBASE-236,grad(0,236,0,WALLBASE,'#e8ebee','#d6dbe0','#c4cad2'),0)
  // window holes + frames
  c.save();c.globalCompositeOperation='destination-out';for(const W of WINDOWS){c.beginPath();c.roundRect(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0,34);c.fill()}c.restore()
  for(const W of WINDOWS){c.lineWidth=30;c.strokeStyle='#9aa2ac';c.beginPath();c.roundRect(W.x0-15,W.y0-15,W.x1-W.x0+30,W.y1-W.y0+30,44);c.stroke()
   c.lineWidth=6;c.strokeStyle=INK;c.beginPath();c.roundRect(W.x0-30,W.y0-30,W.x1-W.x0+60,W.y1-W.y0+60,52);c.stroke();c.beginPath();c.roundRect(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0,34);c.stroke()
   r(W.x0+40,W.y0-4,W.x1-W.x0-80,10,'#7a828e',3,4)}
  // pillars between windows: small signs
  r(910,560,80,60,'#2a6ab0',4,6);txt('WC',950,590,26,'#fff',0);r(1730,560,80,60,'#e8a62a',4,6);txt('i',1770,590,34,'#fff',0)
  // luggage rack (rail + glass shelf) with luggage
  for(let x=200;x<LW-100;x+=360){line(INK,8,x,236,x,RACK+40);line('#9aa2ac',4,x,236,x,RACK+40)}
  r(-20,RACK+30,LW+40,22,'#c8e0ea88',5,6);line(INK,10,-20,RACK+52,LW+20,RACK+52);line('#b8c0ca',5,-20,RACK+52,LW+20,RACK+52)
  r(260,RACK-70,220,100,'#3e7ab0',6,14);r(330,RACK-92,80,26,'',6,8);line('#2a5a90',4,280,RACK-20,460,RACK-20)
  r(560,RACK-40,150,70,'#c0466a',6,20);r(1450,RACK-50,170,80,'#e8a62a',6,10)
  r(2060,RACK-76,240,106,'#2a8a6a',6,14);r(2140,RACK-96,80,24,'',6,8);r(2360,RACK-40,120,70,'#8a5a3a',6,20)
  // hanging display
  const Dp=DISPLAY;line(INK,6,Dp.x-260,40,Dp.x-260,Dp.y-50);line(INK,6,Dp.x+260,40,Dp.x+260,Dp.y-50)
  r(Dp.x-330,Dp.y-56,660,112,'#1a1a22',7,14);txt('NÄCHSTER HALT · Hauptbahnhof',Dp.x,Dp.y,36,'#ffb22e','')
  // heater grill under the windows
  r(-20,780,LW+40,14,'#b8c0ca',4);r(60,1080,LW-120,40,'#9aa2ac',5,8);for(let x=80;x<LW-80;x+=28)line('#6a727e',4,x,1086,x,1114)
  // car end doors at the edges (left/right)
  for(const x0 of [-60,LW-60]){r(x0,250,120,WALLBASE-250,'#b8c0ca',6);r(x0+20,320,80,420,'#5a6a7a',5,10)}
  // seat backs (cushions + fronts in seatFront)
  SEATS.forEach((x,i)=>{const w=SEAT.w;r(x-w/2,SEAT.back,w,SEAT.seat-SEAT.back+20,grad(0,SEAT.back,0,SEAT.seat,'#c42a34','#a01e28'),6,26)
   for(let k=0;k<10;k++)o(x-w/2+30+((k*61)%(w-60)),SEAT.back+90+((k*47)%150),6,6,['#e86a3a','#7a1018','#f0b030'][k%3],0)
   r(x-w/2+30,SEAT.back+10,w-60,64,'#f6f4ee',5,14);r(x-30,SEAT.back+82,60,28,'#fffaf0',3,6);txt(String(31+i),x,SEAT.back+96,18,'#211424',0)})
  // floor: blue-grey with dots, in perspective
  r(-20,WALLBASE,LW+40,LH-WALLBASE+20,grad(0,WALLBASE,0,LH,'#4a5262','#5a6474','#646e7e'),0)
  const kk=(LH+40-VPY)/(WALLBASE-VPY);c.save();c.globalAlpha=.35;for(let x=-1600;x<=LW+1600;x+=180)line('#343c4a',3,x,WALLBASE,VPX+(x-VPX)*kk,LH+40)
  for(const y of [1190,1230,1290,1370,1470])line('#343c4a',3,-20,y,LW+20,y);c.restore()
  for(let y=1200;y<LH;y+=50)for(let x=((y/50)%2)*40;x<LW;x+=80)o(x,y,4,2.4,'#ffd84a66',0)
  r(-20,WALLBASE-12,LW+40,14,'#3a4252',0)
  if(N){c.save();c.globalAlpha=.15;r(-20,236,LW+40,WALLBASE-236,'#1a2050',0);c.restore()}
 }
 if(j===2){c.save();c.filter='blur(4px)'
  for(const [x,w] of [[-60,420],[2280,420]]){r(x,1240,w,420,'#b8222c',8,40);r(x+40,1250,w-80,70,'#f6f4ee',6,20)}
  c.restore()}
}
for(const tod of TODS)registerLoc(trainKind(tod),(c,j,P)=>build(c,j,P,tod))
// seat cushions + fronts + armrests (mid coords, AFTER seated passengers)
export function seatFront(c){const {r,o,line}=pen(c)
 SEATS.forEach((x)=>{const w=SEAT.w;r(x-w/2-6,SEAT.seat-14,w+12,64,'#b8222c',6,20);r(x-w/2+16,SEAT.seat-8,w-32,14,'#d0343e',0,6)
  r(x-w/2+10,SEAT.seat+50,w-20,SEAT.front-SEAT.seat-50,'#7a1018',5,8);line('#5a6370',10,x,SEAT.front,x,WALLBASE+4);o(x,WALLBASE+6,w/2,10,'#14142a44',0)})
 for(let i=0;i<SEATS.length;i+=2){const xm=(SEATS[i]+SEATS[i+1])/2;for(const x of [SEATS[i]-SEAT.w/2-14,xm,SEATS[i+1]+SEAT.w/2+14]){r(x-14,SEAT.seat-80,28,70,'#4a4a56',5,10);r(x-22,SEAT.seat-96,44,22,'#5a5a66',5,10)}}}
const h01=(k:number)=>{const v=Math.sin(k*127.1+311.7)*43758.5453;return v-Math.floor(v)}
// animated landscape behind the window glass (mid coords, call FIRST inside v.mid). speed 0 = standing still.
export function trainWindows(c,t=0,speed=1,tod:TOD='day'){const {r,o,p,line,glow,grad}=pen(c),N=tod==='night',E=tod==='evening',X0=150,X1=2570,Y0=340,Y1=780
 c.save();c.beginPath();for(const W of WINDOWS)c.roundRect(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0,34);c.clip()
 const d=t*speed
 // sky
 r(X0,Y0,X1-X0,Y1-Y0,N?grad(0,Y0,0,Y1,'#0a1030','#1a2450','#2a3060'):E?grad(0,Y0,0,Y1,'#5a4a9a','#e0788a','#ffb26a','#ffd890'):grad(0,Y0,0,Y1,'#5aa8e8','#a8d8f6','#e8f6fc'),0)
 if(N){for(let k=0;k<70;k++)o(X0+h01(k)*(X1-X0),Y0+h01(k+99)*200,2,2,'#fff6d8',0);o(2200,420,26,26,'#f6f0d6',0);glow(2200,420,120,'#dfe6ff44')}
 else if(E){glow(1400,640,520,'#ffe0a0aa');o(1400,640,60,60,'#fff0c0',0)}
 else{for(let k=0;k<6;k++){const x=X0+((k*520-d*20)%2900+2900)%2900-200,y=Y0+50+h01(k)*90;o(x,y,110,26,'#ffffffdd',0);o(x-40,y-18,60,24,'#ffffffee',0)}}
 // generic scroller: per = spacing, v = speed factor; fn(x,k)
 const scroll=(per,v,fn)=>{const off=d*v,k0=Math.floor((off-200)/per)-1;for(let k=k0;k<k0+Math.ceil((X1-X0+600)/per)+2;k++){const x=X0-200+k*per-off;if(x>X1+300)break;fn(x,k)}}
 // far hills
 const HC=N?'#141a3a':E?'#8a5a8a':'#8ab0c8',HC2=N?'#1a2246':E?'#a86a7a':'#9cc4a0'
 scroll(420,30,(x,k)=>{o(x,640,260+h01(k)*120,90+h01(k+5)*70,HC,0)});r(X0,640,X1-X0,200,HC,0)
 scroll(360,55,(x,k)=>{o(x,690,240,70+h01(k+3)*50,HC2,0)});r(X0,690,X1-X0,200,HC2,0)
 // villages + tree lines (middle)
 const TR=N?'#0e1a20':E?'#5a4a3a':'#3e8a4a',TR2=N?'#14222a':E?'#6a5a3a':'#4fa05a'
 scroll(240,140,(x,k)=>{const q=h01(k*3.1)
  if(q<.32){const n=2+Math.floor(h01(k)*3);for(let a=0;a<n;a++){const hx=x+a*70,hh=50+h01(k+a)*30;r(hx,700-hh,60,hh+20,N?'#2a2e48':E?'#e8b090':'#f4ead8',3);p(N?'#1a1e34':'#b8402e',3,hx-8,700-hh,hx+30,700-hh-34,hx+68,700-hh);if(N&&h01(k+a*7)<.6)r(hx+20,700-hh+16,16,16,'#ffcf6a',0)}
   if(q<.1){r(x+n*70+10,580,30,120,N?'#2a2e48':'#e8e0d0',3);p(N?'#1a1e34':'#5a6a7a',3,x+n*70+6,580,x+n*70+25,520,x+n*70+44,580)}}
  else for(let a=0;a<4;a++)o(x+a*44,690-h01(k+a)*20,30,40+h01(k*2+a)*20,a%2?TR:TR2,3)})
 // fields
 r(X0,700,X1-X0,200,N?'#101a1a':E?'#b08a4a':'#c8d868',0)
 scroll(300,260,(x,k)=>{p(N?'#142020':E?'#9a7a3a':(k%2?'#b8c858':'#d8e078'),0,x,712,x+300,712,x+360,780,x-60,780)})
 // fence posts + catenary masts (fast)
 scroll(90,520,(x)=>{line(N?'#0a0a14':'#5a4a3a',5,x,730,x,780)});line(N?'#0a0a14':'#5a4a3a',3,X0,740,X1,740)
 scroll(700,700,(x)=>{r(x-9,Y0-20,18,Y1-Y0+40,N?'#0a0a14':'#4a4e58',4);line(N?'#0a0a14':'#4a4e58',8,x,400,x+120,400)})
 line(N?'#0a0a1488':'#2a2e3888',3,X0,392,X1,392)
 // glass: soft reflection streaks (+ interior reflection at night)
 c.globalAlpha=N?.14:.2;for(const W of WINDOWS){p('#ffffff',0,W.x0+60,W.y0,W.x0+160,W.y0,W.x0+20,W.y1,W.x0-80,W.y1);p('#ffffff',0,W.x0+220,W.y0,W.x0+250,W.y0,W.x0+110,W.y1,W.x0+80,W.y1)}
 if(N){c.globalAlpha=.12;for(const x of SEATS)r(x-120,600,240,200,'#c42a34',0)}
 c.restore()}
// interior light (mid coords): LED ceiling strip + low sun streaks through the windows (evening) / daylight (day)
export function trainLights(c,a=1,tod:TOD='day'){light(c,1300,60,1400,'#f4f8ff',.18*a);for(const x of [400,1300,2200])light(c,x,60,300,'#ffffff',.25*a)
 if(tod==='night')return
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=tod==='evening'?.22:.1;c.fillStyle=tod==='evening'?'#ffb060':'#fff4d8'
 for(const W of WINDOWS){c.beginPath();c.moveTo(W.x0+40,W.y1);c.lineTo(W.x1-40,W.y1);c.lineTo(W.x1+160,1500);c.lineTo(W.x0+240,1500);c.closePath();c.fill()}c.restore()}
