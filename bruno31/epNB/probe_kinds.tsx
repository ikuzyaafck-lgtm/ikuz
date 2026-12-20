import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {man} from '../epMIL/people'
const K=['operator','newsboy','mum','kid','officer','drafter','drafter2','keeper','inspector','pilot','official','astro','astro2','rival']
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;c.fillStyle='#cfd8e4';c.fillRect(0,0,1920,1080);c.font='bold 26px sans-serif';c.fillStyle='#000'
 K.forEach((k,i)=>{const x=110+(i%7)*270,y=i<7?500:1040;man(c,k,x,y,440,1,{});c.fillText(k,x-60,y-450)})},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="K" component={V} durationInFrames={1} fps={30} width={1920} height={1080}/>)
