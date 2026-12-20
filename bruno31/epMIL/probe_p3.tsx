import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {part} from './scenes/P3'
const TS:number[]=(globalThis as any).P3TS||[]
const L=[]as number[];for(let t=122.2;t<179.4;t+=1.1)L.push(+t.toFixed(2));L.push(179.3)
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#000';c.fillRect(0,0,1920,1080);c.save();part.draw(c,L[f]);c.restore()
  c.font='bold 40px sans-serif';c.fillStyle='#0f0';c.fillText(L[f].toFixed(2),1700,1060)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="P3" component={V} durationInFrames={L.length} fps={30} width={1920} height={1080}/>)
