// 1997 long world (lead plumbing): one module per agent in src/s97/.
import * as THREE from "three";
import React from "react";
import * as A from "../s97/home"; import * as B from "../s97/home2"; import * as C from "../s97/shops";
import * as D from "../s97/town"; import * as E from "../s97/town2"; import * as F from "../s97/yard";
const M = [A, B, C, D, E, F] as any[];
export const SET_HAZE: Record<string, number> = Object.assign({}, ...M.map((m) => m.HAZE));
export const SET_FOG: Record<string, THREE.Fog | null> = Object.assign({}, ...M.map((m) => m.FOG));
export const World: React.FC<{ t: number }> = ({ t }) => (<><A.HomeSets t={t} /><B.Home2Sets t={t} /><C.ShopsSets t={t} /><D.TownSets t={t} /><E.Town2Sets t={t} /><F.YardSets t={t} /></>);
