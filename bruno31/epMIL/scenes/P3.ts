// P3 (122.06 → 179.4): 10.000 € reserve → Tag 34 Stadtfest storm (tents fly, ABGESAGT, investor on Mailbox) → night break-in
// at the depot (Kasse weg) → park: Wurst eats poison → vet: Operation, Bruno pays everything → Tag 36, 0 €, rain under the
// bridge, Felix "vielleicht reicht's" → Wurst (stitched) brings an empty bottle → he laughs → "Tag 1. Nochmal."
// Locations: lotMIL (new), festMIL, parkMIL (new), vetMIL (new), bridgeWideMIL, bridgeMIL.
import {T} from '../T'
import {wurst} from '../../core/actors'
import {felix} from '../../core/friends'
import {shadow} from '../../core/style'
import {view2,light,smooth,clamp,mix,kw,sin,cos,PI} from '../kit'
import {lookBg,lookChars} from '../look'
import {brunoFit} from '../outfit'
import {crowdP} from '../people'
import {bottle,wurstCart,rain,lightning} from '../props'
import {flash} from '../hud'
import * as LO from '../loc/lotMIL'
import * as PK from '../loc/parkMIL'
import * as VE from '../loc/vetMIL'
import * as FE from '../loc/festMIL'
import * as BR from '../loc/bridgeMIL'
const INK='#211424',F='Montserrat, sans-serif'
const E=(u)=>smooth(u)
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const TX=(c,s,x,y,n,f,k=INK,w='900 ')=>{c.font=w+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.18;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y)}
// ---------- props (episode-local)
// fat kraft envelope "NOTFALL / 10.000 €", centre (x,y), width w
function envelope(c,x,y,w,rot=0){c.save();c.translate(x,y);c.rotate(rot);const h=w*.52
 R(c,-w/2,-h/2,w,h,'#d9a866',Math.max(3,w*.012),w*.03);c.beginPath();c.moveTo(-w/2,-h/2);c.lineTo(0,h*.08);c.lineTo(w/2,-h/2);c.lineWidth=Math.max(3,w*.01);c.strokeStyle='#8a5a2a';c.stroke()
 R(c,-w*.08,-h/2-w*.03,w*.16,w*.05,'#f4ecd8',Math.max(2,w*.006))   // bank notes peeking out
 c.fillStyle='#7cc07a';c.fillRect(-w*.36,-h/2-w*.02,w*.2,w*.03);c.fillRect(w*.16,-h/2-w*.02,w*.2,w*.03)
 TX(c,'NOTFALL',0,-h*.02,w*.15,'#e5302a','#fffaf0');TX(c,'10.000 €',0,h*.27,w*.13,INK,0);c.restore()}
// steel cash box: lid 0 = closed, 1 = open; broken: lid bent, lock gone; content 0..1 (envelope sticking out)
function cashBox(c,x,y,w,lid,broken=false,content=0,inner?:any){c.save();c.translate(x,y);const h=w*.42,lw=Math.max(3,w*.014)
 O(c,0,4,w*.6,w*.05,'rgba(0,0,0,.3)',0)
 if(lid>=.3){c.save();c.translate(0,-h);c.beginPath();const k=broken?1.2:1;c.moveTo(-w/2,0);c.lineTo(w/2,0);c.lineTo(w/2-w*.05*k,-h*.9*k);c.lineTo(-w/2+(broken?w*.18:w*.05),-h*.9*(broken?.7:1));c.closePath();c.fillStyle='#46635a';c.fill();c.lineWidth=lw;c.strokeStyle=INK;c.stroke();c.restore()}
 if(inner)inner()
 // inside (dark) + content
 R(c,-w/2,-h,w,h,'#4f6a62',lw,w*.03)
 if(lid>.3){R(c,-w*.46,-h,w*.92,h*.26,'#1d2724',0);if(content>0)envelope(c,0,-h-w*.02+(1-content)*w*.1,w*.6,-.04)}
 R(c,-w/2,-h*.78,w,h*.78,'#5f7f74',lw,w*.03);c.fillStyle='#ffffff33';c.fillRect(-w*.44,-h*.7,w*.88,h*.08)
 R(c,-w*.4,-h*.72,w*.16,h*.07,'#3a4a44',Math.max(2,lw*.6),3);R(c,w*.24,-h*.72,w*.16,h*.07,'#3a4a44',Math.max(2,lw*.6),3)
 // lid
 if(lid<.3){R(c,-w/2-w*.02,-h-w*.06,w*1.04,w*.09,'#6f9084',lw,w*.02)}

 // hasp + lock
 if(!broken){R(c,-w*.06,-h-w*.02,w*.12,w*.13,'#c9ced6',lw*.8,4);if(lid<.3){c.beginPath();c.arc(0,-h+w*.16,w*.055,PI,2*PI);c.lineWidth=lw*1.3;c.strokeStyle=INK;c.stroke();R(c,-w*.075,-h+w*.15,w*.15,w*.13,'#ffcf3f',lw*.8,w*.02)}}
 else{c.strokeStyle=INK;c.lineWidth=lw;c.beginPath();c.moveTo(-w*.05,-h+w*.02);c.lineTo(w*.02,-h+w*.08);c.lineTo(-w*.03,-h+w*.13);c.stroke()}
 c.restore()}
