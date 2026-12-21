// probe for epFB/loc/tunnelPressFB.ts + epFB/loc/sportsBarFB.ts (5 frames each: wide, medium, close, other tod)
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {shadow} from '../core/style'
import {view2} from '../epMIL/kit'
import {lookBg,lookChars} from '../epMIL/look'
import {brunoKit,kitMan,KIT_HOME,KIT_AWAY,KIT_COACH} from './fit'
import {man} from '../epMIL/people'
import * as TP from './loc/tunnelPressFB'
import * as SB from './loc/sportsBarFB'
const W=1920,H=1080
const KINDS=['operator','newsboy','drafter2','astro','kid','astro2']
function tunnelShot(c,tod,Z,fx,fy,t){const v=view2(c,TP.tunnelKind(tod),Z,fx,fy);lookBg(c,'inside')
 v.mid(()=>{for(let k=5;k>=0;k--){for(const [L,K,fl] of [[TP.LINE_HOME,KIT_HOME,false],[TP.LINE_AWAY,KIT_AWAY,true]] as any){const [x,y,h]=L[k];shadow(c,x,y,h*.24);kitMan(c,KINDS[k],x,y,h,t+k,{face:'neutral',flip:fl},K)}}
  const [bx,by]=TP.WALK[0],h=640*TP.tunS(by);shadow(c,bx,by,h*.24);brunoKit(c,bx,by,h,t,{pose:'walk',face:'worried'})
  TP.tunnelFlashes(c,t+.4);TP.tunnelGlow(c,1,t)})
 v.front();lookChars(c,'inside')}
function pressShot(c,tod,Z,fx,fy,t,re=0){const v=view2(c,TP.pressKind(tod),Z,fx,fy);lookBg(c,'inside')
 v.mid(()=>{TP.SEATS.forEach(([x,y,h],i)=>{if(i===1)brunoKit(c,x,y,h,t,{face:'worried'});else kitMan(c,i?'officer':'operator',x,y,h,t+i,{face:'neutral',flip:i===2},i===2?KIT_COACH:KIT_HOME)})
  TP.pressTable(c,t);TP.namePlate(c,0,'TRAINER');TP.namePlate(c,1,'BRUNO');TP.namePlate(c,2,'PRESSE')
  TP.pressCrowd(c,t,{react:re});TP.pressFlashes(c,t+.25)})
 v.front();lookChars(c,'inside')}
function barShot(c,tod,Z,fx,fy,t,mood,tv){const v=view2(c,SB.sportsBarKind(tod),Z,fx,fy);lookBg(c,'inside')
 v.mid(()=>{SB.tvScreen(c,t,tv)
  const [kx,ky]=SB.BARKEEP;man(c,'drafter',kx,ky,560*SB.pS(ky),t,{face:'smile'});SB.barFront(c)
  SB.fansFB(c,t,{mood,skip:[6]});const [bx,by]=SB.FANS[6],h=560*SB.pS(by);shadow(c,bx,by,h*.24);brunoKit(c,bx,by,h,t,{pose:mood==='cheer'?'wave':'idle',face:mood==='cheer'?'laugh':'curious'})
  SB.barLights(c,1,t)})
 v.front();lookChars(c,'inside')}
function paint(id,c,f){const t=f*.37
 if(id==='TunnelFB'){
  if(f===0)tunnelShot(c,'night',.9,1300,800,t)
  if(f===1)tunnelShot(c,'night',1.3,1300,900,t)
  if(f===2)tunnelShot(c,'evening',2.0,1300,900,t)
  if(f===3)tunnelShot(c,'day',.9,1300,800,t)
  if(f===4)tunnelShot(c,'day',2.2,1300,640,t)}
 if(id==='PressFB'){
  if(f===0)pressShot(c,'day',.9,1300,820,t)
  if(f===1)pressShot(c,'day',1.5,1300,800,t)
  if(f===2)pressShot(c,'night',2.4,1300,760,t)
  if(f===3)pressShot(c,'night',.9,1300,820,t,1)
  if(f===4)pressShot(c,'evening',1.2,1000,860,t,1)}
 if(id==='BarFB'){
  if(f===0)barShot(c,'night',.9,1300,820,t,'watch',{score:'0:4',min:"60'"})
  if(f===1)barShot(c,'night',1.3,1650,760,t,'cheer',{score:'4:4',min:"85'",tor:true})
  if(f===2)barShot(c,'evening',2.2,1870,440,t,'tense',{score:'4:4',min:"90+4'"})
  if(f===3)barShot(c,'day',.9,1300,820,t,'groan',{score:'0:1',min:"12'"})
  if(f===4)barShot(c,'evening',1.6,650,850,t,'watch',{score:'2:4',min:"75'"})}}
const mk=(id)=>()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#000';c.fillRect(0,0,W,H);paint(id,c,f)},[f])
 return <canvas ref={r} width={W} height={H}/>}
const TunnelFB=mk('TunnelFB'),PressFB=mk('PressFB'),BarFB=mk('BarFB')
registerRoot(()=><>
 <Composition id="TunnelFB" component={TunnelFB} durationInFrames={5} fps={30} width={W} height={H}/>
 <Composition id="PressFB" component={PressFB} durationInFrames={5} fps={30} width={W} height={H}/>
 <Composition id="BarFB" component={BarFB} durationInFrames={5} fps={30} width={W} height={H}/>
</>)
