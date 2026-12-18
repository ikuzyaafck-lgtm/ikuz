import React,{useLayoutEffect,useRef} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {world} from '../core/style'
const K=['road','night','park','bed','hall','street','square','cafe']
function V(){const ref=useRef<HTMLCanvasElement>(null),f=useCurrentFrame()
 useLayoutEffect(()=>{const c=ref.current!.getContext('2d')!;c.fillStyle='#000';c.fillRect(0,0,1920,1080);const front=world(c,K[f],true,.5,1,2);front()},[f])
 return <canvas ref={ref} width={1920} height={1080}/>}
registerRoot(()=><Composition id="BG" width={1920} height={1080} fps={30} durationInFrames={K.length} component={V}/>)
