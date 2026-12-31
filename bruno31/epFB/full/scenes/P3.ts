// epFB · P3 (97.0 → 138.2 s): Tag 2, night, empty stadium (crane down to Bruno sitting on the grass, phone video «Elfmeter in
// 5 Minuten lernen») → Felix pulls the lever, the floodlight banks bang on one by one → Wurst (mascot, tiny club shirt) fetches
// every ball: counter 1× → 10× → 47×, at 47 she lies down and sulks → crossbar CLANG («LATTE!») → «9 %» → «18 %»
// → morning, Kraftraum: the dumbbell almost lifts him → Tag 3, press conference (NR. 9): «Wie wollen Sie das Finale gewinnen?»
// – «Mit… dem Fuß?» → ALL camera flashes at once, Bruno squints → the whole room laughs.
// HUD is global (top-left kept free). Times follow the VO via T.w.
import {wurst} from '../../../core/actors'
import {felix} from '../../../core/friends'
import {shadow,text} from '../../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI,kw} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {crowdP as crowdP0} from '../../../epMIL/people'
import {flash,shake} from '../../../epMIL/hud'
import {speed,dust} from '../../../epMIL/props'
import {brunoKit,kitMan,KIT_HOME,KIT_COACH,whistle,ball} from '../../fit'
import * as SN from '../../loc/stadiumNightFB'
import * as GY from '../../loc/gymFB'
import * as TP from '../../loc/tunnelPressFB'
const crowdP=(c,x,y,h,t,i,o:any={})=>{c.fillStyle='#3d3a4c';crowdP0(c,x,y,h,t,i,o)}
const INK='#211424',F='Montserrat, sans-serif',SW=1920,SH=1080
const E=(u)=>smooth(u)
const W=(s,a,n=1)=>T.w(s,a,n)
// ---------------------------------------------------------------- beats (final seconds)
const B={
 t0:97.0, nacht:W('Nacht',97.5), leer:W('leer',99), nur:W('Nur',100), mitten:W('Mitten',101.5), schaust:W('schaust',103.5),
 elf:W('Elf',105.5), felix:W('Felix',107.8), an:W('an',109), wurstW:W('Wurst',109.3), mask:W('Maskottchen',110), bringt:W('bringt',111.5),
 einmal:W('Einmal',113), zehn:W('Zehnmal',114), s47:W('47',114.8), triff:W('triffst',116.3), okay:W('Okay',117.5), latte:W('Latte',118.4),
 aber:W('Aber',119), koennen:W('Können',120), neun:W('Neun',120.8), n18:W('18',121.9), morgen:W('Am',123), hebst:W('hebst',124.7),
 hebt:W('hebt',126), tag3:W('Tag',127.5), press:W('Pressekonferenz',128.5), rep:W('Ein',129.8), wie:W('wie',131), sagst:W('sagst',133),
 mit:W('mit',133.5), fuss:W('Fuß',134.5), saal:W('Saal',136), lacht:W('lacht',137), t1:138.2}
// floodlight banks bang on one by one after Felix's lever
const LEVER=B.felix+.55, BANG=[LEVER+.12,B.an+.0,B.an+.36,B.an+.72]
// ---------------------------------------------------------------- small helpers
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const L=(c,col,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
const TX=(c,s,x,y,n,f,k:any=INK,font='900 ')=>{c.save();c.font=font+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.2;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y);c.restore()}
const toScr=(v,j,x,y)=>{const [tx,ty,s]=v.tr(j);return [tx+x*s,ty+y*s,s]}
const fr=(x)=>x-Math.floor(x)
// Wurst in a tiny FC Blitz shirt (prop over her body only — head, collar and cap untouched; same transform as core wurst())
function wurstShirt(c,x,y,h,t,o:any={}){const k=h/.714,d=o.flip?-1:1,run=o.pose==='run',moving=run||o.pose==='walk'
 c.save();c.translate(x,y);c.scale(d*k,-k);if(moving){const st=sin((run?20:11)*t);c.translate(0,(run?.028:.006)*st*st)}
 c.scale(1,1+.012*sin(4*t));const lw=Math.min(.016,Math.max(.0095,2.2/k))
 c.beginPath();c.roundRect(-.21,.115,.46,.225,.06);c.fillStyle='#f4f6fb';c.fill();c.lineWidth=lw;c.strokeStyle=INK;c.stroke()
 c.save();c.clip();c.fillStyle='#1f56c8';c.fillRect(-.22,.1,.07,.26);c.fillRect(.18,.1,.08,.26);c.fillRect(-.22,.115,.5,.035);c.restore()
 c.beginPath();c.moveTo(.05,.31);c.lineTo(-.01,.22);c.lineTo(.03,.22);c.lineTo(-.01,.14);c.lineTo(.07,.24);c.lineTo(.03,.24);c.closePath();c.fillStyle='#ffd23f';c.fill();c.lineWidth=lw*.7;c.stroke()
 c.restore()}
