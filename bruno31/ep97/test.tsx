import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {paint,frames} from './e97'
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;paint(c,f/30,true)},[f])
 return <canvas ref={r} width={1920} height={1080} style={{width:'100%',height:'100%'}}/>}
registerRoot(()=><Composition id="T97" component={V} durationInFrames={frames} fps={30} width={1920} height={1080}/>)
