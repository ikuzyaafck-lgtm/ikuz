// 90s town: market square (Marktbrunnen, yellow phone booth, Normaluhr, Büdchen, Litfaßsäule, 90s cars)
// + city-bus interior — agent B ONLY.
//
// REUSE (16:9 long video): <MarketSquare t clock={{hh,mm}} /> is the static square (props + houses + cars +
// extras), built ~3x wider than a 9:16 frame; all coordinates set-local, fountain at the origin, booth at
// BOOTH_P, clock at CLOCK_P. <BusInterior/> + <PassingTown lt/> + <BusLights/> build the bus anywhere.
// The choreography below is driven by local shot time (retime-safe: shots 1-3 scale to a nominal length,
// "ring" is anchored to its END (cliffhanger cut), "ritual" runs in real seconds for lip-sync).
import * as THREE from "three";
import React, { useMemo } from "react";
import { getInputProps } from "remotion";
import { rng, MAT } from "../kit/build";
import { paint } from "../materials";
import { GradientSky } from "../world/props";
import { setGroups, setOrigin } from "../shared/registry";
import { SHOTS, Shot, clamp } from "../shared/timeline";
import { cameraAt } from "../camera/rig";
import { Bruno } from "../characters/anim/Bruno";
import { headPos } from "../characters/anim/Bruno";
import type { Pose } from "../characters/anim/bruno";
import { pose as libPose } from "../characters/anim/bruno";
import { Wurst } from "../characters/wurst/Wurst";
import { WurstPose, clipAt, chain } from "../characters/wurst/anim";
import { House, HouseSpec, TownSky, SunLight, Standers, Walkers, Walker, buildLantern, buildBench, buildBike } from "../kit/street";
import { KitModel } from "../kit/assets";
import { cobbles, slabs, V3 } from "../kit/build";
import { CrowdPoint } from "../world/crowd";
import { playB, poseB, rigPoint, wSit, wWind, wCarry, wSnap, wurstMouth } from "./clips_town";
import { Merged, PhoneBooth, PhoneCord, Fountain, StreetClock, Kiosk, Litfass, SignPost, Car90, CAR_COLS, Billboard, Sprite,
  burstMat, noteMat, ringArcMat, lcdMat, cardMat, coinMat, receiverMat, headphoneMat, walkmanMat, BOOTH } from "./town_props";
import { ArtClutter, ArtSky, ArtCrowd } from "./town_art";
import { BusInterior, PassingTown, BusLights, BUS } from "./town_bus";

export const HAZE: Record<string, number> = { town: 0.22, bus: 0.12 };
export const FOG: Record<string, THREE.Fog | null> = { town: new THREE.Fog("#e6dccc", 120, 420), bus: new THREE.Fog("#e6dccc", 120, 420) };

const Root: React.FC<{ id: string; children?: React.ReactNode }> = ({ id, children }) => { const o = setOrigin(id);
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set(id, g); }}>{children}</group>; };

// ------------------------------------------------------------------ layout (set-local)
export const BOOTH_P: V3 = [3.9, 0, 0.8];
export const CLOCK_P: V3 = [-2.4, 0, -3.2];
const W_RIM: V3 = [0.75, 0.82, 2.3], W_RIM2: V3 = [1.55, 0.82, 1.7]; // Wurst on the fountain rim (front / front-right side)
const B_WAIT: V3 = [1.75, 0, 3.3], B_SIT: V3 = [-0.4, 0.4, 2.8], B_NEAR: V3 = [2.55, 0, 2.8];
const B_BOOTH: V3 = [BOOTH_P[0] + 0.3, 0.14, BOOTH_P[2] + 0.05];
const B_RIT: V3 = [1.0, 0, 3.4], W_RIT: V3 = [2.05, 0, 3.6];

