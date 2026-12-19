// Segment G (scooter): afternoon, Bruno waits until 4.800 € and buys an e-scooter, rides a bit; bait_like: points at the Like badge.
// streetEU, look 'test' (plain bright day). Owner: agent 2.
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {extra} from '../../core/friends'
import {shadow,text} from '../../core/style'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,kw,burst,cta,view2,light,pen} from '../kit'
import {lookBg,lookChars} from '../look'
import {phoneUI,eur,INK} from '../ui'
import {GROUND} from '../loc/streetEU'
import {pick,scr,handPhone,cutFlash} from './D_cafe'
export const lines=["afternoon","bait_like"]
const L='test',H=650
const B=()=>({s:T.s('afternoon'),besser:T.w('afternoon','besser'),wartest:T.w('afternoon','wartest'),v48:T.w('afternoon','viertausendachthundert'),kaufst:T.w('afternoon','kaufst'),scoot:T.w('afternoon','E-Scooter'),na:T.w('afternoon','Na'),ae:T.e('afternoon'),
 bl:T.s('bait_like'),schw:T.w('bait_like','schwitzt'),like:T.w('bait_like','Like'),ble:T.e('bait_like')})
const shots=(b,S)=>[[S.t0,'wait'],[b.wartest-.1,'count'],[b.kaufst-.1,'ride'],[b.bl-.1,'like']]
// new e-scooter (mid coords): x = Bruno's feet x, y = ground
export function scooter(c,x,y,s=1){const {r,o,line}=pen(c);c.save();c.translate(x,y);c.scale(s,s)
 line(INK,16,130,-40,105,-300);line('#ff5a3a',10,130,-40,105,-300);r(60,-312,100,22,'#211424',5,10)
 r(-150,-52,300,26,'#ff5a3a',6,12);for(const wx of [-130,140]){o(wx,-22,26,26,'#211424',6);o(wx,-22,9,9,'#cfd3dc',3)}
 o(108,-270,9,6,'#fff6c0',3);c.restore()}
export function draw(c,t,S){
 const b=B(),sh=pick(t,shots(b,S),S.t1),{n,u,e}=sh
 if(n==='wait'||n==='ride'||n==='like'){
  const rx=n==='ride'?mix(500,1500,smooth(u*1.05)):1500
  const v=n==='wait'?view2(c,'streetEU',mix(1.12,1.2,e),mix(1150,1250,e),1000):n==='ride'?view2(c,'streetEU',1.3,mix(800,1500,e),1030):view2(c,'streetEU',mix(1.38,1.46,e),mix(1650,1700,e),1090)
  lookBg(c,L)
  v.mid(()=>{
   if(n==='wait'){const ph=(t-S.t0)/6,x=mix(880,-500,ph);shadow(c,x,GROUND-70,60);extra(c,x,GROUND-70,560,t*3,0)
    shadow(c,1440,GROUND,60);wurst(c,1440,GROUND,190,t,{pose:'idle',face:'neutral',flip:true});shadow(c,1220,GROUND,110);bruno(c,1220,GROUND,H,t,{pose:'phone',face:t>b.besser?'curious':'think'})}
   if(n==='ride'){const bob=3*sin(t*20);shadow(c,rx-300,GROUND,60);wurst(c,rx-300,GROUND,190,t,{pose:'run',face:'happy'});shadow(c,rx,GROUND,150);scooter(c,rx,GROUND+bob*.3);bruno(c,rx,GROUND-48+bob,H,t,{pose:'idle',face:t>b.na?'proud':'surprised',tilt:.06})
    c.save();c.globalAlpha=.6;c.strokeStyle='#fff';c.lineWidth=10;c.lineCap='round';for(let k=0;k<4;k++){const y=GROUND-120-k*110,x0=rx-260-((t*900+k*90)%160);c.beginPath();c.moveTo(x0,y);c.lineTo(x0-180,y);c.stroke()}c.restore()}
   if(n==='like'){shadow(c,1260,GROUND,60);wurst(c,1260,GROUND,190,t,{pose:'idle',face:'happy'});shadow(c,rx,GROUND,150);scooter(c,rx,GROUND);bruno(c,rx,GROUND-48,H,t,{pose:t>b.bl+.3?'point':'idle',face:t>b.like?'grin':'worried'})}})
  v.front();lookChars(c,L)
  if(n==='ride'&&t>b.kaufst)burst(c,1500,220,.6,'PIEP!',t-b.kaufst)
  if(n==='ride')kw(c,t,b.scoot,b.ae,'E-SCOOTER',520,330,110,'#fff')
  if(n==='like'){const k=H/1156,[hx,hy]=scr(v,rx+372*k,GROUND-48-690*k);cta(c,t,b.bl,b.like,S.t1+.5,'like',hx+340,hy-30,.75)
   if(t>b.schw){const [sx,sy]=scr(v,rx-110,GROUND-48-H*.83);for(let i=0;i<3;i++){const ph=((t-b.schw)*1.2+i*.33)%1;c.save();c.globalAlpha=1-ph;c.translate(sx-i*36,sy+ph*80+i*10);c.beginPath();c.moveTo(0,-22);c.quadraticCurveTo(14,0,0,10);c.quadraticCurveTo(-14,0,0,-22);c.fillStyle='#8fd8ff';c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke();c.restore()}}}
 }
 if(n==='count'){ // phone close-up: counter reaches 4.800 → buy
  const v=view2(c,'streetEU',1.0,1300,900,10);lookBg(c,L)
  const val=4800+floor(t-b.v48)
  handPhone(c,980,520+6*sin(t*2),420,-.05,(c,x,y,w,r)=>phoneUI(c,x,y,w,r,eur(val),0),300,1400)
  if(t>b.v48)kw(c,t,b.v48,b.kaufst,'4.800 €',1500,260,170,'#4fd17a')}
 cutFlash(c,t,sh.a)
}
export const sfx=():any[]=>{const b=B(),S0=T.s('afternoon')-2.2;return [
 [S0+.2,'crowd',.2],[S0+.5,'step',.3],[S0+1.0,'step',.3],[b.wartest-.1,'whoosh',.3],[b.v48-2,'click',.3],[b.v48-1,'click',.3],[b.v48,'click',.5],[b.v48+.05,'pop',.5],
 [b.kaufst,'beep',.8],[b.kaufst+.1,'whoosh',.4],[b.scoot,'engine',.35],[b.na,'sparkle',.4],[b.bl-.1,'brakes',.3],[b.bl,'pop',.5],[b.schw,'water',.2],[b.like,'button',.7],[b.like+.05,'sparkle',.6]]}