// broken padlock lying on the ground
function brokenLock(c,x,y,s){c.save();c.translate(x,y);c.rotate(.5);R(c,-20*s,-16*s,40*s,32*s,'#ffcf3f',4,5);c.beginPath();c.arc(-6*s,-16*s,14*s,PI,1.9*PI);c.lineWidth=7*s;c.strokeStyle=INK;c.stroke();c.restore()}
// crowbar
function crowbar(c,x,y,s,rot){c.save();c.translate(x,y);c.rotate(rot);c.lineCap='round';c.lineWidth=16*s;c.strokeStyle=INK;c.beginPath();c.moveTo(0,0);c.lineTo(0,-200*s);c.quadraticCurveTo(0,-240*s,30*s,-236*s);c.stroke();c.lineWidth=9*s;c.strokeStyle='#c4302a';c.stroke();c.restore()}
// a person as a dark silhouette (core crowd model drawn into an offscreen canvas, then filled dark — no face visible)
let SIL:HTMLCanvasElement|null=null
function silhouette(c,fn,col='#0d0c1e'){if(!SIL){SIL=document.createElement('canvas');SIL.width=1920;SIL.height=1080}
 const g=SIL.getContext('2d')!;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1920,1080);g.setTransform(c.getTransform());fn(g)
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,1920,1080);g.globalCompositeOperation='source-over'
 c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(SIL,0,0);c.restore()}
// bandage on Wurst's body (never on the face): x,y,h = wurst() args, d = facing (1 right)
function bandage(c,x,y,h,d=1){c.save();c.translate(x,y);c.scale(d,1);const lw=Math.max(2.5,h*.018)
 for(const bx of [-.36,-.08]){c.beginPath();c.roundRect(bx*h,-.56*h,.15*h,.44*h,.04*h);c.fillStyle='#fbf8f0';c.fill();c.lineWidth=lw;c.strokeStyle=INK;c.stroke()
  c.strokeStyle='#d8d0c0';c.lineWidth=lw*.7;for(let k=1;k<4;k++){c.beginPath();c.moveTo(bx*h+.01*h,-.56*h+k*.11*h);c.lineTo(bx*h+.14*h,-.53*h+k*.11*h);c.stroke()}}
 // stitches + plaster cross on the flank
 c.strokeStyle=INK;c.lineWidth=lw*.8;c.beginPath();c.moveTo(-.18*h,-.36*h);c.lineTo(-.1*h,-.36*h);c.stroke();for(let k=0;k<4;k++){c.beginPath();c.moveTo(-.175*h+k*.022*h,-.385*h);c.lineTo(-.175*h+k*.022*h,-.335*h);c.stroke()}
 c.restore()}
// phone insert (screen space): caller "INVESTOR", calling → "Mailbox"
function phoneInsert(c,t,t0,mb){c.save();c.translate(960,560+8*sin(t*2));c.rotate(-.06)
 R(c,-250,-470,500,940,'#1d1d2a',12,60);R(c,-220,-420,440,830,mb?'#3a1d2a':'#1f3a6a',6,30)
 O(c,0,-250,90,90,'#ffcf3f',8);TX(c,'I',0,-250,110,INK,0);TX(c,'INVESTOR',0,-110,64,'#ffffff',INK)
 if(!mb){TX(c,'Anruf …',0,-30,46,'#bfe0ff',0,'800 ');for(let k=0;k<3;k++){const u=((t-t0)*1.4+k/3)%1;c.globalAlpha=1-u;c.beginPath();c.arc(0,-250,95+u*120,0,7);c.lineWidth=6;c.strokeStyle='#ffffff';c.stroke()}c.globalAlpha=1}
 else{R(c,-190,-40,380,140,'#e5302a',7,24);TX(c,'Mailbox',0,30,62,'#ffffff',INK);TX(c,'Nicht erreichbar',0,170,34,'#ffb3b3',0,'800 ')}
 O(c,-110,320,60,60,'#e5302a',6);R(c,-140,312,60,16,'#fff',0,6);O(c,110,320,60,60,'#3fc060',6);c.restore()}
// rain drops running down the "lens"
function lensDrops(c,t,a){c.save();c.globalAlpha=.35*a;for(let k=0;k<18;k++){const x=(k*317)%1920,y=((k*211)+t*(60+k*7))%1180-50;O(c,x,y,7,10,'#dfefff',0);c.fillStyle='#dfefff';c.fillRect(x-2,y-40,4,40)}c.restore()}
// storm grading like the approved trailer shot
function storm(c,k){if(k<=0)return;c.save();c.globalCompositeOperation='multiply';c.globalAlpha=k;c.fillStyle='#8a93c8';c.fillRect(-60,-60,2040,1200);c.restore()}
function nightGrade(c,k=1){c.save();c.globalCompositeOperation='multiply';c.globalAlpha=k;c.fillStyle='#6c76b8';c.fillRect(-60,-60,2040,1200);c.restore()}
// blanket over a sitting figure's legs (mid coords): x centre, y = ground, w width
function blanketLap(c,x,y,w,col='#6f8a6a'){c.save();c.lineJoin='round';c.beginPath();c.moveTo(x-w/2,y);c.quadraticCurveTo(x-w*.55,y-w*.42,x-w*.28,y-w*.5);c.quadraticCurveTo(x,y-w*.6,x+w*.3,y-w*.48)
 c.quadraticCurveTo(x+w*.58,y-w*.4,x+w*.52,y);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.clip()
 c.strokeStyle='#4f6a4c';c.lineWidth=5;for(let k=-3;k<4;k++){c.beginPath();c.moveTo(x+k*w*.14,y-w*.6);c.lineTo(x+k*w*.14-w*.08,y);c.stroke()}
 R(c,x+w*.1,y-w*.36,w*.16,w*.12,'#b8604a',4,4);c.restore()}
