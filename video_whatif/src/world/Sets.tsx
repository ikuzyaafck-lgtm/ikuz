// WORLD sets for "Was wäre, wenn die Erde 1 Sekunde stoppt?" (what-if video 1, hero: Bruno).
// Sets: space (real-looking globe + Bruno's tiny planet), room (Bruno's room, he flies out of the window),
// sky (everything tumbling eastward in the storm), city (the ocean rolls over the land), iss (calm crew).
// Same lighting recipe as before: hemisphere fill (never black darks) + one shadow key + practicals.
import * as THREE from "three";
import React, { useMemo } from "react";
import { Character } from "../characters/Character";
import { CharacterKind, Expression, Hold } from "../characters/draw";
import { paint, glow, planks, grass, tarmac } from "../materials";
import { setGroups, setOrigin, billboards } from "../shared/registry";
import { SHOTS, clamp, smooth, rand, easeOut } from "../shared/timeline";
import { Box, Cyl, Boxes, Terrace, Skyline, Tree, Clouds, GradientSky, Shelf, Pendant, tiled, decal, haloMat, smokeMat, V3 } from "./props";

const SetRoot: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => {
  const o = setOrigin(id);
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set(id, g); }}>{children}</group>;
};
const S0 = (id: string) => SHOTS.find((x) => x.id === id)!.from;
const S1 = (id: string) => SHOTS.find((x) => x.id === id)!.to;
const inShot = (id: string, t: number, pad = 0.25) => t >= S0(id) - pad && t < S1(id) + pad;
const exAt = (t: number, list: [number, Expression][]) => { let e = list[0][1]; for (const [k, x] of list) if (t >= k) e = x; return e; };

const Key: React.FC<{ p: V3; color: string; intensity: number; size?: number; target?: V3; map?: number }> = ({ p, color, intensity, size = 8, target = [0, 0, 0], map = 2048 }) => {
  const light = useMemo(() => { const l = new THREE.DirectionalLight(color, intensity); l.castShadow = true; l.shadow.mapSize.set(map, map); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; l.shadow.radius = 3;
    const c = l.shadow.camera as THREE.OrthographicCamera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 0.5; c.far = 160; return l; }, [color, size, map]);
  light.intensity = intensity;
  return <><primitive object={light} position={p} /><primitive object={light.target} position={target} /></>;
};

const cv = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const memoM = new Map<string, any>();
const M = <T,>(k: string, f: () => T): T => { if (!memoM.has(k)) memoM.set(k, f()); return memoM.get(k); };
const sceneSign = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, emissive = 0) => M(`sg|${key}|${emissive}`, () => {
  const map = cv(w, h, draw);
  return new THREE.MeshStandardMaterial({ map, roughness: 0.85, transparent: true, alphaTest: 0.05, emissive: new THREE.Color(emissive ? "#ffffff" : "#000000"), emissiveMap: emissive ? map : null, emissiveIntensity: emissive });
});
/** invisible depth-of-field focus marker (the pipeline focuses on the nearest billboard + 1 m) */
const Focus: React.FC<{ p: V3 }> = ({ p }) => <group position={p} ref={(o) => { if (o) { o.userData.billboard = true; billboards.add(o); } }} />;

/** a character that can tumble (roll) and fly: wrapper group around the billboard character */
const Actor: React.FC<{ kind: CharacterKind; p: V3; roll?: number; s?: number; ex: Expression; armL?: number; armR?: number; hold?: Hold; t: number; tilt?: number }> = ({ kind, p, roll = 0, s = 1, ex, armL = 0.2, armR = 0.2, hold = "none", t, tilt = 0 }) => (
  <group position={p} rotation={[0, 0, roll]}>
    <group position={[0, -1.25 * s, 0]}>
      <Character kind={kind} position={[0, 0, 0]} scale={s} expression={ex} armL={armL} armR={armR} holdR={hold} bounce={t * 1.6} headTilt={tilt} />
    </group>
  </group>
);

// ================================================================= shared props
const House: React.FC<{ p: V3; r?: V3; s?: number; wall?: string; roof?: string }> = ({ p, r = [0, 0, 0], s = 1, wall = "#e8d8b8", roof = "#b84a3a" }) => (
  <group position={p} rotation={r} scale={s}>
    <Box p={[0, 0.9, 0]} s={[2.2, 1.8, 1.8]} m={paint(wall)} />
    <mesh position={[0, 2.25, 0]} rotation={[0, Math.PI / 4, 0]} material={paint(roof)} castShadow><coneGeometry args={[1.75, 1.0, 4]} /></mesh>
    <Box p={[-0.4, 0.5, 0.91]} s={[0.45, 1.0, 0.04]} m={paint("#6a3a2a")} />
    <Box p={[0.5, 1.15, 0.91]} s={[0.55, 0.5, 0.04]} m={glow("#ffe0a0", 0.5)} />
  </group>
);
const Car: React.FC<{ p: V3; r?: V3; c?: string }> = ({ p, r = [0, 0, 0], c = "#3a7ad0" }) => <group position={p} rotation={r}>
  <Box p={[0, 0.55, 0]} s={[2.2, 0.5, 1.1]} m={paint(c, { rough: 0.4, metal: 0.3 })} />
  <Box p={[-0.15, 1.0, 0]} s={[1.2, 0.48, 1.0]} m={paint(c, { rough: 0.4, metal: 0.3 })} />
  <Box p={[0.47, 1.0, 0]} s={[0.04, 0.4, 0.9]} m={paint("#9fc0d8", { rough: 0.1, metal: 0.4 })} />
  {[[-0.7, 0.55], [0.7, 0.55], [-0.7, -0.55], [0.7, -0.55]].map(([x, z], i) => <mesh key={i} position={[x, 0.3, z]} rotation={[Math.PI / 2, 0, 0]} material={paint("#1a1a1a")}><cylinderGeometry args={[0.3, 0.3, 0.16, 16]} /></mesh>)}