function wurstC(c,x,y,h,t,o:any={}){wurst(c,x,y,h,t,{...o,outfit:"kit"})} // the shirt is part of the core model now (wurst_kit)
// Wurst lying on her belly (legs hidden below the grass line by a clip): she just sinks down
function wurstLie(c,x,y,h,t,o:any={},k=1){shadow(c,x,y,h*.75);c.save();c.beginPath();c.rect(x-h*3,y-h*3,h*6,h*3+2);c.clip();wurstC(c,x,y+h*.13*k,h,t,o);c.restore()}
// Bruno sitting on the grass: legs hidden below the ground line + his kit bag and a ball in front
function kitBag(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 c.beginPath();c.roundRect(-150,-110,300,110,50);c.fillStyle='#1f56c8';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke()
 c.fillStyle='#f4f6fb';c.fillRect(-148,-70,296,22);L(c,INK,5,-148,-70,148,-70);L(c,INK,5,-148,-48,148,-48)
 L(c,INK,9,-70,-108,-40,-160,40,-160,70,-108);L(c,'#2a2a34',5,-70,-108,-40,-160,40,-160,70,-108)
 c.beginPath();c.moveTo(-14,-100);c.lineTo(-30,-78);c.lineTo(-10,-78);c.lineTo(-22,-56);c.lineTo(16,-86);c.lineTo(-4,-86);c.lineTo(10,-100);c.closePath();c.fillStyle='#ffd23f';c.fill();c.lineWidth=3;c.stroke();c.restore()}
function sitGrass(c,x,y,h,t,o:any={}){shadow(c,x,y,h*.36);c.save();c.beginPath();c.rect(x-h,y-h*2,h*2,h*2);c.clip();brunoKit(c,x,y+h*.3,h,t,o);c.restore()
 kitBag(c,x-h*.02,y+h*.03,h/560);ball(c,x+h*.36,y-h*.06,h*.07,.4)}
// phone glow (layer → screen)
function phoneGlow(c,v,x,y,a=1){const [px,py,sc]=toScr(v,1,x,y);light(c,px,py,90*sc,'#9fe2ff',.8*a);light(c,px,py+40*sc,180*sc,'#7fc8ff',.25*a)}
// switch box (from the teaser) — layer coords
function switchBox(c,x,y,s,lev){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineWidth=7;c.strokeStyle=INK
 c.beginPath();c.rect(-90,-420,180,420);c.fillStyle='#8a93a6';c.fill();c.stroke();c.beginPath();c.rect(-70,-400,140,200);c.fillStyle='#5a6274';c.fill();c.stroke()
 c.fillStyle='#ffd23f';c.beginPath();c.moveTo(-20,-380);c.lineTo(20,-380);c.lineTo(0,-330);c.closePath();c.fill()
 c.save();c.translate(0,-300);c.rotate(mix(-.9,.9,lev));c.beginPath();c.rect(-8,-110,16,110);c.fillStyle='#3a3a44';c.fill();c.stroke();c.beginPath();c.arc(0,-110,22,0,7);c.fillStyle='#e3262f';c.fill();c.stroke();c.restore()
 c.beginPath();c.arc(50,-230,12,0,7);c.fillStyle=lev>.9?'#6cff7a':'#2a4a2a';c.fill();c.stroke();c.restore()}
// floodlight levels per bank: .3 dim glow («nur die Flutlichter brennen») → 1 after its bang (short flicker)
const bank=(t,i)=>{const b=BANG[i];if(t<b)return .3;const u=t-b;return u<.15?(sin(u*120)>0?1:.5):1}
function nightPass(c,v,t){const lv=[0,1,2,3].map(i=>bank(t,i)),avg=(lv[0]+lv[1]+lv[2]+lv[3])/4,on=clamp((avg-.3)/.7)
 c.save();c.globalCompositeOperation='multiply';c.globalAlpha=(1-on)*.62;c.fillStyle='#1a2150';c.fillRect(0,0,SW,SH);c.restore()
 v.far(()=>{SN.FLOOD.forEach(([fx,fy],i)=>{const a=lv[i];light(c,fx,fy,420,'#fff8e0',a*.9);light(c,fx,fy,160,'#ffffff',a)
  if(a>.6){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a*.07;const tx=fx<1300?fx+700:fx-700
   const g=c.createLinearGradient(fx,fy,tx,1200);g.addColorStop(0,'#fff6d8');g.addColorStop(1,'#fff6d800');c.fillStyle=g
   c.beginPath();c.moveTo(fx-100,fy);c.lineTo(fx+100,fy);c.lineTo(tx+600,1300);c.lineTo(tx-600,1300);c.closePath();c.fill();c.restore()}})})
 for(const b of BANG)if(t>=b&&t<b+.3){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.28*(1-(t-b)/.3);c.fillStyle='#fffbe8';c.fillRect(0,0,SW,SH);c.restore()}}
// stadium night camera
function sCam(c,a,b,u,t,mid,o:any={}){const k=o.lin?clamp(u):E(clamp(u)),sh=o.sh?shake(t,o.sh):[0,0]
 c.save();c.translate(sh[0],sh[1]);const v=view2(c,'stadiumNightFB',mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0)
 v.mid(()=>mid(v));v.front();nightPass(c,v,t);o.post&&o.post(v);c.restore();return v}
// generic camera with look (gym / press)
function cam(c,kind,a,b,u,LK,mid,o:any={}){const k=E(clamp(u)),sh=o.sh?shake(o.t||0,o.sh):[0,0]
 c.save();c.translate(sh[0],sh[1]);const v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0);lookBg(c,LK)
 v.mid(()=>mid(v));v.front();lookChars(c,LK);o.post&&o.post(v);c.restore();return v}
