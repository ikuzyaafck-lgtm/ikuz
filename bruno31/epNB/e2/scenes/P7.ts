// epNB/e2 · P7 (315.9 → end ≈ 361.6 s): Samstag, breakfast → the bell rings → Kralle in the door (leather jacket, gold chain)
// → «KRALLE» hit → cold flashback Spielhalle (old Thomas takes 50.000 €) → envelopes «70.000 € ZURÜCK» → present: «Ich hab dir die
// 70.000 zurückgezahlt» → Kralle grins «Du warst betrunken …» → «200.000 €» hit → «BIS FREITAG» → «Sonst gehört mir die Wohnung»
// → he waves the signed paper → banking-app insert 1.003 € vs 200.000 € → kitchen: plate falls (crash), Lena heard everything
// → «10 %» red hit → QUESTION 3 «Was würdest du jetzt tun?» (slow push-in; 1 s music pause keeps moving)
// → CTA over a pull-out from the flat window to the night facade of Haus 12, Kralle's silhouette walks away; «FORTSETZUNG FOLGT».
// HUD (VERTRAUEN / KONTO) is global (lead) — top-left x<480,y<220 kept free. Times follow the VO via T.w. Lead adds the final fade.
import {DOG} from '../../doggate'
import {wurst} from '../../../core/actors'
import {shadow} from '../../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {flash,shake} from '../../../epMIL/hud'
import {THOMAS,LENA,person} from '../../chars'
import {kralle,KRALLE} from '../../cast'
import {kwI,guy,vignette,tint} from '../../t1/nb1kit'
import {kwPill,fat,sparkle,ringWaves} from '../../t2/props_n2'
import * as KI from '../../loc/flatNB_kitchen'
import * as DO from '../../loc/doorNB'
import * as SP from '../../loc/spielhalleNB'
import * as FA from '../../loc/houseFacadeNB'
const INK='#211424',F='Montserrat, sans-serif'
const E=(u)=>smooth(clamp(u))
const W=(s,a,n=1)=>T.w(s,a,n),WE=(s,a,n=1)=>T.we(s,a,n)
// ---------------------------------------------------------------- beats (final seconds)
const B={
 t0:315.9, es:W('Es',316.5), in:W('In',317.5), mit:W('Mit',320), kralle:W('Kralle',321.8), bei:W('Bei',322.5), fuers:W('Fürs',324.5),
 f50:W('50',325.5), euro50:W('Euro',326.3), s70:W('70',327.3), du1:W('Du',329.5), z2:W('zurückgezahlt',331.5), grinst:W('Kralle',332.8),
 warst:W('Du',334), erinn:W('Du',335.5), krieg:W('Ich',337.2), j200:W('200',337.7), bis:W('Bis',339), sonst:W('Sonst',340), hast:W('Du',342),
 rech:W('Du',343.5), konto:W('Konto',344.5), k1003:W('1',345), euroK:W('Euro',346.3), kueche:W('In',347.2), faellt:W('fällt',347.7), boden:W('Boden',348.5),
 lena:W('Lena',349.2), p10:W('10',351), q:W('Was',352.3), qe:WE('tun',353), teil:W('Teil',354.5), abo:W('Abonnier',356.2), aus:WE('ausgeht',358),
 t1:T.end}
const FF=B.t1-1.5                                   // «FORTSETZUNG FOLGT» for the last 1.5 s
// ---------------------------------------------------------------- small props (episode-only, ink outline)
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6,rot=0)=>{c.beginPath();c.ellipse(x,y,a,b,rot,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const L=(c,col,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
const PG=(c,f,l,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.lineJoin='round';c.stroke()}}
const TX=(c,s,x,y,n,f,k:any=INK,font='900 ')=>{c.save();c.font=font+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.18;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y);c.restore()}
// banknote / bundle of notes (50 €, banded)
function note(c,x,y,s,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);R(c,-70,-36,140,72,'#ff9a6a',5,6);O(c,0,0,22,22,'#ffffff88',3);TX(c,'50',-40,0,26,'#fff');TX(c,'€',42,0,26,'#fff');c.restore()}
function bundle(c,x,y,s,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);for(let k=4;k>=0;k--){R(c,-70+k*2,-36-k*7,140,72,k?'#f08a5a':'#ff9a6a',4,6)}R(c,-16,-66,32,78,'#f4f0ea',4,3);O(c,40,-30,16,16,'#ffffff66',0);c.restore()}
// casino chip
function chip(c,x,y,r,col,spin=0){c.save();c.translate(x,y);c.scale(Math.max(.15,Math.abs(cos(spin))),1);O(c,0,0,r,r,col,Math.max(3,r*.16))
 for(let k=0;k<6;k++){const a=k/6*2*PI;c.save();c.rotate(a);R(c,-r*.12,-r*.98,r*.24,r*.3,'#ffffff',0);c.restore()}O(c,0,0,r*.6,r*.6,'#ffffff',Math.max(2,r*.08));O(c,0,0,r*.45,r*.45,col,0);c.restore()}
