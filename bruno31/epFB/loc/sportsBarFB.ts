// sportsBarFB — German Kneipe / sports bar «ZUM ANSTOSS» where FC BLITZ fans watch the match on a big TV.
// Kinds: sportsBarKind(tod) = 'sportsBarFB:'+tod, tod 'day' | 'evening' | 'night' (mainly evening/night). Only the street seen through the
// window on the right changes (+ a darker room at night); grade with lookBg/lookChars 'inside' for ALL tods (the look 'night' is far
// too dark for a lit Kneipe) and add barLights(c,a,t) in v.mid after the people.
//  layer 0: the street outside the window (day: sunny houses / evening: dusk + first lit windows / night: navy, street lamp, neon).
//  layer 1: wooden ceiling beams, pennant garland (blue/white), green-shade pendant lamps (LAMPS), dark-green wall + wood panelling.
//           Left: the BAR — back shelves with bottles and glasses, mirror, the counter (top y 900, x −20…820) with 4 BEER TAPS, glasses,
//           a bar mat. Middle: wall with fan stuff (only the fictional club FC BLITZ): two scarves, a big pennant, a framed team photo,
//           a chalkboard «LIVE · FUSSBALL / PILS 3,20 €», a dartboard. Right-centre: the BIG TV (TV rect, bracket, scarf on top) — the
//           screen is EMPTY (black) in the layer; draw it with tvScreen(c,t,draw). Far right: the WINDOW (hole → layer 0) + coat rack.
//           Two high tables (TABLES) with beer glasses; wooden floor in perspective.
//  layer 2: blurred beer glasses + tap handle bottom-left, blurred chair back bottom-right.
// Depth: pS(y) → h = 560*pS(y) (pS(1400)=1, pS(1130)≈.74).
// Anchors (layer 1): FANS[] = [x,y] standing fans (sorted back → front); fansFB(c,t,o) draws them (kitMan in KIT_HOME jerseys, contact
//   shadows, turned towards the TV, tables interleaved by depth) — o.mood 'watch' | 'tense' | 'cheer' | 'groan', o.skip = indices left
//   out (e.g. where Bruno/Felix stand), o.n = how many. BARKEEP [x,y] behind the counter → draw him, then barFront(c) (counter again).
//   TABLES[] {x,y,top}; barTable(c,i) redraws a table (use when you draw your own people behind it). TV {x0,y0,x1,y1} (inner screen).
//   SPOT_FRONT [1300,1400] = free spot for Bruno in the front. LAMPS.
// TV: tvScreen(c,t,draw) (mid coords). draw = function (c,x,y,w,h,t) for own content, or an object
//   {home:'FC BLITZ',away:'ROTE ADLER',score:'4:4',min:"85'",live:true,tor:false} → default match broadcast (pitch, players, ball,
//   score bug top-left, «LIVE», big «TOR!» flash when tor:true). Without draw: the default match with score 0:0.
// Camera (2600×1500): Z ≥ .9, fx in [1000/Z, 2600−1000/Z], fy in [562/Z, 1500−562/Z].
//   Wide: Z .9 fx 1300 fy 820. TV + fans: Z 1.3 fx 1650 fy 760. TV close: Z 2.2 fx 1870 fy 440. Bar: Z 1.6 fx 650 fy 850.
import {registerLoc,pen,LW,LH,light} from '../../epMIL/kit'
import {shadow} from '../../core/style'
import {kitMan,KIT_HOME,KIT_AWAY} from '../fit'
export type TODFB='day'|'evening'|'night'
const TODS:TODFB[]=['day','evening','night']
const INK='#211424'
const h01=(k:number)=>{const v=Math.sin(k*127.1+311.7)*43758.5453;return v-Math.floor(v)}
export const WALLBASE=1040, VPX=1300, VPY=700
export const pS=(y:number)=>Math.max(.3,.74+(y-1130)/(1400-1130)*.26)
export const TV={x0:1500,y0:236,x1:2240,y1:652}
export const WINDOW={x0:2340,x1:2760,y0:300,y1:800}
export const COUNTER={x0:-40,x1:820,top:900,base:1180}
export const BARKEEP=[640,1090]
export const LAMPS=[[300,250],[820,250],[2300,250]]
export const TABLES=[{x:1060,y:1150,top:880},{x:2020,y:1180,top:885}]
export const FANS=[[880,1120],[1230,1130],[1560,1110],[1840,1140],[2250,1150],[930,1290],[1420,1260],[1730,1310],[2150,1330],[1080,1430],[2360,1440]]
export const SPOT_FRONT=[1300,1400]
export const sportsBarKind=(tod:TODFB='night')=>'sportsBarFB:'+tod
function street(c,P,tod:TODFB){const {r,o,p,line,glow,grad}=P,N=tod==='night',E=tod==='evening'
 r(-320,-320,LW+640,LH+640,N?grad(0,0,0,900,'#0b1230','#1b2856','#34406e'):E?grad(0,0,0,900,'#3a3a8a','#c0608a','#ffa860'):grad(0,0,0,900,'#5aa8e8','#a8d8f6','#e8f6fc'),0)
 const cols=N?['#2a2e48','#33385a','#2a2e48']:E?['#e8b090','#d8a0a0','#f0c8a0']:['#f4ead8','#f0c8a8','#d8e4c0']
 for(let i=0;i<8;i++){const x=1900+i*170,h=300+h01(i)*160,y=820-h;r(x,y,160,h+400,cols[i%3],5);p(N?'#1a1e34':'#b8402e',5,x-10,y,x+80,y-60,x+170,y)
  for(let a=0;a<2;a++)for(let b=0;b<3;b++){const lit=N?h01(i*7+a+b*3)<.6:E?h01(i+a*3+b)<.3:false;r(x+28+a*70,y+40+b*90,44,56,lit?'#ffcf6a':(N?'#141a30':'#9ccff2'),4)}}
 r(-320,860,LW+640,LH,N?'#20243a':'#8a8e98',0);r(-320,860,LW+640,16,N?'#3a3e58':'#b8bcc4',0)
 // street lamp
 line(INK,10,2620,880,2620,420);line(INK,8,2620,420,2560,400);o(2550,410,30,14,N||E?'#fff2c0':'#e0e4ea',4);if(N||E)glow(2550,420,240,'#ffe9a088')
 if(N){glow(2050,560,160,'#ff4a8a66');r(1990,520,120,60,'#ff4a8a',4,10);P.txt('BAR',2050,550,30,'#ffe0f0',0)}}
