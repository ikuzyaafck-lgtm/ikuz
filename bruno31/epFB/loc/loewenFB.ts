// loewenFB — club «GOLDENE LÖWEN» (the rich rival top club of the Fußball epilogue: Bruno runs to them, «Raus hier, Fan!» —
// «Ich zeig's Ihnen.», master class, the scout drops his coffee, contract). Club colours: GOLD + BLACK + white. Fictional lion-head logo.
// Kinds:
//  loewenOfficeKind(tod) = 'loewenOfficeFB:'+tod — office of the club manager. Grade: ALL tods lookBg/lookChars 'inside' (room light
//    baked; tod only changes the view through the window) + officeLights(c,tod,a,t) inside v.mid AFTER the characters.
//    layer 0: view from the upper floor onto the club's own stadium pitch (mowing stripes, lines, gold stands, floodlight masts), sky per
//             tod (night: floodlit pitch, stars).
//    layer 1: black ceiling with a gold light line + spots; anthracite wall panels with gold trims; LEFT: TROPHY wall (x 40–520, lit
//             glass shelves, gold cups, a silver plate, «MEISTER»); the big gold LION LOGO medallion (LOGO) + plate «GOLDENE LÖWEN»;
//             CENTRE-RIGHT: big WINDOW (x 1180–2380, y 220–900, 3 mullions) to the pitch; behind the desk a black high-back leather chair;
//             the GLASS DESK (x 1060–1940, top y 980) with a frosted modesty panel, chrome legs, gold lion statuette, a laptop; right: gold
//             floor lamp, a tall plant, club flag; dark polished floor + black rug with a gold border.
//    layer 2: blurred palm leaves bottom-left + blurred whisky glass/chair corner bottom-right.
//    Anchors: FLOOR 1400, loS(y) (loS(1130) ≈ .74, loS(1400) = 1) → h = 560*loS(y). DESK {x0,x1,top,base}. BEHIND [x,y] = manager
//      standing/sitting behind the desk (draw him, then deskFront(c) → desk top + frosted panel hide him from the waist down).
//      VISITOR [[x,y]…] standing spots in front of the desk. LOGO [x,y,r]. WINDOW {x0,x1,y0,y1}. TROPHIES {x0,x1,y0,y1}.
//      DESKTOP_Y 975 = where props stand on the desk (contract(c,x,y,s,o), coffeeCup(c,x,y,s,o)).
//  loewenYardKind(tod) = 'loewenYardFB:'+tod — the club's training yard behind the main gate. Grade: day 'test'/'fresh', evening
//    'evening', night 'inside' (floodlights baked) + yardLights(c,tod,a,t) inside v.mid AFTER the characters.
//    layer 0: sky per tod, trees, the huge GOLDENE LÖWEN stadium far right (gold roof ring), floodlight masts, city far left.
//    layer 1: back fence (black steel bars + green screen, y 600–905) across the whole width; LEFT: the main GATE (two black/gold
//             pillars, arch sign «GOLDENE LÖWEN» with the lion logo, open gate wings) at x 180–860; the paved path from the gate to the
//             front-left; the guard booth «SICHERHEIT» (x 890–1210, sign on the roof) with a barrier, fence banner «TRAINING · NUR FÜR PROFIS» (x 1250–1540); RIGHT: small grass pitch with a full-size GOAL
//             (posts x 1560–2440, base y 960, net), penalty box lines, penalty spot (KICK), corner flag; a gold-black bench at the left
//             front side (x 40–420); cones + a ball bag.
//    layer 2: only a blurred ball bottom-left + blurred cone bottom-right (seen on low/close shots).
//    Anchors: yS(y) depth scale (yS(960) = .45, yS(1400) = 1) → h = 560*yS(y). GATE {x0,x1,base,top} (opening; people walk through at
//      y GATE.base), GUARD [x,y] (in front of the booth), SCOUT [x,y] (left front, at the bench), KICK [x,y] (penalty spot),
//      GOAL {x0,x1,base,top} (posts + crossbar; a ball "in the net" = draw over it at y between top and base), KEEPER [x,y] (on the goal
//      line), PATH [[x,y]…] walk points gate → front, BENCH {x0,x1,seat}.
// Props (mid or screen coords): lionLogo(c,x,y,r) gold lion head medallion; contract(c,x,y,s,o) paper «VERTRAG» (o.signed draws a
//   signature); coffeeCup(c,x,y,s,o) gold-black club cup (o.spill 0..1 → tipping + brown splash).
// Camera (layer canvas 2600×1500): fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z]; keep Z ≥ .9.
//   Office wide: Z .9 fx 1300 fy 780–820. Desk medium (manager + visitor): Z 1.3 fx 1450 fy 900. Logo + trophies: Z 1.3 fx 800 fy 700.
//   Window to the pitch: Z 1.4 fx 1780 fy 640. Close on the desk (contract): Z 2.2 fx 1300 fy 900.
//   Yard wide: Z .9 fx 1300 fy 780–820. Gate + guard medium: Z 1.3 fx 800 fy 900. Goal + kicker: Z 1.2 fx 1760 fy 900 (right limit 2600−1000/Z).
//   Scout close: Z 1.8 fx SCOUT[0]+100 fy SCOUT[1]-260 (keep fx ≥ 1000/Z).
import {registerLoc,pen,LW,LH,light} from '../../epMIL/kit'
export type TOD='day'|'evening'|'night'
export const TODS:TOD[]=['day','evening','night']
export const loewenOfficeKind=(tod:TOD='day')=>'loewenOfficeFB:'+tod
export const loewenYardKind=(tod:TOD='day')=>'loewenYardFB:'+tod
const INK='#211424',GOLD='#e8b83a',GOLD2='#c9922a',BLK='#1c1c24'
const h01=(k:number)=>{const v=Math.sin(k*127.1+311.7)*43758.5453;return v-Math.floor(v)}
// ---------------- shared props
export function lionLogo(c,x,y,R){const {o,p,line}=pen(c);c.save();c.translate(x,y);const s=R/100;c.scale(s,s)
 o(0,0,100,100,BLK,7);o(0,0,88,88,'',5,0,GOLD)
 // mane (spiky ring)
 c.beginPath();for(let i=0;i<24;i++){const a=i/24*Math.PI*2,rr=i%2?58:76;c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr+4)}c.closePath();c.fillStyle=GOLD2;c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
 // face
 c.beginPath();c.moveTo(-34,-30);c.quadraticCurveTo(0,-50,34,-30);c.quadraticCurveTo(44,10,22,40);c.quadraticCurveTo(0,54,-22,40);c.quadraticCurveTo(-44,10,-34,-30);c.closePath();c.fillStyle=GOLD;c.fill();c.lineWidth=5;c.stroke()
 o(-34,-36,12,12,GOLD,4);o(34,-36,12,12,GOLD,4)
 p(BLK,0,-20,-6,-8,-10,-8,-2);p(BLK,0,20,-6,8,-10,8,-2)
 p(BLK,3,-10,14,10,14,0,24);line(INK,4,0,24,0,32);line(INK,4,0,32,-10,38);line(INK,4,0,32,10,38)
 c.restore()}
