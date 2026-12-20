// P4 — the tense climax (final timeline 179.4 → 268.3 s): second rise (Pfand/Flohmarkt/Wagen in days), own sauce cooked at night,
// day 44/48, Q3, day 50: supermarket chain cancels at 18:00, 20:00 calls (all no), Felix + the people give 3.400 €, idea → Felix films
// the presale, numbers climb 640k … 999.000 € → "Zahlung wird bearbeitet" → 3-2-1 → hard cut to black (267.9).
// Locations: bridgeWideMIL, bridgeMIL, pfandMIL, fleaMIL, stadiumMIL, soupKitchenMIL, soupMIL, NEW hqOutMIL + hqMIL, NEW nightSquareMIL.
import {wurst} from '../../core/actors'
import {felix,extra} from '../../core/friends'
import {shadow} from '../../core/style'
import {view2,light,smooth,clamp,mix,kw,qcard,tod} from '../kit'
import {lookBg,lookChars} from '../look'
import {brunoFit} from '../outfit'
import {crowdP,man} from '../people'
import {bottle,plus,lampProp,wurstCart,rain,speed} from '../props'
import {shake} from '../hud'
import {T} from '../T'
import * as BR from '../loc/bridgeMIL'
import * as PF from '../loc/pfandMIL'
import * as ST from '../loc/stadiumMIL'
import * as FL from '../loc/fleaMIL'
import * as SO from '../loc/soupMIL'
import * as HQ from '../loc/hqMIL'
import * as SQ from '../loc/nightSquareMIL'
const {sin,cos,PI,max,min,abs,floor}=Math
const E=smooth,INK='#211424',F='Montserrat, sans-serif'
const QCARD=true   // Q3 card drawn here (set false if the assembly draws the question cards globally)

// ---------------- anchors (VO words) ----------------
const w=(s,a,n=1)=>T.w(s,a,n)
const A={
 aber:w('aber',180.5),fla:w('flaschen',182),floh:w('flohmarkt',182.5),wag:w('wagen',183.4),dies:w('diesmal',184),tagen:w('tagen',184.5),leute:w('und',186.1),wurst:w('wurst',187.3),
 nachts:w('nachts',188),deine:w('deine',190),glaeser:w('die',191.4),stunden:w('stunden',192),tag44:w('tag',193.5),z200:w('200',194),tag48:w('tag',196),z600:w('600',197),
 q:w('würdest',199),qe:T.we('glauben',200),tag50:w('tag',202.9),letzte:w('letzte',204),um:w('um',205),u18a:w('18',205),z400:w('400',207.5),dann:w('dann',210),
 u18:w('18',211.5),chef:w('der',213),blaett:w('blättert',213),wir:w('wir',214.9),guenst:w('günstiger',216.5),tut:w('tut',217.5),
 u20:w('20',218.7),noch4:w('noch',219.8),dir:w('dir',221),z390:w('390',221.5),rufst:w('du',223.9),nein1:225.38,nein2:226.03,keine:226.45,
 kommt:w('da',227.5),hinter:w('und',228.9),bruecke:w('brücke',229.5),jeder:w('jeder',232),e20:w('20',233.4),uhr:w('eine',234.5),d3400:w('3',235.7),zuw:w('zu',238),idee:w('aber',239),ideeW:w('idee',239.5),
 u22:w('22',240.8),filmt:w('felix',242.5),erz:w('du',243.6),vorv:w('vorverkauf',245.5),video:w('das',247.4),decke:w('decke',248),
 z640:w('640',249),z720:w('720',251),z850:w('850',252.5),u2350:w('20',254.5),langs:w('es',256),z920:w('920',257),z950:w('950',258.5),noch10:w('noch',260),z999:w('999',261),zahl:w('zahlung',263.5),
 c3:265.68,c2:266.55,c1:267.53,black:267.9}
export const ANCHORS=A

// ---------------- helpers ----------------
const S:any[]=[]
const add=(t0,t1,draw)=>S.push({t0,t1,draw})
// camera move a → b ([Z,fx,fy]) with easing; o.mid / o.far draw in layer coords; returns the view
function cam(c,kind,a,b,u,L,o:any={},blur=0){const k=E(clamp(u)),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),blur);lookBg(c,L)
 if(o.far)v.far(()=>o.far(v));if(o.mid)v.mid(()=>o.mid(v));if(!o.noFront)v.front();lookChars(c,L);return v}
// people: i = crowd variant (0..11 → crowdP), 12 = old man (beret), 13 = woman with bun — all different faces
function person(c,i,x,y,h,t,o:any={}){
 if(o.mirror){c.save();c.translate(x,0);c.scale(-1,1);c.translate(-x,0)}
 if(i===12)man(c,'officer',x,y,h*.97,t,{face:o.face||'worried',pose:o.pose})
 else if(i===13)man(c,'astro2',x,y,h*.95,t,{face:o.face||'smile',pose:o.pose})
 else crowdP(c,x,y,h,t,i,{face:o.face,pose:o.pose,flip:false})
 if(o.mirror)c.restore()}
// crowd variants whose model can POINT / hold a PHONE (crowdP man-kinds; the core extras can't): use these for gestures
const GEST=[1,2,4,6,8,9,11,12,13]
// supermarket manager: own face/kind (core 'astro' = short brown hair, never used elsewhere), re-dressed in a grey suit + white shirt + tie
let offM:HTMLCanvasElement|null=null
const hexRGB=(h)=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]
function manager(c,x,y,h,t,o:any={}){
 const m=c.getTransform(),s=Math.min(Math.hypot(m.a,m.b)||1,2000/(h*1.5)),W=h*1.5,H=h*1.16,FY=H-h*.05
 if(!offM)offM=document.createElement('canvas');const pw=Math.ceil(W*s),ph=Math.ceil(H*s)
 if(offM.width<pw||offM.height<ph){offM.width=Math.max(pw,offM.width);offM.height=Math.max(ph,offM.height)}
 const g=offM.getContext('2d',{willReadFrequently:true})!;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,offM.width,offM.height);g.setTransform(s,0,0,s,0,0)
 man(g,'astro',W/2,FY,h,t,o)
 const img=g.getImageData(0,0,pw,ph),d=img.data,J=hexRGB('#5d6270'),Pn=hexRGB('#3a3e4a')
 const SH=[0x2f+0x4f+0x8f,0x24+0x40+0x6f],PA=0x3a+0x42+0x58
 for(let i=0;i<d.length;i+=4){if(d[i+3]<20)continue;const R=d[i],G=d[i+1],B=d[i+2]
  if(B>R+40&&B>G+20&&B>90){const L=(R+G+B)/SH[0];d[i]=min(255,J[0]*L);d[i+1]=min(255,J[1]*L);d[i+2]=min(255,J[2]*L)}
  else if(abs(R-0x3a)<10&&abs(G-0x42)<10&&abs(B-0x58)<12){const L=(R+G+B)/PA;d[i]=Pn[0]*L;d[i+1]=Pn[1]*L;d[i+2]=Pn[2]*L}}
 g.setTransform(1,0,0,1,0,0);g.putImageData(img,0,0)
 // shirt V + tie + lapels (body zone, below the head), clipped to the silhouette
 g.save();g.setTransform(s,0,0,s,0,0);g.globalCompositeOperation='source-atop';const X=W/2,Y=(f)=>FY-f*h,u=h/100
 g.fillStyle='#f4f4f8';g.beginPath();g.moveTo(X-5*u,Y(.625));g.lineTo(X+5*u,Y(.625));g.lineTo(X,Y(.49));g.closePath();g.fill()
 g.fillStyle='#2f9a4a';g.beginPath();g.moveTo(X-1.3*u,Y(.618));g.lineTo(X+1.3*u,Y(.618));g.lineTo(X+1.9*u,Y(.515));g.lineTo(X,Y(.488));g.lineTo(X-1.9*u,Y(.515));g.closePath();g.fill()
 g.strokeStyle='#1c1e26';g.lineWidth=.9*u;for(const sd of [-1,1]){g.beginPath();g.moveTo(X+sd*5*u,Y(.625));g.lineTo(X,Y(.49));g.stroke()}
 g.restore();c.drawImage(offM,0,0,pw,ph,x-W/2,y-FY,W,H)}
// big fat text (screen space)
function big(c,s,x,y,n,col='#fff',a=1,sc=1,rot=0){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(rot);c.scale(sc,sc);c.font='900 italic '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 c.lineWidth=n*.2;c.strokeStyle='#0b0710';c.strokeText(s,0,0);c.fillStyle=col;c.fillText(s,0,0);c.restore()}
// slam number: pops in big at t0 (overshoot), stays to t1
function slam(c,t,t0,t1,s,x,y,n,col){if(t<t0||t>t1)return;const a=t-t0,sc=1+.6*Math.exp(-a*14)*cos(a*20)
 big(c,s,x,y,n,col,smooth(a/.08)*(1-smooth((t-t1+.12)/.12)),sc,-.04)}
