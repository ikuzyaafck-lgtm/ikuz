import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {part,SHEET} from './scenes/P1'
// frame f = timeline second t0 + f/30
const N=Math.ceil((part.t1-part.t0)*30)
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#0f0';c.fillRect(0,0,1920,1080);const t=part.t0+f/30;part.draw(c,t)
  c.fillStyle='#000';c.fillRect(0,1020,230,60);c.fillStyle='#fff';c.font='40px sans-serif';c.fillText(t.toFixed(2),10,1065)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
const S=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#0f0';c.fillRect(0,0,1920,1080);SHEET(c,f)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><><Composition id="ProbeP1" component={V} durationInFrames={N} fps={30} width={1920} height={1080}/>
<Composition id="SheetP1" component={S} durationInFrames={20} fps={30} width={1920} height={1080}/></>)
