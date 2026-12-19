// «1 € pro Sekunde» — 15 s style test: Tag→Abend→Nacht street, night shop front, shop inside (countdown),
// phone close-up (blue app), dark room lit only by the phone, Wurst vs Bruno over the phone.
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {bruno,wurst} from '../core/actors'
import {felix,extra} from '../core/friends'
import {shadow,text} from '../core/style'
import {sin,cos,PI,max,min,abs,floor,clamp,smooth,mix,layer,kw,burst,noise,view2,tod,light,cone,darkness,LW,LH} from './kit'
import {WIN0,LAMPS,SHOP,GROUND} from './loc/streetEU'
import './loc/shopEU'
import './loc/roomEU'
import {arm,palm,thumb,handPt,insertBG,SLEEVE,SKIN,INK} from '../ep97/scenes/kit3'
export const FR=450
const cuts=[0,3.8,5.8,8.4,10.4,12.8,15]
// ---------- phone UI (screen space): w = screen width, value text, state 0 normal / 1 red
export function phoneUI(c,x,y,w,rot,val,red=0,timer=''){
 const h=w*2.05;c.save();c.translate(x,y);c.rotate(rot);c.lineJoin='round'
 c.beginPath();c.roundRect(-w/2-18,-h/2-18,w+36,h+36,w*.16);c.fillStyle='#14141c';c.fill();c.lineWidth=12;c.strokeStyle=INK;c.stroke()
 c.save();c.beginPath();c.roundRect(-w/2,-h/2,w,h,w*.12);c.clip()
 const g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,red?'#ff3b4a':'#2f7bff');g.addColorStop(.55,red?'#b8102a':'#1747d8');g.addColorStop(1,red?'#5a0616':'#0a1f8a');c.fillStyle=g;c.fillRect(-w/2,-h/2,w,h)
 c.globalAlpha=.18;c.fillStyle='#fff';for(let k=0;k<5;k++){c.beginPath();c.arc(-w*.3+k*w*.2,-h*.1+k*h*.12,w*(.18+.04*k),0,2*PI);c.fill()}c.globalAlpha=1
 c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle'
 c.font='800 '+(w*.075)+'px Montserrat, sans-serif';c.fillText('KONTOSTAND',0,-h*.3)
 c.font='900 '+(w*.2)+'px Montserrat, sans-serif';c.fillText(val,0,-h*.12)
 c.font='800 '+(w*.07)+'px Montserrat, sans-serif';c.globalAlpha=.85;c.fillText(red?'−1 € / Sekunde':'+1 € / Sekunde',0,h*.0);c.globalAlpha=1
 if(timer){c.beginPath();c.roundRect(-w*.38,h*.12,w*.76,w*.22,w*.11);c.fillStyle=red?'#ffffff':'#ff3b4a';c.fill();c.fillStyle=red?'#b8102a':'#fff';c.font='900 '+(w*.11)+'px Montserrat, sans-serif';c.fillText(timer,0,h*.12+w*.11)}
 c.restore();c.beginPath();c.roundRect(-w*.12,-h/2-6,w*.24,14,7);c.fillStyle='#14141c';c.fill();c.restore()}
const eur=(n)=>(n<0?'−':'')+Math.abs(n).toLocaleString('de-DE')+' €'
// ---------- small HUD timer (top right) used in the run/shop shots
function hud(c,t,secLeft){c.save();c.translate(1600,150);c.rotate(-.02);c.lineWidth=10;c.strokeStyle=INK;c.beginPath();c.roundRect(-230,-70,460,140,30);c.fillStyle=secLeft<=5?'#ff3b4a':'#1747d8';c.fill();c.stroke()
 text(c,'NOCH 00:'+String(max(0,secLeft)).padStart(2,'0'),0,6,70,'#fff',10,'#130f1b',420);c.restore()}
// ---------- S1 street time-lapse
function nightFar(c,v,nt,showShop=1){
 if(nt<=0)return
 v.far(()=>{for(const [x,y,w,h,k] of WIN0){if(k===0)continue;c.save();c.globalAlpha=nt*.85;c.fillStyle=k===2?'#ffe3a0':'#ffc870';c.fillRect(x+4,y+4,w-8,h-8);c.restore();light(c,x+w/2,y+h/2,w*1.1,'#ffc86e',nt*.5)}
  if(showShop){c.save();c.beginPath();c.rect(SHOP.x,SHOP.y,SHOP.w,SHOP.h);c.clip();c.globalAlpha=nt;c.drawImage(layer('streetEU',0,0),0,0);c.restore()
   light(c,SHOP.x+SHOP.w/2,SHOP.y+SHOP.h/2,600,'#bfe2ff',nt*.3);for(let k=0;k<4;k++)light(c,1000+k*190,710,140,['#3a7bff','#ff6a3d','#4fd17a','#c45bff'][k],nt*.6)
   c.save();c.globalAlpha=nt;c.beginPath();c.roundRect(760,520,960,90,8);c.fillStyle='#2b3a8a';c.fill();c.restore();light(c,1240,566,420,'#6f8cff',nt*.5)
   c.save();c.globalAlpha=nt;text(c,'ELEKTRO',1240,566,64,'#ffffff',10,'#14183a');c.restore()}})}
