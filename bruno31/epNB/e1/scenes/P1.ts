// epNB/e1 · P1 (0 → 61.7 s): HOOK morning hallway (suitcase «FÜR IMMER», lock click, Lena in the open door «Ich gehe. Für immer.»,
// Thomas helpless) → Haus 12 at night, push-in to the flat window (light off «eingeschlafen», on «aufgewacht») → neighbours turn
// away + curtains close «ALLE HASSEN DICH» → white FLASH + static «DIE NACHT DAVOR» → night living room: Thomas on a stranger's
// sofa under a strange blanket, eyes open, bottles + ashtray smoke → Lena storms in, close-up shout → Thomas backs off, steps on an
// EMPTY BOTTLE, it rolls over the whole floor, Wurst chases it → «keine Ahnung» ?/? → Lena goes, «Hast du… Hunger?» → she stops,
// «Morgen fahre ich zu meiner Mutter» (points at her suitcase) → bedroom door SLAM (dust from the ceiling, shake) → growl under the
// table: glowing eyes, Wurst comes out, bares her teeth (close) → «−100 %» hit → promise plate «AM ENDE: DIE WAHRHEIT ÜBER THOMAS»
// over a slow push-in on Thomas at the dark window. HUD is global (top-left kept free). Times follow the VO via T.w.
import {DOG} from '../../doggate'
import {wurst} from '../../../core/actors'
import {shadow} from '../../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {flash,shake} from '../../../epMIL/hud'
import {bottle,dust,speed} from '../../../epMIL/props'
import {THOMAS,LENA,person} from '../../chars'
import * as LV from '../../loc/flatNB_living'
import * as DO from '../../loc/doorNB'
import * as FA from '../../loc/houseFacadeNB'
import {kwI,guy,sideP,suitcase,vignette,tint} from '../../t1/nb1kit'
const INK='#211424',F='Montserrat, sans-serif',E=(u)=>smooth(clamp(u))
const W=(s,a,n=1)=>T.w(s,a,n)
// ---------------------------------------------------------------- beats (final seconds)
const B={
 koffer:W('Koffer',0), frau:W('eine',1.5), ich:W('Ich',3), fuer:W('Für',4), gestern:W('gestern',5),
 einge:W('eingeschlafen',7), fremd:W('fremden',9), auf:W('aufgewacht',10), leben2:W('in',11.2), alle:W('alle',12.5),
 nacht:W('Die',14), augen:W('Augen',15), decke:W('Decke',16.8), sofa:W('fremdes',17.5), riecht:W('es',19), rauch:W('Rauch',20.5),
 dann:W('dann',21.5), schreit:W('schreit',21.8), kann:W('Ich',23.5), halte:W('halte',25), aus:W('aus',26),
 ahnung:W('Du',27), wer1:W('wer',28), wer2:W('wer',29.8), dreht:W('dreht',31), geht:W('geht',32),
 fragst:W('fragst',33.5), hunger:W('hast',35.3), bleibt:W('Sie',37.3), ja:W('Ja',38.5), morgen:W('Morgen',41), dort:W('Dort',42.8),
 tuer:W('Tür',44.5), unter:W('Unter',46), knurrt:W('knurrt',46.5), dackel:W('Ein',48), wurstW:W('Wurst',49), fletscht:W('fletscht',50.3),
 schlimm:W('schlimmste',51.5), vertr:W('Vertrauen',53.5), hundert:W('100',54.8), und:W('Und',56.5), ende:W('Ende',57), warum:W('warum',59.5),
 t1:61.7}
// ---------------------------------------------------------------- helpers
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const TX=(c,s,x,y,n,f,k:any=INK)=>{c.save();c.font='900 '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.18;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y);c.restore()}
type Cam=[number,number,number]
// camera a→b (eased by u), look L; mid draws in layer-1 coords; post(v) = light passes after the grade
function cam(c,kind,a:Cam,b:Cam,u,L,mid,post?,pre?){const k=E(u),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k));lookBg(c,L);pre&&pre(v);v.mid(()=>mid(v));v.front();lookChars(c,L);post&&post(v);return v}
const NIGHT=(c)=>tint(c,'#5a64a0',.28)
const S:any[]=[];const add=(t0,t1,draw)=>S.push({t0,t1,draw:(c,t,u)=>{(globalThis as any).__SHOT=[t0,t1];return draw(c,t,u)}})
const hS=(y)=>560*LV.lvS(y)                                   // human height at depth y (living room)
const wS=(y)=>.27*hS(y)                                       // Wurst ≈ knee-high

// ---------------------------------------------------------------- props (episode-only)
// luggage tag on a string hanging from the suitcase handle (layer coords), sw = swing angle
function tag(c,x,y,s,sw){c.save();c.translate(x,y);c.rotate(sw);c.scale(s,s);c.lineCap='round'
 c.beginPath();c.moveTo(0,0);c.lineTo(0,46);c.lineWidth=4;c.strokeStyle=INK;c.stroke();c.translate(0,46);c.rotate(-.08)
 c.beginPath();c.moveTo(-58,8);c.lineTo(-40,-8);c.lineTo(58,-8);c.lineTo(58,74);c.lineTo(-40,74);c.lineTo(-58,58);c.closePath();c.fillStyle='#fff6dc';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
 O(c,-40,4,6,6,'#d8c8a0',3);TX(c,'FÜR',8,18,26,'#c4001a',0);TX(c,'IMMER',8,50,26,'#c4001a',0);c.restore()}
