// epNB/e1 · P3 (138.7 → 192.6 s): night clean-up montage in the kitchen (messy → clean crossfade, time-lapse, bag counter
// 1 → 7 → 15 SÄCKE, the 15th bag tears, bottles spill, Wurst jumps away) → window open, fresh air → cupboard insert (Nudeln,
// 2 Eier, Käse) → cooking (pan + steam) → plate into the bedroom, Lena already asleep → back in the kitchen: the EMPTY FRIDGE
// CORNER, scratches, Wurst sniffs, hit «KÜHLSCHRANK?» → plate on the table + note «Bin einkaufen. Essen steht auf dem Tisch.»,
// he leaves at dawn → MORNING: Lena in the clean kitchen, freezes, close-up «Was ist hier passiert?», 3 quick inserts (kitchen,
// plate: she sniffs + slurps ONE noodle, note) → pause → suspicious «Bestimmt will er wieder Geld» («WIEDER GELD?»).
// Locations: flatNB_kitchen (messy/clean, night/evening/day), bedroomNB (night). HUD is global (top-left kept free).
import {DOG} from '../../doggate'
import {wurst} from '../../../core/actors'
import {shadow} from '../../../core/style'
import {T} from '../T'
import {view2,smooth,clamp,mix,sin,cos,PI,light,cone} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {shake} from '../../../epMIL/hud'
import {bottle} from '../../../epMIL/props'
import {THOMAS,LENA} from '../../chars'
import * as KI from '../../loc/flatNB_kitchen'
import * as BR from '../../loc/bedroomNB'
import {kwI,guy,bag,pan,steam,vignette,tint} from '../../t1/nb1kit'
import {foam,sparkle} from '../../t2/props_n2'
const INK='#211424',F='Montserrat, sans-serif'
const E=(u)=>smooth(clamp(u))
const W=(s,a,n=1)=>T.w(s,a,n)
// ---------------------------------------------------------------- beats (final seconds)
const B={
 t0:138.7, arm:W('Ärmel',139), spuel:W('spühlst',140), wisch:W('wischst',141), trag:W('trägst',142.5), fl2:W('Flasche',143.6),
 raus:W('raus',144), fen:W('machst',144.8), auf:W('auf',145.5), zum:W('Zum',146.3), luft:W('Luft',148.3),
 schrank:W('Schrank',149.3), nud:W('Nudeln',150), eier:W('Eier',150.8), kaese:W('Käse',151.9), daraus:W('Daraus',152.7), abend:W('Abendessen',153.6),
 bringst:W('bringst',154.7), schlaf:W('Schlafzimmer',155.5), aber:W('Aber',156.4), schlaeft:W('schläft',156.8),
 also:W('Also',158), kuehl1:W('Kühlschrank',159.5), aber2:W('Aber',160.3), leere:W('leere',163.7), kratzer:W('Kratzer',165),
 wo:W('Wo',166.8), kuehl2:W('Kühlschrank',167.5), stellst:W('stellst',169), tisch:W('Tisch',170.1), schreib:W('schreibst',170.7),
 zettel:W('Zettel',171.3), bin:W('Bin',172.3), essen:W('Essen',173.5), tischE:T.we('Tisch',174.2),
 morgen:W('Morgen',175.2), kueche:W('Küche',176.2), bleibt:W('bleibt',177.1), angew:W('angewurzelt',177.7),
 was:W('Was',179.5), er:W('Er',181.6), schaut:W('schaut',183.6), teller:W('Teller',185.8), zettel2:W('Zettel',187.1),
 nein:W('Nein',188.2), irg:W('Irgendwas',189.2), best:W('Bestimmt',190.7), geld:W('Geld',191.5), t1:192.6}
