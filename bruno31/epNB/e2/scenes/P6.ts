// epNB/e2 · P6 (242.6 → 315.9 s): Frau Meyer phones Lena (split screen: neighbourFlatNB | grandmaFlatNB) «Lena, komm zurück…»
// → Lena «Da ist bestimmt ein Haken.» → late at night in the Oma's armchair she presses «ENTSPERREN» → 30 messages pour in (pops):
// fridge photo, «Liebling…», «Heute 14 Pakete», «Küche gestrichen», 100 € ×3, «Ich vermisse dich» → the last one is a PHOTO
// (retention idea 10): Wurst asleep in the cardboard box of the new fridge, drawn big → close-up: she cries and smiles → «30 %»
// → two days later the flat door opens (doorNB): Lena with her suitcase → clean kitchen (flatNB_kitchen clean), new fridge in the
// corner, Thomas cooking, sober → «Du trinkst nicht mehr?» / thought «Ich hab noch nie getrunken.» / «Ich bin ein neuer Mensch.» → «40 %»
// → Wurst jumps out of the fridge box, runs and jumps up at Lena → first dinner together at the table (warm light, steam).
// HUD (VERTRAUEN/KONTO) is drawn by the lead: top-left kept free. Times follow the VO via T.w.
import {DOG} from '../../doggate'
import {wurst} from '../../../core/actors'
import {shadow} from '../../../core/style'
import {T} from '../T'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from '../../../epMIL/kit'
import {lookBg,lookChars} from '../../../epMIL/look'
import {shake} from '../../../epMIL/hud'
import {person,THOMAS,LENA} from '../../chars'
import {MEYER,BECKER,OMA,castP} from '../../cast'
import {kwI,suitcase,pan,steam,vignette,tint} from '../../t1/nb1kit'
import {kwPill,sparkle} from '../../t2/props_n2'
import * as NF from '../../loc/neighbourFlatNB'
import * as GM from '../../loc/grandmaFlatNB'
import * as DO from '../../loc/doorNB'
import * as KI from '../../loc/flatNB_kitchen'
const INK='#211424',F='Montserrat, sans-serif'
const E=(u)=>smooth(clamp(u))
const W=(s,a,n=1)=>T.w(s,a,n)
const TH=THOMAS.t2,LE=LENA.home
// ---------------------------------------------------------------- beats (final seconds)
const B={
 t0:242.6, ruft:W('ruft',243), an:W('an',244.6), lena:W('Lena',245.2), arbeitet:W('arbeitet',246.9), jeden:W('jeden',247.4), hat:W('hat',249.5),
 haken:W('da',251.4), hakenE:T.we('Haken',252), anders:W('Er',253.7), spaet:W('Aber',255.6), ent:W('Entsperren',258), kommen:W('Und',259.2),
 n30:W('30',261), foto:W('Ein',262.2), lieb:W('Liebling',263.8), pak:W('Heute',266.3), kue:W('Ich',268.1), e1:W('100',269.9), e2:W('100',271.6), e3:W('100',272.7),
 verm:W('Ich',274), letzte:W('Und',275.4), foto2:W('Foto',277), wurstW:W('Wurst',278), schl:W('Schlafend',278.9), karton:W('Karton',279.8),
 weint:W('Sie',281.3), laech:W('lächelt',283), p30:W('30',285), zwei:W('Zwei',286.4), auf:W('auf',288.3), koffer:W('Lena',289.1),
 sauber:W('Alles',291), kuehl:W('Kühlschrank',292.3), herd:W('Und',293.8), nuech:W('Nüchtern',296), trinkst:W('Du',297.3), seit:W('Seit',299),
 denkst:W('Du',300.3), aber:W('Aber',303), mensch:W('Ich',305.4), p40:W('40',307.6), rennt:W('Wurst',308.9), erst:W('Und',311.3), tisch:W('Am',314.4),
 t1:315.9}
// ---------------------------------------------------------------- small drawing helpers
const R=(c,x,y,w,h,f,l=6,d=0)=>{c.beginPath();if(d)c.roundRect(x,y,w,h,d);else c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const O=(c,x,y,a,b,f,l=6)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.stroke()}}
const L=(c,col,w,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
const PG=(c,f,l,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=INK;c.lineJoin='round';c.stroke()}}
const TX=(c,s,x,y,n,f,k:any=INK,font='900 ',al='center')=>{c.save();c.font=font+n+'px '+F;c.textAlign=al as any;c.textBaseline='middle';c.lineJoin='round';if(k){c.lineWidth=n*.18;c.strokeStyle=k;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y);c.restore()}
const sflash=(c,u,a)=>{if(u<0||u>1)return;c.save();c.globalAlpha=a*(u<.15?u/.15:1-(u-.15)/.85);c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}
const NIGHT=(c,a=.3)=>tint(c,'#5a64a0',a)
const pop=(t,t0,d=.25)=>{const a=clamp((t-t0)/d);return a<=0?0:E(a)*(1+.22*sin(a*PI))}
// word wrap (font must be set)
function wrap(c,s,maxW){const out:string[]=[];let line='';for(const w of s.split(' ')){const tt=line?line+' '+w:w;if(c.measureText(tt).width>maxW&&line){out.push(line);line=w}else line=tt}if(line)out.push(line);return out}
// camera with the loc limits enforced (fx ∈ [1000/Z, 2600−1000/Z], fy ∈ [562/Z, 1500−562/Z])
function V(c,kind,Z,fx,fy,blur=0){fx=Math.max(1000/Z,Math.min(2600-1000/Z,fx));fy=Math.max(562/Z,Math.min(1500-562/Z,fy));return view2(c,kind,Z,fx,fy,blur)}
const K3=(a,b,u)=>[mix(a[0],b[0],E(u)),mix(a[1],b[1],E(u)),mix(a[2],b[2],E(u))]
// split screen half (side 0 left / 1 right): the view is centred at x 480 of the half
function half(c,side,fn){c.save();c.beginPath();c.rect(side?960:0,0,960,1080);c.clip();c.translate(side?480:-480,0);fn();c.restore()}
// talking face toggle while a line is spoken
const talk=(t,a,b,base='neutral')=>t>a&&t<b&&1?'talk':base
// ---------------------------------------------------------------- props
// new fridge (bottom centre x,y; s 1 ≈ 520 px tall) — shiny, with a little red bow at the top
function fridge(c,x,y,s,bow=0){c.save();c.translate(x,y);c.scale(s,s);O(c,0,4,170,18,'#00000033',0)
 R(c,-140,-520,280,520,'#f4f6f8',8,26);L(c,INK,6,-140,-330,140,-330);R(c,100,-480,16,110,'#9aa3ad',4,8);R(c,100,-290,16,140,'#9aa3ad',4,8)
 c.save();c.globalAlpha=.55;L(c,'#ffffff',14,-110,-490,-110,-360);L(c,'#ffffff',14,-110,-300,-110,-60);c.restore();R(c,-60,-450,90,40,'#bfe6f6',4,6)
 if(bow>0){c.save();c.translate(0,-520);c.scale(bow,bow);PG(c,'#e5302a',5,0,0,-60,-34,-60,26);PG(c,'#e5302a',5,0,0,60,-34,60,26);O(c,0,0,16,16,'#ff5a4a',5);c.restore()}
 c.restore()}
