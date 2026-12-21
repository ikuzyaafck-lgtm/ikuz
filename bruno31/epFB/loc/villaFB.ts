// villaFB — the STAR'S LUXURY VILLA (Fußball: Bruno wakes up as the star, 312 missed calls, «TRAINING 9:00», the ball bounces into
// his face). Huge modern living room, warm luxury palette (travertine, walnut, oak slat ceiling, gold accents).
// Kinds: villaKind(tod) = 'villaFB:'+tod, tod 'day' | 'evening' | 'night' (only the view through the glass wall changes: garden, pool,
// palms, city skyline far away — day blue sky / evening dusk / night: lit pool, stars, lit city). Grade: day lookBg 'test'/'gold',
// evening 'evening', night 'inside' (the room light is baked warm; the dark outside comes from the far layer) + villaLights(c,tod,a,t)
// inside v.mid AFTER lookBg/characters (recessed spots, arc lamp, cabinet backlight, TV glow, pool shimmer at night).
//  layer 0: outside — sky per tod, city skyline on the horizon, hedge + palms, the POOL (lit cyan at night), sun loungers, terrace.
//  layer 1: oak slat ceiling with recessed spots; travertine back wall; LEFT: walnut TROPHY CABINET (x 40–560, backlit glass shelves:
//           golden cups, the GOLDEN BALL on a stand, medals, «MEISTER» plate), framed JERSEY #9 (x 600–830) + framed GOLD DISCS
//           below it; CENTRE: floor-to-ceiling GLASS WALL (x 880–1940) with slim black frames + sheer curtains at both sides;
//           the big white SOFA in front of it (x 880–1720, back baked — seated people: see SIT/sofaFront); designer ARC LAMP
//           (gold shade over the sofa) + marble side table with a phone; RIGHT: giant TV (x 2010–2570, y 400–720, dark screen —
//           draw your own picture into TV), walnut lowboard + soundbar, gold vase, olive tree; polished stone floor, cream rug, a BALL
//           on the floor (x 2290).
//  layer 2: blurred monstera leaves bottom-left + blurred glass vase / sofa corner bottom-right.
// Anchors (layer 1): FLOOR 1400 (front, h ≈ 560), vlS(y) depth scale (vlS(1130) ≈ .74, vlS(1400) = 1) → h = 560*vlS(y).
//   SOFA {x0,x1,back,seat,base}; SIT(x) → [x,feetY,h]: draw the person standing at feetY with h inside sofaClip(c), then sofaFront(c,x0,x1)
//   (the cushion front + armrests hide the legs). WAKE = [1300,…] centre seat (Bruno wakes up here).
//   TV {x0,x1,y0,y1} (screen rect, draw into it in v.mid), TROPHIES {x0,x1,y0,y1} + GOLDBALL [x,y], JERSEY {x0,x1,y0,y1}, GLASS {x0,x1,y0,y1},
//   LAMP (arc lamp shade centre), PHONE [x,y] (phone on the side table), BALLSPOT [x,y] (floor ball, baked) — use ball() from ../fit for
//   a moving ball. STAND = good standing spots [[x,y]…] (front, h 560*vlS(y)).
//   phoneCalls(c,x,y,s,t,n) = close-up prop: phone screen «312 · Verpasste Anrufe · TRAINING 9:00» (screen space or mid; s 1 ≈ 420 px tall).
// Camera limits (layer canvas 2600×1500, layers drawn −300..LW+300): fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z]; keep Z ≥ .9.
//   Wide (whole room): Z .9 fx 1300 fy 760–820 (760 shows the oak ceiling). Sofa medium: Z 1.35 fx 1300 fy 900–950. Close on the sofa face: Z 2.2 fx WAKE fy 860.
//   Trophies + jersey + person full body: Z 1.15 fx 900 fy 760 (person at y 1260). TV corner: Z 1.4 fx 2000 fy 800 (right limit 1860 at Z 1.4 → use fx 1860).
import {registerLoc,pen,LW,LH,light} from '../../epMIL/kit'
export type TOD='day'|'evening'|'night'
export const TODS:TOD[]=['day','evening','night']
export const villaKind=(tod:TOD='day')=>'villaFB:'+tod
export const FLOOR=1400, WALLBASE=1080, CEIL=170, VPX=1300, VPY=700
export const vlS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const GLASS={x0:880,x1:1940,y0:200,y1:1060}
export const SOFA={x0:880,x1:1720,back:930,seat:1070,base:1185}
export const SIT=(x:number)=>{const h=560*vlS(SOFA.base);return [x,SOFA.base-4,h]}
export const WAKE=[1300,SOFA.base-4]
export const TV={x0:2010,x1:2570,y0:400,y1:720}, TROPHIES={x0:40,x1:560,y0:300,y1:1060}, GOLDBALL=[300,372]
export const JERSEY={x0:600,x1:830,y0:330,y1:640}, LAMP=[1150,640], PHONE=[790,1088], BALLSPOT=[2290,1372]
export const STAND=[[700,1400],[1300,1420],[1900,1400],[2300,1300]]
export const SPOTS=[[300,120],[760,120],[1300,120],[1840,120],[2300,120]]
const INK='#211424'
function outside(c,P,tod:TOD){
 const {r,o,p,line,glow,grad}=P;let s=31;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 const N=tod==='night',E=tod==='evening'
 r(-320,-320,LW+640,LH+640,N?grad(0,0,0,900,'#070c26','#13204e','#2c3566'):E?grad(0,0,0,900,'#2c2c6a','#8a4a8a','#f08a7a','#ffc27a'):grad(0,0,0,900,'#3f8fe0','#79bdf2','#cfeafc'),0)
 if(N){for(let k=0;k<110;k++)o(rnd()*LW,rnd()*620,1.5+rnd()*2.5,1.5+rnd()*2.5,'#fff6d8',0);glow(2000,250,260,'#dfe6ff55');o(2000,250,56,56,'#f6f0d6',4)}
 else if(E){glow(1400,760,700,'#ffcf8aaa');o(1400,770,90,90,'#ffe6b0',0)}
 else{glow(420,170,380,'#fff6c8aa');for(const [x,y,w] of [[640,260,220],[1500,170,260],[2200,320,190]] as any){o(x,y,w,40,'#ffffffdd',0);o(x-w*.35,y-26,w*.5,36,'#ffffffee',0);o(x+w*.3,y-18,w*.4,30,'#ffffffee',0)}}
 // distant hills + city skyline on the horizon
 c.beginPath();c.moveTo(-320,780);for(let x=-320;x<=LW+320;x+=80)c.lineTo(x,730-40*Math.sin(x/260)-20*Math.sin(x/97));c.lineTo(LW+320,900);c.lineTo(-320,900);c.closePath();c.fillStyle=N?'#18224a':E?'#7a4a7a':'#9cc0d8';c.fill()
 let x=-300;while(x<LW+300){const w=50+rnd()*90,h=60+rnd()*190;r(x,790-h,w,h+40,N?'#1c2652':E?'#6a3f6e':'#a8c4da',0)
  if(N)for(let a=8;a<w-8;a+=16)for(let b=790-h+10;b<790;b+=20)if(rnd()<.45)r(x+a,b,7,9,rnd()<.5?'#ffd77a':'#ffeab0',0)
  x+=w+6+rnd()*30}
 if(N)glow(1300,800,900,'#ffb45a22')
 // garden: lawn, hedge, palms
 r(-320,800,LW+640,700,N?'#10301e':E?'#4e6a3a':'#5fae4a',0)
 for(let x=-320;x<LW+320;x+=70)o(x,830,60,46,N?'#0c2818':E?'#3e5a30':'#3f8f3a',0)
 r(-320,830,LW+640,40,N?'#0c2818':E?'#3e5a30':'#3f8f3a',0)
 const palm=(px,base,h)=>{c.save();c.lineCap='round';c.strokeStyle=N?'#2a2030':'#8a6a4a';c.lineWidth=26;c.beginPath();c.moveTo(px,base);c.quadraticCurveTo(px+40,base-h*.5,px+20,base-h);c.stroke()
  for(let k=0;k<7;k++){const a=-Math.PI+k*Math.PI/6;c.beginPath();c.moveTo(px+20,base-h);c.quadraticCurveTo(px+20+Math.cos(a)*160,base-h-90+Math.sin(a)*40,px+20+Math.cos(a)*240,base-h+30);c.lineWidth=22;c.strokeStyle=N?'#0e2a1c':E?'#3e6a3a':'#2f8a3a';c.stroke()}c.restore()}
 palm(560,880,520);palm(2160,880,580);palm(2560,880,460);palm(160,880,430)
 // terrace + pool (perspective)
 r(-320,900,LW+640,600,N?'#3a3a4e':E?'#c8a888':'#efe2cc',0)
 for(let y=930;y<1500;y+=60)line(N?'#2c2c3e':'#d8c8b0',3,-320,y,LW+320,y)
 const pl=[640,935,1960,935,2100,1080,500,1080]
 c.beginPath();c.moveTo(pl[0],pl[1]);for(let i=2;i<8;i+=2)c.lineTo(pl[i],pl[i+1]);c.closePath()
 c.fillStyle=N?grad(0,935,0,1080,'#2ef0ff','#18b8e8','#0a7ac8'):grad(0,935,0,1080,'#7ae6f4','#33c0e6','#1a92d0');c.fill();c.lineWidth=14;c.strokeStyle=N?'#d8dce8':'#ffffff';c.stroke()
 c.save();c.clip();c.globalAlpha=N?.6:.45;for(let k=0;k<14;k++){const yy=950+k*10;c.beginPath();for(let xx=500;xx<2100;xx+=40)c.lineTo(xx,yy+5*Math.sin(xx/37+k));c.lineWidth=3;c.strokeStyle='#ffffff';c.stroke()}c.restore()
 if(N){glow(1300,1010,700,'#3af0ff55');glow(900,1020,200,'#bffcff88');glow(1700,1020,200,'#bffcff88')}
 // sun loungers
 for(const lx of [260,2280]){p('#f4f0e6',5,lx-110,1010,lx+90,1010,lx+120,960,lx+90,1030,lx-110,1030);line(INK,5,lx-100,1030,lx-100,1060);line(INK,5,lx+80,1030,lx+80,1060)}
 // umbrella
 line('#d8d0c0',8,2380,1000,2380,840);p(N?'#8a8a9a':'#f4f0e6',5,2240,860,2520,860,2380,800)
}
function build(c,j,P,tod:TOD){
 const {r,o,p,line,glow,txt,grad}=P,N=tod==='night'
 if(j===0){outside(c,P,tod);return}
 if(j===1){
  // --- oak slat ceiling + recessed spots
  r(-320,-320,LW+640,CEIL+320,grad(0,-320,0,CEIL,'#7a4e2a','#a8743f','#b8844c'),0)
  for(let x=-320;x<LW+320;x+=36)line('#8a5a30',4,x,-320,x,CEIL-12)
  r(-320,CEIL-14,LW+640,18,'#f4ecde',4)
  for(const [x,y] of SPOTS){o(x,y,30,10,'#fff6d8',4);glow(x,y+20,120,'#fff0c088')}
  // --- travertine back wall (big stone panels)
  r(-320,CEIL+4,LW+640,WALLBASE-CEIL-4,grad(0,CEIL,0,WALLBASE,'#f2e6d0','#e8d8bc','#dccaa8'),0)
  for(let y=CEIL+150;y<WALLBASE;y+=225)line('#cdb894',3,-320,y,LW+320,y)
  for(let x=-200,k=0;x<LW+320;x+=340,k++)for(let y=CEIL+4,b=0;y<WALLBASE;y+=225,b++)line('#cdb894',3,x+(b%2)*170,y,x+(b%2)*170,Math.min(WALLBASE,y+225))
  c.save();c.globalAlpha=.25;for(let k=0;k<26;k++){const xx=(k*397)%LW,yy=CEIL+40+(k*211)%800;line('#c4ad86',2,xx,yy,xx+60+(k%3)*30,yy+4)}c.restore()
  // wall washer light streaks
  c.save();c.globalAlpha=.35;for(const [x] of SPOTS){if(x>GLASS.x0-60&&x<GLASS.x1+60)continue;const g=c.createRadialGradient(x,CEIL,10,x,CEIL+260,380);g.addColorStop(0,'#fff6e0');g.addColorStop(1,'#fff6e000');c.fillStyle=g;c.beginPath();c.moveTo(x-30,CEIL);c.lineTo(x+30,CEIL);c.lineTo(x+200,CEIL+520);c.lineTo(x-200,CEIL+520);c.closePath();c.fill()}c.restore()
  // --- GLASS WALL (cut out → far layer visible)
  const G=GLASS;c.save();c.globalCompositeOperation='destination-out';r(G.x0,G.y0,G.x1-G.x0,G.y1-G.y0,'#000',0);c.restore()
  c.save();c.beginPath();c.rect(G.x0,G.y0,G.x1-G.x0,G.y1-G.y0);c.clip();c.globalAlpha=N?.10:.16
  for(const x0 of [G.x0+80,G.x0+420,G.x0+800])p('#ffffff',0,x0,G.y0,x0+120,G.y0,x0-140,G.y1,x0-260,G.y1);c.restore()
  r(G.x0-14,G.y0-14,G.x1-G.x0+28,G.y1-G.y0+28,'',16,0,'#1c1c22');r(G.x0-22,G.y0-22,G.x1-G.x0+44,G.y1-G.y0+44,'',4)
  for(let k=1;k<4;k++){const x=G.x0+(G.x1-G.x0)*k/4;r(x-7,G.y0,14,G.y1-G.y0,'#1c1c22',3)}
  r(G.x0-30,G.y1,G.x1-G.x0+60,24,'#2a2a30',4)
  // sheer curtains bunched at both sides
  for(const cx of [G.x0-10,G.x1+10]){c.save();c.globalAlpha=.9;for(let k=0;k<5;k++){const xx=cx-60+k*30;c.beginPath();c.moveTo(xx,G.y0-40);c.quadraticCurveTo(xx+(k%2?16:-16),(G.y0+G.y1)/2,xx,G.y1+30);c.lineTo(xx+34,G.y1+30);c.quadraticCurveTo(xx+34+(k%2?-12:12),(G.y0+G.y1)/2,xx+34,G.y0-40);c.closePath();c.fillStyle=k%2?'#f6efe2':'#ece2d0';c.fill()}c.restore()
   r(cx-64,G.y0-40,156,G.y1-G.y0+70,'',4)}
  r(G.x0-120,G.y0-56,G.x1-G.x0+240,18,'#c9a24a',4,8)
  // --- TROPHY CABINET (walnut, backlit glass shelves)
  const T=TROPHIES;r(T.x0,T.y0,T.x1-T.x0,T.y1-T.y0,'#5a3620',7,8);r(T.x0+24,T.y0+24,T.x1-T.x0-48,T.y1-T.y0-150,grad(0,T.y0,0,T.y1,'#fff4d8','#f4dca6'),5,4)
  glow((T.x0+T.x1)/2,T.y0+300,360,'#fff6d0aa')
  const shelf=(y)=>{r(T.x0+24,y,T.x1-T.x0-48,12,'#e8f4ff',3);line('#ffffffaa',3,T.x0+30,y+3,T.x1-30,y+3)}
  shelf(470);shelf(680);shelf(900)
  const cup=(x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s)
   r(-36,-24,72,24,'#3a2a20',4,4);r(-12,-70,24,48,'#e0b23a',4,3)
   c.beginPath();c.moveTo(-56,-170);c.lineTo(56,-170);c.quadraticCurveTo(54,-80,0,-70);c.quadraticCurveTo(-54,-80,-56,-170);c.closePath();c.fillStyle='#f2c84a';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
   for(const sd of [-1,1]){c.beginPath();c.arc(sd*62,-136,22,sd<0?Math.PI*.5:-Math.PI*.5,sd<0?Math.PI*1.5:Math.PI*.5,sd<0?false:true);c.lineWidth=9;c.strokeStyle=INK;c.stroke();c.lineWidth=5;c.strokeStyle='#f2c84a';c.stroke()}
   line('#fff6c8',6,-32,-156,-24,-98);c.restore()}
  cup(140,468,.9);cup(450,468,.75)
  // golden ball on a stand (centre top shelf)
  r(GOLDBALL[0]-40,446,80,24,'#3a2a20',4,4);r(GOLDBALL[0]-14,420,28,28,'#c9a24a',4)
  o(GOLDBALL[0],GOLDBALL[1],46,46,'#f4c84a',6);c.save();c.globalAlpha=.5;for(const a of [-.6,0,.6]){c.beginPath();c.ellipse(GOLDBALL[0],GOLDBALL[1],46*Math.abs(Math.cos(a*1.5))+4,46,0,0,7);c.lineWidth=4;c.strokeStyle='#a87a1a';c.stroke()}c.restore()
  o(GOLDBALL[0]-20,GOLDBALL[1]-22,14,10,'#fff6c8',0);glow(GOLDBALL[0],GOLDBALL[1],140,'#ffe08a88')
  // medals on ribbons (2nd shelf)
  for(let k=0;k<4;k++){const mx=110+k*110;p(k%2?'#1f56c8':'#e3262f',4,mx-18,500,mx+18,500,mx+8,600,mx-8,600);o(mx,622,30,30,k===3?'#c8ccd4':'#f2c84a',5);o(mx,622,16,16,'',3,0,'#a87a1a')}
  cup(160,890,.6);cup(300,890,.85);cup(440,890,.6)
  r(200,640,200,34,'#3a2a20',4,4);txt('MEISTER',300,657,22,'#f2c84a',0)
  // lower cabinet doors
  r(T.x0+24,T.y1-120,(T.x1-T.x0-48)/2-6,100,'#6a4226',5,4);r((T.x0+T.x1)/2+6,T.y1-120,(T.x1-T.x0-48)/2-6,100,'#6a4226',5,4)
  r((T.x0+T.x1)/2-30,T.y1-80,16,40,'#c9a24a',3,4);r((T.x0+T.x1)/2+14,T.y1-80,16,40,'#c9a24a',3,4)
  // left beyond the cabinet: a tall plant
  r(-200,960,150,120,'#3a3a40',6,10);for(let k=0;k<9;k++){const a=-2.6+k*.3;c.beginPath();c.moveTo(-125,960);c.quadraticCurveTo(-125+Math.cos(a)*120,960+Math.sin(a)*260,-125+Math.cos(a)*240,960+Math.sin(a)*420);c.lineWidth=26;c.strokeStyle=k%2?'#2f7a3a':'#3f9a46';c.stroke()}
  // --- framed jersey #9 + gold discs
  const J=JERSEY;r(J.x0,J.y0,J.x1-J.x0,J.y1-J.y0,'#1c1c22',7,4);r(J.x0+16,J.y0+16,J.x1-J.x0-32,J.y1-J.y0-32,'#1f3a7a',0)
  {const cx=(J.x0+J.x1)/2,jy=J.y0+50;c.beginPath();c.moveTo(cx-60,jy);c.quadraticCurveTo(cx,jy+22,cx+60,jy);c.lineTo(cx+96,jy+24);c.lineTo(cx+84,jy+90);c.lineTo(cx+60,jy+82);c.lineTo(cx+62,jy+226);c.lineTo(cx-62,jy+226);c.lineTo(cx-60,jy+82);c.lineTo(cx-84,jy+90);c.lineTo(cx-96,jy+24);c.closePath();c.fillStyle='#f6f8fc';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
   p('#1f56c8',3,cx+60,jy,cx+96,jy+24,cx+84,jy+90,cx+60,jy+82);p('#1f56c8',3,cx-60,jy,cx-96,jy+24,cx-84,jy+90,cx-60,jy+82)
   txt('9',cx,jy+130,100,'#1f56c8',INK);txt('BRUNO',cx,jy+56,24,'#1f56c8',0)}
  glow((J.x0+J.x1)/2,J.y0-20,160,'#fff6d066')
  for(let k=0;k<2;k++){const fx=J.x0+8+k*116,fy=700;r(fx,fy,104,140,'#1c1c22',5,3);r(fx+10,fy+10,84,120,'#2a2a36',0);o(fx+52,fy+60,36,36,'#f2c84a',4);o(fx+52,fy+60,10,10,'#2a2a36',3);r(fx+18,fy+106,68,12,'#c9a24a',0)}
  // --- giant TV + lowboard (right)
  const V=TV;r(V.x0-14,V.y0-14,V.x1-V.x0+28,V.y1-V.y0+28,'#0c0c10',6,8);r(V.x0,V.y0,V.x1-V.x0,V.y1-V.y0,grad(V.x0,V.y0,V.x1,V.y1,'#1a2030','#0c1018','#1a2030'),0)
  c.save();c.globalAlpha=.12;p('#ffffff',0,V.x0+40,V.y0,V.x0+200,V.y0,V.x0+60,V.y1,V.x0-100,V.y1);c.restore()
  r(1990,900,600,110,'#6a4226',6,6);r(1990,900,600,16,'#8a5a34',0);for(const x of [2140,2290,2440])line('#4a2e1a',4,x,920,x,1004);r(2010,1010,20,40,'#2a2a30',4);r(2550,1010,20,40,'#2a2a30',4)
  r(2120,852,320,32,'#1c1c22',4,10);for(let k=0;k<14;k++)o(2140+k*21,868,4,4,'#3a3a44',0)
  // gold vase + olive tree right
  c.beginPath();c.moveTo(2030,900);c.quadraticCurveTo(1990,820,2040,770);c.lineTo(2066,770);c.quadraticCurveTo(2110,820,2076,900);c.closePath();c.fillStyle='#e0b23a';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
  for(let k=0;k<5;k++)line('#3a2a20',4,2053,770,2010+k*22,690+(k%2)*20)
  r(2640,950,190,130,'#e8e2d6',6,12);line('#6a4a2a',18,2735,950,2720,620);for(let k=0;k<22;k++){const a=k*.83;o(2720+Math.cos(a)*(80+k*4),620+Math.sin(a)*90-60,34,16,k%2?'#7a9a5a':'#5a7a44',3,a)}
  // --- floor: polished light stone with reflections
  r(-320,WALLBASE,LW+640,LH-WALLBASE+320,grad(0,WALLBASE,0,LH,'#e6dac4','#efe5d2','#f6efe2'),0)
  const kk=(LH+40-VPY)/(WALLBASE-VPY)
  c.save();c.globalAlpha=.5;for(let x=-1900;x<=LW+1900;x+=320)line('#cdbfa6',3,x,WALLBASE,VPX+(x-VPX)*kk,LH+40)
  for(const y of [1125,1190,1280,1400])line('#cdbfa6',3,-320,y,LW+320,y);c.restore()
  c.save();c.globalAlpha=N?.22:.32;r(GLASS.x0+40,WALLBASE+4,GLASS.x1-GLASS.x0-80,240,grad(0,WALLBASE,0,WALLBASE+240,N?'#6ac8ff':'#ffffff','#ffffff00'),0);c.restore()
  r(-320,WALLBASE-22,LW+640,24,'#c8b48e',4)
  c.save();c.globalAlpha=.22;r(-320,WALLBASE+2,LW+640,18,'#5a4030',0);c.restore()
  // cream rug
  p('#f4ecdc',5,640,1140,1960,1140,2160,1340,440,1340);c.save();c.globalAlpha=.5;line('#e2d4b8',4,560,1240,2060,1240);c.restore()
  // --- ARC LAMP (base left of the sofa, arc over it, gold shade at LAMP)
  o(720,1176,70,16,'#2a2a30',5);r(700,1120,40,56,'#2a2a30',5,6)
  c.beginPath();c.moveTo(720,1120);c.quadraticCurveTo(760,420,LAMP[0]-20,LAMP[1]-60);c.lineWidth=14;c.strokeStyle=INK;c.stroke();c.lineWidth=7;c.strokeStyle='#c9a24a';c.stroke()
  c.beginPath();c.moveTo(LAMP[0]-110,LAMP[1]+40);c.quadraticCurveTo(LAMP[0],LAMP[1]-120,LAMP[0]+110,LAMP[1]+40);c.closePath();c.fillStyle='#e8b83a';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
  o(LAMP[0],LAMP[1]+40,110,16,'#fff4c8',5)
  // --- marble side table + phone (left of the sofa)
  o(790,1100,84,20,'#f4f0ea',5);r(780,1110,20,70,'#c9a24a',4);o(790,1182,46,10,'#c9a24a',4)
  r(PHONE[0]-34,PHONE[1]-8,68,12,'#14141c',4,4)
  // --- the SOFA (back + seat area; front cushions + arms are re-drawn by sofaFront over seated people)
  const S=SOFA
  c.save();c.globalAlpha=.25;o((S.x0+S.x1)/2,S.base+8,(S.x1-S.x0)/2+90,26,'#3a2a20',0);c.restore()
  r(S.x0-30,S.back,S.x1-S.x0+60,S.seat-S.back+20,'#f2efe8',6,34)
  for(let k=0;k<3;k++){const cx=S.x0+(S.x1-S.x0)*(k+.5)/3;r(cx-(S.x1-S.x0)/6+10,S.back+20,(S.x1-S.x0)/3-20,S.seat-S.back-10,'#fbfaf6',5,28)}
  // pillows
  const pil=(x,y,col,rot)=>{c.save();c.translate(x,y);c.rotate(rot);r(-62,-56,124,112,col,5,26);c.restore()}
  pil(S.x0+70,S.seat-50,'#e8b83a',-.12);pil(S.x1-70,S.seat-50,'#1f3a7a',.12);pil(S.x1-170,S.seat-40,'#f4ecdc',.08)
  sofaFront(c,S.x0,S.x1)
  // floor ball (baked decor)
  o(BALLSPOT[0],BALLSPOT[1]+6,60,12,'#3a2a2044',0)
  ballBaked(c,BALLSPOT[0],BALLSPOT[1]-46,46)
 }
 if(j===2){c.save();c.filter='blur(4px)'
  for(let k=0;k<6;k++){const a=-1.6+k*.32;c.save();c.translate(-80,1700);c.rotate(a);c.beginPath();c.ellipse(0,-330,90,200,0,0,7);c.fillStyle=k%2?'#2c6a34':'#357a3c';c.fill();c.restore()}
  c.beginPath();c.moveTo(2540,1700);c.quadraticCurveTo(2500,1380,2580,1300);c.lineTo(2680,1300);c.quadraticCurveTo(2760,1380,2720,1700);c.closePath();c.fillStyle='#bfe0e8aa';c.fill();c.lineWidth=8;c.strokeStyle='#211424';c.stroke()
  c.restore()}
}
function ballBaked(c,x,y,R){c.save();c.lineJoin='round';c.beginPath();c.arc(x,y,R,0,7);c.fillStyle='#ffffff';c.fill();c.save();c.clip();c.fillStyle='#22202a'
 const pent=(px,py,q)=>{c.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+i*2*Math.PI/5;c.lineTo(px+q*Math.cos(a),py+q*Math.sin(a))}c.closePath();c.fill()}
 pent(x,y,R*.36);for(let i=0;i<5;i++){const a=-Math.PI/2+i*2*Math.PI/5+Math.PI/5;pent(x+Math.cos(a)*R*.95,y+Math.sin(a)*R*.95,R*.3)}
 c.fillStyle='rgba(40,30,60,.18)';c.beginPath();c.arc(x+R*.3,y+R*.35,R,0,7);c.fill();c.restore();c.beginPath();c.arc(x,y,R,0,7);c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.restore()}