// brown envelope with money peeking out
function envelope(c,x,y,s,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);R(c,-20,-62,110,40,'#ff9a6a',4,4);R(c,-80,-50,160,100,'#d8b070',5,6);PG(c,'#c89a58',4,-80,-50,0,6,80,-50);c.restore()}
// the signed paper («VERTRAG», a stamp and a signature), s 1 ≈ 230 px tall
function contract(c,x,y,s,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round'
 R(c,-85,-115,170,230,'#fffdf4',5,6);TX(c,'VERTRAG',0,-86,26,INK,0);for(let k=0;k<5;k++)L(c,'#9aa3ad',4,-62,-50+k*22,62-(k%2)*24,-50+k*22)
 c.beginPath();c.moveTo(-60,78);c.bezierCurveTo(-40,40,-30,100,-10,70);c.bezierCurveTo(5,48,15,95,40,64);c.lineTo(62,74);c.lineWidth=5;c.strokeStyle='#2f6ad8';c.stroke()
 L(c,INK,3,-66,92,66,92);c.save();c.globalAlpha=.75;O(c,48,40,24,24,'',4);c.strokeStyle='#e5302a';c.stroke();c.restore();c.restore()}
// plate (falls), shards on the floor
function plateP(c,x,y,s,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);O(c,0,0,70,18,'#fbfbf6',5);O(c,0,-2,46,10,'#eef0ea',3);O(c,-14,-4,14,5,'#e8b84a',0);c.restore()}
function shards(c,x,y,s,u){if(u<=0)return;c.save();c.translate(x,y);c.scale(s,s);const k=E(u/.25)
 for(let i=0;i<9;i++){const a=i*2.3,d=(40+i*14)*k,px=cos(a)*d*1.6,py=sin(a)*d*.35;c.save();c.translate(px,py);c.rotate(a);PG(c,'#fbfbf6',3,-18,-4,14,-8,20,4,-10,7);c.restore()}c.restore()}
// cold, desaturated flashback grade + film flicker (screen space)
function cold(c,t){c.save();c.globalCompositeOperation='saturation';c.globalAlpha=.78;c.fillStyle='#808080';c.fillRect(0,0,1920,1080)
 c.globalCompositeOperation='multiply';c.globalAlpha=.5;c.fillStyle='#8fa6cc';c.fillRect(0,0,1920,1080)
 c.globalCompositeOperation='source-over';c.globalAlpha=.05+.04*sin(t*61);c.fillStyle='#ffffff';c.fillRect(0,0,1920,1080)
 c.globalAlpha=.25;for(let k=0;k<3;k++){const x=((t*977+k*613)%1920);c.fillStyle='#ffffff';c.fillRect(x,0,2,1080)}c.restore();vignette(c,.75,'#05070f')}
function redHit(c,k){c.save();c.globalCompositeOperation='multiply';c.globalAlpha=.45*Math.exp(-Math.max(0,k)*1.6);c.fillStyle='#ff3030';c.fillRect(0,0,1920,1080);c.restore()
 vignette(c,.35*Math.exp(-Math.max(0,k)),'#7a0010')}
// question card: 2 big lines over a darkened, still-moving shot
function qcard(c,t,t0,t1){if(t<t0||t>t1)return;const a=E((t-t0)/.3)*(1-E((t-t1+.3)/.3))
 c.save();c.globalAlpha=a*.45;c.fillStyle='#07040c';c.fillRect(0,0,1920,1080);c.restore()
 c.save();c.globalAlpha=a;const y=790+(1-E((t-t0)/.35))*60;c.translate(960,y);c.rotate(-.012);R(c,-720,-140,1440,280,'#fffaf0',10,36);R(c,-720,-205,300,84,'#FF6B62',8,24);TX(c,'FRAGE',-570,-163,48,'#fff')
 TX(c,'Was würdest du',0,-52,104,INK,0);c.globalAlpha=a*E((t-W('du',352.8)+.1)/.25);TX(c,'jetzt tun?',0,62,104,'#c4001a',0);c.restore()}
