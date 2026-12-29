// probe for epFB/loc/billboardStreetFB.ts + epFB/loc/loewenFB.ts (stills only): BillboardFB, LoewenFB — 5 frames each.
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {shadow} from '../core/style'
import {bruno,wurst} from '../core/actors'
import {view2,car} from '../epMIL/kit'
import {lookBg,lookChars} from '../epMIL/look'
import {man,crowdP} from '../epMIL/people'
import {brunoKit,kitMan,ball} from './fit'
import * as BS from './loc/billboardStreetFB'
import * as LW from './loc/loewenFB'
const W=1920,H=1080
const GUARDK={shirt:'#24262e',dark:'#15161c',pants:'#24262e'}
const stand=(c,fn,x,y,h)=>{shadow(c,x,y,h*.28);fn()}
const star=BS.STAR_BRUNO
function street(c,f){const t=f/30
 const ped=(i,x,y,fl)=>{const h=560*BS.stS(y);stand(c,()=>crowdP(c,x,y,h,t,i,{flip:fl,pose:'walk'}),x,y,h)}
 if(f===0){const L='test',v=view2(c,BS.billboardKind('day'),.9,1300,795);lookBg(c,L)
  v.mid(()=>{BS.billboard(c,t,star);ped(1,700,BS.WALK_FAR,false);ped(2,1750,BS.WALK_FAR,true)
   car(c,1900,BS.CAR_LANE,BS.carS(BS.CAR_LANE),'#e3262f',-1);BS.parkedCars(c)
   ped(3,500,1340,false);const [x,y]=BS.LOOK_SPOT,h=560*BS.stS(y);stand(c,()=>bruno(c,x,y,h,t,{pose:'idle',face:'shocked'}),x,y,h)
   stand(c,()=>wurst(c,x+200,y,h*.3,t,{pose:'idle',face:'surprised'}),x+200,y,h*.2)})
  v.front();lookChars(c,L)}
 if(f===1){const L='gold',v=view2(c,BS.billboardKind('day'),1.1,1300,540);lookBg(c,L)
  v.mid(()=>{BS.billboard(c,t,star)});v.front();lookChars(c,L)}
 if(f===2){const L='evening',v=view2(c,BS.billboardKind('evening'),1.3,900,1030);lookBg(c,L)
  v.mid(()=>{ped(4,1300,BS.WALK_FAR,true);car(c,500,BS.CAR_LANE,BS.carS(BS.CAR_LANE),'#3fae4a',1)
   const y=BS.WALK_NEAR,h=560*BS.stS(y);stand(c,()=>bruno(c,800,y,h,t,{pose:'point',face:'surprised'}),800,y,h);BS.billboardLights(c,'evening',1,t)})
  v.front();lookChars(c,L)}
 if(f===3){const L='inside',v=view2(c,BS.billboardKind('night'),.9,1300,795);lookBg(c,L)
  v.mid(()=>{BS.billboard(c,t,BS.starBruno('smug','wave'),{line:'DER HELD'});ped(5,1100,BS.WALK_FAR,false);BS.parkedCars(c)
   const y=BS.WALK_NEAR,h=560*BS.stS(y);stand(c,()=>bruno(c,1500,y,h,t,{pose:'walk',face:'worried',flip:true}),1500,y,h);BS.billboardLights(c,'night',1,t)})
  v.front();lookChars(c,L)}
 if(f===4){const L='inside',v=view2(c,BS.billboardKind('night'),2.0,850,400);lookBg(c,L)
  v.mid(()=>{BS.billboard(c,t,star);BS.billboardLights(c,'night',1,t)});v.front();lookChars(c,L)}
}
function loewen(c,f){const t=f/30
 if(f===0){const L='inside',v=view2(c,LW.loewenOfficeKind('day'),.9,1300,800);lookBg(c,L)
  v.mid(()=>{const [mx,my]=LW.BEHIND;man(c,'rival',mx,my,560*LW.loS(my),t,{face:'smug'});LW.deskFront(c)
   LW.contract(c,1300,LW.DESKTOP_Y-20,.5,{rot:-.3});LW.coffeeCup(c,1680,LW.DESKTOP_Y,.8)
   const [x,y]=LW.VISITOR[0],h=560*LW.loS(y);stand(c,()=>bruno(c,x,y,h,t,{pose:'idle',face:'curious'}),x,y,h);LW.officeLights(c,'day',1,t)})
  v.front();lookChars(c,L)}
 if(f===1){const L='inside',v=view2(c,LW.loewenOfficeKind('night'),1.3,1450,900);lookBg(c,L)
  v.mid(()=>{const [mx,my]=LW.BEHIND;man(c,'rival',mx,my,560*LW.loS(my),t,{face:'talk',pose:'point'});LW.deskFront(c)
   LW.contract(c,1350,LW.DESKTOP_Y-30,.7,{signed:true});const [x,y]=LW.VISITOR[1],h=560*LW.loS(y);stand(c,()=>bruno(c,x,y,h,t,{pose:'idle',face:'happy',flip:true}),x,y,h);LW.officeLights(c,'night',1,t)})
  v.front();lookChars(c,L)}
 if(f===2){const L='test',v=view2(c,LW.loewenYardKind('day'),.9,1300,800);lookBg(c,L)
  v.mid(()=>{const [gx,gy]=LW.GUARD,gh=560*LW.yS(gy);stand(c,()=>kitMan(c,'officer',gx,gy,gh,t,{face:'annoyed',pose:'point',flip:true},GUARDK),gx,gy,gh)
   const [kx,ky]=LW.KEEPER;stand(c,()=>kitMan(c,'keeper',kx,ky,560*LW.yS(ky),t,{face:'neutral'},{shirt:'#e8b83a',dark:'#c9922a',pants:'#1c1c24'}),kx,ky,560*LW.yS(ky))
   const [sx,sy]=LW.SCOUT,sh=560*LW.yS(sy);stand(c,()=>man(c,'rival',sx,sy,sh,t,{face:'neutral'}),sx,sy,sh)
   const [bx,by]=LW.PATH[1],bh=560*LW.yS(by);stand(c,()=>bruno(c,bx,by,bh,t,{pose:'walk',face:'smug'}),bx,by,bh)})
  v.front();lookChars(c,L)}
 if(f===3){const L='evening',v=view2(c,LW.loewenYardKind('evening'),1.2,1760,900);lookBg(c,L)
  v.mid(()=>{const [kx,ky]=LW.KEEPER;stand(c,()=>kitMan(c,'keeper',kx-200,ky,560*LW.yS(ky),t,{face:'shocked',pose:'panic'},{shirt:'#e8b83a',dark:'#c9922a',pants:'#1c1c24'}),kx-200,ky,560*LW.yS(ky))
   ball(c,2300,LW.GOAL.top+80,22,1)
   const [bx,by]=LW.KICK,bh=560*LW.yS(by);stand(c,()=>bruno(c,bx,by+60,bh,t,{pose:'run',face:'grin'}),bx,by+60,bh);LW.yardLights(c,'evening',1,t)})
  v.front();lookChars(c,L)}
 if(f===4){const L='inside',v=view2(c,LW.loewenYardKind('night'),1.8,LW.SCOUT[0]+300,LW.SCOUT[1]-260);lookBg(c,L)
  v.mid(()=>{const [sx,sy]=LW.SCOUT,sh=560*LW.yS(sy);stand(c,()=>man(c,'rival',sx+100,sy,sh,t,{face:'shocked'}),sx+100,sy,sh);LW.coffeeCup(c,sx+260,sy-260,1.1,{spill:.6});LW.yardLights(c,'night',1,t)})
  v.front();lookChars(c,L)}
}
const mk=(paint)=>()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#000';c.fillRect(0,0,W,H);paint(c,f)},[f])
 return <canvas ref={r} width={W} height={H}/>}
const BB=mk(street),LL=mk(loewen)
registerRoot(()=><><Composition id="BillboardFB" component={BB} durationInFrames={5} fps={30} width={W} height={H}/><Composition id="LoewenFB" component={LL} durationInFrames={5} fps={30} width={W} height={H}/></>)