// cardboard box of the fridge, open at the top; inner(c) is drawn inside (clipped at the rim); s 1 = 340×190 px
function fbox(c,x,y,s,inner?:(c)=>void){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 O(c,0,6,200,22,'rgba(30,10,20,.3)',0)
 PG(c,'#b07a42',6,-170,-190,170,-190,150,-236,-150,-236)                     // back flap
 PG(c,'#8a5a2e',5,-150,-196,150,-196,170,-190,-170,-190)
 if(inner){c.save();c.beginPath();c.rect(-400,-900,800,900-170);c.clip();inner(c);c.restore()}
 PG(c,'#c99258',6,-170,-170,-230,-120,-200,-110,-170,-150)                  // side flaps
 PG(c,'#c99258',6,170,-170,230,-120,200,-110,170,-150)
 R(c,-170,-176,340,176,'#d39c5e',6,4)                                        // front
 L(c,'#b98446',4,-170,-150,170,-150);R(c,-30,-176,60,30,'#e8c48a',0)        // tape
 // print: fridge pictogram + KÜHLSCHRANK
 R(c,-150,-128,46,80,'#ffffff00',4,6);L(c,INK,4,-150,-100,-104,-100);L(c,INK,4,-112,-120,-112,-108)
 TX(c,'KÜHLSCHRANK',22,-90,30,INK,0);L(c,INK,4,-90,-58,140,-58);TX(c,'↑ OBEN',22,-34,20,INK,0,'800 ')
 c.restore()}
// sleeping Wurst for the box (lying low: only the upper body shows over the rim) + Zzz
function sleepyWurst(c,x,y,h,t){wurst(c,x,y+h*.28+3*sin(t*2.2),h,t*.25,{face:'sleepy'})}
function zzz(c,x,y,s,t,a=1){if(a<=0)return;for(let k=0;k<3;k++){const u=((t*.45+k/3)%1);c.save();c.globalAlpha=a*sin(u*PI);TX(c,'Z',x+u*60*s+k*8*s,y-u*130*s,(28+k*10)*s,'#ffffff',INK);c.restore()}}
// plate with food (pasta + eggs), steam over it
function plate(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 O(c,0,6,82,20,'rgba(30,10,20,.28)',0);O(c,0,0,78,22,'#ffffff',5);O(c,0,-2,58,15,'#f4f0ea',3)
 for(let k=0;k<9;k++){c.beginPath();c.moveTo(-44+k*10,-4+4*sin(k*.7));c.bezierCurveTo(-30+k*9,-20,-10+k*7,8,10+k*4,-10+3*cos(k*.7));c.lineWidth=8;c.strokeStyle='#c99a2a';c.stroke();c.lineWidth=5;c.strokeStyle='#f6d36a';c.stroke()}
 for(const dx of [-22,22]){O(c,dx,-12,18,8,'#fff8e6',3);O(c,dx,-13,6,4,'#ffb020',0)}
 c.restore()}
function waterGlass(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);PG(c,'#d8f0ffaa',5,-24,-80,24,-80,18,0,-18,0);R(c,-20,-50,40,46,'#9fd8ff88',0);L(c,'#ffffff',4,-12,-70,-10,-12);c.restore()}
// kitchen table front (redrawn over people "sitting" behind it) — same geometry as flatNB_kitchen (clean state)
function tableFront(c){const TB=KI.TABLE
 PG(c,'#f6f2ea',6,TB.x0+40,TB.top,TB.x1-40,TB.top,TB.x1,TB.top+40,TB.x0,TB.top+40)
 c.save();c.beginPath();c.moveTo(TB.x0+40,TB.top);c.lineTo(TB.x1-40,TB.top);c.lineTo(TB.x1,TB.top+40);c.lineTo(TB.x0,TB.top+40);c.closePath();c.clip();for(let x=TB.x0-40;x<TB.x1+40;x+=40)R(c,x,TB.top,20,60,'#e5302a66',0);c.restore()
 R(c,TB.x0,TB.top+40,TB.x1-TB.x0,50,'#f6f2ea',5);for(let x=TB.x0;x<TB.x1;x+=40)R(c,x,TB.top+40,20,50,'#e5302a66',0)
 for(const x of [TB.x0+30,TB.x1-30])L(c,'#5a361e',10,x,TB.top+90,x,TB.top+170)}