for(const tod of TODS)registerLoc(villaKind(tod),(c,j,P)=>build(c,j,P,tod))
// clip for a seated person on the sofa (mid coords): call c.save();sofaClip(c);<draw person at SIT(x)>;c.restore();sofaFront(c)
export function sofaClip(c){c.beginPath();c.rect(-400,-400,LW+800,SOFA.seat+34+400);c.clip()}
// sofa seat cushions front + armrests (mid coords, AFTER seated people); cushions/arms only inside x0..x1, the base front always full
export function sofaFront(c,x0=SOFA.x0,x1=SOFA.x1){const {r}=pen(c),S=SOFA
 const n=3,w=(S.x1-S.x0)/n
 for(let k=0;k<n;k++){const a=S.x0+k*w,b=a+w;if(b<x0-1||a>x1+1)continue;r(a+4,S.seat,w-8,62,'#fbfaf6',5,22)}
 r(S.x0-10,S.seat+56,S.x1-S.x0+20,S.base-S.seat-66,'#e8e4da',5,14)
 for(const ax of [S.x0-66,S.x1-10]){if(ax+76<x0-60||ax>x1+60)continue;r(ax,S.back+60,76,S.base-S.back-60,'#f4f1ea',6,30);r(ax+10,S.back+70,56,26,'#ffffff',0,12)}
 r(S.x0-40,S.base-12,14,16,'#c9a24a',3);r(S.x1+26,S.base-12,14,16,'#c9a24a',3)}
