// epNB/e1 · P4 (192.6 → 242.6 s, day): Supermarkt 1 (shopNB) — people whisper «…», «Da ist er wieder!», cashier «Hast du wieder was
// geklaut?», «SICHERHEITSDIENST!», the guard searches Thomas in front of everyone, pockets out one by one, from the last pocket only a
// moth + dust → «LEER.», awkward silence, pushed out, glass door shuts «Lass dich hier nicht mehr blicken.»
// → «2 KM»: a very long street, Thomas tiny, a neighbour crosses the street, a mother pulls her child aside (STREET loc, see below)
// → discountNB «FRISCHMARKT» where nobody knows him: last coins (insert, 5,73 €), bread / milk / veg into the basket, last 2 € → small
// bag of dog food, friendly cashier «Für deinen Hund?» – «Für Wurst. Sie hat Hunger.» (thought cloud with Wurst), fridge «899 €» vs
// «0,00 €», walk out → «−95 %». HUD (VERTRAUEN) is drawn by the lead: top-left kept free. Times follow the VO via T.w.
import {DOG} from '../../doggate'
import {wurst} from '../../../core/actors'
import {shadow} from '../../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {flash,shake} from '../../../epMIL/hud'
import {THOMAS} from '../../chars'
import {guy,sideP,customer,kwI,vignette,tint} from '../../t1/nb1kit'
import * as SH from '../../loc/shopNB'
import * as DI from '../../loc/discountNB'
import * as LS from '../../loc/longStreetNB'
import {castP,VOGEL} from '../../cast'
const INK='#211424',F='Montserrat, sans-serif'
const E=(u)=>smooth(clamp(u))
const W=(s,a,n=1)=>T.w(s,a,n)
const TH=THOMAS.t1
// ---------------------------------------------------------------- beats (final seconds)
const B={
 t0:192.6, kaum:W('Kaum',194.5), tusch:W('tuscheln',196), jemand:W('Jemand',197), da:W('da',198), kass:W('Die',199.5), geklaut:W('geklaut',201),
 ich:W('Ich',202), nichts:W('nichts',202.3), sich:W('Sicherheitsdienst',203.5), wach:W('Ein',204.5), vor:W('Vor',206), jede:W('Jede',207.3),
 tasche:W('Tasche',207.6), leer:W('Leer',208.4), nichts2:W('Nichts',209.3), trotz:W('Trotzdem',210), tuer:W('Tür',211), lass:W('Lass',212),
 also:W('Also',213.5), zwei:W('Zwei',214.8), bis:W('Bist',216), keiner:W('keiner',217.5), sieht:W('sieht',219.3), nachbar:W('Ein',218.8), wechselt:W('wechselt',220), mutter:W('Eine',221.9),
 zieht:W('zieht',222.3), zaehlst:W('Du',223.5), brot:W('Brot',226), milch:W('Milch',227), gemuese:W('Gemüse',228), und:W('Und',229.2),
 zwei2:W('zwei',229.8), kleine:W('kleine',231.2), hundef:W('Hundefutter',232), die2:W('Die',233.1), hund:W('Hund',234.6), fuer:W('Für',235.4),
 sie:W('Sie',236.4), kuehl:W('Kühlschrank',238), nat:W('natürlich',239.3), nicht:W('nicht',239.7), minus:W('Minus',240.4), p95:W('95',240.8),
 t1:242.6}
// ---------------------------------------------------------------- small helpers / props (episode-only, ink outline)
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const L=(c,col,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
const TX=(c,s,x,y,n,f,k=INK,font='900 ')=>{c.save();c.font=font+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.18;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y);c.restore()}
// speech bubble (tail points to the speaker: dx,dy offset of the tail tip from the bubble centre). a = 0..1 pop
function bubble(c,x,y,s,a,txt,n=46,tdx=-40,tdy=90,col='#fffaf0'){if(a<=0)return;const k=.6+.4*E(a*1.6)+.06*Math.exp(-a*6)*sin(a*30)
 c.save();c.globalAlpha=clamp(a*3);c.translate(x,y);c.scale(k,k);c.font='900 '+n+'px '+F;const w=Math.max(n*2.2,c.measureText(txt).width+n*1.1),h=n*1.7
 c.beginPath();c.moveTo(-w*.12,h*.4);c.lineTo(tdx,tdy);c.lineTo(w*.12,h*.4);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()
 R(c,-w/2,-h/2,w,h,col,6,h/2);c.beginPath();c.moveTo(-w*.11,h*.42);c.lineTo(w*.11,h*.42);c.lineWidth=9;c.strokeStyle=col;c.stroke()
 TX(c,txt,0,2,n,INK,0);c.restore();void s}
// «…» whisper bubble (dots wobble)
function whisper(c,x,y,s,a,t,tdx=-30){if(a<=0)return;bubble(c,x,y,s,a,'',40,tdx,70);if(a<.15)return
 c.save();c.globalAlpha=clamp(a*3);for(let k=0;k<3;k++)O(c,x-30+k*30,y-4*Math.abs(sin(t*9+k)),8,8,INK,0);c.restore()}
