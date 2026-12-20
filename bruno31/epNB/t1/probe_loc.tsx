import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {shadow} from '../../core/style'
import {view2} from '../../epMIL/kit'
import {lookBg,lookChars} from '../../epMIL/look'
import {person,THOMAS,LENA} from '../chars'
import * as LV from '../loc/flatNB_living'
import * as KI from '../loc/flatNB_kitchen'
import * as ST from '../loc/stairsNB'
import * as SH from '../loc/shopNB'
const SHOTS:any[]=[[ST.stairsKind('night'),.78,1300,760,'evening'],[ST.stairsKind('day'),.78,1300,760,'test'],['shopNB',.78,1300,760,'inside'],[KI.kitchenKind('messy','night'),1.4,800,850,'evening']]
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;const [k,Z,fx,fy,L]=SHOTS[f];const v=view2(c,k,Z,fx,fy);lookBg(c,L)
  v.mid(()=>{shadow(c,1560,1400,150);person(c,1560,1400,560,.3,{face:'neutral'},THOMAS.t1);const s=LV.lvS(1190);shadow(c,470,1190,150*s);person(c,470,1190,560*s,.3,{face:'sad'},LENA.home);LV.livingLights(c,1,0)});v.front();lookChars(c,L)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="Loc" component={V} durationInFrames={SHOTS.length} fps={30} width={1920} height={1080}/>)
