// epNB/e1 · P5 (242.6 → 311.5 s): hallway floor — Thomas sits, Wurst growls, food into her bowl, he slides back and waits
// («Ich tu dir nichts. Versprochen.»), the VERY long look (hold on her face, push-in, ears move), she comes, eats, sniffs his hand,
// tail close-up: it wags ONCE (+1 paw → HUD), warm two-shot → kitchen: Lena eats yesterday's plate fast, almost crying → bedroom:
// she packs her suitcase anyway → QUESTION 2 «Hättest du ihm geglaubt – nach allem, was passiert ist?» (+1 s music pause, moving)
// → kitchen: Thomas comes in with full bags «Guten Morgen! … wo ist eigentlich unser Kühlschrank?» → Lena stares → her lines →
// cold flashback inserts (old Thomas pushes the fridge out, Spielhalle chips «KASINO», money gone, car towed «AUTO WEG»)
// → «Du setzt dich. Das… war ich nicht.» → «Doch. Wie immer.» → «Haben wir gar kein Geld mehr?» → «Nichts.» → «MINUS 120 %».
// HUD (VERTRAUEN) is global (lead) — top-left x<480,y<220 kept free. Times follow the VO via T.w.
import {DOG} from '../../doggate'
import {wurst} from '../../../core/actors'
import {shadow} from '../../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {flash,shake} from '../../../epMIL/hud'
import {THOMAS,LENA,person} from '../../chars'
import {kwI,guy,sideP,sitting,suitcase,dogBowl,vignette,tint} from '../../t1/nb1kit'
import * as LV from '../../loc/flatNB_living'
import * as KI from '../../loc/flatNB_kitchen'
import * as BD from '../../loc/bedroomNB'
import * as SP from '../../loc/spielhalleNB'
import * as FA from '../../loc/houseFacadeNB'
const INK='#211424',F='Montserrat, sans-serif'
const E=(u)=>smooth(clamp(u))
const W=(s,a,n=1)=>T.w(s,a,n),WE=(s,a,n=1)=>T.we(s,a,n)
// ---------------------------------------------------------------- beats (final seconds)
const B={
 t0:242.6, flur:W('Flur',243), knurrt:W('Wurst',245), schuett:W('schüttest',246.5), napf:W('Napf',247.5), rutscht:W('rutscht',248.5),
 ich:W('Ich',250.5), verspr:W('Versprochen',252), schaut:W('schaut',253), sehr:W('Sehr',254.8), kommt:W('Dann',256), frisst:W('Frisst',257.4),
 schnupp:W('schnuppert',258.3), schwanz:W('Ihr',259.8), einmal:W('Einmal',261), zum:W('Zum',261.8), kueche:W('In',266), hunger:W('Sie',268.8),
 weint:W('weint',272), aber:W('Aber',273.3), koffer:W('Koffer',275), q:W('Hättest',276), nach:W('Nach',277.5), qe:WE('ist',278.5),
 kommst:W('Du',279.8), tueten:W('Tüten',281), morgen:W('Guten',282.8), einge:W('eingekauft',283.8), sag:W('Sag',285), kuehl:W('Kühlschrank',286.5),
 schaut2:W('Sie',287.9), weisst:W('weißt',290.9), betr:W('betrunken',292.5), verkauft:W('verkauft',294), casino:W('Casino',295.3),
 geld:W('Wie',296.3), auto:W('Auto',298), setzt:W('Du',299), war:W('Das',300.2), doch:W('Doch',302), immer:W('immer',304.5),
 haben:W('Haben',305.5), nichts:W('Nichts',308), minus:W('Minus',309.2), t1:311.5}
