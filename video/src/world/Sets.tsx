// WORLD sets + staging + per-set lighting — owned by the "world & light" agent.
// Every set is built around its own local origin and wrapped in a <SetRoot> that the
// post pipeline shows/hides per rendered shot.
import * as THREE from "three";
import React, { useMemo } from "react";
import { Character } from "../characters/Character";
import { Expression } from "../characters/draw";
import { paint, glow, brick, planks, tarmac, grass, newsprint } from "../materials";
import { setGroups, setOrigin } from "../shared/registry";
import { SHOTS, clamp, smooth } from "../shared/timeline";
import { Box, NightFighter, Bomber, Terrace, Beam, Fire, Carrot, RadarScreen, posterTexture } from "./props";

const SetRoot: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => {
  const o = setOrigin(id);
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set(id, g); }}>{children}</group>;
};

const shotT = (id: string, t: number) => { const s = SHOTS.find((x) => x.id === id)!; return { u: clamp((t - s.from) / (s.to - s.from)), s }; };
/** pick an expression from a timed list [[seconds, expr], ...] */
const exAt = (t: number, list: [number, Expression][]) => { let e = list[0][1]; for (const [k, x] of list) if (t >= k) e = x; return e; };

/** key light with soft shadow, framed on the set */
const Key: React.FC<{ p: [number, number, number]; color: string; intensity: number; size?: number; target?: [number, number, number] }> = ({ p, color, intensity, size = 8, target = [0, 0, 0] }) => {
  const light = useMemo(() => { const l = new THREE.DirectionalLight(color, intensity); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; l.shadow.radius = 4;
    const c = l.shadow.camera as THREE.OrthographicCamera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 0.5; c.far = 80; return l; }, [color, intensity, size]);
  return <><primitive object={light} position={p} /><primitive object={light.target} position={target} /></>;
};

// ---------------------------------------------------------------- KITCHEN (night)
const Kitchen: React.FC<{ t: number }> = ({ t }) => {
  const k2 = SHOTS.find((x) => x.id === "kitchen2")!;
  const family = t < k2.from; // "kitchen": whole family munching carrots; "kitchen2": kid alone in the dark
  const kt = t - k2.from;
  const poster = useMemo(() => new THREE.MeshStandardMaterial({ map: posterTexture("EAT CARROTS", "See in the blackout!"), roughness: 0.9 }), []);
  const k1 = exAt(kt, [[-9, "neutral"], [0, "worried"], [0.9, "scared"], [1.4, "stunned"]]);
  return (
    <SetRoot id="kitchen">
      <hemisphereLight args={["#7ea0ff", "#3a2a40", 0.9]} />
      <Key p={[-4, 6, 5]} color="#9db8ff" intensity={1.6} />
      <pointLight position={[0.9, 1.6, 0.9]} color="#ffb35a" intensity={family ? 10 : 6 * Math.max(0.15, 1 - kt * 0.6)} distance={9} decay={1.6} />
      {/* room */}
      <Box p={[0, -0.05, 0]} s={[12, 0.1, 10]} m={planks("#7a4e2e")} />
      <Box p={[0, 2.5, -2.2]} s={[12, 5, 0.2]} m={paint("#3f5a7a")} />
      <Box p={[-4.2, 2.5, 0]} s={[0.2, 5, 10]} m={paint("#34506e")} />
      {/* window with moon */}
      <Box p={[-1.8, 2.3, -2.08]} s={[1.6, 1.6, 0.05]} m={glow("#9fc4ff", 1.4)} shadow={false} />
      <Box p={[-1.8, 2.3, -2.04]} s={[1.7, 0.08, 0.06]} m={paint("#e9e2d0")} />
      <Box p={[-1.8, 2.3, -2.04]} s={[0.08, 1.7, 0.06]} m={paint("#e9e2d0")} />
      <mesh position={[1.9, 2.4, -2.07]} material={poster}><planeGeometry args={[1.0, 1.4]} /></mesh>
      {/* table */}
      <Box p={[0.3, 0.8, 0.4]} s={[2.6, 0.12, 1.3]} m={paint("#b0794a")} />
      {[[-0.85, 0], [1.45, 0]].map(([x], i) => <Box key={i} p={[x, 0.38, 0.4]} s={[0.12, 0.76, 1.1]} m={paint("#8a5a34")} />)}
      <Box p={[0.9, 0.9, 0.7]} s={[0.12, 0.2, 0.12]} m={paint("#eeeeee")} />
      <mesh position={[0.9, 1.06, 0.7]} material={glow("#ffcf73", 4)}><sphereGeometry args={[0.05, 10, 8]} /></mesh>
      {[0, 1, 2, 3, 4].map((i) => <Carrot key={i} p={[0.2 + i * 0.2, 0.92, 0.75 + (i % 2) * 0.12]} r={[0, 0.4 * i, Math.PI / 2]} s={0.5} />)}
      {!family && <Character kind="kid" position={[-0.05, 0, 0.3]} expression={k1} armR={1.2 + Math.sin(t * 6) * 0.08} holdR="carrot" bounce={t * 1.5} headTilt={Math.sin(t * 2) * 0.05} />}
      {family && <>
        <Character kind="mum" position={[-1.0, 0, -0.3]} expression={exAt(t, [[0, "grin"], [11.2, "smile"]])} armR={1.4} holdR="carrot" bounce={t * 2} />
        <Character kind="kid" position={[0.35, 0, 1.0]} scale={0.85} expression={exAt(t, [[0, "talk"], [11.0, "grin"]])} armR={1.3 + Math.sin(t * 9) * 0.15} holdR="carrot" bounce={t * 2.2} />
        <Character kind="officer" position={[1.6, 0, -0.2]} expression={exAt(t, [[0, "smug"], [11.4, "grin"]])} armL={0.9} holdR="carrot" armR={1.5} bounce={t * 1.8} />
      </>}
    </SetRoot>
  );
};

