// WORLD sets for "Was wäre, wenn alle Menschen gleichzeitig springen?" (hero: Bruno).
// Sets: crowd (endless plain full of people), space (Earth: streams to Mallorca, the atom magnifier),
// island (Mallorca packed edge to edge), stadium (Seattle fans + seismograph), airport (endless queue).
// The extras are the instanced CROWD system (world/crowd.tsx): one draw call per set.
import * as THREE from "three";
import React, { useMemo } from "react";
import { Character } from "../characters/Character";
import { CharacterKind, Expression, Hold } from "../characters/draw";
import { paint, glow, grass, tarmac } from "../materials";
import { setGroups, setOrigin, billboards } from "../shared/registry";
import { SHOTS, clamp, smooth, rand, easeOut, easeInOut } from "../shared/timeline";
import { Box, Cyl, Boxes, GradientSky, tiled, haloMat, smokeMat, V3 } from "./props";
import { Crowd, CrowdAnim, CrowdPoint, Jump, fillCrowd, jumpState, pushPos } from "./crowd";

const SetRoot: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => {
  const o = setOrigin(id);
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set(id, g); }}>{children}</group>;
};
export const S0 = (id: string) => SHOTS.find((x) => x.id === id)!.from;
export const S1 = (id: string) => SHOTS.find((x) => x.id === id)!.to;
const inShot = (id: string, t: number, pad = 0.3) => t >= S0(id) - pad && t < S1(id) + pad;
const exAt = (t: number, list: [number, Expression][]) => { let e = list[0][1]; for (const [k, x] of list) if (t >= k) e = x; return e; };
/** pop-in with a little overshoot */
const pop = (x: number) => { x = clamp(x); if (x <= 0) return 0.001; const s = 1.70158 * 1.4; const y = x - 1; return 1 + y * y * ((s + 1) * y + s); };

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
  return new THREE.MeshStandardMaterial({ map, roughness: 0.85, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, emissive: new THREE.Color(emissive ? "#ffffff" : "#000000"), emissiveMap: emissive ? map : null, emissiveIntensity: emissive });
});
/** big comic sign: black rim, coloured plate, heavy text (one or two lines) */
const plate = (text: string, sub = "", bg = "#ffd21e", fg = "#111", w = 1024, h = 320) => sceneSign(`plate|${text}|${sub}|${bg}`, w, h, (c) => {
  c.fillStyle = "#000"; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 48); c.fill();
  c.fillStyle = bg; c.beginPath(); c.roundRect(20, 20, w - 40, h - 40, 36); c.fill();
  c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle";
  let fs = sub ? h * 0.42 : h * 0.6; c.font = `900 ${fs}px Arial Black, Arial`;
  while (c.measureText(text).width > w - 90 && fs > 20) { fs -= 4; c.font = `900 ${fs}px Arial Black, Arial`; }
  c.fillText(text, w / 2, sub ? h * 0.4 : h * 0.53);
  if (sub) { c.font = `900 ${h * 0.24}px Arial Black, Arial`; c.fillText(sub, w / 2, h * 0.76); }
}, 0.35);
/** invisible depth-of-field focus marker (the pipeline focuses on the nearest billboard + 1 m) */
const Focus: React.FC<{ p: V3 }> = ({ p }) => <group position={p} ref={(o) => { if (o) { o.userData.billboard = true; billboards.add(o); } }} />;

/** Bruno / an actor with feet at p: roll around the hips, squash & stretch from the feet */
const Actor: React.FC<{ kind?: CharacterKind; p: V3; roll?: number; s?: number; sx?: number; sy?: number; ex: Expression; armL?: number; armR?: number; hold?: Hold; t: number; tilt?: number; bounce?: number }> =
  ({ kind = "bruno", p, roll = 0, s = 1, sx = 1, sy = 1, ex, armL = 0.2, armR = 0.2, hold = "none", t, tilt = 0, bounce }) => (
  <group position={p}>
    <group position={[0, 1.1 * s, 0]} rotation={[0, 0, roll]}>
      <group position={[0, -1.1 * s, 0]} scale={[sx, sy, 1]}>
        <Character kind={kind} position={[0, 0, 0]} scale={s} expression={ex} armL={armL} armR={armR} holdR={hold} bounce={bounce ?? t * 1.6} headTilt={tilt} />
      </group>
    </group>
  </group>
);

/** Bruno jumping with a crowd jump timeline: returns props for <Actor/> */
function brunoJump(t: number, jumps: Jump[]) {
  const j = jumpState(t, jumps);
  const st = j.air ? (1 - j.s) * 0.16 : 0;
  return { y: j.y, sx: 1 + 0.2 * j.crouch - st * 0.5, sy: 1 - 0.3 * j.crouch + st, air: j.air, crouch: j.crouch, s: j.s };
}

const Puffs: React.FC<{ p: V3; t0: number; t: number; n?: number; r?: number; c?: string }> = ({ p, t0, t, n = 8, r = 1.6, c = "#e8dcc4" }) => {
  const d = t - t0; if (d < 0 || d > 1.2) return null;
  return <group position={p}>{Array.from({ length: n }).map((_, i) => { const a = (i / n) * Math.PI * 2 + rand(i) * 0.4, rr = 0.4 + easeOut(d / 1.2) * r; const s = 0.5 + d * 1.4;
    return <mesh key={i} position={[Math.cos(a) * rr, 0.3 + d * 0.5, Math.sin(a) * rr * 0.6]} material={smokeMat(c, 0.6 * (1 - d / 1.2))}><planeGeometry args={[s, s]} /></mesh>; })}</group>;
};

// ================================================================= CROWD: endless plain of people
const CROWD_J: Jump[] = [{ c: 0.0, k: 1.5, air: 1.2, h: 2.4 }, { c: 3.05, k: 3.45, air: 1.1, h: 2.2 }];
const BRUNO_J: Jump[] = [{ c: 0.1, k: 1.6, air: 1.25, h: 2.9 }, { c: 3.1, k: 3.5, air: 1.1, h: 2.5 }];
const CROWD_FOG = { color: "#d8c4a0", near: 70, far: 320 };
const CrowdSet: React.FC<{ t: number }> = ({ t }) => {
  const pts = useMemo(() => fillCrowd({
    x0: -200, x1: 200, z0: -270, z1: 7.5,
    step: (z) => 0.95 + Math.max(0, -z) * 0.012,
    scale: (z) => 1 + Math.max(0, -z) * 0.003,
    inside: (x, z) => {
      if (Math.abs(x) > 7 + Math.max(0, -z) * 0.62 + Math.max(0, z) * 0.4) return false;
      if (Math.hypot(x, z) < 0.85) return false;
      if (z > 0.6 && Math.abs(x) < 0.72 + (z - 0.6) * 0.06) return false;
      return true;
    },
  }), []);
  const show = t < S1("title") + 0.4;
  const anim: CrowdAnim = { jumps: CROWD_J, spread: 0.07, sway: 0.03, fog: CROWD_FOG, light: [1.0, 0.97, 0.92] };
  const b = brunoJump(t, BRUNO_J);
  const land1 = BRUNO_J[0].k + BRUNO_J[0].air, dl = t - land1;
  const stumble = dl > 0 && dl < 1.2 ? 0.32 * Math.sin(dl * 13) * Math.exp(-dl * 3.2) : 0;
  const ex: Expression = t < 1.0 ? "worried" : t < BRUNO_J[0].k ? "scared" : t < land1 - 0.2 ? "shocked" : t < land1 + 0.5 ? "stunned" : t < 3.4 ? "surprised" : "grin";
  const flail = b.air ? Math.sin(t * 22) * 0.5 : 0;
  return (
    <SetRoot id="crowd">
      <hemisphereLight args={["#fff0dc", "#8a9a6a", 0.9]} />
      <Key p={[-12, 22, 14]} color="#fff0d8" intensity={2.6} size={14} />
      <GradientSky top="#3f78d8" mid="#9cc4ee" horizon="#f2dcb8" r={240} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -120]} material={tiled("cgrass", grass(), 160, 160)} receiveShadow><planeGeometry args={[800, 800]} /></mesh>
      {/* sun glow low over the horizon */}
      <mesh position={[60, 40, -260]} material={haloMat("#ffe0a0", 0.7)}><planeGeometry args={[160, 160]} /></mesh>
      {show && <Crowd pts={pts} t={t} anim={anim} />}
      <Actor p={[0, b.y, 0.05]} ex={ex} t={t} sx={b.sx} sy={b.sy} roll={stumble + (b.air ? Math.sin(t * 9) * 0.12 : 0)}
        armL={b.air ? 2.5 + flail : b.crouch > 0.2 ? 0.7 : 0.35} armR={b.air ? 2.5 - flail : b.crouch > 0.2 ? 0.7 : 0.35} tilt={stumble * 0.5} />
      <Puffs p={[0, 0, 0]} t0={land1} t={t} r={2.4} />
      <Puffs p={[0, 0, 0]} t0={BRUNO_J[1].k + BRUNO_J[1].air} t={t} r={2.0} />
      {/* (silent) tension marks around Bruno while crouching */}
      {t > 0.5 && t < BRUNO_J[0].k && [-1, 1].map((sd) => <group key={sd} position={[sd * 1.05, 2.25 - b.crouch * 0.6, 0.2]} rotation={[0, 0, sd * -0.5]}>
        {[0, 1, 2].map((i) => <Box key={i} p={[sd * 0.1 * i, i * 0.22 - 0.22, 0]} s={[0.26, 0.05, 0.02]} r={[0, 0, sd * (i - 1) * 0.45]} m={paint("#111111")} shadow={false} />)}
      </group>)}
    </SetRoot>
  );
};