// ---------------------------------------------------------------- small props (episode-only, ink outline)
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6,rot=0)=>{c.beginPath();c.ellipse(x,y,a,b,rot,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const L=(c,col,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
const PG=(c,f,l,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.lineJoin='round';c.stroke()}}
const TX=(c,s,x,y,n,f,k:any=INK,font='900 ')=>{c.save();c.font=font+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.18;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y);c.restore()}
// small dog-food pouch (bought with the last 2 €); tilt rotates it (pouring), s 1 ≈ 120 px tall
function pouch(c,x,y,s,tilt=0){c.save();c.translate(x,y);c.rotate(tilt);c.scale(s,s);c.lineJoin='round'
 PG(c,'#f2c230',5,-42,0,42,0,36,-112,-36,-112);PG(c,'#e5302a',4,-40,-8,40,-8,38,-34,-38,-34)
 c.fillStyle='#8a4a22';for(const [px,py,r] of [[0,-66,11],[-14,-82,5],[-5,-89,5],[6,-89,5],[15,-82,5]]){c.beginPath();c.ellipse(px,py,r,r*1.1,0,0,7);c.fill()}
 L(c,INK,4,-36,-112,-30,-120,30,-120,36,-112);c.restore()}
// kibble falling from (x0,y0) into the bowl at (x1,y1): u 0..1 stream progress
function kibbleStream(c,x0,y0,x1,y1,t,a=1){if(a<=0)return;c.save();c.globalAlpha=a;for(let k=0;k<14;k++){const u=((t*2.6+k/14)%1),x=mix(x0,x1,u)+sin(k*3.1)*8,y=y0+(y1-y0)*u*u
  O(c,x,y,7,6,k%2?'#6a3a1a':'#8a5a32',2)}c.restore()}
// shopping bag (paper) with baguette / leek / milk sticking out; s 1 ≈ 160 px tall
function shopBag(c,x,y,s,k=0){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 if(k%2===0){c.save();c.rotate(-.18);R(c,-10,-250,30,170,'#e0a050',5,14);for(let i=0;i<4;i++)L(c,'#b07028',3,-4,-220+i*34,16,-232+i*34);c.restore()}
 else{L(c,INK,14,10,-120,40,-235);L(c,'#4fa05a',8,10,-120,40,-235);O(c,44,-240,16,10,'#7ac46a',4,.6)}
 R(c,-60,-150,44,70,'#f4f8ff',4,4);R(c,-58,-140,40,20,'#3e7ab0',0)
 PG(c,'#c9a06a',5,-70,0,70,0,64,-150,-64,-150);L(c,'#a87a44',4,-60,-150,-52,-130,52,-130,60,-150);R(c,-30,-90,60,34,'#e5302a',4,8);c.restore()}
// old white fridge (flashback), bottom centre (x,y), w ≈ .42 × person h
function fridgeOld(c,x,y,w,h,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.lineJoin='round'
 R(c,-w/2,-h,w,h,'#eef0ea',7,16);R(c,-w/2+10,-h+10,w-20,h*.34,'#f8faf4',4,10);L(c,INK,5,-w/2,-h*.62,w/2,-h*.62)
 R(c,w/2-34,-h*.9,14,h*.16,'#b8bcc4',4,6);R(c,w/2-34,-h*.52,14,h*.2,'#b8bcc4',4,6)
 c.save();c.globalAlpha=.25;R(c,-w/2+18,-h+30,18,h-60,'#ffffff',0);c.restore()
 O(c,-w*.2,-h*.3,w*.12,w*.08,'#c8c0a8',0);R(c,-w/2+8,-14,w-16,14,'#8a8c90',4,4);c.restore()}
// hand truck under the fridge
function handTruck(c,x,y,h,rot=0){c.save();c.translate(x,y);c.rotate(rot);L(c,INK,12,0,0,0,-h);L(c,'#e5302a',7,0,0,0,-h);L(c,INK,10,0,-4,60,-4);O(c,4,-6,22,22,'#2a2a34',6);O(c,4,-6,8,8,'#9aa3ad',3);c.restore()}
// casino chip
function chip(c,x,y,r,col,spin=0){c.save();c.translate(x,y);c.scale(Math.max(.15,Math.abs(cos(spin))),1);O(c,0,0,r,r,col,Math.max(3,r*.16))
 for(let k=0;k<6;k++){const a=k/6*2*PI;c.save();c.rotate(a);R(c,-r*.12,-r*.98,r*.24,r*.3,'#ffffff',0);c.restore()}O(c,0,0,r*.6,r*.6,'#ffffff',Math.max(2,r*.08));O(c,0,0,r*.45,r*.45,col,0);c.restore()}
function note(c,x,y,s,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);R(c,-70,-36,140,72,'#7fc8ff',5,6);O(c,0,0,22,22,'#ffffff88',3);TX(c,'50',-40,0,26,'#fff');TX(c,'€',42,0,26,'#fff');c.restore()}
// plate of yesterday's pasta (n 0..1 = how much is left)
function plate(c,x,y,s,n=1){c.save();c.translate(x,y);c.scale(s,s);O(c,0,0,90,24,'#fbfbf6',5);O(c,0,-2,62,15,'#eef0ea',3)
 const k=Math.round(9*n);for(let i=0;i<k;i++){const a=i*2.4;c.beginPath();c.ellipse(cos(a)*30*n,-6+sin(a)*6*n,22,6,a,0,7);c.strokeStyle='#e8b84a';c.lineWidth=6;c.stroke()}
 if(n>.05)O(c,6,-8,16*n,6*n,'#e5302a',0);L(c,INK,5,96,6,130,-18);L(c,'#c9ced6',3,96,6,130,-18);c.restore()}
// little note «BIN EINKAUFEN»
function zettel(c,x,y,s,rot=.15){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);R(c,-50,-30,100,60,'#fff8c0',4,4);for(let k=0;k<3;k++)L(c,'#3e7ab0',3,-36,-14+k*14,30-k*14,-14+k*14);c.restore()}
// open suitcase on the floor (lid stands up behind it), close 0..1 = lid comes down; fill = clothes heap height 0..1
function openCase(c,x,y,s,close=0,fill=1){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 c.save();c.globalAlpha=.3;c.fillStyle='#1a1020';c.beginPath();c.ellipse(0,4,170,16,0,0,7);c.fill();c.restore()
 if(close<1){const k=1-close;c.save();c.translate(0,-70);c.scale(1,k*.95+.05);R(c,-150,-200,300,200,'#a81e26',6,18);R(c,-132,-182,264,164,'#d8c8b0',4,12);c.restore()}
 R(c,-150,-70,300,70,'#c8262e',6,14)
 if(fill>0&&close<.9){const cols=['#3e7ab0','#f4f0ea','#e0a83a','#8a5aa8','#4f9a6a'];for(let k=0;k<Math.round(5*fill);k++)R(c,-120+k*46,-82-(k%2)*10,62,26,cols[k],4,6)}
 if(close>=1){R(c,-150,-110,300,50,'#c8262e',6,14);R(c,-30,-128,60,20,'#211424',0,6)}
 for(const xx of [-90,90])O(c,xx,-30,12,12,'#e0b55a',4);c.restore()}
