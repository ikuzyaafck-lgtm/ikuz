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
// [short start, source start, speed, cx0, cx1]
export const EDL:[number,number,number,number,number?,number?][]=[
 [0.00,257.6,1,620],[2.45,11.0,1,470],[3.45,20.0,1.1,960],[5.55,34.0,1,930],[8.00,68.2,1,700],[9.00,350.6,1,930],
 [10.05,99.5,1,900],[11.45,111.0,1,955],[12.45,114.3,1,960],[14.90,121.0,1,650],[15.70,124.3,1,680],
 [16.62,160.3,4,560,680,1.7],[19.29,209.4,1,955],[20.90,230.6,1,980],[22.78,235.3,1.3,700,1000],[23.80,243.6,1,1000],[24.80,261.95,1,960],
 [26.62,272.8,1,1200],[28.84,298.5,1,975],[30.72,329.0,4,520,520,1.35],[32.00,338.5,3,1400,1400,1.2],[32.80,347.2,3,1000],
 [35.30,365.0,1,850],[36.20,380.0,1,930],[37.44,429.3,1,1100],[39.69,455.2,1,1500],[40.60,457.3,1,1300],[41.75,462.07,1,900],
 [44.43,464.1,0,950]]
export const END=+(VO.end+.95).toFixed(2)
export function clipAt(t){let i=0;while(i+1<EDL.length&&t>=EDL[i+1][0])i++;const [a,s,sp,c0,c1]=EDL[i] as any,b=i+1<EDL.length?EDL[i+1][0]:END,u=clamp((t-a)/(b-a))
 return {i,br:EDL[i][5]||1,src:s+(t-a)*sp,cx:Math.max(VW/2,Math.min(1920-VW/2,mix(c0,c1??c0,smooth(u))))}}
const KW:[number,number,string,string,number?][]=[
 [0.05,2.4,'NOCH 3 SEKUNDEN!','#ff4a4a'],[3.5,5.5,'+1 € / SEKUNDE','#7cff5a'],[5.6,7.95,'LIMIT: 5.000 €','#ffe14d'],[8.05,10.0,'KAUFEN = 0 €','#ffffff'],
 [11.5,12.45,'HANDY HÄNGT?!','#ffffff'],[13.4,14.85,'4.700 €!','#ff4a4a',150],[15.72,16.6,'HUNDEFUTTER','#ffe14d'],[16.7,19.2,'WECKER ALLE 80 MIN','#9fd0ff'],
 [19.32,20.85,'VERSPÄTUNG','#ff9a3a'],[21.6,22.75,'NOCH 3 MIN!','#ff4a4a'],[24.7,26.6,'LETZTE SEKUNDE!','#ffe14d'],[28.9,30.7,'PLAN: SCHICHTEN','#7fe7ff'],
 [30.75,32.75,'NACHT 2','#9fd0ff'],[32.8,35.25,'KAUFEN. WARTEN. KAUFEN.','#ffe14d'],[35.3,37.4,'KONTO GESPERRT!','#ff4a4a'],[38.4,39.65,'WURST?!','#ffb04a',140],
 [40.62,41.72,'NIEMAND DA','#ffffff'],[42.02,42.66,'5','#ff3b3b',300],[42.7,43.42,'4','#ff3b3b',300],[43.46,44.42,'3','#ff3b3b',300]]
// karaoke groups: ≤3 words, break after punctuation
const W=VO.lines.flatMap((l:any)=>l.words);const CAP:any[]=[];{let g:any[]=[];const push=()=>{if(g.length)CAP.push({start:g[0].a,end:g[g.length-1].b,list:g});g=[]}
 W.forEach((w:any,i:number)=>{if(w.w==='–')return;const nx=W[i+1];g.push({a:w.s,b:Math.min(w.e,nx?nx.s:w.e),word:w.w});if(g.length>=3||/[.!?,:…]$/.test(w.w))push()});push()}
function cta(c,t){const t0=EDL[EDL.length-1][0];if(t<t0)return;const u=smooth((t-t0)/.35)
 c.save();c.globalAlpha=.6*u;c.fillStyle='#05030c';c.fillRect(0,0,1080,1920);c.restore()
 const pop=(k)=>clamp((t-t0-k)/.25);c.save();c.globalAlpha=pop(.05);text(c,'GANZES VIDEO',540,560,118,'#ffe14d',24,'#130f1b',1000);c.restore()
 c.save();c.globalAlpha=pop(.3);text(c,'AUF DEM KANAL',540,700,118,'#7cff5a',24,'#130f1b',1000);c.restore()
 const b=pop(3.0-.0),on=t>t0+3.35;c.save();c.globalAlpha=pop(2.9);c.translate(540,930);const s=1+.08*Math.exp(-Math.max(0,t-t0-3.35)*6)*Math.sin((t-t0-3.35)*30);c.scale(s,s)
 c.lineWidth=12;c.strokeStyle='#130f1b';c.beginPath();c.roundRect(-300,-80,600,160,80);c.fillStyle=on?'#4a4a55':'#ff1f2e';c.fill();c.stroke()
 text(c,on?'ABONNIERT ✓':'ABONNIEREN',0,6,66,'#fff',10,'#130f1b',520);c.restore()
 if(t>t0+2.9&&t<t0+3.6){const k=clamp((t-t0-2.9)/.45);c.save();c.translate(mix(820,640,k),mix(1180,960,k));c.fillStyle='#fff';c.strokeStyle='#130f1b';c.lineWidth=8;c.beginPath();c.arc(0,0,40-12*clamp((t-t0-3.3)/.1),0,2*Math.PI);c.fill();c.stroke();c.restore()}}
export function paintShort(c,t){const {src,cx,br}=clipAt(t);const G:any=globalThis;G.__SHORT=1;G.__CX=cx
 c.fillStyle='#000';c.fillRect(0,0,1080,1920);c.save();if(br!==1)c.filter='brightness('+br+')';c.scale(S,S);c.translate(-(cx-VW/2),0);paintAt(c,src);c.restore();c.filter='none'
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
