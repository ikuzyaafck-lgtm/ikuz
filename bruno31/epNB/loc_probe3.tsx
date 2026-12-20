// probe stills for the 3 new Nachbar locations (policeNB, vogelFlatNB, trainNB): one composition per location, one shot per frame.
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {shadow} from '../core/style'
import {view2} from '../epMIL/kit'
import {lookBg,lookChars} from '../epMIL/look'
import {brunoFit} from '../epMIL/outfit'
import {person,THOMAS,LENA} from './chars'
import * as PO from './loc/policeNB'
import * as VO from './loc/vogelFlatNB'
import * as TR from './loc/trainNB'
const T=(c,o)=>({trousers:{c,w:1.15,flare:.85},...o})
export const VOGEL={kind:'drafter',patch:{hair:'#e8e8ea',shirt:'#6a5a4a',shirtDark:'#54463a',pants:'#3a3434',shoes:'#2a1a14'},...T('#3a3434',{})}
export const BECKER={kind:'mum',patch:{hair:'#b8b0b8',shirt:'#7a8ab8',shirtDark:'#5e6e9c',pants:'#4a4a5a',shoes:'#5a3a2a'},...T('#4a4a5a',{})}
export const COP={kind:'officer',patch:{shirt:'#2c4f86',shirtDark:'#1c3460',pants:'#1c3460',hair:'#5a3a24',hat:'none',moustache:false},...T('#1c3460',{})}
const PAX=[{kind:'operator',patch:{shirt:'#3e8a6a',shirtDark:'#2e6a50',pants:'#2a2a36'},...T('#2a2a36',{})},{kind:'astro2',patch:{hair:'#c88a3a',shirt:'#c0466a',shirtDark:'#9a3454',pants:'#2a3a5a'},...T('#2a3a5a',{})},{kind:'newsboy',patch:{shirt:'#e8a62a',shirtDark:'#c4881c',pants:'#3a3a44'},...T('#3a3a44',{})}]
const P=(c,x,y,h,t,o,L)=>{shadow(c,x,y,h*.27);person(c,x,y,h,t,o,L)}
// ---------- police
const POS=[['day',.9,1300,830,'inside'],['night',.9,1300,830,'inside'],['day',1.35,1250,920,'inside'],['evening',1.5,830,880,'evening'],['night',1.5,1930,860,'inside']]
const VP=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;const [tod,Z,fx,fy,L]=POS[f] as any;const v=view2(c,PO.policeKind(tod),Z,fx,fy);lookBg(c,L);const t=f*.7
  v.mid(()=>{PO.policeClock(c,tod==='night'?11:10,10)
   const [ox,oy]=PO.OFFICER,oh=560*PO.pS(oy);person(c,ox,oy,oh,t,{face:'neutral'},COP);PO.counterFront(c,t)
   const [o2x,o2y]=PO.OFFICER2;person(c,o2x,o2y,560*PO.pS(o2y),t+1,{face:'talk',pose:'phone'},COP);PO.deskFrontP(c,t)
   const [bx,by,bh]=PO.benchSeat(1) as number[];person(c,bx,by,bh,t+2,{face:'sad'},LENA.home);PO.benchFront(c)
   const C=PO.CITIZENS;P(c,C[0][0],C[0][1],540,t+3,{face:'worried',flip:true},BECKER);P(c,C[1][0],C[1][1],550,t+4,{face:'neutral',flip:true},VOGEL);P(c,C[2][0],C[2][1],560,t+5,{face:'talk',flip:true},THOMAS.t3)
   PO.policeLights(c,1,tod==='day'?1:0)});v.front();lookChars(c,L)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
// ---------- Vogel
const VOS=[['door','day',.9,1300,800,'inside'],['door','night',1.4,1250,860,'night'],['room','day',.9,1300,820,'inside'],['room','night',.9,1300,820,'evening'],['room','evening',1.5,1150,880,'evening']]
const VV=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;const [part,tod,Z,fx,fy,L]=VOS[f] as any;const t=f*.7
  if(part==='door'){const v=view2(c,VO.vogelDoorKind(tod),Z,fx,fy);lookBg(c,L)
   v.mid(()=>{const [px,py]=VO.DOOR_PEEK;person(c,px,py,560*VO.vS(py),t,{face:'curious'},VOGEL)});VO.vogelDoorFront(c,v,tod)
   v.mid(()=>{P(c,VO.HALL_SPOT[0],VO.HALL_SPOT[1],560,t+1,{face:'talk'},THOMAS.t1);VO.vogelDoorLights(c,1,tod==='night'?1:.4)});v.front();lookChars(c,L)}
  else{const v=view2(c,VO.vogelRoomKind(tod),Z,fx,fy);lookBg(c,L)
   v.mid(()=>{const [dx,dy,dh]=VO.deskSeat() as number[];person(c,dx,dy,dh,t,{face:'smug'},VOGEL);VO.deskFrontV(c,t)
    const [ax,ay,ah]=VO.armchairSeat() as number[];person(c,ax,ay,ah,t+2,{face:'worried'},BECKER);VO.armchairFront(c)
    P(c,VO.SPOTS.stand[0],VO.SPOTS.stand[1],560,t+1,{face:'surprised'},THOMAS.t1);VO.vogelLights(c,1,tod==='day'?1:0)});v.front();lookChars(c,L)}},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
// ---------- train
const TRS=[['day',.9,1300,800,'inside',1],['evening',.9,1300,800,'evening',1],['night',.9,1300,800,'inside',1],['day',1.5,900,860,'inside',1.5],['evening',1.6,1700,820,'evening',1]]
const VT=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;const [tod,Z,fx,fy,L,sp]=TRS[f] as any;const t=f*1.3;const v=view2(c,TR.trainKind(tod),Z,fx,fy);lookBg(c,L)
  v.mid(()=>{TR.trainWindows(c,t,sp,tod)
   const S=TR.SEATS;const [bx,by,bh]=TR.seatPt(1) as number[];brunoFit(c,bx,by,bh,t,{face:'think',pose:'idle'},'clean')
   const [p1x,p1y,p1h]=TR.seatPt(2) as number[];person(c,p1x,p1y,p1h,t+1,{face:'neutral'},PAX[1])
   const [p2x,p2y,p2h]=TR.seatPt(4) as number[];person(c,p2x,p2y,p2h,t+2,{face:'smile'},PAX[0])
   TR.seatFront(c)
   const [sx,sy]=TR.STAND;P(c,sx,sy,560,t+3,{face:'neutral',pose:'phone'},PAX[2]);TR.trainLights(c,1,tod)});v.front();lookChars(c,L)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><>
 <Composition id="PoliceNB" component={VP} durationInFrames={POS.length} fps={30} width={1920} height={1080}/>
 <Composition id="VogelNB" component={VV} durationInFrames={VOS.length} fps={30} width={1920} height={1080}/>
 <Composition id="TrainNB" component={VT} durationInFrames={TRS.length} fps={30} width={1920} height={1080}/>
</>)
