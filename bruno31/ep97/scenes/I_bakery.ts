// Segment I (bakery): bakery, teuro (owner: agent 2)
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {extra,granny} from '../../core/friends'
import {shadow} from '../../core/style'
import {sin,cos,PI,floor,clamp,smooth,mix,layer,burst,kw,cta,LW,LH} from '../kit'
import {BK97} from '../loc/bakery97'
import {pick,cam,cuts,handP,pcap,tx,dark,TW} from './G_living'
export const lines=["bakery","teuro"]
const INK='#211424',b='bakery',te='teuro',bl='bait_like'
let SH:any=null
function shots(S){return [
 [S.t0,'bakery97',1.0,1.06,1100,1250,970,960,3],
 [T.w(b,'Brötchen')-.2,'bakery97',1.9,2.05,1080,1120,1050,1040,8],
 [T.w(b,'Kugel')-.15,'bakery97',2.1,2.2,1000,980,1040,1035,9],
 [T.w(b,'liebsten')-.15,'bakery97',1.25,.98,1150,1300,990,960,3],
 [T.w(b,'Moment')-.15,'bakery97',2.3,2.45,960,960,1040,1030,10],
 [T.s(te)-.15,'future'],
 ...(T.has(bl)?[[T.s(bl)-.15,'bakery97',1.6,1.7,960,980,1100,1095,6]]:[]),
]}
function roll(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.ellipse(0,0,46,30,0,0,2*PI);c.fillStyle='#e3a04a';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.lineWidth=4;c.strokeStyle='#a0602a';c.beginPath();c.moveTo(-20,-10);c.lineTo(10,-18);c.moveTo(-8,2);c.lineTo(22,-6);c.stroke();c.restore()}
function cone(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineWidth=5;c.strokeStyle=INK
 c.beginPath();c.moveTo(-26,-10);c.lineTo(26,-10);c.lineTo(0,70);c.closePath();c.fillStyle='#e9a06a';c.fill();c.stroke()
 c.beginPath();c.arc(0,-26,32,0,2*PI);c.fillStyle='#ff9ac0';c.fill();c.stroke();c.beginPath();c.arc(-10,-36,7,0,2*PI);c.fillStyle='#fff8';c.fill();c.restore()}
