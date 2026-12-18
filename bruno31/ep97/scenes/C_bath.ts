// Segment C (bath97): brushing teeth, thumb swipes the mirror (insert), hair dryer loud as a vacuum, gel hard as concrete (comb snaps)
import {T} from '../T'
import '../loc/bath97'
import {bruno,wurst} from '../../core/actors'
import {shadow} from '../../core/style'
import {view,sin,cos,PI,clamp,smooth,mix,kw,burst} from '../kit'
import {shot,walk,hand,insertBg,INK} from './a1kit'
export const lines=["bath"]
const BX=1250,FY=1440
const rows=(S)=>{const w=T.w,we=T.we
 return [[S.t0,'bath97',1.05,1.12,1250,1320,960,960,3],
  [T.s('bath'),'bath97',1.75,1.9,1360,1380,930,920,8],
  [w('bath','Daumen')-.1,'mirror'],
  [we('bath','Zahnpasta')+.5,'bath97',1.35,1.3,1520,1560,1070,1070,4],
  [w('bath','Haargel')-.15,'bath97',2.2,2.4,1300,1290,950,940,9]]}
function brush(c,t,x,y){ // toothbrush from the hand to the mouth, scrubbing
 const j=12*sin(t*28);c.save();c.lineCap='round';c.lineWidth=16;c.strokeStyle=INK;c.beginPath();c.moveTo(x,y);c.lineTo(BX+40+j,FY-438);c.stroke()
 c.lineWidth=9;c.strokeStyle='#3ad0ff';c.stroke();c.restore()
 for(let k=0;k<5;k++){c.beginPath();c.arc(BX+20+28*sin(k*2.1+t*3),FY-430+14*cos(k*1.7+t*4),9+4*sin(k),0,2*PI);c.fillStyle='#ffffff';c.fill();c.lineWidth=3;c.strokeStyle='#9fd8e8';c.stroke()}}
function dryer(c,t,x,y,on){ // pink hair dryer, nozzle to the right
 c.save();c.translate(x,y);c.rotate(on?.04*sin(t*50):0);c.lineJoin='round';c.lineWidth=7;c.strokeStyle=INK
 c.beginPath();c.roundRect(-20,-10,40,110,14);c.fillStyle='#ff7fa8';c.fill();c.stroke()
 c.beginPath();c.roundRect(-60,-60,170,80,34);c.fillStyle='#ff9fbf';c.fill();c.stroke()
 c.beginPath();c.roundRect(100,-48,50,56,10);c.fillStyle='#c9cfd8';c.fill();c.stroke()
 c.restore()
 if(on){c.save();c.lineCap='round';c.lineWidth=6;c.strokeStyle='#ffffffcc';for(let k=0;k<6;k++){const u=(t*2.5+k/6)%1,yy=y-30+(k-2.5)*22+u*(k-2.5)*18;c.globalAlpha=1-u;c.beginPath();c.moveTo(x+160+u*500,yy);c.lineTo(x+260+u*500,yy);c.stroke()}c.restore()}}
function comb(c,t,x,y,snap){
 const pieces=snap>0?[[-1,0],[1,1]]:[[0,0]]
 for(const [d,i] of pieces){c.save();c.translate(x+d*snap*120,y-snap*(i?160:40)+snap*snap*300);c.rotate(-.5+d*snap*3);c.lineWidth=5;c.strokeStyle=INK
  const x0=snap>0?(i?0:-70):-70,x1=snap>0?(i?70:0):70
  c.beginPath();c.rect(x0,-12,x1-x0,22);c.fillStyle='#3ad0ff';c.fill();c.stroke();for(let k=x0+8;k<x1;k+=12){c.beginPath();c.moveTo(k,10);c.lineTo(k,30);c.stroke()}c.restore()}}
