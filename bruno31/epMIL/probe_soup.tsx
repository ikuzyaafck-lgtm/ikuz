// Location probe for soupMIL / soupKitchenMIL / fleaMIL
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {bruno} from '../core/actors'
import {felix,extra} from '../core/friends'
import {shadow} from '../core/style'
import {view2} from './kit'
import {lookBg,lookChars} from './look'
import {SEATS,ROWS,soupFront,counterFront,potSteam,FELIX,stoveFront,flames,COOK} from './loc/soupMIL'
const SHOTS:any[]=[['soupMIL',.8,1300,780,0,'inside'],['soupMIL',1,1300,850,0,'evening'],['soupMIL',1.35,760,1020,0,'inside'],['soupMIL',1.7,2150,950,0,'inside'],
 ['soupKitchenMIL',.8,1300,780,0,'inside'],['soupKitchenMIL',1.2,1300,950,0,'night'],['soupKitchenMIL',1.7,1250,950,0,'inside'],['soupMIL',1,1300,850,700,'test']]
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;const [k,Z,fx,fy,bx,L]=SHOTS[f];const v=view2(c,k,Z,fx,fy);lookBg(c,L)
  if(k==='soupMIL'){let n=0
   v.far(()=>{for(let i=0;i<3;i++){SEATS[i].forEach(([x,y,h],m)=>{if((m+i)%3!==1){if(i===1&&m===2)bruno(c,x,y,h,.3,{face:'smile'});else extra(c,x,y,h,.2+m,n++)}});soupFront(c,i)}})
   v.mid(()=>{for(let i=3;i<5;i++){SEATS[i].forEach(([x,y,h],m)=>{if(i===4&&m===1)bruno(c,x,y,h,.3,{face:'smile'});else if(m%2===0)extra(c,x,y,h,.4+m,n++)});soupFront(c,i)}
    felix(c,FELIX[0],FELIX[1],FELIX[2],.3);counterFront(c);potSteam(c,1.2)})}
  if(k==='soupKitchenMIL')v.mid(()=>{felix(c,COOK[0],COOK[1],COOK[2],.3);stoveFront(c,.5)})
  if(bx)v.mid(()=>{shadow(c,bx,1430,150);bruno(c,bx,1430,640,.3,{face:'smile'})});v.front();lookChars(c,L)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="Loc" component={V} durationInFrames={SHOTS.length} fps={30} width={1920} height={1080}/>)
