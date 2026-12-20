// hqMIL — head office of the invented supermarket chain "FRISCHMARKT" (day 50, 18:00, late golden light). Two kinds:
//  'hqMIL'     modern bright MEETING ROOM. layer 0: floor-to-ceiling window wall, city at golden evening (warm sky, towers with first
//              lit windows, low sun right). layer 1: white walls left/right, big green FRISCHMARKT logo wall (left), BIG WALL CLOCK
//              WITHOUT HANDS (CLOCK — the scene draws the hands with hqClockHands), light-oak meeting table across the room with white
//              chairs behind it, glass water bottles, a screen with a supplier chart (right), tall plants, ceiling light panels.
//              Seated people stand BEHIND the table (feet MGR/GUEST) → tableFront(c) after them hides their legs (inside v.mid).
//              layer 2: blurred plant leaves bottom-left, glass partition edge bottom-right.
//  'hqOutMIL'  the glass HQ building from the plaza (golden evening): blue-green glass facade, huge FRISCHMARKT sign on the roof
//              edge, glass entrance with sliding doors (DOOR), flags, planters, deep paved plaza (depth-scaled: hqS(y)).
// Colour key: fresh FRISCHMARKT green + white + light oak, warm golden window light. Text German only.
// Camera: 'hqMIL' Z ≥ .8 (fx 1250..1350 at .8); 'hqOutMIL' Z ≥ .9 (far-layer sky would show its edge at the top corners below that).
import {registerLoc,LW,LH} from '../kit'
const INKC='#211424',GREEN='#2fae4e',DGREEN='#1d7a36'
// ---- meeting room (layer 1 coords)
export const FLOOR=1430                                     // feet line of standing people (h 640)
export const TABLE={x0:620,x1:2000,top:1130,front:1180}     // oak table: top surface y top..front, front panel to the floor
export const MGR=[1640,1400,600],GUEST=[980,1400,600]       // seated manager (right) / guest (left) — draw before tableFront
export const PAPERS=[1560,1150],JARSPOT=[1180,1150]         // where the scene puts the contract papers / the jar box on the table top
export const CLOCK={x:400,y:560,r:170}                      // wall clock (layer 1) — face only; hands via hqClockHands(c,h,m,s)
export const LOGO=[400,250],SCREEN={x:2200,y:380,w:420,h:300},SUNH=[2150,560] // logo centre, screen panel, sun on layer 0
// ---- exterior (layer 1 coords)
export const HVP=880, HFLOOR=1430
export const hqS=(y:number)=>Math.max(.05,(y-HVP)/(HFLOOR-HVP))   // character height = 640*hqS(y)
export const DOOR={x:1500,y:1110,w:420,h:330}                    // entrance (centre x, base y on the plaza, w, h)
export const PATHO=[[300,1440],[900,1300],[1300,1190],[1500,1112]] // walking line across the plaza towards the door (front → door)

// leaf logo (green drop + white leaf) + wordmark
function logo(P,x,y,s,word=true){const {o,p,line,txt}=P
 o(x-(word?250:0)*s,y,62*s,62*s,GREEN,6*s);p('#ffffff',0,x-(word?250:0)*s-30*s,y+30*s,x-(word?250:0)*s+34*s,y-34*s,x-(word?250:0)*s+20*s,y+20*s)
 line(GREEN,5*s,x-(word?250:0)*s-26*s,y+26*s,x-(word?250:0)*s+20*s,y-20*s)
 if(word){txt('FRISCHMARKT',x+60*s,y-6*s,74*s,DGREEN,0);txt('Frisch für alle.',x+60*s,y+52*s,30*s,'#5a6a60',0,'700 ')}}
export function hqLogo(c,P,x,y,s,word=true){logo(P,x,y,s,word)}
// wall clock hands (call inside v.mid with the time); second hand optional (s<0 = none)
export function hqClockHands(c,h,m,s=-1,X=CLOCK.x,Y=CLOCK.y,R=CLOCK.r){c.save();c.lineCap='round';c.strokeStyle=INKC
 const ha=((h%12)+m/60)/12*Math.PI*2-Math.PI/2,ma=m/60*Math.PI*2-Math.PI/2
 c.lineWidth=R*.09;c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(ha)*R*.5,Y+Math.sin(ha)*R*.5);c.stroke()
 c.lineWidth=R*.06;c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(ma)*R*.78,Y+Math.sin(ma)*R*.78);c.stroke()
 if(s>=0){const sa=s/60*Math.PI*2-Math.PI/2;c.strokeStyle='#e5302a';c.lineWidth=R*.025;c.beginPath();c.moveTo(X-Math.cos(sa)*R*.15,Y-Math.sin(sa)*R*.15);c.lineTo(X+Math.cos(sa)*R*.85,Y+Math.sin(sa)*R*.85);c.stroke()}
 c.fillStyle=INKC;c.beginPath();c.arc(X,Y,R*.07,0,7);c.fill();c.restore()}