// ================================================================= SPACE: Earth (streams to Mallorca / the atom)
const EARTH_R = 6;
const MALLORCA: [number, number] = [1040 / 2048, 318 / 1024];
const earthTex = () => M("earthTex", () => cv(2048, 1024, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, "#2a5ab8"); g.addColorStop(0.5, "#2f78d8"); g.addColorStop(1, "#2a5ab8");
  c.fillStyle = g; c.fillRect(0, 0, 2048, 1024);
  const land = (pts: number[][], col: string) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = "#1a3a20"; c.stroke(); };
  land([[330, 180], [520, 150], [640, 260], [560, 380], [470, 420], [430, 520], [360, 430], [260, 330], [240, 230]], "#5aa84a");
  land([[520, 540], [600, 520], [660, 620], [620, 760], [560, 880], [520, 760], [480, 620]], "#6ab84a");
  land([[960, 200], [1080, 170], [1130, 250], [1060, 300], [990, 300], [950, 260]], "#6ab84a");
  land([[960, 360], [1120, 340], [1200, 470], [1150, 640], [1080, 760], [1010, 640], [940, 480]], "#c8a85a");
  land([[1130, 160], [1500, 120], [1700, 220], [1640, 380], [1480, 420], [1300, 380], [1180, 300]], "#5aa84a");
  land([[1600, 640], [1760, 620], [1800, 720], [1700, 780], [1600, 740]], "#c8a85a");
  c.fillStyle = "#e8c86a"; c.beginPath(); c.ellipse(1040, 318, 14, 8, 0.2, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = "#1a3a20"; c.stroke(); // Mallorca
  c.fillStyle = "#f4f8ff"; c.fillRect(0, 0, 2048, 60); c.fillRect(0, 960, 2048, 64);
}));
const cloudTex = () => M("cloudTex", () => cv(1024, 512, (c) => {
  c.clearRect(0, 0, 1024, 512);
  for (let i = 0; i < 110; i++) { const x = rand(i * 3) * 1024, y = 60 + rand(i * 7 + 1) * 390, r = 6 + rand(i * 11) * 12;
    if (Math.abs(x - 520) < 40 && Math.abs(y - 160) < 30) continue; // keep Mallorca clear
    c.fillStyle = "rgba(255,255,255,0.8)"; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + k * r * 0.9, y + Math.sin(k) * 6, r * 1.3, r * 0.6, 0, 0, 7); c.fill(); } }
}));
/** point on the (unrotated) Earth for texture coordinates fx, fy (three's SphereGeometry mapping) */
const earthPoint = (fx: number, fy: number, r = EARTH_R) => { const ph = fx * Math.PI * 2, th = fy * Math.PI; return new THREE.Vector3(-r * Math.cos(ph) * Math.sin(th), r * Math.cos(th), r * Math.sin(ph) * Math.sin(th)); };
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

/** streams of tiny people + planes from all over the globe to Mallorca (children of the spinning Earth) */
const STREAMS = Array.from({ length: 34 }).map((_, i) => {
  const fx = (MALLORCA[0] + (rand(i * 5 + 1) - 0.5) * 0.62 + 1) % 1, fy = 0.22 + rand(i * 9 + 4) * 0.58;
  return { a: earthPoint(fx, fy, 1).normalize(), sp: 0.3 + rand(i * 3) * 0.25, ph: rand(i * 7) };
});
const streamAt = (a: THREE.Vector3, b: THREE.Vector3, s: number, out: THREE.Vector3) => {
  const om = Math.acos(clamp(a.dot(b), -1, 1)); const so = Math.sin(om) || 1e-3;
  out.copy(a).multiplyScalar(Math.sin((1 - s) * om) / so).addScaledVector(b, Math.sin(s * om) / so).normalize();
  return out.multiplyScalar(EARTH_R * (1.03 + 0.32 * Math.sin(Math.PI * s) * (om / Math.PI)));
};
const Streams: React.FC<{ t: number }> = ({ t }) => {
  const T = useMemo(() => earthPoint(MALLORCA[0], MALLORCA[1], 1).normalize(), []);
  const PER = 16;
  const dots = useMemo(() => {
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshBasicMaterial({ color: "#ffffff" }), STREAMS.length * PER);
    const cols = ["#ffe6b0", "#f4c890", "#e8e0d0", "#ffd0a0", "#d8e8ff"]; const col = new THREE.Color();
    for (let i = 0; i < im.count; i++) im.setColorAt(i, col.set(cols[i % cols.length]));
    im.frustumCulled = false; return im;
  }, []);
  const o = useMemo(() => new THREE.Object3D(), []), v = useMemo(() => new THREE.Vector3(), []);
  STREAMS.forEach((st, k) => { for (let j = 0; j < PER; j++) { const s = (t * st.sp + st.ph + j / PER) % 1; streamAt(st.a, T, s, v); o.position.copy(v); const sc = s > 0.92 ? (1 - s) / 0.08 : Math.min(1, s / 0.05); o.scale.setScalar(sc); o.updateMatrix(); dots.setMatrixAt(k * PER + j, o.matrix); } });
  dots.instanceMatrix.needsUpdate = true;
  // planes: follow some streams, nose along the path, belly toward the Earth
  const planes = STREAMS.filter((_, i) => i % 3 === 0).map((st, i) => {
    const s = (t * 0.22 + i / 12 + st.ph) % 1; const p = streamAt(st.a, T, s, new THREE.Vector3()); const q = streamAt(st.a, T, Math.min(1, s + 0.01), new THREE.Vector3());
    const X = q.clone().sub(p).normalize(), Y = p.clone().normalize(), Z = new THREE.Vector3().crossVectors(X, Y).normalize(); Y.crossVectors(Z, X);
    const m = new THREE.Matrix4().makeBasis(X, Y, Z); const quat = new THREE.Quaternion().setFromRotationMatrix(m);
    return { p: p.multiplyScalar(1.02), quat, sc: Math.min(1, Math.min(s, 1 - s) / 0.06) };
  });
  return <>
    <primitive object={dots} />
    {planes.map((pl, i) => <group key={i} position={pl.p} quaternion={pl.quat} scale={0.1 * pl.sc}><MiniPlane /></group>)}
  </>;
};
const MiniPlane = () => <group>
  <mesh rotation={[0, 0, Math.PI / 2]} material={paint("#f4f4f0")}><capsuleGeometry args={[0.32, 3.0, 4, 10]} /></mesh>
  <Box p={[0, 0, 0]} s={[1.0, 0.08, 4.4]} m={paint("#e8eaf0")} shadow={false} />
  <Box p={[-1.6, 0.4, 0]} s={[0.6, 0.8, 0.08]} m={paint("#e0302a")} shadow={false} />
