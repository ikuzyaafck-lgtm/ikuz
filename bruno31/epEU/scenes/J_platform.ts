// Segment J (day2) — Tag zwei, overcast platform: Bruno's plan (no more dog food, wait to 4.500 €, buy the TV), train arrives, he boards.
import {T} from '../T'
import {shadow,text} from '../../core/style'
import {bruno} from '../../core/actors'
import {extra} from '../../core/friends'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,kw,burst,view2,light} from '../kit'
import {lookBg,lookChars} from '../look'
import {phoneUI,phoneInsert,eur} from '../ui'
import {BOARD,trainCar,TRACK} from '../loc/platformEU'
import '../loc/platformEU'
export const lines=["day2"]
const INK='#211424',G=1400
// departure board rows (layer 0)
export function boardText(c,rows){rows.forEach((s,i)=>{c.save();c.font='800 40px Montserrat, sans-serif';c.textAlign='left';c.textBaseline='middle';c.fillStyle=i?'#cfe0ff':'#ffffff';c.fillText(s,BOARD.x+215,BOARD.y+62+i*60,BOARD.w-240);c.restore()})}
// thought bubble with a drawing fn(c) in a 300×220 box centred at 0,0
export function thought(c,x,y,a,fn,d=-1){if(a<=0)return;c.save();c.globalAlpha=clamp(a);c.translate(x,y);c.scale(.6+.4*smooth(a),.6+.4*smooth(a));c.lineWidth=8;c.strokeStyle=INK;c.fillStyle='#fffaf0'
 for(const [dx,dy,r] of [[-150,150,18],[-120,120,26]]){c.beginPath();c.arc(-d*(dx-60),dy+40,r,0,2*PI);c.fill();c.stroke()}
 c.beginPath();for(let i=0;i<12;i++){const an=i/12*2*PI;c.arc(cos(an)*170,sin(an)*110,62,an-1.2,an+1.2)}c.closePath();c.fill();c.stroke();c.beginPath();c.ellipse(0,0,175,115,0,0,2*PI);c.fill();fn(c);c.restore()}
export function dogBag(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=7;c.strokeStyle=INK;c.beginPath();c.moveTo(-60,-80);c.lineTo(60,-80);c.lineTo(72,80);c.lineTo(-72,80);c.closePath();c.fillStyle='#d8a050';c.fill();c.stroke()
 c.fillStyle='#b07a30';c.fillRect(-62,-80,124,24);c.strokeRect(-62,-80,124,24);c.beginPath();c.ellipse(0,10,40,16,0,0,2*PI);c.fillStyle='#8a4a2a';c.fill();c.beginPath();c.ellipse(38,0,14,11,0,0,2*PI);c.fill()
 text(c,'WUFF',0,55,26,'#fff',0);c.restore()}
export function tvIcon(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=7;c.strokeStyle=INK;c.beginPath();c.roundRect(-120,-75,240,140,10);c.fillStyle='#15151f';c.fill();c.stroke()
 const g=c.createLinearGradient(-110,-65,110,55);g.addColorStop(0,'#3a7bff');g.addColorStop(1,'#c45bff');c.fillStyle=g;c.fillRect(-108,-63,216,116);c.beginPath();c.moveTo(-40,65);c.lineTo(40,65);c.lineTo(55,88);c.lineTo(-55,88);c.closePath();c.fillStyle='#3a3f4a';c.fill();c.stroke();c.restore()}
