// Nachbar Teil 2 «Jeden Tag 100 Euro» — 15-s LOOK teaser (no sound). Shots: epNB/t2/shots_n2.ts, props/HUD: props_n2.ts,
// locations: epNB/loc/{cityRainNB,bathNB,depotNB,neighbourFlatNB,doorNB}.ts. Composition "TeaserN2", 450 frames, 1920×1080, 30 fps.
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {clamp} from '../../epMIL/kit'
import {flash} from '../../epMIL/hud'
import {SHOTS,DUR} from './shots_n2'
import {hudN2,fat} from './props_n2'
const W=1920,H=1080
export function paint(c,t){
 let i=0;SHOTS.forEach((s,j)=>{if(t>=s.t0)i=j});const S=SHOTS[i],u=Math.min(1,(t-S.t0)/(S.t1-S.t0))
 c.save();S.draw(c,t,u,S);c.restore()
 // soft white blink on every cut
 SHOTS.forEach((s,j)=>{if(j&&t>=s.t0&&t<s.t0+.1){c.save();c.globalAlpha=.3*(1-(t-s.t0)/.1);c.fillStyle='#fff';c.fillRect(0,0,W,H);c.restore()}})
 // hard white flash out of the hook → "WAS BISHER GESCHAH" + sparkle flash on the shave cut
 flash(c,(t-1.8)/.55);flash(c,(t-2.96)/.3)
 if(t>1.9&&t<3.0){const a=clamp((t-1.9)/.15)*(1-clamp((t-2.75)/.25));fat(c,'WAS BISHER GESCHAH',1180,76,44,'#ffffff',a)}
 // HUD always on
 const h=S.hud(t,u);hudN2(c,t,h.tr,h.mo,{tPop:h.tPop,mPop:h.mPop,tRed:h.tRed})
 // fade to black
 if(t>DUR-.55){c.save();c.globalAlpha=clamp((t-(DUR-.55))/.5);c.fillStyle='#000';c.fillRect(0,0,W,H);c.restore()}
}
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#000';c.fillRect(0,0,W,H);paint(c,f/30)},[f])
 return <canvas ref={r} width={W} height={H}/>}
registerRoot(()=><Composition id="TeaserN2" component={V} durationInFrames={450} fps={30} width={W} height={H}/>)