</group>;
const Airliner: React.FC<{ p: V3; s?: number; dir?: number }> = ({ p, s = 1, dir = 1 }) => <group position={p} scale={[s * dir, s, s]}>
  <mesh rotation={[0, 0, Math.PI / 2]} material={paint("#f4f4f0")} castShadow><capsuleGeometry args={[0.32, 3.2, 6, 14]} /></mesh>
  <Box p={[0, -0.05, 0]} s={[1.0, 0.06, 4.2]} m={paint("#dfe2e8")} r={[0, 0.5, 0]} />
  <Box p={[-1.6, 0.36, 0]} s={[0.6, 0.75, 0.06]} m={paint("#e0302a")} r={[0, 0, -0.35]} />
  <Box p={[-1.8, 0.1, 0]} s={[0.4, 0.05, 1.4]} m={paint("#dfe2e8")} />
  {Array.from({ length: 9 }).map((_, i) => <Box key={i} p={[-1.1 + i * 0.28, 0.1, 0.31]} s={[0.12, 0.1, 0.02]} m={paint("#3a4a6a")} shadow={false} />)}
  <Box p={[1.62, 0.12, 0.26]} s={[0.22, 0.12, 0.04]} m={paint("#2a3a5a")} shadow={false} />
</group>;
/** cartoon speed / wind streak: long thin additive plane */
const Streak: React.FC<{ p: V3; len: number; w?: number; o?: number; r?: number }> = ({ p, len, w = 0.05, o = 0.5, r = 0 }) =>
  <mesh position={p} rotation={[0, 0, r]} material={haloMat("#ffffff", o)}><planeGeometry args={[len, w * 6]} /></mesh>;

