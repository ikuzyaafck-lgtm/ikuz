// bahnhofMIL — big busy main-station hall in the morning (Tag 1: people walk past the homeless Bruno as if he were air).
//  layer 0: barrel-vault glass roof with green steel ribs, the arched glass gable with a big station clock in the middle,
//           under the gable the platform zone: 2 white trains with red stripes (noses), platform canopies, signals, pigeons in the air.
//  layer 1: DEEP polished stone floor in perspective (VP y 763, s=1 at the front floor 1430) with tile joints + yellow tactile line,
//           back row of green cast-iron columns (y 915), platform gates "GLEIS 1–2 / 3–4 / 5–6", hanging departure board ABFAHRT
//           (generic destinations, no real city names), double-sided hanging clock, KIOSK (left) and BÄCKEREI (right) at the sides,
//           red ticket machines, info pillar, bins with Pfandring, pigeons, a lost glove, coffee cup litter.
//  layer 2: sparse: blurred column edge at the far left, luggage trolley corner bottom-right.
// DEPTH: people/props get smaller towards the back — use bahnS(y) as height factor (h = 640*bahnS(y)).
// Draw order rules for scenes: the shops sit at x<470 / x>2130 (y≈1040): keep far walkers (y<1040) inside x 520..2080.
// The column at Bruno's spot is NOT in the layer: draw it with bahnPillar(c,PILLAR.x,PILLAR.y) in depth order (before Bruno,
// after everyone further back). Pfand bin (with ring) likewise via bahnBin(c,BIN.x,BIN.y,s) so bottles can be pulled out of it.
// Colour key: warm cream stone + green steel + deep blue board + white/red trains, morning light falling through the roof.
// Camera: at Z .8 use fx 1200..1400, fy 760..880 (layers filled -300..LW+300). Bruno medium: Z 1.6–2.2 around SPOT.
import {registerLoc,LW,LH,INK} from '../kit'
export const BVP=763, BFLOOR=1430
export const bahnS=(y:number)=>Math.max(.05,(y-BVP)/(BFLOOR-BVP))
// SPOT: where Bruno sits on the floor (centre bottom, layer 1) next to the column PILLAR (draw pillar first); CUP: paper cup spot
export const SPOT={x:1700,y:1180},PILLAR={x:1880,y:1168},CUP={x:1555,y:1200}
// LANES: y lines for walkers (draw back to front). Far lanes 960/1020 (x 520..2080 only), near lanes pass in front of Bruno.
export const LANES=[960,1020,1100,1250,1330,1450]
// BIN: Pfand bin with bottle ring (layer 1, centre bottom) — draw with bahnBin in the scene
export const BIN={x:1150,y:1300}
// signs: departure board (layer 1, hanging), hanging clock centre (layer 1), gable clock (layer 0)
export const BOARD={x:1520,y:250,w:840,h:330},HCLOCK=[880,330],GCLOCK=[1300,380]
export const KIOSK={x:250,y:1040},BAKERY={x:2350,y:1040},GATES=[[760,'GLEIS 1–2'],[1300,'GLEIS 3–4'],[1840,'GLEIS 5–6']]
const GREEN='#2f6b5a',GREEN2='#3f8a72',CREAM='#efe3c8'
// green cast-iron column with rivets and a capital, base at (x,y), scaled by depth
export function bahnPillar(c,x,y,top=-60){const s=bahnS(y);c.save();c.lineJoin='round';c.lineWidth=Math.max(3,6*s);c.strokeStyle=INK
 const w=46*s*2.2,H=y-top
 const g=c.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,'#24574a');g.addColorStop(.35,GREEN2);g.addColorStop(1,'#1f4a3e')
 c.beginPath();c.rect(x-w/2,top,w,H);c.fillStyle=g;c.fill();c.stroke()
 c.fillStyle='#8fc2ad';c.globalAlpha=.6;c.fillRect(x-w*.2,top,w*.08,H);c.globalAlpha=1
 for(let yy=y-60*s;yy>top;yy-=140*s){c.beginPath();c.rect(x-w/2-6*s,yy-12*s,w+12*s,24*s);c.fillStyle='#24574a';c.fill();c.stroke()
  for(let k=-1;k<=1;k++){c.beginPath();c.arc(x+k*w*.3,yy,3.5*s,0,7);c.fillStyle='#bfe0d0';c.fill()}}
 c.beginPath();c.rect(x-w*.85,y-70*s,w*1.7,70*s);c.fillStyle='#24574a';c.fill();c.stroke()
 c.beginPath();c.rect(x-w*.7,y-110*s,w*1.4,40*s);c.fillStyle=GREEN;c.fill();c.stroke()
 // little poster on the column
 c.beginPath();c.rect(x-w*.42,y-560*s,w*.84,150*s);c.fillStyle='#fffaf0';c.fill();c.stroke()
 c.fillStyle='#e5302a';c.fillRect(x-w*.36,y-548*s,w*.72,34*s)
 c.font='900 '+Math.round(20*s)+'px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('FUNDBÜRO',x,y-531*s)
 c.fillStyle=INK;c.font='800 '+Math.round(16*s)+'px Montserrat, sans-serif';c.fillText('Gleis 1 →',x,y-480*s);c.fillText('7–20 Uhr',x,y-450*s)
 c.restore()}
