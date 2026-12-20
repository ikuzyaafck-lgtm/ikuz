// Shot list of the 15 s trailer (times in s). Each shot: draw(c,t,u) + money(t,u) → {v,day,pop,red}.
import {wurst} from '../core/actors'
import {felix,extra} from '../core/friends'
import {shadow} from '../core/style'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from './kit'
import {lookBg,lookChars} from './look'
import {brunoFit,extraSuit} from './outfit'
import {crowdP,boss} from './people'
import {handsInsert,bottle,plus,lampProp,bowl,wurstCart,taxi,rain,lightning,dust,speed} from './props'
import * as OF from './loc/officeMIL'
import * as BR from './loc/bridgeMIL'
import * as PF from './loc/pfandMIL'
import * as ST from './loc/stadiumMIL'
import * as FE from './loc/festMIL'
import * as FL from './loc/fleaMIL'
import * as SO from './loc/soupMIL'
const E=(u)=>smooth(u)
// camera move between two (Z,fx,fy) with easing; returns the view
function cam(c,kind,a,b,u,L,mid,blur=0){const k=E(u),v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),blur);lookBg(c,L);v.mid(()=>mid(v));v.front();lookChars(c,L);return v}
const lerpMoney=(a,b,u)=>a+(b-a)*clamp(u)
export const SHOTS:any[]=[]
const add=(t0,t1,draw,money)=>SHOTS.push({t0,t1,draw,money})

// 1 · office: deal for 50 M (medium push-in) → hands insert, almost touching → white flash
add(0,1.95,(c,t,u)=>{
 if(t<1.1){cam(c,'officeMIL',[1,1300,860],[1.25,1300,930],t/1.1,'gold',()=>{
   shadow(c,1060,OF.FLOOR,150);brunoFit(c,1060,OF.FLOOR,640,t,{pose:'point',face:'smug'},'suit',0)
   shadow(c,1560,OF.FLOOR,150);boss(c,1560,OF.FLOOR,640,t,{pose:'point',face:'smile',flip:true})})
   light(c,1500,300,700,'#ffb347',.25)}
 else{view2(c,'officeMIL',1.9,1300,1000,10);lookBg(c,'gold');c.fillStyle='rgba(20,10,30,.25)';c.fillRect(0,0,1920,1080);handsInsert(c,smooth((t-1.1)/.8)*.97,t)}
},(t)=>({v:50000000,day:0}))

// 2 · bridge: eyes open on the cardboard (close) → camera pulls back: bridge, river, city
add(1.95,4.55,(c,t,u)=>{cam(c,'bridgeMIL',[1.8,960,1150],[.82,1300,840],clamp((t-2.55)/1.9),'fresh',()=>{
  c.save();c.translate(BR.BED.x+330,BR.BED.y-48);c.rotate(-PI/2);brunoFit(c,0,0,600,t,{pose:'idle',face:t<2.5?'neutral':'shocked'},'dirty',1);c.restore()})},
 (t)=>({v:0,day:1,red:t<2.6?1:0}))

// 3 · Pfand: bottle into the machine, +0,25 € pops (counter 9,50 → 10,00 €)
const P1T=[4.75,5.5]
add(4.55,6.35,(c,t,u)=>{cam(c,'pfandMIL',[1.12,1480,900],[1.4,1620,960],u,'inside',()=>{
  shadow(c,1450,PF.FLOOR,150);brunoFit(c,1450,PF.FLOOR,640,t,{pose:'point',face:'grin'},'dirty',1)
  for(const t0 of P1T){const a=(t-t0)/.35;if(a<1&&a>-1.2){const k=clamp(a);bottle(c,mix(1690,1765,k),mix(1050,985,k),130*(1-.6*k),-1.4)}}
  for(const t0 of P1T)plus(c,PF.HOLE1[0],PF.HOLE1[1]-120,70,(t-t0-.35)/.9)})},
 (t)=>{const n=(t>P1T[0]+.35?1:0)+(t>P1T[1]+.35?1:0);const last=n?P1T[n-1]+.35:0;return {v:9.5+.25*n,day:1,pop:n?t-last:9}})

