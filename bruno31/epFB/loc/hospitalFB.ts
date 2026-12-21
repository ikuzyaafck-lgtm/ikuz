// hospitalFB — the end of the Fußball episode: ambulance with blue lights on a night road, hospital corridor at the OP door, OP room.
// Kinds:
//  hospitalRoadKind(tod) = 'hospitalRoadFB:'+tod — night road (side view). Grade: night 'inside' (dark sky + lamps baked) or 'night'
//    for an even darker look, evening 'evening', day 'test'. Light pass roadLights(c,tod,a) inside v.mid (lamp glows + cones).
//    layer 0: sky per tod, city silhouette with lit windows, the far HOSPITAL tower (right, x≈2200) with a red «+» and «KLINIK».
//    layer 1: far sidewalk + low wall + hedge (y 900–1010), 4 street lamps (LAMPS), wet asphalt road (y 1010–1370) with lamp + window
//             reflections, dashed centre line (y 1190), near curb + near sidewalk (y 1370–1500).
//    layer 2: blurred guard-rail post bottom-left + blurred traffic sign pole bottom-right.
//    Anchors: LANE_FAR 1150, LANE_NEAR 1330 (wheel base y of a driving vehicle), WALK_FAR 990, WALK_NEAR 1460 (people),
//             rdS(y) depth scale → person h = 560*rdS(y), vehicle s = rdS(y) (s 1 ≈ 1150 px long, ≈ 690 px high incl. light bar).
//    ambulance(c,x,y,s,t,o) = RTW prop (white, red stripes, «RETTUNGSDIENST», «112», light bar), wheels turn with x.
//             o = {dir: 1 drives right / -1 left, lights: true}. Drive: x = x0 + speed*t.
//    ambulanceLights(c,x,y,s,t,a) = blue flashing (alternating, ≈ 3 Hz) + road reflection + headlight beam (AFTER ambulance; lighter).
//  hospitalCorrKind(tod) = 'hospitalCorrFB:'+tod — corridor in front of the OP door (no windows → tod only tints the door glass light;
//    always grade 'inside'). Light pass corrLights(c,a,t) (neon + OP glow + red «OP» sign).
//    layer 1: neon ceiling, pale mint upper wall, GREEN TILE dado (y 620–1080), wooden bumper rail, centre OP DOUBLE DOOR
//             (x 1040–1560, round windows glowing white), red lit box «OP» + plate «OP – Zutritt verboten», left: red hanging sign
//             «NOTAUFNAHME ←», waiting chairs (x 120–640), sanitizer; right: wheelchair, wall clock, side door «STATION 3».
//    layer 2: blurred IV pole bottom-left + blurred trolley corner bottom-right.
//    Anchors: FLOOR 1400, hcS(y) (hcS(1130) ≈ .74, hcS(1400) = 1) → h = 560*hcS(y). OPDOOR {x0,x1,top,base}, STRETCHER_Y 1330 (wheel base),
//             STAND [[x,y]…], CHAIRS [x…] (seat y CHAIR_SEAT, feet CHAIR_FEET → draw person at feet, then chairFront(c,x)).
//  hospitalOpKind() = 'hospitalOpFB' — the OP room (green walls, OP table centre x 1300, big OP LAMP above, ECG monitor, trays).
//    Light pass opLights(c,a,t). Anchors TABLE {x,y(base),top}, OPLAMP [x,y], MONITOR {x0,x1,y0,y1} + ecg(c,t,bpm) for the heart line.
// Props (any kind, mid coords): stretcher(c,x,y,s) = rolling stretcher, side view (y = wheel base, s = hcS(y)/rdS(y));
//   onStretcher(c,x,y,s,t,o,draw?) = stretcher + a person LYING on it (head left at x−.38L, body under a blue sheet up to the chest).
//     draw(c,x,y,h,t,o) defaults to brunoKit (FC Blitz kit) — pass brunoFit/kitMan wrappers for others. o.face as usual.
//     o.table = true draws the OP table instead of the stretcher. o.sheet = false: no sheet.
//   opLamp(c,x,y,s,on,t) = round OP lamp (6 bulbs) seen from below/side; for a POV close-up use it in screen space (s ≈ 2–3).
// Camera limits (all kinds, canvas 2600×1500): fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z]; keep Z ≥ .9.
//   Road wide: Z .9 fx 1300 fy 820–860 (ambulance at LANE_NEAR fills ≈ ½ frame width). Road low/close: Z 1.6 fy 1080.
//   Corridor wide: Z .9 fx 1300 fy 800. Door + stretcher: Z 1.3 fx 1300 fy 960. Face on the stretcher: Z 2.4 fx x−.3L fy y−.5h.
//   OP room wide: Z .9 fx 1300 fy 780. Lamp: Z 1.8 fx 1300 fy 560.
import {registerLoc,pen,LW,LH,light,cone} from '../../epMIL/kit'
import {brunoKit} from '../fit'
export type TOD='day'|'evening'|'night'
export const TODS:TOD[]=['day','evening','night']
export const hospitalRoadKind=(tod:TOD='night')=>'hospitalRoadFB:'+tod
export const hospitalCorrKind=(tod:TOD='night')=>'hospitalCorrFB:'+tod
export const hospitalOpKind=()=>'hospitalOpFB'
const INK='#211424'
// ===================== ROAD =====================
export const LANE_FAR=1150, LANE_NEAR=1330, WALK_FAR=990, WALK_NEAR=1460, ROAD0=1010, ROAD1=1370
export const rdS=(y:number)=>Math.max(.4,.78+(y-1000)/(1460-1000)*.22)
export const LAMPS=[{x:150,base:985,head:[300,380]},{x:900,base:985,head:[1050,380]},{x:1650,base:985,head:[1800,380]},{x:2400,base:985,head:[2550,380]}]
function roadBuild(c,j,P,tod:TOD){
 const {r,o,p,line,glow,txt,grad}=P;let s=41;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 const N=tod==='night',E=tod==='evening'
 if(j===0){
  r(-320,-320,LW+640,LH+640,N?grad(0,0,0,1000,'#050a22','#101c46','#24305e'):E?grad(0,0,0,1000,'#26286a','#7a4686','#e88a7a'):grad(0,0,0,1000,'#4f9ae6','#8cc8f2','#d8eefa'),0)
  if(N){for(let k=0;k<80;k++)o(rnd()*LW,rnd()*520,1.5+rnd()*2.2,1.5+rnd()*2.2,'#fff6d8',0);o(500,230,46,46,'#f6f0d6',4)}
  // two rows of city blocks
  for(const [row,base,hmin,hmax,col] of [[0,920,240,520,N?'#141c40':E?'#5a3a6a':'#a8bcd4'],[1,960,140,340,N?'#1c2652':E?'#6a4672':'#c4d0e0']] as any){
   let x=-320;while(x<LW+320){const w=120+rnd()*160,h=hmin+rnd()*(hmax-hmin);if(row===0&&x>2050&&x<2400){x+=w;continue}
    r(x,base-h,w,h+200,col,4)
    for(let a=14;a<w-20;a+=30)for(let b=base-h+20;b<base-20;b+=40){const lit=N?rnd()<.4:E?rnd()<.2:false;r(x+a,b,16,22,lit?(rnd()<.5?'#ffd77a':'#ffeab0'):(N?'#0e1430':E?'#4a3458':'#8aa4c4'),0)}
    x+=w+4}}
  // hospital tower
  r(2080,330,320,700,N?'#d8dcea':'#f2f4f8',6);for(let a=0;a<4;a++)for(let b=0;b<9;b++)r(2110+a*74,420+b*62,46,34,N&&((a+b)%3)?'#ffeab0':'#9ab8d8',3)
  r(2180,210,120,120,'#ffffff',5,10);r(2224,226,32,88,'#e3262f',0);r(2196,254,88,32,'#e3262f',0);if(N)glow(2240,270,200,'#ff404066')
  r(2110,340,260,46,'#e3262f',4,6);txt('KLINIK',2240,364,34,'#ffffff',0)
  if(N)glow(1300,900,1100,'#ffb45a1c')
  return}
 if(j===1){
  // far sidewalk, low wall + hedge
  r(-320,880,LW+640,40,N?'#0e2a1e':E?'#3e5a30':'#4f9a44',0);for(let x=-320;x<LW+320;x+=60)o(x,885,46,34,N?'#0c2418':E?'#36502a':'#3f8a3a',0)
  r(-320,905,LW+640,40,N?'#4a4a58':'#b8b0a4',5);for(let x=-300;x<LW+320;x+=120)line(N?'#3a3a46':'#a09888',3,x,905,x,945)
  r(-320,945,LW+640,60,N?'#5a5a68':'#cfc8bc',0);for(let x=-300;x<LW+320;x+=90)line(N?'#4a4a58':'#b8b0a4',2,x,945,x+20,1005)
  r(-320,1000,LW+640,14,N?'#8a8a98':'#e8e4dc',4)
  // road: wet asphalt
  r(-320,ROAD0+4,LW+640,ROAD1-ROAD0-4,grad(0,ROAD0,0,ROAD1,N?'#1a1c2a':'#4a4c58',N?'#22243a':'#565866',N?'#1c1e2e':'#4a4c58'),0)
  c.save();c.globalAlpha=.35;for(let k=0;k<140;k++)o(rnd()*LW,ROAD0+20+rnd()*(ROAD1-ROAD0-30),2+rnd()*3,1+rnd(),N?'#3a3e5a':'#6a6c78',0);c.restore()
  // reflections (lamp + window streaks) on the wet road
  c.save();c.globalAlpha=N?.55:E?.35:.18
  for(const L of LAMPS){const g=c.createLinearGradient(0,ROAD0,0,ROAD1);g.addColorStop(0,'#ffd890');g.addColorStop(1,'#ffd89000');c.fillStyle=g;for(let k=0;k<5;k++)c.fillRect(L.head[0]-30+k*13,ROAD0+10+k*8,8,ROAD1-ROAD0-40-k*20)}
  for(let k=0;k<30;k++){const x=rnd()*LW;c.fillStyle=rnd()<.5?'#ffd77a':'#9ac0ff';c.globalAlpha=(N?.25:.1)*rnd();c.fillRect(x,ROAD0+6,6,60+rnd()*120)}
  c.restore()
  for(let x=-300;x<LW+320;x+=260)r(x,1186,140,12,N?'#d8d4c0':'#f4f0e0',0)
  // puddles
  for(const [x,y,w] of [[420,1270,150],[1380,1110,190],[2100,1300,130]] as any){o(x,y,w,16,N?'#2c3050':'#6a7a8a',0);c.save();c.globalAlpha=.5;o(x-w*.2,y-3,w*.4,4,N?'#ffd890':'#ffffff',0);c.restore()}
  // near curb + sidewalk
  r(-320,ROAD1,LW+640,22,N?'#8a8a98':'#e8e4dc',4);r(-320,ROAD1+22,LW+640,LH-ROAD1+320,N?'#5a5a68':'#cfc8bc',0)
  for(let x=-300;x<LW+320;x+=150)line(N?'#4a4a58':'#b8b0a4',3,x,ROAD1+22,x-40,LH+20)
  line(N?'#4a4a58':'#b8b0a4',3,-320,1440,LW+320,1440)
  // street lamps (far sidewalk)
  for(const L of LAMPS){o(L.x,L.base+4,36,8,'#00000044',0);r(L.x-10,L.head[1]-10,20,L.base-L.head[1]+10,'#3a3e4a',5);r(L.x-20,L.base-60,40,60,'#3a3e4a',5,6)
   c.beginPath();c.moveTo(L.x,L.head[1]+30);c.quadraticCurveTo(L.x,L.head[1]-30,L.x+60,L.head[1]-30);c.lineTo(L.head[0]-40,L.head[1]-30);c.lineWidth=16;c.strokeStyle=INK;c.stroke();c.lineWidth=8;c.strokeStyle='#3a3e4a';c.stroke()
   p('#3a3e4a',5,L.head[0]-70,L.head[1]-40,L.head[0]+70,L.head[1]-40,L.head[0]+50,L.head[1],L.head[0]-50,L.head[1])
   o(L.head[0],L.head[1]+2,50,10,N||E?'#fff4c8':'#e8eef4',4)}
  // traffic sign + bollards
  line(INK,12,2240,1000,2240,780);line('#9aa4ae',6,2240,1000,2240,780);o(2240,760,56,56,'#ffffff',6);o(2240,760,42,42,'#e3262f',0);txt('50',2240,762,40,INK,0)
  for(const bx of [640,1240])r(bx-10,1480,20,0,'',0)
  }
 if(j===2){c.save();c.filter='blur(5px)';r(-120,1250,90,400,'#c8ccd4',8);r(-300,1300,520,60,'#9aa4ae',8,10);r(2600,1200,40,500,'#3a3e4a',8);r(2520,1110,200,120,'#1f56c8',8,10);c.restore()}
}
for(const tod of TODS)registerLoc(hospitalRoadKind(tod),(c,j,P)=>roadBuild(c,j,P,tod))
export function roadLights(c,tod:TOD='night',a=1){const k=tod==='night'?1:tod==='evening'?.6:0;if(k<=0)return
 for(const L of LAMPS){light(c,L.head[0],L.head[1]+10,200,'#fff0c0',.6*a*k);cone(c,L.head[0],L.head[1]+10,ROAD1-40,240,'#ffe0a0',.35*a*k)}}
