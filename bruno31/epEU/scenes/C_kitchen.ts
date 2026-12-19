// Segment C (kitchen) — modern kitchen, fresh morning. Bruno at the table staring at his phone, toast pops on "Frühstück",
// 300 → 400 € ticking fast (time-lapse), Wurst on the chair opposite staring at him, wall clock races 20 minutes,
// he doesn't blink (frozen pose) — until Wurst barks on "blinzelst" and he finally blinks.
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {shadow,text} from '../../core/style'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,kw,burst,view2,light} from '../kit'
import {lookBg,lookChars} from '../look'
import {phoneUI,phoneInsert,eur,INK} from '../ui'
import {KWIN,KCLOCK,TOASTER,TABLE,FLOOR} from '../loc/kitchenEU'
import '../loc/kitchenEU'
export const lines=["kitchen"]
const L='fresh',H=640,BX=1150,WX=1640,W=(w,n=1)=>T.w('kitchen',w,n)
const beats=(S)=>({t0:S.t0,ok:W('Okay'),fr:W('Frühstück'),sitzt:W('sitzt'),handy:W('Handy'),n300:W('Dreihundert'),n400:W('Vierhundert'),wu:W('Wurst'),
 sie:W('Sie'),zw:W('zwanzig'),bl:W('blinzelst'),e:T.e('kitchen')})
