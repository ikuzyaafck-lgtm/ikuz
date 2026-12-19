import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {bruno,wurst} from '../core/actors'
import {extra} from '../core/friends'
import {shadow,text} from '../core/style'
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;c.fillStyle='#ddd';c.fillRect(0,0,1920,1080)
  for(let i=0;i<5;i++){extra(c,200+i*330,900,600,.3,i);text(c,''+i,200+i*330,980,50,'#000',0)}
  bruno(c,1750,1000,500,.3,{pose:'phone',face:'scared'})},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="P" component={V} durationInFrames={2} fps={30} width={1920} height={1080}/>)
