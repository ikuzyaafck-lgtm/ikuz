import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {person,THOMAS,LENA} from './chars'
const sheet=(title,keys,src,face)=>()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d')!;const g=c.createLinearGradient(0,0,0,1080);g.addColorStop(0,'#f3e6d2');g.addColorStop(1,'#d9c2a3');c.fillStyle=g;c.fillRect(0,0,1920,1080)
  c.fillStyle='#2a1e18';c.font='900 54px sans-serif';c.textAlign='center';c.fillText(title,960,80)
  const n=keys.length,step=1920/n
  keys.forEach((k,i)=>{const x=step*(i+.5),y=930;c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(x,y,90,16,0,0,7);c.fill()
   person(c,x,y,700,1,{face},src[k]);c.fillStyle='#2a1e18';c.font='bold 32px sans-serif';c.fillText(src[k].label,x,1005)})},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
const T=sheet('THOMAS · 5 Stile (vorher)',['strick','leder','hoodie','karo','parka'],THOMAS,'worried')
const E=sheet('THOMAS · Entwicklung',['karo','s2','s3'],{...THOMAS,karo:{...THOMAS.karo,label:'Teil 1 · vorher, Stoppeln'}},'neutral')
const L=sheet('LENA · Varianten',['a','b','c','d','chef','dress'],LENA,'neutral')
registerRoot(()=><>
<Composition id="T" component={T} durationInFrames={1} fps={30} width={1920} height={1080}/>
<Composition id="E" component={E} durationInFrames={1} fps={30} width={1920} height={1080}/>
<Composition id="L" component={L} durationInFrames={1} fps={30} width={1920} height={1080}/>
</>)
