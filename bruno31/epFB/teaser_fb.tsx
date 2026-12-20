// epFB — 15 s LOOK TEASER «Fußballstar für 7 Tage» (no sound). Composition "TeaserFB", 1920×1080, 30 fps, 450 frames.
// Shots: night stadium crane → training fail → night training (Felix lights, Wurst fetches, 47×) → locker room (NUMMER 9)
// → final: crane over the crowd, 0:4 → 4:4 → penalty (close-up → wide, 5:4!) → title card, fade to black.
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {wurst} from '../core/actors'
import {felix} from '../core/friends'
import {shadow} from '../core/style'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from '../epMIL/kit'
import {lookBg,lookChars} from '../epMIL/look'
import {crowdP} from '../epMIL/people'
import {flash} from '../epMIL/hud'
import {speed} from '../epMIL/props'
import {brunoKit,kitMan,KIT_HOME,KIT_AWAY,KIT_KEEPER,KIT_COACH,whistle,ball} from './fit'
import * as SN from './loc/stadiumNightFB'
import * as FS from './loc/finalStadiumFB'
import * as TR from './loc/trainingFB'
import * as LK from './loc/lockerFB'
const W=1920,H=1080,DUR=15,F='Montserrat, sans-serif'
const E=(u)=>smooth(u)
// ---------- text + HUD ----------
function bigT(c,s,x,y,n,col='#fff',rot=-.04,a=1,sc=1){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(rot);c.scale(sc,sc)
 c.font='900 italic '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 c.lineWidth=n*.22;c.strokeStyle='#0b0710';c.strokeText(s,0,0);c.fillStyle=col;c.fillText(s,0,0);c.restore()}
function pop(c,t,t0,t1,s,x,y,n,col){if(t<t0||t>t1)return;const a=smooth((t-t0)/.12)*(1-smooth((t-t1+.2)/.2)),sc=.6+.4*smooth((t-t0)/.16)+.1*Math.exp(-(t-t0)*7)*sin((t-t0)*28)
 bigT(c,s,x,y,n,col,-.05,a,sc)}
// HUD: DEIN KÖNNEN X %  + badge (FINALE IN X TAGEN / FINALE HEUTE / match score)
function hud(c,t,pct,badge,o:any={}){
 const p=o.pop??9,b=p<.35?1+.2*sin(p/.35*PI):1
 c.save();c.translate(40,30)
 const w=380;c.beginPath();c.roundRect(0,0,w,118,22);c.fillStyle='rgba(16,10,28,.8)';c.fill();c.lineWidth=6;c.strokeStyle='#0b0710';c.stroke()
 c.beginPath();c.roundRect(5,5,w-10,108,18);c.lineWidth=3;c.strokeStyle='#ffd34a';c.stroke()
 c.font='900 26px '+F;c.textAlign='left';c.textBaseline='middle';c.fillStyle='#ffffff';c.fillText('DEIN KÖNNEN',24,30)
 c.save();c.translate(w/2,76);c.scale(b,b);c.font='900 italic 62px '+F;c.textAlign='center';c.lineJoin='round';c.lineWidth=14;c.strokeStyle='#0b0710';const s=Math.round(pct)+' %';c.strokeText(s,0,2)
 const g=c.createLinearGradient(0,-28,0,28);if(p<.6){g.addColorStop(0,'#eaffb0');g.addColorStop(.5,'#7cf03a');g.addColorStop(1,'#22b14c')}else{g.addColorStop(0,'#fff37a');g.addColorStop(.5,'#ffc21a');g.addColorStop(1,'#ff9a00')}
 c.fillStyle=g;c.fillText(s,0,2);c.restore()
 if(badge){c.font='900 30px '+F;const red=o.red,dw=c.measureText(badge).width+44
  c.beginPath();c.roundRect(12,128,dw,50,25);c.fillStyle=red?'#ff3b4a':o.score?'#1f56c8':'#ffffff';c.fill();c.lineWidth=5;c.strokeStyle='#0b0710';c.stroke()
  c.fillStyle=red||o.score?'#ffffff':'#0b0710';c.textAlign='left';c.fillText(badge,34,154)}
 c.restore()}