// banking app on a big phone (screen space): balance 1.003 € → red «200.000 €» needed
function bankPhone(c,t,u0,x,y,s=1){if(u0<0)return;const k=E(u0/.3),cnt=Math.round(1003*E((t-B.k1003+.1)/.6)),red=t-B.euroK
 c.save();c.translate(x,y+(1-k)*520);c.scale(s,s);c.rotate(-.03);c.globalAlpha=k
 R(c,-230,-400,460,800,'#1a1a24',10,60);R(c,-206,-370,412,740,'#f4f6fa',5,38)
 R(c,-206,-370,412,120,'#2a9d8f',0,36);c.fillStyle='#2a9d8f';c.fillRect(-206,-300,412,50);TX(c,'MEINE BANK',0,-300,36,'#ffffff',0)
 TX(c,'Kontostand',0,-190,34,'#5a6070',0,'700 ')
 TX(c,(cnt>=1000?Math.floor(cnt/1000)+'.'+String(cnt%1000).padStart(3,'0'):String(cnt))+' €',0,-115,88,'#22b14c',0,'900 italic ')
 L(c,'#d8dce4',4,-170,-50,170,-50)
 for(let i=0;i<3;i++){R(c,-176,-20+i*74,352,60,'#ffffff',3,14);O(c,-140,10+i*74,18,18,['#ffd23a','#7fc8ff','#e5302a'][i],3);L(c,'#9aa3ad',6,-108,4+i*74,40,4+i*74);TX(c,['+100 €','+100 €','−20 €'][i],120,10+i*74,26,i===2?'#c4001a':'#22b14c',0)}
 if(red>0){const a=E(red/.2),b=1+.15*Math.exp(-red*8)*sin(red*30);c.save();c.globalAlpha=k*a;c.translate(0,280);c.scale(b,b);R(c,-190,-62,380,124,'#ffe0e0',6,22);TX(c,'Fehlen:',0,-28,30,'#c4001a',0,'800 ');TX(c,'198.997 €',0,20,52,'#c4001a',0,'900 italic ');c.restore()}
 c.restore()}
// end card «TEIL 3 KOMMT BALD» + red «ABONNIEREN» pill with a bell, clicked by a little hand cursor
function endCard(c,t){const a=E((t-B.teil)/.3)*(1-E((t-FF+.1)/.3));if(a<=0)return
 c.save();c.globalAlpha=a;const pop=1+.08*Math.exp(-(t-B.teil)*6)*sin((t-B.teil)*24);c.translate(960,330);c.scale(pop,pop);c.rotate(-.015)
 R(c,-560,-120,1120,240,'rgba(16,10,28,.82)',10,40);R(c,-546,-106,1092,212,'',4,32);c.strokeStyle='#ffd34a';c.lineWidth=4;c.stroke()
 fat(c,'TEIL 3 KOMMT BALD',0,4,118,'#ffd23a');c.restore()
 const pa=E((t-B.abo+.1)/.25)*(1-E((t-FF+.1)/.3));if(pa<=0)return
 const pr=t-(B.abo+.75),press=pr>0&&pr<.22?.9:1,subbed=false
 c.save();c.globalAlpha=pa;c.translate(960,560);const sc=1.35*(.7+.3*E((t-B.abo+.1)/.2))*press;c.scale(sc,sc)
 c.font='900 64px '+F;const w=c.measureText(subbed?'ABONNIERT':'ABONNIEREN').width+190
 R(c,-w/2,-62,w,124,subbed?'#8a8a94':'#e5302a',9,62)
 c.save();c.translate(-w/2+70,0);c.rotate(pr>0?.3*sin(pr*22)*Math.exp(-pr*3):0);PG(c,'#ffd23a',4,-22,18,-16,-14,0,-26,16,-14,22,18);O(c,0,26,8,8,'#ffd23a',4);c.restore()
 c.textAlign='left';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=12;c.strokeStyle='#130f1b';c.strokeText(subbed?'ABONNIERT':'ABONNIEREN',-w/2+120,4);c.fillStyle='#fff';c.fillText(subbed?'ABONNIERT':'ABONNIEREN',-w/2+120,4)
 c.restore()
 // hand cursor flies in and taps
 const hc=E((t-B.abo-.2)/.5),hx=mix(1600,1180,hc),hy=mix(950,620,hc)+(press<1?10:0);if(t>B.abo+.2&&t<B.abo+1.6){c.save();c.globalAlpha=pa*(1-E((t-B.abo-1.3)/.3));c.translate(hx,hy);c.rotate(-.35)
  R(c,-16,-10,32,80,'#ffffff',5,14);R(c,-40,40,80,70,'#ffffff',5,22);c.restore()}}