// ================================================================= SPACE: globe + Bruno's tiny planet
const earthTex = () => M("earthTex", () => cv(2048, 1024, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, "#2a5ab8"); g.addColorStop(0.5, "#2f78d8"); g.addColorStop(1, "#2a5ab8");
  c.fillStyle = g; c.fillRect(0, 0, 2048, 1024);
  const land = (pts: number[][], col: string) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = "#1a3a20"; c.stroke(); };
  // stylised continents (equirectangular, x = lon, y = lat)
  land([[330, 180], [520, 150], [640, 260], [560, 380], [470, 420], [430, 520], [360, 430], [260, 330], [240, 230]], "#5aa84a"); // N America
  land([[520, 540], [600, 520], [660, 620], [620, 760], [560, 880], [520, 760], [480, 620]], "#6ab84a"); // S America
  land([[960, 200], [1080, 170], [1130, 250], [1060, 300], [990, 300], [950, 260]], "#6ab84a"); // Europe
  land([[960, 360], [1120, 340], [1200, 470], [1150, 640], [1080, 760], [1010, 640], [940, 480]], "#c8a85a"); // Africa
  land([[1130, 160], [1500, 120], [1700, 220], [1640, 380], [1480, 420], [1300, 380], [1180, 300]], "#5aa84a"); // Asia
  land([[1600, 640], [1760, 620], [1800, 720], [1700, 780], [1600, 740]], "#c8a85a"); // Australia
  c.fillStyle = "#f4f8ff"; c.fillRect(0, 0, 2048, 60); c.fillRect(0, 960, 2048, 64);
}));
const cloudTex = () => M("cloudTex", () => cv(1024, 512, (c) => {
  c.clearRect(0, 0, 1024, 512);
  for (let i = 0; i < 130; i++) { const x = rand(i * 3) * 1024, y = 60 + rand(i * 7 + 1) * 390, r = 6 + rand(i * 11) * 13;
    c.fillStyle = "rgba(255,255,255,0.85)"; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + k * r * 0.9, y + Math.sin(k) * 6, r * 1.3, r * 0.6, 0, 0, 7); c.fill(); } }
}));
const SpaceBack = React.memo(() => {
  const items = useMemo(() => Array.from({ length: 420 }).map((_, i) => {
    const u = rand(i * 3 + 1) * 2 - 1, a = rand(i * 5 + 2) * Math.PI * 2, r = 130, q = Math.sqrt(1 - u * u), s = 0.18 + rand(i * 7) * 0.4;
    return { p: [Math.cos(a) * q * r, u * r, Math.sin(a) * q * r] as V3, s: [s, s, s] as V3 };
  }), []);
  return <>
    <mesh material={M("spacebg", () => new THREE.MeshBasicMaterial({ color: "#0b0f2a", side: THREE.BackSide, fog: false }))}><sphereGeometry args={[150, 24, 16]} /></mesh>
    <Boxes items={items} m={glow("#e8eeff", 2.4)} />
    <mesh position={[-60, 30, -110]} material={haloMat("#7a5ad8", 0.35)}><planeGeometry args={[120, 70]} /></mesh>
    <mesh position={[50, -20, -120]} material={haloMat("#3a7ad8", 0.3)}><planeGeometry args={[110, 80]} /></mesh>
  </>;
});
/** tiny planet (radius 14) under Bruno: grass, houses, trees, a road; spins about z so the top runs eastward (to the right) */
const TP = 14;
const TinyPlanet = React.memo(() => {
  const objs = useMemo(() => Array.from({ length: 72 }).map((_, i) => ({ a: (i / 72) * Math.PI * 2 + rand(i) * 0.05, z: i % 5 === 0 ? 4 + rand(i * 5) * 3 : -1.8 - rand(i * 5) * 5, k: rand(i * 9), c: ["#e8d8b8", "#f0c8a0", "#c8d8e8", "#f4e4a0"][i % 4], r: ["#b84a3a", "#4a6ab8", "#3a8a5a"][i % 3] })), []);
  return <>
    <mesh material={paint("#5ab04a", { rough: 1 })} receiveShadow><sphereGeometry args={[TP, 96, 64]} /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={M("roadMat", () => { const m = paint("#6a6a76").clone(); m.side = THREE.DoubleSide; return m; })} receiveShadow><cylinderGeometry args={[TP + 0.03, TP + 0.03, 2.4, 160, 1, true]} /></mesh>
    {objs.map((o, i) => {
            const rr = Math.sqrt(TP * TP - o.z * o.z);
      return <group key={i} position={[Math.cos(o.a) * rr, Math.sin(o.a) * rr, o.z]} rotation={[0, 0, o.a - Math.PI / 2]}>
        {o.z > 0 ? <Tree p={[0, -0.1, 0]} s={0.4} c="#3a9a4a" /> : o.k > 0.45 ? <House p={[0, -0.05, 0]} s={0.5 + o.k * 0.3} wall={o.c} roof={o.r} /> : <Tree p={[0, -0.1, 0]} s={0.55 + o.k * 0.5} c={o.k > 0.2 ? "#2e7a40" : "#3a9a4a"} />}
      </group>;
    })}
  </>;
});
const Space: React.FC<{ t: number }> = ({ t }) => {
  const tStop = S0("space") + 1.2; // the moment the Earth stops (on "stoppt")
  const w = 1.1;
  const G0 = 2.2; // start angle: Europe/Africa face us at the stop
  const gRot = G0 + (t < tStop ? w * t : w * tStop + w * 0.06 * (1 - Math.exp(-(t - tStop) * 30)));
  const cRot = w * t * 1.0 + 0.3; // clouds (the air) keep going after the stop
  const showG = inShot("space", t, 0.6);
  // tiny planet spin: fast in globe/globe2 (Bruno races along), slow in the finale
  const g0 = S0("globe"), f0 = S0("finale");
  const pRot = t < f0 - 0.4 ? 0.9 * (t - g0) : 0.9 * (f0 - 0.4 - g0) + 0.18 * (t - f0 + 0.4);
  const showP = t >= g0 - 0.6;
  const gl = t - S0("globe"), g2 = t - S0("globe2"), ft = t - f0;
  const inG2 = t >= S0("globe2") - 0.2 && t < f0 - 0.2, inF = t >= f0 - 0.2;
  const signPop = easeOut(clamp((gl - 1.9) / 0.35)); // "tausend Stundenkilometern"
  const PX = 80; // tiny planet centre x (Bruno stands on top of it at (PX, TP, 0))
  const brunoEx: Expression = inF ? exAt(ft, [[-9, "smile"], [1.2, "grin"], [S1("finale") - f0 - 2.0, "worried"]]) : inG2 ? exAt(g2, [[-9, "smug"], [0.6, "grin"]]) : exAt(gl, [[-9, "surprised"], [1.0, "shocked"], [2.4, "grin"]]);
  return (
    <SetRoot id="space">
      <hemisphereLight args={["#8090e0", "#2a2a5a", 0.55]} />
      <Key p={[-30, 25, 40]} color="#fff2dc" intensity={2.4} size={20} target={[PX * 0.5, 0, 0]} map={2048} />
      <SpaceBack />
      {showG && <group rotation={[0.41, 0, 0.18]}>
        <mesh rotation={[0, gRot, 0]} material={M("earthMat", () => new THREE.MeshStandardMaterial({ map: earthTex(), roughness: 0.8 }))}><sphereGeometry args={[6, 72, 48]} /></mesh>
        <mesh rotation={[0, cRot, 0]} material={M("cloudMat", () => new THREE.MeshStandardMaterial({ map: cloudTex(), transparent: true, depthWrite: false, roughness: 1 }))}><sphereGeometry args={[6.12, 64, 40]} /></mesh>
      </group>}
      {showG && <mesh material={haloMat("#6ab0ff", 0.55)} position={[0, 0, -1]}><planeGeometry args={[19, 19]} /></mesh>}
      {showG && <Focus p={[0, 0, 5.2]} />}
      {showP && <group position={[PX, 0, 0]}>
        <group rotation={[0, 0, -pRot]}><TinyPlanet /></group>
        <mesh material={haloMat("#8ac8ff", 0.5)} position={[0, 0, -3]}><planeGeometry args={[46, 46]} /></mesh>
        {/* Bruno on top: in the race shots wind streaks fly past him and the tuft flaps */}
        <Actor kind="bruno" p={[0, TP + 1.25, 0.4]} ex={brunoEx} t={t} s={1} tilt={inF ? 0 : -0.08 + Math.sin(t * 9) * 0.03}
          armL={inF ? 0.3 : 0.9 + Math.sin(t * 11) * 0.15} armR={inG2 ? 1.9 : inF ? (ft > 1.0 && ft < 2.6 ? 2.4 + Math.sin(ft * 10) * 0.3 : 0.3) : 1.0 + Math.sin(t * 10) * 0.15} />
        {!inF && Array.from({ length: 14 }).map((_, i) => { const y = TP + 0.3 + rand(i * 3) * 3.2, len = 2 + rand(i) * 4, sp = 14 + rand(i * 5) * 10; const x = 9 - (((t * sp + rand(i * 7) * 30) % 30)); return <Streak key={i} p={[x, y, -2.6 + rand(i * 9) * 1.6]} len={len} o={0.35} />; })}
        {/* speed sign pops in on "tausend Stundenkilometern" */}
        {!inF && gl > 1.6 && t < S0("globe2") + 0.2 && <group position={[0.55, TP + 3.3, 0.2]} scale={0.001 + signPop}>
          <mesh material={sceneSign("kmh", 512, 256, (c) => { c.fillStyle = "#000"; c.beginPath(); c.roundRect(4, 4, 504, 248, 40); c.fill(); c.fillStyle = "#ffd21e"; c.beginPath(); c.roundRect(16, 16, 480, 224, 32); c.fill(); c.fillStyle = "#111"; c.font = "900 120px Arial Black, Arial"; c.textAlign = "center"; c.fillText("1000", 256, 140); c.font = "900 64px Arial Black, Arial"; c.fillText("km/h", 256, 214); }, 0.35)}><planeGeometry args={[2.0, 1.0]} /></mesh>
        </group>}
        {/* the airliner falls behind Bruno (globe2) */}
        {inG2 && <Airliner p={[3.5 - g2 * 2.6, TP + 3.4, -1.2]} s={0.8} />}
      </group>}
    </SetRoot>
  );
};