// table front (oak panel to the floor + edge) — call after the seated people (inside v.mid)
export function tableFront(c){const g=c;g.save();g.lineJoin='round'
 const {x0,x1,top,front}=TABLE
 g.beginPath();g.rect(x0,top,x1-x0,front-top);g.fillStyle='#e2c08e';g.fill();g.lineWidth=7;g.strokeStyle=INKC;g.stroke()
 g.globalAlpha=.4;g.fillStyle='#fff6e0';g.fillRect(x0+40,top+8,x1-x0-80,10);g.globalAlpha=1
 const gr=g.createLinearGradient(0,front,0,1430);gr.addColorStop(0,'#c99c62');gr.addColorStop(1,'#a87a46')
 g.beginPath();g.rect(x0+30,front,x1-x0-60,1430-front);g.fillStyle=gr;g.fill();g.lineWidth=7;g.stroke()
 g.strokeStyle='#8a5e30';g.lineWidth=3;for(let k=1;k<6;k++){g.beginPath();g.moveTo(x0+30+k*(x1-x0-60)/6,front+20);g.lineTo(x0+30+k*(x1-x0-60)/6,1410);g.stroke()}
 g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse((x0+x1)/2,1436,(x1-x0)/2+40,16,0,0,7);g.fill()
 // glass water bottles + glasses on the top
 for(const [x,y] of [[860,1132],[1880,1132]]){g.globalAlpha=.75;g.fillStyle='#bfe8f4';g.beginPath();g.roundRect(x-20,y-110,40,110,10);g.fill();g.globalAlpha=1;g.lineWidth=5;g.strokeStyle=INKC;g.stroke()
  g.beginPath();g.roundRect(x-12,y-134,24,26,5);g.fillStyle='#2fae4e';g.fill();g.stroke()
  g.globalAlpha=.7;g.fillStyle='#d8f2fa';g.beginPath();g.roundRect(x+40,y-60,32,60,6);g.fill();g.globalAlpha=1;g.stroke()}
 g.restore()}

