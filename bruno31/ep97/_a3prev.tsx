import React,{useLayoutEffect,useRef} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {view} from './kit'
import './loc/busstop97'; import {stop,bus} from './loc/busstop97'
import './loc/bus97'; import {outside,benchFront} from './loc/bus97'
import './loc/cdshop97'; import './loc/imbiss97'; import {counter} from './loc/imbiss97'
import {bruno,wurst} from '../core/actors'
import {extra} from '../core/friends'
const K=['busstop97','bus97','cdshop97','imbiss97']
function V(){const ref=useRef<HTMLCanvasElement>(null),f=useCurrentFrame()
 useLayoutEffect(()=>{const c=ref.current!.getContext('2d')!;c.fillStyle='#000';c.fillRect(0,0,1920,1080);const k=K[f%4],t=f*.7
  if(k==='bus97')outside(c,t)
  const v=view(c,k,1,1300,f>=4?850:1050,2)
  v.mid(()=>{if(k==='busstop97'){bus(c,1900,1260,1,1,t);stop(c)}
   if(k==='bus97'){extra(c,900,1150,560,t,1);extra(c,1500,1150,560,t,3);benchFront(c)}
   if(k==='imbiss97'){extra(c,1500,1330,600,t,2);counter(c)}
   bruno(c,1300,1460,620,t,{});wurst(c,1550,1460,180,t,{})})
  v.front()},[f])
 return <canvas ref={ref} width={1920} height={1080}/>}
registerRoot(()=><Composition id="P" width={1920} height={1080} fps={30} durationInFrames={8} component={V}/>)
