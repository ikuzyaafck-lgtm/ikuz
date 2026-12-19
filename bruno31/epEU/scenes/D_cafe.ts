// Segment D (cafe): coffee 2,80 € → phone beep → balance 940 → 0, Bruno shocked; lesson (wait until just under 5000); Q1. Owner: agent 2.
// Also exports the small helpers used by E–H (shot picker, phone shell, thought bubble, TV icon, phone pos).
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {extra} from '../../core/friends'
import {shadow,text} from '../../core/style'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,kw,burst,qcard,view2,light,layer,LW,LH} from '../kit'
import {lookBg,lookChars} from '../look'
import {phoneUI,eur,INK,SLEEVE,SKIN} from '../ui'
import {counterFront,cup,FLOOR} from '../loc/cafeEU'
export const lines=["cafe","lesson","q1"]
// ---------- shared helpers (agent 2 segments)
export function pick(t,SH,t1){let j=0;for(let i=0;i<SH.length;i++)if(SH[i][0]<=t)j=i
 const a=SH[j][0],b=j+1<SH.length?SH[j+1][0]:t1;return {j,n:SH[j][1],u:clamp((t-a)/max(.01,b-a)),e:smooth((t-a)/max(.01,b-a)),a,b}}
// phone in Bruno's hand (pose 'phone'), layer coords
export const phonePt=(x,y,h,flip=false)=>{const k=h/1156;return [x+(flip?-1:1)*382*k,y-760*k]}
// screen point of a mid-layer point
export const scr=(v,x,y)=>{const [tx,ty,s]=v.tr(1);return [tx+x*s,ty+y*s,s]}
// phone body like phoneUI (same frame), custom screen fn(c,w,h) — for alarm / shop app screens
export function phoneShell(c,x,y,w,rot,fn){const h=w*2.05;c.save();c.translate(x,y);c.rotate(rot);c.lineJoin='round'
 c.beginPath();c.roundRect(-w/2-18,-h/2-18,w+36,h+36,w*.16);c.fillStyle='#14141c';c.fill();c.lineWidth=12;c.strokeStyle=INK;c.stroke()
 c.save();c.beginPath();c.roundRect(-w/2,-h/2,w,h,w*.12);c.clip();fn(c,w,h);c.restore()
 c.beginPath();c.roundRect(-w*.12,-h/2-6,w*.24,14,7);c.fillStyle='#14141c';c.fill();c.restore()}
// hand holding a phone from below-left (screen space), fn draws the screen at (x,y,w,rot)
export function handPhone(c,x,y,w,rot,fn,sx=260,sy=1300){
 const a=Math.atan2(y+w*.7-sy,x-w*.2-sx),L=Math.hypot(x-w*.2-sx,y+w*.7-sy);c.save();c.translate(sx,sy);c.rotate(a);c.beginPath();c.roundRect(-40,-110,L-40,220,30);c.fillStyle=SLEEVE;c.fill();c.lineWidth=12;c.strokeStyle=INK;c.stroke();c.restore()
 const ov=(px,py,A,B,r)=>{c.beginPath();c.ellipse(px,py,A,B,r,0,2*PI);c.fillStyle=SKIN;c.fill();c.lineWidth=12;c.strokeStyle=INK;c.stroke()}
 ov(x-w*.05,y+w*.75,w*.42,w*.34,-.4);fn(c,x,y,w,rot);ov(x-w*.5,y+w*.5,w*.17,w*.3,.5)}
// thought bubble (screen space): centre x,y, size w×h, tail towards (tx,ty), a = alpha, fn draws content at (0,0)
export function bubble(c,x,y,w,h,tx,ty,a,fn){if(a<=0)return;c.save();c.globalAlpha=a;c.lineWidth=8;c.strokeStyle=INK;c.fillStyle='#fffaf0'
 for(let k=0;k<3;k++){const u=(k+1)/4,r=14+k*9;c.beginPath();c.arc(mix(tx,x,u*.8),mix(ty,y+h*.35,u*.8),r,0,2*PI);c.fill();c.stroke()}
 c.beginPath();for(let i=0;i<14;i++){const an=i/14*2*PI;c.ellipse(x+cos(an)*w*.42,y+sin(an)*h*.38,w*.17,h*.2,0,0,2*PI)}c.fill();c.stroke()
 c.beginPath();c.ellipse(x,y,w*.46,h*.42,0,0,2*PI);c.fill();c.save();c.translate(x,y);fn&&fn();c.restore();c.restore()}