// thought cloud (fn draws inside, origin = centre)
function thought(c,x,y,w,h,a,fn,tx=-1){if(a<=0)return;const k=.6+.4*E(a);c.save();c.globalAlpha=clamp(a*2);c.translate(x,y);c.scale(k,k)
 for(let i=0;i<9;i++){const an=i/9*2*PI;O(c,cos(an)*w*.42,sin(an)*h*.38,w*.22,h*.24,'#fffaf0',6)}O(c,0,0,w*.46,h*.42,'#fffaf0',0)
 O(c,tx*w*.38,h*.62,26,22,'#fffaf0',5);O(c,tx*w*.5,h*.82,14,12,'#fffaf0',4);fn&&fn();c.restore()}
// gold € coin; spin = angle (scaleX = cos)
function coin(c,x,y,r,spin=0,val='1'){c.save();c.translate(x,y);c.scale(Math.max(.08,Math.abs(cos(spin))),1);O(c,0,0,r,r,val==='2'?'#d8dce0':'#ffcf3f',Math.max(3,r*.12));O(c,0,0,r*.72,r*.72,val==='2'?'#ffcf3f':'#ffe07a',Math.max(2,r*.07));TX(c,val==='c'?'¢':val+' €',0,r*.05,r*.46,'#8a6a10',0);c.restore()}
// one turned-out trouser pocket (side s = -1 / 1), a 0..1 = how far it is pulled out (Thomas h, feet at x,y)
function pocket(c,x,y,h,s,a){if(a<=0)return;const k=E(a),lw=Math.max(3,h*.008)
 c.save();c.beginPath();c.moveTo(x+s*h*.1,y-h*.40);c.lineTo(x+s*h*.18,y-h*.41);c.lineTo(x+s*h*(.16+.02*k),y-h*(.41-.1*k));c.lineTo(x+s*h*.11,y-h*(.40-.09*k));c.closePath()
 c.fillStyle='#f4f0ea';c.fill();c.lineWidth=lw;c.strokeStyle=INK;c.stroke();c.restore()}
// moth: x,y centre, s scale, flap phase
function moth(c,x,y,s,t,a=1){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.scale(s,s);const f=.25+.75*Math.abs(sin(t*38))
 for(const d of [-1,1]){c.save();c.scale(d,f);c.beginPath();c.moveTo(0,-4);c.bezierCurveTo(30,-40,60,-30,56,-4);c.bezierCurveTo(54,14,24,16,0,6);c.closePath();c.fillStyle='#b8ab92';c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke()
  O(c,30,-10,8,6,'#8a7c66',0);c.restore()}
 O(c,0,0,7,18,'#7a6a56',4);L(c,INK,3,-3,-16,-14,-34);L(c,INK,3,3,-16,14,-34);c.restore()}
// dust puff
function dust(c,x,y,s,u){if(u<0||u>1)return;c.save();for(let k=0;k<9;k++){const an=k/9*2*PI+.4,d=(20+u*90)*s;c.globalAlpha=.55*(1-u);O(c,x+cos(an)*d,y+sin(an)*d*.6-u*40*s,(12+u*22)*s,(10+u*18)*s,'#d8d0c0',0)}c.restore()}
// hand basket (handle top at x,y)
function basket(c,x,y,s,items=0,t=0){c.save();c.translate(x,y);c.scale(s,s)
 if(items>0){c.save();c.rotate(-.15);R(c,-46,-6,62,40,'#c88440',5,18);c.restore()}                       // bread
 if(items>1){R(c,6,-30,28,62,'#ffffff',4,4);R(c,6,-10,28,16,'#3e7ab0',0)}                                  // milk
 if(items>2){for(let k=0;k<3;k++){L(c,INK,13,24+k*8,-8+k*4,56+k*6,10+k*2);L(c,'#f28c28',8,24+k*8,-8+k*4,56+k*6,10+k*2);L(c,'#4fa05a',5,24+k*8,-8+k*4,14+k*8,-22+k*4)}} // carrots
 if(items>3){c.save();c.translate(-14,8);DI.dogFood(c,0,0,.62,'');c.restore()}
 c.beginPath();c.moveTo(-64,0);c.lineTo(64,0);c.lineTo(52,56);c.lineTo(-52,56);c.closePath();c.fillStyle='#f28c28';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
 for(let k=-36;k<=36;k+=24)L(c,INK,3,k,8,k*.88,50);L(c,INK,3,-58,26,58,26)
 c.beginPath();c.moveTo(-40,0);c.quadraticCurveTo(0,-70,40,0);c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.restore();void t}
// fridge prop (bottom centre x,y; s 1 ≈ 520 px tall)
function fridge(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);O(c,0,4,170,18,'#00000033',0)
 R(c,-140,-520,280,520,'#f4f6f8',8,26);L(c,INK,6,-140,-330,140,-330);R(c,100,-480,16,110,'#9aa3ad',4,8);R(c,100,-290,16,140,'#9aa3ad',4,8)
 c.save();c.globalAlpha=.5;L(c,'#ffffff',14,-110,-490,-110,-360);L(c,'#ffffff',14,-110,-300,-110,-60);c.restore();R(c,-60,-450,90,40,'#bfe6f6',4,6);c.restore()}