function bar(c,j,P,tod:TODFB){const {r,o,p,line,glow,txt,grad}=P,N=tod==='night',E=tod==='evening'
 if(j===0){street(c,P,tod);return}
 if(j===1){
  // wall + wainscot
  r(-20,-20,LW+40,WALLBASE+40,grad(0,0,0,760,'#1f4a3a','#2a5a46'),0)
  for(let x=-20;x<LW;x+=90){c.save();c.globalAlpha=.12;r(x,140,44,640,'#ffffff',0);c.restore()}
  r(-20,760,LW+40,WALLBASE-760,grad(0,760,0,WALLBASE,'#7a4a2a','#5a341c'),0);line(INK,8,-20,760,LW+20,760);r(-20,752,LW+40,16,'#a8743f',4)
  for(let x=40;x<LW;x+=160)r(x,800,120,200,'',4,6,'#3a2210')
  // ceiling beams
  r(-20,-20,LW+40,150,'#4a2e1a',0);for(let x=-60;x<LW+60;x+=330){r(x,-20,90,170,'#6a4226',6)}r(-20,120,LW+40,36,'#7a4a2a',6)
  // window (hole) + frame + coat rack
  const W=WINDOW;c.save();c.globalCompositeOperation='destination-out';c.fillRect(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0);c.restore()
  r(W.x0-22,W.y0-22,W.x1-W.x0+44,W.y1-W.y0+44,'',22,6,'#5a341c');r(W.x0,W.y0,W.x1-W.x0,W.y1-W.y0,'',6);line('#5a341c',14,W.x0,(W.y0+W.y1)/2-60,W.x1,(W.y0+W.y1)/2-60);line('#5a341c',14,(W.x0+W.x1)/2,W.y0,(W.x0+W.x1)/2,W.y1)
  // half curtain (Kneipe style)
  r(W.x0,(W.y0+W.y1)/2-20,W.x1-W.x0,W.y1-(W.y0+W.y1)/2+20,'#e8dcc0cc',4);for(let x=W.x0+20;x<W.x1;x+=40)line('#c8b898',3,x,(W.y0+W.y1)/2-10,x,W.y1-6)
  r(W.x0-50,W.y1+16,W.x1-W.x0+100,24,'#7a4a2a',5,4)
  // --- the bar: back shelves, mirror, bottles
  r(-40,200,860,560,'#4a2e1a',6);r(-10,230,800,500,grad(0,230,0,730,'#8a9aa0','#5a6a70'),5,6)
  for(let b=0;b<3;b++){const y=380+b*150;r(-20,y,820,16,'#a8743f',5)
   for(let k=0;k<13;k++){const x=20+k*60,hh=70+((k*37+b*11)%40),col=['#2a7a3a','#8a3a1a','#e8c86a','#3a5a9a','#c8e0e8','#6a2a3a'][(k+b)%6]
    if(b===2&&k%2){r(x-16,y-60,32,60,'#e8f4f8aa',3,4);continue}r(x-14,y-hh+30,28,hh-30,col,4,6);r(x-6,y-hh,12,32,col,3,3)}}
  r(240,250,470,90,'#1a1d24',5,10);txt('ZUM ANSTOSS',475,296,46,'#ffd23f','#000')
  // counter (also barFront)
  counterP(P)
  // --- fan wall: scarves, pennant, team photo, chalkboard, dartboard
  const scarf=(x,y,w,rot,label)=>{c.save();c.translate(x,y);c.rotate(rot);for(let k=0;k<8;k++)r(-w/2+k*w/8,-30,w/8,60,k%2?'#f4f6fb':'#1f56c8',0);r(-w/2,-30,w,60,'',5);txt(label,0,2,34,'#ffffff','#10306e')
   for(const e of [-1,1])for(let f=0;f<5;f++)line(e<0?'#1f56c8':'#f4f6fb',4,e*w/2+e*4,-24+f*12,e*w/2+e*26,-24+f*12);c.restore()}
  scarf(1150,250,520,-.03,'FC BLITZ');scarf(1870,178,620,.01,'BLITZ-FANS')
  // big pennant
  p('#1f56c8',6,880,300,1100,300,990,560);p('#f4f6fb',0,920,314,1060,314,990,470);txt('FCB',990,370,48,'#1f56c8',0)
  p('#ffd23f',3,1000,400,982,432,994,432,984,462,1006,424,994,424,1004,400)
  // team photo (simple flat silhouettes = no faces)
  r(1150,310,300,200,'#c8a060',8,6);r(1166,326,268,168,'#7fc4ff',0);r(1166,430,268,64,'#3fae4a',0)
  for(let k=0;k<6;k++){o(1196+k*46,402,14,14,'#f4d0ae',3);r(1182+k*46,416,28,34,k%2?'#1f56c8':'#f4f6fb',3,6)}txt('MEISTER',1300,350,30,'#ffffff','#10306e')
  // chalkboard
  r(1160,560,290,170,'#7a4a2a',7,6);r(1176,576,258,138,'#263028',0);txt('LIVE',1305,612,46,'#ffd23f',0,'900 italic ');txt('FUSSBALL',1305,656,34,'#f4f6fb',0);txt('PILS 3,20 €',1305,694,26,'#cfd8cf',0,'800 ')
  // dartboard
  o(930,660,62,62,'#1a1a1a',6);o(930,660,48,48,'#e8dcb0',0);for(let k=0;k<10;k++){c.beginPath();c.moveTo(930,660);c.arc(930,660,48,k*Math.PI/5,k*Math.PI/5+Math.PI/10);c.closePath();c.fillStyle='#1a1a1a';c.fill()}
  o(930,660,22,22,'#c0262e',3);o(930,660,8,8,'#3fae4a',2)
  // --- big TV: bracket + frame + black screen + scarf on top
  const T=TV;r(1820,170,100,70,'#2a2e38',5);r(T.x0-24,T.y0-24,T.x1-T.x0+48,T.y1-T.y0+48,'#16181e',8,14);r(T.x0,T.y0,T.x1-T.x0,T.y1-T.y0,'#05060a',3)
  o((T.x0+T.x1)/2,T.y1+40,18,6,'#3a3e48',0);r(T.x1-60,T.y1+6,30,8,'#e3262f',0,3)
  // --- pennant garland under the ceiling
  for(const [x0,x1] of [[-20,1420]]){const sag=(u)=>156+Math.sin(u*Math.PI)*24
   c.beginPath();for(let u=0;u<=1;u+=.05)c.lineTo(x0+(x1-x0)*u,sag(u));c.lineWidth=3;c.strokeStyle=INK;c.stroke()
   for(let k=0;k<13;k++){const u=(k+.5)/13,x=x0+(x1-x0)*u,y=sag(u);p(k%2?'#f4f6fb':'#1f56c8',3,x-20,y,x+20,y,x,y+40)}}
  // pendant lamps (green shades)
  for(const [lx,ly] of LAMPS){line(INK,4,lx,-20,lx,ly-50);p('#2a6a3a',6,lx-80,ly,lx+80,ly,lx+40,ly-55,lx-40,ly-55);o(lx,ly+4,46,12,'#fff3c0',4);glow(lx,ly+40,420,N||E?'#ffd89a77':'#ffd89a44')}
  // floor: dark wood planks in perspective
  r(-20,WALLBASE,LW+40,LH-WALLBASE+20,grad(0,WALLBASE,0,LH,'#6a4226','#8a5a34','#9a6a3e'),0)
  const kk=(LH+40-VPY)/(WALLBASE-VPY);for(let x=-2400;x<=LW+2400;x+=150)line('#5a3820',3,x,WALLBASE,VPX+(x-VPX)*kk,LH+40)
  for(let y=WALLBASE+18,d=16;y<LH;y+=d,d*=1.2)line('#7a4a2a66',2,-20,y,LW+20,y)
  r(-20,WALLBASE-12,LW+40,14,'#3a2210',0)
  c.save();c.globalAlpha=.18;for(const [x] of LAMPS)o(x,1250,300,46,'#ffe0a0',0);c.restore()
  // tables
  TABLES.forEach((_,i)=>tableP(P,i))
  if(N||E){c.save();c.globalCompositeOperation='multiply';c.globalAlpha=N?.22:.1;c.fillStyle=N?'#5a5a90':'#c08060';c.fillRect(-20,-20,LW+40,LH+40);c.restore()
   for(const [lx,ly] of LAMPS){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.25;glow(lx,ly+60,380,'#ffd89a');c.restore()}}
 }
 if(j===2){c.save();c.filter='blur(5px)'
  for(let k=0;k<3;k++){const x=40+k*110;r(x,1300-k*20,90,190,'#f0b030cc',6,8);r(x,1290-k*20,90,40,'#fffaf0',5,10)}
  r(2340,1250,400,70,'#5a341c',8,20);r(2380,1310,34,300,'#4a2e1a',6);r(2660,1310,34,300,'#4a2e1a',6)
  c.restore()}
}
function counterP(P){const {r,o,line,txt}=P,K=COUNTER,c=P.c
 r(K.x0,K.top,K.x1-K.x0+30,34,'#a8743f',6,6);r(K.x0,K.top,K.x1-K.x0+30,10,'#c8925a',0)
 r(K.x0+10,K.top+34,K.x1-K.x0,K.base-K.top-34,'#6a4226',6);for(let x=K.x0+40;x<K.x1-40;x+=170)r(x,K.top+70,140,K.base-K.top-110,'',5,8,'#4a2e1a')
 line('#c9a24a',10,K.x0+10,K.base-40,K.x1+10,K.base-40)
 o((K.x0+K.x1)/2,K.base+6,(K.x1-K.x0)/2+40,16,'#14142a44',0)
 // beer taps
 r(110,K.top-150,440,40,'#c9ced9',5,10);for(let k=0;k<4;k++){const x=160+k*110;r(x-12,K.top-112,24,70,'#c9ced9',4,4);r(x-14,K.top-200,28,60,['#1f56c8','#ffd23f','#e3262f','#f4f6fb'][k],4,8);r(x-6,K.top-140,12,30,'#211424',0)}
 r(90,K.top-10,480,12,'#2a2e38',3,3)
 // glasses
 for(const [x,f] of [[30,1],[80,.6],[790,.9]] as any){r(x-20,K.top-80,40,80,'#f0b030',4,6);r(x-20,K.top-80,40,80*(1-f)+14,'#fffaf0',0,6);r(x-20,K.top-80,40,80,'',4,6)}}
