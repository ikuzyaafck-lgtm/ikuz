import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {bruno} from '../core/actors'
import {shadow} from '../core/style'
import {view2} from './kit'
import {lookBg,lookChars,nightAmt} from './look'
import {ZCART,zoneS,zoneLights,fountainWater} from './loc/zoneMIL'
import {wurstCart} from './props'
const SHOTS:any[]=[['zoneMIL',.8,1300,760,'test'],['zoneMIL',1,1300,840,'gold'],['zoneMIL',1.7,1480,1100,'test'],['zoneMIL',.8,1300,760,'night'],['zoneMIL',1.2,1300,900,'evening']]
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;c.fillStyle='#ff00ff';c.fillRect(0,0,1920,1080);const [k,Z,fx,fy,L]=SHOTS[f];const v=view2(c,k,Z,fx,fy);lookBg(c,L);zoneLights(c,v,nightAmt(L),1)
  v.mid(()=>{fountainWater(c,1.3);for(const C of ZCART){wurstCart(c,C.x,C.y,C.s*1.05,1);shadow(c,C.x+330*C.s,C.y,150*C.s);bruno(c,C.x+330*C.s,C.y+5,640*C.s,.3,{face:'smile'})}});v.front();lookChars(c,L)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="Loc" component={V} durationInFrames={SHOTS.length} fps={30} width={1920} height={1080}/>)