// light pass (mid coords): a = strength; night adds pool shimmer on the glass + TV glow
export function villaLights(c,tod:TOD='day',a=1,t=0){const N=tod==='night',E=tod==='evening',k=N?1:E?.7:.35
 for(const [x,y] of SPOTS)if(x<GLASS.x0-100||x>GLASS.x1+100)light(c,x,y+40,280,'#fff0c8',.35*a*k)
 light(c,LAMP[0],LAMP[1]+80,520,'#ffd890',.45*a*(N?1:E?.8:.3))
 light(c,(TROPHIES.x0+TROPHIES.x1)/2,600,420,'#fff0c0',.28*a*(N?1:.6))
 light(c,GOLDBALL[0],GOLDBALL[1],150,'#ffe08a',.4*a)
 if(N){light(c,(TV.x0+TV.x1)/2,(TV.y0+TV.y1)/2,520,'#7ab0ff',.18*a);for(let i=0;i<3;i++)light(c,1050+i*380+60*Math.sin(t*1.3+i*2),900+30*Math.sin(t*.9+i),240,'#4af0ff',.10*a)}
 else light(c,(GLASS.x0+GLASS.x1)/2,1200,900,E?'#ffc890':'#fff8e8',.22*a)}
// phone close-up prop: lock screen with the missed calls + training reminder. (x,y) = phone centre, s 1 ≈ 420 px tall. t blinks the badge.
export function phoneCalls(c,x,y,s=1,t=0,n=312,line2='TRAINING 9:00'){const P=pen(c),{r,o,txt}=P
 c.save();c.translate(x,y);c.scale(s,s)
 c.save();c.shadowColor='#0008';c.shadowBlur=30;r(-120,-210,240,420,'#14141c',8,34);c.restore();r(-120,-210,240,420,'',8,34)
 r(-106,-194,212,388,'#1c2a5a',0,24);r(-106,-194,212,388,'',0,24)
 const g=c.createLinearGradient(0,-194,0,194);g.addColorStop(0,'#2a4aa0');g.addColorStop(1,'#101a3a');c.fillStyle=g;c.beginPath();c.roundRect(-106,-194,212,388,24);c.fill()
 txt('7:58',0,-140,52,'#ffffff',0,'800 ')
 const pulse=1+.06*Math.sin(t*8)
 r(-92,-90,184,130,'#ffffff',4,18);c.save();c.translate(0,-48);c.scale(pulse,pulse);txt(String(n),0,0,64,'#e3262f',INK);c.restore()
 txt('Verpasste Anrufe',0,14,20,'#211424',0,'800 ')
 r(-92,60,184,92,'#ffd23f',4,18);txt('⏰',-60,106,34,'#211424',0,'400 ');txt(line2.split(' ')[0]||'',22,90,22,'#211424',0);txt(line2.split(' ')[1]||'',22,124,34,'#211424',0)
 o(0,176,30,5,'#ffffff88',0);c.restore()}