// counter «N×» (screen space) with a bump on every change
function counter(c,t,n,x,y,a=1,last=9){if(n<1||a<=0)return;const b=1+.25*Math.exp(-last*14)
 c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(-.05);c.scale(b,b);text(c,n+'×',0,0,n>=47?200:170,n>=47?'#ffd23f':'#ffffff',38,'#130f1b',900);c.restore()}
const S:any[]=[]
const add=(t0,t1,draw)=>S.push({t0,t1,draw})
// positions on the night pitch
const BR=[1460,1110], SIT=[1300,1100], WREST=[1150,1150]
const sAt=(y)=>SN.fbS(y), hAt=(y)=>640*SN.fbS(y), wH=(y)=>640*SN.fbS(y)*.29
// ================================================================= NIGHT STADIUM
// 1 · crane from the floodlight masts down over the empty stands to tiny Bruno sitting on the grass (Wurst asleep beside him)
add(B.t0,B.mitten-.05,(c,t,u)=>{sCam(c,[1.25,1300,300],[.95,1300,840],u,t,(v)=>{SN.goalFB(c,0)
  for(const [x,y] of [[1120,960],[1560,990],[1480,905]] as any){shadow(c,x,y,30*sAt(y));ball(c,x,y-26*sAt(y),26*sAt(y),x)}
  const [x,y]=SIT,h=hAt(y);sitGrass(c,x,y,h,t,{pose:'phone',face:'think'})
  const wy=y+14;wurstLie(c,x-h*.55,wy,wH(wy),t,{face:'sleepy',flip:false})
  phoneGlow(c,v,x+.38*h,y-.32*h)})
 kw(c,t,B.t0+.12,B.nacht+1.3,'TAG 2',960,560,170,'#ffffff')
 kw(c,t,B.leer-.05,B.nur-.1,'LEER',1450,600,150,'#9fe2ff')})
// 2 · slow push-in: Bruno on the grass, scrolling on his phone; Wurst sleeps, tail twitches
add(B.mitten-.05,B.elf-.1,(c,t,u)=>{const [x,y]=SIT,h=hAt(y)
 sCam(c,[1.25,1300,960],[1.85,1330,y-h*.45],u,t,(v)=>{SN.goalFB(c,0)
  for(const [px,py] of [[1560,990],[1640,1060]] as any){shadow(c,px,py,30*sAt(py));ball(c,px,py-26*sAt(py),26*sAt(py),px)}
  sitGrass(c,x,y,h,t,{pose:'phone',face:t<B.schaust?'think':'curious'})
  const wy=y+14;wurstLie(c,x-h*.55,wy,wH(wy),t,{face:'sleepy'})
  phoneGlow(c,v,x+.38*h,y-.32*h)
  // Zzz over Wurst
  for(let k=0;k<3;k++){const q=fr(t*.5+k/3);c.save();c.globalAlpha=(1-q)*.9;TX(c,'z',x-h*.62+q*30,y-wH(wy)*.9-q*70,18+q*14,'#cfe6ff',INK);c.restore()}})})
// 3 · phone insert: the video «ELFMETER IN 5 MINUTEN LERNEN» (blurred Bruno + stadium behind)
function phoneInsert(c,t,t0){const a=smooth((t-t0)/.2),k=.85+.15*smooth((t-t0)/.3)+.03*Math.exp(-(t-t0)*7)*sin((t-t0)*26)
 c.save();c.globalAlpha=a;c.translate(1100+8*sin(t*1.3),505+6*sin(t*1.7));c.rotate(-.04+.01*sin(t*1.1));c.scale(k*.88,k*.88);c.lineJoin='round'
 R(c,-560,-330,1120,640,'#16161e',12,70);R(c,-520,-295,1040,570,'#2e8a3e',6,20)
 c.save();c.beginPath();c.roundRect(-520,-295,1040,570,20);c.clip()
 for(let i=0;i<8;i++){c.fillStyle=i%2?'#36a049':'#2e8a3e';c.fillRect(-520+i*130,-295,130,570)}
 // mini goal + keeper silhouette-free: goal frame, net, the ball curving into the corner (loops)
 L(c,'#ffffff',12,-220,40,-220,-170,220,-170,220,40);c.save();c.globalAlpha=.5;for(let i=0;i<=10;i++)L(c,'#ffffff',2,-220+i*44,-170,-220+i*44,40);for(let i=0;i<=5;i++)L(c,'#ffffff',2,-220,-170+i*42,220,-170+i*42);c.restore()
 L(c,'#ffffff',6,-470,230,470,230);O(c,0,180,8,5,'#ffffff',0)
 const q=fr((t-t0)*.8),bx=mix(0,170,q),by=mix(170,-120,q)-sin(q*PI)*80
 c.save();c.setLineDash([16,14]);L(c,'#ffd23f',6,0,170,90,10,170,-120);c.restore();ball(c,bx,by,mix(34,20,q),t*10)
 // play bar
 R(c,-500,236,1000,24,'#00000088',0,12);R(c,-500,236,1000*clamp((t-t0)/2.6)*.4+30,24,'#e3262f',0,12);O(c,-470+1000*clamp((t-t0)/2.6)*.4+30,248,16,16,'#ffffff',4)
 TX(c,'▶',-470,-240,46,'#ffffff',INK);c.restore()
 c.restore()
 // title card under the phone
 const b=smooth((t-t0-.15)/.25);c.save();c.globalAlpha=b;c.translate(1100,915);c.rotate(-.025);R(c,-640,-95,1280,190,'#ffffff',10,40)
 TX(c,'ELFMETER IN',0,-36,72,'#e3262f',0);TX(c,'5 MINUTEN LERNEN',0,40,72,INK,0);c.restore()}