function nightPass(c,v,nt,showShop=1){
 if(nt<=0)return
 v.mid(()=>{for(const [x,y] of LAMPS){cone(c,x+68,y+24,1440,330,'#ffd98a',nt*.4);light(c,x+68,y+20,220,'#fff2c0',nt*.7);light(c,x+68,y+20,60,'#ffffff',nt*.6)}
  if(showShop){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=nt*.35;const g=c.createLinearGradient(0,1050,0,1390);g.addColorStop(0,'#bfe2ff');g.addColorStop(1,'#bfe2ff00');c.fillStyle=g;c.beginPath();c.moveTo(880,1050);c.lineTo(1700,1050);c.lineTo(1900,1390);c.lineTo(700,1390);c.closePath();c.fill();c.restore()}})}
function S1(c,t){
 const u=t/3.8,v=view2(c,'streetEU',mix(1.0,1.12,smooth(u)),mix(1100,1300,smooth(u)),1000)
 const tv=t<.9?0:t<1.7?smooth((t-.9)/.8):t<2.3?1:1+smooth((t-2.3)/.8)
 tod(c,tv);nightFar(c,v,clamp(tv-1))
 v.mid(()=>{ // time-lapse passers-by (fast, ghosted)
  for(let k=0;k<3;k++){const ph=((t*.45+k*.37)%1),x=mix(-300,2900,ph);if(abs(x-1320)<120)continue;shadow(c,x,GROUND-70,60);extra(c,x,GROUND-70,560,t*3+k,[0,2,4][k])}
  shadow(c,1320,GROUND,110);bruno(c,1320,GROUND,650,t,{pose:'phone',face:tv<1.5?'curious':'surprised'})})
 tod(c,tv,.45)
 nightPass(c,v,clamp(tv-1))
 const lab=tv<.5?'TAG':tv<1.5?'ABEND':'NACHT';c.save();c.globalAlpha=.85;text(c,lab,210,90,54,'#fff',9,'#130f1b',400);c.restore()}
function S2(c,t){
 const u=(t-3.8)/2,v=view2(c,'streetEU',mix(1.35,1.5,smooth(u)),mix(1250,1400,smooth(u)),1060)
 tod(c,2);nightFar(c,v,1)
 const bx=mix(700,1560,smooth(u*1.05))
 v.mid(()=>{shadow(c,bx,GROUND,110);bruno(c,bx,GROUND,650,t,{pose:'run',face:'scared'})})
 tod(c,2,.45);nightPass(c,v,1)
 v.mid(()=>light(c,bx,GROUND-330,360,'#bfe2ff',.25*clamp((bx-900)/400)))
 hud(c,t,7-floor((t-3.8)*1.2))}
function S3(c,t){
 const u=(t-5.8)/2.6,v=view2(c,'shopEU',mix(1.2,1.6,smooth(u)),mix(1500,1720,smooth(u)),mix(1000,940,smooth(u)))
 const left=5-floor((t-5.8)/.6)
 v.mid(()=>{shadow(c,1450,1440,110);bruno(c,1450,1440,660,t,{pose:'phone',face:left<=3?'scared':'worried'})})
 v.front()
 if(left>0){const t0=5.8+(5-left)*.6;kw(c,t,t0,t0+.58,String(left),430,560,340,'#ff3b4a')}
 hud(c,t,max(0,left))}
function S4(c,t){
 insertBG(c,'roomEU',0,0,'rgba(4,6,26,.78)')
 const u=t-8.4,n=4996+floor(u/.4),red=u>1.25,val=red?eur(-floor((u-1.25)/.2)-1):eur(min(5000,n)),sh=red&&u<1.45?14*sin(u*90):0
 light(c,960,540,900,red?'#ff3b4a':'#2f7bff',.55)
 c.save();c.translate(sh,0);holdPhone(c,t,red,val,u)
 c.restore()
 if(red&&u<1.4){c.save();c.globalAlpha=(1.4-u)*2;c.fillStyle='#ff2040';c.fillRect(0,0,1920,1080);c.restore()}
 if(u>1.1&&u<1.3){noise(c,floor(t*30),.25)}}
function holdPhone(c,t,red,val,u){
 arm(c,300,1400,880,880,230);palm(c,900,860,150,-.4)
 phoneUI(c,960,520+8*sin(t*2),420,-.06+.01*sin(t*1.3),val,red?1:0,red?'LIMIT!':'NOCH 00:0'+max(0,4-floor(u/.4)))
 thumb(c,760,760,.5,1.3)}
