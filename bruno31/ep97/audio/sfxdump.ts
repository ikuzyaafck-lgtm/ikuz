// dumps all segment sfx cues + segment bounds to JSON (run via esbuild bundle in node)
import {SEGS} from '../scenes/index'
const out={segs:SEGS.map(s=>({id:s.id,name:s.name,t0:s.t0,t1:s.t1})),cues:[] as any[]}
for(const s of SEGS){try{for(const q of (s.mod.sfx?s.mod.sfx():[]))out.cues.push([...q.slice(0,4),s.id])}catch(e){out.cues.push(['ERR',String(e),s.id])}}
console.log(JSON.stringify(out))
