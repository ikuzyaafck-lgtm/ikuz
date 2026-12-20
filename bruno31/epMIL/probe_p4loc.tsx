import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {bruno} from '../core/actors'
import {shadow} from '../core/style'
import {view2} from './kit'
import {lookBg,lookChars} from './look'
import './loc/hqMIL'
import './loc/nightSquareMIL'
const SHOTS:any[]=[['hqMIL',.8,1300,820,1300,'inside'],['hqMIL',1.2,1300,950,0,'inside'],['hqOutMIL',.8,1300,820,0,'inside'],['nightSquareMIL',.8,1300,820,1300,'inside'],['nightSquareMIL',1.1,1500,900,0,'inside']]
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;const [k,Z,fx,fy,bx,L]=SHOTS[f];const v=view2(c,k,Z,fx,fy);lookBg(c,L)
  if(bx)v.mid(()=>{shadow(c,bx,1430,150);bruno(c,bx,1430,640,.3,{face:'smile'})});v.front();lookChars(c,L)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="Loc" component={V} durationInFrames={SHOTS.length} fps={30} width={1920} height={1080}/>)