add(B.elf-.1,B.felix-.05,(c,t,u)=>{const [x,y]=SIT,h=hAt(y)
 sCam(c,[2.0,1330,y-h*.5],[2.2,1340,y-h*.5],u,t,(v)=>{SN.goalFB(c,0);sitGrass(c,x,y,h,t,{pose:'phone',face:'curious'});phoneGlow(c,v,x+.38*h,y-.32*h)},{blur:5})
 c.save();c.globalAlpha=.45;c.fillStyle='#0a0c20';c.fillRect(0,0,SW,SH);c.restore()
 phoneInsert(c,t,B.elf-.1)})
// 4 · Felix at the switch box by the touchline pulls the big lever — the first bank bangs on
const FX=[560,1000]
add(B.felix-.05,B.an-.22,(c,t,u)=>{const fs=sAt(FX[1]),fh=600*fs
 sCam(c,[1.75,700,FX[1]-fh*.55],[1.9,720,FX[1]-fh*.6],u,t,(v)=>{
  const lev=smooth((t-LEVER+.25)/.25);switchBox(c,FX[0]+fh*.62,FX[1],fs*1.25,lev);shadow(c,FX[0],FX[1],fh*.24);felix(c,FX[0],FX[1],fh,t,t<LEVER?'talk':'smile','12')
  // a few balls + ball cart by the side
  for(const [x,y] of [[860,1040],[930,1010]] as any){shadow(c,x,y,40*sAt(y));ball(c,x,y-28*sAt(y),28*sAt(y),x)}},{sh:t>BANG[0]&&t<BANG[0]+.25?6:0})})
// 5 · wide from high: banks 2–4 bang on, the pitch lights up; Wurst (mascot in the club shirt) races in from the goal with a ball
add(B.an-.22,B.bringt-.1,(c,t,u)=>{
 sCam(c,[.92,1300,690],[1.12,1330,930],u,t,(v)=>{SN.goalFB(c,0)
  const [bx,by]=BR,h=hAt(by);shadow(c,bx,by,h*.24);brunoKit(c,bx,by,h,t,{pose:'idle',face:t<BANG[2]?'surprised':'happy',flip:true})
  const wk=clamp((t-B.wurstW+.2)/1.9),wx=mix(1180,bx-h*.8,E(wk)),wy=mix(900,by+6,E(wk)),wh=wH(wy)
  shadow(c,wx,wy,wh*.75);const fl=false;wurstC(c,wx,wy,wh,t,{pose:wk<1?'run':'idle',face:'happy',flip:fl});ball(c,wx+wh*1.05,wy-wh*.3,wh*.22,0)
  // more balls on the pitch
  for(const [x,y] of [[860,1330],[2020,1360],[1760,1440],[700,1430]] as any){shadow(c,x,y,40*sAt(y));ball(c,x,y-36*sAt(y),36*sAt(y),x*.01)}},{sh:BANG.some(b=>t>b&&t<b+.2)?5:0})
 kw(c,t,B.mask-.05,B.bringt-.15,'MASKOTTCHEN',960,860,110,'#ffd23f')})
// 6 · medium: Wurst drops the ball at his feet, he kicks — wide of the post; she sprints after it
add(B.bringt-.1,B.einmal-.05,(c,t,u)=>{const [bx,by]=BR,h=hAt(by),kick=B.bringt+.75
 sCam(c,[1.45,1330,940],[1.6,1300,950],u,t,(v)=>{
  const fly=clamp((t-kick)/.5),spot=[bx-h*.36,by-6]
  const bp=fly<=0?[spot[0],spot[1]]:[mix(spot[0],880,fly),mix(spot[1],860,fly)-sin(fly*PI)*120]
  SN.goalFB(c,0)
  // Wurst: brings it, drops it, then runs after it
  const back=clamp((t-kick-.15)/1.2),wx0=bx-h*.8,wx=back>0?mix(wx0,900,E(back)):mix(bx-h*1.3,wx0,E(clamp((t-B.bringt+.1)/.35))),wy=back>0?mix(by+6,900,E(back)):by+6,wh=wH(wy)
  shadow(c,wx,wy,wh*.75);wurstC(c,wx,wy,wh,t,{pose:back>0&&back<1||t<B.bringt+.25?'run':'idle',face:back>0?'happy':'proud',flip:back>0})
  const r=wh*.22*(fly>0?mix(1,.6,fly):1);shadow(c,bp[0],spot[1],r*1.4);ball(c,bp[0],bp[1]-r,r,t*(fly>0?12:0));if(fly>0&&fly<1)speed(c,bp[0]+60,bp[1]-r,90,2,.5)
  shadow(c,bx,by,h*.24);brunoKit(c,bx,by,h,t,{pose:t>kick-.2&&t<kick+.25?'run':'idle',face:t<kick?'think':'grin',flip:true})})})
