import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {view2} from '../../epMIL/kit'
import {lookBg,lookChars} from '../../epMIL/look'
import * as KI from '../loc/flatNB_kitchen'
import * as ST from '../loc/stairsNB'
import * as BR from '../loc/bedroomNB'
const SH:any[]=[[KI.kitchenKind('messy','night'),.78,1300,760],[ST.stairsKind('night'),.78,1300,760],[BR.bedroomKind('night'),.78,1300,760]]
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;const [k,Z,x,y]=SH[f];const v=view2(c,k,Z,x,y);lookBg(c,'inside');v.front();lookChars(c,'inside')
  c.strokeStyle='#f0f';c.lineWidth=2;c.font='22px sans-serif';c.fillStyle='#f0f';v.mid(()=>{for(let X=0;X<=2600;X+=200){c.beginPath();c.moveTo(X,0);c.lineTo(X,1500);c.stroke();c.fillText(''+X,X+4,40)}for(let Y=0;Y<=1500;Y+=200){c.beginPath();c.moveTo(0,Y);c.lineTo(2600,Y);c.stroke();c.fillText(''+Y,4,Y-4)}})},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="ProbeP2" component={V} durationInFrames={3} fps={30} width={1920} height={1080}/>)
