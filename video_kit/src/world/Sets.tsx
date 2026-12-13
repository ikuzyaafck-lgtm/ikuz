// KIT showreel world (lead-owned plumbing). Each part lives in its own file, owned by one agent:
//   world/gallery_bruno.tsx   — Bruno animation library demo   (set "bruno")
//   characters/wurst/gallery.tsx — Wurst the dachshund demo     (set "wurst")
//   kit/street.tsx            — German street kit + CC0 assets  (set "street")
// world/jump_reference.tsx is the old jump-video world, kept ONLY as a code reference (not imported).
import * as THREE from "three";
import React from "react";
import { BrunoGallery, HAZE as HB, FOG as FB } from "./gallery_bruno";
import { WurstGallery, HAZE as HW, FOG as FW } from "../characters/wurst/gallery";
import { StreetSet, HAZE as HS, FOG as FS } from "../kit/street";
export const SET_HAZE: Record<string, number> = { bruno: HB, wurst: HW, street: HS };
export const SET_FOG: Record<string, THREE.Fog | null> = { bruno: FB, wurst: FW, street: FS };
export const World: React.FC<{ t: number }> = ({ t }) => (<><BrunoGallery t={t} /><WurstGallery t={t} /><StreetSet t={t} /></>);