// ---------------------------------------------------------------- camera helper
function cam(c,kind,a,b,u,LK,mid,o:any={}){const k=(o.lin?clamp(u):E(u)),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0);lookBg(c,LK);o.far&&v.far(()=>o.far(v));o.pre&&o.pre(v);v.mid(()=>mid(v));v.front();lookChars(c,LK);o.post&&o.post(v);return v}
const S:any[]=[]
const add=(t0,t1,draw)=>S.push({t0,t1,draw:(c,t,u)=>{(globalThis as any).__SHOT=[t0,t1];return draw(c,t,u)}})
const talk=(t,a,b,rate=6)=>t>a&&t<b&&Math.floor(t*rate)%3!==0
// ================================================================ KITCHEN — Saturday breakfast (clean, day)
const KC=KI.kitchenKind('clean','day'),KL='fresh'
const kLight=(c,t)=>KI.kitchenLights(c,'clean',.35,t)
function tableFront(c){const TB=KI.TABLE
 PG(c,'#f6f2ea',6,TB.x0+40,TB.top,TB.x1-40,TB.top,TB.x1,TB.top+40,TB.x0,TB.top+40)
 c.save();c.beginPath();c.moveTo(TB.x0+40,TB.top);c.lineTo(TB.x1-40,TB.top);c.lineTo(TB.x1,TB.top+40);c.lineTo(TB.x0,TB.top+40);c.closePath();c.clip();for(let x=TB.x0-40;x<TB.x1+40;x+=40)R(c,x,TB.top,20,60,'#e5302a66',0);c.restore()
 R(c,TB.x0,TB.top+40,TB.x1-TB.x0,50,'#f6f2ea',5);for(let x=TB.x0;x<TB.x1;x+=40)R(c,x,TB.top+40,20,50,'#e5302a66',0)
 for(const x of [TB.x0+30,TB.x1-30])L(c,'#5a361e',10,x,TB.top+90,x,TB.top+170)}
const SEAT_Y=1290,SEAT_H=560*KI.ksS(1130)
function atTable(c,x,t,o,Lk){c.save();c.beginPath();c.rect(x-600,0,1200,KI.TABLE.top+8);c.clip();person(c,x,SEAT_Y,SEAT_H,t,o,Lk);c.restore()}
function mug(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);R(c,-22,-44,44,44,'#e5302a',4,6);O(c,26,-24,12,14,'',5);c.restore()}
const wurstBowl=(c,t)=>{const s=KI.ksS(KI.BOWL[1]),h=.28*560*s,x=KI.BOWL[0]+h*.95;DOG()&&shadow(c,x,KI.BOWL[1]+4,h*.6);wurst(c,x,KI.BOWL[1]+4,h,t,{face:'happy',flip:true,tilt:-.45+.07*sin(t*26)})}
// 1 · «Samstag.» wide warm breakfast: Thomas + Lena at the table, Wurst eats
add(B.t0,B.es-.06,(c,t,u)=>{cam(c,KC,[1.12,1560,860],[1.2,1690,880],u,KL,()=>{
  wurstBowl(c,t);atTable(c,1990,t,{pose:'idle',face:'smile'},THOMAS.t2);atTable(c,2230,t,{pose:'idle',face:'happy',flip:true},LENA.home);tableFront(c)
  plateP(c,1995,KI.TABLE.top+16,.8);plateP(c,2225,KI.TABLE.top+16,.8);mug(c,2110,KI.TABLE.top+24,.8);kLight(c,t)})
 kwPill(c,t,B.t0+.05,B.es-.05,'SAMSTAG',700,880,80,'#ffd23a','#211424')})
// ================================================================ DOOR (hallway, inside)
const OPEN=(t)=>E((t-B.in+.1)/.5)
const KX=DO.VIS_X,KY=DO.VIS_Y,KH=800
function doorShot(c,t,a,b,u,o:any={}){const op=o.closed?0:OPEN(t),k=o.lin?clamp(u):E(u)
 const v=view2(c,'doorNB',mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k));lookBg(c,o.L||'inside')
 v.far(()=>{if(op>0&&!o.noK){const kx=KX+(o.kdx||0);kralle(c,kx,KY,KH,t,{pose:o.kpose||'idle',face:o.kface||'smug',flip:true});o.kprop&&o.kprop(kx)}})
 DO.doorFront(c,v)
 v.mid(()=>{DO.doorLeaf(c,op);o.ring&&o.ring()
  if(!o.noT){const [tx,ty]=o.tpos||DO.SPOTS.thomas;guy(c,tx,ty,640,t,{pose:o.tpose||'idle',face:o.tface||'shocked',flip:o.tflip},o.tlook||THOMAS.t2)}
  if(!o.noW){const [wx,wy]=DO.SPOTS.wurst;DOG()&&shadow(c,wx,wy,80);wurst(c,wx,wy,180,t,{pose:o.wpose||'idle',face:o.wface||'listening'})}})
 v.front();lookChars(c,o.L||'inside');DO.doorLights(c,v,0,op);return v}
