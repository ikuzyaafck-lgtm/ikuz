// 90s teaser world (lead plumbing). Agent A: s90/home.tsx (sets "room", "kitchen"); agent B: s90/town.tsx (sets "town", "bus").
import * as THREE from "three";
import React from "react";
import { HomeSets, HAZE as HA, FOG as FA } from "../s90/home";
import { TownSets, HAZE as HB, FOG as FB } from "../s90/town";
export const SET_HAZE: Record<string, number> = { ...HA, ...HB };
export const SET_FOG: Record<string, THREE.Fog | null> = { ...FA, ...FB };
export const World: React.FC<{ t: number }> = ({ t }) => (<><HomeSets t={t} /><TownSets t={t} /></>);
