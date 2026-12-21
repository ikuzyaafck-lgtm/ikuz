// probe stills for 2 new Nachbar locations (techShopNB, spielhalleNB): one composition per location, one shot per frame.
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {shadow} from '../core/style'
import {view2} from '../epMIL/kit'
import {lookBg,lookChars} from '../epMIL/look'
import {man,crowdP} from '../epMIL/people'
import {person,THOMAS,LENA} from './chars'
import * as TS from './loc/techShopNB'
import * as SH from './loc/spielhalleNB'
const T=(c,o)=>({trousers:{c,w:1.15,flare:.85},...o})
const SELLER={kind:'operator',patch:{shirt:'#e5302a',shirtDark:'#c0262e',pants:'#2a2a36',hair:'#5a3a24'},...T('#2a2a36',{})}
const CROUP={kind:'drafter2',patch:{shirt:'#f4f2ec',shirtDark:'#dcd8ce',pants:'#16161c'},...T('#16161c',{})}
const GAMB={kind:'keeper',patch:{shirt:'#5a5a6a',shirtDark:'#46465a',pants:'#2a2a36'},...T('#2a2a36',{})}
const KASS={kind:'mum',patch:{shirt:'#2a2a36',shirtDark:'#1c1c26',pants:'#1c1c26',hair:'#c8a050'},...T('#1c1c26',{})}
const P=(c,x,y,h,t,o,L)=>{shadow(c,x,y,h*.27);person(c,x,y,h,t,o,L)}
// ---------- tech shop: [tod,Z,fx,fy,look,price]
const TSS=[['day',.9,1300,830,'inside','499 €'],['night',.9,1300,830,'inside','499 €'],['evening',1.4,1300,900,'evening','499 €'],['day',2.2,1330,870,'inside','399 €'],['night',1.45,1900,880,'inside','499 €']]
const VT=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;const [tod,Z,fx,fy,L,price]=TSS[f] as any;const t=f*.7;const v=view2(c,TS.techShopKind(tod),Z,fx,fy);lookBg(c,L)
  v.mid(()=>{TS.tvShow(c,t);TS.fridgeTag(c,price,t)
   const [sx,sy]=TS.SELLER;person(c,sx,sy,560*TS.tS(sy),t,{face:'smile'},SELLER);TS.techKasseFront(c,t)
   const [ax,ay]=TS.AISLE[0];shadow(c,ax,ay,560*TS.tS(ay)*.27);crowdP(c,ax,ay,560*TS.tS(ay),t+2,3)
   const [fx2,fy2]=TS.FRIDGE_SPOT;P(c,fx2-230,fy2,560*TS.tS(fy2),t+1,{face:'happy',pose:'point'},THOMAS.t2)
   const [kx,ky]=TS.KITCHEN_SPOT;P(c,kx,ky,560*TS.tS(ky),t+3,{face:'curious',flip:true},LENA.home)
   const [bx,by]=TS.AISLE[3];TS.cart(c,bx+250,by+20,TS.tS(by),true,'pots')
   TS.techLights(c,1,tod)});v.front();lookChars(c,L)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
// ---------- Spielhalle: [tod,Z,fx,fy,look]
const SHS=[['night',.9,1300,830,'inside'],['day',.9,1300,830,'inside'],['night',1.6,1150,1000,'inside'],['evening',2.4,0,0,'inside'],['evening',1.5,1900,990,'inside']]
const VS=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;let [tod,Z,fx,fy,L]=SHS[f] as any;const t=f*.7
  const [tx,tfy,th]=SH.slotSeat(1) as number[];if(f===3){fx=tx;fy=tfy-.85*th}
  const v=view2(c,SH.spielhalleKind(tod),Z,fx,fy);lookBg(c,L)
  v.mid(()=>{SH.slotLights(c,t)
   const [cx,cy]=SH.CASHIER;person(c,cx,cy,560*SH.sS(cy),t,{face:'neutral'},KASS);SH.kasseFrontS(c)
   const [rx,ry]=SH.ROULETTE.croupier;person(c,rx,ry,560*SH.sS(ry),t+1,{face:'smug'},CROUP)
   const [b1x,b1y]=SH.ROULETTE.behind[1];man(c,'rival',b1x,b1y,560*SH.sS(b1y),t+2,{face:'grin',flip:true});SH.rouletteFront(c,t)
   const [s0x,s0y]=SH.ROULETTE.side[0];shadow(c,s0x,s0y,560*SH.sS(s0y)*.27);crowdP(c,s0x,s0y,560*SH.sS(s0y),t+4,5,{flip:true})
   const [bx,by,bh]=SH.backStand(5) as number[];shadow(c,bx,by,bh*.27);person(c,bx,by,bh,t+5,{face:'sad'},GAMB)
   person(c,tx,tfy,th,t+3,{face:f===3?'shocked':'grin'},THOMAS.t1)
   const [gx,gy,gh]=SH.slotSeat(3) as number[];person(c,gx,gy,gh,t+6,{face:'sad'},GAMB)
   SH.slotFront(c,t)
   const [ex,ey]=SH.ENTRY;P(c,ex,ey,560*SH.sS(ey),t+7,{face:'worried'},LENA.home)
   SH.spielLights(c,1,tod,t);SH.smokeHaze(c,t)});v.front();lookChars(c,L)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><>
 <Composition id="TechShopNB" component={VT} durationInFrames={TSS.length} fps={30} width={1920} height={1080}/>
 <Composition id="SpielhalleNB" component={VS} durationInFrames={SHS.length} fps={30} width={1920} height={1080}/>
</>)
