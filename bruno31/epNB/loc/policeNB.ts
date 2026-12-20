// policeNB — small German police station (Polizeiwache, Nachbar Teil 3: Thomas, Herr Vogel and Frau Becker report Kralle; officers).
// Kinds: policeKind(tod) = 'policeNB:'+tod, tod 'day' | 'evening' | 'night' (only the street outside the door/window changes; grade the
// scene with lookBg/lookChars ('inside' for day, 'evening', 'night') and add the lamp passes with policeLights(c,a,day) inside v.mid).
//  layer 0: houses across the street (flatNB_sky) — seen only through the glass entrance door and the office window.
//  layer 1: ceiling with neon tubes, pale grey-blue walls with a police-blue dado band, grey linoleum floor in perspective.
//           Left: glass entrance DOOR (x 250–490) with the blue «POLIZEI» plate above it; notice board «HINWEISE» (x 560–1080) over the
//           wooden WAITING BENCH (x 600–1060, seat y 980); a wall clock; centre: the COUNTER (x 1150–1910) — back wall behind it with
//           file shelves + «ANZEIGEN · AUSKUNFT» sign; right: the office corner with a WINDOW (x 2050–2400) and the officer's DESK with a
//           computer (x 1990–2450), filing cabinet, ficus, water dispenser. No flags, no coats of arms (neutral).
//           The counter top/front + glass partition are NOT in the layer: draw counterFront(c,t) AFTER the officer (hides his legs,
//           glass reflections over him). The bench seat/front is drawn by benchFront(c) after seated characters (hides their legs).
//           deskFrontP(c,t) = the office desk front (after OFFICER2, monitor glow animated with t).
//  layer 2: blurred queue-rope post bottom-left + a blurred chair back bottom-right.
// Anchors (layer 1): FLOOR 1400 (front, h ≈ 560), pS(y) depth scale (pS(1400)=1, pS(1130)≈.74).
//   OFFICER [1530,1140] behind the counter (h 560*pS(1140) ≈ 420, upper body shows above the counter top y 975).
//   CITIZENS = three spots in a row facing the officer (draw them with flip so they look right, towards the counter):
//     [[640,1400],[930,1400],[1230,1400]] — Thomas (nearest the counter = index 2), Herr Vogel, Frau Becker.
//   OFFICER2 [2310,1140] = second officer at the office desk (stands behind it; deskFrontP hides the legs).
//   BENCH {x0,x1,seat,feet}; benchSeat(i) → [x,feetY,h] for i = 0..2 (draw the person standing at feetY with h, then benchFront(c)).
//   DOOR, WINDOW, CLOCK, LAMPS (neon tube centres), ENTRY [340,1200] = someone coming in through the door.
// Camera limits (layer canvas = exactly 2600×1500): fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z]; keep Z ≥ .9.
//   Wide: Z .9 fx 1300 fy 800–860. Counter two-shot: Z 1.35 fx 1250 fy 920. Officer close: Z 2.0 fx 1530 fy 860.
//   Bench: Z 1.5 fx 830 fy 880. Office desk: Z 1.5 fx 1930 fy 860 (right limit!).
import {registerLoc,pen,LW,LH,light} from '../../epMIL/kit'
import {skyNB,TODS,TOD} from './flatNB_sky'
export const FLOOR=1400, WALLBASE=1080, CEIL=220, VPX=1300, VPY=700
export const pS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const DOOR={x0:250,x1:490,top:560,base:1080}, WINDOW={x0:2050,x1:2400,y0:380,y1:770}, CLOCK={x:1290,y:330,r:56}
export const COUNTER={x0:1150,x1:1910,top:975,base:1260,glassTop:540}
export const BENCH={x0:600,x1:1060,seat:985,feet:1110}
export const benchSeat=(i:number)=>{const h=560*pS(BENCH.feet);return [BENCH.x0+80+i*150,BENCH.seat+.42*h,h]}
export const OFFICER=[1530,1140], OFFICER2=[2310,1140], ENTRY=[340,1200]
export const CITIZENS=[[640,1400],[930,1400],[1230,1400]]
export const OFFDESK={x0:1990,x1:2450,top:960,base:1160}
export const LAMPS=[[420,60],[1300,60],[2180,60]]
export const policeKind=(tod:TOD='day')=>'policeNB:'+tod
function build(c,j,P,tod:TOD){
 const {r,o,p,line,glow,txt,grad}=P;let s=23;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 if(j===0){skyNB(c,P,tod);return}
 if(j===1){
  // ceiling + neon tubes
  r(-20,-20,LW+40,CEIL+20,grad(0,0,0,CEIL,'#d6dadc','#e8ecee'),0)
  for(let x=0;x<LW;x+=200)line('#c4c8cc',3,x,0,x,CEIL-20)
  r(-20,CEIL-22,LW+40,26,'#f6f8fa',5)
  for(const [x,y] of LAMPS){r(x-200,y-10,400,34,'#f4fbff',5,12);r(x-180,y+18,360,8,'#cfe0ea',0)}
  // walls: pale grey-blue + police-blue dado band
  r(-20,CEIL+4,LW+40,WALLBASE-CEIL-4,grad(0,CEIL,0,WALLBASE,'#dfe6ea','#d2dbe2'),0)
  for(let y=CEIL+60;y<780;y+=80)line('#cbd4dc',2,-20,y,LW+20,y)
  r(-20,780,LW+40,300,'#2c4f86',0);line('#1c3460',8,-20,780,LW+20,780);r(-20,786,LW+40,14,'#3e66a6',0)
  for(let x=60;x<LW;x+=180)line('#25467a',3,x,804,x,1076)
  // floor: grey linoleum in perspective
  r(-20,WALLBASE,LW+40,LH-WALLBASE+20,grad(0,WALLBASE,0,LH,'#8e959c','#a4abb2','#b0b6bc'),0)
  const kk=(LH+40-VPY)/(WALLBASE-VPY)
  c.save();c.globalAlpha=.4;for(let x=-1400;x<=LW+1400;x+=160)line('#6e757c',3,x,WALLBASE,VPX+(x-VPX)*kk,LH+40)
  for(const y of [1105,1140,1190,1255,1340,1450])line('#6e757c',3,-20,y,LW+20,y);c.restore()
  c.save();c.globalAlpha=.16;for(const [x] of LAMPS)o(x,1260,300,46,'#f4fbff',0);c.restore()
  r(-20,WALLBASE-30,LW+40,32,'#1c3460',5)
  // --- entrance door (glass, steel frame) + POLIZEI plate
  const D=DOOR;c.save();c.globalCompositeOperation='destination-out';r(D.x0+26,D.top+26,D.x1-D.x0-52,D.base-D.top-60,'#000',0);c.restore()
  r(D.x0-24,D.top-24,D.x1-D.x0+48,D.base-D.top+24,'#9aa4ae',6);r(D.x0,D.top,D.x1-D.x0,D.base-D.top,'',0)
  c.save();c.beginPath();c.rect(D.x0+26,D.top+26,D.x1-D.x0-52,D.base-D.top-60);c.clip();c.globalAlpha=.22;p('#ffffff',0,D.x0+40,D.top+30,D.x0+120,D.top+30,D.x0+30,D.top+300,D.x0+20,D.top+200);c.restore()
  c.lineWidth=26;c.strokeStyle='#7a8692';c.strokeRect(D.x0+13,D.top+13,D.x1-D.x0-26,D.base-D.top-34);r(D.x0,D.top,D.x1-D.x0,D.base-D.top,'',6);r(D.x0+26,D.top+26,D.x1-D.x0-52,D.base-D.top-60,'',5)
  r(D.x0+40,D.top+300,D.x1-D.x0-80,22,'#c8d0d8',5,10)  // push bar
  r(D.x0+60,D.top+150,D.x1-D.x0-120,50,'#ffffffcc',4,6);txt('DRÜCKEN',(D.x0+D.x1)/2,D.top+176,22,'#2c4f86',0)
  r(D.x0-50,D.top-130,D.x1-D.x0+100,78,'#2c4f86',6,10);r(D.x0-40,D.top-122,D.x1-D.x0+80,62,'',3,8,'#ffffff');txt('POLIZEI',(D.x0+D.x1)/2,D.top-90,50,'#ffffff',0)
  r(D.x0-30,D.base-8,D.x1-D.x0+60,22,'#3a3a44',4,6)
  // --- notice board HINWEISE (above the bench)
  r(560,400,520,330,'#b8875a',6,8);r(576,416,488,298,'#d8b082',0);txt('HINWEISE',820,446,30,'#211424',0)
  const post=(x,y,w,h,rot,col,t1,t2)=>{c.save();c.translate(x,y);c.rotate(rot);r(-w/2,-h/2,w,h,'#fffaf0',4,3);r(-w/2,-h/2,w,h*.3,col,0);r(-w/2,-h/2,w,h,'',4,3);txt(t1,0,-h/2+h*.15,Math.min(24,w/7.5),'#fff',0);if(t2)txt(t2,0,h*.15,Math.min(20,w/8),'#211424',0,'800 ');for(let k=0;k<3;k++)line('#9aa0aa',3,-w*.35,h*.3+k*12,w*.35,h*.3+k*12);o(0,-h/2+6,6,6,'#e5302a',2);c.restore()}
  post(665,560,160,190,-.04,'#2c4f86','SICHER','WOHNEN');post(835,575,160,200,.03,'#c0262e','VORSICHT','Betrug');post(995,560,120,170,-.05,'#3e8a4a','FUND-','SACHEN');
  // wall clock (hands drawn by the scene: policeClock)
  const C=CLOCK;o(C.x,C.y,C.r+12,C.r+12,'#211424',5);o(C.x,C.y,C.r,C.r,'#fffaf0',4);for(let k=0;k<12;k++){const a=k/12*Math.PI*2;line('#211424',k%3?3:6,C.x+Math.cos(a)*(C.r-6),C.y+Math.sin(a)*(C.r-6),C.x+Math.cos(a)*(C.r-(k%3?14:22)),C.y+Math.sin(a)*(C.r-(k%3?14:22)))}
  // --- waiting bench: back rest against the wall + legs (seat + front in benchFront)
  const B=BENCH;r(B.x0,B.seat-170,B.x1-B.x0,30,'#a86a3a',5,8);r(B.x0,B.seat-122,B.x1-B.x0,30,'#a86a3a',5,8)
  for(const x of [B.x0+30,B.x1-30])line('#3a3a44',10,x,B.seat-180,x,B.seat)
  o((B.x0+B.x1)/2,B.feet,(B.x1-B.x0)/2+20,16,'#14142a33',0)
  // --- behind the counter: file shelves + sign
  const K=COUNTER;r(K.x0+20,380,K.x1-K.x0-40,90,'#2c4f86',6,10);txt('ANZEIGEN · AUSKUNFT',(K.x0+K.x1)/2,425,40,'#ffffff','#1c3460')
  r(K.x0+60,560,320,330,'#c8ccd0',6,4);for(let b=0;b<3;b++){line('#211424',6,K.x0+60,670+b*110,K.x0+380,670+b*110);for(let a=0;a<7;a++)r(K.x0+80+a*42,600+b*110,32,66,['#2c4f86','#c0262e','#e8a62a','#3e8a4a','#5a5a6a'][(a+b)%5],4,3)}
  r(K.x1-340,600,280,300,'#9aa4ae',6,6);for(let b=0;b<3;b++){r(K.x1-326,614+b*96,252,84,'#b8c0c8',4,4);r(K.x1-230,646+b*96,60,14,'#5a6370',3,6)}
  r(K.x0+440,590,300,200,'#fffaf0',5,6);r(K.x0+440,590,300,56,'#2c4f86',0);r(K.x0+440,590,300,200,'',5,6);txt('ÖFFNUNGSZEITEN',K.x0+590,618,22,'#fff',0)
  for(let k=0;k<4;k++){line('#5a6370',4,K.x0+470,672+k*30,K.x0+620,672+k*30);line('#5a6370',4,K.x0+650,672+k*30,K.x0+710,672+k*30)}
  txt('Mo–So · 0–24 Uhr',K.x0+590,770,20,'#2c4f86',0,'800 ')
  // --- office corner: window + filing cabinet + ficus + water dispenser
  const W=WINDOW;c.save();c.globalCompositeOperation='destination-out';r(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0,'#000',0);c.restore()
  r(W.x0-20,W.y0-20,W.x1-W.x0+40,W.y1-W.y0+40,'',14,6,'#f4f6f8');r(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0,'',5);line('#f4f6f8',12,(W.x0+W.x1)/2,W.y0,(W.x0+W.x1)/2,W.y1)
  // half-open venetian blind
  for(let y=W.y0+8;y<W.y0+150;y+=18)r(W.x0,y,W.x1-W.x0,12,'#e8ecf0',2);line('#9aa4ae',3,W.x0+60,W.y0,W.x0+60,W.y0+150);line('#9aa4ae',3,W.x1-60,W.y0,W.x1-60,W.y0+150)
  r(W.x0-40,W.y1+18,W.x1-W.x0+80,22,'#f4f6f8',5,4)
  r(2470,700,150,380,'#8a949e',6,6);for(let b=0;b<3;b++){r(2482,716+b*120,126,104,'#a4aeb8',4,4);r(2515,756+b*120,60,14,'#3a3a44',3,6)}
  r(1935,800,80,260,'#e8eef2',5,10);o(1975,760,36,50,'#9ad0ff',5);r(1953,880,14,24,'#5a9aff',3);r(1983,880,14,24,'#e5302a',3)
  // office desk back (chair + rear legs), the front is deskFrontP
  r(2230,880,160,160,'#2a2a36',6,20);r(2250,1040,120,20,'#3a3a44',4);line('#211424',8,2310,1060,2310,1110)
  c.save();c.globalAlpha=.25;r(-20,WALLBASE+2,LW+40,22,'#1a1a2a',0);c.restore()
 }
 if(j===2){c.save();c.filter='blur(3px)'
  line('#14121a',22,60,1700,60,1260);o(60,1250,34,34,'#c9a24a',6);line('#2c4f86',16,60,1280,-200,1360)
  r(2380,1280,320,60,'#2a2a36',8,18);r(2420,1330,30,300,'#3a3a44',6);r(2620,1330,30,300,'#3a3a44',6)
  c.restore()}
}
for(const tod of TODS)registerLoc(policeKind(tod),(c,j,P)=>build(c,j,P,tod))
// counter front + glass partition (mid coords, AFTER the officer). t = time (soft moving reflection).
export function counterFront(c,t=0){const P=pen(c),{r,o,p,line,txt,glow}=P,K=COUNTER
 // glass partition with reflections + speaking hole + paper slot
 c.save();c.globalAlpha=.16;r(K.x0+10,K.glassTop,K.x1-K.x0-20,K.top-K.glassTop,'#cfe8ff',0);c.restore()
 c.save();c.beginPath();c.rect(K.x0+10,K.glassTop,K.x1-K.x0-20,K.top-K.glassTop);c.clip();c.globalAlpha=.28
 const sh=((t*40)%900);for(const x0 of [K.x0+120+sh*.2,K.x0+520+sh*.2])p('#ffffff',0,x0,K.glassTop,x0+90,K.glassTop,x0-60,K.top,x0-150,K.top);c.restore()
 for(const x of [K.x0+10,(K.x0+K.x1)/2,K.x1-10])r(x-10,K.glassTop-10,20,K.top-K.glassTop+10,'#9aa4ae',5,4)
 r(K.x0,K.glassTop-24,K.x1-K.x0,24,'#9aa4ae',5,6)
 for(const cx of [(K.x0*3+K.x1)/4,(K.x0+K.x1*3)/4]){o(cx,K.top-150,46,46,'#ffffff18',4);for(let a=0;a<3;a++)for(let b=0;b<3;b++)o(cx-24+a*24,K.top-174+b*24,4,4,'#5a6370',0)
  r(cx-90,K.top-26,180,20,'#3a3a44',4,6)}
 // counter top + front panel
 r(K.x0-30,K.top,K.x1-K.x0+60,34,'#b07a48',6,6);r(K.x0-30,K.top,K.x1-K.x0+60,10,'#c8925a',0)
 r(K.x0-10,K.top+34,K.x1-K.x0+20,K.base-K.top-34,'#2c4f86',6);r(K.x0-10,K.top+34,K.x1-K.x0+20,16,'#3e66a6',0)
 for(let x=K.x0+30;x<K.x1-40;x+=200)r(x,K.top+80,170,K.base-K.top-120,'#25467a',4,8)
 o((K.x0+K.x1)/2,K.base+6,(K.x1-K.x0)/2+60,16,'#14142a44',0)
 // things on the counter: form tray, bell, pen
 r(K.x0+40,K.top-36,170,36,'#e8ecf0',4,4);for(let k=0;k<3;k++)r(K.x0+52,K.top-30+k*8,146,6,'#fffaf0',0);r(K.x0+40,K.top-36,170,36,'',4,4)
 o(K.x1-110,K.top-14,34,16,'#c9a24a',4);o(K.x1-110,K.top-30,24,20,'#e0c06a',4);o(K.x1-110,K.top-52,6,6,'#211424',0)
 r(K.x1-300,K.top-20,120,20,'#fffaf0',3,3);line('#2c4f86',5,K.x1-280,K.top-26,K.x1-200,K.top-40)}