const grad=(c,x0,y0,x1,y1,...cols)=>{const g=c.createLinearGradient(x0,y0,x1,y1);cols.forEach((f,i)=>g.addColorStop(i/(cols.length-1),f));return g}
const RR=(c,x,y,w,h,f,l=6,d=0,k=INK)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=k;c.stroke()}}
const OO=(c,x,y,a,b,f,l=6,k=INK)=>{c.beginPath();c.ellipse(x,y,max(.1,a),max(.1,b),0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=k;c.stroke()}}
const TX=(c,s,x,y,n,col,wt='900 ',k='')=>{c.font=wt+n+'px '+F;c.textAlign='center';c.textBaseline='middle';if(k){c.lineJoin='round';c.lineWidth=n*.18;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=col;c.fillText(s,x,y)}
// sauce jar "WURST SOSSE": bottom centre (x,y), s 1 ≈ 64×96 px; fill 0..1 (sauce level)
function jar(c,x,y,s,fill=1){c.save();c.translate(x,y);c.scale(s,s)
 RR(c,-32,-84,64,84,'#e8f6f8',5,12);if(fill>0)RR(c,-28,-80*fill,56,76*fill,'#d8321e',0,9)
 c.globalAlpha=.5;RR(c,-24,-74,10,56,'#ffffff',0,4);c.globalAlpha=1
 RR(c,-34,-100,68,20,'#ffcf3f',5,5);RR(c,-27,-58,54,32,'#fff8e9',3,4);TX(c,'WURST',0,-48,12,'#e5302a');TX(c,'SOSSE',0,-34,11,INK)
 c.restore()}
// cardboard box with jars inside (x,y bottom centre, s 1 ≈ 300 px wide)
function box(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);for(let k=0;k<4;k++)jar(c,-105+k*70,-120,.9)
 RR(c,-150,-150,300,150,'#c8955a',7,6);RR(c,-150,-150,300,26,'#b07c44',5,4);RR(c,-90,-108,180,60,'#fff8e9',4,6);TX(c,'WURST SOSSE',0,-78,26,'#e5302a');c.restore()}
// upturned cap on the ground (collection), centre bottom (x,y), s 1 ≈ 220 px
function cap(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);OO(c,0,6,140,22,'rgba(0,0,0,.35)',0)
 c.beginPath();c.moveTo(-110,-60);c.quadraticCurveTo(-110,0,0,4);c.quadraticCurveTo(110,0,110,-60);c.closePath();c.fillStyle='#5a5f6e';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke()
 OO(c,0,-60,110,26,'#2a2c36',7);c.beginPath();c.ellipse(60,-40,90,22,.25,0,PI);c.fillStyle='#4a4e5a';c.fill();c.stroke();c.restore()}
function coin(c,x,y,s,rot,col='#e9c14a'){c.save();c.translate(x,y);c.rotate(rot);OO(c,0,0,26*s,26*s*abs(cos(rot*2))+4,col,4);OO(c,0,0,15*s,15*s*abs(cos(rot*2))+2,'',2,'#a8862a');c.restore()}
function note(c,x,y,s,rot,v='20'){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);RR(c,-120,-62,240,124,'#7fb8e8',6,8);RR(c,-104,-48,208,96,'',3,6,'#3a6a9a');OO(c,-50,0,34,34,'#a8d4f4',4,'#3a6a9a');TX(c,v,52,-4,52,'#1d3a6a');TX(c,'EURO',52,34,18,'#1d3a6a');c.restore()}
function watch(c,x,y,s,rot){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.strokeStyle='#c9a24a';c.lineWidth=6;c.beginPath();for(let k=0;k<10;k++)c.lineTo(-60-k*12,-80+sin(k)*14);c.stroke()
 OO(c,0,0,70,70,'#e0b84a',7);OO(c,0,0,56,56,'#fff8e0',4);RR(c,-12,-92,24,22,'#e0b84a',5,6);for(let k=0;k<12;k++){const a=k/12*2*PI;c.lineWidth=3;c.strokeStyle=INK;c.beginPath();c.moveTo(cos(a)*46,sin(a)*46);c.lineTo(cos(a)*52,sin(a)*52);c.stroke()}
 c.lineWidth=5;c.beginPath();c.moveTo(0,0);c.lineTo(0,-36);c.moveTo(0,0);c.lineTo(24,10);c.stroke();c.restore()}
// big vector clock (screen space) — style 'wall' (white, FRISCHMARKT) / 'street' (cream + gold, roman)
function bigClock(c,x,y,R,h,m,sec=-1,style='wall'){c.save()
 if(style==='wall'){OO(c,x,y,R*1.1,R*1.1,'#3a4048',R*.05);OO(c,x,y,R,R,'#ffffff',R*.035)}else{OO(c,x,y,R*1.2,R*1.2,'#1e2a24',R*.05);OO(c,x,y,R*1.1,R*1.1,'#c9a24a',R*.04);OO(c,x,y,R,R,'#fff6dc',R*.03)}
 for(let k=0;k<60;k++){const a=k/60*2*PI,l=k%5?R*.05:R*.13;c.lineCap='round';c.lineWidth=k%5?R*.012:R*.03;c.strokeStyle=INK;c.beginPath();c.moveTo(x+cos(a)*R*.94,y+sin(a)*R*.94);c.lineTo(x+cos(a)*(R*.94-l),y+sin(a)*(R*.94-l));c.stroke()}
 const N=style==='wall'?['12','3','6','9']:['XII','III','VI','IX'];[-PI/2,0,PI/2,PI].forEach((a,i)=>TX(c,N[i],x+cos(a)*R*.66,y+sin(a)*R*.66,R*.2,INK,'800 '))
 if(style==='wall')TX(c,'FRISCHMARKT',x,y+R*.36,R*.08,'#1d7a36','800 ')
 HQ.hqClockHands(c,h,m,sec,x,y,R);c.restore()}
// phone (screen space): centre (x,y), height H; content(c,x0,y0,w,h) draws inside the screen (clipped)
function phone(c,x,y,H,content,rot=0){const W=H*.5;c.save();c.translate(x,y);c.rotate(rot)
 OO(c,0,H*.04,W*.6,H*.05,'rgba(0,0,0,.3)',0);RR(c,-W/2,-H/2,W,H,'#15151c',10,W*.14);const sx=-W/2+W*.06,sy=-H/2+H*.05,sw=W*.88,sh=H*.9
 c.save();c.beginPath();c.roundRect(sx,sy,sw,sh,W*.08);c.clip();content(c,sx,sy,sw,sh);c.restore()
 RR(c,-W*.16,-H/2+H*.018,W*.32,H*.018,'#000',0,6);c.restore()}
// notification bubble (screen space) — pops at age 0, drifts up
function notif(c,x,y,s,txt,age,col='#2fae4e'){if(age<0||age>1.6)return;const a=min(1,age/.08)*(1-smooth((age-1.2)/.4)),sc=s*(1+.25*Math.exp(-age*12)*cos(age*25))
 c.save();c.globalAlpha=a;c.translate(x,y-age*60);c.scale(sc,sc);RR(c,-200,-44,400,88,'#ffffff',5,22);OO(c,-150,0,26,26,col,4);TX(c,'✓',-150,2,30,'#fff');TX(c,txt,30,0,30,INK,'800 ');c.restore()}
function heart(c,x,y,s,age){if(age<0||age>1.4)return;c.save();c.globalAlpha=1-smooth((age-1)/.4);c.translate(x+sin(age*6)*20,y-age*260);c.scale(s*(.6+.4*min(1,age*5)),s*(.6+.4*min(1,age*5)))
 c.beginPath();c.moveTo(0,30);c.bezierCurveTo(-60,-10,-40,-60,0,-30);c.bezierCurveTo(40,-60,60,-10,0,30);c.fillStyle='#ff3b6a';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.restore()}
// red alarm vignette (tension)
function vig(c,a,col='#a00010'){if(a<=0)return;c.save();const R=c.createRadialGradient(960,540,300,960,540,1100);R.addColorStop(0,col+'00');R.addColorStop(1,col);c.globalAlpha=a;c.fillStyle=R;c.fillRect(0,0,1920,1080);c.restore()}
// night square characters' look (bg is painted in night colours): slight blue darkening of the whole frame + lamp light passes
function sqLook(c,v,a=1){c.save();c.globalCompositeOperation='multiply';c.globalAlpha=.32*a;c.fillStyle='#7a84c8';c.fillRect(0,0,1920,1080);c.restore()
 v.mid(()=>{for(const [x,y] of SQ.LAMPS)light(c,x,y+40,330,'#ffcf7acc',.55);light(c,SQ.CLOCK.x,SQ.CLOCK.y,260,'#fff2c0cc',.35)})}