const SEAT_Y=1290,SEAT_H=560*KI.ksS(1130)
function atTable(c,x,t,o,Lk){c.save();c.beginPath();c.rect(x-600,0,1200,KI.TABLE.top+8);c.clip();person(c,x,SEAT_Y,SEAT_H,t,o,Lk);c.restore()}
// speech / thought bubbles (screen space); tail points to (tx,ty)
function bubble(c,s,x,y,n,a,tx,ty,thought=false,col='#ffffff'){if(a<=0)return;c.save();c.globalAlpha=Math.min(1,a);const sc=.7+.3*E(a);c.translate(x,y);c.scale(sc,sc)
 c.font='900 '+n+'px '+F;const ls=wrap(c,s,n*11),w=Math.max(...ls.map(l=>c.measureText(l).width))+n*1.4,h=ls.length*n*1.2+n*.9
 const lx=(tx-x)/sc,ly=(ty-y)/sc
 if(thought){for(const [k,r] of [[.35,n*.32],[.6,n*.22],[.82,n*.14]])O(c,lx*k+(1-k)*0,ly*k+(1-k)*h*.45,r,r,col,4)
  for(let i=0;i<10;i++){const an=i/10*2*PI;O(c,cos(an)*w*.5,sin(an)*h*.5,n*.9,n*.8,col,6)}O(c,0,0,w*.5,h*.5,col,0)}
 else{PG(c,col,6,-n*.5,h*.4,n*.5,h*.4,lx,ly);R(c,-w/2,-h/2,w,h,col,6,n*.6);c.fillStyle=col;c.fillRect(-n*.4,h*.3,n*.8,h*.2)}
 ls.forEach((l,i)=>TX(c,l,0,(i-(ls.length-1)/2)*n*1.2+2,n,INK,0,thought?'800 italic ':'900 '));c.restore()}
// tears: drops sliding down at the cheek edge and falling (x,y = head centre in mid coords, r = head radius)
function tears(c,x,y,r,t,a=1){if(a<=0)return;c.save();c.globalAlpha=a;for(const sd of [-1,1])for(let k=0;k<2;k++){const u=((t*.7+k*.5+(sd>0?.25:0))%1),px=x+sd*r*(1.0+u*.06),py=y-r*.15+r*u*1.3
 c.beginPath();c.moveTo(px,py-r*.24);c.quadraticCurveTo(px+r*.13,py,px,py+r*.1);c.quadraticCurveTo(px-r*.13,py,px,py-r*.24);c.fillStyle='#7fd0ff';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke()}c.restore()}
// ---------------------------------------------------------------- the phone + chat
const FILL=['Hallo Lena','Tag 1','Paket ✓','Ich arbeite jetzt','Tag 2','Gute Nacht','❤','Tag 3','Wurst geht es gut','Paket ✓','Tag 4','Ich koche jetzt','❤','Tag 5','Paket ✓','Hallo?','Tag 6','Paket ✓','Ich hab geputzt','Tag 7','❤']
const MS:any[]=[...FILL.map((s,i)=>({t:B.kommen+.25+i*(B.n30-B.kommen-.25)/FILL.length,s,k:'f'})),
 {t:B.foto,k:'pfridge'},{t:B.lieb,s:'Liebling, ich hab einen neuen Kühlschrank gekauft.'},{t:B.pak,s:'Heute 14 Pakete.'},{t:B.kue,s:'Ich hab die Küche gestrichen.'},
 {t:B.e1,s:'Hier sind 100 € für dich.',k:'m'},{t:B.e2,s:'Hier sind 100 €.',k:'m'},{t:B.e3,s:'100 €.',k:'m'},{t:B.verm,s:'Ich vermisse dich. ❤'},{t:B.foto2-.1,k:'pwurst'}]
const PW=440,PH=880   // phone body
function note(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);R(c,-46,-24,92,48,'#7fc8ff',4,6);O(c,0,0,14,14,'#ffffff88',3);TX(c,'100',-22,0,18,'#fff',INK);c.restore()}
// mini photos inside bubbles
function miniFridge(c,x,y,w,h){R(c,x,y,w,h,'#f6e6c8',4,8);R(c,x,y+h*.7,w,h*.3,'#c07a40',0);fridge(c,x+w*.5,y+h*.92,h*.8/520,1)}
function miniWurst(c,x,y,w,h,t){R(c,x,y,w,h,'#f6e6c8',4,8);R(c,x,y+h*.72,w,h*.28,'#c07a40',0);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fbox(c,x+w*.52,y+h*.95,h/330,(cc)=>sleepyWurst(cc,-40,-150,185,t));c.restore()}
// chat item height (phone coords)
function itemH(c,m){if(m.k==='pfridge'||m.k==='pwurst')return 250;c.font='800 30px '+F;return wrap(c,m.s,PW-150).length*36+34}
function chat(c,t,x0,y0,y1){
 const vis=MS.filter(m=>t>=m.t)
 let y=y1
 for(let i=vis.length-1;i>=0&&y>y0-300;i--){const m=vis[i],g=E((t-m.t)/.22),h=(itemH(c,m)+16)*g;y-=h;if(g<=0)continue
  const b=pop(t,m.t,.3),fill=m.k==='f',xr=PW/2-26
  c.save();c.translate(xr,y+h-8);c.scale(b,b);c.globalAlpha=Math.min(1,g*1.5)*(fill?.85:1)
  if(m.k==='pfridge'||m.k==='pwurst'){R(c,-310,-250,300,240,'#c8f0b0',5,18);if(m.k==='pfridge')miniFridge(c,-296,-236,272,212);else miniWurst(c,-296,-236,272,212,t)}
  else{c.font='800 30px '+F;const ls=wrap(c,m.s,PW-150),w=Math.max(...ls.map(l=>c.measureText(l).width))+40+(m.k==='m'?100:0),hh=ls.length*36+20
   R(c,-w,-hh,w,hh,m.k==='m'?'#ffe9a0':'#c8f0b0',5,18);if(m.k==='m')note(c,-w+56,-hh/2,1)
   ls.forEach((l,j)=>TX(c,l,-20,-hh+28+j*36,30,INK,0,'800 ','right'))}
  c.restore()}}
