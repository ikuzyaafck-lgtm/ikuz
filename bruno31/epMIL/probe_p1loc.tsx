import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {shadow} from '../core/style'
import {view2} from './kit'
import {lookBg,lookChars} from './look'
import {brunoFit} from './outfit'
import './loc/bahnhofMIL'
import './loc/yardMIL'
const SHOTS:any[]=[['bahnhofMIL',.8,1300,820,1430,'fresh'],['bahnhofMIL',1.2,1500,1000,1180,'fresh'],['yardMIL',.8,1300,820,1430,'evening'],['yardMIL',1.4,1200,1150,1360,'evening']]
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;const [k,Z,fx,fy,by,L]=SHOTS[f];const v=view2(c,k,Z,fx,fy);lookBg(c,L)
  v.mid(()=>{const s=(by-763)/667;shadow(c,1300,by,150*s);brunoFit(c,1300,by,640*s,.3,{face:'smile'},'dirty',1)});v.front();lookChars(c,L)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="Loc" component={V} durationInFrames={SHOTS.length} fps={30} width={1920} height={1080}/>)