// 4 · Flohmarkt: Bruno repairs the broken lamp at the work table → it lights up, +20 € (Tag 5: 1.000 €)
add(6.35,8.2,(c,t,u)=>{cam(c,'fleaMIL',[1.0,1250,850],[1.6,1300,960],u,'gold',()=>{
  FL.STALLS.forEach((S,k)=>{const [x,y,h]=S.vendor;shadow(c,x,y,h*.25);crowdP(c,x,y,h,t+k,k+3);FL.fleaFront(c,k)})
  for(let i=0;i<2;i++){const x=i?2450-(t-6.35)*70:250+(t-6.35)*70;shadow(c,x,1450,110);crowdP(c,x,1450,560,t*1.5+i,i+8,{flip:i===1})}
  const [hx,hy,hh]=FL.REPAIR.hero,on=t>7.15?1:0;shadow(c,hx,hy,150);brunoFit(c,hx,hy,hh,t,{pose:on?'wave':'idle',face:on?'grin':'think'},'dirty',.9)
  FL.repairFront(c);lampProp(c,FL.LAMPSPOT[0]-170,FL.LAMPSPOT[1],170,on*(0.8+.2*sin(t*20)))
  plus(c,FL.LAMPSPOT[0]-170,FL.LAMPSPOT[1]-260,64,(t-7.2)/.9,'+20 €')})},
 (t)=>({v:t<7.2?980:1000,day:5,pop:t<7.2?9:t-7.2}))

// 5 · Suppenküche: Bruno's soup (close) → camera flies back, the whole hall eats (Bruno ≈10 %) → cut: Felix ladles soup
const seatFill=(c,k,t,skip=-1)=>{SO.SEATS[k].forEach(([x,y,h],i)=>{if(i!==skip)crowdP(c,x,y,h,t*.3+i+k,i*3+k*5)})}
add(8.2,9.35,(c,t,u)=>{const k=E(clamp((t-8.3)/.95)),v=view2(c,'soupMIL',mix(1.7,.82,k),mix(790,1300,k),mix(1000,785,k));lookBg(c,'inside')
  v.far(()=>{for(const r of [0,1,2]){seatFill(c,r,t);SO.soupFront(c,r)}})
  v.mid(()=>{seatFill(c,3,t);SO.soupFront(c,3);seatFill(c,4,t,1);const [x,y,h]=SO.HERO;brunoFit(c,x,y,h,t,{pose:'idle',face:'happy'},'dirty',1);SO.soupFront(c,4)
   bowl(c,SO.BOWL_HERO[0],SO.BOWL_HERO[1]-40,120,t);SO.counterFront(c);SO.potSteam(c,t)})
  v.front();lookChars(c,'inside')},
 (t)=>({v:1200,day:8}))
add(9.35,10.4,(c,t,u)=>{cam(c,'soupMIL',[1.7,2140,950],[1.5,2080,930],u,'inside',()=>{
  const [fx,fy,fh]=SO.FELIX;felix(c,fx,fy,fh,t,'smile');SO.counterFront(c);SO.potSteam(c,t)
  shadow(c,fx-520,SO.WALK,150);brunoFit(c,fx-520,SO.WALK,600,t,{pose:'idle',face:'smile'},'dirty',1)})},
 (t)=>({v:1200,day:8}))

// queue points along the stadium QUEUE polyline (spacing grows with depth scale)
const QP:number[][]=(()=>{const out:number[][]=[];const Q=ST.QUEUE;let d=40
 for(let i=0;i+1<Q.length;i++){const [a,b]=Q[i],[c2,e]=Q[i+1],L=Math.hypot(c2-a,e-b);while(d<L){const k=d/L,y=b+(e-b)*k;out.push([a+(c2-a)*k+((out.length*37)%23-11)*ST.stadiumS(y),y+((out.length*53)%17-8)*ST.stadiumS(y)]);d+=165*ST.stadiumS(y)}d-=L}
 return out.sort((p,q)=>p[1]-q[1])})()
