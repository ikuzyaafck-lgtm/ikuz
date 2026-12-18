// Segment M (cdshop): Discman — every step makes the CD skip → Bruno (and Wurst) tiptoe through town. Owner: agent 3.
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {shadow} from '../../core/style'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,burst,kw} from '../kit'
import '../loc/cdshop97'
import '../loc/busstop97'
import {pick,cam,handPt,discman,insertBG,holdHand,thumb,glitch,INK} from './kit3'
export const lines=["cdshop"]
const ID='cdshop'
const has=(x)=>T.words(ID).some(o=>o.w.toLowerCase().replace(/[^a-zäöüß]/g,'').startsWith(x))
const B=()=>{const also=T.w(ID,'Also');return {s:T.s(ID),disc:T.w(ID,'Discman'),dr:T.w(ID,'drückst'),play:T.w(ID,'Play'),schritt:T.w(ID,'Schritt'),sprung:T.w(ID,'Sprung'),die:T.w(ID,'Die'),also,
 zehen:has('zehen')?T.w(ID,'Zehen'):has('zehn')?T.w(ID,'zehn'):also+.6,wurst:T.w(ID,'Wurst'),e:T.e(ID)}}
function discIns(c,t,b){
 insertBG(c,'cdshop97',-200,-100)
 const on=t>b.play+.1
 c.save();c.translate(0,14*sin(t*1.2))
 holdHand(c,990,560,1.1)
 c.translate(960,520);c.lineJoin='round'
 c.beginPath();c.arc(0,0,360,0,2*PI);c.fillStyle='#cfd3dc';c.fill();c.lineWidth=12;c.strokeStyle=INK;c.stroke()
 c.beginPath();c.arc(0,0,290,0,2*PI);c.fillStyle='#e8ecf2';c.fill();c.lineWidth=8;c.stroke()
 // CD seen through the lid
 c.save();c.rotate(on?t*14:0);const g=c.createConicGradient(0,0,0);['#ff7ab0','#ffe14d','#7cdd59','#3ad0ff','#c33ad2','#ff7ab0'].forEach((f,i)=>g.addColorStop(i/5,f))
 c.beginPath();c.arc(0,0,250,0,2*PI);c.arc(0,0,60,0,2*PI,true);c.fillStyle=g;c.fill('evenodd');c.lineWidth=6;c.stroke();c.restore()
 c.beginPath();c.arc(0,0,40,0,2*PI);c.fillStyle='#fffaf0';c.fill();c.stroke()
 c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.moveTo(-200,-160);c.lineTo(-80,-250);c.lineTo(60,-40);c.lineTo(-60,40);c.fill()
 // LCD + play button
 c.beginPath();c.roundRect(-150,300,300,90,14);c.fillStyle=on?'#c8ec7a':'#8fa070';c.fill();c.lineWidth=8;c.stroke()
 if(on){c.fillStyle='#1d2a12';c.font='900 52px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText('01 0:0'+min(9,floor((t-b.play)*1.5)),0,346)}
 const dn=t>b.play-.08&&t<b.play+.35;c.beginPath();c.roundRect(220,250+(dn?14:0),110,90-(dn?14:0),20);c.fillStyle='#7cdd59';c.fill();c.stroke()
 c.restore()
 const tp=smooth((t-b.play+.5)/.4)-smooth((t-b.play-.4)/.3)
 thumb(c,mix(1450,1290,tp),mix(900,780,tp),.7,1.25)
}
export function draw(c,t,S){
 const b=B(),W=1920,H=1080,f=floor(t*30+.01)
 const SH=[[S.t0,'cdshop97',1.1,1.14,1500,1350,900,3],[b.disc-.1,'cdshop97',1.95,2.05,1080,1100,1000,9],[b.dr,'disc'],[b.schritt-.15,'cdshop97',1.3,1.36,1200,1260,1000,5],
  [b.die,'cdshop97',1.1,1.14,1450,1650,900,3],[b.also,'busstop97',1.05,1.08,950,1250,925,3],[b.wurst-.1,'busstop97',2.0,2.1,-230,-230,1205,9]] as any
 const P=pick(t,SH,S.t1),s=P.s
 if(s[1]==='disc'){discIns(c,t,b);return}
 let gl=0
 if(s[1]==='cdshop97'){
  const v=cam(c,s,P.e)
  v.mid(()=>{
   const h=600,arrive=b.s-.1
   let x=mix(2300,1050,smooth((t-S.t0)/max(.5,arrive-S.t0))),pose='walk',face='smile',flip=true,tt=t
   if(t>=arrive){pose='point';face='grin'}
   if(t>=b.schritt){const d=t-b.schritt;flip=false;pose=d<.4?'walk':'point';x=1050+80*smooth(d/.4);face=t<b.sprung?'grin':'shocked'}
   if(t>=b.die){const d=t-b.die;flip=false;pose='walk';x=1130+170*d;face='worried'}
   shadow(c,x,1390,150);bruno(c,x,1390,h,tt,{pose,face,flip})
   const hp=handPt(x,1390,h,flip);if(pose==='point')discman(c,hp[0],hp[1],1,t,0);else discman(c,x+(flip?-1:1)*h*.05,1390-h*.36,.9,t,0)
   const wx=t<b.die?(t<arrive?x+260:mix(x+260,1720,smooth((t-arrive)/.9))):x-260
   shadow(c,wx,1396,100);wurst(c,wx,1396,180,t,{pose:t<arrive+.9||t>=b.die?'walk':'idle',face:t>b.sprung&&t<b.die?'surprised':'happy',flip:t<arrive||(t>arrive+.9&&t<b.die)})
   if(t>=b.die){const ph=(t*8/PI)%1;gl=max(0,1-ph/.25)*.7}
  })
  v.front()
  if(t>b.sprung&&t<b.sprung+.5)gl=1-(t-b.sprung)/.5
  glitch(c,gl,f)
  if(t>b.sprung)burst(c,W*.72,H*.22,.62,'SPRUNG!',t-b.sprung)
  if(t>b.die&&t<b.also){const k=floor((t-b.die)*8/PI);if(k%2===0)burst(c,W*(.25+.04*(k%3)),H*.25,.5,'HÜPF!',((t-b.die)*8/PI-k)*PI/8)}
 }else{
  // street: tiptoe = very slow steps + tiny bob; Wurst copies him
  const z=t-b.also,x=1000+95*z,wx=x-430
  const wv=s[4]<0?wx:0
  const v=cam(c,s,P.e,wv,0)
  v.mid(()=>{
   const bob=-4*abs(sin(z*3.4)),h=620
   shadow(c,x,1462,150);bruno(c,x,1462+bob,h,b.also+z*.42,{pose:'walk',face:'worried'})
   discman(c,x+h*.05,1462-h*.36+bob,.9,t,0)
   shadow(c,wx,1466,100);wurst(c,wx,1466-3*abs(sin(z*3.4+1)),180,b.also+z*.42,{pose:'walk',face:t>b.wurst?'proud':'listening'})
  })
  v.front()
 }
 kw(c,t,b.disc,b.dr-.1,'DISCMAN',W*.5,H*.16,140)
 kw(c,t,b.zehen,b.wurst-.15,'ZEHENSPITZEN',W*.5,H*.16,130)
 kw(c,t,b.wurst,b.wurst+1.6,'WURST AUCH.',W*.5,H*.2,120)
}
export const sfx=():any[]=>{const b=B(),t0=b.s-2.2,o:any[]=[[t0,'door',.5,.5],[t0+.05,'ring_bell',.4,.5]]
 for(let i=0;i<5;i++)o.push([t0+.3+i*.42,'step',.45,.3-i*.1])
 o.push([b.disc-.1,'whoosh',.4],[b.disc,'pop',.5],[b.dr,'whoosh',.5],[b.play,'button',.9],[b.play+.15,'click',.5],[b.schritt-.15,'whoosh',.4],[b.schritt+.1,'step',.6],[b.sprung,'static',.7],[b.sprung+.02,'boing',.6],[b.sprung+.05,'pop',.6],[b.die,'whoosh',.4])
 for(let k=0;k<12;k++){const tt=b.die+k*PI/8;if(tt<b.also){o.push([tt,'step',.4]);if(k%2===0)o.push([tt+.02,'static',.4])}}
 o.push([b.also,'whoosh',.5],[b.zehen,'pop',.5],[b.wurst-.1,'whoosh',.4],[b.wurst,'pop',.4])
 for(let k=0;k<6;k++)o.push([b.also+.4+k*.9,'step',.2])
 return o}
