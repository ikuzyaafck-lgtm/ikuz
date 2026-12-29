// gardenFB — a small German suburban BACK GARDEN (Fußball flashback «vor fünf Jahren mit deinem Papa»: little Bruno kicks into the
// kids' goal, Papa cheers). Warm nostalgic look. Reusable for any family flashback / summer garden scene.
// Kinds: gardenKind(tod) = 'gardenFB:'+tod, tod 'day' | 'evening' | 'night' (day: warm sunny sky, evening: golden dusk, night: dark
// blue, the house windows + the terrace lantern are lit). Grade: day lookBg 'gold' (nostalgic) or 'fresh', evening 'evening', night
// 'inside' + gardenLights(c,tod,a,t) inside v.mid AFTER characters. For the flashback put oldPhoto(c,a) on top of the WHOLE frame
// (screen space, after v.front + lookChars): sepia + soft vignette + grain + light leak, a 0..1.
//  layer 0: sky per tod (sun / dusk / stars + moon), clouds, neighbours' red tile roofs with chimneys, tall trees.
//  layer 1: LEFT: the HOUSE BACK (x −320…760: cream plaster, red tile roof edge + gutter, upstairs window, PATIO DOOR x 170–450,
//           kitchen window, outdoor lantern), TERRACE (grey paving x −320…820) with a garden TABLE + two chairs, a watering can;
//           a green HEDGE along the back (x 760…2900, y 820–1010) with a flower bed, the GARDEN GNOME (x≈1000), the WASHING LINE
//           (poles x 1500 + 2440, sheets, a small FC BLITZ jersey #9, socks), the small KIDS' GOAL (x 1760–2160, base 1160),
//           apple tree behind the hedge right, lawn with mowing stripes.
//  layer 2: blurred flowers + grass blades bottom-left, blurred rose bush bottom-right.
// Anchors (layer 1): FLOOR 1400 (front, h ≈ 560), gaS(y) depth scale (gaS(1130) ≈ .74, gaS(1400) = 1) → h = 560*gaS(y).
//   A child (little Bruno, «vor fünf Jahren») = brunoFit with h*.72. HOUSE {x1,door:{x0,x1,top,base}}, TERRACE {x1,y}, TABLE [x,y],
//   HEDGE_Y 1010 (hedge foot), GNOME [x,y], LINE {x0,x1,top} (washing line poles), GOAL {x0,x1,top,base} (kids' goal mouth, a ball
//   in the net: x 1960, y GOAL.base−30), LANTERN [x,y], STAND = good standing spots [x,y]. gnome(c,x,y,s) = the gnome as a prop.
// Camera limits (canvas 2600×1500): fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z]; keep Z ≥ .9.
//   Wide: Z .9 fx 1300 fy 780. Goal + kid + dad: Z 1.4 fx 1800 fy 930 (people at y ≤ 1300, else feet cut). Terrace / patio door: Z 1.2 fx 840 fy 860 (limit 833).
//   Gnome close: Z 2.4 fx 1000 fy 960. Washing line: Z 1.3 fx 1950 fy 700.
import {registerLoc,pen,LW,LH,light} from '../../epMIL/kit'
export type TOD='day'|'evening'|'night'
export const TODS:TOD[]=['day','evening','night']
export const gardenKind=(tod:TOD='day')=>'gardenFB:'+tod
export const FLOOR=1400, HEDGE_Y=1010, VPX=1300, VPY=760
export const gaS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const HOUSE={x1:760,door:{x0:170,x1:450,top:700,base:1080}}, TERRACE={x1:820,y:1080}, TABLE=[560,1190]
export const GNOME=[1000,1040], LINE={x0:1500,x1:2440,top:640}, GOAL={x0:1760,x1:2160,top:1000,base:1160}, LANTERN=[520,640]
export const STAND=[[700,1360],[1300,1330],[1600,1250],[2200,1300]]
const INK='#211424'
export function gnome(c,x,y,s=1){const {o,p,r}=pen(c);c.save();c.translate(x,y);c.scale(s,s)
 c.save();c.globalAlpha=.3;o(0,2,46,9,'#1a1a10',0);c.restore()
 r(-30,-70,60,66,'#3e7ab0',5,14);r(-34,-14,28,14,'#5a3a24',4,6);r(6,-14,28,14,'#5a3a24',4,6)
 o(0,-96,26,26,'#f4d0ae',5);p('#fbf8f2',5,-28,-96,28,-96,18,-50,0,-38,-18,-50)
 o(0,-98,7,6,'#e88a7a',3);o(-10,-108,3,3,INK,0);o(10,-108,3,3,INK,0)
 p('#e3262f',5,-30,-112,30,-112,6,-190);c.restore()}
