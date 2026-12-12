// WORLD props — owned by the "world & light" agent. Low-poly, chunky, rounded shapes.
import * as THREE from "three";
import React, { useMemo } from "react";
import { paint, glow } from "../materials";
import { rand } from "../shared/timeline";

type V3 = [number, number, number];

export const Box: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3; shadow?: boolean }> = ({ p, s, m, r = [0, 0, 0], shadow = true }) => (
  <mesh position={p} rotation={r} material={m} castShadow={shadow} receiveShadow><boxGeometry args={s} /></mesh>
);

/** Generic WWII twin-engine night fighter (not a replica of a specific airframe). */
export const NightFighter: React.FC<{ p: V3; r?: V3; s?: number; prop?: number }> = ({ p, r = [0, 0, 0], s = 1, prop = 0 }) => {
  const body = paint("#2b3036", { rough: 0.6 }); const belly = paint("#1d2126", { rough: 0.7 });
  const glass = paint("#9ed0e6", { rough: 0.15, metal: 0.2 });
  const roundel = (x: number) => (
    <group position={[x, 0.13, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh material={paint("#2a4c8f")}><circleGeometry args={[0.42, 24]} /></mesh>
      <mesh position={[0, 0, 0.002]} material={paint("#c8302c")}><circleGeometry args={[0.18, 24]} /></mesh>
    </group>
  );
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={body} castShadow receiveShadow><capsuleGeometry args={[0.55, 6, 8, 16]} /></mesh>
      <mesh position={[0, 0.45, 1.8]} material={glass} castShadow><sphereGeometry args={[0.5, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <Box p={[0, 0, 0.6]} s={[11, 0.22, 1.9]} m={body} />
      {roundel(-3.4)}{roundel(3.4)}
      {[-2.1, 2.1].map((x) => (
        <group key={x} position={[x, -0.05, 1.3]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={belly} castShadow><cylinderGeometry args={[0.5, 0.42, 2.6, 16]} /></mesh>
          <group position={[0, 0, 1.4]} rotation={[0, 0, prop * 40 + x]}>
            <Box p={[0, 0, 0]} s={[0.16, 2.4, 0.06]} m={paint("#151515")} />
            <Box p={[0, 0, 0]} s={[2.4, 0.16, 0.06]} m={paint("#151515")} />
          </group>
          <mesh position={[0, 0, 1.45]} rotation={[Math.PI / 2, 0, 0]} material={paint("#c9c9c9", { metal: 0.6, rough: 0.3 })}><coneGeometry args={[0.2, 0.4, 12]} /></mesh>
        </group>
      ))}
      <Box p={[0, 0.1, -3.4]} s={[4, 0.14, 1.1]} m={body} />
      <Box p={[0, 0.8, -3.5]} s={[0.14, 1.5, 1.2]} m={body} />
      {/* radar aerials on the nose: the "secret" */}
      <group position={[0, 0, 3.6]}>
        <Box p={[0, 0, 0.3]} s={[0.04, 0.04, 0.7]} m={paint("#d0d0d0", { metal: 0.7 })} />
        <Box p={[0, 0, 0.62]} s={[0.6, 0.04, 0.04]} m={paint("#d0d0d0", { metal: 0.7 })} r={[0, 0.5, 0]} />
        <Box p={[0, 0, 0.62]} s={[0.6, 0.04, 0.04]} m={paint("#d0d0d0", { metal: 0.7 })} r={[0, -0.5, 0]} />
      </group>
    </group>
  );
};

/** Generic twin-engine bomber silhouette (enemy). */
export const Bomber: React.FC<{ p: V3; r?: V3; s?: number }> = ({ p, r = [0, 0, 0], s = 1 }) => {
  const m = paint("#3a3f35", { rough: 0.8 });
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={m}><capsuleGeometry args={[0.5, 5, 6, 12]} /></mesh>
      <Box p={[0, 0, 0.3]} s={[12, 0.2, 1.6]} m={m} shadow={false} />
      <Box p={[0, 0.6, -3]} s={[0.12, 1.2, 1]} m={m} shadow={false} />
      <Box p={[0, 0.1, -3]} s={[3.6, 0.12, 0.9]} m={m} shadow={false} />
      {[-2.3, 2.3].map((x) => <mesh key={x} position={[x, 0, 0.9]} rotation={[Math.PI / 2, 0, 0]} material={m}><cylinderGeometry args={[0.38, 0.32, 2, 10]} /></mesh>)}
    </group>
  );
};

/** Row of London terraced houses with lit windows. */
export const Terrace: React.FC<{ p: V3; n?: number; seed?: number; lit?: number; r?: V3 }> = ({ p, n = 6, seed = 1, lit = 0.5, r = [0, 0, 0] }) => {
  const cols = ["#8f4b3a", "#a5654a", "#7c4436", "#9b5a44", "#b07a58"];
  return (
    <group position={p} rotation={r}>
      {Array.from({ length: n }).map((_, i) => {
        const h = 5 + Math.floor(rand(seed * 31 + i) * 3) * 1.2; const w = 3.2; const c = cols[Math.floor(rand(seed * 7 + i) * cols.length)];
        return (
          <group key={i} position={[i * w - (n * w) / 2, 0, 0]}>
            <Box p={[0, h / 2, 0]} s={[w - 0.08, h, 3]} m={paint(c)} />
            <mesh position={[0, h + 0.7, 0]} rotation={[0, Math.PI / 4, 0]} material={paint("#3d3f4a")} castShadow><coneGeometry args={[2.3, 1.4, 4]} /></mesh>
            <Box p={[0.9, h + 1.2, 0]} s={[0.5, 1.2, 0.5]} m={paint("#6a3d30")} />
            {Array.from({ length: Math.floor(h / 1.8) }).map((_, k) => [-0.75, 0.75].map((x, j) => {
              const on = rand(seed * 97 + i * 13 + k * 5 + j) < lit;
              return <Box key={`${k}${j}`} p={[x, 1.3 + k * 1.8, 1.52]} s={[0.8, 1.0, 0.05]} m={on ? glow("#ffc46b", 2.2) : paint("#1e2a3d", { rough: 0.3 })} shadow={false} />;
            }))}
          </group>
        );
      })}
    </group>
  );
};

/** Additive light beam (searchlight / volumetric shaft). */
export const Beam: React.FC<{ p: V3; r: V3; len?: number; radius?: number; color?: string; opacity?: number }> = ({ p, r, len = 40, radius = 2.2, color = "#dfe9ff", opacity = 0.18 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), [color, opacity]);
  return (
    <group position={p} rotation={r}>
      <mesh position={[0, len / 2, 0]} material={mat}><cylinderGeometry args={[radius, 0.25, len, 24, 1, true]} /></mesh>
    </group>
  );
};

/** Flickering fire: emissive blobs + point light. phase = time in seconds. */
export const Fire: React.FC<{ p: V3; s?: number; phase: number; light?: boolean }> = ({ p, s = 1, phase, light = true }) => (
  <group position={p} scale={s}>
    {[0, 1, 2, 3, 4].map((i) => {
      const f = 0.8 + Math.sin(phase * 9 + i * 2.1) * 0.15 + Math.sin(phase * 17 + i) * 0.08;
      return <mesh key={i} position={[(i - 2) * 0.35, 0.5 * f + (i % 2) * 0.2, (i % 3) * 0.2]} scale={[0.5, 1.1 * f, 0.5]} material={glow(i % 2 ? "#ff8a2a" : "#ffd25a", 3.2)}><sphereGeometry args={[0.5, 10, 8]} /></mesh>;
    })}
    {light && <pointLight position={[0, 1.5, 0.5]} color="#ff8a3a" intensity={30 * (0.85 + Math.sin(phase * 11) * 0.15)} distance={18} decay={2} />}
  </group>
);

/** Simple carrot prop. */
export const Carrot: React.FC<{ p: V3; r?: V3; s?: number }> = ({ p, r = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <mesh rotation={[Math.PI, 0, 0]} material={paint("#f07d18", { rough: 0.6 })} castShadow><coneGeometry args={[0.12, 0.7, 12]} /></mesh>
    {[-0.3, 0, 0.3].map((a) => <mesh key={a} position={[Math.sin(a) * 0.05, 0.46, 0]} rotation={[0, 0, a]} material={paint("#3e9a3a")} castShadow><coneGeometry args={[0.04, 0.3, 6]} /></mesh>)}
  </group>
);

/** CRT radar display with rotating sweep and blips. */
export const RadarScreen: React.FC<{ p: V3; r?: V3; s?: number; t: number; blips?: number }> = ({ p, r = [0, 0, 0], s = 1, t, blips = 3 }) => {
  const ang = -t * 2.4;
  return (
    <group position={p} rotation={r} scale={s}>
      <Box p={[0, 0, -0.18]} s={[1.5, 1.5, 0.4]} m={paint("#3c4a3a", { rough: 0.5, metal: 0.3 })} />
      <mesh material={paint("#0b1d10", { rough: 0.2 })}><circleGeometry args={[0.6, 48]} /></mesh>
      {[0.2, 0.4, 0.58].map((rr) => <mesh key={rr} position={[0, 0, 0.003]} material={glow("#2bff7a", 0.9)}><ringGeometry args={[rr - 0.008, rr, 64]} /></mesh>)}
      <mesh position={[0, 0, 0.006]} rotation={[0, 0, ang]} material={glow("#7dffb0", 3)}><circleGeometry args={[0.58, 32, 0, 0.5]} /></mesh>
      {Array.from({ length: blips }).map((_, i) => {
        const a = 0.7 + i * 1.9, rr = 0.25 + (i % 2) * 0.18;
        const since = (((ang - a) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const b = Math.max(0, 1 - since / 3);
        return <mesh key={i} position={[Math.cos(a) * rr, Math.sin(a) * rr, 0.01]} material={glow("#c8ffd9", 0.5 + b * 5)}><circleGeometry args={[0.035, 12]} /></mesh>;
      })}
    </group>
  );
};

/** Poster on a wall (canvas). */
export function posterTexture(title: string, sub: string, bg = "#f3e3b5") {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 720;
  const c = cv.getContext("2d")!;
  c.fillStyle = bg; c.fillRect(0, 0, 512, 720); c.strokeStyle = "#1a1a1a"; c.lineWidth = 14; c.strokeRect(7, 7, 498, 706);
  c.fillStyle = "#c8302c"; c.font = "900 76px Impact, Arial Black, sans-serif"; c.textAlign = "center"; c.fillText(title, 256, 110);
  // a carrot man
  c.fillStyle = "#f28a1e"; c.beginPath(); c.moveTo(170, 210); c.quadraticCurveTo(256, 180, 342, 210); c.lineTo(256, 560); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#222"; c.fillRect(200, 140, 112, 70); c.fillRect(176, 200, 160, 16);
  c.fillStyle = "#fff"; c.beginPath(); c.arc(228, 270, 18, 0, 7); c.arc(284, 270, 18, 0, 7); c.fill(); c.fillStyle = "#111"; c.beginPath(); c.arc(230, 272, 8, 0, 7); c.arc(286, 272, 8, 0, 7); c.fill();
  c.fillStyle = "#1a1a1a"; c.font = "bold 44px Georgia, serif"; c.fillText(sub, 256, 650);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
