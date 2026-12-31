// epNB/e3 · P4 (160.7 → 199.6 s): night at home after the registration.
// facade «FREITAG 12 UHR» → living room: Thomas proudly shows the Anmeldung → Lena shouts (close-up = peak) → bedroom door slams
// (dust, shake) → hallway «10 PROZENT» → phone rings «KRALLE» → split screen with Kralle in his car «FREITAG 13 UHR» → Lena in the
// doorway «Sie nehmen uns die Wohnung?» → «100.000 €» → long pause (Wurst looks from one to the other) → «Okay. Ein letztes Mal.»
// (she takes the paper) → QUESTION 2 card over a slow push-in (+1 s music pause, picture keeps moving).
// Locations: houseFacadeNB (night), flatNB_living (night), bedroomNB (night), cityRainNB (night, Kralle's car). HUD is global.
import {DOG} from '../../doggate'
import {wurst} from '../../../core/actors'
import {shadow,text} from '../../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {shake} from '../../../epMIL/hud'
import {dust} from '../../../epMIL/props'
import {person,THOMAS,LENA} from '../../chars'
import {kralle} from '../../cast'
import {kwI,vignette} from '../../t1/nb1kit'
import {ringWaves} from '../../t2/props_n2'
import * as LV from '../../loc/flatNB_living'
import * as BD from '../../loc/bedroomNB'
import * as FA from '../../loc/houseFacadeNB'
import * as CR from '../../loc/cityRainNB'
const INK='#211424',F='Montserrat, sans-serif'
const E=(u)=>smooth(clamp(u))
const W=(s,a,n=1)=>T.w(s,a,n), WE=(s,a,n=1)=>T.we(s,a,n)
// ---------------------------------------------------------------- beats (final seconds)
const B={
 t0:160.7, zu:W('Zu',162), lena1:W('Du',164.4), mich:WE('mich',165.5), hast:W('Du',166.5), geaendert:W('geändert',167), geglaubt:W('geglaubt',168.5), geglE:WE('geglaubt',168.5),
 tuer:W('Die',170), knallt:W('knallt',171), zehn:W('10',172), dann:W('Dann',173), kralle:W('Kralle',174.5), na:W('Na',175.5), fr13:W('Freitag',177), hole:W('Dann',179.3), allesE:WE('alles',180),
 steht:W('Lena',181), gehoert:W('Sie',182.5), wohnung:W('Sie',184), wohnE:WE('Wohnung',184.9), ja:W('Ja',185.9), hundert:W('100',188), rest:W('Den',189.3), restE:WE('irgendwie',190.5),
 pause:W('Eine',191.5), okay:W('Okay',193), letztes:W('ein',194.3), malE:WE('Mal',195), q:W('Hättest',195.9), qe:WE('vertraut',197.5), t1:199.6}
// speaking mouth (alternates while a line runs)
const say=(t,a,b,rest='neutral',open='talk')=>t>=a&&t<=b?(1?open:rest):rest
// ---------------------------------------------------------------- small helpers / props (episode part only)
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const Q=(c,f,l,...p)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.lineJoin='round';c.stroke()}}
function thomas(c,x,y,h,t,o){shadow(c,x,y,h*.24);person(c,x,y,h,t,o,THOMAS.t3)}
function lena(c,x,y,h,t,o){shadow(c,x,y,h*.24);person(c,x,y,h,t,o,LENA.home)}
function dog(c,x,y,h,t,o){if(!DOG())return;DOG()&&shadow(c,x,y,h*.55);wurst(c,x,y,h,t,o)}
// hand positions of the core poses (units of h, facing right = unflipped): point / wave / phone / idle
const HAND={point:[.34,.61],wave:[.30,.72],phone:[.33,.70],idle:[.135,.36]}
const hand=(x,y,h,pose,flip=false)=>{const [a,b]=HAND[pose];return [x+(flip?-a:a)*h,y-b*h]}
// the registration form «ANMELDUNG» with a green tick (held at the hand)
function paper(c,x,y,s,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round'
 R(c,-46,-62,92,124,'#fffdf6',5,4);R(c,-46,-62,92,26,'#2f6ad8',0);c.lineWidth=5;c.strokeStyle=INK;c.strokeRect(-46,-62,92,124)
 c.font='900 13px '+F;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('ANMELDUNG',0,-49)
 for(let k=0;k<4;k++){c.fillStyle='#c4c0b4';c.fillRect(-34,-26+k*14,k%2?50:68,5)}
 c.lineCap='round';c.lineWidth=9;c.strokeStyle='#22b14c';c.beginPath();c.moveTo(-14,40);c.lineTo(-2,52);c.lineTo(24,22);c.stroke();c.restore()}
