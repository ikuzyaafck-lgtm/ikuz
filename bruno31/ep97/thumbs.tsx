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
const V=({i}:{i:number})=>{const r=useRef<HTMLCanvasElement>(null);useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;c.fillStyle='#000';c.fillRect(0,0,1920,1080);DRAW[i](c)},[]);return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><>{[0,1,2].map(i=><Composition key={i} id={'Thumb'+(i+1)} component={V} defaultProps={{i}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}</>)
