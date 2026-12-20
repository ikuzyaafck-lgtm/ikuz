import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {bruno} from '../core/actors'
import {shadow} from '../core/style'
import {view2} from './kit'
import {lookBg,lookChars} from './look'
import './loc/officeMIL'
import './loc/pfandMIL'
const SHOTS:any[]=[['officeMIL',.8,1300,800,1050,'test'],['officeMIL',1,1300,850,1050,'gold'],['officeMIL',1.7,1300,1050,1050,'inside'],
 ['pfandMIL',.8,1300,800,1440,'test'],['pfandMIL',1,1400,850,1440,'gold'],['pfandMIL',1.7,1650,1000,1440,'inside']]
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;const [k,Z,fx,fy,bx,L]=SHOTS[f];const v=view2(c,k,Z,fx,fy);lookBg(c,L)
  if(bx)v.mid(()=>{shadow(c,bx,1430,150);bruno(c,bx,1430,640,.3,{face:'smile'})});v.front();lookChars(c,L)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="Loc" component={V} durationInFrames={SHOTS.length} fps={30} width={1920} height={1080}/>)