// TV icon (screen space, centre), s=1 ≈ 220 px wide
export function tvIcon(c,x,y,s,t=0){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineWidth=9;c.strokeStyle=INK
 c.beginPath();c.roundRect(-110,-75,220,140,12);c.fillStyle='#211424';c.fill();c.stroke()
 const g=c.createLinearGradient(-100,-65,100,55);g.addColorStop(0,'#3a7bff');g.addColorStop(1,'#c45bff');c.beginPath();c.roundRect(-98,-63,196,116,6);c.fillStyle=g;c.fill()
 c.globalAlpha=.35;c.fillStyle='#fff';c.beginPath();c.moveTo(-90,-55);c.lineTo(-30,-55);c.lineTo(-80,40);c.closePath();c.fill();c.globalAlpha=1
 c.beginPath();c.moveTo(-40,65);c.lineTo(-60,95);c.moveTo(40,65);c.lineTo(60,95);c.stroke();c.restore()}
export function crossOut(c,x,y,r,u){if(u<=0)return;c.save();c.lineCap='round';c.strokeStyle='#e5302a';c.lineWidth=26
 const a=clamp(u*2),b=clamp(u*2-1);c.beginPath();c.moveTo(x-r,y-r);c.lineTo(x-r+2*r*a,y-r+2*r*a);c.stroke();if(b>0){c.beginPath();c.moveTo(x+r,y-r);c.lineTo(x+r-2*r*b,y-r+2*r*b);c.stroke()}c.restore()}
