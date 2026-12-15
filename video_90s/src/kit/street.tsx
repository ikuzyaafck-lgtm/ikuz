// German street KIT — owned by the street agent ONLY.
// A reusable GERMAN OLD-TOWN STREET (Altstadt): Fachwerk houses mixed with plain colourful facades,
// cobbles, a Bäckerei with a Brezel sign, lanterns, bikes, a tram stop ("H"), a small station platform with a
// generic red regional train (no logos), muted flat extras and Bruno for scale.
//
// Building blocks (all exported, all deterministic, set-local coordinates, 1 unit ≈ 0.7 m: Bruno = 2.55):
//   <StreetSegment length width seed houses? z0 tram />  cobbled street + sidewalks + two rows of houses
//   <House w floors style wall timber roof seed shop? gable? />  one Fachwerk / plain house (front at z=0, faces +z)
//   <Bakery />, <ShopFront kind />                                ground-floor shops (also via House shop=…)
//   <Lantern />, <Bike />, <TramStop />, <Bench />                street furniture
//   <Platform length name />, <RegionalTrain cars x />           station platform + train (KitModel based)
//   <Departures lines />, <StationSign name />, <StationClock />   station props
//   <TownSky />, <SunLight />                                    daylight rig (sky gradient + clouds, key + hemi)
//   <Walkers />, <Standers />                                    muted crowd extras (world/crowd.tsx)
// Framing: everything is built ~3x wider than a 9:16 frame needs, so the same camera works in 16:9.
import * as THREE from "three";
import React, { useMemo } from "react";
import { setGroups, setOrigin } from "../shared/registry";
import { SHOTS, clamp, smooth, easeOut, rand, shotAt } from "../shared/timeline";
import { Character } from "../characters/Character";
import type { Expression } from "../characters/draw";
import { paint, plaster, wood, glass as glassMat } from "../materials";
import { GradientSky } from "../world/props";
import { Crowd, CrowdPoint, CrowdAnim } from "../world/crowd";
import { GeoBuilder, MAT, V3, board, cobbles, fitText, rng, roofTiles, shopSign, slabs } from "./build";
import { KitModel } from "./assets";
import { getInputProps } from "remotion";
const ART = !!(getInputProps() as any).art;
import { BanknotePile, MarketStall } from "./props_extra";

export const HAZE = 0.3;
export const FOG: THREE.Fog | null = new THREE.Fog("#dce6f0", 130, 480);

// ================================================================== merged-geometry renderer
const Merged: React.FC<{ build: (b: GeoBuilder) => void; deps: any[]; shadow?: boolean }> = ({ build, deps, shadow = true }) => {
  const parts = useMemo(() => { const b = new GeoBuilder(); build(b); return b.build(); }, deps);
  return <>{parts.map((x, i) => <mesh key={i} geometry={x.geo} material={x.mat} castShadow={shadow} receiveShadow />)}</>;
};

// ================================================================== HOUSE
export type ShopKind = "baeckerei" | "cafe" | "metzgerei" | "buecher" | "blumen" | "none";
export type HouseSpec = {
  /** facade width (units) */ w: number;
  /** floors above ground */ floors: number;
  style: "fachwerk" | "plain";
  wall?: string; timber?: string; roof?: string; trim?: string; shutters?: string;
  /** gable to the street (true) or eaves to the street (false) */ gable?: boolean;
  shop?: ShopKind;
  seed?: number;
  /** depth of the house body */ d?: number;
};
export const F0 = 4.4, FL = 3.7, JETTY = 0.32;

const SHOP_TEXT: Record<ShopKind, string> = { baeckerei: "Bäckerei", cafe: "Café am Markt", metzgerei: "Metzgerei", buecher: "Bücher", blumen: "Blumen", none: "" };

function window1(b: GeoBuilder, x: number, y: number, z: number, w: number, h: number, frame: THREE.Material, shut?: THREE.Material, box?: { pot: THREE.Material; fl: THREE.Material; leaf: THREE.Material }) {
  const ft = 0.16;
  b.box(MAT.glass(), [x, y + h / 2, z + 0.03], [w - 0.1, h - 0.1, 0.06]);
  b.box(frame, [x, y + h - ft / 2, z + 0.07], [w + 0.1, ft, 0.14]);
  b.box(frame, [x, y + ft / 2, z + 0.09], [w + 0.24, ft, 0.18]); // sill
  b.box(frame, [x - w / 2, y + h / 2, z + 0.07], [ft, h, 0.14]);
  b.box(frame, [x + w / 2, y + h / 2, z + 0.07], [ft, h, 0.14]);
  b.box(frame, [x, y + h / 2, z + 0.06], [0.08, h, 0.1]); // mullion
  b.box(frame, [x, y + h * 0.66, z + 0.06], [w, 0.08, 0.1]); // transom
  if (shut) for (const sd of [-1, 1]) b.box(shut, [x + sd * (w / 2 + 0.36), y + h / 2, z + 0.1], [0.62, h, 0.08]);
  if (box) {
    b.box(box.pot, [x, y - 0.13, z + 0.3], [w + 0.1, 0.26, 0.36]);
    const r = rng(Math.round((x * 13 + y * 7 + z * 3) * 10) + 5);
    for (let i = 0; i < 11; i++) {
      const px = x - w / 2 + 0.12 + (i / 10) * (w - 0.24);
      b.geo(i % 3 ? box.fl : box.leaf, new THREE.IcosahedronGeometry(0.12 + r() * 0.05, 1), [px, y + 0.06 + r() * 0.12, z + 0.3 + (r() - 0.5) * 0.14]);
    }
  }
}
/** a diagonal beam from (x1,y1) to (x2,y2) on the facade plane z */
function beam(b: GeoBuilder, m: THREE.Material, x1: number, y1: number, x2: number, y2: number, z: number, t = 0.24) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
  b.box(m, [(x1 + x2) / 2, (y1 + y2) / 2, z], [L, t, 0.16], [0, 0, Math.atan2(dy, dx)]);
}

