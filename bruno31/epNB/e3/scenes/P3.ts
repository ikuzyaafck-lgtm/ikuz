// epNB/e3 · P3 (91.3 → 160.7 s): city map «BESTELLUNGEN» (dots light up like a garland, one red «STORNIERT») → Thomas on Felix's
// KIDS' bike (Wurst in the basket) through Fußgängerzone, over the bridge, through the park → 3 € / 1.000 / 5.000 → night kitchen:
// calculator 5.000 vs 200.000 → Lena: «Acht Bestellungen!» (8 tickets) → onions, blue tear drops, Lena laughs, 25 % → last delivery,
// night square poster «KOCH-MEISTERSCHAFT …» → clock 21:52 → race (corner clock 21:52 → 21:59) → office closing, door insert: hand in
// the gap at 21:59:58 → storms in, clerk: «Zwei Sekunden vor zehn.» … «Na, da bin ich gespannt.»
// HUD (top-left x<480,y<220) is drawn globally by the lead — kept free here. Times follow the VO via T.w.
import {DOG} from '../../doggate'
import {wurst} from '../../../core/actors'
import {shadow} from '../../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from '../../../epMIL/kit'
import {lookBg,lookChars,nightAmt} from '../../../epMIL/look'
import {man,crowdP as crowdP0} from '../../../epMIL/people'
import {plus,speed} from '../../../epMIL/props'
import {shake} from '../../../epMIL/hud'
import {person,withSpec,THOMAS,LENA} from '../../chars'
import {kwI,vignette} from '../../t1/nb1kit'
import * as LS from '../../loc/longStreetNB'
import * as KI from '../../loc/studioKitchenNB'
import * as OF from '../../loc/officeNightNB'
import * as ZO from '../../../epMIL/loc/zoneMIL'
import * as BR from '../../../epMIL/loc/bridgeMIL'
import * as PK from '../../../epMIL/loc/parkMIL'
import * as SQ from '../../../epMIL/loc/nightSquareMIL'
const INK='#211424',F='Montserrat, sans-serif'
export const P3_LOCS=[PK.FLOOR,BR.WFLOOR,SQ.SVP,ZO.ZVP]   // keep the loc modules (registerLoc side effects) in the bundle
const E=(u)=>smooth(u)
const W=(s,a,n=1)=>T.w(s,a,n)
// people.ts man() kinds inherit the current fillStyle for shins → set a neutral trouser tone first (as epMIL P2)
const crowdP=(c,x,y,h,t,i,o:any={})=>{c.fillStyle='#3d3a4c';crowdP0(c,x,y,h,t,i,o)}
// ---------------------------------------------------------------- beats (final seconds)
const B={
 t0:91.3, karte:W('Karte',91), eine:W('Eine',94), faehrst:W('fährst',95.5), bruecke:W('Brücke',98), park:W('Park',99), wurstW:W('Wurst',100),
 e3:W('3',101), k1:W('1',102), k5:W('5',102.7), nacht:W('In',104), r5:W('5',105.5), bis:W('Bis',106.5), z200:W('200',108),
 ich:W('Ich',109.5), acht:W('Acht',110.8), hilf:W('Hilf',112), also:W('Also',114), weinst:W('weinst',116), sehr:W('Sehr',116.9),
 lacht:W('Lena',118), zum:W('Zum',119.5), p25:W('25',120.8), letzte:W('Letzte',122.5), auf:W('Auf',124.5), koch:W('Kochmeisterschaft',127),
 frei:W('Freitag',128.4), preis:W('Preis',130), anm:W('Anmeldung',132), schaust:W('schaust',134.6), u2152:W('21',135.9),
 tritt:W('trittst',138), buero:W('Das',140.2), u2159:W('21',141.7), tuer:W('Die',143.8), hand:W('Hand',145.4), stuermst:W('stürmst',146.5),
 will:W('Ich',147.6), lena:W('Lena',148.9), frau:W('Frau',149.7), sek:W('2',151.7), hebt:W('Dann',153), augen:W('Augenbrauen',154),
 dieL:W('Die',155.2), hat:W('hat',156.2), na:W('Na',158.4), t1:160.7}
