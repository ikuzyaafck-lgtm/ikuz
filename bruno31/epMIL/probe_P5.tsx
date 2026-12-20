import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {part} from './scenes/P5'
const T0=268.3,N=Math.ceil((347.05-T0)*2)
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;part.draw(c,Math.min(347.0,T0+f/2))},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="P5" component={V} durationInFrames={N+1} fps={30} width={1920} height={1080}/>)