// ---------------------------------------------------------------- small helpers + props (episode-only, ink outline)
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6,rot=0)=>{c.beginPath();c.ellipse(x,y,a,b,rot,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const L=(c,col,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
const TX=(c,s,x,y,n,f,k:any=INK,font='900 ')=>{c.save();c.font=font+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.2;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y);c.restore()}
const tri=(u)=>1-Math.abs(((u%2)+2)%2-1)            // 0→1→0 triangle wave, period 2
const NIGHT=(c,a=.22)=>tint(c,'#5a64a0',a)
function flashA(c,u,a){if(u<0||u>1)return;c.save();c.globalAlpha=a*(u<.15?u/.15:Math.max(0,1-(u-.15)/.85));c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}
// the dinner plate: noodles with cheese + two fried eggs (s 1 ≈ 150 px wide)
function plate(c,x,y,s,t=0,eaten=0){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 O(c,0,6,82,20,'rgba(30,10,20,.28)',0);O(c,0,0,78,22,'#ffffff',5);O(c,0,-2,58,15,'#f4f0ea',3)
 c.lineCap='round';for(let k=0;k<9;k++){const a=k*.7;c.beginPath();c.moveTo(-44+k*10,-4+4*sin(a));c.bezierCurveTo(-30+k*9,-20,-10+k*7,8,10+k*4,-10+3*cos(a));c.lineWidth=8;c.strokeStyle='#c99a2a';c.stroke();c.lineWidth=5;c.strokeStyle='#f6d36a';c.stroke()}
 if(eaten<1)for(const dx of [-22,22]){O(c,dx,-12,18,8,'#fff8e6',3);O(c,dx,-13,6,4,'#ffb020',0)}
 for(let k=0;k<8;k++)O(c,-30+k*9,-8-(k%3)*4,4,3,'#ffe27a',0)
 c.restore()}
// a held plate: in front of the body at hand height (person h, dir = facing)
const heldPlate=(c,x,y,h,t,dir=1)=>plate(c,x+dir*h*.16,y-h*.43+2*sin(t*6),h/560*.95,t)
// the written note (screen space insert or on the table): p = writing progress 0..1 over the 2 sentences
const NOTE=['Bin einkaufen.','Essen steht','auf dem Tisch.']
function noteCard(c,x,y,s,rot,p,t,pen=1){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s)
 c.save();c.globalAlpha=.35;R(c,-440,-270,900,560,'#000',0,18);c.restore()
 R(c,-460,-290,900,560,'#fffaf0',8,14);for(let k=0;k<6;k++)L(c,'#bcd4ec',3,-420,-170+k*80,400,-170+k*80);L(c,'#f0a0a0',3,-360,-280,-360,260)
 R(c,-60,-310,120,44,'#f6e08a99',0,4)                                   // tape
 c.font='700 italic 92px '+F;c.textBaseline='middle';c.textAlign='left';let px=-330,py=-170
 NOTE.forEach((s2,i)=>{const a=clamp(p*3-i);if(a<=0)return;const yy=-170+i*130,w=c.measureText(s2).width
  c.save();c.beginPath();c.rect(-340,yy-70,w*a+14,140);c.clip();c.fillStyle='#1e3a8a';c.fillText(s2,-330,yy);c.restore()
  if(a<1){px=-330+w*a;py=yy}else if(i===2){px=-330+w+20;py=yy}})
 if(pen>0&&p<1.02){c.save();c.translate(px+10,py+20+6*sin(t*40));c.rotate(.55);R(c,-12,-190,24,170,'#2a2a34',5,8);R(c,-12,-210,24,30,'#e5302a',5,6);c.beginPath();c.moveTo(-12,-20);c.lineTo(12,-20);c.lineTo(0,8);c.closePath();c.fillStyle='#f0d0a0';c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke();c.restore()}
 c.restore()}
// small note lying on the table (layer coords)
function tableNote(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(-50,-10);c.lineTo(46,-14);c.lineTo(56,10);c.lineTo(-44,14);c.closePath();c.fillStyle='#fffaf0';c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke()
 for(let k=0;k<2;k++)L(c,'#1e3a8a',3,-36,-4+k*9,26-k*14,-6+k*9);c.restore()}
// mop held by a person (layer coords): stick from the hand to the floor, swinging
function mop(c,x,y,h,t,dir=1){const sw=sin(t*12),hx=x+dir*h*.17,hy=y-h*.45,fx=x+dir*h*(.42+.08*sw),fy=y-4
 L(c,INK,h*.03,hx,hy,fx,fy-h*.04);L(c,'#c08a4e',h*.018,hx,hy,fx,fy-h*.04)
 c.save();c.translate(fx,fy);c.rotate(sw*.15);for(let k=0;k<9;k++){const a=-.8+k*.2;L(c,INK,h*.022,0,-h*.04,sin(a)*h*.09,0);L(c,'#e8eef2',h*.012,0,-h*.04,sin(a)*h*.09,0)}c.restore()}
// a torn rubbish bag (bottom ripped open): draws the bag and a ragged hole
function tornBag(c,x,y,s,t,rip){bag(c,x,y,s,t,.1*sin(t*9)*rip);if(rip<=0)return;c.save();c.translate(x,y);c.scale(s,s)
 c.beginPath();c.moveTo(-60,170);for(let k=0;k<=8;k++)c.lineTo(-60+k*15,(k%2?150:185)+rip*20);c.lineTo(60,224);c.lineTo(-60,224);c.closePath();c.fillStyle='#120c14';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
 c.restore()}
// wind lines (layer coords): curvy white strokes flowing from (x0,y0) to the left
function wind(c,x0,y0,t,a=1,len=900){if(a<=0)return;c.save();c.lineCap='round';for(let k=0;k<6;k++){const u=((t*.6+k/6)%1),x=x0-u*len,y=y0+(k-2.5)*60+sin(u*8+k)*30
  c.globalAlpha=a*.8*sin(u*PI);c.beginPath();c.moveTo(x+140,y);c.bezierCurveTo(x+90,y-30,x+40,y+30,x,y);c.arc(x-16,y-14,20,.6,-2.4,false);c.lineWidth=7;c.strokeStyle='#ffffff';c.stroke()}c.restore()}
// a curtain flap blowing into the room (layer coords), side -1 left / 1 right of the window
function curtainFlap(c,x,y0,y1,t,a,side){if(a<=0)return;c.save();c.beginPath();const w=70+90*a
 c.moveTo(x,y0);for(let k=0;k<=10;k++){const u=k/10;c.lineTo(x-side*(w*u*a+20*sin(t*9+u*6)*a)-side*20,y0+(y1-y0)*u)}c.lineTo(x,y1);c.closePath()
 c.fillStyle='#c8262e';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.restore()}
function bird(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);const f=sin(t*14)*10;L(c,'#1a1a2a',5,-24,-6-f,-10,2,0,-2,10,2,24,-6-f);c.restore()}
// sniff puffs near a nose (screen/layer coords)
function sniff(c,x,y,s,t,dir=1){c.save();for(let k=0;k<3;k++){const u=((t*2.2+k/3)%1);c.globalAlpha=.8*(1-u);O(c,x+dir*(10+u*40)*s,y-u*20*s,(6+u*8)*s,(5+u*6)*s,'#ffffff',Math.max(1.5,3*s))}c.restore()}
// time-lapse wall clock (layer coords, over the baked clock at 1330,420): spinning hands
function fastClock(c,t,spd){O(c,1330,420,48,48,'#fff',0);L(c,INK,5,1330,420,1330+sin(t*spd)*36,420-cos(t*spd)*36);L(c,INK,6,1330,420,1330+sin(t*spd/12)*24,420-cos(t*spd/12)*24);O(c,1330,420,6,6,INK,0)}
// Zzz letters (layer coords)
function zzz(c,x,y,t,a=1){for(let k=0;k<3;k++){const u=((t*.5+k/3)%1);c.save();c.globalAlpha=a*sin(u*PI);TX(c,'Z',x+u*60+k*6,y-u*140,30+u*26,'#ffffff',INK,'900 italic ');c.restore()}}
// big counter «N SÄCKE» (screen space, top centre-right, outside the HUD corner)
function sackCounter(c,t,n,pop,red=0){const s=n===1?'1 SACK':n+' SÄCKE',b=1+.25*Math.exp(-pop*9)*Math.max(0,sin(pop*30))
 c.save();c.translate(1180+(red?sin(t*80)*8:0),190);c.scale(b,b);c.rotate(-.03)
 c.save();c.translate(-300,0);bag(c,0,-95,.8,t,.08*sin(t*9));c.restore()
 c.font='900 italic 120px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.fillStyle='rgba(0,0,0,.35)';c.fillText(s,68,12);c.lineWidth=26;c.strokeStyle='#0b0710';c.strokeText(s,60,0)
 const g=c.createLinearGradient(0,-60,0,60);if(red){g.addColorStop(0,'#ffb0a0');g.addColorStop(1,'#ff3b3b')}else{g.addColorStop(0,'#ffffff');g.addColorStop(1,'#ffd34a')}c.fillStyle=g;c.fillText(s,60,0);c.restore()}