// ---- AMBULANCE (RTW), side view. (x,y) = centre bottom (wheel contact), s scale, dir 1 = front to the right.
export function ambulance(c,x,y,s=1,t=0,o:any={}){const P=pen(c),{r,line,txt}=P,dir=o.dir??1
 c.save();c.translate(x,y);c.scale(s,s)
 c.save();c.globalAlpha=.4;c.fillStyle='#0a0a14';c.beginPath();c.ellipse(0,4,600,30,0,0,7);c.fill();c.restore()
 c.save();c.scale(dir,1);c.lineJoin='round'
 const body=()=>{c.beginPath();c.moveTo(-560,-90);c.lineTo(-560,-600);c.quadraticCurveTo(-560,-620,-540,-620);c.lineTo(230,-620);c.quadraticCurveTo(250,-620,250,-600);c.lineTo(250,-470)
  c.lineTo(390,-470);c.quadraticCurveTo(440,-470,470,-400);c.lineTo(540,-260);c.quadraticCurveTo(565,-240,565,-200);c.lineTo(565,-90);c.closePath()}
 body();c.fillStyle='#fbfbf6';c.fill()
 c.save();body();c.clip()
 // red / reflective stripe bands
 c.fillStyle='#e3262f';c.fillRect(-600,-330,1200,70);c.fillStyle='#ffb020';c.fillRect(-600,-260,1200,26)
 for(let k=-560;k<600;k+=80){c.fillStyle=(k/80)%2?'#e3262f':'#ffd23f';c.beginPath();c.moveTo(k,-160);c.lineTo(k+40,-160);c.lineTo(k+80,-120);c.lineTo(k+40,-120);c.closePath();c.fill()}
 c.fillStyle='#ececea';c.fillRect(-600,-120,1200,40);c.restore()
 body();c.lineWidth=8;c.strokeStyle=INK;c.stroke()
 // cab window + door, box side door + window
 c.beginPath();c.moveTo(270,-450);c.lineTo(390,-450);c.quadraticCurveTo(425,-450,445,-405);c.lineTo(500,-300);c.lineTo(270,-300);c.closePath();c.fillStyle='#2a3e5e';c.fill();c.lineWidth=6;c.stroke()
 c.save();c.globalAlpha=.35;c.beginPath();c.moveTo(300,-440);c.lineTo(340,-440);c.lineTo(300,-320);c.closePath();c.fillStyle='#ffffff';c.fill();c.restore()
 line(INK,5,255,-460,255,-100);line(INK,5,-40,-560,-40,-100);line(INK,5,-300,-560,-300,-100);r(-280,-540,220,140,'#2a3e5e',6,8);r(200,-250,44,12,INK,0,4)
 r(-520,-560,180,80,'#cfe8f4',5,6)
 // star-of-life-free blue cross
 c.save();c.translate(110,-470);r(-20,-50,40,100,'#2a5ac8',0);r(-50,-20,100,40,'#2a5ac8',0);c.restore()
 // bumpers, lights
 r(530,-140,50,40,INK,0,6);r(540,-230,30,40,'#fff6c8',5,6);r(-580,-140,40,50,INK,0,6);r(-575,-260,22,60,'#e3262f',4,4)
 // roof light bars
 r(250,-512,180,30,INK,0,8);r(262,-534,150,24,'#5a8aff',5,8);r(-560,-648,70,28,'#5a8aff',5,8);r(160,-648,70,28,'#5a8aff',5,8)
 // wheels (turn with x)
 const rot=(x/(85*s))*dir
 for(const wx of [-360,360]){c.save();c.translate(wx,-85);c.beginPath();c.arc(0,0,108,Math.PI,0);c.fillStyle='#0a0a12';c.fill()
  c.beginPath();c.arc(0,0,85,0,7);c.fillStyle='#1a1a22';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.beginPath();c.arc(0,0,44,0,7);c.fillStyle='#c8ccd4';c.fill();c.lineWidth=5;c.stroke()
  c.rotate(rot);for(let k=0;k<5;k++){c.rotate(Math.PI*2/5);c.beginPath();c.moveTo(0,0);c.lineTo(34,0);c.lineWidth=6;c.strokeStyle='#5a5e6a';c.stroke()}c.restore()}
 c.restore()
 // texts (never mirrored)
 txt('RETTUNGSDIENST',-150*dir,-295,62,'#ffffff',INK);txt('112',-430*dir,-420,56,'#e3262f',INK)
 c.restore()}