// bench seat + front (mid coords, AFTER seated characters)
export function benchFront(c){const {r,line,o}=pen(c),B=BENCH
 r(B.x0-14,B.seat-14,B.x1-B.x0+28,30,'#c07a44',5,8);r(B.x0-14,B.seat-14,B.x1-B.x0+28,8,'#d8945a',0)
 r(B.x0,B.seat+16,B.x1-B.x0,22,'#a86a3a',5,4)
 for(const x of [B.x0+30,B.x1-30]){line('#211424',14,x,B.seat+38,x-10,B.feet);line('#5a6370',8,x,B.seat+38,x-10,B.feet)}}
// office desk front (mid coords, AFTER OFFICER2): desk + computer monitor (screen flickers softly with t) + papers + lamp
export function deskFrontP(c,t=0){const {r,o,p,line,txt,glow}=pen(c),D=OFFDESK
 r(D.x0+40,D.top-200,220,150,'#1c1c26',6,10);r(D.x0+54,D.top-186,192,118,'#3a6aaa',0);for(let k=0;k<4;k++)r(D.x0+70,D.top-170+k*24,90+((k*37+Math.floor(t*2))%80),10,'#9ac4ff',0)
 r(D.x0+130,D.top-50,40,50,'#1c1c26',5);r(D.x0+100,D.top-10,100,12,'#1c1c26',4)
 r(D.x0+30,D.top-22,170,18,'#e8ecf0',4,4);for(let k=0;k<3;k++)r(D.x0+214+k*3,D.top-10-k*7,70,10,'#fffaf0',3,2)
 r(D.x0-20,D.top,D.x1-D.x0+40,30,'#c8c0b0',6,6);r(D.x0,D.top+30,D.x1-D.x0,D.base-D.top-30,'#e0dad0',6);r(D.x0+30,D.top+60,170,D.base-D.top-90,'#d0c8bc',5,6)
 for(let k=0;k<3;k++)line('#211424',4,D.x0+80,D.top+100+k*30,D.x0+150,D.top+100+k*30)
 r(D.x1-90,D.top-50,60,50,'#e8a62a',4,6);line('#211424',4,D.x1-76,D.top-50,D.x1-70,D.top-80);line('#211424',4,D.x1-50,D.top-50,D.x1-40,D.top-74)
 o((D.x0+D.x1)/2,D.base+4,(D.x1-D.x0)/2+30,14,'#14142a33',0)}
// clock hands (mid coords)
export function policeClock(c,h,m){const {x:X,y:Y,r:R}=CLOCK;c.save();c.lineCap='round';c.strokeStyle='#211424'
 const ha=((h%12)+m/60)/12*Math.PI*2-Math.PI/2,ma=m/60*Math.PI*2-Math.PI/2
 c.lineWidth=R*.12;c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(ha)*R*.5,Y+Math.sin(ha)*R*.5);c.stroke()
 c.lineWidth=R*.08;c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(ma)*R*.8,Y+Math.sin(ma)*R*.8);c.stroke();c.restore()}
// neon light pass (mid coords): a = strength (flicker allowed), day = daylight from door/window
export function policeLights(c,a=1,day=0){for(const [x,y] of LAMPS){light(c,x,y+20,560,'#eaf6ff',.32*a);light(c,x,y+20,160,'#ffffff',.5*a)}
 light(c,(DOOR.x0+DOOR.x1)/2,1000,520,'#fff0c8',.25*day);light(c,(WINDOW.x0+WINDOW.x1)/2,WINDOW.y1+120,600,'#fff4d8',.3*day)
 light(c,OFFDESK.x0+150,OFFDESK.top-130,220,'#9ac4ff',.25)}
