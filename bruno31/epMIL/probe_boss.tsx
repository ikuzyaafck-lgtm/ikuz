import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {man} from './people'
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;c.fillStyle='#bcd';c.fillRect(0,0,1920,1080);man(c,'rival',500,1000,900,1,{});man(c,'rival',1100,1000,900,f*.13+.4,{pose:'walk',flip:true});man(c,'rival',1600,1000,600,2,{pose:'point'})},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="PB" component={V} durationInFrames={5} fps={30} width={1920} height={1080}/>)
