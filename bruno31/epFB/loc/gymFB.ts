// gymFB — the club WEIGHT ROOM «KRAFTRAUM» of FC Blitz (white-blue club colours, lightning logo). Reusable for training gags
// (the star can't lift, Bruno drops the dumbbell, coach yells, Wurst under the bench).
// Kinds: gymKind(tod) = 'gymFB:'+tod, tod 'day' | 'evening' | 'night' (only the view through the HIGH WINDOW STRIP changes: blue
// sky + training pitch floodlight masts / dusk / night with stars + lit floodlights; at night the room light is the cold tube light).
// Grade: day lookBg 'fresh'/'test', evening 'evening', night 'inside' + gymLights(c,tod,a,t) inside v.mid AFTER characters.
//  layer 0: outside — sky per tod, trees, the training pitch floodlight masts (only through the window strip).
//  layer 1: dark ceiling with tube light panels + a silver vent duct; HIGH WINDOW STRIP (x 200–2400, y 280–400); white upper wall
//           with a blue lower band (y 820–1060) + white stripe; big wall title «KRAFTRAUM» (centre, y≈480) + CLUB LOGO (shield
//           with a lightning bolt, x≈430) and «FC BLITZ» under it; LEFT: DUMBBELL RACK (x 130–770, two tiers, pairs with blue ends);
//           CENTRE: MIRROR WALL (x 900–1700, y 560–1040); front: BENCH PRESS (bench x 1060–1540, uprights + loaded barbell);
//           RIGHT: POWER RACK (x 1860–2300, barbell with blue/white plates), plate tree (x≈2450), kettlebells, towels on a hook,
//           drinking bottle; floor: black rubber tiles with a blue line.
//  layer 2: blurred plate edge bottom-left + blurred towel/bag bottom-right.
// Anchors (layer 1): FLOOR 1400 (front, h ≈ 560), gyS(y) depth scale (gyS(1130) ≈ .74, gyS(1400) = 1) → h = 560*gyS(y).
//   DB_RACK {x0,x1,top,base} (dumbbells baked), MIRROR {x0,x1,y0,y1}, BENCH {x0,x1,pad,base} (pad top y; a lying person: see
//   onBench), BAR [x,y] (barbell centre on the bench uprights), RACK {x0,x1,top,base,bar}, LOGO [x,y], TITLE [x,y], STAND spots.
//   dumbbell(c,x,y,s,rot) = a moving dumbbell (centre x,y; s 1 ≈ 120 px long ≈ right for h 560; rot radians) — in a hand:
//   s ≈ h/560, put it at x±h*.2, y−h*.36. barbell(c,x,y,s,rot) = a loaded bar (s 1 ≈ 640 px). onBench(c,x,t,o,draw) = a person
//   lying on the bench (head at x, rotated like hospitalFB.onStretcher; draw defaults to brunoKit), then re-draws the bar over him
//   if o.bar !== false at height o.barY (0..1 = racked..on the chest).
// Camera limits (canvas 2600×1500): fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z]; keep Z ≥ .9.
//   Wide: Z .9 fx 1300 fy 780. Bench medium: Z 1.4 fx 1300 fy 960–1000. Dumbbell rack + person: Z 1.2 fx 840 fy 880 (limit 833).
//   Power rack: Z 1.2 fx 1760 fy 850. Logo + title: Z 2 fx 1300 fy 560 / Z 2.2 fx 600 fy 620. Mirror two-shot: Z 1.3 fx 1300 fy 880.
import {registerLoc,pen,LW,LH,light} from '../../epMIL/kit'
import {brunoKit} from '../fit'
export type TOD='day'|'evening'|'night'
export const TODS:TOD[]=['day','evening','night']
export const gymKind=(tod:TOD='day')=>'gymFB:'+tod
export const FLOOR=1400, WALLBASE=1060, CEIL=230, VPX=1300, VPY=700
export const gyS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const WINDOW={x0:200,x1:2400,y0:280,y1:400}
export const DB_RACK={x0:130,x1:770,top:880,base:1100}, MIRROR={x0:900,x1:1700,y0:560,y1:1040}
export const BENCH={x0:1060,x1:1540,pad:1150,base:1250}, BAR=[1300,1010]
export const RACK={x0:1860,x1:2300,top:520,base:1120,bar:800}, LOGO=[430,560], TITLE=[1300,470]
export const STAND=[[700,1360],[1300,1400],[1950,1360],[2200,1250]]
const INK='#211424',BLUE='#1f56c8',DBLUE='#163e94'
// lightning shield logo (s 1 ≈ 200 px tall)
export function clubLogo(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineWidth=7;c.strokeStyle=INK
 c.beginPath();c.moveTo(-80,-100);c.lineTo(80,-100);c.lineTo(80,10);c.quadraticCurveTo(76,72,0,104);c.quadraticCurveTo(-76,72,-80,10);c.closePath();c.fillStyle=BLUE;c.fill();c.stroke()
 c.beginPath();c.moveTo(-62,-84);c.lineTo(62,-84);c.lineTo(62,8);c.quadraticCurveTo(58,58,0,86);c.quadraticCurveTo(-58,58,-62,8);c.closePath();c.fillStyle='#ffffff';c.fill();c.lineWidth=4;c.stroke()
 c.beginPath();c.moveTo(14,-74);c.lineTo(-32,6);c.lineTo(-2,6);c.lineTo(-18,74);c.lineTo(34,-14);c.lineTo(4,-14);c.lineTo(22,-74);c.closePath();c.fillStyle='#ffd23f';c.fill();c.lineWidth=5;c.stroke()
 c.restore()}
