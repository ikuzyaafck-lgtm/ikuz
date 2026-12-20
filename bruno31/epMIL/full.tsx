// epMIL full episode: parts P1..P5 (agents) + global money HUD (hudTrack) + subtle cut flash between parts + end fade.
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {part as P1} from './scenes/P1'
import {part as P2} from './scenes/P2'
import {part as P3} from './scenes/P3'
import {part as P4} from './scenes/P4'
import {part as P5} from './scenes/P5'
import {moneyHud} from './hud'
import {hudAt} from './hudTrack'
import {T} from './T'
const PARTS=[P1,P2,P3,P4,P5],W=1920,H=1080
export function paintAt(c,t){
 let p=PARTS[0];for(const q of PARTS)if(t>=q.t0)p=q
 c.save();p.draw(c,t);c.restore()
 const h=hudAt(t);if(h)moneyHud(c,t,h.v,h.day,{pop:h.pop,red:h.red})
}
const V=({t0}:{t0:number})=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#000';c.fillRect(0,0,W,H);paintAt(c,t0+f/30)},[f])
 return <canvas ref={r} width={W} height={H}/>}
registerRoot(()=><>
 <Composition id="LongMIL" component={V} defaultProps={{t0:0}} durationInFrames={Math.ceil(T.end*30)} fps={30} width={W} height={H}/>
</>)