// ---------- camera helper ----------
function cam(c,kind,a,b,u,L,blur=0){const k=E(clamp(u));const v=view2(c,kind,mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),blur);if(L)lookBg(c,L);return v}
// phone glow (screen-space light at a layer point)
const toScr=(v,j,x,y)=>{const [tx,ty,s]=v.tr(j);return [tx+x*s,ty+y*s,s]}
// switch box prop (layer coords)
function switchBox(c,x,y,s,on){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#211424'
 c.beginPath();c.rect(-90,-420,180,420);c.fillStyle='#8a93a6';c.fill();c.stroke();c.beginPath();c.rect(-70,-400,140,200);c.fillStyle='#5a6274';c.fill();c.stroke()
 c.fillStyle='#ffd23f';c.beginPath();c.moveTo(-20,-380);c.lineTo(20,-380);c.lineTo(0,-330);c.closePath();c.fill()
 c.save();c.translate(0,-300);c.rotate(on?.9:-.9);c.beginPath();c.rect(-8,-110,16,110);c.fillStyle='#3a3a44';c.fill();c.stroke();c.beginPath();c.arc(0,-110,22,0,7);c.fillStyle='#e3262f';c.fill();c.stroke();c.restore()
 c.beginPath();c.arc(50,-230,12,0,7);c.fillStyle=on?'#6cff7a':'#2a4a2a';c.fill();c.stroke();c.restore()}
// ball cart full of balls (layer coords, s = depth scale)
function ballCart(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#211424'
 for(const w of [-130,130]){c.beginPath();c.arc(w,-26,26,0,7);c.fillStyle='#2a2238';c.fill();c.stroke()}
 for(let k=0;k<9;k++){const bx=-140+(k%5)*70+(k>4?35:0),by=-190-(k>4?60:0);ball(c,bx,by,40,k)}
 c.beginPath();c.rect(-180,-200,360,150);c.fillStyle='rgba(31,86,200,.85)';c.fill();c.stroke()
 for(let k=1;k<6;k++){c.beginPath();c.moveTo(-180+k*60,-200);c.lineTo(-180+k*60,-50);c.lineWidth=4;c.stroke()}
 c.font='900 40px '+F;c.textAlign='center';c.fillStyle='#fff';c.fillText('BLITZ',0,-110);c.restore()}
// foreground fans for the crane over the crowd (screen space)
function fgCrowd(c,t,dy,wx){
 const row=(y0,h,n,off,i0)=>{for(let i=0;i<n;i++){const x=off+i*(W+400)/n-200,jy=-Math.abs(sin(t*7+i*1.3))*h*.05;shadow(c,x,y0+dy,h*.2);crowdP(c,x,y0+dy+jy,h,t+i*.3,i0+i,{pose:'panic',face:i%3?'laugh':'happy'})}}
 row(1240,700,7,60,20)
 // barrier with scarf + Wurst jumping on it
 c.save();c.lineJoin='round';c.fillStyle='#1f56c8';c.strokeStyle='#211424';c.lineWidth=8;c.beginPath();c.rect(-20,1060+dy,W+40,40);c.fill();c.stroke()
 for(let k=0;k<12;k++){c.fillStyle=k%2?'#ffffff':'#1f56c8';c.fillRect(k*170,1068+dy,170,24)}c.restore()
 row(1700,900,5,-40,40)
 const wy=1062+dy-Math.abs(sin(t*8.5))*120;shadow(c,wx,1062+dy,90);wurst(c,wx,wy,230,t,{pose:'run',face:'happy'})}
// ---------- shots ----------
type Shot={t0:number,t1:number,draw:(c,t,u)=>void,hud:(t)=>any}
const SH:Shot[]=[]
const add=(t0,t1,draw,h)=>SH.push({t0,t1,draw,hud:h})