// ---------------------------------------------------------------- BLITZ (London at night)
const Blitz: React.FC<{ t: number }> = ({ t }) => (
  <SetRoot id="blitz">
    <hemisphereLight args={["#5c7cff", "#2a1a2a", 1.0]} />
    <Key p={[10, 20, 10]} color="#a8bfff" intensity={1.4} size={30} target={[0, 0, -10]} />
    <mesh position={[0, -0.05, -10]} rotation={[-Math.PI / 2, 0, 0]} material={tarmac()} receiveShadow><planeGeometry args={[120, 120]} /></mesh>
    {/* sky dome + moon */}
    <mesh material={new THREE.MeshBasicMaterial({ color: "#1b2a5c", side: THREE.BackSide, fog: false })}><sphereGeometry args={[150, 24, 16]} /></mesh>
    <mesh position={[-30, 45, -110]} material={glow("#fff3d0", 2.4)}><circleGeometry args={[7, 32]} /></mesh>
    <Terrace p={[0, 0, -6]} n={8} seed={2} lit={0.45} />
    <Terrace p={[-2, 0, -18]} n={10} seed={5} lit={0.3} />
    <Terrace p={[4, 0, -30]} n={12} seed={9} lit={0.2} />
    {/* St-Paul-like dome silhouette (generic) */}
    <group position={[-12, 0, -42]}>
      <Box p={[0, 6, 0]} s={[10, 12, 8]} m={paint("#4a4f63")} />
      <mesh position={[0, 15, 0]} material={paint("#5a6078")} castShadow><sphereGeometry args={[4.4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <Box p={[0, 20, 0]} s={[0.8, 3, 0.8]} m={paint("#5a6078")} />
    </group>
    {[[-14, -20, 0.5, 0.35], [10, -24, -0.4, 0.25], [2, -34, 0.15, -0.3]].map(([x, z, a, b], i) => <Beam key={i} p={[x, 0, z]} r={[b + Math.sin(t * 0.7 + i) * 0.12, 0, a + Math.sin(t * 0.5 + i * 2) * 0.15]} len={70} />)}
    <Fire p={[-6, 0, -12]} s={2.2} phase={t} />
    <Fire p={[8, 0, -16]} s={2.8} phase={t + 3} />
    <Fire p={[-2, 0, -26]} s={3.2} phase={t + 5} light={false} />
    {[0, 1, 2].map((i) => <Bomber key={i} p={[-20 + ((t * 3 + i * 9) % 50), 22 + i * 2, -30 - i * 6]} r={[0, Math.PI / 2, 0.05]} s={1.2} />)}
    {/* falling bomb in blitz2 */}
    {t > 4.4 && t < 7.2 && <mesh position={[1, 16 - (t - 4.4) * 6, -14]} material={paint("#202020")}><capsuleGeometry args={[0.3, 0.9, 4, 8]} /></mesh>}
  </SetRoot>
);

// ---------------------------------------------------------------- AIRFIELD
const Airfield: React.FC<{ t: number }> = ({ t }) => (
  <SetRoot id="airfield">
    <hemisphereLight args={["#6b86ff", "#20304a", 1.0]} />
    <Key p={[-8, 14, 8]} color="#b5c8ff" intensity={1.6} size={14} />
    <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={grass()} receiveShadow><planeGeometry args={[160, 160]} /></mesh>
    <Box p={[0, 0.01, 0]} s={[8, 0.04, 60]} m={tarmac()} />
    {/* hangar */}
    <group position={[0, 0, -9]}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={paint("#5c6670", { rough: 0.7, metal: 0.3 })} castShadow receiveShadow><cylinderGeometry args={[6, 6, 14, 24, 1, true, 0, Math.PI]} /></mesh>
      <mesh position={[0, 0, -7]} rotation={[0, 0, 0]} material={paint("#4a535c")}><circleGeometry args={[6, 24, 0, Math.PI]} /></mesh>
      <Box p={[0, 3, -6.8]} s={[4, 3, 0.1]} m={glow("#ffd08a", 1.6)} shadow={false} />
    </group>
    {[-3.5, 3.5].map((x, i) => <group key={i} position={[x, 0, 3]}><Box p={[0, 1, 0]} s={[0.15, 2, 0.15]} m={paint("#333")} /><mesh position={[0, 2.1, 0]} material={glow("#ffe0a0", 4)}><sphereGeometry args={[0.18, 10, 8]} /></mesh><pointLight position={[0, 2.1, 0.3]} color="#ffcc80" intensity={12} distance={10} decay={1.8} /></group>)}
    <NightFighter p={[0, 1.2, -1]} r={[0.06, 0.35, 0]} prop={t} s={0.9} />
    <Character kind="pilot" position={[-1.7, 0, 2.2]} expression={exAt(t, [[0, "neutral"], [1.4, "surprised"], [2.6, "smug"], [3.4, "grin"]])} armR={0.2 + smooth((t - 2.6) * 2) * 1.6} holdR="carrot" bounce={t} />
    <Character kind="operator" position={[1.8, 0, 2.0]} scale={0.95} expression={exAt(t, [[0, "neutral"], [1.4, "shocked"], [2.8, "worried"]])} armL={0.4} bounce={t + 0.4} />
    {[0, 1].map((i) => <Bomber key={i} p={[-25 + ((t * 4 + i * 20) % 60), 18 + i * 3, -40]} r={[0, Math.PI / 2, 0]} s={1.3} />)}
    {t > 1.2 && t < 4.6 && <Fire p={[-6 + (t - 1.2) * 2, 22 - (t - 1.2) * 6, -40]} s={1.6} phase={t} light={false} />}
    <mesh material={new THREE.MeshBasicMaterial({ color: "#1d2c66", side: THREE.BackSide, fog: false })}><sphereGeometry args={[150, 24, 16]} /></mesh>
  </SetRoot>
);

// ---------------------------------------------------------------- PRESS (newspaper)
const Press: React.FC<{ t: number }> = ({ t }) => {
  const paper = useMemo(() => newsprint("CAT'S EYES!", "Night ace eats his carrots"), []);
  const { u } = shotT("press", t);
  return (
    <SetRoot id="press">
      <hemisphereLight args={["#ffe2b8", "#5a3a2a", 1.1]} />
      <Key p={[3, 6, 5]} color="#ffd9a0" intensity={2.2} />
      <Box p={[0, -0.05, 0]} s={[14, 0.1, 10]} m={planks("#6b4428")} />
      <Box p={[0, 2.5, -2.4]} s={[14, 5, 0.2]} m={brick("#9a4a36")} />
      {/* rotary press drums in background */}
      {[-2.8, -1.4].map((x, i) => <mesh key={i} position={[x, 1.4, -1.5]} rotation={[0, 0, Math.PI / 2]} material={paint("#3b3f45", { metal: 0.6, rough: 0.4 })} castShadow><cylinderGeometry args={[0.6, 0.6, 1.4, 20]} /></mesh>)}
      {/* stacks of papers */}
      {[0, 1, 2].map((i) => <Box key={i} p={[2.4 + i * 0.1, 0.25 + i * 0.5, -1.2]} s={[1.1, 0.5, 0.8]} m={paint("#efe7d2")} />)}
      <pointLight position={[0, 3.2, 1]} color="#ffcc88" intensity={14} distance={10} decay={1.6} />
      <mesh position={[0, 3.3, 1]} material={glow("#ffe6b0", 3)}><sphereGeometry args={[0.15, 12, 8]} /></mesh>
      <Character kind="newsboy" position={[0, 0, 0]} expression={exAt(t, [[0, "talk"], [8.3, "grin"], [9.4, "surprised"]])} armL={1.9 + Math.sin(t * 7) * 0.12} armR={0.3} bounce={t * 2} />
      {/* newspaper held up, flies toward camera at the end */}
      <mesh position={[0.62, 1.75 + u * 0.1, 0.25 + smooth((u - 0.7) / 0.3) * 1.2]} rotation={[0, -0.25 + u * 0.2, 0.08]} material={paper} castShadow><planeGeometry args={[0.8, 1.1]} /></mesh>
    </SetRoot>
  );
};

// ---------------------------------------------------------------- RADAR (cockpit interior)
const Radar: React.FC<{ t: number }> = ({ t }) => (
  <SetRoot id="radar">
    <hemisphereLight args={["#2b4a3a", "#101a14", 0.7]} />
    <Key p={[2, 5, 4]} color="#86ffc0" intensity={0.8} />
    <pointLight position={[0, 1.4, 0.8]} color="#46ff96" intensity={12} distance={6} decay={1.6} />
    <Box p={[0, -0.05, 0]} s={[6, 0.1, 6]} m={paint("#2a2f2c")} />
    {/* curved fuselage ribs */}
    {[-1.5, -0.5, 0.5, 1.5].map((z) => <mesh key={z} position={[0, 1.2, z - 1]} rotation={[0, 0, 0]} material={paint("#3a4440", { metal: 0.4 })} castShadow><torusGeometry args={[2.0, 0.08, 8, 24, Math.PI]} /></mesh>)}
    <Box p={[0, 1.2, -2.2]} s={[4, 3, 0.1]} m={paint("#26302b")} />
    <Box p={[0, 0.55, -0.3]} s={[2.2, 1.1, 0.6]} m={paint("#4a5a4c", { rough: 0.6, metal: 0.3 })} />
    <RadarScreen p={[0, 1.35, -0.05]} s={0.62} t={t} blips={3} />
    {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 1.0, 0.0]} material={glow("#ff5040", 2)}><sphereGeometry args={[0.04, 8, 6]} /></mesh>)}
    <Character kind="operator" position={[-1.2, 0, 0.6]} expression={exAt(t, [[0, "neutral"], [15.2, "surprised"], [17.2, "smug"], [18.0, "grin"]])} armR={1.1} bounce={t} />
  </SetRoot>
);

