import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {MEYER,BECKER,OMA,VOGEL,COP,castP,kralle} from './cast'
import {THOMAS,LENA} from './chars'
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#e8dcc8';c.fillRect(0,0,1920,1080)
  const L=[MEYER,BECKER,OMA,VOGEL,COP];L.forEach((l,i)=>castP(c,170+i*250,1000,600,1,{face:'neutral'},l));kralle(c,1430,1000,640,1,{face:'smug'});castP(c,1700,1000,620,1,{face:'smile'},THOMAS.t2)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="Cast" component={V} durationInFrames={1} fps={30} width={1920} height={1080}/>)