// open front door (hallway, flatNB_living layer coords): dark stairwell behind + leaf swung into the hall; k 0 closed .. 1 open
function frontDoorOpen(c,k){if(k<=0)return;const D=LV.DOOR,w=D.x1-D.x0
 R(c,D.x0,D.top,w,D.base-D.top,'#3a3046',5);light(c,(D.x0+D.x1)/2,D.top+120,200,'#ffd890',.35*k)
 const ex=D.x1-w*(1-.72*k),dy=40*k;Q(c,'#8a5430',6,D.x1,D.top,ex,D.top-dy,ex,D.base+dy,D.x1,D.base)
 O(c,ex+(D.x1-ex)*.18,D.top+260,9,9,'#e0b55a',3)}
// bedroom door (bedroomNB layer coords) closing over the opening: k 0 = open (baked leaf) .. 1 = shut
function bedDoor(c,k){if(k<=0)return;const D=BD.DOORB,ex=mix(D.x0+50,D.x1,k),sk=(1-k)*38
 const g=c.createLinearGradient(D.x0,0,ex,0);g.addColorStop(0,'#86522e');g.addColorStop(1,'#9a6038');Q(c,g,6,D.x0,D.top,ex,D.top+sk,ex,D.base-sk*.4,D.x0,D.base)
 if(k>.5){const a=clamp((k-.5)*2);c.save();c.globalAlpha=a;const wq=ex-D.x0;R(c,D.x0+wq*.14,D.top+50,wq*.72,170,'',4,6);R(c,D.x0+wq*.14,D.top+260,wq*.72,180,'',4,6);O(c,ex-28,D.top+262,12,12,'#e0b55a',4);c.restore()}}
// big phone (screen space): incoming call «KRALLE»
function phoneCall(c,t,x,y,s,a){if(a<=0)return;const vib=sin(t*70)*4;c.save();c.globalAlpha=clamp(a);c.translate(x+vib,y);c.rotate(-.06+.01*sin(t*50));c.scale(s,s)
 R(c,-200,-380,400,760,'#14121c',10,56);R(c,-176,-350,352,700,'#1d2a44',4,36)
 const g=c.createLinearGradient(0,-350,0,350);g.addColorStop(0,'#3a1420');g.addColorStop(1,'#120a14');R(c,-176,-350,352,700,g,0,36)
 c.textAlign='center';c.textBaseline='middle';c.font='700 30px '+F;c.fillStyle='#ffb0a0';c.fillText('Eingehender Anruf',0,-270)
 O(c,0,-140,82,82,'#2a201c',6);c.strokeStyle='#ffd23a';c.lineWidth=8;c.beginPath();c.arc(0,-150,46,.2*PI,.8*PI);c.stroke();O(c,0,-100,10,10,'#ffd23a',3)
 c.font='900 italic 76px '+F;c.lineJoin='round';c.lineWidth=12;c.strokeStyle=INK;c.strokeText('KRALLE',0,10);c.fillStyle='#ff4a4a';c.fillText('KRALLE',0,10)
 c.font='700 26px '+F;c.fillStyle='#e8d8d8';c.fillText('Mobil',0,72)
 for(const [bx,col,rr] of [[-95,'#e5302a',0],[95,'#2fa84f',1]]){const p=1+.08*sin(t*12+rr*2);O(c,bx,240,52*p,52*p,col,6);c.save();c.translate(bx,240);c.rotate(rr?-.6:.9);R(c,-11,-28,22,56,'#fff',0,10);c.restore()}
 c.restore()
 // fingers holding it
 c.save();c.translate(x+vib,y);c.scale(s,s);for(const [fx,fy] of [[-212,-60],[-214,30],[-208,120],[214,-20],[212,80]])O(c,fx,fy,34,26,'#eecaa6',5);c.restore()}
