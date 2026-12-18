// Segment K (busstop): paper timetable, no live position, the bus leaves behind Bruno's back. Owner: agent 3.
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {shadow} from '../../core/style'
import {sin,cos,PI,max,min,clamp,smooth,mix,burst,kw} from '../kit'
import '../loc/busstop97'
import {stop,bus} from '../loc/busstop97'
import {pick,cam,insertBG,arm,finger,SKIN,INK} from './kit3'
export const lines=["busstop"]
const ID='busstop'
const B=()=>({s:T.s(ID),wo:T.w(ID,'Wo'),ke:T.w(ID,'Keine'),er:T.w(ID,'Er'),ko2:T.w(ID,'kommt',2),ge:T.w(ID,'gerade',2),weg:T.w(ID,'weg'),e:T.e(ID)})
// bus front x over time (dir -1: drives left)
function busX(t,b){const arr=b.er-.4,stopAt=b.ko2+.2,dep=b.ge
 if(t<arr)return 99999; if(t<stopAt)return mix(LWX+300,1150,smooth((t-arr)/(stopAt-arr))*.6+.4*((t-arr)/(stopAt-arr)))
 if(t<dep)return 1150; const d=t-dep;return 1150-220*d*d-120*d}
const LWX=2600
function timetable(c,t,b){
 insertBG(c,'busstop97',-200,-80)
 c.save();c.translate(960,560+10*sin(t*1.3));c.rotate(-.04);c.lineJoin='round'
 c.lineWidth=12;c.strokeStyle=INK;c.beginPath();c.roundRect(-560,-430,1120,860,20);c.fillStyle='#fffaf0';c.fill();c.stroke()
 c.beginPath();c.roundRect(-560,-430,1120,130,20);c.fillStyle='#2e9a4a';c.fill();c.stroke()
 c.font='900 72px Montserrat, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('LINIE 7',0,-365)
 c.font='800 46px monospace';c.fillStyle='#2a2238'
 for(let r=0;r<6;r++){c.textAlign='left';c.fillText(String(6+r*2).padStart(2,'0'),-500,-230+r*105);for(let k=0;k<4;k++)c.fillText(String(k*15+7).padStart(2,'0'),-340+k*200,-230+r*105)
  c.lineWidth=3;c.beginPath();c.moveTo(-520,-180+r*105);c.lineTo(520,-180+r*105);c.stroke()}
 c.restore()
 // finger slides along the rows
 const u=clamp((t-b.wo)/(b.ke-b.wo)),tx=960+mix(-380,420,(u*2.2)%1),ty=560-232+floor2(u*2.2)*105+30
 arm(c,tx+560,1320,tx+64,ty+230,170);finger(c,tx+64,ty+176,-.35,1.1)
}
const floor2=(x)=>Math.floor(x)
export function draw(c,t,S){
 const b=B(),W=1920,H=1080
 const SH=[[S.t0,'busstop97',1.0,1.06,1560,1500,925,3],[b.wo,'ins'],[b.ke,'busstop97',1.65,1.75,1860,1880,1110,9],
  [b.er,'busstop97',1.12,1.2,1500,1440,925,4],[b.ge-.35,'busstop97',1.0,1.04,1650,1500,925,3]] as any
 const P=pick(t,SH,S.t1),s=P.s
 if(s[1]==='ins'){timetable(c,t,b);return}
 const v=cam(c,s,P.e)
 v.mid(()=>{
  const bx=busX(t,b);if(bx<5000)bus(c,bx,1265,1.25,-1,t)
  stop(c)
  // Bruno: walks in from the right, reads the timetable (facing left), turns + runs a few steps after the bus
  const h=620,arrive=max(S.t0+1.8,b.s+.6)
  let x=mix(2720,1880,smooth((t-S.t0)/max(.5,arrive-S.t0))),pose='walk',face='curious'
  if(t>=arrive){pose='idle';face='think'}
  if(t>=b.ke&&t<b.er){pose='shrug';face='worried'}
  if(t>=b.er&&t<b.weg){pose='idle';face='think'}
  if(t>=b.weg){const d=t-b.weg;face=d<.2?'shocked':d<1.6?'panic':'annoyed';pose=d<.2?'panic':d<1.6?'run':'shrug';x=1880-420*smooth((d-.2)/1.4)}
  shadow(c,x,1462,150);bruno(c,x,1462,h,t,{pose,face,flip:true})
  // Wurst: trots behind, barks at the leaving bus
  const wd=t-b.weg,wx=t<b.weg?x+230:mix(2110,1680,smooth((wd-.15)/1.4)),bark=wd>.12&&wd<1.3
  shadow(c,wx,1466,100);wurst(c,wx,1466,180,t,{pose:t<arrive||(wd>.15&&wd<1.6)?(bark?'bark':'walk'):'idle',face:bark?'bark':wd>0?'surprised':'happy',flip:true})
  if(bark)burst(c,wx+190,1200,.7,'WUFF!',wd-.12)
 })
 v.front()
 kw(c,t,T.w(ID,'Papier'),b.wo-.1,'PAPIER',W*.5,H*.2,140)
 kw(c,t,T.w(ID,'App'),T.we(ID,'Ahnung')+.6,'KEINE APP',W*.3,H*.2,140)
 kw(c,t,b.weg,b.weg+1.6,'WEG!',W*.3,H*.22,170)
}
export const sfx=():any[]=>{const b=B(),t0=b.s-2.2,o:any[]=[]
 for(let i=0;i<5;i++)o.push([t0+.2+i*.42,'step',.5,.2])
 o.push([b.wo,'whoosh',.6],[b.wo+.1,'paper',.8],[b.ke,'whoosh',.5],[T.w(ID,'App'),'pop',.6],[b.er,'whoosh',.5])
 o.push([b.er-.4,'engine',.5,.6],[b.ko2,'brakes',.6,.2],[b.ko2+.4,'door',.5],[b.ge-.3,'door',.4],[b.ge,'bus',.8,-.3],[b.weg,'pop',.7],[b.weg+.1,'whoosh',.5])
 for(let i=0;i<4;i++)o.push([b.weg+.25+i*.28,'step',.6,-.2])
 o.push([b.weg+.13,'bark',.9,-.1],[b.weg+.6,'bark',.8,-.2])
 return o}
