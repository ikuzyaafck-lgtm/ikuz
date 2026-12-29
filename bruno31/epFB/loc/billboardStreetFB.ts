// billboardStreetFB — German city street (Fußball: «8 улица с огромным билбордом звезды»): Bruno walks past a HUGE billboard of
// the star #9 of FC BLITZ — and sees his own face on it. Side view of the street (shops on the far side, tram rails, road, near sidewalk).
// Kinds: billboardKind(tod) = 'billboardFB:'+tod, tod 'day' | 'evening' | 'night'. Grade: day lookBg 'test'/'gold', evening 'evening',
// night 'inside' (dark sky, lit windows and the floodlit billboard are baked; 'night' would kill the poster). Light pass
// billboardLights(c,tod,a,t) inside v.mid AFTER the characters (street lamps, shop windows, the billboard floodlights).
//  layer 0: sky per tod (day clouds + sun / evening dusk + low sun / night stars + moon), far skyline (towers, a TV tower, church
//           spire), lit windows at night.
//  layer 1: LEFT + RIGHT tall town houses (4 floors, x −300…540 and 2060…2900) with shops on the ground floor (BÄCKEREI, APOTHEKE,
//           KIOSK | CAFÉ, SPORT, BLUMEN), awnings; CENTRE: a low shop pavilion (x 540–2060, top y 700: «MODE», «BUCHLADEN», «EIS»)
//           carrying the HUGE BILLBOARD on its roof (steel legs + catwalk, 4 floodlight arms). The billboard shows the DEFAULT poster
//           «NR. 9 · FC BLITZ» (big jersey #9) baked; paint your own art over it with billboard(c,t,draw,o) (see below).
//           Tram overhead wires (y ≈ 660–700, 2 poles), far sidewalk with a tram stop «H» sign (x 2050), street lamps, a bench, bins;
//           road with TRAM RAILS (far) + a car lane + dashed line; near curb; near sidewalk (grey slabs) = the main walk lane.
//  layer 2: blurred lamp post bottom-left + blurred tree / bin bottom-right (only at the frame edges).
// Anchors (layer 1):
//   BILLBOARD {x0,y0,x1,y1} = inner poster rect (x 560–2040, y 195–645). FRAME = outer frame rect.
//   stS(y) depth scale → person h = 560*stS(y): far sidewalk WALK_FAR 1025 (stS .5 → h 280), near sidewalk WALK_NEAR 1390 (stS ≈ 1).
//   WALK_LANES = [WALK_FAR, 1340, WALK_NEAR] (feet y of passers-by). Walk: x = x0 ± speed*t, people at h 560*stS(y).
//   CAR_LANE 1235 (wheel base y of a driving car), carS(y) = scale for car() from epMIL/kit (≈ 660 px long at CAR_LANE).
//   TRAM_Y 1115 (track centre, rails y 1100 / 1130). WIRE_Y 690. STOP [x,y] (tram stop sign on the far sidewalk).
//   LAMPS [[x,headY,baseY]…]. SHOPS [{x0,x1,name}…] (shop window rects y 760–990). LOOK_SPOT [1300,1390] = Bruno looks up here.
//   parkedCars(c) = two parked cars at the near curb (x 140 / 2460): optional, call AFTER moving traffic, BEFORE near-sidewalk people.
// Billboard art:
//   billboardArt(c,x,y,w,h,t,draw,o) paints a poster into ANY rect (also usable full screen / on a phone): blue FC BLITZ background with
//     light rays + lightning, right side text o.title (default «NR. 9»), o.sub (default «FC BLITZ»), o.line (default «UNSER STAR»);
//     the LEFT 45 % is the star area: draw(c,ax,ay,aw,ah,t) is called there (e.g. brunoKit(c,ax+aw/2,ay+ah+…,…) — clipped to the
//     poster), without draw → the big white jersey #9. o.flip = text left / star right.
//   billboard(c,t,draw,o) = billboardArt into BILLBOARD (mid coords, after lookBg, before billboardLights).
//   STAR_BRUNO / starBruno(face,pose) = ready draw functions (Bruno in the #9 kit via brunoKit, waist-up, head inside the poster).
// Camera (layer canvas 2600×1500, all three layers): fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z]; keep Z ≥ .9.
//   Wide (whole street + whole billboard + near sidewalk feet): Z .9 fx 1300 fy 790–800 (people on WALK_NEAR at the bottom edge,
//     the billboard top at the top edge). Billboard full: Z 1.1 fx 1300 fy 520–560. Billboard close (face of the star): Z 1.6–2.2,
//     fx 800–1000 fy 380–420. Street level medium (Bruno + shops): Z 1.3 fx 600–2000 fy 1000–1060. Look-up crane: fy 1050 → 500.
import {registerLoc,pen,LW,LH,light,car} from '../../epMIL/kit'
import {brunoKit} from '../fit'
export type TOD='day'|'evening'|'night'
export const TODS:TOD[]=['day','evening','night']
export const billboardKind=(tod:TOD='day')=>'billboardFB:'+tod
const INK='#211424'
export const BILLBOARD={x0:560,y0:195,x1:2040,y1:645}
export const FRAME={x0:530,y0:165,x1:2070,y1:675}
export const WALK_FAR=1025, WALK_NEAR=1390, WALK_LANES=[1025,1340,1390]
export const CAR_LANE=1235, TRAM_Y=1115, WIRE_Y=690
export const stS=(y:number)=>Math.max(.3,.5+(y-1025)/(1385-1025)*.5)
export const carS=(y:number)=>stS(y)*2.2
export const LOOK_SPOT=[1300,1390]
export const STOP=[2050,1035]
export const LAMPS=[[135,560,1040],[2475,560,1040]]
const LAMPX=[600,1080,1540,2000]
export const PAVTOP=700, SHOPBASE=1000
export const SHOPS=[{x0:-260,x1:120,name:'BÄCKEREI',col:'#c07a2a'},{x0:150,x1:520,name:'APOTHEKE',col:'#2fa84f'},
 {x0:580,x1:1060,name:'MODE',col:'#7a4ad8'},{x0:1100,x1:1520,name:'BUCHLADEN',col:'#2f6fd8'},{x0:1560,x1:2020,name:'EISCAFÉ',col:'#ff6fa0'},
 {x0:2080,x1:2460,name:'SPORT',col:'#e5302a'},{x0:2490,x1:2880,name:'BLUMEN',col:'#ff8a2a'}]