// 1 · night, empty stadium: crane from the masts down to tiny Bruno on the pitch with his glowing phone
add(0,2.5,(c,t,u)=>{const v=cam(c,'stadiumNightFB',[1.25,1300,300],[.94,1330,860],u/.92,'')
 const bx=1330,by=935,s=SN.fbS(by)
 v.mid(()=>{SN.goalFB(c,0);for(const [x,y] of [[1100,980],[1560,1000],[1480,900]] as any)ball(c,x,y-14*SN.fbS(y)*2,15*SN.fbS(y)*2.2,x)
  shadow(c,bx,by,150*s);brunoKit(c,bx,by,640*s,t,{pose:'phone',face:'think'})})
 v.front();SN.floodPass(c,v,.28,t)
 const [px,py,sc]=toScr(v,1,bx+.2*640*s,by-.6*640*s);light(c,px,py,90*sc,'#9fe2ff',.8);light(c,px,py+.1*640*s*sc,150*sc,'#7fc8ff',.25)
 // phone screen pop: search card
 if(t>1.2){const a=smooth((t-1.2)/.2),k=.75+.25*smooth((t-1.2)/.25)+.06*Math.exp(-(t-1.2)*7)*sin((t-1.2)*26)
  c.save();c.globalAlpha=a;c.translate(1060,300);c.scale(k,k);c.rotate(-.025);c.lineJoin='round'
  c.beginPath();c.roundRect(-560,-70,1120,140,70);c.fillStyle='#ffffff';c.fill();c.lineWidth=10;c.strokeStyle='#0b0710';c.stroke()
  c.beginPath();c.arc(-480,-6,24,0,7);c.lineWidth=9;c.stroke();c.beginPath();c.moveTo(-462,12);c.lineTo(-438,36);c.stroke()
  c.font='800 56px '+F;c.textAlign='left';c.textBaseline='middle';c.fillStyle='#211424';c.fillText('Elfmeter in 5 Minuten lernen',-410,2,930)
  c.beginPath();c.moveTo(40,66);c.lineTo(150,66);c.lineTo((px-1060)/k,(py-300-40)/k);c.closePath();c.fillStyle='#ffffff';c.fill();c.lineWidth=6;c.stroke();c.beginPath();c.roundRect(-555,-65,1110,130,65);c.fill();c.font='800 56px '+F;c.fillStyle='#211424';c.fillText('Elfmeter in 5 Minuten lernen',-410,2,930);c.restore()}
},(t)=>({pct:0,badge:'FINALE IN 7 TAGEN'}))

// 2 · training ground, day: run-up, kick, the ball rolls through his legs, he falls; coach shouts and points
add(2.5,4.5,(c,t,u)=>{const v=cam(c,'trainingFB',[.98,1200,900],[1.1,1330,930],u,'fresh')
 v.mid(()=>{
  // teammates jogging in the back
  for(let i=0;i<4;i++){const y=1000+(i%2)*30,x=300+((t-2.5)*260+i*330)%1250;shadow(c,x,y,150*TR.trainS(y));kitMan(c,['astro','kid','drafter2','astro2'][i],x,y,640*TR.trainS(y),t+i,{pose:'run',face:'smile'},KIT_HOME)}
  const [cx2,cy2]=TR.COACH,cs=TR.trainS(cy2);shadow(c,cx2,cy2,150*cs);kitMan(c,'officer',cx2,cy2,640*cs,t,{pose:'point',face:t>3.3?'aah':'talk',flip:true},KIT_COACH);whistle(c,cx2,cy2-640*cs*.54,cs*1.6)
  const by=1130,s=TR.trainS(by),h=640*s,kick=3.15
  const bx=t<kick?mix(1000,1190,clamp((t-2.5)/.6)):1190
  const fall=smooth((t-3.4)/.3)
  // ball: waits in front, then rolls back through his legs
  const bl=t<kick?[1290,by]:[mix(1290,760,clamp((t-kick)/1.0)),by+mix(0,30,clamp((t-kick)/1))]
  shadow(c,bl[0],bl[1],40*s);ball(c,bl[0],bl[1]-30*s,30*s,-(t-kick)*9)
  shadow(c,bx,by,150*s*(1+fall*.6))
  c.save();c.translate(bx,by);c.rotate(-fall*1.45);c.translate(0,fall*h*.04)
  brunoKit(c,0,0,h,t,{pose:t<kick?'run':fall>0?'panic':'idle',face:fall>.3?'dizzy':t<kick?'grin':'shocked'});c.restore()
  if(t>3.65&&t<4.3){const k=(t-3.65)/.65;for(let i=0;i<5;i++){c.save();c.globalAlpha=1-k;c.fillStyle='#ffe14d';const a=i*1.26+t*4;c.beginPath();c.arc(bx-h*.55+cos(a)*70,by-h*.22+sin(a)*24,10,0,7);c.fill();c.restore()}}
 })
 v.front();lookChars(c,'fresh')
},(t)=>({pct:9,badge:'FINALE IN 6 TAGEN'}))

