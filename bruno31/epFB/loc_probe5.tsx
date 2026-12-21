// probe for villaFB + hospitalFB (stills only): VillaFB, HospitalFB — 5 frames each.
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {shadow} from '../core/style'
import {bruno} from '../core/actors'
import {view2} from '../epMIL/kit'
import {lookBg,lookChars} from '../epMIL/look'
import {man} from '../epMIL/people'
import {brunoKit,kitMan,ball} from './fit'
import * as VL from './loc/villaFB'
import * as HS from './loc/hospitalFB'
const W=1920,H=1080
const MED={shirt:'#6ac8b0',dark:'#3a9a84',pants:'#6ac8b0'}
const medic=(c,kind,x,y,h,t,o)=>kitMan(c,kind,x,y,h,t,{...o,trousers:{c:'#4aa890',w:1.15,flare:.85}},MED)
const stand=(c,fn,x,y,h)=>{shadow(c,x,y,h*.28);fn()}
function villa(c,f){const t=f/30
 if(f===0){const L='test',v=view2(c,VL.villaKind('day'),.9,1300,760);lookBg(c,L)
  v.mid(()=>{const [x,fy,h]=VL.SIT(1300);c.save();VL.sofaClip(c);bruno(c,x,fy,h,t,{pose:'phone',face:'surprised'});c.restore();VL.sofaFront(c,1100,1500)
   const y=1330,hh=560*VL.vlS(y);stand(c,()=>man(c,'official',2000,y,hh,t,{pose:'point',face:'talk',flip:true}),2000,y,hh);VL.villaLights(c,'day',1,t)})
  v.front();lookChars(c,L)}
 if(f===1){const L='gold',v=view2(c,VL.villaKind('day'),1.35,1300,930);lookBg(c,L)
  v.mid(()=>{const [x,fy,h]=VL.SIT(1300);c.save();VL.sofaClip(c);bruno(c,x,fy,h,t,{pose:'idle',face:'shocked'});c.restore();VL.sofaFront(c,1100,1500);ball(c,1380,960,40,1);VL.villaLights(c,'day',1,t)})
  v.front();lookChars(c,L)}
 if(f===2){const L='test',v=view2(c,VL.villaKind('day'),2.2,1300,860);lookBg(c,L)
  v.mid(()=>{const [x,fy,h]=VL.SIT(1300);c.save();VL.sofaClip(c);bruno(c,x,fy,h,t,{pose:'phone',face:'scared'});c.restore();VL.sofaFront(c,1100,1500)});v.front();lookChars(c,L)
  VL.phoneCalls(c,1560,620,1.4,t)}
 if(f===3){const L='inside',v=view2(c,VL.villaKind('night'),.9,1300,820);lookBg(c,L)
  v.mid(()=>{let y=1380,h=560*VL.vlS(y);stand(c,()=>brunoKit(c,1150,y,h,t,{pose:'shrug',face:'worried'}),1150,y,h)
   y=1300;h=560*VL.vlS(y);stand(c,()=>man(c,'drafter',1750,y,h,t,{pose:'idle',face:'smile',flip:true}),1750,y,h);VL.villaLights(c,'night',1,t)})
  v.front();lookChars(c,L)}
 if(f===4){const L='evening',v=view2(c,VL.villaKind('evening'),1.15,900,800);lookBg(c,L)
  v.mid(()=>{const y=1260,h=560*VL.vlS(y);stand(c,()=>bruno(c,700,y,h,t,{pose:'point',face:'proud'}),700,y,h);VL.villaLights(c,'evening',1,t)})
  v.front();lookChars(c,L)}
}
function hosp(c,f){const t=f/30
 if(f===0){const L='inside',v=view2(c,HS.hospitalRoadKind('night'),.9,1300,840);lookBg(c,L)
  v.mid(()=>{let y=HS.WALK_FAR,h=560*HS.rdS(y);stand(c,()=>man(c,'newsboy',600,y,h,t,{pose:'idle',face:'surprised'}),600,y,h)
   HS.roadLights(c,'night');const s=HS.rdS(HS.LANE_NEAR);HS.ambulance(c,1400,HS.LANE_NEAR,s,t,{dir:1});HS.ambulanceLights(c,1400,HS.LANE_NEAR,s,t,1,1)
   y=HS.WALK_NEAR;h=560*HS.rdS(y);stand(c,()=>bruno(c,2300,y,h,t,{pose:'idle',face:'worried',flip:true}),2300,y,h)})
  v.front();lookChars(c,L)}
 if(f===1){const L='evening',v=view2(c,HS.hospitalRoadKind('evening'),1.3,1300,1040);lookBg(c,L)
  v.mid(()=>{HS.roadLights(c,'evening');const s=HS.rdS(HS.LANE_FAR);HS.ambulance(c,1100,HS.LANE_FAR,s,t+.2,{dir:-1});HS.ambulanceLights(c,1100,HS.LANE_FAR,s,t+.2,1,-1)})
  v.front();lookChars(c,L)}
 if(f===2){const L='inside',v=view2(c,HS.hospitalCorrKind('night'),.9,1300,800);lookBg(c,L)
  v.mid(()=>{const y=HS.STRETCHER_Y,s=HS.hcS(y);HS.onStretcher(c,1300,y,s,t,{face:'ouch'})
   let yy=1360,h=560*HS.hcS(yy);stand(c,()=>medic(c,'drafter',820,yy,h,t,{pose:'run',face:'talk'}),820,yy,h)
   yy=1250;h=560*HS.hcS(yy);stand(c,()=>medic(c,'drafter2',1850,yy,h,t,{pose:'point',face:'neutral',flip:true}),1850,yy,h);HS.corrLights(c,1,t)})
  v.front();lookChars(c,L)}
 if(f===3){const L='inside',y=HS.STRETCHER_Y,s=HS.hcS(y),v=view2(c,HS.hospitalCorrKind('day'),2.2,1150,y-330*s);lookBg(c,L)
  v.mid(()=>{HS.onStretcher(c,1300,y,s,t,{face:'dizzy'});HS.corrLights(c,1,t)});v.front();lookChars(c,L)}
 if(f===4){const L='inside',v=view2(c,HS.hospitalOpKind(),.9,1300,790);lookBg(c,L)
  v.mid(()=>{HS.ecg(c,t,72);const y=HS.TABLE.y,s=HS.hcS(y);HS.onStretcher(c,HS.TABLE.x,y,s,t,{face:'dizzy',table:true})
   const yy=1380,h=560*HS.hcS(yy);stand(c,()=>medic(c,'kid',1750,yy,h,t,{pose:'idle',face:'smile',flip:true}),1750,yy,h);HS.opLights(c,1,t)})
  v.front();lookChars(c,L)}
}
const mk=(paint)=>()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#000';c.fillRect(0,0,W,H);paint(c,f)},[f])
 return <canvas ref={r} width={W} height={H}/>}
const VV=mk(villa),HH=mk(hosp)
registerRoot(()=><><Composition id="VillaFB" component={VV} durationInFrames={5} fps={30} width={W} height={H}/><Composition id="HospitalFB" component={HH} durationInFrames={5} fps={30} width={W} height={H}/></>)