// swinging price tag
function ptag(c,x,y,s,txt,sw=0,col='#ffcf3f',tc='#e5302a'){c.save();c.translate(x,y);c.rotate(sw);L(c,INK,4*s,0,0,0,40*s);c.translate(0,40*s)
 c.beginPath();c.moveTo(-170*s,30*s);c.lineTo(-130*s,-10*s);c.lineTo(170*s,-10*s);c.lineTo(170*s,90*s);c.lineTo(-130*s,90*s);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=6*s;c.strokeStyle=INK;c.stroke()
 O(c,-120*s,30*s,10*s,10*s,'#fff',3*s);TX(c,txt,25*s,40*s,78*s,tc,0);c.restore()}
// shop exit door (shopNB, layer-1 coords): bright street outside, sliding glass panels (open 0..1), gate posts in front
const EXIT={x0:900,x1:1140,top:700,base:1100}
function exitOutside(c){const D=EXIT
 const g=c.createLinearGradient(0,D.top,0,D.base);g.addColorStop(0,'#bfe0f4');g.addColorStop(.55,'#fff2d8');g.addColorStop(.56,'#c8bca8');g.addColorStop(1,'#a89c8a')
 R(c,D.x0-20,D.top-30,D.x1-D.x0+40,D.base-D.top+30,'#9aa3ad',6,4);R(c,D.x0,D.top,D.x1-D.x0,D.base-D.top,g,5)
 c.save();c.beginPath();c.rect(D.x0,D.top,D.x1-D.x0,D.base-D.top);c.clip();R(c,D.x0-10,D.top+60,120,190,'#e8a98c',4);R(c,D.x0+150,D.top+30,140,220,'#f3d8a6',4);c.restore()
 R(c,D.x0+20,D.top-26,D.x1-D.x0-40,22,'#4fa05a',4,6)}
function exitGlass(c,open){const D=EXIT,hw=(D.x1-D.x0)/2,off=open*hw*.92
 c.save();c.beginPath();c.rect(D.x0,D.top,D.x1-D.x0,D.base-D.top);c.clip()
 for(const [x0,dir] of [[D.x0,-1],[D.x0+hw,1]] as any){const x=x0+dir*off;c.save();c.globalAlpha=.32;R(c,x,D.top,hw,D.base-D.top,'#d8f0ff',0);c.globalAlpha=.55;c.beginPath();c.moveTo(x+30,D.top);c.lineTo(x+70,D.top);c.lineTo(x+20,D.top+220);c.lineTo(x-20,D.top+220);c.fillStyle='#ffffff';c.fill();c.restore();R(c,x,D.top,hw,D.base-D.top,'',7)}
 c.restore()
 for(const x of [940,1080]){R(c,x-14,900,28,200,'#c9ced6',5,10);R(c,x-10,920,20,40,'#3e7ab0',0,6)}}
// the guard (big man, dark uniform, long trousers)
const GUARD={shirt:'#2b2f3a',shirtDark:'#1e222c',pants:'#1e222c',hair:'#3a2a1e'}
const guard=(c,x,y,h,t,o)=>sideP(c,'officer',x,y,h,t,o,GUARD,'#1e222c')
// ---------------------------------------------------------------- camera
type Cam=[number,number,number]
function cam(c,kind,a:Cam,b:Cam,u,LK,mid,o:any={}){const k=(o.lin?clamp(u):E(u)),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0);lookBg(c,LK);o.pre&&o.pre(v);v.mid(()=>mid(v));v.front();lookChars(c,LK);o.post&&o.post(v);return v}
const S:any[]=[]
const add=(t0,t1,draw)=>S.push({t0,t1,draw:(c,t,u)=>{(globalThis as any).__SHOT=[t0,t1];return draw(c,t,u)}})
const shopPost=(a=.32)=>(v)=>{v.mid(()=>SH.shopLights(c0,1));vignette(c0,a)}
let c0:any=null
// shop customers: [x,y,i,face] — the aisle crowd
const CROWD=[[1500,1160,2],[1700,1150,3],[1880,1185,4],[2140,1230,5],[2360,1280,8]]
const shH=(y)=>560*SH.shS(y)

// 1 · 192.6 wide: the glass door slides open, Thomas walks in — customers browse
add(B.t0,B.kaum-.1,(c,t,u)=>{const open=E((t-B.t0)/.4),k=E((t-B.t0-.25)/1.9)
 cam(c,'shopNB',[.8,1300,770],[.88,1240,800],u,'inside',()=>{
  exitOutside(c);exitGlass(c,open)
  const cs=SH.shS(SH.CASHIER[1]);sideP(c,'mum',SH.CASHIER[0],SH.CASHIER[1],560*cs,t,{pose:'idle',face:'neutral'},{shirt:'#2a9d8f',shirtDark:'#1f7a70',pants:'#22222a'},'#22222a');SH.kasseFront(c)
  CROWD.forEach(([x,y,i],j)=>customer(c,x+8*sin(t*.7+j),y,shH(y),t,i,{flip:j%2===0,pose:j===3?'walk':'idle'}))
  const ty=mix(1110,1330,k),tx=mix(1020,1240,k);guy(c,tx,ty,shH(ty),t,{pose:k<1?'walk':'idle',face:'neutral',flip:false},TH)
 },{post:shopPost()})})