function tableP(P,i){const {r,o,line}=P,T=TABLES[i],c=P.c
 line(INK,20,T.x,T.top+10,T.x,T.y);line('#3a2a20',12,T.x,T.top+10,T.x,T.y);o(T.x,T.y,70,14,'#3a2a20',5)
 o(T.x,T.top,150,30,'#a8743f',6);o(T.x,T.top-6,150,26,'#c8925a',0);o(T.x,T.top-6,150,26,'',5)
 for(const [dx,f] of [[-70,.9],[10,.4],[80,.75]] as any){const x=T.x+dx;r(x-16,T.top-76,32,66,'#f0b030',4,5);r(x-16,T.top-76,32,66*(1-f)+12,'#fffaf0',0,5);r(x-16,T.top-76,32,66,'',4,5)}}
for(const tod of TODS)registerLoc(sportsBarKind(tod),(c,j,P)=>bar(c,j,P,tod))
export function barFront(c){counterP(pen(c))}
export function barTable(c,i){tableP(pen(c),i)}
// warm lamp light + TV glow (mid coords, after the characters). a = lamp strength, tvA = TV light on the fans (flicker with t).
export function barLights(c,a=1,t=0,tvA=1){for(const [x,y] of LAMPS)light(c,x,y+60,520,'#ffd89a',.35*a)
 const T=TV;light(c,(T.x0+T.x1)/2,T.y1+200,900,'#9cc4ff',(.18+.05*Math.sin(t*9)*Math.sin(t*3.3))*tvA)}