// phone in screen space: mode 'lock' (u = button press 0..1, un = unlocked 0..1) | 'chat'
function phone(c,x,y,s,t,mode,o:any={}){c.save();c.translate(x,y);c.scale(s,s);c.rotate(o.rot??-.03)
 const vib=o.vib||0;c.translate(sin(t*90)*6*vib,0)
 R(c,-PW/2,-PH/2,PW,PH,'#1a1a24',10,56);const X0=-PW/2+20,Y0=-PH/2+26,SW=PW-40,SH=PH-52
 c.save();c.beginPath();c.roundRect(X0,Y0,SW,SH,38);c.clip()
 if(mode==='lock'){const g=c.createLinearGradient(0,Y0,0,Y0+SH);g.addColorStop(0,'#2a2f6a');g.addColorStop(1,'#6a3a7a');c.fillStyle=g;c.fillRect(X0,Y0,SW,SH)
  TX(c,'02:47',0,Y0+130,96,'#ffffff',0,'800 ');TX(c,'Dienstag',0,Y0+205,30,'#d8d8f0',0,'700 ')
  R(c,-170,Y0+270,340,150,'rgba(255,255,255,.18)',0,26);O(c,-120,Y0+345,36,36,'#c8a040',4);TX(c,'Thomas',20,Y0+320,34,'#fff',0,'900 ');TX(c,'blockiert',20,Y0+368,28,'#ffb0b0',0,'800 ')
  const pr=o.u||0,b=1-.12*sin(clamp(pr)*PI);c.save();c.translate(0,Y0+560);c.scale(b,b);R(c,-190,-62,380,124,pr>.5?'#22b14c':'#3fd16a',7,62);TX(c,'ENTSPERREN',0,4,38,'#ffffff',INK,'900 italic ');c.restore()
  if(o.white){c.fillStyle='#f4f1ea';c.fillRect(X0,Y0,SW,SH);TX(c,'Thomas',0,Y0+120,40,INK,0,'900 ')}
  if(o.un>0){c.save();c.globalAlpha=E(o.un);c.fillStyle='#ffffff';c.fillRect(X0,Y0,SW,SH);c.restore()}
  if(o.count>0){const n=Math.round(o.count),b2=1+.25*Math.exp(-((t*8)%1)*4);c.save();c.translate(0,Y0+300);O(c,0,0,110*b2,110*b2,'#e5302a',8);TX(c,String(n),0,6,100,'#fff',INK,'900 italic ');c.restore();TX(c,'neue Nachrichten',0,Y0+460,34,INK,0,'800 ')}}
 else{c.fillStyle='#f4f1ea';c.fillRect(X0,Y0,SW,SH)
  // wallpaper dots
  c.fillStyle='#e8e2d4';for(let i=0;i<40;i++)c.fillRect(X0+((i*97)%SW),Y0+((i*163)%SH),8,8)
  chat(c,t,Y0+110,Y0+110,Y0+SH-30)
  R(c,X0,Y0,SW,110,'#2f6ad8',0);O(c,X0+60,Y0+62,32,32,'#f2c230',4);TX(c,'Thomas',X0+108,Y0+48,34,'#fff',0,'900 ','left');TX(c,'30 neue Nachrichten',X0+108,Y0+86,22,'#d8e6ff',0,'700 ','left')}
 c.restore();R(c,-60,-PH/2+8,120,14,'#30303c',0,7);c.restore()}
// finger (tap) — simple fingertip coming from the bottom
function finger(c,x,y,s,a){if(a<=0)return;c.save();c.globalAlpha=Math.min(1,a*3);c.translate(x,y);c.scale(s,s);c.rotate(-.25);R(c,-34,0,68,400,'#f4d2b4',6,34);O(c,0,26,22,16,'#fbe6d6',3);c.restore()}
// ---------------------------------------------------------------- the big photo (Wurst asleep in the fridge box)
function bigPhoto(c,t,cx,cy,w,h,rot=0){c.save();c.translate(cx,cy);c.rotate(rot)
 c.fillStyle='rgba(0,0,0,.35)';c.fillRect(-w/2+18,-h/2+22,w,h);R(c,-w/2,-h/2,w,h,'#ffffff',8,10)
 const X0=-w/2+30,Y0=-h/2+30,IW=w-60,IH=h-130;c.save();c.beginPath();c.rect(X0,Y0,IW,IH);c.clip()
 const sc=IH/700
 c.fillStyle='#f6ead0';c.fillRect(X0,Y0,IW,IH);c.fillStyle='#ffffff';for(let i=0;i<14;i++)for(let j=0;j<5;j++)R(c,X0+i*80*sc+((j%2)*40*sc),Y0+j*70*sc,76*sc,66*sc,'#ffffff',2*sc)
 R(c,X0,Y0+IH*.62,IW,IH*.38,'#c07a40',0);for(let i=0;i<8;i++)L(c,'#a0602e',3,X0+i*IW/7,Y0+IH*.62,X0+i*IW/7-60*sc,Y0+IH)
 fridge(c,X0+IW*.16,Y0+IH*.8,sc*1.05,0)
 c.save();c.translate(X0+IW*.58,Y0+IH*.97);fbox(c,0,0,sc*1.9,(cc)=>{sleepyWurst(cc,-40,-150,185,t)});c.restore()
 light(c,X0+IW*.58,Y0+IH*.5,IH*.6,'#fff0c8',.25)
 c.restore();R(c,X0,Y0,IW,IH,'',4)
 TX(c,'Unsere Wurst ❤',0,h/2-50,44,'#3a2a5a',0,'800 italic ')
 c.restore()}