const h01=(k:number)=>{const v=Math.sin(k*127.1+311.7)*43758.5453;return v-Math.floor(v)}
function sky(c,P,tod:TOD){const {r,o,p,glow,grad}=P,N=tod==='night',E=tod==='evening'
 r(-320,-320,LW+640,LH+640,N?grad(0,0,0,1000,'#060a24','#121c48','#2a3466'):E?grad(0,0,0,1000,'#2c2c72','#9a4a8a','#f48a6a','#ffc27a'):grad(0,0,0,1000,'#3a86dc','#74b8f0','#cdeafc'),0)
 if(N){for(let k=0;k<120;k++)o(h01(k)*LW,h01(k+300)*700,1.5+h01(k+9)*2.5,1.5+h01(k+9)*2.5,'#fff6d8',0);glow(2300,170,220,'#dfe6ff55');o(2300,170,46,46,'#f6f0d6',4)}
 else if(E){glow(1900,760,700,'#ffcf8aaa');o(1900,760,90,90,'#ffe6b0',0)}
 else{glow(380,140,360,'#fff6c8aa');o(380,140,62,62,'#fff8d6',0)
  for(const [x,y,w] of [[700,110,240],[1500,80,280],[2250,190,200],[-100,250,220]] as any){o(x,y,w,40,'#ffffffdd',0);o(x-w*.35,y-26,w*.5,36,'#ffffffee',0);o(x+w*.3,y-18,w*.4,30,'#ffffffee',0)}}
 // far skyline: towers + TV tower + spire
 const col=N?'#1a2350':E?'#6a3f6e':'#9fbcd6',win=N?'#ffd77a':'#ffeab0'
 let x=-300,k=0;while(x<LW+300){const w=90+h01(k)*130,h=180+h01(k+50)*330;r(x,760-h,w,h+100,col,0)
  if(N||E)for(let a=10;a<w-10;a+=22)for(let b=760-h+16;b<740;b+=28)if(h01(k*31+a+b)<(N?.42:.15))r(x+a,b,9,12,win,0)
  x+=w+10+h01(k+90)*40;k++}
 // TV tower (generic) + church spire
 r(1210,180,22,600,col,0);o(1221,300,46,26,col,0);r(1196,272,50,30,col,0);r(1218,90,6,100,col,0);if(N)o(1221,92,6,6,'#ff4a4a',0)
 p(col,0,1780,380,1810,180,1840,380);r(1770,380,80,400,col,0)
 if(N)glow(1300,760,1000,'#ffb45a22')
}
// shop ground floor (far side)
function shop(P,S,N,E){const {r,o,p,line,txt,glow,grad}=P,w=S.x1-S.x0
 // sign band
 r(S.x0,710,w,58,N?'#2a2a3a':'#f4f0e6',5,6);txt(S.name,(S.x0+S.x1)/2,741,Math.min(44,w/S.name.length*1.5),N?'#ffe9a0':S.col,N?S.col:0)
 // window + door
 const lit=N||E,wc=lit?grad(0,770,0,990,'#ffe6a8','#ffc870'):grad(0,770,0,990,'#bfe6ff','#8ac4ea')
 r(S.x0+16,780,w*.62,205,wc,6,4);r(S.x0+w*.68,790,w*.28,SHOPBASE-790,lit?'#ffd890':'#6a8aa8',6,4)
 o(S.x0+w*.68+w*.06,900,6,6,'#c9a24a',2)
 // window display (simple shapes, no text)
 for(let k=0;k<3;k++){const xx=S.x0+40+k*(w*.62-60)/3+20;r(xx,900-k%2*40,(w*.62-80)/3-10,90+k%2*40,['#ffffff','#f2c84a','#e86a6a','#7ac0e8'][(k+S.x0/10|0)%4],4,6)}
 if(!N){c0(P,S.x0+16,780,w*.62)}
 // awning
 const aw=S.x0+6,ww=w-12;for(let k=0;k<8;k++)p(k%2?'#ffffff':S.col,0,aw+k*ww/8,770,aw+(k+1)*ww/8,770,aw+(k+1)*ww/8+6,815,aw+k*ww/8+6,815)
 r(aw,770,ww,45,'',5);for(let k=0;k<8;k++)o(aw+k*ww/8+ww/16+3,816,ww/16,10,k%2?'#ffffff':S.col,4)
 if(lit)glow(S.x0+w*.35,900,w*.5,N?'#ffd27a55':'#ffd27a33')}