// tow truck facing right (x = rear axle), s 1 ≈ 420 px long; the towed car hangs at the rear (drawn by the caller first)
function towTruck(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineWidth=6
 c.save();c.globalAlpha=.35;c.fillStyle='#1a1020';c.beginPath();c.ellipse(130,2,260,16,0,0,7);c.fill();c.restore()
 R(c,-60,-110,300,60,'#e8a030',6,8);PG(c,'#f2b23a',6,240,-50,240,-200,330,-200,380,-130,390,-50);PG(c,'#9fdcff',5,255,-185,322,-185,360,-132,255,-132)
 L(c,INK,14,40,-110,-60,-230,-110,-150);L(c,'#5a5a64',8,40,-110,-60,-230,-110,-150);L(c,INK,4,-110,-150,-110,-90);O(c,-110,-86,8,8,'',4)
 const bl=1;O(c,285,-210,14,8,bl?'#ff9a2a':'#7a4a1a',4);for(const w of [0,300]){O(c,w,-36,40,40,'#2a2238',6);O(c,w,-36,15,15,'#cfd3dc',3)}
 TX(c,'ABSCHLEPP',90,-80,30,'#211424',0);c.restore()}
// Wurst; tw (optional) = separate time for the rump + tail (keeps the tail still / lets it wag exactly once while head, ears and
// legs live on t). Split line at rig x −.40 (between the back legs and the tail pivot).
function dog(c,x,y,h,t,o:any,tw?:number){if(!DOG())return;shadow(c,x,y,h*.6)
 if(tw===undefined){wurst(c,x,y,h,t,o);return}
 const d=o.flip?-1:1,k=h/.714,sx=x-d*.40*k
 c.save();c.beginPath();if(d<0)c.rect(x-3*h,y-3*h,sx-(x-3*h),4*h);else c.rect(sx,y-3*h,3*h,4*h);c.clip();wurst(c,x,y,h,t,o);c.restore()
 c.save();c.beginPath();if(d<0)c.rect(sx-.5,y-3*h,3*h,4*h);else c.rect(x-3*h,y-3*h,sx-(x-3*h)+.5,4*h);c.clip();wurst(c,x,y,h,tw,o);c.restore()}
const TW0=3*PI/22,TWP=2*PI/11      // tail at rest (tw0) / one full wag period
// kitchen table front (redrawn over people "sitting" behind it) — same geometry as flatNB_kitchen (clean state)
function tableFront(c){const TB=KI.TABLE
 PG(c,'#f6f2ea',6,TB.x0+40,TB.top,TB.x1-40,TB.top,TB.x1,TB.top+40,TB.x0,TB.top+40)
 c.save();c.beginPath();c.moveTo(TB.x0+40,TB.top);c.lineTo(TB.x1-40,TB.top);c.lineTo(TB.x1,TB.top+40);c.lineTo(TB.x0,TB.top+40);c.closePath();c.clip();for(let x=TB.x0-40;x<TB.x1+40;x+=40)R(c,x,TB.top,20,60,'#e5302a66',0);c.restore()
 R(c,TB.x0,TB.top+40,TB.x1-TB.x0,50,'#f6f2ea',5);for(let x=TB.x0;x<TB.x1;x+=40)R(c,x,TB.top+40,20,50,'#e5302a66',0)
 for(const x of [TB.x0+30,TB.x1-30])L(c,'#5a361e',10,x,TB.top+90,x,TB.top+170)}
// person "sitting" on a chair behind the kitchen table: drawn lower, clipped at the table top, then the table front over it
const SEAT_Y=1335,SEAT_H=560*KI.ksS(1130)
function atTable(c,x,t,o,Lk,drop=0){c.save();c.beginPath();c.rect(x-600,0,1200,KI.TABLE.top+8);c.clip();person(c,x,SEAT_Y-drop,SEAT_H,t,o,Lk);c.restore()}
// cold, desaturated flashback grade + film flicker (screen space)
function cold(c,t,k=1){c.save();c.globalCompositeOperation='saturation';c.globalAlpha=.78;c.fillStyle='#808080';c.fillRect(0,0,1920,1080)
 c.globalCompositeOperation='multiply';c.globalAlpha=.5*k;c.fillStyle='#8fa6cc';c.fillRect(0,0,1920,1080)
 c.globalCompositeOperation='source-over';c.globalAlpha=.05+.04*sin(t*61);c.fillStyle='#ffffff';c.fillRect(0,0,1920,1080)
 c.globalAlpha=.25;for(let k=0;k<3;k++){const x=((t*977+k*613)%1920);c.fillStyle='#ffffff';c.fillRect(x,0,2,1080)}c.restore();vignette(c,.45+.3*k,'#05070f')}
// warm sun patch (screen space)
function warm(c,x,y,r,a){c.save();c.globalCompositeOperation='soft-light';c.globalAlpha=a;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#ffd27a');g.addColorStop(1,'#ffd27a00');c.fillStyle=g;c.fillRect(0,0,1920,1080);c.restore()
 light(c,x,y,r*.8,'#ffcf8a',a*.35)}