</group>;

const atomLens = () => M("atomLens", () => new THREE.MeshStandardMaterial({ color: "#dff0ff", emissive: new THREE.Color("#9ac8f0"), emissiveIntensity: 0.25, roughness: 0.3 }));
const Magnifier: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <group scale={k}>
    <mesh position={[0, 0, -0.1]} material={atomLens()}><circleGeometry args={[4, 48]} /></mesh>
    <mesh material={paint("#2a2a34", { metal: 0.5, rough: 0.4 })}><torusGeometry args={[4.1, 0.38, 12, 64]} /></mesh>
    <group position={[3.6, -3.6, -0.2]} rotation={[0, 0, Math.PI / 4]}>
      <Cyl p={[0, -1.4, 0]} r1={0.42} h={3.2} m={paint("#8a4a2a")} />
      <Cyl p={[0, 0.3, 0]} r1={0.5} h={0.4} m={paint("#2a2a34", { metal: 0.5 })} />
    </group>
    {/* the atom: nucleus + three orbits with electrons */}
    <group position={[-0.4, 0.2, 0.2]}>
      {Array.from({ length: 9 }).map((_, i) => { const a = i * 2.4, r = i === 0 ? 0 : 0.32; return <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, (i % 3) * 0.1]} material={paint(i % 2 ? "#e04a3a" : "#4a6ad0")}><sphereGeometry args={[0.24, 16, 12]} /></mesh>; })}
      {[0, 1, 2].map((i) => <group key={i} rotation={[0, 0, (i * Math.PI) / 3]}>
        <group scale={[1, 0.36, 1]}>
          <mesh material={paint("#2a3a6a")}><torusGeometry args={[2.3, 0.05, 6, 64]} /></mesh>
          <mesh position={[Math.cos(t * 3 + i * 2) * 2.3, Math.sin(t * 3 + i * 2) * 2.3, 0.1]} material={glow("#40c0ff", 1.6)}><sphereGeometry args={[0.16, 10, 8]} /></mesh>
        </group>
      </group>)}
      {/* "1 Atom" width bracket */}
      <Box p={[0, 1.55, 0.2]} s={[4.6, 0.07, 0.02]} m={paint("#111111")} shadow={false} />
      <Box p={[-2.3, 1.42, 0.2]} s={[0.07, 0.3, 0.02]} m={paint("#111111")} shadow={false} />
      <Box p={[2.3, 1.42, 0.2]} s={[0.07, 0.3, 0.02]} m={paint("#111111")} shadow={false} />
      <mesh position={[0, 2.05, 0.2]} material={plate("1 Atom", "", "#ffffff")}><planeGeometry args={[2.2, 0.69]} /></mesh>
      {/* the Earth's movement: a teeny tiny red arrow */}
      <group position={[2.85, -1.2, 0.3]}>
        <Box p={[0, 0, 0]} s={[0.035, 0.12, 0.02]} m={paint("#e0302a")} shadow={false} />
        <mesh position={[0, -0.08, 0]} rotation={[0, 0, Math.PI]} material={paint("#e0302a")}><coneGeometry args={[0.04, 0.06, 3]} /></mesh>
        <mesh position={[0.1, -0.62, 0]} material={plate("Erde", "", "#e0302a", "#ffffff", 512, 200)}><planeGeometry args={[0.9, 0.35]} /></mesh>
        <Box p={[0.02, -0.3, 0]} s={[0.02, 0.32, 0.02]} m={paint("#e0302a")} shadow={false} />
      </group>
    </group>
  </group>
);
const islandPanel = () => sceneSign("islandPanel", 512, 640, (c) => {
  c.fillStyle = "#000"; c.beginPath(); c.roundRect(0, 0, 512, 640, 60); c.fill();
  c.save(); c.beginPath(); c.roundRect(16, 16, 480, 608, 46); c.clip();
  const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, "#7ab8f0"); g.addColorStop(0.45, "#cfe6f8"); g.addColorStop(0.46, "#e8d4a0"); g.addColorStop(1, "#d8c08a"); c.fillStyle = g; c.fillRect(0, 0, 512, 640);
  for (let i = 0; i < 70; i++) { const x = rand(i * 3) * 520, y = 300 + rand(i * 5) * 120 + (i % 3) * 20, r = 16 + (y - 300) * 0.08; c.fillStyle = ["#8a9a7a", "#7a8aa0", "#a08a8a", "#9a9080"][i % 4]; c.beginPath(); c.ellipse(x, y + r * 1.6, r * 0.9, r * 1.4, 0, 0, 7); c.fill(); c.fillStyle = ["#f0cfb0", "#c99670", "#e0b48e"][i % 3]; c.beginPath(); c.arc(x, y, r * 0.8, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = "#111"; c.stroke(); }
  c.restore();
});
const Space: React.FC<{ t: number }> = ({ t }) => {
  const g0 = S0("globe"), a0 = S0("atom");
  const inAtom = t >= a0 - 0.3;
  const spin = inAtom ? -Math.PI / 2 + 0.01 * (t - a0) : -Math.PI / 2 - 0.05 + 0.05 * (t - g0);
  const showS = t < a0 + 0.3;
  const lensK = pop((t - 12.85) / 0.45);
  const panelK = pop((t - 15.0) / 0.35);
  const at = t - a0;
  // after the jump the Earth gives the tiniest of jolts (nothing visible)
  const jolt = inAtom && at > 0 && at < 0.6 ? Math.sin(at * 60) * 0.004 * (1 - at / 0.6) : 0;
  return (
    <SetRoot id="space">
      <hemisphereLight args={["#8090e0", "#2a2a5a", 0.6]} />
      <Key p={[-30, 25, 40]} color="#fff2dc" intensity={2.6} size={20} />
      <SpaceBack />
      <group position={[0, jolt, 0]} rotation={[0.5, 0, 0]}>
        <group rotation={[0, spin, 0]}>
          <mesh material={M("earthMat", () => new THREE.MeshStandardMaterial({ map: earthTex(), roughness: 0.8 }))}><sphereGeometry args={[EARTH_R, 72, 48]} /></mesh>
          <mesh rotation={[0, 0.3 + t * 0.02, 0]} material={M("cloudMat", () => new THREE.MeshStandardMaterial({ map: cloudTex(), transparent: true, depthWrite: false, roughness: 1, opacity: 0.8 }))}><sphereGeometry args={[EARTH_R * 1.02, 64, 40]} /></mesh>
          {showS && <Streams t={t} />}
          {/* the gathering point: pulsing glow */}
          <group position={earthPoint(MALLORCA[0], MALLORCA[1], EARTH_R * 1.01).toArray() as V3} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), earthPoint(MALLORCA[0], MALLORCA[1], 1).normalize())}>
            <mesh material={haloMat("#ffd060", 0.75 + 0.2 * Math.sin(t * 8))}><planeGeometry args={[1.6 + 0.3 * Math.sin(t * 8), 1.6 + 0.3 * Math.sin(t * 8)]} /></mesh>
            {inAtom && <mesh position={[0, 0, 0.05]} material={paint("#ffd21e")}><ringGeometry args={[0.22, 0.32, 24]} /></mesh>}
          </group>
        </group>
      </group>
      <mesh material={haloMat("#6ab0ff", 0.55)} position={[0, 0, -1]}><planeGeometry args={[19, 19]} /></mesh>
      {!inAtom && <Focus p={[0, 0.6, 5.4]} />}
      {/* MALLORCA label pops at the end of the globe shot */}
      {!inAtom && t > 5.9 && <group position={[-0.6, 2.9, 7.0]} scale={pop((t - 5.9) / 0.35)}>
        <mesh material={plate("MALLORCA", "", "#ffd21e")}><planeGeometry args={[2.8, 0.88]} /></mesh>
      </group>}
      {inAtom && <>
        <Focus p={[0, -6, 6]} />
        {/* callout lines from Mallorca to the lens */}
        {lensK > 0.01 && [-1, 1].map((sd) => { const a = new THREE.Vector3(0, 0.65, 6.05), b = new THREE.Vector3(sd * 3.6 * lensK, -9.5 + 2.6 * lensK, 4.5); const m = a.clone().add(b).multiplyScalar(0.5); const len = a.distanceTo(b);
          return <mesh key={sd} position={m.toArray()} rotation={[0, 0, Math.atan2(b.y - a.y, b.x - a.x)]} material={paint("#ffd21e")}><boxGeometry args={[len, 0.07, 0.02]} /></mesh>; })}
        <group position={[0, -9.5, 4.6]}><Magnifier t={t} k={lensK} /></group>
        {/* "nothing happens": Bruno's disappointed face in an inset panel */}
        {t > 14.95 && <group position={[2.1, 1.6, 9.5]} scale={panelK} rotation={[0, -0.12, 0.05]}>
          <mesh material={islandPanel()}><planeGeometry args={[3.4, 4.25]} /></mesh>
          <Actor p={[0, -1.85, 0.12]} s={1.15} ex={t < 15.4 ? "neutral" : "stunned"} t={t} armL={0.15} armR={0.15} tilt={-0.12} />
          <mesh position={[1.05, 1.55, 0.15]} material={plate("...", "", "#ffffff", "#111", 512, 300)}><planeGeometry args={[0.9, 0.53]} /></mesh>
        </group>}
      </>}
    </SetRoot>
  );
};