registerLoc('hqMIL',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-320,-20,LW+640,LH+40,grad(0,0,0,1100,'#5a78c0','#a58ac8','#ffb07a','#ffd890','#fff0c0'),0)
  glow(SUNH[0],SUNH[1],700,'#ffd27acc');o(SUNH[0],SUNH[1],96,96,'#fff2c0',0)
  for(const [x,y,w] of [[300,260,240],[1000,200,200],[1600,320,260],[2500,240,220],[-100,420,200]]){o(x,y,w,24,'#ffc8b4aa',0);o(x+w*.3,y-14,w*.4,20,'#ffe0c8aa',0)}
  for(let x=-320;x<LW+320;){const w=70+rnd()*120,h=160+rnd()*240;r(x,1020-h,w,h+80,'#b48aac',3);x+=w+12}
  rnd();for(const [x,w,h] of [[-300,220,560],[-60,170,420],[140,240,640],[420,160,480],[600,250,700],[900,180,520],[1120,140,420],[1290,210,600],[2260,200,640],[2480,170,460],[2660,220,560]]){const y=1060-h
   r(x,y,w,h+40,grad(x,0,x+w,0,'#3a4a7a','#2a3460'),5);r(x+w*.7,y,w*.3,h+40,'#ffb06a44',0)
   for(let a=0;a<Math.floor(w/34)-1;a++)for(let b=0;b<Math.floor(h/46)-1;b++)if(rnd()<.35)r(x+18+a*34,y+24+b*46,16,22,rnd()<.5?'#ffd77a':'#ffe9b0',0)}
  r(-320,1040,LW+640,60,'#8a6a8a',0)
  // window mullions + ceiling band + sill (the glass wall)
  c.save();c.globalAlpha=.09;for(let k=0;k<10;k++)p('#ffffff',0,k*330-300,0,k*330-160,0,k*330-480,1080,k*330-620,1080);c.restore()
  for(let x=-300;x<LW+300;x+=360){r(x-10,60,20,1040,'#e8ecef',4)}
  r(-320,-20,LW+640,96,'#f2f4f2',5);r(-320,1000,LW+640,110,'#e8ecef',5);line('#c8ced2',4,-320,1012,LW+320,1012)
 }
 if(j===1){
  // ceiling with light panels
  r(-320,-40,LW+640,120,'#f6f7f5',6);for(const x of [500,1000,1500,2000])r(x-150,40,300,26,'#fffbe8',4,6)
  // floor: light grey stone with warm sun streaks
  r(-320,1060,LW+640,480,grad(0,1060,0,1500,'#dcdcd6','#c6c6c0','#b8b8b2'),6)
  c.save();c.globalAlpha=.35;for(let k=0;k<4;k++)p('#ffe0a0',0,900+k*360,1064,1060+k*360,1064,1300+k*420,1500,1060+k*420,1500);c.restore()
  for(const y of [1130,1230,1360])line('#a8a8a240',3,-320,y,LW+320,y)
  for(let x=-600;x<LW+600;x+=280)line('#a8a8a230',3,x,1064,(x-1300)*1.6+1300,1500)
  // left wall: white, logo + big wall clock
  r(-320,-40,1020,1110,grad(-320,0,700,0,'#f4f5f1','#e6e8e2'),7);r(-320,1040,1020,30,'#d0d2cc',5)
  r(-60,120,920,250,'#ffffff',6,18);logo(P,LOGO[0],LOGO[1],1)
  // clock: white face, ink rim, ticks, numbers 12/3/6/9 (no hands)
  const C=CLOCK;o(C.x,C.y+10,C.r+22,C.r+22,'rgba(0,0,0,.12)',0);o(C.x,C.y,C.r+18,C.r+18,'#3a4048',8);o(C.x,C.y,C.r,C.r,'#ffffff',6)
  for(let k=0;k<60;k++){const a=k/60*Math.PI*2,l=k%5?C.r*.06:C.r*.14;line(INKC,k%5?3:7,C.x+Math.cos(a)*(C.r-8),C.y+Math.sin(a)*(C.r-8),C.x+Math.cos(a)*(C.r-8-l),C.y+Math.sin(a)*(C.r-8-l))}
  for(const [n,a] of [['12',-Math.PI/2],['3',0],['6',Math.PI/2],['9',Math.PI]])txt(n,C.x+Math.cos(a)*C.r*.68,C.y+Math.sin(a)*C.r*.68,C.r*.22,INKC,0)
  txt('FRISCHMARKT',C.x,C.y+C.r*.36,C.r*.09,DGREEN,0,'800 ')
  // potted tall plant at the left wall
  r(560,920,140,150,'#f4f4f0',6,14);for(const [dx,dy,a] of [[-60,-160,-.5],[50,-200,.4],[-20,-300,-.1],[80,-90,.8],[-90,-80,-.9]]){line('#2f6a34',5,630,930,630+dx*.8,930+dy*.8);o(630+dx,930+dy,48,24,'#3f9a4c',5,a)}
  // right wall with the screen + chart
  r(2300,-40,620,1110,grad(2300,0,2920,0,'#e6e8e2','#f4f5f1'),7);r(2300,1040,620,30,'#d0d2cc',5)
  const S=SCREEN;r(S.x-14,S.y-14,S.w+28,S.h+28,'#22262c',7,10);r(S.x,S.y,S.w,S.h,grad(S.x,S.y,S.x,S.y+S.h,'#f6fbf6','#e2efe4'),0)
  txt('LIEFERANTEN 2027',S.x+S.w/2,S.y+38,28,DGREEN,0)
  for(let k=0;k<5;k++){const hh=[90,140,110,190,230][k];r(S.x+50+k*70,S.y+S.h-30-hh,46,hh,k===4?GREEN:'#9fd8a8',4,4)}
  line(INKC,4,S.x+30,S.y+S.h-28,S.x+S.w-30,S.y+S.h-28)
  // chairs behind the table (white shells)
  for(const x of [800,980,1160,1460,1640,1820]){r(x-70,900,140,230,'#ffffff',6,46);r(x-50,920,100,40,'#eef0ee',0,20)}
  // pendant light over the table
  line(INKC,4,1300,60,1300,520);p('#f4f4f0',6,1060,560,1540,560,1480,520,1120,520);glow(1300,640,420,'#fff2c855')
  // table top (the front panel = tableFront)
  const T=TABLE;p('#efd2a4',7,T.x0+50,T.top-50,T.x1-50,T.top-50,T.x1,T.top,T.x0,T.top)
  tableFront(c)
 }
 if(j===2){for(const [x,y,a] of [[-60,1420,-.5],[80,1490,.3],[-90,1290,-.9],[170,1410,.8]])o(x,y,170,70,'#2f7a3a',7,a)
  c.save();c.globalAlpha=.35;r(2400,900,400,700,'#cfeef5',6);c.restore();line('#ffffff',8,2440,940,2440,1500)}
})

