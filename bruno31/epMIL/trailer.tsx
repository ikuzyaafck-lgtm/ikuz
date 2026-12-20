// epMIL — 15 s look trailer for Кузя: a new location / situation every ~2 s, the camera always moves, the money HUD is always on.
// Shots: office handshake → flash → bridge wake (close → wide) → Pfand → Flohmarkt → Suppenküche (wide → Felix) → Stadion queue
// → Stadtfest storm (money → 0) → bridge wide: taxi + Bruno in his suit, dust brushed off, Wurst runs in.
import React,{useRef,useLayoutEffect} from 'react'
import {Composition,registerRoot,useCurrentFrame} from 'remotion'
import {wurst} from '../core/actors'
import {felix,extra} from '../core/friends'
import {shadow} from '../core/style'
import {view2,light,smooth,clamp,mix,sin,cos,PI} from './kit'
import {lookBg,lookChars} from './look'
import {brunoFit} from './outfit'
import {moneyHud,flash} from './hud'
import {handsInsert,bottle,plus,lampProp,bowl,wurstCart,taxi,rain,lightning,dust,speed} from './props'
import {SHOTS,DUR} from './trailer_shots'
export {DUR}
const W=1920,H=1080
export function paint(c,t){
 let i=0;SHOTS.forEach((s,j)=>{if(t>=s.t0)i=j});const S=SHOTS[i],u=(t-S.t0)/(S.t1-S.t0)
 c.save();S.draw(c,t,u,S);c.restore()
 // HUD (money + day) always on
 const m=S.money(t,u);moneyHud(c,t,m.v,m.day,{pop:m.pop,red:m.red})
 // cut flashes (soft) + the hard white flash into the bridge
 SHOTS.forEach((s,j)=>{if(j&&t>=s.t0&&t<s.t0+.12){c.save();c.globalAlpha=.35*(1-(t-s.t0)/.12);c.fillStyle='#fff';c.fillRect(0,0,W,H);c.restore()}})
 flash(c,(t-1.86)/.5)
 // end fade
 if(t>DUR-.5){c.save();c.globalAlpha=clamp((t-(DUR-.5))/.5);c.fillStyle='#000';c.fillRect(0,0,W,H);c.restore()}
}
const V=()=>{const f=useCurrentFrame(),r=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{const c=r.current!.getContext('2d',{alpha:false})!;c.fillStyle='#000';c.fillRect(0,0,W,H);paint(c,f/30)},[f])
 return <canvas ref={r} width={W} height={H}/>}
export const _reg=()=>registerRoot(()=><Composition id="Trailer" component={V} durationInFrames={Math.ceil(DUR*30)} fps={30} width={W} height={H}/>)