function mirrorInsert(c,t,a,b){
 // (insert a..b)
 insertBg(c,'bath97',-900,-300,.3)
 c.save();c.translate(960,540);c.rotate(-.02);c.lineJoin='round'
 c.beginPath();c.roundRect(-720,-470,1440,940,30);c.fillStyle='#ffffff';c.fill();c.lineWidth=12;c.strokeStyle=INK;c.stroke()
 c.save();c.beginPath();c.roundRect(-680,-430,1360,860,20);c.clip()
 const g=c.createLinearGradient(-680,-430,680,430);g.addColorStop(0,'#cfeffc');g.addColorStop(.5,'#9ad3ec');g.addColorStop(1,'#e6f8ff');c.fillStyle=g;c.fillRect(-680,-430,1360,860)
 // Bruno's reflection (core model, mirrored), toothbrush foam
 c.globalAlpha=.85;bruno(c,-60,880,1500,t,{face:t<T.w('bath','Nur')?'curious':'annoyed',flip:true});c.globalAlpha=1
 c.fillStyle='#ffffff55';c.fillRect(-680,-430,1360,860)
 c.beginPath();c.moveTo(-600,-430);c.lineTo(-420,-430);c.lineTo(-680,-60);c.lineTo(-680,-300);c.closePath();c.fillStyle='#ffffff77';c.fill()
 // toothpaste smear left by two phone-style swipes (diagonal, lower right → upper left)
 const sw=(k)=>smooth(clamp((t-a-.35-k*1.0)/.45)), P0=[[620,320],[720,130]], P1=[[330,-230],[470,-330]]
 c.lineCap='round'
 for(const k of [0,1]){const u=sw(k);if(u<=0)continue;const [x0,y0]=P0[k],[x1,y1]=P1[k],x=mix(x0,x1,u),y=mix(y0,y1,u)
  c.lineWidth=96;c.strokeStyle='#ffffffee';c.beginPath();c.moveTo(x0,y0);c.lineTo(x,y);c.stroke()
  c.lineWidth=18;c.strokeStyle='#ff6f9fcc';c.beginPath();c.moveTo(x0+18,y0-10);c.lineTo(x+18,y-10);c.stroke()
  c.strokeStyle='#3ad0ffcc';c.beginPath();c.moveTo(x0-18,y0+10);c.lineTo(x-18,y+10);c.stroke()}
 c.restore()
 c.restore()
 // finger (tip at the end of the current swipe); comes in from the lower right
 const k=t<a+1.25?0:1,u=sw(k),[x0,y0]=P0[k],[x1,y1]=P1[k],inn=smooth(clamp((t-a)/.35))
 hand(c,960+mix(x0,x1,u)+(1-inn)*500,540+mix(y0,y1,u)+(1-inn)*400,-2.2,1.0)
}
export function draw(c,t,S){
 const R=rows(S),sh=shot(t,R,S.t1),w=T.w,we=T.we
 if(sh.kind==='mirror'){mirrorInsert(c,t,sh.a,sh.b)
  kw(c,t,w('bath','Zahnpasta'),sh.b,'NUR ZAHNPASTA',900,960,120);return}
 const v=view(c,sh.kind,sh.Z,sh.fx,sh.fy,sh.bl)
 const z0=w('bath','Zähne'),fo=w('bath','Föhn'),st=w('bath','Staubsauger'),hg=w('bath','Haargel'),be=w('bath','Beton')
 v.mid(()=>{
  // gel jar on the sink edge
  c.save();c.lineWidth=5;c.strokeStyle=INK;c.beginPath();c.roundRect(1340,1030,70,52,10);c.fillStyle='#9aa0a8';c.fill();c.stroke();c.beginPath();c.roundRect(1336,1020,78,16,6);c.fillStyle='#3ad0ff';c.fill();c.stroke()
  c.font='900 18px Montserrat';c.textAlign='center';c.fillStyle='#fff';c.fillText('GEL',1375,1062);c.restore()
  // Wurst: trots in after Bruno, then gets blown across the tiles by the dryer
  const [wx0,wm]=walk(t,S.t0+.3,T.s('bath')-.1,520,1700)
  const blow=smooth(clamp((t-st+.2)/1.1)), wx=wx0+blow*420
  const blown=t>st-.2&&t<we('bath','Staubsauger')+1.4
  shadow(c,wx,FY,90);wurst(c,wx,FY,185,t,{pose:wm?'walk':blown?'run':'idle',face:blown?'scared':t>be?'surprised':t>z0?'listening':'happy',flip:blown})
  // Bruno
  const [bx,bm]=walk(t,S.t0,T.s('bath')-.3,700,BX)
  const brushing=t>z0&&t<w('bath','Daumen')-.1, dry=t>fo&&t<hg-.2, combing=t>hg&&t<be+1.6
  const pose=bm?'walk':brushing||combing?'wave':dry?'point':'idle'
  const face=bm?'smile':brushing?'smug':dry?(t>st?'shocked':'neutral'):combing?(t<be?'proud':t<be+.7?'ouch':'stunned'):t>T.s('bath')?'curious':'smile'
  shadow(c,bx,FY,150);bruno(c,bx,FY,640,t,{pose,face})
  if(brushing)brush(c,t,bx+165,FY-490)
  if(dry)dryer(c,t,bx+215,FY-375,true)
  if(combing){const sn=clamp((t-be)/.8);comb(c,t,bx+150,FY-520+(t<be?12*sin(t*16):0),sn)}
 })
 if(sh.Z<1.5)v.front()
 if(t>st&&t<st+1.5)burst(c,1450,220,.55,'WRUUUMM!',t-st)
 if(t>be&&t<be+1.2)burst(c,1480,560,.45,'KNACK!',t-be)
 kw(c,t,be,we('bath','Beton')+1.2,'BETON',1420,200,150)
}
export const sfx=():any[]=>{
 const w=T.w,t0=T.s('bath')-2.2,o:any[]=[]
 for(let k=0;k<6;k++)o.push([t0+.15+k*.33,'step',.35])
 for(const r of rows({t0}).slice(1))o.push([r[0],'whoosh',.3])
 o.push([w('bath','Zähne'),'water',.5],[w('bath','Zähne')+.3,'rustle',.4],[w('bath','Daumen')+.3,'rustle',.5],[w('bath','Zahnpasta'),'pop',.5])
 o.push([w('bath','Föhn'),'hairdryer',.8],[w('bath','Staubsauger'),'hairdryer',.9],[w('bath','Staubsauger')+.3,'bark',.6])
 o.push([w('bath','Haargel'),'rustle',.4],[w('bath','Beton'),'crash',.6],[w('bath','Beton')+.05,'pop',.5])
 return o}
