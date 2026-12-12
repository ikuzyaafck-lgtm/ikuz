// WORLD sets for video 3 (Agloe, the trap town). Same lighting recipe and helpers as video 1.
// Every set is built around its own local origin and wrapped in a <SetRoot> that the
// post pipeline shows/hides per rendered shot.
//
// Lighting recipe (all sets): cool indigo hemisphere fill (never black darks) + ONE shadow-casting
// key placed so character cut-outs throw a readable shadow on floor/back wall + warm practicals
// (lamps, fire, windows, CRT) as accents. Static dressing lives in React.memo blocks so the
// per-frame reconcile only touches animated parts.
import * as THREE from "three";
import React, { useMemo } from "react";
import { Character } from "../characters/Character";
import { Expression } from "../characters/draw";
import { paint, glow, brick, planks, tarmac, grass, newsprint } from "../materials";
import { setGroups, setOrigin, billboards } from "../shared/registry";
import { SHOTS, clamp, smooth, rand } from "../shared/timeline";
import {
  Box, Cyl, Boxes, NightFighter, Bomber, Terrace, Skyline, Ruin, Rubble, Balloon, Searchlight, Beam, Fire, Smoke, Carrot, RadarScreen,
  Shelf, WindowFrame, Pendant, LampPost, Chair, Crate, Barrel, Sandbags, Tree, Moon, Clouds, Stars, GradientSky,
  posterTexture, sign, gaugeMat, decal, tiled, haloMat, V3,
} from "./props";

const SetRoot: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => {
  const o = setOrigin(id);
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set(id, g); }}>{children}</group>;
};

const shotT = (id: string, t: number) => { const s = SHOTS.find((x) => x.id === id)!; return { u: clamp((t - s.from) / (s.to - s.from)), s }; };
/** pick an expression from a timed list [[seconds, expr], ...] */
/** shot start (seconds) — staging times are written relative to it so VO retiming adapts */
const S0 = (id: string) => SHOTS.find((x) => x.id === id)!.from;
const S1 = (id: string) => SHOTS.find((x) => x.id === id)!.to;
const exAt = (t: number, list: [number, Expression][]) => { let e = list[0][1]; for (const [k, x] of list) if (t >= k) e = x; return e; };

/** key light with soft shadow, framed on the set */
const Key: React.FC<{ p: V3; color: string; intensity: number; size?: number; target?: V3; map?: number }> = ({ p, color, intensity, size = 8, target = [0, 0, 0], map = 2048 }) => {
  const light = useMemo(() => { const l = new THREE.DirectionalLight(color, intensity); l.castShadow = true; l.shadow.mapSize.set(map, map); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; l.shadow.radius = 3;
    const c = l.shadow.camera as THREE.OrthographicCamera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 0.5; c.far = 120; return l; }, [color, size, map]);
  light.intensity = intensity;
  return <><primitive object={light} position={p} /><primitive object={light.target} position={target} /></>;
};

/** shadow-casting practical spot (lamp, stage light) */
const Spot: React.FC<{ p: V3; target: V3; color: string; intensity: number; angle?: number; penumbra?: number; distance?: number; shadow?: boolean }> = ({ p, target, color, intensity, angle = 0.8, penumbra = 0.6, distance = 14, shadow = true }) => {
  const light = useMemo(() => { const l = new THREE.SpotLight(color, intensity, distance, angle, penumbra, 1.4); l.castShadow = shadow; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0005; l.shadow.normalBias = 0.02; l.shadow.radius = 3; l.shadow.camera.near = 0.3; return l; }, [color, angle, penumbra, distance, shadow]);
  light.intensity = intensity;
  return <><primitive object={light} position={p} /><primitive object={light.target} position={target} /></>;
};

const wallpaper = () => tiled("wallpaper", decal("wallpaper", 128, 128, (c) => {
  c.fillStyle = "#6f86a6"; c.fillRect(0, 0, 128, 128);
  c.fillStyle = "#7c94b4"; c.fillRect(0, 0, 48, 128);
  c.fillStyle = "#e8d8a8"; for (const [x, y] of [[24, 30], [24, 94], [88, 62]]) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); }
  c.fillStyle = "#5a7090"; c.fillRect(46, 0, 3, 128);
}), 9, 4);

