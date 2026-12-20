// festMIL — "Stadtfest" on the old market square, sunny morning before opening (no people). Warm cream town hall
// (RATHAUS) with clock tower, arcades and flags, colourful gabled half-timbered houses left/right, church spire, a Ferris
// wheel behind the right houses, string lights + bunting zig-zagging between the houses.
// Layer 0 = sky, wheel, houses, town hall, string lights. Layer 1 = deep cobbled square in perspective: stage with truss +
// "STADTFEST" banner, PA speakers and lamps, beer tables, market fountain, lanterns, crates, a fixed back row of tents
// (left/right, small). Layer 2 = sparse foreground (lantern posts at the edges only visible at Z<.9, bunting at the top,
// blurred beer bench / flower tubs in the bottom corners).
// The scene draws the market tents itself (TENTS + tent()/stall() helpers) so it can darken the square into the storm
// (lookBg 'night' + rain) and let tents fly away (rot, lift, no poles). Draw TENTS back-to-front (sort by y).
import {registerLoc,LW,LH,pen} from '../kit'
// perspective: s=1 at the front floor 1430; character height h = 640*festS(y)
export const FVP=760, FFLOOR=1430
export const festS=(y:number)=>Math.max(.05,(y-FVP)/(FFLOOR-FVP))
// BOOTH: Bruno's own stand spot (centre aisle, base centre; scene draws the cart/stand ≈ 560*s wide)
export const BOOTH={x:1300,y:1200,s:festS(1200)}
// STAGE (layer 1): deck front edge y, x0..x1, truss top y, banner centre; SPEAK speakers; FLIGHTS stage lamp heads (for flashes)
export const STAGE={x0:960,x1:1640,y:990,deck:900,top:500,banner:[1300,540]}
export const FLIGHTS=[[1060,600],[1180,600],[1420,600],[1540,600]]
// BULBS: string-light bulbs on layer 0 [x,y] (light them at night / let them swing & go out in the storm)
export const BULBS:number[][]=[]
// TENTS: the scene's market tents (layer-1 coords). x = centre, y = ground (pole feet), w = canopy width, h = apex height,
// col = canopy colour (white stripes added automatically; '#ffffff' = plain white canopy).
const T=(x,y,col)=>{const s=festS(y);return {x,y,w:1100*s,h:1000*s,col}}
export const TENTS=[
 T(150,1000,'#2f7de1'),T(2450,1000,'#e5302a'),
 T(300,1050,'#e5302a'),T(780,1050,'#ffffff'),T(1820,1050,'#2fa84f'),T(2300,1050,'#ffb020'),
 T(560,1190,'#ffffff'),T(2040,1190,'#2f7de1'),
]
const INK='#211424'
// tent(c,x,y,w,h,col,rot,o): one pop-up market tent. rot = rotation (rad) around the canopy centre; o.poles=false draws the
// canopy only (flying away), o.lift = extra lift in px (canopy rises off the poles), o.flap 0..1 = valance flutter.
export function tent(c,x,y,w,h,col,rot=0,o:any={}){
 const P=pen(c),{r,p,line}=P,plain=col==='#ffffff'||col==='#fff',st=plain?'#f2eee6':'#ffffff',lw=Math.max(3,Math.min(7,w/90))
 const eave=y-h*.62,apex=y-h,bE=eave-h*.07,lift=o.lift||0,poles=o.poles!==false,fl=o.flap||0
 c.save();c.lineJoin='round';c.lineCap='round'
 if(poles){for(const d of [-1,1]){line('#5a6070',lw*1.1,x+d*w*.40,bE,x+d*w*.40,y-h*.06);line('#8a93a6',lw*.6,x+d*w*.40,bE,x+d*w*.40,y-h*.06)}
  // shade under the canopy
  c.save();c.globalAlpha=.18;c.fillStyle=INK;c.beginPath();c.ellipse(x,y-h*.03,w*.5,h*.05,0,0,Math.PI*2);c.fill();c.restore()}
 c.save();c.translate(x,eave-h*.15-lift);c.rotate(rot);c.translate(-x,-(eave-h*.15))
 // side facets (back) then front face with radial stripes
 p(plain?'#ddd6c8':shade(col),lw,x-w/2,eave,x,apex,x-w*.40,bE)
 p(plain?'#ddd6c8':shade(col),lw,x+w/2,eave,x,apex,x+w*.40,bE)
 c.beginPath();c.moveTo(x-w/2,eave);c.lineTo(x,apex);c.lineTo(x+w/2,eave);c.closePath();c.fillStyle=plain?'#fbf8f2':col;c.fill()
 c.save();c.clip();if(!plain)for(let k=0;k<8;k+=2){const a=x-w/2+k*w/8,b=a+w/8;p(st,0,x,apex,a,eave,b,eave)}c.restore()
 c.beginPath();c.moveTo(x-w/2,eave);c.lineTo(x,apex);c.lineTo(x+w/2,eave);c.closePath();c.lineWidth=lw;c.strokeStyle=INK;c.stroke()
 line('#ffffff88',lw*.8,x-w*.06,apex+h*.08,x-w*.3,eave-h*.04)
 o2(c,x,apex-lw,lw*1.6,col,lw*.7)
 // valance with scallops (striped)
 const vh=h*.09,n=8
 for(let k=0;k<n;k++){const a=x-w/2+k*w/n,fy=fl*Math.sin(k*1.7+fl*9)*vh*.3;c.beginPath();c.moveTo(a,eave);c.lineTo(a+w/n,eave);c.lineTo(a+w/n,eave+vh*.6+fy)
  c.quadraticCurveTo(a+w/n/2,eave+vh*1.25+fy,a,eave+vh*.6+fy);c.closePath();c.fillStyle=k%2?(plain?'#e8e1d4':st):(plain?'#fbf8f2':col);c.fill();c.lineWidth=lw*.8;c.strokeStyle=INK;c.stroke()}
 c.restore()
 if(poles)for(const d of [-1,1]){r(x+d*w*.47-lw*.9,eave+vh*.6,lw*1.8,y-eave-vh*.6,'#c9ccd6',lw*.7);r(x+d*w*.47-lw*2,y-lw*1.2,lw*4,lw*1.4,'#5a6070',lw*.5)}
 c.restore()}