// ---------------------------------------------------------------- scenes
// Meyer's flat (evening): Meyer at the phone, Becker next to her, the wardrobe upright again
function meyerRoom(c,t,Z,fx,fy,face,pose){const v=V(c,'neighbourFlatNB',Z,fx,fy);lookBg(c,'evening')
 v.mid(()=>{shadow(c,NF.WR.x,NF.WR.y,300);NF.wardrobe(c,NF.WR.x,NF.WR.y,1,0,'l')
  castP(c,NF.SPOTS.lady2[0],NF.SPOTS.lady2[1],580,t+1,{pose:'idle',face:t>B.anders?'smile':'curious',flip:true},BECKER)
  castP(c,NF.SPOTS.lady1[0],NF.SPOTS.lady1[1],590,t,{pose,face,flip:true},MEYER)})
 v.front();lookChars(c,'evening');NF.neighbourLights(c,v,1);return v}
// Oma's flat: Lena standing with the phone (evening), Oma at the tea table behind
function lenaRoom(c,t,Z,fx,fy,face,o:any={}){const v=V(c,GM.grandmaKind('evening'),Z,fx,fy);lookBg(c,'evening')
 v.mid(()=>{GM.cuckooAnim(c,t,0)
  GM.seated(c,GM.SEATS[1],(cc,x,y,h)=>castP(cc,x,y,h,t+.5,{pose:'idle',face:o.oma||'curious',flip:true},OMA));GM.grandmaTable(c);GM.teaSet(c,t)
  castP(c,1000,1400,560,t,{pose:'phone',face},LE)})
 v.front();lookChars(c,'evening');v.mid(()=>GM.grandmaLights(c,.8,t));return v}
// Oma's flat at night: Lena in the armchair with the phone (glow on her)
function armchair(c,t,Z,fx,fy,face,o:any={}){const v=V(c,GM.grandmaKind('night'),Z,fx,fy,o.blur||0);lookBg(c,'evening')
 let head:any=null
 v.mid(()=>{GM.cuckooAnim(c,t,0)
  GM.seated(c,GM.SEATS[0],(cc,x,y,h)=>{person(cc,x,y,h,t,{pose:'phone',face},LE);head=[x,y-h*.79,h*.165]});GM.grandmaTable(c);GM.teaSet(c,t,0)
  if(o.mid)o.mid(head)})
 v.front();lookChars(c,'evening');NIGHT(c,.32)
 v.mid(()=>{GM.grandmaLights(c,.55,t);if(head)light(c,head[0]+40,head[1]+120,260,'#bfe0ff',.45+.05*sin(t*9))})
 return {v,head}}
// kitchen (clean). mid(v) draws characters; tod/look switch for the dinner
function kitchen(c,t,Z,fx,fy,mid,o:any={}){const tod=o.tod||'day',Lk=o.look||'gold',v=V(c,KI.kitchenKind('clean',tod),Z,fx,fy);lookBg(c,Lk)
 v.mid(()=>{fridge(c,KI.FRIDGE.cx,KI.FRIDGE.base,1.12,o.bow??1);mid(v)})
 v.front();lookChars(c,Lk);v.mid(()=>{KI.kitchenLights(c,'clean',o.la??.8,t);if(o.lights)o.lights()});return v}
// kitchen characters
const LX=760,LY=1392,THX=1300,THY=1385,BOX=[2150,1385]
function boxWurst(c,t,awake=false){fbox(c,BOX[0],BOX[1],.92,awake?undefined:(cc)=>sleepyWurst(cc,0,-150,170,t))}
function thomasCook(c,t,face,pose='idle'){shadow(c,THX,THY,150);person(c,THX,THY,560,t,{pose,face,flip:true},TH)
 pan(c,KI.STOVE[0]-60,KI.STOVE[1]-8,.9,t);steam(c,KI.STOVE[0]-70,KI.STOVE[1]-40,150,t,1)}
function lenaK(c,t,face,pose='idle',x=LX){castP(c,x,LY,560,t,{pose,face},LE);suitcase(c,x-200,LY+6,.95)}

// ---------------------------------------------------------------- shot list
type Shot={t0:number,t1:number,d:(c,t,u)=>void}
const S:Shot[]=[]
const add=(t0,t1,d)=>S.push({t0,t1,d:(c,t,u)=>{(globalThis as any).__SHOT=[t0,t1];return d(c,t,u)}})
// 1 · Meyer's flat, evening: she dials Lena (Becker listens)
add(B.t0,B.an+.3,(c,t,u)=>{const [Z,fx,fy]=K3([.95,1450,820],[1.15,1600,880],u);meyerRoom(c,t,Z,fx,fy,t<B.ruft?'neutral':'smile','phone')
 kwPill(c,t,B.ruft,B.an+.3,'Frau Meyer ruft an …',560,980,48,'#2f6ad8')})
