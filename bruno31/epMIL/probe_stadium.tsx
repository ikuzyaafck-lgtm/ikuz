// Location probe for stadiumMIL + festMIL. SHOTS: [kind, Z, fx, fy, brunoX?, look?, brunoY?, brunoScale?]
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {bruno} from '../core/actors'
import {shadow} from '../core/style'
import {view2} from './kit'
import {lookBg,lookChars} from './look'
import {CART,QUEUE,stadiumS} from './loc/stadiumMIL'
import {TENTS,BOOTH,festS,tent,stall} from './loc/festMIL'
const SHOTS:any[]=[
 ['stadiumMIL',.8,1300,760,CART.x,'test',CART.y,CART.s],
 ['stadiumMIL',1,1400,820,CART.x,'gold',CART.y,CART.s],
 ['stadiumMIL',1.7,CART.x,960,CART.x,'test',CART.y,CART.s],
 ['festMIL',.8,1300,760,BOOTH.x,'test',BOOTH.y,BOOTH.s],
 ['festMIL',1,1300,820,BOOTH.x,'gold',BOOTH.y,BOOTH.s],
 ['festMIL',1.7,BOOTH.x,BOOTH.y-200,BOOTH.x,'evening',BOOTH.y,BOOTH.s],
 ['festMIL',.8,1300,760,BOOTH.x,'night',BOOTH.y,BOOTH.s],
 ['stadiumMIL',1.5,1300,1100,1300,'evening',1430,1],
]
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;c.fillStyle='#ff00ff';c.fillRect(0,0,1920,1080)
  const [k,Z,fx,fy,bx,L,by=1430,bs=1]=SHOTS[f];const v=view2(c,k,Z,fx,fy);lookBg(c,L)
  v.mid(()=>{
   if(k==='stadiumMIL'){const pts=QUEUE.slice().sort((a,b)=>a[1]-b[1]);for(const [x,y] of pts){const s=stadiumS(y);c.fillStyle='#2a6ad8';c.strokeStyle='#211424';c.lineWidth=4;c.beginPath();c.roundRect(x-40*s,y-560*s,80*s,560*s,30*s);c.fill();c.stroke()}
    c.fillStyle='#ffcf3f';c.beginPath();c.rect(CART.x-280*CART.s,CART.y-300*CART.s,560*CART.s,300*CART.s);c.fill();c.stroke()}
   if(k==='festMIL'){const ts=TENTS.slice().sort((a,b)=>a.y-b.y);for(const t of ts){stall(c,t.x,t.y,t.w,t.h,t.col);tent(c,t.x,t.y,t.w,t.h,t.col,0)}}
   if(bx){shadow(c,bx,by,150*bs);bruno(c,bx,by,640*bs,.3,{face:'smile'})}});v.front();lookChars(c,L)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><Composition id="Loc" component={V} durationInFrames={SHOTS.length} fps={30} width={1920} height={1080}/>)