// TV screen content (mid coords). draw: function(c,x,y,w,h,t) or {home,away,score,min,live,tor}.
export function tvScreen(c,t,draw:any={}){const T=TV,x=T.x0,y=T.y0,w=T.x1-T.x0,h=T.y1-T.y0
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 if(typeof draw==='function')draw(c,x,y,w,h,t);else matchBroadcast(c,x,y,w,h,t,draw)
 // glass sheen
 c.globalAlpha=.08;c.fillStyle='#ffffff';c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.35,y);c.lineTo(x+w*.15,y+h);c.lineTo(x,y+h);c.closePath();c.fill()
 c.restore()}
function matchBroadcast(c,x,y,w,h,t,o){const P=pen(c),{r,o:ov,p,line,txt,grad}=P
 // stands + pitch seen from the TV camera (high side view), camera pans slowly
 r(x,y,w,h*.3,grad(0,y,0,y+h*.3,'#1a2c66','#2459c4'),0)
 for(let k=0;k<160;k++){c.fillStyle=['#1f56c8','#f4f6fb','#ffd23f','#d92a2a'][k%4];c.fillRect(x+h01(k)*w,y+h01(k+3)*h*.28,7,7)}
 r(x,y+h*.3,w,h*.7,'#3fae4a',0);const pan=(t*30)%160
 for(let k=-1;k<7;k++)r(x+k*160-pan,y+h*.3,80,h*.7,'#4cc257',0)
 line('#f4f8f0',4,x,y+h*.34,x+w,y+h*.34);line('#f4f8f0',4,x+w*.5-pan*.3,y+h*.34,x+w*.42-pan*.3,y+h)
 c.beginPath();c.ellipse(x+w*.46-pan*.3,y+h*.62,w*.14,h*.14,0,0,7);c.lineWidth=4;c.strokeStyle='#f4f8f0';c.stroke()
 // little players (simple dots-and-bodies, far away) + ball
 for(let k=0;k<10;k++){const px=x+w*(.12+.08*k)+Math.sin(t*2+k)*22,py=y+h*(.45+.4*h01(k+11)),home=k%2===0
  r(px-9,py-30,18,26,home?'#f4f6fb':'#d92a2a',2,4);r(px-9,py-6,18,8,home?'#1f56c8':'#f2f2f2',0);ov(px,py-38,8,8,'#f4d0ae',2)}
 ov(x+w*.5+Math.sin(t*1.7)*90,y+h*.7+Math.cos(t*2.1)*30,8,8,'#ffffff',2)
 // score bug
 const sc=o.score||'0:0',home=o.home||'FC BLITZ',away=o.away||'ROTE ADLER'
 r(x+18,y+16,360,54,'#10306e',3,6);r(x+18,y+16,150,54,'#1f56c8',0,6);txt('BLITZ',x+93,y+44,28,'#fff',0);txt(sc,x+214,y+44,32,'#ffd23f',0)
 txt(away.split(' ').pop().slice(0,6),x+310,y+44,26,'#fff',0)
 if(o.min){r(x+382,y+16,96,54,'#1a1d24',3,6);txt(o.min,x+430,y+44,28,'#fff',0)}
 if(o.live!==false){r(x+w-130,y+16,112,44,'#e3262f',3,6);txt('LIVE',x+w-74,y+39,28,'#fff',0)}
 if(o.tor){const q=.5+.5*Math.sin(t*14);c.save();c.globalAlpha=.25+.25*q;c.fillStyle='#ffd23f';c.fillRect(x,y,w,h);c.restore();txt('TOR!',x+w/2,y+h*.56,150+20*q,'#ffd23f',INK,'900 italic ')}}