// ---------------------------------------------------------------- small drawing helpers
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const L=(c,col,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
const TX=(c,s,x,y,n,f,k:any=INK,font='900 ',mw?:number)=>{c.save();c.font=font+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.18;c.strokeStyle=k;c.strokeText(s,x,y,mw)}c.fillStyle=f;c.fillText(s,x,y,mw);c.restore()}
// ---------------------------------------------------------------- props (episode part only)
// Felix's KIDS' bike: small wheels, pink frame, white basket with Wurst, bell, handlebar streamers. (x,y) ground under the crank,
// s 1 = for a 640-px rider (comically small). Draw the rider + Wurst FIRST, then the bike (frame/basket in front of legs and Wurst).
function kidsBike(c,x,y,s,t,o:any={}){const d=o.dir??1,spin=o.spin??t*12
 c.save();c.translate(x,y);c.scale(s*d,s);c.lineJoin='round';c.lineCap='round';const wr=64
 const wheel=(wx)=>{O(c,wx,-wr,wr,wr,'',13);c.save();c.translate(wx,-wr);c.rotate(spin);c.strokeStyle='#c8ced6';c.lineWidth=3;for(let k=0;k<6;k++){c.rotate(PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(wr-8,0);c.stroke()}c.restore()
  c.beginPath();c.arc(wx,-wr,wr,0,2*PI);c.lineWidth=14;c.strokeStyle='#26262e';c.stroke();c.lineWidth=4;c.strokeStyle=INK;c.stroke();O(c,wx,-wr,11,11,'#ffd34a',4)}
 // training-wheel stub + rear wheel
 L(c,INK,7,-150,-wr,-175,-14);O(c,-180,-14,16,16,'#ffffff',4);wheel(-150);wheel(150)
 // frame (pink with white)
 L(c,INK,20,-150,-wr,-20,-60,-70,-200,-150,-wr);L(c,INK,20,-20,-60,110,-210,-70,-200);L(c,INK,20,110,-210,150,-wr)
 L(c,'#ff6fa0',12,-150,-wr,-20,-60,-70,-200,-150,-wr);L(c,'#ff6fa0',12,-20,-60,110,-210,-70,-200);L(c,'#ff6fa0',12,110,-210,150,-wr)
 O(c,-40,-128,16,9,'#ffffff',0);O(c,60,-150,16,9,'#ffffff',0)
 L(c,INK,9,-78,-200,-84,-230);R(c,-128,-246,96,22,'#ffffff',5,10)                      // saddle (white)
 L(c,INK,9,110,-210,122,-300,84,-318);O(c,80,-318,12,10,'#ff6fa0',4)                    // stem + grip
 for(let k=0;k<3;k++)L(c,['#ffd34a','#5ad0ff','#ff6fa0'][k],5,80,-318,80-30-k*8+6*sin(t*20+k),-300+k*10)   // streamers
 O(c,128,-296,12,10,'#ffd34a',4)                                                       // bell
 c.save();c.translate(-20,-60);O(c,0,0,22,22,'#c8ced6',5);c.rotate(spin*.7);L(c,INK,7,0,0,0,38);L(c,INK,7,0,0,0,-38);R(c,-18,32,36,10,'#2a2a34',3,4);R(c,-18,-44,36,10,'#2a2a34',3,4);c.restore()
 // front basket (white wicker) — Wurst is drawn before so she looks out of it
 R(c,150,-330,170,104,'#fffaf0',7,12);for(let k=1;k<4;k++)L(c,'#d8cfc0',4,150+k*42,-326,150+k*42,-232);L(c,'#d8cfc0',4,154,-280,316,-280)
 O(c,235,-250,22,18,'#ff6fa0',4);c.restore()}
// rider: Thomas standing on the pedals of the kids' bike + Wurst in the basket. o {dir,face,pose,bob,wface,wpose,bag}
function rider(c,x,y,s,t,o:any={}){const d=o.dir??1,bob=o.bob??(4*sin(t*(o.fast?16:10)))
 shadow(c,x,y,250*s)
 if(o.bag){R(c,x-d*200*s-60*s,y-300*s+bob*s,120*s,95*s,'#c8914e',5*s,6*s)}
 person(c,x-30*s*d,y-70*s+bob*s,640*s,t,{pose:o.pose||'walk',face:o.face||'smile',flip:d<0},THOMAS.t3)
 if(o.wurst!==false){const wb=o.wpose==='bark'?Math.abs(sin(t*9))*6:0;wurst(c,x+235*s*d,y-226*s+bob*s*.5-wb*s,175*s,t,{pose:o.wpose||'idle',face:o.wface||'happy',flip:d<0})}
 kidsBike(c,x,y,s,t,{dir:d,spin:o.spin})}
// blue cartoon tear drops (NOT on the face): spawn just outside the eyes, arc outward, fall. (x,yEye) = face centre at eye level, h = body height
function tears(c,x,yE,h,t,amt=1){if(amt<=0)return;c.save();const N=Math.round(3+5*amt)
 for(const sd of [-1,1])for(let k=0;k<N;k++){const u=((t*1.7+k/N+(sd>0?.5/N:0))%1),px=x+sd*(h*.13+u*h*(.2+.25*amt)),py=yE-sin(u*PI*.6)*h*.08*amt+u*u*h*.5
  const r=h*(.016+.008*amt)*(1-u*.3);c.globalAlpha=Math.min(1,(1-u)*2.5)
  c.beginPath();c.moveTo(px,py-r*2);c.quadraticCurveTo(px+r*1.2,py-r*.2,px,py+r);c.quadraticCurveTo(px-r*1.2,py-r*.2,px,py-r*2);c.fillStyle=k%3?'#5ab8ff':'#8fd4ff';c.fill();c.lineWidth=Math.max(1.5,r*.3);c.strokeStyle='#1a4a8a';c.stroke()}
 c.restore()}
// pocket calculator (layer or screen coords): centre bottom (x,y), s scale, display value, press = which key glows
function calculator(c,x,y,s,val,press=-1,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);R(c,-110,-300,220,300,'#3a3e4a',7,22);R(c,-90,-276,180,74,'#b8d8a0',5,10)
 c.font='900 italic 54px "DSEG7 Classic", '+F;c.textAlign='right';c.textBaseline='middle';c.fillStyle='#1a2a14';c.fillText(val,78,-238,166)
 for(let r=0;r<4;r++)for(let k=0;k<4;k++){const i=r*4+k;R(c,-86+k*45,-186+r*44,38,36,i===press?'#ffd34a':k===3?'#ff8a5a':'#e8e4d8',4,8)}c.restore()}
// order ticket on a peg (layer coords): x,y = peg, s scale, n number, sw swing
function ticket(c,x,y,s,n,sw=0){c.save();c.translate(x,y);c.rotate(sw);c.scale(s,s);R(c,-46,4,92,150,'#fffaf0',5,4);R(c,-12,-14,24,30,'#c8873a',4,4)
 c.fillStyle='#e5302a';c.fillRect(-42,10,84,26);TX(c,'BESTELL.',0,23,15,'#fff',0);TX(c,'#'+n,0,66,34,INK,0);for(let k=0;k<3;k++)L(c,'#9a90a0',3,-32,96+k*16,32-(k%2)*18,96+k*16);c.restore()}