// ---------------------------------------------------------------- cameras
type Cam=[number,number,number]
// kitchen with messy → clean crossfade k (0 messy .. 1 clean); tod = sky out of the window
let XF:any=null
function kv(c,k,tod,Z,fx,fy,blur=0){
 const a=k<1?view2(c,KI.kitchenKind('messy',tod),Z,fx,fy,blur):null
 if(!a){const b=view2(c,KI.kitchenKind('clean',tod),Z,fx,fy,blur);return b}
 if(k<=0)return a
 if(!XF){XF=document.createElement('canvas');XF.width=1920;XF.height=1080}
 const g=XF.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1920,1080)
 const b=view2(g,KI.kitchenKind('clean',tod),Z,fx,fy,blur);c.save();c.globalAlpha=k;c.drawImage(XF,0,0);c.restore()
 return {mid:a.mid,tr:a.tr,front:()=>{a.front();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1920,1080);b.front();c.save();c.globalAlpha=k;c.drawImage(XF,0,0);c.restore()}}}
// kitchen shot: camera a→b, k = clean amount, look LK, mid(v) characters, o.post light passes, o.night tint amount
function kcam(c,t,k,tod,a:Cam,b:Cam,u,LK,mid,o:any={}){const e=o.lin?clamp(u):E(u),v=kv(c,k,tod,mix(a[0],b[0],e),mix(a[1],b[1],e),mix(a[2],b[2],e),o.blur||0)
 lookBg(c,LK);v.mid(()=>mid(v));v.front();lookChars(c,LK)
 if(tod==='night'){NIGHT(c,o.tint??.22);v.mid(()=>{KI.kitchenLights(c,k>.5?'clean':'messy',1,t);o.lights&&o.lights()})}else v.mid(()=>{KI.kitchenLights(c,'clean',.25,t);o.lights&&o.lights()})
 o.post&&o.post(v);vignette(c,o.vig??(tod==='night'?.5:.3));return v}
function cam(c,kind,a:Cam,b:Cam,u,LK,mid,o:any={}){const e=o.lin?clamp(u):E(u),v=view2(c,kind,mix(a[0],b[0],e),mix(a[1],b[1],e),mix(a[2],b[2],e),o.blur||0)
 lookBg(c,LK);v.mid(()=>mid(v));v.front();lookChars(c,LK);o.post&&o.post(v);return v}
// clean amount over the montage: 0 at the sleeves → 1 when the window opens
const CLEAN=(t)=>E((t-B.spuel)/(B.fen+.3-B.spuel))
const S:any[]=[];const add=(t0,t1,draw)=>S.push({t0,t1,draw:(c,t,u)=>{(globalThis as any).__SHOT=[t0,t1];return draw(c,t,u)}})
const WH=(y)=>157*KI.ksS(y)                                         // Wurst height in the kitchen (≈ .28 × the human height)
const wu=(c,x,y,h,t,o)=>{DOG()&&shadow(c,x,y,h*.6);wurst(c,x,y,h,t,o)}
// ================================================================= NIGHT CLEAN-UP MONTAGE
// 1 · 138.7 messy kitchen wide, night: Thomas walks in, stops, rolls up the sleeves (arm up, determined), Wurst growls under the table
add(B.t0,B.spuel-.08,(c,t,u)=>{kcam(c,t,0,'night',[.82,1300,760],[.96,1200,820],u,'evening',()=>{
  const wy=1360;wu(c,1900,wy,WH(wy),t,{face:'sulky',flip:true,pose:t>B.arm+.3&&t<B.arm+.9?'bark':'idle'})
  const k=E((t-B.t0)/.7),x=mix(700,1150,k),up=t>B.arm-.1
  guy(c,x,1385,560,t,{pose:k<1?'walk':up?(Math.floor((t-B.arm)*3)%2?'wave':'point'):'idle',face:up?'proud':'worried'},THOMAS.t1)
  if(up)sparkle(c,x-110,1385-560*.75,60,(t-B.arm)/.6)})
})
// 2 · 140.3 the sink: foam, steam, plates fly from the dirty pile onto the clean stack (time-lapse starts: clock spins)
add(B.spuel-.08,B.wisch-.12,(c,t,u)=>{const k=CLEAN(t)
 kcam(c,t,k,'night',[1.45,1450,830],[1.55,1500,850],u,'evening',()=>{
  fastClock(c,t,30)
  guy(c,1240,1400,560,t,{pose:1?'point':'idle',face:'proud',flip:false},THOMAS.t1)
  foam(c,KI.SINK[0]-20,KI.SINK[1]-10,1.1,clamp((t-B.spuel)/.25),t);steam(c,KI.SINK[0],KI.SINK[1]-40,110,t,.8)
  const n=Math.floor((t-B.spuel+.1)*7);for(let i=0;i<Math.min(8,n);i++)O(c,1720,KI.SINK[1]-8-i*12,56,10,'#ffffff',4)
  const pu=((t-B.spuel+.1)*7)%1;if(t>B.spuel-.05){const x=mix(KI.SINK[0],1720,pu),y=mix(KI.SINK[1]-40,KI.SINK[1]-20-Math.min(8,n)*12,pu)-sin(pu*PI)*120;O(c,x,y,56,12,'#ffffff',4,pu*2)}
  for(let i=0;i<4;i++)sparkle(c,1650+i*40,KI.SINK[1]-140-((i*37)%60),40,((t*1.5+i*.27)%1))})})