// rain ripples on the wet cobbles (mid coords)
function ripples(c,t){for(const [x,y,rx] of SQ.PUDDLES)for(let k=0;k<3;k++){const u=((t*.9+k*.33+x*.001)%1);c.save();c.globalAlpha=(1-u)*.6;c.strokeStyle='#cfe3ff';c.lineWidth=3;c.beginPath();c.ellipse(x+(k-1)*rx*.4,y,u*rx*.35,u*rx*.06,0,0,2*PI);c.stroke();c.restore()}}
// sweat drops next to a head (screen space, never on the face)
function sweat(c,x,y,s,t){for(let k=0;k<2;k++){const u=((t*1.3+k*.5)%1);c.save();c.globalAlpha=1-u;c.translate(x+k*s*.5,y+u*s*1.2);c.beginPath();c.moveTo(0,-s*.25);c.quadraticCurveTo(s*.16,0,0,s*.12);c.quadraticCurveTo(-s*.16,0,0,-s*.25);c.fillStyle='#9fdcff';c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke();c.restore()}}
// stadium queue points (as in the trailer)
const QP:number[][]=(()=>{const out:number[][]=[];const Q=ST.QUEUE;let d=40
 for(let i=0;i+1<Q.length;i++){const [a,b]=Q[i],[c2,e]=Q[i+1],L=Math.hypot(c2-a,e-b);while(d<L){const k=d/L,y=b+(e-b)*k;out.push([a+(c2-a)*k+((out.length*37)%23-11)*ST.stadiumS(y),y+((out.length*53)%17-8)*ST.stadiumS(y)]);d+=165*ST.stadiumS(y)}d-=L}
 return out.map((p,i)=>[p[0],p[1],i]).sort((p,q)=>p[1]-q[1])})()
function queue(c,t,n,front){QP.forEach(([x,y,i])=>{if(i>=n)return;if((y>=ST.CART.y)!==front)return;const s=ST.stadiumS(y);shadow(c,x,y,60*s);person(c,i%14,x,y,600*s,t+i*.37)})}
function cartHero(c,t,face='grin',pose='wave',jars=false){const C=ST.CART,s=C.s;shadow(c,C.x,C.y-6,170*s);wurstCart(c,C.x,C.y,s*1.05,t)
 if(jars)for(let k=0;k<5;k++)jar(c,C.x-200*s+k*90*s,C.y-300*s,s*1.1)
 wurst(c,C.x-60*s,C.y-445*s,180*s,t,{face:'happy'});shadow(c,C.x+360*s,C.y+10,150*s);brunoFit(c,C.x+360*s,C.y+10,640*s,t,{pose,face},'dirty',.4)}

// =============== 1 · 179.4 «Das Geld ist weg.» — wide under the bridge, Bruno small walks out of the arch
add(179.4,A.aber,(c,t,u)=>{cam(c,'bridgeWideMIL',[.86,1300,830],[1.0,1600,900],u,'fresh',{mid:()=>{
 const x=mix(BR.BEDW.x-40,1750,E(clamp(u*1.2)));shadow(c,x,BR.WFLOOR,50);brunoFit(c,x,BR.WFLOOR,250,t,{pose:'walk',face:'neutral',flip:true},'dirty',.8)
 shadow(c,x-110,BR.WFLOOR,26);wurst(c,x-110,BR.WFLOOR,70,t,{pose:'walk',flip:true})}})
 kw(c,t,179.55,A.aber,'0 €',1300,300,170,'#ff4a4a')})
// 2 · «Aber nicht das, was du weißt.» — push-in to the face, he taps the idea (sly); keyword
add(A.aber,A.fla,(c,t,u)=>{cam(c,'bridgeMIL',[1.5,1500,1000],[2.4,1520,820],u,'fresh',{mid:()=>{shadow(c,1520,BR.FLOOR,150);brunoFit(c,1520,BR.FLOOR,640,t,{pose:'point',face:'sly'},'dirty',.6)}})
 kw(c,t,A.aber+.35,A.fla,'DAS WISSEN BLEIBT',960,960,110,'#ffd34a')})
// 3 · Flaschen — Pfand machine, 3 bottles fast
add(A.fla,A.floh,(c,t,u)=>{const [sx,sy]=shake(t,8*(1-u));c.translate(sx,sy);cam(c,'pfandMIL',[1.5,1560,920],[1.75,1650,960],u,'inside',{mid:()=>{
 shadow(c,1450,PF.FLOOR,150);brunoFit(c,1450,PF.FLOOR,640,t,{pose:'point',face:'grin'},'dirty',.6)
 for(let k=0;k<3;k++){const t0=A.fla+k*.2,a=(t-t0)/.18;if(a>-1.5&&a<1){const q=clamp(a);bottle(c,mix(1690,1765,q),mix(1050,985,q),130*(1-.6*q),-1.4)}plus(c,PF.HOLE1[0]+(k-1)*90,PF.HOLE1[1]-140,64,(t-t0-.18)/.5)}}})
 speed(c,1900,200,300*(1-u),4,.5)})
// 4 · Flohmarkt — lamp repaired, +20 €
add(A.floh,A.wag,(c,t,u)=>{cam(c,'fleaMIL',[1.35,1300,960],[1.6,1300,1000],u,'gold',{mid:()=>{
 const [hx,hy,hh]=FL.REPAIR.hero;shadow(c,hx,hy,150);brunoFit(c,hx,hy,hh,t,{pose:'wave',face:'grin'},'dirty',.6);FL.repairFront(c)
 const on=u>.35?1:0;lampProp(c,FL.LAMPSPOT[0]-170,FL.LAMPSPOT[1],170,on*(.8+.2*sin(t*20)));plus(c,FL.LAMPSPOT[0]-170,FL.LAMPSPOT[1]-260,64,(t-A.floh-.25)/.5,'+20 €')}})})
// 5 · Wagen — push in to the WURST cart, Wurst on top
add(A.wag,A.dies,(c,t,u)=>{cam(c,'stadiumMIL',[1.6,1700,930],[2.0,1680,900],u,'gold',{mid:()=>{queue(c,t,30,false);cartHero(c,t);queue(c,t,30,true)}})})
// 6 · «Diesmal in Tagen statt in Wochen» — time-lapse: queue grows, calendar flips TAG 37 → 43
add(A.dies,A.leute,(c,t,u)=>{const n=floor(10+u*60);cam(c,'stadiumMIL',[1.3,1650,930],[.86,1300,780],u,'gold',{mid:()=>{queue(c,t*3,n,false);cartHero(c,t);queue(c,t*3,n,true)}})
 const d=37+min(6,floor(u*7)),fl=(u*7)%1
 c.save();c.translate(1650,250);c.rotate(.05);RR(c,-130,-110,260,240,'#ffffff',8,14);RR(c,-130,-110,260,60,'#e5302a',8,14);TX(c,'TAG',0,-80,34,'#fff');TX(c,''+d,0,30,110,INK)
 if(fl<.4){c.save();c.globalAlpha=1-fl/.4;c.translate(0,-50);c.scale(1,1-fl/.4);RR(c,-130,0,260,180,'#f4f0e8',6,10);c.restore()}c.restore()
 kw(c,t,A.tagen-.1,A.leute,'TAGE STATT WOCHEN',960,940,120,'#ffd34a')})
// 7 · «Und die Leute erinnern sich an WURST» — people point, film with phones, bubbles "WURST!"
add(A.leute,A.nachts,(c,t,u)=>{cam(c,'stadiumMIL',[1.55,1520,960],[1.75,1600,940],u,'gold',{mid:()=>{queue(c,t,40,false);cartHero(c,t,'grin','wave')
 const P=[[1120,1190,1,'point'],[1290,1215,9,'phone'],[1950,1200,4,'phone'],[2130,1225,13,'point']]
 P.forEach(([x,y,i,pose],k)=>{const s=ST.stadiumS(y);shadow(c,x,y,70*s);person(c,i,x,y,600*s,t+k,{pose,face:k%2?'surprised':'grin',mirror:x>1700})})}})
 for(const [x,y,t0] of [[640,170,A.leute+.1],[1700,330,A.leute+.5],[960,200,A.wurst]]){const a=t-t0;if(a<0)continue;const sc=min(1,a/.12)
  c.save();c.translate(x,y);c.scale(sc,sc);c.rotate(-.05);c.beginPath();c.roundRect(-170,-60,340,120,40);c.moveTo(-40,58);c.lineTo(-80,110);c.lineTo(10,58);c.fillStyle='#fff';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();TX(c,'WURST!',0,0,64,'#e5302a');c.restore()}})