// 2 · whispering: heads turn, «…» bubbles above the heads (never over faces)
add(B.kaum-.1,B.jemand-.05,(c,t,u)=>{
 cam(c,'shopNB',[1.25,1560,960],[1.35,1600,950],u,'inside',()=>{
  const P=[[1560,1180,2],[1760,1170,3],[1980,1200,4],[2180,1250,5]]
  P.forEach(([x,y,i],j)=>{const turn=t>B.kaum+.3+j*.35,h=shH(y),lean=j%2?-.06:.06
   customer(c,x,y,h,t,i,{flip:turn?true:j%2===1,face:turn?(j%2?'annoyed':'curious'):'neutral'})
   whisper(c,x+(j%2?-40:40),y-h*1.08,1,(t-B.kaum-.5-j*.4)/.3,t,j%2?50:-50);void lean})
  const tx=mix(1150,1290,E(u));guy(c,tx,1380,shH(1380),t,{pose:u<.85?'walk':'idle',face:t>B.tusch?'worried':'neutral'},TH)
 },{post:shopPost()})})

// 3 · «Da ist er wieder!» — a customer points (push-in)
add(B.jemand-.05,B.kass-.05,(c,t,u)=>{
 cam(c,'shopNB',[1.4,1500,920],[1.6,1560,930],u,'inside',()=>{
  customer(c,1980,1220,shH(1220),t,4,{flip:true,face:'surprised'})
  customer(c,1760,1260,shH(1260),t,3,{flip:true,pose:t>B.da-.3?'point':'idle',face:t>B.da-.3?'shocked':'curious'})
  guy(c,1250,1330,shH(1330),t,{pose:'idle',face:t>B.da?'scared':'worried'},TH)
 },{post:shopPost()})
 kwI(c,t,B.da-.05,B.kass-.1,'DA IST ER WIEDER!',1060,250,104,'#ffffff','#ff9a8a')})

// 4 · cash desk: «Hast du wieder was geklaut?» (cashier points)
add(B.kass-.05,B.ich-.08,(c,t,u)=>{
 cam(c,'shopNB',[1.2,860,900],[1.3,880,920],u,'inside',()=>{
  const cs=SH.shS(SH.CASHIER[1]);sideP(c,'mum',SH.CASHIER[0],SH.CASHIER[1],560*cs,t,{pose:t>B.kass+.5?'point':'idle',face:t>B.kass+.4&&t<B.geklaut+.6?'annoyed':'annoyed'},{shirt:'#2a9d8f',shirtDark:'#1f7a70',pants:'#22222a'},'#22222a');SH.kasseFront(c)
  guy(c,1230,1380,shH(1380),t,{pose:'idle',face:t>B.geklaut?'worried':'surprised',flip:true},TH)
  },{post:shopPost()})
 bubble(c,900,330,1,(t-B.kass-.35)/.3,'Hast du wieder was geklaut?',46,-240,120)})

// 5 · Thomas close: «Ich hab nichts…» (shrug)
add(B.ich-.08,B.sich-.06,(c,t,u)=>{
 cam(c,'shopNB',[1.9,1250,1020],[2.05,1240,1030],u,'inside',()=>{
  guy(c,1230,1380,shH(1380),t,{pose:'shrug',face:'worried',flip:true},TH)
  bubble(c,1470,860,1,(t-B.ich)/.25,'Ich hab nichts…',34,-110,60)
 },{post:shopPost(.4)})})

// 6 · HIT «SICHERHEITSDIENST!» — the PERSONAL door, the guard steps out
add(B.sich-.06,B.wach-.08,(c,t,u)=>{const k=E((t-B.sich)/.7)
 cam(c,'shopNB',[1.3,1840,900],[1.45,1820,920],u,'inside',()=>{
  c.save();c.beginPath();c.rect(2080,560,250,500);c.fillStyle='#2a2e36';c.fill();c.restore()               // open door: dark back room
  R(c,2080,560,mix(250,40,E((t-B.sich)/.25)),500,'#9aa3ad',6,4)
  const gy=mix(1110,1330,k),gx=mix(2200,2020,k);guard(c,gx,gy,shH(gy)*1.1,t,{pose:k<1?'walk':'point',face:'annoyed',flip:true})
  light(c,2420,390,120,'#ff4040',.5+.5*sin(t*14))
 },{post:shopPost(.4)})
 kwI(c,t,B.sich,B.wach+.2,'SICHERHEITSDIENST!',1000,250,116,'#ffffff','#ff9a8a')})

// 7 · the search in front of everyone (wide, customers in a semicircle, one films)
add(B.wach-.08,B.jede-.06,(c,t,u)=>{
 cam(c,'shopNB',[1.0,1360,860],[1.08,1330,870],u,'inside',()=>{
  const RING=[[880,1180,6,'shocked'],[1040,1150,2,'curious'],[1560,1145,3,'annoyed'],[1760,1165,4,'surprised'],[1940,1200,5,'curious'],[2140,1260,7,'shocked']]
  RING.forEach(([x,y,i,f]:any,j)=>customer(c,x,y,shH(y),t,i,{flip:x>1350,face:f,pose:j===3?'phone':'idle'}))
  const tx=1210;guy(c,tx,1370,shH(1370),t,{pose:'shrug',face:'worried'},TH)
  guard(c,1520+8*sin(t*16),1385,shH(1385)*1.1,t,{pose:1?'point':'idle',face:'annoyed',flip:true})
  if(t>B.vor){const ph=(t*1.3)%1;if(ph<.12){c.save();c.globalAlpha=.6*(1-ph/.12);light(c,1760,1165-shH(1165)*.6,90,'#ffffff',1);c.restore()}}
 },{post:shopPost(.35)})})

