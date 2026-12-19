import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {world} from '../core/style'
const K=['cafe','train','office','hall']
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;c.clearRect(0,0,1920,1080);const fr=world(c,K[f],true,.5);fr()},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="P" component={V} durationInFrames={4} fps={30} width={1920} height={1080}/>)