// camera move helper (trailer pattern)
function cam(c,kind,a,b,u,L,mid,post?:any){const k=E(clamp(u)),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k));lookBg(c,L);if(post?.bg)post.bg(v);v.mid(()=>mid(v));v.front();lookChars(c,L);if(post?.fx)post.fx(v);return v}
// ---------- timing (follows the VO)
let B:any=null
const tm=()=>B||(B={
 aber:T.w('aber',124.5),seite:T.w('Seite',127),fuer:T.w('Für',127.8),tag34:T.w('Tag',129),stadtfests:T.w('Stadtfests',130),dann:T.w('Dann',132),gewitter:T.w('Gewitter',132),
 zelte:T.w('Zelte',133),fest:T.w('Fest',135),abgesagt:T.w('abgesagt',135),und:T.w('Und',136.5),telefon:T.w('Telefon',138),dir:T.w('Dir',138.5),bleiben:T.w('bleiben',139),
 okay:T.w('Okay',141.5),doch:T.w('Doch',143.5),aufgebrochen:T.w('aufgebrochen',145),kasse:T.w('Kasse',146),weg:T.w('weg',147),frisst:T.w('frisst',148),giftiges:T.w('Giftiges',149),
 tierarzt:T.w('Tierarzt',150),operation:T.w('Operation',151),sofort:T.w('sofort',152),zahlst:T.w('zahlst',153.5),tag36:T.w('Tag',156),null:T.w('0',157),regnet:T.w('regnet',159),
 sitzt:T.w('sitzt',160),noch14:T.w('Noch',162),felix:T.w('Felix',163.5),bruno:T.w('Bruno',165),kommt:T.w('kommt',167.5),frisch:T.w('Frisch',168.5),maul:T.w('Maul',171),
 legt:T.w('legt',173),fuesse:T.w('Füße',174),lachst:T.w('Du',175.3),okay2:T.w('Okay',176.5),tag1:T.w('Tag',177.4),noch:T.w('Noch',178.3)})
// ---------- shots
type Shot={t0:number,f:(c:any,t:number,u:number,b:any)=>void}
const S:Shot[]=[]
const add=(t0,f)=>S.push({t0,f})
const T0=122.06,T1=179.4
// fest stands: 8 tents (with stalls) + 12 WURST carts + Bruno's booth = 21 stands
const FCARTS=[[420,1010],[720,1010],[1880,1010],[2180,1010],[200,1110],[560,1110],[2050,1110],[2420,1110],[120,1300],[740,1300],[1880,1300],[2480,1300]]
function festStands(c,t,fly=0,shk=0){
 const items:any[]=[]
 FE.TENTS.forEach((Tn,i)=>items.push({y:Tn.y,d:()=>{const f=clamp(fly*1.4-i*.08);FE.stall(c,Tn.x,Tn.y,Tn.w*.9,Tn.h*.5,Tn.col,i)
  FE.tent(c,Tn.x+f*(700+i*70)*(Tn.x<1300?-1:1),Tn.y-f*(560+i*50),Tn.w,Tn.h,Tn.col,f*(i%2?1.4:-1.2),{poles:f<.05,flap:fly>0?.5+.5*sin(t*30+i):0,lift:f*60})}}))
 FCARTS.forEach(([x,y],i)=>items.push({y,d:()=>{const s=FE.festS(y);shadow(c,x,y,170*s);c.save();c.translate(x,y);c.rotate(shk*.03*sin(t*40+i));wurstCart(c,0,0,s*.9,t+i,fly>0?0:.6);c.restore()}}))
 items.sort((a,b)=>a.y-b.y).forEach(o=>o.d())}
// 1 · depot at dusk: Bruno (clean) walks to his cart, his 8 carts parked in a row, Wurst trots along
add(T0,(c,t,u,b)=>{const k=clamp((t-T0)/(b.aber-T0))
 cam(c,'lotMIL',[.92,1250,840],[1.08,1380,880],k,'evening',()=>{
  LO.CARTS.forEach((C2,i)=>{shadow(c,C2.x,C2.y,170*C2.s);wurstCart(c,C2.x,C2.y,C2.s,t+i,0)})
  const H=LO.HERO;shadow(c,H.x,H.y,170*H.s);wurstCart(c,H.x,H.y,H.s,t,0);cashBox(c,H.x+120,H.y-300*H.s,120,1,false,0)
  const bx=mix(780,1080,E(k));shadow(c,bx,LO.FLOOR,130);brunoFit(c,bx,LO.FLOOR,600,t,{pose:k<.95?'walk':'idle',face:'smug'},'clean')
  const wx=bx-230;shadow(c,wx,LO.FLOOR,60);wurst(c,wx,LO.FLOOR,170,t,{pose:k<.95?'walk':'idle',face:'happy'})},
  {fx:(v)=>v.mid(()=>{for(const [lx,ly] of LO.LAMPS)light(c,lx+80,ly,330,'#ffc86e',.55);light(c,LO.BOOTHWIN[0],LO.BOOTHWIN[1],260,'#ffd07a',.35)})})
 })
// 2 · insert: the fat NOTFALL envelope goes into the cash box, lid shuts, padlock clicks
add(124.66,(c,t,u,b)=>{const v=view2(c,'lotMIL',1.7,1600,1020,10);lookBg(c,'evening');c.fillStyle='rgba(20,16,40,.35)';c.fillRect(0,0,1920,1080)
 const z=1+.06*(t-124.66),lid=1-E(clamp((t-126.75)/.3)),env=E(clamp((t-124.8)/.9))
 c.save();c.translate(960,700);c.scale(z,z)
 cashBox(c,0,200,700,lid,false,env>.99&&lid>.3?1:0,()=>{if(lid>.3&&env<.99)envelope(c,mix(120,0,env),mix(-820,-330,env),420,mix(.3,-.04,env))})
 c.restore();light(c,1500,200,600,'#ffc86e',.35)
 kw(c,t,T.w('10',125.8),b.seite+.3,'10.000 €',960,200,150,'#7cf03a');kw(c,t,b.seite-.3,b.seite+1.2,'NOTFALL',960,1000,96,'#ff6b62')})
