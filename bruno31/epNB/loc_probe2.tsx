// probe for the 3 new Nachbar locations (houseFacadeNB, bedroomNB, grandmaFlatNB): one composition per location, one frame per shot.
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {shadow} from '../core/style'
import {view2} from '../epMIL/kit'
import {lookBg,lookChars} from '../epMIL/look'
import {man} from '../epMIL/people'
import {person,THOMAS,LENA,withSpec} from './chars'
import * as FA from './loc/houseFacadeNB'
import * as BR from './loc/bedroomNB'
import * as GM from './loc/grandmaFlatNB'
const guy=(c,x,y,h,t,o,L)=>{shadow(c,x,y,h*.27);person(c,x,y,h,t,o,L)}
const oma=(c,x,y,h,t,o:any={})=>{shadow(c,x,y,h*.27);withSpec('mum',{hair:'#d8d4d0',shirt:'#8a5a8a',shirtDark:'#6a4070',pants:'#4a3a4a'},()=>man(c,'mum',x,y,h,t,{...o,skirt:{c:'#5a4a6a',len:250}}))}
const NIGHT=(c)=>{c.save();c.globalCompositeOperation='multiply';c.globalAlpha=.28;c.fillStyle='#5a64a0';c.fillRect(0,0,1920,1080);c.restore()}
// ---- facade shots: [tod, Z, fx, fy, look]
const FS:any[]=[['day',.78,1300,770,'test'],['night',.78,1300,770,'night'],['evening',.78,1300,770,'evening'],['day',2.2,1300,1060,'test'],['night',2.2,1300,1060,'night'],['night',4,FA.WIN_FLAT.cx,FA.WIN_FLAT.cy,'night'],['day',1.7,1150,1160,'test'],['day',.78,1300,600,'test']]
const Fac=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;const [tod,Z,fx,fy,L]=FS[f];const t=1.3
  const v=FA.facadeView(c,FA.facadeKind(tod),Z,fx,fy);lookBg(c,L)
  v.mid(()=>{
   const sd=FA.fcS(FA.DOORSTEP[1]);guy(c,FA.DOORSTEP[0]-10,FA.DOORSTEP[1],560*sd,t,{face:'sad'},LENA.home)
   const sf=FA.fcS(FA.LANE_FAR);guy(c,1100,FA.LANE_FAR,560*sf,t,{pose:'walk',face:'neutral',flip:true},THOMAS.t1);guy(c,700,FA.LANE_FAR,560*sf,t+.4,{pose:'walk',face:'smile'},THOMAS.t2)
   FA.facadeCarsOver(c,tod)
   const sn=FA.fcS(FA.LANE_NEAR);guy(c,1620,FA.LANE_NEAR,560*sn,t,{pose:'walk',face:'neutral'},THOMAS.t3)
  })
  v.front();lookChars(c,L);v.mid(()=>FA.facadeLights(c,tod,1,t))},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
// ---- bedroom
const BS:any[]=[['day',.78,1300,770,'test'],['night',.78,1300,770,'evening'],['night',1.4,1500,950,'evening'],['day',1.2,850,880,'gold']]
const Bed=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;const [tod,Z,fx,fy,L]=BS[f];const t=1.3;const N=tod!=='day'
  const v=view2(c,BR.bedroomKind(tod),Z,fx,fy);lookBg(c,L)
  v.mid(()=>{
   BR.inBed(c,BR.BED_HEAD[0],THOMAS.t1,t,{face:N?'sleepy':'surprised'},f===2?.4:0)
   const s=BR.bdS(BR.DOORB.stand[1]);guy(c,BR.DOORB.stand[0],BR.DOORB.stand[1],560*s,t,{face:'annoyed'},LENA.home)
   if(!N)BR.suitcaseB(c,BR.SUITCASE[0],BR.SUITCASE[1],1)
   guy(c,BR.STAND[1][0],BR.STAND[1][1],560,t,{face:'worried',flip:true},THOMAS.t2)
  })
  v.front();lookChars(c,L);if(N)NIGHT(c);v.mid(()=>BR.bedroomLights(c,N?1:.2,t))},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
// ---- grandma flat
const GS:any[]=[['day',.78,1300,770,'test'],['night',.78,1300,770,'evening'],['day',1.35,1500,930,'gold'],['evening',1.2,1750,880,'evening'],['day',2.2,650,620,'test']]
const Gma=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;const [tod,Z,fx,fy,L]=GS[f];const t=1.3;const N=tod==='night'
  const v=view2(c,GM.grandmaKind(tod),Z,fx,fy);lookBg(c,L)
  v.mid(()=>{
   const [a,b]=GM.SEATS;GM.seated(c,a,(cc,x,y,h)=>person(cc,x,y,h,t,{face:'sad'},LENA.home))
   GM.seated(c,b,(cc,x,y,h)=>withSpec('mum',{hair:'#d8d4d0',shirt:'#8a5a8a',shirtDark:'#6a4070',pants:'#4a3a4a'},()=>man(cc,'mum',x,y,h,t,{face:'worried',flip:true,skirt:{c:'#5a4a6a',len:250}})))
   GM.grandmaTable(c);GM.teaSet(c,t)
   GM.cuckooAnim(c,t,f>=3?1:0)
   guy(c,GM.STAND[0][0],GM.STAND[0][1],560,t,{face:'worried'},THOMAS.t3)
  })
  v.front();lookChars(c,L);if(N)NIGHT(c);v.mid(()=>GM.grandmaLights(c,N?1:tod==='evening'?.7:.15,t))},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><>
 <Composition id="Facade" component={Fac} durationInFrames={FS.length} fps={30} width={1920} height={1080}/>
 <Composition id="Bedroom" component={Bed} durationInFrames={BS.length} fps={30} width={1920} height={1080}/>
 <Composition id="Grandma" component={Gma} durationInFrames={GS.length} fps={30} width={1920} height={1080}/>
</>)