function sky(c,P,tod:TOD){const {r,o,p,line,glow,grad}=P,N=tod==='night',E=tod==='evening'
 let s=23;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 r(-320,-320,LW+640,LH+640,N?grad(0,0,0,900,'#0a1030','#1a2656','#2e3a6a'):E?grad(0,0,0,900,'#3a3a7a','#b06a8a','#ffb070','#ffd890'):grad(0,0,0,900,'#5aa6e8','#9ed0f4','#fbecc8'),0)
 if(N){for(let k=0;k<90;k++)o(rnd()*LW,rnd()*600,1.5+rnd()*2.4,1.5+rnd()*2.4,'#fff6d8',0);glow(2100,240,240,'#dfe6ff55');o(2100,240,52,52,'#f6f0d6',4)}
 else if(E){glow(1700,720,700,'#ffcf8aaa');o(1700,740,90,90,'#ffe6b0',0)}
 else{glow(2000,200,420,'#fff2b0cc');o(2000,200,70,70,'#fff6c8',0);for(const [x,y,w] of [[600,260,230],[1400,180,200],[2400,330,180]] as any){o(x,y,w,40,'#ffffffdd',0);o(x-w*.35,y-26,w*.5,36,'#ffffffee',0);o(x+w*.3,y-18,w*.4,30,'#ffffffee',0)}}
 // trees + neighbours' roofs
 for(let x=-320;x<LW+320;x+=150)o(x,760-40*Math.sin(x/230),110,130,N?'#0c2416':E?'#3e5a34':'#4a9a48',0)
 for(const [x,w] of [[900,420],[1600,380],[2300,460]] as any){const b=860;r(x-w/2+20,b-120,w-40,140,N?'#3a3446':E?'#c8a080':'#f0dcc0',4)
  p(N?'#4a2a2a':E?'#a8483a':'#c4483a',5,x-w/2,b-120,x+w/2,b-120,x+w/2-60,b-250,x-w/2+60,b-250);r(x+w/4,b-300,40,80,N?'#3a2a2a':'#8a3a30',4)
  for(const dx of [-w/4,w/8])r(x+dx-26,b-96,52,50,N?'#ffd77a':'#bfe0f2',4)}
 if(N)glow(1300,820,900,'#ffb45a18')}