/** builds one house into b (local frame: facade at z=0 facing +z, x centred, ground at y=0) */
export function buildHouse(b: GeoBuilder, h: HouseSpec) {
  const r = rng((h.seed ?? 1) * 97 + 3);
  const w = h.w, d = h.d ?? 11, fw = h.style === "fachwerk";
  const wall = fw ? plaster(h.wall ?? "#ece2c8") : plaster(h.wall ?? "#d8b48a");
  const timber = paint(h.timber ?? "#4e3428", { pattern: "wood", rough: 0.85 });
  const roofM = roofTiles(h.roof ?? "#9a4a34");
  const frame = MAT.frame();
  const shut = h.shutters ? paint(h.shutters, { rough: 0.8 }) : undefined;
  const FLC = ["#e0303a", "#f0c020", "#e85aa0", "#ff7a2a"];
  const fbox = ART ? { pot: paint("#a8502e", { raw: true }), fl: paint(FLC[Math.floor(r() * 4)], { raw: true }), leaf: paint("#3f8a36", { raw: true }) }
    : { pot: wood("#6a4a30"), fl: paint(r() > 0.5 ? "#c86a7a" : "#b86aa0"), leaf: paint("#4f7a46") };
  const SHC = ["#2f6a4a", "#3a5a9a", "#9a3a2e", "#2e7a7a"];
  const shutA = ART ? paint(h.shutters ? SHC[(h.seed ?? 1) % 4] : SHC[((h.seed ?? 1) + 1) % 4], { raw: true, rough: 0.7 }) : undefined;
  const pFB = ART ? [0.95, 0.6, 0.4] : [0.7, 0, 0], pFBp = ART ? [0.85, 0.55, 0.3] : [0.4, 0, 0];
  const gable = h.gable ?? fw;
  const nWin = Math.max(2, Math.round((w - 1.2) / 3.1));
  const winW = 1.5, winH = 2.0;
  const xs = Array.from({ length: nWin }, (_, i) => -w / 2 + (w / nWin) * (i + 0.5));
  // ---- ground floor
  const base = fw ? MAT.stoneBase() : wall;
  if (h.shop === "baeckerei") { // recessed display window: the shop interior is visible through real glass
    const gw = w - 3.4, gl = -w / 2 + 0.6, gr = gl + gw, R = 2.4;
    b.box(base, [0, F0 / 2, -(d + R) / 2], [w, F0, d - R]);
    b.box(base, [0, (3.6 + F0) / 2, -R / 2], [w, F0 - 3.6, R]);
    b.box(base, [(-w / 2 + gl) / 2, 1.8, -R / 2], [gl + w / 2, 3.6, R]);
    b.box(base, [(gr + w / 2) / 2, 1.8, -R / 2], [w / 2 - gr, 3.6, R]);
    b.box(base, [(gl + gr) / 2, 0.35, -R / 2], [gw, 0.7, R]);
  } else b.box(base, [0, F0 / 2, -d / 2], [w, F0, d]);
  b.box(MAT.curb(), [0, 0.25, 0.04], [w, 0.5, 0.1]); // plinth
  if (h.shop && h.shop !== "none") buildShop(b, h.shop, w, r);
  else {
    const dx = xs[r() < 0.5 ? 0 : nWin - 1];
    // door with stone frame + 2 steps
    b.box(MAT.door(), [dx, 1.6, 0.05], [1.5, 3.2, 0.1]);
    b.box(MAT.sandstone(), [dx, 3.35, 0.1], [1.9, 0.3, 0.2]); b.box(MAT.sandstone(), [dx - 0.85, 1.6, 0.1], [0.2, 3.2, 0.2]); b.box(MAT.sandstone(), [dx + 0.85, 1.6, 0.1], [0.2, 3.2, 0.2]);
    b.box(MAT.sandstone(), [dx, 0.12, 0.45], [2.0, 0.24, 0.8]);
    b.box(paint("#c8b070", { metal: 0.5, rough: 0.5 }), [dx + 0.5, 1.6, 0.13], [0.08, 0.3, 0.06]);
    for (const x of xs) if (Math.abs(x - dx) > 1) window1(b, x, 1.3, 0, winW, winH, frame, shut);
  }
  if (fw) b.box(timber, [0, F0 - 0.15, 0.06], [w, 0.3, 0.2]); // sill beam on the stone base
  else b.box(MAT.sandstone(), [0, F0, 0.08], [w, 0.22, 0.16]); // cornice band
  // ---- upper floors
  let y0 = F0, zf = 0;
  for (let k = 0; k < h.floors; k++) {
    if (fw) zf += JETTY;
    b.box(wall, [0, y0 + FL / 2, zf - d / 2], [w, FL, d]);
    if (fw) {
      const z = zf + 0.04;
      b.box(timber, [0, y0 + 0.15, z], [w, 0.3, 0.2]);           // sill
      b.box(timber, [0, y0 + FL - 0.14, z], [w, 0.28, 0.2]);     // head
      b.box(timber, [-w / 2 + 0.14, y0 + FL / 2, z], [0.28, FL, 0.2]);
      b.box(timber, [w / 2 - 0.14, y0 + FL / 2, z], [0.28, FL, 0.2]);
      // jetty: joist ends under the overhang
      for (let jx = -w / 2 + 0.4; jx < w / 2 - 0.2; jx += 0.9) b.box(timber, [jx, y0 - 0.12, zf - JETTY / 2], [0.18, 0.2, JETTY + 0.1]);
      for (const x of xs) {
        const wy = y0 + 0.95;
        for (const sd of [-1, 1]) b.box(timber, [x + sd * (winW / 2 + 0.2), y0 + FL / 2, z], [0.24, FL - 0.4, 0.18]);
        b.box(timber, [x, wy - 0.1, z], [winW + 0.6, 0.2, 0.18]); // parapet rail
        // St. Andrew's cross under the window
        beam(b, timber, x - winW / 2, y0 + 0.3, x + winW / 2, wy - 0.2, z, 0.18); beam(b, timber, x - winW / 2, wy - 0.2, x + winW / 2, y0 + 0.3, z, 0.18);
        window1(b, x, wy, zf, winW, winH, frame, undefined, r() < (pFB[k] ?? 0) ? fbox : undefined);
      }
      // outer bays: foot braces ("Mann" figure)
      beam(b, timber, -w / 2 + 0.2, y0 + 0.3, xs[0] - winW / 2 - 0.3, y0 + FL - 0.3, z, 0.22);
      beam(b, timber, w / 2 - 0.2, y0 + 0.3, xs[nWin - 1] + winW / 2 + 0.3, y0 + FL - 0.3, z, 0.22);
    } else {
      for (const x of xs) {
        const isBal = ART && k === 0 && nWin >= 3 && x === xs[Math.floor(nWin / 2)];
        window1(b, x, y0 + 0.9, zf, winW, isBal ? winH + 0.5 : winH, frame, shutA ?? shut, !isBal && r() < (pFBp[k] ?? 0) ? fbox : undefined);
        if (isBal) { // small balcony: slab, iron railing, flower pots
          const rail = paint("#2a2a2e", { raw: true, metal: 0.4, rough: 0.6 });
          b.box(MAT.sandstone(), [x, y0 + 0.4, 0.7], [winW + 1.6, 0.22, 1.4]);
          b.box(rail, [x, y0 + 1.5, 1.36], [winW + 1.6, 0.08, 0.08]);
          for (const sd of [-1, 1]) b.box(rail, [x + sd * (winW / 2 + 0.76), y0 + 1.5, 0.7], [0.08, 0.08, 1.4]);
          for (let i = 0; i <= 10; i++) b.box(rail, [x - winW / 2 - 0.76 + i * (winW + 1.52) / 10, y0 + 1.0, 1.36], [0.05, 1.0, 0.05]);
          for (const sd of [-1, 1]) { b.cyl(fbox.pot, [x + sd * 0.95, y0 + 0.75, 1.0], 0.26, 0.5, 0.2); b.geo(fbox.leaf, new THREE.IcosahedronGeometry(0.42, 1), [x + sd * 0.95, y0 + 1.2, 1.0]); for (let j = 0; j < 4; j++) b.geo(fbox.fl, new THREE.IcosahedronGeometry(0.13, 1), [x + sd * 0.95 + Math.cos(j * 1.7) * 0.3, y0 + 1.4 + (j % 2) * 0.1, 1.0 + Math.sin(j * 1.7) * 0.3]); }
        }
        b.box(MAT.sandstone(), [x, y0 + 0.9 + winH + 0.2, 0.06], [winW + 0.5, 0.26, 0.14]); // lintel
      }
      if (k < h.floors - 1) b.box(MAT.sandstone(), [0, y0 + FL, 0.05], [w, 0.14, 0.12]);
    }
    y0 += FL;
  }
  // ---- roof
  const yT = y0;
  if (gable) {
    const pitch = THREE.MathUtils.degToRad(56), rise = (w / 2) * Math.tan(pitch);
    const zg = fw ? zf + JETTY : zf; // gable floor jetties once more
    // attic (gable triangle extruded over the depth)
    b.shape(wall, [[-w / 2, yT], [w / 2, yT], [0, yT + rise]], d + zg, [0, 0, -d]);
    if (fw) {
      const z = zg + 0.04;
      b.box(timber, [0, yT + 0.15, z], [w, 0.3, 0.2]);
      b.box(timber, [0, yT + rise * 0.48, z], [w * 0.52, 0.26, 0.18]); // collar
      b.box(timber, [0, yT + rise / 2, z], [0.26, rise - 0.4, 0.18]);  // king post
      beam(b, timber, -w / 4, yT + 0.3, 0, yT + rise * 0.48, z, 0.2); beam(b, timber, w / 4, yT + 0.3, 0, yT + rise * 0.48, z, 0.2);
      for (const sd of [-1, 1]) beam(b, timber, sd * (w / 2 - 0.1), yT + 0.05, 0, yT + rise - 0.05, z + 0.02, 0.3); // barge
    }
    // small attic windows
    for (const sd of [-1, 1]) { const ax = sd * w * 0.17; if (w > 8) window1(b, ax, yT + rise * 0.14, zg, 1.0, 1.4, frame); }
    window1(b, 0, yT + rise * 0.56, zg, 0.9, 1.1, frame);
    // roof slabs: bottom face on the slope line from the eave (overhang ov) to the ridge
    const ov = 0.6, t = 0.34, L = (w / 2 + ov) / Math.cos(pitch), zc = (zg + 0.5 - d - 0.3) / 2, dz = zg + 0.8 + d;
    for (const sd of [-1, 1]) {
      const mx = sd * (w / 2 + ov) / 2, my = yT + (rise - ov * Math.tan(pitch)) / 2;
      b.box(roofM, [mx + sd * Math.sin(pitch) * t / 2, my + Math.cos(pitch) * t / 2, zc], [L + 0.12, t, dz], [0, 0, -sd * pitch]);
    }
    b.box(roofTiles("#6a3a2e"), [0, yT + rise + 0.2, zc], [0.55, 0.4, dz + 0.1]); // ridge
    if (r() < 0.6) b.box(MAT.stoneBase(), [w * 0.2, yT + rise * 0.75, -d * 0.6], [0.9, rise * 0.8, 0.9]); // chimney
  } else {
    // eaves to the street: ridge parallel to the facade, side gables, one dormer
    const pitch = THREE.MathUtils.degToRad(48), rise = (d / 2) * Math.tan(pitch);
    b.shape(wall, [[-zf, yT], [d, yT], [d / 2, yT + rise]], w, [-w / 2, 0, zf], [0, Math.PI / 2, 0]);
    b.box(MAT.sandstone(), [0, yT + 0.12, zf + 0.1], [w + 0.2, 0.3, 0.3]); // eaves cornice
    const ov = 0.7, t = 0.34, L = (d / 2 + ov) / Math.cos(pitch);
    for (const sd of [1, -1]) {
      const mz = zf - d / 2 + sd * (d / 2 + ov) / 2, my = yT + (rise - ov * Math.tan(pitch)) / 2;
      b.box(roofM, [0, my + Math.cos(pitch) * t / 2, mz + sd * Math.sin(pitch) * t / 2], [w + 0.8, t, L + 0.12], [sd * pitch, 0, 0]);
    }
    b.box(roofTiles("#6a3a2e"), [0, yT + rise + 0.2, zf - d / 2], [w + 0.9, 0.4, 0.55]);
    if (w > 7) { // dormer
      const dz = zf - d * 0.25, dy = yT + rise * 0.45;
      b.box(wall, [0, dy + 0.9, dz], [2.4, 1.9, 2.4]);
      window1(b, 0, dy + 0.2, dz + 1.2, 1.2, 1.4, frame);
      for (const sd of [-1, 1]) b.box(roofM, [sd * 0.75, dy + 2.25, dz], [1.9, 0.22, 2.9], [0, 0, -sd * 0.7]);
    }
    if (r() < 0.6) b.box(MAT.stoneBase(), [-w * 0.25, yT + rise * 0.8, zf - d * 0.6], [0.9, rise * 0.7, 0.9]);
  }
}