// car interior overlay for Kralle's panel (screen space; x0 = panel's left edge at mid height)
function carFront(c,x0,t){
 // steering wheel (lower left) + dashboard glow
 c.save();c.lineWidth=26;c.strokeStyle=INK;c.beginPath();c.ellipse(x0+280,1010,190,120,-.15,PI*1.02,PI*1.98);c.stroke();c.lineWidth=14;c.strokeStyle='#2c2a34';c.stroke();c.restore()
 light(c,x0+300,1000,380,'#5ad0ff',.28)
 // door panel with chrome edge + window frame (roof bar, B-pillar)
 Q(c,'#1b1a22',7,x0-120,930,2000,875,2000,1100,x0-120,1100);c.save();c.lineWidth=5;c.strokeStyle='#8a90a0';c.beginPath();c.moveTo(x0-110,938);c.lineTo(2000,883);c.stroke();c.restore()
 R(c,x0+120,985,140,26,'#3a3846',4,10)
 Q(c,'#16151c',7,x0-120,-20,2000,-20,2000,70,x0-120,110)
 Q(c,'#16151c',7,1790,60,2000,40,2000,900,1830,885)
 // glass reflections (corners only, never over the face)
 c.save();c.globalAlpha=.16;c.strokeStyle='#ffffff';c.lineCap='round';c.lineWidth=18;for(const [a,b] of [[1650,160],[1720,240]]){c.beginPath();c.moveTo(a,b);c.lineTo(a+90,b-90);c.stroke()}c.restore()}
// passing headlights in the background (screen space)
function sweep(c,t,x0,x1,y){for(let k=0;k<2;k++){const u=((t*.35+k*.5)%1),x=mix(x1+200,x0-200,u);light(c,x,y+k*30,170,'#fff1c8',.35);light(c,x+60,y+k*30,90,'#ffffff',.3)}}
// question card (bottom third, 2 lines)
function qcard(c,t,t0,t1){if(t<t0||t>t1)return;const a=smooth((t-t0)/.3)*(1-smooth((t-t1+.3)/.3)),y=850+(1-smooth((t-t0)/.35))*80
 c.save();c.globalAlpha=a;c.translate(960,y);c.rotate(-.012);R(c,-760,-120,1520,250,'#fffaf0',10,36);R(c,-760,-188,300,84,'#FF6B62',8,24);text(c,'FRAGE',-610,-146,48,'#fff',9,INK,260)
 text(c,'Hättest du an ihrer Stelle',0,-46,84,INK,0,INK,1440);text(c,'noch einmal vertraut?',0,62,84,'#c4001a',0,INK,1440);c.restore()}
