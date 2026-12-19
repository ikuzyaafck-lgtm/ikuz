// Segment E (bus): 4.000 € on the phone, warm heater + swaying bus → Bruno dozes off → wakes with a start: 3.500 → the number
// does not move (frozen spinner) → restart → 4.700 € and NOCH 05:00 → panic. Owner: agent 2.
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {extra} from '../../core/friends'
import {shadow,text} from '../../core/style'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,kw,burst,view2,light,layer,LW,LH} from '../kit'
import {lookBg,lookChars} from '../look'
import {phoneUI,hud,eur,INK} from '../ui'
import {seatFront,outsideEU,HEATER} from '../loc/busEU'
import {pick,scr,handPhone,cutFlash} from './D_cafe'
export const lines=["bus","buswake","frozen"]
const L='fresh'
const B=()=>({s:T.s('bus'),vier:T.w('bus','Viertausend'),zeit:T.w('bus','Zeit'),heiz:T.w('bus','Heizung'),schauk:T.w('bus','schaukelt'),schlaf:T.w('bus','schläfst'),be:T.e('bus'),
 ws:T.s('buswake'),blick:T.w('buswake','Blick'),drei:T.w('buswake','dreitausendfünfhundert'),puh:T.w('buswake','Puh'),noch:T.w('buswake','Noch'),we:T.e('buswake'),
 fs:T.s('frozen'),zahl:T.w('frozen','Zahl'),haengt:T.w('frozen','hängt'),start:T.w('frozen','startest'),v47:T.w('frozen','Viertausendsiebenhundert'),noch2:T.w('frozen','Noch'),fuenf:T.w('frozen','fünf'),fe:T.e('frozen')})