// 6 · Stadion: wide — huge queue to the WURST cart, Wurst on top → push in to the cart
add(10.4,12.0,(c,t,u)=>{cam(c,'stadiumMIL',[.82,1300,760],[1.55,1600,960],u,'gold',()=>{
  QP.forEach(([x,y],i)=>{const s=ST.stadiumS(y);if(y<ST.CART.y){shadow(c,x,y,60*s);crowdP(c,x,y,600*s,t+i*.37,i)}})
  const C=ST.CART,s=C.s;shadow(c,C.x,C.y-6,170*s);wurstCart(c,C.x,C.y,s*1.05,t);wurst(c,C.x-60*s,C.y-445*s,180*s,t,{face:'happy'})
  shadow(c,C.x+360*s,C.y+10,150*s);brunoFit(c,C.x+360*s,C.y+10,640*s,t,{pose:'wave',face:'grin'},'dirty',.6)
  QP.forEach(([x,y],i)=>{const s2=ST.stadiumS(y);if(y>=ST.CART.y){shadow(c,x,y,60*s2);crowdP(c,x,y,600*s2,t+i*.37,i)}})})},
 (t)=>{const k=clamp((t-10.5)/1.2);return {v:Math.round(lerpMoney(4200,5000,k)/10)*10,day:15,pop:k<1?.3:t-11.7}})

// 7 · Stadtfest storm: dark, rain, lightning, tents fly away; money crashes to 0
add(12.0,13.4,(c,t,u)=>{const k=E(u),sh=4*sin(t*61);c.translate(sh,4*cos(t*53))
 const v=view2(c,'festMIL',mix(.86,1.05,k),1300,mix(780,830,k))
 v.mid(()=>{const fly=clamp((t-12.1)/1.3)
  FE.TENTS.forEach((T,i)=>{const f=clamp(fly*1.4-i*.08);FE.stall(c,T.x,T.y,T.w*.9,T.h*.5,T.col,i)
   FE.tent(c,T.x+f*(700+i*70),T.y-f*(560+i*50),T.w,T.h,T.col,f*(i%2?1.4:-1.2),{poles:f<.05,flap:.5+.5*sin(t*30+i),lift:f*60})})
  const B=FE.BOOTH;shadow(c,B.x,B.y,150*B.s);brunoFit(c,B.x,B.y,640*B.s,t,{pose:'panic',face:'scared'},'clean')})
 lookBg(c,'evening');c.save();c.globalCompositeOperation='multiply';c.fillStyle='#8a93c8';c.fillRect(-50,-50,2020,1180);c.restore();v.front();lookChars(c,'evening')
 rain(c,t,1);lightning(c,(t-12.3)/.35,1200);lightning(c,(t-13.0)/.3,600)},
 (t)=>{const k=clamp((t-12.6)/.5);return {v:Math.round(180000*(1-k)),day:34,red:k>0?1:0}})

// 8 · finale: bridge wide, taxi arrives (characters ≈ 20 % of frame) → medium: Bruno in his suit brushes the dust off, Wurst runs in
add(13.4,14.45,(c,t,u)=>{const k=E(clamp((t-13.4)/.9)),tx=mix(2900,BR.TAXI.x,k)
 cam(c,'bridgeWideMIL',[.84,1300,840],[1.0,1500,930],u,'fresh',()=>{
  shadow(c,1880,BR.WFLOOR,60);brunoFit(c,1880,BR.WFLOOR,250,t,{pose:'idle',face:'surprised'},'suit',.8)
  taxi(c,tx,BR.TAXI.y,BR.TAXI.s,-1,-(1-k)*3,k>.85?1:0)
  if(k<.95)speed(c,tx+340,BR.TAXI.y-200,180*(1-k),3,.6)})},
 (t)=>({v:999200,day:50,red:.5}))
add(14.45,15.6,(c,t,u)=>{cam(c,'bridgeMIL',[1.25,1250,1060],[1.5,1230,1110],u,'fresh',()=>{
  shadow(c,1700,BR.FLOOR,150);boss(c,1700,BR.FLOOR,640,t,{pose:'idle',face:'surprised',flip:true,tilt:-.05})
  shadow(c,1220,BR.FLOOR,150);brunoFit(c,1220,BR.FLOOR,640,t,{pose:'idle',face:'grin'},'suit',Math.max(0,.9-(t-14.6)*1.2))
  dust(c,1190,BR.FLOOR-330,160,((t-14.6)%.55)/.55);dust(c,1250,BR.FLOOR-200,140,((t-14.85)%.55)/.55)
  const wx=mix(500,1000,clamp((t-14.6)/.7));shadow(c,wx,BR.FLOOR,70);wurst(c,wx,BR.FLOOR,180,t,{pose:wx<990?'run':'idle',face:'happy'})})},
 (t)=>({v:999200,day:50,red:.5}))
export const DUR=15.6
