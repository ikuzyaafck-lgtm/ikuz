// probe: outfits as part of the models (Bruno kit, players, Felix kit, Wurst kit)
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {bruno,wurst} from '../core/actors'
import {felix} from '../core/friends'
import {shadow} from '../core/style'
import {brunoKit,kitMan,KIT_HOME,KIT_AWAY,KIT_KEEPER} from './fit'
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null);useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;c.fillStyle='#5bb35b';c.fillRect(0,0,1920,1080)
 const t=f*.37
 if(f===0){[['idle','smile'],['run','panic'],['walk','scared'],['panic','laugh'],['point','proud']].forEach(([p,fc],i)=>{shadow(c,200+i*380,520,60);brunoKit(c,200+i*380,520,480,t+i,{pose:p,face:fc})})
  c.save();c.translate(400,980);c.rotate(-1.5);brunoKit(c,0,0,420,t,{pose:'idle',face:'ouch'});c.restore()
  bruno(c,1000,1060,420,t,{pose:'idle',face:'smile'})
  c.save();c.translate(1500,900);c.rotate(.6);brunoKit(c,0,0,420,t,{pose:'run',face:'aah'});c.restore()}
 if(f===1){const P=[['astro',KIT_HOME,'7'],['drafter2',KIT_HOME,'4'],['newsboy',KIT_AWAY,'10'],['operator',KIT_AWAY,'3'],['kid',KIT_HOME,'11']] as any
  P.forEach(([k,K,n],i)=>{shadow(c,180+i*300,520,60);kitMan(c,k,180+i*300,520,460,t+i,{pose:['idle','run','panic','walk','point'][i],face:'grin',num:n},K)})
  shadow(c,1700,520,60);kitMan(c,'drafter2',1700,520,460,t,{pose:'shrug',face:'annoyed'},KIT_KEEPER)
  shadow(c,250,1040,60);felix(c,250,1040,430,t,'smile','12');felix(c,600,1040,430,t,'talk','12');felix(c,950,1040,430,t,'idle')
  wurst(c,1350,1040,220,t,{pose:'idle',face:'happy',outfit:'kit'});wurst(c,1700,1040,220,t,{pose:'run',face:'happy',outfit:'kit',flip:true})}
 },[f]);return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="ProbeKit" component={V} durationInFrames={2} fps={30} width={1920} height={1080}/>)
