// Final-timeline VO timing (seconds, after the 1 s music pauses behind the 3 questions). Source: audio/vo_final.json (whisper words; Ben + Lena spliced).
import VO from './audio/vo_v1.json'   // V2: scenes keep the V1 timeline; full.tsx maps V2 time → V1 time (warp.json)
const W:any[]=(VO as any).segs.flatMap((s:any)=>s.w)
const norm=(s:string)=>s.toLowerCase().replace(/[^a-zäöüß0-9]/g,'')
export const T={
 end:(VO as any).end as number,
 questions:(VO as any).questions as number[],
 // start time of the n-th occurrence (1-based) of a word at/after `after` seconds; throws if missing (so typos show up at render)
 w(word:string,after=0,n=1){const k=norm(word);let i=0;for(const w of W)if(w[0]>=after-1e-6&&norm(w[2])===k&&++i===n)return w[0] as number;throw new Error('T.w: no word '+word+' after '+after)},
 we(word:string,after=0,n=1){const k=norm(word);let i=0;for(const w of W)if(w[0]>=after-1e-6&&norm(w[2])===k&&++i===n)return w[1] as number;throw new Error('T.we: no word '+word+' after '+after)},
 segs:(VO as any).segs as any[],
}
