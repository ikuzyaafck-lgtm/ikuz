import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {view2} from '../../epMIL/kit'
import {lookBg,lookChars} from '../../epMIL/look'
import * as LV from '../loc/flatNB_living'
import * as KI from '../loc/flatNB_kitchen'
import * as BD from '../loc/bedroomNB'
import * as CR from '../loc/cityRainNB'
const SH=[
 (c)=>{const v=view2(c,LV.livingKind('night'),.78,1300,760);lookBg(c,'inside');v.mid(()=>LV.livingLights(c,1,0));v.front();lookChars(c,'inside')},
 (c)=>{const v=view2(c,BD.bedroomKind('night'),.78,1300,760);lookBg(c,'inside');v.mid(()=>BD.bedroomLights(c,1,0));v.front();lookChars(c,'inside')},
 (c)=>{const v=view2(c,KI.kitchenKind('studio','night'),.78,1300,760);lookBg(c,'inside');v.mid(()=>KI.kitchenLights(c,'studio',1,0));v.front();lookChars(c,'inside')},
 (c)=>{const v=view2(c,'cityRainNB',.85,1300,800);lookBg(c,'night');CR.cityWindows(c,v,1);CR.cityLights(c,v,1,0);v.front();lookChars(c,'night')},
]
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#0f0';c.fillRect(0,0,1920,1080);SH[f](c)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="L" component={V} durationInFrames={4} fps={30} width={1920} height={1080}/>)
