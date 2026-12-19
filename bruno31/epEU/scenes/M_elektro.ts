// Segment M (store, till) — electronics store by day: Bruno points at the biggest TV, the cashier scans sooo slowly,
// 'Tüte?', countdown 10 · 7 · 5 · 4 · 3 · 2 on the words, Bruno slams the phone on the terminal.
import {T} from '../T'
import {shadow,text} from '../../core/style'
import {bruno} from '../../core/actors'
import {extra} from '../../core/friends'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,kw,burst,view2,light} from '../kit'
import {hud} from '../ui'
import {COUNTER,TERM} from '../loc/shopEU'
import '../loc/shopEU'
import {cbox} from './I_courier'
export const lines=["store","till"]
const INK='#211424',G=1440
// the TV box (x = centre, y = bottom), s = scale
export function tvBox(c,x,y,s=1){cbox(c,x,y,560*s,380*s,(w,h)=>{c.fillStyle='#15151f';c.fillRect(50*s,50*s,w-100*s,h-120*s);c.strokeRect(50*s,50*s,w-100*s,h-120*s)
 const g=c.createLinearGradient(0,50*s,0,h-70*s);g.addColorStop(0,'#3a7bff');g.addColorStop(1,'#c45bff');c.fillStyle=g;c.fillRect(62*s,62*s,w-124*s,h-144*s)
 text(c,'85"',w/2,h/2-30*s,80*s,'#fff',10*s,INK);text(c,'ULTRA HD',w/2,h-35*s,36*s,INK,0)})}
export function speech(c,x,y,s,a,tail=-1){if(a<=0)return;c.save();c.globalAlpha=clamp(a);c.translate(x,y);const k=.7+.3*smooth(a);c.scale(k,k);c.font='900 54px Montserrat, sans-serif';const w=c.measureText(s).width+70
 c.lineWidth=8;c.strokeStyle=INK;c.fillStyle='#fffaf0';c.beginPath();c.roundRect(-w/2,-55,w,110,40);c.fill();c.stroke();c.beginPath();c.moveTo(tail*30,50);c.lineTo(tail*70,110);c.lineTo(tail*-10,52);c.fill();c.stroke()
 c.fillRect(-w/2+10,40,w-20,14);text(c,s,0,4,54,INK,0);c.restore()}
function bigTV(c,t){c.save();c.lineJoin='round';c.lineWidth=8;c.strokeStyle=INK
 c.beginPath();c.roundRect(90,1150,560,170,10);c.fillStyle='#8a96a8';c.fill();c.stroke()
 c.beginPath();c.roundRect(60,640,620,420,14);c.fillStyle='#15151f';c.fill();c.stroke();c.fillStyle='#3a3f4a';c.fillRect(320,1060,100,90);c.strokeRect(320,1060,100,90)
 const g=c.createLinearGradient(80,660,660,1040);g.addColorStop(0,'#2fd0e0');g.addColorStop(.5+.2*sin(t*.8),'#3a7bff');g.addColorStop(1,'#c45bff');c.fillStyle=g;c.fillRect(80,660,580,380)
 c.globalAlpha=.35;c.fillStyle='#fff';c.beginPath();c.moveTo(120,1000);c.lineTo(300,680);c.lineTo(380,680);c.lineTo(200,1000);c.fill();c.globalAlpha=1
 c.beginPath();c.roundRect(470,1170,200,90,10);c.fillStyle='#ffcf3f';c.fill();c.stroke();text(c,'4.900 €',570,1216,40,INK,0)
 c.beginPath();c.roundRect(150,560,440,70,10);c.fillStyle='#e5302a';c.fill();c.stroke();text(c,'XXL 85 ZOLL',370,596,40,'#fff',0)
 c.restore()}
function cover(c){c.save();c.lineWidth=6;c.strokeStyle=INK;c.beginPath();c.roundRect(1885,985,150,128,8);c.fillStyle='#2b3a8a';c.fill();c.stroke()
 for(let k=0;k<4;k++){c.fillStyle=['#ffcf3f','#e5302a','#4fd17a','#2fb8d0'][k];c.fillRect(1900+k*33,1030,24,60);c.strokeRect(1900+k*33,1030,24,60)}text(c,'AKKUS',1960,1008,22,'#fff',0);c.restore()}