// ================================================================= ROOM: Bruno's room (day)
const roomWall = () => tiled("roomwall", decal("roomwall", 128, 128, (c) => { c.fillStyle = "#e8d4a8"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#e0c898"; c.fillRect(0, 0, 64, 128); }), 10, 4);
const posterQ = () => sceneSign("posterQ", 256, 360, (c) => { c.fillStyle = "#2a3a8a"; c.fillRect(0, 0, 256, 360); c.fillStyle = "#ffd21e"; c.font = "900 260px Arial Black, Arial"; c.textAlign = "center"; c.fillText("?", 128, 280); c.lineWidth = 10; c.strokeStyle = "#000"; c.strokeRect(5, 5, 246, 350); });
const posterR = () => sceneSign("posterR", 360, 256, (c) => { c.fillStyle = "#0b0f2a"; c.fillRect(0, 0, 360, 256); for (let i = 0; i < 60; i++) { c.fillStyle = "#fff"; c.fillRect(rand(i) * 360, rand(i + 9) * 256, 3, 3); } c.fillStyle = "#e0302a"; c.beginPath(); c.moveTo(180, 40); c.lineTo(214, 170); c.lineTo(146, 170); c.closePath(); c.fill(); c.fillStyle = "#ffd21e"; c.beginPath(); c.moveTo(160, 170); c.lineTo(180, 225); c.lineTo(200, 170); c.fill(); c.lineWidth = 10; c.strokeStyle = "#000"; c.strokeRect(5, 5, 350, 246); });
const RoomStatic = React.memo(() => <>
  <mesh rotation={[-Math.PI / 2, 0, 0]} material={tiled("rfloor", planks("#b07a4a"), 4, 4)} receiveShadow><planeGeometry args={[12, 10]} /></mesh>
  <Box p={[0, 2.4, -3]} s={[12, 4.8, 0.2]} m={roomWall()} />
  <Box p={[-4.4, 2.4, 0]} s={[0.2, 4.8, 8]} m={roomWall()} />
  {/* right wall with the big window (east) */}
  <Box p={[3.4, 0.5, -0.4]} s={[0.2, 1.0, 7.2]} m={roomWall()} />
  <Box p={[3.4, 4.1, -0.4]} s={[0.2, 1.4, 7.2]} m={roomWall()} />
  <Box p={[3.4, 2.2, -2.4]} s={[0.2, 3.4, 3.2]} m={roomWall()} />
  <Box p={[3.4, 2.2, 2.6]} s={[0.2, 3.4, 1.6]} m={roomWall()} />
  {/* the world outside the east window */}
  <GradientSky top="#3a78d8" mid="#8ac0f0" horizon="#e8e0c8" />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[40, -0.05, 0]} material={tiled("rgrass", grass(), 20, 20)}><planeGeometry args={[70, 120]} /></mesh>
  {[[12, -6], [16, 5], [22, -2], [28, 7]].map(([x, z], i) => <House key={i} p={[x, 0, z]} s={1.4} wall={["#f0c8a0", "#c8d8e8", "#f4e4a0", "#e8d8b8"][i]} />)}
  {[[9, 3], [14, -10], [19, 10], [25, -8], [31, 0]].map(([x, z], i) => <Tree key={i} p={[x, 0, z]} s={1.4} c="#2e7a40" />)}
  <Box p={[-1.8, 0.04, 0.6]} s={[4.0, 0.02, 2.6]} m={paint("#c8464a")} shadow={false} />
  {/* bed, desk, shelf, posters, lamp */}
  <Box p={[-3.2, 0.35, -1.6]} s={[2.0, 0.7, 2.2]} m={paint("#4a6ab8")} />
  <Box p={[-3.2, 0.75, -2.4]} s={[1.6, 0.25, 0.6]} m={paint("#f4f1ea")} />
  <Box p={[1.6, 0.8, -2.5]} s={[2.0, 0.08, 0.9]} m={paint("#8a5a34")} />
  {[[0.7, -2.1], [2.5, -2.1], [0.7, -2.9], [2.5, -2.9]].map(([x, z], i) => <Box key={i} p={[x, 0.4, z]} s={[0.08, 0.8, 0.08]} m={paint("#6a4228")} />)}
  <Box p={[1.4, 1.05, -2.6]} s={[0.9, 0.5, 0.05]} m={paint("#2a2a34")} r={[-0.2, 0, 0]} />
  <Shelf p={[-1.4, 2.2, -2.85]} w={1.6} rows={2} seed={4} />
  <mesh position={[-3.0, 2.9, -2.88]} material={posterQ()}><planeGeometry args={[1.0, 1.4]} /></mesh>
  <mesh position={[0.5, 3.1, -2.88]} material={posterR()}><planeGeometry args={[1.4, 1.0]} /></mesh>
  <Pendant p={[-0.6, 4.6, -0.4]} cord={1.2} shade="#e0302a" />
</>);
/** loose things that fly east when the ground stops */
const Loose: React.FC<{ p: V3; k: number; tau: number; delay?: number; children: React.ReactNode }> = ({ p, k, tau, delay = 0, children }) => {
  const d = Math.max(0, tau - delay); const x = p[0] + 7 * d * d + 2.4 * d, y = p[1] + 0.8 * d * (k + 0.5), rz = -d * (6 + k * 6);
  return <group position={[x, y, p[2]]} rotation={[d * k * 3, d * 2, rz]}>{children}</group>;
};
const Room: React.FC<{ t: number }> = ({ t }) => {
  const second = t >= S0("room2") - 0.2;
  const r1 = t - S0("room"), r2 = t - S0("room2");
  const jolt = S0("room2") + 0.75; // "Bremst der Boden" -> everything goes east
  const tau = Math.max(0, t - jolt);
  const bx = second ? 0.2 + 4 * tau * tau + 2.2 * tau : 0.2;
  const by = second ? 1.25 + Math.min(1.0, tau * 1.8) + Math.max(0, tau - 0.8) * 1.2 : 1.25;
  const roll = second ? -tau * 7 : 0;
  const ex: Expression = second ? (tau > 0 ? "shocked" : exAt(r2, [[-9, "worried"], [0.35, "scared"]])) : exAt(r1, [[-9, "smile"], [0.7, "talk"], [1.25, "surprised"], [1.6, "shocked"]]);
  const broken = second && t > jolt + 0.2;
  return (
    <SetRoot id="room">
      <hemisphereLight args={["#c8d8ff", "#8a6a4a", 1.0]} />
      <Key p={[8, 7, 4]} color="#ffe6c0" intensity={2.2} size={8} target={[0, 1, -1]} />
      <pointLight position={[-0.6, 3.2, -0.4]} color="#ffc890" intensity={4} distance={8} decay={1.6} />
      <RoomStatic />
      {/* window pane: whole, then shattered shards flying out */}
      {!broken && <mesh position={[3.42, 2.2, 0.4]} rotation={[0, -Math.PI / 2, 0]} material={M("pane", () => new THREE.MeshStandardMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.3, roughness: 0.1 }))}><planeGeometry args={[3.2, 2.6]} /></mesh>}
      {broken && Array.from({ length: 16 }).map((_, i) => { const d = t - jolt - 0.2; return <mesh key={i} position={[3.5 + d * (6 + rand(i) * 6), 1.2 + rand(i * 3) * 2.2 - d * d * 2, -0.8 + rand(i * 5) * 2.4]} rotation={[d * 8 * rand(i), d * 6, d * 9]} material={glow("#dff2ff", 0.6)}><circleGeometry args={[0.12 + rand(i * 7) * 0.15, 3]} /></mesh>; })}
      {[0, 1].map((i) => <mesh key={i} position={[3.45, 0.8 + i * 2.8, 0.4]} material={paint("#f4f1ea")}><boxGeometry args={[0.16, 0.12, 3.3]} /></mesh>)}
      <Box p={[3.45, 2.2, -1.25]} s={[0.16, 2.9, 0.12]} m={paint("#f4f1ea")} /><Box p={[3.45, 2.2, 2.05]} s={[0.16, 2.9, 0.12]} m={paint("#f4f1ea")} />
      {/* loose stuff: chair, lamp, books, plant, pillow */}
      <Loose p={[0.9, 0, -1.4]} k={0.3} tau={second ? tau : 0} delay={0.05}><Box p={[0, 0.45, 0]} s={[0.6, 0.08, 0.6]} m={paint("#3a3a44")} /><Box p={[0, 0.9, -0.28]} s={[0.6, 0.8, 0.08]} m={paint("#3a3a44")} /><Cyl p={[0, 0.22, 0]} r1={0.04} h={0.44} m={paint("#222")} /></Loose>
      <Loose p={[2.2, 0.84, -2.5]} k={0.8} tau={second ? tau : 0} delay={0.0}><Cyl p={[0, 0.25, 0]} r1={0.02} h={0.5} m={paint("#ddd")} /><mesh position={[0, 0.52, 0]} material={paint("#ffd21e")}><coneGeometry args={[0.18, 0.2, 14, 1, true]} /></mesh></Loose>
      {[0, 1, 2].map((i) => <Loose key={i} p={[-1.9 + i * 0.3, 2.45, -2.75]} k={i * 0.4} tau={second ? tau : 0} delay={0.08 + i * 0.03}><Box p={[0, 0, 0]} s={[0.22, 0.34, 0.26]} m={paint(["#d04a3a", "#3a8ad0", "#f0c03a"][i])} /></Loose>)}
      <Loose p={[-2.2, 0.0, 1.2]} k={0.6} tau={second ? tau : 0} delay={0.1}><Cyl p={[0, 0.25, 0]} r1={0.25} r2={0.2} h={0.5} m={paint("#c8643a")} /><mesh position={[0, 0.8, 0]} material={paint("#3a9a4a")}><sphereGeometry args={[0.45, 12, 10]} /></mesh></Loose>
      <Loose p={[-3.2, 0.95, -2.4]} k={1.0} tau={second ? tau : 0} delay={0.12}><Box p={[0, 0, 0]} s={[1.0, 0.22, 0.5]} m={paint("#f4f1ea")} /></Loose>
      {bx < 30 && <Actor kind="bruno" p={[bx, by, -0.6]} roll={roll} ex={ex} t={t} hold={second && tau > 0.1 ? "none" : "sandwich"}
        armR={second ? (tau > 0 ? 2.8 : 1.4) : 2.3 + Math.sin(t * 8) * 0.12} armL={second ? (tau > 0 ? 2.6 : 0.5) : 0.25} tilt={second ? 0 : 0.05} />}
      {second && tau > 0.1 && tau < 0.7 && <mesh position={[-0.6 + tau * 20, 1.4, -0.5]} rotation={[tau * 8, tau * 5, tau * 11]} material={paint("#f0c87a")}><boxGeometry args={[0.3, 0.06, 0.3]} /></mesh>}
      <Focus p={[second ? Math.min(bx, 2.6) : 0.2, 0, -0.6]} />
    </SetRoot>
  );
};

