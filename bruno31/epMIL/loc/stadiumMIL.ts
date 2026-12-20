// stadiumMIL — forecourt of a big football stadium on match day (bright midday, deep blue sky). Invented club "SV STERN 09"
// in red/white. Layer 0 = sky, floodlight masts, the huge stadium bowl (roof truss, red/white facade ribs, LED board,
// HEIMSPIEL banners, tunnel arch with a glimpse of green turf), flags, tram stop + tram (left), fan buses (right).
// Layer 1 = deep plaza in perspective (paving converges to VP), turnstile row "EINGANG" at the back (y≈935),
// ticket booth KASSE, FANARTIKEL stand, lamp posts, bins, crowd barriers, bollards, litter, pigeons, ground star mosaic.
// Layer 2 = sparse foreground: full-height flag pole (left) + lamp mast (right) that only enter at Z<.9 (they hide the
// far-layer edge at Z .8), blurred barrier ends at the bottom corners.
// The plaza is DEEP: people/cart get smaller towards the stadium. Use stadiumS(y) for the character height factor
// (h = 640*stadiumS(y)). The scene draws the queue (QUEUE path) and the cart (CART). The cart spot and queue path are free.
import {registerLoc,LW,LH} from '../kit'
// perspective: vanishing line y=763; s=1 at the front floor 1430, s=.25 at the turnstiles
export const SVP=763, SFLOOR=1430
export const stadiumS=(y:number)=>Math.max(.05,(y-SVP)/(SFLOOR-SVP))
// CART: food-cart spot on the plaza (base centre, y = wheels on the ground, s = scale: cart ≈ 560*s wide; Bruno behind it h=640*s)
export const CART={x:1660,y:1110,s:stadiumS(1110)}
// QUEUE: polyline from the cart's serving side through the plaza, snaking back towards the turnstiles (layer-1 coords).
// Place fans along it every ≈ 75*stadiumS(y) px, draw back-to-front (small y first). First point = head of the queue.
export const QUEUE:number[][]=[[1450,1135],[1200,1150],[900,1165],[620,1175],[380,1160],[300,1110],[420,1060],[700,1045],[1000,1035],[1300,1020],[1480,995],[1400,975],[1150,968],[850,962],[600,955],[420,948]]
// GATES: turnstile row on layer 1 (x centres, base y); TUNNEL: arch with green turf glimpse on layer 0; LED board on layer 0
export const GATES=[690,890,1090,1510,1710,1910],GATEY=935,TUNNEL={x:1300,y:620,w:360,h:300},LED={x:1080,y:395,w:440,h:150}
// lamp heads (layer 1, for an evening pass): [x,y] ; floodlight banks (layer 0) [x,y]
export const SLAMPS=[[470,700],[2130,690],[90,250],[2510,250]],FLOOD=[[170,95],[620,40],[1980,40],[2430,95]]
const INK='#211424', RED='#e3262f', WHITE='#fbf7f0', DRED='#a8141e'
registerLoc('stadiumMIL',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 const S=(x,y,s,fn)=>{c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()}
 const star=(x,y,R,f,w=5)=>{const a:number[]=[];for(let i=0;i<10;i++){const q=-Math.PI/2+i*Math.PI/5,rr=i%2?R*.45:R;a.push(x+rr*Math.cos(q),y+rr*Math.sin(q))}p(f,w,...a)}
 const flag=(x,y,h,col,col2,wave=0)=>{line('#c9ccd6',8,x,y,x,y-h);line(INK,3,x,y,x,y-h);o(x,y-h-6,9,9,'#ffd23f',4)
  const fy=y-h+8,fw=h*.42,fh=h*.26,k=Math.sin(wave)*14;c.beginPath();c.moveTo(x,fy);c.bezierCurveTo(x+fw*.35,fy-12+k,x+fw*.65,fy+12-k,x+fw,fy+k*.4)
  c.lineTo(x+fw,fy+fh+k*.4);c.bezierCurveTo(x+fw*.65,fy+fh+12-k,x+fw*.35,fy+fh-12+k,x,fy+fh);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
  c.save();c.clip();c.fillStyle=col2;c.fillRect(x,fy+fh*.38,fw+20,fh*.24);c.restore();star(x+fw*.5,fy+fh*.5,fh*.2,'#ffd23f',3)}
 if(j===0){
  // sky: deep blue → light at the horizon, sun, clouds, birds
  r(-20,-20,LW+40,LH+40,grad(0,0,0,1000,'#1c48b0','#3f86e6','#a9dcff','#e8f6ff'),0)
  glow(2380,120,460,'#fff8d8cc');o(2380,120,70,70,'#fff6cc',0)
  for(let i=0;i<6;i++){const x=120+i*470,y=150+60*Math.sin(i*2.3);o(x,y,170,46,'#ffffff',0);o(x+70,y-28,100,46,'#ffffff',0);o(x-60,y+8,80,30,'#f2f8ff',0)}
  for(let i=0;i<7;i++){const x=900+i*70+(i%2)*30,y=120+(i%3)*30;line(INK,4,x-14,y,x,y+8,x+14,y)}
  // far city at the edges (behind tram + buses)
  const cs=['#9db7d6','#b6c6e0','#a8bdd8','#c3cfe4']
  for(let i=0;i<7;i++){const x=-80+i*95+(i%2)*20,h=260+((i*67)%180);r(x,960-h,90,h,cs[i%4],4);for(let k=0;k<Math.floor(h/60)-1;k++)r(x+18,980-h+k*60,54,24,'#e8f0fa',0)}
  for(let i=0;i<7;i++){const x=2140+i*80,h=240+((i*53)%200);r(x,960-h,80,h,cs[(i+1)%4],4);for(let k=0;k<Math.floor(h/60)-1;k++)r(x+14,980-h+k*60,50,24,'#e8f0fa',0)}
  r(330,600,40,360,'#b0c0d8',4);o(350,600,60,40,'#c3cfe4',4)                                    // TV tower stump
  // floodlight masts (lattice) — behind the roof
  for(const [fx,fy] of FLOOD){line('#7c8496',26,fx,fy+80,fx+(fx<1300?60:-60),720);line(INK,4,fx-12,fy+80,fx+(fx<1300?48:-72),720);line(INK,4,fx+12,fy+80,fx+(fx<1300?72:-48),720)
   for(let k=0;k<8;k++){const u=k/8,yy=fy+90+u*620,xx=fx+(fx<1300?60:-60)*u;line('#5a6070',3,xx-12,yy,xx+12,yy+40)}
   r(fx-130,fy-60,260,150,'#4a5262',7,8);for(let a=0;a<4;a++)for(let b=0;b<2;b++){r(fx-115+a*60,fy-45+b*65,50,52,'#fffbe6',4,6);o(fx-90+a*60,fy-19+b*65,12,12,'#ffffff',0)}
   glow(fx,fy+10,200,'#ffffff55')}
  // stadium bowl: roof rim arc, truss band, facade ribs
  const rimY=(x)=>520-300*Math.sqrt(Math.max(0,1-((x-1300)/1500)**2)) // top edge
  c.beginPath();c.moveTo(-60,1100);for(let x=-60;x<=2660;x+=20)c.lineTo(x,rimY(x));c.lineTo(2660,1100);c.closePath()
  c.fillStyle=grad(0,200,0,1000,'#eef1f6','#d6dbe6');c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke()
  // roof membrane band with steel truss
  c.save();c.beginPath();c.moveTo(-60,1100);for(let x=-60;x<=2660;x+=20)c.lineTo(x,rimY(x));c.lineTo(2660,1100);c.closePath();c.clip()
  const bandY=(x)=>rimY(x)+130
  c.beginPath();for(let x=-60;x<=2660;x+=20)c.lineTo(x,bandY(x));c.lineTo(2660,-20);c.lineTo(-60,-20);c.closePath();c.fillStyle=grad(0,200,0,500,'#ffffff','#dfe4ec');c.fill()
  for(let x=-60;x<2660;x+=70){line('#8a93a6',4,x,rimY(x)+14,x+35,bandY(x+35)-10,x+70,rimY(x+70)+14)}
  c.beginPath();for(let x=-60;x<=2660;x+=20)c.lineTo(x,rimY(x)+14);c.lineWidth=5;c.strokeStyle='#8a93a6';c.stroke()
  c.beginPath();for(let x=-60;x<=2660;x+=20)c.lineTo(x,bandY(x));c.lineWidth=7;c.strokeStyle=INK;c.stroke()
  // shadow under roof + upper facade: red/white vertical ribs (2.5D: each rib light side + shade side)
  c.beginPath();for(let x=-60;x<=2660;x+=20)c.lineTo(x,bandY(x));for(let x=2660;x>=-60;x-=20)c.lineTo(x,bandY(x)+50);c.closePath();c.fillStyle='#2a2440';c.fill()
  for(let x=-40,i=0;x<2660;x+=86,i++){const y0=bandY(x+43)+50,col=i%3===0?RED:WHITE,sh=i%3===0?DRED:'#c9ced9'
   p(col,4,x,y0,x+62,y0,x+62,860,x,860);p(sh,4,x+62,y0,x+86,y0,x+86,860,x+62,860)}
  // glass concourse band + stair towers
  r(-60,860,2720,90,grad(0,860,0,950,'#2d5d86','#1b3a5c'),7)
  for(let x=-40;x<2660;x+=86){line('#7fb6dd',4,x,866,x,946);r(x+10,874,30,30,'#ffe9a8',0)}
  line(WHITE,6,-60,905,2660,905)
  for(const x of [120,2380]){r(x,600,200,360,'#d6dbe6',7,6);for(let k=0;k<6;k++)line('#8a93a6',5,x+10,620+k*55,x+190,650+k*55);r(x+60,880,80,80,'#3a4258',6,4)}
  c.restore()
  // roof rim outline again on top
  c.beginPath();for(let x=-60;x<=2660;x+=20)c.lineTo(x,rimY(x));c.lineWidth=9;c.strokeStyle=INK;c.stroke()
  // big club name + crest on the facade
  r(700,330,1200,0,'',0)
  const cx=1300;o(cx,300,86,86,WHITE,8);o(cx,300,68,68,RED,5);star(cx,300,46,'#ffd23f',5)
  r(cx-500,520,1000,0,'',0)
  // LED board over the tunnel
  r(LED.x-12,LED.y-12,LED.w+24,LED.h+24,'#2a2440',8,10);r(LED.x,LED.y,LED.w,LED.h,'#0d1430',4,6)
  for(let a=0;a<LED.w;a+=8)line('#1a2550',2,LED.x+a,LED.y+4,LED.x+a,LED.y+LED.h-4)
  txt('HEUTE 18:30',LED.x+LED.w/2,LED.y+48,54,'#ffd23f',0);txt('ANPFIFF!',LED.x+LED.w/2,LED.y+108,54,'#ff5a50',0)
  // hanging banners left + right of the board
  for(const [bx,t1] of [[560,'HEIMSPIEL'],[1840,'SV STERN 09']] as any){r(bx,330,200,500,RED,6);r(bx+14,344,172,472,'#f04048',0)
   for(let k=0;k<6;k++)o(bx+20+k*32,830,16,14,RED,4)
   c.save();c.translate(bx+100,535);c.rotate(Math.PI/2);txt(t1,0,0,42,WHITE,INK);c.restore();star(bx+100,380,26,'#ffd23f',4)}
  for(const bx of [300,2160]){r(bx,600,140,240,WHITE,6);r(bx,600,140,40,RED,5);txt('09',bx+70,730,70,RED,INK)}
  // tunnel arch: dark tunnel, bright pitch + stand glimpse
  const T=TUNNEL;c.save();c.beginPath();c.moveTo(T.x-T.w/2,T.y+T.h);c.lineTo(T.x-T.w/2,T.y+T.w/2);c.arc(T.x,T.y+T.w/2,T.w/2,Math.PI,0);c.lineTo(T.x+T.w/2,T.y+T.h);c.closePath()
  c.fillStyle='#1a1428';c.fill();c.clip()
  r(T.x-120,T.y+90,240,170,grad(0,T.y+90,0,T.y+260,'#c8384a','#7a1e30'),0);for(let a=0;a<6;a++)for(let b=0;b<4;b++)o(T.x-100+a*40,T.y+110+b*30,7,7,['#fff','#ffd23f','#e3262f'][(a+b)%3],0)
  r(T.x-120,T.y+250,240,60,grad(0,T.y+250,0,T.y+310,'#5ccf5a','#2f9a3e'),0);for(let a=0;a<6;a++)r(T.x-120+a*40,T.y+250,20,60,'#4cbf4c',0);line('#ffffff',4,T.x-120,T.y+268,T.x+120,T.y+268)
  glow(T.x,T.y+250,180,'#fffbe088');c.restore()
  c.beginPath();c.moveTo(T.x-T.w/2,T.y+T.h);c.lineTo(T.x-T.w/2,T.y+T.w/2);c.arc(T.x,T.y+T.w/2,T.w/2,Math.PI,0);c.lineTo(T.x+T.w/2,T.y+T.h);c.lineWidth=12;c.strokeStyle=INK;c.stroke();c.lineWidth=6;c.strokeStyle=RED;c.stroke()
  r(T.x-150,T.y-20,300,50,WHITE,6,10);txt('AUFGANG A',T.x,T.y+6,30,RED,0)
  // flag row in front of the facade (on far layer, base y 960)
  for(let i=0;i<14;i++){const x=180+i*172;if(Math.abs(x-T.x)<200)continue;flag(x,975,300,i%2?RED:WHITE,i%2?WHITE:RED,i*1.3)}
  // tram stop (left) with a parked red/white tram
  r(-40,890,470,60,'#cfd5de',6);r(-60,770,560,0,'',0)
  r(-60,760,480,190,RED,7,28);r(-60,900,480,50,WHITE,6);for(let k=0;k<4;k++)r(-30+k*105,790,85,70,'#9ed6f6',5,8)
  r(200,700,200,40,'#ffd23f',6,8);txt('11 STADION',300,720,26,INK,0);line('#3a4352',5,-60,690,480,690);line('#3a4352',4,60,690,60,760);line('#3a4352',4,360,690,360,760)
  o(40,955,24,24,'#2a2238',5);o(330,955,24,24,'#2a2238',5)
  r(450,780,24,180,'#3a4352',5);r(420,740,84,60,'#ffd23f',6,8);txt('H',462,770,40,'#2d8a4a',0)
  // fan buses (right)
  for(const [bx,bc] of [[2180,'#ffffff'],[2400,'#e9eef4']] as any){r(bx,780,330,180,bc,7,22);r(bx,900,330,26,RED,5);for(let k=0;k<4;k++)r(bx+18+k*76,800,62,64,'#8ec8ee',4,8);o(bx+70,962,24,24,'#2a2238',5);o(bx+260,962,24,24,'#2a2238',5)}
  txt('FANBUS',2345,913,22,WHITE,0)
  // ground strip at the base (hidden by the plaza mostly)
  r(-40,960,LW+80,600,grad(0,960,0,1200,'#c8bca8','#b8ab96'),5)
  for(let i=0;i<20;i++)o(i*140,975,70,26,i%2?'#4f8a4c':'#3f7a46',4)
 }
 if(j===1){
  // deep plaza: warm stone paving, perspective lines to the vanishing point, transverse joints with growing spacing
  r(-40,900,LW+80,640,grad(0,900,0,1520,'#cdbfaa','#e3d6c0','#d8c8ae'),0)
  for(let k=-24;k<=24;k++){const xb=1300+k*230,xt=1300+(xb-1300)*(900-SVP)/(1520-SVP);line('#a8977c66',3,xt,900,xb,1520)}
  for(let y=905,d=10;y<1520;y+=d,d*=1.16)line('#a8977c55',3,-40,y,LW+40,y)
  // light/dark tile accents (club colours worked into the paving)
  for(let k=0;k<40;k++){const y=930+rnd()*560,s=(y-SVP)/667,x=-100+rnd()*2800;c.save();c.globalAlpha=.25;o(x,y,60*s,14*s,'#b8a68a',0);c.restore()}
  // star mosaic in the paving (front centre)
  c.save();c.translate(1000,1330);c.scale(1,.24);o(0,0,330,330,'#d9cfc0',6);o(0,0,280,280,RED,5);o(0,0,250,250,WHITE,4);star(0,0,200,RED,6);c.restore()
  // curb at the back + strip of grass + hedge in front of the stadium base
  r(-40,880,LW+80,28,'#a59a8a',5);for(let i=0;i<30;i++)o(i*92,885,40,14,'#5a9a4c',3)
  // turnstile row: gate frames with roof, numbered signs, rotating bars, green arrows; fence between
  const gs=stadiumS(GATEY)
  // low fence between the gates, gate canopy on posts, EINGANG banner above (tunnel stays visible in the gap)
  for(let k=0;k<26;k++){const x=560+k*58;if(Math.abs(x-1300)<110)continue;line('#3a4352',4,x,GATEY-110,x,GATEY)}
  line('#3a4352',6,560,GATEY-110,1190,GATEY-110);line('#3a4352',6,1410,GATEY-110,2040,GATEY-110)
  for(const [a,b] of [[600,1180],[1420,2000]]){r(a,GATEY-318,b-a,30,'#3a4352',6,6);r(a+10,GATEY-292,b-a-20,10,'#fff6d8',3,4);line('#3a4352',10,a+20,GATEY-290,a+20,GATEY);line('#3a4352',10,b-20,GATEY-290,b-20,GATEY)
   r((a+b)/2-200,GATEY-400,400,76,RED,7,12);txt('EINGANG '+(a<1300?'WEST':'OST'),(a+b)/2,GATEY-361,40,WHITE,INK)}
  GATES.forEach((gx,i)=>S(gx,GATEY,gs*1.7,()=>{
   r(-110,-560,220,560,'#dfe4ec',7,8);r(-90,-520,180,420,'#2a2440',5,4)
   r(-70,-640,140,90,WHITE,6,10);txt('TOR '+(i+1),0,-596,44,RED,0)
   r(-60,-480,120,60,'#0d1430',4,6);p('#4fd17a',3,-20,-465,20,-450,-20,-435)
   r(-40,-260,80,200,'#9aa3b4',5,8);for(const a of [-.4,0,.4])line('#cfd5de',14,0,-210,Math.cos(a)*120,-210+Math.sin(a)*30);line(INK,4,0,-260,0,-60)
   r(-110,-30,220,30,'#7c8496',5,4)}))
  // ticket booth KASSE (left, mid depth)
  S(230,1010,stadiumS(1010),()=>{r(-200,-520,400,520,'#f2efe8',7,10);r(-230,-600,460,100,RED,7,14);txt('KASSE',0,-550,70,WHITE,INK)
   r(-160,-460,320,200,'#9ed6f6',6,8);line(WHITE,6,0,-460,0,-260);r(-170,-260,340,30,'#c9ced9',5,4);r(-160,-200,140,190,'#e3262f',5,6);txt('TICKETS',90,-120,34,RED,0)})
  // FANARTIKEL stand (right, mid depth): scarves hanging, flag
  S(2330,1020,stadiumS(1020),()=>{r(-260,-430,520,430,'#d8c6a8',7,8);r(-300,-560,600,140,RED,7,10)
   for(let k=0;k<6;k++)p(k%2?WHITE:RED,5,-300+k*100,-420,-200+k*100,-420,-200+k*100,-370,-250+k*100,-340,-300+k*100,-370)
   txt('FANARTIKEL',0,-490,62,WHITE,INK)
   for(let k=0;k<7;k++){const x=-220+k*70;r(x,-330,44,230,k%2?RED:WHITE,5,4);for(let m=0;m<4;m++)r(x,-300+m*50,44,16,k%2?WHITE:RED,0)}
   r(-260,-100,520,100,'#8a6a4a',6,4);for(let k=0;k<5;k++)o(-200+k*100,-110,34,22,k%2?RED:WHITE,4)})
  // crowd barriers (Absperrgitter) along the back of the plaza, behind the queue
  const gitter=(x0,y,n)=>{const s=stadiumS(y);for(let k=0;k<n;k++)S(x0+k*230*s,y,s,()=>{r(0,-170,220,150,'',6,6);for(let m=1;m<8;m++)line('#9aa3b4',5,m*27,-166,m*27,-24);r(0,-170,220,150,'',7,6);line('#7c8496',10,0,-20,-20,0);line('#7c8496',10,220,-20,240,0)})}
  gitter(80,930,4);gitter(1960,930,5);gitter(1720,1060,2)
  // lamp posts (classic double-head), scaled by depth; heads in SLAMPS for evening passes
  const lamp=(x,y)=>S(x,y,stadiumS(y),()=>{r(-16,-1500,32,1500,'#3a4352',6);r(-36,-60,72,60,'#3a4352',6,6)
   for(const d of [-1,1]){line('#3a4352',12,0,-1460,d*130,-1500);r(d*130-50,-1510,100,40,'#3a4352',6,8);r(d*130-38,-1472,76,14,'#fff6d8',3,4)}
   r(-50,-900,100,260,RED,5,4);star(0,-800,30,'#ffd23f',3);txt('09',0,-700,40,WHITE,0)})
  lamp(470,1000);lamp(2130,995)
  // bins + bollards + litter
  const bin=(x,y)=>S(x,y,stadiumS(y),()=>{r(-55,-170,110,170,'#e6782a',6,12);r(-62,-185,124,26,'#b85a1a',5,8);r(-20,-150,40,10,INK,0,4)})
  bin(560,1060);bin(1960,1090);bin(820,1260);bin(2380,1300)
  for(const [bx,by] of [[1180,1250],[1500,1265],[1820,1280],[600,1300]])S(bx,by,stadiumS(by),()=>{r(-26,-150,52,150,'#5a6478',5,14);r(-26,-120,52,20,WHITE,0)})
  for(const [lx,ly,col] of [[1120,1380,RED],[1430,1450,WHITE],[780,1410,'#ffd23f'],[2050,1360,WHITE],[300,1420,RED],[2240,1460,'#4fd17a']] as any){const s=stadiumS(ly)
   S(lx,ly,s,()=>{c.save();c.rotate(.9);r(-14,-34,28,40,col,4,4);c.restore()})}
  S(1720,1420,1,()=>{c.save();c.rotate(-.12);r(-90,-12,180,24,RED,5,6);for(let m=0;m<5;m++)r(-80+m*36,-12,16,24,WHITE,0);c.restore();line(INK,3,-90,-10,-110,6);line(INK,3,90,0,112,14)}) // dropped scarf
  o(2000,1470,120,22,'#bfb19a',5);for(let k=0;k<5;k++)line('#8a7f6e',4,1910+k*44,1458,1910+k*44,1482)                // drain grate
  // pigeons
  const pigeon=(x,y,d)=>S(x,y,stadiumS(y),()=>{c.scale(d,1);o(0,-30,36,24,'#9aa0b4',5);o(30,-52,16,16,'#9aa0b4',5);p('#ffb43c',3,44,-54,58,-50,44,-46);o(34,-55,3,3,INK,0);line('#e06a50',4,-6,-8,-10,0);line('#e06a50',4,8,-8,10,0)})
  pigeon(900,1320,1);pigeon(960,1335,-1);pigeon(1260,1190,1)
  // edge masts on the plaza (x<175 / x>2425): only in frame at Z≈.8 (cover the far-layer edge there)
  r(120,-40,44,1500,'#c9ccd6',7);o(142,-40,20,20,'#ffd23f',5);r(-60,40,180,1040,RED,7,4);for(let k=0;k<5;k++)r(-60,140+k*190,180,70,WHITE,0);r(-60,40,180,1040,'',7,4);star(30,1000,36,'#ffd23f',4)
  r(90,1420,104,40,'#7c8496',6,6)
  r(2436,-40,44,1500,'#c9ccd6',7);o(2458,-40,20,20,'#ffd23f',5);r(2480,40,180,1040,WHITE,7,4);for(let k=0;k<5;k++)r(2480,140+k*190,180,70,RED,0);r(2480,40,180,1040,'',7,4);star(2570,1000,36,'#ffd23f',4)
  r(2406,1420,104,40,'#7c8496',6,6)
  // sign post to the stadium
  S(120,1180,stadiumS(1180),()=>{r(-12,-700,24,700,'#3a4352',5);r(-20,-680,300,80,'#2d6ad1',6,8);txt('STADION →',130,-640,40,WHITE,0);r(-280,-580,300,80,'#2d8a4a',6,8);txt('← TRAM 11',-130,-540,38,WHITE,0)})
 }
 if(j===2){
  // blurred barrier ends at the bottom corners
  for(const x0 of [-60,2240]){r(x0,1330,460,200,'',0);for(let m=0;m<10;m++)line('#9aa3b4',12,x0+m*46,1340,x0+m*46,1520);r(x0,1320,440,210,'',12,10)}
 }
})
