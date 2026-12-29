import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {part} from './scenes/P2'
// frame f → t = t0 + f/30 (real time): still frame for second t = round((t-46.2)*30)
const T0=part.t0,N=Math.ceil((part.t1-T0)*30)
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#0f0';c.fillRect(0,0,1920,1080);const t=T0+f/30
  try{part.draw(c,t)}catch(e:any){c.fillStyle='#fff';c.font='30px sans-serif';String(e&&e.stack||e).split('\n').slice(0,8).forEach((l,i)=>c.fillText(l.slice(0,120),20,300+i*40))}
  c.fillStyle='#000';c.fillRect(1690,0,230,60);c.fillStyle='#fff';c.font='40px sans-serif';c.fillText(t.toFixed(2),1700,45)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="ProbeP2" component={V} durationInFrames={N} fps={30} width={1920} height={1080}/>)
