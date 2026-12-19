// Segment B (wake, msg1, app, rules, calc) — bedroom, fresh morning. Lump under the duvet with Wurst asleep on top → Bruno shoots up,
// Wurst tumbles off → phone buzzes on the nightstand → chat "Unbekannt" (msg1, Viel Spaß) → bank app 47/48/49 € → LIVE
// → second message: rule 1 (→ 0 €), rule 2 (5.000 s … passiert etwas) → desk: 5.000 s = 1 h 23 min 20 s → he asks back, no answer.
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {shadow,text} from '../../core/style'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,kw,burst,view2,light} from '../kit'
import {lookBg,lookChars} from '../look'
import {phoneUI,chatUI,phoneInsert,eur,INK} from '../ui'
import {ROOMWIN,LAPTOP} from '../loc/roomEU'
import '../loc/roomEU'
export const lines=["wake","msg1","app","rules","calc"]
const L='fresh',H=640,FL=1440,PV=[560,1000]   // PV = Bruno's hip pivot when sitting in bed
const W=(id,w,n=1)=>T.w(id,w,n)
const beats=(S)=>({t0:S.t0,auf:W('wake','auf'),dein:W('wake','Dein'),vib:W('wake','vibriert'),eine:W('wake','Eine'),unb:W('wake','Unbekannte'),
 m0:T.s('msg1'),sek:W('msg1','Sekunde'),viel:W('msg1','Viel'),app0:T.s('app'),bank:W('app','Bank'),n47:W('app','Siebenundvierzig'),n48:W('app','Achtundvierzig'),n49:W('app','Neunundvierzig'),
 geld:W('app','Das'),live:W('app','Live'),r0:T.s('rules'),zw:W('rules','zweite'),reg1:W('rules','Regel'),nul:W('rules','null'),reg2:W('rules','Regel',2),f5:W('rules','fünftausend'),pass:W('rules','passiert'),
 c0:T.s('calc'),std:W('calc','eine'),und:W('calc','Und'),was:W('calc','was'),nie:W('calc','niemand'),e:T.e('calc')})
const bal=(t,B)=>t<B.n48?47:t<B.n49?48:49+floor(t-B.n49)
const M1='Ab jetzt bekommst du jede Sekunde einen Euro.',R1='Regel 1: Jeder Kauf setzt dein Konto auf null.',R2='Regel 2: Wenn du 5000 Sekunden lang nichts kaufst …'
// duvet over the bed (layer-1 coords): top = upper edge, lump = hump height (sleeping body)
function duvet(c,top,lump){c.save();c.lineJoin='round';c.lineWidth=7;c.strokeStyle=INK;c.beginPath();c.moveTo(250,1192);c.lineTo(250,top+50)
 c.bezierCurveTo(300,top-lump,820,top-lump*1.1,985,top+40);c.lineTo(990,1192);c.closePath()
 const g=c.createLinearGradient(0,top-lump,0,1190);g.addColorStop(0,'#ffd36a');g.addColorStop(1,'#f0a83a');c.fillStyle=g;c.fill();c.stroke();c.clip()
 for(let i=0;i<10;i++)for(let j=0;j<4;j++){c.beginPath();c.arc(290+i*75+(j%2)*36,top-lump*.6+40+j*70,12,0,2*PI);c.fillStyle=(i+j)%3?'#ffffff':'#ff6a3d';c.fill()}c.restore()}
function nightstand(c,t,buzz){r(c,1010,1100,190,220,'#c79a62');r(c,1030,1150,150,60,'#b0844e');c.beginPath();c.arc(1105,1180,10,0,2*PI);c.fillStyle=INK;c.fill()
 const j=buzz?5*sin(t*90):0;c.save();c.translate(1105+j,1088);c.rotate(-.1+(buzz?.04*sin(t*70):0));c.beginPath();c.roundRect(-48,-12,96,22,6);c.fillStyle='#14141c';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()
 if(buzz){c.fillStyle='#2f7bff';c.fillRect(-40,-8,80,12)}c.restore()
 if(buzz){c.save();c.strokeStyle=INK;c.lineWidth=6;for(const s of [-1,1])for(let k=0;k<2;k++){c.beginPath();c.arc(1105,1080,70+k*30,s<0?PI*.85:-PI*.15,s<0?PI*1.15:PI*.15);c.stroke()}c.restore()}}
