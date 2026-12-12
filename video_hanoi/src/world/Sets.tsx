// WORLD sets for video 2 (Hanoi 1902 rat bounty). Same lighting recipe and helpers as video 1.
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

// =============================================================== SEWER (shots sewer, sewer2)
const brickVault = () => tiled("vault", brick(), 10, 3);
const SewerStatic = React.memo(() => {
  const ribs = [-27, -24, -21, -18, -15, -12, -9, -6, -3, 0, 3, 6, 9, 12];
  return <>
    {/* barrel vault over the channel */}
    <mesh position={[0, 0.3, -8]} rotation={[Math.PI / 2, 0, 0]} material={brickVault()} receiveShadow>
      <cylinderGeometry args={[2.9, 2.9, 44, 28, 1, true, Math.PI / 2, Math.PI]} />
    </mesh>
    {ribs.map((z) => <mesh key={z} position={[0, 0.3, z]} material={paint("#6e4a3a")} castShadow><torusGeometry args={[2.86, 0.13, 6, 24, Math.PI]} /></mesh>)}
    {/* walkways + kerbs */}
    {[-1, 1].map((sd) => <React.Fragment key={sd}>
      <Box p={[sd * 1.95, 0.15, -8]} s={[1.3, 0.3, 44]} m={tiled("walk", planks(), 2, 22)} />
      <Box p={[sd * 1.3, 0.2, -8]} s={[0.08, 0.4, 44]} m={paint("#5a4a40")} />
      <Cyl p={[sd * 2.55, 1.9, -8]} r1={0.12} h={44} rot={[Math.PI / 2, 0, 0]} m={paint("#4e5a5e", { metal: 0.5, rough: 0.5 })} />
      <Cyl p={[sd * 2.45, 2.25, -8]} r1={0.07} h={44} rot={[Math.PI / 2, 0, 0]} m={paint("#7a5a3a", { metal: 0.4 })} />
    </React.Fragment>)}
    {/* murky water channel */}
    <mesh position={[0, 0.04, -8]} rotation={[-Math.PI / 2, 0, 0]} material={paint("#17363a", { rough: 0.55, metal: 0.0, raw: true })} receiveShadow><planeGeometry args={[2.6, 44]} /></mesh>
    {Array.from({ length: 14 }).map((_, i) => <mesh key={i} position={[(rand(i) - 0.5) * 2, 0.05, -rand(i + 9) * 28]} rotation={[-Math.PI / 2, 0, 0]} material={paint("#3a6a5a", { rough: 0.6 })}><circleGeometry args={[0.08 + rand(i + 3) * 0.12, 10]} /></mesh>)}
    {/* back: manhole shaft light + ladder */}
    <Box p={[0, 1.6, -29.5]} s={[5.8, 3.2, 0.3]} m={brickVault()} />
    <mesh position={[0, 3.0, -27]} material={haloMat("#bcd8ff", 0.35)}><planeGeometry args={[2.2, 5]} /></mesh>
    {[0, 1, 2, 3, 4, 5].map((i) => <Box key={i} p={[1.9, 0.6 + i * 0.4, 1.2]} s={[0.5, 0.04, 0.04]} m={paint("#3a3a3a", { metal: 0.6 })} />)}
    {/* caged wall lamps */}
    {[-20, -11, -3].map((z, i) => <React.Fragment key={z}>
      <mesh position={[i % 2 ? 2.5 : -2.5, 2.4, z]} material={glow("#ffb85a", 1.6)}><sphereGeometry args={[0.13, 10, 8]} /></mesh>
      <mesh position={[i % 2 ? 2.4 : -2.4, 2.4, z]} material={haloMat("#ffa040", 0.45)}><planeGeometry args={[1.4, 1.4]} /></mesh>
      <pointLight position={[i % 2 ? 2.1 : -2.1, 2.3, z]} color="#ffae55" intensity={7} distance={9} decay={1.7} />
    </React.Fragment>)}
    {/* warning sign + bucket of tails */}
    <mesh position={[-2.6, 1.4, -1.6]} rotation={[0, Math.PI / 2, 0]} material={sceneSign("egout", 256, 128, (c) => { c.fillStyle = "#e8dcb8"; c.fillRect(0, 0, 256, 128); c.strokeStyle = "#000"; c.lineWidth = 8; c.strokeRect(4, 4, 248, 120); c.fillStyle = "#1a2a4a"; c.font = "900 44px Arial Black, sans-serif"; c.textAlign = "center"; c.fillText("ÉGOUT", 128, 60); c.font = "700 26px Arial, sans-serif"; c.fillText("Rue Paul Bert", 128, 100); })}><planeGeometry args={[0.9, 0.45]} /></mesh>
    <Cyl p={[-1.6, 0.52, 0.6]} r1={0.22} r2={0.18} h={0.45} m={paint("#6a6e72", { metal: 0.5 })} />
    {Array.from({ length: 6 }).map((_, i) => <mesh key={i} position={[-1.6 + (rand(i) - 0.5) * 0.2, 0.78, 0.6 + (rand(i + 4) - 0.5) * 0.2]} rotation={[0.3, i, 1.2]} material={paint("#f2a7b4", { raw: true })}><torusGeometry args={[0.1, 0.012, 4, 10, 2.4]} /></mesh>)}
  </>;
});
const Sewer: React.FC<{ t: number }> = ({ t }) => {
  const s1 = SHOTS.find((x) => x.id === "sewer")!, s2 = SHOTS.find((x) => x.id === "sewer2")!;
  const second = t >= s2.from - 0.3;
  const u = clamp((t - s1.from) / (s1.to - s1.from));
  const nRats = second ? 7 : 5 + Math.floor(u * 16); // "the more they killed, the more there were"
  const coinOn = !second && t > s1.to - 1.3;
  const lt = t - s2.from;
  return (
    <SetRoot id="sewer">
      <hemisphereLight args={["#5f7ac8", "#3a3a2e", 0.7]} />
      <Key p={[3, 6, 5]} color="#b8c8ff" intensity={0.9} size={6} target={[-0.5, 0.5, -1]} />
      <pointLight position={[-1.1, 1.6, 0.7]} color="#ffbe6a" intensity={6} distance={6} decay={1.6} />
      <SewerStatic />
      {!second && <>
        <Character kind="catcher" position={[-1.75, 0.3, -0.2]} expression={exAt(t, [[0, "smug"], [s1.from + 1.6, "grin"], [s1.to - 1.3, "surprised"]])} armR={1.9 + Math.sin(t * 5) * 0.1} holdR="tail" armL={0.4} bounce={t * 1.6} />
        <RatRun n={Math.ceil(nRats / 2)} x0={1.4} x1={2.5} y={0.3} z0={-6} z1={0.5} t={t} speed={0.4} seed={3} s={0.85} />
        <RatRun n={Math.floor(nRats / 2)} x0={-1.1} x1={1.1} y={0.04} z0={-6} z1={1.5} t={t} speed={0.9} seed={5} s={0.85} />
        {coinOn && <Coin p={[-0.9, 2.2, 0.6]} t={t * 0.45} s={1.2 + clamp((t - (s1.to - 1.3)) * 4) * 0.4} />}
      </>}
      {second && <>
        <Character kind="catcher" position={[-1.75, 0.3, -0.2]} expression={exAt(lt, [[-9, "smug"], [0.5, "grin"], [1.5, "smug"]])} armR={1.6} holdR="tail" armL={0.7 + Math.sin(t * 3) * 0.1} bounce={t * 1.4} />
        {/* the released, tailless rat scampers off down the walkway */}
        <Character kind="ratnt" position={[-1.0 + Math.max(0, lt - 0.6) * 1.6, 0.3, -0.4 - Math.max(0, lt - 0.6) * 1.2]} scale={0.48} expression={exAt(lt, [[-9, "scared"], [0.9, "grin"]])} armL={0.5} armR={0.5} bounce={t * 6} />
        <RatRun n={nRats} x0={1.4} x1={2.5} y={0.3} z0={-6} z1={1.5} t={t} speed={0.5} tail={false} seed={8} s={0.85} />
      </>}
    </SetRoot>
  );
};