// 2 · «Es klingelt.» bell rings, Thomas comes in from the left, Wurst barks at the door
add(B.es-.06,B.in-.06,(c,t,u)=>{const p=E((t-B.es)/.8);doorShot(c,t,[.9,1250,885],[.96,1270,880],u,{closed:1,tpos:[mix(420,820,p),1440],tpose:p<1?'walk':'idle',tface:'curious',
  wpose:'bark',wface:'bark',ring:()=>{ringWaves(c,DO.BELL[0],DO.BELL[1]+30,1.3,(t-B.es-.1)/.5);ringWaves(c,DO.BELL[0],DO.BELL[1]+30,1.3,(t-B.es-.3)/.5)}})})
// 3 · «In der Tür steht ein Mann in Lederjacke.» the door swings open: Kralle in the stairwell light
add(B.in-.06,B.mit-.06,(c,t,u)=>{doorShot(c,t,[.95,1300,840],[1.12,1300,800],u,{tface:OPEN(t)>.5?'shocked':'curious',wpose:OPEN(t)>.5?'bark':'idle',wface:OPEN(t)>.5?'scared':'listening',kface:'smug'})})
// 4 · «Mit einer dicken Goldkette.» tilt down onto the chain, it sparkles
add(B.mit-.06,B.kralle-.06,(c,t,u)=>{const v=doorShot(c,t,[1.9,1310,760],[2.05,1310,720],u,{noT:1,noW:1,kface:'smug',lin:1})
 v.far(()=>{sparkle(c,KX-30,KY-KH*.6+40,90,((t-B.mit)%1.1)/.8);sparkle(c,KX+40,KY-KH*.525,60,((t-B.mit-.5)%1.1)/.8);light(c,KX,KY-KH*.53,80,'#fff2a0',.4+.3*sin(t*12))})})
// 5 · «Kralle.» big name hit: snap zoom on his face, shake
add(B.kralle-.06,B.bei-.06,(c,t,u)=>{const k=t-B.kralle,[sx,sy]=shake(t,k<.4&&k>0?16*(1-k/.4):0)
 c.save();c.translate(sx,sy);doorShot(c,t,[2.5,1310,690],[2.35,1310,700],u,{noT:1,noW:1,kface:'sly'});c.restore()
 c.save();c.globalCompositeOperation='multiply';c.globalAlpha=.3*Math.exp(-Math.max(0,k)*2);c.fillStyle='#ff5040';c.fillRect(0,0,1920,1080);c.restore();vignette(c,.45)
 kwI(c,t,B.kralle+.02,B.bei+.1,'KRALLE',960,880,190,'#ffd23a','#ff9a00')})
// ================================================================ FLASHBACK (cold) — Spielhalle
const SPK=SP.spielhalleKind('night')
const FTY=1300,FTH=560*SP.sS(1300),FKX=1360
// 6 · «Bei ihm hat Thomas Geld geliehen.» old drunk Thomas, Kralle hands him a bundle of notes
add(B.bei-.06,B.fuers-.06,(c,t,u)=>{cam(c,SPK,[1.2,1180,900],[1.32,1220,920],u,'inside',()=>{
  SP.slotLights(c,t);const p=E((t-B.bei-.3)/.9)
  guy(c,1020,FTY,FTH,t,{pose:'idle',face:'dizzy',tilt:.06*sin(t*2.5)},THOMAS.t1)
  kralle(c,FKX,FTY,FTH*1.05,t,{pose:'point',face:'smug',flip:true})
  bundle(c,mix(FKX-FTH*.36,1020+FTH*.2,p),FTY-mix(FTH*.52,FTH*.4,p)+sin(p*PI)*-40,.75,-.1);if(p>.95)bundle(c,1020+FTH*.2,FTY-FTH*.4-12,.75,.15)
  SP.spielLights(c,1,'night',t);SP.smokeHaze(c,t)},{post:()=>cold(c,t)})
 kwI(c,t,B.bei+.4,B.fuers-.1,'GELD GELIEHEN',1150,250,100,'#ffffff','#cfe0ff')})