export function contract(c,x,y,s=1,o:any={}){const {r,txt,line}=pen(c);c.save();c.translate(x,y);c.rotate(o.rot??-.06);c.scale(s,s)
 c.save();c.shadowColor='#0006';c.shadowBlur=14;r(-110,-150,220,300,'#fbf8f0',5,4);c.restore();r(-110,-150,220,300,'',5,4)
 txt('VERTRAG',0,-112,34,BLK,0);lionLogo(c,0,-58,26)
 for(let k=0;k<6;k++)line('#b8b0a0',4,-80,-12+k*22,k===5?20:80,-12+k*22)
 line(INK,3,-80,118,40,118)
 if(o.signed){c.beginPath();c.moveTo(-76,110);c.bezierCurveTo(-50,80,-30,130,-10,100);c.bezierCurveTo(10,80,20,120,46,96);c.lineWidth=4;c.strokeStyle='#1f3a9a';c.stroke()}
 c.restore()}
export function coffeeCup(c,x,y,s=1,o:any={}){const {r,o:ov,p}=pen(c),sp=o.spill||0;c.save();c.translate(x,y);c.scale(s,s)
 if(sp>0){c.save();c.globalAlpha=Math.min(1,sp*1.5);ov(40+60*sp,4,30+90*sp,10+14*sp,'#6a3a1a',3);c.restore()}
 c.rotate(sp*1.4)
 p(BLK,5,-26,-70,26,-70,20,0,-20,0);r(-28,-80,56,14,'#f4f0e6',4,4);r(-24,-48,48,18,GOLD,3,0)
 if(sp>0){c.save();c.globalAlpha=Math.min(1,sp*2);for(let k=0;k<4;k++)ov(16+k*10*sp,-86-k*16*sp,6+k*2,5+k*2,'#7a4a24',2);c.restore()}
 c.restore()}