// 3 · Bruno pats his cart, smug (medium, camera pulls out)
add(127.35,(c,t,u,b)=>{const k=clamp((t-127.35)/1.7)
 cam(c,'lotMIL',[1.75,1620,930],[1.35,1560,980],k,'evening',()=>{const H=LO.HERO;shadow(c,H.x,H.y,170*H.s);wurstCart(c,H.x,H.y,H.s,t,0);cashBox(c,H.x+120,H.y-300*H.s,120,0)
  shadow(c,H.x+390,LO.FLOOR,140);brunoFit(c,H.x+390,LO.FLOOR,640,t,{pose:'point',face:'smug',flip:true},'clean');wurst(c,H.x-60,H.y-415*H.s,170,t,{face:'happy'})},
  {fx:()=>light(c,1500,150,700,'#ffc86e',.3)})})
// 4 · Tag 34, the morning of the Stadtfest: 21 stands on the square, Bruno at his booth
add(b0('tag34'),(c,t,u,b)=>{const k=clamp((t-b.tag34+.1)/(b.dann-b.tag34))
 cam(c,'festMIL',[.9,1250,800],[1.02,1320,840],k,'gold',()=>{festStands(c,t)
  const Bo=FE.BOOTH;shadow(c,Bo.x,Bo.y,170*Bo.s);wurstCart(c,Bo.x-150*Bo.s,Bo.y,Bo.s*.95,t);brunoFit(c,Bo.x+240*Bo.s,Bo.y+6,640*Bo.s,t,{pose:'wave',face:'grin'},'clean')
  wurst(c,Bo.x-180*Bo.s,Bo.y-420*Bo.s,180*Bo.s,t,{face:'happy'})
  for(let i=0;i<3;i++){const y=1080+i*45,s=FE.festS(y),x=((i*530+t*(i%2?60:-50)*(1+i*.2))%2600+2600)%2600;shadow(c,x,y,60*s);crowdP(c,x,y,600*s,t+i,20+i*3,{pose:'walk',flip:i%2===0})}})
 kw(c,t,b.tag34,b.stadtfests-.3,'TAG 34',1300,230,130,'#ffcf3f');kw(c,t,b.stadtfests-.4,b.dann,'21 STÄNDE',1300,230,120,'#ffffff')})
// 5 · the sky turns black: clouds roll in over the town hall, first lightning
add(b0('dann'),(c,t,u,b)=>{const k=clamp((t-b.dann)/1.1)
 const v=view2(c,'festMIL',mix(1.0,.92,E(k)),1300,mix(760,800,E(k)));lookBg(c,{a:'gold',b:'evening',u:k})
 v.mid(()=>{festStands(c,t,0,k)});v.front();lookChars(c,{a:'gold',b:'evening',u:k});storm(c,k)
 c.save();c.globalAlpha=.9*k;for(let i=0;i<9;i++){const x=i*240-60+sin(t+i)*30,y=-80+k*140+(i%3)*40;O(c,x,y,220,110,i%2?'#3a3e5e':'#2c3050',0)}c.restore()
 rain(c,t,clamp((t-b.gewitter)/.4));lightning(c,(t-b.gewitter-.15)/.35,1500)})
// 6 · storm: the tents fly away, Bruno panics (approved trailer shot)
add(b0('zelte'),(c,t,u,b)=>{const k=E(clamp((t-b.zelte+.1)/1.6)),sh=4*sin(t*61);c.save();c.translate(sh,4*cos(t*53))
 const v=view2(c,'festMIL',mix(.88,1.04,k),1300,mix(790,830,k))
 v.mid(()=>{festStands(c,t,clamp((t-b.zelte+.05)/1.3),1)
  const Bo=FE.BOOTH;shadow(c,Bo.x,Bo.y,150*Bo.s);brunoFit(c,Bo.x,Bo.y,640*Bo.s,t,{pose:'panic',face:'scared'},'clean')})
 lookBg(c,'evening');storm(c,1);v.front();lookChars(c,'evening');c.restore()
 rain(c,t,1);lightning(c,(t-b.zelte-.5)/.35,700)})
// 7 · ABGESAGT: the stage banner gets the red sign, people run off in the rain
add(b0('fest'),(c,t,u,b)=>{const k=clamp((t-b.fest+.1)/1.7)
 const v=view2(c,'festMIL',mix(1.5,1.7,E(k)),1300,mix(820,800,E(k)))
 v.mid(()=>{for(let i=0;i<5;i++){const y=1060+i*40,s=FE.festS(y),x=mix(900+i*150,i%2?2300:300,clamp((t-b.fest+.2*i)/1.6));shadow(c,x,y,60*s);crowdP(c,x,y,600*s,t*1.3+i,40+i*5,{pose:'run',flip:i%2===0,face:'scared'})}
  })
 lookBg(c,'evening');storm(c,1);v.mid(()=>{const sl=E(clamp((t-b.abgesagt-.1)/.25)),[bx,by]=FE.STAGE.banner;c.save();c.translate(bx,by+40);c.rotate(-.12);c.scale(mix(2.2,1,sl),mix(2.2,1,sl));c.globalAlpha=sl
  R(c,-330,-70,660,140,'#e5302a',9,14);TX(c,'ABGESAGT',0,4,104,'#ffffff',INK);c.restore()});v.front();lookChars(c,'evening');rain(c,t,1);lensDrops(c,t,1)})