const ART = !!(getInputProps() as any).art;
const BACK_0: HouseSpec[] = [
  { w: 10, floors: 2, style: "plain", wall: "#d8968a", roof: "#9a4a34", shutters: "#4f6a5a", seed: 51 },
  { w: 11, floors: 2, style: "fachwerk", wall: "#efe4c8", timber: "#4e3428", roof: "#9a4a34", shop: "baeckerei", seed: 52 },
  { w: 12, floors: 3, style: "fachwerk", wall: "#ece2c8", timber: "#6a3428", roof: "#8a4030", seed: 53 },
  { w: 10, floors: 2, style: "plain", wall: "#8fb0cc", roof: "#4a4a58", gable: true, shop: "buecher", seed: 54 },
  { w: 10, floors: 3, style: "fachwerk", wall: "#e8d8b0", timber: "#7a3a2c", roof: "#a05a3a", seed: 55 },
];
// ART: juicier facade colours + a café with red awning in the back row
const ARTWALL: Record<string, string> = { "#d8968a": "#f2907e", "#efe4c8": "#f8ecc8", "#ece2c8": "#f6e0a8", "#8fb0cc": "#7ab4e8", "#e8d8b0": "#f4c890", "#e8b878": "#f6b060", "#9cc490": "#8ed08a", "#ead8a8": "#f8dc8a", "#b4a0d0": "#b89ae8" };
const artify = (l: HouseSpec[]) => ART ? l.map((h) => ({ ...h, wall: ARTWALL[h.wall ?? ""] ?? h.wall })) : l;
const BACK = ART ? artify(BACK_0).map((h, i) => (i === 2 ? { ...h, shop: "cafe" as const } : h)) : BACK_0;
const LEFTH_0: HouseSpec[] = [
  { w: 9, floors: 3, style: "fachwerk", wall: "#ece2c8", timber: "#4e3428", roof: "#8a4030", seed: 61 },
  { w: 10, floors: 2, style: "plain", wall: "#e8b878", roof: "#9a4a34", shutters: "#5a6a8a", shop: "metzgerei", seed: 62 },
  { w: 9.5, floors: 2, style: "fachwerk", wall: "#efe4c8", timber: "#4e3428", roof: "#a05a3a", seed: 63 },
  { w: 10, floors: 3, style: "plain", wall: "#9cc490", roof: "#7a4a3a", seed: 64 },
];
const RIGHTH_0: HouseSpec[] = [
  { w: 10.5, floors: 2, style: "plain", wall: "#ead8a8", roof: "#9a4a34", shutters: "#7a5a4a", shop: "cafe", seed: 71 },
  { w: 9, floors: 3, style: "fachwerk", wall: "#e8d8b0", timber: "#7a3a2c", roof: "#9a4a34", seed: 72 },
  { w: 10, floors: 2, style: "fachwerk", wall: "#efe4c8", timber: "#4e3428", roof: "#a05a3a", shop: "blumen", seed: 73 },
  { w: 10, floors: 2, style: "plain", wall: "#b4a0d0", roof: "#9a4a34", shutters: "#4f6a5a", seed: 74 },
];
const LEFTH = artify(LEFTH_0), RIGHTH = artify(RIGHTH_0);
const rowX = (specs: HouseSpec[], x0: number) => { let x = x0; return specs.map((s) => { const c = x + s.w / 2; x += s.w; return c; }); };
const BACK_X = rowX(BACK, -26.5), LEFT_Z = rowX(LEFTH, -18.5), RIGHT_Z = rowX(RIGHTH, -18.5);

const STAND: CrowdPoint[] = [
  { x: -8.4, z: -3.2, v: 9 }, { x: -9.6, z: -3.0, v: 3 },                        // at the kiosk
  { x: 9.6, z: -12.2, v: 5 }, { x: 11.0, z: -12.6, v: 12 },                       // café
  { x: -13.5, z: 4.0, v: 1 }, { x: 13.4, z: -2.0, v: 7 }, { x: -5.0, z: -13.0, v: 14 },
];
const WALK: Walker[] = [
  { p: [-16, 0, -6.5], dir: [1, 0], v: 10, t0: 30, speed: 1.0 }, { p: [16, 0, -9], dir: [-1, 0], v: 4, t0: 30, speed: 1.1 },
  { p: [-12, 0, 7.5], dir: [0.8, -0.6], v: 6, t0: 34, speed: 0.9 }, { p: [9, 0, 10], dir: [0, -1], v: 13, t0: 34, speed: 1.05 },
  { p: [-15, 0, -1], dir: [1, 0.05], v: 0, t0: 40, speed: 1.0 }, { p: [14, 0, 5], dir: [-1, -0.1], v: 2, t0: 38, speed: 0.95 },
];