// ---------------- OFFICE
export const FLOOR=1400, WALLBASE=1060, CEIL=150
export const loS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const WINDOW={x0:1180,x1:2380,y0:220,y1:900}
export const DESK={x0:1060,x1:1940,top:980,base:1190}
export const BEHIND=[1500,1110], DESKTOP_Y=975
export const VISITOR=[[860,1330],[2120,1280],[1300,1420]]
export const LOGO=[780,470,190], TROPHIES={x0:40,x1:520,y0:260,y1:1040}
const OSPOTS=[[300,110],[780,110],[1300,110],[1800,110],[2300,110]]
function pitchView(c,P,tod:TOD){const {r,o,p,line,glow,grad}=P,N=tod==='night',E=tod==='evening'
 r(-320,-320,LW+640,LH+640,N?grad(0,0,0,700,'#060a22','#141c48','#28305e'):E?grad(0,0,0,700,'#30307a','#a8508a','#ff9a6a'):grad(0,0,0,700,'#3a86dc','#7abcf2','#d4eefc'),0)
 if(N)for(let k=0;k<90;k++)o(h01(k)*LW,h01(k+200)*360,1.5+h01(k+5)*2,1.5+h01(k+5)*2,'#fff6d8',0)
 else if(E){glow(1600,420,500,'#ffcf8aaa');o(1600,430,70,70,'#ffe6b0',0)}
 else for(const [x,y,w] of [[1400,180,200],[2100,120,240]] as any){o(x,y,w,36,'#ffffffdd',0);o(x-w*.3,y-22,w*.45,30,'#ffffffee',0)}
 // stands far side (gold/black tiers)
 r(-320,500,LW+640,170,N?'#16141c':'#3a3640',0)
 for(let k=0;k<6;k++)r(-320,512+k*26,LW+640,14,k%3===1?(N?'#4a3a1a':GOLD2):(N?'#3a3020':'#d8a840'),0)
 r(-320,480,LW+640,30,BLK,0)
 for(const mx of [1260,2320]){r(mx-8,180,16,320,'#5a5a66',3);r(mx-60,150,120,50,'#3a3a44',4,4);for(let k=0;k<4;k++)o(mx-42+k*28,175,9,9,N?'#fffbe0':'#c8ccd4',0);if(N)glow(mx,175,240,'#fff6d088')}
 // pitch seen from above
 r(-320,670,LW+640,900,N?'#2a8a3a':'#3fae4a',0)
 for(let k=0;k<12;k++)r(-320,670+k*70,LW+640,35,N?'#329a42':'#4abc54',0)
 line('#ffffffcc',5,-320,700,LW+320,700);line('#ffffffcc',5,1780,700,1780,1500);c.beginPath();c.ellipse(1780,900,220,110,0,0,7);c.lineWidth=5;c.strokeStyle='#ffffffcc';c.stroke()
 if(N)glow(1780,900,900,'#ffffff22')}