// 7 · fetch montage: kick → ball into the net → Wurst fetches → kick… the counter races 1× → 10× → 47×; at 47 she lies down and sulks
const cnt=(t)=>{const e=B.einmal,z=B.zehn,f=B.s47;if(t<e)return 0;if(t<e+.3)return 1;if(t<z)return Math.floor(mix(1,10,(t-e-.3)/(z-e-.3)));if(t<z+.25)return 10;if(t<f)return Math.floor(mix(10,47,(t-z-.25)/(f-z-.25)));return 47}
const phi=(t)=>{const s=t-(B.einmal-.05);return s*1.25+Math.max(0,t-B.zehn+.3)**2*2.2}
const NET=[1250,780]
let CT:any=[0,0,0,9]
function loopPos(t,bx,by,h){const p=fr(phi(t)),q=1-Math.abs(2*p-1),x=mix(bx-h*.8,NET[0],q),y=mix(by+6,900,q);return {p,x,y}}
add(B.einmal-.05,B.triff-.15,(c,t,u)=>{const [bx,by]=BR,h=hAt(by),F2=B.s47
 sCam(c,[1.12,1320,930],[1.2,1300,950],u,t,(v)=>{
  const tl=Math.min(t,F2),L0=loopPos(tl,bx,by,h)
  // the kicked ball flies into the net, lies there, then rides in Wurst's mouth
  const p=L0.p,fly=clamp(p/.3),spot=[bx-h*.36,by-6]
  if(t<F2&&p<.5){const x=mix(spot[0],NET[0]+(p*400%120)-60,fly),y=mix(spot[1]-10,NET[1],fly)-sin(fly*PI)*80;ball(c,x,y,mix(18,10,fly),t*14);if(fly<1)speed(c,x+40,y,90,2,.45)}
  // balls collected in the goal (more and more)
  const n=cnt(t);for(let i=0;i<Math.min(14,Math.floor(n/3));i++){const x=1040+(i*97)%460,y=872-(i%3)*4;ball(c,x,y-8,9,i)}
  SN.goalFB(c,t<F2&&p>.28&&p<.4?.7:0,NET[0],NET[1])
  let wx=L0.x,wy=L0.y
  if(t>F2){const k=E(clamp((t-F2)/.45));wx=mix(L0.x,WREST[0],k);wy=mix(L0.y,WREST[1],k)}
  const wh=wH(wy),lie=clamp((t-F2-.5)/.25)
  if(lie>0)wurstLie(c,wx,wy,wh,t,{face:t>F2+1.1&&t<F2+1.4?'bark':'sulky',flip:true},lie)
  else{shadow(c,wx,wy,wh*.75);const going=t<F2&&p<.5;wurstC(c,wx,wy,wh,t,{pose:t<F2+.45?'run':'idle',face:t<F2?'happy':'sulky',flip:t<F2?going:true})
   if(t>F2||p>=.5)ball(c,wx+(t<F2&&!going?wh*1.05:-wh*1.05)*(t<F2?1:1),wy-wh*.3,wh*.22,0)
   if(t<F2&&t>B.zehn)speed(c,wx+(going?wh*1.4:-wh*.2),wy-wh*.4,120,2,.5)}
  if(t>F2+.5){const bb=[wx-wh*1.2,wy-wh*.2];shadow(c,bb[0],wy,wh*.3);ball(c,bb[0],bb[1],wh*.22,0)}
  // Bruno kicks each time she is back
  const kicking=t<F2&&(p<.08||p>.97);shadow(c,bx,by,h*.24);brunoKit(c,bx,by,h,t,{pose:kicking?'run':'idle',face:t<F2?(t<B.zehn?'grin':'happy'):'surprised',flip:true})
  // counter next to Wurst
  const [sx,sy]=toScr(v,1,wx,wy-wh*1.5),last=t-[B.einmal,B.einmal+.3,B.zehn,B.zehn+.25,F2].filter(x=>x<=t).pop()!
  CT=[n,Math.min(1600,Math.max(560,sx)),Math.max(330,sy-40),n===47||n===1||n===10?last:t*7%1*.2+.05]
 })
 counter(c,t,CT[0],CT[1],CT[2],1,CT[3])})
// 8a · towards the goal: he shoots — CLANG on the crossbar, the ball bounces back over him
const KK=B.triff+.1, HIT=KK+.34
const CB=[1210,SN.GOAL.y-SN.GOAL.h]
function wobGoal(c,t){const a=t>HIT?Math.exp(-(t-HIT)*2.2)*7:0;c.save();c.translate(0,sin(t*70)*a);SN.goalFB(c,0);c.restore()
 if(t>HIT&&t<HIT+2.2){const q=Math.exp(-(t-HIT)*1.4);c.save();c.globalAlpha=q;for(let k=0;k<3;k++){c.beginPath();c.arc(CB[0],CB[1],40+k*26+sin(t*40)*4,-PI*.9,-PI*.1);c.lineWidth=6;c.strokeStyle='#ffe98a';c.stroke()}c.restore()}}
function shotBall(c,t){const [bx,by]=BR,h=hAt(by),spot=[bx-h*.36,by-6]
 if(t<KK){ball(c,spot[0],spot[1]-20,20,0);return}
 if(t<HIT){const q=(t-KK)/(HIT-KK),x=mix(spot[0],CB[0],q),y=mix(spot[1]-20,CB[1]+4,q)-sin(q*PI)*60;ball(c,x,y,mix(20,8,q),t*14);speed(c,x+40,y,80,2,.5);return}
 const q=clamp((t-HIT)/.8),x=mix(CB[0],1720,q),y=mix(CB[1],1330,q)-sin(q*PI)*380;if(q<1)ball(c,x,y,mix(8,30,q),t*-10)}