/** shop ground floor: big display windows, door, sign board, optional awning + hanging sign */
function buildShop(b: GeoBuilder, kind: ShopKind, w: number, r: () => number) {
  const frame = paint(kind === "baeckerei" ? "#5a3a2a" : "#3e4a4a", { rough: 0.7 });
  const gw = w - 3.4, gx = -w / 2 + 0.6 + gw / 2;
  // display window (dark glass; the bakery gets a see-through pane + interior)
  if (kind !== "baeckerei") b.box(MAT.glassShop(), [gx, 2.1, 0.04], [gw, 2.6, 0.08]);
  b.box(frame, [gx, 3.5, 0.1], [gw + 0.3, 0.22, 0.2]); b.box(frame, [gx, 0.7, 0.14], [gw + 0.4, 0.2, 0.28]);
  for (let i = 0; i <= 3; i++) b.box(frame, [gx - gw / 2 + (gw / 3) * i, 2.1, 0.1], [0.16, 2.8, 0.18]);
  b.box(paint("#9a8e7c", { pattern: "stone" }), [gx, 0.35, 0.08], [gw + 0.2, 0.7, 0.16]);
  // door
  const dx = w / 2 - 1.5;
  b.box(MAT.glassShop(), [dx, 1.75, 0.04], [1.5, 3.1, 0.08]);
  b.box(frame, [dx, 3.4, 0.1], [1.8, 0.2, 0.2]); b.box(frame, [dx - 0.8, 1.7, 0.1], [0.18, 3.4, 0.2]); b.box(frame, [dx + 0.8, 1.7, 0.1], [0.18, 3.4, 0.2]);
  b.box(frame, [dx, 1.7, 0.1], [1.4, 0.12, 0.12]);
  // sign board over the shop
  b.geo(shopSign(SHOP_TEXT[kind], kind === "baeckerei" ? "#f0e2c0" : kind === "cafe" ? "#e8e0d0" : "#e4e4dc"), new THREE.BoxGeometry(Math.min(w - 2, 6.0), 1.05, 0.12), [kind === "baeckerei" ? gx : 0, 4.0, 0.22]);
  // awning (striped canvas, sloped)
  if (kind === "cafe" || kind === "blumen" || kind === "baeckerei") {
    const aw = awningMat(ART ? (kind === "baeckerei" ? "#2f8a4a" : kind === "cafe" ? "#c8282e" : "#2a5ab8") : kind === "baeckerei" ? "#5d7a5a" : kind === "cafe" ? "#7a5a6a" : "#5a6a8a");
    b.box(aw, [gx, 3.35, 0.95], [gw + 0.4, 0.08, 1.9], [0.32, 0, 0]);
    b.box(aw, [gx, 2.95, 1.85], [gw + 0.4, 0.38, 0.06]);
  }
  void r;
}
const awnCache = new Map<string, THREE.Material>();
const awningMat = (c: string) => { let m = awnCache.get(c); if (!m) { m = board(`awning|${c}`, 256, 64, (x, W, H) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? "#e8e0cc" : c; x.fillRect((i * W) / 8, 0, W / 8, H); } }); awnCache.set(c, m); } return m; };

export const House: React.FC<{ spec: HouseSpec; p?: V3; rot?: number }> = ({ spec, p = [0, 0, 0], rot = 0 }) => (
  <group position={p} rotation={[0, rot, 0]}>
    <Merged build={(b) => buildHouse(b, spec)} deps={[JSON.stringify(spec)]} />
    {spec.shop === "baeckerei" && <BakeryExtras w={spec.w} />}
  </group>
);

