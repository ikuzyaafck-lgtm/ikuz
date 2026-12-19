// Short «1 € pro Sekunde» (1080×1920, 30 fps): teaser cut from the long video's scenes, re-painted natively in 9:16
// (scale 16/9, crop window 608 px of the 1920 source around cx), new Ben VO, one-line karaoke (core subtitle),
// own big keywords, cliffhanger at "Fünf. Vier. Drei …" → freeze + "ganzes Video auf dem Kanal".
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {paintAt} from '../scenes/index'
import {subtitle,text} from '../../core/style'
import {kw0,smooth,mix,clamp} from './kw'
import VO from './vo.json'
const S=1920/1080,VW=1080/S
// clips anchored to VO lines: [line id, offset from line start, source start, speed (0 = hold), cx0, cx1?, brightness?, mode?]
// mode 'w' = wide: 1300 px of the source in a band in the middle, blurred copy behind (shows the whole situation)
const LS:any={};VO.lines.forEach((l:any)=>LS[l.id]=l.s)
const R:any[][]=[
 ['s_hook',0,257.4,1,920,920,1,'w'],
 ['s_wake',0,11.0,1,470],['s_wake',.8,20.0,1.1,960],['s_wake',2.9,34.0,1,930],['s_wake',5.35,68.2,1,700],['s_wake',6.35,350.6,1,930],
 ['s_bus',0,111.0,1,955],['s_bus',1.9,96.3,1,900],['s_bus',3.1,99.5,1,1000],['s_bus',4.75,112.5,0,955],['s_bus',6.3,114.3,1,960],['s_bus',8.75,121.0,1,650],['s_bus',9.5,124.3,1,680],
 ['s_night1',0,160.3,4,760,820,1.7],
 ['s_train',0,209.4,1,955],['s_train',1.6,230.61,1,980],
 ['s_tv',0,235.3,1.3,700,1000],['s_tv',1.0,243.6,1,1000],['s_tv',2.0,261.91,1,960],
 ['s_felix',0,272.8,1,1200],['s_felix',1.9,298.5,1,975],
 ['s_night2',0,333.5,1,430,430,1.3],['s_night2',.9,330.0,1,970,970,1.2],['s_night2',1.7,342.0,1,950,950,1.2],['s_night2',2.5,347.2,3,1000],
 ['s_night3',0,365.0,1,850],['s_night3',.9,380.0,1,930],['s_night3',2.34,429.3,1,1100],
 ['s_tanke',0,455.2,1,1500],['s_tanke',.91,457.3,1,1300],['s_tanke',2.06,462.07,1,900],
 ['s_cta',0,464.1,0,950]]
export const EDL:any[]=R.map(([l,dt,...r])=>[+(LS[l]+dt).toFixed(3),...r])
export const END=+(VO.end+.95).toFixed(2)
export function clipAt(t){let i=0;while(i+1<EDL.length&&t>=EDL[i+1][0])i++;const [a,s,sp,c0,c1,br,mode]=EDL[i],b=i+1<EDL.length?EDL[i+1][0]:END,u=clamp((t-a)/(b-a))
 const hw=mode==='w'?575:VW/2;return {i,br:br||1,mode,src:s+(t-a)*sp,cx:Math.max(hw,Math.min(1920-hw,mix(c0,c1??c0,smooth(u))))}}
const K0:any[]=[
 ['s_wake',.85,2.9,'+1 € / SEKUNDE','#7cff5a'],['s_wake',2.95,5.3,'LIMIT: 5.000 €','#ffe14d'],['s_wake',5.4,7.35,'KAUFEN = 0 €','#ffffff'],
 ['s_bus',.6,3.05,'3.500 € = ZEIT GENUG','#7cff5a'],['s_bus',3.2,4.7,'Zzz …','#9fd0ff'],['s_bus',4.8,6.3,'HANDY HING!','#ffffff'],['s_bus',7.15,8.7,'IN ECHT: 4.700 €!','#ff4a4a'],['s_bus',9.5,10.3,'HUNDEFUTTER','#ffe14d'],
 ['s_night1',.05,2.6,'WECKER ALLE 80 MIN','#9fd0ff'],['s_train',.03,1.55,'VERSPÄTUNG','#ff9a3a'],['s_train',2.3,3.45,'NOCH 3 MIN!','#ff4a4a'],['s_tv',2.1,4.1,'LETZTE SEKUNDE!','#ffe14d'],
 ['s_felix',1.95,3.8,'PLAN: SCHICHTEN','#7fe7ff'],['s_night2',.03,2.45,'NACHT 2','#9fd0ff'],['s_night2',2.5,4.55,'KAUFEN. WARTEN. KAUFEN.','#ffe14d'],
 ['s_night3',.2,2.3,'KONTO GESPERRT!','#ff4a4a'],['s_night3',3.3,4.35,'WURST?!','#ffb04a',140],['s_tanke',1.0,2.2,'NIEMAND DA','#ffffff']]
