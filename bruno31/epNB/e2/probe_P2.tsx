import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {part} from './scenes/P2'
const T0=50.1,STEP=1/4,N=Math.ceil((81.0-T0)/STEP)
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#0f0';c.fillRect(0,0,1920,1080);const t=T0+f*STEP;part.draw(c,t)
  c.fillStyle='#000';c.fillRect(0,1020,230,60);c.fillStyle='#fff';c.font='40px sans-serif';c.fillText(t.toFixed(2),10,1065)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="ProbeP2" component={V} durationInFrames={N} fps={30} width={1920} height={1080}/>)
