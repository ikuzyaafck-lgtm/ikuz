// flatNB_kitchen — the COSY FLAT of Thomas & Lena, part 2/2: KITCHEN-DINING room. Kinds: kitchenKind(state,tod) =
// 'flatNB_kitchen:'+state+':'+tod, state 'messy' (Teil 1 before: empty bottles, pile of dirty dishes in the sink, pizza boxes,
// rubbish bags, stains, dull wall, no flowers) | 'clean' (after the night clean-up: tidy, flowers, checked tablecloth, fruit,
// dish rack, Wurst's bowl filled) | 'studio' (Teil 3 «Lenas Küche – zu Hause»: TODO — for now = clean + big pots on the stove and a
// chef station board; finish when Teil 3 is built). tod 'day' | 'evening' | 'night' = view out of the window (flatNB_sky).
// Light: call kitchenLights(c,state,a,t) inside v.mid (pendant + under-cabinet light; messy is dimmer and colder) — and grade with
// lookBg/lookChars ('evening' for cosy night interiors, 'test'/'gold' for day).
//  layer 0: houses across the street (only seen through the window).
//  layer 1: ceiling + wood floor (roomShell), cream wall + WHITE TILES, open door to the hallway (x 40–300), the EMPTY FRIDGE CORNER
//           (x 350–680: clean un-tiled ghost rectangle, dangling plug, scratch marks on the floor, dust), base cabinets (sage) +
//           wooden worktop x 700–1800, OVEN with 4 burners (x 1000–1260), sink + tap (x 1420–1640), rail with ladles over the stove,
//           shelf with jars, mug shelf, wall clock, calendar, window with RED curtains (x 1880–2280) + herbs, dining table at depth
//           (x 1840–2360) with 2 chairs, pendant lamp, Wurst's bowl (BOWL).
//  layer 2: blurred foreground (messy: bottles; clean: flower pot) bottom-left / bottom-right — seen at Z ≥ 1.
// Anchors (layer 1): FLOOR 1400 (front, h ≈ 560), ksS(y) depth scale, FRIDGE corner, STOVE (burner centre for steam/pan), SINK,
// DOORK (doorway: Lena stands at ≈ x 175, y 1120, h 560*ksS), TABLE, LAMPK, BOWL, WINDOWK, COOK = Thomas at the stove [x,y].
// Camera limits: fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z]. Whole kitchen Z .78 fx 1300 fy 720–780;
// stove Z 1.2–1.4 fx 1100–1300 fy 850–950; fridge corner Z 1.3–1.6 fx 770–900 fy 800–900; door Z 1.2 fx 850 fy 850.
import {registerLoc,LW,LH,light} from '../../epMIL/kit'
import {skyNB,TODS,TOD} from './flatNB_sky'
import {roomShell,CEIL,WALLBASE} from './flatNB_living'
export type KState='messy'|'clean'|'studio'
export const FLOOR=1400
export const ksS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const FRIDGE={x0:350,x1:680,top:470,base:1080,cx:515}, STOVE=[1130,840], SINK=[1530,840], DOORK={x0:40,x1:300,top:590,base:1080}
export const TABLE={x0:1840,x1:2360,top:1150}, LAMPK=[2100,690], BOWL=[1760,1180], WINDOWK={x0:1880,x1:2280,y0:430,y1:830}, COOK=[1130,1330]
export const kitchenKind=(state:KState='messy',tod:TOD='night')=>'flatNB_kitchen:'+state+':'+tod
function build(c,j,P,st:KState,tod:TOD){
 const {r,o,p,line,glow,txt,grad}=P;let s=53;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 const M=st==='messy'
 if(j===0){skyNB(c,P,tod);return}
 if(j===1){
  roomShell(c,P,M?'#a8703e':'#c07a40',M?'#8a5a32':'#a0602e')
  // wall: cream paint above, white tiles below
  r(-320,CEIL+4,LW+640,WALLBASE-CEIL,M?'#e0d2b0':'#f4e6c6',0)
  const T0=560;r(-320,T0,LW+640,WALLBASE-T0,M?'#e6e4dc':'#fbfbf6',0)
  for(let y=T0;y<WALLBASE;y+=52)line(M?'#c4c0b4':'#d6d8d4',3,-320,y,LW+320,y)
  for(let y=T0;y<WALLBASE;y+=52)for(let x=-320+((y-T0)/52%2)*0;x<LW+320;x+=52)line(M?'#c4c0b4':'#d6d8d4',3,x,y,x,y+52)
  for(let x=-320;x<LW+320;x+=52)r(x,T0+52*3,52,52,M?'#9ab0bc':'#8ec6dc',0);line('#9aa0a0',3,-320,T0,LW+320,T0)
  for(let x=-320;x<LW+320;x+=52)line(M?'#c4c0b4':'#d6d8d4',3,x,T0+156,x,T0+208)
  // open door to the hallway
  const D=DOORK;r(D.x0-24,D.top-24,D.x1-D.x0+48,D.base-D.top+24,'#f6efe2',6);r(D.x0,D.top,D.x1-D.x0,D.base-D.top,grad(0,D.top,0,D.base,'#6a8a70','#4a6650'),5)
  r(D.x0+150,D.top+60,60,180,'#2a9d8f',4,10);r(D.x0+30,D.top+40,70,120,'#d8a84a',4,30);p('#5a3a24',0,D.x0,D.base,D.x1,D.base,D.x1+30,D.base+30,D.x0-30,D.base+30)
  p(grad(D.x0,0,D.x0+90,0,'#9a6038','#7a4a2a'),6,D.x0,D.top,D.x0+90,D.top+40,D.x0+90,D.base+30,D.x0,D.base);o(D.x0+70,D.top+260,10,10,'#e0b55a',3)
  // EMPTY FRIDGE CORNER: ghost rectangle, socket, dangling cable, scratches, dust
  const F=FRIDGE;r(F.x0,F.top,F.x1-F.x0,T0-F.top,M?'#f6efd8':'#fbf4e2',0);r(F.x0,T0,F.x1-F.x0,F.base-T0,'#ffffff',0);for(let y=T0;y<F.base;y+=52)line('#e4e6e2',3,F.x0,y,F.x1,y);for(let x=F.x0;x<F.x1;x+=52)line('#e4e6e2',3,x,T0,x,F.base)
  c.save();c.globalAlpha=.6;r(F.x0,F.top,F.x1-F.x0,F.base-F.top,'',14,8,'#7a6a4a');c.restore();c.save();c.setLineDash([10,14]);r(F.x0+10,F.top+10,F.x1-F.x0-20,F.base-F.top-10,'',3,6,'#5a4a3a');c.restore()
  p('#efe2c6',0,F.x0,F.base,F.x1,F.base,F.x1+30,F.base+70,F.x0-30,F.base+70);c.save();c.globalAlpha=.55;p('',8,F.x0,F.base,F.x1,F.base,F.x1+30,F.base+70,F.x0-30,F.base+70);c.restore()
  for(const [x,y] of [[F.x0+10,F.base+8],[F.x1-10,F.base+8],[F.x0-14,F.base+60],[F.x1+14,F.base+60]])o(x,y,14,6,'#5a4a3a',0)
  r(F.x0-8,F.top-30,F.x1-F.x0+16,22,'#8a7a5a55',0)
  r(F.cx+60,640,44,60,'#fff',4,6);o(F.cx+74,670,5,7,'#211424',0);o(F.cx+90,670,5,7,'#211424',0)
  c.save();c.lineWidth=7;c.strokeStyle='#3a3a44';c.beginPath();c.moveTo(F.cx+82,700);c.bezierCurveTo(F.cx+90,860,F.cx-10,980,F.cx-40,1110);c.bezierCurveTo(F.cx-60,1160,F.cx-140,1150,F.cx-150,1120);c.stroke();c.restore()
  r(F.cx-178,1108,40,26,'#3a3a44',4,4);line('#c9ced6',4,F.cx-178,1114,F.cx-196,1114);line('#c9ced6',4,F.cx-178,1126,F.cx-196,1126)
  for(let k=0;k<5;k++){line('#5a3414',5,F.x0+30+k*58,1160+k*5,F.x0+150+k*60,1230+k*6);line('#f0d0a0',3,F.x0+34+k*58,1157+k*5,F.x0+154+k*60,1227+k*6)}
  for(const [x,y,w] of [[F.x0+40,1076,30],[F.x1-60,1078,24],[F.cx,1080,20]]){o(x,y,w,10,'#9a9080',3);o(x+8,y-6,w*.5,7,'#b0a898',0)}
  // base cabinets + worktop
  const X0=700,X1=1800,TOP=850
  r(X0,TOP+30,X1-X0,WALLBASE-TOP-30,M?'#6f8a74':'#7fae8c',6,4);for(let x=X0;x<X1;x+=220){r(x+10,TOP+44,200,WALLBASE-TOP-60,'',4,6);r(x+90,TOP+60,40,10,'#e0b55a',3,4)}
  c.save();c.globalAlpha=.2;r(X0,WALLBASE-30,X1-X0,30,'#000',0);c.restore()
  r(X0-14,TOP,X1-X0+28,34,grad(0,TOP,0,TOP+34,'#d89a5a','#b0723a'),6,4)
  // oven
  const Ox=1000,Ow=260;r(Ox,TOP+34,Ow,WALLBASE-TOP-34,M?'#d8d8d4':'#f4f4f2',6,4);r(Ox+20,TOP+100,Ow-40,140,M?'#2a2a2a':'#1e2a36',5,10);r(Ox+40,TOP+70,Ow-80,12,'#9aa3ad',3,6)
  for(let k=0;k<4;k++)o(Ox+40+k*60,TOP+52,10,10,'#2a2a34',3);c.save();c.globalAlpha=.3;line('#ffffff',8,Ox+50,TOP+130,Ox+90,TOP+210);c.restore()
  for(const [dx,dy] of [[60,-6],[200,-6]])o(Ox+dx,TOP+dy+2,48,9,'#2a2a34',4)
  // sink + tap
  r(SINK[0]-110,TOP-2,220,14,'#c9ced6',4,6);c.save();c.lineWidth=12;c.strokeStyle='#9aa3ad';c.lineCap='round';c.beginPath();c.moveTo(SINK[0]+60,TOP);c.lineTo(SINK[0]+60,TOP-110);c.quadraticCurveTo(SINK[0]+60,TOP-140,SINK[0]+20,TOP-130);c.stroke();c.lineWidth=4;c.strokeStyle='#211424';c.stroke();c.restore()
  // range hood + rail with ladles over the stove
  p('#d8dade',6,Ox-20,560,Ox+Ow+20,560,Ox+Ow-30,480,Ox+30,480);r(Ox+70,CEIL+4,Ow-140,176,'#e4e6ea',5)
  line('#9aa3ad',8,Ox-40,640,Ox+Ow+40,640);const L=[['ladle',0],['spoon',1],['whisk',2],['spatula',3],['ladle',4]]
  L.forEach(([k,i]:any)=>{const x=Ox-10+i*65;o(x,646,7,7,'#9aa3ad',3);line('#5a3a24',8,x,650,x,740);if(k==='ladle')o(x,760,24,18,'#c9ced6',5);if(k==='spoon')o(x,758,14,24,'#c98a4e',5);if(k==='whisk'){for(let a=-2;a<=2;a++)line('#c9ced6',3,x,736,x+a*7,790)}if(k==='spatula')r(x-16,740,32,46,'#2a2a34',4,6)})
  // shelf with jars (left) + mug shelf (right)
  r(720,610,250,16,'#8a5432',5,3);[['#e0a83a',40],['#c4475a',34],['#f4f0ea',46],['#7a5a3a',30],['#4f9a6a',38]].forEach(([cc,h]:any,k)=>{const x=740+k*46;r(x,610-h-6,36,h+6,'#e8f4f6cc',4,6);r(x+3,610-h+8,30,h-10,cc,0,4);r(x-2,610-h-14,40,12,k%2?'#e5302a':'#3e7ab0',3,4)})
  r(1420,600,300,16,'#8a5432',5,3);for(let k=0;k<4;k++){const x=1450+k*70;r(x,556,46,44,['#e5302a','#ffcf3f','#3e7ab0','#f4f0ea'][k],4,6);o(x+52,578,10,12,'',4)}
  // wall clock + calendar
  o(1330,420,56,56,'#fff',6);for(let k=0;k<12;k++){const a=k/12*Math.PI*2;line('#211424',3,1330+Math.cos(a)*44,420+Math.sin(a)*44,1330+Math.cos(a)*50,420+Math.sin(a)*50)}line('#211424',5,1330,420,1330,384);line('#211424',5,1330,420,1356,430)
  r(560,360,130,170,'#fff',4,4);r(560,360,130,40,'#e5302a',4,4);txt(M?'MÄRZ':'MAI',625,380,20,'#fff',0);for(let a=0;a<4;a++)for(let b=0;b<3;b++)r(572+a*30,412+b*36,22,26,'',2)
  // window with red curtains + herbs
  const Wn=WINDOWK;c.save();c.globalCompositeOperation='destination-out';r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'#000',0);c.restore()
  r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'',14,0,'#fbf6ec');r(Wn.x0,Wn.y0,Wn.x1-Wn.x0,Wn.y1-Wn.y0,'',5);line('#fbf6ec',12,(Wn.x0+Wn.x1)/2,Wn.y0,(Wn.x0+Wn.x1)/2,Wn.y1)
  r(Wn.x0-30,Wn.y1,Wn.x1-Wn.x0+60,22,'#fbf6ec',5,4)
  for(const sd of [-1,1]){const x=sd<0?Wn.x0-40:Wn.x1+40;p('#c8262e',5,x-60*sd,Wn.y0-40,x+70*sd,Wn.y0-40,x+60*sd,Wn.y0+240,x+20*sd,Wn.y1+40,x-50*sd,Wn.y1+60);line('#961a22',4,x,Wn.y0-30,x+10*sd,Wn.y1+40);r(x-10,Wn.y0+230,40,16,'#e0b55a',3,6)}
  line('#7a4a2a',8,Wn.x0-130,Wn.y0-40,Wn.x1+130,Wn.y0-40)
  if(!M)for(let k=0;k<3;k++){const x=Wn.x0+60+k*140;p('#e07a4a',5,x-30,Wn.y1-50,x+30,Wn.y1-50,x+22,Wn.y1,x-22,Wn.y1);for(let a=0;a<5;a++)o(x-20+a*10,Wn.y1-70-(a%2)*20,10,16,'#4fa05a',3)}
  else{p('#8a6a3a',5,Wn.x0+60,Wn.y1-46,Wn.x0+110,Wn.y1-46,Wn.x0+100,Wn.y1,Wn.x0+70,Wn.y1);line('#7a6a3a',4,Wn.x0+85,Wn.y1-46,Wn.x0+70,Wn.y1-100);line('#7a6a3a',4,Wn.x0+85,Wn.y1-46,Wn.x0+110,Wn.y1-90)}
  // pendant lamp over the table
  line('#211424',4,LAMPK[0],CEIL,LAMPK[0],LAMPK[1]-50);p(M?'#c8b890':'#e5302a',6,LAMPK[0]-90,LAMPK[1]+20,LAMPK[0]+90,LAMPK[1]+20,LAMPK[0]+40,LAMPK[1]-50,LAMPK[0]-40,LAMPK[1]-50);o(LAMPK[0],LAMPK[1]+22,40,10,'#fff6d0',3)
  // dining table at depth + chairs
  const TB=TABLE
  for(const x of [1960,2240]){r(x-50,TB.top-150,100,130,'#8a5432',5,10);line('#6a3a22',5,x-40,TB.top-110,x+40,TB.top-110)}
  p(M?'#9a6a3a':'#f6f2ea',6,TB.x0+40,TB.top,TB.x1-40,TB.top,TB.x1,TB.top+40,TB.x0,TB.top+40)
  if(!M){c.save();c.beginPath();c.moveTo(TB.x0+40,TB.top);c.lineTo(TB.x1-40,TB.top);c.lineTo(TB.x1,TB.top+40);c.lineTo(TB.x0,TB.top+40);c.closePath();c.clip();for(let x=TB.x0-40;x<TB.x1+40;x+=40){r(x,TB.top,20,60,'#e5302a66',0)}c.restore();r(TB.x0,TB.top+40,TB.x1-TB.x0,50,'#f6f2ea',5);for(let x=TB.x0;x<TB.x1;x+=40)r(x,TB.top+40,20,50,'#e5302a66',0)}
  else r(TB.x0,TB.top+40,TB.x1-TB.x0,24,'#7a4a2a',5,4)
  for(const x of [TB.x0+30,TB.x1-30])line('#5a361e',10,x,TB.top+60,x,TB.top+170)
  o((TB.x0+TB.x1)/2,TB.top+176,300,18,'rgba(40,20,10,.3)',0)
  // Wurst's bowl
  const B=BOWL;o(B[0],B[1]+4,70,12,'rgba(40,20,10,.35)',0);p('#e5302a',5,B[0]-60,B[1]-30,B[0]+60,B[1]-30,B[0]+48,B[1],B[0]-48,B[1]);o(B[0],B[1]-30,60,12,M?'#c8c0b0':'#8a5a32',4)
  if(!M)for(let k=0;k<7;k++)o(B[0]-36+k*12,B[1]-34-(k%2)*4,6,5,'#6a3a1a',2)
  txt('WURST',B[0],B[1]-14,16,'#fff',0)
  // ---- state props
  if(M){
   // pile of dirty dishes in + above the sink
   for(let k=0;k<7;k++){const x=SINK[0]-70+((k*37)%90),y=TOP-12-k*16;o(x,y,64,12,k%2?'#f4f0ea':'#e8e0cc',4,(k%3-1)*.12);if(k%2)o(x+10,y-2,22,5,'#b08a4a',0)}
   p('#7a7a84',5,SINK[0]-10,TOP-140,SINK[0]+90,TOP-150,SINK[0]+80,TOP-100,SINK[0]-6,TOP-96);line('#211424',8,SINK[0]+90,TOP-148,SINK[0]+140,TOP-170)
   o(1150,TOP-20,70,16,'#3a3a40',5);o(1150,TOP-26,50,8,'#8a6a3a',0);line('#211424',8,1220,TOP-22,1290,TOP-30)
   // bottles on worktop + floor
   const BT=(x,y,h,rot,col)=>{c.save();c.translate(x,y);c.rotate(rot);const w=h*.32;p(col,Math.max(3,h*.05),-w/2,0,-w/2,-h*.6,-w*.18,-h*.8,-w*.18,-h,w*.18,-h,w*.18,-h*.8,w/2,-h*.6,w/2,0);r(-w/2,-h*.45,w,h*.2,'#f4e6c0',3);c.restore()}
   for(const [x,h,col] of [[760,120,'#3f8a4a'],[800,140,'#7a4a1e'],[850,110,'#3f8a4a'],[900,130,'#7a4a1e'],[1300,120,'#3f8a4a'],[1350,140,'#7a4a1e'],[1700,110,'#3f8a4a'],[1750,126,'#2a6a3a']])BT(x,TOP,h,0,col)
   BT(1420,1150,120,1.5,'#3f8a4a');BT(900,1210,110,-1.4,'#7a4a1e');BT(1260,1180,120,.2,'#3f8a4a');BT(2050,TB.top+10,110,0,'#7a4a1e');BT(2120,TB.top+8,120,0,'#3f8a4a');BT(2250,TB.top+12,100,1.57,'#2a6a3a')
   // pizza boxes on the table
   for(let k=0;k<3;k++)p('#d8b880',5,1880+k*8,TB.top-k*22,2020+k*8,TB.top-k*22,2030+k*8,TB.top+16-k*22,1870+k*8,TB.top+16-k*22)
   // rubbish bags by the door
   for(const [x,y,sx] of [[160,1180,1],[300,1200,1.1],[230,1260,.9]]){o(x,y-60*sx,70*sx,72*sx,'#2a2a30',6);p('#2a2a30',5,x-14,y-128*sx,x+14,y-128*sx,x+24,y-150*sx,x-24,y-150*sx);c.save();c.globalAlpha=.3;line('#ffffff',5,x-30*sx,y-90*sx,x-10*sx,y-110*sx);c.restore()}
   // crumpled paper, stains, wall smudges
   for(const [x,y] of [[1100,1260],[1600,1320],[700,1230],[2200,1300]]){o(x,y,60,16,'#6a4a2a55',0)}
   for(const [x,y] of [[1450,1240],[1900,1350],[600,1300]])o(x,y,18,14,'#f4f0ea',4)
   c.save();c.globalAlpha=.18;for(const [x,y,w] of [[1360,700,90],[1800,520,70],[900,450,60]])o(x,y,w,w*.6,'#6a5030',0);c.restore()
  }else{
   // dish rack, cutting board with vegetables, fruit bowl, flowers, towel
   r(SINK[0]+120,TOP-70,130,64,'',4,6);for(let k=0;k<4;k++)o(SINK[0]+140+k*28,TOP-40,14,32,'#f4f0ea',4)
   r(760,TOP-20,180,20,'#d8a86a',4,6);o(800,TOP-32,20,14,'#e5302a',3);o(850,TOP-30,26,12,'#4fa05a',3);o(900,TOP-34,16,16,'#ffcf3f',3)
   r(Ox+Ow-30,TOP+80,24,90,'#e5302a',3,4);for(let y=TOP+92;y<TOP+170;y+=20)line('#fff',3,Ox+Ow-30,y,Ox+Ow-6,y)
   const vx=2100;p('#8ec6dc',5,vx-26,TB.top+4,vx+26,TB.top+4,vx+18,TB.top-70,vx-18,TB.top-70)
   for(const [dx,dy,cc] of [[-40,-150,'#ffcf3f'],[0,-180,'#e5302a'],[40,-148,'#ffcf3f'],[-20,-118,'#f4f0ea'],[24,-120,'#e07a3a']]){line('#2f6a34',4,vx,TB.top-70,vx+dx,TB.top+dy+20);for(let a=0;a<6;a++){const aa=a/6*Math.PI*2;o(vx+dx+Math.cos(aa)*14,TB.top+dy+Math.sin(aa)*14,9,9,cc,2)}o(vx+dx,TB.top+dy,9,9,'#7a4a1e',2)}
   o(1960,TB.top+8,60,14,'#f4f0ea',4);for(const [x,cc] of [[1940,'#e5302a'],[1965,'#ffcf3f'],[1985,'#e07a3a']])o(x,TB.top-6,16,14,cc,3)
   for(const x of [2230,2300])o(x,TB.top+16,36,9,'#fff',4)
   if(st==='studio'){ // TODO (Teil 3): proper chef station — new stove, pots, knife block, order rail
    o(STOVE[0]-70,TOP-50,70,50,'#c9ced6',6);r(STOVE[0]-140,TOP-60,140,20,'#9aa3ad',4,6);o(STOVE[0]+70,TOP-16,80,14,'#2a2a34',5);line('#2a2a34',10,STOVE[0]+150,TOP-16,STOVE[0]+230,TOP-24)
    r(1650,TOP-110,90,110,'#5a361e',5,8);for(let k=0;k<4;k++)r(1660+k*20,TOP-150,10,50,'#c9ced6',3,2)}
  }
  c.save();c.globalAlpha=.25;r(-320,WALLBASE+2,LW+640,24,'#3a1a10',0);c.restore()
 }
 if(j===2){
  c.save();c.filter='blur(2px)'
  if(M){for(const [x,h,rot,col] of [[120,300,-.1,'#3f8a4a'],[230,260,.15,'#7a4a1e'],[2520,280,1.2,'#3f8a4a']]){c.save();c.translate(x,1560);c.rotate(rot as number);const w=(h as number)*.32;p(col,8,-w/2,0,-w/2,-(h as number)*.6,-w*.18,-(h as number)*.8,-w*.18,-(h as number),w*.18,-(h as number),w*.18,-(h as number)*.8,w/2,-(h as number)*.6,w/2,0);c.restore()}}
  else{p('#e07a4a',8,2440,1600,2700,1600,2660,1380,2480,1380);for(const [dx,dy,a] of [[-120,-120,-.6],[100,-150,.5],[0,-200,0],[160,-40,1]])o(2570+dx,1380+dy,90,40,'#3f9a4c',7,a)}
  c.restore()
 }
}
for(const st of ['messy','clean','studio'] as KState[])for(const tod of TODS)registerLoc(kitchenKind(st,tod),(c,j,P)=>build(c,j,P,st,tod))
export function kitchenLights(c,st:KState='messy',a=1,t=0){
 const M=st==='messy'
 light(c,LAMPK[0],LAMPK[1]+40,M?420:620,M?'#d8c89a':'#ffb96a',(M?.3:.55)*a);light(c,LAMPK[0],LAMPK[1]+20,120,'#fff1c8',.6*a)
 light(c,1250,880,M?380:520,M?'#c8d0b0':'#ffd08a',(M?.18:.35)*a)
}