// =============== 8 · «Nachts kochst du in Felix' Suppenküche deine eigene Soße» — night kitchen, swinging bulb, cooking
add(A.nachts,A.deine,(c,t,u)=>{const sw=sin(t*2.2)*40
 const v=cam(c,'soupKitchenMIL',[.9,1300,850],[1.2,1350,930],u,'inside',{mid:()=>{
  const [cx,cy,ch]=SO.COOK;brunoFit(c,cx,cy,ch,t,{pose:'point',face:'proud'},'dirty',.35);felix(c,1900,SO.SK_FLOOR,ch*.95,t,'talk')
  SO.stoveFront(c,t);SO.potSteam(c,t,1,SO.SK_POTS)
  const [sx,sy]=SO.SAUCEPAN;for(let k=0;k<4;k++){const q=((t*1.6+k*.25)%1);OO(c,sx-40+k*26,sy-96-q*30,6+q*8,6+q*8,'#e5302a',3)}
  shadow(c,560,SO.SK_FLOOR,80);wurst(c,560,SO.SK_FLOOR,180,t,{face:'sleepy'})}})
 c.save();c.globalCompositeOperation='multiply';c.globalAlpha=.35;c.fillStyle='#4a4a8a';c.fillRect(0,0,1920,1080);c.restore()
 v.mid(()=>{light(c,SO.SK_BULB[0]+sw,SO.SK_BULB[1],700,'#ffcf6add',.6)})
 })
// 9 · close: sauce bubbling, poured into jars "WURST SOSSE"
add(A.deine,A.glaeser,(c,t,u)=>{view2(c,'soupKitchenMIL',2.2,SO.SAUCEPAN[0],1000,7);c.fillStyle='rgba(40,20,30,.25)';c.fillRect(0,0,1920,1080)
 const z=1+.1*u;c.save();c.translate(960,540);c.scale(z,z);c.translate(-960,-540)
 // pan rim + sauce surface (left), jars (right)
 OO(c,560,720,420,120,'#9aa3ad',9);OO(c,560,712,380,100,'#c8321e',6);for(let k=0;k<9;k++){const q=((t*1.4+k*.13)%1);OO(c,330+(k*61)%460,700+((k*37)%60)-q*10,10+q*24,6+q*14,'#e64a2e',4)}
 c.save();c.globalAlpha=.6;for(let k=0;k<4;k++){c.strokeStyle='#fff';c.lineWidth=10;c.lineCap='round';c.beginPath();for(let i=0;i<10;i++)c.lineTo(400+k*100+sin(t*4+i*.7+k)*16,620-i*30);c.stroke()}c.restore()
 for(let k=0;k<3;k++){const f=clamp((u*3.2-k));jar(c,1150+k*230,900,2.6,f)}
 // ladle pouring
 const lx=1150+min(2,floor(u*3.2))*230;c.save();c.translate(lx+40,440);c.rotate(.6);RR(c,-20,-300,26,300,'#9aa3ad',6,8);OO(c,0,10,70,46,'#9aa3ad',7);c.restore()
 c.fillStyle='#d8321e';c.fillRect(lx-12,500,24,170+40*sin(t*20));c.restore()
 kw(c,t,A.deine,A.glaeser,'EIGENE SOSSE',960,170,110,'#ff6a4a')})
// 10 · «Die Gläser sind in Stunden weg» — shelf time-lapse: jars vanish, clock spins
add(A.glaeser,A.tag44,(c,t,u)=>{view2(c,'soupKitchenMIL',1.6,800,700,6);c.fillStyle='rgba(30,20,40,.35)';c.fillRect(0,0,1920,1080)
 const z=1.02+.08*u;c.save();c.translate(960,560);c.scale(z,z);c.translate(-960,-560)
 for(let r=0;r<3;r++){RR(c,240,380+r*230,1240,26,'#8a5a32',7,4)
  for(let k=0;k<9;k++){const id=r*9+k,gone=((id*11)%27)/27;if(u*1.15>gone+.05)continue;jar(c,330+k*134,378+r*230,1.35)}}
 c.restore()
 const sp=t*24;bigClock(c,1680,300,150,(sp/12)%12,(sp*5)%60,-1,'wall')
 for(let k=0;k<27;k++){const t0=A.glaeser+.1+((k*11)%27)/27*(A.tag44-A.glaeser)/1.15;const a=t-t0;if(a>0&&a<.25){c.save();c.globalAlpha=1-a/.25;OO(c,330+(k%9)*134,378+floor(k/9)*230-50,30+a*200,30+a*200,'',5,'#fff');c.restore()}}
 kw(c,t,A.stunden,A.tag44,'IN STUNDEN WEG',960,960,110,'#ffd34a')})
// 11 · «Tag 44, 200.000» — stadium wide, cart now sells jars, queue to the turnstiles
add(A.tag44,A.tag48,(c,t,u)=>{cam(c,'stadiumMIL',[1.5,1650,960],[.86,1300,780],u,'gold',{mid:()=>{queue(c,t,80,false);cartHero(c,t,'grin','wave',true);queue(c,t,80,true)}})
 kw(c,t,A.tag44,A.tag48,'TAG 44',1400,250,110,'#ffffff');kw(c,t,A.z200,A.tag48,'200.000 €',1400,400,150,'#7cf03a')})
// 12 · «Tag 48, 600.000» — the soup kitchen hall turned into a packing hall: boxes everywhere, Bruno proud → pull out
add(A.tag48,A.q,(c,t,u)=>{const k=E(clamp(u*1.6)),v=view2(c,'soupMIL',mix(1.9,.86,k),mix(900,1300,k),mix(1000,800,k));lookBg(c,'inside')
 v.far(()=>{for(const r of [0,1,2]){SO.SEATS[r].forEach(([x,y,h],i)=>crowdP(c,x,y,h,t*.3+i+r,i*5+r*3));SO.soupFront(c,r)}})
 v.mid(()=>{SO.SEATS[3].forEach(([x,y,h],i)=>crowdP(c,x,y,h,t*.3+i,i*7+2));SO.soupFront(c,3)
  for(let s=0;s<3;s++)for(let j=0;j<3-s;j++)box(c,1840+j*170+s*85,1440-s*95,.55)
  const [fx,fy,fh]=SO.FELIX;felix(c,fx,fy,fh,t,'shock');SO.counterFront(c)
  shadow(c,1000,SO.WALK,150);brunoFit(c,1000,SO.WALK,640,t,{pose:'wave',face:'proud'},'dirty',.3)
  for(let j=0;j<3;j++)box(c,620+j*120,1450,.5)})
 v.front()
 kw(c,t,A.tag48,A.q,'TAG 48',1450,250,110,'#ffffff');kw(c,t,A.z600,A.q,'600.000 €',1450,400,150,'#7cf03a')})
// 13 · Q3 «Würdest du an Tag 49 noch an dich glauben?» — night under the bridge, Bruno + Wurst at the railing, slow push
add(A.q,A.tag50,(c,t,u)=>{const v=cam(c,'bridgeMIL',[.95,1400,900],[1.25,1600,950],u,'night',{mid:()=>{
 shadow(c,1700,BR.FLOOR,150);brunoFit(c,1700,BR.FLOOR,640,t,{pose:'idle',face:'think'},'dirty',.3);shadow(c,1960,BR.FLOOR,70);wurst(c,1960,BR.FLOOR,180,t,{face:'listening',flip:true})}})
 v.mid(()=>light(c,BR.LAMP[0],BR.LAMP[1],600,'#ffcf7acc',.5))
 if(QCARD)qcard(c,t,A.q+.5,A.qe+1.25,'Würdest du an Tag 49','noch an dich glauben?')})

// =============== 14 · «Tag 50, der letzte.» — title slam over the bridge at dawn, Bruno clean
add(A.tag50,A.um,(c,t,u)=>{const [sx,sy]=shake(t,t-A.tag50<.25?16:2);c.translate(sx,sy)
 cam(c,'bridgeWideMIL',[.9,1300,840],[1.05,1500,880],u,'fresh',{mid:()=>{shadow(c,1500,BR.WFLOOR,50);brunoFit(c,1500,BR.WFLOOR,250,t,{pose:'idle',face:'worried'},'clean');wurst(c,1600,BR.WFLOOR,70,t,{face:'neutral'})}})
 c.save();c.globalAlpha=.45;c.fillStyle='#000';c.fillRect(-40,-40,2000,1160);c.restore()
 slam(c,t,A.tag50,A.um,'TAG 50',960,430,260,'#ff3b4a');kw(c,t,A.letzte,A.um,'DER LETZTE',960,640,110,'#ffffff')})