// question card: 2 big lines over a darkened, still-moving shot
function qcard(c,t,t0,t1){if(t<t0||t>t1)return;const a=E((t-t0)/.3)*(1-E((t-t1+.3)/.3))
 c.save();c.globalAlpha=a*.5;c.fillStyle='#07040c';c.fillRect(0,0,1920,1080);c.restore()
 c.save();c.globalAlpha=a;const y=760+(1-E((t-t0)/.35))*60;c.translate(960,y);c.rotate(-.012);R(c,-800,-150,1600,300,'#fffaf0',10,36);R(c,-800,-215,300,84,'#FF6B62',8,24);TX(c,'FRAGE',-650,-173,48,'#fff')
 TX(c,'Hättest du ihm geglaubt –',0,-58,96,INK,0);c.globalAlpha=a*E((t-B.nach+.1)/.25);TX(c,'nach allem, was passiert ist?',0,62,84,'#c4001a',0);c.restore()}
// ---------------------------------------------------------------- camera helper
function cam(c,kind,a,b,u,LK,mid,o:any={}){const k=(o.lin?clamp(u):E(u)),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0);lookBg(c,LK);o.pre&&o.pre(v);v.mid(()=>mid(v));v.front();lookChars(c,LK);o.post&&o.post(v);return v}
const scr=(v,X,Y)=>{const [x,y,s]=v.tr(1);return [x+X*s,y+Y*s]}
const S:any[]=[]
const add=(t0,t1,draw)=>S.push({t0,t1,draw:(c,t,u)=>{(globalThis as any).__SHOT=[t0,t1];return draw(c,t,u)}})
// ================================================================ HALLWAY (flatNB_living day, warm)
const HK=LV.livingKind('day'),HL='gold'
const SY=1340,TH=540,BX=980,BY=1348,WY=1310,WH=.29*TH
const WX0=1300                                  // Wurst waits in the living-room doorway
const thX=(t)=>mix(600,470,E((t-B.rutscht)/.9))   // Thomas slides back
const hallLight=(c)=>LV.livingLights(c,.5,0,.8)
// 1 · 242.6 «Zu Hause …» wide: Thomas comes in with the pouch, Wurst sulks in the doorway
add(B.t0,B.flur+.1,(c,t,u)=>{cam(c,HK,[.95,1050,840],[1.05,960,860],u,HL,()=>{
  const wx=mix(380,600,E((t-B.t0)/1.25));dog(c,WX0,WY,WH,t,{face:'sulky',flip:true},TW0)
  guy(c,wx,SY,TH,t,{pose:t<B.t0+1.25?'walk':'idle',face:'worried'},THOMAS.t1);pouch(c,wx+TH*.14,SY-TH*.36,.75,.1*sin(t*7))
  hallLight(c)})})
// 2 · he sits down on the floor (lower, closer)
add(B.flur+.1,B.knurrt-.08,(c,t,u)=>{cam(c,HK,[1.3,760,1000],[1.38,800,1010],u,HL,()=>{
  dog(c,WX0,WY,WH,t,{face:'sulky',flip:true},TW0);sitting(c,600,SY,TH,t,{pose:'idle',face:'worried'},THOMAS.t1,1);pouch(c,600+TH*.36,SY-TH*.04,.8,.25)
  hallLight(c)})})
// 3 · «Wurst knurrt.» low close on Wurst, teeth
add(B.knurrt-.08,B.schuett-.08,(c,t,u)=>{cam(c,HK,[2.3,WX0-60,WY-80],[2.6,WX0-80,WY-75],u,HL,()=>{
  dog(c,WX0,WY,WH,t,{pose:'bark',face:'bark',flip:true},TW0);hallLight(c)},{post:()=>vignette(c,.45)})})
// 4 · pours the food into her bowl, slides back and waits
add(B.schuett-.08,B.ich-.05,(c,t,u)=>{cam(c,HK,[1.45,780,1060],[1.5,740,1070],u,HL,()=>{
  const x=thX(t),pour=E((t-B.schuett-.1)/.4)*(1-E((t-B.napf-.5)/.3)),full=clamp((t-B.schuett-.3)/1.4)
  dog(c,WX0,WY,WH,t,{face:t<B.rutscht?'sulky':'listening',flip:true},TW0)
  dogBowl(c,BX,BY,120,full);sitting(c,x,SY,TH,t,{pose:'idle',face:t<B.rutscht?'smile':'neutral'},THOMAS.t1,1)
  if(pour>0){const px=mix(x+TH*.36,BX-30,pour),py=mix(SY-TH*.04,BY-150,pour);pouch(c,px,py,.8,mix(.25,-2.1,pour));if(pour>.8)kibbleStream(c,px-50,py-40,BX,BY-30,t)}
  else if(t<B.schuett)pouch(c,x+TH*.36,SY-TH*.04,.8,.25);else pouch(c,x-TH*.2,SY+4,.7,-1.45)
  hallLight(c)})})
// 5 · «Ich tu dir nichts. Versprochen.» close on Thomas (sitting), soft push
add(B.ich-.05,B.schaut-.45,(c,t,u)=>{const x=thX(t);cam(c,HK,[2.0,560,1060],[2.2,555,1050],u,HL,()=>{
  dogBowl(c,BX,BY,120,1);sitting(c,x,SY,TH,t,{pose:'idle',face:(t>B.verspr-.05&&t<B.verspr+.55)||(t<WE('nichts',251)&&1)?'talk':'smile'},THOMAS.t1,1);pouch(c,x-TH*.2,SY+4,.7,-1.45);hallLight(c)},
  {post:()=>warm(c,700,420,700,.5)})})