export function cutFlash(c,t,a){const d=t-a;if(d>=0&&d<.1){c.save();c.globalAlpha=(.1-d)/.1*.35;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
// ---------- segment D
const L='fresh'
const w=(x,n=1)=>T.w('cafe',x,n)
const B=()=>({s:T.s('cafe'),kaffee:w('Kaffee'),zwei:w('Zwei'),zahlst:w('zahlst'),piep:w('Piep'),und:w('Und'),nul:w('Null'),neun:w('Neunhundertvierzig'),weg:w('weg'),fuer:w('Für'),kaffee2:w('Kaffee',2),ce:T.e('cafe'),
 ls:T.s('lesson'),klein:T.w('lesson','klein'),verl:T.w('lesson','verliert'),also:T.w('lesson','Also'),bis:T.w('lesson','Bis'),fuenf:T.w('lesson','fünftausend'),kaufst:T.w('lesson','kaufst'),richt:T.w('lesson','Richtiges'),le:T.e('lesson'),
 q:T.s('q1'),qe:T.e('q1')})
const shots=(b,S)=>[[S.t0,'wide'],[b.s-.1,'order'],[b.zahlst-.15,'pay'],[b.und-.1,'bal'],[b.weg-1.1,'shock'],[b.ls-.1,'lesson'],[b.also-.1,'wait'],[b.kaufst-.45,'dream'],[b.q-.1,'q1']]
// barista behind the counter + counter + cup
function bar(c,t,cupX){shadow(c,1880,1385,80);extra(c,1880,1390,600,t,2);counterFront(c);if(cupX)cup(c,cupX,1052,1,t)}
export function draw(c,t,S){
 const b=B(),sh=pick(t,shots(b,S),S.t1),{n,u,e}=sh,H=660
 const cupX=t<b.kaffee-.2?0:mix(1880,1560,smooth((t-b.kaffee+.2)/.5))
 if(n==='wide'||n==='order'||n==='shock'){
  const v=n==='wide'?view2(c,'cafeEU',mix(1.0,1.08,e),mix(1250,1350,e),1000):n==='order'?view2(c,'cafeEU',mix(1.5,1.62,e),mix(1380,1420,e),1010):view2(c,'cafeEU',mix(2.0,2.25,e),mix(1240,1300,e),930)
  lookBg(c,L)
  const wk=n==='wide'&&t<S.t0+1.9,bx=n==='wide'?mix(760,1160,smooth((t-S.t0)/1.9)):1160
  v.mid(()=>{bar(c,t,cupX)
   shadow(c,bx-190,FLOOR,60);wurst(c,bx-190,FLOOR,190,t,{pose:wk?'walk':'idle',face:n==='shock'?'surprised':'happy'})
   const face=n==='shock'?(t<b.fuer?'shocked':'worried'):n==='order'?(t>b.zwei?'curious':'neutral'):'curious'
   shadow(c,bx,FLOOR,110);bruno(c,bx,FLOOR,H,t,{pose:wk?'walk':(n==='order'&&t<b.zahlst-.6?'idle':'phone'),face,tilt:n==='shock'&&t<b.fuer?-.05:0})})
  v.front();lookChars(c,L)
  if(n==='order')kw(c,t,b.zwei,b.zahlst-.2,'2,80 €',1500,220,150,'#ffe14d')
  if(n==='shock'){kw(c,t,b.neun,b.weg+.6,'−940 €',1500,260,170,'#ff3b4a');const [cx,cy]=scr(v,1560,1000);if(t>b.fuer){c.save();c.strokeStyle='#ffe14d';c.lineWidth=10;const k=1+.1*sin(t*12);for(let i=0;i<6;i++){const an=-PI/2+(i-2.5)*.45;c.beginPath();c.moveTo(cx+cos(an)*150*k,cy-60+sin(an)*150*k);c.lineTo(cx+cos(an)*210*k,cy-60+sin(an)*210*k);c.stroke()}c.restore()}}
 }
 if(n==='pay'){ // close insert: phone moves to the card terminal → PIEP, green tick
  c.save();c.filter='blur(14px)';c.drawImage(layer('cafeEU',0,0),-900,-350,LW*1.35,LH*1.35);c.restore();lookChars(c,L);c.fillStyle='rgba(30,40,30,.15)';c.fillRect(0,0,1920,1080)
  const ok=t>=b.piep
  c.save();c.translate(1380,560);c.rotate(.06);c.lineJoin='round';c.lineWidth=12;c.strokeStyle=INK
  c.beginPath();c.roundRect(-210,-330,420,700,50);c.fillStyle='#2a2a38';c.fill();c.stroke()
  c.beginPath();c.roundRect(-160,-280,320,230,20);c.fillStyle=ok?'#4fd17a':'#9ff0b0';c.fill();c.lineWidth=8;c.stroke()
  text(c,ok?'✓':'2,80 €',0,-165,ok?140:84,ok?'#fff':'#14301e',0)
  for(let a=0;a<3;a++)for(let r=0;r<3;r++){c.beginPath();c.roundRect(-140+a*100,10+r*95,80,70,14);c.fillStyle=['#cfd3dc','#cfd3dc','#ffcf3f'][a];c.fill();c.lineWidth=6;c.stroke()}
  c.restore()
  if(ok)light(c,1380,400,500,'#7dff9a',.35*clamp(1-(t-b.piep)*1.2))
  const k=smooth((t-b.zahlst)/(b.piep-b.zahlst)),px=mix(520,1000,k),py=mix(640,520,k)
  handPhone(c,px,py,230,mix(-.1,.35,k),(c,x,y,ww,r)=>phoneUI(c,x,y,ww,r,eur(940),0),mix(-100,200,k),1250)
  if(ok)burst(c,1380,180,.75,'PIEP!',t-b.piep)}
 if(n==='bal'){ // balance close-up: 940 → 0 on 'Null'
  c.save();c.filter='blur(16px)';c.drawImage(layer('cafeEU',0,0),-600,-250,LW*1.25,LH*1.25);c.restore();lookChars(c,L)
  const roll=clamp((t-(b.nul-.35))/.35),z=t>=b.nul,val=t<b.nul-.35?940:z?floor(max(0,t-b.nul)):940*(1-roll),sh=z&&t<b.nul+.3?16*sin(t*90):0
  c.save();c.translate(sh,0);handPhone(c,980,520+6*sin(t*2),420,-.05,(c,x,y,ww,r)=>phoneUI(c,x,y,ww,r,eur(val),z&&t<b.nul+.5?1:0),300,1400);c.restore()
  if(z&&t<b.nul+.25){c.save();c.globalAlpha=(b.nul+.25-t)*2;c.fillStyle='#ff2040';c.fillRect(0,0,1920,1080);c.restore()}
  kw(c,t,b.neun,b.weg+1.0,'−940 €',1500,260,170,'#ff3b4a')}
 if(n==='lesson'||n==='wait'||n==='dream'||n==='q1'){
  const v=n==='lesson'?view2(c,'cafeEU',mix(1.35,1.45,e),mix(820,880,e),1010):n==='wait'?view2(c,'cafeEU',mix(1.85,2.0,e),mix(880,900,e),930):n==='dream'?view2(c,'cafeEU',mix(1.6,1.5,e),mix(1000,980,e),880):view2(c,'cafeEU',mix(1.05,1.12,e),mix(1100,1150,e),1000)
  lookBg(c,L)
  const out=n==='q1'&&t>b.qe+1.9,bx=out?mix(860,700,smooth((t-b.qe-1.9)/1.2)):860
  v.mid(()=>{bar(c,t,0);cup(c,560,1060,.75,t,n!=='q1'||t<b.qe)
   shadow(c,1080,FLOOR,60);wurst(c,1080,FLOOR,190,t,{pose:'idle',face:n==='q1'?'sleepy':'neutral',flip:true})
   const face=n==='lesson'?(t>b.klein?'think':'curious'):n==='wait'?(t>b.fuenf?'curious':'think'):n==='dream'?(t>b.richt?'sly':'think'):'think'
   shadow(c,bx,FLOOR,110);bruno(c,bx,FLOOR,H,t,{pose:out?'walk':(n==='wait'?'phone':'idle'),face,flip:out})})
  v.front();lookChars(c,L)
  if(n==='lesson'){kw(c,t,b.klein,b.also-.15,'KLEIN KAUFEN',1380,200,120,'#fff');kw(c,t,b.verl,b.also-.15,'= GROSS VERLIEREN',1380,340,110,'#ff3b4a')}
  if(n==='wait')kw(c,t,b.fuenf,b.kaufst-.5,'4.999 €',1450,260,170,'#ffe14d')
  if(n==='dream'){const [hx,hy]=scr(v,860+60,FLOOR-H*.98),a=smooth((t-b.kaufst)/.25)
   bubble(c,1350,330,560,360,hx+60,hy-20,a,()=>{if(t>b.richt-.05)tvIcon(c,0,0,1.25*(.8+.2*smooth((t-b.richt)/.2)));else text(c,'?',0,0,180,'#211424',0)})
   if(t>b.richt)for(let i=0;i<5;i++){const an=i*1.3+t*2,r=220+20*sin(t*6+i);c.save();c.globalAlpha=.8;text(c,'✦',1350+cos(an)*r,330+sin(an)*r*.6,46,'#ffe14d',6);c.restore()}}
  if(n==='q1')qcard(c,t,b.q,b.qe+2.0,'Was kaufst du','für 5.000 €?')
 }
 cutFlash(c,t,sh.a)
}
export const sfx=():any[]=>{const b=B();return [
 [T.s('cafe')-2.15,'ring_bell',.5],[T.s('cafe')-1.9,'step',.4],[T.s('cafe')-1.5,'step',.4],[T.s('cafe')-1.1,'step',.4],[T.s('cafe')-.7,'step',.35],
 [b.kaffee-.1,'pop',.5],[b.zwei,'coin',.4],[b.zahlst-.15,'whoosh',.4],[b.piep,'beep',.8],[b.und-.1,'whoosh',.35],[b.nul-.35,'click',.5],[b.nul,'crash',.5],[b.neun,'boing',.5],[b.fuer,'slurp',.35],
 [b.ls-.1,'whoosh',.3],[b.klein,'pop',.5],[b.verl,'thud',.5],[b.also,'tape_click',.3],[b.fuenf,'click',.5],[b.kaufst-.3,'pop',.5],[b.richt,'sparkle',.6],
 [b.q,'pop',.6],[b.qe+1.9,'step',.35],[b.qe+2.3,'step',.35]]}
