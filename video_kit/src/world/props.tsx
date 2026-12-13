// WORLD props — owned by the "world & light" agent. Low-poly, chunky, rounded shapes.
// Set dressing kit: everything here is cheap geometry (boxes/cylinders/instances) plus
// canvas decals, so sets can be dense (edges, silhouettes, practical lights) on software GL.
import * as THREE from "three";
import React, { useMemo } from "react";
import { paint, glow, canvasTexture } from "../materials";
import { rand } from "../shared/timeline";

export type V3 = [number, number, number];

export const Box: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3; shadow?: boolean }> = ({ p, s, m, r = [0, 0, 0], shadow = true }) => (
  <mesh position={p} rotation={r} material={m} castShadow={shadow} receiveShadow><boxGeometry args={s} /></mesh>
);
export const Cyl: React.FC<{ p: V3; r1: number; r2?: number; h: number; m: THREE.Material; rot?: V3; seg?: number; shadow?: boolean }> = ({ p, r1, r2, h, m, rot = [0, 0, 0], seg = 14, shadow = true }) => (
  <mesh position={p} rotation={rot} material={m} castShadow={shadow} receiveShadow><cylinderGeometry args={[r1, r2 ?? r1, h, seg]} /></mesh>
);

// ------------------------------------------------------------------ material helpers
const local = new Map<string, any>();
const memo = <T,>(k: string, f: () => T): T => { if (!local.has(k)) local.set(k, f()); return local.get(k) as T; };

/** Re-tile a shared textured material (clone, so other users of the shared one are untouched). */
export const tiled = (key: string, base: THREE.Material, rx: number, ry: number) => memo(`tile|${key}|${rx}|${ry}`, () => {
  const m = (base as THREE.MeshStandardMaterial).clone();
  if (m.map) { m.map = m.map.clone(); m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.repeat.set(rx, ry); m.map.needsUpdate = true; }
  return m;
});

/** Canvas texture only (re-uses the materials module's canvasTexture cache). */
const tex = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => canvasTexture(`world|${key}`, w, h, draw).map!;

/** Lit decal (sign, poster, map) drawn on canvas. */
export const decal = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, emissive = 0) => memo(`decal|${key}|${emissive}`, () => {
  const map = tex(key, w, h, draw);
  return new THREE.MeshStandardMaterial({ map, roughness: 0.9, emissive: emissive ? new THREE.Color("#ffffff") : new THREE.Color("#000000"), emissiveMap: emissive ? map : null, emissiveIntensity: emissive });
});

/** Soft round puff (smoke / haze / glow halo). */
const puffTex = () => tex("puff", 128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.5, "rgba(255,255,255,0.55)"); g.addColorStop(1, "rgba(255,255,255,0)");
  c.clearRect(0, 0, 128, 128); c.fillStyle = g; c.fillRect(0, 0, 128, 128);
});
export const smokeMat = (color: string, opacity: number) => memo(`smoke|${color}|${opacity}`, () =>
  new THREE.MeshBasicMaterial({ map: puffTex(), color, transparent: true, opacity, depthWrite: false }));
