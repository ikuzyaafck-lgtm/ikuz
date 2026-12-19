// 3 thumbnails (1920×1080) for "1 € pro Sekunde" — style: big first-person quote (white line + orange line, heavy italic,
// thick black outline, ends with a period), big expressive Bruno, a reacting second character, pink hand-note with arrow,
// warm/neon cinematic light. Core characters + episode locations only.
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {bruno,wurst} from '../core/actors'
import {felix,extra} from '../core/friends'
import {shadow} from '../core/style'
import {PI,view2,tod,light,darkness} from './kit'
import {phoneUI,INK} from './ui'
import './loc/tankeEU'
import './loc/hallEU'
import './loc/felixEU'
const F='Montserrat, sans-serif'
// heavy italic quote line: drop shadow + thick ink outline
function quote(c,s,x,y,n,col,align:CanvasTextAlign='left',rot=-.035){c.save();c.translate(x,y);c.rotate(rot);c.transform(1,0,-.2,1,0,0);c.scale(.9,1)
 c.font='900 '+n+'px '+F;c.textAlign=align;c.textBaseline='alphabetic';c.lineJoin='round'
 c.fillStyle='#0b0710';c.lineWidth=n*.34;c.strokeStyle='#0b0710';c.strokeText(s,n*.05,n*.07);c.fillText(s,n*.05,n*.07)
 c.lineWidth=n*.26;c.strokeStyle='#120c18';c.strokeText(s,0,0)
 const g=c.createLinearGradient(0,-n*.8,0,0);g.addColorStop(0,col==='o'?'#ffb13a':'#ffffff');g.addColorStop(1,col==='o'?'#ff6a00':'#e9e9ef');c.fillStyle=g;c.fillText(s,0,0);c.restore()}
// pink hand note + curved arrow from (x,y) to (ax,ay)
function note(c,lines:string[],x,y,n,ax,ay,bend=1,rot=-.08){c.save();c.translate(x,y);c.rotate(rot);c.transform(1,0,-.18,1,0,0)
 c.font='900 '+n+'px '+F;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 lines.forEach((s,i)=>{const yy=i*n*1.05;c.lineWidth=n*.28;c.strokeStyle='#ffffff';c.strokeText(s,0,yy);c.lineWidth=n*.16;c.strokeStyle='#1a0716';c.strokeText(s,0,yy);c.fillStyle='#ff2fb4';c.fillText(s,0,yy)})
 c.restore()
 const sx=x+(ax>x?60:-60)*(lines.length>1?1:1),sy=y+lines.length*n*.9,mx=(sx+ax)/2+bend*120,my=(sy+ay)/2-bend*40
 const ang=Math.atan2(ay-my,ax-mx)
 for(const [w,col] of [[26,'#ffffff'],[16,'#1a0716'],[9,'#ff2fb4']] as const){c.save();c.lineCap='round';c.lineJoin='round';c.lineWidth=w;c.strokeStyle=col
  c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(mx,my,ax,ay);c.stroke()
  c.beginPath();c.moveTo(ax-48*Math.cos(ang-.5),ay-48*Math.sin(ang-.5));c.lineTo(ax,ay);c.lineTo(ax-48*Math.cos(ang+.5),ay-48*Math.sin(ang+.5));c.stroke();c.restore()}}
// neon money tag
function neon(c,s,x,y,n,col='#3dff6e',rot=-.04){c.save();c.translate(x,y);c.rotate(rot);c.font='900 '+n+'px '+F;const w=c.measureText(s).width+n*.9,h=n*1.35
 c.shadowColor=col;c.shadowBlur=60;c.lineWidth=n*.12;c.strokeStyle=col;c.beginPath();c.roundRect(-w/2,-h/2,w,h,h*.3);c.fillStyle='#06140acc';c.fill();c.stroke();c.stroke()
 c.shadowBlur=30;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=n*.16;c.strokeStyle='#04130a';c.strokeText(s,0,n*.05);c.fillStyle=col;c.fillText(s,0,n*.05);c.fillStyle='#eafff0';c.globalAlpha=.5;c.fillText(s,0,n*.05);c.restore()}
function lines(c,x,y,r0,r1,n,col='#fff',a0=0,a1=2*PI){c.save();c.lineCap='round';for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/(n-1);c.lineWidth=16;c.strokeStyle=INK;c.beginPath();c.moveTo(x+r0*Math.cos(a),y+r0*Math.sin(a));c.lineTo(x+r1*Math.cos(a),y+r1*Math.sin(a));c.stroke();c.lineWidth=8;c.strokeStyle=col;c.stroke()}c.restore()}
function sweat(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(0,-40);c.quadraticCurveTo(28,0,0,26);c.quadraticCurveTo(-28,0,0,-40);c.fillStyle='#7fd4ff';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.restore()}
function bokeh(c,cols){c.save();c.globalCompositeOperation='lighter';let r=7;const R=()=>{r=(r*16807)%2147483647;return r/2147483647}
 for(let i=0;i<26;i++){const x=R()*1920,y=R()*700,rad=20+R()*55;c.globalAlpha=.12+R()*.18;c.fillStyle=cols[i%cols.length];c.beginPath();c.arc(x,y,rad,0,2*PI);c.fill()}c.restore()}