// ================================================================== BAKERY details (interior through the glass + Brezel sign)
const brezelCurve = () => {
  const P: [number, number, number][] = [[-0.35, -0.62, 0], [-0.12, -0.25, 0.08], [0.1, 0.05, 0.1], [0.45, 0.5, 0], [0.82, 0.42, 0], [0.98, 0.0, 0], [0.78, -0.5, 0], [0.35, -0.78, 0],
    [0, -0.82, 0], [-0.35, -0.78, 0], [-0.78, -0.5, 0], [-0.98, 0.0, 0], [-0.82, 0.42, 0], [-0.45, 0.5, 0], [-0.1, 0.05, -0.1], [0.12, -0.25, -0.08], [0.35, -0.62, 0]];
  return new THREE.CatmullRomCurve3(P.map((q) => new THREE.Vector3(...q)));
};
export const Brezel: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0] }) => {
  const g = useMemo(() => new THREE.TubeGeometry(brezelCurve(), 80, 0.13, 8, false), []);
  return <mesh position={p} scale={s} rotation={rot} geometry={g} material={paint("#a8622e", { rough: 0.7 })} castShadow receiveShadow />;
};
const BakeryExtras: React.FC<{ w: number }> = ({ w }) => {
  const gw = w - 3.4, gx = -w / 2 + 0.6 + gw / 2;
  return <group>
    {/* real glass (see-through) + a shallow lit interior with bread on shelves */}
    <mesh position={[gx, 2.1, 0.04]} material={glassMat("#5a7a98", 0.14)}><boxGeometry args={[gw, 2.6, 0.04]} /></mesh>
    <Merged deps={[w]} build={(b) => {
      b.box(paint("#f0dcb0", { emissive: "#ffd8a0", emissiveIntensity: 0.22 }), [gx, 2.0, -1.9], [gw, 3.6, 0.1]);
      b.box(paint("#d8c49c"), [gx, 0.72, -0.9], [gw, 0.06, 1.6]);
      for (const y of [1.1, 1.9, 2.7]) b.box(wood("#8a5a34"), [gx, y, -1.3], [gw - 0.2, 0.08, 0.6]);
      const r = rng(31); const bread = paint("#9a5a2a", { rough: 0.8 }), bun = paint("#c27a3a", { rough: 0.8 }), brez = paint("#a8622e", { rough: 0.7 });
      const bz = new THREE.TubeGeometry(brezelCurve(), 40, 0.13, 6, false);
      [1.1, 1.9, 2.7].forEach((y, row) => { for (let i = 0; i < 8; i++) {
        const x = gx - gw / 2 + 0.55 + i * ((gw - 1.1) / 7);
        if (row === 1) b.geo(brez, bz, [x, y + 0.32, -1.2], [0.25, 0, 0], [0.3, 0.3, 0.3]);
        else if ((i + row) % 2) b.geo(bread, new THREE.SphereGeometry(0.26, 10, 8), [x, y + 0.15, -1.3], [0, r(), 0], [1.25, 0.62, 0.85]);
        else b.geo(bun, new THREE.SphereGeometry(0.17, 8, 6), [x, y + 0.13, -1.25], [0, 0, 0], [1, 0.75, 1]);
      } });
      // wrought-iron bracket for the hanging sign
      b.box(MAT.ironDark(), [-w / 2 + 0.9, 5.6, 0.9], [0.1, 0.1, 1.8]);
      b.box(MAT.ironDark(), [-w / 2 + 0.9, 5.25, 0.25], [0.08, 0.8, 0.08], [0.7, 0, 0]);
      b.box(MAT.ironDark(), [-w / 2 + 0.9, 5.25, 1.7], [0.04, 0.6, 0.04]);
    }} />
    <Brezel p={[-w / 2 + 0.9, 4.45, 1.7]} s={0.75} rot={[0, Math.PI / 2, 0]} />
  </group>;
};