// 3 · 141.25 the floor: low camera, Thomas mops left → right, a wet shiny trail, stains vanish
add(B.wisch-.12,B.trag-.1,(c,t,u)=>{const k=CLEAN(t)
 kcam(c,t,k,'night',[1.2,1000,1020],[1.25,1200,1030],u,'evening',()=>{
  fastClock(c,t,30);const p=E((t-B.wisch+.1)/1.3),x=mix(600,1500,p),y=1390
  c.save();c.globalAlpha=.35;for(let i=0;i<16;i++){const xx=mix(600,x,i/15)+560*.42;O(c,xx,y-4+8*sin(i),70,14,'#dff4ff',0)}c.restore()
  for(let i=0;i<5;i++)sparkle(c,mix(700,x,i/5)+200,y-20,30,((t*1.8+i*.3)%1))
  guy(c,x,y,560,t,{pose:'walk',face:'proud'},THOMAS.t1);mop(c,x,y,560,t,1)
  const wy=1395,wx=2050-60*E((t-B.wisch)/.5);wu(c,wx,wy,WH(wy),t,{face:'surprised',flip:true,pose:'idle'})})})
// 4 · 142.6 TIME-LAPSE wide: Thomas runs door ↔ kitchen with bags, counter 1 → 7 → 15 SÄCKE, the 15th bag tears (bottles spill, Wurst jumps)
const RIP=()=>B.raus+.2
add(B.trag-.1,B.fen-.08,(c,t,u)=>{const k=CLEAN(t),rip=RIP(),tr=t-rip
 const sh=tr>0&&tr<.4?shake(t,14*(1-tr/.4)):[0,0];c.save();c.translate(sh[0],sh[1])
 kcam(c,t,k,'night',[.8,1300,760],[.86,1280,790],u,'evening',()=>{
  fastClock(c,t,tr<0?60:4)
  // Wurst: sits in the middle watching → jumps away when the bag tears → barks
  const wy=1370;let wx=1500,wyy=wy,fo:any={face:'sulky',flip:true,pose:'idle'}
  if(tr>0){const j=clamp(tr/.45);wx=mix(1500,2000,E(j));wyy=wy-sin(j*PI)*160;fo={face:j<1?'scared':'bark',flip:false,pose:j<1?'run':'bark'}}
  DOG()&&shadow(c,wx,wy,WH(wy)*.6*(1-.4*(wy-wyy)/160));wurst(c,wx,wyy,WH(wy),t,fo)
  if(tr<0){
   // ghost trail of the running Thomas (time-lapse) carrying a bag
   const p=(t-B.trag+.1)/(rip-B.trag+.1),ph=p*4.5
   for(let g=3;g>=0;g--){const pp=Math.max(0,ph-g*.06),q=tri(pp),x=mix(1250,300,q),y=mix(1390,1210,q),h=560*KI.ksS(y),dir=Math.floor(pp)%2?1:-1
    c.save();c.globalAlpha=g?.22:1;guy(c,x,y,h,t,{pose:'run',face:'proud',flip:dir<0},THOMAS.t1);if(dir<0)bag(c,x-h*.2,y-h*.42,.75*h/560,t,.2*sin(t*20));c.restore()}
  }else{
   const x=1150,y=1390,h=560
   guy(c,x,y,h,t,{pose:tr<.15?'idle':'panic',face:'shocked'},THOMAS.t1);tornBag(c,x-h*.2,y-h*.42,.8,t,clamp(tr/.1))
   // bottles spill out and roll over the clean floor
   for(let i=0;i<7;i++){const q=clamp((tr-i*.03)/.5),bx=x-h*.2+(i-3)*12,by=y-h*.42+200*.8,ex=bx+(i-3)*150+(i%2?60:-40),ey=1340+(i%3)*16
    const px=mix(bx,ex,E(q)),py=q<.5?mix(by,ey,(q/.5)**2):ey-Math.abs(sin((q-.5)*PI*3))*30*(1-q),rot=q*(i%2?6:-6)
    bottle(c,px+(q>=1?(i-3)*20*clamp((tr-.5)/1)*1:0),py,130,rot+(q>=1?(i-3)*.6*clamp(tr-.5):0),i%2?'#3f8a4a':'#7a4a1e')}}
 },{post:()=>{}})
 c.restore()
 // counter (screen space)
 const tc=(t-B.trag+.1)/(rip-B.trag+.1-.05),n=t>=rip-.05?15:Math.max(1,Math.min(15,Math.round(1+14*clamp(tc)**1.6)))
 let pop=9;for(const [a,b] of [[1,0],[7,0],[15,0]])if(n===a)pop=0
 const lastChange=B.trag-.1+((n-1)/14)**(1/1.6)*(rip-B.trag+.05)
 sackCounter(c,t,n,n>=15&&t>=rip-.05?t-(rip-.05):t-lastChange,tr>0&&tr<.6?1:0)
 flashA(c,tr/.35,.55)})
// 5 · 144.8 the window: he pulls the sash open, curtains blow in, fresh-air lines, birds pass the moon
const WN=KI.WINDOWK
add(B.fen-.08,B.zum-.08,(c,t,u)=>{const k=CLEAN(t),op=E((t-B.auf+.15)/.45)
 kcam(c,t,k,'night',[1.5,1930,800],[1.6,1960,790],u,'evening',()=>{
  // birds outside (clipped to the window)
  c.save();c.beginPath();c.rect(WN.x0,WN.y0,WN.x1-WN.x0,WN.y1-WN.y0);c.clip();for(let i=0;i<3;i++)bird(c,mix(1800,2400,((t-B.fen)*.35+i*.18)%1),520+i*40+10*sin(t*3+i),.9-i*.15,t+i);c.restore()
  // open sash (right half swings into the room)
  const hx=WN.x1,w=(WN.x1-WN.x0)/2,ww=w*(1-op*.82),gx=hx-w
  c.save();c.beginPath();c.moveTo(hx,WN.y0);c.lineTo(hx-ww,WN.y0-op*40);c.lineTo(hx-ww,WN.y1+op*40);c.lineTo(hx,WN.y1);c.closePath();c.fillStyle='rgba(190,220,255,'+(.35-.2*op)+')';c.fill();c.lineWidth=14;c.strokeStyle='#fbf6ec';c.stroke();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.restore()
  if(op<.05)L(c,'#ffffff88',6,gx+40,WN.y0+60,gx+120,WN.y0+160)
  curtainFlap(c,WN.x0-20,WN.y0-30,WN.y1+50,t,op,-1);curtainFlap(c,WN.x1+20,WN.y0-30,WN.y1+50,t,op,1)
  wind(c,2150,620,t,op,700)
  const x=1830,y=1400;guy(c,x,y,560,t,{pose:op<.1?'point':'idle',face:op>.5?'smile':'curious',flip:op<.1},THOMAS.t1)})})