const concrete = () => tiled("concrete", decal("concrete", 256, 256, (c) => {
  c.fillStyle = "#6a6e7a"; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(${rand(i) > 0.5 ? "255,255,255" : "20,24,40"},${rand(i + 5) * 0.08})`; c.fillRect(rand(i + 1) * 256, rand(i + 2) * 256, 3, 3); }
  c.fillStyle = "rgba(30,34,48,0.55)"; c.fillRect(0, 0, 256, 3); c.fillRect(0, 0, 3, 256);
}), 6, 4);
const paving = () => tiled("paving", decal("paving", 256, 256, (c) => {
  c.fillStyle = "#5a5c6c"; c.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const v = 118 + Math.floor(rand(r * 5 + k) * 26); c.fillStyle = `rgb(${v},${v - 2},${v + 6})`; c.fillRect(k * 64 + 3, r * 64 + 3, 58, 58); }
}), 9, 6);

// =============================================================== KITCHEN (night, 1940 home)

// ------------------------------------------------------------------ shared Hanoi helpers
const cv = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
const memoM = new Map<string, any>();
const M = <T,>(k: string, f: () => T): T => { if (!memoM.has(k)) memoM.set(k, f()); return memoM.get(k); };

/** side-view cartoon rat sprite (black ink), with or without tail */
const ratMat = (tail: boolean) => M(`rat|${tail}`, () => {
  const map = cv(512, 256, (c) => {
    const ink = (f: string, w = 9, path: () => void) => { c.beginPath(); path(); c.fillStyle = f; c.fill(); c.lineWidth = w; c.strokeStyle = "#000"; c.lineJoin = "round"; c.stroke(); };
    if (tail) ink("#f2a7b4", 7, () => { c.moveTo(118, 170); c.bezierCurveTo(60, 160, 40, 220, 8, 200); c.lineTo(10, 188); c.bezierCurveTo(40, 204, 56, 146, 122, 154); c.closePath(); });
    else { ink("#f2a7b4", 6, () => c.ellipse(116, 166, 16, 13, 0, 0, 7)); ink("#f4f0e6", 4, () => c.rect(104, 156, 14, 20)); }
    for (const x of [180, 330]) ink("#f2a7b4", 6, () => c.ellipse(x, 222, 26, 14, 0, 0, 7));
    ink("#8e8e9c", 9, () => { c.moveTo(120, 170); c.bezierCurveTo(120, 80, 300, 60, 380, 120); c.quadraticCurveTo(470, 150, 486, 178); c.quadraticCurveTo(420, 216, 300, 212); c.quadraticCurveTo(160, 220, 120, 170); });
    ink("#9a9aa6", 8, () => c.ellipse(370, 96, 40, 40, 0, 0, 7));
    c.fillStyle = "#f2a7b4"; c.beginPath(); c.ellipse(370, 98, 24, 24, 0, 0, 7); c.fill();
    c.fillStyle = "#000"; c.beginPath(); c.ellipse(420, 140, 11, 15, 0, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.ellipse(416, 134, 4, 4, 0, 0, 7); c.fill();
    ink("#f07c92", 5, () => c.ellipse(488, 178, 12, 10, 0, 0, 7));
    c.lineWidth = 3; c.strokeStyle = "#000"; for (const d of [-10, 0, 10]) { c.beginPath(); c.moveTo(478, 182); c.lineTo(510, 176 + d * 1.6); c.stroke(); }
  });
  return new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, transparent: false, roughness: 0.85, side: THREE.DoubleSide, emissive: new THREE.Color("#ffffff"), emissiveMap: map, emissiveIntensity: 0.07 });
});
/** a rat sprite that yaw-faces the camera; dir=-1 mirrors it (runs left) */
const Rat: React.FC<{ p: V3; s?: number; tail?: boolean; dir?: number; hop?: number }> = ({ p, s = 1, tail = true, dir = 1, hop = 0 }) => {
  const reg = (o: THREE.Group | null) => { if (o) { o.userData.billboard = true; billboards.add(o); } };
  const y = Math.abs(Math.sin(hop)) * 0.06 * s;
  return <group position={[p[0], p[1] + y, p[2]]} ref={reg}>
    <mesh position={[0, 0.25 * s, 0]} scale={[dir * s, s, 1]} material={ratMat(tail)} castShadow userData={{ cutout: true }}><planeGeometry args={[1.0, 0.5]} /></mesh>
  </group>;
};
/** n rats scattered over a strip, running along x */
const RatRun: React.FC<{ n: number; x0: number; x1: number; y: number; z0: number; z1: number; t: number; speed?: number; tail?: boolean; s?: number; seed?: number }> = ({ n, x0, x1, y, z0, z1, t, speed = 1.2, tail = true, s = 0.55, seed = 1 }) => (
  <>{Array.from({ length: n }).map((_, i) => {
    const r = rand(seed * 31 + i), dir = rand(seed * 17 + i) > 0.5 ? 1 : -1, L = x1 - x0;
    const x = x0 + ((((r * L + dir * t * speed * (0.7 + r * 0.6)) % L) + L) % L);
    return <Rat key={i} p={[x, y, z0 + rand(seed * 7 + i) * (z1 - z0)]} s={s * (0.8 + r * 0.4)} tail={tail} dir={dir} hop={t * 14 + i} />;
  })}</>
);
const sceneSign = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, emissive = 0) => M(`sg|${key}|${emissive}`, () => {
  const map = cv(w, h, draw);
  return new THREE.MeshStandardMaterial({ map, roughness: 0.85, emissive: new THREE.Color(emissive ? "#ffffff" : "#000000"), emissiveMap: emissive ? map : null, emissiveIntensity: emissive });
});
const Coin: React.FC<{ p: V3; t: number; s?: number }> = ({ p, t, s = 1 }) => (
  <group position={p} rotation={[0, t * 7, 0]} scale={s}>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={glow("#ffc94a", 1.2)}><cylinderGeometry args={[0.22, 0.22, 0.04, 28]} /></mesh>
    <mesh position={[0, 0, 0.03]} material={haloMat("#ffd060", 0.45)}><planeGeometry args={[1.1, 1.1]} /></mesh>
  </group>
);


// ------------------------------------------------------------------ the map (drawn in code)
const mapMat = (agloe: boolean, circled: boolean, key = "") => sceneSign(`map|${agloe}|${circled}|${key}`, 1024, 768, (c) => {
  c.fillStyle = "#efe4c4"; c.fillRect(0, 0, 1024, 768);
  for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(140,110,60,${rand(i) * 0.06})`; c.fillRect(rand(i + 1) * 1024, rand(i + 2) * 768, 6, 6); }
  c.fillStyle = "#cfe0b0"; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(rand(i + 20) * 1024, rand(i + 30) * 768, 90 + rand(i) * 120, 60 + rand(i + 3) * 80, rand(i) * 3, 0, 7); c.fill(); }
  c.strokeStyle = "#5a8ad0"; c.lineWidth = 10; c.beginPath(); c.moveTo(-10, 520); c.bezierCurveTo(260, 420, 420, 700, 700, 560); c.bezierCurveTo(860, 480, 940, 620, 1040, 600); c.stroke();
  const road = (pts: number[][], w: number, col: string) => { c.strokeStyle = "#000"; c.lineWidth = w + 6; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  road([[0, 300], [380, 330], [620, 250], [1024, 280]], 14, "#e8503a");
  road([[540, 0], [520, 290], [560, 768]], 14, "#e8503a");
  road([[100, 768], [300, 520], [520, 290]], 7, "#f4d04a");
  road([[620, 250], [800, 100], [900, 0]], 7, "#f4d04a");
  const town = (x: number, y: number, name: string, big = false) => { c.fillStyle = "#000"; c.beginPath(); c.arc(x, y, big ? 14 : 9, 0, 7); c.fill(); c.fillStyle = "#1a2a4a"; c.font = `800 ${big ? 38 : 30}px Georgia, serif`; c.fillText(name, x + 18, y - 12); };
  town(160, 316, "Roscoe", true); town(860, 280, "Walton"); town(300, 560, "Lew Beach"); town(760, 140, "Downsville");
  if (agloe) { c.fillStyle = "#000"; c.beginPath(); c.arc(520, 290, 10, 0, 7); c.fill(); c.fillStyle = "#8a1e22"; c.font = "900 44px Georgia, serif"; c.fillText("Agloe", 540, 270); }
  if (circled) { c.strokeStyle = "#d02020"; c.lineWidth = 10; c.beginPath(); c.ellipse(590, 270, 110, 60, -0.1, 0, 7); c.stroke(); }
  c.strokeStyle = "#3a2a1a"; c.lineWidth = 10; c.strokeRect(8, 8, 1008, 752);
  c.fillStyle = "#3a2a1a"; c.font = "800 34px Georgia, serif"; c.fillText(key === "rival" ? "ROAD MAP — NEW YORK" : "NEW YORK STATE — ROAD MAP", 30, 740);
});
const MouseTrap: React.FC<{ p: V3; s?: number; snap?: number }> = ({ p, s = 1, snap = 0 }) => <group position={p} scale={s}>
  <Box p={[0, 0.02, 0]} s={[0.5, 0.04, 0.26]} m={paint("#c8a060")} />
  <mesh position={[0.06, 0.05, 0]} rotation={[0, 0, -snap * 2.6]} material={paint("#9aa0a6", { metal: 0.8, rough: 0.3 })}><torusGeometry args={[0.1, 0.01, 4, 12, Math.PI]} /></mesh>
  <Box p={[-0.12, 0.06, 0]} s={[0.08, 0.04, 0.08]} m={paint("#f2c84a")} />
  <Cyl p={[-0.12, 0.2, 0]} r1={0.005} h={0.24} m={paint("#3a3a3a")} />
  <mesh position={[-0.06, 0.28, 0]} material={sceneSign("flag", 128, 64, (c) => { c.fillStyle = "#c4242c"; c.fillRect(0, 0, 128, 64); c.fillStyle = "#fff"; c.font = "900 30px Arial Black"; c.textAlign = "center"; c.fillText("AGLOE", 64, 44); })}><planeGeometry args={[0.13, 0.065]} /></mesh>