// public bin with a Pfandring (bottle ring) around it; two bottles stand in the ring
export function bahnBin(c,x,y,s=1,bottles=2){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineWidth=6;c.strokeStyle=INK
 c.beginPath();c.ellipse(0,0,90,16,0,0,7);c.fillStyle='rgba(0,0,0,.2)';c.fill()
 c.beginPath();c.rect(-14,-140,28,140);c.fillStyle='#5a6478';c.fill();c.stroke()
 c.beginPath();c.roundRect(-70,-330,140,200,16);c.fillStyle='#e6782a';c.fill();c.stroke()
 c.beginPath();c.roundRect(-78,-346,156,30,10);c.fillStyle='#b85a1a';c.fill();c.stroke()
 c.beginPath();c.roundRect(-40,-300,80,16,8);c.fillStyle=INK;c.fill()
 c.font='900 22px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('DANKE!',0,-220)
 // ring
 c.beginPath();c.ellipse(0,-250,112,22,0,0,7);c.lineWidth=10;c.strokeStyle='#3a4352';c.stroke();c.lineWidth=4;c.strokeStyle='#9aa3b4';c.stroke()
 c.fillStyle='#2fa84f';c.beginPath();c.roundRect(-60,-188,120,30,6);c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke();c.fillStyle='#fff';c.font='900 18px Montserrat, sans-serif';c.fillText('PFAND',0,-172)
 const B=(bx,col)=>{c.save();c.translate(bx,-240);c.beginPath();c.moveTo(-11,0);c.lineTo(-11,-60);c.quadraticCurveTo(-11,-72,-4,-78);c.lineTo(-4,-96);c.lineTo(4,-96);c.lineTo(4,-78);c.quadraticCurveTo(11,-72,11,-60);c.lineTo(11,0);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke();c.fillStyle='#fff3c0';c.fillRect(-11,-44,22,14);c.restore()}
 if(bottles>0)B(-84,'#7fd98a');if(bottles>1)B(90,'#a8601a')
 c.restore()}