// 6 · 146.4 «Zum ersten Mal riecht es hier nach frischer Luft» — the clean kitchen at night, wide; air flows through, Wurst sniffs the air
add(B.zum-.08,B.schrank-.15,(c,t,u)=>{
 kcam(c,t,1,'night',[.84,1400,770],[.96,1340,800],u,'evening',()=>{
  c.save();c.beginPath();c.rect(WN.x0,WN.y0,WN.x1-WN.x0,WN.y1-WN.y0);c.clip();for(let i=0;i<3;i++)bird(c,mix(1850,2350,((t-B.zum)*.3+i*.3)%1),500+i*50,.8,t+i);c.restore()
  const hx=WN.x1,w=(WN.x1-WN.x0)/2;c.save();c.beginPath();c.moveTo(hx,WN.y0);c.lineTo(hx-w*.18,WN.y0-40);c.lineTo(hx-w*.18,WN.y1+40);c.lineTo(hx,WN.y1);c.closePath();c.lineWidth=14;c.strokeStyle='#fbf6ec';c.stroke();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.restore()
  curtainFlap(c,WN.x0-20,WN.y0-30,WN.y1+50,t,.8+.2*sin(t*2),-1);curtainFlap(c,WN.x1+20,WN.y0-30,WN.y1+50,t,.8+.2*sin(t*2+1),1)
  wind(c,2000,800,t,1,1500);wind(c,1900,1080,t+.4,.7,1300)
  const br=1+.02*sin((t-B.zum)*2.4);c.save();c.translate(1650,1390);c.scale(br,br);c.translate(-1650,-1390);guy(c,1650,1390,560,t,{pose:'idle',face:'smile'},THOMAS.t1);c.restore()
  const wy=1385;wu(c,1150,wy,WH(wy),t,{face:'listening',flip:false,tilt:-.12+.05*sin(t*8)});sniff(c,1150+WH(wy)*.62,wy-WH(wy)*.72,1,t)})})
// ================================================================= CUPBOARD + COOKING
// 7 · 149.2 insert: the cupboard opens — nearly empty: Nudeln, 2 Eier, ein bisschen Käse
add(B.schrank-.15,B.daraus-.08,(c,t,u)=>{
 const v=view2(c,KI.kitchenKind('clean','night'),1.3,800,700,10);lookBg(c,'evening');NIGHT(c,.3)
 c.save();c.fillStyle='rgba(10,6,20,.35)';c.fillRect(0,0,1920,1080);c.restore()
 const z=1+.05*E(u);c.save();c.translate(960,580);c.scale(z,z);c.translate(-960,-580)
 const X0=560,X1=1360,Y0=230,Y1=960,op=E((t-B.schrank+.05)/.35)
 R(c,X0-30,Y0-30,X1-X0+60,Y1-Y0+60,'#a0663a',8,10);R(c,X0,Y0,X1-X0,Y1-Y0,'#3a2418',6,4)
 light(c,960,420,520,'#ffe6b0',.35*op)
 for(const y of [500,740])R(c,X0,y,X1-X0,22,'#c08a4e',5,3)
 // cobweb + dust (it's almost empty)
 c.save();c.globalAlpha=.6;L(c,'#d8d8e0',2,X1-6,Y0+6,X1-120,Y0+6);L(c,'#d8d8e0',2,X1-6,Y0+6,X1-6,Y0+120);L(c,'#d8d8e0',2,X1-6,Y0+6,X1-90,Y0+90);for(const r of [40,75,105])c.beginPath(),c.arc(X1-6,Y0+6,r,PI/2,PI),c.lineWidth=2,c.strokeStyle='#d8d8e0',c.stroke();c.restore()
 const pp=(tt)=>{const a=clamp((t-tt)/.25);return a<=0?0:E(a)*(1+.25*sin(a*PI))}
 // noodles pack (top shelf)
 let s=pp(B.nud-.05);if(s>0){c.save();c.translate(800,500);c.scale(s,s);R(c,-90,-200,180,200,'#ffcf3f',6,10);R(c,-70,-150,140,70,'#fff8e6',4,8);for(let k=0;k<6;k++)L(c,'#e0a83a',6,-55+k*22,-140,-50+k*22,-90);TX(c,'PASTA',0,-40,34,'#e5302a',INK);c.restore()}
 // two eggs (middle shelf)
 s=pp(B.eier-.25);if(s>0){c.save();c.translate(1100,740);c.scale(s,s);for(const dx of [-50,50]){O(c,dx,-58,44,58,'#fbf4e6',6);O(c,dx-14,-80,10,16,'#ffffff',0)}c.restore()}
 // a bit of cheese (middle shelf, left)
 s=pp(B.kaese-.1);if(s>0){c.save();c.translate(760,740);c.scale(s,s);c.beginPath();c.moveTo(-90,0);c.lineTo(90,0);c.lineTo(90,-60);c.lineTo(-90,-24);c.closePath();c.fillStyle='#ffd34a';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.beginPath();c.moveTo(-90,-24);c.lineTo(90,-60);c.lineTo(70,-84);c.closePath();c.fillStyle='#ffe27a';c.fill();c.stroke();for(const [x,y,r] of [[-30,-20,10],[30,-30,8],[60,-12,6]])O(c,x,y,r,r,'#e0a830',3);c.restore()}
 // bottom shelf: empty, a single crumb
 O(c,1180,930,8,5,'#c8b890',2)
 // doors swinging open
 for(const sd of [-1,1]){const hx=sd<0?X0:X1,w=400*(1-op*.86);c.beginPath();c.moveTo(hx,Y0-20);c.lineTo(hx-sd*w,Y0-20-op*50);c.lineTo(hx-sd*w,Y1+20+op*50);c.lineTo(hx,Y1+20);c.closePath();c.fillStyle=op>.5?'#7a4a2a':'#a0663a';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke()
  O(c,hx-sd*w*.85,(Y0+Y1)/2,10,10,'#e0b55a',4)}
 c.restore()
 // labels under the items (screen space, outside the HUD corner)
 const lab=(s2,x,y,tt)=>{const a=clamp((t-tt)/.2);if(a<=0)return;c.save();c.globalAlpha=a;c.font='900 48px '+F;const w=c.measureText(s2).width+50;R(c,x-w/2,y-34,w,68,'#e5302a',6,34);TX(c,s2,x,y+2,48,'#fff',0);c.restore()}
 lab('NUDELN',800,180+8,B.nud);lab('2 EIER',1110,1010,B.eier);lab('KÄSE',760,1010,B.kaese)
 vignette(c,.45)})