// big poster column (layer coords, base centre x,y, scale s): «KOCH-MEISTERSCHAFT · FREITAG 12 UHR · PREIS 100.000 € · ANMELDUNG BIS HEUTE 22 UHR»
// hl = highlighted line (0 header, 1 Freitag, 2 Preis, 3 Anmeldung, −1 none), pulse 0..1
function poster(c,x,y,s,t,hl=-1){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 const w=500,h=1000;const g=c.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,'#1f4a3e');g.addColorStop(.45,'#4a8a72');g.addColorStop(1,'#1a3e34')
 R(c,-w/2,-h,w,h,g,7);O(c,0,-h,w/2+22,28,'#1f4a3e',7);c.beginPath();c.moveTo(-w/2-10,-h-12);c.quadraticCurveTo(0,-h-150,w/2+10,-h-12);c.fillStyle='#2a5a4a';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke()
 R(c,-w/2-14,-80,w+28,80,'#1f4a3e',7)
 const px=-200,pw=400,py=-920,ph=780;R(c,px,py,pw,ph,'#fffaf0',7)
 const glow=(yy,hh,k)=>{if(k<=0)return;c.save();c.globalAlpha=.55*k;R(c,px+8,yy,pw-16,hh,'#ffe27a',0,10);c.restore()}
 const k=(i)=>hl===i?.6+.4*sin(t*8):0
 R(c,px+8,py+8,pw-16,190,'#c0262e',0);glow(py+8,190,k(0))
 TX(c,'KOCH-',0,py+70,64,'#ffd84a',INK,'900 italic ',380);TX(c,'MEISTERSCHAFT',0,py+142,50,'#ffd84a',INK,'900 italic ',380)
 glow(py+214,150,k(1));TX(c,'FREITAG',0,py+254,56,INK,0,'900 ',380);TX(c,'12 UHR',0,py+320,56,INK,0,'900 ',380)
 glow(py+384,170,k(2));TX(c,'PREIS',0,py+414,36,'#2f8a5a',0,'900 ',380);TX(c,'100.000 €',0,py+478,80,'#2f8a5a',INK,'900 italic ',384)
 glow(py+566,200,k(3));R(c,px+18,py+566,pw-36,200,'#c0262e',0,14);TX(c,'ANMELDUNG',0,py+606,44,'#fff',0,'900 ',360);TX(c,'BIS HEUTE',0,py+660,44,'#fff',0,'900 ',360);TX(c,'22 UHR',0,py+722,58,'#ffd84a',INK,'900 italic ',360)
 c.restore();light(c,x,y-560*s,360*s,'#ffcf7a',.22)}
// digital clock plate (screen coords), centre x,y, size n
function digi(c,x,y,n,str,col='#ff4a4a',a=1){if(a<=0)return;c.save();c.globalAlpha=a;c.font='900 '+n+'px '+F;const w=c.measureText(str).width+n*.7
 R(c,x-w/2,y-n*.75,w,n*1.5,'#120c18',8,n*.25);R(c,x-w/2+8,y-n*.75+8,w-16,n*1.5-16,'',3,n*.2);c.strokeStyle='#3a2a40';c.stroke()
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.shadowColor=col;c.shadowBlur=n*.25;c.fillText(str,x,y+n*.04);c.restore()}
// door close-up insert (screen space): camera inside the office at the door; the door leaf swings closed from the right,
// Thomas' hand (white shirt cuff) pushes into the gap. k = closing 0..1, hand 0..1 (in), stop = gap kept open by the hand
function doorInsert(c,t,k,hand){
 // office wall + jamb (left), dark corridor in the gap
 const g=c.createLinearGradient(0,0,0,1080);g.addColorStop(0,'#b8b4a6');g.addColorStop(.62,'#c4c0b0');g.addColorStop(.62,'#4a7a6a');g.addColorStop(1,'#3a6a5a');c.fillStyle=g;c.fillRect(0,0,1920,1080)
 R(c,560,-20,1400,1120,'#14142a',0);light(c,900,200,500,'#9ab0ff',.18)
 const ex=mix(1820,640,k)   // door edge x
 // the hand in the gap (behind the door edge, in front of the corridor)
 if(hand>0){const hx=mix(ex+60,ex-150,E(hand)),hy=560
  c.save();c.translate(hx,hy);c.rotate(-.06)
  R(c,-900,-70,820,170,'#f4f2ec',8,30);R(c,-110,-76,60,180,'#dcd8ce',7,12)              // white sleeve + cuff
  c.beginPath();c.moveTo(-60,-60);c.quadraticCurveTo(40,-90,120,-60);c.quadraticCurveTo(190,-40,200,10);c.quadraticCurveTo(200,60,150,80);c.quadraticCurveTo(60,110,-60,95);c.closePath();c.fillStyle='#eecaa6';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke()
  for(const yy of [-20,20,55])L(c,INK,5,150,yy,195,yy+6);c.restore()}
 R(c,500,-20,90,1120,'#e8e4d8',7);L(c,'#c8c4b8',4,560,-20,560,1100)   // jamb in front of the arm (he reaches in from outside)
 // door leaf (wood) from the edge to the right
 c.save();R(c,ex,-20,1920-ex+40,1120,'#8a6444',8);for(let k2=0;k2<6;k2++)L(c,'#7a5636',4,ex+60+k2*180,-20,ex+60+k2*180,1100)
 R(c,ex+120,180,260,300,'#9a7454',6,8);R(c,ex+120,600,260,300,'#9a7454',6,8);O(c,ex+80,560,26,26,'#e8c87a',6);L(c,INK,10,ex+80,560,ex+170,560);R(c,ex-6,-20,22,1120,'#6a4a30',5);c.restore()
 vignette(c,.6)}
