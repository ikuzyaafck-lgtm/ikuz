import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {part,SHOTS} from './scenes/P4'
// one frame in the middle of every shot (+ extra times via ?)
const TS:number[]=[205.3,206.5,207.9,233.7,234.2,234.9,235.5,253.0,254.0,257.6,266.0,267.0,267.7,268.1,188.5,192.6,198.5,231.5,246.5,262.5]
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#000';c.fillRect(0,0,1920,1080);part.draw(c,TS[f])},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="P4" component={V} durationInFrames={TS.length} fps={30} width={1920} height={1080}/>)