// 3 · night training: Felix pulls the lever → floodlights on, Wurst brings the ball, Bruno shoots → 47×
add(4.5,6.5,(c,t,u)=>{const v=cam(c,'stadiumNightFB',[.94,1180,895],[1.06,1320,920],u,'')
 const on=t<4.85?0:Math.min(1,(t-4.85)/.12)*(t<5.0?(sin(t*90)>0?1:.35):1)
 const ts=5.85,s0=SN.SPOT.s,bx=1470,by=1110,s=SN.fbS(by)
 const fly=clamp((t-ts)/.32)
 v.mid(()=>{
  // balls from the earlier attempts lie in the goal
  for(const [x,y] of [[1080,875],[1180,872],[1440,876],[1530,870],[1260,878]] as any)ball(c,x,y-9,10,x)
  if(fly>0){const x=mix(SN.SPOT.x+40,1520,fly),y=mix(SN.SPOT.y-26,760,fly)-sin(fly*PI)*60,r=mix(26,14,fly);ball(c,x,y,r,t*12);if(fly<1)speed(c,x+r*2,y-10,120,2,.5)}
  SN.goalFB(c,fly>=1?Math.exp(-(t-ts-.32)*5):0,1520,760)
  const fx=520,fy=990,fs=SN.fbS(fy);switchBox(c,fx+150*fs*3,fy,fs*1.2,t>4.85);shadow(c,fx,fy,140*fs);felix(c,fx,fy,620*fs,t,t<4.85?'talk':'smile')
  // Wurst runs from the goal with the ball, drops it at the spot
  const wk=clamp((t-4.9)/.8),wx=mix(1250,SN.SPOT.x+60,wk),wy=mix(900,SN.SPOT.y+4,wk),ws=SN.fbS(wy)
  shadow(c,wx,wy,70*ws);const wh=190*ws;wurst(c,wx,wy,wh,t,{pose:wk<1?'run':'idle',face:'happy'})
  if(fly<=0){const bb=wk<1?[wx+wh*1.05,wy-wh*.3]:[SN.SPOT.x+40,SN.SPOT.y-26];ball(c,bb[0],bb[1],26,wk<1?t*8:0)}
  shadow(c,bx,by,150*s);brunoKit(c,bx,by,640*s,t,{pose:t<ts-.25?'idle':t<ts+.1?'run':'wave',face:t<ts?'think':'grin',flip:true})
  for(const [x,y] of [[700,1330],[860,1420],[1880,1300],[2010,1390],[2120,1340],[640,1440],[1700,1440]] as any){const q=SN.fbS(y);shadow(c,x,y,50*q);ball(c,x,y-36*q,36*q,x*.01)}
  ballCart(c,330,1420,SN.fbS(1420))
 })
 v.front();SN.floodPass(c,v,on,t)
 if(t>4.85&&t<5.2){c.save();c.globalAlpha=(1-(t-4.85)/.35)*.5;c.fillStyle='#fffbe8';c.fillRect(0,0,W,H);c.restore()}
 pop(c,t,ts+.3,6.5,'47×',1480,300,210,'#ffd23f')
},(t)=>({pct:t<6.15?18:41,badge:'FINALE IN 4 TAGEN',pop:t-6.15}))

