// probe for epNB/loc/brunoRoomNB.ts + epFB/loc/gymFB.ts + epFB/loc/gardenFB.ts (stills only): BrunoRoomNB, GymFB, GardenFB — 4 frames each.
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {shadow} from '../core/style'
import {wurst} from '../core/actors'
import {view2} from '../epMIL/kit'
import {lookBg,lookChars} from '../epMIL/look'
import {man} from '../epMIL/people'
import {brunoFit} from '../epMIL/outfit'
import {brunoKit,kitMan,ball,KIT_HOME,KIT_COACH} from '../epFB/fit'
import {withSpec} from './chars'
import * as BR from './loc/brunoRoomNB'
import * as GY from '../epFB/loc/gymFB'
import * as GA from '../epFB/loc/gardenFB'
const W=1920,H=1080
const TR=(c:string)=>({c,w:1.15,flare:.85})
const stand=(c,fn,x,y,h)=>{shadow(c,x,y,h*.28);fn()}
const B=(c,x,y,h,t,o)=>stand(c,()=>brunoFit(c,x,y,h,t,o,'clean'),x,y,h)
const W8=(c,x,y,h,t,o)=>stand(c,()=>wurst(c,x,y,h*.28,t,o),x,y,h*.2)
// dad (flashback): core 'astro' with a green shirt + jeans (long trousers)
const DAD={shirt:'#4f8a5e',shirtDark:'#3c6e4a',pants:'#3a4a6a',hair:'#5a3a24'}
const dad=(c,x,y,h,t,o)=>stand(c,()=>withSpec('astro',DAD,()=>man(c,'astro',x,y,h,t,{...o,trousers:TR('#3a4a6a')} as any)),x,y,h)
const kid=(c,x,y,h,t,o)=>stand(c,()=>brunoFit(c,x,y,h,t,o,'clean'),x,y,h)
function room(c,f){const t=f/30
 if(f===0){const L='fresh',v=view2(c,BR.brunoRoomKind('day'),.9,1300,780);lookBg(c,L)
  v.mid(()=>{BR.inBed(c,BR.HEAD_X,t,{face:'neutral'});const [x,y]=BR.STAND[1];W8(c,1900,1380,560,t,{pose:'idle',face:'happy',flip:true});BR.brunoRoomLights(c,'day',1,t)})
  v.front();lookChars(c,L)}
 if(f===1){const L='inside',v=view2(c,BR.brunoRoomKind('night'),2.4,BR.HEAD_X+60,1030);lookBg(c,L)
  v.mid(()=>{BR.inBed(c,BR.HEAD_X,t,{face:'surprised'});BR.brunoRoomLights(c,'night',1,t)});v.front();lookChars(c,L)}
 if(f===2){const L='evening',v=view2(c,BR.brunoRoomKind('evening'),1.5,1140,1000);lookBg(c,L)
  v.mid(()=>{BR.inBed(c,BR.HEAD_X,t,{face:'happy',sit:1,wface:'happy',wpose:'bark'});BR.brunoRoomLights(c,'evening',1,t)});v.front();lookChars(c,L)}
 if(f===3){const L='inside',v=view2(c,BR.brunoRoomKind('night'),1.3,1700,1015);lookBg(c,L)
  v.mid(()=>{BR.tvNews(c,t,'Mann wacht auf – alles nur ein Traum','Experten sind ratlos');const y=1390,h=560*BR.brS(y);B(c,1500,y,h,t,{pose:'point',face:'shocked',flip:false});W8(c,1250,y,h,t,{pose:'idle',face:'surprised'});BR.brunoRoomLights(c,'night',1,t,1)})
  v.front();lookChars(c,L)}
}
function gym(c,f){const t=f/30
 if(f===0){const L='fresh',v=view2(c,GY.gymKind('day'),.9,1300,780);lookBg(c,L)
  v.mid(()=>{const y=1380,h=560*GY.gyS(y);stand(c,()=>brunoKit(c,900,y,h,t,{pose:'idle',face:'proud'}),900,y,h)
   const y2=1240,h2=560*GY.gyS(y2);stand(c,()=>kitMan(c,'astro',2050,y2,h2,t,{face:'grin',pose:'wave',flip:true},KIT_HOME),2050,y2,h2);GY.dumbbell(c,1150,1385,1,0);GY.gymLights(c,'day',1,t)})
  v.front();lookChars(c,L)}
 if(f===1){const L='inside',v=view2(c,GY.gymKind('night'),1.4,1300,900);lookBg(c,L)
  v.mid(()=>{const y=1330,h=560*GY.gyS(y);stand(c,()=>brunoKit(c,1300,y,h,t,{pose:'idle',face:'worried'}),1300,y,h);GY.dumbbell(c,1300-h*.22,y-h*.36,.6,1.2);GY.gymLights(c,'night',1,t)})
  v.front();lookChars(c,L)}
 if(f===2){const L='evening',v=view2(c,GY.gymKind('evening'),1.2,1760,880);lookBg(c,L)
  v.mid(()=>{const y=1300,h=560*GY.gyS(y);stand(c,()=>kitMan(c,'astro',1550,y,h,t,{face:'talk',pose:'point'},KIT_COACH),1700,y,h);stand(c,()=>brunoKit(c,2100,y+60,h*1.05,t,{pose:'shrug',face:'annoyed',flip:true}),2100,y+60,h*1.05)
   W8(c,1830,y+80,h,t,{pose:'bark',face:'bark'});GY.gymLights(c,'evening',1,t)})
  v.front();lookChars(c,L)}
 if(f===3){const L='inside',v=view2(c,GY.gymKind('night'),2.2,600,620);lookBg(c,L);v.mid(()=>{GY.dumbbell(c,900,1040,1.2,.3);GY.gymLights(c,'night',1,t)});v.front();lookChars(c,L)}
}
function garden(c,f){const t=f/30
 if(f===0){const L='gold',v=view2(c,GA.gardenKind('day'),.9,1300,780);lookBg(c,L)
  v.mid(()=>{const y=1330,h=560*GA.gaS(y);dad(c,1100,y,h,t,{pose:'point',face:'laugh'});kid(c,1500,y+20,h*.72,t,{pose:'run',face:'happy',flip:true});ball(c,1700,y-20,24,1);W8(c,800,1380,560,t,{pose:'run',face:'happy'});GA.gardenLights(c,'day',1,t)})
  v.front();lookChars(c,L);GA.oldPhoto(c,1)}
 if(f===1){const L='gold',v=view2(c,GA.gardenKind('day'),1.4,1800,930);lookBg(c,L)
  v.mid(()=>{const y=1270,h=560*GA.gaS(y);kid(c,1500,y,h*.72,t,{pose:'idle',face:'proud'});dad(c,2150,y+20,h*1.03,t,{pose:'wave',face:'smile',flip:true});GA.gardenLights(c,'day',1,t)})
  v.front();lookChars(c,L);GA.oldPhoto(c,.6)}
 if(f===2){const L='evening',v=view2(c,GA.gardenKind('evening'),1.1,900,850);lookBg(c,L)
  v.mid(()=>{const y=1300,h=560*GA.gaS(y);dad(c,700,y,h,t,{pose:'idle',face:'smile'});B(c,1150,y+40,h*1.04,t,{pose:'idle',face:'sad'});GA.gardenLights(c,'evening',1,t)})
  v.front();lookChars(c,L)}
 if(f===3){const L='inside',v=view2(c,GA.gardenKind('night'),.9,1300,780);lookBg(c,L)
  v.mid(()=>{const y=1340,h=560*GA.gaS(y);B(c,1300,y,h,t,{pose:'idle',face:'think'});W8(c,1500,y+10,h,t,{pose:'idle',face:'listening',flip:true});GA.gardenLights(c,'night',1,t)})
  v.front();lookChars(c,L)}
}
const mk=(paint)=>()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#000';c.fillRect(0,0,W,H);paint(c,f)},[f])
 return <canvas ref={r} width={W} height={H}/>}
const RR=mk(room),GG=mk(gym),GD=mk(garden)
registerRoot(()=><><Composition id="BrunoRoomNB" component={RR} durationInFrames={4} fps={30} width={W} height={H}/><Composition id="GymFB" component={GG} durationInFrames={4} fps={30} width={W} height={H}/><Composition id="GardenFB" component={GD} durationInFrames={4} fps={30} width={W} height={H}/></>)