// office door leaf on the far layer (inside v.far): open 0 (as painted) … 1 closed; shows Thomas bursting in when re-opened
function officeDoor(c,k){const D=OF.DOOR;if(k<=0)return;const w=D.w*k;R(c,D.x+D.w-w,D.y,w,D.h,'#8a6444',6);O(c,D.x+D.w-w+30,D.y+D.h*.55,10,10,'#e8c87a',3)}
// the registration clerk (from teaser_n3 clerk(): core 'mum', blue blouse, glasses, long trousers) — behind the desk, no shadow needed
function clerk(c,x,y,h,t,o){withSpec('mum',{shirt:'#2f4a78',shirtDark:'#243a60',hair:'#c9a060',glasses:true},()=>man(c,'mum',x,y,h,t,{...o,trousers:{c:'#2a3550',w:1.15,flare:.85}}))}
function thomas(c,x,y,h,t,o){shadow(c,x,y,h*.24);person(c,x,y,h,t,o,THOMAS.t3)}
function lena(c,x,y,h,t,o){shadow(c,x,y,h*.24);person(c,x,y,h,t,o,LENA.chef)}
// coin burst for the money pops (screen)
function coins(c,x,y,u,n=10){if(u<0||u>1)return;c.save();for(let k=0;k<n;k++){const a=-PI/2+(k-n/2)*.28,d=u*260*(.7+(k%3)*.2),cx=x+cos(a)*d,cy=y+sin(a)*d+u*u*300
  c.globalAlpha=1-u;c.save();c.translate(cx,cy);c.scale(Math.abs(cos(u*12+k)),1);O(c,0,0,22,22,'#ffcf3f',4);TX(c,'€',0,1,24,'#c08a10',0);c.restore()}c.restore()}
// corner clock insert (top-right, never top-left): minute string + label
function cornerClock(c,t,str,a=1){if(a<=0)return;c.save();c.globalAlpha=a;const x=1650,y=140,b=1+.05*sin(t*14);c.translate(x,y);c.scale(b,b);R(c,-230,-100,460,200,'rgba(255,250,240,.96)',8,30);TX(c,'BÜRO SCHLIESST 22:00',0,-62,26,'#c0262e',0,'900 ',420)
 c.restore();digi(c,x,y+26,92,str,'#ff4a4a',a)}
// ---------------------------------------------------------------- camera
function cam(c,kind,a,b,u,LK,mid,o:any={}){const k=(o.lin?clamp(u):E(clamp(u))),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),o.blur||0)
 if(o.far)v.far(()=>o.far(v));lookBg(c,LK);o.pre&&o.pre(v);v.mid(()=>mid(v));v.front();lookChars(c,LK);o.post&&o.post(v);return v}
const S:any[]=[]
const add=(t0,t1,draw,o:any={})=>S.push({t0,t1,...o,draw:(c,t,u)=>{(globalThis as any).__SHOT=[t0,t1];return draw(c,t,u)}})
const PTS=[[.15,.62],[.3,.38],[.72,.22],[.84,.5],[.62,.84],[.9,.83],[.25,.86],[.55,.3],[.38,.18]]
const STORNO=4
const DOTS=(t)=>t<B.karte+.9?0:t<B.eine?mix(0,3.2,clamp((t-B.karte-.9)/(B.eine-B.karte-.9))):mix(3.2,9,clamp((t-B.eine)/(B.faehrst-.15-B.eine)))
// passers-by in the zone
const WALKERS=[1,2,4,6,8,9,11,13,14,16]
function passer(c,x,y,h,t,i,flip){shadow(c,x,y,h*.22);crowdP(c,x,y,h,t,i,{flip,pose:'walk'})}
// ================================================================= 1 · CITY MAP
// 1a · map pops up over the blurred evening street, first dots light up
add(B.t0,B.eine-.1,(c,t,u)=>{view2(c,LS.longStreetKind('evening'),1.0,1300,860,10);lookBg(c,'evening');c.save();c.globalAlpha=.55;c.fillStyle='#07040c';c.fillRect(0,0,1920,1080);c.restore()
 const k=E(clamp((t-B.t0)/.5)),s=.9+.1*k+.03*u;c.save();c.globalAlpha=k;c.translate(1080,560);c.scale(s,s);c.translate(-1080,-560);LS.cityMap(c,600,130,960,860,t,PTS,DOTS(t),-1);c.restore()})
// 1b · closer on the map: garland of dots, one blinks red «STORNIERT»
add(B.eine-.1,B.faehrst-.1,(c,t,u)=>{view2(c,LS.longStreetKind('evening'),1.0,1300,860,10);lookBg(c,'evening');c.save();c.globalAlpha=.55;c.fillStyle='#07040c';c.fillRect(0,0,1920,1080);c.restore()
 const s=1.02+.1*E(u),blink=t>B.eine+.6;c.save();c.translate(1080,575);c.scale(s,s);c.translate(-1080,-560);LS.cityMap(c,600,130,960,860,t,PTS,DOTS(t),blink&&((t*4)%1<.7)?STORNO:-1);c.restore()})
// ================================================================= 2 · DELIVERY RIDE
// 2a · Fußgängerzone, wide: Thomas small on the pink kids' bike rides right → left, passers-by
add(B.faehrst-.1,B.bruecke-.3,(c,t,u)=>cam(c,'zoneMIL',[.9,1500,780],[.92,1150,790],u,'gold',(v)=>{
  ZO.fountainWater(c,t,1)
  passer(c,mix(300,900,u),1060,640*ZO.zoneS(1060),t,WALKERS[5],false);passer(c,mix(2200,1700,u),1040,640*ZO.zoneS(1040),t+.3,WALKERS[6],true)
  const y=1180,s=ZO.zoneS(y)*1.0;rider(c,mix(2250,520,u),y,s,t,{dir:-1,face:'happy'})
  passer(c,mix(2400,1500,u),1330,640*ZO.zoneS(1330),t+.6,WALKERS[1],true)},{lin:1}))
// 2b · over the bridge (wide): tiny rider on the sidewalk, left → right
add(B.bruecke-.3,B.park-.25,(c,t,u)=>cam(c,'bridgeWideMIL',[.9,1250,840],[.92,1350,830],u,'gold',()=>{
  rider(c,mix(500,1500,u),BR.WFLOOR,.39,t,{dir:1,face:'smile'})},{lin:1}))
// 2c · through the park (wide)
add(B.park-.25,B.wurstW-.05,(c,t,u)=>cam(c,'parkMIL',[.9,1250,830],[.92,1400,840],u,'gold',()=>{
  rider(c,mix(700,1500,u),1240,.55,t,{dir:1,face:'happy'})},{lin:1}))