// 4 · locker room: the team cheers, Bruno sits in the corner; the coach points at him → NUMMER 9
add(6.5,8.5,(c,t,u)=>{const tp=7.45,pk=smooth((t-tp)/.9)
 const v=cam(c,'lockerFB',[.95,1260,900],[1.0,1220,920],u,'')
 const v2=v // push towards Bruno after the point (blend handled via second view below)
 const draw=(vv)=>{vv.mid(()=>{
  const sx=470;c.save();LK.sitClip(c);brunoKit(c,sx,LK.SIT.y,LK.SIT.h,t,{pose:'idle',face:t<tp+.1?'worried':'surprised'});c.restore();LK.benchFront(c,330,620)
  const team=['astro','astro2','drafter2','kid','newsboy','keeper'];team.forEach((k,i)=>{const y=1210+(i%2)*90,x=880+i*190,s=LK.lockS(y),jump=Math.abs(sin(t*7+i))*20*s;shadow(c,x,y,150*s);kitMan(c,k,x,y-jump,640*s,t+i*.4,{pose:'panic',face:i%2?'laugh':'happy',flip:i%2===1},KIT_HOME)})
  const cy=1380,cs=LK.lockS(cy);shadow(c,2120,cy,150*cs);kitMan(c,'officer',2120,cy,640*cs,t,{pose:t>tp-.2?'point':'idle',face:t>tp-.2?'talk':'neutral',flip:true},KIT_COACH);whistle(c,2120,cy-640*cs*.54,cs*1.6)
 });vv.front()}
 if(pk<=0)draw(v2);else{c.fillStyle='#000';c.fillRect(0,0,W,H);draw(view2(c,'lockerFB',mix(1.0,1.45,pk),mix(1220,760,pk),mix(920,900,pk)))}
 light(c,960,120,700,'#ffcf80',.12)
 pop(c,t,tp+.1,8.5,'NUMMER 9',1180,215,160,'#ffd23f')
},(t)=>({pct:95,badge:'FINALE HEUTE',red:1}))

// 5 · the FINAL: crane over the crowd (Wurst jumps on the barrier), scoreboard 0:4 → 4:4, Bruno runs
const GOALS=[8.95,9.35,9.75,10.15]
const score=(t)=>{let n=0;for(const g of GOALS)if(t>=g)n++;return n}
const minute=(t)=>Math.round(mix(60,85,clamp((t-8.5)/1.8)))
add(8.5,10.2,(c,t,u)=>{const v=cam(c,'finalStadiumFB',[1.05,1250,560],[.96,1300,820],u,'')
 const n=score(t),last=n?t-GOALS[n-1]:9
 v.far(()=>FS.scoreboardFB(c,n,4,minute(t),last))
 v.mid(()=>{SN.goalFB(c,last<.5?Math.exp(-last*6):0,1150,780)
  const kx=1300,ky=882;kitMan(c,'astro',kx,ky,640*SN.fbS(ky),t,{pose:'idle',face:'scared'},KIT_KEEPER)
  const bx=mix(900,1600,(t-8.5)/1.7),by=1000,s=SN.fbS(by)
  for(let i=0;i<3;i++){const ox=bx-200-i*160,oy=by+(i-1)*40,os=SN.fbS(oy);shadow(c,ox,oy,150*os);kitMan(c,['drafter2','newsboy','operator'][i],ox,oy,640*os,t+i,{pose:'run',face:'shocked'},KIT_AWAY)}
  shadow(c,bx,by,150*s);brunoKit(c,bx,by,640*s,t,{pose:'run',face:'grin'});ball(c,bx+130*s,by-30*s,34*s,t*14)})
 v.front();SN.floodPass(c,v,1,t)
 fgCrowd(c,t,mix(-60,400,E(u)),1250)
},(t)=>{const n=score(t);return {pct:100,badge:n+':4 · '+minute(t)+"'",score:1,pop:n?t-GOALS[n-1]:9}})
add(10.2,11.5,(c,t,u)=>{const bx=mix(1050,1500,u),v=cam(c,'finalStadiumFB',[1.12,bx-80,995],[1.16,bx+40,1000],u,'')
 v.mid(()=>{const by=1150,s=SN.fbS(by)
  for(let i=0;i<2;i++){const ox=bx-330-i*230+(t-10.2)*20,oy=by-80+i*60,os=SN.fbS(oy);shadow(c,ox,oy,150*os);kitMan(c,['drafter2','newsboy'][i],ox,oy,640*os,t+i,{pose:'run',face:'aah'},KIT_AWAY)}
  shadow(c,bx,by,150*s);brunoKit(c,bx,by,640*s,t,{pose:'run',face:'proud'});ball(c,bx+150*s,by-34*s,36*s,t*14)
  const mx=bx+420,my=1060,ms=SN.fbS(my);shadow(c,mx,my,150*ms);kitMan(c,'astro2',mx,my,640*ms,t,{pose:'run',face:'happy',flip:true},KIT_HOME)})
 v.front();SN.floodPass(c,v,1,t);speed(c,700,560,200,3,.35)
},(t)=>({pct:100,badge:"4:4 · 88'",score:1}))

