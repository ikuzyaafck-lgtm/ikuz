// Time-of-day looks for the whole episode (approved 19.12): fresh (kühler Morgen) · test (wie im Test) · gold (goldener Mittag)
// · overcast (bewölkt, weich) · evening (Abend wie im Test) · night (Nacht: only lamps/phones light) · inside (shops: none).
// Usage in every shot:  view → lookBg(c,L) → characters (v.mid) → v.front() → lookChars(c,L) → light passes (lamps, phone glow) → UI/text.
// L is a look name or a transition {a,b,u} (u 0..1). Change looks only where story time passes (scene change / time-lapse), crossfade ≥1.5 s.
import {dayLook,tod,clamp} from './kit'
const D:any={fresh:2,test:0,gold:3,overcast:4}
const one=(c,n,k,part)=>{if(n in D){if(part==='chars')dayLook(c,D[n],1.5*k);return}
 if(n==='evening')tod(c,1,part==='bg'?k:.45*k);if(n==='night')tod(c,2,part==='bg'?k:.45*k)}
function apply(c,L,part){if(!L||L==='inside')return
 if(typeof L==='string')return one(c,L,1,part)
 const {a,b}=L,u=clamp(L.u)
 if((a==='evening'||a in D)&&b==='night'&&a==='evening'){tod(c,1+u,part==='bg'?1:.45);return}
 if(a in D&&(b==='evening'||b==='night')){one(c,a,1-u,part);tod(c,(b==='night'?2:1)*u,part==='bg'?1:.45);return}
 one(c,a,1-u,part);one(c,b,u,part)}
export const lookBg=(c,L)=>apply(c,L,'bg')
export const lookChars=(c,L)=>apply(c,L,'chars')
// night amount 0..1 of a look (use it to fade lamps / lit windows in): evening 0.35, night 1
export function nightAmt(L){const f=(n)=>n==='night'?1:n==='evening'?.35:0;if(!L)return 0;if(typeof L==='string')return f(L);return f(L.a)*(1-clamp(L.u))+f(L.b)*clamp(L.u)}
