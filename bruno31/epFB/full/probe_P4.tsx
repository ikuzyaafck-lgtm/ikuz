import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {part} from './scenes/P4'
const T0=138.2,N=Math.ceil((208.3-T0)*4)
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#0f0';c.fillRect(0,0,1920,1080);const t=T0+f/4;part.draw(c,t)
  c.fillStyle='#000';c.fillRect(0,1020,230,60);c.fillStyle='#fff';c.font='40px sans-serif';c.fillText(t.toFixed(2),10,1065)
  c.strokeStyle='rgba(255,0,255,.6)';c.lineWidth=3;c.strokeRect(0,0,480,220)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="ProbeP4" component={V} durationInFrames={N} fps={30} width={1920} height={1080}/>)
