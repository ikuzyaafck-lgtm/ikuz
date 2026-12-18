// segment registry (order = video order). Segment X runs from start(X) to start(next).
// start(X) = T.s(first line of X) - LEAD (the wordless establishing beat lives in the 2.6 s scene gap); A starts at 0.
import {T} from '../T'
import * as A from './A_intro'
import * as B from './B_room'
import * as C from './C_bath'
import * as D from './D_hallvcr'
import * as E from './E_kitchen'
import * as F from './F_hallphone'
import * as G from './G_living'
import * as H from './H_kiosk'
import * as I from './I_bakery'
import * as J from './J_street'
import * as K from './K_busstop'
import * as L from './L_bus'
import * as M from './M_cdshop'
import * as N from './N_imbiss'
import * as O from './O_videothek'
import * as P from './P_drogerie'
import * as Q from './Q_schoolyard'
import * as R from './R_study'
import * as S from './S_fountain'
import * as U from './U_station'
import * as V from './V_yard'
import SEG from '../segments.json'
const MODS:any={A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,U,V}
export const LEAD=2.2
export const SEGS=(SEG as any[]).map((s,i)=>({...s,mod:MODS[s.id]})).filter(s=>s.lines.some(T.has)).map((s,i,arr)=>s)
SEGS.forEach((s,i)=>{if(i===0){s.t0=0;return}const p=SEGS[i-1],pe=T.e([...p.lines].reverse().find(T.has)),st=T.s(s.lines.find(T.has));s.t0=st-Math.min(LEAD,Math.max(0,st-pe-.35))});SEGS.forEach((s,i)=>{s.t1=i+1<SEGS.length?SEGS[i+1].t0:T.end})
export function paintAt(c,t){const s=SEGS.find(s=>t>=s.t0&&t<s.t1)||SEGS[SEGS.length-1];c.save();s.mod.draw(c,t,s);c.restore()}