// 2d · park, medium tracking: «Wurst im Korb» (she barks) → «3 €»
add(B.wurstW-.05,B.k1-.08,(c,t,u)=>{cam(c,'parkMIL',[1.45,1150,1050],[1.5,1350,1040],u,'gold',()=>{
  rider(c,mix(1060,1300,u),1400,.82,t,{dir:1,face:t<B.e3?'happy':'grin',wpose:t<B.e3?'bark':'idle',wface:t<B.e3?'bark':'happy'})},{lin:1})
 const tt=t-B.e3;coins(c,1450,520,tt/1.1);kwI(c,t,B.e3,B.k1+.05,'3 €',1450,330,190,'#fff37a','#ffb020')})
// 2e · Fußgängerzone at evening: rider passes the fountain → «1.000 €»
add(B.k1-.08,B.k5-.08,(c,t,u)=>{cam(c,'zoneMIL',[1.1,1300,880],[1.15,1200,880],u,'evening',()=>{ZO.fountainWater(c,t,1)
  rider(c,mix(1900,800,u),1250,ZO.zoneS(1250),t,{dir:-1,face:'grin',fast:1})},{lin:1,pre:(v)=>ZO.zoneLights(c,v,nightAmt('evening'),t)})
 coins(c,1100,560,(t-B.k1)/.8,14);kwI(c,t,B.k1,B.k5,'1.000 €',1100,330,200,'#eaffb0','#22b14c')})
// 2f · night street: rider + big «5.000 €» (hit)
add(B.k5-.08,B.nacht-.05,(c,t,u)=>{const v=view2(c,LS.longStreetKind('night'),1.0,1350,830);lookBg(c,'evening')
 v.mid(()=>{const uu=mix(.84,.95,u),d=LS.walkD(uu),[x,y]=LS.lsP(.35,d),s=.38*LS.FL/d/640*1.05;rider(c,x,y,s,t,{dir:-1,face:'laugh',fast:1});LS.lsOver(c,d,0,'night');LS.longStreetLights(c,'night',1)})
 v.front();lookChars(c,'evening')
 coins(c,620,560,(t-B.k5)/.9,18);kwI(c,t,B.k5,B.nacht+.1,'5.000 €',960,330,230,'#eaffb0','#22b14c')},{shake:[B.k5,14]})
// ================================================================= 3 · NIGHT KITCHEN
const KL='inside'
function kitchen(c,t,o:any={}){KI.stoveFlames(c,t,o.fl??1);KI.kitchenSteam(c,t,o.st??1)
 const [lx,ly]=KI.LENA_SPOT;if(o.lena!==false)lena(c,lx+(o.lx||0),ly,640*KI.kS(ly),t,o.lo||{pose:'idle',face:'neutral',flip:true})
 const [tx,ty]=KI.THOMAS_SPOT;thomas(c,tx,ty,640*KI.kS(ty),t,o.to||{pose:'idle',face:'neutral'});KI.islandFront(c,t,o.chop||0)
 if(o.calc)calculator(c,tx-210,KI.ISLAND.top-4,.42,o.calc,(Math.floor(t*6))%16,-.05)
 if(o.wurst!==false){const [wx0,wy]=KI.WURST_SPOT,wx=wx0+(o.wx||0),wh=180*KI.kS(wy);DOG()&&shadow(c,wx,wy,wh*.5);wurst(c,wx,wy,wh,t,o.wo||{pose:'idle',face:'sleepy'})}}
const tix=(t)=>clamp((t-B.acht)/.9)*8
function slips(c,t,n){const X0=1790,DX=78;for(let i=0;i<8;i++){const a=clamp(n-i);if(a<=0)continue;const b=1+.3*Math.exp(-a*6)*sin(a*20);c.save();c.translate(X0+i*DX,KI.SLIPS.y);c.scale(b,b);ticket(c,0,0,.8,i+1,.08*sin(t*3+i));c.restore()}}
// 3a · wide kitchen at night: Lena at the stove, Thomas types on the calculator
add(B.nacht-.05,B.r5-.12,(c,t,u)=>cam(c,'studioKitchenNB',[.95,1300,840],[1.08,1500,880],u,KL,()=>kitchen(c,t,{calc:'4.850',to:{pose:'idle',face:'think'},lo:{pose:'idle',face:'neutral',flip:true}}),{far:()=>{KI.kitchenLights(c,.6);slips(c,t,3)},post:()=>vignette(c,.45)}))
// 3b · calculator insert: 5.000
add(B.r5-.12,B.bis-.05,(c,t,u)=>{view2(c,'studioKitchenNB',1.6,1850,1000,14);c.save();c.globalAlpha=.35;c.fillStyle='#120c18';c.fillRect(0,0,1920,1080);c.restore()
 const s=2.1+.12*u;calculator(c,960,980+20*sin(t*2),s,t<B.r5+.05?'4.995':'5.000',1,-.04)
 kwI(c,t,B.r5+.05,B.bis,'5.000 €',1520,330,150,'#eaffb0','#22b14c');vignette(c,.6)})
// 3c · medium on Thomas: «Bis Freitag schaffen wir nie 200.000» — 5.000 vs 200.000
add(B.bis-.05,B.ich-.08,(c,t,u)=>{cam(c,'studioKitchenNB',[1.55,1700,960],[1.7,1720,940],u,KL,()=>kitchen(c,t,{calc:'5.000',lena:false,wurst:false,to:{pose:t<B.z200?'shrug':'idle',face:t<B.z200?'worried':'sad'}}),{far:()=>{KI.kitchenLights(c,.6);slips(c,t,3)},post:()=>vignette(c,.5)})
 kwI(c,t,B.bis+.2,B.ich,'5.000 €',430,470,100,'#eaffb0','#22b14c');kwI(c,t,B.z200,B.ich,'200.000 €',450,660,118,'#ffb0a0','#ff3b3b')},{shake:[B.z200,8]})
