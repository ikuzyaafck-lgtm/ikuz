import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {bruno,wurst} from '../../core/actors'
import {extra,granny} from '../../core/friends'
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;c.fillStyle='#ccd';c.fillRect(0,0,1920,1080);c.strokeStyle='#f00'
  if(f===0){for(let i=0;i<6;i++)extra(c,160+i*300,500,400,1,i);granny(c,1800,1000,400,1)
   const P=['idle','walk','shrug','point','wave','panic','listen'];P.forEach((p,i)=>bruno(c,150+i*240,1040,420,1,{pose:p,face:'grin'}))}
  if(f===1){const W=[['idle','sleepy'],['bark','bark'],['walk','sly'],['idle','dizzy'],['run','happy']];W.forEach(([p,fc],i)=>{wurst(c,200+i*350,400,200,1,{pose:p,face:fc});wurst(c,200+i*350,800,200,1,{pose:p,face:fc,flip:true})})
   for(let y=0;y<1080;y+=100){c.beginPath();c.moveTo(0,y);c.lineTo(1920,y);c.stroke()}}
 },[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="P4" component={V} durationInFrames={2} fps={30} width={1920} height={1080}/>)