// 6 · «Sie schaut dich lange an. Sehr lange.» hold on her face, very slow push-in, ears + head move, tail still
add(B.schaut-.45,B.kommt-.06,(c,t,u)=>{cam(c,HK,[2.3,WX0-90,WY-95],[3.1,WX0-110,WY-100],u,HL,()=>{
  const face=t<B.sehr?'listening':t<B.sehr+.8?'neutral':'surprised'
  dog(c,WX0,WY,WH,t,{face:face,flip:true,tilt:.08*sin(t*1.3)},TW0);hallLight(c)},{lin:1,post:()=>vignette(c,.55)})})
// 7 · «Dann kommt sie. Frisst und schnuppert an deiner Hand.»
const HANDX=470+TH*.48
const wFx=(t)=>t<B.frisst?mix(WX0,BX+WH*.95,E((t-B.kommt)/1.15)):t<B.schnupp+.1?BX+WH*.95:mix(BX+WH*.95,HANDX+WH*.7,E((t-B.schnupp-.1)/.5))
add(B.kommt-.06,B.schwanz-.06,(c,t,u)=>{cam(c,HK,[1.4,800,1060],[1.55,760,1080],u,HL,()=>{
  const x=wFx(t),walking=(t<B.frisst-.05)||(t>B.schnupp+.1&&t<B.schnupp+.6),eat=t>=B.frisst-.05&&t<B.schnupp+.1
  const full=eat?mix(1,.35,(t-B.frisst)/1):t>=B.schnupp?.35:1
  dogBowl(c,BX,BY,120,full);sitting(c,470,SY,TH,t,{pose:t>B.schnupp-.3?'point':'idle',face:t>B.schnupp?'smile':'surprised'},THOMAS.t1,1);pouch(c,470-TH*.2,SY+4,.7,-1.45)
  if(walking)dog(c,x,WY+30,WH,t,{pose:'walk',face:'neutral',flip:true})
  else dog(c,x,WY+30,WH,t,{face:eat?'happy':'listening',flip:true,tilt:eat?-.45+.07*sin(t*28):.32},TW0)
  hallLight(c)})})
// 8 · «Ihr Schwanz wackelt. Einmal.» tail close-up — it wags ONCE
const WAG=B.schwanz+.36
add(B.schwanz-.06,B.zum-.1,(c,t,u)=>{const x=HANDX+WH*.7,k=h0(t)
  function h0(t){return clamp((t-WAG)/.55)}
  cam(c,HK,[2.8,x+WH*.6,WY+30-WH*.7],[3.1,x+WH*.62,WY+30-WH*.72],u,HL,()=>{
  dogBowl(c,BX,BY,120,.35);sitting(c,470,SY,TH,t,{pose:'point',face:'smile'},THOMAS.t1,1)
  dog(c,x,WY+30,WH,t,{face:'happy',flip:true,tilt:.32},TW0+TWP*E(k));hallLight(c)
  if(k>0&&k<1){c.save();c.globalAlpha=sin(k*PI);c.lineCap='round';for(const r of [70,95]){c.beginPath();c.arc(x+WH*.66,WY+30-WH*.55,r,-1.9,-.9);c.lineWidth=6;c.strokeStyle='#fff6d0';c.stroke()}c.restore()}},
  {post:()=>{warm(c,1300,380,800,.45);vignette(c,.4)}})})
// 9 · «Zum ersten Mal … schreit dich jemand nicht an.» warm two-shot, slow pull-out, sunbeam
add(B.zum-.1,B.kueche-.06,(c,t,u)=>{cam(c,HK,[1.75,640,1080],[1.3,760,1010],u,HL,()=>{
  dogBowl(c,BX+40,BY,120,.3);sitting(c,470,SY,TH,t,{pose:'idle',face:t>B.zum+1.2?'happy':'smile'},THOMAS.t1,1)
  dog(c,HANDX+WH*.55,WY+30,WH,t,{face:t>B.zum+1.8?'sleepy':'happy',flip:true,tilt:.15+.05*sin(t*1.6)},TW0+.04*sin(t*2));hallLight(c)
  for(let k=0;k<10;k++){const p=(t*.08+k*.1)%1;c.save();c.globalAlpha=.5*sin(p*PI);O(c,300+k*90+sin(t+k)*20,700+p*400,4,4,'#fff6d0',0);c.restore()}},
  {post:()=>{warm(c,520,300,1000,.7);vignette(c,.35)}})})
// ================================================================ KITCHEN — Lena eats (clean, morning)
const KC=KI.kitchenKind('clean','day'),KL='fresh',LX=1960
const kLight=(c,t)=>KI.kitchenLights(c,'clean',.35,t)
const eatN=(t)=>1-clamp((t-B.hunger)/(B.aber-B.hunger-.3))*.95
function lenaTable(c,t,face,bob=0){atTable(c,LX,t,{pose:'idle',face,tilt:bob},LENA.home);tableFront(c);plate(c,LX+10,KI.TABLE.top+18,.9,eatN(t));zettel(c,LX+190,KI.TABLE.top+20,.7)}
const wurstBowl=(c,t)=>{const s=KI.ksS(KI.BOWL[1]),h=.28*560*s;dog(c,KI.BOWL[0]+h*.95,KI.BOWL[1]+4,h,t,{face:'happy',flip:true,tilt:-.45+.07*sin(t*26)},TW0)}
// 10 · «In der Küche sitzt sie vor dem Teller von gestern.» wide → table
add(B.kueche-.06,B.hunger-.06,(c,t,u)=>{cam(c,KC,[1.0,1600,860],[1.3,1830,920],u,KL,()=>{
  wurstBowl(c,t);lenaTable(c,t,t<B.kueche+1.2?'sad':'neutral');kLight(c,t)})})