function c0(P,x,y,w){const {c,p}=P;c.save();c.globalAlpha=.25;p('#ffffff',0,x+20,y+6,x+80,y+6,x+30,y+200,x-30,y+200);c.restore()}
function house(P,x0,x1,top,col,N,E,k){const {r,line,p}=P
 r(x0,top,x1-x0,SHOPBASE-top,col,6)
 r(x0-14,top-24,x1-x0+28,30,N?'#2a2438':'#b8402e',5,4)
 for(let f=0;f<4;f++){const y=top+50+f*150;if(y+100>700)break
  for(let a=0;a<3;a++){const wx=x0+40+a*((x1-x0-80)/3),ww=(x1-x0-80)/3-40,lit=N?h01(k*13+f*3+a)<.6:E?h01(k+f*5+a)<.3:false
   r(wx,y,ww,100,lit?'#ffcf6a':N?'#141a30':'#9ccff2',5,4);line(INK,4,wx+ww/2,y,wx+ww/2,y+100);r(wx-8,y+100,ww+16,12,N?'#3a3448':'#f4ead8',4)}}
 r(x0,690,x1-x0,16,N?'#3a3448':'#e8dcc4',4)}
function build(c,j,P,tod:TOD){const {r,o,p,line,glow,txt,grad}=P,N=tod==='night',E=tod==='evening'
 if(j===0){sky(c,P,tod);return}
 if(j===2){c.save();c.filter='blur(5px)'
  // blurred lamp post left + bin/tree right (front layer edges)
  r(130,200,46,1400,'#2a2a34',0);o(153,200,90,30,'#2a2a34',0);if(N||E)glow(153,230,200,'#ffe9a066')
  r(2260,1150,150,400,'#3a6a3a',0);r(2250,1130,170,40,'#2a4a2a',0)
  c.restore();return}
 // ---------- layer 1
 const HC=N?['#3a3452','#2e3a50','#3e3448','#2e3448']:E?['#e8a890','#d8b0a0','#f0c090','#c8a8b8']:['#f6d36b','#f19a82','#9fd0e8','#f4ead2']
 // side houses (tall)
 house(P,-300,540,80,HC[0],N,E,1);house(P,2060,2900,110,HC[1],N,E,2)
 // centre pavilion
 r(540,PAVTOP,1520,SHOPBASE-PAVTOP,N?'#34384e':E?'#d8c0b0':'#eae4d8',6);r(526,PAVTOP-14,1548,22,N?'#4a4e66':'#c8c0b0',5)
 // shops ground floor
 for(const S of SHOPS)shop(P,S,N,E)
 // ---- BILLBOARD: legs, catwalk, frame, default poster, floodlight arms
 const F=FRAME,B=BILLBOARD
 for(const lx of [760,1300,1840]){r(lx-16,F.y1,32,PAVTOP-F.y1,'#4a4e5a',5);line('#4a4e5a',8,lx-120,PAVTOP,lx,F.y1+10);line('#4a4e5a',8,lx+120,PAVTOP,lx,F.y1+10)}
 r(F.x0+20,F.y1+18,F.x1-F.x0-40,12,'#5a5e6a',4);for(let x=F.x0+40;x<F.x1-20;x+=60)line('#5a5e6a',3,x,F.y1+18,x,F.y1+4);line('#5a5e6a',4,F.x0+20,F.y1+4,F.x1-20,F.y1+4)
 r(F.x0,F.y0,F.x1-F.x0,F.y1-F.y0,'#2a2c36',7,6)
 c.save();c.beginPath();c.rect(B.x0,B.y0,B.x1-B.x0,B.y1-B.y0);c.clip();billboardArt(c,B.x0,B.y0,B.x1-B.x0,B.y1-B.y0,0,null,{});c.restore()
 r(B.x0,B.y0,B.x1-B.x0,B.y1-B.y0,'',5)
 for(const ax of LAMPX){line('#3a3c46',7,ax,F.y1+10,ax,F.y1+22);r(ax-30,F.y1+18,60,22,'#3a3c46',4,6);o(ax,F.y1+18,22,6,N||E?'#fff6d0':'#d8dce4',3)}
 // ---- overhead tram wires + poles
 for(const px of [135,2475]){r(px-12,WIRE_Y-60,24,1040-WIRE_Y+60,'#4a5060',5);line('#4a5060',6,px,WIRE_Y-40,px+(px<1300?220:-220),WIRE_Y-20)}
 c.beginPath();for(let x=-320;x<=LW+320;x+=20)c.lineTo(x,WIRE_Y-14+8*Math.cos((x-1300)/1300*Math.PI));c.lineWidth=3;c.strokeStyle='#22242c';c.stroke()
 line('#22242c',3,-320,WIRE_Y+8,LW+320,WIRE_Y+8);for(let x=-200;x<LW+300;x+=180)line('#22242c',2,x,WIRE_Y-14+8*Math.cos((x-1300)/1300*Math.PI),x,WIRE_Y+8)
 // ---- far sidewalk + curb
 r(-320,SHOPBASE,LW+640,52,N?'#4a4e60':'#cfcac0',0);for(let x=-300;x<LW+300;x+=90)line(N?'#3e4254':'#bdb7ac',2,x,SHOPBASE,x-6,SHOPBASE+50)
 r(-320,1050,LW+640,14,N?'#5a5e70':'#e6e2da',4)
 // street lamps (far sidewalk)
 for(const [lx,hy,by] of LAMPS){r(lx-10,hy,20,by-hy,'#2a2c34',4);line('#2a2c34',8,lx,hy+10,lx+60,hy-10);o(lx+70,hy-4,36,14,N||E?'#fff2c0':'#e0e4ea',4);o(lx,by,26,8,'#2a2c34',3)}
 // tram stop sign + bench + bins
 {const [sx,sy]=STOP;r(sx-6,sy-190,12,190,'#2a2c34',4);o(sx,sy-200,40,40,'#ffd23f',6);txt('H',sx,sy-200,48,'#1f8a3a',0);r(sx-56,sy-150,112,38,'#1f8a3a',4,6);txt('TRAM',sx,sy-131,26,'#ffffff',0)}
 r(1380,985,150,14,'#7a4a2a',4,4);r(1380,962,150,12,'#7a4a2a',4,4);r(1392,999,10,26,'#2a2c34',3);r(1508,999,10,26,'#2a2c34',3)
 for(const bx of [600,1700]){r(bx-22,960,44,62,'#2f7a4a',5,6);r(bx-26,954,52,12,'#25603a',4,4)}
 // ---- road
 r(-320,1064,LW+640,226,N?grad(0,1064,0,1290,'#24283a','#2c3044'):grad(0,1064,0,1290,'#6e727e','#7c808c'),0)
 for(const y of [1100,1130]){line(N?'#5a6078':'#b8bcc8',5,-320,y,LW+320,y);line(N?'#1a1c28':'#4a4e5a',2,-320,y+4,LW+320,y+4)}
 c.save();c.globalAlpha=.35;for(let x=-300;x<LW+300;x+=40)line('#3a3e4a',4,x,1096,x,1136);c.restore()
 for(let x=-300;x<LW+300;x+=220)r(x,1166,120,10,N?'#c8ccd8':'#f4f4f4',0)
 if(N){c.save();c.globalAlpha=.3;for(const [lx] of LAMPS)r(lx+20,1070,100,210,grad(0,1070,0,1290,'#ffe9a0','#ffe9a000'),0);for(const S of SHOPS)r(S.x0+30,1064,(S.x1-S.x0)*.5,120,grad(0,1064,0,1184,'#ffd27a88','#ffd27a00'),0);c.restore()}
 // near curb + near sidewalk (main walk lane)
 r(-320,1290,LW+640,18,N?'#6a6e80':'#e6e2da',4);r(-320,1308,LW+640,260,N?'#4a4e5e':'#d6d1c6',0)
 for(let x=-300;x<LW+300;x+=160)line(N?'#3e4252':'#c2bcb0',3,x,1308,x-30,LH+40);for(const y of [1360,1440])line(N?'#3e4252':'#c2bcb0',3,-320,y,LW+320,y)
 // a few details on the near sidewalk edge: drain + leaves
 r(980,1316,80,14,'#5a5e68',3,3);for(let k=0;k<6;k++)o(400+k*390,1470-(k%2)*90,10,5,['#c8a040','#a86a2a'][k%2],0)
}
for(const tod of TODS)registerLoc(billboardKind(tod),(c,j,P)=>build(c,j,P,tod))
// ---- poster art (any rect)
export function billboardArt(c,x,y,w,h,t=0,draw:any=null,o:any={}){const P=pen(c),{r,p,line,txt,glow}=P
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#0d2a7a');g.addColorStop(.55,'#1f56c8');g.addColorStop(1,'#3a8af0');c.fillStyle=g;c.fillRect(x,y,w,h)
 const fl=!!o.flip,ax=fl?x+w*.55:x,aw=w*.45,tx=fl?x+w*.27:x+w*.72
 // light rays from the star area
 c.save();c.globalAlpha=.18;const cx=ax+aw/2,cy=y+h*.45;for(let k=0;k<12;k++){const a=k*Math.PI/6+t*.05;p('#ffffff',0,cx,cy,cx+Math.cos(a)*w,cy+Math.sin(a)*w,cx+Math.cos(a+.18)*w,cy+Math.sin(a+.18)*w)}c.restore()
 glow(cx,cy,h*.7,'#ffffff55')
 // speed stripes behind the text
 c.save();c.globalAlpha=.25;for(let k=0;k<5;k++)p('#ffffff',0,tx-w*.25+k*w*.05,y+h,tx-w*.2+k*w*.05,y+h,tx+w*.05+k*w*.05,y,tx+k*w*.05,y);c.restore()
 // lightning bolt
 {const bx=tx+w*.2,by=y+h*.12,s=h/450;p('#ffd23f',5*s,bx,by,bx-60*s,by+150*s,bx-14*s,by+150*s,bx-50*s,by+280*s,bx+50*s,by+110*s,bx+4*s,by+110*s,bx+30*s,by)}
 // star area
 if(draw){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();draw(c,ax,y,aw,h,t);c.restore()}
 else{const jx=ax+aw/2,s=h/450*1.25,jy=y+h*.16;c.save();c.translate(jx,jy);c.scale(s,s)
  c.beginPath();c.moveTo(-70,0);c.quadraticCurveTo(0,26,70,0);c.lineTo(150,40);c.lineTo(126,150);c.lineTo(78,132);c.lineTo(80,330);c.lineTo(-80,330);c.lineTo(-78,132);c.lineTo(-126,150);c.lineTo(-150,40);c.closePath()
  c.fillStyle='#f6f8fc';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke()
  p('#1f56c8',4,70,0,150,40,126,150,78,132);p('#1f56c8',4,-70,0,-150,40,-126,150,-78,132)
  txt('9',0,190,170,'#1f56c8',INK,'900 italic ');c.restore()}
 // text
 const T=o.title??'NR. 9',S=o.sub??'FC BLITZ',L=o.line??'UNSER STAR'
 c.save();c.translate(tx,0);c.rotate(-.04)
 txt(T,0,y+h*.34,h*.3,'#ffffff',INK,'900 italic ')
 txt(S,0,y+h*.6,h*.16,'#ffd23f',INK,'900 italic ')
 r(-w*.2,y+h*.72,w*.4,h*.13,'#ffffff',4,8);txt(L,0,y+h*.785,h*.085,'#1f56c8',0,'900 ')
 c.restore()
 c.restore()}
