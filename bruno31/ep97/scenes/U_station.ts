// Segment U (run + station): hang up → "2 BRUNNEN / 0 MÖGLICHKEITEN" → location pin pops ("Nee") → fun run across town
// → Felix waits at the station fountain and waves, station clock 17:30, reunion with Wurst hopping between them.
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {felix} from '../../core/friends'
import {shadow} from '../../core/style'
import {sin,PI,clamp,smooth,mix,kw,burst} from '../kit'
import {shot,cam,hands,handset,cord} from '../loc/fountain97'
import '../loc/fountain97';import '../loc/station97';import '../loc/runstreet97'
export const lines=["run","station"]
const BY=1430,BH=640,WH=185
const R=(w,n=1)=>T.w('run',w,n), St=(w,n=1)=>T.w('station',w,n)
function beats(S){
 const a=T.s('run'),zw=R('Zwei'),nu=R('Null'),so=R('Standort'),nee=R('Nee'),re=R('rennst'),un=R('Und'),sp=R('Spaß'),e=T.e('run')
 const b=T.s('station'),wi=St('winkt'),ha=St('halben'),ni=St('nicht'),da=St('Damals')
 return {t0:S.t0,a,zw,nu,so,nee,re,un,sp,e,b,wi,ha,ni,da,
  SH:[[S.t0,'fountain97',1.35,1.45,1880,1760,1010,1000,4],[zw-.15,'fountain97',.98,1.04,1500,1420,880,880,3],[so-.15,'fountain97',1.75,1.85,1600,1640,990,980,7],
   [re-.1,'runstreet97',1.0,1.0,950,1650,880,880,3],[un-.15,'runstreet97',1.75,1.75,0,0,1080,1080,8],[e+.1,'runstreet97',1.15,1.15,1150,1600,920,920,4],
   [b-.1,'station97',1.0,1.06,1250,1320,880,880,3],[ha-.5,'station97',2.4,2.5,2080,2080,600,590,8],[ni-.2,'station97',1.6,1.7,1330,1310,1070,1060,6],[da-.2,'station97',1.45,1.05,1300,1300,1030,900,5]]}}
// pin ("Standort teilen?"): pops up over Bruno, bursts on "Nee"
function pin(c,x,y,t,B){const a=t-B.so;if(a<0||t>B.nee+.5)return;const s=smooth(a/.25)*(t>B.nee?1+2*(t-B.nee):1)
 if(t>B.nee){burst(c,x+40,y-60,.42,'PLOPP!',t-B.nee);return}
 c.save();c.translate(x,y+6*sin(t*4));c.scale(s,s);c.lineWidth=8;c.strokeStyle='#211424';c.beginPath();c.moveTo(0,90);c.bezierCurveTo(-30,40,-80,0,-80,-50);c.arc(0,-50,80,PI,0);c.bezierCurveTo(80,0,30,40,0,90);c.closePath()
 c.fillStyle='#e53b3b';c.fill();c.stroke();c.beginPath();c.arc(0,-50,30,0,7);c.fillStyle='#fff';c.fill();c.stroke();c.restore()}