// ---------------------------------------------------------------- camera helper
function cam(c,kind,a,b,u,LK,mid,o:any={}){const k=E(u),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0);lookBg(c,LK);v.mid(()=>mid(v));v.front();lookChars(c,LK);o.post&&o.post(v);return v}
const LIV=LV.livingKind('night'),BED=BD.bedroomKind('night'),FAC=FA.facadeKind('night')
const lv=(y)=>560*LV.lvS(y)
const S:any[]=[]
const add=(t0,t1,draw)=>S.push({t0,t1,draw:(c,t,u)=>{(globalThis as any).__SHOT=[t0,t1];return draw(c,t,u)}})
// fixed spots in the living room
const TH=[1650,1390], LE_DOOR=[945,1185], LE_IN=[1160,1330], WU=[1380,1410]
// ================================================================= 1 · facade at night: Thomas runs home waving the paper
add(B.t0,B.zu-.08,(c,t,u)=>{cam(c,FAC,[1.9,1180,1170],[2.15,1260,1130],u,'inside',()=>{FA.facadeLights(c,'night',1,t)
  const k=E((t-B.t0)/1.55),x=mix(760,1240,k),y=mix(1420,1190,k),h=560*FA.fcS(y)
  thomas(c,x,y,h,t,{pose:k<.97?'run':'wave',face:'happy'});const [px,py]=hand(x,y,h,k<.97?'wave':'wave');paper(c,px,py-h*.05,h/420,.15*sin(t*9))})
 kwI(c,t,B.t0+.05,B.zu-.1,'FREITAG · 12 UHR',1180,250,130,'#ffe07a','#ffb020')})
// ================================================================= 2 · living room: in through the door, proudly shows the paper
add(B.zu-.08,B.lena1-.12,(c,t,u)=>{const t0=B.zu-.08
 cam(c,LIV,[.95,1150,820],[1.08,1260,860],u,'inside',()=>{LV.livingLights(c,1,t)
  frontDoorOpen(c,1-E((t-t0-.55)/.35))
  const k=E((t-t0-.15)/1.4),x=mix(470,1060,k),y=mix(1195,1370,k),h=lv(y)
  // Lena by the sofa turns to him
  const lx=1580,ly=1340,lh=lv(ly);lena(c,lx,ly,lh,t,{pose:'idle',face:t<t0+1.2?'neutral':'curious',flip:true})
  // Wurst runs to him and wags
  const wk=E((t-t0-.5)/1.2),wx=mix(1480,1200,wk),wy=1400;dog(c,wx,wy,lv(wy)*.28,t,{pose:wk<.98?'run':'idle',face:'happy',flip:true})
  thomas(c,x,y,h,t,{pose:k<.98?'walk':'wave',face:t>B.zu+.9?say(t,B.zu+.9,B.lena1-.3,'proud','proud'):'happy'})
  const [px,py]=hand(x,y,h,'wave');paper(c,px,py-h*.05,h/400,-.1+.06*sin(t*6))})})
// ================================================================= 3 · two-shot: «Du entscheidest schon wieder für mich!»
add(B.lena1-.12,B.hast-.12,(c,t,u)=>{const hit=B.mich-.1,[sx,sy]=shake(t,t>hit&&t<hit+.35?7:0);c.save();c.translate(sx,sy)
 cam(c,LIV,[1.32,1360,930],[1.42,1380,940],u,'inside',()=>{LV.livingLights(c,1,t)
  const tx=1150,ty=1385,th=lv(ty),lx=1560,ly=1380,lh=lv(ly)
  const down=E((t-B.lena1-.4)/.5);thomas(c,tx,ty,th,t,{pose:down<.5?'wave':'idle',face:'surprised'})
  const [px,py]=down<.5?hand(tx,ty,th,'wave'):hand(tx,ty,th,'idle');paper(c,px,py-(down<.5?th*.05:0),th/420,down<.5?-.1:.35)
  lena(c,lx,ly,lh,t,{pose:'point',face:say(t,B.lena1,B.mich,'annoyed','aah'),flip:true})
  dog(c,1340,1430,lv(1430)*.28,t,{pose:'idle',face:'scared',flip:(t*2|0)%2===0})})
 c.restore()})
// ================================================================= 4 · CLOSE-UP Lena (peak): «Du hast dich nicht geändert! Und ich hab dir geglaubt!»
add(B.hast-.12,B.geglE+.12,(c,t,u)=>{const pk=B.geaendert,[sx,sy]=shake(t,t>pk&&t<pk+.45?9:0);c.save();c.translate(sx,sy)
 const lx=1560,ly=1380,lh=lv(ly)
 cam(c,LIV,[2.15,1590,975],[2.45,1575,965],u,'inside',()=>{LV.livingLights(c,1,t)
  lena(c,lx,ly,lh,t,{pose:t<B.geglaubt?'point':'idle',face:t<B.geglaubt-.05?say(t,B.hast,B.geglaubt,'annoyed','aah'):'sad',flip:true})})
 vignette(c,.35);c.restore()})
