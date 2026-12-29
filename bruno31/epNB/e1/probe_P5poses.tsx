import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {person,THOMAS,LENA} from '../chars'
import {wurst} from '../../core/actors'
const P=['idle','point','phone','shrug','wave','listen','leash','bark']
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#ccc';c.fillRect(0,0,1920,1080)
  P.forEach((p,i)=>{person(c,130+i*235,500,400,1,{pose:p,face:'talk',flip:f===1},LENA.home);c.fillStyle='#000';c.font='30px sans-serif';c.fillText(p,80+i*235,540)
   person(c,130+i*235,1000,400,1,{pose:p,face:'smile',flip:f===1},THOMAS.t1)})
  wurst(c,1700,700,150,1,{flip:true});c.strokeStyle='red';c.beginPath();c.moveTo(1700,0);c.lineTo(1700,1080);c.stroke()},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="PP" component={V} durationInFrames={2} fps={30} width={1920} height={1080}/>)