/** the static 1997 market square (reusable) */
export const MarketSquare: React.FC<{ t: number; hh: number; mm: number; jolt?: number; carX?: number }> = ({ t, hh, mm, jolt = 0, carX = -40 }) => <group>
  {/* ground: cobbled square, slab sidewalks in front of the house rows */}
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} material={cobbles("#8e8678")} receiveShadow><planeGeometry args={[70, 60]} /></mesh>
  <Merged deps={[]} build={(b) => {
    b.box(slabs(), [0, 0.1, -16.8], [56, 0.2, 2.6]); b.box(slabs(), [-15.9, 0.1, -2], [2.6, 0.2, 32]); b.box(slabs(), [15.9, 0.1, -2], [2.6, 0.2, 32]);
    for (const [x, z] of [[-7.5, 1.5], [7.5, -1.5], [-12, -9], [12, -9], [-6, 8], [7, 8.5]]) buildLantern(b, x, z, 5.0);
    buildBench(b, -6.8, -1.0, Math.PI / 2 - 0.3); buildBench(b, 6.6, 3.6, -Math.PI / 2 + 0.2);
    buildBike(b, 10.6, -6.8, 0.3, "#5a6a8a"); buildBike(b, 11.3, -7.6, 0.3, "#7a5a5a", 0.1);
  }} />
  {BACK.map((s, i) => <House key={`b${i}`} spec={s} p={[BACK_X[i], 0, -18.1]} />)}
  {LEFTH.map((s, i) => <House key={`l${i}`} spec={s} p={[-17.2, 0, -LEFT_Z[i] - 21]} rot={Math.PI / 2} />)}
  {RIGHTH.map((s, i) => <House key={`r${i}`} spec={s} p={[17.2, 0, -RIGHT_Z[i] - 21]} rot={-Math.PI / 2} />)}
  {/* hero props */}
  <Fountain p={[0, 0, 0]} t={t} />
  <StreetClock p={CLOCK_P} rot={0.12} hh={hh} mm={mm} jolt={jolt} />
  <Kiosk p={[-9.6, 0, -5.6]} rot={0.55} />
  <Litfass p={[8.6, 0, -5.4]} />
  <SignPost p={[-3.6, 0, 1.2]} rot={0.2} />
  {/* 90s cars: parked along the back, one driving slowly */}
  <Car90 p={[-9, 0, -13.6]} rot={Math.PI / 2} color={CAR_COLS.wine} />
  <Car90 name="kenney-car/hatchback-sports" p={[-2.5, 0, -13.6]} rot={Math.PI / 2} color={CAR_COLS.teal} />
  <Car90 name="kenney-car/delivery" p={[5.0, 0, -13.6]} rot={Math.PI / 2} color={CAR_COLS.beige} />
  <Car90 p={[12.4, 0, -13.6]} rot={Math.PI / 2} color={CAR_COLS.silver} />
  <Car90 name="kenney-car/sedan" p={[carX, 0, -10.6]} rot={Math.PI / 2} color={CAR_COLS.blue} />
  {/* trees + planters */}
  {[[-13.5, -12.5], [13.5, -12.5], [-13.8, 9], [13.8, 9.5]].map(([x, z], i) => <KitModel key={i} name={i % 2 ? "kenney-nature/tree_oak" : "kenney-nature/tree_default"} p={[x, 0, z]} s={6.5} sat={1.2} tint="#f4f0d8" />)}
  <KitModel name="kenney-city-suburban/planter" p={[-4.6, 0, -6.5]} s={4.2} />
  <KitModel name="kenney-city-suburban/planter" p={[5.4, 0, -7.2]} s={4.2} />
  {ART && <><ArtClutter /><ArtCrowd t={t} /></>}
  {!ART && <Standers pts={STAND} t={t} />}
  {!ART && <Walkers list={WALK} t={t} />}
</group>;

// ------------------------------------------------------------------ NIGHT poster mode (thumbnails only: inputProps.night)
const NIGHT = !!(getInputProps() as any).night;
/** "90s" mood (user Dec 14): darker, damp, sodium-orange street lamps, no string lights, dimmer windows */
const M90 = NIGHT && (getInputProps() as any).mood === "90s";
if (NIGHT) { for (const [m, k] of [[MAT.glass(), 0.9], [MAT.glassShop(), 1.6]] as const) { m.emissive.set("#ffae55"); m.emissiveIntensity = k; }
  const cb = cobbles("#8e8678"); cb.roughness = 0.3; cb.color.multiplyScalar(0.8); // wet cobbles: the lights glint in them
  const lg = paint("#efe6c8", { rough: 0.6 }); lg.emissive.set("#ffc878"); lg.emissiveIntensity = 2.6; // lantern heads glow (bloom)
  FOG.town!.color.set("#1a2350"); FOG.town!.near = 30; FOG.town!.far = 160; HAZE.town = 0.3;
  if (M90) { MAT.glass().emissiveIntensity = 0.42; MAT.glass().emissive.set("#ff9a40"); MAT.glassShop().emissiveIntensity = 0.8; lg.emissive.set("#ff8a20"); lg.emissiveIntensity = 3.2;
    FOG.town!.color.set("#141c26"); FOG.town!.near = 14; FOG.town!.far = 90; HAZE.town = 0.55; } }
const LANTERNS: [number, number][] = [[-7.5, 1.5], [7.5, -1.5], [-12, -9], [12, -9], [-6, 8], [7, 8.5]];
const GLOW = new Map<string, THREE.MeshBasicMaterial>();
const glowMat = (col: string) => { let m = GLOW.get(col); if (!m) {
  const cv = document.createElement("canvas"); cv.width = cv.height = 128; const c = cv.getContext("2d")!;
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, col); g.addColorStop(0.2, col + "99"); g.addColorStop(0.55, col + "22"); g.addColorStop(1, col + "00");
  c.fillStyle = g; c.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  m = new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }); GLOW.set(col, m); } return m; };
const Glow: React.FC<{ p: V3; w: number; h: number; col: string }> = ({ p, w, h, col }) =>
  <Billboard p={p}><mesh material={glowMat(col)}><planeGeometry args={[w, h]} /></mesh></Billboard>;