// 8 · «Jede Tasche.» medium: the pockets come out one by one
add(B.jede-.06,B.leer-.06,(c,t,u)=>{
 cam(c,'shopNB',[1.6,1380,1010],[1.75,1370,1020],u,'inside',()=>{
  const tx=1300,ty=1390,h=shH(ty);guy(c,tx,ty,h,t,{pose:'shrug',face:'worried'},TH)
  pocket(c,tx,ty,h,-1,(t-B.jede-.1)/.2);pocket(c,tx,ty,h,1,(t-B.tasche-.05)/.2)
  guard(c,1530+6*sin(t*16),1400,shH(1400)*1.1,t,{pose:'idle',face:'annoyed',flip:true})
 },{post:shopPost(.4)})
 kwI(c,t,B.jede,B.leer-.1,'JEDE TASCHE.',1040,165,104,'#ffffff','#ffd34a')})

// 9 · close: the last pocket — only a moth + dust → «LEER.»
add(B.leer-.06,B.nichts2-.06,(c,t,u)=>{const m=t-B.leer
 const v=cam(c,'shopNB',[2.2,1330,1070],[2.35,1320,1060],u,'inside',()=>{
  const tx=1300,ty=1390,h=shH(ty);guy(c,tx,ty,h,t,{pose:'shrug',face:m>.3?'surprised':'worried'},TH)
  pocket(c,tx,ty,h,-1,1);pocket(c,tx,ty,h,1,1)
  const px=tx+h*.15,py=ty-h*.3;dust(c,px,py,1,m/.8)
  moth(c,px+m*160+30*sin(m*9),py-m*260-20*sin(m*7),1.1,t,clamp(m*8))
 },{post:shopPost(.45)});void v
 kwI(c,t,B.leer,B.nichts2+.6,'LEER.',1400,300,150,'#ffffff','#cfe0ff')})

// 10 · «Nichts.» wide reverse: the whole shop stares, awkward silence, the moth flutters through
add(B.nichts2-.06,B.trotz-.06,(c,t,u)=>{const m=t-B.leer
 cam(c,'shopNB',[.92,1300,820],[.95,1300,825],u,'inside',()=>{
  const cs=SH.shS(SH.CASHIER[1]);sideP(c,'mum',SH.CASHIER[0],SH.CASHIER[1],560*cs,t,{pose:'idle',face:'surprised'},{shirt:'#2a9d8f',shirtDark:'#1f7a70',pants:'#22222a'},'#22222a');SH.kasseFront(c)
  const RING=[[880,1180,6,'shocked'],[1040,1150,2,'curious'],[1560,1145,3,'annoyed'],[1760,1165,4,'surprised'],[1940,1200,5,'curious'],[2140,1260,7,'shocked']]
  RING.forEach(([x,y,i,f]:any)=>customer(c,x,y,shH(y),t,i,{flip:x>1350,face:f}))
  const tx=1210,h=shH(1370);guy(c,tx,1370,h,t,{pose:'idle',face:'sad'},TH);pocket(c,tx,1370,h,-1,1);pocket(c,tx,1370,h,1,1)
  guard(c,1520,1385,shH(1385)*1.1,t,{pose:'idle',face:'neutral',flip:true})
  moth(c,1400+m*120,820-m*40+25*sin(m*6),.6,t)
 },{post:shopPost(.35)})})

// 11 · «Trotzdem bringt er dich zur Tür.» — the guard pushes him to the exit
add(B.trotz-.06,B.lass-.06,(c,t,u)=>{const k=E((t-B.trotz)/1.7)
 cam(c,'shopNB',[1.0,1300,840],[1.05,1170,850],u,'inside',()=>{
  exitOutside(c);exitGlass(c,1)
  customer(c,1760,1165,shH(1165),t,4,{flip:true,face:'annoyed'});customer(c,1560,1145,shH(1145),t,3,{flip:true,face:'curious'})
  const tx=mix(1450,1040,k),ty=mix(1360,1200,k);guy(c,tx,ty,shH(ty),t,{pose:'walk',face:'sad',flip:true},TH)
  const gx=tx+270,gy=ty+20;guard(c,gx,gy,shH(gy)*1.1,t,{pose:'walk',face:'annoyed',flip:true,tilt:-.06})
 },{post:shopPost(.35)})})

// 12 · glass door shuts: Thomas outside, the guard in front «Lass dich hier nicht mehr blicken.»
add(B.lass-.06,B.also-.08,(c,t,u)=>{const cl=1-E((t-B.lass-.25)/.5)
 cam(c,'shopNB',[1.3,1080,880],[1.4,1080,890],u,'inside',()=>{
  exitOutside(c);guy(c,1030,1105,shH(1105),t,{pose:'idle',face:'sad'},TH);exitGlass(c,cl)
  guard(c,1460,1470,700,t,{pose:'point',face:'annoyed',flip:true})
  bubble(c,1400,640,1,(t-B.lass-.1)/.25,'Lass dich hier nicht mehr blicken.',30,90,120)
 },{post:shopPost(.35)})})