function office(c,j,P,tod:TOD){const {r,o,p,line,glow,txt,grad}=P,N=tod==='night'
 if(j===0){pitchView(c,P,tod);return}
 if(j===2){c.save();c.filter='blur(5px)'
  for(let k=0;k<6;k++){const a=-1.5+k*.3;c.save();c.translate(-60,1700);c.rotate(a);c.beginPath();c.ellipse(0,-320,70,210,0,0,7);c.fillStyle=k%2?'#1e5a2a':'#2a6a34';c.fill();c.restore()}
  r(2560,1250,260,300,'#2a2a30',0);r(2580,1270,220,40,'#3a3a44',0)
  c.restore();return}
 // ceiling
 r(-320,-320,LW+640,CEIL+320,'#121218',0);r(-320,CEIL-16,LW+640,16,GOLD,4)
 for(const [x,y] of OSPOTS){o(x,y,26,9,'#fff6d8',3);glow(x,y+16,110,'#fff0c088')}
 // wall
 r(-320,CEIL,LW+640,WALLBASE-CEIL,grad(0,CEIL,0,WALLBASE,'#3a3a44','#2e2e38','#26262e'),0)
 for(let x=-260;x<LW+320;x+=260)line('#1c1c22',4,x,CEIL,x,WALLBASE)
 r(-320,WALLBASE-200,LW+640,10,GOLD2,0)
 c.save();c.globalAlpha=.3;for(const [x] of OSPOTS){if(x>WINDOW.x0-60&&x<WINDOW.x1+60)continue;const g=c.createRadialGradient(x,CEIL,10,x,CEIL+260,380);g.addColorStop(0,'#fff0d0');g.addColorStop(1,'#fff0d000');c.fillStyle=g;c.beginPath();c.moveTo(x-30,CEIL);c.lineTo(x+30,CEIL);c.lineTo(x+220,CEIL+600);c.lineTo(x-220,CEIL+600);c.closePath();c.fill()}c.restore()
 // window (hole)
 const Wn=WINDOW;c.save();c.globalCompositeOperation='destination-out';r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'#000',0);c.restore()
 c.save();c.beginPath();c.rect(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0);c.clip();c.globalAlpha=N?.08:.14;for(const x0 of [Wn.x0+100,Wn.x0+520,Wn.x0+900])p('#ffffff',0,x0,Wn.y0,x0+120,Wn.y0,x0-140,Wn.y1,x0-260,Wn.y1);c.restore()
 r(Wn.x0-16,Wn.y0-16,Wn.x1-Wn.x0+32,Wn.y1-Wn.y0+32,'',16,0,BLK);r(Wn.x0-24,Wn.y0-24,Wn.x1-Wn.x0+48,Wn.y1-Wn.y0+48,'',4)
 for(let k=1;k<4;k++){const x=Wn.x0+(Wn.x1-Wn.x0)*k/4;r(x-7,Wn.y0,14,Wn.y1-Wn.y0,BLK,3)}
 r(Wn.x0-34,Wn.y1,Wn.x1-Wn.x0+68,22,GOLD2,4)
 // trophy wall
 const T=TROPHIES;r(T.x0,T.y0,T.x1-T.x0,T.y1-T.y0,'#141418',7,6);r(T.x0+20,T.y0+20,T.x1-T.x0-40,T.y1-T.y0-140,grad(0,T.y0,0,T.y1,'#fff4d8','#f0d8a0'),5,4)
 glow((T.x0+T.x1)/2,T.y0+260,320,'#fff6d0aa')
 const shelf=(y)=>{r(T.x0+20,y,T.x1-T.x0-40,12,'#e8f4ff',3)}
 shelf(470);shelf(690);shelf(900)
 const cup=(x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s)
  r(-36,-24,72,24,BLK,4,4);r(-12,-70,24,48,GOLD2,4,3)
  c.beginPath();c.moveTo(-56,-170);c.lineTo(56,-170);c.quadraticCurveTo(54,-80,0,-70);c.quadraticCurveTo(-54,-80,-56,-170);c.closePath();c.fillStyle=GOLD;c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
  for(const sd of [-1,1]){c.beginPath();c.arc(sd*62,-136,22,sd<0?Math.PI*.5:-Math.PI*.5,sd<0?Math.PI*1.5:Math.PI*.5,sd<0?false:true);c.lineWidth=9;c.strokeStyle=INK;c.stroke();c.lineWidth=5;c.strokeStyle=GOLD;c.stroke()}
  line('#fff6c8',6,-32,-156,-24,-98);c.restore()}
 cup(150,468,.9);cup(400,468,1.05);cup(130,688,.7);o(300,620,62,62,'#d8dce4',6);o(300,620,40,40,'',3,0,'#a8acb8');cup(440,688,.7)
 cup(120,898,.6);cup(260,898,.8);cup(400,898,.6)
 r(170,920,260,44,BLK,4,4);txt('MEISTER',300,942,28,GOLD,0)
 // lion logo + plate
 const [lx,ly,lr]=LOGO;glow(lx,ly,lr*1.6,'#ffe08a44');lionLogo(c,lx,ly,lr)
 r(lx-200,ly+lr+30,400,70,BLK,5,8);r(lx-190,ly+lr+38,380,54,'',3,6,GOLD);txt('GOLDENE LÖWEN',lx,ly+lr+66,40,GOLD,0)
 // floor
 r(-320,WALLBASE,LW+640,LH-WALLBASE+320,grad(0,WALLBASE,0,LH,'#1c1c22','#26262e','#30303a'),0)
 const VPX=1300,VPY=700,kk=(LH+40-VPY)/(WALLBASE-VPY)
 c.save();c.globalAlpha=.6;for(let x=-1900;x<=LW+1900;x+=300)line('#3a3a46',3,x,WALLBASE,VPX+(x-VPX)*kk,LH+40);for(const y of [1120,1200,1300,1420])line('#3a3a46',3,-320,y,LW+320,y);c.restore()
 c.save();c.globalAlpha=N?.3:.45;c.translate((Wn.x0+Wn.x1)/2,WALLBASE+20);c.scale(1,.25);{const g=c.createRadialGradient(0,0,0,0,0,650);g.addColorStop(0,N?'#9ab8ff':'#fff6e0');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(-650,-650,1300,1300)}c.restore()
 r(-320,WALLBASE-18,LW+640,20,BLK,4)
 // rug
 p('#121216',5,620,1150,2000,1150,2240,1370,380,1370);c.save();c.beginPath();c.moveTo(660,1168);c.lineTo(1960,1168);c.lineTo(2180,1352);c.lineTo(440,1352);c.closePath();c.lineWidth=6;c.strokeStyle=GOLD2;c.stroke();c.restore()
 // high-back chair behind the desk
 {const cx=BEHIND[0];r(cx-120,700,240,330,'#16161c',7,40);r(cx-96,724,192,270,'#24242c',3,30);for(let k=0;k<3;k++)line('#101014',3,cx-80,770+k*70,cx+80,770+k*70);r(cx-10,1030,20,90,'#8a8e98',4)}
 // desk (+ items)
 deskFront(c)
 // right: floor lamp, plant, flag
 r(2440,1080,80,20,BLK,4,8);line(INK,10,2480,1080,2480,560);p(GOLD,5,2410,560,2550,560,2520,470,2440,470);o(2480,562,70,10,'#fff4c8',3)
 r(2560,920,200,140,'#2a2a30',6,10);for(let k=0;k<9;k++){const a=-2.6+k*.3;c.beginPath();c.moveTo(2660,920);c.quadraticCurveTo(2660+Math.cos(a)*120,920+Math.sin(a)*260,2660+Math.cos(a)*240,920+Math.sin(a)*400);c.lineWidth=24;c.strokeStyle=k%2?'#2a7a3a':'#3a9a46';c.stroke()}
 line('#8a8e98',8,1000,1060,1000,380);c.beginPath();c.moveTo(1004,390);c.quadraticCurveTo(1060,420,1090,400);c.lineTo(1090,640);c.quadraticCurveTo(1060,660,1004,630);c.closePath();c.fillStyle=GOLD;c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
 r(1004,470,86,70,BLK,0);o(1000,1066,40,10,'#5a5e68',3)
 // visitor chair (left of desk front, angled)
 r(560,1060,180,40,'#24242c',5,10);r(580,900,150,170,'#16161c',6,24);r(580,1100,14,90,'#8a8e98',3);r(720,1100,14,90,'#8a8e98',3)
}
// desk (mid coords): glass top + frosted panel + legs + items. Call AFTER the manager (BEHIND).
export function deskFront(c){const {r,o,p,line,txt}=pen(c),D=DESK
 c.save();c.globalAlpha=.25;o((D.x0+D.x1)/2,D.base+8,(D.x1-D.x0)/2+60,22,'#000000',0);c.restore()
 for(const lx of [D.x0+40,D.x1-40]){r(lx-10,D.top+20,20,D.base-D.top-20,'#c8ccd6',4)}
 c.save();c.globalAlpha=.82;r(D.x0+60,D.top+24,D.x1-D.x0-120,150,'#3a4a5a',0);c.restore();r(D.x0+60,D.top+24,D.x1-D.x0-120,150,'',4)
 c.save();c.globalAlpha=.25;for(let k=0;k<3;k++)p('#ffffff',0,D.x0+140+k*260,D.top+24,D.x0+200+k*260,D.top+24,D.x0+120+k*260,D.top+174,D.x0+60+k*260,D.top+174);c.restore()
 r(D.x0+60,D.top+150,D.x1-D.x0-120,10,'#e8b83a',0)
 p('#bfe8f4cc',5,D.x0-20,D.top,D.x1+20,D.top,D.x1,D.top+24,D.x0,D.top+24)
 line('#ffffff',3,D.x0+10,D.top+6,D.x1-10,D.top+6)
 // items: laptop (left), statuette (right)
 const lx=D.x0+130;p('#2a2a32',4,lx-70,D.top,lx+70,D.top,lx+60,D.top-110,lx-60,D.top-110);o(lx,D.top-56,14,14,'#8a8e98',0)
 const sx=D.x1-110;r(sx-40,D.top-34,80,34,BLK,4,4);r(sx-10,D.top-50,20,18,GOLD2,3);lionLogo(c,sx,D.top-94,46)}