function speed(c,t,k){c.save();c.strokeStyle='#ffffffaa';c.lineWidth=6;for(let i=0;i<9;i++){const y=200+i*95,x=((-t*2400+i*517)%2400+2400)%2400-200;c.beginPath();c.moveTo(x,y);c.lineTo(x+180*k,y);c.stroke()}c.restore()}
function run(c,t,B,s,u){
 // runners' x per shot: wide pass, close tracking (camera locked on Bruno), final pass
 const j=s[0], loc=t-j
 if(s[0]===B.un-.15){   // close tracking: camera follows Bruno, background scrolls
  const x=750+loc*380,v=cam(c,[0,'runstreet97',1.75,1.75,x+40,x+40,1080,1080,8],0)
  v.mid(()=>{shadow(c,x+290,BY+8,90);wurst(c,x+290,BY+8,WH,t,{pose:'run',face:'happy'});shadow(c,x,BY,150);bruno(c,x,BY,BH,t,{pose:'run',face:t>B.sp?'laugh':'grin'})})
  v.front();speed(c,t,1);return}
 const v=cam(c,s,u)
 v.mid(()=>{
  // passer-by (back of the sidewalk) — Bruno and Wurst zip past
  const x=s[0]===B.re-.1?mix(500,2150,clamp(loc/(B.un-B.re))):mix(700,2300,clamp(loc/(B.b-B.e)))
  shadow(c,x+290,BY+8,90);wurst(c,x+290,BY+8,WH,t,{pose:'run',face:'happy'});shadow(c,x,BY,150);bruno(c,x,BY,BH,t,{pose:'run',face:s[0]===B.re-.1?'grin':'laugh'})})
 v.front();speed(c,t,.6)
}
function square(c,t,B,s,u){
 const v=cam(c,s,u)
 v.mid(()=>{
  hands(c,600,520,110,10+5*clamp((t-B.a)/12))
  const hung=t>B.t0+1.0
  if(hung)handset(c,2150-78,985,.62,0,'#3a3d48')
  const x=hung?mix(1975,1700,smooth((t-B.t0-1.0)/.8)):1975
  shadow(c,1520,BY+8,90);wurst(c,1520,BY+8,WH,t,{pose:'idle',face:t>B.nee?'happy':'listening'})
  shadow(c,x,BY,150)
  const pose=t<B.t0+1.0?'idle':t<B.t0+1.8?'walk':t>B.nu&&t<B.so?'shrug':'idle'
  bruno(c,x,BY,BH,t,{pose,face:t<B.zw?'stunned':t<B.so?'think':t<B.nee?'curious':'laugh',flip:t>B.t0+1.0&&t<B.t0+1.8})
  if(!hung){cord(c,2150-60,1010,x+.19*BH+10,BY-.74*BH+90);handset(c,x+.19*BH,BY-.74*BH,.62,.08,'#3a3d48')}
  pin(c,x+200,BY-BH+60,t,B)})
 v.front()
}
function station(c,t,B,s,u){
 const v=cam(c,s,u)
 v.mid(()=>{
  hands(c,2080,560,100,30-28*(1-clamp((t-B.b)/1.0)))   // clock settles on 17:30
  const fx=1580, arrive=smooth((t-B.b+.1)/1.6), bx=mix(300,1040,arrive), moving=arrive<.99
  const hop=t>B.ni?Math.abs(sin((t-B.ni)*5.5))*90:0, wx=t>B.ni?1300:bx+250
  shadow(c,fx,BY,140);felix(c,fx,BY,615,t,t<B.wi?'idle':t<B.wi+1.2?'talk':t<B.ni?'smile':t<B.ni+1.4?'talk':'smile')
  shadow(c,bx,BY,150);bruno(c,bx,BY,BH,t,{pose:moving?'run':t>B.wi&&t<B.wi+1.4?'wave':t>B.ni+1.6&&t<B.da?'shrug':'idle',face:moving?'laugh':t<B.ha?'grin':t<B.ni?'worried':t<B.da?'laugh':'smile'})
  shadow(c,wx,BY+8,90-hop*.4);wurst(c,wx,BY+8-hop,WH,t,{pose:moving?'run':hop>10?'run':'idle',face:hop>10?'happy':'proud'})
 })
 v.front()
 kw(c,t,B.ha,B.ha+1.8,'30 MIN',1400,300,150,'#fff')
 // warm reunion glow
 if(t>B.ni){const a=smooth((t-B.ni)/1.5)*.35,g=c.createRadialGradient(960,560,100,960,560,1000);g.addColorStop(0,'rgba(255,210,140,'+a+')');g.addColorStop(1,'rgba(255,170,90,0)');c.fillStyle=g;c.fillRect(0,0,1920,1080)}
}
export function draw(c,t,S){
 const B=beats(S),{s,u}=shot(B.SH,t)
 c.fillStyle='#000';c.fillRect(0,0,1920,1080)
 if(s[1]==='fountain97')square(c,t,B,s,u)
 else if(s[1]==='runstreet97')run(c,t,B,s,u)
 else station(c,t,B,s,u)
 kw(c,t,B.zw,B.nu-.05,'2 BRUNNEN',960,230,150,'#fff')
 kw(c,t,B.nu,B.so-.1,'0 MÖGLICHKEITEN',960,230,130,'#ffd21e')
}
export const sfx=():any[]=>{
 const B=beats({t0:T.s('run')-2.2}),o:any[]=[]
 o.push([B.a-1.4,'click',.7,.3],[B.a-1.2,'thud',.3,.3])
 for(const sh of B.SH.slice(1))o.push([sh[0],'whoosh',.4])
 o.push([B.zw,'pop',.5],[B.nu,'pop',.5],[B.so,'boing',.5],[B.nee,'pop',.8])
 for(let x=B.re;x<B.e+.1;x+=.22)o.push([x,'step',.3,((x*7)%2)-1])
 o.push([B.sp,'bark',.5])
 for(let x=B.b;x<B.b+1.6;x+=.22)o.push([x,'step',.3])
 o.push([B.ha,'pop',.5],[B.ha-.5,'click',.4],[B.ni+.1,'bark',.6],[B.ni+1.2,'bark',.5],[B.da,'sparkle',.4])
 return o}
