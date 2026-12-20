// stadiumNightFB / stadiumDayFB — big football stadium of FC BLITZ (blue/white), seen from the pitch towards one goal.
// Layer 0 = sky (night: deep navy + stars / day: blue + clouds), 4 lattice floodlight masts with light banks (FLOOD), dark roof ring
//           with under-roof lamps, the stand bowl (22 tiers of blue seats, lighter aisles, white seat lettering "FC BLITZ"; the bowl
//           rises towards the sides), lower concourse. With full=true (finalStadiumFB) the seats are packed with fans.
// Layer 1 = deep pitch in perspective (mowing stripes, goal line, 5-m box, penalty-box front line, penalty spot, arc), LED ad boards
//           behind the goal (y 788–856). The GOAL itself is NOT baked: draw it with goalFB(c,bulge,…) in v.mid (so balls can go in).
// Layer 2 = sparse: two blurred corner flags/pitch-side camera bits at the bottom corners.
// Depth: fbS(y) = (y-SVP)/(SFLOOR-SVP) → character h = 640*fbS(y). 1 m ≈ 355*fbS(y) px. Goal line y=882 (s .25: Bruno ≈160 px layer),
//        penalty spot y=1037 (s .46), 16-m line y=1284 (s .8). Wide: Z .8–.85, fx 1300, fy 800–900 → Bruno at the spot ≈ 12–15 % of the frame.
// Camera limits: Z ≥ .8 (fx 1000–1600). Crane: start fy 300–450 (masts + roof) → end fy 900. Max Z ≈ 2.2 on the mid layer.
// Night: draw with kind 'stadiumNightFB' and the look 'inside' (the floodlit pitch is baked bright) or apply floodPass(c,v,on,t) after the
//        characters: on 0 = lights off (dark blue, only phones/lamps), 1 = floodlights on (glow on the banks + light cones).
// Day: kind 'stadiumDayFB' + lookBg 'fresh'/'test'/'gold'.
import {registerLoc,LW,LH,light} from '../../epMIL/kit'
export const SVP=700,SFLOOR=1430,PXM=355
export const fbS=(y:number)=>Math.max(.05,(y-SVP)/(SFLOOR-SVP))
export const yAtD=(d:number)=>SVP+(SFLOOR-SVP)*6/d          // depth in metres from the camera → layer-1 y
export const GOAL={x:1300,y:882,s:.25,w:650,h:217}            // goal line centre (base of the posts), posts at x±w/2, crossbar h
export const SPOT={x:1300,y:1037,s:.4615}
export const BOX16=1284, BOX5=937, BOARDS={y0:788,y1:856}
// far layer anchors: floodlight banks [x,y], stand top curve standTop(x), stand base y 1060, scoreboard spot SB (finalStadiumFB)
export const FLOOD=[[150,110],[760,44],[1840,44],[2450,110]]
export const standTop=(x:number)=>{const q=(x-1300)/1300;return 360-160*q*q}
export const SB={x:1300,y:300,w:640,h:200}
const INK='#211424'
export function drawStadium(c,j,P,o:{night:boolean,full:boolean}){
 const {r,o:ov,p,line,glow,txt,grad,rnd}=P
 const N=o.night
 if(j===0){
  // sky
  if(N){r(-320,-320,LW+640,LH+640,grad(0,-300,0,900,'#04061a','#0b1236','#1d2a62','#2c3a78'),0)
   for(let i=0;i<160;i++){const x=-300+rnd()*3200,y=-300+rnd()*700,a=.4+rnd()*.6;c.globalAlpha=a;ov(x,y,1.5+rnd()*2.5,1.5+rnd()*2.5,'#ffffff',0);c.globalAlpha=1}
   glow(2200,-60,220,'#fff8e0aa');ov(2200,-60,46,46,'#fff6dc',0)}
  else{r(-320,-320,LW+640,LH+640,grad(0,-300,0,900,'#1c48b0','#3f86e6','#a9dcff','#e8f6ff'),0)
   for(let i=0;i<7;i++){const x=-100+i*470,y=-60+50*Math.sin(i*2.3);ov(x,y,170,46,'#ffffff',0);ov(x+70,y-28,100,46,'#ffffff',0)}}
  // floodlight masts (behind the roof): lattice down to the roof
  for(const [fx,fy] of FLOOD){const dx=fx<1300?50:-50
   line('#59627a',24,fx,fy+70,fx+dx,700);line(INK,4,fx-12,fy+70,fx+dx-12,700);line(INK,4,fx+12,fy+70,fx+dx+12,700)
   for(let k=0;k<9;k++){const u=k/9,yy=fy+80+u*600,xx=fx+dx*u;line('#3f465a',3,xx-12,yy,xx+12,yy+44)}
   r(fx-150,fy-70,300,150,'#3a4152',7,8)
   for(let a=0;a<5;a++)for(let b=0;b<2;b++){r(fx-138+a*56,fy-58+b*66,48,58,N?'#fffbe6':'#d9dde6',4,6);if(N)ov(fx-114+a*56,fy-29+b*66,12,12,'#ffffff',0)}}
  // roof ring above the stands (dark underside, small lamps)
  c.beginPath();for(let x=-320;x<=LW+320;x+=20)c.lineTo(x,standTop(x)-110);for(let x=LW+320;x>=-320;x-=20)c.lineTo(x,standTop(x)+8);c.closePath()
  c.fillStyle=N?'#1c2036':'#cfd5e2';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke()
  c.beginPath();for(let x=-320;x<=LW+320;x+=20)c.lineTo(x,standTop(x)-110);for(let x=LW+320;x>=-320;x-=20)c.lineTo(x,standTop(x)-80);c.closePath();c.fillStyle=N?'#3a4262':'#eef1f6';c.fill();c.lineWidth=5;c.stroke()
  for(let x=-300;x<LW+300;x+=60){const y=standTop(x)-30;r(x-14,y-5,28,10,N?'#ffe9b0':'#9aa3b4',0,4)}
  for(let x=-300;x<LW+300;x+=140)line(N?'#2a2f4a':'#aab2c2',4,x,standTop(x)-80,x+70,standTop(x+70)-4)
  // stand bowl: tiers from the base (y 1060) to the top curve; tiers get thinner upwards
  const YB=1060,NR=22,hs:number[]=[];let tot=0;for(let k=0;k<NR;k++){hs.push(Math.pow(.95,k));tot+=hs[k]}
  const rowY=(x,k)=>{const span=YB-standTop(x);let cum=0;for(let m=0;m<k;m++)cum+=hs[m];return YB-span*cum/tot}
  const seat=N?['#1f4aa0','#2858b6']:['#2459c4','#2f68d6']
  for(let k=0;k<NR;k++){c.beginPath();for(let x=-320;x<=LW+320;x+=20)c.lineTo(x,rowY(x,k));for(let x=LW+320;x>=-320;x-=20)c.lineTo(x,rowY(x,k+1));c.closePath()
   c.fillStyle=seat[k%2];c.fill();c.lineWidth=2;c.strokeStyle='#0f1d4a';c.stroke()}
  // white seat lettering FC BLITZ (back stand) + white seat stripes on the wings
  c.save();c.beginPath();for(let x=-320;x<=LW+320;x+=20)c.lineTo(x,rowY(x,NR));c.lineTo(LW+320,YB);c.lineTo(-320,YB);c.closePath();c.clip()
  // aisles (stairs) radiating
  for(let a=-7;a<=7;a++){const xb=1300+a*330,xt=1300+a*300;c.beginPath();c.moveTo(xb-10,YB);c.lineTo(xt-7,standTop(xt));c.lineTo(xt+7,standTop(xt));c.lineTo(xb+10,YB);c.closePath();c.fillStyle=N?'#8d96b4':'#c9cfdc';c.fill()}
  // seat backs
  for(let k=0;k<NR;k++){const hh=(rowY(1300,k)-rowY(1300,k+1)),sw=Math.max(6,hh*.55)
   for(let x=-300;x<LW+300;x+=sw*1.35){const y=rowY(x,k+1);if(o.full)break;c.fillStyle=N?'#173a85':'#1d4ca8';c.fillRect(x,y+hh*.12*(rowY(x,k)-y)/hh,sw,(rowY(x,k)-y)*.45)}}
  if(!o.full){c.save();c.globalAlpha=.92;txt('FC BLITZ',1300,rowY(1300,13),150,N?'#dfe6f6':'#ffffff',0);c.restore()}
  if(o.full)crowdStands(c,P,rowY,NR,N)
  c.restore()
  // tier fascia: one balcony band in the middle (club colours) + lower wall
  c.beginPath();for(let x=-320;x<=LW+320;x+=20)c.lineTo(x,rowY(x,9));for(let x=LW+320;x>=-320;x-=20)c.lineTo(x,rowY(x,9)+16);c.closePath();c.fillStyle='#f4f6fb';c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke()
  if(o.full){const by=rowY(1300,9)+6;r(700,by,1200,70,'#1f56c8',6,4);txt('FC BLITZ · UNSER STOLZ',1300,by+36,52,'#ffffff',INK)}
  r(-320,YB-10,LW+640,LH,N?'#141a34':'#5a6478',0);line(INK,6,-320,YB-10,LW+320,YB-10)
 }
 if(j===1){
  // pitch: depth bands (mowing stripes) every 2.5 m, then lines
  r(-320,BOARDS.y1-6,LW+640,LH,N?'#3fae4a':'#46b84c',0)
  for(let d=30;d>4;d-=2.5){const y0=yAtD(d),y1=yAtD(d-2.5);if(Math.floor(d/2.5)%2)r(-320,y0,LW+640,y1-y0,N?'#4cc257':'#55c95a',0)}
  // lateral stripes converging to the centre (subtle)
  for(let a=-9;a<=9;a+=2){const xt=1300+a*120,xb=1300+a*120*(1500-SVP)/(BOARDS.y1-SVP);c.save();c.globalAlpha=.08;p('#ffffff',0,xt-60,BOARDS.y1,xt+60,BOARDS.y1,xb+60*(1500-SVP)/(BOARDS.y1-SVP),1500,xb-60*(1500-SVP)/(BOARDS.y1-SVP),1500);c.restore()}
  const lw=(y)=>Math.max(3,.12*PXM*fbS(y))
  const L=(x0,y0,x1,y1)=>{c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.lineWidth=lw((y0+y1)/2);c.strokeStyle='#f4f8f0';c.stroke()}
  const X=(m,y)=>1300+m*PXM*fbS(y)
  L(-320,GOAL.y,LW+320,GOAL.y)                                       // goal line
  L(X(-9.16,GOAL.y),GOAL.y,X(-9.16,BOX5),BOX5);L(X(9.16,GOAL.y),GOAL.y,X(9.16,BOX5),BOX5);L(X(-9.16,BOX5),BOX5,X(9.16,BOX5),BOX5)
  L(-320,BOX16,LW+320,BOX16)                                         // 16-m line (sides are outside the frame)
  ov(SPOT.x,SPOT.y,.14*PXM*SPOT.s,.05*PXM*SPOT.s,'#f4f8f0',0)          // penalty spot
  c.beginPath();for(let a=-1.2;a<=1.2;a+=.04){const dz=13-9.15*Math.cos(a)*-1,m=9.15*Math.sin(a);const d=13-9.15*Math.cos(a);if(d>7.5)continue;const y=yAtD(Math.max(1,d));c.lineTo(X(m,y),y)}
  c.lineWidth=lw(1400);c.strokeStyle='#f4f8f0';c.stroke()
  // a few grass tufts + light shading near the boards
  for(let k=0;k<60;k++){const y=BOARDS.y1+20+rnd()*620,x=-300+rnd()*3200,s=fbS(y);line(N?'#2f8f3c':'#3a9c42',3,x,y,x-6*s,y-14*s);line(N?'#2f8f3c':'#3a9c42',3,x+6*s,y,x+8*s,y-12*s)}
  r(-320,BOARDS.y1-6,LW+640,30,'rgba(20,40,20,.25)',0)
  // LED ad boards behind the goal
  r(-320,BOARDS.y0,LW+640,BOARDS.y1-BOARDS.y0,'#0d1430',5)
  const ads=[['FC BLITZ','#1f56c8','#ffffff'],['TOR!','#ffd23f','#211424'],['BLITZ-SPORT','#ffffff','#1f56c8'],['KICK OFF','#e3262f','#ffffff']]
  for(let i=0;i<9;i++){const x=-300+i*360,[s,bg,fg]=ads[i%4];r(x+6,BOARDS.y0+7,348,BOARDS.y1-BOARDS.y0-14,bg,3,4);txt(s,x+180,(BOARDS.y0+BOARDS.y1)/2+2,38,fg,0)}
  line(INK,5,-320,BOARDS.y1,LW+320,BOARDS.y1)
  // photographers' bags / water bottles by the boards (small)
  for(const bx of [420,2180]){const s=fbS(BOARDS.y1+8);r(bx,BOARDS.y1-40*s*3,90*s*3,40*s*3,'#2a2a34',4,6)}
 }
 if(j===2){
  for(const [x0,dir] of [[-40,1],[2640,-1]] as any){c.save();c.translate(x0,1520);c.scale(dir,1);r(0,-760,26,760,'#e9e2c8',6);p('#ffd23f',6,26,-760,170,-700,26,-640);c.restore()}
 }
}
// packed stands: fans per tier (heads, shirts in blue/white, away block in red on the left, scarves up, flags)
function crowdStands(c,P,rowY,NR,N){
 const {o:ov,r,rnd,line,p}=P
 const skins=['#f4d0ae','#e8b98e','#c98d62','#8a5a3c','#f8dcc0','#d9a77c'],hair=['#2e2018','#6a3a22','#c9a060','#111','#8a5a30','#dcdcdc']
 for(let k=NR-1;k>=0;k--){
  const hh=rowY(1300,k)-rowY(1300,k+1),sp=Math.max(9,hh*.62)
  for(let x=-300+(k%2)*sp*.5;x<LW+300;x+=sp*(.85+rnd()*.3)){
   const y=rowY(x,k),hk=(rowY(x,k)-rowY(x,k+1)),hr=hk*.24,away=x<640
   const sh=away?(rnd()<.8?'#d92a2a':'#f2f2f2'):[ '#1f56c8','#f4f6fb','#1f56c8','#2a6ae0','#f4f6fb','#ffd23f','#1f56c8'][Math.floor(rnd()*7)]
   const bx=x+(rnd()-.5)*sp*.2,top=y-hk*1.05
   c.beginPath();c.roundRect(bx-hk*.32,top+hr*1.6,hk*.64,hk*.9,hk*.2);c.fillStyle=sh;c.fill();c.lineWidth=Math.max(1.5,hk*.05);c.strokeStyle='#120c14';c.stroke()
   ov(bx,top+hr*.9,hr,hr*1.08,skins[Math.floor(rnd()*6)],Math.max(1.5,hk*.05))
   c.beginPath();c.arc(bx,top+hr*.75,hr*1.02,Math.PI*1.05,Math.PI*1.95);c.fillStyle=hair[Math.floor(rnd()*6)];c.fill()
   const q=rnd()
   if(q<.16){const cs=away?['#d92a2a','#ffffff']:['#1f56c8','#ffffff'];for(let m=0;m<4;m++){c.fillStyle=cs[m%2];c.fillRect(bx-hk*.55+m*hk*.275,top-hr*.6,hk*.28,hr*.55)}}   // scarf held up
   else if(q<.36){line(sh,Math.max(2,hk*.12),bx-hk*.28,top+hr*2,bx-hk*.42,top-hr*.4);line(sh,Math.max(2,hk*.12),bx+hk*.28,top+hr*2,bx+hk*.42,top-hr*.4)}   // arms up
  }}
 // big waving flags in the crowd
 for(let i=0;i<9;i++){const x=150+i*300+rnd()*80,k=3+Math.floor(rnd()*14),y=rowY(x,k)-40,away=x<640,w=110,h=70
  line('#d8d8d8',4,x,y+60,x,y-h);c.beginPath();c.moveTo(x,y-h);c.quadraticCurveTo(x+w*.5,y-h-16,x+w,y-h+6);c.lineTo(x+w,y-h+h*.8);c.quadraticCurveTo(x+w*.5,y-h+h*.6,x,y-h+h*.7);c.closePath()
  c.fillStyle=away?'#d92a2a':(i%2?'#1f56c8':'#f4f6fb');c.fill();c.lineWidth=4;c.strokeStyle='#120c14';c.stroke()
  if(!away){c.fillStyle=i%2?'#f4f6fb':'#1f56c8';c.fillRect(x+w*.4,y-h+4,w*.2,h*.62)}}
}
registerLoc('stadiumNightFB',(c,j,P)=>drawStadium(c,j,P,{night:true,full:false}))
registerLoc('stadiumDayFB',(c,j,P)=>drawStadium(c,j,P,{night:false,full:false}))
// goal (mid layer, dynamic): posts + crossbar + net in perspective. bulge 0..1 pushes the back net out at (bx,by) (layer coords);
// keep the ball drawn BEFORE goalFB when it is inside the goal (the front net mesh goes over it).
export function goalFB(c,bulge=0,bx=GOAL.x,by=GOAL.y-80){
 const G=GOAL,sB=fbS(868),xl=G.x-G.w/2,xr=G.x+G.w/2,bl=G.x-3.66*PXM*sB,br=G.x+3.66*PXM*sB,bh=2.0*PXM*sB,top=G.y-G.h
 c.save();c.lineJoin='round'
 // back net (with bulge)
 const bxl=bl,bxr=br,by0=868,byT=868-bh,K=bulge*40
 c.beginPath();c.moveTo(bxl,by0);c.lineTo(bxl,byT);c.lineTo(bxr,byT);c.lineTo(bxr,by0);c.closePath();c.fillStyle='rgba(235,240,255,.10)';c.fill()
 c.strokeStyle='rgba(235,240,255,.55)';c.lineWidth=2
 const bend=(x,y)=>{const d=Math.hypot(x-bx,y-by),f=Math.max(0,1-d/160);return [x+(x-bx)*f*.25*bulge,y-K*f*.4]}
 for(let i=0;i<=24;i++){const x=bxl+(bxr-bxl)*i/24;c.beginPath();for(let k=0;k<=10;k++){const [qx,qy]=bend(x,byT+(by0-byT)*k/10);c.lineTo(qx,qy)}c.stroke()}
 for(let k=0;k<=10;k++){const y=byT+(by0-byT)*k/10;c.beginPath();for(let i=0;i<=24;i++){const [qx,qy]=bend(bxl+(bxr-bxl)*i/24,y);c.lineTo(qx,qy)}c.stroke()}
 // side + roof nets
 for(const [a,b2] of [[xl,bxl],[xr,bxr]]){for(let k=0;k<=8;k++){const u=k/8;c.beginPath();c.moveTo(a,G.y-G.h*u);c.lineTo(b2,by0-bh*u);c.stroke()}for(let k=0;k<=4;k++){const u=k/4;c.beginPath();c.moveTo(a+(b2-a)*u,G.y+(by0-G.y)*u);c.lineTo(a+(b2-a)*u,top+(byT-top)*u);c.stroke()}}
 for(let i=0;i<=16;i++){const u=i/16;c.beginPath();c.moveTo(xl+(xr-xl)*u,top);c.lineTo(bxl+(bxr-bxl)*u,byT);c.stroke()}
 // posts + crossbar (white, ink outline)
 const pw=.12*PXM*G.s
 c.beginPath();c.moveTo(xl,G.y);c.lineTo(xl,top);c.lineTo(xr,top);c.lineTo(xr,G.y);c.lineWidth=pw+6;c.strokeStyle='#211424';c.stroke();c.lineWidth=pw;c.strokeStyle='#ffffff';c.stroke()
 line2(c,bxl,by0,bxl,byT);line2(c,bxr,by0,bxr,byT);line2(c,bxl,byT,xl,top);line2(c,bxr,byT,xr,top)
 c.restore()}
function line2(c,a,b,x,y){c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.lineWidth=5;c.strokeStyle='#c9ced9';c.stroke()}
// floodlights pass (screen space, after characters): on 0 = lights off (dark), 1 = on. Glow on the banks + soft light cones.
export function floodPass(c,v,on,t,W=1920,H=1080){
 if(on<1){c.save();c.globalCompositeOperation='multiply';c.globalAlpha=(1-on)*.88;c.fillStyle='#1a2150';c.fillRect(0,0,W,H);c.restore()}
 if(on<=0)return
 v.far(()=>{for(const [fx,fy] of FLOOD){light(c,fx,fy,420,'#fff8e0',on*.9);light(c,fx,fy,160,'#ffffff',on)
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=on*.07;const tx=fx<1300?fx+700:fx-700
  const g=c.createLinearGradient(fx,fy,tx,1200);g.addColorStop(0,'#fff6d8');g.addColorStop(1,'#fff6d800');c.fillStyle=g
  c.beginPath();c.moveTo(fx-100,fy);c.lineTo(fx+100,fy);c.lineTo(tx+600,1300);c.lineTo(tx-600,1300);c.closePath();c.fill();c.restore()}})}