export function officeLights(c,tod:TOD='day',a=1,t=0){const N=tod==='night',k=N?1:tod==='evening'?.8:.5
 for(const [x,y] of OSPOTS)if(x<WINDOW.x0-100||x>WINDOW.x1+100)light(c,x,y+60,280,'#fff0c8',.3*a*k)
 light(c,(TROPHIES.x0+TROPHIES.x1)/2,600,420,'#fff0c0',.25*a*k)
 light(c,LOGO[0],LOGO[1],LOGO[2]*1.6,'#ffd870',.22*a*k)
 light(c,2480,600,360,'#ffd890',.3*a*k)
 if(!N)light(c,(WINDOW.x0+WINDOW.x1)/2,1150,900,tod==='evening'?'#ffc890':'#fff8e8',.18*a)}
for(const tod of TODS)registerLoc(loewenOfficeKind(tod),(c,j,P)=>office(c,j,P,tod))
// ---------------- YARD
export const yS=(y:number)=>Math.max(.3,.45+(y-960)/(1400-960)*.55)
export const GATE={x0:300,x1:760,base:915,top:540}
export const GUARD=[1000,1010], SCOUT=[420,1300], KICK=[2000,1230], KEEPER=[2000,965]
export const GOAL={x0:1560,x1:2440,base:960,top:660}
export const PATH=[[530,915],[560,1050],[620,1200],[700,1380]]
export const BENCH={x0:40,x1:420,seat:1180}
const FLOODS=[[1050,140],[2560,140]]
function yardFar(c,P,tod:TOD){const {r,o,p,line,glow,grad}=P,N=tod==='night',E=tod==='evening'
 r(-320,-320,LW+640,LH+640,N?grad(0,0,0,900,'#060a24','#131d4a','#2c3668'):E?grad(0,0,0,900,'#2c2c72','#9a4a8a','#f48a6a','#ffc27a'):grad(0,0,0,900,'#2f7ed8','#6cb4f0','#cdeafc'),0)
 if(N)for(let k=0;k<110;k++)o(h01(k)*LW,h01(k+400)*560,1.5+h01(k+7)*2,1.5+h01(k+7)*2,'#fff6d8',0)
 else if(E){glow(700,720,640,'#ffcf8aaa');o(700,720,80,80,'#ffe6b0',0)}
 else{glow(500,130,340,'#fff6c8aa');o(500,130,58,58,'#fff8d6',0);for(const [x,y,w] of [[1100,150,230],[1900,90,260],[-50,260,200]] as any){o(x,y,w,38,'#ffffffdd',0);o(x-w*.3,y-24,w*.45,32,'#ffffffee',0)}}
 r(-320,880,LW+640,700,N?'#1a4a26':E?'#4e7a3a':'#4fae52',0)
 // city far left
 let x=-300,k=0;while(x<1000){const w=80+h01(k)*100,h=120+h01(k+40)*220;r(x,760-h,w,h+80,N?'#1c2652':E?'#6a3f6e':'#a8c4da',0);if(N)for(let a=8;a<w-8;a+=18)for(let b=760-h+12;b<740;b+=24)if(h01(k*17+a+b)<.4)r(x+a,b,7,10,'#ffd77a',0);x+=w+12;k++}
 // big stadium far right (gold roof ring)
 const sx=1950;c.beginPath();c.ellipse(sx,700,720,150,0,Math.PI,0);c.lineTo(sx+720,820);c.lineTo(sx-720,820);c.closePath();c.fillStyle=N?'#2a2832':'#e8e4dc';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
 for(let i=0;i<24;i++){const xx=sx-700+i*61;line(N?'#3a3644':'#c8c0b0',6,xx,640+Math.abs(i-11.5)*6,xx,820)}
 c.beginPath();c.ellipse(sx,620,760,110,0,Math.PI,0);c.lineWidth=40;c.strokeStyle=GOLD;c.stroke();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
 if(N){glow(sx,560,700,'#fff2c055');}
 for(const [mx,my] of [[1240,360],[2650,360]]){r(mx-8,my,16,460,'#5a5a66',3);r(mx-70,my-40,140,56,'#3a3a44',4,4);for(let q=0;q<5;q++)o(mx-52+q*26,my-12,9,9,N?'#fffbe0':'#c8ccd4',0)}
 // trees
 for(let i=0;i<24;i++){const xx=-300+i*140+(i%3)*24,h=160+(i*53)%110;r(xx-9,900-h*.35,18,h*.35,'#6a4a30',4);o(xx,900-h*.58,h*.32,h*.32,N?(i%2?'#14361e':'#10301a'):E?(i%2?'#4e6a3a':'#3e5a30'):(i%2?'#4fae52':'#3c9446'),5)}
}
function goalP(P){const {c,r,line}=P,G=GOAL,dep=60
 // net (back) then posts
 c.save();c.globalAlpha=.7;const bx0=G.x0+40,bx1=G.x1-40,by=G.base-dep,bt=G.top+30
 for(let x=bx0;x<=bx1;x+=34)line('#ffffff',2,x,bt,x,by);for(let y=bt;y<=by;y+=30)line('#ffffff',2,bx0,y,bx1,y)
 for(const [a,b] of [[G.x0,bx0],[G.x1,bx1]])for(let k=0;k<=8;k++){const u=k/8;line('#ffffff',2,a+(b-a)*0,G.top+(G.base-G.top)*u,b,bt+(by-bt)*u)}
 line('#ffffff',2,G.x0,G.top,bx0,bt);line('#ffffff',2,G.x1,G.top,bx1,bt);line('#ffffff',3,bx0,by,bx1,by);c.restore()
 for(const x of [G.x0,G.x1]){r(x-11,G.top,22,G.base-G.top,'#ffffff',5)}r(G.x0-11,G.top-11,G.x1-G.x0+22,22,'#ffffff',5)}