// blue flashing + headlights + road reflection (mid coords, AFTER ambulance). a 0..1.
export function ambulanceLights(c,x,y,s=1,t=0,a=1,dir=1){if(a<=0)return
 const ph=Math.floor(t*6)%2,f1=ph?1:.15,f2=ph?.15:1,X=(u)=>x+u*s*dir
 for(const [u,v,f] of [[340,-520,f1],[-525,-660,f2],[195,-660,f1]] as any){light(c,X(u),y+v*s,260*s,'#5a8aff',.9*a*f);light(c,X(u),y+v*s,90*s,'#e8f0ff',.9*a*f)}
 light(c,X(0),y-300*s,1100*s,'#3a6aff',.16*a*(ph?1:.6))
 // reflections on the wet road
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.35*a*(ph?1:.5)
 const g=c.createRadialGradient(X(0),y+30*s,10,X(0),y+30*s,700*s);g.addColorStop(0,'#5a8aff');g.addColorStop(1,'#5a8aff00');c.fillStyle=g;c.beginPath();c.ellipse(X(0),y+30*s,700*s,70*s,0,0,7);c.fill();c.restore()
 // headlight beam
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.4*a;const hx=X(560),hy=y-210*s
 const b=c.createLinearGradient(hx,0,hx+dir*900*s,0);b.addColorStop(0,'#fff6d0');b.addColorStop(1,'#fff6d000');c.fillStyle=b
 c.beginPath();c.moveTo(hx,hy-20*s);c.lineTo(hx+dir*900*s,hy-120*s);c.lineTo(hx+dir*900*s,y+40*s);c.lineTo(hx,hy+20*s);c.closePath();c.fill();c.restore()
 light(c,hx,hy,140*s,'#fff6d0',.8*a)}
