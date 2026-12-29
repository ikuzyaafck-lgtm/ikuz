import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {part} from './scenes/P3'
const T0=part.t0,N=Math.ceil((part.t1-T0)*10)
// frame f → t = t0 + f/10
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#0f0';c.fillRect(0,0,1920,1080);const t=T0+f/10;part.draw(c,t)
  c.strokeStyle='#f0f';c.lineWidth=2;c.strokeRect(0,0,480,220)
  c.fillStyle='#000';c.fillRect(1690,0,230,60);c.fillStyle='#fff';c.font='40px sans-serif';c.fillText(t.toFixed(2),1700,45)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="ProbeP3" component={V} durationInFrames={N} fps={30} width={1920} height={1080}/>)