function termScreen(c,s,col){c.save();c.lineWidth=6;c.strokeStyle=INK;c.lineJoin='round';c.beginPath();c.roundRect(1745,985,130,145,14);c.fillStyle='#2a2a38';c.fill();c.stroke()
 c.beginPath();c.roundRect(1757,997,106,62,6);c.fillStyle=col;c.fill();c.stroke();for(let a=0;a<3;a++)for(let b=0;b<2;b++){c.fillStyle='#8a96a8';c.fillRect(1765+a*34,1070+b*24,24,16)}
 c.fillStyle=INK;c.font='900 17px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';const L=s.split(' ');L.forEach((l,i)=>c.fillText(l,1810,1028+(i-(L.length-1)/2)*20,98));c.restore()}
export function draw(c,t,S){
 const tE=T.s('store'),tZ=T.w('store','zeigst'),tR=T.w('store','rennst'),tSc=T.w('till','scannt'),tLa=T.w('till','langsam'),tM=T.w('till','Möchten'),tBz=T.w('till','Bitte')
 const A=[[T.w('till','Zehn'),10],[T.w('till','Sieben'),7],[T.w('till','Fünf'),5],[T.w('till','Vier'),4],[T.w('till','Drei'),3],[T.w('till','Zwei'),2],[S.t1+.6,1.2]]
 let sec=A[0][1]+(A[0][0]-t);for(let i=0;i+1<A.length;i++)if(t>=A[i][0])sec=mix(A[i][1],A[i+1][1],clamp((t-A[i][0])/(A[i+1][0]-A[i][0])))
 const sl=max(0,Math.ceil(sec-.001)),lab='NOCH 00:'+String(sl).padStart(2,'0'),red=sl<=10
 const c1=tZ-.35,c2=T.s('till')-.2,c3=A[0][0]-.35,c4=tBz-.3,slam=A[5][0]+.4
 const boxX=t<tSc?1880:mix(1880,2110,clamp((t-tSc)/(slam-tSc))),onCounter=t>c2-.01
 const till=(v,bFace,bx,by=G,pose='phone')=>{v.mid(()=>{cover(c)
   shadow(c,2440,1250,70);extra(c,2440,1250,600,2.0,4)
   c.save();c.lineWidth=7;c.strokeStyle=INK;c.beginPath();c.roundRect(2300,1130,200,300,10);c.fillStyle='#5a6478';c.fill();c.stroke();c.beginPath();c.roundRect(2280,1110,240,40,8);c.fillStyle='#8a96a8';c.fill();c.stroke();c.restore()
   tvBox(c,boxX,1118,.72)
   if(t>tSc){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.6+.4*sin(t*20);c.fillStyle='#ff2030';c.fillRect(2040,1050,8,70);c.restore();light(c,2044,1085,90,'#ff2030',.5)}
   termScreen(c,t<tBz?'4.900 €':t<slam?'BITTE ZAHLEN':'…',t<tBz?'#9ff0b0':'#ffe07a')
   shadow(c,bx,G,110);bruno(c,bx,by,660,t,{pose,face:bFace})})}
 const sx=t>slam?60*smooth((t-slam)/.08):0
 if(t<c1){ // S1 wide: Bruno runs in, looks around
  const u=(t-S.t0)/(c1-S.t0),v=view2(c,'shopEU',mix(1.0,1.08,smooth(u)),mix(1250,1150,smooth(u)),960)
  const bx=mix(-250,1150,smooth((t-S.t0)/2.0)),run=t<S.t0+1.9
  v.mid(()=>{bigTV(c,t);cover(c);shadow(c,2440,1250,70);extra(c,2440,1250,600,2.0,4);shadow(c,bx,G,110);bruno(c,bx,G,660,t,{pose:run?'run':'idle',face:run?'scared':'surprised',flip:!run&&t>tE+.3})})
  v.front();hud(c,lab,red)
 }else if(t<c2){ // S2 points at the biggest TV, runs to the till
  const u=(t-c1)/(c2-c1),v=view2(c,'shopEU',mix(1.45,1.55,smooth(u)),mix(800,860,smooth(u)),1000)
  const run=t>tR-.1,bx=run?1000+900*(t-tR+.1):1000
  v.mid(()=>{bigTV(c,t);shadow(c,bx,G,110);bruno(c,bx,G,660,t,{pose:run?'run':'point',face:run?'scared':'surprised',flip:!run})})
  v.front();hud(c,lab,red)
  if(t>tZ)burst(c,420,250,.55,'DER DA!',t-tZ)
 }else if(t<c3){ // S3 the till: slow scanning
  const u=(t-c2)/(c3-c2),v=view2(c,'shopEU',mix(1.4,1.5,smooth(u)),mix(1880,1910,smooth(u)),920)
  till(v,t<tLa?'worried':'annoyed',1480);v.front();hud(c,lab,red,330,140)
 }else if(t<c4){ // S4 tighter: 10 … 'Tüte?' … 7 … 5
  const u=(t-c3)/(c4-c3),v=view2(c,'shopEU',mix(1.55,1.65,smooth(u)),mix(1900,1920,smooth(u)),880)
  till(v,t<A[1][0]?'worried':'scared',1480);v.front();hud(c,lab,true,330,140)
  const [x1,y1,s1]=v.tr(1);speech(c,x1+2240*s1,y1+640*s1,'TÜTE?',(t-tM)/.25,1)
  for(const [ta,n] of A.slice(0,3))kw(c,t,ta,ta+.95,String(n),1000,230,260,'#ff3b4a')
 }else{ // S5 terminal close-up: BITTE ZAHLEN, 4 · 3 · 2 … SLAM
  const u=(t-c4)/(S.t1-c4),sh=t>slam&&t<slam+.3?14*sin(t*90):0,v=view2(c,'shopEU',mix(1.95,2.15,smooth(u)),mix(1660,1700,smooth(u)),mix(930,950,smooth(u)))
  c.save();c.translate(sh,sh*.5);till(v,t<slam?'scared':'annoyed',1480+sx,G+(t>slam?42*smooth((t-slam)/.08):0));v.front();c.restore()
  hud(c,lab,true,330,140)
  for(const [ta,n] of A.slice(3,6))kw(c,t,ta,ta+1,String(n),1450,330,300,'#ff3b4a')
  if(t>slam&&t<slam+.15){c.save();c.globalAlpha=(slam+.15-t)/.15*.6;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}
 }
 const sc=[c1,c2,c3,c4].map(x=>t-x).filter(x=>x>=0&&x<.12);if(sc.length){c.save();c.globalAlpha=(.12-sc[0])/.12*.4;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
export const sfx=():any[]=>{const s0=T.s('store')-2.2,o:any[]=[],Z=[['Zehn'],['Sieben'],['Fünf'],['Vier'],['Drei'],['Zwei']].map(([w])=>T.w('till',w))
 o.push([s0+.1,'door',.6,-.6]);for(let k=0;k<7;k++)o.push([s0+.2+k*.25,'step',.3,-.6+k*.12])
 o.push([T.w('store','zeigst'),'pop',.5],[T.w('store','zeigst')-.35,'whoosh',.3],[T.w('store','rennst'),'whoosh',.4],[T.s('till')-.2,'whoosh',.3])
 for(let k=0;k<4;k++)o.push([T.w('till','rennst')+k*.25,'step',.3])
 o.push([T.w('till','scannt'),'beep',.25],[T.w('till','langsam'),'beep',.2],[T.w('till','Möchten'),'pop',.4],[T.w('till','Bitte'),'beep',.4])
 Z.forEach((z,i)=>o.push([z,'click',.6],[z+.02,'beep',i>2?.35:.2]))
 o.push([Z[5]+.4,'thud',.9],[Z[5]+.42,'crash',.3])
 return o}
