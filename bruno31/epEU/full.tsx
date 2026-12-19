import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {SEGS,paintAt} from './scenes/index'
import {T} from './T'
const V=({t0}:{t0:number})=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#000';c.fillRect(0,0,1920,1080);paintAt(c,t0+f/30)},[f])
 return <canvas ref={r} width={1920} height={1080}/>}
registerRoot(()=><>
 <Composition id="LongEU" component={V} defaultProps={{t0:0}} durationInFrames={Math.ceil(T.end*30)} fps={30} width={1920} height={1080}/>
 {SEGS.map(s=><Composition key={s.id} id={'Seg'+s.id} component={V} defaultProps={{t0:s.t0}} durationInFrames={Math.max(1,Math.ceil((s.t1-s.t0)*30))} fps={30} width={1920} height={1080}/>)}
</>)