// ===================== CORRIDOR =====================
export const FLOOR=1400, WALLBASE=1080, CEIL=200, VPX=1300, VPY=700
export const hcS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const OPDOOR={x0:1040,x1:1560,top:380,base:1080}, STRETCHER_Y=1330
export const STAND=[[560,1400],[1300,1420],[2050,1400]], CHAIRS=[220,420,620], CHAIR_SEAT=980, CHAIR_FEET=1110
export const NEONS=[[400,70],[1300,70],[2200,70]], OPSIGN=[1300,300], CLOCKH=[2280,420]
function corrBuild(c,j,P,tod:TOD){
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){r(-320,-320,LW+640,LH+640,'#dfe8e4',0);return}
 if(j===1){
  r(-320,-320,LW+640,CEIL+320,grad(0,-320,0,CEIL,'#c8d2d0','#e4ecea'),0);for(let x=-320;x<LW+320;x+=200)line('#bcc6c4',3,x,-320,x,CEIL-20)
  for(let y=-200;y<CEIL;y+=110)line('#bcc6c4',3,-320,y,LW+320,y)
  r(-320,CEIL-20,LW+640,24,'#f4f8f6',5)
  for(const [x,y] of NEONS){r(x-220,y-14,440,40,'#f6fcff',5,10);r(x-200,y+16,400,8,'#d4e4ea',0)}
  // walls: pale mint + white tiles upper, green tiles dado
  r(-320,CEIL+4,LW+640,WALLBASE-CEIL,'#eef5f2',0)
  for(let y=CEIL+40;y<620;y+=60)line('#dce8e4',2,-320,y,LW+320,y);for(let x=-320;x<LW+320;x+=60)line('#dce8e4',2,x,CEIL+4,x,620)
  r(-320,620,LW+640,WALLBASE-620,'#7cc4a4',0)
  for(let y=620;y<WALLBASE;y+=50)line('#5aa888',3,-320,y,LW+320,y);for(let x=-320;x<LW+320;x+=50)line('#5aa888',3,x,620,x,WALLBASE)
  r(-320,612,LW+640,16,'#3e8a6a',4)
  // bumper rail
  r(-320,860,LW+640,34,'#c8925a',5,8);r(-320,860,LW+640,10,'#d8a46a',0)
  // --- OP double door
  const D=OPDOOR;r(D.x0-40,D.top-40,D.x1-D.x0+80,D.base-D.top+40,'#c8d0d4',6)
  for(const [dx0,dx1] of [[D.x0,(D.x0+D.x1)/2],[(D.x0+D.x1)/2,D.x1]]){r(dx0+4,D.top,dx1-dx0-8,D.base-D.top,'#b8d8e0',6,4)
   const cx=(dx0+dx1)/2;o(cx,D.top+200,78,78,'#ffffff',8);glow(cx,D.top+200,90,'#ffffffcc');o(cx,D.top+200,78,78,'',8)
   c.save();c.beginPath();c.arc(cx,D.top+200,74,0,7);c.clip();o(cx+(cx<1300?40:-40),D.top+150,60,22,'#e8eef0',4);line('#9aa4ae',6,cx+(cx<1300?40:-40),D.top+128,cx+(cx<1300?40:-40),D.top+40);c.restore()
   r(dx0+30,D.base-160,dx1-dx0-60,120,'#a8c4cc',4,4);r(cx-12,D.top+460,24,110,'#9aa4ae',4,8)}
  r(D.x0+60,D.top+300,D.x1-D.x0-120,110,'#ffffff',5,8);r(D.x0+60,D.top+300,D.x1-D.x0-120,40,'#e3262f',0);r(D.x0+60,D.top+300,D.x1-D.x0-120,110,'',5,8)
  txt('OP',1300,D.top+321,32,'#ffffff',0);txt('Zutritt verboten',1300,D.top+378,34,'#211424',0)
  // lit OP box above the door
  r(OPSIGN[0]-150,OPSIGN[1]-50,300,90,'#3a1a1e',6,10);r(OPSIGN[0]-136,OPSIGN[1]-38,272,66,'#ff3a3a',0,8);txt('OP',OPSIGN[0],OPSIGN[1]-4,56,'#ffffff','#8a1010')
  // --- left: hanging NOTAUFNAHME sign, chairs, sanitizer
  line('#9aa4ae',5,330,CEIL,330,290);line('#9aa4ae',5,830,CEIL,830,290);r(240,290,680,110,'#e3262f',6,12);txt('NOTAUFNAHME',610,347,62,'#ffffff',0);p('#ffffff',0,270,347,330,312,330,382)
  r(80,500,90,150,'#f4f8f6',5,10);r(105,540,40,40,'#5ac8e8',4,6);txt('Hände',125,612,18,'#211424',0,'800 ')
  for(const x of CHAIRS){r(x-70,CHAIR_SEAT-170,140,140,'#2a7ac8',6,20);line('#3a3e4a',8,x-50,CHAIR_SEAT+10,x-56,CHAIR_FEET);line('#3a3e4a',8,x+50,CHAIR_SEAT+10,x+56,CHAIR_FEET)}
  for(const x of CHAIRS)r(x-80,CHAIR_SEAT,160,30,'#2a7ac8',5,10)
  line('#3a3e4a',10,CHAIRS[0]-80,CHAIR_SEAT+40,CHAIRS[2]+80,CHAIR_SEAT+40)
  // --- right: side door STATION 3, clock, wheelchair
  r(1840,520,300,560,'#e4ecea',6,4);r(1860,540,260,540,'#c8e0e8',5,4);r(2080,800,20,60,'#9aa4ae',4,6);r(1890,580,200,60,'#ffffff',4,6);txt('STATION 3',1990,611,30,'#2a7ac8',0)
  o(CLOCKH[0],CLOCKH[1],70,70,'#ffffff',7);for(let k=0;k<12;k++){const a=k/12*Math.PI*2;line(INK,k%3?3:6,CLOCKH[0]+Math.cos(a)*56,CLOCKH[1]+Math.sin(a)*56,CLOCKH[0]+Math.cos(a)*(k%3?48:42),CLOCKH[1]+Math.sin(a)*(k%3?48:42))}
  line(INK,8,CLOCKH[0],CLOCKH[1],CLOCKH[0]-20,CLOCKH[1]-30);line(INK,5,CLOCKH[0],CLOCKH[1],CLOCKH[0]+40,CLOCKH[1]+8)
  // wheelchair
  {const wx=2420,wy=1100;o(wx,wy-90,90,90,'',10,0,'#3a3e4a');o(wx,wy-90,90,90,'',4);o(wx,wy-90,14,14,'#9aa4ae',4);r(wx-60,wy-220,140,24,'#2a2e3a',5,6);r(wx+50,wy-360,30,160,'#2a2e3a',5,6);line('#9aa4ae',8,wx-70,wy-200,wx-120,wy-20);o(wx-120,wy-18,18,18,'#3a3e4a',4)}
  // floor: pale green-grey vinyl, reflections
  r(-320,WALLBASE,LW+640,LH-WALLBASE+320,grad(0,WALLBASE,0,LH,'#b4c4be','#c8d6d0','#d4e0da'),0)
  const kk=(LH+40-VPY)/(WALLBASE-VPY);c.save();c.globalAlpha=.45;for(let x=-1900;x<=LW+1900;x+=220)line('#9aaca6',3,x,WALLBASE,VPX+(x-VPX)*kk,LH+40)
  for(const y of [1110,1150,1205,1280,1380,1500])line('#9aaca6',3,-320,y,LW+320,y);c.restore()
  c.save();c.globalAlpha=.25;for(const [x] of NEONS)o(x,1280,320,50,'#ffffff',0);o(1300,1140,300,30,'#ffffff',0);c.restore()
  r(-320,WALLBASE-24,LW+640,26,'#3e8a6a',5)
 }
 if(j===2){c.save();c.filter='blur(4px)';line('#9aa4ae',14,60,1700,60,1100);line('#9aa4ae',10,-20,1100,140,1100);r(110,1110,60,120,'#d8f0ff',5,20);r(2420,1260,400,70,'#c8ccd4',8,8);r(2460,1330,24,300,'#9aa4ae',6);c.restore()}
}
for(const tod of TODS)registerLoc(hospitalCorrKind(tod),(c,j,P)=>corrBuild(c,j,P,tod))
export function chairFront(c,x){const {r}=pen(c);r(x-80,CHAIR_SEAT,160,30,'#2a7ac8',5,10)}
export function corrLights(c,a=1,t=0){for(const [x,y] of NEONS){light(c,x,y+20,560,'#eafaff',.3*a);light(c,x,y+20,160,'#ffffff',.45*a)}
 light(c,OPSIGN[0],OPSIGN[1],260,'#ff3a3a',(.45+.1*Math.sin(t*3))*a)
 for(const cx of [(OPDOOR.x0*3+OPDOOR.x1)/4,(OPDOOR.x0+OPDOOR.x1*3)/4])light(c,cx,OPDOOR.top+200,220,'#ffffff',.4*a)}
