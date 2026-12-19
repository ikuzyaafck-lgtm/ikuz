// 3 thumbnails (1920×1080) for the 1997 long video — core characters + episode locations, big emotion, short German text.
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot} from 'remotion'
import {bruno,wurst} from '../core/actors'
import {felix} from '../core/friends'
import {shadow,text} from '../core/style'
import {view,PI} from './kit'
import './loc/fountain97'
import './loc/kiosk97'
import './loc/station97'
const INK='#211424'
function title(c,s,x,y,n,col,rot=-.04){c.save();c.translate(x,y);c.rotate(rot);text(c,s,0,0,n,col,n*.22,'#130f1b',1800);c.restore()}
function rays(c,x,y,col){c.save();c.globalAlpha=.35;c.fillStyle=col;for(let i=0;i<16;i++){c.beginPath();c.moveTo(x,y);const a=i/16*2*PI,b=a+.12;c.lineTo(x+2400*Math.cos(a),y+2400*Math.sin(a));c.lineTo(x+2400*Math.cos(b),y+2400*Math.sin(b));c.fill()}c.restore()}
function vign(c){const g=c.createRadialGradient(960,540,400,960,540,1150);g.addColorStop(0,'#00000000');g.addColorStop(1,'#14081e99');c.fillStyle=g;c.fillRect(0,0,1920,1080)}
function pager(c,x,y,s,rot){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round';c.lineWidth=12;c.strokeStyle=INK
 c.beginPath();c.roundRect(-230,-150,460,250,44);c.fillStyle='#2e3038';c.fill();c.stroke()
 c.beginPath();c.roundRect(-180,-110,300,130,18);c.fillStyle='#c8ec7a';c.fill();c.lineWidth=9;c.stroke()
 c.fillStyle='#1d2a12';c.font='900 60px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText('17 UHR',-30,-44)
 c.lineWidth=10;for(const k of [0,1]){c.beginPath();c.arc(0,-30,300+k*60,-.5,.5);c.stroke();c.beginPath();c.arc(0,-30,300+k*60,PI-.5,PI+.5);c.stroke()}c.restore()}
function coin(c,x,y,r,lab){c.save();c.translate(x,y);c.lineWidth=10;c.strokeStyle=INK;c.beginPath();c.arc(0,0,r,0,2*PI);c.fillStyle='#ffcf3f';c.fill();c.stroke();c.beginPath();c.arc(0,0,r*.78,0,2*PI);c.lineWidth=5;c.stroke();text(c,lab,0,6,r*.55,'#8a5a10',0);c.restore()}
const DRAW=[
 (c)=>{ // 1: wake up in 1997 — pager in hand
  const v=view(c,'room97',1.6,1300,850,14);c.fillStyle='#ffb34722';c.fillRect(0,0,1920,1080);rays(c,560,560,'#fff3c4')
  v.mid(()=>{})
  c.save();c.translate(0,0);bruno(c,560,1560,1300,.3,{pose:'panic',face:'shocked'});c.restore()
  wurst(c,1180,1075,330,.2,{pose:'bark',face:'bark',flip:true})
  pager(c,1320,520,1.0,-.12)
  title(c,'1997',1450,150,230,'#ffe14d');title(c,'KEIN HANDY!',1500,960,120,'#fff',.03);vign(c)},
 (c)=>{ // 2: missed meeting — split screen
  c.save();c.beginPath();c.rect(0,0,975,1080);c.clip();const v=view(c,'fountain97',1.7,1150,800,10);v.mid(()=>{});bruno(c,520,1500,1250,.4,{pose:'shrug',face:'shocked'});c.restore()
  c.save();c.beginPath();c.rect(945,0,975,1080);c.clip();const w=view(c,'station97',1.7,1300,800,10);w.mid(()=>{});felix(c,1430,1500,1200,.4,'shock');c.restore()
  c.save();c.lineWidth=22;c.strokeStyle=INK;c.beginPath();c.moveTo(985,-20);c.lineTo(935,1100);c.stroke();c.lineWidth=10;c.strokeStyle='#fff';c.stroke();c.restore()
  title(c,'WO BIST DU?!',960,150,150,'#ffe14d');title(c,'OHNE HANDY',960,1000,100,'#fff',.0);vign(c)},
 (c)=>{ // 3: prices in Mark
  const v=view(c,'kiosk97',1.5,1300,820,12);rays(c,1400,520,'#ffe9a0');v.mid(()=>{})
  bruno(c,640,1560,1300,.5,{pose:'shrug',face:'shocked'})
  wurst(c,1350,1075,300,.1,{pose:'idle',face:'surprised',flip:true})
  coin(c,1450,600,190,'1 DM');coin(c,1730,420,120,'50');
  title(c,'1 € = 1,95 DM?!',1000,130,140,'#ffe14d',-.03);vign(c)},
]