// 11 · «Sie hat so einen Hunger, dass sie ganz schnell ist.» medium, she eats fast (head bobs to the plate), plate empties
add(B.hunger-.06,B.weint-.08,(c,t,u)=>{cam(c,KC,[1.7,1950,1050],[1.85,1960,1040],u,KL,()=>{
  wurstBowl(c,t);const b=sin(t*15);lenaTable(c,t,b>0?'aah':'neutral',.07*Math.max(0,b));kLight(c,t)})})
// 12 · «Sie weint fast dabei.» close, slow, sad
add(B.weint-.08,B.aber-.06,(c,t,u)=>{cam(c,KC,[2.4,1960,1010],[2.7,1960,1005],u,KL,()=>{
  lenaTable(c,t,'sad',.03*Math.max(0,sin(t*6)));kLight(c,t)},{lin:1,post:()=>vignette(c,.5)})})
// ================================================================ BEDROOM — she packs anyway
const BK=BD.bedroomKind('day'),BL='fresh',CX=880,CY=1320
const bLight=(c,t)=>BD.bedroomLights(c,.35,t)
function packing(c,t,close){const lx=640,ly=1330
 openCase(c,CX,CY,.95,close,1);guy(c,lx,ly,560,t,{pose:close>0?'point':1?'point':'idle',face:'sad',flip:false},LENA.home)
 // clothes flying from her hand into the case
 if(close<=0)for(let k=0;k<3;k++){const p=((t-B.aber)*1.2+k/3)%1;if(p<0)continue;const x=mix(lx+120,CX-40+k*30,p),y=mix(ly-330,CY-90,p)-sin(p*PI)*80;c.save();c.translate(x,y);c.rotate(p*3);R(c,-30,-12,60,24,['#3e7ab0','#e0a83a','#f4f0ea'][k],4,6);c.restore()}}
// 13 · «Aber danach packt sie trotzdem ihren Koffer.»
add(B.aber-.06,B.q-.08,(c,t,u)=>{cam(c,BK,[1.0,1150,860],[1.15,1000,900],u,BL,()=>{packing(c,t,0);bLight(c,t)})})
// 14 · QUESTION 2 — slow push-in on the suitcase being closed; music pause keeps moving (she pulls the handle up)
add(B.q-.08,B.kommst-.04,(c,t,u)=>{cam(c,BK,[1.2,900,930],[1.6,820,960],u,BL,()=>{const cl=E((t-B.nach+.2)/.5)
  if(cl<1)packing(c,t,cl);else{guy(c,640,1330,560,t,{pose:'idle',face:'sad'},LENA.home);suitcase(c,CX+mix(0,-40,E((t-B.qe)/.8)),CY,.95)}
  bLight(c,t)},{lin:1})
 qcard(c,t,B.q+.02,B.kommst-.1)})
// ================================================================ KITCHEN — Thomas comes back, the truth
const DX=175,DY=1130
const thomasIn=(t)=>{const p=E((t-B.kommst)/2.3);return [mix(DX,880,p),mix(DY,1380,p)]}
const lenaStand=[1560,1262],LH=560*KI.ksS(1262)
function lenaS(c,t,o){guy(c,lenaStand[0],lenaStand[1],LH,t,{pose:'idle',...o},LENA.home);suitcase(c,lenaStand[0]+LH*.32,lenaStand[1]+4,LH*.36/300)}
function bags(c,x,y,s){shopBag(c,x-70*s,y,s*.9,0);shopBag(c,x+70*s,y,s*.85,1)}
// 15 · «Du kommst mit vollen Tüten rein und lächelst. Guten Morgen! Ich hab eingekauft.» wide
add(B.kommst-.04,B.sag-.1,(c,t,u)=>{cam(c,KC,[.92,1250,830],[1.0,1150,860],u,KL,()=>{
  const [x,y]=thomasIn(t),h=560*KI.ksS(y),walk=t<B.kommst+2.3,down=t>B.morgen-.15
  lenaS(c,t,{face:t>B.morgen?'annoyed':'surprised',flip:true})
  if(down)bags(c,1090,1395,.9)
  guy(c,x,y,h,t,{pose:walk?'walk':t>B.morgen&&t<B.einge?'wave':'idle',face:t<B.einge?'happy':'smile'},THOMAS.t1)
  if(!down){shopBag(c,x-h*.2,y-h*.28,.75*h/560,0);shopBag(c,x+h*.2,y-h*.28,.7*h/560,1)}
  kLight(c,t)})})