const r=(c,x,y,w,h,f)=>{c.beginPath();c.roundRect(x,y,w,h,8);c.fillStyle=f;c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke()}
// Bruno sitting up in bed: up 0 = lying (hidden under the duvet), 1 = sitting
function sitBruno(c,t,up,o){if(up<=0)return;c.save();c.beginPath();c.rect(-200,0,2800,PV[1]+6);c.clip();c.translate(PV[0],PV[1]);c.rotate(mix(-PI/2+.06,0,up))
 bruno(c,0,.3*H,H,t,o);c.restore()}
function room(c,t,Z,fx,fy,mid,o:any={}){const v=view2(c,'roomEU',Z,fx,fy);lookBg(c,L)
 v.mid(()=>mid(v));v.front();lookChars(c,L)
 v.far(()=>light(c,ROOMWIN.x+ROOMWIN.w/2,ROOMWIN.y+ROOMWIN.h/2,560,'#fff6e0',.16));return v}
export function draw(c,t,S){
 const B=beats(S),cuts=[B.t0,B.dein-.3,B.eine-.2,B.unb-.2,B.app0-.12,B.n47-.15,B.geld-.15,B.r0-.1,B.reg1-.2,B.nul-.2,B.reg2-.2,B.pass+.35,B.c0-.1,B.und-1.1,B.und+.35]
 let i=0;cuts.forEach((x,j)=>{if(t>=x)i=j});const u=(t-cuts[i])/((cuts[i+1]||S.t1)-cuts[i])
 const up=smooth((t-B.auf)/.35),buzz=(a,b)=>t>a&&t<b&&(t*3%1)<.7
 // ---- 0: wide, wake-up (white flash from the card)
 if(i===0){room(c,t,mix(1.15,1.22,smooth(u)),mix(1000,920,smooth(u)),980,()=>{
   nightstand(c,t,false);duvet(c,mix(950,1000,up),mix(110,20,up));sitBruno(c,t,up,{pose:'idle',face:'surprised'});duvet(c,mix(950,1000,up),mix(110,20,up))
   const a=clamp((t-B.auf)/.55),wx=mix(600,1280,a),wy=a<=0?872-4*sin(t*2):mix(850,FL,a)-260*sin(PI*a)
   if(a>=1)shadow(c,wx,FL,70);wurst(c,wx,wy,180,t,{pose:a>0&&a<1?'run':'idle',face:a<=0?'sleepy':'surprised',tilt:a>0&&a<1?.4*sin(t*20):0})})
  if(t>B.auf)burst(c,560,230,.4,'HUCH!',t-B.auf)
  const f=clamp((t-B.t0)/.5);if(f<1){c.save();c.globalAlpha=1-f;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
 // ---- 1: phone buzzing on the nightstand
 if(i===1){room(c,t,mix(1.6,1.7,smooth(u)),880,790,()=>{nightstand(c,t,buzz(B.vib-.2,cuts[2]));duvet(c,1000,20);sitBruno(c,t,1,{pose:'idle',face:t<B.vib?'curious':'surprised',flip:false});duvet(c,1000,20)
   shadow(c,1320,FL,70);wurst(c,1320,FL,180,t,{pose:'idle',face:'listening',flip:true})})
  if(t>B.vib)burst(c,1560,330,.4,'BRRR!',t-B.vib)}
 // ---- 2: he grabs it
 if(i===2){room(c,t,mix(1.6,1.75,smooth(u)),640,800,()=>{nightstand(c,t,false);duvet(c,1000,20);sitBruno(c,t,1,{pose:'phone',face:'curious'});duvet(c,1000,20)})}
 // ---- 3: chat — Unbekannt, msg1, "Viel Spaß."
 if(i===3){const z=1+.06*smooth(u);zoom(c,z,()=>phoneInsert(c,t,'roomEU',.05,(c,x,y,w,r)=>chatUI(c,x,y,w,r,[{s:M1,t0:B.m0},{s:'Viel Spaß.',t0:B.viel}],t)))
  if(t<B.m0)kw(c,t,B.unb,B.m0,'UNBEKANNT',1580,300,80,'#fff')
  kw(c,t,B.sek,cuts[4]-.05,'1 € / Sekunde',1590,300,76,'#fff')}
 // ---- 4: opens the bank app (tap)
 if(i===4){room(c,t,mix(2.0,2.15,smooth(u)),680,720,()=>{duvet(c,1000,20);sitBruno(c,t,1,{pose:'phone',face:t<B.bank?'curious':'think'});duvet(c,1000,20)})}
 // ---- 5: bank app 47, 48, 49 …
 if(i===5){const z=1+.05*smooth(u);zoom(c,z,()=>phoneInsert(c,t,'roomEU',.05,(c,x,y,w,r)=>phoneUI(c,x,y,w,r,eur(bal(t,B)),0,'')))
  for(const w of [B.n48,B.n49])if(t>w&&t<w+.25)kw(c,t,w,w+.25,'+1',1450,420,90,'#7cff9a')
  if(t>B.n49+.6)kw(c,t,B.n49+.6,cuts[6]-.05,'+1 € / s',1500,300,100,'#fff')}
 // ---- 6: "Das Geld wächst. Live." — close, Wurst back on the bed staring at the phone
 if(i===6){room(c,t,mix(1.8,1.95,smooth(u)),700,760,()=>{duvet(c,1000,20);sitBruno(c,t,1,{pose:'phone',face:'shocked'});duvet(c,1000,20)
   wurst(c,900,1000,180,t,{pose:'idle',face:'listening',flip:true})})
  kw(c,t,B.live,cuts[7]-.05,'LIVE',330,260,130,'#ff3b4a');phoneTag(c,t,bal(t,B))}
 // ---- 7: standing up — second message buzzes
 if(i===7){room(c,t,mix(1.1,1.18,smooth(u)),mix(1150,1250,smooth(u)),960,()=>{duvet(c,1000,20);nightstand(c,t,false)
   shadow(c,1450,FL,110);bruno(c,1450,FL,H,t,{pose:'phone',face:t<B.zw?'curious':'surprised'});shadow(c,1800,FL,70);wurst(c,1800,FL,180,t,{pose:'idle',face:'neutral',flip:true})
   if(buzz(B.zw-.1,B.reg1))light(c,1450+382*H/1156,FL-760*H/1156,160,'#2f7bff',.6)})
  if(t>B.zw)burst(c,1500,270,.38,'BZZ!',t-B.zw)}
 // ---- 8: rule 1
 if(i===8){const z=1+.05*smooth(u);zoom(c,z,()=>phoneInsert(c,t,'roomEU',.05,(c,x,y,w,r)=>chatUI(c,x,y,w,r,[{s:M1,t0:0},{s:'Viel Spaß.',t0:0},{s:R1,t0:B.reg1}],t)))}
 // ---- 9: "… auf null." — Bruno shocked, 0 €
 if(i===9){room(c,t,mix(2.1,2.25,smooth(u)),1450,930,()=>{shadow(c,1450,FL,110);bruno(c,1450,FL,H,t,{pose:'phone',face:'shocked'})})
  kw(c,t,B.nul,cuts[10],'0 €',620,330,220,'#ff3b4a')}
 // ---- 10: rule 2 … passiert etwas.
 if(i===10){const z=1+.07*smooth(u);zoom(c,z,()=>phoneInsert(c,t,'roomEU',.08,(c,x,y,w,r)=>chatUI(c,x,y,w,r,[{s:R1,t0:0},{s:R2,t0:B.reg2},{s:'… passiert etwas.',t0:B.pass}],t)))
  kw(c,t,B.f5,B.pass-.1,'5.000 Sekunden',1520,300,90,'#fff')}
 // ---- 11: reaction, Wurst too
 if(i===11){room(c,t,mix(1.45,1.55,smooth(u)),1600,1100,()=>{shadow(c,1450,FL,110);bruno(c,1450,FL,H,t,{pose:'phone',face:'scared'});shadow(c,1800,FL,70);wurst(c,1800,FL,180,t,{pose:'idle',face:'surprised',flip:true})})}
 // ---- 12: at the desk — 5.000 s = 1 h 23 min 20 s
 if(i===12){room(c,t,mix(1.2,1.3,smooth(u)),mix(1700,1800,smooth(u)),1000,()=>{laptop(c,t,B)
   shadow(c,1720,FL,110);bruno(c,1720,FL,H,t,{pose:t<B.std?'idle':'point',face:t<B.std?'think':'surprised'});shadow(c,1420,FL,70);wurst(c,1420,FL,180,t,{pose:'idle',face:'listening'})})
  kw(c,t,B.c0,B.std-.1,'5.000 s',960,200,150,'#fff');kw(c,t,B.std,cuts[13]-.05,'1 h 23 min 20 s',960,200,130,'#fff')}
 // ---- 13: "Und was dann passiert …" close, worried
 if(i===13){room(c,t,mix(2.2,2.35,smooth(u)),1720,930,()=>{laptop(c,t,B);shadow(c,1720,FL,110);bruno(c,1720,FL,H,t,{pose:'phone',face:'worried'})})}
 // ---- 14: he asks back — no answer
 if(i===14){const z=1+.05*smooth(u),sent=B.was+.35;zoom(c,z,()=>phoneInsert(c,t,'roomEU',.08,(c,x,y,w,r)=>{chatUI(c,x,y,w,r,[{s:R2,t0:0},{s:'… passiert etwas.',t0:0},{s:'Und was passiert dann???',t0:sent,me:true}],t)
   if(t>B.nie){c.save();c.translate(x,y);c.rotate(r);c.globalAlpha=smooth((t-B.nie)/.3);c.fillStyle='#8a80a8';c.font='700 '+(w*.05)+'px Montserrat, sans-serif';c.textAlign='right';c.fillText('Gelesen ✓✓',w*.42,w*.62);c.restore()}}))
  if(t>B.nie+.2)kw(c,t,B.nie+.2,S.t1,'KEINE ANTWORT',480,300,80,'#fff')}
 const sc=t-cuts[i];if(i>0&&sc<.1){c.save();c.globalAlpha=(.1-sc)/.1*.3;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
function zoom(c,z,fn){c.save();c.translate(960,540);c.scale(z,z);c.translate(-960,-540);fn();c.restore()}
// tiny balance tag next to the phone in the close shot (screen space, top right)
function phoneTag(c,t,v){c.save();c.translate(1560,180);c.lineWidth=8;c.strokeStyle=INK;c.beginPath();c.roundRect(-170,-55,340,110,26);c.fillStyle='#1747d8';c.fill();c.stroke();text(c,eur(v),0,4,62,'#fff',8,'#130f1b',320);c.restore()}
// laptop calculator (layer-1 coords, screen 2020..2280 × 890..980)
function laptop(c,t,B){c.save();c.beginPath();c.rect(2026,896,248,78);c.fillStyle='#eef4ff';c.fill();c.fillStyle='#211424';c.textAlign='center';c.textBaseline='middle';c.font='800 26px Montserrat, sans-serif'
 c.fillText(t<B.std?'5000 : 60 = ?':'1:23:20',2150,935);c.restore();light(c,2150,935,200,'#bfe2ff',.25)}
export const sfx=()=>{const B:any=beats({t0:0}),o:any[]=[]
 o.push([B.auf-.05,'rustle',.7],[B.auf+.05,'whoosh',.4],[B.auf+.55,'thud',.5],[B.auf+.6,'boing',.4])
 for(let k=0;k<3;k++)o.push([B.vib-.2+k*.34,'pager',.8,.3])
 o.push([B.eine-.2,'rustle',.4],[B.unb-.2,'whoosh',.3],[B.m0,'pop',.8],[B.viel,'pop',.8])
 o.push([B.bank,'button',.6],[B.n47-.15,'whoosh',.3],[B.n47,'coin',.5],[B.n48,'click',.6],[B.n49,'click',.6])
 for(let k=1;k<4;k++)o.push([B.n49+k,'click',.45])
 o.push([B.live,'sparkle',.4],[B.zw-.1,'pager',.8,.2],[B.zw+.25,'pager',.6,.2],[B.reg1,'pop',.8],[B.nul,'thud',.5],[B.reg2,'pop',.8],[B.pass,'pop',.8])
 o.push([B.c0-.1,'step',.4],[B.c0+.15,'step',.4],[B.std,'click',.5],[B.std+.15,'sparkle',.35],[B.was,'button',.4],[B.was+.35,'whoosh',.4],[B.nie,'click',.3])
 return o}
