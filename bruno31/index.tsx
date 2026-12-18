import React,{useLayoutEffect,useRef} from 'react'
import {Composition,registerRoot,useCurrentFrame,useVideoConfig} from 'remotion'
import {paint,frames} from './episode'
function Video(){
 const ref=useRef<HTMLCanvasElement>(null), frame=useCurrentFrame(),{width,height}=useVideoConfig()
 useLayoutEffect(()=>{paint(ref.current!.getContext('2d',{alpha:false,willReadFrequently:true})!,frame/30,width>height)},[frame])
 return <canvas ref={ref} width={width} height={height}/>
}
registerRoot(()=> <>{['Short','Long'].map((id,i)=><Composition key={id} id={id} width={i?1920:1080} height={i?1080:1920} durationInFrames={frames} fps={30} component={Video}/>)}</>)