// suitcase lock (latch) on the suitcase front: k 0 open (flap up) → 1 snapped shut; spark lines on the snap
function latch(c,x,y,s,k,u){c.save();c.translate(x,y);c.scale(s,s);R(c,-22,-10,44,22,'#c9ccd6',5,5)
 c.save();c.translate(0,-10);c.rotate(-(1-k)*1.1);R(c,-16,-4,32,26,'#9aa3ad',5,4);c.restore()
 if(u>0&&u<1){c.globalAlpha=1-u;c.strokeStyle='#ffe07a';c.lineWidth=6;c.lineCap='round';for(let i=0;i<6;i++){const a=i/6*2*PI,d=34+u*40;c.beginPath();c.moveTo(cos(a)*d,sin(a)*d);c.lineTo(cos(a)*(d+22),sin(a)*(d+22));c.stroke()}}c.restore()}
// low coffee table with a hanging tablecloth (living room, layer coords): front at y CT.y; draw people behind it first
const CT={x0:1250,x1:1750,top:1085,hem:1150,y:1210}
function coffeeTable(c,t,bottles=1){c.save();c.lineJoin='round'
 c.save();c.globalAlpha=.35;O(c,(CT.x0+CT.x1)/2,CT.y,300,22,'#1a0a14',0);c.restore()
 for(const x of [CT.x0+30,CT.x1-30]){R(c,x-9,CT.hem-10,18,CT.y-CT.hem+6,'#5a361e',4)}
 // dark gap under the cloth
 c.save();c.globalAlpha=.75;R(c,CT.x0+40,CT.hem,CT.x1-CT.x0-80,CT.y-CT.hem-6,'#120a14',0);c.restore()
 // top + cloth (wine red with a pale check, hem wavy)
 c.beginPath();c.moveTo(CT.x0-10,CT.top);c.lineTo(CT.x1+10,CT.top);c.lineTo(CT.x1+24,CT.hem);for(let k=0;k<=10;k++)c.lineTo(CT.x1+24-(CT.x1-CT.x0+48)*k/10,CT.hem+(k%2?8:-2));c.closePath()
 c.fillStyle='#8a2a34';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
 c.save();c.clip();c.globalAlpha=.25;c.strokeStyle='#f4e0c0';c.lineWidth=6;for(let x=CT.x0;x<CT.x1+40;x+=44){c.beginPath();c.moveTo(x,CT.top);c.lineTo(x+8,CT.hem+10);c.stroke()}c.beginPath();c.moveTo(CT.x0-20,CT.top+36);c.lineTo(CT.x1+30,CT.top+36);c.stroke();c.restore()
 R(c,CT.x0-14,CT.top-12,CT.x1-CT.x0+28,16,'#6a3a24',5,4)
 // stains + clutter on top: beer bottles, an ashtray with butts, pizza crust
 c.save();c.globalAlpha=.35;O(c,1360,CT.top+40,30,12,'#3a1a10',0);O(c,1620,CT.top+70,40,14,'#3a1a10',0);c.restore()
 if(bottles>0){bottle(c,1300,CT.top-10,90,0,'#7a4a1a');bottle(c,1350,CT.top-8,84,.0,'#3f8a4a');bottle(c,1620,CT.top-10,92,0,'#7a4a1a');bottle(c,1440,CT.top-4,80,-1.45,'#7a4a1a')}
 O(c,1705,CT.top-14,46,13,'#9aa3ad',5);for(const [dx,a] of [[-18,.3],[4,-.4],[20,.2]]){c.save();c.translate(1705+dx,CT.top-24);c.rotate(a);R(c,-12,-4,24,8,'#f4f0ea',3,2);R(c,8,-4,6,8,'#e0a050',0);c.restore()}
 c.restore()}
// cold smoke haze rising from the ashtray (layer coords)
function smoke(c,x,y,s,t,a=1){c.save();for(let k=0;k<9;k++){const u=((t*.22+k/9)%1);c.globalAlpha=a*.32*sin(u*PI);O(c,x+sin(t*1.3+k*1.7)*40*s+u*60*s,y-u*360*s,s*(30+u*110),s*(20+u*70),'#d8dce8',0)}c.restore()}
// green stink wavy lines
function stink(c,x,y,s,t,a=1){if(a<=0)return;c.save();c.lineCap='round';c.strokeStyle='#9ad86a';c.lineWidth=7*s;for(let k=0;k<3;k++){const u=((t*.6+k/3)%1);c.globalAlpha=a*sin(u*PI);c.beginPath();for(let i=0;i<=10;i++){const yy=y-u*140*s-i*10*s;c.lineTo(x+(k-1)*50*s+sin(i*.9+t*5)*12*s,yy)}c.stroke()}c.restore()}
// strange checkered blanket over a lying body from x0 (chest) to x1 (feet) at seat height y
function blanket(c,x0,x1,y,t,wig=0){c.save();c.lineJoin='round';const b=wig*sin(t*14)*6
 c.beginPath();c.moveTo(x0,y-70+b);c.quadraticCurveTo((x0+x1)/2,y-110-b,x1,y-80);c.lineTo(x1+30,y+40);c.lineTo(x0-20,y+46);c.closePath();c.fillStyle='#6a6a4a';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
 c.save();c.clip();c.globalAlpha=.45;c.strokeStyle='#c8a060';c.lineWidth=12;for(let x=x0-40;x<x1+40;x+=60){c.beginPath();c.moveTo(x,y-140);c.lineTo(x-10,y+60);c.stroke()}for(let yy=y-100;yy<y+60;yy+=46){c.beginPath();c.moveTo(x0-40,yy);c.lineTo(x1+40,yy+6);c.stroke()}c.restore()
 c.restore()}
// Thomas lying on the sofa (rotated person; head left), under the blanket
function lyingThomas(c,t,face,wig=0){const h=hS(1175),fx=1735,fy=1012
 c.save();c.translate(fx,fy-h*.02);c.rotate(-PI/2+.04);person(c,0,0,h,t,{pose:'idle',face},THOMAS.t1);c.restore()
 blanket(c,fx-h*.62,fx+10,fy+6,t,wig)}