// ===================== OP ROOM =====================
export const TABLE={x:1300,y:1250,top:1010}, OPLAMP=[1300,330], MONITOR={x0:1930,x1:2330,y0:420,y1:700}
function opBuild(c,j,P){
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){r(-320,-320,LW+640,LH+640,'#2a5a50',0);return}
 if(j===1){
  r(-320,-320,LW+640,CEIL+320,'#cfdcd8',0);r(-320,CEIL-20,LW+640,24,'#e4ecea',5)
  r(-320,CEIL+4,LW+640,WALLBASE-CEIL,grad(0,CEIL,0,WALLBASE,'#6ab89a','#4ea084'),0)
  for(let y=CEIL+60;y<WALLBASE;y+=70)line('#459478',3,-320,y,LW+320,y);for(let x=-320;x<LW+320;x+=70)line('#459478',3,x,CEIL+4,x,WALLBASE)
  // monitor (ECG drawn by ecg())
  const M=MONITOR;r(M.x0-20,M.y0-20,M.x1-M.x0+40,M.y1-M.y0+40,'#2a2e3a',6,14);r(M.x0,M.y0,M.x1-M.x0,M.y1-M.y0,'#08140e',4,6);line('#9aa4ae',10,(M.x0+M.x1)/2,M.y1+20,(M.x0+M.x1)/2,1080)
  // cabinets + gas cylinders left
  r(120,520,520,560,'#d8e4e0',6,6);for(let k=0;k<3;k++)r(140+k*170,540,160,520,'#c4d4d0',5,4);for(let k=0;k<3;k++)r(200+k*170,780,40,14,'#5a6370',3,6)
  for(const [x,col] of [[760,'#3a8ae0'],[850,'#ffffff'],[940,'#3ac86a']] as any){r(x-36,680,72,400,col,6,30);r(x-14,650,28,40,'#9aa4ae',4,6)}
  // instrument trolley right
  r(1700,900,360,24,'#c8ccd4',5,6);for(let k=0;k<6;k++)line('#9aa4ae',6,1730+k*55,890,1750+k*55,860);line('#9aa4ae',8,1720,924,1720,1100);line('#9aa4ae',8,2040,924,2040,1100)
  // floor
  r(-320,WALLBASE,LW+640,LH-WALLBASE+320,grad(0,WALLBASE,0,LH,'#9ab4ac','#b4c8c2'),0)
  const kk=(LH+40-VPY)/(WALLBASE-VPY);c.save();c.globalAlpha=.4;for(let x=-1900;x<=LW+1900;x+=240)line('#7a948c',3,x,WALLBASE,VPX+(x-VPX)*kk,LH+40);c.restore()
  r(-320,WALLBASE-24,LW+640,26,'#2e7a5e',5)
  c.save();c.globalAlpha=.3;o(TABLE.x,1180,700,90,'#ffffff',0);c.restore()
  // lamp arm from the ceiling (the lamp itself: opLamp in the layer)
  line(INK,26,OPLAMP[0],-320,OPLAMP[0],OPLAMP[1]-120);line('#c8ccd4',16,OPLAMP[0],-320,OPLAMP[0],OPLAMP[1]-120)
  opLamp(c,OPLAMP[0],OPLAMP[1],1,1,0)
 }
 if(j===2){c.save();c.filter='blur(5px)';r(-200,1200,380,60,'#c8ccd4',8,10);line('#9aa4ae',14,0,1260,0,1700);r(2500,1150,60,500,'#9aa4ae',8);o(2530,1140,120,40,'#e8eef0',8);c.restore()}
}
registerLoc(hospitalOpKind(),(c,j,P)=>opBuild(c,j,P))
export function opLights(c,a=1,t=0){light(c,OPLAMP[0],OPLAMP[1]+40,700,'#ffffff',.35*a);light(c,TABLE.x,TABLE.top,600,'#fffaf0',.3*a);light(c,(MONITOR.x0+MONITOR.x1)/2,(MONITOR.y0+MONITOR.y1)/2,300,'#3aff8a',.12*a)}
// ECG heart line on the OP monitor (mid coords). bpm 0 = flat line (drama).
export function ecg(c,t,bpm=80){const M=MONITOR,{txt}=pen(c);c.save();c.beginPath();c.rect(M.x0+10,M.y0+10,M.x1-M.x0-20,M.y1-M.y0-20);c.clip()
 c.lineWidth=6;c.strokeStyle='#3aff8a';c.lineJoin='round';c.beginPath();const y0=(M.y0+M.y1)/2+30,per=bpm>0?60/bpm:99
 for(let x=M.x0+10;x<M.x1-10;x+=4){const tt=t-(M.x1-x)/300,ph=((tt%per)+per)%per/per;let y=y0
  if(bpm>0){if(ph>.1&&ph<.14)y-=20;else if(ph>.2&&ph<.23)y+=20;else if(ph>=.23&&ph<.27)y-=120*(1-Math.abs(ph-.25)/.02);else if(ph>.27&&ph<.3)y+=30;else if(ph>.45&&ph<.55)y-=22*Math.sin((ph-.45)/.1*Math.PI)}
  if(x===M.x0+10)c.moveTo(x,y);else c.lineTo(x,y)}
 c.stroke();txt(bpm>0?String(bpm):'0',M.x1-70,M.y0+50,46,'#3aff8a',0);c.restore()}