// 2 · split screen: Meyer «Lena, komm zurück. Er arbeitet jeden Tag…» | Lena listens at the Oma's
const split=(c,t,u,mFace,mPose,lFace,o:any={})=>{
 half(c,0,()=>{const [Z,fx,fy]=K3([1.08,1760,960],[1.16,1740,960],u);meyerRoom(c,t,Z,fx,fy,mFace,mPose)})
 half(c,1,()=>{const [Z,fx,fy]=K3([1.08,1060,950],[1.16,1040,960],u);lenaRoom(c,t,Z,fx,fy,lFace,o)})
 c.save();c.fillStyle=INK;c.fillRect(952,0,16,1080);c.fillStyle='#ffd34a';c.fillRect(957,0,6,1080);c.restore()}
add(B.an+.3,B.haken-.12,(c,t,u)=>{const ans=t>B.lena-.1
 split(c,t,u,talk(t,B.lena,B.hat+1.3,'smile'),t>B.hat&&t<B.hat+1.2?'point':'phone',!ans?'curious':t<B.jeden?'surprised':t<B.hat?'curious':'think')
 kwPill(c,t,B.jeden,B.haken-.3,'JEDEN TAG · VON FRÜH BIS SPÄT',960,960,52)})
// 3 · Lena (full shot) «Da ist bestimmt ein Haken.» — the Oma raises her eyebrows
add(B.haken-.12,B.anders-.1,(c,t,u)=>{const [Z,fx,fy]=K3([1.05,1150,860],[1.2,1120,900],u);lenaRoom(c,t,Z,fx,fy,talk(t,B.haken,B.hakenE,'annoyed'),{oma:t>B.hakenE?'surprised':'curious'})
 bubble(c,'Da ist bestimmt ein Haken.',1420,330,44,(t-B.haken)/.25,1150,470)})
// 4 · split again: «Er ist… anders.» — Meyer smiles, Lena thinks
add(B.anders-.1,B.spaet-.1,(c,t,u)=>{split(c,t,u,talk(t,B.anders,B.anders+1.25,'smile'),'phone','think',{oma:'think'})
 kwPill(c,t,B.anders+.4,B.spaet-.1,'ANDERS',960,960,64,'#ffd34a','#211424')})
// 5 · late at night: Lena in the armchair, phone glow, the cuckoo clock ticks
add(B.spaet-.1,B.ent-.05,(c,t,u)=>{const [Z,fx,fy]=K3([1.0,1250,800],[1.35,1360,920],u);armchair(c,t,Z,fx,fy,'think')
 vignette(c,.5)})
// 6 · the lock screen: big «ENTSPERREN» → tap → flash → the counter rockets to 30
add(B.ent-.05,B.n30-.05,(c,t,u)=>{const [Z,fx,fy]=K3([1.5,1300,950],[1.6,1320,960],u);armchair(c,t,Z,fx,fy,t<B.kommen?'worried':'surprised',{blur:6})
 c.save();c.fillStyle='rgba(8,6,20,.45)';c.fillRect(0,0,1920,1080);c.restore()
 const tap=B.ent+.35,pr=clamp((t-tap)/.25),un=clamp((t-tap-.2)/.25)*(1-clamp((t-tap-.55)/.3)),cnt=t<B.kommen+.2?0:Math.min(30,1+(t-B.kommen-.2)/(B.n30-.35-B.kommen-.2)*29)
 const ph=E((t-B.ent+.05)/.3)
 phone(c,960,580+(1-ph)*600,1.08,t,'lock',{u:pr,un,white:t>tap+.4,count:cnt,vib:t>B.kommen&&t<B.n30?1:0,rot:-.02})
 finger(c,1010,mix(1250,700,E((t-tap+.35)/.35))+ (t>tap+.25?E((t-tap-.25)/.3)*500:0),1.2,t>tap-.4&&t<tap+.8?1:0)
 kwI(c,t,B.ent,B.ent+.9,'ENTSPERREN',1450,230,90,'#7cf03a','#22b14c')
 sflash(c,(t-tap-.12)/.35,.7)})
// 7 · the chat: phone left, Lena in the armchair right; camera changes at every block
const chatShot=(c,t,u,ca,cb,face,o:any={})=>{const [Z,fx,fy]=K3(ca,cb,u);armchair(c,t,Z,fx,fy,face)
 c.save();c.fillStyle='rgba(8,6,20,.25)';c.fillRect(0,0,960,1080);c.restore()
 phone(c,o.px??720,o.py??650,o.ps??1,t,'chat',{rot:o.rot??-.03})}
add(B.n30-.05,B.pak-.15,(c,t,u)=>{chatShot(c,t,u,[1.55,1111,1005],[1.65,1131,1005],t<B.foto+.4?'surprised':t<B.lieb+1?'curious':'sad')
 kwPill(c,t,B.n30,B.foto+.3,'30 NACHRICHTEN',1360,190,62)})
add(B.pak-.15,B.e1-.2,(c,t,u)=>{chatShot(c,t,u,[1.8,1156,1000],[1.9,1171,1000],t<B.kue?'curious':'surprised',{rot:.02})})
add(B.e1-.2,B.verm-.1,(c,t,u)=>{chatShot(c,t,u,[1.45,1088,1010],[1.55,1111,1005],'surprised')
 for(const [tt,k] of [[B.e1,0],[B.e2,1],[B.e3,2]]){const a=clamp((t-tt)/.9);if(a>0&&a<1){c.save();c.globalAlpha=1-a;TX(c,'+100 €',1160+k*70,560-a*220,64,'#7cf03a',INK,'900 italic ');c.restore()}}})