// a dumbbell: centre (x,y), s 1 ≈ 120 px long, rot radians, col = head colour
export function dumbbell(c,x,y,s=1,rot=0,col=BLUE){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round';c.strokeStyle=INK
 c.beginPath();c.roundRect(-34,-6,68,12,4);c.fillStyle='#b8bcc8';c.fill();c.lineWidth=4;c.stroke()
 for(const sd of [-1,1]){c.beginPath();c.moveTo(sd*30,-26);c.lineTo(sd*56,-26);c.lineTo(sd*62,-14);c.lineTo(sd*62,14);c.lineTo(sd*56,26);c.lineTo(sd*30,26);c.lineTo(sd*26,14);c.lineTo(sd*26,-14);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=5;c.stroke()
  c.beginPath();c.moveTo(sd*34,-18);c.lineTo(sd*50,-18);c.lineWidth=3;c.strokeStyle='#ffffff88';c.stroke();c.strokeStyle=INK}
 c.restore()}
// a loaded barbell: centre (x,y), s 1 ≈ 640 px long
export function barbell(c,x,y,s=1,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round';c.strokeStyle=INK
 c.beginPath();c.roundRect(-320,-6,640,12,5);c.fillStyle='#c8ccd6';c.fill();c.lineWidth=4;c.stroke()
 for(const sd of [-1,1]){for(const [dx,hh,col] of [[210,82,BLUE],[238,70,'#f4f6fb'],[262,52,BLUE]] as any){c.beginPath();c.roundRect(sd*dx-12,-hh,24,hh*2,6);c.fillStyle=col;c.fill();c.lineWidth=5;c.stroke()}
  c.beginPath();c.roundRect(sd*282-8,-16,16,32,4);c.fillStyle='#8a8e9a';c.fill();c.lineWidth=4;c.stroke()}
 c.restore()}