const KW:any[]=K0.map(([l,a,b,...r])=>[LS[l]+a,LS[l]+b,...r])
{const tw=VO.lines.find((l:any)=>l.id==='s_tanke').words;['Fünf.','Vier.','Drei.'].forEach((w,k)=>{const x=tw.find((q:any)=>q.w===w);KW.push([x.s,x.s+(k<2?.66:.95),String(5-k),'#ff3b3b',300])})}
export const KWT=KW.map(k=>k[0])
// karaoke groups: ≤3 words, break after punctuation
const W=VO.lines.flatMap((l:any)=>l.words);const CAP:any[]=[];{let g:any[]=[];const push=()=>{if(g.length)CAP.push({start:g[0].a,end:g[g.length-1].b,list:g});g=[]}
 W.forEach((w:any,i:number)=>{if(w.w==='–')return;const nx=W[i+1];g.push({a:w.s,b:Math.min(w.e,nx?nx.s:w.e),word:w.w});if(g.length>=3||/[.!?,:…]$/.test(w.w)||(nx&&nx.w==='–'))push()});push()}
function cta(c,t){const t0=EDL[EDL.length-1][0];if(t<t0)return;const u=smooth((t-t0)/.35)
 c.save();c.globalAlpha=.6*u;c.fillStyle='#05030c';c.fillRect(0,0,1080,1920);c.restore()
 const pop=(k)=>clamp((t-t0-k)/.25);c.save();c.globalAlpha=pop(.05);text(c,'GANZES VIDEO',540,560,118,'#ffe14d',24,'#130f1b',1000);c.restore()
 c.save();c.globalAlpha=pop(.3);text(c,'AUF DEM KANAL',540,700,118,'#7cff5a',24,'#130f1b',1000);c.restore()
 const b=pop(3.0-.0),on=t>t0+3.35;c.save();c.globalAlpha=pop(2.9);c.translate(540,930);const s=1+.08*Math.exp(-Math.max(0,t-t0-3.35)*6)*Math.sin((t-t0-3.35)*30);c.scale(s,s)
 c.lineWidth=12;c.strokeStyle='#130f1b';c.beginPath();c.roundRect(-300,-80,600,160,80);c.fillStyle=on?'#4a4a55':'#ff1f2e';c.fill();c.stroke()
 text(c,on?'ABONNIERT ✓':'ABONNIEREN',0,6,66,'#fff',10,'#130f1b',520);c.restore()
 if(t>t0+2.9&&t<t0+3.6){const k=clamp((t-t0-2.9)/.45);c.save();c.translate(mix(820,640,k),mix(1180,960,k));c.fillStyle='#fff';c.strokeStyle='#130f1b';c.lineWidth=8;c.beginPath();c.arc(0,0,40-12*clamp((t-t0-3.3)/.1),0,2*Math.PI);c.fill();c.stroke();c.restore()}}
export function paintShort(c,t){const {src,cx,br,mode}=clipAt(t);const G:any=globalThis;G.__SHORT=1;G.__CX=cx
 c.fillStyle='#000';c.fillRect(0,0,1080,1920)
 const hook=t<LS['s_wake'],sh=hook?[14*Math.sin(t*47)*Math.sin(t*13),10*Math.sin(t*39+1)]:[0,0]
 if(mode==='w'){c.save();c.filter='blur(16px) brightness(.5)';c.scale(S,S);c.translate(-(cx-VW/2),0);paintAt(c,src);c.restore();c.filter='none'
  const sw=1080/1150,Y0=400;c.save();c.translate(sh[0],Y0+sh[1]);c.beginPath();c.rect(0,0,1080,1080*sw);c.clip();c.scale(sw,sw);c.translate(-(cx-575),0);paintAt(c,src);c.restore()
  c.save();c.lineWidth=10;c.strokeStyle='#fff';c.strokeRect(-10,Y0,1100,1080*sw);c.restore()}
 else{c.save();if(br!==1)c.filter='brightness('+br+')';c.translate(sh[0],sh[1]);c.scale(S,S);c.translate(-(cx-VW/2),0);paintAt(c,src);c.restore();c.filter='none'}
 if(hook){const p=.5+.5*Math.sin(t*14);c.save();c.globalAlpha=.10+.12*p;const g=c.createRadialGradient(540,960,300,540,960,1100);g.addColorStop(0,'rgba(255,0,0,0)');g.addColorStop(1,'rgba(255,20,30,1)');c.fillStyle=g;c.fillRect(0,0,1080,1920);c.restore()
  kw0(c,t,0,LS['s_wake']-.05,'NOCH 3 SEKUNDEN!',540,250,104,'#ff3b3b')}
 for(const [a,b,s,col,n] of KW){let m=n||100;c.save();c.font='900 '+m+'px Montserrat, sans-serif';const w=c.measureText(s).width+m*.4;c.restore();if(w>1000)m=m*1000/w;kw0(c,t,a,b,s,540,s.length<3?400:1320,m,col)}
 cta(c,t)
 if(t<EDL[EDL.length-1][0])subtitle(c,t,CAP,1480)
 // flash on each cut (3 frames)
 for(const e of EDL){const d=t-e[0];if(d>=0&&d<.1&&e[0]>0){c.save();c.globalAlpha=.35*(1-d/.1);c.fillStyle='#fff';c.fillRect(0,0,1080,1920);c.restore()}}
 const fo=clamp((t-(END-.5))/.5);if(fo>0){c.save();c.globalAlpha=fo;c.fillStyle='#000';c.fillRect(0,0,1080,1920);c.restore()}}
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;paintShort(c,f/30)},[f])
 return <canvas ref={r} width={1080} height={1920}/>}
registerRoot(()=><Composition id="ShortEU" component={V} durationInFrames={Math.ceil(END*30)} fps={30} width={1080} height={1920}/>)
