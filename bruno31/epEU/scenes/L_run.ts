// Segment L (arrive) — the train stops (03:00 left), station doors open, Bruno sprints past the bakery and the kiosk (dog food: no!).
import {T} from '../T'
import {world,shadow,text} from '../../core/style'
import {bruno} from '../../core/actors'
import {extra} from '../../core/friends'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,kw,burst,view2,light} from '../kit'
import {lookBg,lookChars} from '../look'
import {hud} from '../ui'
import {SDOOR,DOGSIGN,PGROUND} from '../loc/plazaEU'
import '../loc/plazaEU'
export const lines=["arrive"]
const INK='#211424',L='gold'
const mmss=(s)=>{s=max(0,floor(s));return String(floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function sdoors(c,open){const {x,y,w,h}=SDOOR;c.save();c.lineWidth=6;c.strokeStyle=INK;c.fillStyle='#3a3040';c.fillRect(x,y,w,h);c.fillStyle='#5a4a50';c.fillRect(x,y+h*.7,w,h*.3)
 const pw=w/2,o=open*pw*.9;for(const [px] of [[x-o],[x+pw+o]]){c.beginPath();c.rect(px,y,pw,h);c.fillStyle='rgba(156,203,226,.85)';c.fill();c.stroke();c.fillStyle='#ffffff55';c.fillRect(px+20,y+20,24,h-40)}
 c.restore()}
export function draw(c,t,S){
 const tH=T.w('arrive','hält'),t3=T.w('arrive','drei'),tT=T.w('arrive','Türen'),tR=T.w('arrive','rennst'),tB=T.w('arrive','Bäcker'),tK=T.w('arrive','Kiosk'),tN=T.w('arrive','Nicht'),tHF=T.w('arrive','Hundefutter')
 const c1=tT-.3,c2=T.w('arrive','Am')-.25,c3=tN-.35
 const left=180-(t-t3)
 if(t<c1){ // S1 in the train: it stops with a jolt
  const jolt=t>tH?Math.exp(-(t-tH)*5)*sin((t-tH)*14):0,Z=mix(1.35,1.45,(t-S.t0)/(c1-S.t0))
  c.save();c.translate(960,540);c.rotate(jolt*.02);c.scale(Z,Z);c.translate(-960+jolt*30,-560)
  const front=world(c,'train',true,.5);c.restore();lookBg(c,L)
  c.save();c.translate(960,540);c.rotate(jolt*.02);c.scale(Z,Z);c.translate(-960+jolt*30,-560)
  shadow(c,1080,770,50);extra(c,1080,770,360,2.5,0);shadow(c,960,1010,110);bruno(c,960,1010,640,t,{pose:'phone',face:t<tH?'worried':'surprised',tilt:-jolt*.15});front();c.restore()
  lookChars(c,L);c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.18;c.fillStyle='#ffb050';c.fillRect(0,0,1920,1080);c.restore()
  if(t>t3)hud(c,'NOCH '+mmss(left),true)
 }else if(t<c2){ // S2 station exit: glass doors open, Bruno bursts out
  const u=(t-c1)/(c2-c1),v=view2(c,'plazaEU',mix(1.3,1.38,smooth(u)),mix(760,860,smooth(u)),1000)
  lookBg(c,L);const op=clamp((t-T.w('arrive','gehen'))/.5);v.far(()=>sdoors(c,op))
  const bx=t<tR-.3?null:480+950*(t-tR+.3)
  v.mid(()=>{shadow(c,1230,PGROUND-30,80);extra(c,1230,PGROUND-30,590,t,4);if(bx!==null){shadow(c,bx,PGROUND,110);bruno(c,bx,PGROUND,650,t,{pose:'run',face:'scared'})}})
  v.front();lookChars(c,L);hud(c,'NOCH '+mmss(left),true)
 }else if(t<c3){ // S3 tracking: past the bakery, past the kiosk
  const bx=700+(t-c2)*720,v=view2(c,'plazaEU',1.25,min(1800,bx+180),1000)
  lookBg(c,L)
  v.mid(()=>{shadow(c,bx,PGROUND,110);bruno(c,bx,PGROUND,650,t,{pose:'run',face:'scared'})})
  v.front();lookChars(c,L);hud(c,'NOCH '+mmss(left),true)
 }else{ // S4 kiosk: the dog food offer — he swerves away
  const u=(t-c3)/(S.t1-c3),v=view2(c,'plazaEU',mix(1.3,1.36,smooth(u)),mix(1740,1800,smooth(u)),1010)
  lookBg(c,L)
  const k=clamp((t-c3)/(S.t1-c3)),bx=mix(1500,2700,k),sw=smooth(clamp((t-tN)/.5))*(1-smooth(clamp((t-tHF-.4)/.6))),by=PGROUND+60*sw
  v.far(()=>{if(t>tHF){const a=smooth((t-tHF)/.25),D=DOGSIGN,cx=D.x+D.w/2,cy=D.y+D.h/2+20;c.save();c.globalAlpha=a;c.lineWidth=20;c.strokeStyle='#e5302a';c.beginPath();c.arc(cx,cy,170,0,2*PI);c.stroke();c.beginPath();c.moveTo(cx-120,cy-120);c.lineTo(cx+120,cy+120);c.stroke();c.restore()}})
  v.mid(()=>{shadow(c,bx,by,110);bruno(c,bx,by,650,t,{pose:'run',face:t<tN?'worried':'scared',tilt:-.25*sw})})
  v.front();lookChars(c,L);hud(c,'NOCH '+mmss(left),true,330,140)
 }
 const sc=[c1,c2,c3].map(x=>t-x).filter(x=>x>=0&&x<.12);if(sc.length){c.save();c.globalAlpha=(.12-sc[0])/.12*.4;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}}
export const sfx=():any[]=>{const tH=T.w('arrive','hält'),tR=T.w('arrive','rennst'),c2=T.w('arrive','Am')-.25,o:any[]=[]
 o.push([T.s('arrive')-2,'train',.5],[tH-.4,'brakes',.7],[tH,'thud',.5],[T.w('arrive','drei'),'alarm',.35],[T.w('arrive','Türen')-.3,'whoosh',.3],[T.w('arrive','gehen'),'door',.6],[tR-.3,'whoosh',.5],[c2,'whoosh',.3],
  [T.w('arrive','Nicht')-.35,'whoosh',.3],[T.w('arrive','Nicht'),'boing',.5],[T.w('arrive','Hundefutter'),'beep',.4])
 for(let x=tR-.2;x<T.e('arrive')+.3;x+=.22)o.push([x,'step',.35,clamp((x-tR)/6)*1.4-.7])
 return o}