// 8 · Bruno calls the investor (close, rain)
add(b0('und'),(c,t,u,b)=>{const k=clamp((t-b.und)/1.2)
 const v=view2(c,'festMIL',mix(1.9,2.0,k),1420,mix(890,880,k));lookBg(c,'evening');storm(c,1)
 v.mid(()=>{brunoFit(c,1300,1260,640*1.05,t,{pose:'phone',face:'worried'},'clean')})
 lookChars(c,'evening');rain(c,t,1);lensDrops(c,t,1)})
add(137.9,(c,t,u,b)=>{const v=view2(c,'festMIL',1.6,1300,900,12);lookBg(c,'evening');storm(c,1);c.fillStyle='rgba(10,10,30,.45)';c.fillRect(0,0,1920,1080)
 phoneInsert(c,t,137.9,t>b.telefon-.1);rain(c,t,.6);lensDrops(c,t,1)})
// 9 · back at the depot, wet: 10.000 € left — "Okay, damit kann man arbeiten."
add(b0('bleiben',-.3),(c,t,u,b)=>{const k=clamp((t-b.bleiben+.3)/(b.okay-b.bleiben+.3))
 cam(c,'lotMIL',[1.0,1350,860],[1.2,1450,900],k,'evening',()=>{LO.CARTS.forEach((C2,i)=>{shadow(c,C2.x,C2.y,170*C2.s);wurstCart(c,C2.x,C2.y,C2.s,t+i,0)})
  const H=LO.HERO;shadow(c,H.x,H.y,170*H.s);wurstCart(c,H.x,H.y,H.s,t,0);cashBox(c,H.x+120,H.y-300*H.s,120,0)
  shadow(c,1100,LO.FLOOR,130);brunoFit(c,1100,LO.FLOOR,620,t,{pose:'idle',face:'sad'},'clean');shadow(c,880,LO.FLOOR,60);wurst(c,880,LO.FLOOR,170,t,{face:'sleepy'})
  for(let i=0;i<6;i++){const u2=((t*1.6+i*.17)%1);O(c,1050+i*20,1020+u2*300,4,7,'#cfe3ff',0)}},
  {fx:(v)=>{nightGrade(c,.35);v.mid(()=>{for(const [lx,ly] of LO.LAMPS)light(c,lx+80,ly,330,'#ffc86e',.6)})}})
 kw(c,t,b.bleiben,b.okay+.3,'10.000 €',1350,220,140,'#7cf03a')})
add(b0('okay',-.1),(c,t,u,b)=>{const k=clamp((t-b.okay+.1)/2)
 cam(c,'lotMIL',[2.6,1100,880],[2.25,1120,920],k,'evening',()=>{brunoFit(c,1100,LO.FLOOR,620,t,{pose:t<b.okay+.8?'idle':'point',face:t<b.okay+.5?'think':'proud'},'clean')},
  {fx:(v)=>{nightGrade(c,.35);light(c,1500,150,700,'#ffc86e',.3)}})})
// 10 · night: a dark figure with a crowbar breaks the cart open
add(b0('doch',-.1),(c,t,u,b)=>{const k=clamp((t-b.doch)/2.4),hit=b.aufgebrochen+.2
 cam(c,'lotMIL',[1.0,1450,860],[1.15,1600,900],k,'evening',()=>{LO.CARTS.forEach((C2,i)=>{shadow(c,C2.x,C2.y,170*C2.s);wurstCart(c,C2.x,C2.y,C2.s,t+i,0)})
  const H=LO.HERO;shadow(c,H.x,H.y,170*H.s);c.save();if(t>hit){c.translate(H.x,H.y);c.rotate(.02*sin((t-hit)*40)*Math.exp(-(t-hit)*4));c.translate(-H.x,-H.y)}wurstCart(c,H.x,H.y,H.s,t,0);cashBox(c,H.x+120,H.y-300*H.s,120,t>hit?1:0,t>hit);c.restore()
  const fx=mix(2300,1850,E(clamp((t-b.doch)/1.1)))+(t>hit+.4?(t-hit-.4)*900:0)
  silhouette(c,(g)=>{crowdP(g,fx,LO.FLOOR,620,t*1.5,17,{pose:t>hit+.4?'run':'walk',flip:t<hit+.4})});crowbar(c,fx-120,LO.FLOOR-230,1,t>hit-.25&&t<hit?-1.2:-.5)},
  {fx:(v)=>{nightGrade(c,.75);v.mid(()=>{for(const [lx,ly] of LO.LAMPS)light(c,lx+80,ly,380,'#ffc86e',.7);light(c,LO.BOOTHWIN[0],LO.BOOTHWIN[1],260,'#ffd07a',.4)})}})
 flash(c,(t-hit)/.35)})
