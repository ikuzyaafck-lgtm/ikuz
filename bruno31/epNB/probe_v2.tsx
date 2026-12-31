// probe V2 clothes: every cast look idle / walk / talk, big
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {MEYER,BECKER,OMA,VOGEL,COP,castP,kralle} from './cast'
import {THOMAS,LENA} from './chars'
import {man} from '../epMIL/people'
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#e8dcc8';c.fillRect(0,0,1920,1080)
  const P=['idle','walk','run'][f%3],t=1.3+f*.11
  const L=[THOMAS.t1,THOMAS.t2,THOMAS.t3,LENA.home,LENA.chef,LENA.dress,MEYER,OMA,COP,VOGEL]
  L.forEach((l,i)=>castP(c,100+(i%5)*380,i<5?520:1060,500,t+i*.2,{pose:P,face:'neutral'},l))
  if(f<3){kralle(c,1820,520,420,t,{pose:P,face:'smug'})}else man(c,'rival',1820,1060,420,t,{pose:P,face:'neutral'})},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="ProbeV2" component={V} durationInFrames={6} fps={30} width={1920} height={1080}/>)