// ================================================================= SKY: everything tumbles eastward through the storm
const SkyStatic = React.memo(() => <>
  <GradientSky top="#1f4fc0" mid="#4a90e8" horizon="#cfe0f0" />
  <mesh position={[0, -70, 0]} rotation={[-Math.PI / 2, 0, 0]} material={tiled("skyground", grass(), 40, 40)}><planeGeometry args={[600, 600]} /></mesh>
</>);
/** loops a value into [-L/2, L/2] for scrolling backgrounds */
const wrap = (x: number, L: number) => ((((x + L / 2) % L) + L) % L) - L / 2;
const Sky: React.FC<{ t: number }> = ({ t }) => {
  const s1 = t - S0("sky"), s2 = t - S0("sky2"), s3 = t - S0("sky3");
  const storm = t >= S0("sky2") - 0.2 && t < S0("city"), close = t >= S0("sky3") - 0.2;
  const scroll = t * (storm ? 60 : 38);
  const intro = (k: number) => easeOut(clamp((s1 - k) / 0.45)); // objects slide in as they are named
  const show = storm || close ? 1 : 0;
  const it = (k: number) => Math.max(show, intro(k));
  const brunoEx: Expression = close ? exAt(s3, [[-9, "scared"], [0.5, "shocked"]]) : storm ? exAt(s2, [[-9, "scared"], [1.6, "stunned"]]) : exAt(s1, [[-9, "shocked"], [1.2, "scared"]]);
  return (
    <SetRoot id="sky">
      <hemisphereLight args={["#cfe0ff", "#7a8a5a", 1.05]} />
      <Key p={[10, 14, 10]} color="#fff0d8" intensity={2.0} size={14} target={[0, 0, -3]} />
      <SkyStatic />
      {/* clouds and ground details stream to the left (we fly east, to the right) */}
      {Array.from({ length: 9 }).map((_, i) => <group key={i} position={[wrap(rand(i) * 160 - scroll * (0.5 + rand(i * 3) * 0.6), 160), -14 + rand(i * 5) * 34, -30 - rand(i * 7) * 40]}>
        <Clouds p={[0, 0, 0]} n={3} seed={i * 3 + 1} s={0.9 + rand(i) * 0.8} c="#ffffff" />
      </group>)}
      {Array.from({ length: storm ? 46 : 22 }).map((_, i) => <Streak key={i} p={[wrap(rand(i * 11) * 60 - scroll * (1.2 + rand(i) * 0.8), 60), -6 + rand(i * 13) * 14, -6 + rand(i * 17) * 9]} len={3 + rand(i) * 6} o={storm ? 0.55 : 0.4} />)}
      {/* leaves / debris specks in the storm */}
      {storm && Array.from({ length: 40 }).map((_, i) => <mesh key={i} position={[wrap(rand(i * 19) * 40 - t * (24 + rand(i) * 20), 40), -5 + rand(i * 23) * 12, -2 - rand(i * 29) * 8]} rotation={[t * 7 + i, t * 5, t * 9 + i]} material={paint(i % 3 ? "#3a8a3a" : "#8a5a2a")}><planeGeometry args={[0.25, 0.15]} /></mesh>)}
      {/* the tumbling flock: Bruno, his house, his car, whole forests */}
      <group position={[0, 0, 0]}>
        <Actor kind="bruno" p={[close ? 0 : -0.6 + Math.sin(t * 1.3) * 0.3, close ? 0.2 : 0.4 + Math.sin(t * 1.7) * 0.25, close ? 2.0 : 0.6]} roll={-t * (close ? 2.2 : 1.6)} ex={brunoEx} t={t} armL={2.4 + Math.sin(t * 13) * 0.3} armR={2.6 + Math.cos(t * 12) * 0.3} />
        <group position={[-4.6 + 2.2 * it(0.35) + (storm ? -1 : 0), 3.0 + Math.sin(t) * 0.4, -6 - (1 - it(0.35)) * 4]} rotation={[t * 0.6, t * 0.4, -t * 0.9]}><House p={[0, -1.2, 0]} s={1.2} /></group>
        <group position={[2.4 - 0.6 * it(0.95) + (1 - it(0.95)) * 3, -2.6 + Math.sin(t * 1.4) * 0.3, -4 - (1 - it(0.95)) * 6]} rotation={[t * 1.1, t * 0.7, -t * 1.6]}><Car p={[0, -0.6, 0]} c="#3a7ad0" /></group>
        {Array.from({ length: 7 }).map((_, i) => { const k = it(1.6 + i * 0.07); return <group key={i} position={[-5 + i * 1.6 + rand(i) * 1.2, -5 + rand(i * 3) * 11, -9 - rand(i * 5) * 8 - (1 - k) * 30]} rotation={[t * (0.6 + rand(i)), t * 0.5, -t * (1.2 + rand(i * 2))]}><Tree p={[0, -1.5, 0]} s={1.0 + rand(i * 4) * 0.5} c={i % 2 ? "#2e7a40" : "#3a9a4a"} /></group>; })}
        {storm && <group position={[6 - s2 * 3, 1.5, -4]} rotation={[t, t * 2, -t * 3]}><Box p={[0, 0, 0]} s={[1.4, 0.08, 0.9]} m={paint("#b84a3a")} /></group>}
      </group>
    </SetRoot>
  );
};