// ================================================================= 5 · she storms off to the hallway
add(B.geglE+.12,B.tuer+.05,(c,t,u)=>{cam(c,LIV,[1.05,1260,850],[1.1,1180,850],u,'inside',()=>{LV.livingLights(c,1,t)
  const k=E(u),lx=mix(1560,820,k),ly=mix(1300,1225,k);lena(c,lx,ly,lv(ly),t,{pose:'walk',face:'annoyed',flip:true})
  thomas(c,1360,1420,lv(1420),t,{pose:'idle',face:'worried',flip:lx<1360});paper(c,...hand(1360,1420,lv(1420),'idle',lx<1360) as [number,number],lv(1420)/420,.35)
  dog(c,1560,1430,lv(1430)*.28,t,{pose:'idle',face:'sulky',flip:true})})})
// ================================================================= 6 · bedroom: the door SLAMS (dust, shake)
add(B.tuer+.05,B.knallt+.45,(c,t,u)=>{const sl=B.knallt,[sx,sy]=shake(t,t>sl&&t<sl+.4?14:0);c.save();c.translate(960,540);c.scale(1.03,1.03);c.translate(-960+sx,-540+sy)
 cam(c,BED,[1.3,790,860],[1.38,800,870],u,'inside',()=>{BD.bedroomLights(c,1,t)
  const kd=E((t-(sl-.32))/.32);bedDoor(c,kd)
  const ke=E((t-B.tuer-.05)/.45),lx=mix(250,440,ke),ly=mix(1120,1240,ke),lh=560*BD.bdS(ly)
  lena(c,lx,ly,lh,t,{pose:ke<.95?'walk':t<sl+.05?'point':'idle',face:t<sl+.6?'annoyed':'sad',flip:ke>=.95})
  const D=BD.DOORB;dust(c,(D.x0+D.x1)/2,D.top+10,200,(t-sl)/.9);dust(c,D.x1,D.base-30,160,(t-sl-.05)/.8)
  // the hat box on the wardrobe hops
  const j=t>sl?Math.abs(sin((t-sl)*22))*Math.exp(-(t-sl)*6)*26:0;if(j>.5){R(c,BD.WARDROBE.x0+40,BD.WARDROBE.top-98-j,120,86,'#e0b55a',5,6)}})
 c.restore();if(t>sl&&t<sl+.22){c.save();c.globalAlpha=.45*(1-(t-sl)/.22);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}})
// ================================================================= 7 · hallway: Thomas alone, the paper drops — «10 PROZENT»
add(B.knallt+.45,B.dann-.05,(c,t,u)=>{const t0=B.knallt+.45
 cam(c,LIV,[1.22,830,880],[1.32,800,900],u,'inside',()=>{LV.livingLights(c,1,t)
  const x=620,y=1335,h=lv(y);thomas(c,x,y,h,t,{pose:'idle',face:t<t0+.5?'shocked':'sad'})
  // paper flutters down to the floor
  const k=clamp((t-t0-.15)/1.0),[hx,hy]=hand(x,y,h,'idle');paper(c,hx+sin(k*7)*40*k+k*60,mix(hy,y-10,k*k),h/420,.35+k*2.6*(1-k*.4))
  // dust motes from the ceiling + Wurst hides behind his legs
  for(let i=0;i<10;i++){const uu=((t-t0)*.35+i*.1)%1;O(c,300+i*70+sin(t+i)*20,400+uu*700,4,4,'#fff4dacc',0)}
  dog(c,x-120,y+30,lv(y+30)*.28,t,{pose:'idle',face:'scared'})})
 kwI(c,t,B.zehn,B.dann,'10 PROZENT',1180,300,150,'#ff8a7a','#c4001a')})