// 6 · penalty: close-up (eyes closed) → wide: run-up, ball into the corner, net bulge, flash, 5:4!
add(11.5,12.05,(c,t,u)=>{const v=cam(c,'finalStadiumFB',[2.9,1420,800],[3.2,1420,790],u,'',4)
 v.mid(()=>{const s=SN.fbS(1037);brunoKit(c,1420,1037,640*s,t,{pose:'idle',face:'think'})})
 v.front();SN.floodPass(c,v,1,t)
 const hb=Math.max(0,sin((t-11.5)*PI*3.4))**6;const R=c.createRadialGradient(960,540,300,960,540,1100);R.addColorStop(0,'rgba(60,0,10,0)');R.addColorStop(1,'rgba(60,0,10,'+(.45+.3*hb)+')');c.fillStyle=R;c.fillRect(0,0,W,H)
},(t)=>({pct:100,badge:"4:4 · 90+4'",score:1}))
const TK=12.3,TG=12.52
add(12.05,13.0,(c,t,u)=>{const v=cam(c,'finalStadiumFB',[1.0,1300,880],[1.08,1290,860],u,'')
 v.far(()=>FS.scoreboardFB(c,t<TG?4:5,4,'90+4',t-TG))
 const fly=clamp((t-TK)/(TG-TK)),gx=1070,gy=730
 v.mid(()=>{
  if(fly>0){const x=mix(SN.SPOT.x,gx,fly),y=mix(SN.SPOT.y-26,gy,fly)-sin(fly*PI)*40,r=mix(26,14,fly);ball(c,x,y,r,t*14);if(fly<1)speed(c,x+r*3,y,140,2,.6)}
  SN.goalFB(c,t>TG?Math.exp(-(t-TG)*4):0,gx,gy)
  // keeper dives the wrong way
  const dv=smooth((t-TK+.02)/.25),ks=SN.fbS(882),kh=640*ks;c.save();c.translate(1300+dv*120,882-dv*kh*.25);c.rotate(dv*1.2);kitMan(c,'astro',0,0,kh,t,{pose:dv>0?'panic':'idle',face:dv>0?'shocked':'neutral'},KIT_KEEPER);c.restore()
  if(fly<=0)ball(c,SN.SPOT.x,SN.SPOT.y-26,26,0)
  const rk=clamp((t-12.05)/(TK-12.05)),ck=smooth((t-TK-.08)/.55),bx=mix(1650,SN.SPOT.x+110,rk)+ck*380,by=mix(1110,SN.SPOT.y+6,rk)+ck*190,s=SN.fbS(by)
  shadow(c,bx,by,150*s);brunoKit(c,bx,by,640*s,t,{pose:t<TK+.08?'run':ck<1?'run':'wave',face:t<TG?'aah':'laugh',flip:t<TK+.08})})
 v.front();SN.floodPass(c,v,1,t)
 flash(c,(t-TG)/.45)
 pop(c,t,TG+.02,13.6,'5:4!',1480,360,200,'#ffd23f')
},(t)=>({pct:100,badge:(t<TG?'4:4':'5:4')+" · 90+4'",score:1,pop:t-TG}))

