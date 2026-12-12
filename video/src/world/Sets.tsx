// WORLD sets + staging + per-set lighting — owned by the "world & light" agent.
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
import { setGroups, setOrigin } from "../shared/registry";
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
const KitchenStatic = React.memo(() => {
  const poster = useMemo(() => new THREE.MeshStandardMaterial({ map: posterTexture("EAT CARROTS", "See in the blackout!"), roughness: 0.9 }), []);
  const cloth = tiled("cloth", decal("checkcloth", 64, 64, (c) => { c.fillStyle = "#f2ead8"; c.fillRect(0, 0, 64, 64); c.fillStyle = "rgba(196,64,70,0.75)"; c.fillRect(0, 0, 32, 64); c.fillRect(0, 0, 64, 32); c.fillStyle = "rgba(150,30,40,0.6)"; c.fillRect(0, 0, 32, 32); }), 6, 3);
  const rug = decal("rug", 256, 160, (c) => {
    c.fillStyle = "#8a2f34"; c.fillRect(0, 0, 256, 160); c.strokeStyle = "#e8c070"; c.lineWidth = 8; c.strokeRect(12, 12, 232, 136);
    c.strokeStyle = "#2f4a6a"; c.lineWidth = 6; c.strokeRect(28, 28, 200, 104); c.fillStyle = "#e8c070"; c.beginPath(); c.ellipse(128, 80, 40, 24, 0, 0, 7); c.fill();
    c.fillStyle = "#2f4a6a"; for (let i = 0; i < 12; i++) { c.fillRect(36 + i * 16, 36, 6, 6); c.fillRect(36 + i * 16, 118, 6, 6); }
  });
  const picture = decal("pic_king", 128, 160, (c) => { c.fillStyle = "#c8a050"; c.fillRect(0, 0, 128, 160); c.fillStyle = "#3a5a7a"; c.fillRect(12, 12, 104, 136); c.fillStyle = "#6a8a5a"; c.fillRect(12, 90, 104, 58); c.fillStyle = "#e8e0c0"; c.beginPath(); c.arc(80, 50, 14, 0, 7); c.fill(); c.fillStyle = "#3a2a20"; c.beginPath(); c.moveTo(20, 148); c.lineTo(60, 70); c.lineTo(100, 148); c.fill(); });
  const radioFace = decal("radioface", 128, 96, (c) => { c.fillStyle = "#6a3a20"; c.fillRect(0, 0, 128, 96); c.fillStyle = "#c8a878"; c.fillRect(10, 10, 70, 76); c.strokeStyle = "#6a3a20"; c.lineWidth = 3; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(14, 18 + i * 9); c.lineTo(76, 18 + i * 9); c.stroke(); } c.fillStyle = "#ffd890"; c.fillRect(88, 14, 30, 18); c.fillStyle = "#2a1a10"; c.beginPath(); c.arc(96, 60, 8, 0, 7); c.arc(112, 74, 8, 0, 7); c.fill(); }, 0.4);
  const ration = sign("RATION BOOK", "#d8c8a0", "#2a3a5a", 256, 96, "bold 30px Georgia, serif");
  return (
    <>
      {/* room shell */}
      <Box p={[0, -0.05, 0]} s={[12, 0.1, 10]} m={tiled("kfloor", planks("#8a5a36"), 6, 5)} />
      <Box p={[0, 2.5, -2.2]} s={[12, 5, 0.2]} m={wallpaper()} />
      <Box p={[0, 0.55, -2.07]} s={[12, 1.1, 0.06]} m={tiled("kwain", planks("#6a8a7a"), 1, 6)} r={[0, 0, Math.PI / 2]} />
      <Box p={[0, 1.13, -2.02]} s={[12, 0.08, 0.12]} m={paint("#e8dcc0")} />
      <Box p={[0, 4.05, -2.02]} s={[12, 0.18, 0.2]} m={paint("#e8dcc0")} />
      <Box p={[0, 0.07, -2.03]} s={[12, 0.14, 0.08]} m={paint("#4a3020")} />
      <Box p={[-4.2, 2.5, 0]} s={[0.2, 5, 10]} m={wallpaper()} />
      <Box p={[0, 4.6, 0]} s={[12, 0.1, 10]} m={paint("#c8bca0")} shadow={false} />
      {[-1.5, 1.5].map((z) => <Box key={z} p={[0, 4.45, z]} s={[12, 0.25, 0.25]} m={paint("#5a3a24")} />)}
      {/* window with moon, blackout tape, curtains */}
      <WindowFrame p={[-1.75, 2.35, -2.06]} w={1.25} h={1.45} pane={glow("#7fa6ff", 1.1)} tape curtain="#b8484a" />
      <mesh position={[-1.95, 2.65, -2.13]} material={glow("#fff3d0", 2.4)}><circleGeometry args={[0.16, 20]} /></mesh>
      {/* poster, clock, ration notice */}
      <mesh position={[0.2, 2.75, -2.08]} material={poster}><planeGeometry args={[0.9, 1.25]} /></mesh>
      <group position={[0.2, 3.75, -2.06]}>
        <Cyl p={[0, 0, 0]} r1={0.28} h={0.08} rot={[Math.PI / 2, 0, 0]} m={paint("#5a3a24")} seg={20} />
        <mesh position={[0, 0, 0.045]} material={paint("#f2ead8")}><circleGeometry args={[0.23, 20]} /></mesh>
        <Box p={[0.05, 0.06, 0.05]} s={[0.025, 0.17, 0.01]} r={[0, 0, -0.6]} m={paint("#1a1a1a")} shadow={false} />
        <Box p={[-0.06, 0.02, 0.05]} s={[0.025, 0.12, 0.01]} r={[0, 0, 1.2]} m={paint("#1a1a1a")} shadow={false} />
      </group>
      <mesh position={[-0.7, 1.75, -2.08]} material={ration} rotation={[0, 0, 0.05]}><planeGeometry args={[0.55, 0.2]} /></mesh>
      {/* shelves with jars + plates */}
      <Shelf p={[1.65, 2.1, -2.1]} w={1.7} rows={3} gap={0.55} seed={3} />
      <Shelf p={[-3.1, 2.6, -2.1]} w={1.2} rows={2} gap={0.5} seed={8} />
      {/* dresser / cupboard */}
      <group position={[3.25, 0, -1.75]}>
        <Box p={[0, 0.55, 0]} s={[1.4, 1.1, 0.6]} m={paint("#5a7a6a")} />
        {[0.3, 0.75].map((y) => [-0.34, 0.34].map((x) => <React.Fragment key={`${x}${y}`}><Box p={[x, y, 0.31]} s={[0.6, 0.38, 0.03]} m={paint("#6a8a7a")} shadow={false} /><mesh position={[x, y, 0.34]} material={paint("#d8b04a", { metal: 0.6 })}><sphereGeometry args={[0.035, 6, 4]} /></mesh></React.Fragment>))}
        <Box p={[0, 1.13, 0.02]} s={[1.5, 0.06, 0.68]} m={paint("#4a3020")} />
        {/* radio with glowing dial */}
        <Box p={[-0.35, 1.38, 0]} s={[0.5, 0.45, 0.3]} m={paint("#6a3a20")} />
        <mesh position={[-0.35, 1.38, 0.152]} material={radioFace}><planeGeometry args={[0.46, 0.34]} /></mesh>
        <Cyl p={[0.3, 1.26, 0]} r1={0.12} r2={0.1} h={0.2} m={paint("#c8c8c8", { metal: 0.6, rough: 0.3 })} />
        <Cyl p={[0.3, 1.42, 0]} r1={0.04} h={0.12} m={paint("#2a2a2a")} />
      </group>
      {/* stove with fire door glow + flue */}
      <group position={[-3.2, 0, -1.55]}>
        <Box p={[0, 0.5, 0]} s={[1.1, 1.0, 0.8]} m={paint("#2a2e34", { metal: 0.4, rough: 0.5 })} />
        <Box p={[0, 1.02, 0]} s={[1.2, 0.06, 0.9]} m={paint("#3a3f46", { metal: 0.5 })} />
        <Box p={[-0.2, 0.42, 0.41]} s={[0.4, 0.3, 0.02]} m={glow("#ff7a2a", 2.2)} shadow={false} />
        {[0.32, 0.42, 0.52].map((y) => <Box key={y} p={[-0.2, y, 0.425]} s={[0.4, 0.02, 0.02]} m={paint("#1a1a1a")} shadow={false} />)}
        <Box p={[0.3, 0.7, 0.41]} s={[0.3, 0.25, 0.02]} m={paint("#3a3f46")} shadow={false} />
        <Cyl p={[0.3, 3.0, -0.25]} r1={0.1} h={4} m={paint("#2a2e34", { metal: 0.4 })} />
        <Cyl p={[-0.2, 1.15, 0.05]} r1={0.2} r2={0.17} h={0.22} m={paint("#c8c8c8", { metal: 0.6, rough: 0.3 })} />
        <Cyl p={[0.3, 1.12, 0.1]} r1={0.18} h={0.14} m={paint("#3a5a8a", { rough: 0.4 })} />
        <pointLight position={[-0.2, 0.45, 0.8]} color="#ff7a30" intensity={3} distance={3.5} decay={1.8} />
      </group>
      {/* left wall: framed picture */}
      <mesh position={[-4.08, 2.6, 0.4]} rotation={[0, Math.PI / 2, 0]} material={picture}><planeGeometry args={[0.7, 0.88]} /></mesh>
      {/* rug, table, chairs */}
      <mesh position={[0.3, 0.005, 0.5]} rotation={[-Math.PI / 2, 0, 0]} material={rug} receiveShadow><planeGeometry args={[4, 2.6]} /></mesh>
      <group position={[0.3, 0, 0.62]}>
        <Box p={[0, 0.78, 0]} s={[2.5, 0.1, 1.0]} m={paint("#a8703f")} />
        <Box p={[0, 0.835, 0]} s={[2.3, 0.012, 1.02]} m={cloth} />
        <Box p={[0, 0.6, 0.53]} s={[2.3, 0.45, 0.012]} m={cloth} />
        {[[-1.1, -0.4], [1.1, -0.4], [-1.1, 0.4], [1.1, 0.4]].map(([x, z], i) => <Box key={i} p={[x, 0.37, z]} s={[0.1, 0.74, 0.1]} m={paint("#7a4e2e")} />)}
      </group>
      <Chair p={[-1.35, 0, 0.62]} r={Math.PI / 2} />
      <Chair p={[1.95, 0, 0.62]} r={-Math.PI / 2} />
      {/* table top: plates, bowl of carrots, cups, bread, jug */}
      {[-0.55, 0.3, 1.15].map((x) => <Cyl key={x} p={[x, 0.86, 0.6]} r1={0.2} h={0.025} m={paint("#f4f0e6", { rough: 0.4 })} seg={18} shadow={false} />)}
      <mesh position={[0.3, 0.92, 0.82]} rotation={[Math.PI, 0, 0]} material={paint("#c8783a", { rough: 0.5 })} castShadow><sphereGeometry args={[0.24, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => <Carrot key={i} p={[0.08 + i * 0.09, 0.98 + (i % 2) * 0.03, 0.8 + (i % 3) * 0.04]} r={[0.3, 0.4 * i, Math.PI / 2 + (i % 2 ? 0.3 : -0.3)]} s={0.45} />)}
      {[0.05, 0.55].map((x, i) => <Carrot key={`p${i}`} p={[x - 0.55 + i * 0.85, 0.89, 0.62]} r={[0, 0.6 + i, Math.PI / 2]} s={0.4} />)}
      {[-0.95, 1.5].map((x) => <group key={x}><Cyl p={[x, 0.91, 0.75]} r1={0.07} r2={0.06} h={0.13} m={paint("#e8e2d0")} seg={10} /><mesh position={[x + 0.08, 0.91, 0.75]} rotation={[0, 0, Math.PI / 2]} material={paint("#e8e2d0")}><torusGeometry args={[0.035, 0.012, 4, 8]} /></mesh></group>)}
      <mesh position={[-0.2, 0.92, 0.42]} scale={[1.6, 0.8, 1]} material={paint("#d8a060")} castShadow><sphereGeometry args={[0.13, 12, 8]} /></mesh>
      <Cyl p={[1.35, 0.98, 0.4]} r1={0.1} r2={0.08} h={0.28} m={paint("#4a7ab0", { rough: 0.4 })} seg={10} />
    </>
  );
});