// ================================================================= ISLAND: Mallorca packed with people
const rIsl = (a: number) => 40 * (1 + 0.13 * Math.sin(2 * a + 0.6) + 0.07 * Math.sin(3 * a + 1.9) + 0.04 * Math.sin(5 * a + 0.4) + 0.02 * Math.sin(9 * a));
const islShape = (k: number) => { const s = new THREE.Shape(); for (let i = 0; i <= 160; i++) { const a = (i / 160) * Math.PI * 2, r = rIsl(a) * k; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (i === 0) s.moveTo(x, -z); else s.lineTo(x, -z); } return s; };
const AIRPORT: [number, number] = [rIsl(0) * 0.92, 0];
const GATE: [number, number] = [AIRPORT[0] - 9, 0];
const B2: [number, number] = [GATE[0] - 12.2, 0.6]; // Bruno's base spot in island2 (front row)
const ISL_J: Jump[] = [{ c: 10.46, k: 10.93, air: 1.05, h: 2.4 }];
const BRUNO_ISL_J: Jump[] = [{ c: 10.5, k: 10.98, air: 1.1, h: 2.7 }];
const PALMS = Array.from({ length: 44 }).map((_, i) => { const a = (i / 44) * Math.PI * 2 + rand(i) * 0.08; const r = rIsl(a) * (0.94 + rand(i * 3) * 0.03); return { x: Math.cos(a) * r, z: Math.sin(a) * r, h: 4.5 + rand(i * 7) * 2, lean: (rand(i * 11) - 0.5) * 0.5, rot: rand(i * 13) * 6 }; })
  .filter((p) => Math.hypot(p.x - AIRPORT[0], p.z - AIRPORT[1]) > 14);
const HILLS = [{ x: -20, z: -17, R: 11, H: 5.5 }, { x: -7, z: -27, R: 8, H: 4 }, { x: -30, z: -3, R: 8, H: 3.6 }, { x: 14, z: -22, R: 7, H: 3 }];
const hillH = (x: number, z: number) => { let h = 0; for (const q of HILLS) { const k = 1 - (Math.hypot(x - q.x, z - q.z) / q.R) ** 2; if (k > 0) h = Math.max(h, q.H * k * Math.sqrt(k)); } return h; };
const hillGeo = (R: number, H: number) => M(`hill|${R}|${H}`, () => new THREE.LatheGeometry(Array.from({ length: 13 }, (_, i) => { const r = R * (1 - i / 12); const k = 1 - (r / R) ** 2; return new THREE.Vector2(Math.max(0.001, r), H * k * Math.sqrt(k)); }), 32));
const INLAND = Array.from({ length: 40 }).map((_, i) => { const a = rand(i * 17 + 3) * Math.PI * 2, r = (0.15 + rand(i * 19 + 5) * 0.7) * rIsl(a); const x = Math.cos(a) * r, z = Math.sin(a) * r; return { x, z, h: 4 + rand(i * 7) * 1.5, lean: (rand(i * 11) - 0.5) * 0.3, rot: rand(i * 13) * 6 }; })
  .filter((p) => Math.hypot(p.x, p.z) > 7 && Math.hypot(p.x - AIRPORT[0], p.z - AIRPORT[1]) > 26);
