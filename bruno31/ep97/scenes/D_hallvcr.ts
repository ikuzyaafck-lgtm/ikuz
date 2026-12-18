// Segment D (hall97, VCR side): the video recorder blinks 00:00, Bruno presses buttons, nothing; Wurst tilts her head
import {T} from '../T'
import '../loc/hall97'
import {bruno,wurst} from '../../core/actors'
import {shadow,text} from '../../core/style'
import {view,sin,cos,PI,clamp,smooth,mix,kw,burst} from '../kit'
import {shot,walk,hand,insertBg,blink,INK} from './a1kit'
export const lines=["vcr"]
const BX=1270,FY=1440
const rows=(S)=>{const w=T.w,we=T.we
 return [[S.t0,'hall97',1.05,1.1,1550,1450,960,960,3],
  [T.s('vcr'),'hall97',1.55,1.62,1150,1130,1070,1060,8],
  [w('vcr','Videorekorder'),'vcrins'],
  [we('vcr','immer')+.2,'hall97',1.5,1.58,1080,1060,1075,1065,7],
  [w('vcr','Sogar')-.1,'hall97',1.75,1.85,1170,1150,1130,1130,8]]}
const presses=()=>{const a=T.we('vcr','immer')+.5,b=T.w('vcr','Wirklich');const o:number[]=[];for(let x=a;x<b-.2;x+=.55)o.push(x);return o}
function display(c,t,x,y,s,pressed){
 c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.roundRect(-68,-20,136,40,6);c.fillStyle='#0d1210';c.fill()
 c.font='900 30px monospace';c.textAlign='center';c.textBaseline='middle'
 c.fillStyle='#ff4a3a';if(pressed)c.fillText('--:--',0,2);else if(blink(t))c.fillText('00:00',0,2)
 c.restore()}
function vcrInsert(c,t,a,b){
 insertBg(c,'hall97',-600,-500,.3)
 c.save();c.translate(960,560+(1-smooth((t-a)/.35))*300);c.rotate(-.03);c.lineJoin='round';c.lineWidth=12;c.strokeStyle=INK
 c.beginPath();c.roundRect(-820,-230,1640,460,40);c.fillStyle='#2e3038';c.fill();c.stroke()
 c.beginPath();c.roundRect(-760,-150,640,90,16);c.fillStyle='#14161c';c.fill();c.lineWidth=8;c.stroke()   // cassette slot
 c.beginPath();c.roundRect(60,-170,640,230,26);c.fillStyle='#0d1210';c.fill();c.stroke()
 c.font='900 170px monospace';c.textAlign='center';c.textBaseline='middle'
 if(blink(t)){c.shadowColor='#ff3a2a';c.shadowBlur=40;c.fillStyle='#ff4a3a';c.fillText('00:00',380,-52)}else{c.fillStyle='#3a1414';c.fillText('88:88',380,-52)}
 c.shadowBlur=0
 for(let k=0;k<6;k++){c.beginPath();c.roundRect(-740+k*130,40,100,60,14);c.fillStyle='#8a8f9c';c.fill();c.lineWidth=7;c.stroke()}
 ;['◀◀','▶','▶▶','■','●','▲'].forEach((s,k)=>text(c,s,-690+k*130,140,34,'#d8dbe4'))
 c.beginPath();c.arc(640,140,26,0,2*PI);c.fillStyle='#e5484d';c.fill();c.lineWidth=7;c.stroke()
 c.restore()}
export function draw(c,t,S){
 const R=rows(S),sh=shot(t,R,S.t1),w=T.w,we=T.we
 if(sh.kind==='vcrins'){vcrInsert(c,t,sh.a,sh.b);kw(c,t,w('vcr','null'),sh.b,'00:00',960,900,190,blink(t)?'#ff6b5a':'#fff');return}
 const v=view(c,sh.kind,sh.Z,sh.fx,sh.fy,sh.bl), P=presses(), so=w('vcr','Sogar'), ni=w('vcr','nicht')
 const pr=P.find(p=>t>p&&t<p+.3)
 v.mid(()=>{
  display(c,t,1050,1009,1,!!pr)
  const [bx,bm]=walk(t,S.t0+.1,T.s('vcr')-.2,2150,BX)
  const pressing=P.length>0&&t>P[0]-.15&&t<w('vcr','Wirklich')
  const pose=bm?'walk':pressing?(pr?'point':'idle'):t>w('vcr','spät')&&t<w('vcr','spät')+1.2?'shrug':t>w('vcr','Wirklich')&&t<so?'shrug':'idle'
  const face=bm?'neutral':t<w('vcr','Videorekorder')?'curious':pressing?(pr?'annoyed':'think'):t<so?'annoyed':t<ni?'think':'surprised'
  shadow(c,bx,FY,150);bruno(c,bx,FY,640,t,{pose,face,flip:true})
  // Wurst follows, sits by the cabinet, tilts her head at the blinking clock
  const [wx,wm]=walk(t,S.t0+.5,T.s('vcr')+.4,2400,1060)
  const tilt=t>so?.16*sin(clamp((t-so)/.4)*PI/2)*(t>ni?-1:1):0
  shadow(c,wx,FY,90);c.save();c.translate(wx,FY);c.rotate(tilt);wurst(c,0,0,185,t,{pose:wm?'walk':'idle',face:t>ni?'surprised':t>so?'listening':'neutral',flip:true});c.restore()
  if(t>ni)text(c,'?',wx-120,FY-280-10*sin(t*5),90,'#ffe14d',14,'#211424')
 })
 if(sh.Z<1.4)v.front()
 if(pr)burst(c,560,260,.4,'KLICK!',t-pr)
 kw(c,t,w('vcr','niemand',2),we('vcr','niemand',2)+.9,'NIEMAND',520,170,130)
}
export const sfx=():any[]=>{
 const w=T.w,t0=T.s('vcr')-2.2,o:any[]=[]
 for(let k=0;k<6;k++)o.push([t0+.15+k*.33,'step',.35])
 for(const r of rows({t0}).slice(1))o.push([r[0],'whoosh',.3])
 for(let k=0;k<4;k++)o.push([w('vcr','null')+k*.62,'beep',.35])
 for(const p of presses())o.push([p,'button',.6],[p+.25,'beep',.3])
 o.push([w('vcr','niemand',2),'pop',.4],[w('vcr','Sogar'),'boing',.3],[w('vcr','nicht'),'bark',.5])
 return o}