export const haloMat = (color: string, opacity: number) => memo(`halo|${color}|${opacity}`, () =>
  new THREE.MeshBasicMaterial({ map: puffTex(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
export const skyMat = (color: string) => memo(`sky|${color}`, () => new THREE.MeshBasicMaterial({ color, side: THREE.BackSide, fog: false }));

/** Vertical gradient sky dome (horizon glow → zenith). */
export const GradientSky: React.FC<{ top: string; mid: string; horizon: string; r?: number }> = ({ top, mid, horizon, r = 150 }) => {
  const m = memo(`gsky|${top}|${mid}|${horizon}`, () => {
    const t = tex(`gsky${top}${mid}${horizon}`, 4, 256, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, top); g.addColorStop(0.38, mid); g.addColorStop(0.5, horizon); g.addColorStop(1, horizon);
      c.fillStyle = g; c.fillRect(0, 0, 4, 256);
    });
    const tt = t.clone(); tt.wrapS = tt.wrapT = THREE.ClampToEdgeWrapping; tt.repeat.set(1, 1); tt.needsUpdate = true;
    return new THREE.MeshBasicMaterial({ map: tt, side: THREE.BackSide, fog: false });
  });
  return <mesh material={m}><sphereGeometry args={[r, 24, 16]} /></mesh>;
};

// ------------------------------------------------------------------ instanced helpers
/** Many boxes in one draw call (windows, bricks, runway lights, stars...). */
export const Boxes: React.FC<{ items: { p: V3; s: V3; r?: V3 }[]; m: THREE.Material; shadow?: boolean }> = ({ items, m, shadow = false }) => {
  const mesh = useMemo(() => {
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), m, Math.max(1, items.length));
    const o = new THREE.Object3D();
    items.forEach((it, i) => { o.position.set(...it.p); o.rotation.set(...(it.r ?? [0, 0, 0])); o.scale.set(...it.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.count = items.length; im.castShadow = shadow; im.receiveShadow = true; im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
    return im;
  }, [items, m, shadow]);
  return <primitive object={mesh} />;
};

// ------------------------------------------------------------------ vehicles
/** Generic WWII twin-engine night fighter (not a replica of a specific airframe). */
export const NightFighter: React.FC<{ p: V3; r?: V3; s?: number; prop?: number; gear?: boolean }> = ({ p, r = [0, 0, 0], s = 1, prop = 0, gear = false }) => {
  const body = paint("#4a5560", { rough: 0.6 }); const belly = paint("#363d46", { rough: 0.7 });
  const glass = paint("#9ed0e6", { rough: 0.15, metal: 0.2 });
  const roundel = (x: number) => (
    <group position={[x, 0.13, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh material={paint("#2a4c8f")}><circleGeometry args={[0.42, 24]} /></mesh>
      <mesh position={[0, 0, 0.002]} material={paint("#e8e0c8")}><circleGeometry args={[0.28, 24]} /></mesh>
      <mesh position={[0, 0, 0.004]} material={paint("#c8302c")}><circleGeometry args={[0.15, 24]} /></mesh>
    </group>
  );
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={body} castShadow receiveShadow><capsuleGeometry args={[0.55, 6, 8, 16]} /></mesh>
      <mesh position={[0, 0.45, 1.8]} material={glass} castShadow><sphereGeometry args={[0.5, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      {[1.45, 1.8, 2.15].map((z) => <Box key={z} p={[0, 0.72, z]} s={[0.9, 0.04, 0.04]} m={belly} shadow={false} />)}
      <Box p={[0, 0, 0.6]} s={[11, 0.22, 1.9]} m={body} />
      {/* panel lines / flaps */}
      {[-4, -2.8, 2.8, 4].map((x) => <Box key={x} p={[x, 0.12, 0.6]} s={[0.03, 0.02, 1.9]} m={belly} shadow={false} />)}
      <Box p={[0, 0.12, -0.2]} s={[10.6, 0.02, 0.04]} m={belly} shadow={false} />
      {roundel(-3.4)}{roundel(3.4)}
      {[-2.1, 2.1].map((x) => (
        <group key={x} position={[x, -0.05, 1.3]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={belly} castShadow><cylinderGeometry args={[0.5, 0.42, 2.6, 16]} /></mesh>
          <mesh position={[0, 0, 1.25]} rotation={[Math.PI / 2, 0, 0]} material={paint("#1a1d21")}><torusGeometry args={[0.47, 0.06, 6, 16]} /></mesh>
          <group position={[0, 0, 1.4]} rotation={[0, 0, prop * 40 + x]}>
            <Box p={[0, 0, 0]} s={[0.16, 2.4, 0.06]} m={paint("#151515")} />
            <Box p={[0, 0, 0]} s={[2.4, 0.16, 0.06]} m={paint("#151515")} />
            {[1.1, -1.1].map((y) => <Box key={y} p={[0, y, 0.01]} s={[0.17, 0.16, 0.07]} m={paint("#e8c43a")} shadow={false} />)}
          </group>
          <mesh position={[0, 0, 1.45]} rotation={[Math.PI / 2, 0, 0]} material={paint("#c9c9c9", { metal: 0.6, rough: 0.3 })}><coneGeometry args={[0.2, 0.4, 12]} /></mesh>
          {gear && <group position={[0, -0.5, 0.4]}>
            <Box p={[0, -0.35, 0]} s={[0.1, 0.8, 0.1]} m={paint("#1a1d21")} />
            <mesh position={[0, -0.85, 0]} rotation={[0, 0, Math.PI / 2]} material={paint("#151515")} castShadow><cylinderGeometry args={[0.32, 0.32, 0.22, 16]} /></mesh>
            <mesh position={[0.12, -0.85, 0]} rotation={[0, 0, Math.PI / 2]} material={paint("#8a8f96", { metal: 0.5 })}><cylinderGeometry args={[0.14, 0.14, 0.02, 12]} /></mesh>
          </group>}
        </group>
      ))}
      {gear && <><Box p={[0, -0.75, -3.3]} s={[0.06, 0.5, 0.06]} m={paint("#1a1d21")} /><mesh position={[0, -1.0, -3.3]} rotation={[0, 0, Math.PI / 2]} material={paint("#151515")}><cylinderGeometry args={[0.14, 0.14, 0.1, 10]} /></mesh></>}
      <Box p={[0, 0.1, -3.4]} s={[4, 0.14, 1.1]} m={body} />
      <Box p={[0, 0.8, -3.5]} s={[0.14, 1.5, 1.2]} m={body} />
      <Box p={[0.08, 0.95, -3.55]} s={[0.01, 0.5, 0.5]} m={paint("#c8302c")} shadow={false} />
      <Box p={[0.08, 0.95, -3.55]} s={[0.012, 0.5, 0.17]} m={paint("#e8e0c8")} shadow={false} />
      {/* radar aerials on the nose: the "secret" */}
      <group position={[0, 0, 3.6]}>
        <Box p={[0, 0, 0.3]} s={[0.04, 0.04, 0.7]} m={paint("#d0d0d0", { metal: 0.7 })} />
        <Box p={[0, 0, 0.62]} s={[0.6, 0.04, 0.04]} m={paint("#d0d0d0", { metal: 0.7 })} r={[0, 0.5, 0]} />
        <Box p={[0, 0, 0.62]} s={[0.6, 0.04, 0.04]} m={paint("#d0d0d0", { metal: 0.7 })} r={[0, -0.5, 0]} />
      </group>
      {[-3.6, 3.6].map((x) => <group key={x} position={[x, 0, 1.3]}><Box p={[0, 0, 0.4]} s={[0.03, 0.03, 0.8]} m={paint("#d0d0d0", { metal: 0.7 })} /><Box p={[0, 0, 0.75]} s={[0.03, 0.5, 0.03]} m={paint("#d0d0d0", { metal: 0.7 })} /></group>)}
      {/* navigation lights */}
      <mesh position={[-5.5, 0, 0.6]} material={glow("#ff4a3a", 3)}><sphereGeometry args={[0.09, 8, 6]} /></mesh>
      <mesh position={[5.5, 0, 0.6]} material={glow("#4aff7a", 3)}><sphereGeometry args={[0.09, 8, 6]} /></mesh>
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
      {[-2.3, 2.3].map((x) => <mesh key={`e${x}`} position={[x, 0, -0.2]} material={glow("#ff9a40", 2.5)}><sphereGeometry args={[0.16, 8, 6]} /></mesh>)}
    </group>
  );
};

// ------------------------------------------------------------------ city
/** Row of London terraced houses with lit windows (frames, sills, doors, chimneys). */
export const Terrace: React.FC<{ p: V3; n?: number; seed?: number; lit?: number; r?: V3; glowI?: number }> = ({ p, n = 6, seed = 1, lit = 0.5, r = [0, 0, 0], glowI = 1.3 }) => {
  const cols = ["#8f4b3a", "#a5654a", "#7c4436", "#9b5a44", "#b07a58", "#8a6a58"];
  const data = useMemo(() => {
    const on: { p: V3; s: V3 }[] = [], off: { p: V3; s: V3 }[] = [], frames: { p: V3; s: V3 }[] = [], sills: { p: V3; s: V3 }[] = [];
    const houses: { x: number; h: number; c: string; roof: number }[] = [];
    const w = 3.2;
    for (let i = 0; i < n; i++) {
      const h = 5 + Math.floor(rand(seed * 31 + i) * 3) * 1.2; const x = i * w - (n * w) / 2;
      houses.push({ x, h, c: cols[Math.floor(rand(seed * 7 + i) * cols.length)], roof: rand(seed * 3 + i) });
      const rows = Math.floor((h - 1.2) / 1.8);
      for (let k = 0; k < rows; k++) for (const [j, wx] of [-0.8, 0.8].entries()) {
        if (k === 0 && j === 0) continue; // door goes here
        const y = 1.4 + k * 1.8; const isOn = rand(seed * 97 + i * 13 + k * 5 + j) < lit;
        (isOn ? on : off).push({ p: [x + wx, y, 1.52], s: [0.7, 0.95, 0.05] });
        frames.push({ p: [x + wx, y, 1.56], s: [0.06, 0.95, 0.04] }, { p: [x + wx, y + 0.1, 1.56], s: [0.7, 0.05, 0.04] });
        sills.push({ p: [x + wx, y - 0.52, 1.58], s: [0.85, 0.08, 0.16] }, { p: [x + wx, y + 0.52, 1.56], s: [0.85, 0.07, 0.1] });
      }
    }
    return { on, off, frames, sills, houses, w };
  }, [n, seed, lit]);
  return (
    <group position={p} rotation={r}>
      {data.houses.map((h, i) => (
        <group key={i} position={[h.x, 0, 0]}>
          <Box p={[0, h.h / 2, 0]} s={[data.w - 0.08, h.h, 3]} m={paint(h.c)} />
          <Box p={[0, h.h + 0.08, 0]} s={[data.w + 0.05, 0.16, 3.2]} m={paint("#d8cdb8")} shadow={false} />
          {h.roof > 0.35
            ? <mesh position={[0, h.h + 0.7, 0]} rotation={[0, Math.PI / 4, 0]} material={paint("#3d3f4a")} castShadow><coneGeometry args={[2.3, 1.4, 4]} /></mesh>
            : <Box p={[0, h.h + 0.3, 0]} s={[data.w - 0.3, 0.45, 2.6]} m={paint("#3d3f4a")} />}
          <Box p={[0.9, h.h + 1.2, 0]} s={[0.5, 1.2, 0.5]} m={paint("#6a3d30")} />
          {[0.8, 1.0].map((cx) => <Cyl key={cx} p={[cx, h.h + 1.92, 0]} r1={0.08} h={0.3} m={paint("#a86a4a")} shadow={false} />)}
          {/* front door + step */}
          <Box p={[-0.8, 0.85, 1.52]} s={[0.75, 1.6, 0.06]} m={paint(["#1f3a5a", "#5a1f24", "#1f4a34"][i % 3])} shadow={false} />
          <mesh position={[-0.6, 0.85, 1.57]} material={paint("#d8b04a", { metal: 0.6 })}><sphereGeometry args={[0.05, 6, 4]} /></mesh>
          <Box p={[-0.8, 0.08, 1.75]} s={[1.0, 0.16, 0.5]} m={paint("#a8a094")} />
        </group>
      ))}
      <Boxes items={data.on} m={glow("#ffbf66", glowI)} />
      <Boxes items={data.off} m={paint("#26344a", { rough: 0.3 })} />
      <Boxes items={data.frames} m={paint("#e2d8c4")} />
      <Boxes items={data.sills} m={paint("#d0c4ac")} />
    </group>
  );
};

/** Distant skyline layer: flat blocks with a canvas facade (lit windows), cheap and dense. */
export const Skyline: React.FC<{ p: V3; n: number; seed: number; w?: number; hMin?: number; hMax?: number; color?: string; lit?: number }> = ({ p, n, seed, w = 4, hMin = 6, hMax = 16, color = "#2a3150", lit = 0.18 }) => {
  const mat = memo(`sky|${seed}|${color}|${lit}`, () => {
    const draw = (emit: boolean) => (c: CanvasRenderingContext2D) => {
      c.fillStyle = emit ? "#000" : color; c.fillRect(0, 0, 128, 256);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) {
        const on = rand(seed * 131 + y * 7 + x * 3) < lit;
        c.fillStyle = on ? "#ffc06a" : emit ? "#000" : "rgba(10,14,30,0.55)";
        c.fillRect(8 + x * 20, 6 + y * 16, 11, 9);
      }
    };
    const map = tex(`fac${seed}${color}${lit}`, 128, 256, draw(false));
    const em = tex(`face${seed}${color}${lit}`, 128, 256, draw(true));
    return new THREE.MeshStandardMaterial({ map, emissiveMap: em, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 1.6, roughness: 0.95 });
  });
  const blocks = useMemo(() => Array.from({ length: n }).map((_, i) => ({ x: (i - n / 2) * w * 0.95 + rand(seed + i * 5) * 1.2, h: hMin + rand(seed * 11 + i) * (hMax - hMin), d: rand(seed * 3 + i) * 3, top: rand(seed * 17 + i) })), [n, seed, w, hMin, hMax]);
  return (
    <group position={p}>
      {blocks.map((b, i) => (
        <group key={i} position={[b.x, 0, -b.d]}>
          <mesh position={[0, b.h / 2, 0]} material={mat} receiveShadow><boxGeometry args={[w * 0.9, b.h, 3]} /></mesh>
          {b.top > 0.6 && <mesh position={[0, b.h + 0.9, 0]} rotation={[0, Math.PI / 4, 0]} material={paint(color)}><coneGeometry args={[w * 0.66, 1.8, 4]} /></mesh>}
          {b.top < 0.25 && <Box p={[w * 0.2, b.h + 1.2, 0]} s={[0.5, 2.4, 0.5]} m={paint(color)} shadow={false} />}
          {b.top > 0.25 && b.top < 0.4 && <Cyl p={[0, b.h + 1.5, 0]} r1={0.15} r2={0.3} h={3} m={paint(color)} shadow={false} />}
        </group>
      ))}
    </group>
  );
};

/** Bombed-out ruin wall with jagged top. */
export const Ruin: React.FC<{ p: V3; r?: V3; w?: number; h?: number; seed?: number; m: THREE.Material }> = ({ p, r = [0, 0, 0], w = 4, h = 4, seed = 1, m }) => {
  const n = 8;
  return (
    <group position={p} rotation={r}>
      {Array.from({ length: n }).map((_, i) => { const hh = h * (0.35 + rand(seed * 13 + i) * 0.65); return <Box key={i} p={[(i - n / 2 + 0.5) * (w / n), hh / 2, 0]} s={[w / n + 0.02, hh, 0.4]} m={m} />; })}
      {/* blown-out window holes */}
      {[-w * 0.25, w * 0.2].map((x, i) => <Box key={i} p={[x, h * 0.32, 0.21]} s={[0.6, 0.8, 0.02]} m={paint("#141a2a")} shadow={false} />)}
      <Rubble p={[0, 0, 0.8]} n={14} spread={w * 0.6} seed={seed} />
    </group>
  );
};

/** Pile of bricks / debris. */
export const Rubble: React.FC<{ p: V3; n?: number; spread?: number; seed?: number }> = ({ p, n = 12, spread = 1.5, seed = 1 }) => {
  const items = useMemo(() => Array.from({ length: n }).map((_, i) => {
    const s = 0.15 + rand(seed * 7 + i) * 0.35;
    return { p: [(rand(seed + i * 3) - 0.5) * spread * 2, s * 0.4, (rand(seed * 5 + i) - 0.5) * spread] as V3, s: [s * 1.6, s * 0.8, s] as V3, r: [rand(i) * 0.6, rand(i + 9) * 3, rand(i + 4) * 0.5] as V3 };
  }), [n, spread, seed]);
  return <group position={p}><Boxes items={items} m={paint("#8a5a48")} shadow /></group>;
};

/** Barrage balloon. */
export const Balloon: React.FC<{ p: V3; s?: number; r?: number }> = ({ p, s = 1, r = 0 }) => (
  <group position={p} scale={s} rotation={[0, r, 0]}>
    <mesh scale={[1, 1, 2.2]} material={paint("#9aa3ad", { rough: 0.6 })}><sphereGeometry args={[1, 16, 12]} /></mesh>
    {[0, 2.1, 4.2].map((a) => <Box key={a} p={[Math.cos(a) * 0.7, Math.sin(a) * 0.7, -2]} s={[0.1, 0.9, 0.9]} r={[0, 0, a]} m={paint("#8a939d")} shadow={false} />)}
    <Box p={[0, -20, 0]} s={[0.03, 40, 0.03]} m={paint("#20242c")} shadow={false} />
  </group>
);

/** Searchlight unit on the ground + beam. */
export const Searchlight: React.FC<{ p: V3; r: V3; len?: number; opacity?: number }> = ({ p, r, len = 80, opacity = 0.16 }) => (
  <group position={p}>
    <Cyl p={[0, 0.4, 0]} r1={0.7} h={0.8} m={paint("#3a4048")} />
    <group rotation={r}>
      <Cyl p={[0, 0.9, 0]} r1={0.55} r2={0.45} h={1.0} m={paint("#4a525c", { metal: 0.4 })} />
      <mesh position={[0, 1.42, 0]} rotation={[-Math.PI / 2, 0, 0]} material={glow("#f4f8ff", 4)}><circleGeometry args={[0.5, 16]} /></mesh>
      <Beam p={[0, 1.4, 0]} r={[0, 0, 0]} len={len} radius={3.2} opacity={opacity} />
    </group>
  </group>
);

/** Additive light beam (searchlight / volumetric shaft). */
export const Beam: React.FC<{ p: V3; r: V3; len?: number; radius?: number; color?: string; opacity?: number }> = ({ p, r, len = 40, radius = 2.2, color = "#dfe9ff", opacity = 0.18 }) => {
  const mat = memo(`beam|${color}|${opacity}`, () => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  const core = memo(`beamc|${color}|${opacity}`, () => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: opacity * 1.6, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  return (
    <group position={p} rotation={r}>
      <mesh position={[0, len / 2, 0]} material={mat}><cylinderGeometry args={[radius, 0.3, len, 20, 1, true]} /></mesh>
      <mesh position={[0, len / 2, 0]} material={core}><cylinderGeometry args={[radius * 0.4, 0.15, len, 12, 1, true]} /></mesh>
    </group>
  );
};

/** Flickering fire: emissive blobs + optional point light. phase = time in seconds. */
export const Fire: React.FC<{ p: V3; s?: number; phase: number; light?: boolean; power?: number }> = ({ p, s = 1, phase, light = true, power = 1 }) => (
  <group position={p} scale={s}>
    {/* cartoon flame tongues: 3 layers (red-orange outside, orange, yellow core), flickering height and sway */}
    {[
      { n: 5, w: 0.42, h: 1.7, z: 0, col: "#ff4a12", k: 1.5, spread: 0.36 },
      { n: 4, w: 0.34, h: 1.25, z: 0.15, col: "#ff9124", k: 1.7, spread: 0.3 },
      { n: 3, w: 0.22, h: 0.75, z: 0.3, col: "#ffd85a", k: 1.9, spread: 0.24 },
    ].flatMap((L, li) => Array.from({ length: L.n }).map((_, i) => {
      const c = i - (L.n - 1) / 2;
      const f = 0.82 + Math.sin(phase * 9 + i * 2.1 + li) * 0.14 + Math.sin(phase * 17 + i * 1.3) * 0.07;
      const h = L.h * f * (1 - Math.abs(c) / (L.n + 1));
      const sway = Math.sin(phase * 6 + i * 1.7 + li * 0.8) * 0.18;
      return <mesh key={li + "-" + i} position={[c * L.spread, h / 2, L.z]} rotation={[0, 0, sway - c * 0.12]} material={glow(L.col, L.k)}><coneGeometry args={[L.w, h, 7]} /></mesh>;
    }))}
    <mesh position={[0, 0.9, 0.4]} material={haloMat("#ff8a3a", 0.5)}><planeGeometry args={[4, 3.5]} /></mesh>
    {light && <pointLight position={[0, 1.5, 0.8]} color="#ff8a3a" intensity={30 * power * (0.85 + Math.sin(phase * 11) * 0.15)} distance={22} decay={2} />}
  </group>
);

/** Rising smoke column (transparent puffs, drift with time). */
export const Smoke: React.FC<{ p: V3; phase: number; n?: number; s?: number; color?: string; opacity?: number; drift?: number }> = ({ p, phase, n = 8, s = 1, color = "#3a3448", opacity = 0.55, drift = 0.6 }) => (
  <group position={p} scale={s}>
    {Array.from({ length: n }).map((_, i) => {
      const u = ((phase * 0.12 + i / n) % 1);
      const sc = 1.2 + u * 3.5;
      return <mesh key={i} position={[u * u * drift * 8 + Math.sin(i * 2.3) * 0.4, u * 12, -i * 0.05]} material={smokeMat(color, opacity)} scale={[sc, sc, 1]}><planeGeometry args={[1, 1]} /></mesh>;
    })}
  </group>
);

/** Simple carrot prop. */
export const Carrot: React.FC<{ p: V3; r?: V3; s?: number }> = ({ p, r = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <mesh rotation={[Math.PI, 0, 0]} material={paint("#f07d18", { rough: 0.6 })} castShadow><coneGeometry args={[0.12, 0.7, 12]} /></mesh>
    {[-0.3, 0, 0.3].map((a) => <mesh key={a} position={[Math.sin(a) * 0.05, 0.46, 0]} rotation={[0, 0, a]} material={paint("#3e9a3a")} castShadow><coneGeometry args={[0.04, 0.3, 6]} /></mesh>)}
  </group>
);

/** CRT radar display with rotating sweep and blips (screen only + bezel, mount it on a console). */
export const RadarScreen: React.FC<{ p: V3; r?: V3; s?: number; t: number; blips?: number }> = ({ p, r = [0, 0, 0], s = 1, t, blips = 3 }) => {
  const ang = -t * 2.4;
  return (
    <group position={p} rotation={r} scale={s}>
      <Box p={[0, 0, -0.2]} s={[1.5, 1.5, 0.4]} m={paint("#2e3438", { rough: 0.5, metal: 0.4 })} />
      <mesh position={[0, 0, 0.005]} material={paint("#1d2226", { metal: 0.5, rough: 0.4 })}><ringGeometry args={[0.6, 0.72, 40]} /></mesh>
      {[[-0.62, -0.62], [0.62, -0.62], [-0.62, 0.62], [0.62, 0.62]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.01]} material={paint("#9aa0a6", { metal: 0.7, rough: 0.3 })}><circleGeometry args={[0.04, 8]} /></mesh>)}
      <mesh material={paint("#06200f", { rough: 0.2 })}><circleGeometry args={[0.6, 48]} /></mesh>
      {[0.2, 0.4, 0.58].map((rr) => <mesh key={rr} position={[0, 0, 0.003]} material={glow("#2bff7a", 0.7)}><ringGeometry args={[rr - 0.008, rr, 64]} /></mesh>)}
      <Box p={[0, 0, 0.003]} s={[1.16, 0.008, 0.001]} m={glow("#2bff7a", 0.5)} shadow={false} />
      <Box p={[0, 0, 0.003]} s={[0.008, 1.16, 0.001]} m={glow("#2bff7a", 0.5)} shadow={false} />
      <mesh position={[0, 0, 0.006]} rotation={[0, 0, ang]} material={glow("#7dffb0", 2.2)}><circleGeometry args={[0.58, 32, 0, 0.45]} /></mesh>
      {Array.from({ length: blips }).map((_, i) => {
        const a = 0.7 + i * 1.9, rr = 0.25 + (i % 2) * 0.18;
        const since = (((ang - a) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const b = Math.max(0, 1 - since / 3);
        return <mesh key={i} position={[Math.cos(a) * rr, Math.sin(a) * rr, 0.01]} material={glow("#c8ffd9", 0.5 + b * 5)}><circleGeometry args={[0.035, 12]} /></mesh>;
      })}
      <mesh position={[0, 0, 0.05]} material={haloMat("#3aff8a", 0.22)}><planeGeometry args={[2.2, 2.2]} /></mesh>
    </group>
  );
};

// ------------------------------------------------------------------ interiors
const JAR_COLS = ["#d8572a", "#e8b04a", "#6aa36a", "#c8302c", "#e8e0c8", "#4a7ab0", "#a85a8a", "#f0d070"];
/** Wall shelf with jars, tins, books and plates. */
export const Shelf: React.FC<{ p: V3; w?: number; rows?: number; gap?: number; seed?: number; wood?: string }> = ({ p, w = 2, rows = 2, gap = 0.55, seed = 1, wood = "#7a4e2e" }) => {
  const d = useMemo(() => {
    const jars: { p: V3; s: V3; c: string; kind: number }[] = [];
    for (let r = 0; r < rows; r++) {
      let x = -w / 2 + 0.1;
      let k = 0;
      while (x < w / 2 - 0.15) {
        const kind = Math.floor(rand(seed * 19 + r * 7 + k) * 4); const c = JAR_COLS[Math.floor(rand(seed * 23 + r * 5 + k * 3) * JAR_COLS.length)];
        const h = kind === 2 ? 0.28 + rand(k + seed) * 0.12 : 0.16 + rand(seed + k * 9) * 0.16; const wd = kind === 2 ? 0.07 : kind === 3 ? 0.3 : 0.15;
        jars.push({ p: [x + wd / 2, r * gap + 0.04, 0.12], s: [wd, h, 0.18], c, kind });
        x += wd + (kind === 2 ? 0.005 : 0.04 + rand(seed * 3 + k) * 0.05); k++;
      }
    }
    return jars;
  }, [w, rows, gap, seed]);
  return (
    <group position={p}>
      {Array.from({ length: rows }).map((_, r) => <Box key={r} p={[0, r * gap, 0.14]} s={[w, 0.05, 0.3]} m={paint(wood)} />)}
      {[-w / 2 + 0.1, w / 2 - 0.1].map((x) => <Box key={x} p={[x, (rows - 1) * gap / 2 - 0.1, 0.05]} s={[0.05, (rows - 1) * gap + 0.25, 0.12]} m={paint("#3a2a20")} shadow={false} />)}
      {d.map((j, i) => j.kind === 0
        ? <group key={i}><Cyl p={[j.p[0], j.p[1] + j.s[1] / 2, j.p[2]]} r1={j.s[0] / 2} h={j.s[1]} m={paint(j.c, { rough: 0.35 })} seg={10} /><Cyl p={[j.p[0], j.p[1] + j.s[1] + 0.02, j.p[2]]} r1={j.s[0] / 2 + 0.01} h={0.04} m={paint("#c8c0b0", { metal: 0.5 })} seg={10} shadow={false} /></group>
        : j.kind === 1 ? <Cyl key={i} p={[j.p[0], j.p[1] + j.s[1] / 2, j.p[2]]} r1={j.s[0] / 2} h={j.s[1]} m={paint(j.c, { metal: 0.3, rough: 0.5 })} seg={10} />
        : j.kind === 2 ? <Box key={i} p={[j.p[0], j.p[1] + j.s[1] / 2, j.p[2]]} s={[j.s[0], j.s[1], 0.22]} m={paint(j.c)} />
        : <Cyl key={i} p={[j.p[0], j.p[1] + 0.15, j.p[2] - 0.05]} r1={0.15} h={0.03} rot={[Math.PI / 2 - 0.15, 0, 0]} m={paint("#eee8dc")} seg={16} />)}
    </group>
  );
};

/** Window with frame, mullions, sill, optional blackout-tape cross and curtains. pane = glow material. */
export const WindowFrame: React.FC<{ p: V3; w?: number; h?: number; pane: THREE.Material; frame?: string; tape?: boolean; curtain?: string; r?: V3 }> = ({ p, w = 1.4, h = 1.6, pane, frame = "#e9e2d0", tape = false, curtain, r = [0, 0, 0] }) => {
  const f = paint(frame);
  return (
    <group position={p} rotation={r}>
      <Box p={[0, 0, -0.04]} s={[w, h, 0.03]} m={pane} shadow={false} />
      {[-1, 1].map((k) => <Box key={`v${k}`} p={[k * (w / 2 + 0.05), 0, 0]} s={[0.1, h + 0.2, 0.12]} m={f} />)}
      {[-1, 1].map((k) => <Box key={`h${k}`} p={[0, k * (h / 2 + 0.05), 0]} s={[w + 0.2, 0.1, 0.12]} m={f} />)}
      <Box p={[0, 0, 0]} s={[0.05, h, 0.06]} m={f} shadow={false} />
      <Box p={[0, h * 0.12, 0]} s={[w, 0.05, 0.06]} m={f} shadow={false} />
      <Box p={[0, -h / 2 - 0.12, 0.1]} s={[w + 0.4, 0.07, 0.3]} m={f} />
      {tape && [0.85, -0.85].map((a) => <React.Fragment key={a}>
        <Box p={[-w / 4, 0, 0.01]} s={[0.05, Math.hypot(w / 2, h) * 0.95, 0.01]} r={[0, 0, a * Math.atan2(w / 2, h)]} m={paint("#d8cba8")} shadow={false} />
        <Box p={[w / 4, 0, 0.01]} s={[0.05, Math.hypot(w / 2, h) * 0.95, 0.01]} r={[0, 0, a * Math.atan2(w / 2, h)]} m={paint("#d8cba8")} shadow={false} />
      </React.Fragment>)}
      {curtain && [-1, 1].map((k) => <group key={`c${k}`}>
        {[0, 1, 2].map((i) => <Cyl key={i} p={[k * (w / 2 + 0.2 + i * 0.1), -0.05, 0.12]} r1={0.07} h={h + 0.35} m={paint(curtain)} seg={8} />)}
      </group>)}
      {curtain && <Cyl p={[0, h / 2 + 0.25, 0.14]} r1={0.03} h={w + 1.1} rot={[0, 0, Math.PI / 2]} m={paint("#6a4a2a", { metal: 0.3 })} shadow={false} />}
    </group>
  );
};

/** Hanging lamp: cord + shade + bulb (+ halo). The light itself is placed by the set. */
export const Pendant: React.FC<{ p: V3; cord?: number; shade?: string; on?: number }> = ({ p, cord = 1, shade = "#2f5a4a", on = 1 }) => (
  <group position={p}>
    <Box p={[0, cord / 2 + 0.15, 0]} s={[0.02, cord, 0.02]} m={paint("#1a1a1a")} shadow={false} />
    <mesh position={[0, 0.1, 0]} material={paint(shade, { rough: 0.5, metal: 0.2 })} castShadow={false}><coneGeometry args={[0.35, 0.3, 16, 1, true]} /></mesh>
    <mesh position={[0, -0.02, 0]} material={on > 0.05 ? glow("#ffd890", 3 * on) : paint("#cfc8b0")}><sphereGeometry args={[0.09, 10, 8]} /></mesh>
    {on > 0.05 && <mesh position={[0, -0.05, 0.05]} material={haloMat("#ffb860", 0.45 * on)}><planeGeometry args={[1.4, 1.4]} /></mesh>}
  </group>
);

/** Victorian street lamp (post + lantern). */
export const LampPost: React.FC<{ p: V3; h?: number; on?: number }> = ({ p, h = 3.6, on = 1 }) => (
  <group position={p}>
    <Cyl p={[0, 0.2, 0]} r1={0.16} r2={0.2} h={0.4} m={paint("#20262e", { metal: 0.4 })} />
    <Cyl p={[0, h / 2, 0]} r1={0.06} r2={0.09} h={h} m={paint("#20262e", { metal: 0.4 })} />
    <Box p={[0, h - 0.6, 0]} s={[0.5, 0.05, 0.05]} m={paint("#20262e")} />
    <mesh position={[0, h + 0.2, 0]} material={on > 0.05 ? glow("#ffcf80", 2.6 * on) : paint("#30363e")}><cylinderGeometry args={[0.18, 0.13, 0.4, 6]} /></mesh>
    <mesh position={[0, h + 0.5, 0]} material={paint("#20262e", { metal: 0.4 })}><coneGeometry args={[0.28, 0.25, 6]} /></mesh>
    {on > 0.05 && <mesh position={[0, h + 0.2, 0.15]} material={haloMat("#ffb860", 0.5 * on)}><planeGeometry args={[1.8, 1.8]} /></mesh>}
  </group>
);

export const Chair: React.FC<{ p: V3; r?: number; c?: string }> = ({ p, r = 0, c = "#6a4228" }) => (
  <group position={p} rotation={[0, r, 0]}>
    <Box p={[0, 0.5, 0]} s={[0.55, 0.07, 0.55]} m={paint(c)} />
    {[[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]].map(([x, z], i) => <Box key={i} p={[x, 0.25, z]} s={[0.06, 0.5, 0.06]} m={paint(c)} />)}
    {[-0.24, 0.24].map((x) => <Box key={x} p={[x, 0.9, -0.24]} s={[0.06, 0.8, 0.06]} m={paint(c)} />)}
    {[0.75, 1.05, 1.25].map((y) => <Box key={y} p={[0, y, -0.24]} s={[0.5, 0.07, 0.04]} m={paint(c)} />)}
  </group>
);

export const Crate: React.FC<{ p: V3; s?: number; r?: number; c?: string; label?: THREE.Material }> = ({ p, s = 0.8, r = 0, c = "#8a6a3e", label }) => (
  <group position={p} rotation={[0, r, 0]}>
    <Box p={[0, s / 2, 0]} s={[s, s, s]} m={paint(c)} />
    {[-1, 1].map((k) => <Box key={k} p={[k * (s / 2 - 0.04), s / 2, s / 2 + 0.01]} s={[0.08, s, 0.03]} m={paint("#5e4426")} shadow={false} />)}
    <Box p={[0, s / 2, s / 2 + 0.012]} s={[s * 1.25, 0.08, 0.03]} r={[0, 0, Math.atan2(s, s)]} m={paint("#5e4426")} shadow={false} />
    {label && <mesh position={[0, s * 0.72, s / 2 + 0.03]} material={label}><planeGeometry args={[s * 0.6, s * 0.25]} /></mesh>}
  </group>
);

export const Barrel: React.FC<{ p: V3; c?: string; s?: number }> = ({ p, c = "#4a6a3a", s = 1 }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.5, 0]} r1={0.33} h={1} m={paint(c, { metal: 0.3, rough: 0.55 })} />
    {[0.2, 0.8].map((y) => <Cyl key={y} p={[0, y, 0]} r1={0.345} h={0.05} m={paint("#2a2e30", { metal: 0.5 })} shadow={false} />)}
    <Cyl p={[0, 1.005, 0]} r1={0.3} h={0.01} m={paint("#33383c")} shadow={false} />
  </group>
);

/** Curved wall of sandbags. */
export const Sandbags: React.FC<{ p: V3; n?: number; rows?: number; r?: number; arc?: number }> = ({ p, n = 6, rows = 3, r = 0, arc = 0 }) => {
  const items = useMemo(() => {
    const out: { p: V3; s: V3; r: V3 }[] = [];
    for (let k = 0; k < rows; k++) for (let i = 0; i < n - (k % 2); i++) {
      const x = (i - (n - 1) / 2 + (k % 2) * 0.5) * 0.62; const z = -arc * x * x;
      out.push({ p: [x, 0.13 + k * 0.24, z], s: [0.6, 0.26, 0.36], r: [0, arc * x * 1.5 + (rand(i * 3 + k) - 0.5) * 0.15, (rand(i + k * 7) - 0.5) * 0.06] });
    }
    return out;
  }, [n, rows, arc]);
  return <group position={p} rotation={[0, r, 0]}><Boxes items={items} m={paint("#a8946a")} shadow /></group>;
};

/** Low-poly conifer tree. */
export const Tree: React.FC<{ p: V3; s?: number; c?: string }> = ({ p, s = 1, c = "#2e5a50" }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.5, 0]} r1={0.12} h={1} m={paint("#3a2a20")} shadow={false} />
    {[0, 1, 2].map((i) => <mesh key={i} position={[0, 1.2 + i * 0.8, 0]} material={paint(c)} castShadow><coneGeometry args={[1.1 - i * 0.28, 1.4, 7]} /></mesh>)}
  </group>
);

/** Moon disc + halo. */
export const Moon: React.FC<{ p: V3; r?: number }> = ({ p, r = 6 }) => (
  <group position={p}>
    <mesh material={glow("#fff3d0", 2.2)}><circleGeometry args={[r, 32]} /></mesh>
    <mesh position={[r * 0.3, r * 0.2, 0.05]} material={glow("#e8dcb8", 1.6)}><circleGeometry args={[r * 0.22, 16]} /></mesh>
    <mesh position={[-r * 0.35, -r * 0.25, 0.05]} material={glow("#e8dcb8", 1.6)}><circleGeometry args={[r * 0.15, 16]} /></mesh>
    <mesh position={[0, 0, -0.5]} material={haloMat("#9fb8ff", 0.35)}><planeGeometry args={[r * 7, r * 7]} /></mesh>
  </group>
);

/** Cloud bank of flattened blobs (lit by the moon key). */
export const Clouds: React.FC<{ p: V3; n?: number; seed?: number; s?: number; c?: string }> = ({ p, n = 8, seed = 1, s = 1, c = "#3c4878" }) => (
  <group position={p} scale={s}>
    {Array.from({ length: n }).map((_, i) => <mesh key={i} position={[(i - n / 2) * 4 + rand(seed + i) * 3, rand(seed * 3 + i) * 2.5, rand(seed * 7 + i) * 3]} scale={[3 + rand(i * 5 + seed) * 3, 1.2 + rand(i + seed * 2) * 0.8, 2]} material={paint(c, { rough: 1 })}><sphereGeometry args={[1, 12, 8]} /></mesh>)}
  </group>
);

/** Starfield (instanced glow dots on a far shell, upper hemisphere). */
export const Stars: React.FC<{ n?: number; r?: number; seed?: number }> = ({ n = 140, r = 140, seed = 3 }) => {
  const items = useMemo(() => Array.from({ length: n }).map((_, i) => {
    const a = rand(seed + i * 3) * Math.PI * 2, e = 0.12 + rand(seed * 5 + i) * 1.2; const s = 0.25 + rand(i * 7) * 0.45;
    return { p: [Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r] as V3, s: [s, s, s] as V3 };
  }), [n, r, seed]);
  return <Boxes items={items} m={glow("#dfe8ff", 2.2)} />;
};

/** Poster on a wall (canvas). */
export function posterTexture(title: string, sub: string, bg = "#f3e3b5") {
  return memo(`poster|${title}|${sub}|${bg}`, () => {
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 720;
    const c = cv.getContext("2d")!;
    c.fillStyle = bg; c.fillRect(0, 0, 512, 720); c.strokeStyle = "#1a1a1a"; c.lineWidth = 14; c.strokeRect(7, 7, 498, 706);
    c.fillStyle = "#c8302c"; c.font = "900 76px Impact, Arial Black, sans-serif"; c.textAlign = "center"; c.fillText(title, 256, 110);
    c.fillStyle = "#f28a1e"; c.beginPath(); c.moveTo(170, 210); c.quadraticCurveTo(256, 180, 342, 210); c.lineTo(256, 560); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#222"; c.fillRect(200, 140, 112, 70); c.fillRect(176, 200, 160, 16);
    c.fillStyle = "#fff"; c.beginPath(); c.arc(228, 270, 18, 0, 7); c.arc(284, 270, 18, 0, 7); c.fill(); c.fillStyle = "#111"; c.beginPath(); c.arc(230, 272, 8, 0, 7); c.arc(286, 272, 8, 0, 7); c.fill();
    c.fillStyle = "#1a1a1a"; c.font = "bold 44px Georgia, serif"; c.fillText(sub, 256, 650);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  });
}

/** Generic text sign (canvas decal). */
export const sign = (text: string, bg: string, fg: string, w = 512, h = 128, font = "900 84px Impact, Arial Black, sans-serif", emissive = 0) =>
  decal(`sign|${text}|${bg}|${fg}|${w}|${h}`, w, h, (c) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20);
    c.fillStyle = fg; c.font = font; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, w / 2, h / 2 + 4);
  }, emissive);

/** Small dial/gauge face. */
export const gaugeMat = (k: number) => decal(`gauge${k % 4}`, 128, 128, (c) => {
  c.fillStyle = "#1b1d1f"; c.fillRect(0, 0, 128, 128);
  c.fillStyle = "#e8e0c0"; c.beginPath(); c.arc(64, 64, 56, 0, 7); c.fill();
  c.strokeStyle = "#1b1b1b"; c.lineWidth = 4;
  for (let i = 0; i < 9; i++) { const a = Math.PI * 0.75 + i * (Math.PI * 1.5 / 8); c.beginPath(); c.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); c.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); c.stroke(); }
  const a = Math.PI * (0.9 + (k % 4) * 0.35); c.strokeStyle = "#c8302c"; c.lineWidth = 6; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); c.stroke();
}, 0.25);
