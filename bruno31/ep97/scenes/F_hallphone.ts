// Segment F (hallphone): lines phone, oma, q1 — STUB, to be built (owner: agent 1)
import {T} from '../T'
import {text} from '../../core/style'
export const lines=["phone", "oma", "q1"]
export function draw(c,t,S){ c.fillStyle='#2b1e3a';c.fillRect(0,0,1920,1080);text(c,'F · hallphone',960,480,90,'#fff',14);text(c,lines.join(' · '),960,600,48,'#fff',8) }
export const sfx=():any[]=>[]