/** Lichterketten over the square: sagging wires with warm bulbs (HDR → bloom) + a few real lights along them */
const STRINGS: [V3, V3][] = [[[-15.5, 6.2, -10], [15.5, 6.2, -10]], [[-15.5, 5.6, -4], [15.5, 6.0, -1]], [[-15.5, 5.2, 3], [15.5, 4.9, 6]], [[-8, 5.6, -16.5], [9, 4.8, 8.5]], [[12, 6.2, -16.5], [-6, 4.8, 8.5]]];
const StringLights: React.FC = () => {
  const { bulbs, wires } = useMemo(() => {
    const bulbs: V3[] = [], wires: { p: V3; len: number; ry: number; rz: number }[] = [];
    for (const [a, b] of STRINGS) {
      const N = 28, sag = 0.9; let prev: V3 | null = null;
      for (let i = 0; i <= N; i++) { const u = i / N; const p: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u];
        if (i > 0 && i < N) bulbs.push([p[0], p[1] - 0.12, p[2]]);
        if (prev) { const dx = p[0] - prev[0], dy = p[1] - prev[1], dz = p[2] - prev[2], len = Math.hypot(dx, dy, dz);
          wires.push({ p: [(p[0] + prev[0]) / 2, (p[1] + prev[1]) / 2, (p[2] + prev[2]) / 2], len, ry: -Math.atan2(dz, dx), rz: Math.asin(dy / len) }); }
        prev = p; }
    }
    return { bulbs, wires };
  }, []);
  const bm = useMemo(() => { const m = new THREE.MeshBasicMaterial({ color: "#ffd28a", toneMapped: false }); m.color.multiplyScalar(4); return m; }, []);
  const wm = useMemo(() => new THREE.MeshBasicMaterial({ color: "#14121a" }), []);
  const bulbMesh = useMemo(() => { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), bm, bulbs.length); const o = new THREE.Object3D();
    bulbs.forEach((p, i) => { o.position.set(...p); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); return im; }, [bulbs, bm]);
  const wireMesh = useMemo(() => { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.025, 0.025), wm, wires.length); const o = new THREE.Object3D();
    wires.forEach((w, i) => { o.position.set(...w.p); o.rotation.set(0, w.ry, w.rz, "YZX"); o.scale.set(w.len, 1, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); return im; }, [wires, wm]);
  return <>
    <primitive object={bulbMesh} /><primitive object={wireMesh} />
    {bulbs.filter((_, i) => i % 9 === 4).map((p, i) => <pointLight key={i} position={[p[0], p[1] - 0.3, p[2]]} color="#ffc070" intensity={3.2} distance={8} decay={1.6} />)}
    {bulbs.map((p, i) => <Glow key={i} p={p} w={0.36} h={0.36} col="#ffcf80" />)}
  </>;
};

const NightRig: React.FC<{ target: V3; t: number }> = ({ target }) => {
  const stars = useMemo(() => { const r = rng(7); return Array.from({ length: 140 }, () => { const a = (r() - 0.5) * 2.6, e = 0.25 + r() * 1.0; return [Math.sin(a) * Math.cos(e) * 240, Math.sin(e) * 240, -Math.cos(a) * Math.cos(e) * 240, 0.5 + r() * 1.2] as const; }); }, []);
  const starM = useMemo(() => new THREE.MeshBasicMaterial({ color: "#fff6dc", fog: false }), []);
  return <>
    <hemisphereLight args={M90 ? ["#2c4450", "#120e0a", 0.42] : ["#3a4ca0", "#140f0c", 0.55]} />
    <SunLight target={target} dir={[10, 9, -6]} size={30} intensity={0.9} />
    {M90 ? <GradientSky top="#05080f" mid="#121c2a" horizon="#3a3030" r={260} /> : <><GradientSky top="#0d1040" mid="#3b2f86" horizon="#ff7a4a" r={260} />
    <StringLights /></>}
    {!M90 && stars.map(([x, y, z, k], i) => <mesh key={i} position={[x, y, z]} material={starM}><sphereGeometry args={[k * 0.35, 6, 4]} /></mesh>)}
    {LANTERNS.map(([x, z], i) => <group key={i}>
      <pointLight position={[x, 5.5, z]} color={M90 ? "#ff8a2a" : "#ffb860"} intensity={M90 ? 16 : 11} distance={15} decay={1.5} />
      <Glow p={[x, 5.5, z]} w={M90 ? 4.2 : 3.2} h={M90 ? 4.2 : 3.2} col={M90 ? "#ff9a40" : "#ffd08a"} />
    </group>)}
    {/* the phone booth glows from inside: hero light of the poster */}
    <pointLight position={[BOOTH_P[0], 2.9, BOOTH_P[2]]} color="#ffe2a0" intensity={7} distance={9} decay={1.8} />
    <pointLight position={[BOOTH_P[0] - 0.6, 1.8, BOOTH_P[2] + 1.6]} color="#ffc070" intensity={3} distance={6} decay={1.8} />
    <Glow p={[BOOTH_P[0], 3.25, BOOTH_P[2] - 0.6]} w={1.6} h={1.0} col="#ffe7a8" />
    {/* cool rim from behind (moonlight) */}
    <directionalLight position={[target[0] - 6, 10, target[2] - 14]} color="#7fa8ff" intensity={1.4} />
  </>;
};