// 15 · «Um 18 Uhr unterschreibt eine Supermarktkette.» — HQ plaza: Bruno (small) carries a box of jars to the glass entrance
add(A.um,A.z400,(c,t,u)=>{cam(c,'hqOutMIL',[.92,1300,830],[1.02,1400,880],u,'inside',{mid:()=>{
 const k=.3+.7*clamp(u*1.05),P=HQ.PATHO,seg=k*(P.length-1),i=min(P.length-2,floor(seg)),f=seg-i,x=mix(P[i][0],P[i+1][0],f),y=mix(P[i][1],P[i+1][1],f),s=HQ.hqS(y),bob=abs(sin(t*9))*8*s
 shadow(c,x,y,150*s);brunoFit(c,x,y-bob,640*s,t,{pose:'idle',face:'worried',flip:true},'clean');box(c,x+10*s,y-bob-200*s,.55*s)
 shadow(c,x-150*s,y,60*s);wurst(c,x-150*s,y,180*s,t,{pose:'walk'})}})
 kw(c,t,A.u18a,A.z400,'18:00 UNTERSCHRIFT',960,960,110,'#ffd34a')})
// 16 · «400.000 für deine Soße.» — contract insert
add(A.z400,A.dann,(c,t,u)=>{view2(c,'hqMIL',2,1300,1100,8);c.fillStyle='rgba(40,30,20,.2)';c.fillRect(0,0,1920,1080)
 c.save();c.translate(960,560);c.rotate(-.04+.02*u);c.scale(1+.08*u,1+.08*u);RR(c,-520,-400,1040,800,'#fffdf6',9,10)
 TX(c,'LIEFERVERTRAG',0,-320,64,INK);HQ.hqLogo(c,{o:(x,y,a,b,f,l)=>OO(c,x,y,a,b,f,l),p:(f,l,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fillStyle=f;c.fill()},line:(k,wd,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=wd;c.strokeStyle=k;c.stroke()},txt:(s,x,y,n,f,k,wt='900 ')=>TX(c,s,x,y,n,f,wt)},40,-200,.6)
 TX(c,'× WURST SOSSE',0,-120,44,'#e5302a');for(let k=0;k<4;k++){c.fillStyle='#b8b4aa';c.fillRect(-420,-40+k*40,840-k*120,12)}
 TX(c,'Summe:',-240,180,48,INK,'800 ');TX(c,'400.000 €',170,180,90,'#1d7a36');c.lineWidth=4;c.strokeStyle=INK;c.beginPath();c.moveTo(-420,320);c.lineTo(-40,320);c.moveTo(60,320);c.lineTo(440,320);c.stroke()
 TX(c,'Datum: Tag 50, 18:00',-230,350,24,'#5a5a5a','700 ');TX(c,'Unterschrift',250,350,24,'#5a5a5a','700 ');c.restore()})
// 17 · «Dann bist du Millionär.» — meeting room, Bruno waits alone (box of jars on the table), wall clock 17:59
add(A.dann,A.u18,(c,t,u)=>{cam(c,'hqMIL',[1.0,1400,880],[1.35,1320,950],u,'inside',{mid:()=>{
 HQ.hqClockHands(c,17,59,(t*6)%60);const [gx,gy,gh]=HQ.GUEST;brunoFit(c,gx,gy,gh,t,{pose:'idle',face:'smile'},'clean');HQ.tableFront(c);box(c,HQ.JARSPOT[0],HQ.JARSPOT[1],.7)}})
 kw(c,t,A.dann+.15,A.u18,'= MILLIONÄR',1350,880,130,'#7cf03a')})
// 18 · «18 Uhr.» — clock close-up: 17:59:58 → 18:00 snap
add(A.u18,A.chef,(c,t,u)=>{view2(c,'hqMIL',1.8,HQ.CLOCK.x+300,HQ.CLOCK.y+200,9);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(0,0,1920,1080)
 const z=1+.12*u,sec=58+(t-A.u18)*2,snap=t>A.u18+.3;c.save();c.translate(960,540);c.scale(z,z);c.translate(-960,-540)
 bigClock(c,960,540,400,snap?18:17,snap?0:59,snap?0:sec%60,'wall');c.restore();vig(c,.25)})
// 19 · «Der Chef blättert in den Papieren.» — wide: manager flips papers, Bruno waits (≈25 %)
add(A.chef,A.wir,(c,t,u)=>{cam(c,'hqMIL',[.95,1500,870],[1.05,1450,900],u,'inside',{mid:()=>{
 HQ.hqClockHands(c,18,0+((t-A.u18)/60));const [mx,my,mh]=HQ.MGR,[gx,gy,gh]=HQ.GUEST
 manager(c,mx,my,mh,t,{pose:'point',face:'neutral',flip:true});brunoFit(c,gx,gy,gh,t,{pose:'idle',face:'smile'},'clean');HQ.tableFront(c);box(c,HQ.JARSPOT[0],HQ.JARSPOT[1],.7)
 const [px,py]=HQ.PAPERS;for(let k=0;k<4;k++){c.save();c.translate(px+k*6,py-k*3);c.transform(1,0,-.6,.35,0,0);RR(c,-110,-80,220,160,'#fffdf6',4,4);c.restore()}
 const fl=((t-A.chef)*2.2)%1;c.save();c.translate(px,py-14);c.transform(cos(fl*PI),0,-.6,.35*(1+sin(fl*PI)*.8),0,0);RR(c,-110,-80,220,160,'#ffffff',4,4);c.restore()}})})
// 20 · «Wir haben ein anderes Angebot.» — push-in on the manager (Bruno's shoulder blurred in the foreground)
add(A.wir,A.guenst,(c,t,u)=>{cam(c,'hqMIL',[1.6,1600,1000],[2.0,1620,960],u,'inside',{mid:()=>{
 const [mx,my,mh]=HQ.MGR;manager(c,mx,my,mh,t,{pose:'idle',face:'talk',flip:true});HQ.tableFront(c)}})
 c.save();c.filter='blur(10px)';c.globalAlpha=.95;brunoFit(c,200,1560,1300,t,{pose:'idle',face:'neutral',flip:false},'clean');c.restore()})
// 21 · «Günstiger.» — insert: the contract slides back across the table, rival offer on top
add(A.guenst,A.tut,(c,t,u)=>{view2(c,'hqMIL',2.4,1300,1140,6);c.fillStyle='rgba(60,40,20,.15)';c.fillRect(0,0,1920,1080)
 const k=E(clamp(u*1.4));c.save();c.translate(mix(1250,520,k),640);c.rotate(-.1-.2*k);RR(c,-300,-200,600,400,'#fffdf6',8,6);TX(c,'LIEFERVERTRAG',0,-140,40,INK);TX(c,'400.000 €',0,40,70,'#1d7a36');c.restore()
 c.save();c.translate(1400,560);c.rotate(.08);RR(c,-260,-170,520,340,'#eef4ff',7,6);TX(c,'ANDERES ANGEBOT',0,-100,34,'#1d3a6a');TX(c,'GÜNSTIGER',0,30,70,'#e5302a');c.restore()
 speed(c,mix(1600,900,k),560,300,3,.5*(1-k))})
// 22 · «Tut mir leid.» — Bruno extreme close, shocked, shake + red
add(A.tut,A.u20,(c,t,u)=>{const [sx,sy]=shake(t,10*(1-u));c.translate(sx,sy);cam(c,'hqMIL',[2.4,980,950],[3.0,980,940],u,'inside',{mid:()=>{
 const [gx,gy,gh]=HQ.GUEST;brunoFit(c,gx,gy,gh,t,{pose:'idle',face:'shocked'},'clean');HQ.tableFront(c)}});vig(c,.55*(u<.2?u/.2:1))})

// =============== 23 · «20 Uhr. Noch 4 Stunden.» — night square in rain: public clock close → pull out, Bruno small at the bench
const BX=950,BY=1120   // Bruno's spot on the square (sqS ≈ .51)
add(A.u20,A.dir,(c,t,u)=>{const v=cam(c,'nightSquareMIL',[2.1,SQ.CLOCK.x,SQ.CLOCK.y+120],[.95,1250,820],clamp((u-.15)/.85),'inside',{mid:()=>{
 SQ.sqClockHands(c,20,(t-A.u20)*.2);ripples(c,t);const s=SQ.sqS(BY);shadow(c,BX,BY,150*s);brunoFit(c,BX,BY,640*s,t,{pose:'idle',face:'worried'},'clean');wurst(c,BX+130*s,BY,180*s,t,{face:'sulky'})}})
 sqLook(c,v);rain(c,t,.8)
 kw(c,t,A.u20,A.noch4,'20:00',600,330,140,'#ffffff');kw(c,t,A.noch4,A.dir,'NOCH 4 STUNDEN',600,330,110,'#ff4a4a')})
// 24 · «Dir fehlen 390.000 Euro.» — medium, wet, worried; red number
add(A.dir,A.rufst,(c,t,u)=>{const v=cam(c,'nightSquareMIL',[1.8,BX+60,BY-230],[2.2,BX+40,BY-260],u,'inside',{mid:()=>{
 ripples(c,t);const s=SQ.sqS(BY);brunoFit(c,BX,BY,640*s,t,{pose:'idle',face:'worried'},'clean')}})
 sqLook(c,v);rain(c,t,.9);slam(c,t,A.z390,A.rufst,'−390.000 €',1380,300,140,'#ff3b4a')})