// round OP lamp: (x,y) centre, s scale (1 ≈ 380 px wide), on 0..1
export function opLamp(c,x,y,s=1,on=1,t=0){const {o,r,glow}=pen(c);c.save();c.translate(x,y);c.scale(s,s)
 c.save();c.globalAlpha=.3;o(0,40,200,30,'#000',0);c.restore()
 c.beginPath();c.moveTo(-190,30);c.quadraticCurveTo(-180,-90,0,-110);c.quadraticCurveTo(180,-90,190,30);c.closePath();c.fillStyle='#e8eef0';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke()
 o(0,30,190,44,'#c8d0d4',7)
 for(let k=0;k<6;k++){const a=k/6*Math.PI*2;o(Math.cos(a)*110,30+Math.sin(a)*24,30,10,on>0?'#ffffff':'#9aa4ae',4)}
 o(0,30,34,12,on>0?'#ffffff':'#9aa4ae',4);r(-10,-170,20,70,'#9aa4ae',5)
 if(on>0){glow(0,40,260,'rgba(255,255,255,'+(.8*on)+')')}
 c.restore()}
// ===================== STRETCHER + LYING PERSON =====================
// rolling stretcher, side view. (x,y) = centre of the wheel base line, s depth scale (hcS(y) / rdS(y)). Mattress top = y − 300*s.
export function stretcher(c,x,y,s=1,table=false){const {r,line,o}=pen(c);c.save();c.translate(x,y);c.scale(s,s)
 c.save();c.globalAlpha=.3;o(0,4,360,20,'#1a1020',0);c.restore()
 if(table){r(-60,-270,120,240,'#9aa4ae',6,6);r(-200,-40,400,40,'#5a6370',6,8)}
 else{line(INK,14,-280,-40,240,-250);line(INK,14,-280,-250,240,-40);line('#c8ccd4',8,-280,-40,240,-250);line('#c8ccd4',8,-280,-250,240,-40)
  r(-310,-50,620,16,'#9aa4ae',5,6);for(const wx of [-280,240]){line(INK,6,wx,-34,wx,-20);o(wx,-14,16,16,'#2a2a32',4)}}
 r(-340,-280,680,40,'#9aa4ae',6,8);r(-330,-300,660,30,table?'#4ea084':'#e8f0f4',5,12)
 if(!table){line(INK,8,-340,-260,-380,-380);line('#c8ccd4',4,-340,-260,-380,-380)}
 c.restore()}
