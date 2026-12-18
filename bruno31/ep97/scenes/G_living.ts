// Segment G (living): lines teletext, dogshow, tvguide, pager — STUB, to be built (owner: agent 2)
import {T} from '../T'
import {text} from '../../core/style'
export const lines=["teletext", "dogshow", "tvguide", "pager"]
export function draw(c,t,S){ c.fillStyle='#2b1e3a';c.fillRect(0,0,1920,1080);text(c,'G · living',960,480,90,'#fff',14);text(c,lines.join(' · '),960,600,48,'#fff',8) }
export const sfx=():any[]=>[]