add(B.triff-.15,B.okay-.1,(c,t,u)=>{const [bx,by]=BR,h=hAt(by)
 sCam(c,[1.15,1330,880],[1.25,1300,860],u,t,(v)=>{wobGoal(c,t);shotBall(c,t)
  const wy=WREST[1];wurstLie(c,WREST[0],wy,wH(wy),t,{face:'sulky',flip:true})
  shadow(c,bx,by,h*.24);brunoKit(c,bx,by,h,t,{pose:t>KK-.2&&t<KK+.25?'run':'idle',face:t<KK?'think':t<HIT?'grin':'surprised',flip:true})},{sh:t>HIT&&t<HIT+.3?7:0})
 if(t>HIT&&t<HIT+.12){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.25;c.fillStyle='#fff';c.fillRect(0,0,SW,SH);c.restore()}})
// 8b · close on the crossbar, still vibrating — «LATTE!»
add(B.okay-.1,B.aber-.2,(c,t,u)=>{sCam(c,[1.95,1250,760],[2.1,1235,740],u,t,()=>{wobGoal(c,t)})
 kw(c,t,B.latte-.05,B.aber+.1,'LATTE!',960,860,170,'#ffd23f')})
// 8c · «Aber immerhin»: Bruno shrugs, proud-ish; Wurst lies there, sulking
add(B.aber-.2,B.koennen-.1,(c,t,u)=>{const [bx,by]=BR,h=hAt(by)
 sCam(c,[1.5,1320,by-h*.45],[1.62,1330,by-h*.48],u,t,(v)=>{SN.goalFB(c,0)
  const wy=WREST[1];wurstLie(c,WREST[0],wy,wH(wy),t,{face:'sulky',flip:true})
  const bb=[1720,1250];shadow(c,bb[0],bb[1],30*sAt(bb[1]));ball(c,bb[0]-((t-B.aber)*30),bb[1]-30*sAt(bb[1]),30*sAt(bb[1]),-t*3)
  shadow(c,bx,by,h*.24);brunoKit(c,bx,by,h,t,{pose:'shrug',face:'grin',flip:true})})})
// 9 · «Dein Können? 9 %. Dann 18.» — push-in, big numbers
add(B.koennen-.1,B.morgen-.12,(c,t,u)=>{const [bx,by]=BR,h=hAt(by),p9=B.neun,p18=B.n18
 const sh=(t>p9&&t<p9+.2)||(t>p18&&t<p18+.25)?8:0
 sCam(c,[1.55,1380,by-h*.5],[1.95,1420,by-h*.55],u,t,(v)=>{SN.goalFB(c,0)
  const wy=WREST[1];wurstLie(c,WREST[0],wy,wH(wy),t,{face:t>p18?'sly':'sulky',flip:t<p18})
  shadow(c,bx,by,h*.24);brunoKit(c,bx,by,h,t,{pose:t<p18?'idle':'shrug',face:t<p9?'curious':t<p18?'sad':'proud',flip:true})},{sh})
 kw(c,t,p9-.02,p18-.05,'9 %',560,520,230,'#ff8a3a')
 kw(c,t,p18-.02,B.morgen-.1,'18 %',560,520,250,'#7cf03a')
 if(t>p18&&t<p18+.6)for(let k=0;k<8;k++){const a=k/8*2*PI,d=(t-p18)*500;c.save();c.globalAlpha=1-(t-p18)/.6;O(c,560+cos(a)*d,520+sin(a)*d*.7,10,10,'#ffe98a',3);c.restore()}})
// ================================================================= GYM (morning)
const GK=GY.gymKind('day')
const GB=[860,1330]
// 10 · wide: «Am Morgen Kraftraum.» — Bruno walks in to the dumbbell rack; Felix folds towels, Wurst naps under the bench
add(B.morgen-.12,B.hebst-.15,(c,t,u)=>{cam(c,GK,[.92,1320,780],[1.02,1180,830],u,'fresh',()=>{
  const fy=1300,fh=560*GY.gyS(fy)*.97;shadow(c,2050,fy,fh*.24);felix(c,2050,fy,fh,t,'smile','12')
  const wy=GY.BENCH.base+20,wh=560*GY.gyS(wy)*.29;wurstLie(c,1470,wy,wh,t,{face:"sleepy"})
  const k=clamp((t-B.morgen+.1)/1.5),x=mix(1700,GB[0]+60,E(k)),y=GB[1],h=560*GY.gyS(y);shadow(c,x,y,h*.24);brunoKit(c,x,y,h,t,{pose:k<1?'walk':'idle',face:'grin',flip:true})
  GY.gymLights(c,'day',1,t)})})