// ================================================================= CITY: the ocean rolls over the land
const waveMat = () => M("waveMat", () => new THREE.MeshStandardMaterial({ color: "#145a9a", roughness: 0.35, metalness: 0.1, emissive: new THREE.Color("#06203a"), emissiveIntensity: 0.3 }));
const City: React.FC<{ t: number }> = ({ t }) => {
  const c = t - S0("city"), L = S1("city") - S0("city");
  const wx = -22 + 26 * smooth(clamp((c + 0.3) / (L + 0.6))); // wave front x
  return (
    <SetRoot id="city">
      <hemisphereLight args={["#d0dcff", "#6a6a4a", 0.95]} />
      <Key p={[16, 18, 12]} color="#fff0d8" intensity={2.2} size={30} target={[0, 0, -8]} />
      <GradientSky top="#3a3a5a" mid="#7a7a92" horizon="#c8b8a8" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={tiled("cgrass2", grass(), 20, 20)} receiveShadow><planeGeometry args={[200, 200]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 2]} material={tiled("ctar", tarmac(), 20, 1)} receiveShadow><planeGeometry args={[200, 3]} /></mesh>
      {[-24, -14, -4, 6, 16].map((x, i) => <Terrace key={i} p={[x, 0, -4]} n={4} seed={i + 2} lit={0.2} />)}
      {[-20, -8, 4, 14].map((x, i) => <House key={i} p={[x, 0, 6]} s={1.3} wall={["#e8d8b8", "#f0c8a0", "#c8d8e8", "#f4e4a0"][i]} />)}
      <Skyline p={[0, 0, -30]} n={14} seed={4} w={5} hMin={8} hMax={20} color="#5a6a9a" lit={0.1} />
      {/* the wave: a wall of water with a curling front and foam */}
      <group position={[wx, 0, 0]}>
        <mesh position={[-40, 8, 0]} material={waveMat()}><boxGeometry args={[80, 16, 120]} /></mesh>
        <mesh position={[-1, 13, 0]} rotation={[Math.PI / 2, 0, 0]} material={waveMat()}><cylinderGeometry args={[5, 5, 120, 32, 1, false, Math.PI * 0.5, Math.PI]} /></mesh>
        <mesh position={[-2.5, 17.6, 0]} material={M("waveTop", () => new THREE.MeshStandardMaterial({ color: "#f4f8ff", roughness: 0.8 }))}><boxGeometry args={[7, 0.9, 120]} /></mesh>
        {Array.from({ length: 50 }).map((_, i) => <mesh key={i} position={[2.5 + rand(i) * 1.5, 14 + rand(i * 3) * 3 + Math.sin(t * 6 + i) * 0.3, -55 + i * 2.2]} material={paint("#f4f8ff", { rough: 1 })}><sphereGeometry args={[0.5 + rand(i * 7) * 0.6, 10, 8]} /></mesh>)}
        {Array.from({ length: 14 }).map((_, i) => <mesh key={i} position={[2 + rand(i * 5) * 4, 2 + rand(i * 9) * 10, -20 + rand(i * 11) * 30]} material={smokeMat("#ffffff", 0.6)}><planeGeometry args={[4, 4]} /></mesh>)}
      </group>
      {/* Bruno flies across the sky above it all */}
      <Actor kind="bruno" p={[-6 + c * 7, 14 + Math.sin(c * 3) * 0.5, 4]} roll={-c * 4} s={0.8} ex="shocked" t={t} armL={2.6} armR={2.4} />
      <Focus p={[0, 0, 7]} />
    </SetRoot>
  );
};