registerLoc('bahnhofMIL',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 const S=(x,y,s,fn)=>{c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()}
 if(j===0){
  r(-400,-400,LW+800,LH+800,grad(0,-200,0,1000,'#9fd0f4','#d8eefa','#fff6de'),0)
  // barrel vault: glass panes between green ribs (perspective arches getting smaller to the gable)
  for(let k=0;k<6;k++){const u=k/6,cx=1300,rx=1900-u*650,ry=980-u*360,by=1000-u*60
   c.save();c.globalAlpha=.25;c.beginPath();c.ellipse(cx,by,rx,ry,0,Math.PI,2*Math.PI);c.fillStyle=k%2?'#c8e6f6':'#e6f4fb';c.fill();c.restore()
   c.beginPath();c.ellipse(cx,by,rx,ry,0,Math.PI,2*Math.PI);c.lineWidth=26-k*3;c.strokeStyle=GREEN;c.stroke();c.lineWidth=4;c.strokeStyle=INK;c.stroke()}
  for(let a=-12;a<=12;a++){const x0=1300+a*170;line(GREEN,6,x0,-400,1300+a*92,350)}
  // light shafts through the roof
  c.save();c.globalAlpha=.16;for(let k=0;k<5;k++)p('#fff8d8',0,200+k*520,-300,420+k*520,-300,760+k*520,1100,380+k*520,1100);c.restore()
  // arched glass gable with a big clock
  const G={x:1300,y:760,R:720}
  c.beginPath();c.moveTo(G.x-G.R,G.y);c.arc(G.x,G.y,G.R,Math.PI,0);c.closePath();c.fillStyle=grad(0,40,0,760,'#bfe4f8','#eaf7ff','#fff2d0');c.fill();c.lineWidth=30;c.strokeStyle=GREEN;c.stroke();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
  for(let a=1;a<12;a++){const q=Math.PI+a*Math.PI/12;line(GREEN,10,G.x+160*Math.cos(q),G.y+160*Math.sin(q),G.x+G.R*Math.cos(q),G.y+G.R*Math.sin(q))}
  for(const rr of [320,520]){c.beginPath();c.arc(G.x,G.y,rr,Math.PI,0);c.lineWidth=10;c.strokeStyle=GREEN;c.stroke()}
  for(let k=0;k<9;k++)line('#ffffff88',6,G.x-560+k*120,G.y-200-((k*37)%120),G.x-520+k*120,G.y-300-((k*37)%120))
  // gable clock
  const [cx,cy]=GCLOCK;glow(cx,cy,260,'#ffffff88');o(cx,cy,140,140,GREEN,8);o(cx,cy,118,118,'#fffaf0',6)
  for(let k=0;k<12;k++){const a=k/12*Math.PI*2;line(INK,k%3?5:9,cx+Math.cos(a)*98,cy+Math.sin(a)*98,cx+Math.cos(a)*(k%3?110:88)*1,cy+Math.sin(a)*(k%3?110:88))}
  line(INK,12,cx,cy,cx+Math.cos(-Math.PI/2+ (8.25/12)*Math.PI*2)*58,cy+Math.sin(-Math.PI/2+(8.25/12)*Math.PI*2)*58)
  line(INK,8,cx,cy,cx+Math.cos(-Math.PI/2+.25*Math.PI*2)*90,cy+Math.sin(-Math.PI/2+.25*Math.PI*2)*90);line('#e5302a',4,cx,cy,cx,cy+96);o(cx,cy,10,10,INK,0)
  // side walls (stone arcades) left + right of the gable
  for(const sd of [-1,1]){const x0=sd<0?-400:G.x+G.R,x1=sd<0?G.x-G.R:LW+400
   r(x0,380,x1-x0,620,grad(0,380,0,1000,'#e9dcc0','#d6c6a4'),6)
   for(let x=x0+40;x<x1-60;x+=210){c.beginPath();c.moveTo(x,960);c.lineTo(x,640);c.arc(x+75,640,75,Math.PI,0);c.lineTo(x+150,960);c.closePath();c.fillStyle='#bfe0f2';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
    line(GREEN,5,x+75,566,x+75,960);line(GREEN,5,x,760,x+150,760)}
   r(x0,360,x1-x0,40,'#cdbb96',6)}
  // platform zone under the gable: canopies, trains, signals
  r(-400,700,LW+800,300,'#d9d2c2',0)
  for(const [x,w] of [[560,520],[1300,560],[2040,520]]){r(x-w/2,640,w,30,'#5a6478',5);for(let k=0;k<4;k++)line('#5a6478',8,x-w/2+40+k*(w-80)/3,670,x-w/2+40+k*(w-80)/3,900)}
  const train=(x,dir)=>{c.save();c.translate(x,940);c.scale(dir,1)
   c.beginPath();c.moveTo(-320,0);c.lineTo(-320,-230);c.lineTo(80,-230);c.quadraticCurveTo(230,-220,250,-90);c.lineTo(250,0);c.closePath();c.fillStyle='#f6f6f8';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke()
   c.beginPath();c.moveTo(120,-200);c.quadraticCurveTo(210,-190,226,-120);c.lineTo(120,-120);c.closePath();c.fillStyle='#2a3448';c.fill();c.stroke()
   r(-320,-70,570,26,'#e5302a',5);for(let k=0;k<4;k++)r(-300+k*100,-190,76,60,'#9fcfee',5,8)
   o(200,-40,14,10,'#fff6c0',4);c.restore()}
  train(700,1);train(1900,-1)
  for(const x of [1060,1560]){r(x-14,700,28,240,'#3a4352',5);r(x-30,640,60,90,'#2a2a38',5,10);o(x,668,13,13,'#ff4a4a',3);o(x,704,13,13,'#4fd17a',3)}
  for(let k=0;k<7;k++){const x=500+k*280,y=180+(k%3)*60;line(INK,4,x-16,y,x,y+9,x+16,y)}
  r(-400,960,LW+800,600,'#cbbd9f',0)
 }
 if(j===1){
  // deep floor: warm stone, perspective joints, darker/lighter tiles, reflections of the roof light
  r(-400,900,LW+800,700,grad(0,900,0,1520,'#d9ccb0','#eadfc6','#e2d4b6'),0)
  for(let k=-30;k<=30;k++){const xb=1300+k*200,xt=1300+(xb-1300)*(900-BVP)/(1520-BVP);line('#b8a68466',3,xt,900,xb,1520)}
  for(let y=905,d=9;y<1520;y+=d,d*=1.15)line('#b8a68455',3,-400,y,LW+400,y)
  c.save();c.globalAlpha=.22;for(let k=0;k<6;k++)p('#fffbe8',0,180+k*450,905,330+k*450,905,520+k*470,1520,240+k*470,1520);c.restore()
  for(let k=0;k<50;k++){const y=930+rnd()*570,s=bahnS(y),x=-300+rnd()*3200;c.save();c.globalAlpha=.18;o(x,y,70*s,12*s,'#a8977c',0);c.restore()}
  // yellow tactile guide line across the hall + to the gates
  c.save();c.beginPath();c.moveTo(-400,1395);c.lineTo(LW+400,1395);c.lineTo(LW+400,1420);c.lineTo(-400,1420);c.closePath();c.fillStyle='#f2c230';c.fill();c.restore()
  for(let x=-400;x<LW+400;x+=26)line('#c99a18',3,x,1398,x,1418)
  for(const [gx] of GATES as any)p('#f2c230',0,gx-10,910,gx+10,910,gx+40,1395,gx-40,1395)
  // back wall band with platform gates
  r(-400,820,LW+800,90,'#cdbb96',6)
  for(const [gx,lab] of GATES as any){r(gx-170,700,340,210,'#3a4352',7,10);r(gx-150,720,300,190,grad(0,720,0,910,'#bfe0f2','#fff2d0'),5,6)
   r(gx-200,620,400,80,'#1b2d6b',7,10);txt(lab,gx,661,42,'#ffffff',0)}
  // back row of columns (y 915) with arches between
  for(let x=-300;x<=2900;x+=270){if(Math.abs(x-1300)<60)continue;bahnPillar(c,x,915,-200)}
  // hanging departure board ABFAHRT (generic destinations)
  const B=BOARD;line('#3a4352',8,B.x+120,-200,B.x+120,B.y);line('#3a4352',8,B.x+B.w-120,-200,B.x+B.w-120,B.y)
  r(B.x-14,B.y-14,B.w+28,B.h+28,'#2a2a38',8,12);r(B.x,B.y,B.w,B.h,'#132a6a',5,8)
  r(B.x,B.y,B.w,64,'#0d1e52',0,8);txt('ABFAHRT',B.x+150,B.y+33,40,'#ffffff',0);txt('Zeit',B.x+420,B.y+33,22,'#9fb6ff',0,'800 ');txt('Gleis',B.x+B.w-70,B.y+33,22,'#9fb6ff',0,'800 ')
  const rows=[['08:12','ICE 21','Flughafen','3',''],['08:15','RE 5','Hafen','1',''],['08:17','S 3','Altstadt','2','+5'],['08:20','RB 12','Am See','6',''],['08:24','ICE 7','Nordstadt','4','']]
  c.textAlign='left';rows.forEach((R,k)=>{const y=B.y+96+k*50;c.font='800 30px Montserrat, sans-serif';c.textBaseline='middle'
   c.fillStyle='#ffffff';c.fillText(R[0],B.x+24,y);c.fillStyle='#ffd23f';c.fillText(R[1],B.x+140,y);c.fillStyle='#ffffff';c.fillText(R[2],B.x+290,y)
   if(R[4]){c.fillStyle='#ff8a3a';c.fillText(R[4],B.x+560,y)}c.textAlign='center';c.fillStyle='#ffffff';c.fillText(R[3],B.x+B.w-70,y);c.textAlign='left'
   line('#2a4590',2,B.x+10,y+25,B.x+B.w-10,y+25)})
  c.textAlign='center'
  // hanging double-sided clock
  const [hx,hy]=HCLOCK;line('#3a4352',10,hx,-200,hx,hy-110);r(hx-30,hy-118,60,20,'#3a4352',5,6)
  o(hx,hy,100,100,GREEN,8);o(hx,hy,82,82,'#fffaf0',6);for(let k=0;k<12;k++){const a=k/12*Math.PI*2;line(INK,k%3?4:8,hx+Math.cos(a)*66,hy+Math.sin(a)*66,hx+Math.cos(a)*76,hy+Math.sin(a)*76)}
  line(INK,10,hx,hy,hx+Math.cos(-Math.PI/2+.6875*Math.PI*2)*40,hy+Math.sin(-Math.PI/2+.6875*Math.PI*2)*40);line(INK,7,hx,hy,hx+62,hy);line('#e5302a',4,hx,hy,hx-20,hy+60);o(hx,hy,8,8,INK,0)
  // KIOSK (left side)
  S(KIOSK.x,KIOSK.y,bahnS(KIOSK.y)*1.25,()=>{r(-330,-640,660,640,'#f2efe8',7,10);r(-360,-760,720,130,'#1b8a6a',7,14);txt('KIOSK',0,-695,86,'#ffffff',INK)
   r(-300,-600,600,280,'#bfe0f2',6,6);for(let a=0;a<6;a++)for(let b=0;b<3;b++)r(-280+a*96,-580+b*88,80,74,['#e5302a','#ffd23f','#2fb8d0','#ffffff','#ff8ab0','#7cc55a'][(a+b*2)%6],4,4)
   r(-300,-310,600,50,'#d8c6a8',5);txt('ZEITUNGEN · SNACKS · KAFFEE',0,-285,26,INK,0)
   for(let k=0;k<4;k++){r(-290+k*80,-250,64,140,['#ff6a3d','#2fb8d0','#ffd23f','#7cc55a'][k],4,8)}
   r(40,-250,250,240,'#dfe8ee',6,8);for(let k=0;k<3;k++)for(let m=0;m<4;m++)r(56+m*58,-236+k*72,44,60,['#e5302a','#7fd98a','#ffcf3f'][(k+m)%3],3,8);txt('KÜHL',165,-30,20,'#2b5fd0',0)})
  // BÄCKEREI (right side)
  S(BAKERY.x,BAKERY.y,bahnS(BAKERY.y)*1.25,()=>{r(-330,-640,660,640,'#fbf2e2',7,10);r(-360,-760,720,130,'#c4561e',7,14);txt('BÄCKEREI',0,-695,72,'#ffffff',INK)
   r(-300,-600,600,250,'#fff8e6',6,8);for(let s=0;s<3;s++){r(-290,-430+s*-60,580,10,'#b8a684',3);for(let k=0;k<8;k++)o(-250+k*70,-450-s*60,28,20,['#d8892a','#c4561e','#e9b25a'][(k+s)%3],4)}
   r(-300,-340,600,320,'#f2e2c8',6,6);r(-280,-320,240,70,'#ffe14d',4,6);txt('BRÖTCHEN',-160,-298,22,'#e5302a',0);txt('0,45 €',-160,-270,26,'#211424',0)
   r(30,-320,250,70,'#ffe14d',4,6);txt('BREZEL',155,-298,22,'#e5302a',0);txt('0,90 €',155,-270,26,'#211424',0)
   for(let k=0;k<3;k++){c.save();c.globalAlpha=.5;line('#ffffff',8,-200+k*200,-620,-190+k*200+10*Math.sin(k),-700);c.restore()}})
  // red ticket machines + info pillar (back, between the gates)
  for(const x of [1040,1110]){S(x,960,bahnS(960),()=>{r(-40,-260,80,260,'#e5302a',6,8);r(-30,-240,60,60,'#132a6a',4,4);r(-24,-160,48,40,'#dfe4ec',3,4)})}
  S(1080,960,bahnS(960),()=>txt('FAHRKARTEN',0,-300,34,'#e5302a',INK))
  S(1560,980,bahnS(980),()=>{r(-30,-420,60,420,'#1b2d6b',6,10);o(0,-450,50,50,'#1b2d6b',6);txt('i',0,-450,60,'#ffffff',0)})
  // litter, glove, pigeons
  S(980,1360,1,()=>{c.save();c.rotate(.5);r(-18,-40,36,48,'#ffffff',4,4);r(-18,-40,36,12,'#c4561e',0);c.restore()})
  S(2050,1300,bahnS(1300),()=>{o(0,-10,30,14,'#7a3a6a',4);for(let k=0;k<4;k++)o(-24+k*14,-24,6,12,'#7a3a6a',3)})
  const pig=(x,y,d)=>S(x,y,bahnS(y),()=>{c.scale(d,1);o(0,-30,36,24,'#9aa0b4',5);o(30,-52,16,16,'#9aa0b4',5);p('#ffb43c',3,44,-54,58,-50,44,-46);o(34,-55,3,3,INK,0);line('#e06a50',4,-6,-8,-10,0);line('#e06a50',4,8,-8,10,0)})
  pig(1420,1340,-1);pig(1490,1356,1);pig(760,1220,1)
  // side walls (far edges) so the frame never ends in nothing at Z .8
  for(const sd of [-1,1]){const x0=sd<0?-400:2560,x1=sd<0?40:3000;r(x0,-300,x1-x0,1210,grad(0,-300,0,910,'#d6c6a4','#e9dcc0'),6);for(let y=-200;y<900;y+=110)line('#bfae8a',4,x0,y,x1,y)}
 }
 if(j===2){
  c.save();r(-300,-300,330,1900,grad(-300,0,30,0,'#1f4a3e','#3f8a72','#24574a'),8);for(let y=0;y<1500;y+=160)r(-310,y,360,30,'#24574a',6);c.restore()
  // luggage trolley corner bottom-right
  line('#9aa3b4',14,2280,1500,2340,1250,2700,1250);r(2330,1180,360,80,'#c4561e',7,10);r(2380,1100,240,90,'#2b5fd0',7,10);o(2330,1500,40,40,'#2a2238',7)
 }
})
