import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {wurst} from '../core/actors'
import {felix} from '../core/friends'
import {brunoFit} from './outfit'
import {crowdP} from './people'
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;c.fillStyle='#ddd';c.fillRect(0,0,1920,1080)
  c.strokeStyle='#f00';for(let x=0;x<1920;x+=100){c.beginPath();c.moveTo(x,0);c.lineTo(x,1080);c.stroke()}for(let y=0;y<1080;y+=100){c.beginPath();c.moveTo(0,y);c.lineTo(1920,y);c.stroke()}
  if(f===0){wurst(c,300,500,400,.3,{face:'dizzy'});wurst(c,800,500,400,.3,{pose:'walk',flip:true});brunoFit(c,1300,1000,800,.3,{pose:'phone',face:'worried'},'clean');felix(c,1700,1000,800,.3,'talk')}
  else{for(let i=0;i<10;i++)crowdP(c,100+i*190,1000,600,.3,i)}},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="S" component={V} durationInFrames={2} fps={30} width={1920} height={1080}/>)