// 11 · morning after: smashed box, empty — Bruno shocked
add(b0('kasse',-.2),(c,t,u,b)=>{const k=clamp((t-b.kasse+.2)/1.6)
 if(t<b.kasse+.45){view2(c,'lotMIL',1.7,1600,1020,10);lookBg(c,'evening');c.fillStyle='rgba(20,16,40,.35)';c.fillRect(0,0,1920,1080);c.save();c.translate(960,720);const z=1.05+.1*(t-b.kasse);c.scale(z,z);cashBox(c,0,200,700,1,true,0);brokenLock(c,420,210,3);c.restore();kw(c,t,b.kasse,b.frisst-.1,'KASSE WEG!',960,190,130,'#ff6b62');return}
 cam(c,'lotMIL',[2.3,1660,1060],[1.5,1640,1000],k,'evening',()=>{const H=LO.HERO;wurstCart(c,H.x,H.y,H.s,t,0);cashBox(c,H.x+120,H.y-300*H.s,120,1,true,0);brokenLock(c,H.x+300,H.y+10,1.4)
  for(let i=0;i<5;i++){c.save();c.translate(H.x+200+i*60,H.y+((i*37)%20));c.rotate(i);R(c,-16,-6,32,12,'#7cc07a',3,2);c.restore()}  // one lost banknote corner each
  shadow(c,H.x+430,LO.FLOOR,140);brunoFit(c,H.x+430,LO.FLOOR,640,t,{pose:'idle',face:'shocked',flip:true},'clean')})
 kw(c,t,b.kasse,b.frisst-.1,'KASSE WEG!',960,190,130,'#ff6b62')})
// 12 · park: Wurst sniffs in the grass and eats something purple; Bruno on the phone further away
add(b0('und',-.05,147.5),(c,t,u,b)=>{const t0=T.w('Und',147.5),k=clamp((t-t0)/1.6),eat=t>b.frisst+.4
 cam(c,'parkMIL',[.94,1250,830],[1.12,1400,900],k,'gold',()=>{
  shadow(c,780,1300,120);brunoFit(c,780,1300,520,t,{pose:'phone',face:'talk'},'clean')
  if(!eat){O(c,PK.SPOT[0],PK.SPOT[1]-8,20,12,'#a04ae0',4);O(c,PK.SPOT[0]-6,PK.SPOT[1]-12,6,4,'#e0b8ff',0)}
  const wx=PK.SPOT[0]-120;shadow(c,wx,PK.SPOT[1]+10,70);c.save();c.translate(wx,PK.SPOT[1]+10);c.rotate(.18);wurst(c,0,0,250,t,{face:eat?'happy':'listening'});c.restore()})})
add(b0('giftiges',-.25),(c,t,u,b)=>{const t0=b.giftiges-.25,fall=E(clamp((t-b.giftiges-.5)/.5))
 cam(c,'parkMIL',[2.2,1300,1260],[2.4,1330,1300],(t-t0)/1.5,'gold',()=>{const wx=1300,wy=1380
  shadow(c,wx,wy,90);c.save();c.translate(wx,wy);c.rotate(fall*.3+.06*sin(t*9)*(1-fall));wurst(c,0,0,220,t,{face:t<b.giftiges+.3?'sleepy':'dizzy'});c.restore()
  if(t>b.giftiges+.3)for(let i=0;i<3;i++){const a=t*4+i*2.1;O(c,wx+80+cos(a)*60,wy-190+sin(a)*16,9,9,'#ffd23f',3)}})
 kw(c,t,b.giftiges,b.tierarzt,'GIFT!',1400,220,140,'#c070ff')})
// 13 · vet: Wurst on the steel table, the vet says OPERATION. SOFORT.
const VETI=2
add(b0('tierarzt',-.15),(c,t,u,b)=>{const t0=b.tierarzt-.15,k=clamp((t-t0)/2)
 cam(c,'vetMIL',[.95,1300,840],[1.15,1320,880],k,'inside',()=>{const Tb=VE.TABLE
  shadow(c,1620,VE.FLOOR,140);crowdP(c,1620,VE.FLOOR,640,t,VETI,{face:t>b.operation-.1?'talk':'neutral',flip:true})
  c.save();c.translate(Tb.cx-30,Tb.y);c.rotate(-.04);wurst(c,0,0,230,t,{face:'sleepy'});c.restore()
  shadow(c,840,VE.FLOOR,140);brunoFit(c,840,VE.FLOOR,640,t,{pose:'idle',face:'worried'},'clean')},
  {fx:(v)=>v.mid(()=>light(c,VE.LAMP[0],VE.LAMP[1]+60,500,'#fff3c4',.4))})
 kw(c,t,b.operation,b.sofort-.1,'OPERATION',1300,200,120,'#ffffff')})
add(b0('sofort',-.2),(c,t,u,b)=>{const k=clamp((t-b.sofort+.2)/1.3)
 cam(c,'vetMIL',[2.2,1600,920],[2.45,1600,900],k,'inside',()=>{crowdP(c,1620,VE.FLOOR,640,t,VETI,{face:'talk',flip:true})})
 kw(c,t,b.sofort,b.zahlst-.05,'SOFORT!',760,330,150,'#ff6b62')})
// 14 · Bruno pays without thinking: the envelope goes to the vet
add(b0('zahlst',-.15),(c,t,u,b)=>{const t0=b.zahlst-.15,k=clamp((t-t0)/2.5),g=E(clamp((t-b.zahlst-.15)/.6))
 cam(c,'vetMIL',[1.45,1250,950],[1.3,1250,930],k,'inside',()=>{
  c.save();c.translate(VE.TABLE.cx-30,VE.TABLE.y);wurst(c,0,0,230,t,{face:'sleepy'});c.restore()
  shadow(c,1560,VE.FLOOR,140);crowdP(c,1560,VE.FLOOR,640,t,VETI,{face:'smile',flip:true})
  shadow(c,960,VE.FLOOR,140);brunoFit(c,960,VE.FLOOR,640,t,{pose:'point',face:t<b.zahlst+.9?'sad':'worried'},'clean')
  {const bx=mix(1180,1440,g),by=VE.FLOOR-400+sin(g*PI)*-40;c.save();c.translate(bx,by);c.rotate(mix(-.1,.15,g));for(let i=0;i<4;i++){R(c,-60+i*4,-26-i*7,120,52,'#7cc07a',4,6);O(c,-60+i*4+60,-i*7,13,13,'#a8dca6',3)}c.restore()}})
 kw(c,t,b.zahlst+.4,b.tag36-.05,'−3.000 €',1250,200,140,'#ff6b62')})