// time-lapse: 300 at "Dreihundert" → 400 at "Vierhundert", then +1/s
const bal=(t,B)=>t<B.n300?Math.max(120,300-Math.ceil((B.n300-t)*2)):t<B.n400?300+floor(100*smooth((t-B.n300)/(B.n400-B.n300))):400+floor(t-B.n400)
// minutes on the wall clock: 8:05 → 8:25 during the stare
const mins=(t,B)=>5+20*smooth((t-B.n400)/(B.bl-B.n400))
function wallClock(c,t,B){const [x,y]=KCLOCK,m=mins(t,B);c.save();c.translate(x,y);c.lineWidth=8;c.strokeStyle=INK;c.beginPath();c.arc(0,0,90,0,2*PI);c.fillStyle='#fffaf0';c.fill();c.stroke()
 for(let k=0;k<12;k++){const a=k/12*2*PI;c.beginPath();c.moveTo(cos(a)*72,sin(a)*72);c.lineTo(cos(a)*82,sin(a)*82);c.lineWidth=5;c.stroke()}
 const hand=(a,l,w,col=INK)=>{c.beginPath();c.moveTo(0,0);c.lineTo(sin(a)*l,-cos(a)*l);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 hand((8+m/60)/12*2*PI,45,10);hand(m/60*2*PI,68,7);const fast=t>B.n400&&t<B.bl;hand((fast?m*60:t)/60*2*PI*(fast?1:1),74,3,'#e5302a')
 c.beginPath();c.arc(0,0,8,0,2*PI);c.fillStyle=INK;c.fill();c.restore()}
function toast(c,t,B){const a=t-B.fr;if(a<0)return;const y=TOASTER[1]-10-max(0,330*a-600*a*a)
 for(const dx of [-30,30]){c.save();c.translate(TOASTER[0]+dx,y);c.rotate(a<.6?.3*sin(a*12)*dx/30:0);c.beginPath();c.roundRect(-26,-40,52,60,12);c.fillStyle='#e8b060';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.restore()}}
// table (layer-1 coords) with cloth down to the floor — covers Bruno's legs (he "sits" behind it) + chair backs
function chair(c,x){c.beginPath();c.roundRect(x-110,940,220,250,20);c.fillStyle='#8a5a3a';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.beginPath();c.roundRect(x-80,970,160,70,14);c.fillStyle='#a06c46';c.fill();c.stroke()}
function table(c,t,B){const {x0,x1,top}=TABLE;c.lineWidth=7;c.strokeStyle=INK
 c.beginPath();c.roundRect(x0,top,x1-x0,FLOOR-top,10);c.fillStyle='#fffaf0';c.fill();c.stroke()
 c.save();c.clip();for(let x=x0;x<x1;x+=70){c.fillStyle='#7cc4b0';c.fillRect(x,top,35,FLOOR-top)}for(let y=top;y<FLOOR;y+=70){c.fillStyle='#7cc4b066';c.fillRect(x0,y,x1-x0,35)}c.restore()
 c.beginPath();c.roundRect(x0-20,top-24,x1-x0+40,34,10);c.fillStyle='#c79a62';c.fill();c.stroke()
 // breakfast: plate + Brötchen, mug with steam
 c.beginPath();c.ellipse(1400,top-30,90,20,0,0,2*PI);c.fillStyle='#ffffff';c.fill();c.stroke();c.beginPath();c.ellipse(1400,top-48,46,26,0,0,2*PI);c.fillStyle='#e8a85a';c.fill();c.stroke()
 c.beginPath();c.roundRect(890,top-110,70,90,10);c.fillStyle='#e5302a';c.fill();c.stroke()
 for(let k=0;k<3;k++){const a=(t*.5+k/3)%1;c.save();c.globalAlpha=(1-a)*.5;c.beginPath();c.arc(925+10*sin(t*2+k),top-130-a*120,10+a*16,0,2*PI);c.fillStyle='#ffffff';c.fill();c.restore()}}
function kitchen(c,t,Z,fx,fy,B,o:any={}){const v=view2(c,'kitchenEU',Z,fx,fy);lookBg(c,L)
 v.far(()=>{wallClock(c,t,B);toast(c,t,B)})
 v.mid(()=>{chair(c,BX);chair(c,WX)
  const tb=o.blink?329-.85:o.frozen?B.n300+.5:t
  c.save();c.beginPath();c.rect(0,0,2600,TABLE.top+5);c.clip();bruno(c,BX,FLOOR,H,tb,{pose:'phone',face:o.face||'curious'})
  const hop=clamp((t-B.t0-.15)/.6),wy=hop<=0?FLOOR+60:mix(FLOOR+60,1252,hop)-200*sin(PI*hop),wxx=mix(2000,WX,hop)
  wurst(c,wxx,wy,180,t,{pose:hop>0&&hop<1?'run':o.wbark?'bark':'idle',face:o.wbark?'bark':o.wface||'listening',flip:true});c.restore()
  table(c,t,B)
  light(c,BX+382*H/1156,FLOOR-760*H/1156,120,'#8fc0ff',.3)})
 v.front();lookChars(c,L);v.far(()=>light(c,KWIN.x+KWIN.w/2,KWIN.y+KWIN.h/2,620,'#fff6e0',.16));return v}
export function draw(c,t,S){
 const B=beats(S),cuts=[B.t0,B.sitzt-.15,B.n300-.12,B.wu-.1,B.sie-.15,B.zw-.15]
 let i=0;cuts.forEach((x,j)=>{if(t>=x)i=j});const u=(t-cuts[i])/((cuts[i+1]||S.t1)-cuts[i])
 if(i===0){kitchen(c,t,mix(1.05,1.12,smooth(u)),mix(1350,1300,smooth(u)),930,B,{face:t<B.ok?'curious':'think'})
  if(t>B.fr)burst(c,1450,250,.38,'PLOPP!',t-B.fr)}
 if(i===1)kitchen(c,t,mix(1.75,1.9,smooth(u)),BX+80,930,B,{face:'curious'})
 if(i===2){const z=1+.06*smooth(u),v=bal(t,B);c.save();c.translate(960,540);c.scale(z,z);c.translate(-960,-540)
  phoneInsert(c,t,'kitchenEU',.05,(c,x,y,w,r)=>phoneUI(c,x,y,w,r,eur(v),0,''));c.restore()
  kw(c,t,B.n300,B.n400-.05,'300 €',1500,300,130,'#fff');kw(c,t,B.n400,cuts[3],'400 €',1500,300,150,'#fff')}
 if(i===3)kitchen(c,t,mix(1.3,1.4,smooth(u)),1400,mix(900,930,smooth(u)),B,{frozen:1,face:'surprised',wface:'listening'})
 if(i===4){const v=view2(c,'kitchenEU',mix(2.2,2.4,smooth(u)),1300+(KCLOCK[0]-1300)/.55,930+(KCLOCK[1]+40-930)/.55);lookBg(c,L);v.far(()=>wallClock(c,t,B));lookChars(c,L)
  kw(c,t,B.sie+.3,cuts[5],'8:'+String(floor(mins(t,B))).padStart(2,'0'),960,880,110,'#fff')}
 if(i===5){const blink=t>B.bl+.35&&t<B.bl+.5
  kitchen(c,t,mix(2.3,2.45,smooth(u)),BX+60,mix(950,960,u),B,{frozen:1,blink,face:t>B.bl+.5?'shocked':'surprised',wbark:t>B.bl&&t<B.bl+.5})
  kw(c,t,B.zw,B.bl-.05,'20 MINUTEN',960,170,110,'#fff')
  if(t>B.bl)burst(c,1560,330,.45,'WUFF!',t-B.bl)}
 const sc=t-cuts[i];if(i>0&&sc<.1){c.save();c.globalAlpha=(.1-sc)/.1*.3;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
export const sfx=()=>{const B:any=beats({t0:T.s('kitchen')-2.2}),o:any[]=[]
 o.push([B.t0+.15,'whoosh',.3],[B.t0+.75,'thud',.4],[B.fr,'boing',.6],[B.fr+.05,'pop',.5],[B.fr+.7,'thud',.3],[B.sitzt-.15,'whoosh',.25],[B.n300-.12,'whoosh',.3])
 for(let k=0;k<12;k++)o.push([B.n300+k*(B.n400-B.n300)/12,'click',.35])
 o.push([B.n400,'coin',.4],[B.wu-.1,'whoosh',.25]);for(let k=0;k<10;k++)o.push([B.sie+k*.25,'click',.25])
 o.push([B.zw-.15,'whoosh',.25],[B.bl,'bark',.9],[B.bl+.4,'boing',.3])
 return o}
