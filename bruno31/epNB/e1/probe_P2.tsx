// probe for epNB/e1 P2: frame f → t = 61.7 + f/10 (10 probe frames per second of the part)
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {part} from './scenes/P2'
const T0=part.t0,N=Math.ceil((part.t1-T0)*10)
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#0f0';c.fillRect(0,0,1920,1080);const t=T0+f/10;part.draw(c,t)
  c.fillStyle='#000';c.fillRect(1690,0,230,60);c.fillStyle='#fff';c.font='40px sans-serif';c.fillText(t.toFixed(2),1700,45)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="ProbeP2" component={V} durationInFrames={N} fps={30} width={1920} height={1080}/>)