// 15 · Tag 36, 0 €: very wide, rain, Bruno tiny under the arch of the bridge
add(b0('tag36',-.25),(c,t,u,b)=>{const t0=b.tag36-.25,k=clamp((t-t0)/2.8)
 cam(c,'bridgeWideMIL',[.86,1300,840],[1.0,1580,870],k,'evening',()=>{
  shadow(c,BR.BEDW.x,BR.BEDW.y,60);brunoFit(c,BR.BEDW.x,BR.BEDW.y+30,230,t,{pose:'idle',face:'sad'},'dirty',.8);blanketLap(c,BR.BEDW.x,BR.BEDW.y+30,100)
  for(let i=0;i<5;i++){const x=900+i*260,u2=((t*.9+i*.3)%1);c.globalAlpha=1-u2;O(c,x,BR.WFLOOR+20+(i%2)*30,10+u2*50,3+u2*10,'',3);c.globalAlpha=1}},
  {fx:()=>{storm(c,.55);rain(c,t,1)}})
 kw(c,t,b.null-.1,b.regnet,'0 €',960,300,190,'#ff6b62')})
// 16 · under the bridge: Bruno sits on his cardboard (dirty again), close → pull out wide
add(b0('regnet',-.2),(c,t,u,b)=>{const t0=b.regnet-.2,k=clamp((t-t0)/(b.noch14-t0))
 cam(c,'bridgeMIL',[2.4,1180,1000],[.95,1250,880],k,'evening',(v)=>{sitBruno(c,t,'sad');drips(c,t)},
  {fx:(v)=>{storm(c,.45);rainOpen(c,t,v)}})})
// 17 · NOCH 14 TAGE — wide from the other bank side, rain
add(b0('noch14',-.15),(c,t,u,b)=>{const k=clamp((t-b.noch14+.15)/1.7)
 cam(c,'bridgeWideMIL',[1.05,1560,900],[1.12,1660,920],k,'evening',()=>{shadow(c,BR.BEDW.x,BR.BEDW.y,60);brunoFit(c,BR.BEDW.x,BR.BEDW.y+30,230,t,{pose:'idle',face:'sad'},'dirty',.8);blanketLap(c,BR.BEDW.x,BR.BEDW.y+30,100)},
  {fx:()=>{storm(c,.55);rain(c,t,1)}})
 kw(c,t,b.noch14,b.felix,'NOCH 14 TAGE',1050,240,130,'#ffcf3f')})
// 18 · Felix sits next to him: "Bruno… vielleicht reicht's."
add(b0('felix',-.15),(c,t,u,b)=>{const k=clamp((t-b.felix)/(b.kommt-b.felix))
 cam(c,'bridgeMIL',[1.25,1260,1020],[1.5,1290,1040],k,'evening',()=>{sitBruno(c,t,t>b.bruno+.5?'sad':'neutral');sitFelix(c,t,t>b.bruno-.1&&t<b.kommt-.1?'talk':'smile');drips(c,t)},
  {fx:(v)=>{storm(c,.45);rainOpen(c,t,v)}})})
// 19 · Da kommt Wurst: stitched, wobbly, along the floor (wide, low)
add(b0('kommt',-.6),(c,t,u,b)=>{const t0=b.kommt-.6,k=clamp((t-t0)/(b.frisch-t0)),wx=mix(2500,2050,k)
 cam(c,'bridgeMIL',[1.0,1450,900],[1.1,1600,950],k,'evening',()=>{sitBruno(c,t,'surprised');sitFelix(c,t,'smile');wobbleWurst(c,t,wx,BR.FLOOR,180,false);drips(c,t)},
  {fx:(v)=>{storm(c,.45);rainOpen(c,t,v)}})})
add(b0('frisch',-.15),(c,t,u,b)=>{const t0=b.frisch-.15,k=clamp((t-t0)/(b.maul-t0)),wx=mix(2050,1850,k)
 cam(c,'bridgeMIL',[2.9,2060,1340],[2.9,1860,1340],k,'evening',()=>{wobbleWurst(c,t,wx,BR.FLOOR,180,false)},{fx:()=>storm(c,.35)})
 kw(c,t,b.frisch+.1,b.maul-.1,'FRISCH GENÄHT',960,220,110,'#ffffff')})
// 20 · close: the empty Pfand bottle in her mouth
add(b0('maul',-.1),(c,t,u,b)=>{const t0=b.maul-.1,k=clamp((t-t0)/(b.legt-t0)),wx=mix(1850,1620,k)
 cam(c,'bridgeMIL',[3.2,1800,1300],[3.0,1600,1300],k,'evening',()=>{wobbleWurst(c,t,wx,BR.FLOOR,180,true)},{fx:()=>storm(c,.35)})})
// 21 · she drops it at his feet (clink) — low shot at the cardboard
add(b0('legt',-.1),(c,t,u,b)=>{const t0=b.legt-.1,k=clamp((t-t0)/(b.lachst-t0)),drop=b.fuesse+.1
 cam(c,'bridgeMIL',[1.95,1380,1160],[1.85,1370,1140],k,'evening',()=>{sitBruno(c,t,t<drop?'surprised':'curious')
  const wx=1600;wobbleWurst(c,t,wx,BR.FLOOR,180,t<drop,'proud')
  if(t>=drop){const r=clamp((t-drop)/.3);c.save();c.translate(1470-r*40,BR.FLOOR-10);c.rotate(-PI/2+.15*sin((t-drop)*20)*Math.exp(-(t-drop)*5));bottle(c,0,0,90,0);c.restore()}},{fx:()=>storm(c,.3)})})