// 11 · medium: he lifts the dumbbell… and the dumbbell nearly lifts him: it drags his arm out, he tilts, feet leave the floor, wobble — THUD
add(B.hebst-.15,B.tag3-.02,(c,t,u)=>{const DROP=B.hebt+1.05
 cam(c,GK,[1.3,900,965],[1.42,930,975],u,'fresh',()=>{
  const [x,y]=GB,h=560*GY.gyS(y),A=B.hebt-.1
  // Felix in the back, shocked
  const fy=1220,fh=560*GY.gyS(fy);shadow(c,1450,fy,fh*.24);felix(c,1450,fy,fh,t,t>A?'shock':'smile','12')
  const tr=sin(t*60)*(t<DROP?3:0)
  if(t<A){// strain: dumbbell in the hand, shaking, sweat
   shadow(c,x,y,h*.24);brunoKit(c,x+tr,y,h,t,{pose:'idle',face:'ouch'});GY.dumbbell(c,x+h*.14+tr,y-h*.34+sin(t*40)*4,h/560*1.35,.1*sin(t*30),'#e3262f')
   for(let k=0;k<3;k++){const q=fr(t*1.5+k/3);O(c,x-h*.22+k*h*.2,y-h*.85+q*h*.2,5,8,'#bfefff',3)}}
  else if(t<DROP){// lift-off: arm out (point), body hangs from the dumbbell, swinging
   const q=clamp((t-A)/.35),sw=sin((t-A)*7)*.22*q,up=q*h*.1+sin((t-A)*9)*h*.015
   const hx=x+h*.4,hy=y-h*.62-up                                    // hand / dumbbell (pivot)
   shadow(c,x,y,h*.24*(1-q*.4))
   c.save();c.translate(hx,hy);c.rotate(-.28*q+sw);c.translate(-h*.4,h*.62);brunoKit(c,0,0,h,t,{pose:'point',face:'scared'});c.restore()
   GY.dumbbell(c,hx+h*.04,hy,h/560*1.35,-.2,'#e3262f')
   if(q>.5)for(let k=0;k<4;k++){c.save();c.globalAlpha=.7;L(c,'#ffffff',5,x-h*.25+k*h*.15,y+6-up*.4,x-h*.25+k*h*.15,y+30-up*.4);c.restore()}}
  else{// THUD: dumbbell on the floor, Bruno back down, dizzy
   const q=clamp((t-DROP)/.15);shadow(c,x,y,h*.24);brunoKit(c,x,y,h,t,{pose:'idle',face:'dizzy'});GY.dumbbell(c,x+h*.5,mix(y-h*.62,y-h*.08,q),h/560*1.35,0,'#e3262f')
   dust(c,x+h*.5,y,h*.5,(t-DROP)/.7)}
  GY.gymLights(c,'day',1,t)},{sh:t>DROP+.1&&t<DROP+.4?9:0,t})
 if(t>B.hebt+.1&&t<DROP)kw(c,t,B.hebt+.1,DROP,'HILFE!',1350,330,120,'#ffffff')})
// ================================================================= PRESS ROOM (Tag 3)
const PK=TP.pressKind('day')
// people behind the table: coach (seat 0), Bruno (1), press officer (2), then table + name plates again
function panel(c,t,bf,cf='neutral',pf='neutral'){const [x0,y0,h0]=TP.SEATS[0],[x1,y1,h1]=TP.SEATS[1],[x2,y2,h2]=TP.SEATS[2]
 kitMan(c,'officer',x0,y0,h0,t,{face:cf,pose:'idle'},KIT_COACH);whistle(c,x0,y0-h0*.54,h0/640*1.6)
 brunoKit(c,x1,y1,h1,t,{pose:'idle',face:bf})
 kitMan(c,'operator',x2,y2,h2,t+1,{face:pf,pose:'idle',flip:true},KIT_HOME)
 TP.pressTable(c,t);TP.namePlate(c,0,'TRAINER');TP.namePlate(c,1,'NR. 9');TP.namePlate(c,2,'PRESSE')}
// journalists left/right (own copy of pressCrowd: mood 'calm' | 'laugh'; ask = index of the asking reporter)
function crowd(c,t,mood='calm',skip=-1){const all=[...TP.PRESS_L.map((q,i)=>[q[0],q[1],i,0]),...TP.PRESS_R.map((q,i)=>[q[0],q[1],i+20,1])].sort((a,b)=>a[1]-b[1])
 for(const [x,y,i,side] of all){if(i===skip)continue;const h=560*TP.pS(y),lg=mood==='laugh',jy=lg?Math.abs(sin(t*9+i))*h*.03:0
  shadow(c,x,y,h*.24)
  const o={flip:side===1,pose:lg?(i%3===0?'phone':'panic'):(i%3===0?'phone':'idle'),face:lg?(i%2?'laugh':'grin'):(i%2?'curious':'neutral')}
  crowdP(c,x,y-jy,h,t,i+3,o)}}
// big flash storm: every camera fires at once (mid coords) — a = 0..1
function flashStorm(c,t,a){if(a<=0)return;const pts=[...TP.PRESS_L,...TP.PRESS_R].map(([x,y],i)=>[x+(i>=TP.PRESS_L.length?-60:60)*TP.pS(y),y-560*TP.pS(y)*1.05])
 pts.forEach(([x,y],k)=>{const q=a*(.7+.3*sin(t*50+k*2));light(c,x,y,150,'#ffffff',q*.6);c.save();c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,q);c.strokeStyle='#ffffff';c.lineCap='round';c.lineWidth=7
  for(let r=0;r<8;r++){const an=r/8*2*PI+k,R1=20,R2=(r%2?60:110)*q;c.beginPath();c.moveTo(x+cos(an)*R1,y+sin(an)*R1);c.lineTo(x+cos(an)*R2,y+sin(an)*R2);c.stroke()}c.restore()})}