// 8 · 152.8 the stove: pan with noodles + eggs, steam → the nice plate is ready
add(B.daraus-.08,B.bringst-.1,(c,t,u)=>{
 kcam(c,t,1,'night',[1.28,1180,880],[1.4,1080,900],u,'evening',()=>{
  guy(c,KI.COOK[0]+170,1385,560,t,{pose:1?'point':'idle',face:t>B.abend+.3?'grin':'proud',flip:true},THOMAS.t1)
  pan(c,KI.STOVE[0]-60,KI.STOVE[1]-8,.9,t);steam(c,KI.STOVE[0]-70,KI.STOVE[1]-40,150,t,1)
  const a=clamp((t-B.abend-.1)/.25);if(a>0){c.save();c.translate(820,KI.STOVE[1]+4);c.scale(E(a)*(1+.2*sin(a*PI)),E(a)*(1+.2*sin(a*PI)));plate(c,0,0,1.2,t);c.restore();steam(c,820,KI.STOVE[1]-30,90,t,.7);sparkle(c,820,KI.STOVE[1]-60,90,(t-B.abend-.1)/.7)}},
  {lights:()=>light(c,KI.STOVE[0]-60,KI.STOVE[1]-10,220,'#ffb050',.35+.1*sin(t*13))})})
// ================================================================= BEDROOM
// 9 · 154.7 bedroom at night, wide: Thomas carries the plate in — Lena is already asleep
add(B.bringst-.1,B.aber-.1,(c,t,u)=>{const N=BR.bedroomKind('night')
 cam(c,N,[.84,1250,790],[.98,1200,830],u,'evening',()=>{
  BR.inBed(c,BR.BED_HEAD2[0],LENA.home,t,{face:'smile'},0)
  const p=E((t-B.bringst+.1)/1.4),y=mix(BR.DOORB.stand[1],1380,p),x=mix(BR.DOORB.stand[0],700,p),h=560*BR.bdS(y)
  guy(c,x,y,h,t,{pose:p<1?'walk':'idle',face:'smile'},THOMAS.t1);heldPlate(c,x,y,h,t,1);steam(c,x+h*.16,y-h*.47,60*h/560,t,.6)
  wu(c,2250,1400,157,t,{face:'sleepy',flip:true})},{post:()=>{NIGHT(c,.25);vignette(c,.5)}})
 const v=view2;void v})
// 10 · 156.5 closer: she sleeps (Zzz), his smile fades
add(B.aber-.1,B.also-.1,(c,t,u)=>{const N=BR.bedroomKind('night')
 cam(c,N,[1.55,1420,920],[1.7,1450,930],u,'evening',()=>{
  BR.inBed(c,BR.BED_HEAD2[0],LENA.home,t,{face:'smile'},0);zzz(c,BR.BED_HEAD2[0]+60,BR.BED_HEAD2[1]-90,t)
  const x=1000,y=1400;guy(c,x,y,560,t,{pose:'idle',face:t>B.schlaeft+.1?'worried':'smile'},THOMAS.t1);heldPlate(c,x,y,560,t,1)},
  {post:(v)=>{NIGHT(c,.25);v.mid(()=>BR.bedroomLights(c,.8,t));vignette(c,.55)}})})
// ================================================================= THE EMPTY FRIDGE CORNER
// 11 · 158.1 kitchen, night: he comes back with the plate, heads for the fridge corner
add(B.also-.1,B.aber2-.1,(c,t,u)=>{
 kcam(c,t,1,'night',[.86,1170,790],[1.0,1000,820],u,'evening',()=>{
  const p=E((t-B.also)/1.8),y=mix(1130,1380,p),x=mix(180,950,p),h=560*KI.ksS(y)
  guy(c,x,y,h,t,{pose:p<1?'walk':'idle',face:'neutral',flip:false},THOMAS.t1);heldPlate(c,x,y,h,t,1)
  const wy=1330;wu(c,mix(1500,1300,clamp((t-B.also)/2)),wy,WH(wy),t,{face:'listening',flip:true,pose:t<B.also+1.5?'walk':'idle'})})})
// 12 · 160.4 «Aber da, wo der Kühlschrank sein sollte…» — he turns to the corner; slow pan onto the empty corner
add(B.aber2-.1,B.leere-.25,(c,t,u)=>{
 kcam(c,t,1,'night',[1.05,1000,830],[1.35,760,860],u,'evening',()=>{
  const x=950,y=1380;guy(c,x,y,560,t,{pose:t>B.aber2+1.5?'point':'idle',face:t>B.aber2+1.2?'surprised':'curious',flip:true},THOMAS.t1);heldPlate(c,x,y,560,t,-1)
  const wy=1300;wu(c,1250,wy,WH(wy),t,{face:'listening',flip:true})},{lights:()=>light(c,KI.FRIDGE.cx,800,420,'#e8f0ff',.15)})})
// 13 · 163.4 the empty corner: ghost rectangle, dangling plug (push-in) → 165.0 the scratches on the floor, Wurst sniffs them
add(B.leere-.25,B.kratzer-.15,(c,t,u)=>{
 kcam(c,t,1,'night',[1.5,700,820],[1.6,680,840],u,'evening',()=>{
  const x=1030,y=1400;guy(c,x,y,560,t,{pose:'point',face:'shocked',flip:true},THOMAS.t1);heldPlate(c,x,y,560,t,-1)},{lights:()=>light(c,KI.FRIDGE.cx,760,380,'#e8f0ff',.22)})
 kwI(c,t,B.leere,B.kratzer-.2,'LEER',720,330,130,'#ffffff','#cfe0ff')})