registerLoc('hqOutMIL',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 if(j===0){
  r(-320,-20,LW+640,LH+40,grad(0,0,0,1000,'#4a6ab8','#9a86c4','#ff9e74','#ffd28a','#fff0c0'),0)
  glow(2250,700,800,'#ffcf7acc');o(2250,700,110,110,'#fff2c0',0)
  for(const [x,y,w] of [[200,240,260],[900,180,220],[1700,300,280],[2400,200,200]]){o(x,y,w,26,'#ffc8b4aa',0);o(x+w*.3,y-14,w*.4,20,'#ffe0c8aa',0)}
  for(let x=-320;x<LW+320;){const w=80+rnd()*120,h=200+rnd()*300;r(x,980-h,w,h+80,'#a888b0',3);x+=w+12}
  r(-320,960,LW+640,140,'#8a789a',0)
 }
 if(j===1){
  // the HQ building: glass facade (tall), sits on the plaza at y 1110
  const bx0=520,bx1=2380,top=-60,base=1110
  r(bx0,top,bx1-bx0,base-top,grad(bx0,0,bx1,0,'#2f7a8a','#4aa8b0','#3a8a98'),8)
  for(let x=bx0;x<bx1;x+=124)line('#1d4e5a',5,x,top,x,base)
  for(let y=top+90;y<base;y+=110)line('#1d4e5a',5,bx0,y,bx1,y)
  c.save();c.beginPath();c.rect(bx0,top,bx1-bx0,base-top);c.clip()
  c.globalAlpha=.5;for(let k=0;k<8;k++)p('#ffe8b0',0,bx0+k*280-200,top,bx0+k*280-80,top,bx0+k*280-500,base,bx0+k*280-620,base)
  c.globalAlpha=1;rnd();for(let x=bx0+10;x<bx1-100;x+=124)for(let y=top+100;y<base-150;y+=110)if(rnd()<.28)r(x+8,y+10,104,88,rnd()<.5?'#ffe6a0aa':'#fff6d0aa',0)
  // sun reflection hot spot
  glow(2000,600,500,'#fff0c088');c.restore()
  // concrete cornice band with the big sign
  r(bx0-40,250,bx1-bx0+80,190,'#f4f4f0',8,6);logo(P,1450,345,1.35)
  // ground floor: lobby glass, doors
  r(bx0,820,bx1-bx0,290,'#cfe9ec',7);for(let x=bx0;x<bx1;x+=150)line('#7aa8b0',5,x,820,x,base)
  c.save();c.globalAlpha=.5;r(bx0+30,900,bx1-bx0-60,60,'#fff6d0',0);c.restore()
  const D=DOOR;r(D.x-D.w/2-30,D.y-D.h-40,D.w+60,D.h+40,'#3a4a52',7);r(D.x-D.w/2,D.y-D.h,D.w,D.h,'#bfe6ee',6);line(INKC,6,D.x,D.y-D.h,D.x,D.y)
  glow(D.x,D.y-D.h/2,260,'#fff2c888');r(D.x-120,D.y-D.h-34,240,26,GREEN,4,4);txt('EINGANG',D.x,D.y-D.h-21,20,'#fff',0)
  // canopy over the entrance
  p('#f4f4f0',7,D.x-330,D.y-D.h-60,D.x+330,D.y-D.h-60,D.x+300,D.y-D.h-20,D.x-300,D.y-D.h-20)
  // plaza in perspective
  r(-320,base,LW+640,LH-base+20,grad(0,base,0,1500,'#c8bfae','#dcd2be','#e8dcc6'),6)
  c.save();c.globalAlpha=.35;for(let x=-2000;x<LW+2000;x+=180)line('#9a907e',3,1300+(x-1300)*.18,base,x,1500);c.restore()
  for(let y=base+20,k=0;y<1500;k++,y+=18+k*9)line('#9a907e55',3,-320,y,LW+320,y)
  c.save();c.globalAlpha=.4;p('#ffe0a0',0,1300,base,1900,base,2900,1500,1800,1500);c.restore()
  // flags + planters
  for(const [x,s] of [[700,1],[2200,1]]){line('#c9ced6',10*s,x,1130,x,620);p(x<1300?GREEN:'#ffffff',6,x,630,x+150,650,x+140,720,x,740);if(x>1300)logo(P,x+70,690,.35,false)}
  for(const [x,y,s] of [[380,1250,1],[2250,1260,1],[1000,1150,.55],[1960,1150,.55]]){r(x-110*s,y-90*s,220*s,90*s,'#9aa3ad',6,8);for(let k=0;k<5;k++)o(x-80*s+k*40*s,y-100*s,34*s,30*s,'#3f9a4c',5)}
  // lamp posts
  for(const x of [200,2500]){line('#3a3a44',12,x,1400,x,700);o(x,690,36,20,'#fff6d0',5)}
 }
 if(j===2){for(const [x,y,a] of [[-60,1440,-.5],[120,1500,.3]])o(x,y,170,70,'#2f7a3a',7,a);r(2420,1300,300,300,'#9aa3ad',7,10)}
})
