// Segment K (train) — delay announcement, countdown 12:00 → 07:00, no way out, no network; the sun comes out (overcast → gold).
import {T} from '../T'
import {world,shadow,text} from '../../core/style'
import {bruno} from '../../core/actors'
import {extra} from '../../core/friends'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,kw,burst,light} from '../kit'
import {lookBg,lookChars} from '../look'
import {phoneUI,phoneInsert,hud,eur} from '../ui'
import '../loc/platformEU'
export const lines=["delay", "delay2"]
const INK='#211424',FY=1010,BX=960
const mmss=(s)=>{s=max(0,floor(s));return String(floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
// ceiling speaker with sound waves (screen space)
function speaker(c,t,on,x=1330,y=120){c.save();c.translate(x,y);c.lineWidth=7;c.strokeStyle=INK;c.lineJoin='round'
 c.beginPath();c.roundRect(-70,-45,140,90,14);c.fillStyle='#cfd3dc';c.fill();c.stroke();for(let k=0;k<4;k++){c.beginPath();c.moveTo(-45,-25+k*16);c.lineTo(45,-25+k*16);c.lineWidth=5;c.stroke()}
 if(on>0){c.globalAlpha=clamp(on);c.lineWidth=8;c.strokeStyle='#ffcf3f';for(let k=0;k<3;k++){const r=60+k*34+((t*60)%34);c.beginPath();c.arc(40,10,r,-.6,.6);c.stroke()}}
 c.restore()}
function sunbeams(c,a,t){if(a<=0)return;c.save();c.globalCompositeOperation='lighter'
 const beam=(x0,x1,dx,al)=>{const g=c.createLinearGradient(0,0,0,1080);g.addColorStop(0,'#ffd27a');g.addColorStop(1,'#ffd27a00');c.globalAlpha=a*al;c.fillStyle=g;c.beginPath();c.moveTo(x0,-20);c.lineTo(x1,-20);c.lineTo(x1+dx,1100);c.lineTo(x0+dx,1100);c.closePath();c.fill()}
 beam(60,300,520,.35);beam(380,520,480,.22);beam(1500,1720,-520,.3);beam(1760,1900,-460,.2)
 light(c,200,60,500,'#ffe2a0',a*.45);light(c,1720,60,500,'#ffe2a0',a*.4);c.restore()}
function scene(c,t,p,Z,fx,fy,L,o){ // train interior wide/zoomed; o = {face,pose,sun}
 c.save();const sway=2*sin(t*2.3);c.translate(960,540);c.scale(Z,Z);c.translate(-fx,-fy+sway)
 const front=world(c,'train',true,p);c.restore()
 c.save();lookBg(c,L);c.restore()
 c.save();c.translate(960,540);c.scale(Z,Z);c.translate(-fx,-fy+sway)
 shadow(c,1080,770,50);extra(c,1080,770,360,2.5,0);shadow(c,850,740,45);extra(c,850,740,320,4.3,3)
 shadow(c,BX,FY,110);bruno(c,BX,FY,640,t,{pose:o.pose||'phone',face:o.face})
 if(o.sweat)for(let k=0;k<3;k++){const ph=((t*.9+k*.33)%1),sx=BX+(k%2?95:-95),sy=FY-560+ph*120;c.save();c.globalAlpha=1-ph;c.beginPath();c.moveTo(sx,sy-14);c.quadraticCurveTo(sx+10,sy,sx,sy+8);c.quadraticCurveTo(sx-10,sy,sx,sy-14);c.fillStyle='#8fd0ff';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke();c.restore()}
 front();c.restore()
 lookChars(c,L);sunbeams(c,o.sun||0,t)}
export function draw(c,t,S){
 const tD=T.w('delay','Durchsage'),tV=T.w('delay','verzögert'),t12=T.w('delay2','zwölf')-.15,tD2=T.s('delay2')+1.86,t10=T.w('delay2','zehn'),t7=T.w('delay2','sieben'),tAu=T.w('delay2','Aussteigen'),tOn=T.w('delay2','Online'),tN=T.w('delay2','Kein'),tZ=T.w('delay2','zählst')
 const c1=T.w('delay','unsere')-.25,c2=t12-.25,c3=T.w('delay2','Die')-.2,c4=t7-.45,c5=tOn-.3,c6=T.w('delay2','sitzt')-.4
 const sunU=clamp((t-(tN-.2))/2.4),L={a:'overcast',b:'gold',u:sunU}
 const left=t<t7?720-(t-t12)*1.0:420-(t-t7)*1.0,label='NOCH '+mmss(left)
 const annA=(t>tD-.4&&t<T.e('delay')+.3)?1:(t>tD2-.2&&t<T.we('delay2','Minuten',2)+.3)?1:0
 if(t<c1){ // S1 wide: standing in the aisle, the announcement
  const u=(t-S.t0)/(c1-S.t0);scene(c,t,mix(.25,.45,u),mix(1.0,1.06,smooth(u)),960,560,L,{face:t<tD?'neutral':'curious'})
  speaker(c,t,annA);burst(c,1560,320,.8,'DURCHSAGE',t-tD)
 }else if(t<c2){ // S2 close on Bruno: 'verzögert'
  const u=(t-c1)/(c2-c1);scene(c,t,.5,mix(1.55,1.7,smooth(u)),960,mix(560,540,u),L,{face:t<tV?'curious':'shocked'})
  speaker(c,t,annA,1640,110)
 }else if(t<c3){ // S3 phone: 4.280 €, NOCH 12:00
  phoneInsert(c,t,'platformEU',.35,(c,x,y,w,r)=>phoneUI(c,x,y,w,r,eur(5000-left),0,label))
 }else if(t<c4){ // S4 wide: second announcement +10 min
  const u=(t-c3)/(c4-c3);scene(c,t,mix(.6,.75,u),mix(1.08,1.16,smooth(u)),960,540,L,{face:t<t10?'worried':'scared'})
  speaker(c,t,annA);kw(c,t,t10,c4+.2,'+10 MIN',1500,420,150,'#ff3b4a');hud(c,label,false,330,140)
 }else if(t<c5){ // S5 medium: 07:00, can't get out
  const u=(t-c4)/(c5-c4);scene(c,t,mix(.45,.4,u),mix(1.35,1.48,smooth(u)),960,560,L,{pose:t>tAu-.1?'panic':'phone',face:'scared'})
  hud(c,label,true)
 }else if(t<c6){ // S6 phone: KEIN NETZ
  phoneInsert(c,t,'platformEU',.35,(c,x,y,w,r)=>phoneUI(c,x,y,w,r,eur(5000-left),0,t<tN?'LÄDT …':'KEIN NETZ'))
  kw(c,t,tN,c6+.2,'KEIN NETZ',1500,330,120,'#ff3b4a')
  if(sunU>0){c.save();c.globalAlpha=sunU*.5;c.globalCompositeOperation='soft-light';c.fillStyle='#ffd080';c.fillRect(0,0,1920,1080);c.restore()}
 }else{ // S7 close: sweating, counting along — the sun comes through the windows
  const u=(t-c6)/(S.t1-c6);scene(c,t,mix(.55,.6,u),mix(1.6,1.75,smooth(u)),960,540,L,{face:'worried',sweat:1,sun:sunU})
  hud(c,label,true)
 }
 const sc=[c1,c2,c3,c4,c5,c6].map(x=>t-x).filter(x=>x>=0&&x<.12);if(sc.length){c.save();c.globalAlpha=(.12-sc[0])/.12*.4;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
export const sfx=():any[]=>{const tD=T.w('delay','Durchsage'),t12=T.w('delay2','zwölf'),c3=T.w('delay2','Die')-.2,t7=T.w('delay2','sieben'),o:any[]=[]
 o.push([T.s('delay')-2.2,'train',.4],[tD-.35,'ring_bell',.5,.3],[tD,'radio',.4,.3],[T.w('delay','verzögert'),'boing',.3],[t12-.4,'whoosh',.3],[t12,'pager',.5],
  [c3,'whoosh',.3],[c3+.1,'ring_bell',.5,.3],[c3+.2,'radio',.4,.3],[T.w('delay2','zehn'),'beep',.5],[t7-.45,'whoosh',.3],[t7,'alarm',.35],[T.w('delay2','Aussteigen'),'thud',.5],[T.w('delay2','Online')-.3,'whoosh',.3],
  [T.w('delay2','Kein'),'static',.5],[T.w('delay2','Kein')+.4,'sparkle',.3],[T.w('delay2','sitzt')-.4,'whoosh',.3])
 for(let k=0;k<4;k++)o.push([T.w('delay2','zählst')-1+k*.6,'click',.4])
 return o}