</group>;

// =============================================================== OFFICE (General Drafting, 1930s, night)
const plaster = (col: string, key: string) => tiled(`pl|${key}`, decal(`pl|${key}`, 128, 128, (c) => { c.fillStyle = col; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(60,40,20,${rand(i) * 0.06})`; c.fillRect(rand(i + 1) * 128, rand(i + 2) * 128, 4, 4); } }), 5, 3);
const Lamp: React.FC<{ p: V3; on?: number; col?: string }> = ({ p, on = 1, col = "#2f6a4a" }) => <group position={p}>
  <Cyl p={[0, 0.25, 0]} r1={0.02} h={0.5} m={paint("#b89a50", { metal: 0.7 })} />
  <Cyl p={[0, 0.02, 0]} r1={0.1} h={0.04} m={paint("#b89a50", { metal: 0.7 })} />
  <mesh position={[0, 0.52, 0.06]} rotation={[0.5, 0, 0]} material={paint(col)} castShadow><coneGeometry args={[0.17, 0.16, 16, 1, true]} /></mesh>
  <mesh position={[0, 0.47, 0.1]} material={glow("#ffd890", 1.4 * on)}><sphereGeometry args={[0.05, 8, 6]} /></mesh>
</group>;
const OfficeStatic = React.memo(() => <>
  <mesh rotation={[-Math.PI / 2, 0, 0]} material={tiled("ofl", planks(), 4, 4)} receiveShadow><planeGeometry args={[12, 9]} /></mesh>
  <Box p={[0, 2.3, -3]} s={[12, 4.6, 0.2]} m={plaster("#b8a888", "office")} />
  <Box p={[-4.6, 2.3, 0]} s={[0.2, 4.6, 7]} m={plaster("#b8a888", "office")} />
  <Box p={[0, 0.5, -2.88]} s={[12, 1.0, 0.06]} m={paint("#4a3020")} />
  {/* wall maps, window with city at night, clock, map-roll shelf, globe */}
  <mesh position={[-1.8, 2.6, -2.86]} material={mapMat(false, false, "wall1")}><planeGeometry args={[1.6, 1.2]} /></mesh>
  <WindowFrame p={[2.4, 2.5, -2.88]} w={1.5} h={1.8} pane={sceneSign("cityw", 256, 300, (c) => { const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, "#1e2660"); g.addColorStop(1, "#5a4a8a"); c.fillStyle = g; c.fillRect(0, 0, 256, 300); for (let i = 0; i < 9; i++) { const x = i * 30, h = 80 + rand(i) * 140; c.fillStyle = "#141834"; c.fillRect(x, 300 - h, 28, h); c.fillStyle = "#ffd890"; for (let k = 0; k < 10; k++) if (rand(i * 10 + k) > 0.55) c.fillRect(x + 4 + (k % 3) * 8, 300 - h + 10 + Math.floor(k / 3) * 18, 4, 6); } }, 0.6)} />
  <mesh position={[0.3, 3.7, -2.86]} material={sceneSign("clock", 128, 128, (c) => { c.fillStyle = "#f2ead2"; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.lineWidth = 6; c.strokeStyle = "#000"; c.stroke(); c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 22); c.moveTo(64, 64); c.lineTo(94, 74); c.stroke(); })}><circleGeometry args={[0.28, 24]} /></mesh>
  <Shelf p={[-3.8, 1.2, -2.6]} w={1.4} rows={3} seed={7} />
  {Array.from({ length: 9 }).map((_, i) => <Cyl key={i} p={[-4.3 + (i % 3) * 0.18, 0.25 + Math.floor(i / 3) * 0.02, -1.6 + Math.floor(i / 3) * 0.2]} r1={0.06} h={0.9} rot={[0, 0, Math.PI / 2]} m={paint(i % 2 ? "#efe4c4" : "#e2d4a8")} />)}
  <group position={[3.6, 0, -2.2]}><Cyl p={[0, 0.5, 0]} r1={0.04} h={1.0} m={paint("#6a4228")} /><mesh position={[0, 1.25, 0]} material={paint("#4a7ab0")}><sphereGeometry args={[0.3, 18, 14]} /></mesh></group>
  {/* drafting table, tilted, with the map */}
  <Box p={[0.2, 0.35, -0.8]} s={[2.3, 0.7, 0.9]} m={paint("#6a4228", { rough: 0.6 })} />
  <Lamp p={[-1.0, 1.0, -1.3]} /><Lamp p={[1.4, 1.0, -1.3]} col="#2f4a6a" />
  <Pendant p={[0.2, 4.4, -0.4]} cord={1.4} shade="#e8dcc0" />
</>);
const Office: React.FC<{ t: number }> = ({ t }) => {
  const o2 = SHOTS.find((x) => x.id === "office2")!, tr = SHOTS.find((x) => x.id === "trap")!;
  const shot = t >= tr.from - 0.2 ? 2 : t >= o2.from - 0.2 ? 1 : 0;
  const agloeOn = t > o2.to - 1.1; // the name appears when it is spoken
  const ut = clamp((t - tr.from) / (tr.to - tr.from));
  return (
    <SetRoot id="office">
      <hemisphereLight args={["#7080d0", "#5a3a2a", 0.75]} />
      <Key p={[-4, 6, 5]} color="#a8b8ff" intensity={1.1} size={7} target={[0.2, 1, -1]} />
      <Spot p={[0.2, 3.0, -0.4]} target={[0.2, 1.0, -0.8]} color="#ffbe70" intensity={6} angle={1.0} distance={10} />
      <OfficeStatic />
      {/* drafting board tilted toward the camera, the map on it, the trap on the map */}
      <group position={[0.2, 1.12, -0.8]} rotation={[0.55, 0, 0]}>
        <Box p={[0, 0, 0]} s={[2.5, 0.06, 1.5]} m={paint("#7a5032")} />
        <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mapMat(agloeOn || shot === 2, shot === 2 && ut > 0.55)}><planeGeometry args={[2.3, 1.36]} /></mesh>
        {shot === 2 && <MouseTrap p={[0.3, 0.04, 0.16]} s={0.8} snap={smooth(clamp((ut - 0.6) / 0.08))} />}
      </group>
      {/* trap close-up: an invisible focus marker on the map (depth of field focuses on the nearest "billboard" + 1 m) */}
      {shot === 2 && <group position={[0.3, 0.12, -0.85]} ref={(o) => { if (o) { o.userData.billboard = true; billboards.add(o); } }} />}
      {shot < 2 && <Character kind="drafter" position={[-0.75, 0, -1.75]} expression={exAt(t, [[0, "neutral"], [1.2, "smug"], [o2.from + 0.3, "talk"], [o2.to - 1.1, "grin"], [tr.from + 0.4, "smug"]])} armR={shot === 1 ? 1.1 + Math.sin(t * 9) * 0.12 : 0.5} armL={0.3} bounce={t * 1.5} />}
      {shot < 2 && <Character kind="drafter2" position={[1.15, 0, -1.75]} expression={exAt(t, [[0, "smile"], [1.8, "grin"], [o2.from, "talk"], [tr.from + 0.5, "smug"]])} armL={shot === 2 ? 1.6 : 0.5} armR={0.4} bounce={t * 1.7} />}
    </SetRoot>
  );
};

// =============================================================== RIVAL (cold blue office of the competitor)
const RivalStatic = React.memo(() => <>
  <mesh rotation={[-Math.PI / 2, 0, 0]} material={tiled("rfl", decal("rfl", 128, 128, (c) => { c.fillStyle = "#3a3a4a"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#4a4a5e"; c.fillRect(0, 0, 64, 64); c.fillRect(64, 64, 64, 64); }), 6, 6)} receiveShadow><planeGeometry args={[12, 9]} /></mesh>
  <Box p={[0, 2.3, -3]} s={[12, 4.6, 0.2]} m={plaster("#5a6a8a", "rival")} />
  <Box p={[-4.6, 2.3, 0]} s={[0.2, 4.6, 7]} m={plaster("#5a6a8a", "rival")} />
  {[-3, -1, 1, 3].map((x, i) => <Box key={x} p={[x, 2.3, -2.86]} s={[0.12, 4.6, 0.1]} m={paint("#3a4560")} />)}
  <mesh position={[-1.9, 2.6, -2.84]} material={mapMat(true, false, "rival")}><planeGeometry args={[1.8, 1.35]} /></mesh>
  <mesh position={[1.9, 3.3, -2.84]} material={sceneSign("rivsign", 512, 128, (c) => { c.fillStyle = "#1c1c26"; c.fillRect(0, 0, 512, 128); c.fillStyle = "#e9c24a"; c.font = "900 64px Georgia, serif"; c.textAlign = "center"; c.fillText("MAPS & CO.", 256, 88); }, 0.3)}><planeGeometry args={[1.8, 0.45]} /></mesh>
  <Box p={[0.3, 0.85, -0.9]} s={[2.6, 0.1, 1.1]} m={paint("#2a2026", { rough: 0.4 })} />
  <Box p={[0.3, 0.42, -0.9]} s={[2.5, 0.8, 1.0]} m={paint("#241c22", { rough: 0.5 })} />
  <Lamp p={[1.3, 0.9, -1.2]} col="#6a2a2a" />
  <Box p={[-3.8, 0.9, -2.4]} s={[0.9, 1.8, 0.6]} m={paint("#3a4a5a", { metal: 0.4 })} />
  <Pendant p={[0.3, 4.4, -0.4]} cord={1.2} shade="#c8d0e0" />
</>);
const Rival: React.FC<{ t: number }> = ({ t }) => {
  const r2 = SHOTS.find((x) => x.id === "rival2")!; const second = t >= r2.from - 0.2; const lt = t - r2.from;
  return (
    <SetRoot id="rival">
      <hemisphereLight args={["#6a7ad8", "#3a3a4a", 0.75]} />
      <Key p={[4, 6, 5]} color="#b8c8ff" intensity={1.3} size={7} target={[0.3, 1, -1]} />
      <Spot p={[0.3, 3.0, -0.4]} target={[0.3, 0.9, -0.9]} color="#ffd0a0" intensity={9} angle={1.0} distance={10} />
      <RivalStatic />
      <mesh position={[0.3, 0.91, -0.9]} rotation={[-Math.PI / 2, 0, 0.05]} material={mapMat(true, false, "rival")}><planeGeometry args={[1.5, 0.9]} /></mesh>
      <Character kind="rival" position={[0.6, 0, -1.6]} expression={second ? exAt(lt, [[-9, "talk"], [1.2, "smug"]]) : exAt(t, [[0, "smug"], [S0("rival") + 1.2, "grin"]])} armR={second ? 1.0 : 0.4} armL={second ? 1.0 : 0.3} holdR={second ? "none" : "paper"} bounce={t * 1.4} />
      {second && <Character kind="drafter" position={[-1.7, 0, 0.3]} expression={exAt(lt, [[-9, "talk"], [0.6, "surprised"], [1.4, "shocked"]])} armR={2.0} armL={0.4} bounce={t * 1.8} />}
    </SetRoot>
  );
};

// =============================================================== CROSS (Catskills crossroads at dusk; shots cross, store, finale)
const dirt = () => tiled("dirt", decal("dirt", 256, 256, (c) => { c.fillStyle = "#9a7a52"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 600; i++) { c.fillStyle = `rgba(${rand(i) > 0.5 ? "60,40,20" : "200,170,120"},${rand(i + 5) * 0.15})`; c.fillRect(rand(i + 1) * 256, rand(i + 2) * 256, 4, 3); } }), 2, 10);
const Hill: React.FC<{ p: V3; s: V3; c: string }> = ({ p, s, c }) => <mesh position={p} scale={s} material={paint(c)}><sphereGeometry args={[1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>;
const Car: React.FC<{ p: V3; r?: number }> = ({ p, r = 0 }) => <group position={p} rotation={[0, r, 0]}>
  <Box p={[0, 0.55, 0]} s={[2.2, 0.5, 1.1]} m={paint("#2a3a5a", { rough: 0.4, metal: 0.3 })} />
  <Box p={[-0.2, 1.0, 0]} s={[1.1, 0.5, 1.0]} m={paint("#2a3a5a", { rough: 0.4, metal: 0.3 })} />
  <Box p={[0.36, 1.0, 0]} s={[0.04, 0.42, 0.9]} m={paint("#9fc0d8", { rough: 0.1, metal: 0.4 })} />
  {[[-0.7, 0.55], [0.7, 0.55], [-0.7, -0.55], [0.7, -0.55]].map(([x, z], i) => <mesh key={i} position={[x, 0.3, z]} rotation={[Math.PI / 2, 0, 0]} material={paint("#1a1a1a")}><cylinderGeometry args={[0.3, 0.3, 0.16, 16]} /></mesh>)}
  {[-0.35, 0.35].map((z) => <mesh key={z} position={[1.11, 0.62, z]} material={glow("#ffe0a0", 1.3)}><sphereGeometry args={[0.08, 8, 6]} /></mesh>)}
</group>;
const CrossStatic = React.memo(() => <>
  <mesh rotation={[-Math.PI / 2, 0, 0]} material={tiled("cgrass", grass(), 12, 12)} receiveShadow><planeGeometry args={[60, 60]} /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -5]} material={dirt()} receiveShadow><planeGeometry args={[2.6, 50]} /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.012, -1]} material={dirt()} receiveShadow><planeGeometry args={[2.4, 50]} /></mesh>
  {/* the shop "Agloe" with porch */}
  <group position={[3.2, 0, -3.6]}>
    <Box p={[0, 1.3, 0]} s={[3.4, 2.6, 2.6]} m={tiled("shopwall", planks(), 3, 2)} />
    <mesh position={[0, 3.0, 0]} rotation={[0, Math.PI / 4, 0]} material={paint("#6a3a2a")} castShadow><coneGeometry args={[2.7, 1.2, 4]} /></mesh>
    <Box p={[0, 0.12, 1.7]} s={[3.6, 0.24, 0.9]} m={paint("#7a5a3a")} />
    {[-1.6, 1.6].map((x) => <Cyl key={x} p={[x, 1.2, 2.05]} r1={0.06} h={2.2} m={paint("#e8dcc0")} />)}
    <Box p={[0, 2.35, 2.05]} s={[3.6, 0.12, 0.9]} m={paint("#6a3a2a")} />
    <mesh position={[0, 2.0, 1.32]} material={sceneSign("shopsign", 512, 128, (c) => { c.fillStyle = "#f2e6c4"; c.fillRect(0, 0, 512, 128); c.strokeStyle = "#000"; c.lineWidth = 10; c.strokeRect(5, 5, 502, 118); c.fillStyle = "#8a1e22"; c.font = "900 86px Georgia, serif"; c.textAlign = "center"; c.fillText("AGLOE", 256, 96); }, 0.2)}><planeGeometry args={[2.4, 0.6]} /></mesh>
    <Box p={[-0.6, 0.95, 1.31]} s={[0.7, 1.5, 0.04]} m={paint("#3a2a1a")} />
    <mesh position={[0.8, 1.2, 1.31]} material={glow("#ffc070", 1.1)}><planeGeometry args={[0.9, 0.7]} /></mesh>
    <Barrel p={[1.4, 0.24, 1.8]} s={0.6} c="#7a5a3a" />
    <Crate p={[-1.4, 0.24, 1.8]} s={0.5} />
  </group>
  {/* signpost at the crossing */}
  <group position={[-1.6, 0, 0.9]}>
    <Cyl p={[0, 1.2, 0]} r1={0.06} h={2.4} m={paint("#6a4a2a")} />
    <mesh position={[0.45, 2.1, 0]} material={sceneSign("arrowR", 256, 64, (c) => { c.fillStyle = "#f2e6c4"; c.beginPath(); c.moveTo(0, 0); c.lineTo(220, 0); c.lineTo(256, 32); c.lineTo(220, 64); c.lineTo(0, 64); c.fill(); c.fillStyle = "#1a1a1a"; c.font = "800 36px Georgia"; c.fillText("ROSCOE", 18, 46); })}><planeGeometry args={[0.9, 0.22]} /></mesh>
    <mesh position={[-0.45, 1.8, 0]} material={sceneSign("arrowL", 256, 64, (c) => { c.fillStyle = "#f2e6c4"; c.beginPath(); c.moveTo(36, 0); c.lineTo(256, 0); c.lineTo(256, 64); c.lineTo(36, 64); c.lineTo(0, 32); c.fill(); c.fillStyle = "#1a1a1a"; c.font = "800 36px Georgia"; c.fillText("WALTON", 60, 46); })}><planeGeometry args={[0.9, 0.22]} /></mesh>
  </group>
  {/* telegraph poles, fence, autumn trees, hills */}
  {[-6, -14, -22].map((z) => <group key={z} position={[-2.2, 0, z]}><Cyl p={[0, 2.5, 0]} r1={0.08} h={5} m={paint("#5a4030")} /><Box p={[0, 4.6, 0]} s={[1.2, 0.08, 0.08]} m={paint("#5a4030")} /></group>)}
  {Array.from({ length: 8 }).map((_, i) => <Box key={i} p={[-4 - i * 1.2, 0.5, 2.5]} s={[1.1, 0.06, 0.06]} m={paint("#8a6a4a")} />)}
  {[[-6, -4, "#c8642a"], [-8, -10, "#d8963a"], [7, -9, "#b8462a"], [9, -3, "#d8a03a"], [-11, -16, "#a8562a"], [12, -15, "#c8782a"]].map(([x, z, c], i) => <Tree key={i} p={[x as number, 0, z as number]} s={1.3} c={c as string} />)}
  <Hill p={[-18, 0, -40]} s={[22, 9, 10]} c="#5a6a8a" /><Hill p={[16, 0, -46]} s={[26, 11, 10]} c="#4e5e80" /><Hill p={[0, 0, -55]} s={[30, 14, 10]} c="#46567a" />
  <GradientSky top="#2a2a6a" mid="#7a5a8a" horizon="#f0a070" />
  <Clouds p={[0, 24, -70]} n={6} seed={5} c="#8a6a9a" />
  <Car p={[-0.4, 0, -9]} r={Math.PI / 2} />
</>);
const Cross: React.FC<{ t: number }> = ({ t }) => {
  const st = SHOTS.find((x) => x.id === "store")!, fin = SHOTS.find((x) => x.id === "finale")!;
  const phase = t >= fin.from - 0.2 ? 2 : t >= st.from - 0.2 ? 1 : 0;
  const ft = t - fin.from;
  return (
    <SetRoot id="cross">
      <hemisphereLight args={["#8a8ae0", "#6a5a3a", 0.85]} />
      <Key p={[-8, 6, 4]} color="#ffc890" intensity={1.8} size={9} target={[1.5, 0.5, -2.5]} />
      <pointLight position={[4.6, 1.5, -1.2]} color="#ffb060" intensity={6} distance={7} decay={1.6} />
      <CrossStatic />
      <Character kind="keeper" position={[4.35, 0.24, -1.85]} scale={0.95} expression={phase === 0 ? exAt(t, [[0, "smile"], [S0("cross") + 1.4, "grin"]]) : phase === 1 ? "talk" : exAt(ft, [[-9, "smile"], [1.2, "grin"]])} armR={phase === 1 ? 1.5 : 0.6} holdR={phase >= 1 ? "paper" : "none"} armL={0.3} bounce={t * 1.6} />
      {phase === 2 && <>
        <Character kind="drafter" position={[0.2, 0, 0.4]} expression={exAt(ft, [[-9, "shocked"], [1.0, "stunned"]])} armR={0.3} armL={0.3} bounce={t * 1.2} />
        <Character kind="drafter2" position={[1.3, 0, 0.7]} scale={0.95} expression={exAt(ft, [[-9, "surprised"], [1.2, "stunned"]])} armR={2.3} armL={0.3} bounce={t * 1.3} />
      </>}
    </SetRoot>
  );
};

export const SET_FOG: Record<string, THREE.Fog | null> = {
  office: new THREE.Fog("#2a3060", 10, 40),
  rival: new THREE.Fog("#222a50", 10, 40),
  cross: new THREE.Fog("#6a5a8a", 20, 90),
};

export const World: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Office t={t} />
    <Rival t={t} />
    <Cross t={t} />
  </>
);