const Kitchen: React.FC<{ t: number }> = ({ t }) => {
  const k2 = SHOTS.find((x) => x.id === "kitchen2")!;
  const family = t < k2.from; // "kitchen": whole family munching carrots; "kitchen2": kid alone in the dark
  const kt = t - k2.from;
  const lamp = family ? 1 : Math.max(0.12, 1 - kt * 0.7); // lamp dims in kitchen2
  const k1 = exAt(kt, [[-9, "neutral"], [0, "worried"], [0.9, "scared"], [1.4, "stunned"]]);
  const flick = 0.9 + Math.sin(t * 13) * 0.06 + Math.sin(t * 29) * 0.04;
  return (
    <SetRoot id="kitchen">
      <hemisphereLight args={["#7088d8", "#5a3c34", family ? 0.75 : 0.6]} />
      {/* cool moonlight key from the window side: throws the family's shadows on the back wall */}
      <Key p={[-5, 5.5, 6]} color="#a8bcff" intensity={family ? 1.3 : 1.6} size={7} target={[0.5, 1, -1]} />
      {/* warm pendant over the table */}
      <Pendant p={[0.3, 3.35, 0.5]} cord={0.9} on={lamp} />
      <Spot p={[0.3, 3.3, 0.5]} target={[0.3, 0, 0.2]} color="#ffb860" intensity={(family ? 11 : 9) * lamp} angle={1.05} penumbra={0.7} distance={12} />
      {/* candle */}
      <Cyl p={[0.95, 0.95, 0.85]} r1={0.04} h={0.2} m={paint("#f4ecd8")} seg={8} />
      <mesh position={[0.95, 1.1, 0.85]} scale={[1, 1.6 * flick, 1]} material={glow("#ffcf73", 4)}><sphereGeometry args={[0.035, 8, 6]} /></mesh>
      <mesh position={[0.95, 1.1, 0.9]} material={haloMat("#ffb050", 0.5)}><planeGeometry args={[0.6, 0.6]} /></mesh>
      <pointLight position={[0.95, 1.2, 1.0]} color="#ffb35a" intensity={(family ? 2.5 : 4) * flick} distance={4} decay={1.6} />
      <KitchenStatic />
      {!family && <Character kind="kid" position={[0.15, 0, -0.45]} expression={k1} armR={1.2 + Math.sin(t * 6) * 0.08} holdR="carrot" bounce={t * 1.5} headTilt={Math.sin(t * 2) * 0.05} />}
      {family && <>
        <Character kind="mum" position={[-0.85, 0, -0.65]} expression={exAt(t, [[0, "grin"], [S0("kitchen") + 0.88, "smile"]])} armR={1.4} holdR="carrot" bounce={t * 2} />
        <Character kind="kid" position={[0.3, 0, -0.35]} scale={0.85} expression={exAt(t, [[0, "talk"], [S0("kitchen") + 0.68, "grin"]])} armR={1.3 + Math.sin(t * 9) * 0.15} holdR="carrot" bounce={t * 2.2} />
        <Character kind="officer" position={[1.45, 0, -0.7]} expression={exAt(t, [[0, "smug"], [S0("kitchen") + 1.08, "grin"]])} armL={0.9} holdR="carrot" armR={1.5} bounce={t * 1.8} />
      </>}
    </SetRoot>
  );
};