// 7 · «Fürs Casino.» at the slot machine, chips rain
add(B.fuers-.06,B.f50-.06,(c,t,u)=>{const [sx,sy,sh]=SP.slotSeat(1);cam(c,SPK,[1.5,1080,980],[1.68,1030,990],u,'inside',()=>{
  SP.slotLights(c,t);guy(c,sx,sy,sh,t,{pose:'idle',face:'grin'},THOMAS.t1);SP.slotFront(c,t);SP.spielLights(c,1,'night',t);SP.smokeHaze(c,t)
  const cols=['#e5302a','#2f7de1','#2fa84f','#ffcf3f','#211424']
  for(let k=0;k<14;k++){const p=clamp((t-B.fuers+.1)*1.4-k*.04);if(p<=0)continue;const x=760+((k*137)%560),y=600+p*p*700;chip(c,x,Math.min(y,1210-(k%3)*12),24,cols[k%5],t*9+k)}},{post:()=>cold(c,t)})
 kwI(c,t,B.fuers+.05,B.f50-.1,'KASINO',1180,230,140,'#ffffff','#ffd34a')})
// 8 · «50.000 Euro.» wider: notes fly around Kralle and Thomas, big number
add(B.f50-.06,B.s70-.06,(c,t,u)=>{cam(c,SPK,[1.05,1250,860],[1.0,1230,850],u,'inside',()=>{
  SP.slotLights(c,t);guy(c,1020,FTY,FTH,t,{pose:'wave',face:'laugh',tilt:.06*sin(t*2.5)},THOMAS.t1);kralle(c,FKX,FTY,FTH*1.05,t,{pose:'idle',face:'grin',flip:true})
  for(let k=0;k<12;k++){const p=((t-B.f50)*.7+k/12)%1;note(c,820+((k*211)%760)+sin(t*2+k)*30,520+p*760,.7,t*2+k)}
  SP.spielLights(c,1,'night',t);SP.smokeHaze(c,t)},{post:()=>cold(c,t)})
 kwI(c,t,B.f50,B.s70-.1,'50.000 €',960,270,170,'#ffffff','#ffd34a')})
// 9 · «70.000 hat er schon zurückgezahlt.» stairwell, old Thomas hands envelope after envelope — counter climbs
const PAY=[0,.65,1.3]
add(B.s70-.06,B.du1-.06,(c,t,u)=>{doorShot(c,t,[1.05,1200,960],[1.12,1230,980],u,{L:'inside',tpos:[880,1440],tface:'sad',tlook:THOMAS.t1,noW:1,kface:'grin',kpose:'point',
  kprop:(kx)=>{const n=PAY.filter(d=>t>B.s70+d+.3).length;for(let i=0;i<n;i++)envelope(c,kx-KH*.2,KY-KH*.42-i*24,.75,-.1+i*.08)}})
 const n=PAY.filter(d=>t>B.s70+d).length;for(const d of PAY){const p=(t-B.s70-d)/.35;if(p>0&&p<1){envelope(c,mix(780,1080,E(p)),mix(700,610,E(p)),1.1,-.1)}}
 cold(c,t);const val=['20.000','45.000','70.000'][Math.max(0,n-1)]
 if(n>0)kwI(c,t,B.s70,B.du1+.2,'ZURÜCK: '+val+' €',960,900,110,'#ffffff','#9affb0')})
// ================================================================ DOOR — present
// 10 · «Ich hab dir die 70.000 zurückgezahlt.» two-shot, Thomas protests
add(B.du1-.06,B.grinst-.06,(c,t,u)=>{doorShot(c,t,[1.25,1080,880],[1.32,1120,870],u,{tpos:[860,1440],tpose:t>B.du1+.6&&t<B.z2+.6?'point':'idle',tface:talk(t,B.du1,WE('zurückgezahlt',331.5))?'talk':'annoyed',kface:'smug',wface:'sulky'})})
// 11 · «Kralle grinst.» close on him
add(B.grinst-.06,B.warst-.06,(c,t,u)=>{doorShot(c,t,[2.2,1310,700],[2.35,1300,690],u,{noT:1,noW:1,kface:t>B.grinst+.35?'grin':'smug',lin:1})})
// 12 · «Du warst betrunken. Du erinnerst dich an gar nichts.» over Thomas, Kralle taps his own temple → point
add(B.warst-.06,B.krieg-.06,(c,t,u)=>{doorShot(c,t,[1.5,1180,820],[1.6,1220,800],u,{tpos:[900,1440],tface:t<B.erinn?'surprised':'worried',noW:1,kpose:t>B.erinn?'point':'idle',
  kface:talk(t,B.warst,WE('nichts',336.5))?'talk':'grin'})})
// 13 · «Ich krieg 200.000.» close + big number hit
add(B.krieg-.06,B.bis-.06,(c,t,u)=>{const k=t-B.j200,[sx,sy]=shake(t,k>0&&k<.45?18*(1-k/.45):0)
 c.save();c.translate(sx,sy);doorShot(c,t,[1.9,1310,730],[2.1,1310,710],u,{noT:1,noW:1,kpose:'point',kface:talk(t,B.krieg,WE('000',338))?'talk':'sly',lin:1});c.restore();vignette(c,.4)
 kwI(c,t,B.j200,B.bis+.1,'200.000 €',960,880,190,'#ffb0a0','#ff2020')})