// 16 · «Sag mal, wo ist eigentlich unser Kühlschrank?» he points at the empty corner, camera pans to it
add(B.sag-.1,B.schaut2-.05,(c,t,u)=>{cam(c,KC,[1.3,1000,900],[1.45,760,870],u,KL,()=>{
  bags(c,1090,1395,.9);guy(c,880,1380,560,t,{pose:t>B.sag+.6?'point':'idle',face:t>B.kuehl?'surprised':'curious',flip:true},THOMAS.t1)
  kLight(c,t);light(c,KI.FRIDGE.cx,800,380,'#e8f0ff',.15)})
 kwI(c,t,B.kuehl,B.schaut2-.1,'KÜHLSCHRANK?',1140,240,96,'#ffffff','#cfe0ff')})
// 17 · «Sie schaut dich an, als wärst du verrückt geworden.» close on Lena
add(B.schaut2-.05,B.weisst-.3,(c,t,u)=>{cam(c,KC,[2.0,lenaStand[0]-30,lenaStand[1]-LH*.78],[2.3,lenaStand[0]-20,lenaStand[1]-LH*.8],u,KL,()=>{
  lenaS(c,t,{face:t<B.schaut2+1?'surprised':'annoyed'});kLight(c,t)},{lin:1})})
// 18 · Lena: «Du weißt es nicht mehr? Du warst betrunken.» over-shoulder two-shot
add(B.weisst-.3,B.verkauft-.1,(c,t,u)=>{cam(c,KC,[1.45,1420,930],[1.55,1460,930],u,KL,()=>{
  lenaS(c,t,{face:1?'aah':'annoyed',pose:t>B.betr?'point':'idle',flip:t>B.betr})
  guy(c,1020,1410,580,t,{pose:'idle',face:'worried',flip:false},THOMAS.t1);kLight(c,t)})})
// ---------- FLASHBACKS (cold, desaturated)
// 19 · «Du hast ihn verkauft.» old Thomas pushes the fridge out of the kitchen at night (hand truck), drunk grin
add(B.verkauft-.1,B.casino-.1,(c,t,u)=>{cam(c,KI.kitchenKind('messy','night'),[1.15,900,860],[1.25,800,880],u,'inside',()=>{
  const p=E((t-B.verkauft+.1)/1.4),fx=mix(560,330,p),y=1200,h=560*KI.ksS(y)
  handTruck(c,fx+h*.2,y,h*.95,-.22);fridgeOld(c,fx,y,h*.45,h*.92,-.22+.02*sin(t*9))
  guy(c,fx+h*.5,y+10,h,t,{pose:'walk',face:'grin',flip:true,tilt:-.1},THOMAS.t1)},{post:()=>cold(c,t)})
 kwI(c,t,B.verkauft+.05,B.casino-.15,'VERKAUFT',1150,250,110,'#ffffff','#cfe0ff')})
// 20 · «Fürs Casino.» Spielhalle: old Thomas at a slot machine, chips rain down
add(B.casino-.1,B.geld-.08,(c,t,u)=>{const [sx,sy,sh]=SP.slotSeat(1);cam(c,SP.spielhalleKind('night'),[1.5,1080,980],[1.7,1020,990],u,'inside',()=>{
  SP.slotLights(c,t);guy(c,sx,sy,sh,t,{pose:'idle',face:t<B.casino+.4?'grin':'shocked'},THOMAS.t1);SP.slotFront(c,t);SP.spielLights(c,1,'night',t);SP.smokeHaze(c,t)
  const cols=['#e5302a','#2f7de1','#2fa84f','#ffcf3f','#211424']
  for(let k=0;k<16;k++){const p=clamp((t-B.casino+.1)*1.3-k*.04);if(p<=0)continue;let x=700+((k*137)%640);if(Math.abs(x-sx)<110)x+=x<sx?-120:120;const y=600+p*p*700;chip(c,x,Math.min(y,1210-(k%3)*12),24,cols[k%5],t*9+k)}},{post:()=>cold(c,t,.3)})
 kwI(c,t,B.casino,B.geld-.12,'KASINO',1180,230,140,'#ffffff','#ffd34a')})
// 21 · «Wie unser ganzes Geld.» roulette: the croupier rakes the chips, banknotes fly away
add(B.geld-.08,B.auto-.26,(c,t,u)=>{const R2=SP.ROULETTE;cam(c,SP.spielhalleKind('night'),[1.5,1930,990],[1.6,1930,1000],u,'inside',()=>{
  const [cx,cy]=R2.croupier;sideP(c,'operator',cx,cy,560*SP.sS(cy),t,{pose:'point',face:'neutral',flip:true},{shirt:'#211424',shirtDark:'#140c18',pants:'#140c18',hair:'#1a1410'},'#140c18')
  SP.rouletteFront(c,t*3)
  const p=E((t-B.geld)/1.1);for(let k=0;k<7;k++)chip(c,mix(R2.cx+120,R2.cx-40,p)+k*16,R2.cy-10-(k%2)*8,18,['#e5302a','#ffcf3f','#2f7de1'][k%3],0)
  const [px,py]=R2.side[0];guy(c,px,py,560*SP.sS(py),t,{pose:'idle',face:'shocked'},THOMAS.t1)
  for(let k=0;k<6;k++){const q=clamp((t-B.geld-.1)*1.1-k*.08);if(q<=0)continue;note(c,px-60-q*520-k*30,py-300-q*420+sin(k+t*5)*30,.8,t*3+k)}
  SP.spielLights(c,1,'night',t);SP.smokeHaze(c,t)},{post:()=>cold(c,t,.3)})
 kwI(c,t,B.geld+.1,B.auto-.3,'ALLES GELD',1250,960,110,'#ffffff','#cfe0ff')})