// =============================================================== BLITZ (London at night)
const BlitzStatic = React.memo(() => {
  const road = tiled("broad", tarmac(), 30, 30);
  const pave = paint("#6a6a74");
  const phone = sign("TELEPHONE", "#b82a2a", "#f2e8c8", 256, 48, "bold 30px Arial, sans-serif", 0.8);
  return (
    <>
      <mesh position={[0, -0.05, -20]} rotation={[-Math.PI / 2, 0, 0]} material={road} receiveShadow><planeGeometry args={[160, 160]} /></mesh>
      <GradientSky top="#151c48" mid="#2c2e66" horizon="#7a4a5a" />
      <Stars n={120} />
      <Moon p={[-34, 48, -110]} r={6} />
      <Clouds p={[10, 40, -100]} n={9} seed={4} s={2.2} c="#3a3a6e" />
      <Clouds p={[-30, 30, -90]} n={6} seed={9} s={1.8} c="#4a3a5e" />
      {/* street: kerbs + pavements in front of the first terrace */}
      <Box p={[0, 0.08, -3.6]} s={[60, 0.16, 1.8]} m={pave} />
      <Box p={[0, 0.08, 6]} s={[60, 0.16, 2.4]} m={pave} />
      <Boxes items={Array.from({ length: 30 }).map((_, i) => ({ p: [-30 + i * 2, 0.01, 1.2] as V3, s: [1.0, 0.02, 0.14] as V3 }))} m={paint("#c8c0a0")} />
      {/* layered city: terraces → skyline blocks → far skyline (fog does the haze) */}
      <Terrace p={[0, 0, -6]} n={9} seed={2} lit={0.3} />
      <Terrace p={[-2, 0, -18]} n={11} seed={5} lit={0.28} />
      <Terrace p={[4, 0, -30]} n={13} seed={9} lit={0.25} glowI={1.6} />
      <Skyline p={[-6, 0, -46]} n={12} seed={11} w={4.5} hMin={8} hMax={18} color="#3a3a5a" lit={0.2} />
      <Skyline p={[8, 0, -62]} n={16} seed={17} w={5} hMin={10} hMax={24} color="#33355a" lit={0.16} />
      <Skyline p={[0, 0, -82]} n={20} seed={23} w={6} hMin={12} hMax={28} color="#2e3058" lit={0.12} />
      {/* domed cathedral-like silhouette (generic) */}
      <group position={[-12, 0, -42]}>
        <Box p={[0, 6, 0]} s={[10, 12, 8]} m={paint("#4a4f63")} />
        <Cyl p={[0, 13, 0]} r1={4.8} h={2.4} m={paint("#555a70")} seg={20} />
        {Array.from({ length: 12 }).map((_, i) => <Box key={i} p={[Math.cos(i * 0.52) * 4.85, 13, Math.sin(i * 0.52) * 4.85]} s={[0.3, 2.4, 0.3]} r={[0, -i * 0.52, 0]} m={paint("#7a7f94")} shadow={false} />)}
        <mesh position={[0, 14.2, 0]} material={paint("#5a6078")} castShadow><sphereGeometry args={[4.4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <Box p={[0, 19.5, 0]} s={[1.2, 2, 1.2]} m={paint("#5a6078")} />
        <mesh position={[0, 21.5, 0]} material={paint("#8a8060", { metal: 0.5 })}><coneGeometry args={[0.6, 2, 8]} /></mesh>
        {[-4, 4].map((x) => <group key={x}><Box p={[x, 14, 3.5]} s={[1.6, 4, 1.6]} m={paint("#4a4f63")} /><mesh position={[x, 17, 3.5]} material={paint("#5a6078")}><coneGeometry args={[1.1, 2.4, 6]} /></mesh></group>)}
      </group>
      {/* clock tower silhouette far right (generic) */}
      <group position={[22, 0, -58]}>
        <Box p={[0, 11, 0]} s={[3.4, 22, 3.4]} m={paint("#3e4260")} />
        <mesh position={[0, 19, 1.75]} material={glow("#ffe0a0", 1.4)}><circleGeometry args={[1.2, 20]} /></mesh>
        <mesh position={[0, 24, 0]} rotation={[0, Math.PI / 4, 0]} material={paint("#3e4260")}><coneGeometry args={[2.6, 4, 4]} /></mesh>
      </group>
      {/* foreground: ruins, rubble, sandbags, lamp, phone box */}
      <Ruin p={[-7, 0, 3]} r={[0, 0.25, 0]} w={5} h={4.5} seed={3} m={tiled("bruin", brick("#8a4a38"), 3, 2)} />
      <Ruin p={[9, 0, -1]} r={[0, -0.3, 0]} w={4} h={3.5} seed={7} m={tiled("bruin2", brick("#7a4a3a"), 2, 2)} />
      <Rubble p={[-2.5, 0.1, 9]} n={16} spread={1.8} seed={5} />
      <Rubble p={[4, 0.1, 11]} n={10} spread={1.2} seed={11} />
      <Sandbags p={[3.5, 0.16, 6.2]} n={7} rows={3} arc={0.06} />
      <LampPost p={[-1.5, 0.16, 6.4]} h={3.8} on={0} />
      <group position={[6.8, 0.16, 5.8]}>
        <Box p={[0, 1.4, 0]} s={[1.0, 2.8, 1.0]} m={paint("#c0302a")} />
        <Boxes items={[0.6, 1.1, 1.6, 2.1].map((y) => ({ p: [0, y, 0.51] as V3, s: [0.8, 0.04, 0.03] as V3 }))} m={paint("#8a201c")} />
        <Box p={[0, 1.4, 0.5]} s={[0.7, 1.8, 0.02]} m={glow("#ffd890", 0.6)} shadow={false} />
        <mesh position={[0, 2.6, 0.52]} material={phone}><planeGeometry args={[0.8, 0.15]} /></mesh>
        <mesh position={[0, 2.95, 0]} scale={[1, 0.4, 1]} material={paint("#c0302a")}><sphereGeometry args={[0.6, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      </group>
      {/* searchlight units + barrage balloons */}
      <Balloon p={[-18, 34, -60]} s={2.2} r={0.4} />
      <Balloon p={[14, 30, -50]} s={1.8} r={-0.6} />
      <Balloon p={[30, 38, -80]} s={2.4} r={0.2} />
    </>
  );
});

const Blitz: React.FC<{ t: number }> = ({ t }) => (
  <SetRoot id="blitz">
    <hemisphereLight args={["#6078e8", "#6a3a34", 0.9]} />
    <Key p={[14, 22, 16]} color="#a8bcff" intensity={1.3} size={28} target={[0, 0, -8]} />
    <BlitzStatic />
    {[[-14, -24, 0.45, 0.3], [10, -28, -0.4, 0.2], [2, -40, 0.15, -0.25], [-26, -50, 0.6, 0.1]].map(([x, z, a, b], i) =>
      <Searchlight key={i} p={[x, 0, z]} r={[b + Math.sin(t * 0.7 + i) * 0.12, 0, a + Math.sin(t * 0.5 + i * 2) * 0.15]} len={90} opacity={0.12} />)}
    {/* fires with smoke columns (fire glow lights the streets) */}
    <Fire p={[-4.5, 0.16, -3.4]} s={1.5} phase={t} />
    <Fire p={[2.2, 7.4, -5.6]} s={1.6} phase={t + 3} />
    <Fire p={[-9, 7.0, -17]} s={2.4} phase={t + 4} light={false} />
    <Fire p={[-2, 0, -26]} s={3.2} phase={t + 5} light={false} />
    <Fire p={[-7, 2.4, 3.2]} s={1.2} phase={t + 1.5} power={0.6} />
    <Fire p={[16, 6.5, -30]} s={2.4} phase={t + 2} light={false} />
    <Smoke p={[-4.5, 2, -3.8]} phase={t} s={1.0} />
    <Smoke p={[2.2, 9.2, -6.0]} phase={t + 4} s={1.4} />
    <Smoke p={[-9, 9, -17.5]} phase={t + 3} s={1.5} color="#4a3a48" />
    <Smoke p={[-2, 3, -26.5]} phase={t + 2} s={1.8} color="#4a3a48" />
    <Smoke p={[16, 8, -30.5]} phase={t + 6} s={1.6} color="#4a3a48" />
    <Smoke p={[-7, 3.2, 2.8]} phase={t + 1} s={0.7} />
    {[0, 1, 2].map((i) => <Bomber key={i} p={[-20 + ((t * 3 + i * 9) % 50), 22 + i * 2, -30 - i * 6]} r={[0, Math.PI / 2, 0.05]} s={1.2} />)}
    {/* falling bomb in blitz */}
    {t > S0("blitz") && t < S1("blitz") && <mesh position={[1, 16 - (t - S0("blitz")) * 6, -14]} material={paint("#202020")}><capsuleGeometry args={[0.3, 0.9, 4, 8]} /></mesh>}
  </SetRoot>
);

// =============================================================== AIRFIELD (RAF night fighter base)
const AirfieldStatic = React.memo(() => {
  const runwayLights = useMemo(() => {
    const out: { p: V3; s: V3 }[] = [];
    for (let i = 0; i < 22; i++) for (const x of [-4.3, 4.3]) out.push({ p: [x, 0.12, 6 - i * 4], s: [0.22, 0.22, 0.22] });
    return out;
  }, []);
  const hangarSign = sign("SQUADRON 604", "#2a3a2a", "#e8e0c0", 512, 96, "900 64px Impact, Arial Black, sans-serif");
  const crateLabel = sign("R.A.F.", "#8a6a3e", "#2a2a20", 256, 96, "900 70px Impact, sans-serif");
  const hangarMat = useMemo(() => { const m = paint("#7a8490", { rough: 0.7, metal: 0.2 }).clone(); m.side = THREE.DoubleSide; return m; }, []);
    return (
    <>
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={tiled("agrass", grass(), 40, 40)} receiveShadow><planeGeometry args={[220, 220]} /></mesh>
      {/* apron + runway */}
      <Box p={[0, 0.01, -30]} s={[8, 0.04, 90]} m={tiled("arun", tarmac(), 3, 30)} />
      <Box p={[0, 0.012, 3.5]} s={[18, 0.04, 17]} m={concrete()} />
      <Boxes items={Array.from({ length: 14 }).map((_, i) => ({ p: [0, 0.035, -6 - i * 5] as V3, s: [0.25, 0.02, 2.2] as V3 }))} m={paint("#d8d0b0")} />
      <Boxes items={runwayLights} m={glow("#ffd890", 3)} />
      <GradientSky top="#18245a" mid="#2c3a78" horizon="#6a5a7a" />
      <Stars n={160} />
      <Moon p={[28, 46, -120]} r={6} />
      <Clouds p={[-20, 36, -110]} n={10} seed={2} s={2.2} c="#3c4a80" />
      <Clouds p={[30, 26, -100]} n={7} seed={6} s={1.6} c="#4a4a78" />
      {/* tree line + hills (fog fades them into layers) */}
      {Array.from({ length: 36 }).map((_, i) => <Tree key={i} p={[-70 + i * 4 + rand(i) * 2, 0, -46 - rand(i * 3) * 8]} s={2 + rand(i * 7) * 1.6} />)}
      {[[-60, -90, 30], [10, -100, 40], [70, -95, 32]].map(([x, z, r], i) => <mesh key={i} position={[x, -r * 0.7, z]} scale={[1.6, 1, 1]} material={paint("#34447a")}><sphereGeometry args={[r, 20, 12]} /></mesh>)}
      {/* Nissen-style hangar, open end lit from inside */}
      <group position={[7.5, 0, -15]} rotation={[0, -0.35, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={hangarMat} castShadow receiveShadow><cylinderGeometry args={[4.5, 4.5, 12, 24, 1, true, -Math.PI / 2, Math.PI]} /></mesh>
                {Array.from({ length: 7 }).map((_, i) => <mesh key={i} position={[0, 0, -6 + i * 2]} material={paint("#4a525c", { metal: 0.4 })}><torusGeometry args={[4.55, 0.08, 6, 24, Math.PI]} /></mesh>)}
        <mesh position={[0, 0, -5.9]} material={glow("#ffc070", 0.9)}><circleGeometry args={[4.4, 24, 0, Math.PI]} /></mesh>
        <mesh position={[0, 5.2, 6.05]} material={hangarSign}><planeGeometry args={[4, 0.75]} /></mesh>
        {[-3.4, 3.4].map((x) => <Box key={x} p={[x, 1.9, 6]} s={[1.6, 3.8, 0.12]} m={paint("#7a8490", { metal: 0.2 })} r={[0, x > 0 ? -0.5 : 0.5, 0]} />)}
        {[-1.6, 0, 1.6].map((x) => <Pendant key={x} p={[x, 3.4, 2]} cord={0.6} shade="#3a4a3a" />)}
        <pointLight position={[0, 3, 3]} color="#ffb860" intensity={18} distance={16} decay={1.6} />
        <Crate p={[-2.6, 0, -1]} s={1.0} label={crateLabel} /><Crate p={[-2.6, 1.0, -1.2]} s={0.7} r={0.3} />
        <Barrel p={[2.8, 0, 0]} /><Barrel p={[3.2, 0, 1]} c="#8a3a2a" />
      </group>
      {/* control tower */}
      <group position={[-16, 0, -26]} rotation={[0, 0.5, 0]}>
        <Box p={[0, 2, 0]} s={[6, 4, 4]} m={paint("#c8c0aa")} />
        <Box p={[0, 5, 0]} s={[4.4, 2, 3.4]} m={paint("#c8c0aa")} />
        <Box p={[0, 5.2, 1.72]} s={[3.8, 0.9, 0.05]} m={glow("#ffd090", 1.4)} shadow={false} />
        {[-1.3, 0, 1.3].map((x) => <Box key={x} p={[x, 5.2, 1.76]} s={[0.08, 0.95, 0.05]} m={paint("#2a2a2a")} shadow={false} />)}
        {[-2, -0.7, 0.7, 2].map((x) => <Box key={x} p={[x, 2.2, 2.02]} s={[0.8, 1.0, 0.05]} m={x === 0.7 ? glow("#ffc070", 1.2) : paint("#2a3448")} shadow={false} />)}
        <Box p={[0, 4.05, 2.4]} s={[6.2, 0.1, 0.9]} m={paint("#8a8478")} />
        <Box p={[0, 4.5, 2.82]} s={[6.2, 0.06, 0.06]} m={paint("#2a2a2a")} shadow={false} />
        <Box p={[1.6, 7.0, 0]} s={[0.1, 2, 0.1]} m={paint("#2a2a2a")} />
        <mesh position={[1.6, 8.1, 0]} material={glow("#ff4a3a", 3)}><sphereGeometry args={[0.15, 8, 6]} /></mesh>
      </group>
      {/* windsock */}
      <group position={[-9, 0, -8]}>
        <Cyl p={[0, 2.5, 0]} r1={0.06} h={5} m={paint("#d8d0c0")} />
        <mesh position={[0.9, 4.8, 0]} rotation={[0, 0, -Math.PI / 2 - 0.25]} material={paint("#e86a2a")}><cylinderGeometry args={[0.3, 0.16, 1.8, 10, 1, true]} /></mesh>
      </group>
      {/* sandbagged AA pit + fuel bowser area */}
      <Sandbags p={[-6.5, 0, -3]} n={8} rows={3} arc={0.08} r={0.3} />
      <group position={[-6.5, 0, -3.8]}><Cyl p={[0, 0.6, 0]} r1={0.25} h={1.2} m={paint("#3a4038")} /><Cyl p={[0, 1.5, 0.7]} r1={0.08} h={2.4} rot={[1.0, 0, 0]} m={paint("#2a2e2a", { metal: 0.4 })} /></group>
      <Barrel p={[3.6, 0, 3.2]} c="#4a6a3a" /><Barrel p={[4.2, 0, 2.7]} c="#4a6a3a" /><Barrel p={[4.0, 0, 3.7]} c="#8a3a2a" />
      <Crate p={[-3.6, 0, 3.4]} s={0.75} r={0.4} label={crateLabel} /><Crate p={[-3.2, 0, 2.6]} s={0.55} r={-0.2} />
      {/* ladder against the plane + chocks */}
      <group position={[-1.6, 0, -2.2]} rotation={[0.25, 0.6, 0]}>
        {[-0.25, 0.25].map((x) => <Box key={x} p={[x, 1.1, 0]} s={[0.06, 2.2, 0.06]} m={paint("#c8a040")} />)}
        {[0.3, 0.7, 1.1, 1.5, 1.9].map((y) => <Box key={y} p={[0, y, 0]} s={[0.5, 0.05, 0.05]} m={paint("#c8a040")} shadow={false} />)}
      </group>
    </>
  );
});

const Airfield: React.FC<{ t: number }> = ({ t }) => (
  <SetRoot id="airfield">
    <hemisphereLight args={["#7088ec", "#4a5048", 0.75]} />
    {/* moon key from the right/back: long shadows toward camera-left on the apron */}
    <Key p={[9, 7.5, -4]} color="#b5c8ff" intensity={2.6} size={14} target={[0, 0, 0]} />
    <AirfieldStatic />
    {[-3.0, 3.0].map((x, i) => <group key={i} position={[x, 0, 1.2]}>
      <Cyl p={[0, 1.4, 0]} r1={0.07} h={2.8} m={paint("#2a2e34")} />
      <Box p={[0, 2.9, 0]} s={[0.5, 0.35, 0.3]} m={paint("#2a2e34")} />
      <Box p={[0, 2.9, 0.16]} s={[0.4, 0.25, 0.02]} m={glow("#ffe0a0", 3)} shadow={false} />
      <mesh position={[0, 2.9, 0.3]} material={haloMat("#ffc070", 0.4)}><planeGeometry args={[1.6, 1.6]} /></mesh>
      <pointLight position={[0, 2.8, 0.6]} color="#ffbe78" intensity={14} distance={10} decay={1.5} />
    </group>)}
    <NightFighter p={[-1.6, 1.15, -5.0]} r={[0.04, 0.55, 0]} prop={t} s={0.55} gear />
    <Character kind="pilot" position={[-0.8, 0.03, 2.2]} expression={exAt(t, [[0, "neutral"], [1.3, "surprised"], [2.4, "smug"], [3.15, "grin"]])} armR={0.2 + smooth((t - 2.4) * 2) * 1.6} holdR="carrot" bounce={t} />
    <Character kind="operator" position={[0.9, 0.03, 2.0]} scale={0.95} expression={exAt(t, [[0, "neutral"], [1.3, "shocked"], [2.6, "worried"]])} armL={0.4} bounce={t + 0.4} />
    {[0, 1].map((i) => <Bomber key={i} p={[-25 + ((t * 4 + i * 20) % 60), 18 + i * 3, -40]} r={[0, Math.PI / 2, 0]} s={1.3} />)}
    {t > 1.2 && t < S1("airfield") + 0.3 && <><Fire p={[-6 + (t - 1.2) * 2, 22 - (t - 1.2) * 6, -40]} s={1.6} phase={t} light={false} /><Smoke p={[-6.5 + (t - 1.2) * 2, 22.5 - (t - 1.2) * 6, -40.5]} phase={t} n={5} s={0.6} /></>}
    {[[-30, -60, 0.35, 0.2], [24, -70, -0.3, 0.1]].map(([x, z, a, b], i) => <Beam key={i} p={[x, 0, z]} r={[b + Math.sin(t * 0.6 + i) * 0.1, 0, a + Math.sin(t * 0.4 + i * 2) * 0.12]} len={90} radius={3} opacity={0.1} />)}
  </SetRoot>
);

// =============================================================== PRESS (newspaper corner at night)
const PressStatic = React.memo(() => {
  const shop = sign("DAILY GAZETTE", "#1f3a2a", "#f0d890", 1024, 160, "900 110px Georgia, serif", 0.35);
  const board = decal("pressboard", 256, 352, (c) => {
    c.fillStyle = "#f2ead0"; c.fillRect(0, 0, 256, 352); c.strokeStyle = "#1a1a1a"; c.lineWidth = 10; c.strokeRect(5, 5, 246, 342);
    c.fillStyle = "#c8302c"; c.font = "900 54px Impact, Arial Black, sans-serif"; c.textAlign = "center"; c.fillText("NIGHT", 128, 80); c.fillText("ACE", 128, 140);
    c.fillStyle = "#1a1a1a"; c.font = "900 44px Impact, sans-serif"; c.fillText("EATS HIS", 128, 210); c.fillStyle = "#e07a1a"; c.font = "900 58px Impact, sans-serif"; c.fillText("CARROTS!", 128, 280);
  });
  const ad = decal("ad_cocoa", 256, 340, (c) => { c.fillStyle = "#2a5a8a"; c.fillRect(0, 0, 256, 340); c.fillStyle = "#f2d860"; c.font = "900 48px Impact, sans-serif"; c.textAlign = "center"; c.fillText("DIG FOR", 128, 70); c.fillText("VICTORY", 128, 124); c.fillStyle = "#f07d18"; c.beginPath(); c.moveTo(90, 160); c.lineTo(166, 160); c.lineTo(128, 300); c.fill(); c.fillStyle = "#3e9a3a"; c.fillRect(110, 140, 36, 22); });
  const ad2 = decal("ad_careless", 256, 200, (c) => { c.fillStyle = "#c8302c"; c.fillRect(0, 0, 256, 200); c.fillStyle = "#f2ead0"; c.font = "900 40px Impact, sans-serif"; c.textAlign = "center"; c.fillText("KEEP MUM", 128, 80); c.font = "bold 22px Georgia, serif"; c.fillText("walls have ears", 128, 130); });
  const awning = tiled("awning", decal("awn", 64, 64, (c) => { c.fillStyle = "#2a6a4a"; c.fillRect(0, 0, 64, 64); c.fillStyle = "#e8dcc0"; c.fillRect(0, 0, 32, 64); }), 8, 1);
  const papers = ["CAT'S EYES!", "RAF NIGHT VICTORY", "CARROTS!"].map((h) => newsprint(h, ""));
  return (
    <>
      <Box p={[0, -0.05, 0]} s={[14, 0.1, 10]} m={paving()} />
      <Box p={[0, 0.08, 2.7]} s={[14, 0.16, 0.3]} m={paint("#8a8a90")} />
      <Box p={[0, 2.5, -2.4]} s={[14, 5, 0.2]} m={tiled("pbrick", brick("#8a4a3a"), 7, 2.5)} />
      <Box p={[0, 0.3, -2.27]} s={[14, 0.6, 0.06]} m={paint("#6a6070")} />
      {/* shop front: lit window with goods, door, sign, striped awning */}
      <group position={[-1.3, 0, -2.25]}>
        <Box p={[0, 1.65, 0.05]} s={[2.6, 2.3, 0.1]} m={paint("#2f6a4a")} />
        <WindowFrame p={[0, 1.75, 0.13]} w={2.1} h={1.7} pane={glow("#ffc878", 1.05)} frame="#2f6a4a" />
        <Shelf p={[0, 1.15, 0.0]} w={2.0} rows={2} gap={0.6} seed={21} wood="#4a2a1a" />
        <mesh position={[0, 3.25, 0.12]} material={shop}><planeGeometry args={[2.8, 0.44]} /></mesh>
        <mesh position={[0, 2.88, 0.5]} rotation={[0.55, 0, 0]} material={awning}><planeGeometry args={[3.0, 0.9]} /></mesh>
      </group>
      <group position={[-3.6, 0, -2.25]}>
        <Box p={[0, 1.25, 0.06]} s={[1.1, 2.5, 0.1]} m={paint("#6a3a24")} />
        {[0.6, 1.6].map((y) => <Box key={y} p={[0, y, 0.12]} s={[0.85, 0.7, 0.03]} m={paint("#7a4a2e")} shadow={false} />)}
        <Box p={[0, 2.1, 0.12]} s={[0.7, 0.35, 0.02]} m={glow("#ffc070", 0.9)} shadow={false} />
      </group>
      {/* posters on the wall */}
      <mesh position={[1.15, 2.55, -2.28]} rotation={[0, 0, -0.04]} material={ad}><planeGeometry args={[0.75, 1.0]} /></mesh>
      <mesh position={[2.15, 2.85, -2.28]} rotation={[0, 0, 0.05]} material={ad2}><planeGeometry args={[0.8, 0.62]} /></mesh>
      <mesh position={[3.1, 2.4, -2.28]} material={papers[1]}><planeGeometry args={[0.6, 0.82]} /></mesh>
      {/* drainpipe */}
      <Cyl p={[0.45, 2.5, -2.18]} r1={0.06} h={5} m={paint("#4a5664", { metal: 0.3 })} seg={8} />
      {[0.8, 2.2, 3.6].map((y) => <Box key={y} p={[0.45, y, -2.22]} s={[0.18, 0.05, 0.1]} m={paint("#2a2e34")} shadow={false} />)}
      {/* newsstand: counter, headline board, stacks of papers */}
      <group position={[1.75, 0, -1.25]}>
        <Box p={[0, 0.5, 0]} s={[1.5, 1.0, 0.7]} m={paint("#3a6a9a")} />
        <Box p={[0, 1.02, 0]} s={[1.6, 0.05, 0.8]} m={paint("#5a3a24")} />
        <Box p={[0, 0.5, 0.36]} s={[1.3, 0.1, 0.02]} m={paint("#e8c060")} shadow={false} />
        {[-0.5, 0, 0.5].map((x, i) => <group key={x}>
          <Box p={[x, 1.12 + i * 0.03, 0]} s={[0.42, 0.14 + i * 0.06, 0.55]} m={paint("#ece4cc")} />
          <mesh position={[x, 1.2 + i * 0.06, 0.03]} rotation={[-Math.PI / 2, 0, 0.1]} material={papers[i]}><planeGeometry args={[0.4, 0.55]} /></mesh>
        </group>)}
        <Box p={[0, 1.95, -0.3]} s={[1.6, 1.6, 0.06]} m={paint("#7a4a2c")} />
        <mesh position={[0, 1.95, -0.26]} material={board}><planeGeometry args={[1.1, 1.5]} /></mesh>
        <Box p={[0, 2.8, -0.15]} s={[1.8, 0.08, 0.5]} m={paint("#7a4a2c")} />
      </group>
      {/* bundles of papers on the pavement */}
      {[[2.9, 0.3, 0], [3.25, -0.2, 0.4], [3.0, 0.1, 0.8]].map(([x, z, r], i) => <group key={i} position={[x, i === 2 ? 0.35 : 0, z]} rotation={[0, r, 0]}>
        <Box p={[0, 0.17, 0]} s={[0.6, 0.34, 0.45]} m={paint("#e8e0c8")} />
        <Box p={[0, 0.17, 0]} s={[0.62, 0.36, 0.04]} m={paint("#6a4a2a")} shadow={false} />
        <Box p={[0, 0.17, 0]} s={[0.04, 0.36, 0.47]} m={paint("#6a4a2a")} shadow={false} />
      </group>)}
      <Crate p={[-2.6, 0, -0.9]} s={0.7} r={0.3} />
      {/* rotary press glimpsed through the side (drums) */}
      {[-5.2, -4.4].map((x, i) => <mesh key={i} position={[x, 0.7, -1.4]} rotation={[0, 0, Math.PI / 2]} material={paint("#3b3f45", { metal: 0.6, rough: 0.4 })} castShadow><cylinderGeometry args={[0.6, 0.6, 1.4, 20]} /></mesh>)}
      <LampPost p={[3.0, 0, 1.6]} h={3.4} />
    </>
  );
});

const Press: React.FC<{ t: number }> = ({ t }) => {
  const paper = useMemo(() => newsprint("CAT'S EYES!", "Night ace eats his carrots"), []);
  const { u } = shotT("press", t);
  return (
    <SetRoot id="press">
      <hemisphereLight args={["#6a7ad0", "#8a6454", 1.15]} />
      {/* warm key from the left (unseen street lamp) – newsboy's shadow lands on the brick wall */}
      <Key p={[-4.5, 5, 6]} color="#ffd4a0" intensity={1.6} size={7} target={[0.5, 1, -1.5]} />
      <pointLight position={[3.0, 3.5, 1.9]} color="#ffbe78" intensity={6} distance={7} decay={1.7} />
      <pointLight position={[-1.3, 1.8, -1.2]} color="#ffb060" intensity={3} distance={4} decay={1.8} />
      <PressStatic />
      <Character kind="newsboy" position={[0, 0, 0]} expression={exAt(t, [[0, "talk"], [S0("press") + 1.16, "grin"], [S0("press") + 2.26, "surprised"]])} armL={1.9 + Math.sin(t * 7) * 0.12} armR={0.3} bounce={t * 2} />
      {/* newspaper held up, flies toward camera at the end */}
      <mesh position={[0.62, 1.75 + u * 0.1, 0.25 + smooth((u - 0.7) / 0.3) * 1.2]} rotation={[0, -0.25 + u * 0.2, 0.08]} material={paper} castShadow><planeGeometry args={[0.8, 1.1]} /></mesh>
    </SetRoot>
  );
};

// =============================================================== RADAR (inside the night fighter)
const RadarStatic = React.memo(() => {
  const hull = useMemo(() => { const m = paint("#7a8c84", { rough: 0.75, metal: 0.1 }).clone(); m.side = THREE.DoubleSide; return m; }, []);
  const plate = decal("floorplate", 128, 128, (c) => { c.fillStyle = "#666c78"; c.fillRect(0, 0, 128, 128); c.strokeStyle = "#7c8490"; c.lineWidth = 6; for (let i = -128; i < 256; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 10, 10); c.stroke(); c.beginPath(); c.moveTo(i + 8, 64); c.lineTo(i + 18, 54); c.stroke(); } c.fillStyle = "#2a2e32"; c.fillRect(0, 0, 128, 3); c.fillRect(0, 0, 3, 128); });
  const label = sign("SECRET  A.I. Mk IV", "#1a1d20", "#e8c060", 512, 64, "bold 36px Courier New, monospace", 0.3);
  const warn = sign("NO SMOKING", "#e8c040", "#1a1a1a", 256, 64, "900 40px Impact, sans-serif");
  const rackLamps = useMemo(() => {
    const cols = ["#ff4a3a", "#ffb030", "#4aff7a", "#ffb030"]; const out: Record<string, { p: V3; s: V3 }[]> = {};
    for (let r = 0; r < 6; r++) for (let k = 0; k < 4; k++) { const c = cols[Math.floor(rand(r * 7 + k * 3) * 4)]; (out[c] ??= []).push({ p: [-0.35 + k * 0.22, 0.5 + r * 0.32, 0.31], s: [0.06, 0.06, 0.03] }); }
    return out;
  }, []);
  return (
    <>
      <Box p={[0, -0.05, 0]} s={[4.4, 0.1, 8]} m={tiled("rplate", plate, 4, 8)} />
      {/* fuselage shell along z (camera looks toward the nose) + ribs and stringers */}
      <mesh position={[0, 1.0, -0.5]} rotation={[Math.PI / 2, 0, 0]} material={hull} receiveShadow><cylinderGeometry args={[2.5, 2.5, 8, 28, 1, true]} /></mesh>
      {[-3.5, -2.6, -1.7, -0.8, 0.1, 1.0, 1.9].map((z) => <mesh key={z} position={[0, 1.0, z]} material={paint("#46524c", { metal: 0.4 })} castShadow><torusGeometry args={[2.42, 0.07, 6, 28]} /></mesh>)}
      {[0.5, 1.2, 1.9, 2.4].flatMap((a) => [-1, 1].map((k) => <Box key={`${a}${k}`} p={[Math.cos(a) * 2.38 * k, 1.0 + Math.sin(a) * 2.38, -0.5]} s={[0.06, 0.06, 8]} m={paint("#46524c")} shadow={false} />))}
      {/* bulkhead with doorway to the cockpit */}
      <group position={[0, 0, -2.4]}>
        {[-1, 1].map((k) => <Box key={k} p={[k * 1.45, 1.6, 0]} s={[1.9, 3.4, 0.1]} m={paint("#56645c")} />)}
        <Box p={[0, 2.9, 0]} s={[1.0, 1.0, 0.1]} m={paint("#56645c")} />
        {[[-1.2, 1.9], [1.3, 1.6]].map(([x, y], i) => <group key={i}><mesh position={[x, y, 0.06]} material={gaugeMat(i)}><circleGeometry args={[0.13, 16]} /></mesh><mesh position={[x + 0.32, y, 0.06]} material={gaugeMat(i + 2)}><circleGeometry args={[0.13, 16]} /></mesh></group>)}
        <mesh position={[1.25, 2.4, 0.06]} material={warn}><planeGeometry args={[0.6, 0.15]} /></mesh>
        {/* cockpit beyond: windscreen with night sky + moon, instrument panel, seat */}
        <Box p={[0, 2.1, -1.4]} s={[2.2, 1.2, 0.05]} m={glow("#3a5cb0", 0.75)} shadow={false} />
        <mesh position={[0.45, 2.35, -1.36]} material={glow("#fff3d0", 2)}><circleGeometry args={[0.13, 16]} /></mesh>
        {[-0.5, 0.5].map((x) => <Box key={x} p={[x, 2.1, -1.35]} s={[0.07, 1.25, 0.06]} m={paint("#2a2e30")} />)}
        <Box p={[0, 2.1, -1.35]} s={[2.2, 0.07, 0.06]} m={paint("#2a2e30")} />
        <Box p={[0, 1.25, -1.15]} s={[1.6, 0.55, 0.3]} m={paint("#25292c")} />
        {[-0.5, -0.17, 0.17, 0.5].map((x, i) => <mesh key={x} position={[x, 1.3, -0.99]} material={gaugeMat(i)}><circleGeometry args={[0.11, 14]} /></mesh>)}
        <Box p={[0, 0.85, -0.5]} s={[0.6, 0.1, 0.5]} m={paint("#6a3a2a")} />
        <Box p={[0, 1.35, -0.28]} s={[0.6, 0.9, 0.1]} m={paint("#6a3a2a")} />
      </group>
      {/* equipment racks on the left side with indicator lamps */}
      <group position={[-1.75, 0, -1.2]} rotation={[0, 0.35, 0]}>
        <Box p={[0, 1.2, 0]} s={[0.95, 2.4, 0.6]} m={paint("#56645e", { metal: 0.2, rough: 0.6 })} />
        {[0.4, 0.9, 1.4, 1.9].map((y) => <Box key={y} p={[0, y, 0.305]} s={[0.85, 0.02, 0.02]} m={paint("#1a1d1f")} shadow={false} />)}
        {Object.entries(rackLamps).map(([c, items]) => <Boxes key={c} items={items} m={glow(c, 2.4)} />)}
        <mesh position={[0, 2.2, 0.31]} material={gaugeMat(1)}><circleGeometry args={[0.12, 14]} /></mesh>
      </group>
      {/* oxygen bottles + cable runs */}
      {[-2.0, -1.75].map((x, i) => <group key={x}><Cyl p={[x, 0.45, 0.6 + i * 0.25]} r1={0.12} h={0.9} m={paint("#2a5a2a", { metal: 0.3 })} seg={10} /><Cyl p={[x, 0.95, 0.6 + i * 0.25]} r1={0.05} h={0.12} m={paint("#c8c8c8", { metal: 0.6 })} seg={8} /></group>)}
      {[0, 1, 2].map((i) => <mesh key={i} position={[1.0, 2.6 + i * 0.08, -0.5]} rotation={[Math.PI / 2, 0, 0]} material={paint(["#1a1a1a", "#8a2a2a", "#2a2a6a"][i])}><cylinderGeometry args={[0.025, 0.025, 7, 6]} /></mesh>)}
      {/* radar console on the right, CRT angled toward the operator */}
      <group position={[0.45, 0, -0.75]} rotation={[0, -0.3, 0]}>
        <Box p={[0, 0.45, 0]} s={[1.5, 0.9, 0.8]} m={paint("#5a7068", { metal: 0.2, rough: 0.6 })} />
        <Box p={[0, 0.92, 0.05]} s={[1.6, 0.05, 0.9]} m={paint("#25292c")} />
        <Box p={[0, 1.5, -0.2]} s={[1.3, 1.1, 0.5]} m={paint("#4e605a", { metal: 0.2, rough: 0.6 })} />
        <Box p={[0, 1.5, -0.2]} s={[1.32, 0.04, 0.52]} m={paint("#1a1d1f")} shadow={false} />
        <mesh position={[0, 2.12, 0.06]} material={label}><planeGeometry args={[1.2, 0.15]} /></mesh>
        {[-0.45, 0.45].map((x, i) => <mesh key={x} position={[x, 1.25, 0.055]} material={gaugeMat(i + 1)}><circleGeometry args={[0.1, 14]} /></mesh>)}
        {/* knobs + toggle switches on the desk */}
        {[-0.55, -0.3, 0.3, 0.55].map((x) => <Cyl key={x} p={[x, 0.99, 0.25]} r1={0.05} h={0.08} m={paint("#1a1a1a")} seg={10} />)}
        {[-0.1, 0.0, 0.1].map((x) => <Box key={x} p={[x, 0.99, 0.32]} s={[0.025, 0.1, 0.025]} r={[0.4, 0, 0]} m={paint("#c8c8c8", { metal: 0.7 })} shadow={false} />)}
        <Box p={[0, 0.6, 0.41]} s={[1.3, 0.3, 0.02]} m={paint("#46524e")} shadow={false} />
        {[-0.45, -0.15, 0.15, 0.45].map((x) => <Box key={x} p={[x, 0.6, 0.425]} s={[0.2, 0.04, 0.01]} m={paint("#1a1d1f")} shadow={false} />)}
        <mesh position={[-0.65, 1.12, 0.3]} material={glow("#ff4a3a", 3)}><sphereGeometry args={[0.035, 8, 6]} /></mesh>
        <mesh position={[0.65, 1.12, 0.3]} material={glow("#ffb030", 3)}><sphereGeometry args={[0.035, 8, 6]} /></mesh>
        {/* headset on a hook + logbook */}
        <mesh position={[0.72, 1.7, 0.08]} rotation={[0, 0, 0]} material={paint("#2a2a2a")}><torusGeometry args={[0.13, 0.025, 6, 12, Math.PI]} /></mesh>
        <Box p={[-0.45, 0.97, 0.15]} s={[0.35, 0.04, 0.25]} r={[0, 0.3, 0]} m={paint("#6a2a2a")} />
      </group>
      {/* caged dome lamp */}
      <mesh position={[-0.3, 3.25, 0.2]} material={glow("#ffc070", 2.4)}><sphereGeometry args={[0.1, 10, 8]} /></mesh>
      <mesh position={[-0.3, 3.25, 0.25]} material={haloMat("#ffb050", 0.35)}><planeGeometry args={[1.0, 1.0]} /></mesh>
    </>
  );
});

const Radar: React.FC<{ t: number }> = ({ t }) => (
  <SetRoot id="radar">
    <hemisphereLight args={["#6a7ad8", "#6a6478", 1.1]} />
    <pointLight position={[0.2, 2.2, 2.6]} color="#8aa0ff" intensity={4} distance={7} decay={1.5} />
    <pointLight position={[0.6, 0.5, 1.4]} color="#7a8cff" intensity={3} distance={4} decay={1.5} />
    {/* cool key through the fuselage (moonlight through the canopy) – shadows on floor + rack */}
    <Key p={[3, 6, 5]} color="#a8c0ff" intensity={1.2} size={5} target={[-0.5, 0.8, -0.5]} />
    <pointLight position={[-0.3, 3.0, 0.4]} color="#ffb860" intensity={7} distance={6} decay={1.6} />
    <pointLight position={[0.3, 1.5, 0.2]} color="#46ff96" intensity={2.6 + Math.sin(t * 2.4) * 0.4} distance={3} decay={1.8} />
    <RadarStatic />
    <RadarScreen p={[0.45 + Math.sin(-0.3) * 0.06, 1.5, -0.75 + 0.06]} r={[0, -0.3, 0]} s={0.48} t={t} blips={3} />
    <Character kind="operator" position={[-0.85, 0, 0.45]} expression={exAt(t, [[0, "neutral"], [S0("radar") + 1.37, "surprised"], [S0("radar2") - 0.04, "smug"], [S0("radar2") + 0.76, "grin"]])} armR={1.1} bounce={t} />
  </SetRoot>
);

// =============================================================== FINALE (medal ceremony in the hangar)
const FinaleStatic = React.memo(() => {
  const banner = sign("HERO OF THE NIGHT", "#c8302c", "#f2e8c8", 1024, 160, "900 108px Impact, Arial Black, sans-serif", 0.25);
  const map = decal("opsmap", 512, 360, (c) => {
    c.fillStyle = "#6a8ab0"; c.fillRect(0, 0, 512, 360);
    c.fillStyle = "#c8c09a"; c.beginPath(); c.moveTo(200, 20); c.lineTo(260, 60); c.lineTo(250, 140); c.lineTo(300, 200); c.lineTo(320, 300); c.lineTo(220, 330); c.lineTo(180, 260); c.lineTo(210, 180); c.lineTo(170, 100); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(380, 240); c.lineTo(500, 220); c.lineTo(510, 360); c.lineTo(400, 360); c.closePath(); c.fill();
    c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 2; for (let i = 0; i < 512; i += 40) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 360); c.stroke(); } for (let i = 0; i < 360; i += 40) { c.beginPath(); c.moveTo(0, i); c.lineTo(512, i); c.stroke(); }
    c.strokeStyle = "#c8302c"; c.lineWidth = 6; for (const [x, y] of [[420, 250], [440, 290], [400, 300]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x - 110, y - 50); c.stroke(); c.fillStyle = "#c8302c"; c.fillRect(x - 8, y - 8, 16, 16); }
    c.strokeStyle = "#1a1a1a"; c.lineWidth = 10; c.strokeRect(5, 5, 502, 350);
  });
  const poster = useMemo(() => new THREE.MeshStandardMaterial({ map: posterTexture("EAT CARROTS", "See in the blackout!"), roughness: 0.9 }), []);
  const flags = useMemo(() => Array.from({ length: 22 }).map((_, i) => ({ x: -5 + i * 0.48, c: ["#c8302c", "#f2e8c8", "#2a4c8f"][i % 3] })), []);
  return (
    <>
      <Box p={[0, -0.05, 0]} s={[12, 0.1, 9]} m={tiled("fplank", planks("#7a5232"), 6, 4)} />
      <Box p={[0, 2.75, -2.5]} s={[12, 5.5, 0.2]} m={tiled("fwall", planks("#5a6a8a"), 1, 6)} r={[0, 0, 0]} />
      {Array.from({ length: 7 }).map((_, i) => <Box key={i} p={[-4.5 + i * 1.5, 2.75, -2.36]} s={[0.12, 5.5, 0.12]} m={paint("#3a4660")} />)}
      <Box p={[0, 0.06, -2.36]} s={[12, 0.12, 0.14]} m={paint("#3a2a20")} />
      {/* stage riser behind the hero */}
      <Box p={[0, 0.15, -1.75]} s={[6, 0.3, 1.2]} m={paint("#5a2a2a")} />
      <Box p={[0, 0.15, -1.14]} s={[6, 0.3, 0.02]} m={paint("#e8c060")} shadow={false} />
      {/* banner + bunting */}
      <mesh position={[0, 4.0, -2.33]} material={banner}><planeGeometry args={[4.4, 0.7]} /></mesh>
      {flags.map((f, i) => <mesh key={i} position={[f.x, 4.75 - Math.sin((i / 21) * Math.PI) * 0.35, -1.6]} rotation={[0, 0, Math.PI]} material={paint(f.c)}><circleGeometry args={[0.18, 3]} /></mesh>)}
      <Box p={[0, 4.78, -1.62]} s={[11, 0.015, 0.015]} m={paint("#1a1a1a")} shadow={false} />
      {/* ops map + poster on the wall */}
      <mesh position={[-2.3, 2.3, -2.35]} material={map}><planeGeometry args={[1.9, 1.34]} /></mesh>
      <Box p={[-2.3, 2.3, -2.38]} s={[2.05, 1.5, 0.04]} m={paint("#3a2a20")} />
      <mesh position={[2.9, 2.6, -2.35]} material={poster}><planeGeometry args={[0.8, 1.1]} /></mesh>
      {/* radar console – the real hero, glowing quietly at the side */}
      <group position={[1.6, 0, -1.4]} rotation={[0, -0.25, 0]}>
        <Box p={[0, 0.5, 0]} s={[1.3, 1.0, 0.7]} m={paint("#5a7068", { metal: 0.2, rough: 0.6 })} />
        <Box p={[0, 1.6, -0.15]} s={[1.1, 1.2, 0.5]} m={paint("#4e605a", { metal: 0.2 })} />
        {[-0.4, -0.15, 0.15, 0.4].map((x) => <Cyl key={x} p={[x, 1.05, 0.2]} r1={0.05} h={0.08} m={paint("#1a1a1a")} seg={10} />)}
        <mesh position={[-0.5, 1.1, 0.25]} material={glow("#ff4a3a", 3)}><sphereGeometry args={[0.035, 8, 6]} /></mesh>
      </group>
      {/* nose of the night fighter rolled into the hangar */}
      <NightFighter p={[-4.2, 1.5, -1.2]} r={[0, 0.9, 0]} s={0.5} prop={0} gear />
      {/* press cameras on tripods */}
      {[[-2.6, 1.6], [3.3, 1.2]].map(([x, z], i) => <group key={i} position={[x, 0, z]} rotation={[0, i ? -0.6 : 0.6, 0]}>
        {[0, 2.1, 4.2].map((a) => <Box key={a} p={[Math.sin(a) * 0.15, 0.6, Math.cos(a) * 0.15]} s={[0.03, 1.25, 0.03]} r={[Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25]} m={paint("#2a2a2a")} />)}
        <Box p={[0, 1.3, 0]} s={[0.3, 0.25, 0.25]} m={paint("#1f1f1f")} />
        <Cyl p={[0, 1.3, -0.18]} r1={0.07} h={0.15} rot={[Math.PI / 2, 0, 0]} m={paint("#3a3a3a")} />
        <mesh position={[0.12, 1.55, 0]} rotation={[-Math.PI / 2 + 0.3, 0, 0]} material={paint("#c8c8c8", { metal: 0.7 })}><coneGeometry args={[0.12, 0.1, 10, 1, true]} /></mesh>
      </group>)}
      {/* microphone stand */}
      <group position={[0.9, 0.3, -0.8]}>
        <Cyl p={[0, 0.02, 0]} r1={0.15} h={0.04} m={paint("#2a2a2a")} />
        <Cyl p={[0, 0.75, 0]} r1={0.02} h={1.5} m={paint("#3a3a3a", { metal: 0.6 })} />
        <mesh position={[0, 1.55, 0]} material={paint("#4a4a4a", { metal: 0.6 })}><capsuleGeometry args={[0.05, 0.1, 4, 8]} /></mesh>
      </group>
      <Crate p={[-3.6, 0, 0.8]} s={0.7} r={0.5} />
    </>
  );
});

const Finale: React.FC<{ t: number }> = ({ t }) => {
  // press-camera flash bulbs pop every ~0.7 s
  const fl = (ph: number) => { const x = ((t * 1.4 + ph) % 1); return x < 0.08 ? 1 - x / 0.08 : 0; };
  return (
    <SetRoot id="finale">
      <hemisphereLight args={["#7a8ae0", "#6a4a50", 0.95]} />
      {/* warm stage spot on the hero: hard shadow on the back wall */}
      <Spot p={[-2.5, 5.5, 4.5]} target={[0, 1, -0.5]} color="#ffd2a0" intensity={30} angle={0.75} penumbra={0.5} distance={16} />
      <Key p={[4, 6, 5]} color="#9fb4ff" intensity={0.8} size={6} target={[0, 1, -1]} map={1024} />
      <pointLight position={[1.5, 1.6, -0.7]} color="#46ff96" intensity={4} distance={4} decay={1.7} />
      {[[-2.6, 1.6, 0], [3.3, 1.2, 0.45]].map(([x, z, ph], i) => { const f = fl(ph); return f > 0 ? <React.Fragment key={i}>
        <mesh position={[x + (i ? -0.1 : 0.1), 1.6, z]} material={glow("#ffffff", 6 * f)}><sphereGeometry args={[0.08, 8, 6]} /></mesh>
        <pointLight position={[x, 1.7, z + 0.3]} color="#e8f0ff" intensity={14 * f} distance={7} decay={1.6} />
      </React.Fragment> : null; })}
      <FinaleStatic />
      <RadarScreen p={[1.6 + Math.sin(-0.25) * 0.11, 1.62, -1.4 + 0.11]} r={[0, -0.25, 0]} s={0.6} t={t} blips={4} />
      <Character kind="pilot" position={[-0.2, 0, 0.3]} expression={exAt(t, [[0, "smug"], [S0("finale") + 1.86, "grin"]])} armR={1.7} holdR="carrot" armL={0.3} bounce={t * 1.2} headTilt={0.06} />
    </SetRoot>
  );
};

/** per-set fog (applied by the pipeline when the set is rendered) – depth haze, navy not black */
export const SET_FOG: Record<string, THREE.Fog | null> = {
  kitchen: new THREE.Fog("#2a3260", 9, 40),
  blitz: new THREE.Fog("#3a3466", 22, 115),
  airfield: new THREE.Fog("#2e3a72", 22, 120),
  press: new THREE.Fog("#2a3060", 9, 40),
  radar: null,
  finale: new THREE.Fog("#2a3060", 10, 40),
};

export const World: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Kitchen t={t} />
    <Blitz t={t} />
    <Airfield t={t} />
    <Press t={t} />
    <Radar t={t} />
    <Finale t={t} />
  </>
);