add(B.verm-.1,B.foto2+.45,(c,t,u)=>{chatShot(c,t,u,[2.0,1185,1000],[2.1,1197,1000],'sad',{rot:-.01})})
// 8 · the last message: a photo → flies out big: Wurst asleep in the cardboard box of the new fridge
add(B.foto2+.45,B.weint-.05,(c,t,u)=>{armchair(c,t,1.7,1150,1000,'sad',{blur:8});c.save();c.fillStyle='rgba(8,6,20,.55)';c.fillRect(0,0,1920,1080);c.restore()
 const k=E((t-B.foto2-.45)/.45),z=1+.05*E(u)
 c.save();c.translate(1000,600);c.scale(z,z);c.translate(-1000,-600)
 bigPhoto(c,t,mix(860,1000,k),mix(800,600,k),mix(300,1180,k),mix(240,780,k),mix(-.1,-.025,k));c.restore()
 if(t>B.schl)zzz(c,1150,520,1.4,t,E((t-B.schl)/.3))
 kwPill(c,t,B.wurstW,B.weint-.05,'WURST',1500,190,60,'#ffd34a','#211424')})
// 9 · close-up: she cries and smiles at the same time → «30 %»
add(B.weint-.05,B.zwei-.05,(c,t,u)=>{const [Z,fx,fy]=K3([2.2,1440,990],[2.5,1440,985],u)
 const face=t<B.laech?'sad':'smile'
 armchair(c,t,Z,fx,fy,face,{mid:(h)=>{if(h)tears(c,h[0],h[1],h[2],t,t<B.p30+.6?1:.5)}})
 vignette(c,.4)
 if(t>B.p30){kwI(c,t,B.p30,B.zwei,'30 %',1420,260,170,'#eaffb0','#22b14c')}
 sflash(c,(t-B.p30)/.5,.45)})
// 10 · two days later: the flat door opens — Lena with her suitcase in the stairwell light
const OPEN=(t)=>E((t-B.auf+.5)/.55)
function doorShot(c,t,Z,fx,fy,face){const op=OPEN(t),v=V(c,'doorNB',Z,fx,fy);lookBg(c,'inside')
 v.far(()=>{if(op>0){shadow(c,DO.VIS_X,DO.VIS_Y,190);person(c,DO.VIS_X,DO.VIS_Y,760,t,{pose:'idle',face},LE);suitcase(c,DO.VIS_X+150,DO.VIS_Y+4,1.0)}})
 DO.doorFront(c,v);v.mid(()=>DO.doorLeaf(c,op));v.front();DO.doorLights(c,v,0,op);return v}
add(B.zwei-.05,B.koffer-.1,(c,t,u)=>{const [Z,fx,fy]=K3([.9,1250,830],[1.05,1300,820],u);doorShot(c,t,Z,fx,fy,'neutral')
 kwPill(c,t,B.zwei+.1,B.auf-.2,'2 TAGE SPÄTER',1300,180,60,'#2f6ad8')})
add(B.koffer-.1,B.sauber-.1,(c,t,u)=>{const [Z,fx,fy]=K3([1.6,1320,770],[1.78,1310,760],u);doorShot(c,t,Z,fx,fy,t<B.koffer+.8?'neutral':'surprised')})
// 11 · the kitchen: all clean → the new fridge in the corner → Thomas at the stove, cooking (one continuous camera move)
add(B.sauber-.1,B.nuech-.08,(c,t,u)=>{
 const k1=E((t-B.kuehl+.2)/.7),k2=E((t-B.herd+.1)/.8)
 const Z=mix(mix(.82,1.35,k1),1.3,k2),fx=mix(mix(1300,800,k1),1180,k2),fy=mix(mix(770,860,k1),900,k2)
 kitchen(c,t,Z,fx,fy,()=>{boxWurst(c,t);castP(c,175,1120,560*KI.ksS(1120),t,{pose:'idle',face:'surprised'},LE);suitcase(c,300,1124,.7);thomasCook(c,t,'smile')
  for(let i=0;i<5;i++)sparkle(c,600+i*380,700+(i%2)*260,120,((t-B.sauber-.1)*1.2+i*.2)%1)
  if(t>B.kuehl)sparkle(c,KI.FRIDGE.cx,KI.FRIDGE.base-380,200,(t-B.kuehl)/.8)},{bow:1})
 kwPill(c,t,B.sauber,B.kuehl-.1,'ALLES SAUBER',1350,190,60,'#22b14c')
 kwPill(c,t,B.kuehl,B.herd-.05,'NEUER KÜHLSCHRANK',1350,190,56,'#2f6ad8')})
// 12 · «Nüchtern.» — Thomas at the stove, a glass of water on the worktop
add(B.nuech-.08,B.trinkst-.1,(c,t,u)=>{const [Z,fx,fy]=K3([1.55,1250,860],[1.7,1260,850],u)
 kitchen(c,t,Z,fx,fy,()=>{thomasCook(c,t,'smile');waterGlass(c,1460,840,1)})
 kwI(c,t,B.nuech,B.trinkst,'NÜCHTERN',960,920,120,'#ffffff','#bfe6f6')})