// 14 · «Bis nächsten Freitag.» Thomas close: shock
add(B.bis-.06,B.sonst-.06,(c,t,u)=>{doorShot(c,t,[2.2,1000,900],[2.4,1000,890],u,{tpos:[820,1440],tface:'shocked',noW:1,noK:0,lin:1});vignette(c,.45)
 kwPill(c,t,B.bis+.02,B.sonst+.1,'BIS FREITAG',1460,800,90)})
// 15 · «Sonst gehört mir die Wohnung.» wide, Kralle looks past him into the flat, Wurst growls
add(B.sonst-.06,B.hast-.06,(c,t,u)=>{doorShot(c,t,[1.02,1250,820],[.94,1300,830],u,{tface:'scared',kpose:'point',kface:talk(t,B.sonst,WE('Wohnung',341))?'talk':'sly',wpose:'bark',wface:'bark'})})
// 16 · «Du hast sie mir unterschrieben.» he waves the signed paper at the camera
add(B.hast-.06,B.rech-.06,(c,t,u)=>{const v=doorShot(c,t,[1.6,1290,740],[1.72,1300,730],u,{noT:1,noW:1,kface:talk(t,B.hast,WE('unterschrieben',342.5))?'talk':'grin',kpose:'point',lin:1})
 v.far(()=>{const p=E((t-B.hast)/.35);contract(c,KX-KH*.24,KY-KH*.46-p*60,1.15,.12*sin(t*7)*p)})})
// 17 · «Du rechnest …» Thomas pulls out his phone (blurred, Kralle waits) → banking app 1.003 € vs 200.000 €
add(B.rech-.06,B.kueche-.06,(c,t,u)=>{doorShot(c,t,[1.35,1080,860],[1.45,1060,860],u,{tpos:[860,1440],tpose:'phone',tface:'worried',kface:'smug',noW:1})
 const ph=t-B.konto+.25;if(ph>0){c.save();c.globalAlpha=.55*E(ph/.3);c.fillStyle='#07040c';c.fillRect(0,0,1920,1080);c.restore()}
 bankPhone(c,t,ph,1240,560,1.12)
 kwI(c,t,B.euroK+.1,B.kueche+.1,'200.000 €?',560,330,120,'#ffb0a0','#ff2020')})
// ================================================================ KITCHEN — Lena heard everything
const LS=[1560,1262],LHH=560*KI.ksS(1262)
const DROP=(t)=>clamp((t-B.faellt)/.42)
function lenaPlate(c,t,face){const d=DROP(t),hy=LS[1]-LHH*.42
 guy(c,LS[0],LS[1],LHH,t,{pose:'idle',face},LENA.home)
 if(d<1){const y=mix(hy,LS[1]+6,d*d);plateP(c,LS[0]+LHH*.24+d*20,y,.9,d*2.4)}
 shards(c,LS[0]+LHH*.3,LS[1]+14,1,(t-B.faellt-.42)/.6)}
// 18 · «In der Küche fällt ein Teller zu Boden.» wide, Lena by the worktop — the plate slips and shatters
add(B.kueche-.06,B.lena-.06,(c,t,u)=>{const k=t-B.faellt-.42,[sx,sy]=shake(t,k>0&&k<.35?12*(1-k/.35):0)
 c.save();c.translate(sx,sy);cam(c,KC,[1.25,1450,900],[1.35,1500,920],u,KL,()=>{wurstBowl(c,t);lenaPlate(c,t,t<B.faellt+.3?'shocked':'scared');kLight(c,t)});c.restore()
 kwPill(c,t,B.faellt+.42,B.lena+.05,'KLIRR!',1200,280,70,'#ffd23a','#e5302a')})
// 19 · «Lena hat alles gehört.» slow push-in on her shocked face
add(B.lena-.06,B.p10-.06,(c,t,u)=>{cam(c,KC,[2.2,LS[0],LS[1]-LHH*.8],[2.6,LS[0],LS[1]-LHH*.82],u,KL,()=>{lenaPlate(c,t,'shocked');kLight(c,t)},{lin:1,post:()=>vignette(c,.55)})})
// 20 · «10 Prozent.» red hit, wide: Lena at the shards, Thomas (back in the doorway) turns
add(B.p10-.06,B.q-.06,(c,t,u)=>{const k=t-B.p10,[sx,sy]=shake(t,k>0&&k<.5?20*(1-k/.5):0)
 c.save();c.translate(sx,sy);cam(c,KC,[1.04,1080,850],[1.0,1050,840],u,'overcast',()=>{
  guy(c,KI.DOORK.x0+135,1120,560*KI.ksS(1120),t,{pose:'idle',face:'shocked'},THOMAS.t2);lenaPlate(c,t,'sad');kLight(c,t)},{post:()=>vignette(c,.5)});c.restore()
 redHit(c,k);kwI(c,t,B.p10+.02,B.q+.1,'10 %',760,420,190,'#ffb0a0','#ff2020')})