// ================================================================= 8 · living room: alone by the sofa — the phone rings
add(B.dann-.05,B.kralle-.05,(c,t,u)=>{cam(c,LIV,[1.12,1720,880],[1.26,1690,900],u,'inside',()=>{LV.livingLights(c,1,t)
  const [x,y]=TH,h=lv(y),pick=t>B.dann+.75;thomas(c,x,y,h,t,{pose:pick?'phone':'idle',face:pick?'worried':'sad'})
  if(!pick)ringWaves(c,x+h*.1,y-h*.36,1,((t-B.dann)*1.6)%1);else ringWaves(c,...hand(x,y,h,'phone') as [number,number],1.1,((t-B.dann)*1.6)%1)
  dog(c,WU[0],WU[1],lv(WU[1])*.28,t,{pose:'idle',face:t<B.dann+.5?'sleepy':'surprised',flip:true})})})
// ================================================================= 9 · insert: the screen — «KRALLE»
add(B.kralle-.05,B.na-.1,(c,t,u)=>{cam(c,LIV,[1.6,1700,900],[1.7,1700,900],u,'inside',()=>{LV.livingLights(c,1,t)},{blur:6})
 c.save();c.fillStyle='rgba(10,6,20,.35)';c.fillRect(0,0,1920,1080);c.restore()
 const a=E((t-B.kralle+.05)/.18);phoneCall(c,t,1080,560+(1-a)*300,.98+.04*u,a);ringWaves(c,1300,240,1.6,((t-B.kralle)*1.6)%1)})
// ================================================================= 10 · SPLIT SCREEN: Thomas (left) — Kralle in his car at night (right)
function splitX(t){return 960-170*E((t-B.hole)/.5)}
add(B.na-.1,B.allesE+.2,(c,t,u)=>{const sx=splitX(t),tilt=.11
 const clipL=()=>{c.beginPath();c.moveTo(-10,-10);c.lineTo(sx+tilt*540,-10);c.lineTo(sx-tilt*540,1090);c.lineTo(-10,1090);c.closePath();c.clip()}
 const clipR=()=>{c.beginPath();c.moveTo(sx+tilt*540,-10);c.lineTo(1930,-10);c.lineTo(1930,1090);c.lineTo(sx-tilt*540,1090);c.closePath();c.clip()}
 // left: Thomas on the phone (centre of the left panel)
 c.save();clipL();const cl=(sx-20)/2,Z=1.65,[x,y]=TH,h=lv(y)
 cam(c,LIV,[Z,x+(960-cl)/(.96*Z),1000],[Z+.12,x+(960-cl)/(.96*(Z+.12)),1000],u,'inside',()=>{LV.livingLights(c,1,t)
  thomas(c,x,y,h,t,{pose:'phone',face:t<B.fr13?'worried':'scared'})})
 if(t>B.hole)vignette(c,.45*E((t-B.hole)/.5));c.restore()
 // right: Kralle in the car (night street behind, dashboard glow)
 c.save();clipR();const cr=(sx+1920)/2
 cam(c,'cityRainNB',[1.35,1240,860],[1.45,1260,860],u,'night',(v)=>{},{blur:4,post:(v)=>{CR.cityLights(c,v,1,t)}})
 sweep(c,t,sx,1920,620);c.save();c.fillStyle='rgba(20,14,40,.25)';c.fillRect(0,0,1920,1080);c.restore()
 const push=1+.12*E((t-B.hole)/.9);c.save();c.translate(cr,700);c.scale(push,push);c.translate(-cr,-700)
 const kh=980,kx=cr+20,ky=1460;light(c,kx-120,ky-kh*.75,420,'#ff9a5a',.25)
 kralle(c,kx,ky,kh,t,{pose:'phone',face:t<B.na+.2?'smug':t<B.hole?say(t,B.na,WE('Uhr',178.5),'sly','talk'):(t<B.hole+.4?'sly':'grin'),flip:true})
 light(c,kx-60,ky-kh*.6,300,'#5ad0ff',.18);carFront(c,sx-60,t);c.restore()
 c.restore()
 // divider
 c.save();c.lineCap='butt';c.beginPath();c.moveTo(sx+tilt*540+tilt*20,-20);c.lineTo(sx-tilt*560,1100);c.lineWidth=22;c.strokeStyle=INK;c.stroke();c.lineWidth=9;c.strokeStyle='#ffd23a';c.stroke();c.restore()
 kwI(c,t,B.fr13,B.hole+.15,'FREITAG · 13 UHR',960,1000,110,'#ff8a7a','#c4001a')})