// 25 · «Du rufst jeden an.» — phone at the ear, side medium, phone glow
add(A.rufst,A.nein1,(c,t,u)=>{const v=cam(c,'nightSquareMIL',[1.5,BX-100,BY-180],[1.75,BX-60,BY-200],u,'inside',{mid:()=>{
 ripples(c,t);const s=SQ.sqS(BY);brunoFit(c,BX,BY,640*s,t,{pose:'phone',face:'worried'},'clean');wurst(c,BX+150*s,BY,180*s,t,{face:'listening'})}})
 sqLook(c,v);rain(c,t,.9)
 for(let k=0;k<3;k++){const q=((t-A.rufst)*2+k/3)%1;c.save();c.globalAlpha=1-q;c.strokeStyle='#fff';c.lineWidth=6;c.beginPath();c.arc(1170,420,60+q*80,-.8,.3);c.stroke();c.restore()}})
// 26–28 · phone screens: NEIN · NEIN · Mailbox "Keine Zeit"
function callScreen(name,res,col){return (c,x,y,w,h)=>{c.fillStyle=grad(c,0,y,0,y+h,'#1a2238','#0c1020');c.fillRect(x,y,w,h)
 OO(c,x+w/2,y+h*.22,w*.18,w*.18,'#5a6688',0);TX(c,name[0],x+w/2,y+h*.22,w*.16,'#fff');TX(c,name,x+w/2,y+h*.38,w*.09,'#ffffff','800 ')
 TX(c,res,x+w/2,y+h*.6,w*.2,col,'900 ','#000');OO(c,x+w/2,y+h*.85,w*.11,w*.11,'#e5302a',0);TX(c,'✆',x+w/2,y+h*.85,w*.1,'#fff')}}
function rainy(c,t){c.save();c.globalAlpha=.7;for(let k=0;k<14;k++){const x=300+((k*263)%1320),y=((k*157+t*80)%1080);OO(c,x,y,10,14,'rgba(200,225,255,.35)',3,'rgba(255,255,255,.5)')}c.restore()}
add(A.nein1,A.nein2,(c,t,u)=>{view2(c,'nightSquareMIL',1.6,1300,850,10);c.fillStyle='rgba(0,0,20,.45)';c.fillRect(0,0,1920,1080)
 phone(c,960,560,900*(1.02+.05*u),callScreen('Investor Krause','NEIN','#ff3b4a'),-.05);rainy(c,t)})
add(A.nein2,A.keine,(c,t,u)=>{view2(c,'nightSquareMIL',1.6,900,850,10);c.fillStyle='rgba(0,0,20,.45)';c.fillRect(0,0,1920,1080)
 phone(c,980,560,920*(1.02+.05*u),callScreen('Bank','NEIN','#ff3b4a'),.05);rainy(c,t)})
add(A.keine,A.kommt,(c,t,u)=>{view2(c,'nightSquareMIL',1.6,1700,850,10);c.fillStyle='rgba(0,0,20,.45)';c.fillRect(0,0,1920,1080)
 phone(c,960,560,920*(1+.06*u),(c,x,y,w,h)=>{c.fillStyle='#eef1f6';c.fillRect(x,y,w,h);c.fillStyle='#2a3450';c.fillRect(x,y,w,h*.12);TX(c,'Herr Vogel',x+w/2,y+h*.06,w*.08,'#fff','800 ')
  RR(c,x+w*.08,y+h*.3,w*.7,h*.14,'#ffffff',3,24);TX(c,'Keine Zeit.',x+w*.43,y+h*.37,w*.09,INK,'800 ')
  if(u>.45){RR(c,x+w*.08,y+h*.5,w*.62,h*.1,'#ffffff',3,24);TX(c,'Mailbox…',x+w*.39,y+h*.55,w*.075,'#7a7a8a','800 ')}},-.03);rainy(c,t)
 vig(c,.35)})

// =============== 29 · «Da kommt Felix.» — wide square, Felix runs in from the back right
const crowdPos=(k)=>{const y=1040+((k*53)%9)*30,x=500+((k*397)%1700);return [x,y]}
add(A.kommt,A.hinter,(c,t,u)=>{const v=cam(c,'nightSquareMIL',[1.0,1350,830],[1.12,1450,860],u,'inside',{mid:()=>{
 ripples(c,t);const fx=mix(2350,1650,E(u)),fy=mix(1040,1110,u),fs=SQ.sqS(fy);shadow(c,fx,fy,100*fs);felix(c,fx,fy,600*fs,t,'run')
 const s=SQ.sqS(BY);shadow(c,BX,BY,150*s);brunoFit(c,BX,BY,640*s,t,{pose:'idle',face:'surprised',flip:true},'clean');wurst(c,BX-120*s,BY,180*s,t,{face:'surprised',flip:true})}})
 sqLook(c,v);rain(c,t,.6)})
// 30 · «Und hinter ihm alle von der Brücke und aus der Suppenküche.» — crowd streams in (all different faces), camera pulls out
const CR=[0,1,2,3,4,5,6,7,8,9,10,11,12,13]
add(A.hinter,A.jeder,(c,t,u)=>{const v=cam(c,'nightSquareMIL',[1.25,1400,880],[.92,1300,830],u,'inside',{mid:()=>{
 ripples(c,t);const pts=CR.map((i,k)=>{const side=k%2?1:-1,[x1,y1]=[BX+side*(220+(k>>1)*120),1030+((k*41)%5)*28],x0=side>0?2700+k*40:-200-k*40,a=E(clamp(u*1.3-k*.04)),x=mix(x0,x1,a);return [x,y1,i,side,a]}).sort((p,q)=>p[1]-q[1])
 for(const [x,y,i,side,a] of pts){const s=SQ.sqS(y);shadow(c,x,y,80*s);person(c,i,x,y,600*s,t+i,{pose:a<.98?'walk':undefined,mirror:side>0,face:'worried'})}
 const fx=1650,fy=1110,fs=SQ.sqS(fy);felix(c,fx,fy,600*fs,t,'smile')
 const s=SQ.sqS(BY);shadow(c,BX,BY,150*s);brunoFit(c,BX,BY,640*s,t,{pose:'idle',face:'surprised'},'clean');wurst(c,BX-120*s,BY,180*s,t,{face:'happy',flip:true})}})
 sqLook(c,v);rain(c,t,.5);kw(c,t,A.bruecke,A.jeder,'ALLE KOMMEN',960,960,110,'#ffd34a')})
// 31–33 · «Jeder gibt, was er hat. 20 Euro. Eine alte Uhr.» — the cap on the wet cobbles: coins, a note, an old watch
function capShot(c,t,u,fx){view2(c,'nightSquareMIL',2.2,fx,1300,9);c.fillStyle='rgba(10,12,40,.3)';c.fillRect(0,0,1920,1080)}
add(A.jeder,A.e20,(c,t,u)=>{capShot(c,t,u,1200)
 // legs-free: a person bends in at the side (mid shot from below would need hands) → just props + a passer-by in the back
 const z=1+.08*u;c.save();c.translate(960,700);c.scale(z,z);c.translate(-960,-700)
 cap(c,960,880,3.4);for(let k=0;k<7;k++){const t0=A.jeder+k*.18,a=t-t0;if(a<0)continue;const q=min(1,a/.3);coin(c,mix(500+k*150,820+(k%4)*70,q),mix(-80,740-(k%3)*20,q*q),2.2,a*8*(1-q)+k)}
 c.restore();rain(c,t,.5)})
add(A.e20,A.uhr,(c,t,u)=>{const v=cam(c,'nightSquareMIL',[1.7,1000,900],[1.9,1000,920],u,'inside',{mid:()=>{
 shadow(c,1000,1260,120);person(c,4,1000,1260,560,t,{face:'smile'});shadow(c,1280,1250,120);person(c,13,1280,1250,540,t,{face:'smile',mirror:true})}})
 sqLook(c,v);const a=E(clamp(u*1.3));note(c,mix(640,720,a),mix(-120,930,a),1.6,sin(t*9)*.4*(1-a));rain(c,t,.5)
 kw(c,t,A.e20,A.uhr,'20 €',420,620,170,'#7cf03a')})
add(A.uhr,A.d3400,(c,t,u)=>{const v=cam(c,'nightSquareMIL',[1.8,1150,880],[2.05,1150,860],u,'inside',{mid:()=>{
 shadow(c,1150,1240,120);person(c,12,1150,1240,560,t,{face:'smile'})}})
 sqLook(c,v);const a=E(clamp(u*1.4));watch(c,mix(1380,1300,a),mix(-120,940,a),1.3,(1-a)*sin(t*7)*.8);rain(c,t,.5)
 kw(c,t,A.uhr+.1,A.d3400,'EINE ALTE UHR',520,240,90,'#ffd34a')})