export function billboard(c,t=0,draw:any=null,o:any={}){const B=BILLBOARD;billboardArt(c,B.x0,B.y0,B.x1-B.x0,B.y1-B.y0,t,draw,o);pen(c).r(B.x0,B.y0,B.x1-B.x0,B.y1-B.y0,'',5)}
// parked cars at the near curb (mid coords), call after moving traffic
export function parkedCars(c){const y=1300,s=carS(y)*.95;car(c,140,y,s,'#e8e4dc',1);car(c,2470,y,s,'#3a6ad8',-1)}
// light pass (mid coords)
export function billboardLights(c,tod:TOD='day',a=1,t=0){const N=tod==='night',E=tod==='evening',k=N?1:E?.6:0
 if(k<=0)return
 for(const [lx,hy] of LAMPS){light(c,lx+70,hy,260,'#ffe9a0',.5*a*k);light(c,lx+70,1060,300,'#ffe9a0',.18*a*k)}
 for(const S of SHOPS)light(c,(S.x0+S.x1)/2,900,(S.x1-S.x0)*.6,'#ffd27a',.16*a*k)
 const B=BILLBOARD;for(const ax of LAMPX)light(c,ax,B.y1-60,380,'#fff6e0',.22*a*k)
 light(c,(B.x0+B.x1)/2,(B.y0+B.y1)/2,900,'#6aa0ff',.10*a*k)}
// ready star art for billboard(c,t,STAR_BRUNO): Bruno in the #9 kit, waist-up, pointing (cap + face fully inside the poster).
// starBruno(face,pose) builds a variant, e.g. billboard(c,t,starBruno('smug','wave')).
export const starBruno=(face='proud',pose='point')=>(c,x,y,w,h,t)=>brunoKit(c,x+w*.5,y+h*1.5,h*1.4,t,{pose,face})
export const STAR_BRUNO=starBruno()