// 22 · Bruno laughs — face fills the frame
add(b0('lachst',-.05),(c,t,u,b)=>{const t0=b.lachst-.05,k=clamp((t-t0)/1.5)
 cam(c,'bridgeMIL',[3.6,1230,1060],[3.9,1230,1040],k,'evening',()=>{sitBruno(c,t,'laugh')},{fx:()=>{storm(c,.25);light(c,1700,500,900,'#ffd890',.25*k)}})})
// 23 · "Okay. Tag 1. Nochmal." — he stands up, the rain stops, the sun breaks through; camera pulls out
add(b0('okay2',-.1),(c,t,u,b)=>{const t0=b.okay2-.1,k=clamp((t-t0)/(T1-t0)),sun=clamp((t-t0)/1.8),L={a:'evening',b:'gold',u:sun}
 cam(c,'bridgeMIL',[1.6,1230,1000],[.98,1300,880],k,L,()=>{
  shadow(c,1230,BR.FLOOR,150);brunoFit(c,1230,BR.FLOOR,640,t,{pose:t>b.noch?'point':'idle',face:t>b.noch-.1?'proud':'grin'},'dirty',.8)
  felix(c,1600,BR.FLOOR,620,t,'smile');shadow(c,940,BR.FLOOR,70);wurst(c,940,BR.FLOOR,180,t,{face:'happy'});bandage(c,940,BR.FLOOR,180)
  c.save();c.translate(1100,BR.FLOOR-6);c.rotate(-PI/2);bottle(c,0,0,90,0);c.restore()},
  {fx:(v)=>{storm(c,.45*(1-sun));rain(c,t,1-sun)
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.3*sun;for(let i=0;i<4;i++){const x=1500+i*160;const g=c.createLinearGradient(0,0,0,1080);g.addColorStop(0,'#fff0c0');g.addColorStop(1,'#fff0c000');c.fillStyle=g;c.beginPath();c.moveTo(x,0);c.lineTo(x+90,0);c.lineTo(x-200,1080);c.lineTo(x-380,1080);c.closePath();c.fill()}c.restore()
   light(c,1700,300,900,'#ffd890',.45*sun)}})
 kw(c,t,b.tag1-.05,b.noch-.05,'TAG 1',1500,220,130,'#ffffff');kw(c,t,b.noch,T1+.3,'NOCHMAL.',1250,230,150,'#ffcf3f')})
// ---------- bridge helpers
function sitBruno(c,t,face){const x=1180,y=BR.BED.y+150;shadow(c,x,BR.BED.y+20,150);brunoFit(c,x,y,640,t,{pose:'idle',face},'dirty',.8);blanketLap(c,x,y-4,300)}
function sitFelix(c,t,pose){const x=1500,y=BR.BED.y+140;felix(c,x,y,620,t,pose)
 // upturned crate in front of his legs
 R(c,x-130,y-170,260,170,'#2f6aa8',6,8);for(let k=0;k<3;k++)R(c,x-105+k*75,y-145,55,40,'#24548a',4,6)}
function wobbleWurst(c,t,x,y,h,bottleIn,face='happy'){const wob=.09*sin(t*5)+.04*sin(t*13);shadow(c,x,y,70)
 c.save();c.translate(x,y);c.rotate(wob);wurst(c,0,0,h,t,{pose:'walk',face,flip:true});bandage(c,0,0,h,-1)
 if(bottleIn){c.save();c.translate(-.5*h,-.5*h);c.rotate(-PI/2-.1);bottle(c,0,.06*h,.42*h,0);c.restore()}
 c.restore()}
function drips(c,t){for(let i=0;i<4;i++){const x=1550+i*230,u2=((t*1.3+i*.37)%1);O(c,x,BR.DECK+u2*(BR.FLOOR-BR.DECK-60),4,9,'#cfe3ff',2);if(u2>.92){c.globalAlpha=.6;O(c,x,BR.FLOOR-40,26,6,'',3);c.globalAlpha=1}}}
// rain only in the open side of the bridge (between the girder and the railing, right of pillar P1)
function rainOpen(c,t,v){const [ox,oy,s]=v.tr(1);c.save();c.beginPath();c.rect(ox+(BR.P1.x+BR.P1.w+40)*s,oy+BR.DECK*s,(BR.P2.x-BR.P1.x-BR.P1.w-40)*s,(BR.RAIL.y+60-BR.DECK)*s);c.clip();rain(c,t,1);c.restore()}
// ---------- start-time helper for add(): b0('key',offset) → resolves when the part first draws
function b0(key,off=0,after?:number):number{return ({key,off,after}) as any}
let RES=false
function resolve(){if(RES)return;RES=true;const b=tm()
 for(const s of S){const v:any=s.t0;if(typeof v==='object'){s.t0=v.after!==undefined&&typeof v.after==='number'?T.w(v.key,v.after)+v.off:(b[v.key]+v.off)}}
 S.sort((a,b2)=>a.t0-b2.t0)}
export function draw(c,t){resolve();const b=tm();let i=0;while(i+1<S.length&&t>=S[i+1].t0)i++
 const s=S[i],t1=S[i+1]?.t0??T1;s.f(c,t,clamp((t-s.t0)/(t1-s.t0)),b)}
export const part={t0:T0,t1:T1,draw}
// cut list for the cue file / report
export function cuts(){resolve();return S.map(s=>+s.t0.toFixed(2))}