// 3d · Lena close-up, shouting (flames flare)
add(B.ich-.08,B.acht-.12,(c,t,u)=>cam(c,'studioKitchenNB',[1.9,1010,880],[2.05,1010,870],u,KL,()=>kitchen(c,t,{fl:1.3,lo:{pose:'panic',face:t<B.ich+.5?'annoyed':'aah',flip:false},wurst:false}),{far:()=>KI.kitchenLights(c,.7),post:()=>vignette(c,.4)}),{shake:[B.ich,7]})
// 3e · the order slips: 8 tickets pop in one after another «8 BESTELLUNGEN»
add(B.acht-.12,B.hilf-.1,(c,t,u)=>{cam(c,'studioKitchenNB',[1.6,1950,700],[1.6,1975,690],u,KL,()=>kitchen(c,t,{lena:false,wurst:false}),{far:()=>{KI.kitchenLights(c,.7);slips(c,t,tix(t))},post:()=>vignette(c,.4)})
 kwI(c,t,B.acht+.1,B.hilf,'8 BESTELLUNGEN',520,600,92,'#ffffff','#ffd34a')})
// 3f · wide chaos: Lena points at Thomas «Hilf mir wenigstens ein bisschen!», Wurst runs around
add(B.hilf-.1,B.also-.1,(c,t,u)=>cam(c,'studioKitchenNB',[1.0,1350,860],[1.08,1400,880],u,KL,()=>kitchen(c,t,{fl:1.2,st:1.4,lo:{pose:'point',face:'annoyed',flip:false},to:{pose:'idle',face:'surprised'},
  wx:mix(-150,220,(sin(t*2.2)+1)/2),wo:{pose:'run',face:'surprised',flip:cos(t*2.2)<0}}),{far:()=>{KI.kitchenLights(c,.7);slips(c,t,8)},post:()=>vignette(c,.4)}))
// ================================================================= 4 · ONIONS + TEARS + FIRST LAUGH
const eyeY=(ty,h)=>ty-h*.77
// 4a · medium: he chops onions
add(B.also-.1,B.weinst-.1,(c,t,u)=>{const [tx,ty]=KI.THOMAS_SPOT,h=640*KI.kS(ty)
 cam(c,'studioKitchenNB',[1.5,1880,1000],[1.6,1880,980],u,KL,()=>{kitchen(c,t,{lena:false,chop:t*1.3,to:{pose:'idle',face:'worried'},wurst:false});tears(c,tx,eyeY(ty,h),h,t,clamp((t-B.also-1)/.6)*.3)},{far:()=>{KI.kitchenLights(c,.6);slips(c,t,8)},post:()=>vignette(c,.4)})})
// 4b · close-up: crying A LOT (blue drops fly off both sides) — «Und weinst. Sehr viel.»
add(B.weinst-.1,B.lacht-.05,(c,t,u)=>{const [tx,ty]=KI.THOMAS_SPOT,h=640*KI.kS(ty)
 cam(c,'studioKitchenNB',[2.2,1890,900],[2.4,1890,890],u,KL,()=>{kitchen(c,t,{lena:false,chop:t*1.6,to:{pose:'idle',face:'sad'},wurst:false});tears(c,tx,eyeY(ty,h),h,t,t<B.sehr?.6:1.2)},{far:()=>KI.kitchenLights(c,.6),post:()=>vignette(c,.35)})})
// 4c · two-shot: Lena laughs for the first time; he still cries
add(B.lacht-.05,B.p25-.05,(c,t,u)=>{const [tx,ty]=KI.THOMAS_SPOT,h=640*KI.kS(ty)
 cam(c,'studioKitchenNB',[1.12,1450,900],[1.22,1450,910],u,KL,()=>{kitchen(c,t,{chop:t*1.2,lx:120,lo:{pose:t<B.lacht+.25?'idle':'wave',face:t<B.lacht+.2?'surprised':'laugh',flip:false},to:{pose:'idle',face:t<B.zum?'sad':'smile'},wo:{pose:'idle',face:'happy'}});tears(c,tx,eyeY(ty,h),h,t,t<B.zum?.7:.25)},{far:()=>KI.kitchenLights(c,.8),post:()=>vignette(c,.35)})})
// 4d · «25 Prozent» hit: wider, warm light swell
add(B.p25-.05,B.letzte-.05,(c,t,u)=>{cam(c,'studioKitchenNB',[1.0,1350,870],[.95,1300,850],u,KL,()=>{kitchen(c,t,{chop:0,lx:120,lo:{pose:'idle',face:'laugh',flip:false},to:{pose:'idle',face:'happy'},wo:{pose:'bark',face:'happy'}})},{far:()=>KI.kitchenLights(c,1),post:()=>vignette(c,.3)})
 kwI(c,t,B.p25,B.letzte,'VERTRAUEN 25 %',1150,300,130,'#eaffb0','#7cf03a')},{shake:[B.p25,8]})
// ================================================================= 5 · LAST DELIVERY · POSTER
// 5a · night street, tiny rider far away (with the delivery bag)
add(B.letzte-.05,B.auf-.05,(c,t,u)=>{const v=view2(c,LS.longStreetKind('night'),.92,1300,860);lookBg(c,'evening')
 v.mid(()=>{const uu=mix(.7,.86,u),d=LS.walkD(uu),[x,y]=LS.lsP(.35,d),s=.38*LS.FL/d/640*1.05;rider(c,x,y,s,t,{dir:1,face:'neutral',bag:1});LS.lsOver(c,d,0,'night');LS.longStreetLights(c,'night',1)})
 v.front();lookChars(c,'evening')})
