import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {part} from './scenes/P1'
const T=[0.5,1.8,2.8,3.4,4.2,5.2,6.6,8.5,10.8,12.4,14.2,15.0,16.2,17.2,18.0,19.0,19.8,20.7,22.5,24.5,25.5,26.6,28.0,29.8,31.5,33.0,35.5,37.5,39.0,40.3,41.8,42.9,44.5,46.4,47.2,48.2,49.3,50.9,52.3,53.9,55.9]
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#000';c.fillRect(0,0,1920,1080);part.draw(c,T[f])},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="P1" component={V} durationInFrames={T.length} fps={30} width={1920} height={1080}/>)