// ---------------------------------------------------------------- the long street (2 KM) — longStreetNB
// 13 · «Also läufst du.» very wide: Thomas tiny on the endless street → «2 KM»
add(B.also-.08,B.bis-.1,(c,t,u)=>{streetWide(c,t,u)
 kwI(c,t,B.zwei,B.bis-.1,'2 KM',1000,300,190,'#ffffff','#ffd34a')})
// 14 · «Bis zu einem Laden, in dem dich keiner kennt.» — side tracking, the street goes on and on
add(B.bis-.1,B.nachbar-.06,(c,t,u)=>streetTrack(c,t,u))
// 15 · a neighbour sees him and crosses the street
add(B.nachbar-.06,B.mutter-.06,(c,t,u)=>streetNeighbour(c,t,u))
// 16 · a mother pulls her child aside
add(B.mutter-.06,B.zaehlst-.02,(c,t,u)=>streetMother(c,t,u))

// ---------------------------------------------------------------- FRISCHMARKT (discountNB)
const dH=(y)=>560*DI.dS(y)
const DK=DI.discountKind('day')
const dPost=(a=.3)=>(v)=>{v.mid(()=>DI.discountLights(c0,1,'day'));vignette(c0,a)}
const cashier=(c,t,face,pose='idle')=>{const [x,y]=DI.CASHIER;sideP(c,'astro2',x,y,dH(y),t,{pose,face,flip:true},{shirt:'#2f8a4a',shirtDark:'#246e3a',pants:'#2e3240',hair:'#c8642a'},'#2e3240')}
// 17 · insert: the last coins on the counter, counted one by one → 5,73 €
const COINS=[['2',0,2],['1',.22,1],['1',.42,1],['50',.6,.5],['50',.75,.5],['50',.9,.5],['20',1.03,.2],['2',1.14,.02,1],['1',1.24,.01,1]]
add(B.zaehlst-.02,B.brot-.08,(c,t,u)=>{
 cam(c,DK,[1.3,1400,820],[1.38,1420,830],u,'inside',()=>{},{blur:6,post:dPost(.3)})
 c.save();c.globalAlpha=.45;c.fillStyle='#0b0710';c.fillRect(0,0,1920,1080);c.restore()
 // counter strip
 c.save();const g=c.createLinearGradient(0,640,0,1080);g.addColorStop(0,'#c8ccc8');g.addColorStop(1,'#9aa09a');c.beginPath();c.moveTo(-20,700);c.lineTo(1940,660);c.lineTo(1940,1100);c.lineTo(-20,1100);c.closePath();c.fillStyle=g;c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();c.restore()
 const st=B.zaehlst+.4;let sum=0
 COINS.forEach(([v,d,val,ct]:any,i)=>{const k=(t-st-d)/.22;if(k<0)return;sum+=val;const r=val>=1?78:ct?44:58,x=330+i*160,y=mix(300,830,E(k))-(k<1?0:Math.exp(-(k-1)*4)*30*Math.abs(sin((k-1)*12)))
  O(c,x,840,r*.9,14,'#00000033',0);coinC(c,x,y,r,k<1?k*9:0,v,val,ct)})
 const shown=Math.min(5.73,Math.round(sum*100)/100)
 if(t>st)TX(c,shown.toFixed(2).replace('.',',')+' €',1240,450,150,'#ffffff')
 kwI(c,t,st-.1,B.brot-.1,'DEINE LETZTEN MÜNZEN',1100,270,80,'#ffffff','#ffe2c0')})
// € coin with its real value (1/2 € bicolour, 10–50 ct gold, 1–2 ct copper)
function coinC(c,x,y,r,spin,lab,val,ct){c.save();c.translate(x,y);c.scale(Math.max(.08,Math.abs(cos(spin))),1)
 const out=val>=2?'#d8dce0':val>=1?'#ffcf3f':ct?'#c8743a':'#ffcf3f',inn=val>=2?'#ffcf3f':val>=1?'#d8dce0':ct?'#e0915a':'#ffe07a'
 O(c,0,0,r,r,out,Math.max(3,r*.1));O(c,0,0,r*.72,r*.72,inn,Math.max(2,r*.06));TX(c,lab,0,-r*.08,r*.62,'#5a4010',0);TX(c,val>=1?'EURO':'CENT',0,r*.42,r*.22,'#5a4010',0,'800 ');c.restore()}

// 18 · bread, milk, veg — pan from the bakery to the veg crates, items fly into the basket
add(B.brot-.08,B.und-.06,(c,t,u)=>{
 cam(c,DK,[1.2,860,990],[1.2,1740,990],u,'inside',()=>{
  customer(c,880,1130,dH(1130),t,0,{flip:false,face:'smile'});customer(c,1880,1150,dH(1150),t,8,{flip:true,face:'neutral'})
  const k=E(u),tx=mix(420,1700,k),ty=1385,h=dH(ty)
  const items=(t>B.brot+.3?1:0)+(t>B.milch+.3?1:0)+(t>B.gemuese+.3?1:0)
  guy(c,tx,ty,h,t,{pose:'walk',face:items>2?'smile':'neutral'},TH)
  basket(c,tx+h*.26,ty-h*.42,.9,items,t)
  for(const [tt,lab,pr] of [[B.brot,'BROT','1,49 €'],[B.milch,'MILCH','0,99 €'],[B.gemuese,'GEMÜSE','1,25 €']] as any){const a=(t-tt)/.9;if(a>0&&a<1.4){const yy=ty-h*1.18-a*30
   c.save();c.globalAlpha=clamp((1.4-a)*3)*clamp(a*6);R(c,tx-120,yy-40,240,80,'#ffcf3f',5,12);TX(c,lab+' '+pr,tx,yy,28,INK,0);c.restore()}}
 },{post:dPost()})})