// ================================================================= 11 · Lena stands in the doorway — she heard everything
add(B.allesE+.2,B.wohnung-.15,(c,t,u)=>{const t0=B.allesE+.2
 cam(c,LIV,[1.04,1380,860],[1.18,1280,880],u,'inside',()=>{LV.livingLights(c,1,t)
  const [lx,ly]=LE_DOOR;lena(c,lx,ly,lv(ly),t,{pose:'idle',face:t<B.gehoert?'sad':'worried',flip:false})
  const [x,y]=TH,h=lv(y),turn=t>B.steht+.35;thomas(c,x,y,h,t,{pose:t<t0+.45?'phone':'idle',face:turn?'shocked':'worried',flip:turn})
  dog(c,WU[0],WU[1],lv(WU[1])*.28,t,{pose:'idle',face:'listening',flip:(t*1.5|0)%2===0})})})
// ================================================================= 12 · CLOSE-UP Lena (scared): «Sie nehmen uns die Wohnung?»
add(B.wohnung-.15,B.ja-.1,(c,t,u)=>{const [lx,ly]=LE_DOOR,lh=lv(ly),hy=ly-lh*.82
 cam(c,LIV,[2.1,lx+40,hy+50],[2.35,lx+30,hy+45],u,'inside',()=>{LV.livingLights(c,1,t)
  lena(c,lx,ly,lh,t,{pose:'idle',face:t<B.wohnung+.1?'worried':t<B.wohnE?say(t,B.wohnung,B.wohnE,'scared','scared'):'scared'})})
 vignette(c,.4)})
// ================================================================= 13 · two-shot: «Ja, deshalb der Wettbewerb. 100.000 gewinnst du. Den Rest finde ich irgendwie.»
add(B.ja-.1,B.pause-.1,(c,t,u)=>{const t0=B.ja-.1
 const wide=t<B.hundert-.1
 cam(c,LIV,wide?[1.22,1380,900]:[1.5,1340,950],wide?[1.3,1360,910]:[1.6,1330,955],wide?(t-t0)/(B.hundert-.1-t0):(t-B.hundert+.1)/(B.pause-B.hundert),'inside',()=>{LV.livingLights(c,1,t)
  const lk=E((t-t0)/1.2),lx=mix(LE_DOOR[0],LE_IN[0],lk),ly=mix(LE_DOOR[1],LE_IN[1],lk)
  lena(c,lx,ly,lv(ly),t,{pose:lk<.97?'walk':'idle',face:t<B.rest?'worried':'sad'})
  const tk=E((t-t0-.3)/1.4),x=mix(TH[0],1520,tk),y=TH[1],h=lv(y)
  const pose=t>=B.rest+.1&&t<B.restE+.2?'shrug':(t>=B.hundert&&t<B.rest?'point':(tk<.97?'walk':'idle'))
  thomas(c,x,y,h,t,{pose,face:say(t,B.ja,B.restE,'worried','talk'),flip:true})
  if(pose==='idle'||pose==='walk')paper(c,...hand(x,y,h,'idle',true) as [number,number],h/420,-.35)
  dog(c,WU[0]-30,WU[1],lv(WU[1])*.28,t,{pose:'idle',face:'listening',flip:t<B.hundert})})
 kwI(c,t,B.hundert,B.rest+.3,'100.000 €',1040,250,150,'#eaffb0','#22b14c')})