// bedroom door in the hallway of flatNB_living (covers the mirror corner), open 0..1 (swings into the dark bedroom)
const BD={x0:40,x1:270,top:600,base:1085}
function bedroomDoorBack(c){const D=BD;R(c,D.x0-24,D.top-24,D.x1-D.x0+48,D.base-D.top+24,'#efe4d2',6);c.save();const g=c.createLinearGradient(0,D.top,0,D.base);g.addColorStop(0,'#1a1426');g.addColorStop(1,'#2a1e30');R(c,D.x0,D.top,D.x1-D.x0,D.base-D.top,g,5);c.beginPath();c.rect(D.x0,D.top,D.x1-D.x0,D.base-D.top);c.clip();light(c,D.x0+60,D.top+260,200,'#ffb060',.35);R(c,D.x0+90,D.base-150,220,90,'#2a9d8f',4,8);R(c,D.x0+70,D.base-200,60,120,'#5a3a24',4,4);c.restore()}
function bedroomDoorLeaf(c,open){const D=BD,w=(D.x1-D.x0)*Math.max(.12,cos(clamp(open)*1.35))
 c.save();c.lineJoin='round';R(c,D.x0,D.top,w,D.base-D.top,'#f2ead8',6)
 if(w>80){R(c,D.x0+w*.16,D.top+40,w*.68,180,'',4,6);R(c,D.x0+w*.16,D.top+260,w*.68,180,'',4,6);O(c,D.x0+w-26,D.top+250,11,11,'#e0b55a',4)
  // little heart sign «L + T»
  c.save();c.translate(D.x0+w/2,D.top+130);c.scale(w/(D.x1-D.x0),1);c.beginPath();c.moveTo(0,30);c.bezierCurveTo(-56,-6,-36,-52,0,-26);c.bezierCurveTo(36,-52,56,-6,0,30);c.fillStyle='#e5302a';c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke();TX(c,'L+T',0,-4,22,'#fff',0);c.restore()}
 c.restore()}
// falling ceiling dust + plaster crumbs (layer coords), u 0..1
function ceilingDust(c,x0,x1,y,u){if(u<0||u>1)return;c.save();for(let k=0;k<26;k++){const x=x0+(x1-x0)*((k*.618)%1),d=u*(260+(k%5)*90),a=(1-u)*.85
  c.globalAlpha=a;O(c,x+sin(k*3+u*4)*20,y+d,5+(k%3)*3,5+(k%3)*3,k%2?'#e8dcc8':'#cbbca4',k%4?0:2)}
 for(let k=0;k<5;k++){c.globalAlpha=(1-u)*.5;O(c,x0+(x1-x0)*(k+.5)/5,y+20+u*60,60+u*80,26+u*30,'#e8e0d0',0)}c.restore()}
// '?' above a head (screen coords)
function qmark(c,x,y,t,t0,n=170){if(t<t0)return;const u=t-t0,a=E(u/.15),b=1+.3*Math.exp(-u*7)*sin(u*28);c.save();c.globalAlpha=a;c.translate(x,y-10*sin(t*3));c.rotate(.12*sin(t*2.5));c.scale(b,b)
 c.font='900 italic '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=n*.2;c.strokeStyle=INK;c.strokeText('?',0,0);c.fillStyle='#ffd34a';c.fillText('?',0,0);c.restore()}
// screen static (white noise) a 0..1
function staticNoise(c,t,a){if(a<=0)return;c.save();let s=Math.floor(t*30)*7919+13;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647}
 c.globalAlpha=a*.85;c.fillStyle='#d8d8de';c.fillRect(0,0,1920,1080);for(let i=0;i<2600;i++){const g=Math.floor(rnd()*255);c.fillStyle='rgb('+g+','+g+','+g+')';c.fillRect(rnd()*1920,rnd()*1080,6+rnd()*18,3+rnd()*5)}
 c.globalAlpha=a*.4;for(let y=0;y<1080;y+=6){c.fillStyle=(y/6)%2?'#000':'#fff';c.fillRect(0,y,1920,2)}c.restore()}
// eyelids opening (screen), u 0..1 (0 = closed)
function eyelids(c,u){if(u>=1)return;const k=E(u),hgt=540*(1-k);c.save();c.fillStyle='#05030a';c.beginPath();c.moveTo(0,0);c.lineTo(1920,0);c.lineTo(1920,hgt);c.quadraticCurveTo(960,hgt+260*(1-k)+40*k,0,hgt);c.closePath();c.fill()
 c.beginPath();c.moveTo(0,1080);c.lineTo(1920,1080);c.lineTo(1920,1080-hgt);c.quadraticCurveTo(960,1080-hgt-260*(1-k)-40*k,0,1080-hgt);c.closePath();c.fill();c.restore()}
