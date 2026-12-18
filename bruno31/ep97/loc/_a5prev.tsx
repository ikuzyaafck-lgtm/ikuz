import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {view,grade} from '../kit'
import {bruno,wurst} from '../../core/actors'
import {felix,extra} from '../../core/friends'
import {shadow} from '../../core/style'
import './fountain97';import './station97';import './runstreet97';import './yard97'
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;const v=view(c,'station97',1,1300,900,0)
  v.mid(()=>{const P=[['listen',1],['listen',.5],['point',0],['shrug',0],['wave',0]];P.forEach(([p,l]:any,i)=>{bruno(c,500+i*380,1440,640,1,{pose:p,listen:l,face:'surprised'})
   c.strokeStyle='#f00';c.lineWidth=3;for(let k=0;k<=10;k++){c.beginPath();c.moveTo(380+i*380,1440-k*64);c.lineTo(620+i*380,1440-k*64);c.stroke()}})
   wurst(c,600,1460,185,1,{pose:'idle',face:'sleepy'});felix(c,2200,1440,615,1,'talk')});v.front()},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="X" component={V} durationInFrames={10} fps={30} width={1920} height={1080}/>)