// ------------------------------------------------------------------ helpers
const shotsOf = (set: string) => SHOTS.filter((s) => s.set === set);
/** the set's shot containing t (or the nearest one in time: keeps staging sane during transitions) */
function activeShot(set: string, t: number): Shot {
  const l = shotsOf(set); const inS = l.find((s) => t >= s.from && t < s.to); if (inS) return inS;
  return l.reduce((a, s) => (Math.min(Math.abs(t - s.from), Math.abs(t - s.to)) < Math.min(Math.abs(t - a.from), Math.abs(t - a.to)) ? s : a), l[0]);
}
const env = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const popK = (t: number, a: number, b: number) => (t < a || t > b ? 0 : Math.min(1, (t - a) / 0.12, (b - t) / 0.1));
/** yaw of a billboard at p for the active camera (same formula as the pipeline) */
function yawFor(shot: Shot, t: number, p: V3) { const c = cameraAt(shot, t); return Math.atan2(c.pos.x - p[0], c.pos.z - p[2]); }
/** root-frame point -> set-local world point for a billboard at p */
const toWorld = (p: V3, yaw: number, x: number, y: number, z = 0): V3 => [p[0] + x * Math.cos(yaw) + z * Math.sin(yaw), p[1] + y, p[2] - x * Math.sin(yaw) + z * Math.cos(yaw)];
/** keep the legs of a seated pose, upper body from another clip */
const withLegs = (up: Pose, low: Pose): Pose => ({ ...up, legL: low.legL, legR: low.legR, kneeL: low.kneeL, kneeR: low.kneeR, liftL: low.liftL, liftR: low.liftR, dy: low.dy, shinsFront: low.shinsFront });

type Attach = { part: "head" | "handL" | "handR" | "torso"; x: number; y: number; z?: number; m: THREE.Material; w: number; h: number; r?: number };
/** Bruno + sprites glued to his head/hands (same billboard frame) */
const BrunoX: React.FC<{ t: number; p: V3; pose: Pose; items?: Attach[]; extra?: React.ReactNode }> = ({ t, p, pose, items = [], extra }) => <>
  <Bruno t={t} position={p} pose={pose} />
  {(items.length > 0 || extra) && <Billboard p={p}>
    {items.map((a, i) => { const [x, y, ang] = rigPoint(pose, t, a.part, a.x, a.y); return <Sprite key={i} m={a.m} p={[x, y, a.z ?? 0.09]} w={a.w} h={a.h} r={ang + (a.r ?? 0)} />; })}
    {extra}
  </Billboard>}
</>;
/** Wurst + a prop in her mouth */
const WurstX: React.FC<{ t: number; p: V3; pose: WurstPose; flip?: boolean; coin?: boolean }> = ({ t, p, pose, flip = false, coin = false }) => {
  const [mx, my] = wurstMouth(pose);
  return <>
    <Wurst position={p} pose={pose} flip={flip} clock={t} />
    {coin && <Billboard p={p}><Sprite m={coinMat()} p={[(flip ? -1 : 1) * mx, my, 0.06]} w={0.17} h={0.17} /></Billboard>}
  </>;
};
const Bubble: React.FC<{ p: V3; text: string; k: number; size?: number; tail?: number }> = ({ p, text, k, size = 0.8, tail = 0 }) => {
  if (k <= 0.01) return null;
  const s = size * Math.min(1, k * 1.6) * (k < 1 ? 1 + Math.sin(k * Math.PI) * 0.2 : 1);
  return <Billboard p={p}><Sprite m={burstMat(text, "#fff", "#e0302a", tail)} p={[0, 0, 0]} w={s} h={s * 0.75} /></Billboard>;
};