// 34 · «3.400 Euro. Zu wenig.» — Bruno + Felix + people, the cap with money; numbers
add(A.d3400,A.idee,(c,t,u)=>{const v=cam(c,'nightSquareMIL',[1.35,BX+80,BY-120],[1.5,BX+60,BY-140],u,'inside',{mid:()=>{
 ripples(c,t);for(const [i,x,y] of [[2,BX-420,1060],[7,BX+430,1070],[12,BX+620,1090],[5,BX-640,1080]]){const s=SQ.sqS(y);person(c,i,x,y,600*s,t+i,{face:'worried',mirror:x>BX})}
 const s=SQ.sqS(BY);felix(c,BX+250*s,BY,600*s,t,'talk');shadow(c,BX,BY,150*s);brunoFit(c,BX,BY,640*s,t,{pose:'idle',face:t<A.zuw?'surprised':'sad'},'clean');cap(c,BX-200*s,BY+40,.6*s)
 wurst(c,BX-90*s,BY+20,180*s,t,{face:'sulky'})}})
 sqLook(c,v);rain(c,t,.5)
 slam(c,t,A.d3400,A.idee,'3.400 €',1450,280,150,'#7cf03a')
 if(t>A.zuw){const a=clamp((t-A.zuw)/.2);c.save();c.globalAlpha=a;RR(c,1110,390,680,46,'#1a1a2a',5,23);RR(c,1114,394,max(12,672*3400/390000),38,'#7cf03a',0,19);TX(c,'3.400 / 390.000 €',1450,470,34,'#fff','800 ',INK);c.restore()
  slam(c,t,A.zuw,A.idee,'ZU WENIG',1450,580,110,'#ff3b4a')}})
// 35 · «Aber jetzt hast du eine Idee.» — push-in to Bruno's face, bulb lights above his head
add(A.idee,A.u22,(c,t,u)=>{const v=cam(c,'nightSquareMIL',[2.0,BX,BY-230],[2.6,BX,BY-250],u,'inside',{mid:()=>{
 const s=SQ.sqS(BY);brunoFit(c,BX,BY,640*s,t,{pose:t>A.ideeW?'point':'idle',face:t>A.ideeW?'grin':'think'},'clean')}})
 sqLook(c,v);rain(c,t,.4)
 if(t>A.ideeW){const a=t-A.ideeW,sc=min(1,a/.12);c.save();c.translate(1100,150);c.scale(sc,sc);light(c,0,0,300,'#fff2a0ff',.8)
  OO(c,0,0,60,66,'#fff6a0',7);RR(c,-28,56,56,40,'#9aa3ad',6,6);for(let k=0;k<10;k++){const ang=k/10*2*PI;c.lineWidth=8;c.strokeStyle='#ffd34a';c.lineCap='round';c.beginPath();c.moveTo(cos(ang)*90,sin(ang)*90);c.lineTo(cos(ang)*(120+12*sin(a*20)),sin(ang)*(120+12*sin(a*20)));c.stroke()}c.restore()}})

// live picture on Felix' phone: Bruno talking under the lamp (mini view of the square) + LIVE badge + viewers
const liveScreen=(t,btn=false)=>(c,x,y,w,h)=>{const k=h/1080;c.save();c.translate(x+w/2-960*k,y);c.scale(k,k)
 const v=view2(c,'nightSquareMIL',2.1,BX+20,BY-260);v.mid(()=>{const s=SQ.sqS(BY);brunoFit(c,BX,BY,640*s,t,{pose:'point',face:'talk'},'clean')});c.restore()
 RR(c,x+w*.06,y+h*.04,w*.3,h*.05,'#e5302a',0,10);TX(c,'● LIVE',x+w*.21,y+h*.065,w*.065,'#fff');TX(c,'👁 '+Math.floor(120+max(0,t-A.erz)**2*900),x+w*.78,y+h*.065,w*.06,'#fff','800 ',INK)
 if(btn&&t>A.vorv){const a=t-A.vorv,sc=1+.2*Math.exp(-a*8)*cos(a*25);c.save();c.translate(x+w/2,y+h*.8);c.scale(sc,sc);RR(c,-w*.42,-h*.12,w*.84,h*.24,'#ffffff',5,24);TX(c,'WURST SOSSE',0,-h*.06,w*.09,'#e5302a');RR(c,-w*.34,-h*.005,w*.68,h*.08,'#2fae4e',4,20);TX(c,'JETZT VORBESTELLEN',0,h*.035,w*.055,'#fff');c.restore()}}
// =============== 36 · «22 Uhr 30.» — rain stops; wide: Felix lifts his phone, people around, clock 22:30
add(A.u22,A.filmt,(c,t,u)=>{const v=cam(c,'nightSquareMIL',[.95,1350,830],[1.1,1450,870],u,'inside',{mid:()=>{
 SQ.sqClockHands(c,22,30);ripples(c,t);for(const [i,x,y] of [[0,800,1050],[3,980,1030],[6,1700,1040],[9,2000,1060],[11,600,1090],[13,2150,1100],[10,1500,1020]]){const s=SQ.sqS(y);shadow(c,x,y,80*s);person(c,i,x,y,600*s,t+i,{face:'curious',mirror:x>BX})}
 const s=SQ.sqS(BY);shadow(c,BX,BY,150*s);brunoFit(c,BX,BY,640*s,t,{pose:'idle',face:'neutral'},'clean');const fs=SQ.sqS(1200);felix(c,1650,1200,600*fs,t,'talk');wurst(c,BX-120*s,BY,180*s,t,{face:'neutral',flip:true})}})
 sqLook(c,v);rain(c,t,.15*(1-u));kw(c,t,A.u22,A.filmt,'22:30',960,880,150,'#ffffff')})
// 37 · «Felix filmt.» — Felix (medium, left) films: his phone big in the foreground with REC + live picture
add(A.filmt,A.erz,(c,t,u)=>{const v=cam(c,'nightSquareMIL',[1.9,1780,950],[2.1,1760,940],u,'inside',{mid:()=>{const fs=SQ.sqS(1200);felix(c,1650,1200,600*fs,t,'smile')}})
 sqLook(c,v);phone(c,mix(1480,1420,u),640,760,liveScreen(t),-.08)
 c.save();c.globalAlpha=.6+.4*sin(t*12);OO(c,1330,200,20,20,'#ff2a2a',4);c.restore();TX(c,'REC',1410,202,40,'#fff','900 ',INK)})
// 38 · «Du erzählst deine Geschichte und startest den Vorverkauf…» — the phone screen: live view of Bruno, presale button
add(A.erz,A.video,(c,t,u)=>{view2(c,'nightSquareMIL',1.4,1500,850,10);c.fillStyle='rgba(0,0,20,.4)';c.fillRect(0,0,1920,1080)
 phone(c,960,545,1000*(1+.05*u),liveScreen(t,true),0)
 kw(c,t,A.vorv,A.video,'VORVERKAUF',1550,200,100,'#7cf03a')})
// 39 · «Das Video geht durch die Decke.» — burst: phones everywhere, hearts, orders; views explode
add(A.video,A.z640,(c,t,u)=>{const v=cam(c,'nightSquareMIL',[1.15,1300,860],[1.0,1300,820],u,'inside',{mid:()=>{
 for(const [k,i] of GEST.entries()){const x=500+k*200,y=1040+(k%3)*40,s=SQ.sqS(y);shadow(c,x,y,80*s);person(c,i,x,y,600*s,t+i,{pose:'phone',face:'surprised',mirror:k%2===1})}
 const s=SQ.sqS(1200);shadow(c,BX,1200,150*s);brunoFit(c,BX,1200,640*s,t,{pose:'wave',face:'surprised'},'clean')}})
 sqLook(c,v);for(let k=0;k<18;k++)heart(c,200+(k*331)%1500,1000,1+(k%3)*.3,t-A.video-k*.1)
 for(let k=0;k<6;k++)notif(c,1500-(k%2)*1100,300+(k%3)*170,1,'+1 Vorbestellung',t-A.video-.2-k*.3)
 slam(c,t,A.decke-.1,A.z640,'1,2 MIO. AUFRUFE',960,160,90,'#ffffff')})
