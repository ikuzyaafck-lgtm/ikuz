// 5 day-look stills (0 = current) on the street + a light check of the fixed night shop front and phone room
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {bruno,wurst} from '../core/actors'
import {extra} from '../core/friends'
import {shadow,text} from '../core/style'
import {view2,dayLook} from './kit'
import {GROUND} from './loc/streetEU'
import {paint} from './tpaint'
const N=['0 · WIE IM TEST','1 · MORGENSONNE','2 · FRISCHER VORMITTAG','3 · GOLDENER NACHMITTAG','4 · BEWÖLKT, WEICH']
function day(c,n){const v=view2(c,'streetEU',1.12,1250,1000)
 v.mid(()=>{shadow(c,700,GROUND-70,60);extra(c,700,GROUND-70,560,.3,2);shadow(c,1320,GROUND,110);bruno(c,1320,GROUND,650,.4,{pose:'phone',face:'surprised'});shadow(c,1520,GROUND,60);wurst(c,1520,GROUND,190,.4,{pose:'idle',face:'happy',flip:true})})
 dayLook(c,n,1.5);text(c,N[n],960,1010,56,'#fff',9,'#130f1b',1400)}
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;c.clearRect(0,0,1920,1080);if(f<5)day(c,f);else paint(c,[3.3,4.6,11.6][f-5])},[f])
 return <canvas ref={r} width={1920} height={1080} style={{width:'100%',height:'100%'}}/>}
registerRoot(()=><Composition id="Days" component={V} durationInFrames={8} fps={30} width={1920} height={1080}/>)