// stall(c,x,y,w,h,col): the market table under a tent (stays on the ground when the tent flies): cloth skirt, goods, price board
export function stall(c,x,y,w,h,col,seed=0){
 const P=pen(c),{r,o,p,line,txt}=P,lw=Math.max(3,Math.min(7,w/90)),plain=col==='#ffffff'||col==='#fff',cc=plain?'#e5302a':col
 const top=y-h*.3,x0=x-w*.42,x1=x+w*.42
 c.save()
 // goods behind the counter edge
 const goods=[['#ffcf3f','#ff8a3d'],['#e5302a','#ffb3b3'],['#7cc55a','#3f8a3f'],['#c45bff','#ffd6f0'],['#d89a50','#a8643a']][(Math.round(x)+seed)%5]
 for(let k=0;k<7;k++){const gx=x0+w*.06+k*(w*.84-w*.12)/6;o(gx,top-h*.035,w*.045,h*.04,goods[k%2],lw*.6)}
 r(x0+w*.1,top-h*.2,w*.13,h*.12,'#fffaf0',lw*.6,3);r(x1-w*.25,top-h*.16,w*.18,h*.09,'#8a6a4a',lw*.6,3)
 r(x0,top,x1-x0,h*.06,'#c9a070',lw)
 r(x0+w*.02,top+h*.06,x1-x0-w*.04,y-top-h*.08,'#fbf8f2',lw)
 for(let k=0;k<6;k++){const a=x0+w*.02+k*(x1-x0-w*.04)/6;if(k%2===0)r(a,top+h*.06,(x1-x0-w*.04)/6,y-top-h*.08,cc,0)}
 r(x0+w*.02,top+h*.06,x1-x0-w*.04,y-top-h*.08,'',lw)
 line(INK,lw*.6,x0+w*.02,top+h*.06,x1-w*.02,top+h*.06)
 c.restore()}