const SQL='inside',COL={x:1480,y:1240},sqLights=()=>{for(const [x,y] of SQ.LAMPS)light(c0,x,y+40,300,'#ffcf7a',.35)}
let c0:any=null
// 5b · night square wide: he arrives at the poster column and stops
add(B.auf-.05,B.koch-.1,(c,t,u)=>{c0=c;const k=E(clamp((t-B.auf)/1.6))
 cam(c,'nightSquareMIL',[.95,1250,860],[1.15,1420,850],u,SQL,()=>{sqLights();SQ.sqClockHands(c,21,52,(t*6)%60)
  poster(c,COL.x,COL.y,SQ.sqS(COL.y),t);const y=1330,s=SQ.sqS(y)
  if(k<1)rider(c,mix(300,1000,k),y,s,t,{dir:1,face:'neutral',bag:1,pose:'walk'})
  else{DOG()&&shadow(c,1000,y,250*s);wurst(c,1000-235*s,y-226*s,175*s,t,{face:'curious',flip:true});kidsBike(c,1000,y,s,t,{spin:0,dir:-1});thomas(c,1220,y+10,640*SQ.sqS(y+10),t,{pose:'idle',face:'curious'})}})})
// 5c · poster close, header + «Freitag 12 Uhr»
add(B.koch-.1,B.preis-.1,(c,t,u)=>{c0=c;cam(c,'nightSquareMIL',[2.0,1480,560],[2.05,1480,580],u,SQL,()=>{sqLights();poster(c,COL.x,COL.y,SQ.sqS(COL.y),t,t<B.frei?0:1)})})
// 5d · price «100.000 €» (hit)
add(B.preis-.1,B.anm-.1,(c,t,u)=>{c0=c;cam(c,'nightSquareMIL',[2.2,1480,730],[2.3,1480,735],u,SQL,()=>{sqLights();poster(c,COL.x,COL.y,SQ.sqS(COL.y),t,2)})
 coins(c,1560,520,(t-B.preis-.3)/1.1,12)},{shake:[B.preis+.25,8]})
// 5e · «Anmeldung bis heute 22 Uhr» (red block pulses)
add(B.anm-.1,B.schaust-.1,(c,t,u)=>{c0=c;cam(c,'nightSquareMIL',[2.3,1480,930],[2.2,1460,920],u,SQL,()=>{sqLights();poster(c,COL.x,COL.y,SQ.sqS(COL.y),t,3)})})
// 5f · medium: he looks up at the public clock
add(B.schaust-.1,B.u2152-.1,(c,t,u)=>{c0=c;cam(c,'nightSquareMIL',[1.35,1450,900],[1.4,1520,860],u,SQL,()=>{sqLights();SQ.sqClockHands(c,21,52,(t*6)%60)
  poster(c,COL.x,COL.y,SQ.sqS(COL.y),t);const y=1330,s=SQ.sqS(y);DOG()&&shadow(c,1000,y,250*s);wurst(c,1000-235*s,y-226*s,175*s,t,{face:'curious',flip:true});kidsBike(c,1000,y,s,t,{spin:0,dir:-1})
  thomas(c,1220,y+10,640*SQ.sqS(y+10),t,{pose:'point',face:t<B.schaust+.5?'curious':'surprised'})})})
// 5g · clock close: 21:52
add(B.u2152-.1,B.tritt-.08,(c,t,u)=>{c0=c;cam(c,'nightSquareMIL',[2.3,SQ.CLOCK.x-60,560],[2.5,SQ.CLOCK.x-60,540],u,SQL,()=>{sqLights();SQ.sqClockHands(c,21,52,(t*6)%60)})
 kwI(c,t,B.u2152,B.tritt,'21:52',700,560,240,'#ffd84a','#ff9a00')},{shake:[B.u2152,6]})
// ================================================================= 6 · RACE + OFFICE
const minute=(t)=>t<B.tritt?52:Math.min(59,52+Math.floor((t-B.tritt)/(B.u2159-B.tritt)*7.999))
// 6a · race through the night zone: pedalling like never before, speed lines, corner clock 21:52 → 21:59
add(B.tritt-.08,B.buero-.1,(c,t,u)=>{cam(c,'zoneMIL',[1.05,1700,860],[1.1,900,880],u,'night',()=>{
  const y=1300,s=ZO.zoneS(y),x=mix(2300,500,u);rider(c,x,y,s,t,{dir:-1,face:'scared',pose:'run',fast:1,spin:t*30})
  speed(c,x+260*s,y-480*s,-520,5,.8)},{lin:1,pre:(v)=>ZO.zoneLights(c,v,1,t)})
 cornerClock(c,t,'21:'+minute(t))})
// 6b · the office is closing: shutters come down, the clerk packs up
add(B.buero-.1,B.u2159-.1,(c,t,u)=>{cam(c,'officeNightNB',[.95,1300,820],[1.05,1250,830],u,'inside',()=>{const [cx,cy]=OF.CLERK;clerk(c,cx,cy,640*OF.oS(cy),t,{pose:'idle',face:'neutral'});OF.deskFront(c,t,mix(.05,.35,u))},
  {far:()=>{OF.officeClock(c,21,58,(t*10)%60);OF.officeShutter(c,mix(.2,.8,u));officeDoor(c,mix(0,.35,u))}})
 cornerClock(c,t,'21:'+minute(t))})
// 6c · office wall clock close: 21:59 (seconds ticking)
add(B.u2159-.1,B.tuer-.1,(c,t,u)=>{cam(c,'officeNightNB',[2.4,1518,-50],[2.55,1518,-40],u,'inside',()=>{},{far:()=>OF.officeClock(c,21,59,30+(t-B.u2159)*8)})
 kwI(c,t,B.u2159,B.tuer,'21:59',960,880,200,'#ffb0a0','#ff3b3b')},{shake:[B.u2159,6]})