function coin(c,x,y,r,lab,col){c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=col;c.fill();c.lineWidth=r*.08;c.strokeStyle=INK;c.stroke();c.beginPath();c.arc(x,y,r*.78,0,2*PI);c.lineWidth=r*.04;c.stroke();tx(c,lab,x,y,r*.55,INK)}
function future(c,t,t0){
 const W=1920,H=1080,teu=T.w(te,'Teuro'),eu=T.w(te,'Euro')
 c.save();c.filter='blur(16px)';c.drawImage(layer('bakery97',0,0),-400,-260,LW*1.15,LH*1.15);c.restore()
 c.fillStyle='rgba(60,30,90,.45)';c.fillRect(0,0,W,H)
 for(let i=0;i<18;i++){const a=i/18*2*PI+t*.15;c.beginPath();c.moveTo(960,430);c.arc(960,430,1500,a,a+PI/18);c.closePath();c.fillStyle=i%2?'#ffffff14':'#ffcf3f18';c.fill()}
 // coin morph: 1 DM flips into 1 € around "Euro"
 const m=clamp((t-eu+.2)/.5),sx=cos(m*PI),lab=m<.5?'1 DM':'1 €',col=m<.5?'#d9c27a':'#e8d070'
 c.save();c.translate(960,400+10*sin(t*3));c.scale(Math.abs(sx)+.02,1);coin(c,0,0,190,lab,col);if(m>=.5){c.beginPath();c.arc(0,0,120,0,2*PI);c.lineWidth=18;c.strokeStyle='#c9a640';c.stroke();tx(c,lab,0,0,104,INK)}c.restore()
 if(t>eu-.2&&t<eu+.6){c.fillStyle='rgba(255,255,255,'+(1-clamp((t-eu+.2)/.8))+')';c.fillRect(0,0,W,H)}
 tx(c,'2002',960,140,70,'#fff6c0')
 // shocked crowd (extras + granny), they jump at "Teuro"
 const jump=(i)=>t>teu?-40*Math.abs(sin((t-teu)*9+i))*Math.exp(-(t-teu)*1.5):0
 const xs=[260,560,1360,1660],ix=[0,1,2,4]
 xs.forEach((x,i)=>{const y=1240+jump(i)+(i%2)*30;shadow(c,x,1240,90);extra(c,x,y,560,t,ix[i])})
 granny(c,960,1260+jump(7),470,t,'shock')
 if(t>teu){xs.forEach((x,i)=>{const y=640+(i%2)*30+jump(i)*1.5;c.save();c.translate(x+60,y);c.rotate(.15*sin(t*20+i));c.font='900 110px Montserrat, sans-serif';c.textAlign='center';c.lineWidth=14;c.strokeStyle=INK;c.strokeText('!',0,0);c.fillStyle='#ffcf3f';c.fillText('!',0,0);c.restore()})}
 const in0=smooth((t-t0)/.3);if(in0<1){c.fillStyle='rgba(255,255,255,'+(1-in0)+')';c.fillRect(0,0,W,H)}
}
export function draw(c,t,S){
 if(!SH)SH=shots(S)
 const {row,e}=pick(SH,t),kind=row[1]
 if(kind==='future'){future(c,t,row[0]);kw(c,t,T.w(te,'Teuro'),T.e(te)+1.6,'TEURO',960,420,260,'#ffcf3f');return}
 const v=cam(c,row,e)
 v.mid(()=>{
  const FY=1440,L=640,wh=185
  // baker behind the counter (clipped above the counter top)
  c.save();c.beginPath();c.rect(800,0,1800,BK97.ledge-6);c.clip();extra(c,1750,1300+6*sin(t*2),560,t,3);c.restore()
  let bx=980,bpose='idle',bface='smile',wx=340,wpose='idle',wface='happy',wy=0
  const br=T.w(b,'Brötchen'),ku=T.w(b,'Kugel'),li=T.w(b,'liebsten'),mo=T.w(b,'Moment')
  if(t<T.s(b)){const u=clamp((t-S.t0)/(T.s(b)-.3-S.t0));bx=mix(200,980,smooth(u));wx=mix(-150,340,smooth(clamp(u*1.2)));bpose=wpose=u<1?'walk':'idle';bface='curious'}
  else if(T.has(bl)&&t>T.s(bl)-.2){const pf=TW(bl,'Pfote',.85);bx=1250;wx=650;bpose=t<TW(bl,'Daumen',.45)?'idle':'point';bface=t<pf?'smile':'laugh';wface=t<pf-.3?'happy':'proud';wpose=t>pf-.15&&t<pf+.5?'bark':'idle';wy=t>pf-.25&&t<pf+.45?-130*sin(clamp((t-pf+.25)/.7)*PI):0}
  else{wx=340;bpose=t<br?'idle':t<li?'point':t<mo?'shrug':'idle';bface=t<br?'curious':t<T.w(b,'Groschen')?'smile':t<ku?'surprised':t<li?'grin':t<mo?'laugh':t<T.w(b,'Gehälter')?'think':'worried'
   wface=t<ku?'happy':t<li?'sly':t<mo?'happy':'listening';wpose=t>li+.3&&t<li+1?'bark':'idle'}
  shadow(c,wx,FY,110);wurst(c,wx,FY+wy,wh,t,{pose:wpose,face:wface})
  const bfl=T.has(bl)&&t>T.s(bl)-.2;shadow(c,bx,FY,170);bruno(c,bx,FY,L,t,{pose:bpose,face:bface,flip:bfl})
  const [hx,hy]=handP(bx,FY,L)
  if(t<T.s(te)&&t>br&&t<ku)roll(c,hx+18,hy-22,1.1)
  if(t<T.s(te)&&t>ku&&t<li)cone(c,hx+12,hy-60,1.1,t)
  if(t>li+.3&&t<li+1.2)burst(c,wx+180,FY-340,.36,'WUFF!',t-li-.3)
  if(t>T.s(b)-.4&&t<T.s(b)+.6)burst(c,560,720,.4,'BIMMEL!',t-T.s(b)+.4)
 })
 v.front()
 kw(c,t,T.w(b,'paar'),T.we(b,'Groschen')+.9,'PAAR GROSCHEN',960,160,120)
 kw(c,t,T.w(b,'Mark'),T.we(b,'Mark')+.9,'EIS: 1 MARK',960,160,130,'#ffb0d8')
 kw(c,t,T.w(b,'ganze'),T.we(b,'kaufen')+.8,'ALLES!',960,170,160)
 kw(c,t,T.w(b,'Gehälter'),T.e(b)+1,'GEHALT?',960,170,150)
 if(T.has(bl))cta(c,t,T.s(bl),TW(bl,'Pfote',.85),T.e(bl)+.4,'like',640,600,.7)
}
export const sfx=():any[]=>{
 const S:any={t0:T.s(b)-2.2},out:any[]=[...cuts(shots(S))]
 out.push([S.t0+.1,'door',.6],[T.s(b)-.4,'ring_bell',.7]);for(let i=0;i<5;i++)out.push([S.t0+.3+i*.33,'step',.3])
 out.push([T.w(b,'Groschen'),'coin',.6],[T.w(b,'paar'),'pop',.5],[T.w(b,'Kugel'),'pop',.4],[T.w(b,'Mark'),'pop',.5],[T.w(b,'ganze'),'cash',.7],[T.w(b,'liebsten')+.3,'bark',.6],[T.w(b,'Gehälter'),'boing',.5])
 out.push([T.s(te)-.15,'whoosh',.7],[T.w(te,'Euro')-.1,'sparkle',.7],[T.w(te,'Euro'),'coin',.7],[T.w(te,'Teuro'),'crowd',.8],[T.w(te,'Teuro'),'pop',.8])
 if(T.has(bl))out.push([T.s(bl),'pop',.6],[TW(bl,'Pfote',.85),'button',.8],[TW(bl,'Pfote',.85),'sparkle',.6],[TW(bl,'Pfote',.85)-.1,'bark',.6])
 return out}