const Palm: React.FC<{ p: V3; h: number; lean: number; rot: number; t: number }> = ({ p, h, lean, rot, t }) => (
  <group position={p} rotation={[0, rot, lean]}>
    {Array.from({ length: 5 }).map((_, i) => <Cyl key={i} p={[Math.sin(i * 0.25) * 0.25 * i, (i + 0.5) * h / 5, 0]} r1={0.2 - i * 0.02} r2={0.22 - i * 0.02} h={h / 5 + 0.05} m={paint(i % 2 ? "#8a6a44" : "#7a5a3a")} rot={[0, 0, -i * 0.06]} seg={8} />)}
    <group position={[Math.sin(1.0) * 1.0, h, 0]} rotation={[0, 0, Math.sin(t * 1.3 + rot) * 0.05]}>
      {Array.from({ length: 7 }).map((_, i) => <group key={i} rotation={[0, (i / 7) * Math.PI * 2, 0]}>
        <mesh position={[1.2, -0.3, 0]} rotation={[0, 0, -0.45]} scale={[1, 0.12, 0.45]} material={paint(i % 2 ? "#3a8a3a" : "#4a9a3a")} castShadow><sphereGeometry args={[1.4, 10, 6]} /></mesh>
      </group>)}
      {[0, 1, 2].map((i) => <mesh key={i} position={[Math.cos(i * 2) * 0.25, -0.35, Math.sin(i * 2) * 0.25]} material={paint("#6a4a2a")}><sphereGeometry args={[0.17, 8, 6]} /></mesh>)}
    </group>
  </group>
);
const Terminal: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2, 0.07, 0]} material={tiled("itarmac", tarmac(), 6, 6)} receiveShadow><circleGeometry args={[12, 40]} /></mesh>
    <Box p={[2, 2.2, 0]} s={[6, 4.4, 18]} m={paint("#e8e4da")} />
    <Box p={[-1.02, 2.4, 0]} s={[0.1, 2.0, 16]} m={paint("#5a8ab0", { rough: 0.2, metal: 0.3 })} />
    <Box p={[2, 4.5, 0]} s={[6.6, 0.3, 18.6]} m={paint("#c8c4ba")} />
    <Cyl p={[3, 6.5, -6.5]} r1={0.7} h={8} m={paint("#e8e4da")} />
    <Cyl p={[3, 10.9, -6.5]} r1={1.4} r2={1.1} h={1.2} m={paint("#5a8ab0", { rough: 0.2, metal: 0.3 })} />
    <Cyl p={[3, 11.7, -6.5]} r1={1.5} h={0.3} m={paint("#c8c4ba")} />
    <mesh position={[-1.1, 3.9, 0]} rotation={[0, -Math.PI / 2, 0]} material={plate("✈ AEROPORT", "", "#2a5a9a", "#ffffff")}><planeGeometry args={[6, 1.3]} /></mesh>
    <group position={[5, 1.4, 6]} rotation={[0, -0.6, 0]} scale={1.1}><MiniPlane /></group>
    {/* crowd barrier: metal fence arc in front of the gate */}
    {Array.from({ length: 13 }).map((_, i) => { const a = (i - 6) * 0.11; const r = 7.6; return <group key={i} position={[GATE[0] - p[0] - Math.cos(a) * r, 0, Math.sin(a) * r]} rotation={[0, a + Math.PI / 2, 0]}>
      <Box p={[0, 0.55, 0]} s={[0.9, 0.05, 0.05]} m={paint("#9aa0a8", { metal: 0.6 })} /><Box p={[0, 1.0, 0]} s={[0.9, 0.05, 0.05]} m={paint("#9aa0a8", { metal: 0.6 })} />
      <Box p={[-0.42, 0.55, 0]} s={[0.05, 1.1, 0.05]} m={paint("#9aa0a8", { metal: 0.6 })} />
    </group>; })}
  </group>
);
const ISL_FOG = { color: "#9cd0f0", near: 140, far: 520 };
const Island: React.FC<{ t: number }> = ({ t }) => {
  const pts = useMemo(() => fillCrowd({
    x0: -60, x1: 60, z0: -60, z1: 60, step: () => 0.86, jitter: 0.3, seed: 3,
    inside: (x, z) => {
      const a = Math.atan2(z, x), r = Math.hypot(x, z);
      if (r > rIsl(a) * 0.925) return false;
      if (Math.hypot(x, z) < 0.5) return false;
      if (z > 0.2 && z < 9 && Math.abs(x) < (z < 3.6 ? 0.55 + (z - 0.2) * 0.3 : 1.0 + (z - 3.6) * 0.1)) return false; // view lane to Bruno (island / jump)
      for (const p of PALMS) if (Math.hypot(x - p.x, z - p.z) < 0.55) return false;
      for (const p of INLAND) if (Math.hypot(x - p.x, z - p.z) < 0.55) return false;
      const dg = Math.hypot(x - GATE[0], z - GATE[1]);
      if (Math.hypot(x - AIRPORT[0], z - AIRPORT[1]) < 13) return false;
      if (dg < 12.0) return false; // apron in front of the airport (island2 crowd surges onto it)
      if (Math.hypot(x - B2[0], z - B2[1]) < 0.55) return false;
      return true;
    },
  }).map((p, i) => ({ ...p, y: hillH(p.x, p.z), v: rand(i * 7.7 + 1) < 0.55 ? 24 + Math.floor(rand(i * 3.1) * 8) : undefined })), []);
  const i2 = t >= S0("island2") - 0.3;
  const it = t - S0("island2");
  const push = i2 ? easeInOut(clamp((it - 0.9) / 2.6)) : 0;
  const anim: CrowdAnim = i2
    ? { pushTo: GATE, push, pushR: 1.6, backs: 0.5 * (1 - smooth((it - 0.1) / 0.7)), walk: push > 0 && push < 1 ? 1 : 0.4, sway: 0.06, fog: ISL_FOG }
    : { jumps: ISL_J, spread: 0.06, sway: 0.07, fog: ISL_FOG, arms: t > 10.95 ? 0 : 0 };
  const b = brunoJump(t, BRUNO_ISL_J);
  const sign8 = pop((t - 7.05) / 0.4);
  const jt = t - S0("jump");
  const count = [["3", 9.77], ["2", 10.13], ["1", 10.46], ["SPRUNG!", 10.91]] as [string, number][];
  const exI: Expression = exAt(t, [[0, "worried"], [7.3, "surprised"], [8.4, "worried"], [9.75, "scared"], [10.95, "shocked"], [11.6, "grin"]]);
  const [bx2, bz2] = pushPos(B2[0], B2[1], anim);
  const press = i2 ? push : 0;
  return (
    <SetRoot id="island">
      <hemisphereLight args={["#e8f4ff", "#c8b080", 0.95]} />
      <Key p={[-14, 26, 18]} color="#fff4e0" intensity={2.5} size={16} />
      <GradientSky top="#2f78e0" mid="#8cc8f4" horizon="#e4f2fa" r={240} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.4, 0]} material={paint("#1890d8", { rough: 0.3 })}><planeGeometry args={[900, 900]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]} material={paint("#2ed0d8", { rough: 0.3 })}><shapeGeometry args={[islShape(1.12), 80]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, 0]} material={paint("#f4d890")} receiveShadow><extrudeGeometry args={[islShape(1.0), { depth: 0.5, bevelEnabled: false, curveSegments: 80 }]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]} material={paint("#6ab040")} receiveShadow><shapeGeometry args={[islShape(0.9), 80]} /></mesh>
      {PALMS.map((p, i) => <Palm key={i} p={[p.x, 0, p.z]} h={p.h} lean={p.lean} rot={p.rot} t={t} />)}
      {INLAND.map((p, i) => <Palm key={`in${i}`} p={[p.x, hillH(p.x, p.z), p.z]} h={p.h} lean={p.lean} rot={p.rot} t={t} />)}
      {HILLS.map((q, i) => <mesh key={`h${i}`} position={[q.x, 0.05, q.z]} geometry={hillGeo(q.R, q.H)} material={paint("#5a9a40")} receiveShadow castShadow />)}
      <Terminal p={[AIRPORT[0], 0, AIRPORT[1]]} />
      <Crowd pts={pts} t={t} anim={anim} />
      {/* ---- island / jump: Bruno squeezed at the centre */}
      {!i2 && <>
        <Actor p={[0, b.y, 0.12]} ex={exI} t={t} sx={b.sx * (b.air ? 1 : 0.88)} sy={b.sy * (b.air ? 1 : 1.04)} armL={b.air ? 2.6 + Math.sin(t * 20) * 0.4 : 0.05} armR={b.air ? 2.6 - Math.sin(t * 20) * 0.4 : 0.05} tilt={b.air ? 0 : Math.sin(t * 3) * 0.06} roll={b.air ? Math.sin(t * 8) * 0.1 : 0} />
        {t > 7.0 && t < S0("jump") + 0.1 && <group position={[0, 4.25 + Math.sin(t * 2) * 0.06, -1.2]} scale={sign8}>
          <mesh material={plate("8 000 000 000", "MENSCHEN", "#ffd21e")}><planeGeometry args={[3.2, 1.0]} /></mesh>
        </group>}
        {jt > -0.1 && count.map(([txt, t0], i) => { const d = t - t0; const next = count[i + 1]?.[1] ?? 99; if (d < 0 || t > next + 0.05) return null;
          const k = pop(d / 0.22) * (t > next - 0.05 ? 0.6 : 1); const big = txt.length > 2;
          return <group key={txt} position={[0, 4.3, -1.0]} scale={k} rotation={[0, 0, (i % 2 ? 1 : -1) * 0.08]}>
            <mesh material={big ? plate(txt, "", "#e0302a", "#ffffff") : plate(txt, "", "#ffd21e", "#111", 512, 512)}><planeGeometry args={big ? [3.2, 1.0] : [1.6, 1.6]} /></mesh>
          </group>; })}
        <Puffs p={[0, 0, 0]} t0={BRUNO_ISL_J[0].k + BRUNO_ISL_J[0].air} t={t} />
      </>}
      {/* ---- island2: everybody turns to the airport and pushes; Bruno pressed against the fence */}
      {i2 && <>
        <Actor p={[bx2, Math.abs(Math.sin(t * 9)) * 0.1 * (push > 0 && push < 1 ? 1 : 0), bz2]} ex={exAt(it, [[0, "surprised"], [0.9, "worried"], [2.2, "scared"]])} t={t}
          sx={1 - 0.22 * press} sy={1 + 0.06 * press} armL={0.05 + (1 - press) * 0.4} armR={0.05 + (1 - press) * 0.4} tilt={Math.sin(t * 7) * 0.05 * press} roll={Math.sin(t * 5) * 0.05 * press} />
      </>}
    </SetRoot>
  );
};