// ---------------------------------------------------------------- FINALE
const Finale: React.FC<{ t: number }> = ({ t }) => (
  <SetRoot id="finale">
    <hemisphereLight args={["#9fb4ff", "#3a2a40", 1.0]} />
    <Key p={[-3, 5, 5]} color="#ffd2a0" intensity={2.0} />
    <pointLight position={[1.2, 1.6, -0.6]} color="#46ff96" intensity={9} distance={6} decay={1.6} />
    <Box p={[0, -0.05, 0]} s={[10, 0.1, 8]} m={tarmac()} />
    <Box p={[0, 2.5, -2.5]} s={[10, 5, 0.2]} m={paint("#2e3f5e")} />
    <RadarScreen p={[1.3, 1.5, -1.6]} s={0.9} t={t} blips={4} />
    <NightFighter p={[-3.5, 1.4, -1.8]} r={[0, 0.9, 0]} s={0.6} prop={0} />
    <Character kind="pilot" position={[-0.2, 0, 0.3]} expression={exAt(t, [[0, "smug"], [20.6, "grin"]])} armR={1.7} holdR="carrot" armL={0.3} bounce={t * 1.2} headTilt={0.06} />
  </SetRoot>
);

/** per-set fog (applied by the pipeline when the set is rendered) */
export const SET_FOG: Record<string, THREE.Fog | null> = {
  kitchen: null, blitz: new THREE.Fog("#2a3060", 25, 120), airfield: new THREE.Fog("#26346a", 20, 110), press: null, radar: null, finale: null,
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