function outside(c,P,tod:TOD){const {r,o,p,line,glow,grad}=P,N=tod==='night',E=tod==='evening'
 let s=5;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 r(-320,-320,LW+640,LH+640,N?grad(0,0,0,700,'#070c26','#16245a'):E?grad(0,0,0,700,'#3a3478','#c06a8a','#ffb070'):grad(0,0,0,700,'#4a9ae6','#9fd0f6','#d8eefc'),0)
 if(N)for(let k=0;k<80;k++)o(rnd()*LW,rnd()*500,1.5+rnd()*2,1.5+rnd()*2,'#fff6d8',0)
 else if(!E)for(const [x,y,w] of [[500,330,200],[1500,300,240],[2200,350,180]] as any){o(x,y,w,34,'#ffffffdd',0);o(x-w*.3,y-22,w*.45,30,'#ffffffee',0)}
 for(let x=-320;x<LW+320;x+=90)o(x,560-20*Math.sin(x/170),70,70,N?'#0c2818':E?'#3e5a40':'#3f8a44',0)
 for(const mx of [380,1300,2220]){line(N?'#3a3a4e':'#8a8e9a',14,mx,520,mx,200);r(mx-60,170,120,50,N?'#3a3a4e':'#9a9eaa',5,4)
  for(let k=0;k<4;k++)o(mx-42+k*28,195,10,10,N?'#fff8d8':'#f4f6fb',2);if(N)glow(mx,195,200,'#fff6d077')}
}
function build(c,j,P,tod:TOD){
 const {r,o,p,line,glow,txt,grad}=P
 if(j===0){outside(c,P,tod);return}
 if(j===1){
  // ceiling: dark grey, tube light panels, vent duct
  r(-320,-320,LW+640,CEIL+320,grad(0,-320,0,CEIL,'#3a3e4a','#4e5262'),0)
  for(const x of [250,800,1300,1800,2350]){r(x-140,120,280,40,'#f8fbff',5,6);glow(x,150,180,'#e8f2ff88')}
  r(-320,40,LW+640,46,grad(0,40,0,86,'#d8dce4','#a8acb8'),5,20);for(let x=-200;x<LW+320;x+=260)line('#8a8e9a',4,x,40,x,86)
  r(-320,CEIL-16,LW+640,20,'#f4f6fb',4)
  // walls: white upper, blue lower band + white stripe
  r(-320,CEIL+4,LW+640,WALLBASE-CEIL,'#f4f6fb',0)
  for(let y=CEIL+70;y<820;y+=70)line('#e2e6ee',3,-320,y,LW+320,y)
  r(-320,820,LW+640,WALLBASE-820,grad(0,820,0,WALLBASE,BLUE,DBLUE),0);r(-320,800,LW+640,20,'#ffffff',4)
  // high window strip (cut out)
  const Wn=WINDOW;c.save();c.globalCompositeOperation='destination-out';r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'#000',0);c.restore()
  r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'',12,0,'#d8dce4');r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'',4)
  for(let x=Wn.x0+275;x<Wn.x1;x+=275)r(x-6,Wn.y0,12,Wn.y1-Wn.y0,'#d8dce4',3)
  c.save();c.globalAlpha=.18;for(let x=Wn.x0+60;x<Wn.x1;x+=275)p('#ffffff',0,x,Wn.y0,x+60,Wn.y0,x+20,Wn.y1,x-40,Wn.y1);c.restore()
  // title + logo
  txt('KRAFTRAUM',TITLE[0],TITLE[1],104,BLUE,INK);line('#ffd23f',10,TITLE[0]-330,TITLE[1]+66,TITLE[0]+330,TITLE[1]+66)
  clubLogo(c,LOGO[0],LOGO[1],1);txt('FC BLITZ',LOGO[0],LOGO[1]+150,46,BLUE,INK)
  // motivational stripe on the right wall
  r(1880,420,520,70,'#ffd23f',5,8);txt('JEDEN TAG',2140,456,40,BLUE,0)
  // mirror wall
  const M=MIRROR;r(M.x0-12,M.y0-12,M.x1-M.x0+24,M.y1-M.y0+24,'#c8ccd6',6,4);r(M.x0,M.y0,M.x1-M.x0,M.y1-M.y0,grad(M.x0,M.y0,M.x1,M.y1,'#dbeaf4','#b4cee0','#cfe2ee'),4)
  for(const x of [M.x0+266,M.x0+533])line('#9aaabb',4,x,M.y0,x,M.y1)
  c.save();c.beginPath();c.rect(M.x0,M.y0,M.x1-M.x0,M.y1-M.y0);c.clip();c.globalAlpha=.55
  for(const x0 of [M.x0+60,M.x0+330,M.x0+600]){p('#ffffff',0,x0,M.y0,x0+90,M.y0,x0-80,M.y1,x0-170,M.y1);p('#ffffff',0,x0+120,M.y0,x0+140,M.y0,x0-30,M.y1,x0-50,M.y1)}
  c.globalAlpha=.25;r(M.x0,M.y1-140,M.x1-M.x0,140,'#1f56c8',0);c.restore()
  // dumbbell rack (two tiers)
  const D=DB_RACK;for(const x of [D.x0+20,D.x1-40])r(x,D.top-40,20,D.base-D.top+40,'#2a2a34',5,3)
  for(const [y,k0] of [[D.top,0],[D.top+120,6]] as any){p('#3a3a46',5,D.x0,y,D.x1,y,D.x1+20,y+30,D.x0-20,y+30)
   for(let k=0;k<6;k++){const x=D.x0+60+k*(D.x1-D.x0-100)/5,s=.62+(k+k0)*.035;dumbbell(c,x,y-14*s,s,0,(k+k0)%2?BLUE:'#2a2e3a')}}
  r(D.x0-20,D.base-10,D.x1-D.x0+40,14,'#2a2a34',4)
  // kettlebells + bottle
  for(const [x,col] of [[820,BLUE],[880,'#2a2e3a']] as any){o(x,1090,30,28,col,5);c.beginPath();c.arc(x,1060,18,Math.PI,0);c.lineWidth=12;c.strokeStyle=INK;c.stroke();c.lineWidth=6;c.strokeStyle=col;c.stroke()}
  r(1760,1010,30,70,'#f4f6fb',4,6);r(1764,996,22,16,BLUE,3,3)
  // floor: black rubber tiles + blue line
  r(-320,WALLBASE,LW+640,LH-WALLBASE+320,grad(0,WALLBASE,0,LH,'#2c2e36','#3a3d48','#44485a'),0)
  const kk=(LH+40-VPY)/(WALLBASE-VPY);c.save();c.globalAlpha=.5
  for(let x=-1900;x<=LW+1900;x+=260)line('#24262e',4,x,WALLBASE,VPX+(x-VPX)*kk,LH+40)
  for(const y of [1100,1160,1240,1340,1470])line('#24262e',4,-320,y,LW+320,y);c.restore()
  c.save();c.globalAlpha=.8;p(BLUE,0,-320,1290,LW+320,1290,LW+320,1306,-320,1306);c.restore()
  r(-320,WALLBASE-14,LW+640,16,'#0e2a6a',3)
  c.save();c.globalAlpha=.3;r(-320,WALLBASE+2,LW+640,20,'#000000',0);c.restore()
  // power rack (cage) with barbell
  const R=RACK;c.save();c.globalAlpha=.3;o((R.x0+R.x1)/2,R.base+6,280,18,'#000',0);c.restore()
  for(const x of [R.x0+50,R.x1-50])r(x-10,R.top+30,20,R.base-R.top-50,'#3a3a46',4,3)
  r(R.x0+40,R.top+30,R.x1-R.x0-80,16,'#3a3a46',4,3)
  barbell(c,(R.x0+R.x1)/2,R.bar,.72)
  for(const x of [R.x0,R.x1-26]){r(x,R.top,26,R.base-R.top,'#1c1c24',5,4);for(let y=R.top+40;y<R.base-40;y+=40)o(x+13,y,4,4,'#8a8e9a',0)}
  r(R.x0,R.top,R.x1-R.x0,26,'#1c1c24',5,4);r(R.x0-20,R.base-10,R.x1-R.x0+40,20,'#1c1c24',5,4)
  for(const x of [R.x0+26,R.x1-26])r(x-14*(x<2000?-1:1)-14,R.bar+8,28,14,'#e3262f',3,3)
  // plate tree
  r(2440,700,16,420,'#2a2a34',4);r(2380,1108,140,14,'#2a2a34',4)
  for(const [y,rr,col] of [[1040,64,BLUE],[920,54,'#f4f6fb'],[800,44,BLUE]] as any){o(2448,y,rr*.36,rr,col,5);o(2448,y,6,10,'#2a2a34',2)}
  // towels on hooks
  for(const [x,col] of [[2560,'#ffffff'],[2640,BLUE]] as any){line(INK,6,x,880,x,900);p(col,5,x-30,900,x+30,900,x+36,1010,x-36,1010)}
  // bench press (bench + uprights + loaded bar)
  const B=BENCH;c.save();c.globalAlpha=.35;o((B.x0+B.x1)/2,B.base+8,300,22,'#000',0);c.restore()
  for(const x of [B.x0+20,B.x0+260])r(x-8,B.pad-10,16,B.base-B.pad+10,'#1c1c24',4,3)
  for(const x of [B.x0+10,B.x0+280])r(x-30,B.base-8,60,14,'#1c1c24',4,3)
  for(const x of [B.x0+40,B.x0+260]){r(x-12,BAR[1]-10,24,B.pad-BAR[1]+30,'#1c1c24',5,4);r(x-22,BAR[1]-12,44,14,'#e3262f',3,3)}
  r(B.x0-10,B.pad-40,B.x1-B.x0+20,44,BLUE,6,14);r(B.x0+10,B.pad-34,B.x1-B.x0-20,12,'#3a6ae0',0,6)
  r(B.x1-60,B.pad+4,16,B.base-B.pad-4,'#1c1c24',4,3);r(B.x1-90,B.base-8,76,14,'#1c1c24',4,3)
  barbell(c,BAR[0],BAR[1],1)
 }
 if(j===2){c.save();c.filter='blur(3px)'
  c.beginPath();c.ellipse(-60,1600,220,300,0,0,7);c.fillStyle=BLUE;c.fill();c.lineWidth=10;c.strokeStyle=INK;c.stroke();c.beginPath();c.ellipse(-60,1600,60,90,0,0,7);c.fillStyle='#2a2a34';c.fill()
  c.beginPath();c.moveTo(2420,1720);c.lineTo(2500,1360);c.lineTo(2760,1380);c.lineTo(2900,1720);c.closePath();c.fillStyle='#f4f6fb';c.fill();c.lineWidth=8;c.stroke()
  c.fillStyle=BLUE;c.fillRect(2480,1460,360,40)
  c.restore()}
}
for(const tod of TODS)registerLoc(gymKind(tod),(c,j,P)=>build(c,j,P,tod))
// a person lying on the bench (mid coords): head at x (≈ BENCH.x0+80), draw(c,x,y,h,t,o) defaults to brunoKit; o.barY 0..1, o.bar=false
export function onBench(c,x=BENCH.x0+80,t=0,o:any={},draw:any=brunoKit){const h=560*gyS(BENCH.base),y=BENCH.pad-40-h*.11
 const oo={pose:'idle',...o};delete oo.bar;delete oo.barY
 c.save();c.translate(x+h*.96,y);c.rotate(-Math.PI/2);draw(c,0,0,h,t,oo);c.restore()
 if(o.bar!==false){const by=BAR[1]+(y-h*.12-BAR[1])*(o.barY||0);barbell(c,BAR[0],by,1)}}
// light pass (mid coords, AFTER characters)
export function gymLights(c,tod:TOD='day',a=1,t=0){const N=tod==='night',E=tod==='evening'
 for(const x of [250,800,1300,1800,2350])light(c,x,170,420,N?'#e0ecff':'#f4f8ff',(N?.32:.18)*a*(.97+.03*Math.sin(t*40+x)))
 if(!N)light(c,1300,340,1100,E?'#ffb070':'#fff8e0',(E?.22:.16)*a)
 light(c,LOGO[0],LOGO[1],260,'#ffe08a',.15*a)
 light(c,(MIRROR.x0+MIRROR.x1)/2,800,520,'#cfe6ff',.12*a)}
