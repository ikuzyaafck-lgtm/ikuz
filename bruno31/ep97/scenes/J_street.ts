// Segment J (street with phone booth): booth, mum, map (owner: agent 2)
import {T} from '../T'
import {bruno,wurst} from '../../core/actors'
import {extra} from '../../core/friends'
import {shadow} from '../../core/style'
import {sin,cos,PI,floor,clamp,smooth,mix,layer,burst,kw,cta,LW,LH} from '../kit'
import {PB97,boothFront} from '../loc/street97'
import {pick,cam,cuts,handP,handW,wHead,insert,rr,tx,dark,TW} from './G_living'
export const lines=["booth","mum","map"]
const INK='#211424',bo='booth',mu='mum',ma='map',bm='bait_map'
let SH:any=null
function shots(S){return [
 [S.t0,'street97',1.0,1.06,1200,1400,960,955,3],
 [T.w(bo,'Telefonkarte')-.2,'card'],
 [T.w(bo,'Kleingeld')-.15,'street97',1.05,1.0,1250,1050,980,980,3],
 [T.s(mu)-.1,'street97',1.9,2.0,1760,1760,1040,1030,9],
 [T.w(mu,'Hallo')-.1,'split'],
 [T.w(mu,'Einen')-.1,'street97',1.55,1.65,1700,1730,1060,1050,6],
 [T.w(mu,'Felix',2)-.15,'split'],
 [T.w(mu,'Bis')-.15,'street97',2.2,2.6,1760,1760,1030,1010,10],
 [T.s(ma)-.15,'street97',1.3,1.4,1250,1300,1020,1010,4],
 [T.w(ma,'zwei')-.25,'zoom'],
 [T.w(ma,'Und')-.1,'street97',1.35,1.25,1250,1250,1040,1030,4],
 ...(T.has(bm)?[[T.s(bm)-.15,'street97',1.5,1.6,1250,1280,1090,1085,6]]:[]),
]}
const BX=1300   // Bruno outside the booth / map spot
function phoneCard(c,t,t0){ // insert: phone unit display + card in the slot
 const W=1920,H=1080,u=smooth((t-t0)/.4)
 c.save();c.filter='blur(14px)';c.drawImage(layer('street97',0,0),-700,-300,LW*1.3,LH*1.3);c.restore()
 c.save();c.translate(960,560+(1-u)*500);rr(c,-420,-420,840,900,'#4a4a58',12,40);rr(c,-360,-340,500,200,'#9ccf8a',10,20)
 const lr=T.w(bo,'leer'),bl=t>lr&&(t*3%1)<.6
 c.fillStyle='#1d2a12';c.font='900 130px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(bl||t<lr?'0,00':'',-110,-240)
 rr(c,200,-120,180,26,'#211424',0,6);c.save();c.beginPath();c.rect(150,-700,300,593);c.clip();c.translate(290,-110-mix(160,0,smooth((t-t0-.2)/.5)));rr(c,-80,-260,160,250,'#ffcf3f',8,10);rr(c,-50,-120,46,40,'#d9c27a',4,4);tx(c,'KARTE',0,-210,26,INK);c.restore()
 for(let i=0;i<12;i++)rr(c,-200+(i%3)*150,20+floor(i/3)*100,110,76,'#cfd3dc',7,12)
 c.restore()
 if(t>lr)burst(c,1500,200,.5,'LEER!',t-lr)
}
function mumPanel(c,t,x0,w){ // Felix's mum in her hallway (right half)
 c.save();c.beginPath();c.rect(x0,0,w,1080);c.clip()
 c.fillStyle='#bfe0b0';c.fillRect(x0,0,w,1080);for(let x=x0;x<x0+w;x+=70){c.fillStyle='#a8cf98';c.fillRect(x,0,24,1080)}
 c.fillStyle='#8a5a32';c.fillRect(x0,820,w,260);rr(c,x0+w-260,220,180,260,'#ffe7b0',8,6);rr(c,x0+w-240,240,140,220,'#7fb35a',5,4)
 rr(c,x0+80,600,220,26,'#7a4426',7,6);rr(c,x0+100,626,20,280,'#7a4426',6);rr(c,x0+260,626,20,280,'#7a4426',6);rr(c,x0+130,540,120,60,'#e9732e',6,10)   // phone table + phone
 const mx=x0+w*.5;shadow(c,mx,1080,130);extra(c,mx,1150+4*sin(t*2),780,t,4)
 // receiver at her ear, small hand (sleeve purple)
 c.save();c.translate(mx+175,560);c.rotate(.2);rr(c,-20,-90,40,180,'#e9732e',7,18);c.restore()
 c.save();c.translate(mx+200,620);c.beginPath();c.ellipse(0,0,34,28,.4,0,2*PI);c.fillStyle='#ffd8b7';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.restore()
 c.save();c.lineWidth=6;c.strokeStyle=INK;c.beginPath();for(let i=0;i<14;i++)c.lineTo(mx+200-i*20+10*sin(i*2),660+i*10);c.stroke();c.restore()
 c.restore();c.lineWidth=12;c.strokeStyle=INK;c.beginPath();c.moveTo(x0,0);c.lineTo(x0,1080);c.stroke()
}
function mapSheet(c,x,y,w,h,crumple,t){c.save();c.translate(x,y);c.lineJoin='round'
 const n=6;for(let i=0;i<n;i++){const px=-w/2+i*w/n,sk=crumple*30*sin(i*2.1+t*3);c.beginPath();c.moveTo(px,-h/2+sk);c.lineTo(px+w/n,-h/2-sk);c.lineTo(px+w/n,h/2+sk);c.lineTo(px,h/2-sk);c.closePath();c.fillStyle=i%2?'#fff6dc':'#f4eacb';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke()}
 c.save();c.beginPath();c.rect(-w/2,-h/2,w,h);c.clip();c.globalAlpha=.9
 c.fillStyle='#9fe0a0';c.fillRect(-w*.3,-h*.3,w*.22,h*.3);c.fillStyle='#7cc8f0';c.beginPath();c.moveTo(-w/2,h*.2);c.quadraticCurveTo(0,0,w/2,h*.3);c.lineTo(w/2,h*.38);c.quadraticCurveTo(0,h*.08,-w/2,h*.28);c.fill()
 c.strokeStyle='#e9a06a';c.lineWidth=10;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(-w/2,i*h/7+5*i);c.lineTo(w/2,i*h/7-8*i);c.stroke();c.beginPath();c.moveTo(i*w/7,-h/2);c.lineTo(i*w/7+20,h/2);c.stroke()}
 c.fillStyle='#e53b3b';c.beginPath();c.arc(w*.18,-h*.12,14,0,2*PI);c.fill()
 c.restore();c.restore()}