// 22 · «Wie unser Auto.» street: their car is towed away
add(B.auto-.26,B.setzt-.04,(c,t,u)=>{const fk=FA.facadeKind('day'),v=FA.facadeView(c,fk,mix(1.7,1.8,E(u)),mix(1300,1360,E(u)),mix(1200,1210,E(u)));lookBg(c,'overcast');v.mid(()=>{
  const p=(t-B.auto+.26)/1.6,x=mix(900,1500,p),y=FA.LANE_ROAD+40,s=.95
  c.save();c.translate(x-40*s,y);c.rotate(-.12);FA.parkedCar(c,-150*s,0,s*.95,'#e8e2d4',1);c.restore();towTruck(c,x,y,s,t)});v.front();lookChars(c,'overcast');cold(c,t)
 kwI(c,t,B.auto-.1,B.setzt-.1,'AUTO WEG',1050,250,130,'#ffffff','#ffd34a')})
// ---------- back in the kitchen
// 23 · «Du setzt dich. Das… war ich nicht.» he drops onto the chair behind the table
add(B.setzt-.04,B.doch-.06,(c,t,u)=>{cam(c,KC,[1.4,1820,960],[1.55,1860,950],u,KL,()=>{
  const drop=E((t-B.setzt)/.35);lenaS(c,t,{face:'sad'})
  atTable(c,LX+40,t,{pose:'idle',face:t<B.war?'shocked':(t<WE('nicht',301)&&1)?'surprised':'sad'},THOMAS.t1,mix(-60,0,drop));tableFront(c);plate(c,LX+10,KI.TABLE.top+18,.9,.05);zettel(c,LX+190,KI.TABLE.top+20,.7)
  kLight(c,t)},{post:()=>vignette(c,.35)})})
// 24 · Lena «Doch. Du warst betrunken. Wie immer.» medium, looking down at him
add(B.doch-.06,B.haben-.06,(c,t,u)=>{cam(c,KC,[1.75,1600,940],[1.95,1610,930],u,KL,()=>{
  lenaS(c,t,{face:(t>B.doch&&t<B.doch+.4)||(t>B.doch+1&&t<B.immer+.4&&1)?'aah':'sad'});kLight(c,t)},{lin:1})})
// 25 · «Haben wir… gar kein Geld mehr?» close on Thomas at the table
add(B.haben-.06,B.nichts-.06,(c,t,u)=>{cam(c,KC,[2.1,LX+40,970],[2.3,LX+40,965],u,KL,()=>{
  atTable(c,LX+40,t,{pose:'idle',face:t<WE('mehr',307)&&1?'surprised':'worried'},THOMAS.t1);tableFront(c);plate(c,LX+10,KI.TABLE.top+18,.9,.05);kLight(c,t)},{lin:1,post:()=>vignette(c,.45)})})
// 26 · Lena «Nichts.» close-up of her tired face
add(B.nichts-.06,B.minus-.04,(c,t,u)=>{cam(c,KC,[2.6,lenaStand[0]-10,lenaStand[1]-LH*.85],[2.8,lenaStand[0]-10,lenaStand[1]-LH*.86],u,KL,()=>{
  lenaS(c,t,{face:t<B.nichts+.55?'aah':'sad'});kLight(c,t)},{lin:1,post:()=>vignette(c,.6)})})
// 27 · «Minus 120 Prozent.» wide hit: shake + red
add(B.minus-.04,B.t1,(c,t,u)=>{const k=t-B.minus,[sx,sy]=shake(t,k<.5?22*(1-k/.5):0)
 c.save();c.translate(sx,sy);cam(c,KC,[1.12,1650,880],[1.0,1600,860],u,'overcast',()=>{
  lenaS(c,t,{face:'sad'});atTable(c,LX+40,t,{pose:'idle',face:'sad'},THOMAS.t1);tableFront(c);plate(c,LX+10,KI.TABLE.top+18,.9,.05);zettel(c,LX+190,KI.TABLE.top+20,.7)
  wurstBowl(c,t);kLight(c,t)},{post:()=>vignette(c,.5)});c.restore()
 c.save();c.globalCompositeOperation='multiply';c.globalAlpha=.45*Math.exp(-Math.max(0,k)*1.6);c.fillStyle='#ff3030';c.fillRect(0,0,1920,1080);c.restore()
 vignette(c,.35*Math.exp(-Math.max(0,k)),'#7a0010')
 kwI(c,t,B.minus+.02,B.t1+1,'MINUS 120 %',960,880,150,'#ffb0a0','#ff2020')})
// ---------------------------------------------------------------- draw
export const SHOTLIST=S.map(s=>[+s.t0.toFixed(2),+s.t1.toFixed(2)])
export function draw(c,t){let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.fillStyle='#000';c.fillRect(0,0,1920,1080)
 c.save();s.draw(c,t,u);c.restore()
 if(i&&t<s.t0+.1){c.save();c.globalAlpha=.22*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}
 // hard white flash into / out of the flashback, hit on the drama
 flash(c,(t-(B.verkauft-.1))/.45);flash(c,(t-(B.setzt-.04))/.45);flash(c,(t-B.minus)/.35)}
export const part={t0:B.t0,t1:B.t1,draw}
