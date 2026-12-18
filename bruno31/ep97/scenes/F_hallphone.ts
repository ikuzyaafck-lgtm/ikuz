// Segment F (hall97, phone side): wall phone with curly cable, family listens from the doors, numbers by heart,
// split screen with Oma ("Mein Knie sagt Regen"), q1 card while Bruno waits on the line (cable yanks him back)
import {T} from '../T'
import '../loc/hall97'
import '../loc/oma97'
import {bruno,wurst} from '../../core/actors'
import {granny,extra} from '../../core/friends'
import {shadow,text} from '../../core/style'
import {view,sin,cos,PI,clamp,smooth,mix,kw,burst,qcard} from '../kit'
import {shot,walk,curl,handset,INK} from './a1kit'
export const lines=["phone","oma","q1"]
const BX=1790,FY=1440,PX=1960
const rows=(S)=>{const w=T.w,s=T.s
 const r:any[]=[[S.t0,'hall97',1.05,1.12,1650,1750,960,960,3],
  [s('phone'),'hall97',2.2,2.35,1900,1910,900,890,9],
  [w('phone','Familie'),'hall97',1.1,1.15,1880,1860,950,950,3],
  [w('phone','Omas'),'hall97',1.6,1.7,1860,1840,950,940,7],
  [w('phone','Heute'),'hall97',2.15,2.25,1800,1800,930,925,9]]
 if(T.has('telefonbuch'))r.push([s('telefonbuch'),'hall97',1.9,2.05,1990,1970,1000,990,8])
 r.push([s('oma'),'split'],[s('q1'),'hall97',1.4,1.5,1960,1920,1000,1000,5])
 return r}
// Bruno at the phone; returns nothing. cradled handset at his right ear + curly cable to the wall plate
function brunoPhone(c,t,S,opt){
 const w=T.w,s=T.s,lift=s('phone')+.7
 let [bx,bm]=walk(t,S.t0+.1,s('phone')-.1,1100,BX)
 // q1: walks away until the cable is taut, gets yanked back (twice)
 let yank=0
 if(t>s('q1')){const k=((t-s('q1')-.6)%4.2+4.2)%4.2;const out=smooth(clamp(k/1.6)),back=k>1.6?smooth(clamp((k-1.6)/.3)):0;bx=BX+260*out*(1-back);bm=k<1.6&&k>0;yank=k>1.6&&k<2.4?1:0}
 const off=t>lift, dial=t>w('phone','Omas')&&t<w('phone','Heute')-.2
 const pose=yank?'panic':bm?'walk':dial?((t*4)%1<.5?'wave':'idle'):'idle'
 const face=opt.face
 if(off){const hx=bx+122,hy=FY-468;curl(c,PX,960,hx-6,hy+70,70+60*(1-clamp(Math.abs(bx-BX)/260)),22);handset(c,hx,hy,1.4,.62)}
 else{curl(c,1905,955,PX-62,752,25,9);handset(c,PX,742,0,.6)}
 shadow(c,bx,FY,150);bruno(c,bx,FY,640,t,{pose,face})
 return [bx,yank]
}
function family(c,t,S){
 const f=T.w('phone','Familie'), u=smooth((t-f)/.6)
 if(u<=0)return
 c.save();c.beginPath();c.rect(1340,380,310,840);c.clip()                   // mum leans out of the kitchen door
 c.translate(mix(1250,1470,u),FY);c.rotate(.08*u+.015*sin(t*1.7));shadow(c,0,0,110);extra(c,0,0,610,t*.0,0);c.restore()
 const k=Math.max(u*(1-smooth((t-T.w('phone','Heute')+.5)/.4)),smooth((t-T.s('q1'))/.6));if(k<=0)return
 c.save();c.beginPath();c.rect(2210,380,330,840);c.clip()                   // little brother in the bath door gap
 c.translate(mix(2560,2300,k),FY);c.rotate(-.12*k+.015*sin(t*2.1));shadow(c,0,0,90);extra(c,0,0,470,t*.0,3);c.restore()
}
function hallScene(c,t,S,face,sh){
 const v=view(c,'hall97',sh.Z,sh.fx,sh.fy,sh.bl,sh.W||1920,sh.H||1080)
 let r:any=[0,0]
 v.mid(()=>{
  family(c,t,S)
  const book=T.has('telefonbuch')&&t>T.s('telefonbuch')
  if(book){shadow(c,1965,962,70);wurst(c,1965,962,185,t,{face:'sleepy',flip:true})}
  else{const [wx,wm]=walk(t,S.t0+.4,T.s('phone')+.3,800,1520);shadow(c,wx,FY,90);wurst(c,wx,FY,185,t,{pose:wm?'walk':'idle',face:t>T.w('phone','Familie')?'listening':'happy'})}
  r=brunoPhone(c,t,S,{face})
 })
 if(!sh.W&&sh.Z<1.4)v.front()
 return r}