function yard(c,j,P,tod:TOD){const {r,o,p,line,glow,txt,grad}=P,N=tod==='night',E=tod==='evening'
 if(j===0){yardFar(c,P,tod);return}
 if(j===2){c.save();c.filter='blur(5px)'
  o(240,1420,70,70,'#ffffff',0);o(2380,1440,60,26,'#ff7a1a',0)
  c.restore();return}
 // grass ground
 r(-320,860,LW+640,LH-860+320,N?grad(0,860,0,LH,'#1e6a2e','#2a8a3a'):grad(0,860,0,LH,'#3fae4a','#4fbe58'),0)
 for(let k=0;k<8;k++){const y0=905+k*75;r(-320,y0,LW+640,38,N?'#24763a':'#48b852',0)}
 // back fence (bars + green screen)
 r(-320,610,LW+640,300,N?'#1a3a24':'#2a6a3a',0)
 c.save();c.globalAlpha=.25;for(let x=-300;x<LW+300;x+=24)line('#000000',2,x,610,x,905);c.restore()
 for(let x=-300;x<LW+300;x+=150){r(x-8,590,16,320,BLK,3);o(x,588,10,10,GOLD,3)}
 r(-320,600,LW+640,14,BLK,3);r(-320,895,LW+640,14,BLK,3)
 // fence banner
 r(1250,680,290,110,BLK,5,8);txt('TRAINING',1395,720,44,GOLD,0);txt('NUR FÜR PROFIS',1395,764,27,'#ffffff',0)
 // ---- gate: opening shows the far layer (cut the fence), pillars + arch sign + open wings
 const Gt=GATE;c.save();c.globalCompositeOperation='destination-out';r(Gt.x0,600,Gt.x1-Gt.x0,Gt.base-600+2,'#000',0);c.restore()
 // path through the gate (paved)
 p(N?'#5a5a66':'#cfc6b4',0,Gt.x0+30,Gt.base,Gt.x1-30,Gt.base,1020,LH+40,40,LH+40)
 c.save();c.globalAlpha=.5;for(let k=1;k<7;k++){const u=k/7,y=Gt.base+(LH+40-Gt.base)*u*u;line(N?'#4a4a56':'#b8ae9a',3,Gt.x0+30+(40-Gt.x0-30)*u*u,y,Gt.x1-30+(1020-Gt.x1+30)*u*u,y)}c.restore()
 r(Gt.x0-20,Gt.base-6,Gt.x1-Gt.x0+40,12,N?'#4a4a56':'#a8a090',3)
 for(const px of [Gt.x0-60,Gt.x1]){r(px,Gt.top,60,Gt.base-Gt.top,BLK,6);r(px+8,Gt.top+20,44,Gt.base-Gt.top-40,'',3,0,GOLD2);o(px+30,Gt.top-14,30,22,GOLD,5)}
 // arch sign
 r(Gt.x0-90,Gt.top-150,Gt.x1-Gt.x0+180,110,BLK,6,14);r(Gt.x0-78,Gt.top-138,Gt.x1-Gt.x0+156,86,'',3,10,GOLD)
 lionLogo(c,Gt.x0-30,Gt.top-95,46);txt('GOLDENE LÖWEN',(Gt.x0+Gt.x1)/2+30,Gt.top-94,54,GOLD,INK)
 // open gate wings (swung inwards)
 for(const [hx,dir] of [[Gt.x0,1],[Gt.x1,-1]] as any){const ex=hx+dir*120,top=Gt.top+60
  p(N?'#22222a':'#2a2a32',5,hx,top,ex,top+50,ex,Gt.base+40,hx,Gt.base);for(let k=1;k<6;k++){const u=k/6;line(GOLD2,4,hx+(ex-hx)*u,top+50*u,hx+(ex-hx)*u,Gt.base+40*u)}}
 // ---- guard booth
 for(const [fx,fy] of FLOODS){r(fx-10,fy,20,905-fy,'#4a4e5a',4);r(fx-80,fy-50,160,60,'#3a3a44',5,6);for(let q=0;q<5;q++)o(fx-60+q*30,fy-20,10,10,N||E?'#fffbe0':'#c8ccd4',0)}
 r(890,640,320,300,'#e8e4dc',6,6);r(860,590,380,62,BLK,5,6);txt('SICHERHEIT',1050,622,38,GOLD,0);r(920,700,180,120,N?'#ffd890':'#9ccff2',5,4);r(1120,700,60,240,'#5a5e68',5,4)
 o(1215,580,10,10,N?'#ff4a4a':'#c84a4a',3)
 // barrier boom from the booth over the path
 r(870,880,30,60,'#e8e4dc',4);for(let k=0;k<6;k++)r(860-k*60-60,890,60,16,k%2?'#ffffff':'#e3262f',0);r(500,890,400,16,'',4)
 // ---- pitch lines: goal line, 5-m + 16-m box, spot, arc
 const G=GOAL,L='#ffffffdd'
 line(L,6,1150,G.base,2900,G.base)
 p('',6,G.x0-160,G.base,G.x0-230,1080,G.x1+230,1080,G.x1+160,G.base)
 p('',6,G.x0-480,G.base,G.x0-680,1330,G.x1+680,1330,G.x1+480,G.base)
 o(KICK[0],KICK[1],14,6,'#ffffff',0)
 c.beginPath();c.ellipse(2000,1330,300,70,0,0,Math.PI);c.lineWidth=6;c.strokeStyle=L;c.stroke()
 line(L,6,1150,G.base,700,LH+40)
 // corner flag
 line('#e8e4dc',6,1170,G.base,1170,G.base-140);p(GOLD,4,1170,G.base-140,1240,G.base-118,1170,G.base-96)
 goalP(P)
 // cones + ball bag
 for(const [cx,cy] of [[1300,1060],[1420,1120],[1300,1180],[2500,1100]] as any){const s=yS(cy);p('#ff7a1a',4,cx-20*s,cy,cx+20*s,cy,cx,cy-50*s);r(cx-26*s,cy-4,52*s,8,'#ff7a1a',3)}
 {const bx=2560,by=1260,s=yS(by);o(bx,by-50*s,70*s,60*s,'#2a2a32',5);for(let k=0;k<5;k++)o(bx-40*s+k*20*s,by-90*s+(k%2)*14*s,18*s,18*s,'#ffffff',3)}
 // bench (gold-black) left front
 const Bn=BENCH;r(Bn.x0,Bn.seat-140,Bn.x1-Bn.x0,26,BLK,5,6);r(Bn.x0,Bn.seat-20,Bn.x1-Bn.x0,26,GOLD,5,6);r(Bn.x0+20,Bn.seat+6,14,60,BLK,3);r(Bn.x1-34,Bn.seat+6,14,60,BLK,3)
 r(Bn.x0+10,Bn.seat-114,10,94,BLK,3);r(Bn.x1-20,Bn.seat-114,10,94,BLK,3)
 // floodlight on the yard (pole right of the booth)
 if(N){c.save();c.translate(2000,1150);c.scale(1,.4);const g=c.createRadialGradient(0,0,0,0,0,1000);g.addColorStop(0,'#fffbe055');g.addColorStop(1,'#fffbe000');c.fillStyle=g;c.fillRect(-1000,-1000,2000,2000);c.restore()}
}
export function yardLights(c,tod:TOD='day',a=1,t=0){const N=tod==='night',E=tod==='evening',k=N?1:E?.5:0;if(k<=0)return
 for(const [fx,fy] of FLOODS){light(c,fx,fy-20,300,'#fffbe0',.5*a*k)}
 light(c,2000,1150,1000,'#fff6d8',.14*a*k);light(c,1040,760,220,'#ffd890',.3*a*k);light(c,(GATE.x0+GATE.x1)/2,GATE.top-90,420,'#ffd870',.2*a*k)}
for(const tod of TODS)registerLoc(loewenYardKind(tod),(c,j,P)=>yard(c,j,P,tod))
