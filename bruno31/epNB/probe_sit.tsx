import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {THOMAS,LENA} from './chars'
import {sitting} from './t1/nb1kit'
import {castP} from './cast'
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#e8dcc8';c.fillRect(0,0,1920,1080)
  c.fillStyle='#8a6a4a';c.fillRect(0,800,1920,30)
  sitting(c,300,1000,700,1,{pose:'idle',face:'sad'},THOMAS.t1,1);sitting(c,800,1000,700,1,{pose:'point',face:'talk'},THOMAS.t2,-1);sitting(c,1300,1000,700,1,{pose:'idle',face:'smile'},THOMAS.t3,1)
  castP(c,1700,1000,700,1,{pose:'idle',face:'neutral'},THOMAS.t1)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="PS" component={V} durationInFrames={1} fps={30} width={1920} height={1080}/>)