// ---- Thumb4: the "busiest, brightest" one — Bruno shocked in a whirl of 90s things
function star(c,x,y,r,col){c.save();c.translate(x,y);c.beginPath();for(let i=0;i<10;i++){const a=i/10*2*PI-PI/2,rr=i%2?r*.45:r;c.lineTo(rr*Math.cos(a),rr*Math.sin(a))}c.closePath();c.fillStyle=col;c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.restore()}
function box(c,x,y,w,h,col,rot,fn){c.save();c.translate(x,y);c.rotate(rot);c.lineJoin='round';c.lineWidth=10;c.strokeStyle=INK;c.beginPath();c.roundRect(-w/2,-h/2,w,h,22);c.fillStyle=col;c.fill();c.stroke();fn&&fn();c.restore()}
function o(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=col;c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke()}
function cassette(c,x,y,s,rot){box(c,x,y,300*s,190*s,'#2d2b3a',rot,()=>{c.beginPath();c.roundRect(-120*s,-70*s,240*s,70*s,10);c.fillStyle='#ff4f7a';c.fill();c.stroke();text(c,'MIX 97',0,-36*s,40*s,'#fff',0);o(c,-60*s,40*s,26*s,'#eee');o(c,60*s,40*s,26*s,'#eee')})}
function crt(c,x,y,s,rot){box(c,x,y,330*s,280*s,'#d8d2c4',rot,()=>{c.beginPath();c.roundRect(-130*s,-110*s,210*s,180*s,30);c.fillStyle='#2b3a8a';c.fill();c.stroke();text(c,'1997',-25*s,-20*s,62*s,'#ffe14d',8*s);o(c,120*s,-60*s,16*s,'#ff4f4f');o(c,120*s,0,16*s,'#7cdd59')})}
function handheld(c,x,y,s,rot){box(c,x,y,200*s,320*s,'#c9c6c0',rot,()=>{c.beginPath();c.roundRect(-75*s,-130*s,150*s,120*s,10);c.fillStyle='#9bbc0f';c.fill();c.stroke();c.fillStyle=INK;c.fillRect(-60*s,40*s,50*s,16*s);c.fillRect(-43*s,23*s,16*s,50*s);o(c,40*s,40*s,18*s,'#b0305a');o(c,70*s,15*s,18*s,'#b0305a')})}
function egg(c,x,y,s,rot){c.save();c.translate(x,y);c.rotate(rot);c.beginPath();c.ellipse(0,0,90*s,110*s,0,0,2*PI);c.fillStyle='#ff8fc8';c.fill();c.lineWidth=9;c.strokeStyle=INK;c.stroke();c.beginPath();c.roundRect(-50*s,-50*s,100*s,80*s,10);c.fillStyle='#cfe8b0';c.fill();c.stroke();for(const k of [-35,0,35])o(c,k*s,62*s,13*s,'#ffe14d');c.restore()}
function vhs(c,x,y,s,rot){box(c,x,y,380*s,220*s,'#191820',rot,()=>{c.beginPath();c.roundRect(-150*s,-80*s,300*s,70*s,8);c.fillStyle='#fff';c.fill();c.stroke();text(c,'VIDEO',0,-46*s,44*s,'#e5302a',0);o(c,-80*s,45*s,30*s,'#555');o(c,80*s,45*s,30*s,'#555')})}
function phone(c,x,y,s,rot){c.save();c.translate(x,y);c.rotate(rot);c.lineWidth=10;c.strokeStyle=INK;c.beginPath();c.moveTo(-150*s,-20*s);c.quadraticCurveTo(0,-110*s,150*s,-20*s);c.lineTo(110*s,20*s);c.quadraticCurveTo(0,-40*s,-110*s,20*s);c.closePath();c.fillStyle='#e5302a';c.fill();c.stroke();
 c.beginPath();for(let i=0;i<=60;i++){const u=i/60;c.lineTo(150*s+u*160*s+18*s*Math.sin(u*40),-20*s+u*200*s+18*s*Math.cos(u*40))}c.lineWidth=7;c.stroke();c.restore()}
DRAW.push((c)=>{
 const v=view(c,'room97',1.2,1300,800,18);v.mid(()=>{})
 c.fillStyle='#ff7a1a55';c.fillRect(0,0,1920,1080);rays(c,760,520,'#fff2a0');rays(c,760,520,'#ffb04a')
 const R=c.createRadialGradient(760,540,60,760,540,700);R.addColorStop(0,'#fff6c8cc');R.addColorStop(1,'#fff6c800');c.fillStyle=R;c.fillRect(0,0,1920,1080)
 // flying 90s stuff (behind Bruno)
 crt(c,230,250,1,-.15);vhs(c,250,820,.95,.18);handheld(c,1300,760,.9,.22);egg(c,1110,170,.9,.25)
 coin(c,140,560,85,'1 DM');coin(c,1230,420,70,'50');star(c,520,120,50,'#ffe14d');star(c,1080,990,40,'#7cdd59');star(c,90,1000,36,'#3ad0ff')
 bruno(c,760,1640,1500,.35,{pose:'panic',face:'shocked'})
 phone(c,330,560,.95,-.35);cassette(c,1060,560,.85,-.2)
 wurst(c,1180,1075,330,.2,{pose:'bark',face:'bark',flip:true})
 pager(c,1560,560,.82,.1)
 // red circle + arrow on the pager (classic thumbnail cue)
 c.save();c.lineWidth=16;c.strokeStyle='#ff2a2a';c.beginPath();c.ellipse(1560,540,250,170,.1,0,2*PI);c.stroke();c.restore()
 title(c,'1997',1560,150,250,'#ffe14d',-.06)
 c.save();c.translate(1500,935);c.rotate(-.03);c.lineWidth=12;c.strokeStyle=INK;c.beginPath();c.roundRect(-400,-85,800,170,30);c.fillStyle='#e5302a';c.fill();c.stroke();text(c,'OHNE HANDY?!',0,6,118,'#fff',16,'#130f1b',760);c.restore()
 vign(c)})

const V=({i}:{i:number})=>{const r=useRef<HTMLCanvasElement>(null);useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;c.fillStyle='#000';c.fillRect(0,0,1920,1080);DRAW[i](c)},[]);return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><>{[0,1,2,3].map(i=><Composition key={i} id={'Thumb'+(i+1)} component={V} defaultProps={{i}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}</>)