// ================================================================== STREET FURNITURE (merged)
export function buildLantern(b: GeoBuilder, x: number, z: number, h = 5.2) {
  const m = paint("#2f3e3a", { rough: 0.6 });
  b.push([x, 0, z]);
  b.cyl(m, [0, 0.3, 0], 0.22, 0.6, 0.28, 10); b.cyl(m, [0, h / 2, 0], 0.08, h, 0.11, 8);
  b.cyl(m, [0, h + 0.05, 0], 0.22, 0.12, 0.14, 6);
  b.cyl(paint("#efe6c8", { rough: 0.6 }), [0, h + 0.5, 0], 0.27, 0.8, 0.18, 6);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; b.box(m, [Math.cos(a) * 0.25, h + 0.5, Math.sin(a) * 0.25], [0.04, 0.84, 0.04], [0, -a, 0]); }
  b.cyl(m, [0, h + 1.05, 0], 0.08, 0.3, 0.42, 6); b.cyl(m, [0, h + 1.28, 0], 0.03, 0.2, 0.06, 6);
  b.pop();
}
export function buildBike(b: GeoBuilder, x: number, z: number, rot: number, color: string, lean = 0.12) {
  const fr = paint(color, { rough: 0.6 }), dark = paint("#2a2a30", { rough: 0.8 }), steel = paint("#9aa0a8", { metal: 0.4, rough: 0.5 });
  b.push([x, 0, z], [lean, rot, 0]);
  const R = 0.62, wb = 1.55;
  for (const sx of [-wb / 2, wb / 2]) { b.geo(dark, new THREE.TorusGeometry(R, 0.06, 6, 20), [sx, R, 0], [0, 0, 0]); b.cyl(steel, [sx, R, 0], 0.06, 0.12, 0.06, 6, [Math.PI / 2, 0, 0]); }
  const tube = (a: [number, number], c: [number, number], m = fr) => { const dx = c[0] - a[0], dy = c[1] - a[1]; b.box(m, [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, 0], [Math.hypot(dx, dy), 0.07, 0.07], [0, 0, Math.atan2(dy, dx)]); };
  const bb: [number, number] = [0, R], seat: [number, number] = [-0.25, R + 0.75], head: [number, number] = [0.55, R + 0.8];
  tube([-wb / 2, R], bb); tube(bb, seat); tube(bb, head); tube(seat, head); tube([-wb / 2, R], seat); tube(head, [wb / 2, R]);
  b.box(dark, [seat[0] - 0.05, seat[1] + 0.12, 0], [0.4, 0.1, 0.18]);
  b.box(steel, [head[0], head[1] + 0.18, 0], [0.06, 0.36, 0.06]); b.box(dark, [head[0] - 0.05, head[1] + 0.36, 0], [0.06, 0.06, 0.8]);
  b.box(steel, [wb / 2 + 0.05, R + 0.3, 0], [0.4, 0.05, 0.4]); // basket base
  b.box(wood("#8a6a40"), [wb / 2 + 0.05, R + 0.48, 0], [0.42, 0.34, 0.42]); // basket
  b.pop();
}
export function buildBench(b: GeoBuilder, x: number, z: number, rot: number, len = 2.6) {
  const w = wood("#7a5a3a"), m = paint("#2f3e3a");
  b.push([x, 0, z], rot);
  for (const sx of [-len / 2 + 0.2, len / 2 - 0.2]) { b.box(m, [sx, 0.42, 0], [0.1, 0.84, 0.7]); b.box(m, [sx, 1.0, -0.32], [0.1, 0.9, 0.08], [-0.15, 0, 0]); }
  for (let i = 0; i < 3; i++) b.box(w, [0, 0.86, -0.22 + i * 0.22], [len, 0.08, 0.18]);
  for (let i = 0; i < 2; i++) b.box(w, [0, 1.12 + i * 0.28, -0.36 - i * 0.04], [len, 0.16, 0.06], [-0.15, 0, 0]);
  b.pop();
}
/** German tram/bus stop: pole with the green "H" on a yellow disc + stop name + timetable; shelter with bench */
export function buildTramStop(b: GeoBuilder, x: number, z: number, rot: number, name = "Marktplatz") {
  b.push([x, 0, z], rot);
  const m = paint("#5a6a6a", { metal: 0.3, rough: 0.5 });
  b.cyl(m, [0, 2.0, 0], 0.07, 4.0, 0.07, 8);
  b.geo(board("H-disc", 256, 256, (c, W, H) => { c.fillStyle = "#2a2a2a"; c.beginPath(); c.arc(W / 2, H / 2, W / 2, 0, 7); c.fill(); c.fillStyle = "#e8c838"; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 10, 0, 7); c.fill(); c.fillStyle = "#2f7a4a"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 180px "Inter", "Liberation Sans", sans-serif`; c.fillText("H", W / 2, H / 2 + 8); }),
    new THREE.CylinderGeometry(0.55, 0.55, 0.06, 24), [0, 4.3, 0], [Math.PI / 2, 0, 0]);
  b.geo(board(`stopname|${name}`, 512, 128, (c, W, H) => { c.fillStyle = "#f0f0ea"; c.fillRect(0, 0, W, H); c.strokeStyle = "#2f7a4a"; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10); c.fillStyle = "#1e3a2a"; c.textAlign = "center"; c.textBaseline = "middle"; fitText(c, name, W - 40, 80, (s) => `bold ${s}px "Inter", sans-serif`); c.fillText(name, W / 2, H / 2 + 4); }),
    new THREE.BoxGeometry(1.5, 0.38, 0.05), [0, 3.55, 0]);
  b.geo(board("fahrplan", 256, 384, (c, W, H) => { c.fillStyle = "#e8eae4"; c.fillRect(0, 0, W, H); c.fillStyle = "#2f7a4a"; c.fillRect(0, 0, W, 60); c.fillStyle = "#fff"; c.font = `bold 40px "Inter", sans-serif`; c.textAlign = "center"; c.fillText("Fahrplan", W / 2, 44); c.fillStyle = "#555"; for (let i = 0; i < 12; i++) { c.fillRect(20, 80 + i * 24, 50, 10); c.fillRect(90, 80 + i * 24, 120 - (i % 3) * 20, 10); } }),
    new THREE.BoxGeometry(0.6, 0.9, 0.05), [0, 2.1, 0.08]);
  // shelter (frame + roof + back panel with a poster; real glass is optional and skipped)
  const sx = 2.2;
  for (const px of [sx - 1.8, sx + 1.8]) b.box(m, [px, 1.55, -0.9], [0.12, 3.1, 0.12]);
  b.box(m, [sx, 3.15, -0.6], [4.0, 0.16, 1.6]);
  b.geo(board("poster-stop", 256, 384, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#7a9ab8"); g.addColorStop(1, "#d8c8a8"); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = "#f4f0e4"; c.font = `bold 46px "Inter", sans-serif`; c.textAlign = "center"; c.fillText("Stadtfest", W / 2, 90); c.font = `30px "Inter", sans-serif`; c.fillText("am Samstag", W / 2, 134); c.fillStyle = "#c8a060"; c.beginPath(); c.arc(W / 2, 250, 60, 0, 7); c.fill(); }),
    new THREE.BoxGeometry(1.1, 1.7, 0.06), [sx + 1.2, 1.9, -0.92]);
  b.box(m, [sx - 0.6, 1.9, -0.92], [2.3, 1.7, 0.04]);
  buildBench(b, sx - 0.4, -0.55, 0, 2.2);
  b.pop();
}

// ================================================================== STREET SEGMENT
export type StreetParams = {
  /** length of the street (units, along -z from z0) */ length?: number;
  /** facade-to-facade width */ width?: number;
  /** sidewalk width */ walk?: number;
  /** z where the street starts (near the camera side) */ z0?: number;
  seed?: number;
  /** explicit house list per side (front to back); otherwise generated from seed */
  left?: HouseSpec[]; right?: HouseSpec[];
  /** tram track x (null = none) */ tramX?: number | null;
  /** close the far end with a town hall + church tower */ closeEnd?: boolean;
};
const WALLS = ["#e8b878", "#d89a8a", "#8fb0cc", "#9cc490", "#ead8a8", "#e0907a", "#b4a0d0", "#a8c8c0"];
const ROOFS = ["#9a4a34", "#8a4030", "#4a4a58", "#a05a3a", "#7a4a3a"];
const SHUTTERS = ["#4f6a5a", "#5a6a8a", "#7a5a4a", undefined, undefined];
/** deterministic house row */
export function houseRow(seed: number, length: number): HouseSpec[] {
  const r = rng(seed * 31 + 7); const out: HouseSpec[] = []; let z = 0;
  while (z < length) {
    const fw = r() < 0.55;
    const w = Math.round((8 + r() * 4) * 2) / 2;
    out.push(fw
      ? { w, floors: r() < 0.5 ? 2 : 3, style: "fachwerk", wall: r() < 0.7 ? "#ece2c8" : "#e8d8b0", timber: r() < 0.7 ? "#4e3428" : "#7a3a2c", roof: ROOFS[Math.floor(r() * ROOFS.length)], seed: Math.floor(r() * 1000) }
      : { w, floors: r() < 0.6 ? 2 : 3, style: "plain", wall: WALLS[Math.floor(r() * WALLS.length)], roof: ROOFS[Math.floor(r() * ROOFS.length)], shutters: SHUTTERS[Math.floor(r() * SHUTTERS.length)], gable: r() < 0.35, seed: Math.floor(r() * 1000) });
    z += w;
  }
  return out;
}
/** positions of the houses along one side: [zStart, zEnd] (zStart nearer the camera) */
export function rowLayout(specs: HouseSpec[], z0: number) { let z = z0; return specs.map((s) => { const a = z; z -= s.w; return { spec: s, z0: a, z1: z, zc: (a + z) / 2 }; }); }

export const StreetSegment: React.FC<StreetParams> = ({ length = 80, width = 13, walk = 2.2, z0 = 18, seed = 1, left, right, tramX = 1.8, closeEnd = true }) => {
  const L = left ?? houseRow(seed, length), R = right ?? houseRow(seed + 1, length);
  const hw = width / 2;
  const zEnd = z0 - length;
  return <group>
    {/* roadway + sidewalks + curbs */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, (z0 + zEnd) / 2]} material={cobbles()} receiveShadow><planeGeometry args={[width - 2 * walk, length + 20]} /></mesh>
    <Merged deps={[width, walk, length, z0, tramX]} build={(b) => {
      for (const sd of [-1, 1]) {
        b.box(slabs(), [sd * (hw - walk / 2), 0.12, (z0 + zEnd) / 2], [walk, 0.24, length + 20]);
        b.box(MAT.curb(), [sd * (hw - walk - 0.12), 0.13, (z0 + zEnd) / 2], [0.26, 0.26, length + 20]);
      }
      if (tramX !== null && tramX !== undefined) for (const g of [-1.0, 1.0]) b.box(paint("#5a5e68", { metal: 0.5, rough: 0.45 }), [tramX + g, 0.02, (z0 + zEnd) / 2], [0.14, 0.05, length + 20]);
    }} />
    {/* house rows: left side faces +x, right side faces -x */}
    {rowLayout(L, z0).map((h, i) => <House key={`l${i}`} spec={h.spec} p={[-hw, 0, h.zc]} rot={Math.PI / 2} />)}
    {rowLayout(R, z0).map((h, i) => <House key={`r${i}`} spec={h.spec} p={[hw, 0, h.zc]} rot={-Math.PI / 2} />)}
    {closeEnd && <EndOfStreet z={zEnd - 2} width={width} />}
  </group>;
};

/** the far end: a wide Fachwerk town hall across the street + a church tower behind it */
export const EndOfStreet: React.FC<{ z: number; width: number }> = ({ z, width }) => (
  <group>
    <House spec={{ w: width + 4, floors: 3, style: "fachwerk", wall: "#efe6cc", timber: "#6a3428", roof: "#8a4030", seed: 77 }} p={[0, 0, z]} />
    <Merged deps={[z]} build={(b) => buildChurch(b, 8, z - 26)} />
  </group>
);
/** church tower with a pointed slate spire and a clock (base centre x,z) */
export function buildChurch(b: GeoBuilder, x: number, z: number) {
      const m = plaster("#e0d6c0"), slate = roofTiles("#4a4a5a");
      b.push([x - 8, 0, z + 26]);
      b.box(m, [8, 13, - 26], [6, 26, 6]);
      b.box(MAT.sandstone(), [8, 26.2, - 26], [6.4, 0.5, 6.4]);
      b.geo(slate, new THREE.ConeGeometry(4.6, 13, 4), [8, 32.8, - 26], [0, Math.PI / 4, 0]);
      b.cyl(paint("#c8a860", { metal: 0.5, rough: 0.5 }), [8, 40, - 26], 0.08, 2.0, 0.08, 6);
      for (const [rx, rz, ry] of [[8, -22.95, 0], [4.95, -26, -Math.PI / 2]] as [number, number, number][]) b.geo(board("tower-clock", 256, 256, (c, W) => { c.fillStyle = "#2a3a5a"; c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, 7); c.fill(); c.strokeStyle = "#d8c080"; c.lineWidth = 10; c.stroke(); c.fillStyle = "#d8c080"; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.fillRect(W / 2 + Math.cos(a) * 100 - 6, W / 2 + Math.sin(a) * 100 - 6, 12, 12); } c.lineWidth = 12; c.lineCap = "round"; c.beginPath(); c.moveTo(W / 2, W / 2); c.lineTo(W / 2 + 50, W / 2 - 40); c.moveTo(W / 2, W / 2); c.lineTo(W / 2 - 10, W / 2 - 90); c.stroke(); }),
        new THREE.CylinderGeometry(1.8, 1.8, 0.1, 24), [rx, 21, rz], [Math.PI / 2, 0, ry]);
      b.pop();
}

// ================================================================== STATION
export const PLATFORM_H = 1.15;
/** station platform along x (edge at z=0, platform towards +z), canopy, signs; tracks at z = TRACK_Z */
export const TRACK_Z = -2.75;
export const Platform: React.FC<{ length?: number; name?: string; depth?: number }> = ({ length = 70, name = "Altstadt", depth = 8 }) => (
  <group>
    <Merged deps={[length, depth, name]} build={(b) => {
      const H = PLATFORM_H;
      b.box(MAT.concrete(), [0, H / 2, depth / 2], [length, H, depth]);
      b.geo(slabs("#c0b8aa"), new THREE.BoxGeometry(length, 0.04, depth - 0.8), [0, H + 0.02, depth / 2 + 0.4]);
      b.box(MAT.white(), [0, H + 0.03, 0.3], [length, 0.05, 0.55]);         // white edge
      b.box(paint("#d8d0b8"), [0, H + 0.03, 0.95], [length, 0.05, 0.12]);   // tactile/safety line
      b.box(paint("#5a5a62", { pattern: "stone" }), [0, H / 2 - 0.2, -0.05], [length, H - 0.4, 0.12]);
      // ballast + sleepers + rails
      b.box(paint("#7a7068", { pattern: "stone" }), [0, 0.15, TRACK_Z], [length + 40, 0.3, 5.6]);
      for (let x = -length / 2 - 20; x < length / 2 + 20; x += 1.4) b.box(wood("#5a4434"), [x, 0.36, TRACK_Z], [0.45, 0.14, 3.6]);
      for (const g of [-1.05, 1.05]) b.box(paint("#6a6e78", { metal: 0.5, rough: 0.45 }), [0, 0.5, TRACK_Z + g], [length + 40, 0.16, 0.14]);
      // canopy: one row of columns at the back, cantilevered roof towards the track
      const cz = depth - 1.6, cm = paint("#4a5a6a", { rough: 0.6 });
      for (let x = -length / 2 + 6; x <= length / 2 - 4; x += 9) { b.cyl(cm, [x, H + 2.9, cz], 0.17, 5.8, 0.17, 10); b.box(cm, [x, H + 5.7, cz - 2.2], [0.16, 0.3, 4.6], [0.1, 0, 0]); }
      b.box(paint("#d8d4cc"), [0, H + 6.05, cz - 2.6], [length - 2, 0.3, 6.6], [0.06, 0, 0]);
      b.box(paint("#4a5a6a"), [0, H + 5.75, cz - 5.85], [length - 2, 0.5, 0.12]);
      // benches, bins (against the back)
      for (let x = -length / 2 + 10; x < length / 2 - 6; x += 18) { buildBench(b, x, depth - 0.9, Math.PI); b.cyl(paint("#5a6a6a"), [x + 2.6, H + 0.5, depth - 0.9], 0.3, 1.0, 0.3, 10); }
      // station name signs: on the fascia (for the train) and hanging across the platform (for the camera)
      for (const x of [-length / 4, length / 4]) b.geo(stationSign(name), new THREE.BoxGeometry(4.4, 1.0, 0.12), [x, H + 4.95, cz - 5.8]);
      for (const x of [2, 24]) { b.geo(stationSign(name), new THREE.BoxGeometry(0.12, 1.0, 4.4), [x, H + 4.7, 3.2]); for (const zz of [1.6, 4.8]) b.box(cm, [x, H + 5.5, zz], [0.06, 0.7, 0.06]); }
      // fence + hedge on the far side of the tracks
      b.box(paint("#5a6a5a"), [0, 0.9, TRACK_Z - 4.6], [length + 40, 1.8, 0.1]);
    }} />
  </group>
);
export const stationSign = (name: string) => board(`station|${name}`, 640, 144, (c, W, H) => {
  c.fillStyle = "#e8e8e4"; c.fillRect(0, 0, W, H); c.fillStyle = "#1f4a8a"; c.fillRect(8, 8, W - 16, H - 16);
  c.fillStyle = "#f4f4f0"; c.textAlign = "center"; c.textBaseline = "middle"; fitText(c, name, W - 80, 96, (s) => `bold ${s}px "Inter", sans-serif`); c.fillText(name, W / 2, H / 2 + 4);
});
/** departure board (LED look). lines: [time, train, destination, note] */
export const Departures: React.FC<{ p: V3; rot?: number; lines?: [string, string, string, string][]; s?: number }> = ({ p, rot = 0, s = 1, lines = [["10:42", "RB 12", "Neustadt", "+5 Min"], ["11:05", "RE 3", "Hauptbahnhof", ""]] }) => {
  const key = JSON.stringify(lines);
  const m = board(`dep|${key}`, 1024, 400, (c, W, H) => {
    c.fillStyle = "#1a2230"; c.fillRect(0, 0, W, H); c.fillStyle = "#0e1420"; c.fillRect(14, 14, W - 28, H - 28);
    c.fillStyle = "#e8eef8"; c.font = `bold 52px "Inter", sans-serif`; c.textBaseline = "middle"; c.fillText("Abfahrt", 44, 64);
    c.fillStyle = "#8a9ab8"; c.font = `bold 36px "Inter", sans-serif`; c.textAlign = "right"; c.fillText("Gleis 1", W - 44, 64); c.textAlign = "left";
    c.fillStyle = "#3a4a6a"; c.fillRect(30, 104, W - 60, 4);
    lines.forEach(([tm, tr, dest, note], i) => {
      const y = 160 + i * 96;
      c.font = `bold 46px "JetBrains Mono", monospace`; c.fillStyle = "#f0f0e8"; c.fillText(tm, 44, y); c.fillText(tr, 220, y);
      c.font = `bold 46px "Inter", sans-serif`; c.fillText(dest, 420, y);
      if (note) { c.fillStyle = "#f0a040"; c.font = `bold 40px "Inter", sans-serif`; c.textAlign = "right"; c.fillText(note, W - 44, y); c.textAlign = "left"; }
    });
    c.fillStyle = "#f0a040"; c.font = `bold 34px "Inter", sans-serif`; c.fillText(lines.some((l) => l[3]) ? "Verspätung " + lines.find((l) => l[3])![3] : "", 44, H - 44);
  }, 0.55);
  return <group position={p} rotation={[0, rot, 0]} scale={s}>
    <mesh material={m} castShadow receiveShadow><boxGeometry args={[4.4, 1.72, 0.14]} /></mesh>
    <Merged deps={[]} build={(b) => { const cm = paint("#4a5a6a"); b.box(cm, [-1.6, 1.4, 0], [0.08, 1.1, 0.08]); b.box(cm, [1.6, 1.4, 0], [0.08, 1.1, 0.08]); b.box(cm, [0, -0.92, 0], [4.5, 0.12, 0.2]); }} />
  </group>;
};
export const StationClock: React.FC<{ p: V3; rot?: number; hh?: number; mm?: number }> = ({ p, rot = 0, hh = 10, mm = 37 }) => {
  const face = board(`clock|${hh}|${mm}`, 256, 256, (c, W) => {
    c.fillStyle = "#3a3a42"; c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, 7); c.fill(); c.fillStyle = "#f4f2ea"; c.beginPath(); c.arc(W / 2, W / 2, W / 2 - 14, 0, 7); c.fill();
    c.fillStyle = "#1a1a1e"; for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; c.save(); c.translate(W / 2, W / 2); c.rotate(a); c.fillRect(-(i % 5 ? 2 : 5), -100, i % 5 ? 4 : 10, i % 5 ? 10 : 26); c.restore(); }
    const hand = (a: number, len: number, wdt: number, col = "#1a1a1e") => { c.save(); c.translate(W / 2, W / 2); c.rotate(a); c.fillStyle = col; c.fillRect(-wdt / 2, -len, wdt, len + 16); c.restore(); };
    hand(((hh % 12) + mm / 60) / 12 * Math.PI * 2, 62, 14); hand((mm / 60) * Math.PI * 2, 92, 10);
  });
  return <group position={p} rotation={[0, rot, 0]}>
    <mesh material={paint("#4a5a6a")} position={[0, -2.2, 0]} castShadow><cylinderGeometry args={[0.08, 0.1, 4.4, 8]} /></mesh>
    {[1, -1].map((sd) => <mesh key={sd} material={face} position={[0, 0, sd * 0.07]} rotation={[Math.PI / 2, sd > 0 ? 0 : Math.PI, 0]} castShadow><cylinderGeometry args={[0.6, 0.6, 0.12, 28]} /></mesh>)}
  </group>;
};

/** generic red regional train from the Kenney Train Kit (cab + n carriages + cab), nose towards -x.
 *  x = position of the front nose (set-local, along the track) */
export const TRAIN_S = 3.7;
const TRAIN_RECOLOR = { "#f4f2f8": "#b8342c", "#e05050": "#efece4" };
export const RegionalTrain: React.FC<{ x: number; z?: number; cars?: number; s?: number }> = ({ x, z = TRACK_Z, cars = 2, s = TRAIN_S }) => {
  const LA = 2.4 * s, LC = 2.7 * s, gap = 0.12 * s;
  const items: { name: string; cx: number; flip: boolean }[] = [];
  let cur = x;
  items.push({ name: "kenney-train/train-electric-city-a", cx: cur + LA / 2, flip: false }); cur += LA + gap;
  for (let i = 0; i < cars; i++) { items.push({ name: "kenney-train/train-electric-city-c", cx: cur + LC / 2, flip: false }); cur += LC + gap; }
  items.push({ name: "kenney-train/train-electric-city-a", cx: cur + LA / 2, flip: true });
  return <group position={[0, 0.58, z]}>
    {items.map((it, i) => <KitModel key={i} name={it.name} p={[it.cx, 0, 0]} rot={it.flip ? Math.PI / 2 : -Math.PI / 2} s={s} recolor={TRAIN_RECOLOR} sat={1.15} />)}
  </group>;
};

// ================================================================== SKY + LIGHT
export const TownSky: React.FC<{ seed?: number }> = ({ seed = 3 }) => {
  const clouds = useMemo(() => { const r = rng(seed); return Array.from({ length: 9 }, (_, i) => ({ p: [(r() - 0.5) * 360, 45 + r() * 45, -150 - r() * 60] as V3, s: 10 + r() * 12, n: 4 + Math.floor(r() * 3), i })); }, [seed]);
  const cm = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f4f6fa", roughness: 1, emissive: new THREE.Color("#c8d4e8"), emissiveIntensity: 0.55, fog: false }), []);
  return <>
    <GradientSky top="#3e7ad0" mid="#94c0ec" horizon="#e8e4d4" r={260} />
    {clouds.map((c) => <group key={c.i} position={c.p} scale={[c.s, c.s * 0.55, c.s * 0.6]}>
      {Array.from({ length: c.n }, (_, k) => <mesh key={k} material={cm} position={[(k - (c.n - 1) / 2) * 0.9, (k % 2) * 0.35, 0]}><sphereGeometry args={[0.8 + (k % 3) * 0.2, 12, 8]} /></mesh>)}
    </group>)}
  </>;
};
export const SunLight: React.FC<{ target: V3; size?: number; intensity?: number; dir?: V3 }> = ({ target, size = 34, intensity = 2.5, dir = [12, 30, 9] }) => {
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight("#fff2dc", intensity); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0005; l.shadow.normalBias = 0.03; l.shadow.radius = 3;
    const c = l.shadow.camera as THREE.OrthographicCamera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 1; c.far = 200; c.updateProjectionMatrix(); return l;
  }, [size]);
  light.intensity = intensity;
  return <><primitive object={light} position={[target[0] + dir[0] * 2, target[1] + dir[1] * 2, target[2] + dir[2] * 2]} /><primitive object={light.target} position={target} /></>;
};

// ================================================================== EXTRAS (muted flat people)
/** standing extras (one draw call). pts: set-local positions */
export const Standers: React.FC<{ pts: CrowdPoint[]; t: number; fog?: CrowdAnim["fog"] }> = ({ pts, t, fog }) =>
  <Crowd pts={pts} t={t} anim={{ sway: 0.035, fog: fog ?? null, light: [1.0, 0.98, 0.95] }} />;
/** walking extras: each walks a straight line (dir = unit vector on the ground) at speed u/s from p at time t0 */
export type Walker = { p: V3; dir: [number, number]; speed?: number; v?: number; t0?: number };
const WALK_ANIM: CrowdAnim = { walk: 1, pushTo: [0, -9999], push: 1e-6, pushR: 0, sway: 0.02, light: [1.0, 0.98, 0.95] };
const WalkerOne: React.FC<{ w: Walker; i: number; t: number }> = ({ w, i, t }) => {
  const d = (t - (w.t0 ?? 0)) * (w.speed ?? 1.25);
  const one = useMemo<CrowdPoint[]>(() => [{ x: 0, z: 0, y: 0, v: w.v ?? i % 8, s: 0.95 + rand(i * 3.1) * 0.1, d: rand(i * 1.7) }], [w.v, i]);
  // walk bob: the crowd shader only bobs while "pushing" — a microscopic push toward a far point switches it on without moving anyone
  return <group position={[w.p[0] + w.dir[0] * d, w.p[1], w.p[2] + w.dir[1] * d]}><Crowd pts={one} t={t + i * 0.37} anim={WALK_ANIM} /></group>;
};
export const Walkers: React.FC<{ list: Walker[]; t: number }> = ({ list, t }) => <>{list.map((w, i) => <WalkerOne key={i} w={w} i={i} t={t} />)}</>;

// ================================================================== BRUNO
const Bruno: React.FC<{ p: V3; t: number; ex: Expression; armL?: number; armR?: number; s?: number; tilt?: number }> = ({ p, t, ex, armL = 0.18, armR = 0.18, s = 1, tilt = 0 }) =>
  <Character kind="bruno" position={p} scale={s} expression={ex} armL={armL} armR={armR} bounce={t * 1.4} headTilt={tilt} />;

// ================================================================== THE SET (showreel 35–45 s)
const S = (id: string) => SHOTS.find((x) => x.id === id);
const near = (id: string, t: number, pad = 0.35) => { const s = S(id); return !!s && t >= s.from - pad && t < s.to + pad; };
/** the showreel's street (explicit house list so the hero shots are composed; StreetSegment can also generate rows from a seed) */
const LEFT: HouseSpec[] = [
  { w: 10, floors: 2, style: "plain", wall: "#d8968a", roof: "#9a4a34", shutters: "#4f6a5a", seed: 11 },
  { w: 11, floors: 2, style: "fachwerk", wall: "#efe4c8", timber: "#4e3428", roof: "#9a4a34", shop: "baeckerei", seed: 12 },
  { w: 9, floors: 3, style: "fachwerk", wall: "#e8d8b0", timber: "#7a3a2c", roof: "#8a4030", seed: 13 },
  { w: 10, floors: 2, style: "plain", wall: "#8fb0cc", roof: "#4a4a58", gable: true, shop: "buecher", seed: 14 },
  { w: 9.5, floors: 3, style: "fachwerk", wall: "#ece2c8", timber: "#4e3428", roof: "#a05a3a", seed: 15 },
  { w: 10, floors: 2, style: "plain", wall: "#e8b878", roof: "#9a4a34", shutters: "#5a6a8a", seed: 16 },
  { w: 9, floors: 2, style: "fachwerk", wall: "#efe4c8", timber: "#4e3428", roof: "#8a4030", seed: 17 },
  { w: 11, floors: 3, style: "plain", wall: "#9cc490", roof: "#7a4a3a", seed: 18 },
];
const RIGHT: HouseSpec[] = [
  { w: 9, floors: 3, style: "fachwerk", wall: "#ece2c8", timber: "#4e3428", roof: "#8a4030", seed: 21 },
  { w: 10.5, floors: 2, style: "plain", wall: "#ead8a8", roof: "#9a4a34", shutters: "#7a5a4a", shop: "cafe", seed: 22 },
  { w: 9, floors: 2, style: "fachwerk", wall: "#e8d8b0", timber: "#7a3a2c", roof: "#9a4a34", seed: 23 },
  { w: 10, floors: 3, style: "plain", wall: "#e0907a", roof: "#4a4a58", gable: true, seed: 24 },
  { w: 10, floors: 2, style: "fachwerk", wall: "#efe4c8", timber: "#4e3428", roof: "#a05a3a", shop: "blumen", seed: 25 },
  { w: 9.5, floors: 2, style: "plain", wall: "#b4a0d0", roof: "#9a4a34", shutters: "#4f6a5a", seed: 26 },
  { w: 10, floors: 3, style: "fachwerk", wall: "#ece2c8", timber: "#4e3428", roof: "#8a4030", seed: 27 },
  { w: 10, floors: 2, style: "plain", wall: "#a8c8c0", roof: "#7a4a3a", seed: 28 },
];
export const STREET = { width: 13, walk: 2.2, z0: 18, length: 78, tramX: 1.8 };
/** station area offset inside the set (set-local) */
export const STATION_O: V3 = [140, 0, 0];

const STREET_STAND: CrowdPoint[] = [
  { x: -4.6, z: -6.5, v: 9 }, { x: -4.9, z: -8.2, v: 3 }, { x: 4.7, z: -9.5, v: 5 }, { x: 5.0, z: -11.0, v: 12 },
  { x: 4.6, z: -24, v: 1 }, { x: -4.8, z: -30, v: 6 }, { x: 5.0, z: -36, v: 14 }, { x: -5.0, z: -41, v: 2 }, { x: 4.8, z: -46, v: 7 },
];
const STREET_WALK: Walker[] = [
  { p: [-3.6, 0, -2], dir: [0, -1], v: 10, t0: 34 }, { p: [3.4, 0, -40], dir: [0, 1], v: 4, t0: 34, speed: 1.1 },
  { p: [-3.0, 0, -20], dir: [0, 1], v: 0, t0: 34, speed: 1.2 }, { p: [-1.4, 0, -28], dir: [0, -1], v: 13, t0: 34 },
  { p: [3.8, 0, -18], dir: [0, -1], v: 11, t0: 34, speed: 1.0 }, { p: [-3.8, 0, -52], dir: [0, 1], v: 6, t0: 34, speed: 1.15 },
  { p: [0.4, 0, -60], dir: [0, 1], v: 2, t0: 34 },
];
const PLAT_STAND: CrowdPoint[] = [
  { x: 4, z: 4.6, y: PLATFORM_H, v: 9 }, { x: 5.4, z: 5.4, y: PLATFORM_H, v: 3 }, { x: 11, z: 2.4, y: PLATFORM_H, v: 12 }, { x: 13, z: 4.6, y: PLATFORM_H, v: 5 },
  { x: 19, z: 3.1, y: PLATFORM_H, v: 14 }, { x: 20.4, z: 5.4, y: PLATFORM_H, v: 1 }, { x: 27, z: 3.5, y: PLATFORM_H, v: 7 }, { x: 31, z: 2.4, y: PLATFORM_H, v: 10 },
  { x: -1, z: 5.6, y: PLATFORM_H, v: 6 }, { x: 0.4, z: 6.0, y: PLATFORM_H, v: 2 },
];

export const StreetSet: React.FC<{ t: number }> = ({ t }) => {
  const o = setOrigin("street");
  const showStreet = near("street_main", t) || near("street_bakery", t);
  const showStation = near("street_platform", t);
  const plat = S("street_platform");
  // train arrives and brakes to a stop (front nose from far +x to x≈ -6)
  const ta = plat ? clamp((t - plat.from + 0.3) / 3.3) : 1;
  const trainX = -1 + 70 * (1 - easeOut(ta));
  const tramS = S("street_main");
  const tramZ = tramS ? -70 + 34 * smooth(clamp((t - tramS.from + 0.5) / 4.0)) : -40;
  const atStation = shotAt(t).id === "street_platform"; // the key light (and its shadow box) follows the active shot
  const lightTarget: V3 = atStation ? [STATION_O[0] + 4, 0, 0] : [0, 0, -8];
  const ex: Expression = t < 38.4 ? "smile" : t < 41.4 ? "curious" : t < 43 ? "worried" : "annoyed";
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set("street", g); }}>
    <hemisphereLight args={["#dfe8ff", "#8a7a64", 1.05]} />
    <SunLight target={lightTarget} dir={atStation ? [-9, 24, -13] : [12, 30, 9]} />
    <TownSky />
    <group visible={showStreet}>
      <StreetSegment {...STREET} left={LEFT} right={RIGHT} />
      <Merged deps={[]} build={(b) => {
        for (const z of [8, -12, -32, -52]) buildLantern(b, -STREET.width / 2 + 2.9, z);
        for (const z of [-2, -22, -42]) buildLantern(b, STREET.width / 2 - 2.9, z);
        buildBike(b, -5.7, 5.6, 0.04, "#4a6a8a"); buildBike(b, -5.7, 7.4, 0.04, "#6a8a6a", 0.1); buildBike(b, 5.6, -16.5, Math.PI, "#8a6a6a");
        buildBench(b, -5.5, -14.5, Math.PI / 2);
        buildTramStop(b, STREET.width / 2 - 1.2, -9, -Math.PI / 2, "Marktplatz");
      }} />
      <KitModel name="kenney-train/train-tram-modern" p={[STREET.tramX, 0.06, tramZ]} rot={0} s={3.4} recolor={{ "#62627a": "#b8342c", "#6794d9": "#ece4cc" }} recolorTol={0.1} />
      <KitModel name="kenney-nature/plant_bushLarge" p={[5.2, 0.24, 1.5]} s={4} />
      <KitModel name="kenney-city-suburban/planter" p={[-5.6, 0.24, -14.8]} rot={Math.PI / 2} s={4.5} />
      <KitModel name="kenney-city-suburban/planter" p={[5.6, 0.24, -30]} rot={Math.PI / 2} s={4.5} />
      <Standers pts={STREET_STAND} t={t} />
      <Walkers list={STREET_WALK} t={t} />
      {/* Bruno: middle of the street in the wide shot, at the bakery window in the second shot */}
      {t < 38.4 + 0.3 && <Bruno p={[-1.3, 0, 1.5]} t={t} ex={ex} armR={0.25} />}
      {t >= 38.4 - 0.3 && t < 41.8 && <Bruno p={[-4.7, 0.24, 1.6]} t={t} ex={ex} armL={0.35} tilt={-0.05} />}
    </group>
    <group position={STATION_O} visible={showStation}>
      <Platform />
      <RegionalTrain x={trainX} />
      <Departures p={[-4.6, PLATFORM_H + 5.0, 1.9]} rot={-Math.PI / 2 + 0.62} s={0.72} />
      <StationClock p={[9, PLATFORM_H + 4.8, 3.0]} rot={-Math.PI / 2} />
      {/* houses + trees behind the tracks */}
      {[-30, -19, -8, 3, 14, 26, 38].map((x, i) => <House key={i} spec={{ ...(i % 2 ? RIGHT[i] : LEFT[i + 1]), shop: "none" }} p={[x + 5, 0, -21]} />)}
      {[-6, 9, 22, 40].map((x, i) => <KitModel key={i} name={i % 2 ? "kenney-nature/tree_oak" : "kenney-nature/tree_default"} p={[x, 0, -11.5]} s={7.5} sat={1.3} tint="#f4f0d8" />)}
      {/* old-town skyline at the far end of the platform view */}
      {[-26, -15, -4, 7, 18, 29].map((z, i) => <House key={`e${i}`} spec={{ ...(i % 2 ? LEFT[(i + 2) % 8] : RIGHT[(i + 3) % 8]), shop: "none" }} p={[66, 0, z]} rot={-Math.PI / 2} />)}
      <Merged deps={[]} build={(b) => buildChurch(b, 84, -4)} />
      <Standers pts={PLAT_STAND} t={t} />
      {t >= 41.4 - 0.3 && <Bruno p={[-4.2, PLATFORM_H, 2.3]} t={t} ex={ex} armL={t > 43 ? 0.7 : 0.2} armR={t > 43 ? 0.7 : 0.2} />}
    </group>
    {/* optional kit props (topic teasers), parked out of the showreel's view */}
    <group position={[0, 0, 400]} visible={false}><BanknotePile /><MarketStall /></group>
  </group>;
};
