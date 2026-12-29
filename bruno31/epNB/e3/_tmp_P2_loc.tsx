import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {view2} from '../../epMIL/kit'
import {lookBg,lookChars} from '../../epMIL/look'
import * as TS from '../loc/techShopNB'
import * as KI from '../loc/studioKitchenNB'
import * as ST from '../loc/stairsNB'
import * as HF from '../loc/houseFacadeNB'
const _k=KI.kS;const V=[[TS.techShopKind('day'),.9,1300,830],[TS.techShopKind('day'),1.5,700,900],['studioKitchenNB',.9,1300,830],['studioKitchenNB',1.5,1880,1000],[ST.stairsKind('day'),1.1,1000,900],[HF.facadeKind?HF.facadeKind('day'):'houseFacadeNB:day',2.0,1300,1150]]
const Comp=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;const [k,Z,fx,fy]=V[f] as any;try{view2(c,k,Z,fx,fy).front()}catch(e:any){c.fillStyle='#fff';c.font='30px sans-serif';String(e&&e.stack||e).split('\n').slice(0,8).forEach((l,i)=>c.fillText(l.slice(0,120),20,100+i*40))}},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="TmpLoc" component={Comp} durationInFrames={6} fps={30} width={1920} height={1080}/>)