// 19 · the pet shelf: the last 2 € → a small bag of dog food (push-in)
add(B.und-.06,B.die2-.06,(c,t,u)=>{const took=t>B.kleine
 cam(c,DK,[1.65,1380,880],[2.0,1420,900],u,'inside',()=>{
  if(!took)DI.dogFood(c,DI.PET_BAG[0],DI.PET_BAG[1],.95)
  const [px,py]=DI.PET_SPOT,h=dH(py);guy(c,px,py,h,t,{pose:'idle',face:took?'smile':'think'},TH)
  basket(c,px-h*.26,py-h*.42,.75,3,t)
  if(took){const k=E((t-B.kleine)/.35);DI.dogFood(c,mix(DI.PET_BAG[0],px+h*.24,k),mix(DI.PET_BAG[1],py-h*.4,k),mix(.95,1.05,k))}
 },{post:dPost(.35)})
 if(t>B.zwei2-.05&&t<B.kleine+.3){const k=E((t-B.zwei2)/.25);coinC(c,1660,mix(170,330,k),80,(1-k)*6,'2',2,0)}
 kwI(c,t,B.zwei2-.05,B.kleine+.3,'LETZTE 2 €',1240,190,96,'#ffffff','#ffd34a')})

// 20 · cash desk two-shot: the friendly cashier «Für deinen Hund?»
add(B.die2-.06,B.fuer-.06,(c,t,u)=>{
 cam(c,DK,[1.4,1880,960],[1.48,1860,970],u,'inside',()=>{
  cashier(c,t,t>B.die2+.6&&t<B.hund+.4?'talk':'smile');DI.discountKasseFront(c,t,4)
  const [x,y]=DI.PAY;guy(c,x,y,dH(y),t,{pose:'idle',face:'surprised'},TH)
  bubble(c,2160,620,1,(t-B.die2-.5)/.3,'Für deinen Hund?',38,40,110)
 },{post:dPost(.3)})})

// 21 · Thomas: «Für Wurst. Sie hat Hunger.» — warm smile, a thought cloud with Wurst
add(B.fuer-.06,B.kuehl-.62,(c,t,u)=>{
 cam(c,DK,[1.7,1700,1000],[1.85,1690,1010],u,'inside',()=>{
  cashier(c,t,'smile');DI.discountKasseFront(c,t,4)
  const [x,y]=DI.PAY;guy(c,x,y,dH(y),t,{pose:'idle',face:'smile'},TH)
 },{post:dPost(.35)})
 thought(c,430,470,400,280,(t-B.fuer-.1)/.4,()=>{wurst(c,0,80,170,t,{pose:'idle',face:t>B.sie?'sulky':'happy',tilt:.04*sin(t*3)})},1)
 bubble(c,1180,250,1,(t-B.fuer)/.25,t<B.sie-.1?'Für Wurst.':'Sie hat Hunger.',46,-170,110)})

// 22 · «Für einen Kühlschrank reicht es natürlich nicht.» — 899 € vs 0,00 €
add(B.kuehl-.62,B.minus-.06,(c,t,u)=>{
 cam(c,DK,[1.0,1300,860],[1.05,1300,860],u,'inside',()=>{},{blur:7,post:dPost(.3)})
 c.save();c.globalAlpha=.5;c.fillStyle='#0b0710';c.fillRect(0,0,1920,1080);c.restore()
 const a=E((t-B.kuehl+.3)/.3),sw=.1*sin(t*3)
 c.save();c.globalAlpha=a;fridge(c,620,960,1.15);ptag(c,820,380,.95,'899 €',sw);c.restore()
 const b=E((t-B.nat)/.25);if(b>0){c.save();c.globalAlpha=b;c.translate(1400,600);c.scale(.8+.2*b,.8+.2*b)
  R(c,-280,-170,560,340,'#5a3a24',8,30);R(c,-240,-130,480,260,'#2a1a12',5,20);TX(c,'0,00 €',0,0,120,'#ff4a4a');c.restore()}
 if(t>B.nicht){const k=E((t-B.nicht)/.2);c.save();c.globalAlpha=k;L(c,INK,40,420,460,880,920);L(c,'#e5302a',24,420,460,880,920);L(c,INK,40,880,460,420,920);L(c,'#e5302a',24,880,460,420,920);c.restore()}})