function vign(c,a=.65){const g=c.createRadialGradient(960,560,450,960,560,1200);g.addColorStop(0,'#00000000');g.addColorStop(1,'rgba(8,4,16,'+a+')');c.fillStyle=g;c.fillRect(0,0,1920,1080)}
function phoneMouth(c,x,y,s){c.save();c.translate(x,y);c.rotate(-.15);c.beginPath();c.roundRect(-40*s,-16*s,80*s,32*s,6*s);c.fillStyle='#14141c';c.fill();c.lineWidth=5*s;c.strokeStyle=INK;c.stroke();c.fillStyle='#2f7bff';c.fillRect(-32*s,-10*s,64*s,20*s);c.restore();light(c,x,y,110*s,'#2f7bff',.7)}

const DRAW=[
 (c)=>{ // 1: petrol station, 1 second left, nobody at the till
  view2(c,'tankeEU',1.35,1900,900,10);tod(c,1.5);bokeh(c,['#ffd27a','#7fd8ff','#ff7ad0'])
  light(c,1500,120,900,'#fff1c4',.45);light(c,1700,560,520,'#ffe9a8',.35);light(c,620,520,760,'#ffb860',.35)
  bruno(c,640,1780,1650,.3,{pose:'phone',face:'scared'})
  sweat(c,860,300,1.3);sweat(c,380,360,1)
  lines(c,620,420,430,520,7,'#fff',-2.6,-.55)
  phoneUI(c,1250,610,250,.12,'4.999 €',0,'NOCH 00:01');light(c,1250,610,520,'#2f7bff',.45)
  neon(c,'5.000 € LIMIT',1560,1000,64,'#ff3b4a',.03)
  quote(c,'NOCH 1',70,175,170,'w');quote(c,'SEKUNDE.',90,340,180,'o')
  note(c,['KEINER','AN DER KASSE'],1560,190,56,1660,600,-.6,.06)
  vign(c,.5)},
 (c)=>{ // 2: Wurst runs off with the phone
  view2(c,'hallEU',1.3,1250,900,12);tod(c,1.15);bokeh(c,['#ffcf7a','#ffa04a','#fff0b0'])
  light(c,1350,160,900,'#ffcf7a',.5);light(c,560,560,700,'#ffb050',.35)
  bruno(c,480,1850,1700,.4,{pose:'panic',face:'shocked'})
  lines(c,560,300,420,520,6,'#fff',-2.5,-.7)
  const wx=1380,wy=1050,wh=500;shadow(c,wx,wy,140);wurst(c,wx,wy,wh,.2,{pose:'run',face:'bark'});phoneMouth(c,wx+185*wh/190,wy-100*wh/190,2.2)
  for(let k=0;k<3;k++){c.save();c.globalAlpha=.6-k*.15;c.lineWidth=10;c.lineCap='round';c.strokeStyle='#fff';c.beginPath();c.moveTo(wx-330-k*30,wy-200+k*70);c.lineTo(wx-520-k*60,wy-200+k*70);c.stroke();c.restore()}
  neon(c,'4.993 €',1240,520,90,'#3dff6e',-.05)
  quote(c,'SIE HAT',70,175,170,'w');quote(c,'MEIN GELD.',90,340,180,'o')
  note(c,['MEIN','DACKEL'],1700,150,62,1700,560,-.4,-.06)
  vign(c,.45)},
 (c)=>{ // 3: the counter went negative — Felix in shock
  view2(c,'felixEU',1.25,1500,860,12);tod(c,1.7);bokeh(c,['#ff4f8a','#7f6bff','#ff2a4a'])
  darkness(c,.35,[[1000,600,900,1]],'#14020a')
  light(c,1150,560,1000,'#ff2a4a',.45)
  felix(c,1550,1700,1350,.3,'shock')
  bruno(c,640,1800,1650,.3,{pose:'phone',face:'shocked'})
  lines(c,640,420,430,520,7,'#fff',-2.6,-.55)
  phoneUI(c,1180,640,260,-.1,'−201 €',1);light(c,1180,640,600,'#ff1f3f',.5)
  quote(c,'JETZT ZAHL',70,175,160,'w');quote(c,'ICH ZURÜCK.',90,335,170,'o')
  note(c,['REGEL 3'],1640,170,66,1330,420,-.5,.05)
  vign(c,.55)},
]
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null);useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;c.fillStyle='#000';c.fillRect(0,0,1920,1080);DRAW[f](c)},[f]);return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="ThumbsEU" component={V} durationInFrames={3} fps={30} width={1920} height={1080}/>)