function shade(col){const n=parseInt(col.slice(1),16),f=(v)=>Math.round(v*.72);return '#'+[f(n>>16&255),f(n>>8&255),f(n&255)].map(v=>v.toString(16).padStart(2,'0')).join('')}
function o2(c,x,y,rr,f,w){c.beginPath();c.arc(x,y,rr,0,Math.PI*2);c.fillStyle=f;c.fill();c.lineWidth=w;c.strokeStyle=INK;c.stroke()}
registerLoc('festMIL',(c,j,P)=>{
 const {r,o,p,line,glow,txt,grad,rnd}=P
 const S=(x,y,s,fn)=>{c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()}
 const flag=(x,y,h,col,col2)=>{line('#c9ccd6',7,x,y,x,y-h);line(INK,3,x,y,x,y-h);o(x,y-h-5,8,8,'#ffd23f',3)
  const fw=h*.5,fh=h*.3,fy=y-h+6;c.beginPath();c.moveTo(x,fy);c.quadraticCurveTo(x+fw*.5,fy-10,x+fw,fy+6);c.lineTo(x+fw,fy+fh+6);c.quadraticCurveTo(x+fw*.5,fy+fh-10,x,fy+fh);c.closePath()
  c.fillStyle=col;c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke();c.save();c.clip();c.fillStyle=col2;c.fillRect(x,fy+fh*.36,fw+10,fh*.3);c.restore()}
 // catenary of string lights / bunting from (x0,y0) to (x1,y1) with sag
 const chain=(x0,y0,x1,y1,sag,kind,store)=>{const n=Math.round(Math.abs(x1-x0)/46),pt=(u)=>[x0+(x1-x0)*u,y0+(y1-y0)*u+sag*4*u*(1-u)]
  c.beginPath();for(let i=0;i<=40;i++){const [a,b]=pt(i/40);i?c.lineTo(a,b):c.moveTo(a,b)}c.lineWidth=3;c.strokeStyle='#3a3040';c.stroke()
  const cols=['#e5302a','#ffcf3f','#2f7de1','#2fa84f','#ff7ab0','#ffffff']
  for(let i=1;i<n;i++){const [a,b]=pt(i/n)
   if(kind==='bulb'){o(a,b+10,8,10,'#fff3c4',3);r(a-4,b,8,6,'#3a3040',0);if(store)BULBS.push([a,b+10])}
   else p(cols[i%6],3,a-16,b,a+16,b+2,a,b+34)}}
 if(j===0){
  BULBS.length=0
  // morning sky, sun upper left, soft clouds, a few birds
  r(-20,-20,LW+40,LH+40,grad(0,0,0,1000,'#4aa6f2','#8fd0fa','#d8f0ff','#fff1cf'),0)
  glow(330,150,520,'#fff6c8dd');o(330,150,74,74,'#fff8d6',0)
  for(let i=0;i<5;i++){const x=600+i*480,y=130+50*Math.sin(i*1.9);o(x,y,150,40,'#ffffff',0);o(x+60,y-24,90,40,'#ffffff',0);o(x-50,y+6,70,26,'#fdfcf8',0)}
  for(let i=0;i<5;i++){const x=1550+i*60+(i%2)*20,y=210+(i%3)*24;line(INK,4,x-12,y,x,y+7,x+12,y)}
  // church spire far left (behind houses)
  r(250,240,150,700,'#d9c6a4',6);p('#4f7a6a',6,230,250,325,-20,420,250);o(325,330,30,30,'#ffcf3f',5);r(300,420,50,90,'#6a7fa0',4,24)
  // Ferris wheel (behind the right houses)
  const WX=2140,WY=420,WR=320
  p('#c84b3a',7,WX-200,980,WX,WY,WX+200,980);line('#8a2a20',5,WX-120,760,WX+120,760)
  c.beginPath();c.arc(WX,WY,WR,0,Math.PI*2);c.lineWidth=14;c.strokeStyle=INK;c.stroke();c.lineWidth=8;c.strokeStyle='#f5f2ea';c.stroke()
  c.beginPath();c.arc(WX,WY,WR*.8,0,Math.PI*2);c.lineWidth=4;c.strokeStyle='#c9ccd6';c.stroke()
  for(let k=0;k<16;k++){const a=k/16*Math.PI*2;line('#c9ccd6',4,WX,WY,WX+Math.cos(a)*WR,WY+Math.sin(a)*WR)}
  o(WX,WY,30,30,'#e5302a',6)
  for(let k=0;k<12;k++){const a=k/12*Math.PI*2+.1,gx=WX+Math.cos(a)*WR,gy=WY+Math.sin(a)*WR;line(INK,3,gx,gy,gx,gy+14);r(gx-24,gy+14,48,40,['#e5302a','#ffcf3f','#2f7de1','#2fa84f','#ff7ab0','#ff8a3d'][k%6],4,10);r(gx-16,gy+20,32,14,'#bfe6ff',0,4)}
  // gabled houses (left + right), half-timbered details, window boxes
  const house=(x,w,h,col,roof,gable,tim)=>{const y=980-h
   r(x,y,w,h+40,col,6)
   if(gable==='step'){const st=5,sw=w/(2*st);const a=[x,y];for(let k=0;k<st;k++){a.push(x+k*sw,y-k*44-44,x+(k+1)*sw,y-k*44-44)}for(let k=st-1;k>=0;k--){a.push(x+w-(k+1)*sw,y-k*44-44,x+w-k*sw,y-k*44-44)}a.push(x+w,y);p(col,6,...a)}
   else{p(roof,6,x-18,y+4,x+w/2,y-w*.55,x+w+18,y+4);p(col,5,x+w*.16,y,x+w/2,y-w*.36,x+w*.84,y);o(x+w/2,y-w*.17,16,16,'#bfe6ff',4)}
   if(tim){for(let k=0;k<=3;k++)line('#6a3a2a',8,x+k*w/3,y,x+k*w/3,980);for(let yy=y+120;yy<980;yy+=170){line('#6a3a2a',8,x,yy,x+w,yy);line('#6a3a2a',5,x,yy,x+w/3,yy-120)}}
   for(let a=0;a<2;a++)for(let b=0;b<Math.floor((h-200)/170)+1;b++){const wx=x+w*.18+a*w*.42,wy=y+40+b*170;if(wy>820)continue
    r(wx-14,wy,14,100,'#2f7a6a',3);r(wx+w*.22,wy,14,100,'#2f7a6a',3);r(wx,wy,w*.22,100,'#8ec8ee',5,4);line('#fff',4,wx+w*.11,wy+4,wx+w*.11,wy+96)
    r(wx-6,wy+100,w*.22+12,18,'#8a5a3a',4);for(let m=0;m<3;m++)o(wx+10+m*w*.08,wy+98,10,9,['#ff4f7a','#ffcf3f','#ff8a3d'][m],3)}
   r(x+w/2-50,860,100,120,'#7a4a32',5,30)}
  house(-140,300,560,'#f6cfa0','#b04a32','peak',1);house(150,280,470,'#bfe0c8','#b04a32','step',0);house(420,240,600,'#f4b8b0','#8a3a2a','peak',0);house(650,200,500,'#ffe6a0','#b04a32','step',1)
  house(1800,260,500,'#c8d8f4','#8a3a2a','step',0);house(2050,280,420,'#f6cfa0','#b04a32','peak',1);house(2320,240,560,'#e8c4e0','#8a3a2a','step',0);house(2550,300,480,'#cfe6c0','#b04a32','peak',1)
  // town hall (Rathaus): steep roof with dormers, clock tower, flags, arcades
  const HX=820,HW=980,HY=420
  p('#9a3a2e',7,HX-30,HY+10,HX+120,HY-170,HX+HW-120,HY-170,HX+HW+30,HY+10)
  for(let k=0;k<4;k++){const dx=HX+170+k*220;if(Math.abs(dx+40-1300)<90)continue;r(dx,HY-120,80,90,'#f3e2b8',5);p('#9a3a2e',5,dx-10,HY-120,dx+40,HY-160,dx+90,HY-120);r(dx+20,HY-100,40,56,'#8ec8ee',4,4)}
  r(HX,HY,HW,600,grad(0,HY,0,980,'#fbedc8','#f0d9a6'),7);r(HX-14,HY,HW+28,30,'#e0c48c',6)
  for(let a=0;a<6;a++)for(let b=0;b<2;b++){const wx=HX+60+a*150,wy=HY+60+b*150;r(wx,wy,90,120,'#8ec8ee',5,0);c.beginPath();c.arc(wx+45,wy,45,Math.PI,0);c.fillStyle='#8ec8ee';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();line('#fff',4,wx+45,wy-40,wx+45,wy+116);r(wx-8,wy+118,106,12,'#e0c48c',4)}
  r(HX+HW/2-190,HY+266,380,26,'#e0c48c',5);for(let k=0;k<9;k++)line('#c9a070',5,HX+HW/2-180+k*45,HY+292,HX+HW/2-180+k*45,HY+330);line(INK,5,HX+HW/2-190,HY+330,HX+HW/2+190,HY+330)
  r(HX+HW/2-170,HY+340,340,64,'#2f5aa8',6,8);txt('RATHAUS',HX+HW/2,HY+372,46,'#ffe8b0',0)
  for(let k=0;k<6;k++){const ax=HX+40+k*157;r(ax,830,120,150,'#c9a070',5);c.beginPath();c.moveTo(ax,980);c.lineTo(ax,880);c.arc(ax+60,880,60,Math.PI,0);c.lineTo(ax+120,980);c.closePath();c.fillStyle='#6a4a3a';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()}
  // clock tower
  r(1220,120,160,320,'#fbedc8',7);r(1205,110,190,28,'#e0c48c',6);p('#2f7a6a',7,1200,112,1300,-60,1400,112);o(1300,-56,10,10,'#ffcf3f',4)
  o(1300,220,58,58,'#fffaf0',7);for(let k=0;k<12;k++){const a=k/12*Math.PI*2;line(INK,3,1300+Math.cos(a)*44,220+Math.sin(a)*44,1300+Math.cos(a)*50,220+Math.sin(a)*50)};line(INK,6,1300,220,1300,180);line(INK,6,1300,220,1328,232)
  r(1270,320,60,90,'#8ec8ee',5,24)
  for(const [fx,cl] of [[HX+60,'#e5302a'],[HX+HW-60,'#2f5aa8'],[1180,'#ffcf3f'],[1420,'#2fa84f']] as any)flag(fx,HY+(Math.abs(fx-1300)<200?-170:-10),170,cl,'#ffffff')
  // string lights + bunting between the houses (over the square)
  chain(-40,470,1210,330,160,'bulb',1);chain(1390,330,2660,480,170,'bulb',1);chain(-40,610,880,520,110,'flag',0);chain(1720,520,2660,620,110,'flag',0)
  chain(700,520,1220,380,90,'flag',0);chain(1380,380,1900,520,90,'flag',0)
  // ground strip
  r(-40,975,LW+80,600,grad(0,975,0,1200,'#d4c0a0','#c6b090'),5)
 }
 if(j===1){
  // deep cobbled square
  r(-40,940,LW+80,600,grad(0,940,0,1520,'#d9c4a2','#e8d6b6','#dcc6a0'),0)
  for(let y=945,d=9,row=0;y<1520;y+=d,d*=1.13,row++){const s=festS(y+d/2),cw=Math.max(14,70*s);line('#b89f7a66',3,-40,y,LW+40,y)
   for(let x=-40+(row%2)*cw/2;x<LW+40;x+=cw)line('#b89f7a44',2,x,y,x,y+d)}
  for(let k=0;k<50;k++){const y=950+rnd()*560,s=festS(y);c.save();c.globalAlpha=.3;o(-60+rnd()*2720,y,36*s,10*s,'#c4ac86',0);c.restore()}
  // drainage gutter (centre line of cobbles)
  line('#b09878',6,1300,940,1300,1520)
  // back row of fixed tents (small, left and right of the stage)
  for(const [x,col] of [[90,'#ffcf3f'],[360,'#e5302a'],[630,'#ffffff'],[1970,'#2fa84f'],[2240,'#ffffff'],[2510,'#2f7de1']] as any){const y=962,s=festS(y);stall(c,x,y,1100*s,1000*s,col,3);tent(c,x,y,1100*s,1000*s,col)}
  // stage: deck, steps, truss, banner, lamps, speakers, backdrop
  const st=STAGE,ss=festS(st.y)
  r(st.x0+20,st.top+60,st.x1-st.x0-40,st.y-st.top-110,grad(0,st.top,0,st.y,'#3a2c5a','#5a3a7a'),6)
  for(let k=0;k<7;k++){const sx=st.x0+60+k*(st.x1-st.x0-120)/6;star5(c,sx,st.top+140+((k*37)%60),10,'#ffd23f')}
  r(st.x0,st.y-120,st.x1-st.x0,120,'#2a2440',7);for(let k=0;k<8;k++)line('#4a3e60',3,st.x0+k*(st.x1-st.x0)/8,st.y-118,st.x0+k*(st.x1-st.x0)/8,st.y-2)
  r(st.x0-10,st.y-136,st.x1-st.x0+20,22,'#6a5a7a',6,4)
  for(let k=0;k<3;k++)r(st.x1-60-k*30+80,st.y-40*(k+1),110,40,'#5a4a6a',5)
  for(const x of [st.x0,st.x1]){r(x-22,st.top,44,st.y-136-st.top,'',0);for(let yy=st.top;yy<st.y-136;yy+=36){line('#c9ccd6',4,x-18,yy,x+18,yy+36);line('#c9ccd6',4,x+18,yy,x-18,yy+36)}line('#9aa0b4',6,x-18,st.top,x-18,st.y-136);line('#9aa0b4',6,x+18,st.top,x+18,st.y-136)}
  r(st.x0-30,st.top-20,st.x1-st.x0+60,44,'',0);for(let xx=st.x0-30;xx<st.x1+30;xx+=36){line('#c9ccd6',4,xx,st.top-18,xx+36,st.top+22);line('#c9ccd6',4,xx+36,st.top-18,xx,st.top+22)}line('#9aa0b4',6,st.x0-30,st.top-18,st.x1+30,st.top-18);line('#9aa0b4',6,st.x0-30,st.top+22,st.x1+30,st.top+22)
  r(st.banner[0]-260,st.banner[1]-36,520,96,'#e5302a',7,10);r(st.banner[0]-248,st.banner[1]-24,496,72,'',4,6,'#ffd23f');txt('STADTFEST',st.banner[0],st.banner[1]+12,62,'#fffaf0',INK)
  for(const [lx,ly] of FLIGHTS){line(INK,4,lx,st.top+22,lx,ly-16);r(lx-20,ly-20,40,44,'#2a2440',4,8);o(lx,ly+24,14,8,'#fff3c4',3)}
  for(const x of [st.x0-70,st.x1+70]){r(x-50,st.y-300,100,300,'#2a2440',7,8);for(const yy of [st.y-240,st.y-110]){o(x,yy,34,34,'#4a3e60',5);o(x,yy,14,14,'#1a1428',3)}}
  // mic stand + drum kit hint on the deck
  line('#9aa0b4',5,1300,st.y-136,1300,st.y-260);o(1300,st.y-268,9,12,INK,0)
  o(1480,st.y-170,40,30,'#e5302a',5);o(1410,st.y-200,26,10,'#ffd23f',4);line('#9aa0b4',4,1410,st.y-200,1410,st.y-140)
  // beer tables + benches in front of the stage (tables in rows)
  for(const [bx,by] of [[1050,1040],[1550,1040]]){const s=festS(by);S(bx,by,s,()=>{r(-330,-150,660,40,'#c98a4a',6,6);r(-300,-110,30,110,'#7a5a3a',5);r(270,-110,30,110,'#7a5a3a',5)
   r(-330,-50,660,26,'#b07a40',5,4);for(const k of [-200,0,200]){r(k-34,-230,26,80,'#ffcf3f',4,4);r(k-30,-238,18,12,'#fffaf0',3,3)}})}
  // market fountain (left), lanterns, balloons, crates, sign
  S(470,1100,festS(1100),()=>{o(0,-60,300,70,'#b8a6c8',7);r(-300,-150,600,90,'#c8b8d8',7);o(0,-150,300,60,'#7fc8f0',6);for(let k=0;k<5;k++)o(-200+k*100,-150,30,10,'#bfe6ff',0)
   r(-40,-420,80,280,'#c8b8d8',6);o(0,-430,110,34,'#c8b8d8',6);r(-24,-560,48,130,'#c8b8d8',5);o(0,-575,40,40,'#ffcf3f',5)
   for(const d of [-1,1]){c.beginPath();c.moveTo(d*20,-420);c.quadraticCurveTo(d*150,-500,d*200,-160);c.lineWidth=10;c.strokeStyle='#bfe6ff';c.stroke()}})
  const lantern=(x,y)=>S(x,y,festS(y),()=>{r(-18,-1300,36,1300,'#2a3a32',6);r(-40,-60,80,60,'#2a3a32',6,6);r(-60,-1460,120,170,'#2a3a32',7,10);r(-44,-1440,88,130,'#fff3c4',4,6);p('#2a3a32',6,-80,-1460,0,-1530,80,-1460)
   r(-70,-900,140,70,'#e5302a',5,6);txt('FEST',0,-866,42,'#fff',0)})
  lantern(820,1080);lantern(1780,1080)
  S(1700,1000,festS(1000),()=>{line(INK,3,0,0,-60,-520);line(INK,3,0,0,30,-560);line(INK,3,0,0,90,-500);o(-60,-560,46,56,'#ff4f7a',6);o(30,-610,46,56,'#ffcf3f',6);o(90,-540,46,56,'#2f7de1',6);r(-20,-30,40,30,'#7a5a3a',4)})
  for(const [cx,cy] of [[920,1150],[1700,1160]])S(cx,cy,festS(cy),()=>{for(const [dx,dy,col] of [[-70,0,'#2fa84f'],[70,0,'#e5302a'],[0,-120,'#2fa84f']] as any){r(dx-66,dy-120,132,120,col,6,6);for(let m=0;m<3;m++)o(dx-40+m*40,dy-122,14,14,'#8a5a2a',3)}})
  S(1690,1430,festS(1430),()=>{p('#fffaf0',7,-120,0,0,-360,120,0);r(-90,-280,180,170,'#ffcf3f',4,8);txt('HEUTE',0,-240,40,INK,0);txt('AB 10 UHR',0,-170,34,'#e5302a',0)})
  // edge maypole-style flag masts (x<175 / x>2425): only in frame at Z≈.8 (cover the far-layer edge there)
  for(const [x,d,col] of [[140,-1,'#2f5aa8'],[2460,1,'#e5302a']] as any){r(x-22,-40,44,1500,'#f5f2ea',7);for(let k=0;k<14;k++)line(col,10,x-20,40+k*100,x+20,90+k*100)
   r(x+(d<0?-200:22),60,178,980,col,7,4);r(x+(d<0?-200:22),60,178,980,'',0);for(let k=0;k<4;k++)r(x+(d<0?-200:22),160+k*230,178,60,'#ffcf3f',0);r(x+(d<0?-200:22),60,178,980,'',7,4)
   o(x,-40,22,22,'#ffcf3f',5);r(x-60,1420,120,40,'#7a5a3a',6,6);for(let k=0;k<5;k++)o(x-60+k*30,1410,22,18,['#ff4f7a','#ffcf3f','#4f8a4c','#ff8a3d','#c45bff'][k],4)}
  // cables on the ground from the stage
  c.beginPath();c.moveTo(st.x0-60,st.y);c.bezierCurveTo(900,1160,700,1250,260,1500);c.lineWidth=7;c.strokeStyle='#2a2440';c.stroke()
  r(560,1380,160,40,'#ffcf3f',5,8);for(let k=0;k<4;k++)line(INK,6,580+k*40,1384,600+k*40,1416)          // cable bridge
 }
 if(j===2){
  // bunting at the top, blurred bench + flower tubs in the corners
  chain2(c,P,-40,110,LW+40,120,110)
  r(-80,1380,700,60,'#c98a4a',8,8);r(-40,1440,40,120,'#7a5a3a',6);r(520,1440,40,120,'#7a5a3a',6)
  r(2120,1320,360,260,'#a8744a',8,14);for(let k=0;k<4;k++)o(2170+k*90,1310,60,50,['#ff4f7a','#ffcf3f','#4f8a4c','#ff8a3d'][k],6)
 }
})
function star5(c,x,y,R,f){c.beginPath();for(let i=0;i<10;i++){const q=-Math.PI/2+i*Math.PI/5,rr=i%2?R*.45:R;c.lineTo(x+rr*Math.cos(q),y+rr*Math.sin(q))}c.closePath();c.fillStyle=f;c.fill()}
function chain2(c,P,x0,y0,x1,y1,sag){const {p}=P,n=Math.round((x1-x0)/90),pt=(u)=>[x0+(x1-x0)*u,y0+(y1-y0)*u+sag*4*u*(1-u)]
 c.beginPath();for(let i=0;i<=40;i++){const [a,b]=pt(i/40);i?c.lineTo(a,b):c.moveTo(a,b)}c.lineWidth=6;c.strokeStyle='#3a3040';c.stroke()
 const cols=['#e5302a','#ffcf3f','#2f7de1','#2fa84f','#ff7ab0','#ffffff'];for(let i=1;i<n;i++){const [a,b]=pt(i/n);p(cols[i%6],5,a-34,b,a+34,b+4,a,b+74)}}