// person lying on the stretcher / OP table. h = standing height at that depth (560*hcS(y)). draw(c,x,y,h,t,o) = character function.
export function onStretcher(c,x,y,s,t,o:any={},draw:any=brunoKit){const h=560*s,top=y-300*s,L=h
 stretcher(c,x,y,s,!!o.table)
 const oo={pose:'idle',...o};delete oo.table;delete oo.sheet
 c.save();c.translate(x+L*.46,top-h*.17);c.rotate(-Math.PI/2);draw(c,0,0,h,t,oo);c.restore()
 if(o.sheet!==false){const {p}=pen(c);c.save();c.lineJoin='round';const x0=x-L*.16,x1=x+L*.5
  c.beginPath();c.moveTo(x0,top-h*.27);c.quadraticCurveTo((x0+x1)/2,top-h*.36,x1-20*s,top-h*.2);c.quadraticCurveTo(x1+30*s,top-h*.05,x1+10*s,top+30*s);c.lineTo(x0-10*s,top+30*s);c.quadraticCurveTo(x0-30*s,top-h*.1,x0,top-h*.27);c.closePath()
  c.fillStyle=o.table?'#6ab89a':'#8ac8e8';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
  c.globalAlpha=.3;c.beginPath();c.moveTo(x0+40*s,top-h*.16);c.lineTo(x1-60*s,top-h*.12);c.moveTo(x0+80*s,top-h*.04);c.lineTo(x1-20*s,top-h*.02);c.lineWidth=4;c.strokeStyle='#ffffff';c.stroke();c.restore()}}
