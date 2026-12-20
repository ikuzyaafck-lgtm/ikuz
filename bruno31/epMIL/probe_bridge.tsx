// Location probe: copy to probe_<name>.tsx, import your loc file, fill SHOTS with [kind, Z, fx, fy, brunoX?, look?].
// Render: SCALE=.5 node ep97/stills.cjs epMIL/probe_<name>.tsx Loc <outdir> 0 1 2 ...  → <outdir>/f0000N.png
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {bruno} from '../core/actors'
import {shadow} from '../core/style'
import {view2} from './kit'
import {lookBg,lookChars} from './look'
import './loc/bridgeMIL'
const SHOTS:any[]=[['bridgeMIL',.8,1300,820,1800,'test'],['bridgeMIL',1,1300,900,1900,'fresh'],['bridgeMIL',1.8,1180,1170,0,'test'],['bridgeMIL',1.2,1250,1050,1700,'evening'],['bridgeWideMIL',.8,1300,820,0,'test'],['bridgeWideMIL',1,1300,900,0,'evening'],['bridgeWideMIL',1.5,1900,1050,0,'fresh'],['bridgeWideMIL',1,1300,900,0,'night']]
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;const [k,Z,fx,fy,bx,L]=SHOTS[f];const v=view2(c,k,Z,fx,fy);lookBg(c,L)
  if(bx)v.mid(()=>{shadow(c,bx,1430,150);bruno(c,bx,1430,640,.3,{face:'smile'})});v.front();lookChars(c,L)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="Loc" component={V} durationInFrames={SHOTS.length} fps={30} width={1920} height={1080}/>)