// 12 · wide: «Tag 3. Pressekonferenz.» — the panel, journalists, a few flashes
add(B.tag3-.02,B.rep-.1,(c,t,u)=>{cam(c,PK,[.9,1300,840],[1.0,1300,820],u,'inside',()=>{panel(c,t,'worried','neutral','smile');crowd(c,t);TP.pressFlashes(c,t)})
 kw(c,t,B.tag3+.02,B.press+.4,'TAG 3',960,300,170,'#ffffff')})
// 13 · the reporter on the left stands up with the question (speech bubble), the panel in the back
function bubble(c,t,t0,x,y,l1,l2,tail,to){if(t<t0)return;const a=smooth((t-t0)/.2),k=.8+.2*smooth((t-t0)/.25)+.04*Math.exp(-(t-t0)*8)*sin((t-t0)*28)
 c.save();c.globalAlpha=a;c.translate(x,y);c.scale(k,k);c.rotate(-.02);const tx=(to[0]-x)/k,ty=(to[1]-y)/k
 c.beginPath();c.moveTo(tail[0]+20,-45);c.lineTo(tx,ty);c.lineTo(tail[0]+20,45);c.closePath();c.fillStyle='#fffaf0';c.fill();c.lineWidth=9;c.strokeStyle=INK;c.stroke()
 R(c,-520,-110,1040,220,'#fffaf0',9,50);c.fillStyle='#fffaf0';c.fillRect(tail[0]-12,-38,40,76)
 TX(c,l1,0,-40,70,INK,0);TX(c,l2,0,44,70,INK,0);c.restore()}
const REP=[600,1290]
function reporter(c,t,talk){const [x,y]=REP,h=560*TP.pS(y);shadow(c,x,y,h*.24);crowdP(c,x,y,h,t,1,{flip:false,pose:'point',face:talk?'talk':'curious'})}
add(B.rep-.1,B.sagst-.1,(c,t,u)=>{let rs:any=[0,0];cam(c,PK,[1.32,880,890],[1.42,900,890],u,'inside',(v)=>{panel(c,t,'worried','curious','neutral');crowd(c,t,'calm',0);reporter(c,t,t>B.wie-.1&&t<B.sagst-.3)
  const [x,y]=REP,h=560*TP.pS(y);rs=toScr(v,1,x+h*.16,y-h*.82)})
 bubble(c,t,B.wie-.1,1220,800,'WIE WOLLEN SIE DAS','FINALE GEWINNEN?',[-520,0],rs)})
// 14 · close on Bruno: «Mit… dem Fuß?» — then EVERY camera fires at once, he squints
add(B.sagst-.1,B.saal-.5,(c,t,u)=>{const FL=B.fuss+.05,st=clamp((t-FL)/.15)*(1-clamp((t-FL-.9)/.4))
 cam(c,PK,[2.25,1300,770],[2.45,1300,760],u,'inside',()=>{panel(c,t,t<B.mit?'think':t<FL?'grin':'ouch','neutral','neutral');flashStorm(c,t,st)},{sh:st>.5?5:0,t})
 kw(c,t,B.mit-.05,B.saal-.5,'MIT… DEM FUSS?',960,1000,100,'#ffffff')
 if(st>0)for(const [k,[x,y]] of ([[600,150],[1350,140],[1800,330],[120,620],[1820,820],[260,980],[1650,1000],[760,990],[1100,180]] as any).entries()){const q=st*(.6+.4*sin(t*45+k*1.7));light(c,x,y,160,'#ffffff',q*.8)
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,q);c.strokeStyle='#ffffff';c.lineCap='round';c.lineWidth=8;for(let r=0;r<8;r++){const an=r/8*2*PI+k,R2=(r%2?50:100)*q;c.beginPath();c.moveTo(x+cos(an)*14,y+sin(an)*14);c.lineTo(x+cos(an)*R2,y+sin(an)*R2);c.stroke()}c.restore()}
 if(t>FL&&t<FL+.45){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.5*(1-(t-FL)/.45);c.fillStyle='#ffffff';c.fillRect(0,0,SW,SH);c.restore()}})
// 15 · wide: «Der ganze Saal lacht.» — journalists double over, even the coach laughs; flashes keep popping; Bruno sinks
add(B.saal-.5,B.t1,(c,t,u)=>{cam(c,PK,[1.05,1300,820],[.93,1300,830],u,'inside',()=>{panel(c,t,'sad','laugh','laugh');crowd(c,t,'laugh');TP.pressFlashes(c,t*1.8);TP.pressFlashes(c,t*1.3+.4)})
 kw(c,t,B.lacht-.1,B.t1,'HA HA HA',960,250,120,'#ffd23f')})
// ---------------------------------------------------------------- draw
export const SHOTLIST=S.map(s=>[+s.t0.toFixed(2),+s.t1.toFixed(2)])
export const BEATS=B
export function draw(c,t){let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.save();s.draw(c,t,u);c.restore()
 if(i&&t<s.t0+.1){c.save();c.globalAlpha=.22*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,SW,SH);c.restore()}}
export const part={t0:97.0,t1:138.2,draw}