function build(c,j,P,tod:TOD){
 const {r,o,p,line,glow,txt,grad}=P,N=tod==='night',E=tod==='evening'
 if(j===0){sky(c,P,tod);return}
 if(j===1){
  // --- lawn (whole ground) with mowing stripes
  const G0=N?'#1c3a26':E?'#6a8a3a':'#6cbc4a',G1=N?'#244630':E?'#7a9a44':'#7ccc56'
  r(-320,HEDGE_Y-20,LW+640,LH-HEDGE_Y+340,grad(0,HEDGE_Y,0,LH,G0,G1),0)
  const kk=(LH+40-VPY)/(HEDGE_Y-VPY);c.save();c.globalAlpha=.18;for(let k=0,x=-1900;x<=LW+1900;x+=220,k++)if(k%2)p('#ffffff',0,x,HEDGE_Y,x+220,HEDGE_Y,VPX+(x+220-VPX)*kk,LH+40,VPX+(x-VPX)*kk,LH+40);c.restore()
  // --- apple tree behind the hedge (right)
  line('#6a4a2a',30,2380,1000,2370,560);for(const [dx,dy,rr] of [[0,-40,200],[-160,40,150],[150,50,160],[-60,120,140],[90,-150,130]] as any)o(2370+dx,520+dy,rr,rr*.8,N?'#123a22':E?'#4a7a34':'#3f9a46',5)
  for(let k=0;k<9;k++)o(2240+(k*97)%300,460+(k*61)%220,12,12,'#e3262f',3)
  // --- hedge along the back + flower bed
  for(let x=760;x<LW+340;x+=80)o(x,860+12*Math.sin(x/53),70,64,N?'#0e2c18':E?'#3e6a2e':'#2f8a3a',5)
  r(740,860,LW-740+340,150,N?'#0e2c18':E?'#3e6a2e':'#2f8a3a',0)
  c.save();c.globalAlpha=.35;for(let k=0;k<70;k++){const x=760+(k*137)%2140,y=840+(k*53)%150;o(x,y,14,9,N?'#1e4a2a':'#5aba5a',0,k)}c.restore()
  r(740,HEDGE_Y-28,LW-740+340,40,N?'#2a2018':'#7a5236',0)
  for(let k=0;k<44;k++){const x=790+k*42,y=HEDGE_Y-34+(k%3)*6;line('#2f7a34',4,x,y+26,x,y);o(x,y,11,13,['#e3262f','#ffd23f','#f08ab8','#ffffff','#a070e0'][k%5],3)}
  // --- washing line (poles + sagging line + laundry)
  const L=LINE;for(const x of [L.x0,L.x1]){line(INK,16,x,HEDGE_Y+30,x,L.top-20);line('#c8ccd4',10,x,HEDGE_Y+30,x,L.top-20);line('#c8ccd4',8,x-40,L.top-10,x+40,L.top-10)}
  const ly=(x)=>L.top+60*Math.sin(Math.PI*(x-L.x0)/(L.x1-L.x0))
  c.save();c.beginPath();for(let x=L.x0;x<=L.x1;x+=20)x===L.x0?c.moveTo(x,ly(x)):c.lineTo(x,ly(x));c.lineWidth=3;c.strokeStyle='#4a4a50';c.stroke();c.restore()
  const peg=(x)=>r(x-5,ly(x)-10,10,20,'#ffd23f',2,2)
  // white sheet
  {const x0=L.x0+60,x1=L.x0+260;p('#fbf8f2',5,x0,ly(x0),x1,ly(x1),x1+8,ly(x1)+230,x0-6,ly(x0)+240);peg(x0+10);peg(x1-10)}
  // small FC BLITZ jersey #9
  {const cx=L.x0+400,y=ly(cx);p('#f4f6fb',5,cx-50,y,cx+50,y,cx+80,y+30,cx+62,y+66,cx+44,y+56,cx+44,y+150,cx-44,y+150,cx-44,y+56,cx-62,y+66,cx-80,y+30);txt('9',cx,y+100,50,'#1f56c8',INK);peg(cx-36);peg(cx+36)}
  // socks + towel
  for(const [k,col] of [[0,'#e3262f'],[1,'#1f56c8']] as any){const x=L.x0+520+k*60,y=ly(x);p(col,4,x-14,y,x+14,y,x+12,y+70,x+34,y+90,x+28,y+104,x-6,y+92,x-12,y+70);peg(x)}
  {const x0=L.x0+680,x1=L.x0+860;p('#ffd23f',5,x0,ly(x0),x1,ly(x1),x1,ly(x1)+180,x0,ly(x0)+170);line('#e8a82a',6,x0,ly(x0)+140,x1,ly(x1)+150);peg(x0+10);peg(x1-10)}
  // --- the gnome
  gnome(c,GNOME[0],GNOME[1],1)
  // --- kids' goal (white posts + net)
  const Gl=GOAL,dp=44;c.save();c.globalAlpha=.3;o((Gl.x0+Gl.x1)/2,Gl.base+4,230,14,'#1a2a10',0);c.restore()
  c.save();c.globalAlpha=.6;c.strokeStyle='#ffffff';c.lineWidth=2
  for(let x=Gl.x0;x<=Gl.x1;x+=18){c.beginPath();c.moveTo(x,Gl.top);c.lineTo(x+(x-(Gl.x0+Gl.x1)/2)*.06,Gl.base-dp);c.stroke()}
  for(let y=Gl.top;y<=Gl.base-dp;y+=18){c.beginPath();c.moveTo(Gl.x0,y);c.lineTo(Gl.x1,y);c.stroke()}c.restore()
  line(INK,14,Gl.x0,Gl.base,Gl.x0,Gl.top,Gl.x1,Gl.top,Gl.x1,Gl.base);line('#ffffff',8,Gl.x0,Gl.base,Gl.x0,Gl.top,Gl.x1,Gl.top,Gl.x1,Gl.base)
  line('#ffffff',5,Gl.x0,Gl.base,Gl.x0+20,Gl.base-dp,Gl.x1-20,Gl.base-dp,Gl.x1,Gl.base)
  // --- house back (left)
  const H=HOUSE,D=H.door
  r(-320,180,H.x1+320,TERRACE.y-180,N?'#8a7a6e':E?'#e8c8a0':'#f4e4c6',6)
  c.save();c.globalAlpha=.15;for(let k=0;k<30;k++)r(-300+(k*173)%1040,220+(k*97)%820,30,6,'#a08060',0);c.restore()
  p(N?'#5a2a2a':'#c4483a',6,-320,180,H.x1+60,180,H.x1+20,60,-320,60);for(let x=-300;x<H.x1+40;x+=40)line(N?'#4a2020':'#a8382c',3,x,180,x+6,64)
  r(-320,174,H.x1+400,16,'#8a8e9a',4,6);r(H.x1+20,174,16,TERRACE.y-170,'#8a8e9a',4,4)
  // upstairs window + kitchen window (lit at night) + patio door
  const win=(x,y,w,h)=>{r(x-10,y-10,w+20,h+20,'#fbf8f2',5,4);r(x,y,w,h,N?grad(0,y,0,y+h,'#ffd77a','#ffb04a'):grad(0,y,0,y+h,'#bfe0f2','#8ab8d8'),4);line('#fbf8f2',8,x+w/2,y,x+w/2,y+h);r(x-20,y+h+10,w+40,16,'#d8d0c0',4,3)
   if(!N){c.save();c.globalAlpha=.4;p('#ffffff',0,x+8,y+8,x+40,y+8,x+20,y+h-8,x+8,y+h-8);c.restore()}}
  win(80,300,220,180);win(470,300,200,180);win(540,700,180,160)
  for(const sd of [0,1])r(80-46+sd*(220+52),290,40,200,'#3e7ab0',4,3)
  r(D.x0-14,D.top-14,D.x1-D.x0+28,D.base-D.top+14,'#fbf8f2',6,4);r(D.x0,D.top,D.x1-D.x0,D.base-D.top,N?grad(0,D.top,0,D.base,'#ffd27a','#e8a050'):grad(0,D.top,0,D.base,'#a8d0e8','#7aa8c8'),5)
  line('#fbf8f2',10,(D.x0+D.x1)/2,D.top,(D.x0+D.x1)/2,D.base);o((D.x0+D.x1)/2+16,D.top+200,6,10,'#c8ccd4',3)
  c.save();c.globalAlpha=.45;r(D.x0+10,D.top+10,(D.x1-D.x0)/2-20,D.base-D.top-20,'',0);p('#ffffff',0,D.x0+20,D.top+20,D.x0+60,D.top+20,D.x0+30,D.base-20,D.x0+20,D.base-20);c.restore()
  // lantern
  line(INK,5,LANTERN[0]-26,LANTERN[1]-40,LANTERN[0],LANTERN[1]-40);r(LANTERN[0]-18,LANTERN[1]-40,36,60,N?'#ffe08a':'#f4ead0',5,6);r(LANTERN[0]-24,LANTERN[1]-48,48,12,'#2a2a30',4,3)
  // terrace paving
  const T=TERRACE;p(N?'#4a4a56':E?'#b8a08a':'#d8ccb8',6,-320,T.y,T.x1-40,T.y,T.x1+120,LH+40,-320,LH+40)
  c.save();c.beginPath();c.moveTo(-320,T.y);c.lineTo(T.x1-40,T.y);c.lineTo(T.x1+120,LH+40);c.lineTo(-320,LH+40);c.closePath();c.clip()
  for(const y of [1120,1180,1260,1360,1480])line(N?'#3a3a46':'#b8ac98',3,-320,y,T.x1+200,y)
  for(let x=-300;x<T.x1+200;x+=160)line(N?'#3a3a46':'#b8ac98',3,x,T.y,x+(x-VPX)*.5,LH+40);c.restore()
  r(-320,T.y-8,T.x1-20+320,14,'#a8a090',4)
  // garden table + 2 chairs + watering can
  const [tx,ty]=TABLE;c.save();c.globalAlpha=.3;o(tx,ty+6,170,16,'#000',0);c.restore()
  for(const sd of [-1,1]){const cx=tx+sd*210;r(cx-50,ty-210,100,120,'#fbf8f2',5,10);r(cx-56,ty-96,112,20,'#fbf8f2',5,6);line(INK,8,cx-44,ty-80,cx-50,ty);line(INK,8,cx+44,ty-80,cx+50,ty);line('#fbf8f2',4,cx-44,ty-80,cx-50,ty);line('#fbf8f2',4,cx+44,ty-80,cx+50,ty)}
  o(tx,ty-150,150,26,'#fbf8f2',5);r(tx-8,ty-140,16,140,'#fbf8f2',4);o(tx,ty,60,10,'#fbf8f2',4)
  r(tx-60,ty-196,40,40,'#ffffff',4,4);o(tx-40,ty-196,20,5,'#d87a3a',2);r(tx+30,ty-200,24,46,'#e3262f',4,4)
  {const wx=880,wy=1110;o(wx,wy,44,40,'#3fae4a',5);p('#3fae4a',5,wx+30,wy-10,wx+96,wy-56,wx+104,wy-46,wx+40,wy+6);c.beginPath();c.arc(wx,wy-40,26,Math.PI,0);c.lineWidth=8;c.strokeStyle=INK;c.stroke()}
 }
 if(j===2){c.save();c.filter='blur(3px)'
  for(let k=0;k<26;k++){const x=-200+k*24,h=120+(k*37)%120;c.beginPath();c.moveTo(x,1720);c.quadraticCurveTo(x+20,1720-h*.6,x+(k%2?30:-10),1720-h*1.4);c.lineWidth=14;c.strokeStyle=k%2?'#3f8a3a':'#58aa4a';c.stroke()}
  for(const [x,y,col] of [[60,1420,'#ffd23f'],[200,1460,'#e3262f'],[-40,1500,'#ffffff']] as any){c.beginPath();c.arc(x,y,40,0,7);c.fillStyle=col;c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke()}
  for(let k=0;k<7;k++){c.beginPath();c.arc(2600+(k*61)%260,1400+(k*43)%260,110,0,7);c.fillStyle=k%2?'#2c6a34':'#357a3c';c.fill()}
  for(const [x,y] of [[2560,1380],[2700,1460],[2620,1560]])  {c.beginPath();c.arc(x,y,34,0,7);c.fillStyle='#f06a8a';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()}
  c.restore()}
}
for(const tod of TODS)registerLoc(gardenKind(tod),(c,j,P)=>build(c,j,P,tod))
// light pass (mid coords, AFTER characters): warm sun from the right (day/evening), at night lantern + lit windows
export function gardenLights(c,tod:TOD='day',a=1,t=0){const N=tod==='night',E=tod==='evening'
 if(N){light(c,LANTERN[0],LANTERN[1],420,'#ffc070',.55*a);light(c,(HOUSE.door.x0+HOUSE.door.x1)/2,1000,460,'#ffb060',.4*a);light(c,630,780,260,'#ffc070',.3*a)}
 else{light(c,E?1800:2100,E?760:300,1500,E?'#ffb060':'#fff0c0',(E?.32:.2)*a);light(c,1300,1250,900,'#fff4d0',.1*a)}}
