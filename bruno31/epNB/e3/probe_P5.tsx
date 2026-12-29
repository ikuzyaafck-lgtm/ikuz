import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {view2} from '../../epMIL/kit'
import {lookBg,lookChars} from '../../epMIL/look'
import {person,THOMAS} from '../chars'
import {VOGEL,BECKER,COP,kralle} from '../cast'
import {wurst} from '../../core/actors'
import * as ST from '../loc/stairsNB'
import * as VO from '../loc/vogelFlatNB'
import * as PO from '../loc/policeNB'
import * as DO from '../loc/doorNB'
import * as KI from '../loc/studioKitchenNB'
const POS:any[]=[[ST.stairsKind('day'),.78,1300,760],[VO.vogelDoorKind('day'),.9,1300,800],[VO.vogelRoomKind('day'),.9,1300,820],[PO.policeKind('day'),.9,1300,830],['doorNB',.9,1300,830],['studioKitchenNB',.9,1300,830]]
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;const [k,Z,fx,fy]=POS[f];const v=view2(c,k,Z,fx,fy);lookBg(c,'inside')
  v.mid(()=>{if(f===2){person(c,1250,1400,560,1,{face:'neutral'},VOGEL);person(c,640,1400,560,1,{face:'neutral'},BECKER)}
   if(f===0){const [x,y]=ST.stairPt(5);wurst(c,x,y,157*ST.stS(1130),1,{pose:'idle',face:'happy'});kralle(c,700,1400,560,1,{face:'smug'})}})
  v.front();lookChars(c,'inside')},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="ProbeP5" component={V} durationInFrames={6} fps={30} width={1920} height={1080}/>)