add(B.kratzer-.15,B.wo-.1,(c,t,u)=>{
 kcam(c,t,1,'night',[2.2,560,1120],[2.4,600,1140],u,'evening',()=>{
  const p=E((t-B.kratzer+.1)/.9),wy=1250,wx=mix(980,680,p),h=WH(wy)
  wu(c,wx,wy,h,t,{pose:p<1?'walk':'idle',face:'listening',flip:true,tilt:p<1?0:.18+.06*sin(t*10)})
  if(p>=1)sniff(c,wx-h*.62,wy-h*.25,1.2,t,-1)},{lights:()=>light(c,KI.FRIDGE.cx,1180,300,'#e8f0ff',.2)})})
// 14 · 166.9 HIT «Wo ist… der Kühlschrank?» — close-up on Thomas, zoom + shake, flash, big KÜHLSCHRANK?, Wurst sniffs the corner
add(B.wo-.1,B.stellst-.1,(c,t,u)=>{const hit=t-B.kuehl2,sh=hit>0&&hit<.45?shake(t,16*(1-hit/.45)):[0,0]
 c.save();c.translate(sh[0],sh[1])
 const zz=hit>0?mix(2.15,2.35,E(hit/.25)):mix(1.9,2.05,E(u*2))
 kcam(c,t,1,'night',[zz,820,880],[zz,820,880],0,'evening',()=>{
  const wy=1150;wu(c,560,wy,WH(wy),t,{face:'listening',flip:true,tilt:.15+.06*sin(t*10)});sniff(c,560-WH(wy)*.62,wy-WH(wy)*.25,1,t,-1)
  guy(c,860,1360,560,t,{pose:hit>0?'panic':'idle',face:'shocked',flip:true},THOMAS.t1)},{lights:()=>light(c,KI.FRIDGE.cx,760,380,'#e8f0ff',.22),vig:.7})
 c.restore()
 flashA(c,hit/.4,.6)
 kwI(c,t,B.kuehl2,B.stellst-.1,'KÜHLSCHRANK?',960,990,130,'#ffffff','#ff9a8a')})
// ================================================================= PLATE + NOTE, HE LEAVES AT DAWN
// 15 · 169.0 at the table: he puts the plate down and starts writing
add(B.stellst-.1,B.zettel-.25,(c,t,u)=>{
 kcam(c,t,1,'night',[1.2,1760,900],[1.3,1820,920],u,'evening',()=>{
  const x=1760,y=1360,h=560*KI.ksS(y),pd=clamp((t-B.tisch)/.35)
  if(pd<1){guy(c,x,y,h,t,{pose:'idle',face:'neutral'},THOMAS.t1);const px=mix(x+h*.16,2010,E(pd)),py=mix(y-h*.43,KI.TABLE.top+12,E(pd));plate(c,px,py,h/560*.95,t)}
  else{plate(c,2010,KI.TABLE.top+12,h/560*.95,t);guy(c,x,y,h,t,{pose:1?'point':'idle',face:'think'},THOMAS.t1);if(t>B.schreib)tableNote(c,2150,KI.TABLE.top+18,1)}
  steam(c,2010,KI.TABLE.top-10,60,t,.5)
  const wy=1400;wu(c,2380,wy,WH(wy),t,{face:'sleepy',flip:true})})})
// 16 · 171.0 insert: the note, written in sync with the VO, big and readable
add(B.zettel-.25,B.tischE-.15,(c,t,u)=>{
 view2(c,KI.kitchenKind('clean','night'),1.6,1970,1000,12);lookBg(c,'evening');NIGHT(c,.3);c.save();c.fillStyle='rgba(10,6,20,.3)';c.fillRect(0,0,1920,1080);c.restore()
 const p=t<B.bin?clamp((t-B.zettel+.2)/(B.bin+.5-B.zettel+.2))*.33:t<B.essen-.1?mix(.25,.34,clamp((t-B.bin)/.5)):.34+.66*clamp((t-B.essen+.1)/(B.tischE-B.essen))
 const z=1+.04*u;c.save();c.translate(1000,560);c.scale(z,z);noteCard(c,0,0,1.15,-.03,p,t);c.restore();vignette(c,.45)})
// 17 · 174.5 he leaves at dawn: wide kitchen, the sky turns violet → orange, plate + note wait on the table
add(B.tischE-.15,B.morgen-.12,(c,t,u)=>{
 kcam(c,t,1,'evening',[.84,1250,770],[.9,1150,790],u,'evening',()=>{
  plate(c,2010,KI.TABLE.top+12,.83,t);tableNote(c,2150,KI.TABLE.top+18,1)
  const p=E((t-B.tischE+.15)/.8),y=mix(1260,1130,p),x=mix(600,175,p),h=560*KI.ksS(y)
  guy(c,x,y,h,t,{pose:'walk',face:'neutral',flip:true},THOMAS.t1)
  const wy=1400;wu(c,2380,wy,WH(wy),t,{face:'sleepy',flip:true})},{lights:()=>cone(c,2080,600,1400,380,'#ffb070',.18)})})
// ================================================================= MORNING: LENA
// 18 · 175.15 MORNING, wide: Lena comes in, walks in, freezes «wie angewurzelt»; Wurst eats at her full bowl
const LX=520,LY=1260
add(B.morgen-.12,B.was-.1,(c,t,u)=>{const fr=t>B.bleibt,ang=t-B.angew,bump=ang>0&&ang<.3?sin(ang/.3*PI)*.04:0
 kcam(c,t,1,'day',[.82,1300,760],[.98+bump,1030,800],u,'fresh',()=>{
  c.save();c.globalAlpha=.9;cone(c,2080,520,1420,520,'#fff2c0',.28);c.restore()
  plate(c,2010,KI.TABLE.top+12,.83,t);tableNote(c,2150,KI.TABLE.top+18,1)
  const p=E((t-B.morgen)/1.6),y=mix(1120,LY,p),x=mix(175,LX,p),h=560*KI.ksS(y)
  guy(c,x,y,h,t,{pose:p<1&&!fr?'walk':'idle',face:fr?(ang>0?'shocked':'surprised'):'neutral'},LENA.home)
  const B2=KI.BOWL,wy=B2[1]+40;wu(c,B2[0]+90,wy,WH(wy),t,{face:'happy',flip:true,tilt:-.4+.06*sin(t*30)})
  for(let i=0;i<5;i++)sparkle(c,800+i*230,820-((i*53)%80),40,((t*.8+i*.23)%1))},{lights:()=>{},vig:.25})
 kwI(c,t,B.morgen,B.morgen+1.7,'AM MORGEN',1250,250,96,'#ffffff','#ffe9a0')})