// promise plate (screen): red pill «AM ENDE:» + big two-tone line
function promise(c,t,t0,t1){if(t<t0||t>t1)return;const u=t-t0,a=E(u/.25)*(1-E((t-t1+.3)/.3)),y=905+(1-E(u/.35))*60
 c.save();c.globalAlpha=a;c.translate(960,y);c.rotate(-.015)
 c.font='900 italic 92px '+F;const s='DIE WAHRHEIT ÜBER THOMAS',w=Math.min(1700,c.measureText(s).width+120)
 R(c,-w/2,-70,w,140,'rgba(14,8,22,.82)',8,30);R(c,-w/2+40,-128,330,74,'#e5302a',7,22);TX(c,'AM ENDE:',-w/2+205,-90,46,'#fff',0)
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';const b=1+.05*Math.exp(-u*5)*sin(u*20);c.scale(b,b);c.lineWidth=16;c.strokeStyle=INK;c.strokeText(s,0,4,w-60)
 const g=c.createLinearGradient(0,-40,0,40);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#ffd34a');c.fillStyle=g;c.fillText(s,0,4,w-60);c.restore()}
// growl ripples next to Wurst's head (screen or layer coords)
function growl(c,x,y,s,t,a=1){if(a<=0)return;c.save();c.lineCap='round';c.strokeStyle='#ff5a50';c.lineWidth=6*s;for(let k=0;k<3;k++){const u=((t*2.2+k/3)%1);c.globalAlpha=a*(1-u);c.beginPath();c.arc(x,y,(18+u*50)*s,-.7,.7);c.stroke()}c.restore()}

// ================================================================ 1 · HOOK (morning, doorNB)
const LX=1300,LY=1295,LH=600,SCX=1455,SCY=1300,SCS=LH*.36/300
function hookSet(c,t,thomas=true,lface='annoyed',tface='surprised',tpose='idle'){
 const cl=clamp((t-.3)/.12),snap=(t-.42)/.4
 guy(c,LX,LY,LH,t,{pose:'idle',face:lface},LENA.home)
 suitcase(c,SCX,SCY,SCS);latch(c,SCX,SCY-SCS*205,SCS*1.3,cl,snap)
 tag(c,SCX+SCS*24,SCY-SCS*300,SCS*1.25,.18*sin(t*3.1)*Math.exp(-Math.max(0,t-.45)*.5)+.08*sin(t*1.7))
 if(thomas){const [tx,ty]=DO.SPOTS.thomas;guy(c,tx-80,ty,640,t,{pose:tpose,face:tface},THOMAS.t1)}}
function doorShot(c,t,a:Cam,b:Cam,u,fn){const k=E(u),v=view2(c,'doorNB',mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k));lookBg(c,'fresh')
 DO.doorFront(c,v);v.mid(()=>DO.doorLeaf(c,1));DO.doorLights(c,v,0,1);v.mid(()=>{light(c,1310,900,520,'#fff2cc',.35);fn()});v.front();lookChars(c,'fresh');vignette(c,.3);return v}
// 1a · 0–frau: close on the suitcase — the lock clicks shut, tag «FÜR IMMER» swings (Lena's legs behind)
add(0,B.frau-.05,(c,t,u)=>{doorShot(c,t,[2.25,1440,1150],[2.5,1450,1130],u,()=>hookSet(c,t,false))})
// 1b · frau–ich: wide: Lena with the suitcase in the open door, morning stairwell light; Thomas in the hall, helpless
add(B.frau-.05,B.ich-.1,(c,t,u)=>{doorShot(c,t,[.92,1240,840],[1.02,1260,830],u,()=>hookSet(c,t,true,'annoyed','surprised'))})
// 1c · ich–4.95: push-in on Lena «Ich gehe. Für immer.»
add(B.ich-.1,4.95,(c,t,u)=>{doorShot(c,t,[1.6,1320,860],[1.95,1310,820],u,()=>hookSet(c,t,false,t<B.fuer?'annoyed':'sad'))
 kwI(c,t,B.ich+.05,4.95,'ICH GEHE.',960,880,110,'#ffffff','#ffe2c0');kwI(c,t,B.fuer,4.95,'FÜR IMMER.',960,990,96,'#ffd34a','#ff9a00')})
// 1d · 4.95–gestern: Thomas, helpless (shrug), slow push-in
add(4.95,B.gestern-.04,(c,t,u)=>{doorShot(c,t,[1.55,880,900],[1.75,870,880],u,()=>hookSet(c,t,true,'sad','worried','shrug'))})

// ================================================================ 2 · Haus 12 at night, push-in to the window; neighbours hate you
const winOff=(t)=>t>B.einge+.3&&t<B.auf+.1                         // flat window dark while "asleep"
function facadeShot(c,t,a:Cam,b:Cam,u,over?){const k=E(u),kind=FA.facadeKind('night'),v=FA.facadeView(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k));lookBg(c,'night')
 v.mid(()=>{const w=FA.WIN_FLAT;if(winOff(t)){c.save();c.globalAlpha=.88;R(c,w.x0+2,w.y0+2,w.x1-w.x0-4,w.y1-w.y0-4,'#141a38',0);c.restore()}over&&over()})
 v.front();lookChars(c,'night');v.mid(()=>{FA.facadeLights(c,'night',1,t);if(winOff(t)){const w=FA.WIN_FLAT;c.save();c.globalCompositeOperation='multiply';const g=c.createRadialGradient(w.cx,w.cy,0,w.cx,w.cy,190);g.addColorStop(0,'#1a2048');g.addColorStop(.45,'#5a628a');g.addColorStop(1,'#ffffff');c.fillStyle=g;c.fillRect(w.cx-190,w.cy-190,380,380);c.restore();c.save();c.globalAlpha=.9;R(c,w.x0+2,w.y0+2,w.x1-w.x0-4,w.y1-w.y0-4,'#141a38',0);c.restore()}
  // car passing on the road (life on the street)
  })
 return v}
// 2a · gestern–fremd: whole street, slow push-in; the flat window goes dark («eingeschlafen»)
add(B.gestern-.04,B.fremd-.3,(c,t,u)=>{facadeShot(c,t,[.86,1300,770],[1.35,1440,700],u,()=>{
  const k=clamp((t-B.gestern)/3.4),x=mix(-300,2900,k);FA.parkedCar(c,x,FA.LANE_ROAD+40,.82,'#e8e2d4',1,true);light(c,x+150,FA.LANE_ROAD-30,120,'#fff3b0',.5)})})
// 2b · fremd–in: push into the window; the light pops on at «aufgewacht»
add(B.fremd-.3,B.leben2-.08,(c,t,u)=>{facadeShot(c,t,[1.35,1440,700],[3.6,FA.WIN_FLAT.cx,FA.WIN_FLAT.cy],u)
 if(t>B.auf)flash(c,(t-B.auf)/.35)})