// ================================================================= STADIUM: Seattle fans + seismograph
const SA = 26, SB = 17, SD = 1.15, SH = 0.62, TIERS = 15;
const STAD_BRUNO = { i: 2, phi: Math.PI / 2 };
const tierY = (i: number) => 0.9 + i * SH;
function stairsGeo() {
  const pos: number[] = [], idx: number[] = []; const seg = 160;
  const ring = (ra: number, rb: number, y: number) => { const base = pos.length / 3; for (let s = 0; s <= seg; s++) { const a = (s / seg) * Math.PI * 2; pos.push(Math.cos(a) * ra, y, Math.sin(a) * rb); } return base; };
  const strip = (a: number, b: number) => { for (let s = 0; s < seg; s++) idx.push(a + s, b + s, a + s + 1, a + s + 1, b + s, b + s + 1); };
  for (let i = 0; i < TIERS; i++) {
    const ra = SA + i * SD, rb = SB + i * SD, y0 = i === 0 ? 0 : tierY(i - 1), y1 = tierY(i);
    const r0 = ring(ra, rb, y0), r1 = ring(ra, rb, y1), r2 = ring(ra + SD, rb + SD, y1);
    strip(r0, r1); strip(r1, r2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const fieldTex = () => M("fieldTex", () => cv(1024, 640, (c) => {
  for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? "#4a8a3a" : "#3f7e34"; c.fillRect((i * 1024) / 12, 0, 1024 / 12 + 1, 640); }
  c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = 6; c.strokeRect(40, 40, 944, 560);
  for (let i = 1; i < 10; i++) { c.beginPath(); c.moveTo(40 + i * 94.4, 40); c.lineTo(40 + i * 94.4, 600); c.stroke(); }
}));
const STAD_J_T = 18.55; // "gejubelt": everybody starts jumping hard
/** seismograph trace amplitude at time t (deterministic) */
const seismo = (t: number) => {
  const env = smooth((t - 18.6) / 1.6) * (1 - smooth((t - 21.6) / 0.6));
  const n = Math.sin(t * 37) * 0.5 + Math.sin(t * 61 + 1) * 0.3 + Math.sin(t * 23 + 2) * 0.2;
  const spike = Math.exp(-Math.pow((t - 20.45) / 0.35, 2));
  return 0.06 * n + n * 0.55 * env + spike * 0.95 * Math.sin(t * 47);
};
let seisCanvas: HTMLCanvasElement | null = null; let seisTex: THREE.CanvasTexture | null = null;
const seisMat = (t: number) => {
  if (!seisCanvas) { seisCanvas = document.createElement("canvas"); seisCanvas.width = 1024; seisCanvas.height = 512; seisTex = new THREE.CanvasTexture(seisCanvas); seisTex.colorSpace = THREE.SRGBColorSpace; }
  const c = seisCanvas.getContext("2d")!;
  c.fillStyle = "#f6f2e6"; c.fillRect(0, 0, 1024, 512);
  c.strokeStyle = "rgba(120,160,200,0.6)"; c.lineWidth = 2; for (let i = 0; i < 1024; i += 64) { const x = i - ((t * 260) % 64); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 512); c.stroke(); }
  for (let j = 32; j < 512; j += 64) { c.beginPath(); c.moveTo(0, j); c.lineTo(1024, j); c.stroke(); }
  c.strokeStyle = "#1a1a2a"; c.lineWidth = 5; c.lineJoin = "round"; c.beginPath();
  for (let x = 0; x <= 900; x += 3) { const tt = t - (900 - x) / 260; const y = 256 - seismo(tt) * 220; if (x === 0) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke();
  seisTex!.needsUpdate = true;
  return M("seisMat", () => new THREE.MeshStandardMaterial({ map: seisTex, roughness: 0.9, emissive: new THREE.Color("#ffffff"), emissiveMap: seisTex, emissiveIntensity: 0.25 }));
};
const Seismograph: React.FC<{ p: V3; t: number; r?: number }> = ({ p, t, r = 0 }) => {
  const a = seismo(t);
  return <group position={p} rotation={[0, r, 0]}>
    {/* table */}
    <Box p={[0, 0.85, 0]} s={[2.6, 0.1, 1.4]} m={paint("#8a5a34")} />
    {[[-1.15, -0.55], [1.15, -0.55], [-1.15, 0.55], [1.15, 0.55]].map(([x, z], i) => <Box key={i} p={[x, 0.42, z]} s={[0.1, 0.85, 0.1]} m={paint("#6a4228")} />)}
    {/* machine: base, paper drum, paper strip, pen arm */}
    <Box p={[0, 1.05, -0.1]} s={[2.3, 0.3, 1.0]} m={paint("#4a6a5a")} />
    <mesh position={[0, 1.42, -0.35]} rotation={[0, 0, Math.PI / 2]} material={paint("#f6f2e6")}><cylinderGeometry args={[0.28, 0.28, 2.1, 20]} /></mesh>
    <mesh position={[0, 1.38, 0.08]} rotation={[-1.05, 0, 0]} material={seisMat(t)}><planeGeometry args={[2.0, 1.0]} /></mesh>
    <Box p={[1.05, 1.5, 0.05]} s={[0.25, 0.5, 0.25]} m={paint("#2a2a34", { metal: 0.5 })} />
    {/* pen sits on the right end of the trace (x≈+0.76 on the tilted strip) */}
    <group position={[0.758, 1.38 + 0.5 * 0.43 * a + 0.03, 0.08 - 0.87 * 0.43 * a + 0.02]}>
      <Box p={[0.25, 0.06, 0]} s={[0.5, 0.04, 0.04]} m={paint("#c8c8d0", { metal: 0.6 })} shadow={false} />
      <mesh position={[0, 0.04, 0]} rotation={[0, 0, Math.PI]} material={paint("#e0302a")}><coneGeometry args={[0.05, 0.14, 8]} /></mesh>
    </group>
    <mesh position={[0, 1.06, 0.41]} material={plate("SEISMOGRAF", "", "#ffffff", "#111", 1024, 200)}><planeGeometry args={[1.6, 0.31]} /></mesh>
    <mesh position={[-0.85, 1.26, 0.2]} material={glow(t > 19.4 && Math.sin(t * 20) > 0 ? "#ff3a2a" : "#5a1a1a", 2)}><sphereGeometry args={[0.07, 10, 8]} /></mesh>
  </group>;
};
const Stadium: React.FC<{ t: number }> = ({ t }) => {
  const pts = useMemo(() => {
    const out: CrowdPoint[] = [];
    for (let i = 0; i < TIERS; i++) {
      const ra = SA + (i + 0.5) * SD, rb = SB + (i + 0.5) * SD; const per = Math.round((Math.PI * (ra + rb)) / 0.92);
      for (let s = 0; s < per; s++) {
        const phi = ((s + (i % 2) * 0.5) / per) * Math.PI * 2; const k = i * 1000 + s;
        // aisles every 30 degrees + the stairs right in front of Bruno
        const ad = Math.abs(((phi + Math.PI / 12) % (Math.PI / 6)) - Math.PI / 12);
        if (ad < 0.025) continue;
        if (Math.abs(phi - STAD_BRUNO.phi) < 0.05 && i <= STAD_BRUNO.i) continue;
        const v = rand(k * 1.3) < 0.28 ? 16 + Math.floor(rand(k * 2.1) * 8) : Math.floor(rand(k * 3.7) * 8);
        out.push({ x: Math.cos(phi) * ra, z: Math.sin(phi) * rb, y: tierY(i), v, d: rand(k * 5.5) });
      }
    }
    return out;
  }, []);
  const st = t - S0("stadium");
  const cheer = t < STAD_J_T ? 0.45 : 1;
  const anim: CrowdAnim = { cheer, cheerH: t < STAD_J_T ? 0.35 : 0.75, arms: 0.2, sway: 0.05, light: [0.95, 0.95, 1.05] };
  const bphi = STAD_BRUNO.phi, bra = SA + (STAD_BRUNO.i + 0.5) * SD, brb = SB + (STAD_BRUNO.i + 0.5) * SD;
  const bp: V3 = [Math.cos(bphi) * bra, tierY(STAD_BRUNO.i), Math.sin(bphi) * brb];
  const hop = Math.abs(Math.sin(t * (t < STAD_J_T ? 6 : 7.5))) * (t < STAD_J_T ? 0.3 : 0.8);
  const lamps = useMemo(() => [[-34, -24], [34, -24], [-34, 24], [34, 24]] as [number, number][], []);
  return (
    <SetRoot id="stadium">
      <hemisphereLight args={["#c8d4ff", "#4a5a3a", 0.85]} />
      <Key p={[-10, 30, 26]} color="#fff4e8" intensity={2.3} size={12} target={[0, 2, 18]} />
      <GradientSky top="#1e2a6a" mid="#5a6ab8" horizon="#f0a070" r={200} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={paint("#3a6a34")} receiveShadow><circleGeometry args={[60, 48]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} material={M("fieldMat", () => new THREE.MeshStandardMaterial({ map: fieldTex(), roughness: 0.95 }))} receiveShadow><planeGeometry args={[40, 24]} /></mesh>
      <mesh material={paint("#8a8c94")} receiveShadow castShadow><primitive object={M("stairs", stairsGeo)} attach="geometry" /></mesh>
      {/* outer wall + roof rim */}
      <mesh position={[0, tierY(TIERS - 1) / 2 + 1, 0]} scale={[1, 1, (SB + TIERS * SD) / (SA + TIERS * SD)]} material={M("swall", () => { const m = paint("#6a6c78").clone(); m.side = THREE.DoubleSide; return m; })}><cylinderGeometry args={[SA + TIERS * SD, SA + TIERS * SD, tierY(TIERS - 1) + 2.4, 96, 1, true]} /></mesh>
      {lamps.map(([x, z], i) => <group key={i} position={[x, 0, z]}>
        <Cyl p={[0, 11, 0]} r1={0.35} h={22} m={paint("#5a5c68", { metal: 0.5 })} />
        <Box p={[0, 22.5, 0]} s={[3.6, 2, 0.6]} m={glow("#fff4d8", 3)} r={[0, Math.atan2(-x, -z), 0]} />
        <mesh position={[0, 22.5, 0]} material={haloMat("#fff0c8", 0.5)}><planeGeometry args={[12, 12]} /></mesh>
      </group>)}
      <Crowd pts={pts} t={t} anim={anim} />
      <Actor p={[bp[0], bp[1] + hop, bp[2]]} ex={exAt(st, [[0, "grin"], [2.5, "talk"], [3.2, "grin"], [4.6, "surprised"]])} t={t} armL={2.4 + Math.sin(t * 8) * 0.4} armR={2.5 - Math.sin(t * 8) * 0.4}
        sy={1 + Math.sin(t * 15) * 0.03} roll={Math.sin(t * 5) * 0.06} />
      <Seismograph p={[2.8, 0, 15.4]} t={t} r={Math.PI + 0.25} />
      {/* a scientist next to the seismograph (muted) */}
      <Actor kind="drafter" p={[4.7, 0, 15.0]} s={0.95} ex={t > 20.2 ? "shocked" : "surprised"} t={t} armL={t > 20.2 ? 2.2 : 0.3} armR={t > 20.2 ? 2.2 : 0.4} hold="paper" />
    </SetRoot>
  );
};

// ================================================================= AIRPORT: the endless queue
const queuePath = (() => {
  const pts: [number, number][] = []; const sp = 0.95;
  // lanes between the stanchions (zig-zag), from the counter outward
  const lanes = 7; const xL = -11, xR = 11;
  for (let l = 0; l < lanes; l++) {
    const z = 0.2 + l * 2.4; const dir = l % 2 === 0 ? 1 : -1;
    for (let x = 0; x <= xR - xL; x += sp) pts.push([dir > 0 ? xL + x : xR - x, z]);
  }
  // then out of the hall and snaking away to the horizon
  let x = xL, z = 0.2 + lanes * 2.4; let s = 0;
  while (z < 330) { s += sp; z += sp * 0.93; x = xL + 2 + Math.sin(s / 24) * 16 + Math.sin(s / 61) * 22; pts.push([x, z]); }
  return pts;
})();
const QUEUE_BRUNO = 12; // index of Bruno's spot in the queue (second lane)
const boardTex = (fin: boolean) => M(`board|${fin}`, () => cv(1024, 640, (c) => {
  c.fillStyle = "#1a1e2a"; c.fillRect(0, 0, 1024, 640); c.strokeStyle = "#000"; c.lineWidth = 20; c.strokeRect(10, 10, 1004, 620);
  c.fillStyle = "#ffd21e"; c.font = "900 64px Arial Black, Arial"; c.textAlign = "left"; c.fillText("✈ ABFLUG", 50, 100);
  const rows: [string, string, string][] = fin ? [["BERLIN", "2026", "#7ae05a"], ["LONDON", "2071", "#ffd21e"], ["MADRID", "2188", "#ffd21e"], ["TOKIO", "2349", "#ffd21e"], ["DEIN FLUG", "2537", "#c81e1e"]]
    : [["BERLIN", "2026", "#7ae05a"], ["LONDON", "2071", "#ffd21e"], ["MADRID", "2188", "#ffd21e"], ["TOKIO", "2349", "#ffd21e"], ["PARIS", "2412", "#ffd21e"]];
  rows.forEach(([d, y, col], i) => {
    const yy = 190 + i * 100; const hi = i === 4 && fin;
    c.fillStyle = hi ? "#ffd21e" : "#2a3040"; c.fillRect(40, yy - 72, 944, 92);
    if (hi) { c.lineWidth = 8; c.strokeStyle = "#e0302a"; c.strokeRect(40, yy - 72, 944, 92); }
    c.fillStyle = hi ? "#c81e1e" : "#ffffff"; c.font = "900 66px Arial Black, Arial"; c.textAlign = "left"; c.fillText(d, 60, yy);
    c.fillStyle = hi ? "#c81e1e" : col; c.textAlign = "right"; c.fillText(y, 964, yy);
  });
}));
const webTex = () => M("webTex", () => cv(512, 512, (c) => {
  c.clearRect(0, 0, 512, 512); c.strokeStyle = "rgba(245,245,255,0.95)"; c.lineWidth = 4;
  const N = 9; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 0.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 520, Math.sin(a) * 520); c.stroke(); }
  for (let r = 60; r < 500; r += 55) { c.beginPath(); for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 0.5; const rr = r + Math.sin(i * 3) * 6; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (i === 0) c.moveTo(x, y); else c.quadraticCurveTo(Math.cos(a - 0.08) * (rr - 14), Math.sin(a - 0.08) * (rr - 14), x, y); } c.stroke(); }
}));
const webMat = () => M("webMat", () => new THREE.MeshBasicMaterial({ map: webTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.95 }));
const AIR_FOG = { color: "#a8c8e8", near: 110, far: 520 };
const Airport: React.FC<{ t: number }> = ({ t }) => {
  const pts = useMemo(() => queuePath.map(([x, z], i) => ({ x: x + (rand(i * 3) - 0.5) * 0.12, z: z + (rand(i * 5) - 0.5) * 0.12, d: rand(i) })).filter((_, i) => i !== QUEUE_BRUNO), []);
  const fin = t >= S0("finale") - 0.1;
  const ft = t - S0("finale");
  const anim: CrowdAnim = { backs: 0, sway: fin ? 0.015 : 0.04, fog: AIR_FOG, light: fin ? [0.9, 0.88, 0.86] : [1, 1, 1] };
  const [bx, bz] = queuePath[QUEUE_BRUNO];
  const stan = useMemo(() => { const out: V3[] = []; for (let l = 0; l < 7; l++) { const z = 0.2 + l * 2.4 + 1.2; for (let x = -10; x <= 12.5; x += 1.8) if (!(l % 2 === 0 ? x > 11 : x < -10)) out.push([l % 2 === 0 ? x : x - 1.5, 0, z]); } return out; }, []);
  const sign30 = pop((t - 27.55) / 0.4);
  const flip = fin ? clamp((ft - 0.25) / 0.3) : 0;
  const breathe = 1 + Math.sin(t * 2.2) * 0.015;
  return (
    <SetRoot id="airport">
      <hemisphereLight args={["#fff4e4", "#a89a80", 1.0]} />
      <Key p={[-14, 24, 20]} color="#fff0dc" intensity={2.2} size={18} target={[0, 0, 8]} />
      <GradientSky top="#3a7ad8" mid="#a8ccee" horizon="#f2e0c4" r={240} />
      {/* hall floor + the plain outside */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 7]} material={M("floorM", () => { const m = new THREE.MeshStandardMaterial({ map: cv(256, 256, (c) => { c.fillStyle = "#c8946a"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#a8744a"; c.fillRect(0, 0, 128, 128); c.fillRect(128, 128, 128, 128); }), roughness: 0.5 }); m.map!.wrapS = m.map!.wrapT = THREE.RepeatWrapping; m.map!.repeat.set(15, 8); return m; })} receiveShadow><planeGeometry args={[60, 32]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 150]} material={tiled("agrass", grass(), 140, 140)} receiveShadow><planeGeometry args={[700, 700]} /></mesh>
      {/* back wall with counters */}
      <Box p={[0, 5, -6.2]} s={[60, 10, 0.4]} m={paint("#d8a878")} />
      <Box p={[0, 7.8, -5.95]} s={[60, 1.2, 0.1]} m={paint("#2a5a9a")} />
      {[-9, -3, 3, 9].map((x, i) => <group key={i} position={[x, 0, -3.2]}>
        <Box p={[0, 0.55, 0]} s={[4.2, 1.1, 1.0]} m={paint("#5a6a80")} />
        <Box p={[0, 1.12, 0]} s={[4.4, 0.08, 1.2]} m={paint("#e8e4da")} />
        <mesh position={[0, 2.6, -2.7]} material={plate(`CHECK-IN ${i + 1}`, "", "#2a5a9a", "#ffffff", 1024, 220)}><planeGeometry args={[3.4, 0.73]} /></mesh>
      </group>)}
      {/* check-in agent at the only open desk + a belt with a suitcase */}
      <Actor kind="operator" p={[-3, 0, -4.1]} s={0.95} ex={fin ? "neutral" : "talk"} t={t} armR={0.9 + Math.sin(t * 6) * 0.3} hold="paper" bounce={fin ? 0.3953 : undefined} tilt={fin ? 0.25 : 0} />
      <Box p={[-1.4, 1.45, -3.2]} s={[0.7, 0.5, 0.3]} m={paint("#8a5a8a")} />
      {/* roof: open frame of beams */}
      
      {[-28, -14, 14, 28].map((x) => [-4, 8, 20].map((z) => <Box key={`${x}|${z}`} p={[x, 4.75, z]} s={[0.5, 9.5, 0.5]} m={paint("#c8c4ba")} />))}
      {/* stanchions + belts */}
      {stan.map((p, i) => <group key={i} position={p}>
        <Cyl p={[0, 0.5, 0]} r1={0.05} h={1.0} m={paint("#b8bcc4", { metal: 0.6 })} seg={8} shadow={false} />
        <Cyl p={[0, 0.02, 0]} r1={0.2} h={0.04} m={paint("#4a4e58")} seg={12} shadow={false} />
        <Box p={[0.9, 0.92, 0]} s={[1.8, 0.07, 0.02]} m={paint("#2a5a9a")} shadow={false} />
      </group>)}
      {/* departure board: double-sided, hanging over the queue */}
      <group position={[0, 7.4, 9]}>
        <Box p={[0, 2.4, 0]} s={[0.08, 2.0, 0.08]} m={paint("#4a4e58")} />
        <Box p={[0, 0, 0]} s={[7.6, 4.0, 0.3]} m={paint("#2a2e38")} />
        {[1, -1].map((sd) => <mesh key={sd} position={[0, 0, sd * 0.16]} rotation={[0, sd > 0 ? 0 : Math.PI, 0]} material={M(`boardM|${fin}`, () => new THREE.MeshStandardMaterial({ map: boardTex(fin), emissive: new THREE.Color("#ffffff"), emissiveMap: boardTex(fin), emissiveIntensity: 1.0, roughness: 0.6 }))}><planeGeometry args={[7.4, 4.6 * 0.8]} /></mesh>)}
        {/* the last row flips over in the finale */}
        {fin && flip < 1 && [1, -1].map((sd) => <mesh key={sd} position={[0, -1.3, sd * 0.2]} rotation={[flip * Math.PI, sd > 0 ? 0 : Math.PI, 0]} material={paint("#2a3040")}><planeGeometry args={[6.8, 0.6]} /></mesh>)}
      </group>
      {/* 30 000 000 / Jahr */}
      {!fin && t > 27.5 && <group position={[0.5, 3.75, 3.6]} scale={sign30} rotation={[0, Math.PI, 0.04]}>
        <mesh material={plate("30 000 000", "PASSAGIERE / JAHR", "#ffd21e")}><planeGeometry args={[2.9, 0.9]} /></mesh>
      </group>}
      <Crowd pts={pts} t={t} anim={anim} />
      {/* Bruno in the queue: awake and worried, then asleep under cobwebs */}
      {!fin && <Actor p={[bx, 0, bz]} ex={exAt(t, [[0, "neutral"], [26.9, "worried"], [28.0, "stunned"]])} t={t} armL={0.3} armR={0.3} />}
      {fin && <>
        <group scale={[1, breathe, 1]} position={[bx, 0, bz]}>
          <Actor p={[0, 0, 0]} ex="neutral" t={t} bounce={0.3953} tilt={0.28} armL={0.08} armR={0.08} roll={0.08} />
        </group>
        <mesh position={[bx - 0.95, 1.3, bz + 0.1]} rotation={[0, 0, Math.PI]} material={webMat()}><planeGeometry args={[1.5, 1.5]} /></mesh>
        <mesh position={[bx + 0.9, 2.6, bz + 0.15]} rotation={[0, 0, -Math.PI / 2]} material={webMat()}><planeGeometry args={[1.3, 1.3]} /></mesh>
        <mesh position={[bx + 0.85, 0.8, bz - 0.2]} rotation={[0, 0, Math.PI / 2]} material={webMat()}><planeGeometry args={[1.0, 1.0]} /></mesh>
        {["Z", "z", "Z"].map((zc, i) => { const ph = (ft * 0.5 + i / 3) % 1; return <mesh key={i} position={[bx - 0.6 - ph * 0.7, 3.0 + ph * 1.3, bz - 0.3]} scale={0.4 + ph * 0.5} material={plate(zc, "", "#ffffff", "#2a5a9a", 256, 256)}><planeGeometry args={[0.7, 0.7]} /></mesh>; })}
        {/* the spider (cute) dangling from the beam */}
        <group position={[bx + 1.1, 2.2 + Math.sin(t * 1.5) * 0.15, bz + 0.3]}>
          <Box p={[0, 3.7, 0]} s={[0.015, 7.4, 0.015]} m={paint("#e8e8f0")} shadow={false} />
          <mesh material={paint("#2a2a34")}><sphereGeometry args={[0.12, 10, 8]} /></mesh>
          {[-1, 1].map((sd) => [0, 1, 2].map((k) => <Box key={`${sd}${k}`} p={[sd * 0.14, -0.02 + k * 0.03, 0]} s={[0.16, 0.02, 0.02]} r={[0, 0, sd * (0.4 - k * 0.3)]} m={paint("#2a2a34")} shadow={false} />))}
          <mesh position={[-0.04, 0.03, 0.11]} material={paint("#ffffff")}><sphereGeometry args={[0.035, 6, 6]} /></mesh>
          <mesh position={[0.04, 0.03, 0.11]} material={paint("#ffffff")}><sphereGeometry args={[0.035, 6, 6]} /></mesh>
        </group>
      </>}
    </SetRoot>
  );
};

/** per-set multiplier on the post depth haze */
export const SET_HAZE: Record<string, number> = { crowd: 0.7, space: 1, island: 0.25, stadium: 1, airport: 0.35 };
export const SET_FOG: Record<string, THREE.Fog | null> = {
  crowd: new THREE.Fog(CROWD_FOG.color, CROWD_FOG.near, CROWD_FOG.far),
  space: null,
  island: new THREE.Fog(ISL_FOG.color, ISL_FOG.near, ISL_FOG.far),
  stadium: null,
  airport: new THREE.Fog(AIR_FOG.color, AIR_FOG.near, AIR_FOG.far),
};
/** where Bruno stands per set (for the camera) */
export const MARKS = { B2, GATE, AIRPORT, STAD_BRUNO_POS: [0, tierY(2), SB + 2.5 * SD] as V3, QUEUE_BRUNO: queuePath[QUEUE_BRUNO] };

export const World: React.FC<{ t: number }> = ({ t }) => (
  <>
    <CrowdSet t={t} />
    <Space t={t} />
    <Island t={t} />
    <Stadium t={t} />
    <Airport t={t} />
  </>
);