const shots=(b,S)=>[[S.t0,'wide'],[b.vier-.3,'med'],[b.heiz-.2,'warm'],[b.schauk-.25,'doze'],[b.ws-.05,'jolt'],[b.blick-.1,'p35'],[b.puh-.15,'puh'],[b.fs-.1,'moment'],[b.zahl-.1,'frozen'],[b.start-.1,'restart'],[b.noch2-.25,'panic']]
export const left=(t)=>{const b=B();return 300-(t-b.v47)}          // seconds until 5000 after the restart (shared with F)
export const mmss=(s)=>{s=max(0,floor(s));return String(floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
const BX=1300,BY=1250,H=600
function passengers(c,t){[[400,0],[760,3],[1660,1],[2200,4]].forEach(([x,i])=>{shadow(c,x,BY-10,80);extra(c,x,BY-8,560,t*.3+i,i)})}
// blurred moving backdrop for phone close-ups
function insBG(c,t){c.save();c.filter='blur(14px)';outsideEU(c,t,1);c.drawImage(layer('busEU',0,0),-700,-300,LW*1.3,LH*1.3);c.restore()}
// frost creeping in from the screen edges (inside phone screen, local coords)
function frost(c,w,h,a){if(a<=0)return;c.save();c.globalAlpha=a*.85;c.fillStyle='#e8f6ff';c.strokeStyle='#ffffff';c.lineWidth=4
 for(let i=0;i<22;i++){const side=i%4,p=((i*37)%100)/100,r=w*(.08+((i*13)%7)/60)*a;const x=side===0?-w/2:side===1?w/2:-w/2+p*w,y=side<2?-h/2+p*h:side===2?-h/2:h/2;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()}
 c.globalAlpha=a;for(let i=0;i<6;i++){const x=(i%2?1:-1)*w*.4,y=-h*.4+i*h*.16;c.save();c.translate(x,y);for(let k=0;k<3;k++){c.rotate(PI/3);c.beginPath();c.moveTo(-w*.06,0);c.lineTo(w*.06,0);c.stroke()}c.restore()}c.restore()}
function spinner(c,x,y,r,t,a=1){c.save();c.globalAlpha=a;c.lineCap='round';for(let i=0;i<10;i++){const an=i/10*2*PI+floor(t*10)/10*2*PI;c.strokeStyle='rgba(255,255,255,'+(.15+.85*i/10)+')';c.lineWidth=r*.22;c.beginPath();c.moveTo(x+cos(an)*r*.55,y+sin(an)*r*.55);c.lineTo(x+cos(an)*r,y+sin(an)*r);c.stroke()}c.restore()}
export function draw(c,t,S){
 const b=B(),sh=pick(t,shots(b,S),S.t1),{n,u,e}=sh
 const sway=sin(t*1.7)*(t>b.heiz&&t<b.ws?1.6:1)
 if(['wide','med','warm','doze','jolt','puh','moment','panic'].includes(n)){
  outsideEU(c,t,1)
  const cam:any={wide:[1.0,1.08,1300,1300,960],med:[1.55,1.65,1330,1360,1000],warm:[1.4,1.5,1240,1280,1040],doze:[2.05,2.25,1310,1320,900],jolt:[mix(2.5,2.05,smooth(u*4)),2.05,1310,1310,900],
   puh:[1.5,1.6,1380,1420,960],moment:[2.1,2.2,1330,1340,880],panic:[1.25,1.35,1300,1260,880]}[n]
  const v=view2(c,'busEU',mix(cam[0],cam[1],e),mix(cam[2],cam[3],e)+sway*12,cam[4]+sway*5)
  lookBg(c,L)
  const asleep=t>b.schlaf-.1&&t<b.ws,stand=n==='panic'&&t>b.noch2-.1
  v.mid(()=>{
   passengers(c,t)
   if(!stand){const face=n==='wide'?'curious':n==='med'?(t>b.zeit?'aah':'curious'):n==='warm'?'aah':n==='doze'?(asleep?'smug':'aah'):n==='jolt'?'shocked':n==='puh'?(t>b.noch?'smug':'aah'):n==='moment'?'think':'panic'
    shadow(c,BX,BY-10,90);bruno(c,BX,BY,H,t,{pose:asleep?'idle':'phone',face,tilt:asleep?.12+.04*sway:n==='jolt'?-.06*clamp(1-u*3):.02*sway})}
   c.save();seatFront(c);c.restore()
   const wf=t>b.heiz-.2&&t<b.ws+.6?'sleepy':n==='panic'?'surprised':'happy'
   if(n==='wide'){shadow(c,1120,1440,60);wurst(c,1120,1440,180,t,{pose:'idle',face:wf,flip:false})}
   if(stand){const jx=BX+30*sin(t*20);shadow(c,jx,1450,110);bruno(c,jx,1450,640,t,{pose:'panic',face:'panic'})}})
  v.front();lookChars(c,L)
  // heater glow + warm air
  if(n==='warm'||n==='doze'){const k=n==='warm'?smooth((t-b.heiz)/.6):1-.5*u
   v.mid(()=>{for(let x=HEATER.x0+200;x<HEATER.x1;x+=420)light(c,x,1030,320,'#ff8a3a',.45*k)
    c.save();c.globalAlpha=.55*k;c.strokeStyle='#ffd0a0';c.lineWidth=8;c.lineCap='round';if(n==='warm')for(let i=0;i<6;i++){const x=[700,800,900,1650,1750,1850][i],ph=(t*.8+i*.37)%1;c.beginPath();for(let s=0;s<4;s++)c.lineTo(x+20*sin(s*1.4+t*3+i),1000-ph*90-s*25);c.stroke()}c.restore()})}
  if(t>b.heiz&&t<b.ws){const k=smooth((t-b.heiz)/2)*(n==='doze'?1:.6);c.save();c.globalCompositeOperation='multiply';c.globalAlpha=.35*k;const R=c.createRadialGradient(960,540,300,960,540,1100);R.addColorStop(0,'#ffffff');R.addColorStop(1,'#7a4020');c.fillStyle=R;c.fillRect(0,0,1920,1080);c.restore()}
  if(n==='med')kw(c,t,b.vier,b.zeit+.9,'4.000 €',1480,230,170,'#ffe14d')
  if(n==='doze'&&asleep){const [hx,hy]=scr(v,BX+90,BY-H*.95);burst(c,max(330,hx-420),max(200,hy+40),.6,'Zzz',t-b.schlaf)}
  if(n==='jolt')burst(c,440,250,.7,'HUCH!',t-b.ws-.05)
  if(n==='puh')kw(c,t,b.noch,b.we+.3,'NOCH ~25 MIN',1420,230,110,'#fff')
  if(n==='panic'){hud(c,'NOCH '+mmss(left(t)),true);if(stand)kw(c,t,b.fuenf,b.fe+.6,'5 MIN!',560,130,130,'#ff3b4a')}
 }
 if(n==='p35'||n==='frozen'||n==='restart'){
  insBG(c,t);lookChars(c,L)
  const fr=n==='frozen'?smooth((t-b.zahl-.4)/1.2):0,boot=n==='restart'&&t<b.v47
  handPhone(c,980,520+6*sin(t*2),420,-.05,(c,x,y,w,r)=>{
   if(boot){const hh=w*2.05;c.save();c.translate(x,y);c.rotate(r);c.lineJoin='round';c.beginPath();c.roundRect(-w/2-18,-hh/2-18,w+36,hh+36,w*.16);c.fillStyle='#14141c';c.fill();c.lineWidth=12;c.strokeStyle=INK;c.stroke()
    c.beginPath();c.roundRect(-w/2,-hh/2,w,hh,w*.12);c.fillStyle='#000';c.fill();const ph=t-b.start
    if(ph>.35){c.strokeStyle='#fff';c.lineWidth=14;c.lineCap='round';c.beginPath();c.arc(0,-40,60,-PI/2+.6,-PI/2-.6+2*PI);c.stroke();c.beginPath();c.moveTo(0,-110);c.lineTo(0,-40);c.stroke();spinner(c,0,140,50,t)}
    c.restore();return}
   const val=n==='p35'||n==='frozen'?3500:4700+max(0,floor(t-b.v47)),red=n==='restart'
   phoneUI(c,x,y,w,r,eur(val),0,red?'NOCH '+mmss(left(t)):'')
   if(fr>0){c.save();c.translate(x,y);c.rotate(r);const hh=w*2.05;c.beginPath();c.roundRect(-w/2,-hh/2,w,hh,w*.12);c.clip();frost(c,w,hh,fr);if(t>b.haengt-.1){c.fillStyle='rgba(10,20,60,.45)';c.fillRect(-w/2,hh*.05,w,hh*.3);spinner(c,0,hh*.2,70,t)}c.restore()}
  },300,1400)
  if(n==='frozen'&&t>b.haengt)burst(c,1520,260,.7,'HÄNGT!',t-b.haengt)
  if(n==='restart'&&!boot)kw(c,t,b.v47,b.noch2,'4.700 €',1500,260,170,'#ffe14d')}
 cutFlash(c,t,sh.a)
}
export const sfx=():any[]=>{const b=B();return [
 [T.s('bus')-2.2,'bus',.45],[T.s('bus')-2.0,'engine',.3],[b.vier,'pop',.5],[b.heiz,'fizz',.25],[b.schauk,'engine',.25],[b.schlaf,'tape_warble',.3],
 [b.ws-.05,'whoosh',.6],[b.ws,'boing',.5],[b.blick,'pager',.4],[b.puh,'whoosh',.3],[b.noch,'pop',.4],
 [b.fs-.1,'thud',.35],[b.zahl,'click',.4],[b.zahl+.6,'click',.35],[b.haengt,'static',.5],[b.start,'button',.6],[b.start+.4,'modem',.3],[b.v47,'pager',.6],[b.v47+.05,'pop',.5],
 [b.noch2-.25,'whoosh',.5],[b.noch2,'alarm',.5],[b.noch2+.6,'ring_bell',.5],[b.fe,'brakes',.5]]}
