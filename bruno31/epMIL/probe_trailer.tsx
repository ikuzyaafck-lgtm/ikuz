import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {paint} from './trailer'
const T=[6.5,7.6,8.3,8.8,9.3,9.9]
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#000';c.fillRect(0,0,1920,1080);paint(c,T[f])},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="PT" component={V} durationInFrames={T.length} fps={30} width={1920} height={1080}/>)