// ------------------------------------------------------------------ TOWN set
const TownWorld: React.FC<{ t: number }> = ({ t }) => {
  const s = activeShot("town", t), lt = t - s.from, L = Math.max(0.5, s.to - s.from);
  const id = s.id;
  let hh = 16, mm = 52, jolt = 0;
  const nodes: React.ReactNode[] = [];
  let booth = { display: "", card: false, ring: 0, receiverOff: false };

  if (id === "booth") {
    // real cues (s from shot start): pats pockets 0.3 | card 2.1 -> "0,00" 2.5 | Wurst's coin 3.3-4.4 | receiver 4.55 ("seine Mutter")
    // | polite nods 5.7 -> deflates 6.8 ("Das war's") | slowly hangs up 7.5-9.1
    const n = lt * 9.1 / L;
    const p = playB([["idle", 0, 0.3], ["pat_pockets", 0.3, 2.1], ["coin_insert", 2.1, 2.9, { side: -1 }], ["snap_look", 2.9, 3.3, { side: -1 }],
      ["take_low", 3.3, 4.25, { side: -1 }], ["coin_insert", 4.25, 4.55, { side: -1, blend: 0.12 }], ["phone_listen", 4.55, 5.6, { side: -1, offset: -9 }],
      ["phone_listen", 5.6, 7.5, { side: -1, offset: 0.4 }], ["hang_up", 7.5, 12, { side: -1 }]], n);
    if (n > 2.6 && n < 3.4) p.expression = n < 2.9 ? "shocked" : "stunned";
    if (n >= 4.55 && n < 5.6) { p.expression = n < 5.0 ? "surprised" : "curious"; }
    const onEar = n >= 4.55 && n < 7.95, inHand = n >= 7.95 && n < 8.7;
    const items: Attach[] = [];
    if (n > 2.1 && n < 2.45) items.push({ part: "handL", x: 0, y: -0.02, m: cardMat(), w: 0.2, h: 0.13 });
    if (n > 3.8 && n < 4.45) items.push({ part: "handL", x: 0, y: -0.02, m: coinMat(), w: 0.15, h: 0.15 });
    const RX = -0.4, RY = 0.36;
    if (onEar) items.push({ part: "head", x: RX, y: RY, m: receiverMat(), w: 0.17, h: 0.46, r: 0.25, z: 0.07 });
    if (inHand) items.push({ part: "handL", x: 0, y: 0.02, m: receiverMat(), w: 0.17, h: 0.46, r: 0.2, z: 0.07 });
    booth = { display: n < 2.5 ? "" : n < 3.9 ? (Math.floor(n * 4) % 2 ? "" : "0,00") : n < 4.45 ? "0,00" : n < 7.0 ? "1,00" : "0,90", card: n >= 2.45, ring: 0, receiverOff: onEar || inHand };
    nodes.push(<BrunoX key="b" t={t} p={B_BOOTH} pose={p} items={items} />);
    if (onEar || inHand) { // armoured cord: hook -> receiver bottom
      const yaw = yawFor(s, t, B_BOOTH), [rx, ry, ra] = onEar ? rigPoint(p, t, "head", RX, RY) : rigPoint(p, t, "handL", 0, 0.02);
      const bx = rx + Math.sin(ra) * 0.2, by = ry - Math.cos(ra) * 0.2;
      nodes.push(<PhoneCord key="cord" a={[BOOTH_P[0] + BOOTH.phone[0] - 0.33, BOOTH.phone[1] - 0.24, BOOTH_P[2] + BOOTH.phone[2] + 0.12]} b={toWorld(B_BOOTH, yaw, bx, by, -0.02)} />);
    }
    // the magnified display "0,00"
    const k = popK(n, 2.65, 3.95);
    if (k > 0) nodes.push(<Billboard key="lcd" p={[BOOTH_P[0] - 0.9, 2.85, BOOTH_P[2] + 1.1]}><Sprite m={lcdMat("0,00", "Guthaben DM")} p={[0, 0, 0]} w={1.0 * Math.min(1, k * 1.5)} h={0.59 * Math.min(1, k * 1.5)} /></Billboard>);
    // Wurst: sniffs a coin outside the booth, picks it up, trots to the door, sits; Bruno takes the coin
    const W0: V3 = [BOOTH_P[0] - 2.3, 0, BOOTH_P[2] + 1.35], SP = 2.0, T0 = 2.2, T1 = 3.0;
    let wp: WurstPose, wx = 0, coinMouth = false;
    if (n < 2.0) { wp = { ...clipAt("sneak", n, { inPlace: true }), head: -0.42 + 0.05 * Math.sin(n * 9), ex: "listening" }; }
    else if (n < T0) { wp = { ...clipAt("idle", n), head: -0.42 + 0.3 * env(n, 2.0, T0), ex: "happy" }; coinMouth = n > 2.1; }
    else if (n < T1) { wp = wCarry(n - T0, SP); coinMouth = true; }
    else { wx = SP * (T1 - T0); wp = n < 5.6 ? wSit(n - T1) : { ...clipAt("head_tilt", (n - 5.6) % 2.3), rot: 0.3, legs: [-0.28, -0.22, 1.25, 1.15], y: -0.035 }; coinMouth = n < 3.8;
      if (n > 3.8 && n < 5.6) wp = { ...wp, ex: "proud", tail: 0.5 + 0.6 * Math.sin(n * 30) }; if (n > 7.6) wp = { ...wp, ex: "sulky", head: -0.2 }; }
    nodes.push(<WurstX key="w" t={t} p={[W0[0] + wx, 0, W0[2]]} pose={{ ...wp, x: n >= T0 && n < T1 ? wp.x : 0 }} coin={coinMouth} />);
    if (n < 2.1) nodes.push(<mesh key="gcoin" position={[W0[0] + 0.72, 0.012, W0[2] + 0.02]} material={coinMat()} rotation={[-Math.PI / 2, 0, 0]} userData={{ cutout: true }}><planeGeometry args={[0.15, 0.15]} /></mesh>);
  } else if (id === "fountain") {
    // real cues: 17:00 "Siebzehn Uhr. Am Brunnen. Niemand." 0-2.3 | camera on clock + Bruno sitting: 17:05 at 2.6, 17:10 at 3.2 | back: checks wrist
    const n = lt * 4.5 / L;
    hh = 17; mm = n < 2.6 ? 0 : n < 3.2 ? 5 : 10; jolt = n >= 2.6 && n < 3.0 ? 1 - env(n, 2.6, 3.0) : n >= 3.2 && n < 3.6 ? 1 - env(n, 3.2, 3.6) : 0;
    if (n < 2.4) {
      nodes.push(<BrunoX key="b" t={t} p={B_WAIT} pose={playB([["wait_hips", 0, 2.4]], n + 0.4)} />);
      nodes.push(<WurstX key="w" t={t} p={W_RIM} pose={wSit(n + 1)} />);
    } else if (n < 3.55) {
      const sit = libPose("sit", 1.0, { chair: true });
      const up = { ...sit, expression: (n < 3.2 ? "annoyed" : "worried") as Pose["expression"], headTilt: 0.12 * Math.sin(n * 2.5), armL: 0.5, armR: 0.5, armLenL: 0.9, armLenR: 0.9, lean: 0.04 * Math.sin(n * 2) };
      nodes.push(<BrunoX key="b" t={t} p={B_SIT} pose={withLegs(up, sit)} />);
      nodes.push(<WurstX key="w" t={t} p={W_RIM} pose={{ ...clipAt("sleep", 0.6), ex: n < 3.2 ? "sulky" : "sleepy", bubble: 0, say: undefined, head: -0.25 + 0.05 * Math.sin(n) }} />);
    } else {
      nodes.push(<BrunoX key="b" t={t} p={B_NEAR} pose={playB([["check_wrist", 3.55, 6]], n)} />);
      nodes.push(<WurstX key="w" t={t} p={W_RIM2} pose={clipAt("sleep", n - 3.55 + 0.8)} />);
    }
  } else if (id === "ring") {
    hh = 17; mm = 10;
    // real cues: ringing from 0.4 ("klingelt die Telefonzelle"), heads snap at 1.9 ("Direkt neben ihm"), slow reach, lift right at the cut
    const ring = lt < 0.4 ? 0 : 1, snap = Math.min(1.9, L - 2.1), reach0 = Math.max(snap + 0.45, L - 1.7);
    const pre = { ...poseB("idle", lt), expression: "annoyed" as Pose["expression"] };
    const p = lt < snap ? pre : playB([["snap_look", snap, reach0], ["reach_slow", reach0, L + 1]], lt);
    const lifted = lt > L - 0.3;
    booth = { display: "", card: false, ring, receiverOff: lifted };
    const items: Attach[] = lifted ? [{ part: "handR", x: 0, y: 0.05, m: receiverMat(), w: 0.17, h: 0.46, r: 1.2, z: 0.07 }] : [];
    nodes.push(<BrunoX key="b" t={t} p={B_NEAR} pose={p} items={items} />);
    if (lifted) { const yaw = yawFor(s, t, B_NEAR), [hx2, hy2] = rigPoint(p, t, "handR", 0, -0.15);
      nodes.push(<PhoneCord key="cord" a={[BOOTH_P[0] + BOOTH.phone[0] - 0.33, BOOTH.phone[1] - 0.24, BOOTH_P[2] + BOOTH.phone[2] + 0.12]} b={toWorld(B_NEAR, yaw, hx2, hy2, -0.02)} />); }
    nodes.push(<WurstX key="w" t={t} p={W_RIM2} pose={lt < snap ? clipAt("sleep", 3 + lt) : wSnap(lt - snap)} />);
    // ringing FX: RIIING! bursts alternate above the booth + yellow arcs
    const ph = Math.floor(lt * 5) % 2;
    if (ring) nodes.push(<Billboard key="rfx" p={[BOOTH_P[0], 0, BOOTH_P[2] + 0.9]}>
      <Sprite m={burstMat("RIIING!", "#fff6c8", "#d83a2a")} p={[ph ? 0.5 : -0.45, 4.15 + 0.05 * Math.sin(lt * 40), 0]} w={1.25} h={0.94} r={ph ? -0.12 : 0.12} />
      <Sprite m={ringArcMat()} p={[0.95, 3.2, 0]} w={0.7} h={0.7} r={0.1 * Math.sin(lt * 50)} />
      <Sprite m={ringArcMat()} p={[-0.95, 3.2, 0]} w={0.7} h={0.7} r={Math.PI + 0.1 * Math.sin(lt * 50)} />
    </Billboard>);
  } else { // ritual
    hh = 17; mm = 10;
    // real cues: bark hits at 0.4 ("Wuff!" in post at 41.4), Bruno hears + leans + listens (time-warped lean_listen so its
    // talk phase lands on 2.9 = "Sie sagt: …" 43.9), talks until 6.5, calm smiling end pose to the fade
    const wpF = chain([{ clip: "idle", dur: 0.12 }, { clip: "bark", opts: { variant: "single" } }, { clip: "tail_wag", dur: 30 }]);
    const wp = wpF(lt);
    const say = popK(lt, 0.36, 0.95);
    const ct = lt < 0.45 ? 0 : lt < 2.9 ? (lt - 0.45) * 3.45 / 2.45 : 3.45 + (lt - 2.9);
    const bp = lt < 0.45 ? poseB("idle", lt) : ct < 5.2 ? poseB("lean_listen", ct, { side: 1 }) : playB([["talk", 4.65, 6.5], ["idle", 6.5, 30]], lt);
    if (lt > 6.6) bp.expression = "smile";
    nodes.push(<BrunoX key="b" t={t} p={B_RIT} pose={bp} />);
    nodes.push(<WurstX key="w" t={t} p={W_RIT} pose={wp} flip />);
    nodes.push(<Bubble key="wuff" p={[W_RIT[0] + 0.15, 1.3, W_RIT[2] + 0.2]} text="Wuff!" k={say} size={0.78} tail={-1} />);
  }
  const lightT: V3 = id === "booth" || id === "ring" ? [3, 0, 1] : [0.5, 0, 2];
  return <>
    {NIGHT ? <NightRig target={lightT} t={t} /> : <>
    {ART ? <>
    <hemisphereLight args={["#bcd0ff", "#7a6a58", 0.62]} />
    <SunLight target={lightT} dir={[13, 11, 6]} size={30} intensity={3.6} /></> : <>
    <hemisphereLight args={["#e4e8f8", "#8a7860", 1.0]} />
    <SunLight target={lightT} dir={[-9, 13, 11]} size={30} intensity={2.6} /></>}
    {ART ? <ArtSky /> : <TownSky seed={4} />}</>}
    <MarketSquare t={t} hh={hh} mm={mm} jolt={jolt} carX={-30 + ((t - 19) * 2.2) % 60} />
    <PhoneBooth p={BOOTH_P} display={booth.display} card={booth.card} ring={booth.ring} t={t} receiverOff={booth.receiverOff} />
    {nodes}
  </>;
};