// ================================================================= ISS: calm crew, notices nothing
const panelTex = () => tiled("isspanel", decal("isspanel", 256, 256, (c) => {
  c.fillStyle = "#e4e6ea"; c.fillRect(0, 0, 256, 256);
  c.strokeStyle = "#a8acb6"; c.lineWidth = 4; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, 256); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(256, i * 64); c.stroke(); }
  for (let i = 0; i < 10; i++) { c.fillStyle = ["#3a6ab8", "#d04a3a", "#f0c03a", "#3a9a5a"][i % 4]; c.fillRect(8 + rand(i) * 200, 8 + rand(i + 5) * 220, 18 + rand(i * 3) * 30, 10); }
  c.fillStyle = "#c8ccd4"; for (let i = 0; i < 16; i++) c.fillRect(20 + (i % 4) * 64, 40 + Math.floor(i / 4) * 64, 20, 6);
}), 8, 3);
const earthView = () => sceneSign("earthview", 512, 512, (c) => {
  c.fillStyle = "#05081a"; c.fillRect(0, 0, 512, 512);
  const g = c.createRadialGradient(256, 900, 300, 256, 900, 720); g.addColorStop(0, "#2f78d8"); g.addColorStop(0.9, "#3a8ae0"); g.addColorStop(0.97, "#9ad0ff"); g.addColorStop(1, "rgba(5,8,26,0)");
  c.fillStyle = g; c.fillRect(0, 0, 512, 512);
  c.fillStyle = "#5aa84a"; c.beginPath(); c.ellipse(170, 420, 110, 50, -0.2, 0, 7); c.fill();
  c.fillStyle = "rgba(255,255,255,0.85)"; for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse(rand(i) * 512, 300 + rand(i + 3) * 200, 40, 12, 0, 0, 7); c.fill(); }
  c.fillStyle = "#fff"; for (let i = 0; i < 30; i++) c.fillRect(rand(i * 7) * 512, rand(i * 9) * 160, 2, 2);
}, 0.8);
const IssStatic = React.memo(() => <>
  {/* the module: a long tube (we are inside), handrails, cables, a round window with the Earth */}
  <mesh position={[0, 1.6, 0]} rotation={[0, 0, Math.PI / 2]} material={M("issTube", () => { const m = (panelTex() as THREE.MeshStandardMaterial).clone(); m.side = THREE.BackSide; return m; })} receiveShadow><cylinderGeometry args={[2.6, 2.6, 22, 24, 1, true]} /></mesh>
  {[-6, -3, 0, 3, 6].map((x) => <mesh key={x} position={[x, 1.6, 0]} rotation={[0, Math.PI / 2, 0]} material={paint("#b8bcc6", { metal: 0.5 })}><torusGeometry args={[2.55, 0.08, 6, 32]} /></mesh>)}
  {[-1, 1].map((sd) => <Box key={sd} p={[0, 1.6 + sd * 1.7, -1.6]} s={[16, 0.07, 0.07]} m={paint("#f0c03a")} />)}
  <mesh position={[1.2, 1.9, -2.2]} material={earthView()}><circleGeometry args={[1.05, 40]} /></mesh>
  <mesh position={[1.2, 1.9, -2.21]} material={paint("#5a5e6a", { metal: 0.6 })}><ringGeometry args={[1.0, 1.25, 40]} /></mesh>
  {Array.from({ length: 6 }).map((_, i) => <Box key={i} p={[-5 + i * 2, 3.6, -1.2]} s={[1.4, 0.4, 0.3]} m={paint(["#3a4a6a", "#e4e6ea", "#6a7a9a"][i % 3])} />)}
  <Box p={[-2.8, 1.4, -2.1]} s={[1.1, 0.7, 0.06]} m={paint("#2a2a34")} />
  <mesh position={[-2.8, 1.4, -2.06]} material={glow("#7ad0ff", 0.8)}><planeGeometry args={[0.95, 0.55]} /></mesh>
</>);
const Iss: React.FC<{ t: number }> = ({ t }) => {
  const i = t - S0("iss");
  const shrug = i > 2.4;
  return (
    <SetRoot id="iss">
      <hemisphereLight args={["#eef2ff", "#8a90a0", 1.1]} />
      <Key p={[2, 5, 6]} color="#ffffff" intensity={1.6} size={6} target={[0, 1.5, -1]} />
      <pointLight position={[0, 3.4, 0.5]} color="#e8f0ff" intensity={4} distance={9} decay={1.5} />
      <IssStatic />
      <Actor kind="astro" p={[-0.4, 1.45 + Math.sin(t * 1.4) * 0.08, -0.6]} roll={0.12 + Math.sin(t * 0.9) * 0.05} ex={exAt(i, [[-9, "smile"], [1.5, "talk"], [2.4, "smug"], [3.2, "smile"]])} t={t * 0.4}
        hold="mug" armR={shrug ? 1.9 : 2.3} armL={shrug ? 1.9 : 0.6} s={0.95} />
      <group position={[2.6, 2.3 + Math.sin(t * 1.1 + 1) * 0.1, -1.0]} rotation={[0, 0, Math.PI * 0.85 + Math.sin(t * 0.7) * 0.06]}>
        <Actor kind="astro2" p={[0, 0, 0]} ex={exAt(i, [[-9, "neutral"], [2.6, "smile"]])} t={t * 0.4} hold="paper" armR={1.2} armL={0.5} s={0.85} />
      </group>
      {/* floating bits: water blob, pen, cookie */}
      <mesh position={[0.8, 2.1 + Math.sin(t * 1.7) * 0.1, 0.2]} material={paint("#9ad8ff", { rough: 0.1 })}><sphereGeometry args={[0.09, 14, 10]} /></mesh>
      <mesh position={[-1.6, 2.6 + Math.sin(t * 1.2) * 0.08, 0.1]} rotation={[0, 0, t * 0.8]} material={paint("#e0302a")}><cylinderGeometry args={[0.02, 0.02, 0.4, 8]} /></mesh>
      <mesh position={[0.1, 2.8 + Math.sin(t * 1.5 + 2) * 0.08, 0.3]} rotation={[t * 0.6, t * 0.4, 0]} material={paint("#b8844a")}><cylinderGeometry args={[0.12, 0.12, 0.03, 16]} /></mesh>
    </SetRoot>
  );
};

export const SET_FOG: Record<string, THREE.Fog | null> = {
  space: null,
  room: new THREE.Fog("#c8b898", 14, 40),
  sky: new THREE.Fog("#8ab8f0", 40, 140),
  city: new THREE.Fog("#8a8aa0", 40, 140),
  iss: new THREE.Fog("#d8dce6", 12, 30),
};

export const World: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Space t={t} />
    <Room t={t} />
    <Sky t={t} />
    <City t={t} />
    <Iss t={t} />
  </>
);
