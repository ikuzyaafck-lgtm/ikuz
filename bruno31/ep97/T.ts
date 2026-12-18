// timeline helper: all times are GLOBAL seconds of the long video (from ep97/timeline.json, built from the VO layout).
// Never hard-code global times in a scene: derive every beat from T.s / T.e / T.w so a re-layout only shifts things.
import TL from './timeline.json'
const L:any={};for(const l of (TL as any).lines)L[l.id]=l
const norm=(s)=>s.toLowerCase().replace(/[^a-zäöüß0-9]/g,'')
export const T={
 end:(TL as any).end as number,
 has:(id)=>!!L[id],
 s:(id)=>L[id].s as number,            // line start (first word)
 e:(id)=>L[id].e as number,            // line end (last word end)
 // time of the n-th (1-based) spoken word in line `id` that starts with `word` (case/punct-insensitive); falls back to line start
 w:(id,word,n=1)=>{const k=norm(word);let i=0;for(const x of L[id].words){if(norm(x.w).startsWith(k)&&++i===n)return x.s as number}return L[id].s as number},
 we:(id,word,n=1)=>{const k=norm(word);let i=0;for(const x of L[id].words){if(norm(x.w).startsWith(k)&&++i===n)return x.e as number}return L[id].e as number},
 words:(id)=>L[id].words as {w:string,s:number,e:number}[],
}