function omaScene(c,t,sh){
 const w=T.w,v=view(c,'oma97',sh.Z,sh.fx,sh.fy,sh.bl,960,1080), kn=w('oma','Knie'), rg=w('oma','Regen')
 v.mid(()=>{
  if(t>rg){c.save();c.beginPath();c.rect(1925,225,450,430);c.clip();c.strokeStyle='#ffffffaa';c.lineWidth=4;for(let k=0;k<30;k++){const x=1925+((k*97)%450),y=225+((k*53+t*900)%480);c.beginPath();c.moveTo(x,y);c.lineTo(x-10,y+40);c.stroke()}c.restore()}
  const gx=1560
  curl(c,1765,1030,gx+70,FY-330,60,16)
  shadow(c,gx,FY,120);granny(c,gx,FY,560,t,t>w('oma','Oma',2)&&t<T.e('oma')?'talk':'smile')
  handset(c,gx+92,FY-372,1.3,.6,'#e5484d')
  if(t>kn){const a=(t-kn)*6;c.save();c.lineCap='round';c.lineWidth=7;c.strokeStyle='#ff3b3b';c.fillStyle='#ff3b3b55';c.beginPath();c.arc(gx+30,FY-95,40+8*sin(a),0,2*PI);c.fill();for(let k=0;k<5;k++){const an=-2.4+k*.75,r0=55+8*sin(a),r1=115+14*sin(a);c.beginPath();c.moveTo(gx+30+r0*cos(an),FY-95+r0*sin(an));c.lineTo(gx+30+r1*cos(an),FY-95+r1*sin(an));c.stroke()}c.restore()}
 })}
function cloud(c,t,x,y,a){
 if(a<=0)return;const s=smooth(clamp(a/.25))
 c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=8;c.strokeStyle=INK
 c.beginPath();c.arc(-60,10,55,PI*.5,PI*1.5);c.arc(0,-30,70,PI,0);c.arc(70,10,50,PI*1.5,PI*.5);c.closePath();c.fillStyle='#e9eef6';c.fill();c.stroke()
 c.strokeStyle='#3ad0ff';c.lineWidth=9;c.lineCap='round';for(let k=0;k<4;k++){const yy=((t*2+k*.27)%1)*70;c.beginPath();c.moveTo(-70+k*45,80+yy);c.lineTo(-80+k*45,105+yy);c.stroke()}
 c.restore()}
export function draw(c,t,S){
 const R=rows(S),sh:any=shot(t,R,S.t1),w=T.w,we=T.we
 const face=t<T.s('phone')?'neutral':t<w('phone','Familie')?'curious':t<w('phone','Omas')?'worried':t<w('phone','Heute')?'proud':t<T.e('phone')+.3?'shocked':
  t<T.s('oma')?'think':t<w('oma','Knie')?'talk':t<T.s('q1')?'laugh':((t*.5)%1<.5?'neutral':'think')
 if(sh.kind==='split'){
  c.save();c.beginPath();c.rect(0,0,958,1080);c.clip();hallScene(c,t,{...S},face,{Z:1.45,fx:1700,fy:1060,bl:6,W:960,H:1080});c.restore()
  c.save();c.beginPath();c.rect(962,0,958,1080);c.clip();c.translate(962,0);omaScene(c,t,{Z:1.5+.08*sh.e,fx:1450,fy:1080,bl:6});c.restore()
  c.fillStyle='#fffaf0';c.fillRect(948,0,24,1080);c.lineWidth=6;c.strokeStyle=INK;c.strokeRect(948,-10,24,1100)
  kw(c,t,w('oma','App'),we('oma','App')+.9,'KEINE APP',480,170,110)
  cloud(c,t,1440,190,t-w('oma','Regen'))
  kw(c,t,w('oma','daneben'),S.t1,'100 %',480,170,130)
  return}
 const [bx,yank]=hallScene(c,t,S,face,sh)
 kw(c,t,w('phone','Kabel'),we('phone','Kabel')+1,'MIT KABEL',600,200,130)
 kw(c,t,w('phone','auswendig'),w('phone','Heute')-.1,'47 11 08',420,160,100)
 kw(c,t,w('phone','Kumpel'),w('phone','Heute')-.1,'23 05 97',960,120,100)
 kw(c,t,w('phone','Pizzeria'),w('phone','Heute')-.1,'33 33 33',1500,160,100)
 kw(c,t,w('phone','eigene'),T.e('phone')+1.2,'0176 … ???',1380,220,120)
 if(yank&&t>T.s('q1'))burst(c,1650,150,.35,'BOING!',(((t-T.s('q1')-.6)%4.2)+4.2)%4.2-1.6)
 qcard(c,t,T.s('q1'),T.e('q1')+2.2,'Welche Nummer aus deiner Kindheit','kannst du noch auswendig?')
}
export const sfx=():any[]=>{
 const w=T.w,s=T.s,t0=s('phone')-2.2,o:any[]=[]
 for(let k=0;k<6;k++)o.push([t0+.1+k*.33,'step',.35])
 for(const r of rows({t0}).slice(1))o.push([r[0],'whoosh',.3])
 o.push([s('phone')+.7,'click',.6],[w('phone','Kabel'),'pop',.5],[w('phone','Familie')+.2,'door',.4])
 for(let k=0;k<8;k++)o.push([w('phone','Omas')+.2+k*.25,'beep',.3])
 for(const k of ['auswendig','Kumpel','Pizzeria'])o.push([w('phone',k),'pop',.45])
 o.push([w('phone','eigene'),'pop',.4])
 if(T.has('telefonbuch'))o.push([s('telefonbuch')+.3,'thud',.4])
 o.push([s('oma'),'ring_phone',.5],[s('oma')+.8,'click',.4],[w('oma','App'),'pop',.4],[w('oma','Knie'),'boing',.3],[w('oma','Regen'),'water',.4],[w('oma','daneben'),'pop',.5])
 for(let k=0;k<4;k++){const y=s('q1')+.6+k*4.2+1.6;if(y<T.e('q1')+2.2)o.push([y,'boing',.5])}
 return o}