// 2c · in–nacht: the neighbours' windows: they look, turn away, curtains close one after another; «ALLE HASSEN DICH»
const NB:any[]=[ // [axis x, floor index, kind, patch, skirt?, close time offset, face]
 [900,3,'mum',{hair:'#cfd0d6',shirt:'#4f8a5a',shirtDark:'#3a6a44'},{c:'#5a4a6a',len:250},0,'annoyed'],
 [1100,2,'operator',{shirt:'#c4475a',shirtDark:'#9e3446'},null,.45,'shocked'],
 [1500,3,'keeper',{hair:'#8a5a3a'},null,.85,'annoyed'],
 [1700,3,'drafter',{hair:'#e8e8ea',shirt:'#6a5a4a',shirtDark:'#54463a'},null,1.2,'sad'],
 [900,2,'newsboy',{shirt:'#3e7ab0',shirtDark:'#2e5a88'},null,1.55,'annoyed']]
function neighbourWin(c,t,n,i){const [ax,fl,kind,patch,skirt,dt,face]=n,band=FA.FLOORS[fl],w={x0:ax-42,x1:ax+42,y0:band[0]+36,y1:band[0]+166}
 const tc=B.leben2+.35+dt,turn=t>tc,go=E((t-tc-.15)/.35),cl=E((t-tc-.25)/.4),off=t>tc+.8
 c.save();c.beginPath();c.rect(w.x0,w.y0,w.x1-w.x0,w.y1-w.y0);c.clip()
 R(c,w.x0,w.y0,w.x1-w.x0,w.y1-w.y0,off?'#1a1a34':'#f0b060',0);if(!off){const g=c.createRadialGradient(ax,w.y0+20,0,ax,w.y0+20,120);g.addColorStop(0,'#fff0c0');g.addColorStop(1,'#d08a40');c.fillStyle=g;c.fillRect(w.x0,w.y0,84,130)}
 if(!off){const h=158,px=ax+(i%2?-8:8)+go*(i%2?-90:90);sideP(c,kind,px,w.y1+58,h,t+i,{pose:'idle',face:turn?face:'curious',flip:turn?!(i%2):!!(i%2)},patch,'#3a3a44',skirt||undefined)}
 // curtains slide in from both sides
 for(const sd of [-1,1]){const cw=6+cl*40,x=sd<0?w.x0:w.x1-cw;R(c,x,w.y0,cw,w.y1-w.y0,i%2?'#a84a5a':'#5a7a9a',3);for(let k=1;k<3;k++){c.save();c.globalAlpha=.4;R(c,x+cw*k/3,w.y0,2,w.y1-w.y0,'#211424',0);c.restore()}}
 c.restore();R(c,w.x0,w.y0,w.x1-w.x0,w.y1-w.y0,'',5)
 if(!off){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.35*(1-cl*.6);light(c,ax,(w.y0+w.y1)/2,130,'#ffc870',.6);c.restore()}}
add(B.leben2-.08,B.nacht,(c,t,u)=>{const k=E(u),v=FA.facadeView(c,FA.facadeKind('night'),mix(1.95,2.06,k),1300,mix(590,565,k));lookBg(c,'night')
 v.front();lookChars(c,'night');v.mid(()=>{FA.facadeLights(c,'night',1,t);NB.forEach((n,i)=>neighbourWin(c,t,n,i))})
 vignette(c,.35);kwI(c,t,B.alle-.1,B.nacht,'ALLE HASSEN DICH',960,960,118,'#ffffff','#ff8a7a')})

// ================================================================ 3 · DIE NACHT DAVOR — night living room
function living(c,t,a:Cam,b:Cam,u,mid,post?){return cam(c,LV.livingKind('night'),a,b,u,'evening',mid,(v)=>{NIGHT(c);v.mid(()=>LV.livingLights(c,.8,t,.7));post&&post(v);vignette(c,.5)})}
const SITX=1500,SITY=1175
function sitThomas(c,t,face,flip=false){c.save();c.beginPath();c.rect(SITX-400,0,800,CT.hem-4);c.clip();person(c,SITX,SITY,hS(SITY),t,{pose:'idle',face,flip},THOMAS.t1);c.restore()}
// 3a · nacht–augen: dark wide room after the flash, title «DIE NACHT DAVOR»; Thomas asleep on the sofa
add(B.nacht,B.augen-.1,(c,t,u)=>{living(c,t,[.95,1450,820],[1.05,1480,850],u,()=>{lyingThomas(c,t,'dizzy');coffeeTable(c,t);smoke(c,1705,CT.top-30,1,t,.8)},
 (v)=>{c.save();c.globalAlpha=.35;c.fillStyle='#05030a';c.fillRect(0,0,1920,1080);c.restore()})
 kwI(c,t,B.nacht+.05,B.augen-.1,'DIE NACHT DAVOR',960,250,130,'#ffffff','#cfe0ff')})
// 3b · augen–sofa: close: eyes open (eyelid wipe), strange blanket wiggles «fremde Decke»
add(B.augen-.1,B.sofa-.05,(c,t,u)=>{living(c,t,[1.75,1460,920],[1.95,1440,930],u,()=>{lyingThomas(c,t,t<B.decke?'surprised':'worried',t>B.decke-.2&&t<B.decke+.8?1:0);coffeeTable(c,t)})
 eyelids(c,(t-B.augen+.05)/.5)})
// 3c · sofa–riecht: wide: he sits up on the strange sofa and looks around
add(B.sofa-.05,B.riecht-.05,(c,t,u)=>{living(c,t,[1.05,1450,860],[1.15,1500,880],u,()=>{const look=Math.floor((t-B.sofa)/.45)%2===1
  sitThomas(c,t,look?'curious':'surprised',look);coffeeTable(c,t);smoke(c,1705,CT.top-30,1,t,.8)
  const wx=1500,wy=1196;c.save();c.globalAlpha=.0;c.restore()})})