// 23 · out of the shop with the little bag → «−95 %»
add(B.minus-.06,B.t1,(c,t,u)=>{const k=E((t-B.minus)/2)
 cam(c,DK,[.95,1360,850],[1.02,1500,860],u,'inside',()=>{
  cashier(c,t,'smile','wave');DI.discountKasseFront(c,t,0)
  customer(c,700,1180,dH(1180),t,0,{flip:false,face:'smile'})
  const tx=mix(1250,1540,k),ty=mix(1385,1375,k),h=dH(ty);guy(c,tx,ty,h,t,{pose:'walk',face:'smile'},TH)
  DI.dogFood(c,tx+h*.04,ty-h*.47,1.05)
 },{post:dPost()})
 kwI(c,t,B.p95-.05,B.t1+1,'−95 %',1000,300,190,'#ffd0c0','#ff4a4a')})

// ---------------------------------------------------------------- street shots (longStreetNB)
const LK=LS.longStreetKind('day')
const MUM={shirt:'#e07a8a',shirtDark:'#c4606e',pants:'#4a5a7a',hair:'#e0b060'},KID={shirt:'#ffcf3f',shirtDark:'#e0a83a',pants:'#3e7ab0'}
function walker(c,t,X,d,o,L=TH){const [x,y]=LS.lsP(X,d),h=.38*LS.FL/d;guy(c,x,y,h,t,o,L);return [x,y,h]}
const stPost=(v)=>{vignette(c0,.3)}
// 13 · very wide: tiny Thomas walks away down the endless street, the yellow «2 KM» sign at the curb
function streetWide(c,t,u){const d=mix(1.5,2.3,clamp(u))
 cam(c,LK,[.9,1300,875],[.96,1300,860],u,'fresh',()=>{walker(c,t,1.08,d,{pose:'walk',face:'sad'});LS.lsOver(c,d,1)},{post:stPost})}
// 14 · from far down the street (high): he comes very slowly, a dot in the long road
function streetTrack(c,t,u){const d=mix(2.5,1.55,clamp(u))
 cam(c,LK,[2.0,1640,990],[1.85,1680,1010],u,'fresh',()=>{walker(c,t,1.08,d,{pose:'walk',face:'sad'});LS.lsOver(c,d,1)},{post:stPost})
 kwI(c,t,B.keiner-.05,B.nachbar-.15,'WO DICH KEINER KENNT',820,960,70,'#ffffff','#ffe2c0')}
// 15 · a neighbour (Herr Vogel) sees him and crosses the street
function streetNeighbour(c,t,u){const dT=mix(2.7,2.3,clamp(u))
 cam(c,LK,[1.35,1300,990],[1.42,1290,1000],u,'fresh',()=>{
  const sees=t>B.sieht,cr=E((t-B.wechselt+.3)/1.6),X=mix(.72,-.7,cr),dN=mix(1.4,1.5,cr)
  walker(c,t,1.08,dT,{pose:'walk',face:sees?'sad':'neutral'})
  const [x,y,h]=LS.lsP(X,dN).concat([.38*LS.FL/dN]) as any;castP(c,x,y,h,t,{pose:cr>0&&cr<1?'walk':'idle',face:sees?(cr>0?'annoyed':'surprised'):'neutral',flip:cr>0},VOGEL)
  LS.lsOver(c,Math.min(dT,dN),1)},{post:stPost})}
// 16 · a mother pulls her child aside
function streetMother(c,t,u){const k=E((t-B.zieht)/.5)
 cam(c,LK,[1.45,1650,1060],[1.55,1680,1075],u,'fresh',()=>{
  walker(c,t,1.08,mix(2.5,2.25,clamp(u)),{pose:'walk',face:'sad'})
  const dm=1.32,[mx,my]=LS.lsP(1.22,dm),hm=.38*LS.FL/dm;sideP(c,'astro2',mx,my,hm,t,{pose:'idle',face:t>B.zieht-.2?'annoyed':'neutral',flip:true},MUM,'#4a5a7a',{c:'#4a5a7a',len:260})
  const dk=1.24,[kx,ky]=LS.lsP(mix(.9,1.3,k),dk),hk=.38*LS.FL/dk*.62;sideP(c,'kid',kx,ky,hk,t,{pose:k>0&&k<1?'walk':'idle',face:k>0?'surprised':'curious',tilt:k>0&&k<1?.12:0},KID,'#3e7ab0')},{post:stPost})}

// ---------------------------------------------------------------- draw
const SHK:[number,number,number][]=[[B.sich,.5,14],[B.leer,.4,10],[B.zwei,.4,10],[B.nicht,.35,8],[B.p95,.5,14]]
export function draw(c,t){c0=c;let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.fillStyle='#000';c.fillRect(0,0,1920,1080)
 let dx=0,dy=0;for(const [tt,d,a] of SHK)if(t>=tt&&t<tt+d){const [x,y]=shake(t,a*(1-(t-tt)/d));dx+=x;dy+=y}
 c.save();if(dx||dy){c.translate(960,540);c.scale(1.02,1.02);c.translate(-960+dx,-540+dy)}s.draw(c,t,u);c.restore()
 if(i&&t<s.t0+.1){c.save();c.globalAlpha=.22*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}
 for(const [tt,a] of [[B.sich,.7],[B.p95,.55]]){const q=(t-tt)/.3;if(q>=0&&q<1){c.save();c.globalAlpha=a*(1-q);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}}
export const part={t0:192.6,t1:242.6,draw}
void tint;void shadow