// 21 · QUESTION 3 — slow push-in on Thomas in the hallway, the door still open, Kralle walks off into the stairwell
add(B.q-.06,B.teil-.06,(c,t,u)=>{const p=E((t-B.q)/2.2)
 doorShot(c,t,[1.3,1000,1020],[1.6,960,1000],u,{tpos:[880,1440],tface:t<B.qe?'worried':'think',kpose:'walk',kface:'smug',kdx:mix(0,520,p),wpose:'idle',wface:'sad',lin:1})
 qcard(c,t,B.q+.02,B.teil-.1)})
// ================================================================ CTA — pull-out of the flat window, night facade of Haus 12
const FK=FA.facadeKind('night')
let sil:any=null
function silhouette(c,x,y,h,t,o){ // Kralle as a dark silhouette with a thin cold rim
 const m=c.getTransform(),sc=Math.hypot(m.a,m.b),W2=Math.ceil(h*1.4*sc),H2=Math.ceil(h*1.3*sc);if(!sil)sil=document.createElement('canvas');if(sil.width<W2)sil.width=W2;if(sil.height<H2)sil.height=H2
 const g=sil.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,sil.width,sil.height);g.setTransform(sc,0,0,sc,0,0);person(g,h*.7,h*1.25,h,t,o,KRALLE)
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='#07060e';g.globalAlpha=.88;g.fillRect(0,0,W2,H2);g.globalCompositeOperation='source-over';g.globalAlpha=1
 c.save();c.setTransform(1,0,0,1,0,0);c.filter='drop-shadow(0 0 5px #ffd890) drop-shadow(0 0 2px #fff1c8)';c.drawImage(sil,0,0,W2,H2,m.a*(x-h*.7)+m.e,m.d*(y-h*1.25)+m.f,W2,H2);c.restore()}
add(B.teil-.06,B.t1+.5,(c,t,u)=>{const k=E((t-B.teil+.06)/3.8),Z=mix(3.4,.95,k),fx=mix(FA.WIN_FLAT.cx,1400,k),fy=mix(FA.WIN_FLAT.cy,880,k)+sin(t*.6)*4
 const v=FA.facadeView(c,FK,Z,fx,fy);lookBg(c,'night')
 v.mid(()=>{FA.facadeLights(c,'night',1,t)
  // Kralle walks out of the door and away to the right along the far sidewalk
  const w=clamp((t-B.teil-.2)/6.4),x=w<.3?mix(1300,1420,w/.3):mix(1420,2250,(w-.3)/.7),y=w<.3?mix(FA.DOORSTEP[1],1380,E(w/.3)):1380,h=560*FA.fcS(y)
  if(y<1290){silhouette(c,x,y,h,t,{pose:'walk',face:'smug'});FA.facadeCarsOver(c,'night')}else{FA.facadeCarsOver(c,'night');shadow(c,x,y,h*.22);silhouette(c,x,y,h,t,{pose:'walk',face:'smug'});light(c,x-h*.2,y-h*.6,h*.9,'#ffd890',.25)}})
 v.front();lookChars(c,'evening');vignette(c,.3)
 endCard(c,t)
 if(t>FF){const a=E((t-FF)/.3);c.save();c.globalAlpha=a*.35;c.fillStyle='#07040c';c.fillRect(0,0,1920,1080);c.restore();kwI(c,t,FF,B.t1+1,'FORTSETZUNG FOLGT',960,500,140,'#ffffff','#ffd23a')}})
// ---------------------------------------------------------------- draw
export const SHOTLIST=S.map(s=>[+s.t0.toFixed(2),+s.t1.toFixed(2)])
export function draw(c,t){let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.fillStyle='#000';c.fillRect(0,0,1920,1080)
 c.save();s.draw(c,t,u);c.restore()
 if(i&&t<s.t0+.1){c.save();c.globalAlpha=.22*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}
 // hard white flashes: into / out of the flashback, the name hit, the window pull-out
 flash(c,(t-(B.bei-.06))/.45);flash(c,(t-(B.du1-.06))/.45);flash(c,(t-B.kralle)/.3);flash(c,(t-(B.teil-.06))/.4)}
export const part={t0:B.t0,t1:B.t1,draw}