// 19 · 179.5 close-up: Lena, surprised «Was ist hier passiert?»
const lh=560*KI.ksS(LY)
add(B.was-.1,B.er-.12,(c,t,u)=>{
 kcam(c,t,1,'day',[2.1,LX+20,LY-lh*.82],[2.3,LX+10,LY-lh*.84],u,'fresh',()=>{
  guy(c,LX,LY,lh,t,{pose:'idle',face:t<B.was+.9?'surprised':'shocked'},LENA.home)},{vig:.35})})
// 20 · 181.6 medium: she looks around «Er hat aufgeräumt?»
add(B.er-.12,B.schaut-.1,(c,t,u)=>{
 kcam(c,t,1,'day',[1.35,900,830],[1.45,860,840],u,'fresh',()=>{
  for(let i=0;i<6;i++)sparkle(c,820+i*170,860-((i*41)%90),40,((t*.9+i*.21)%1))
  guy(c,LX,LY,lh,t,{pose:'idle',face:'curious',flip:Math.floor((t-B.er)*1.4)%2===1},LENA.home)
  const B2=KI.BOWL,wy=B2[1]+40;wu(c,B2[0]+90,wy,WH(wy),t,{face:'happy',flip:true,tilt:-.4+.06*sin(t*30)})},{vig:.3})})
// 21 · 183.5 insert 1: the clean kitchen (pan along the shiny worktop)
add(B.schaut-.1,B.teller-.8,(c,t,u)=>{
 kcam(c,t,1,'day',[1.5,1000,800],[1.55,1550,800],u,'fresh',()=>{
  for(let i=0;i<8;i++)sparkle(c,800+i*130,800-((i*47)%120),45,((t*1.1+i*.19)%1))},{lin:1,vig:.3})})
// 22 · 185.1 insert 2: the plate — she bends down, sniffs, slowly slurps ONE noodle
const TL=[1870,1300]
const tlh=560*KI.ksS(TL[1])
add(B.teller-.8,B.zettel2-.15,(c,t,u)=>{const k=t-(B.teller-.8)
 kcam(c,t,1,'day',[2.0,1900,TL[1]-tlh*.62],[2.15,1910,TL[1]-tlh*.6],u,'fresh',()=>{
  const x=TL[0],y=TL[1],h=tlh,lean=E(k/.4)*.12
  plate(c,2010,KI.TABLE.top+12,.83,t)
  guy(c,x,y,h,t,{pose:'idle',face:k<.9?'curious':'neutral',tilt:lean},LENA.home)
  const nx=x-h*.01,ny=y-h*.79                                     // mouth area
  if(k<.9)sniff(c,x+h*.17,ny-10,1,t,1)
  else{const q=clamp((k-.9)/.7),ex=mix(2010,nx,E(q)),ey=mix(KI.TABLE.top,ny,E(q))
   c.save();c.lineCap='round';c.beginPath();c.moveTo(2000,KI.TABLE.top+4);c.bezierCurveTo(mix(2000,ex,.3),KI.TABLE.top-30,ex+20,mix(KI.TABLE.top,ey,.6),ex,ey);c.lineWidth=8;c.strokeStyle='#c99a2a';c.globalAlpha=1-clamp((q-.92)/.08);c.stroke();c.lineWidth=5;c.strokeStyle='#f6d36a';c.stroke();c.restore()}},{vig:.35})})
// 23 · 187.0 insert 3: the note on the table (readable)
add(B.zettel2-.15,B.nein-.32,(c,t,u)=>{
 view2(c,KI.kitchenKind('clean','day'),1.6,1970,1000,12);lookBg(c,'fresh');c.save();c.fillStyle='rgba(30,20,10,.15)';c.fillRect(0,0,1920,1080);c.restore()
 const z=1.02+.05*u;c.save();c.translate(980,560);c.scale(z,z);noteCard(c,0,0,1.1,.03,1.1,t,0);c.restore();vignette(c,.4)})
// 24 · 187.9 back on Lena: she chews… stops. pause. «Nein.» «Irgendwas stimmt nicht.»
add(B.nein-.32,B.best-.1,(c,t,u)=>{
 kcam(c,t,1,'day',[1.75,1880,TL[1]-tlh*.66],[1.95,1860,TL[1]-tlh*.7],u,'fresh',()=>{
  plate(c,2010,KI.TABLE.top+12,.83,t)
  const chew=t<B.nein-.05
  guy(c,TL[0],TL[1],tlh,t,{pose:'idle',face:chew?(1?'talk':'neutral'):t<B.irg?'annoyed':'think'},LENA.home)
  },{vig:.35})})
// 25 · 190.7 close, suspicious: «Bestimmt will er wieder Geld.» → WIEDER GELD?
add(B.best-.1,B.t1,(c,t,u)=>{
 kcam(c,t,1,'day',[2.2,TL[0]+20,TL[1]-tlh*.8],[2.45,TL[0]+10,TL[1]-tlh*.82],u,'fresh',()=>{
  guy(c,TL[0],TL[1],tlh,t,{pose:'idle',face:t<B.geld?'sly':'annoyed'},LENA.home)},{vig:.45,lin:1})
 kwI(c,t,B.geld-.05,B.t1+.3,'WIEDER GELD?',960,900,130,'#ffffff','#ff9a8a')})
// ---------------------------------------------------------------- draw
export const SHOTLIST=S.map(s=>[+s.t0.toFixed(2),+s.t1.toFixed(2)])
export const BEATS=B
export function draw(c,t){let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.save();s.draw(c,t,u);c.restore()
 if(i&&t<s.t0+.1){c.save();c.globalAlpha=.22*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
export const part={t0:138.7,t1:192.6,draw}