function S5(c,t){
 const u=(t-10.4)/2.4,v=view2(c,'roomEU',mix(1.5,1.65,smooth(u)),mix(1250,1300,smooth(u)),980)
 const bx=1150,fx=1560,H=650,k=H/1156,px=bx+382*k,py=1440-760*k
 v.mid(()=>{shadow(c,fx,1440,110);felix(c,fx,1440,H*.96,t,u<.5?'idle':'shock');shadow(c,bx,1440,110);bruno(c,bx,1440,H,t,{pose:'phone',face:u<.5?'curious':'scared'})})
 v.front()
 // screen-space phone position (mid layer transform)
 const [tx,ty,s]=v.tr(1),sx=tx+px*s,sy=ty+py*s,flick=.85+.15*sin(t*23)*sin(t*7)
 darkness(c,.93,[[sx,sy,560*flick,1],[sx+60,sy-140,420,.6]])
 light(c,sx,sy,700,'#2f7bff',.55*flick);light(c,sx+200,sy-160,420,'#5a9bff',.35*flick);light(c,sx,sy,70,'#e8f0ff',.9)
 // window moonlight rim
 c.save();c.globalAlpha=.25;c.fillStyle='#4a5a9a';c.fillRect(0,0,1920,1080);c.globalCompositeOperation='destination-over';c.restore()}
function S6(c,t){
 const u=(t-12.8)/2.2,v=view2(c,'streetEU',mix(1.45,1.55,smooth(u)),mix(1330,1400,smooth(u)),1080)
 tod(c,2);nightFar(c,v,1,0)
 const FY=GROUND,bx=1060,wx=1500,fight=u>.45&&u<.75,after=u>=.75
 v.mid(()=>{
  if(!fight&&!after){const tug=22*sin(t*14),H=650,kk=H/1156,tl=.85,x0=bx+tug
   const hx=x0+541*kk,hy=FY-277*kk,wxx=hx+330
   shadow(c,x0,FY,110);bruno(c,x0,FY,H,t,{pose:'point',face:'annoyed',tilt:tl})
   shadow(c,wxx,FY,60);wurst(c,wxx,FY,190,t,{pose:'idle',face:'sly',flip:true,tilt:-.15})
   const mx=wxx-185,my=FY-100
   c.save();c.translate((hx+mx)/2,(hy+my)/2);c.rotate(Math.atan2(my-hy,mx-hx));c.beginPath();c.roundRect(-80,-30,160,60,12);c.fillStyle='#14141c';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.fillStyle='#2f7bff';c.fillRect(-66,-20,132,40);c.restore()
   light(c,(hx+mx)/2,(hy+my)/2,160,'#2f7bff',.5)}
  if(fight){const cx=1280,cy=FY-260,sc=1+.06*sin(t*30)
   c.save();c.translate(cx,cy);c.scale(sc,sc);for(let i=0;i<9;i++){const a=i/9*2*PI+t*3;c.beginPath();c.arc(cos(a)*150,sin(a)*90,120,0,2*PI);c.fillStyle='#e8e2ea';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke()}
   c.beginPath();c.ellipse(0,0,230,150,0,0,2*PI);c.fillStyle='#e8e2ea';c.fill()
   for(let i=0;i<4;i++){const a=t*9+i*1.6;c.save();c.translate(cos(a)*200,sin(a)*120);c.rotate(a);c.beginPath();c.roundRect(-20,-70,40,140,20);c.fillStyle=i%2?SLEEVE:'#8a4a2a';c.fill();c.lineWidth=7;c.stroke();c.restore()}
   c.restore();burst(c,cx+260,cy-200,.55,'GRRR!',t-(12.8+2.2*.45))}
  if(after){shadow(c,bx+80,FY,110);bruno(c,bx+80,FY,650,t,{pose:'phone',face:'shocked'});shadow(c,wx,FY,60);wurst(c,wx,FY,190,t,{pose:'idle',face:'sulky',flip:true})}})
 tod(c,2,.4);nightPass(c,v,1,0)
 v.mid(()=>light(c,1250,FY-300,420,'#ffd98a',.18))}
export function paint(c,t){
 c.clearRect(0,0,1920,1080)
 const i=cuts.findIndex((x,j)=>t>=x&&t<cuts[j+1]);[S1,S2,S3,S4,S5,S6][max(0,i)](c,t)
 const sinceCut=min(...cuts.map(x=>t>=x?t-x:99));if(sinceCut<.12&&t>.1){c.save();c.globalAlpha=(.12-sinceCut)/.12*.5;c.fillStyle='#fff';c.fillRect(0,0,1920,1080);c.restore()}
 if(t>14.4){c.save();c.globalAlpha=smooth((t-14.4)/.6);c.fillStyle='#000';c.fillRect(0,0,1920,1080);c.restore()}}
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;paint(c,f/30)},[f])
 return <canvas ref={r} width={1920} height={1080} style={{width:'100%',height:'100%'}}/>}
registerRoot(()=><Composition id="EUtest" component={V} durationInFrames={FR} fps={30} width={1920} height={1080}/>)