// 7 · title card over the darkened stadium (fireworks), fade to black
add(13.0,15.0,(c,t,u)=>{const v=cam(c,'finalStadiumFB',[1.08,1290,860],[.97,1300,760],u,'')
 v.far(()=>{FS.scoreboardFB(c,5,4,'ENDE');for(let i=0;i<5;i++){const tt=(t-13+i*.37)%1.1,x=300+i*500,y=200-tt*120;if(tt<.9)for(let k=0;k<14;k++){const a=k/14*2*PI,d=tt*260;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=1-tt/.9;c.fillStyle=['#ffd23f','#9fe2ff','#ffffff','#ff6a5a'][i%4];c.beginPath();c.arc(x+cos(a)*d,y+sin(a)*d,7,0,7);c.fill();c.restore()}}})
 v.mid(()=>{SN.goalFB(c,0)
  const s=SN.fbS(1037);shadow(c,1400,1037,150*s);brunoKit(c,1400,1037+0,640*s,t,{pose:'wave',face:'laugh'})
  for(let i=0;i<4;i++){const k=clamp((t-13+i*.1)/.9),x=mix(i<2?600:2200,i<2?1180-i*110:1600+i*40,k),y=1000+i*25,ss=SN.fbS(y);shadow(c,x,y,150*ss);kitMan(c,['astro2','kid','drafter2','newsboy'][i],x,y,640*ss,t+i,{pose:k<1?'run':'panic',face:'laugh',flip:i>=2},KIT_HOME)}})
 v.front();SN.floodPass(c,v,1,t)
 pop(c,t,TG+.02,13.6,'5:4!',1480,360,200,'#ffd23f')
 c.save();c.globalAlpha=.55*smooth((t-13.3)/.4);c.fillStyle='#070a1c';c.fillRect(0,0,W,H);c.restore()
 for(let k=0;k<60;k++){const x=(k*331+((t*60*(k%5+2))|0))%W,y=((k*197)+t*240*(1+k%3))%H;c.save();c.globalAlpha=.8;c.fillStyle=['#1f56c8','#ffffff','#ffd23f'][k%3];c.translate(x,y);c.rotate(t*5+k);c.fillRect(-7,-4,14,8);c.restore()}
 const a=smooth((t-13.5)/.3),sc=.7+.3*smooth((t-13.5)/.35)+.05*Math.exp(-(t-13.5)*6)*sin((t-13.5)*24)
 bigT(c,'FUSSBALLSTAR',960,450,170,'#ffd23f',-.04,a,sc);bigT(c,'FÜR 7 TAGE',960,620,150,'#ffffff',-.04,a,sc)
 bigT(c,'BALD AUF DEM KANAL',960,800,66,'#ffffff',-.02,smooth((t-13.7)/.3),1)
},(t)=>({pct:100,badge:"5:4 · ENDE",score:1}))

export function paint(c,t){
 let i=0;SH.forEach((s,j)=>{if(t>=s.t0)i=j});const S=SH[i],u=(t-S.t0)/(S.t1-S.t0)
 c.save();S.draw(c,t,u);c.restore()
 const h=S.hud(t);hud(c,t,h.pct,h.badge,h)
 SH.forEach((s,j)=>{if(j&&t>=s.t0&&t<s.t0+.12){c.save();c.globalAlpha=.3*(1-(t-s.t0)/.12);c.fillStyle='#fff';c.fillRect(0,0,W,H);c.restore()}})
 if(t<.2){c.save();c.globalAlpha=1-t/.2;c.fillStyle='#000';c.fillRect(0,0,W,H);c.restore()}
 if(t>DUR-.6){c.save();c.globalAlpha=clamp((t-(DUR-.6))/.5);c.fillStyle='#000';c.fillRect(0,0,W,H);c.restore()}
}
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#000';c.fillRect(0,0,W,H);paint(c,f/30)},[f])
 return <canvas ref={r} width={W} height={H}/>}
registerRoot(()=><Composition id="TeaserFB" component={V} durationInFrames={450} fps={30} width={W} height={H}/>)
