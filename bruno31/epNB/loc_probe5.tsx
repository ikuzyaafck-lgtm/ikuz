// probe stills for 2 new Nachbar locations (discountNB «FRISCHMARKT», longStreetNB «2 KM» + cityMap insert): one shot per frame.
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {shadow} from '../core/style'
import {view2} from '../epMIL/kit'
import {lookBg,lookChars} from '../epMIL/look'
import {person,THOMAS} from './chars'
import {sideP,customer} from './t1/nb1kit'
import * as DS from './loc/discountNB'
import * as LS from './loc/longStreetNB'
const P=(c,x,y,h,t,o,L)=>{shadow(c,x,y,h*.27);person(c,x,y,h,t,o,L)}
const CASHIER_P=(c,x,y,h,t,face='smile')=>sideP(c,'mum',x,y,h,t,{face},{shirt:'#2f8a4a',shirtDark:'#246e3a',pants:'#2a2a36',hair:'#a8582a'},'#2a2a36')
// ---------- discounter: [tod,Z,fx,fy,look,goods,shot]
const DSS=[['day',.9,1300,840,'inside',0,'wide'],['night',.9,1300,840,'inside',0,'wide'],['evening',1.4,1880,960,'evening',4,'pay'],['day',1.7,1380,880,'inside',0,'pet'],['day',1.4,720,920,'inside',0,'bakery']]
const VD=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;const [tod,Z,fx,fy,L,goods,shot]=DSS[f] as any;const t=f*.7
  const v=view2(c,DS.discountKind(tod),Z,fx,fy);lookBg(c,L)
  v.mid(()=>{
   const [bx,by]=DS.BAKERY_SPOT;customer(c,bx,by,560*DS.dS(by),t,2,{face:'smile',flip:true})
   const [mx,my]=DS.MILK_SPOT;customer(c,mx,my,560*DS.dS(my),t,1,{face:'neutral'})
   if(shot!=='pay')DS.dogFood(c,DS.PET_BAG[0],DS.PET_BAG[1],.95)
   const [px,py]=DS.PET_SPOT;if(shot==='wide'||shot==='pet')P(c,px,py,560*DS.dS(py),t+1,{face:shot==='pet'?'sad':'worried',pose:shot==='pet'?'point':undefined,flip:shot==='pet'?false:undefined},THOMAS.t1)
   const [ax,ay]=DS.AISLE[1];if(shot!=='pet'&&shot!=='pay')customer(c,ax,ay,560*DS.dS(ay),t+2,4,{face:'curious',flip:true})
   const [cx,cy]=DS.CASHIER;CASHIER_P(c,cx,cy,560*DS.dS(cy),t,'smile');DS.discountKasseFront(c,t,goods)
   if(shot==='pay'){const [qx,qy]=DS.PAY;P(c,qx,qy,560*DS.dS(qy),t+1,{face:'sad'},THOMAS.t1)}
   const [a2x,a2y]=DS.AISLE[0];customer(c,a2x,a2y,560*DS.dS(a2y),t+3,5,{face:'smile'})
   DS.discountLights(c,1,tod)});v.front();lookChars(c,L)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
// ---------- long street: [tod,Z,fx,fy,look,u,map]
const LSS=[['day',.9,1300,860,'fresh',.9,0],['evening',.9,1300,860,'evening',.6,0],['night',.9,1300,870,'evening',.95,0],['day',1.5,1650,1070,'fresh',.85,0],['day',.9,1300,860,'fresh',.4,1]]
const PTS=[[.15,.62],[.3,.4],[.72,.22],[.84,.5],[.62,.84],[.9,.83],[.25,.88],[.55,.3]]
const VL=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;const [tod,Z,fx,fy,L,u,map]=LSS[f] as any;const t=f*.7
  c.fillStyle=LS.lsSkyTop(tod);c.fillRect(0,0,1920,1080)
  const v=view2(c,LS.longStreetKind(tod),Z,fx,fy);lookBg(c,L)
  v.mid(()=>{
   const [ox,oy,oh]=LS.walkPos(.55,-1.08);customer(c,ox,oy,oh,t+2,3,{face:'neutral',flip:true});LS.lsOver(c,LS.walkD(.55),-1,tod)
   const [x,y,h]=LS.walkPos(u);P(c,x,y,h,t,{face:'sad',pose:'walk'},THOMAS.t1);LS.lsOver(c,LS.walkD(u),1,tod)
   LS.longStreetLights(c,tod,1)});v.front();lookChars(c,L)
  if(map){c.save();c.globalAlpha=.55;c.fillStyle='#07040c';c.fillRect(0,0,1920,1080);c.restore();LS.cityMap(c,460,130,1000,820,t,PTS,4.5,2)}},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><>
 <Composition id="DiscountNB" component={VD} durationInFrames={DSS.length} fps={30} width={1920} height={1080}/>
 <Composition id="LongStreetNB" component={VL} durationInFrames={LSS.length} fps={30} width={1920} height={1080}/>
</>)