// 3d · riecht–dann: close on the table: beer, ashtray, cold smoke haze + stink lines; he wrinkles his nose
add(B.riecht-.05,B.dann-.05,(c,t,u)=>{living(c,t,[1.6,1500,1000],[1.85,1530,990],u,()=>{sitThomas(c,t,'ouch');coffeeTable(c,t);smoke(c,1705,CT.top-30,1.2,t,1)
  stink(c,1330,CT.top-110,1,t,clamp((t-B.riecht)/.4));stink(c,1700,CT.top-120,1,t+.4,clamp((t-B.riecht-.4)/.4))},
 ()=>{c.save();c.globalAlpha=.12+.05*sin(t*1.3);c.fillStyle='#c8ccd8';c.fillRect(0,0,1920,1080);c.restore()})})
// Lena storms in from the hallway (partition 900–985) — position over time
const LENA_IN=(t)=>{const k=E((t-B.schreit+.25)/.55);return [mix(880,1100,k),mix(1180,1330,k),k<1]}
// 3e · dann–kann: wide: «dann schreit eine Frau» — Lena storms in, Thomas jumps up
add(B.dann-.05,B.kann-.08,(c,t,u)=>{living(c,t,[.95,1350,840],[1.0,1350,850],u,()=>{const up=t>B.schreit+.35
  if(!up)sitThomas(c,t,t>B.schreit?'shocked':'ouch');else{const j=Math.max(0,sin(clamp((t-B.schreit-.35)/.3)*PI))*30;person(c,SITX,SITY-j,hS(SITY),t,{pose:'panic',face:'shocked'},THOMAS.t1)}
  coffeeTable(c,t);smoke(c,1705,CT.top-30,1,t,.7)
  if(t>B.schreit-.3){const [lx,ly,walk]=LENA_IN(t);guy(c,lx,ly,hS(ly),t,{pose:walk?'walk':'point',face:'aah',flip:false},LENA.home)}})})
// 3f · kann–halte: close-up shout «Ich kann nicht mehr!» (emotional peak), shake
add(B.kann-.08,B.halte-.12,(c,t,u)=>{const [sx,sy]=shake(t,14*Math.exp(-(t-B.kann)*2.2));c.save();c.translate(sx,sy)
 living(c,t,[2.1,1110,905],[2.35,1105,890],u,()=>{guy(c,1100,1330,hS(1330),t,{pose:'point',face:'aah'},LENA.home)})
 c.restore()})
// Thomas backs off → bottle → roll; Wurst chases
const STEP=W('nicht',25.7)+.05,ROLL0=STEP+.12
const thomasBack=(t)=>{const k=E((t-B.halte)/(STEP-B.halte));return [mix(1560,1880,k),mix(1215,1300,k)]}
const bottleX=(t)=>t<ROLL0?1905:Math.max(-250,1905-(t-ROLL0)*1150*Math.exp(-(t-ROLL0)*.12))
const wurstX=(t)=>t<ROLL0+.3?1500:1500-(t-ROLL0-.3)*1050
function rollingBottle(c,t,y=1318){const x=bottleX(t),r=t>ROLL0?(t-ROLL0)*14:0,bump=t>ROLL0?Math.abs(sin(r*.5))*6:0
 c.save();c.globalAlpha=.3;O(c,x,y+6,46,8,'#1a0a14',0);c.restore();c.save();c.translate(x,y-18-bump);c.rotate(-PI/2+.06*sin(r));c.translate(0,48);bottle(c,0,0,96,0,'#3f8a4a');c.restore()
 if(t>ROLL0&&x>-200){c.save();c.globalAlpha=.6;c.strokeStyle='#fff';c.lineWidth=5;c.lineCap='round';for(let k=0;k<3;k++){c.beginPath();c.moveTo(x+70+k*10,y-30+k*12);c.lineTo(x+150+k*30,y-30+k*12);c.stroke()}c.restore()}}
// 3g · halte–ahnung: wide: Thomas backs off, steps on the EMPTY BOTTLE, wobbles; the bottle rolls across the whole floor, Wurst chases it
add(B.halte-.12,B.ahnung-.05,(c,t,u)=>{living(c,t,[1.0,1350,850],[.92,1300,830],u,()=>{
  const [tx,ty]=thomasBack(t),slip=t>STEP&&t<STEP+.7?sin(clamp((t-STEP)/.7)*PI):0
  coffeeTable(c,t)
  if(t>ROLL0+.3&&wurstX(t)>-200){const wx=wurstX(t),wy=1290;DOG()&&shadow(c,wx,wy,wS(wy)*.6);wurst(c,wx,wy,wS(wy),t,{pose:'run',face:'happy',flip:true})}
  guy(c,1100,1330,hS(1330),t,{pose:'point',face:'aah'},LENA.home)
  rollingBottle(c,t)
  c.save();c.translate(tx,ty);c.rotate(-.22*slip);guy(c,0,0,hS(ty),t,{pose:slip>0?'panic':'walk',face:slip>0?'shocked':'scared',flip:true},THOMAS.t1);c.restore()})})
// 3h · ahnung–dreht: two-shot: no idea who she is «?», no idea who you are «?»; Wurst trots back under the table
add(B.ahnung-.05,B.dreht-.12,(c,t,u)=>{const v=living(c,t,[1.2,1450,900],[1.28,1470,905],u,()=>{
  coffeeTable(c,t);const k=clamp((t-B.ahnung)/2.4),wx=mix(700,1500,k),wy=mix(1300,1150,E(k)) // V2: she visibly crawls UNDER the tablecloth
  {c.save();if(wy<CT.y+6){c.beginPath();c.rect(0,CT.hem+6,2600,400);c.clip()}if(wy>CT.y)shadow(c,wx,wy,wS(wy)*.6);wurst(c,wx,wy,wS(wy),t,{pose:'walk',face:'sulky',tilt:wy<CT.y+20?.08:0,other:true});c.restore();if(wy<CT.y+6)coffeeTable(c,t)}
  guy(c,1100,1330,hS(1330),t,{pose:'idle',face:'annoyed'},LENA.home);guy(c,1880,1300,hS(1300),t,{pose:'shrug',face:'worried',flip:true},THOMAS.t1)})
 const [x,y,s]=v.tr(1);qmark(c,x+1100*s,y+(1330-hS(1330)-80)*s,t,B.wer1);qmark(c,x+1880*s,y+(1300-hS(1300)-80)*s,t,B.wer2)})