// vintage flashback grade (SCREEN space, on top of everything): sepia + warm cast + lifted blacks + vignette + grain + light leak.
export function oldPhoto(c,a=1,t=0,W=1920,H=1080){if(a<=0)return;c.save()
 c.globalAlpha=.85*a;c.globalCompositeOperation='saturation';c.fillStyle='#808080';c.fillRect(0,0,W,H)
 c.globalAlpha=.55*a;c.globalCompositeOperation='color';c.fillStyle='#a8743a';c.fillRect(0,0,W,H)
 c.globalAlpha=.25*a;c.globalCompositeOperation='multiply';c.fillStyle='#ffd8a0';c.fillRect(0,0,W,H)
 c.globalAlpha=.18*a;c.globalCompositeOperation='screen';c.fillStyle='#4a3420';c.fillRect(0,0,W,H)
 c.globalCompositeOperation='source-over'
 const v=c.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*1.05);v.addColorStop(0,'#2a180800');v.addColorStop(1,'#2a1808');c.globalAlpha=.75*a;c.fillStyle=v;c.fillRect(0,0,W,H)
 c.globalCompositeOperation='screen';const lk=c.createRadialGradient(W*.9,H*.1,0,W*.9,H*.1,H*.7);lk.addColorStop(0,'#ffb060');lk.addColorStop(1,'#ffb06000');c.globalAlpha=.3*a;c.fillStyle=lk;c.fillRect(0,0,W,H)
 c.globalCompositeOperation='source-over';let s=(Math.floor(t*12)%97)*131+7;const rnd=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 c.globalAlpha=.12*a;for(let k=0;k<900;k++){c.fillStyle=rnd()<.5?'#fff4e0':'#2a1808';c.fillRect(rnd()*W,rnd()*H,2,2)}
 c.globalAlpha=.18*a;c.strokeStyle='#fff4e0';c.lineWidth=1.5;for(let k=0;k<3;k++){const x=rnd()*W;c.beginPath();c.moveTo(x,0);c.lineTo(x+rnd()*20-10,H);c.stroke()}
 c.restore()}