// fans (kitMan in white/blue jerseys) + tables, sorted by depth. o.mood 'watch' | 'tense' | 'cheer' | 'groan'; o.skip; o.n; o.away = indices
// in the red away kit (a rival fan, for a gag).
const FKINDS=['operator','newsboy','drafter2','mum','drafter','kid','astro','keeper','astro2','officer','newsboy']
export function fansFB(c,t,o:any={}){const mood=o.mood||'watch',n=o.n??FANS.length,TVX=(TV.x0+TV.x1)/2
 const items:any[]=FANS.slice(0,n).map((q,i)=>({y:q[1],x:q[0],i})).filter(q=>!(o.skip&&o.skip.includes(q.i)))
 TABLES.forEach((T,i)=>items.push({y:T.y+1,table:i}))
 items.sort((a,b)=>a.y-b.y)
 for(const it of items){if(it.table!==undefined){barTable(c,it.table);continue}
  const {x,y,i}=it,h=560*pS(y),K=o.away&&o.away.includes(i)?KIT_AWAY:KIT_HOME
  let pose='idle',face='curious',jy=0
  if(mood==='watch'){pose=i%4===1?'point':'idle';face=['curious','neutral','smile','curious'][i%4]}
  if(mood==='tense'){pose='idle';face=['worried','scared','surprised'][i%3]}
  if(mood==='cheer'){pose=i%3===2?'point':(i%2?'wave':'panic');face=['laugh','happy','grin'][i%3];jy=Math.abs(Math.sin(t*7+i*1.3))*h*.12}
  if(mood==='groan'){pose=i%2?'shrug':'idle';face=['sad','shocked','annoyed'][i%3]}
  shadow(c,x,y,h*(.24-jy/h*.6))
  kitMan(c,FKINDS[i%FKINDS.length],x,y-jy,h,t+i*.37,{pose,face,flip:x>TVX+80},K)
  }}
