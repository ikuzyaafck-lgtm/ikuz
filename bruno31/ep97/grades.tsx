import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {paint} from './e97'
const V=({g}:{g:number})=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{paint(r.current!.getContext('2d')!,f/30,true,g)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><>{[0,1,2,3,4,5].map(g=><Composition key={g} id={'G'+g} component={V} defaultProps={{g}} durationInFrames={200} fps={30} width={1920} height={1080}/>)}</>)