// Lena leaves towards the hallway: position
const LENA_GO=(t)=>{const k=clamp((t-B.dreht-.1)/(B.bleibt-B.dreht-.1));return [mix(1100,460,k),mix(1330,1240,k)]}
// 3i · dreht–fragst: she turns away and walks to the bedroom (pan left)
add(B.dreht-.12,B.fragst-.1,(c,t,u)=>{living(c,t,[1.05,1300,870],[1.02,1150,860],u,()=>{coffeeTable(c,t)
  const [lx,ly]=LENA_GO(t);guy(c,lx,ly,hS(ly),t,{pose:'walk',face:'sad',flip:true},LENA.home);guy(c,1880,1300,hS(1300),t,{pose:'idle',face:'worried',flip:true},THOMAS.t1)})})
// 3j · fragst–bleibt: Thomas timid «Hast du… Hunger?» (slow push-in)
add(B.fragst-.1,B.bleibt-.08,(c,t,u)=>{living(c,t,[1.55,1780,900],[1.8,1800,880],u,()=>{guy(c,1880,1300,hS(1300),t,{pose:t>B.hunger?'shrug':'idle',face:t>B.hunger?'smile':'worried',flip:true},THOMAS.t1)})
 kwI(c,t,B.hunger,B.bleibt-.05,'HAST DU … HUNGER?',960,960,96,'#ffffff','#ffe2a0')})
// hallway set: bedroom door + red suitcase next to it
const SUIT=[340,1215]
function hallSet(c,t,open){bedroomDoorBack(c);if(open<1)bedroomDoorLeaf(c,open)}
// 3k · bleibt–ja: wide hallway + living: she stops in the hallway, turns
add(B.bleibt-.08,B.ja-.08,(c,t,u)=>{living(c,t,[1.1,950,860],[1.18,900,860],u,()=>{hallSet(c,t,1);suitcase(c,SUIT[0],SUIT[1],hS(SUIT[1])*.36/300)
  const [lx,ly]=LENA_GO(t),stop=t>B.bleibt+.1;guy(c,lx,ly,hS(ly),t,{pose:stop?'idle':'walk',face:stop?'annoyed':'sad',flip:!stop},LENA.home)
  guy(c,1560,1330,hS(1330),t,{pose:'idle',face:'worried',flip:true},THOMAS.t1)})})
// 3l · ja–morgen: close on Lena «Ja, ich hab Hunger.»
add(B.ja-.08,B.morgen-.08,(c,t,u)=>{living(c,t,[1.95,520,820],[2.15,520,810],u,()=>{hallSet(c,t,1);guy(c,460,1240,hS(1240),t,{pose:'idle',face:t<B.ja+.6?'annoyed':'sad'},LENA.home)})})
// 3m · morgen–tuer: medium: she points at her suitcase «Morgen fahre ich zu meiner Mutter» → «Dort esse ich.» turns to the bedroom
const LENA_IN2=(t)=>{const k=E((t-B.dort-.35)/(B.tuer-.25-B.dort-.35));return [mix(460,160,k),mix(1240,1100,k)]}
add(B.morgen-.08,B.tuer-.25,(c,t,u)=>{living(c,t,[1.42,740,860],[1.5,720,850],u,()=>{hallSet(c,t,1);const walk=t>B.dort+.35
  suitcase(c,SUIT[0],SUIT[1],hS(SUIT[1])*.36/300);const [lx,ly]=LENA_IN2(t)
  guy(c,lx,ly,hS(ly),t,{pose:walk?'walk':t<B.dort?'point':'idle',face:'annoyed',flip:walk?true:true},LENA.home)
  guy(c,1150,1330,hS(1330),t,{pose:'idle',face:'sad',flip:true},THOMAS.t1)})})
// 3n · tuer–unter: wide hallway: she disappears into the bedroom, the door SLAMS: dust from the ceiling, shake, Thomas flinches
const SLAM=B.tuer+.1
add(B.tuer-.25,B.unter-.05,(c,t,u)=>{const [sx,sy]=t>SLAM?shake(t,16*Math.exp(-(t-SLAM)*4)):[0,0];c.save();c.translate(sx,sy)
 living(c,t,[1.18,860,830],[1.12,880,830],u,()=>{const op=t<SLAM-.25?1:1-E((t-SLAM+.25)/.25)
  bedroomDoorBack(c);if(t<SLAM-.2){const [lx,ly]=LENA_IN2(t);c.save();c.beginPath();c.rect(BD.x0,BD.top-200,BD.x1-BD.x0+400,BD.base-BD.top+400);c.clip();guy(c,lx,ly,hS(ly),t,{pose:'walk',face:'annoyed',flip:true},LENA.home);c.restore()}
  bedroomDoorLeaf(c,op);suitcase(c,SUIT[0],SUIT[1],hS(SUIT[1])*.36/300)
  guy(c,1150,1330,hS(1330),t,{pose:t>SLAM?'panic':'idle',face:t>SLAM?'scared':'sad',flip:true},THOMAS.t1)
  ceilingDust(c,40,700,LV.CEIL,(t-SLAM)/1.1);if(t>SLAM)dust(c,155,1085,120,(t-SLAM)/.7)})
 c.restore()})

