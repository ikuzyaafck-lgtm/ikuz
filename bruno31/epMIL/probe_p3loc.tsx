// Location probe: copy to probe_<name>.tsx, import your loc file, fill SHOTS with [kind, Z, fx, fy, brunoX?, look?].
// Render: SCALE=.5 node ep97/stills.cjs epMIL/probe_<name>.tsx Loc <outdir> 0 1 2 ...  → <outdir>/f0000N.png
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {bruno} from '../core/actors'
import {shadow} from '../core/style'
import {view2} from './kit'
import {lookBg,lookChars} from './look'
import './loc/lotMIL';import './loc/parkMIL';import './loc/vetMIL'
const SHOTS:any[]=[['lotMIL',.8,1300,820,1300,'evening'],['lotMIL',1,1300,850,1500,'night'],['parkMIL',.8,1300,820,1300,'test'],['parkMIL',1,1300,850,1300,'gold'],['vetMIL',.8,1300,820,1300,'inside'],['vetMIL',1,1300,850,800,'inside']]
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;const [k,Z,fx,fy,bx,L]=SHOTS[f];const v=view2(c,k,Z,fx,fy);lookBg(c,L)
  if(bx)v.mid(()=>{shadow(c,bx,1430,150);bruno(c,bx,1430,640,.3,{face:'smile'})});v.front();lookChars(c,L)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="Loc" component={V} durationInFrames={SHOTS.length} fps={30} width={1920} height={1080}/>)