// =============================================================== VILLA (French bathroom, rat in the toilet)
const tileFloor = () => tiled("tilefloor", decal("tilefloor", 128, 128, (c) => { c.fillStyle = "#e8e2d2"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#2a3550"; c.fillRect(0, 0, 64, 64); c.fillRect(64, 64, 64, 64); }), 8, 8);
const greenWall = () => tiled("greenwall", decal("greenwall", 128, 128, (c) => { c.fillStyle = "#8fb7a2"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#9cc4ae"; for (let i = 0; i < 4; i++) c.fillRect(i * 32 + 4, 0, 10, 128); }), 6, 3);
const wTiles = () => tiled("wtiles", decal("wtiles", 128, 64, (c) => { c.fillStyle = "#f2efe6"; c.fillRect(0, 0, 128, 64); c.strokeStyle = "#b8b4a8"; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, 64); c.stroke(); } c.beginPath(); c.moveTo(0, 32); c.lineTo(128, 32); c.stroke(); }), 8, 2);
const VillaStatic = React.memo(() => <>
  <mesh rotation={[-Math.PI / 2, 0, 0]} material={tileFloor()} receiveShadow><planeGeometry args={[9, 7]} /></mesh>
  <Box p={[0, 2.2, -2.6]} s={[9, 4.4, 0.2]} m={greenWall()} />
  <Box p={[0, 0.6, -2.45]} s={[9, 1.2, 0.08]} m={wTiles()} />
  <Box p={[-3.6, 2.2, 0]} s={[0.2, 4.4, 6]} m={greenWall()} />
  <Box p={[-3.45, 0.6, 0]} s={[0.08, 1.2, 6]} m={wTiles()} />
  {/* window with palm silhouette and moon */}
  <WindowFrame p={[2.1, 2.3, -2.48]} w={1.3} h={1.6} pane={sceneSign("palmwin", 256, 320, (c) => { const g = c.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, "#26306a"); g.addColorStop(1, "#5a4a8a"); c.fillStyle = g; c.fillRect(0, 0, 256, 320); c.fillStyle = "#f4ecc8"; c.beginPath(); c.arc(190, 70, 26, 0, 7); c.fill(); c.fillStyle = "#141a34"; c.fillRect(70, 150, 12, 170); for (let i = 0; i < 6; i++) { c.save(); c.translate(76, 150); c.rotate(-2.6 + i * 0.75); c.beginPath(); c.ellipse(40, 0, 44, 9, 0, 0, 7); c.fill(); c.restore(); } }, 0.5)} curtain="#d8c9a0" />
  {/* old-style toilet: bowl, seat, high tank with chain */}
  <Cyl p={[0, 0.22, -1.7]} r1={0.2} r2={0.26} h={0.44} m={paint("#f6f4ee", { rough: 0.25 })} />
  <Cyl p={[0, 0.47, -1.7]} r1={0.33} r2={0.3} h={0.06} m={paint("#f6f4ee", { rough: 0.25 })} />
  <mesh position={[0, 0.51, -1.7]} rotation={[-Math.PI / 2, 0, 0]} material={paint("#3a5a5a", { rough: 0.1 })}><circleGeometry args={[0.24, 24]} /></mesh>
  <mesh position={[0, 0.52, -1.7]} rotation={[-Math.PI / 2, 0, 0]} material={paint("#6a4228")}><torusGeometry args={[0.29, 0.045, 6, 24]} /></mesh>
  <Box p={[0, 2.35, -2.38]} s={[0.7, 0.36, 0.25]} m={paint("#4a6a5a")} />
  <Cyl p={[0.2, 1.5, -2.32]} r1={0.03} h={1.6} m={paint("#b8a060", { metal: 0.7, rough: 0.3 })} />
  <Cyl p={[0.32, 1.95, -2.3]} r1={0.006} h={0.8} m={paint("#c8c0a0", { metal: 0.8 })} />
  {/* sink + mirror + bathtub */}
  <Box p={[-1.8, 0.9, -2.2]} s={[0.8, 0.12, 0.5]} m={paint("#f6f4ee", { rough: 0.25 })} />
  <Cyl p={[-1.8, 0.45, -2.25]} r1={0.08} h={0.85} m={paint("#f6f4ee", { rough: 0.25 })} />
  <Box p={[-1.8, 1.9, -2.47]} s={[0.7, 0.9, 0.04]} m={paint("#9fb8c8", { rough: 0.1, metal: 0.5 })} />
  <Box p={[-2.7, 0.35, -0.6]} s={[1.0, 0.6, 1.8]} m={paint("#f6f4ee", { rough: 0.25 })} />
  {[-1, 1].map((a) => [-1, 1].map((b) => <Cyl key={a + "" + b} p={[-2.7 + a * 0.4, 0.04, -0.6 + b * 0.8]} r1={0.05} h={0.08} m={paint("#b8a060", { metal: 0.7 })} />))}
  <Pendant p={[0, 4.0, -0.6]} cord={0.7} shade="#e8dcc0" />
  {/* towel rail + towel */}
  <Box p={[1.4, 1.2, -2.42]} s={[0.6, 0.6, 0.06]} m={paint("#c8506a")} />
</>);
const Villa: React.FC<{ t: number }> = ({ t }) => {
  const s = SHOTS.find((x) => x.id === "villa")!; const u = clamp((t - s.from) / (s.to - s.from));
  const rise = smooth(clamp((u - 0.1) / 0.45));
  return (
    <SetRoot id="villa">
      <hemisphereLight args={["#8090d8", "#6a5a4a", 0.8]} />
      <Key p={[3.5, 5, 4]} color="#c8d4ff" intensity={1.1} size={5} target={[0, 0.6, -1.5]} />
      <Spot p={[0, 3.6, -0.6]} target={[0, 0.3, -1.4]} color="#ffc070" intensity={10} angle={1.0} distance={9} />
      <VillaStatic />
      <Character kind="rat" position={[0, -0.55 + rise * 0.95, -1.7]} scale={0.42} expression={exAt(u, [[0, "neutral"], [0.4, "grin"], [0.75, "smug"]])} armL={rise > 0.6 ? 1.5 : 0.3} armR={rise > 0.6 ? 1.5 : 0.3} bounce={t * 3} />
      <Character kind="official" position={[1.15, 0, -1.0]} scale={0.95} expression={exAt(u, [[0, "neutral"], [0.35, "surprised"], [0.55, "shocked"]])} armL={u > 0.5 ? 2.2 : 0.2} armR={u > 0.5 ? 2.2 : 0.2} bounce={t * 1.5} />
    </SetRoot>
  );
};

// =============================================================== OFFICE (bounty office; shots office, office2, finale)
const plaster = () => tiled("plasterwall", decal("plasterwall", 128, 128, (c) => { c.fillStyle = "#e6d6b0"; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(120,90,50,${rand(i) * 0.06})`; c.fillRect(rand(i + 1) * 128, rand(i + 2) * 128, 4, 4); } }), 5, 3);
const bountySign = () => sceneSign("bounty", 512, 320, (c) => {
  c.fillStyle = "#f1e6c6"; c.fillRect(0, 0, 512, 320); c.strokeStyle = "#000"; c.lineWidth = 12; c.strokeRect(6, 6, 500, 308);
  c.fillStyle = "#8a1e22"; c.font = "900 64px Arial Black, sans-serif"; c.textAlign = "center"; c.fillText("PRIME", 256, 80);
  c.fillStyle = "#1a2a4a"; c.font = "900 120px Arial Black, sans-serif"; c.fillText("1 ¢", 256, 200);
  c.font = "800 40px Arial, sans-serif"; c.fillText("PAR QUEUE DE RAT", 256, 270);
});
const plagueSign = () => sceneSign("peste", 256, 360, (c) => {
  c.fillStyle = "#1e1e2a"; c.fillRect(0, 0, 256, 360); c.fillStyle = "#e8d070"; c.font = "900 66px Arial Black, sans-serif"; c.textAlign = "center"; c.fillText("PESTE!", 128, 80);
  c.fillStyle = "#c83a3a"; c.beginPath(); c.arc(128, 200, 70, 0, 7); c.fill(); c.fillStyle = "#1e1e2a"; c.font = "900 120px Arial Black"; c.fillText("☠", 128, 240);
  c.fillStyle = "#e8d070"; c.font = "700 26px Arial"; c.fillText("Tuez les rats", 128, 320);
});
const tailCrate = (p: V3, s = 1, k = 0) => <group key={k} position={p} scale={s}>
  <Crate p={[0, 0, 0]} s={0.6} c="#9a7442" />
  <mesh position={[0, 0.62, 0]} rotation={[-Math.PI / 2, 0, 0]} material={sceneSign("tails", 128, 128, (c) => { c.fillStyle = "#c27a86"; c.fillRect(0, 0, 128, 128); c.strokeStyle = "#f6b8c2"; c.lineWidth = 6; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(rand(i) * 128, rand(i + 1) * 128); c.quadraticCurveTo(rand(i + 2) * 128, rand(i + 3) * 128, rand(i + 4) * 128, rand(i + 5) * 128); c.stroke(); } c.strokeStyle = "#000"; c.lineWidth = 2; c.strokeRect(0, 0, 128, 128); })}><planeGeometry args={[0.56, 0.56]} /></mesh>
</group>;
const OfficeStatic = React.memo(() => <>
  <mesh rotation={[-Math.PI / 2, 0, 0]} material={tiled("ofloor", planks(), 4, 4)} receiveShadow><planeGeometry args={[12, 9]} /></mesh>
  <Box p={[0, 2.3, -3]} s={[12, 4.6, 0.2]} m={plaster()} />
  <Box p={[0, 0.5, -2.88]} s={[12, 1.0, 0.06]} m={paint("#5a3a24")} />
  <Box p={[-4.6, 2.3, 0]} s={[0.2, 4.6, 7]} m={plaster()} />
  <mesh position={[0.3, 2.65, -2.86]} material={bountySign()}><planeGeometry args={[1.8, 1.12]} /></mesh>
  <mesh position={[-2.2, 2.4, -2.86]} material={plagueSign()}><planeGeometry args={[0.8, 1.12]} /></mesh>
  {/* tall green-shuttered window with palm */}
  <WindowFrame p={[2.9, 2.3, -2.88]} w={1.3} h={2.2} pane={sceneSign("palmwin2", 256, 420, (c) => { const g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, "#2a356e"); g.addColorStop(1, "#6a5a90"); c.fillStyle = g; c.fillRect(0, 0, 256, 420); c.fillStyle = "#141a34"; c.fillRect(150, 160, 12, 260); for (let i = 0; i < 7; i++) { c.save(); c.translate(156, 160); c.rotate(-2.8 + i * 0.7); c.beginPath(); c.ellipse(46, 0, 50, 10, 0, 0, 7); c.fill(); c.restore(); } }, 0.5)} />
  {[-1, 1].map((sd) => <Box key={sd} p={[2.9 + sd * 0.95, 2.3, -2.84]} s={[0.55, 2.3, 0.06]} m={paint("#2f6a4a")} />)}
  {/* big desk */}
  <Box p={[0.3, 0.85, -0.9]} s={[2.8, 0.1, 1.1]} m={paint("#6a3e22", { rough: 0.5 })} />
  <Box p={[0.3, 0.42, -0.9]} s={[2.7, 0.8, 1.0]} m={paint("#5a3420", { rough: 0.6 })} />
  <Box p={[0.3, 0.42, -0.38]} s={[2.4, 0.6, 0.02]} m={paint("#7a4a2a")} />
  {/* ledger, stamp, brass scale, inkpot */}
  <Box p={[0.9, 0.93, -0.7]} s={[0.5, 0.05, 0.36]} m={paint("#8a2a2a")} />
  <Box p={[0.9, 0.96, -0.7]} s={[0.46, 0.02, 0.32]} m={paint("#f2ead2")} />
  <Cyl p={[-0.4, 0.98, -0.75]} r1={0.05} h={0.12} m={paint("#3a3a3a")} />
  <Cyl p={[-0.9, 1.05, -0.95]} r1={0.03} h={0.3} m={paint("#c8a040", { metal: 0.7 })} />
  <Box p={[-0.9, 1.2, -0.95]} s={[0.6, 0.02, 0.02]} m={paint("#c8a040", { metal: 0.7 })} />
  {[-1, 1].map((sd) => <Cyl key={sd} p={[-0.9 + sd * 0.28, 1.12, -0.95]} r1={0.1} r2={0.06} h={0.04} m={paint("#c8a040", { metal: 0.7 })} />)}
  {/* filing cabinet, coat stand with helmet, ceiling fan */}
  <Box p={[-3.8, 0.9, -2.4]} s={[0.9, 1.8, 0.6]} m={paint("#5a6a5a", { metal: 0.3 })} />
  {[0, 1, 2].map((i) => <Box key={i} p={[-3.8, 0.4 + i * 0.55, -2.09]} s={[0.4, 0.06, 0.02]} m={paint("#c8b080", { metal: 0.6 })} />)}
  <Shelf p={[-3.6, 2.4, -2.9]} w={1.6} rows={2} seed={4} />
  <Cyl p={[0.3, 4.4, -0.6]} r1={0.03} h={0.6} m={paint("#3a3a3a")} />
  <Pendant p={[1.6, 4.4, 0.2]} cord={1.2} shade="#e8dcc0" />
</>);
const Fan: React.FC<{ t: number }> = ({ t }) => <group position={[0.3, 4.05, -0.6]} rotation={[0, t * 4, 0]}>
  {[0, 1, 2, 3].map((i) => <Box key={i} p={[Math.cos(i * Math.PI / 2) * 0.5, 0, Math.sin(i * Math.PI / 2) * 0.5]} r={[0, -i * Math.PI / 2, 0]} s={[0.9, 0.02, 0.16]} m={paint("#5a3a24")} />)}
</group>;
const Office: React.FC<{ t: number }> = ({ t }) => {
  const o2 = SHOTS.find((x) => x.id === "office2")!, fin = SHOTS.find((x) => x.id === "finale")!;
  const phase = t >= fin.from - 0.25 ? 2 : t >= o2.from - 0.2 ? 1 : 0;
  const u1 = clamp((t - o2.from) / (o2.to - o2.from));
  const crates = phase === 0 ? 0 : phase === 1 ? 1 + Math.floor(u1 * 6) : 0;
  const crateSpots: V3[] = [[-0.6, 0, 0.3], [0.2, 0, 0.5], [1.0, 0, 0.35], [-0.2, 0.6, 0.4], [0.6, 0.6, 0.45], [1.6, 0, 0.6], [-1.3, 0, 0.6]];
  const ft = t - fin.from;
  return (
    <SetRoot id="office">
      <hemisphereLight args={["#7a88d0", "#6a4a34", 0.75]} />
      <Key p={[-4, 6, 5]} color="#ffd8a0" intensity={1.4} size={7} target={[0.3, 1, -1]} />
      <Spot p={[1.6, 3.2, 0.2]} target={[0.3, 0.9, -0.8]} color="#ffbe70" intensity={9} angle={1.0} distance={10} />
      <OfficeStatic />
      <Fan t={t} />
      {phase === 0 && <>
        <Character kind="official" position={[0.3, 0, -1.55]} expression={exAt(t, [[0, "talk"], [S0("office") + 1.4, "smug"]])} armR={2.4 + Math.sin(t * 3) * 0.08} armL={0.3} bounce={t * 1.6} />
        <Character kind="catcher" position={[-2.4, 0, 0.4]} scale={0.95} expression={exAt(t, [[0, "surprised"], [S0("office") + 1.6, "grin"]])} armR={1.4} holdR="tail" bounce={t * 1.8} />
      </>}
      {phase === 1 && <>
        <Character kind="official" position={[0.3, 0, -1.55]} expression={exAt(u1, [[0, "grin"], [0.6, "smile"]])} armR={1.2} armL={1.2} bounce={t * 2} />
        {[0, 1, 2].map((i) => <Character key={i} kind="catcher" position={[-2.0 - i * 0.9, 0, 0.6 + i * 0.5]} scale={0.95} expression={i === 1 ? "smug" : "grin"} armR={1.3 + Math.sin(t * 4 + i) * 0.15} holdR="tail" bounce={t * 1.8 + i} />)}
      </>}
      {phase >= 1 && crateSpots.slice(0, crates).map((p, i) => tailCrate(p, 1, i))}
      {phase === 2 && <>
        <Character kind="official" position={[0.3, 0, -1.55]} expression={exAt(ft, [[-9, "worried"], [0.8, "shocked"], [2.0, "stunned"]])} armR={2.2} armL={2.2} bounce={t * 1.2} />
        <RatRun n={18} x0={-3.5} x1={3.5} y={0} z0={0.0} z1={3.0} t={t} speed={0.9} seed={21} s={0.9} />
        <RatRun n={6} x0={-0.9} x1={1.5} y={0.9} z0={-1.2} z1={-0.5} t={t} speed={0.5} seed={22} s={0.6} />
        <RatRun n={3} x0={-4.2} x1={-3.4} y={1.8} z0={-2.5} z1={-2.3} t={t} speed={0.2} seed={23} s={0.4} />
      </>}
    </SetRoot>
  );
};

// =============================================================== STREET (Hanoi Old Quarter at night)
const facade = (key: string, base: string, sign: string) => sceneSign(`fac|${key}`, 256, 512, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 256, 512);
  c.fillStyle = "rgba(0,0,0,0.08)"; for (let i = 0; i < 40; i++) c.fillRect(rand(i * 3 + key.length) * 256, rand(i * 5) * 512, 18, 8);
  for (const y of [70, 210]) { c.fillStyle = "#2f5a44"; c.fillRect(40, y, 70, 100); c.fillRect(146, y, 70, 100); c.strokeStyle = "#000"; c.lineWidth = 5; c.strokeRect(40, y, 70, 100); c.strokeRect(146, y, 70, 100); c.fillStyle = "#ffd890"; c.fillRect(75, y + 6, 3, 88); }
  c.fillStyle = "#3a2a20"; c.fillRect(0, 186, 256, 12);
  c.fillStyle = "#ffcf7a"; c.fillRect(30, 360, 196, 152); c.fillStyle = "#6a3a20"; for (let i = 0; i < 6; i++) c.fillRect(30 + i * 36, 360, 6, 152);
  c.fillStyle = "#8a1e22"; c.fillRect(10, 316, 236, 40); c.fillStyle = "#f4e2a0"; c.font = "900 30px Arial Black, sans-serif"; c.textAlign = "center"; c.fillText(sign, 128, 346);
}, 0.25);
const StreetStatic = React.memo(() => {
  const houses = [["#e2b850", "HÀNG BẠC"], ["#d58a4a", "PHỞ"], ["#cfc28a", "THUỐC BẮC"], ["#e0a860", "HÀNG MÃ"], ["#b8c48a", "TRÀ"], ["#e2b850", "HÀNG ĐÀO"]];
  return <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]} material={tiled("street", tarmac(), 4, 8)} receiveShadow><planeGeometry args={[7, 30]} /></mesh>
    {[-1, 1].map((sd) => <React.Fragment key={sd}>
      <Box p={[sd * 3.4, 0.1, -6]} s={[1.4, 0.2, 30]} m={tiled("sidewalk", planks(), 1, 12)} />
      {houses.map(([col, sg], i) => {
        const z = 2 - i * 3.6, h = 5.2 + rand(i + (sd > 0 ? 9 : 0)) * 1.6;
        return <group key={i} position={[sd * 4.6, 0, z]}>
          <mesh position={[-sd * 0.5, h / 2, 0]} rotation={[0, -sd * Math.PI / 2, 0]} material={facade(`${sd}${i}`, col, sg)}><planeGeometry args={[3.4, h]} /></mesh>
          <Box p={[0, h / 2, 0]} s={[0.9, h, 3.4]} m={paint(col)} />
          <Box p={[-sd * 0.65, h + 0.15, 0]} s={[0.6, 0.3, 3.5]} m={paint("#8a3a2a")} r={[0, 0, sd * 0.4]} />
          <Box p={[-sd * 0.85, 2.6, 0]} s={[0.5, 0.08, 2.6]} m={paint("#3a2a20")} />
          <mesh position={[-sd * 1.25, 2.2, 0.9]} material={glow("#ff5a3a", 1.4)}><sphereGeometry args={[0.18, 10, 8]} /></mesh>
          <mesh position={[-sd * 1.25, 2.2, 0.95]} material={haloMat("#ff6a40", 0.45)}><planeGeometry args={[1.1, 1.1]} /></mesh>
        </group>;
      })}
    </React.Fragment>)}
    {/* lantern strings across the street */}
    {[-1.5, -6, -11].map((z) => <React.Fragment key={z}>{Array.from({ length: 7 }).map((_, i) => { const x = -2.7 + i * 0.9, y = 4.4 - Math.sin((i / 6) * Math.PI) * 0.5; return <mesh key={i} position={[x, y, z]} material={glow(i % 2 ? "#ffcf5a" : "#ff6a4a", 1.3)}><sphereGeometry args={[0.1, 8, 6]} /></mesh>; })}</React.Fragment>)}
    {/* back: street fades into haze with distant roofs */}
    <Skyline p={[0, 0, -26]} n={7} seed={11} w={3} hMin={5} hMax={9} color="#3a3a6a" lit={0.25} />
    <GradientSky top="#151a46" mid="#2a2a66" horizon="#6a4a7a" />
    {/* bicycle-ish cart + baskets */}
    <Box p={[2.4, 0.55, -2.4]} s={[1.0, 0.1, 0.6]} m={paint("#7a5a3a")} />
    {[-1, 1].map((sd) => <mesh key={sd} position={[2.4 + sd * 0.4, 0.3, -2.1]} material={paint("#2a2a2a")}><torusGeometry args={[0.28, 0.03, 6, 18]} /></mesh>)}
    {[0, 1].map((i) => <Cyl key={i} p={[-2.6 + i * 0.5, 0.42, -3.3]} r1={0.22} r2={0.18} h={0.42} m={paint("#c8a060")} />)}
  </>;
});
const Street: React.FC<{ t: number }> = ({ t }) => {
  const s = SHOTS.find((x) => x.id === "street")!; const lt = t - s.from;
  return (
    <SetRoot id="street">
      <hemisphereLight args={["#6a78d0", "#5a3a3a", 0.8]} />
      <Key p={[-5, 7, 4]} color="#b8c4ff" intensity={1.1} size={8} target={[0, 0.5, -2]} />
      <pointLight position={[-2.6, 2.4, 0.5]} color="#ff8a4a" intensity={8} distance={8} decay={1.6} />
      <pointLight position={[2.6, 2.4, -3]} color="#ffb060" intensity={8} distance={8} decay={1.6} />
      <StreetStatic />
      <Character kind="inspector" position={[-0.6, 0, -0.6]} expression={exAt(lt, [[-9, "neutral"], [0.5, "surprised"], [1.4, "shocked"]])} armR={lt > 0.9 ? 1.2 : 0.2} armL={0.2} bounce={t * 1.4} headTilt={-0.12} />
      <RatRun n={6} x0={-2.8} x1={2.8} y={0} z0={0.3} z1={2.2} t={t} speed={1.6} tail={false} seed={31} s={0.8} />
      <RatRun n={3} x0={-2.8} x1={2.8} y={0} z0={-5} z1={-2} t={t} speed={1.3} tail={false} seed={32} s={0.5} />
    </SetRoot>
  );
};

// =============================================================== FARM (rat farm outside the city)
const cageMat = () => M("cage", () => { const map = cv(128, 128, (c) => { c.clearRect(0, 0, 128, 128); c.strokeStyle = "#8a8a80"; c.lineWidth = 4; for (let i = 0; i <= 5; i++) { c.beginPath(); c.moveTo(i * 25.6, 0); c.lineTo(i * 25.6, 128); c.stroke(); } c.lineWidth = 6; c.beginPath(); c.moveTo(0, 2); c.lineTo(128, 2); c.moveTo(0, 126); c.lineTo(128, 126); c.stroke(); }); return new THREE.MeshStandardMaterial({ map, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.4 }); });
const Cage: React.FC<{ p: V3; t: number; seed: number }> = ({ p, t, seed }) => <group position={p}>
  <Box p={[0, 0.03, 0]} s={[1.0, 0.06, 0.7]} m={paint("#7a5a3a")} />
  <mesh position={[0, 0.36, 0]} material={cageMat()}><boxGeometry args={[1.0, 0.66, 0.7]} /></mesh>
  <RatRun n={3} x0={-0.4} x1={0.4} y={0.06} z0={-0.15} z1={0.15} t={t} speed={0.3} seed={seed} s={0.42} />
</group>;
const Palm: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => <group position={p} scale={s}>
  <Cyl p={[0, 2.2, 0]} r1={0.12} r2={0.18} h={4.4} m={paint("#6a5a40")} rot={[0, 0, 0.08]} />
  {Array.from({ length: 7 }).map((_, i) => <mesh key={i} position={[0.15, 4.4, 0]} rotation={[0, i * 0.9, -0.9]} material={paint("#2f6a4a")} castShadow><coneGeometry args={[0.18, 2.2, 5]} /></mesh>)}
</group>;
const FarmStatic = React.memo(() => <>
  <mesh rotation={[-Math.PI / 2, 0, 0]} material={tiled("fgrass", grass(), 10, 10)} receiveShadow><planeGeometry args={[40, 40]} /></mesh>
  {/* rice paddies reflecting the moon */}
  {[[-8, -10], [6, -12], [-2, -18], [10, -20]].map(([x, z], i) => <mesh key={i} position={[x, 0.02, z]} rotation={[-Math.PI / 2, 0, 0]} material={paint("#3a5a8a", { rough: 0.1, metal: 0.3 })}><planeGeometry args={[7, 5]} /></mesh>)}
  {/* bamboo hut with thatched roof */}
  <Box p={[-2.4, 1.1, -3.2]} s={[3.2, 2.2, 2.4]} m={tiled("bamboo", planks(), 3, 2)} />
  <mesh position={[-2.4, 2.75, -3.2]} rotation={[0, Math.PI / 4, 0]} material={paint("#b89a5a")} castShadow><coneGeometry args={[2.7, 1.4, 4]} /></mesh>
  <Box p={[-2.4, 0.9, -1.98]} s={[0.8, 1.6, 0.04]} m={paint("#3a2a1a")} />
  <mesh position={[-1.4, 1.5, -1.95]} material={glow("#ffb050", 1.2)}><planeGeometry args={[0.5, 0.4]} /></mesh>
  <Palm p={[-6, 0, -6]} /><Palm p={[4.5, 0, -8]} s={1.2} /><Palm p={[8, 0, -4]} s={0.9} />
  <GradientSky top="#141a46" mid="#2a2c6a" horizon="#7a5a7a" />
  <Moon p={[14, 26, -70]} r={5} /><Stars n={120} /><Clouds p={[0, 22, -60]} n={6} seed={3} />
  <Tree p={[-12, 0, -16]} s={1.4} /><Tree p={[13, 0, -18]} s={1.6} />
</>);
const Farm: React.FC<{ t: number }> = ({ t }) => {
  const s = SHOTS.find((x) => x.id === "farm")!; const lt = t - s.from;
  const cages: V3[] = [[0.4, 0, -1.2], [1.5, 0, -1.2], [2.6, 0, -1.2], [0.4, 0.72, -1.2], [1.5, 0.72, -1.2], [2.6, 0.72, -1.2], [0.95, 1.44, -1.2], [2.05, 1.44, -1.2], [-0.6, 0, -2.1], [3.6, 0, -2.0]];
  return (
    <SetRoot id="farm">
      <hemisphereLight args={["#6a7ad8", "#3a4a3a", 0.85]} />
      <Key p={[6, 9, 6]} color="#c0ccff" intensity={1.3} size={8} target={[1, 0.5, -1.5]} />
      <pointLight position={[-1.2, 1.6, -1.4]} color="#ffb060" intensity={7} distance={7} decay={1.6} />
      <FarmStatic />
      {cages.map((p, i) => <Cage key={i} p={p} t={t} seed={40 + i} />)}
      <Character kind="inspector" position={[-0.9, 0, 0.6]} expression={exAt(lt, [[-9, "surprised"], [0.7, "shocked"]])} armR={1.6} armL={0.3} bounce={t * 1.4} />
      <Character kind="official" position={[-2.1, 0, 1.0]} scale={0.95} expression={exAt(lt, [[-9, "worried"], [1.0, "stunned"]])} armL={0.3} armR={0.3} bounce={t * 1.2} />
    </SetRoot>
  );
};

/** per-set fog – navy depth haze */
export const SET_FOG: Record<string, THREE.Fog | null> = {
  sewer: new THREE.Fog("#1e3040", 6, 30),
  villa: new THREE.Fog("#2a3060", 9, 40),
  office: new THREE.Fog("#2e3060", 10, 40),
  street: new THREE.Fog("#3a3466", 10, 45),
  farm: new THREE.Fog("#2e3a72", 14, 70),
};

export const World: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Sewer t={t} />
    <Villa t={t} />
    <Office t={t} />
    <Street t={t} />
    <Farm t={t} />
  </>
);
