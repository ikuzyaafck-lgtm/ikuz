// segment registry (order = video order). Segment X runs from start(X) to start(next).
// start(X) = T.s(first line of X) - LEAD (wordless establishing beat lives in the scene gap); A starts at 0.
import {T} from '../T'
import * as M_A from './A_hook'
import * as M_B from './B_wake'
import * as M_C from './C_kitchen'
import * as M_D from './D_cafe'
import * as M_E from './E_bus'
import * as M_F from './F_kiosk'
import * as M_G from './G_scooter'
import * as M_H from './H_night1'
import * as M_I from './I_courier'
import * as M_J from './J_platform'
import * as M_K from './K_train'
import * as M_L from './L_run'
import * as M_M from './M_elektro'
import * as M_N from './N_tvfelix'
import * as M_O from './O_plan'
import * as M_P from './P_night2'
import * as M_Q from './Q_day3'
import * as M_R from './R_bank'
import * as M_S from './S_grab'
import * as M_T from './T_chase'
import * as M_U from './U_tanke'
import * as M_V from './V_end'
import SEG from '../segments.json'
const MODS:any={A:M_A,B:M_B,C:M_C,D:M_D,E:M_E,F:M_F,G:M_G,H:M_H,I:M_I,J:M_J,K:M_K,L:M_L,M:M_M,N:M_N,O:M_O,P:M_P,Q:M_Q,R:M_R,S:M_S,T:M_T,U:M_U,V:M_V}
export const LEAD=2.2
export const SEGS=(SEG as any[]).map((s)=>({...s,mod:MODS[s.id]})).filter(s=>s.lines.some(T.has))
SEGS.forEach((s,i)=>{if(i===0){s.t0=0;return}const p=SEGS[i-1],pe=T.e([...p.lines].reverse().find(T.has)),st=T.s(s.lines.find(T.has));s.t0=st-Math.min(LEAD,Math.max(0,st-pe-.35))});SEGS.forEach((s,i)=>{s.t1=i+1<SEGS.length?SEGS[i+1].t0:T.end})
export function paintAt(c,t){const s=SEGS.find(s=>t>=s.t0&&t<s.t1)||SEGS[SEGS.length-1];c.save();s.mod.draw(c,t,s);c.restore()}