// 6d · door insert: it closes … the hand in the gap at 21:59:58 (big clock)
add(B.tuer-.1,B.stuermst-.1,(c,t,u)=>{const kc=E(clamp((t-B.tuer)/(B.hand+.15-B.tuer))),hand=clamp((t-B.hand+.25)/.3),k=hand>0?Math.min(kc,mix(kc,.78,E(hand))):kc
 const bump=hand>=1?.03*Math.exp(-(t-B.hand-.05)*8)*sin((t-B.hand)*40):0
 doorInsert(c,t,Math.min(.82,k)-bump,hand);const sec=Math.min(58,55+Math.floor((t-B.tuer)/(B.hand-B.tuer)*3.2))
 digi(c,1180,170,120,'21:59:'+sec,'#ff4a4a',1);if(t>B.hand)kwI(c,t,B.hand+.05,B.stuermst,'GERADE NOCH!',1150,900,110,'#ffffff','#ffd34a')},{shake:[B.hand,12]})
// 6e · he storms in: door bursts open, runs to the desk «Ich will meine Frau anmelden. Lena!»
add(B.stuermst-.1,B.frau-.1,(c,t,u)=>{const k=E(clamp((t-B.stuermst)/1.0))
 cam(c,'officeNightNB',[.95,1350,860],[1.1,1380,915],u,'inside',()=>{const [cx,cy]=OF.CLERK;clerk(c,cx,cy,640*OF.oS(cy),t,{pose:'idle',face:t<B.stuermst+.4?'neutral':'surprised'});OF.deskFront(c,t,.35)
  const x=mix(OF.DOOR_IN[0],OF.FRONT[0],k),y=mix(OF.DOOR_IN[1],OF.FRONT[1],k),h=640*OF.oS(y)
  thomas(c,x,y,h,t,{pose:k<.95?'run':t<B.lena?'point':'wave',face:k<.95?'scared':'talk',flip:true})},{far:()=>{OF.officeClock(c,21,59,58);OF.officeShutter(c,.8);officeDoor(c,1-E(clamp((t-B.stuermst+.1)/.25)))}})
 kwI(c,t,B.lena,B.frau-.1,'LENA!',1500,300,150,'#ffffff','#ff8aa8')},{shake:[B.stuermst,8]})
// 6f · the clerk looks at the clock (camera tilts from her up to the clock)
add(B.frau-.1,B.sek-.1,(c,t,u)=>{cam(c,'officeNightNB',[1.6,1250,960],[1.7,1350,820],u,'inside',()=>{const [cx,cy]=OF.CLERK;clerk(c,cx,cy,640*OF.oS(cy),t,{pose:'point',face:'curious',flip:false});OF.deskFront(c,t,.35)},{far:()=>{OF.officeClock(c,21,59,58);OF.officeShutter(c,.8)}})})
// 6g · clock close: «2 SEKUNDEN VOR 10»
add(B.sek-.1,B.hebt-.05,(c,t,u)=>{cam(c,'officeNightNB',[2.4,1518,-50],[2.5,1518,-40],u,'inside',()=>{},{far:()=>OF.officeClock(c,21,59,58)})
 digi(c,1560,700,80,'21:59:58','#ff4a4a',1);kwI(c,t,B.sek,B.hebt,'2 SEKUNDEN VOR 10',900,930,100,'#ffffff','#ffd34a')})
// 6h · close-up: she raises her eyebrows (surprised)
add(B.hebt-.05,B.dieL-.1,(c,t,u)=>{cam(c,'officeNightNB',[2.0,1180,870],[2.2,1180,860],u,'inside',()=>{const [cx,cy]=OF.CLERK;clerk(c,cx,cy,640*OF.oS(cy),t,{pose:'idle',face:t<B.augen?'neutral':'surprised'});OF.deskFront(c,t,.35)},{far:()=>OF.officeShutter(c,.8)})})
// 6i · two-shot over the desk: «Die Lena? Die hat seit 5 Jahren nicht mehr gekocht.»
add(B.dieL-.1,B.na-.1,(c,t,u)=>{cam(c,'officeNightNB',[1.25,1330,975],[1.3,1360,975],u,'inside',()=>{const [cx,cy]=OF.CLERK;clerk(c,cx,cy,640*OF.oS(cy),t,{pose:t<B.hat?'idle':'shrug',face:t<B.hat?'curious':'talk'});OF.deskFront(c,t,.35)
  const [fx,fy]=OF.FRONT;thomas(c,fx,fy,640*OF.oS(fy),t,{pose:'idle',face:t<B.hat?'smile':'worried',flip:true})},{far:()=>{OF.officeClock(c,22,0,(t*2)%60);OF.officeShutter(c,.8)}})
 kwI(c,t,B.hat+.3,B.na,'5 JAHRE',1450,260,110,'#ffffff','#ffd34a')})
// 6j · push-in on her: «Na, da bin ich gespannt.» (sly)
add(B.na-.1,B.t1,(c,t,u)=>{cam(c,'officeNightNB',[1.45,1300,960],[1.75,1250,900],u,'inside',()=>{const [cx,cy]=OF.CLERK;clerk(c,cx,cy,640*OF.oS(cy),t,{pose:'idle',face:'sly'});OF.deskFront(c,t,.35)
  const [fx,fy]=OF.FRONT;thomas(c,fx,fy,640*OF.oS(fy),t,{pose:'idle',face:'worried',flip:true})},{far:()=>{OF.officeClock(c,22,0,(t*2)%60);OF.officeShutter(c,.8)}})})
// ================================================================= paint
export const part={t0:B.t0,t1:B.t1,draw(c,t){let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],u=clamp((t-s.t0)/(s.t1-s.t0))
 c.fillStyle='#0c0814';c.fillRect(0,0,1920,1080);c.save()
 if(s.shake){const [ht,a]=s.shake,dt=t-ht;if(dt>0&&dt<.5){const [sx,sy]=shake(t,a*(1-dt/.5));c.translate(sx,sy);const z=1+.02*(1-dt/.5);c.translate(960,540);c.scale(z,z);c.translate(-960,-540)}}
 s.draw(c,t,u);c.restore()
 // soft white flash on each cut (2 frames)
 if(i>0&&t-s.t0<.07){c.save();c.globalAlpha=.25*(1-(t-s.t0)/.07);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}}
export const SHOTS_P3=S.map(s=>[s.t0,s.t1])
