import React,{useLayoutEffect,useRef} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {draw} from './S'
import {subtitle} from './core/style'
import captions from './caps.json'
const n=1840,a=55.81,b=56.14
function Video(){
 const ref=useRef<HTMLCanvasElement>(null), frame=useCurrentFrame()
 useLayoutEffect(()=>{
 const c=ref.current!.getContext('2d',{alpha:false,willReadFrequently:true})!
 let t=frame/30,v=t<a?t:t>b+1.15?t-1.15:a+(t-a)*(b-a)/(b-a+1.15)
 c.save();draw(c,v);c.restore()
 subtitle(c,t,captions.S,v>=a-.1||v>=45.55&&v<48.73?1220:1430)
 if(frame>=n-15){c.fillStyle='rgba(0,0,0,'+((frame-n+15)/14)**1.5+')';c.fillRect(0,0,1080,1920)}
 },[frame])
 return <canvas ref={ref} width={1080} height={1920}/>
}
registerRoot(()=> <Composition id="Studio" width={1080} height={1920} durationInFrames={n} fps={30} component={Video}/>)
