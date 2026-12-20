import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {man} from './people'
const K=['rival','operator','newsboy','mum','kid','officer','drafter','drafter2','keeper','inspector','pilot','official']
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;c.fillStyle='#bcd6e8';c.fillRect(0,0,1920,1080);K.forEach((k,i)=>man(c,k,120+i*152,1040,500,.3,{face:'smile'}))},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="P" component={V} durationInFrames={1} fps={30} width={1920} height={1080}/>)