// ================================================================ 4 · Wurst under the table → −100 %
// glowing eyes in the dark gap under the tablecloth
function eyes(c,x,y,s,t,a){if(a<=0)return;const bl=((t*.7)%1)<.06?.2:1;for(const dx of [-16,16]){light(c,x+dx*s,y,30*s,'#ffe070',.9*a);c.save();c.globalAlpha=a;O(c,x+dx*s,y,7*s,6*s*bl,'#fff7b0',0);c.restore()}}
// 4a · unter–dackel: low shot: growl under the table — glowing eyes; Thomas' legs freeze
add(B.unter-.05,B.dackel-.05,(c,t,u)=>{living(c,t,[1.55,1560,1080],[1.75,1540,1110],u,()=>{coffeeTable(c,t,1);guy(c,1880,1300,hS(1300),t,{pose:'idle',face:t>B.knurrt?'scared':'worried',flip:true},THOMAS.t1)
  growl(c,1540,CT.hem+20,1.2,t,clamp((t-B.knurrt)/.2))},(v)=>{const [x,y,s]=v.tr(1);eyes(c,x+1500*s,y+(CT.hem+28)*s,s,t,clamp((t-B.unter-.15)/.3))})})
// Wurst comes out from under the table to the front
const WOUT=(t)=>{const k=E((t-B.dackel)/1.3);return [mix(1500,1580,k),mix(1200,1300,k)]}
// 4b · dackel–fletscht: a small dachshund, Wurst — walks out from under the tablecloth, sulky
add(B.dackel-.05,B.fletscht-.05,(c,t,u)=>{living(c,t,[1.45,1600,1020],[1.55,1620,1040],u,()=>{coffeeTable(c,t,1)
  const [wx,wy]=WOUT(t);c.save();if(wy<CT.y+6){c.beginPath();c.rect(0,CT.hem+6,2600,400);c.clip()}DOG()&&shadow(c,wx,wy,wS(wy)*.6);wurst(c,wx,wy,wS(wy),t,{pose:t<B.dackel+1.3?'walk':'idle',face:'sulky'});c.restore()
  if(wy<CT.y+6)coffeeTable(c,t,1)
  guy(c,1880,1300,hS(1300),t,{pose:'idle',face:'surprised',flip:true},THOMAS.t1)})})
// 4c · fletscht–vertr: close on Wurst baring her teeth (bark / sulky growl), low; Thomas' legs back off
add(B.fletscht-.05,B.vertr-.06,(c,t,u)=>{living(c,t,[2.5,1640,1235],[2.75,1620,1240],u,()=>{coffeeTable(c,t,1)
  const ph=Math.floor((t-B.fletscht)/.55)%2,wx=1580,wy=1300;DOG()&&shadow(c,wx,wy,wS(wy)*.6);wurst(c,wx,wy,wS(wy),t,{pose:ph?'bark':'idle',face:ph?'bark':'sulky'})
  growl(c,wx-70,wy-wS(wy)*.7,1.3,t,1)
  const bx=mix(1880,1990,E((t-B.fletscht)/2.5));guy(c,bx,1300,hS(1300),t,{pose:'walk',face:'scared',flip:true},THOMAS.t1)})})
// 4d · vertr–und: medium wide: Thomas pressed against the wall by the window, hands up; Wurst barks; «−100 %» hit
add(B.vertr-.06,B.und-.06,(c,t,u)=>{const [sx,sy]=t>B.hundert?shake(t,14*Math.exp(-(t-B.hundert)*3)):[0,0];c.save();c.translate(sx,sy)
 living(c,t,[1.2,1700,900],[1.32,1720,920],u,()=>{coffeeTable(c,t,1)
  guy(c,2060,1250,hS(1250),t,{pose:'panic',face:'scared',flip:true},THOMAS.t1)
  const j=Math.abs(sin((t-B.vertr)*7))*14,wx=1780,wy=1300;DOG()&&shadow(c,wx,wy,wS(wy)*.6);wurst(c,wx,wy-j,wS(wy),t,{pose:'bark',face:'bark',flip:false})})
 c.restore();flash(c,(t-B.hundert)/.4)
 kwI(c,t,B.hundert-.05,B.und-.06,'−100 %',720,560,230,'#ffb0a0','#e5001a');kwI(c,t,B.vertr,B.und-.06,'VERTRAUEN',720,340,90,'#ffffff')})

// ================================================================ 5 · promise: slow push-in on Thomas at the dark window
add(B.und-.06,B.t1+.01,(c,t,u)=>{living(c,t,[1.45,1900,830],[2.25,2150,800],u,()=>{
  guy(c,2180,1185,hS(1185),t,{pose:'idle',face:t<B.warum?'worried':'sad'},THOMAS.t1)
  const k=((t-B.und)/3.2)%1,hx=mix(1950,2450,k);c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.22*sin(k*PI);const g=c.createLinearGradient(hx-120,0,hx+120,0);g.addColorStop(0,'#c8d8ff00');g.addColorStop(.5,'#e8f0ff');g.addColorStop(1,'#c8d8ff00');c.fillStyle=g;c.fillRect(hx-120,LV.WINDOW.y0,240,LV.WINDOW.y1-LV.WINDOW.y0+400);c.restore()},
 (v)=>{const [x,y,s]=v.tr(1);light(c,x+2180*s,y+780*s,520*s,'#9ab8ff',.32);c.save();c.globalAlpha=.25;c.fillStyle='#05030a';c.fillRect(0,0,1920,1080);c.restore();light(c,x+2200*s,y+800*s,300*s,'#b8ccff',.25)})
 promise(c,t,B.ende-.1,B.t1+.5)})

export const part={t0:0,t1:B.t1,draw(c,t){
 let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const sh=S[i],u=(t-sh.t0)/(sh.t1-sh.t0)
 c.save();sh.draw(c,t,clamp(u));c.restore()
 // white FLASH + short white noise into «DIE NACHT DAVOR»
 if(t>=B.nacht&&t<B.nacht+.5){staticNoise(c,t,1-clamp((t-B.nacht-.12)/.38));flash(c,(t-B.nacht+.04)/.45)}
}}
export const BEATS=B