// ================================================================= 14 · «Eine lange Pause.» — slow low push-in, Wurst looks from one to the other
add(B.pause-.1,B.okay-.1,(c,t,u)=>{cam(c,LIV,[1.35,1340,1010],[1.62,1340,1020],u,'inside',()=>{LV.livingLights(c,1,t)
  lena(c,LE_IN[0],LE_IN[1],lv(LE_IN[1]),t,{pose:'idle',face:'sad'})
  thomas(c,1520,TH[1],lv(TH[1]),t,{pose:'idle',face:'worried',flip:true});paper(c,...hand(1520,TH[1],lv(TH[1]),'idle',true) as [number,number],lv(TH[1])/420,-.35)
  const look=Math.floor((t-B.pause)/.55)%2===0;dog(c,1345,1425,lv(1425)*.28,t,{pose:'idle',face:'listening',flip:look})})
 vignette(c,.3)})
// ================================================================= 15 · «Okay. Ein letztes Mal.» — she takes the paper
add(B.okay-.1,B.q-.05,(c,t,u)=>{const take=E((t-B.letztes)/.5)
 cam(c,LIV,[1.7,1260,960],[1.85,1290,965],u,'inside',()=>{LV.livingLights(c,1,t)
  const lx=LE_IN[0],ly=LE_IN[1],lh=lv(ly),tx=1490,ty=TH[1],th=lv(ty)
  lena(c,lx,ly,lh,t,{pose:t>B.letztes-.2&&t<B.malE+.3?'point':'idle',face:t<B.letztes?say(t,B.okay,B.okay+.5,'sad','talk'):say(t,B.letztes,B.malE,'smile','talk')})
  thomas(c,tx,ty,th,t,{pose:t>B.letztes-.3&&take<1?'point':'idle',face:take>.6?'happy':'worried',flip:true})
  const a=hand(tx,ty,th,'point',true),b=hand(lx,ly,lh,'point'),m=[mix(a[0],b[0],.5),mix(a[1],b[1],.5)]
  if(t<B.letztes-.3)paper(c,...hand(tx,ty,th,'idle',true) as [number,number],th/420,-.35)
  else if(take<1)paper(c,mix(a[0],m[0],take),mix(a[1],m[1],take),th/420,-.1)
  else paper(c,...(t<B.malE+.3?m:hand(lx,ly,lh,'idle')) as [number,number],lh/420,.15)})})
// ================================================================= 16 · QUESTION 2 over a slow push-in (music pause keeps the picture moving)
add(B.q-.05,B.t1,(c,t,u)=>{cam(c,LIV,[1.0,1360,850],[1.2,1340,880],(t-B.q)/(B.t1-B.q),'inside',()=>{LV.livingLights(c,1,t)
  lena(c,LE_IN[0],LE_IN[1],lv(LE_IN[1]),t,{pose:'idle',face:'smile'});paper(c,...hand(LE_IN[0],LE_IN[1],lv(LE_IN[1]),'idle') as [number,number],lv(LE_IN[1])/420,.15)
  thomas(c,1490,TH[1],lv(TH[1]),t,{pose:'idle',face:'smile',flip:true})
  const wk=(t-B.q)*.5,wx=1330+sin(wk*2)*60;dog(c,wx,1425,lv(1425)*.28,t,{pose:'walk',face:'happy',flip:cos(wk*2)<0})})
 vignette(c,.35);qcard(c,t,B.q,B.t1+.5)})
// ================================================================= paint
export const part={t0:B.t0,t1:B.t1,draw(c,t){let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const sh=S[i],u=clamp((t-sh.t0)/(sh.t1-sh.t0))
 c.save();c.fillStyle='#0c0814';c.fillRect(0,0,1920,1080);sh.draw(c,t,u);c.restore()
 // soft white flash on every cut
 if(i>0&&t<sh.t0+.1){c.save();c.globalAlpha=.25*(1-(t-sh.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}}
export const shots=S.map(s=>[s.t0,s.t1])