// 13 · Lena: «Du trinkst nicht mehr? Seit wann?»
add(B.trinkst-.1,B.denkst-.1,(c,t,u)=>{const [Z,fx,fy]=K3([1.2,1000,920],[1.3,980,930],u)
 kitchen(c,t,Z,fx,fy,()=>{waterGlass(c,1460,840,1);thomasCook(c,t,t<B.seit?'surprised':'smile');lenaK(c,t,talk(t,B.trinkst,B.seit+.6,'surprised'),t<B.seit?'point':'idle')})
 bubble(c,'Du trinkst nicht mehr? Seit wann?',560,250,42,(t-B.trinkst)/.25,700,420)})
// 14 · close on Thomas, thought bubble: «Ich hab noch nie getrunken.»
add(B.denkst-.1,B.aber-.1,(c,t,u)=>{const [Z,fx,fy]=K3([2.0,1250,820],[2.15,1260,810],u)
 kitchen(c,t,Z,fx,fy,()=>{thomasCook(c,t,'think')})
 bubble(c,'Ich hab noch nie getrunken.',1520,300,34,(t-B.denkst-.2)/.3,1180,470,true)})
// 15 · two-shot: «Ich hab aufgehört. Ich bin ein neuer Mensch.» → «40 %»
add(B.aber-.1,B.rennt-.05,(c,t,u)=>{const [Z,fx,fy]=K3([1.35,1080,900],[1.5,1060,900],u)
 kitchen(c,t,Z,fx,fy,()=>{waterGlass(c,1460,840,1);thomasCook(c,t,talk(t,B.aber,B.p40-.3,'proud'),t>B.mensch&&t<B.p40?'shrug':'idle');lenaK(c,t,t<B.mensch?'curious':t<B.p40?'surprised':'smile')})
 bubble(c,t<B.mensch?'Ich hab aufgehört.':'Ich bin ein neuer Mensch.',1360,260,44,(t-(t<B.mensch?B.aber:B.mensch))/.25,1260,440)
 if(t>B.p40)kwI(c,t,B.p40,B.rennt+.1,'40 %',620,250,170,'#eaffb0','#22b14c')
 sflash(c,(t-B.p40)/.5,.45)})
// 16 · Wurst jumps out of the fridge box, runs to Lena and jumps up at her
add(B.rennt-.05,B.erst-.1,(c,t,u)=>{const [Z,fx,fy]=K3([.92,1350,800],[1.0,1250,830],u)
 kitchen(c,t,Z,fx,fy,()=>{const tj=B.rennt+.1,tr=tj+.45,ta=tr+1.15,q=t-tj
  boxWurst(c,t,t>tj)
  thomasCook(c,t,'grin');lenaK(c,t,t>ta?'grin':'surprised',t>ta?'wave':'idle')
  const h=165
  if(t<tj){}
  else if(t<tr){const k=q/.45,x=mix(BOX[0],BOX[0]-260,k),y=BOX[1]-150*sin(k*PI);DOG()&&shadow(c,x,BOX[1],h*.6);wurst(c,x,y,h,t,{pose:'run',face:'happy',flip:true})}
  else if(t<ta){const k=E((t-tr)/1.15),x=mix(BOX[0]-260,LX+170,k);DOG()&&shadow(c,x,LY,h*.6);wurst(c,x,LY,h,t,{pose:'run',face:'happy',flip:true})}
  else{const hop=Math.abs(sin((t-ta)*7)),x=LX+150;DOG()&&shadow(c,x,LY,h*.6*(1-hop*.4));wurst(c,x,LY-hop*110,h,t,{pose:hop>.5?'bark':'idle',face:hop>.3?'bark':'happy',flip:true})}})})
// 17 · first dinner together at the same table: warm evening light, steam, Wurst eats at her bowl
add(B.erst-.1,B.t1,(c,t,u)=>{const [Z,fx,fy]=K3([1.15,1760,880],[1.3,1830,920],u)
 kitchen(c,t,Z,fx,fy,()=>{
  atTable(c,1985,t,{pose:'idle',face:1?'grin':'smile'},LE);atTable(c,2215,t+.6,{pose:'idle',face:1?'grin':'smile',flip:true},TH)
  tableFront(c);plate(c,1990,KI.TABLE.top+14,.85,t);plate(c,2210,KI.TABLE.top+14,.85,t);steam(c,1990,KI.TABLE.top-6,70,t,.6);steam(c,2210,KI.TABLE.top-6,70,t+.4,.6)
  const wh=125;DOG()&&shadow(c,KI.BOWL[0]-60,KI.BOWL[1]+8,wh*.6);wurst(c,KI.BOWL[0]-70,KI.BOWL[1]+8,wh,t,{pose:'idle',face:'happy'})},
  {tod:'evening',look:'evening',la:.9,bow:0,lights:()=>{light(c,KI.LAMPK[0],KI.LAMPK[1]+320,520,'#ffb050',.35+.03*sin(t*5));light(c,2100,1180,300,'#ffd890',.12)}})
 vignette(c,.35)})

// ---------------------------------------------------------------- part
const HITS=[[B.p30,14],[B.p40,14],[B.ent+.35,6],[B.n30,8]]
export const part={t0:B.t0,t1:B.t1,draw(c,t){
 let sh=[0,0];for(const [ht,a] of HITS){const q=t-ht;if(q>0&&q<.35){const s=shake(t,a*(1-q/.35));sh=[sh[0]+s[0],sh[1]+s[1]]}}
 c.save();c.translate(sh[0],sh[1]);if(sh[0]||sh[1]){c.translate(960,540);c.scale(1.02,1.02);c.translate(-960,-540)}
 const s=S.find(s=>t>=s.t0&&t<s.t1)||S[S.length-1];c.fillStyle='#0b0710';c.fillRect(0,0,1920,1080);s.d(c,t,clamp((t-s.t0)/(s.t1-s.t0)))
 c.restore()}}
export const SHOTS=S