// ------------------------------------------------------------------ BUS set
const B_BUS: V3 = [0.1, 0.31, -BUS.hw + 0.66], W_BUS: V3 = [1.0, BUS.seatH + 0.07, -BUS.hw + 0.62];
const BusWorld: React.FC<{ t: number }> = ({ t }) => {
  const s = activeShot("bus", t), lt = t - s.from, L = Math.max(0.5, s.to - s.from), n = lt * 5.2 / L; // real cues: reflex 3.35, "leer." 4.87
  const sitLegs = poseB("bliss_sit", n);
  const reflex = 3.35;
  const p = n < reflex ? poseB("bliss_sit", n) : withLegs(poseB("phantom_phone", n - reflex), sitLegs);
  if (n >= reflex && n - reflex > 2.6) p.expression = "annoyed";
  const vib = 0.012 * Math.sin(t * 23) + 0.006 * Math.sin(t * 37);
  p.dy += vib;
  const [hx, hy] = headPos(p);
  const notes = n < reflex + 0.2 ? [0, 1, 2].map((i) => { const ph = (n * 0.6 + i / 3) % 1; return { i, ph }; }) : [];
  const wp = n < 4.3 ? wWind(n) : { ...wWind(n), ...clipAt("head_tilt", n - 4.3), earN: wWind(n).earN, earF: wWind(n).earF };
  return <>
    <BusLights />
    <BusInterior />
    <PassingTown lt={lt} />
    <BrunoX t={t} p={B_BUS} pose={p}
      items={[{ part: "head", x: 0, y: 0.5, m: headphoneMat(), w: 1.15, h: 1.15, z: 0.055 }, { part: "torso", x: -0.32, y: 0.92, m: walkmanMat(), w: 0.3, h: 0.24, z: 0.06 }]}
      extra={notes.map(({ i, ph }) => <Sprite key={i} m={noteMat(i)} p={[hx + (i % 2 ? 0.55 : -0.6) + 0.12 * Math.sin(ph * 7 + i), hy + 0.35 + ph * 1.0, 0.1]} w={0.34 * (1 - ph * 0.3)} h={0.42 * (1 - ph * 0.3)} r={0.2 * Math.sin(ph * 6)} />)} />
    <WurstX t={t} p={[W_BUS[0], W_BUS[1] + vib * 0.5, W_BUS[2]]} pose={wp} />
  </>;
};

export const TownSets: React.FC<{ t: number }> = ({ t }) => (<>
  <Root id="town"><TownWorld t={t} /></Root>
  <Root id="bus"><BusWorld t={t} /></Root>
</>);