const cross=(c,a)=>{if(a<=0)return;c.save();c.lineCap='round';c.lineWidth=22;c.strokeStyle='#e5302a';const k=smooth(a);c.beginPath();c.moveTo(-110,-80);c.lineTo(-110+220*k,-80+160*k);c.stroke();if(a>.5){const k2=smooth((a-.5)*2);c.beginPath();c.moveTo(110,-80);c.lineTo(110-220*k2,-80+160*k2);c.stroke()}c.restore()}
export function draw(c,t,S){
 const L='overcast',tP=T.w('day2','Plan'),tH=T.w('day2','Hundefutter'),tW=T.w('day2','wartest'),t45=T.w('day2','viertausend'),tF=T.w('day2','Fernseher'),tZ=T.w('day2','Zug'),tSt=T.w('day2','steigst'),tG=T.w('day2','Genug'),t15=T.w('day2','Fünfzehn')
 const c1=tP-.3,c2=tW-.25,c3=tF+.85
 const board=(v)=>v.far(()=>boardText(c,['09:41   STADT','RE 2 · FAHRT 15 MIN']))
 if(t<c1){ // S1 wide: Bruno walks onto the platform, checks the phone
  const u=(t-S.t0)/(c1-S.t0),v=view2(c,'platformEU',mix(1.15,1.25,smooth(u)),mix(1000,1150,smooth(u)),960)
  lookBg(c,L);board(v)
  const bx=mix(-100,1050,smooth((t-S.t0)/2.6)),walk=t<S.t0+2.5
  v.mid(()=>{shadow(c,1620,1330,80);extra(c,1620,1330,580,2.2,2);shadow(c,380,1300,80);extra(c,380,1300,560,4.1,3)
   shadow(c,bx,G,110);bruno(c,bx,G,650,t,{pose:walk?'walk':'phone',face:walk?'neutral':'curious'})})
  v.front();lookChars(c,L)
  kw(c,t,T.s('day2'),c1,'TAG 2',960,200,170)
 }else if(t<c2){ // S2 medium: the plan — thought bubble: no more dog food
  const u=(t-c1)/(c2-c1),v=view2(c,'platformEU',mix(1.6,1.72,smooth(u)),mix(1150,1180,smooth(u)),1010)
  lookBg(c,L)
  v.mid(()=>{shadow(c,1050,G,110);bruno(c,1050,G,650,t,{pose:'phone',face:t<tH?'think':'annoyed'})})
  v.front();lookChars(c,L)
  thought(c,480,330,(t-tP)/.3,(c)=>{dogBag(c,0,0,1);cross(c,(t-tH)/.4)},1)
 }else if(t<c3){ // S3 phone close-up: balance ticking, goal 4.500 € → the TV
  const bal=3600+floor(t-c2)*3
  phoneInsert(c,t,'platformEU',.15,(c,x,y,w,r)=>phoneUI(c,x,y,w,r,eur(bal),0,'ZIEL 4.500 €'))
  kw(c,t,t45,c3,'4.500 €',1520,330,150)
  if(t>tF-.2){thought(c,1480,760,(t-tF+.2)/.3,(c)=>tvIcon(c,0,0,1));kw(c,t,tF,c3,'FERNSEHER',1480,980,90)}
 }else{ // S4 train arrives, doors open, Bruno boards, doors close, train leaves
  const u=(t-c3)/(S.t1-c3),v=view2(c,'platformEU',mix(1.12,1.22,smooth(u)),mix(1250,1330,smooth(u)),950)
  lookBg(c,L);board(v)
  const arr=clamp((t-(c3-1.2))/2.0),off=2600*(1-arr)**2-1800*clamp((t-(S.t1-.6))/1.2)**2
  const open=clamp((t-(c3+.75))/.5)*(1-clamp((t-(tG+.35))/.45)),dx=1350+off
  const walkU=clamp((t-tSt+.1)/1.4),inside=t>tSt+1.3
  const [x0,y0,s0]=v.tr(0),[x1,y1,s1]=v.tr(1)
  const mx=mix(820,(x0+dx*s0-x1)/s1,smooth(walkU)),my=mix(1390,1180,smooth(walkU)),mh=mix(650,560,smooth(walkU))
  v.far(()=>trainCar(c,dx-1500,dx+1500,dx,open,0,inside?(ddx,fy,dw,dh)=>{const h=mh*s1/s0;bruno(c,ddx,fy-6,h,t,{pose:'idle',face:t>tG-.1?'smug':'curious'})}:null))
  v.mid(()=>{shadow(c,2250,1330,80);extra(c,2250,1330,580,2.2,2);if(!inside){shadow(c,mx,my,100);bruno(c,mx,my,mh,t,{pose:walkU>0&&walkU<1?'walk':'phone',face:'curious',flip:false})}})
  v.front();lookChars(c,L)
 }
 const sc=[c1,c2,c3].map(x=>t-x).filter(x=>x>=0&&x<.12);if(sc.length){c.save();c.globalAlpha=(.12-sc[0])/.12*.4;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
export const sfx=():any[]=>{const s0=T.s('day2')-2.2,tF=T.w('day2','Fernseher'),c3=tF+.85,tG=T.w('day2','Genug'),o:any[]=[]
 for(let k=0;k<6;k++)o.push([s0+.1+k*.42,'step',.3,-.6+k*.12])
 o.push([T.w('day2','Plan')-.3,'whoosh',.3],[T.w('day2','Plan'),'pop',.5],[T.w('day2','Hundefutter')+.1,'boing',.4],[T.w('day2','wartest')-.25,'whoosh',.3],[T.w('day2','viertausend'),'pager',.5],[tF-.2,'pop',.5],
  [c3-1.6,'train',.9,.4],[c3-.2,'brakes',.6,.3],[c3+.75,'door',.6],[T.w('day2','steigst'),'step',.3],[T.w('day2','steigst')+.5,'step',.3],[tG+.35,'door',.6],[T.e('day2'),'engine',.5,-.3])
 return o}
