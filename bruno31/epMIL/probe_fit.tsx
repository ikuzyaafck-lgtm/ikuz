import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {brunoFit} from './outfit'
const PO=[['idle','sad'],['run','scared'],['wave','grin'],['phone','worried'],['shrug','neutral']]
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;c.fillStyle='#bcd6e8';c.fillRect(0,0,1920,1080);const fit=f<5?'dirty':'suit';const [p,fa]=PO[f%5]
  brunoFit(c,480,1040,900,.3,{pose:p,face:fa},'clean');brunoFit(c,1000,1040,900,.3,{pose:p,face:fa},fit,f<5?1:0);brunoFit(c,1550,1040,900,.3,{pose:p,face:fa,flip:true},fit,f<5?.4:.6)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="F" component={V} durationInFrames={10} fps={30} width={1920} height={1080}/>)
