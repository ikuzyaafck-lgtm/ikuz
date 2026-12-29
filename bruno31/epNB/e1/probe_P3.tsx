import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {part} from './scenes/P3'
// frame f → t = t0 + f·0.1 s
const STEP=.1,N=Math.ceil((part.t1-part.t0)/STEP)
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#0f0';c.fillRect(0,0,1920,1080);const t=part.t0+f*STEP;part.draw(c,t)
  c.fillStyle='#000';c.fillRect(1690,1020,230,60);c.fillStyle='#fff';c.font='40px sans-serif';c.fillText(t.toFixed(2),1700,1065)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="ProbeP3" component={V} durationInFrames={N} fps={30} width={1920} height={1080}/>)
