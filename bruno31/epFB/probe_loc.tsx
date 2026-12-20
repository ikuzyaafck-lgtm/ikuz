import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {shadow} from '../core/style'
import {view2} from '../epMIL/kit'
import {lookBg,lookChars} from '../epMIL/look'
import {brunoKit,kitMan,KIT_HOME,KIT_COACH,ball} from './fit'
import * as SN from './loc/stadiumNightFB'
import * as FS from './loc/finalStadiumFB'
import * as TR from './loc/trainingFB'
import * as LK from './loc/lockerFB'
const W=1920,H=1080
function paint(c,f){
 const t=f/30
 if(f===0){const v=view2(c,'stadiumNightFB',.8,1300,860);v.mid(()=>{SN.goalFB(c,0);const s=SN.fbS(1037);shadow(c,1300,1037,150*s);brunoKit(c,1380,1037,640*s,t,{pose:'phone',face:'neutral'})});v.front();SN.floodPass(c,v,1,t)}
 if(f===1){const v=view2(c,'stadiumNightFB',1,1300,380);v.front();SN.floodPass(c,v,.2,t)}
 if(f===2){const v=view2(c,'finalStadiumFB',.85,1300,800);v.far(()=>FS.scoreboardFB(c,0,4,60));v.mid(()=>SN.goalFB(c,.8));v.front();SN.floodPass(c,v,1,t)}
 if(f===3){const v=view2(c,'trainingFB',.85,1300,900);lookBg(c,'fresh');v.mid(()=>{const s=TR.trainS(1250);brunoKit(c,1250,1250,640*s,t,{pose:'run',face:'grin'});ball(c,1400,1240,30*s*2,0);kitMan(c,'officer',1880,1000,640*TR.trainS(1000),t,{pose:'point',face:'talk',flip:true},KIT_COACH)});v.front();lookChars(c,'fresh')}
 if(f===4){const v=view2(c,'lockerFB',.85,1300,900);v.mid(()=>{c.save();LK.sitClip(c);brunoKit(c,500,LK.SIT.y,LK.SIT.h,t,{face:'worried'});c.restore();LK.benchFront(c,380,640)
  ;['astro','astro2','drafter2','kid','newsboy'].forEach((k,i)=>{const y=1250+(i%2)*80;kitMan(c,k,900+i*230,y,640*LK.lockS(y),t+i,{pose:'panic',face:'laugh'},KIT_HOME)})});v.front()}
 if(f===5){const v=view2(c,'stadiumDayFB',.8,1300,800);lookBg(c,'test');v.mid(()=>SN.goalFB(c,0));v.front()}
 if(f===6){const v=view2(c,'lockerFB',2,500,950);v.mid(()=>{c.save();LK.sitClip(c);brunoKit(c,500,LK.SIT.y,LK.SIT.h,t,{face:'worried'});c.restore();LK.benchFront(c,380,640)});v.front()}
}
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#000';c.fillRect(0,0,W,H);paint(c,f)},[f])
 return <canvas ref={r} width={W} height={H}/>}
registerRoot(()=><Composition id="ProbeLoc" component={V} durationInFrames={10} fps={30} width={W} height={H}/>)
