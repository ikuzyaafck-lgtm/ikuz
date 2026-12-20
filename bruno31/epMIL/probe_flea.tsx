// Location probe for fleaMIL
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {bruno} from '../core/actors'
import {extra} from '../core/friends'
import {shadow} from '../core/style'
import {view2} from './kit'
import {lookBg,lookChars} from './look'
import {STALLS,fleaFront,REPAIR,repairFront} from './loc/fleaMIL'
const SHOTS:any[]=[['fleaMIL',.8,1300,780,'test'],['fleaMIL',1,1300,850,'gold'],['fleaMIL',1.7,1300,950,'test'],['fleaMIL',1.3,600,950,'fresh']]
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;const [k,Z,fx,fy,L]=SHOTS[f];const v=view2(c,k,Z,fx,fy);lookBg(c,L)
  v.mid(()=>{[2,0,1].forEach((i,n)=>{const [x,y,h]=STALLS[i].vendor;extra(c,x,y,h,.3,n+2);fleaFront(c,i)})
   const [bx,by,bh]=REPAIR.hero;bruno(c,bx,by,bh,.3,{face:'smile'});repairFront(c)
   shadow(c,2050,1440,120);extra(c,2050,1440,600,.5,4)})
  v.front();lookChars(c,L)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="Loc" component={V} durationInFrames={SHOTS.length} fps={30} width={1920} height={1080}/>)