export function draw(c,t,S){
 if(!SH)SH=shots(S)
 const {row,e}=pick(SH,t),kind=row[1]
 const rol=T.w(bo,'rollt'),back=T.w(bo,'zurück'),wB=T.w(bo,'Wurst'),hal=T.w(mu,'Hallo'),weg=T.w(mu,'weg'),weg2=T.w(mu,'Weg')
 if(kind==='card'){phoneCard(c,t,row[0]);return}
 if(kind==='split'){
  // left: Bruno in the booth (own camera), right: mum
  c.save();c.beginPath();c.rect(0,0,960,1080);c.clip();c.translate(-480,0);const v=cam(c,['', 'street97',1.9,1.95,1760,1760,1040,1035,8],smooth(clamp((t-row[0])/3)));v.mid(()=>boothBruno(c,t));c.restore()
  mumPanel(c,t,960,960)
  if(t>hal&&t<hal+1)burst(c,1500,180,.38,'HALLO?',t-hal)
  kw(c,t,weg,T.we(mu,'weg')+.7,'WEG.',1440,180,150)
  return
 }
 if(kind==='zoom'){
  const z=T.w(ma,'zwei'),u=clamp((t-z)/1.2)
  c.save();c.translate(960,560);c.rotate(-.03);mapSheet(c,0,0,2100,1300,0,t);c.restore()
  // two fingers spread (pinch-zoom), the paper doesn't care
  const sp=40+160*smooth((u*2)%1)
  c.save();c.translate(1250,820);c.rotate(-.5);c.lineJoin='round';c.lineWidth=12;c.strokeStyle=INK
  c.beginPath();c.moveTo(500,500);c.lineTo(200,160);c.lineTo(60,280);c.lineTo(360,640);c.closePath();c.fillStyle='#e0302a';c.fill();c.stroke()
  c.beginPath();c.ellipse(110,140,170,135,-.6,0,2*PI);c.fillStyle='#f4d0ae';c.fill();c.stroke()
  for(const s of [-1,1]){c.save();c.rotate(s*sp/600);c.beginPath();c.roundRect(-260,s*40-26,300,52,26);c.fill();c.stroke();c.restore()}
  c.restore()
  kw(c,t,T.w(ma,'Papier'),T.we(ma,'nicht')+.9,'ZOOMT NICHT',960,170,130)
  return
 }
 const v=cam(c,row,e)
 v.mid(()=>{
  const FY=1440,L=640,wh=185
  if(t<T.s(mu)-.15){  // booth line: walk to the booth, coin rolls away, Wurst fetches it
   let bx=1300,bpose='idle',bface='smile',wx=1000,wf=false,wpose='idle',wface='happy'
   if(t<T.s(bo)){const u=clamp((t-S.t0)/(T.s(bo)-.3-S.t0));bx=mix(400,1300,smooth(u));wx=bx-330;bpose=wpose=u<1?'walk':'idle';bface='curious'}
   else{bface=t<T.w(bo,'Telefonzelle')?'smile':t<rol?'think':t<wB?'panic':t<back+.3?'surprised':'laugh';bpose=t>rol&&t<wB?'panic':t>back+.3?'point':'idle'}
   // coin path
   const cr=clamp((t-rol)/1.3),cx=t<rol?BX+215:t<wB?mix(BX+215,380,smooth(cr)):0
   if(t>T.w(bo,'Kleingeld')-.1&&t<wB&&t>=rol-0){c.save();c.translate(cx,t<rol?FY-385:mix(FY-385,FY-20,smooth(clamp((t-rol)/.35))));c.rotate(-(t-rol)*14);c.beginPath();c.arc(0,0,20,0,2*PI);c.fillStyle='#d9c27a';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.beginPath();c.moveTo(-14,0);c.lineTo(14,0);c.stroke();c.restore()}
   if(t>T.w(bo,'Kleingeld')-.1&&t<rol){const [hx,hy]=handP(bx,FY,L);c.beginPath();c.arc(hx+8,hy-14,20,0,2*PI);c.fillStyle='#d9c27a';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()}
   if(t>rol){ // Wurst runs left after it, returns with the coin
    const go=clamp((t-wB+.2)/1.0),ret=clamp((t-back+.1)/1.0)
    if(t<back-.1){wx=mix(1000,330,smooth(go));wf=true;wpose=go>0&&go<1?'run':'idle';wface=t<wB-.2?'surprised':'happy'}
    else{wx=mix(330,1000,smooth(ret));wf=false;wpose=ret<1?'run':'idle';wface='proud'}
   }
   shadow(c,wx,FY,110);wurst(c,wx,FY,wh,t,{pose:wpose,face:wface,flip:wf})
   if(t>back-.1){const [hx,hy]=wHead(wx,FY,wh,wf);c.beginPath();c.arc(hx+40,hy+30,18,0,2*PI);c.fillStyle='#d9c27a';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()}
   shadow(c,bx,FY,170);bruno(c,bx,FY,L,t,{pose:bpose,face:bface})
   if(t>rol&&t<rol+1)burst(c,BX-200,FY-760,.4,'KLING!',t-rol)
   if(t>back+.9&&t<back+1.9)burst(c,1150,FY-330,.36,'WUFF!',t-back-.9)
  }
  else if(t<T.s(ma)){boothBruno(c,t)}
  else{ // map line
   const st=T.w(ma,'Stadtplan'),ri=T.w(ma,'Riesig'),und=T.w(ma,'Und'),wx=760
   const op=smooth((t-st)/.6),cr=smooth((t-und-.2)/.6)
   let wface=t<st?'curious':t<und?'surprised':'dizzy'
   shadow(c,wx,FY,110);wurst(c,wx,FY,185,t,{pose:'idle',face:wface})
   const bmT=T.has(bm)&&t>TW(bm,'Dann',.6);shadow(c,BX,FY,170);bruno(c,BX,FY,640,t,{pose:t<st?'shrug':bmT?'wave':'idle',face:t<T.w(ma,'Navi')?'think':t<st?'annoyed':t<und?'surprised':'panic'})
   if(t>st){const w=mix(120,900,op)*(1-.35*cr),h=mix(160,360,op)*(1-.1*cr);mapSheet(c,BX+mix(200,0,op)+cr*-60,FY-170,w,h,cr,t)}
   // map piece wraps Wurst (only head + tail peek out)
   if(t>und+.5){const u=smooth((t-und-.5)/.5);c.save();c.translate(wx-40,FY-55);c.rotate(.05*sin(t*6));c.scale(u,u);mapSheet(c,0,0,230,110,1,t);c.restore()}
   if(t>und+.5&&t<und+1.6)burst(c,wx-60,FY-320,.36,'KNITTER!',t-und-.5)
  }
 })
 v.front()
 dark(c,.55*smooth((t-T.w(mu,'Bis')+.1)/.5)*(1-smooth((t-T.w(mu,'Sorgen')-.2)/.5)))
 kw(c,t,T.w(mu,'Mutter'),T.we(mu,'Mutter')+.8,'MAMA!',960,170,140)
 kw(c,t,T.w(mu,'verschwunden'),T.we(mu,'verschwunden')+.9,'VERSCHWUNDEN',960,170,120)
 kw(c,t,T.w(ma,'Navi'),T.we(ma,'gibt')+.8,'KEIN NAVI',960,160,130)
 kw(c,t,T.w(ma,'Riesig'),T.we(ma,'Riesig')+.9,'RIESIG',960,160,150)
 if(T.has(bm))cta(c,t,T.s(bm),TW(bm,'Kommentaren',.85),T.e(bm)+.4,'comment',1480,250,.8)
}
// Bruno inside the booth with the receiver at his ear (mid coords)
function boothBruno(c,t){
 const FY=PB97.floor-10,L=600,bx=1760
 const pol=t>T.w(mu,'Einen')&&t<T.w(mu,'Felix',2),weg=T.w(mu,'weg')
 const face=t<T.w(mu,'Hallo')?'smile':t<T.w(mu,'Mutter')?'surprised':t<T.w(mu,'Einen')?'worried':pol?'smile':t<weg+.6?'neutral':t<T.w(mu,'Bis')?'shocked':t<T.w(mu,'Sorgen')?'stunned':'think'
 shadow(c,bx,FY,150);c.save();if(pol){c.translate(bx,FY);c.rotate(.04*sin(t*5));c.translate(-bx,-FY)}bruno(c,bx,FY,L,t,{pose:'wave',face});c.restore()
 const [hx,hy]=handW(bx,FY,L);c.save();c.translate(hx+28,hy+40);c.rotate(.12);rr(c,-20,-80,40,160,'#2e3038',7,18);c.restore()
 c.save();c.lineWidth=6;c.strokeStyle=INK;c.beginPath();c.moveTo(hx+34,hy+120);c.quadraticCurveTo(hx+70,hy+330,PB97.x0+350,PB97.top+430);c.stroke();c.restore()
 if(t>T.s(mu)-.1&&t<T.s(mu)+.9)burst(c,bx+260,FY-640,.36,'TUUT…',t-T.s(mu)+.1)
 boothFront(c,0)
}
export const sfx=():any[]=>{
 const S:any={t0:T.s(bo)-2.2},out:any[]=[...cuts(shots(S))]
 for(let i=0;i<6;i++)out.push([S.t0+.15+i*.33,'step',.35])
 out.push([T.w(bo,'Telefonzelle'),'door',.6],[T.w(bo,'Telefonkarte'),'click',.6],[T.w(bo,'leer'),'beep',.6],[T.w(bo,'Kleingeld'),'coin',.5],[T.w(bo,'rollt'),'coin',.7])
 for(let i=0;i<4;i++)out.push([T.w(bo,'Wurst')-.2+i*.25,'step',.3])
 out.push([T.w(bo,'zurück'),'coin',.5],[T.w(bo,'zurück')+.9,'bark',.7])
 out.push([T.s(mu)-.1,'ring_phone',.6],[T.w(mu,'Hallo'),'pop',.4],[T.w(mu,'Mutter'),'boing',.5],[T.w(mu,'weg'),'thud',.6],[T.w(mu,'verschwunden'),'whoosh',.5])
 out.push([T.w(ma,'Navi'),'pop',.5],[T.w(ma,'Stadtplan'),'paper',.8],[T.w(ma,'Riesig'),'rustle',.7],[T.w(ma,'zwei'),'paper',.4],[T.w(ma,'Und'),'rustle',.8],[T.w(ma,'Und')+.5,'paper',.7],[T.w(ma,'Und')+.6,'bark',.4])
 if(T.has(bm))out.push([T.s(bm),'pop',.6],[TW(bm,'Kommentaren',.85),'button',.8],[TW(bm,'Kommentaren',.85),'sparkle',.6])
 return out}