// 40 · «640.000. 720.000.» — Bruno with the phone, numbers slam
add(A.z640,A.z850,(c,t,u)=>{const v=cam(c,'nightSquareMIL',[1.7,BX+150,BY-230],[2.0,BX+120,BY-250],u,'inside',{mid:()=>{
 const s=SQ.sqS(BY);brunoFit(c,BX,BY,640*s,t,{pose:'phone',face:'surprised'},'clean');felix(c,BX+330*s,BY,600*s,t,'shock')}})
 sqLook(c,v);for(let k=0;k<8;k++)notif(c,1500,700-(k%3)*130,.8,'+1 Vorbestellung',t-A.z640-k*.35)
 slam(c,t,A.z640,A.z720,'640.000 €',1350,260,160,'#7cf03a');slam(c,t,A.z720,A.z850,'720.000 €',1350,260,170,'#7cf03a')})
// 41 · «850.000.» — Wurst jumps, Felix shock (low angle)
add(A.z850,A.u2350,(c,t,u)=>{const v=cam(c,'nightSquareMIL',[1.9,BX-100,BY-40],[2.1,BX-80,BY-50],u,'inside',{mid:()=>{
 const s=SQ.sqS(BY),j=abs(sin((t-A.z850)*6))*60*s;shadow(c,BX-60*s,BY,70*s);wurst(c,BX-60*s,BY-j,180*s,t,{pose:'bark',face:'happy'});felix(c,BX+200*s,BY+20,600*s,t,'shock')}})
 sqLook(c,v);slam(c,t,A.z850,A.u2350,'850.000 €',720,230,160,'#7cf03a')})
// 42 · «23 Uhr 50.» — the public clock, slow ominous push
add(A.u2350,A.langs,(c,t,u)=>{c.fillStyle='#0b1030';c.fillRect(0,0,1920,1080);view2(c,'nightSquareMIL',1.7,SQ.CLOCK.x,SQ.CLOCK.y+100,8);c.fillStyle='rgba(0,0,30,.35)';c.fillRect(0,0,1920,1080)
 const z=1+.1*u;c.save();c.translate(960,540);c.scale(z,z);c.translate(-960,-540);bigClock(c,960,500,330,23,50,(t*3)%60,'street');c.restore()
 kw(c,t,A.u2350,A.langs,'23:50',960,960,140,'#ff4a4a');vig(c,.4)})
// 43 · «Es wird langsamer.» — Bruno extreme close, sweating; slow ticker
add(A.langs,A.z920,(c,t,u)=>{const v=cam(c,'nightSquareMIL',[2.8,BX,BY-250],[3.1,BX,BY-255],u,'inside',{mid:()=>{const s=SQ.sqS(BY);brunoFit(c,BX,BY,640*s,t,{pose:'phone',face:'worried'},'clean')}})
 sqLook(c,v);sweat(c,1250,330,60,t);vig(c,.35)
 kw(c,t,A.langs+.2,A.z920,'LANGSAMER …',960,180,90,'#ffffff')})
// 44 · «920.» — Felix shock close
add(A.z920,A.z950,(c,t,u)=>{const v=cam(c,'nightSquareMIL',[2.4,BX+250*.508,BY-190],[2.7,BX+250*.508,BY-200],u,'inside',{mid:()=>{const s=SQ.sqS(BY);felix(c,BX+250*s,BY,600*s,t,'shock')}})
 sqLook(c,v);slam(c,t,A.z920,A.z950,'920.000 €',1100,200,170,'#7cf03a');vig(c,.3)})
// 45 · «950.» — Wurst close, scared
add(A.z950,A.noch10,(c,t,u)=>{const v=cam(c,'nightSquareMIL',[2.8,BX-80,BY-80],[3.1,BX-80,BY-85],u,'inside',{mid:()=>{const s=SQ.sqS(BY);wurst(c,BX-80*s,BY,180*s,t,{face:'scared'})}})
 sqLook(c,v);slam(c,t,A.z950,A.noch10,'950.000 €',960,240,170,'#7cf03a');vig(c,.35)})
// 46 · «Noch 10 Minuten.» — clock, second hand racing, shaky push
add(A.noch10,A.z999,(c,t,u)=>{const [sx,sy]=shake(t,5);c.fillStyle='#0b1030';c.fillRect(0,0,1920,1080);c.translate(sx,sy);view2(c,'nightSquareMIL',1.7,SQ.CLOCK.x,SQ.CLOCK.y+100,8);c.fillStyle='rgba(0,0,30,.4)';c.fillRect(0,0,1920,1080)
 const z=1.1+.25*u;c.save();c.translate(960,540);c.scale(z,z);c.translate(-960,-540);bigClock(c,960,500,330,23,50+u*.5,((t-A.noch10)*20)%60,'street');c.restore()
 kw(c,t,A.noch10,A.z999,'NOCH 10 MIN.',960,960,130,'#ff4a4a');vig(c,.5)})
// 47 · «999.000.» — giant number over Bruno's face (extreme close), gold
add(A.z999,A.zahl,(c,t,u)=>{const [sx,sy]=shake(t,6*(1-u));c.translate(sx,sy);const v=cam(c,'nightSquareMIL',[2.6,BX,BY-245],[2.9,BX,BY-250],u,'inside',{mid:()=>{const s=SQ.sqS(BY);brunoFit(c,BX,BY,640*s,t,{pose:'idle',face:'shocked'},'clean')}})
 sqLook(c,v);vig(c,.4);slam(c,t,A.z999,A.zahl,'999.000 €',1060,200,190,'#ffd34a')})
// 48 · «Zahlung wird bearbeitet…» — phone screen with spinner
const payScreen=(t,dots=true)=>(c,x,y,w,h)=>{c.fillStyle='#f4f6fa';c.fillRect(x,y,w,h);c.fillStyle='#1a2238';c.fillRect(x,y,w,h*.1);TX(c,'23:59',x+w*.15,y+h*.05,w*.06,'#fff','800 ')
 TX(c,'WURST SOSSE',x+w/2,y+h*.18,w*.09,'#e5302a');TX(c,'Vorverkauf',x+w/2,y+h*.24,w*.06,'#5a5a6a','700 ');TX(c,'999.000 €',x+w/2,y+h*.36,w*.15,INK)
 c.save();c.translate(x+w/2,y+h*.56);for(let k=0;k<12;k++){c.rotate(PI/6);c.globalAlpha=((k+floor(t*12))%12)/12;RR(c,-w*.015,-w*.16,w*.03,w*.07,'#2fae4e',0,6)}c.restore()
 TX(c,'Zahlung wird',x+w/2,y+h*.74,w*.08,INK,'800 ');TX(c,'bearbeitet'+(dots?'.'.repeat(1+floor(t*3)%3):''),x+w/2,y+h*.8,w*.08,INK,'800 ');TX(c,'Ziel: 1.000.000 €',x+w/2,y+h*.9,w*.06,'#7a7a8a','700 ')}
add(A.zahl,A.c3,(c,t,u)=>{c.fillStyle='#000';c.fillRect(0,0,1920,1080);view2(c,'nightSquareMIL',1.5,1300,850,12);c.fillStyle='rgba(0,0,20,.55)';c.fillRect(0,0,1920,1080)
 phone(c,960,545,1000*(1+.08*u),payScreen(t),0);vig(c,.3)})
// 49 · «3. 2. 1.» — giant countdown over three tight cuts: clock (23:59:57) · Bruno's face · spinner
add(A.c3,A.black,(c,t,u)=>{const n=t<A.c2?3:t<A.c1?2:1,t0=n===3?A.c3:n===2?A.c2:A.c1
 if(n===3){c.fillStyle='#0b1030';c.fillRect(0,0,1920,1080);view2(c,'nightSquareMIL',1.7,SQ.CLOCK.x,SQ.CLOCK.y+100,10);c.fillStyle='rgba(0,0,30,.5)';c.fillRect(0,0,1920,1080);bigClock(c,960,540,380,23,59.95,57+(t-t0),'street')}
 if(n===2){const v=cam(c,'nightSquareMIL',[3.0,BX+150,BY-250],[3.2,BX+150,BY-252],(t-t0),'inside',{mid:()=>{const s=SQ.sqS(BY);brunoFit(c,BX,BY,640*s,t,{pose:'idle',face:'scared'},'clean')}});sqLook(c,v)}
 if(n===1){c.fillStyle='#000';c.fillRect(0,0,1920,1080);phone(c,960,545,1150,payScreen(t,false),0)}
 c.save();c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,0,1920,1080);c.restore();vig(c,.6)
 const a=t-t0,sc=1.5-.5*smooth(a/.15);big(c,''+n,n===2?1450:960,560,520,n===1?'#ff3b4a':'#ffffff',1,sc,0)})
// 50 · hard cut to black (silence)
add(A.black,268.3,(c,t,u)=>{c.fillStyle='#000';c.fillRect(0,0,1920,1080)})

export const SHOTS=S
export const part={t0:179.4,t1:268.3,draw(c,t){let s=S.find(s=>t>=s.t0&&t<s.t1)||S[S.length-1]
 c.save();s.draw(c,t,clamp((t-s.t0)/(s.t1-s.t0)));c.restore()}}
