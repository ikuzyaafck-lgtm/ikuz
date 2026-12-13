// WORLD sets for "Was wäre, wenn der Mond verschwindet?" (what-if video, hero: Bruno).
// Sets (400 units apart, see SET_ORDER): space (Earth: title / tides / wobble / finale2),
// beach (evening beach: cold open + finale), night (village street), harbour (low-tide beach),
// reef (underwater), forest (owl at night), climate (Bruno's house, seasons flip).
// Same lighting recipe as the template: hemisphere fill (never black darks) + one shadow key + practicals.
import * as THREE from "three";
import React, { useMemo } from "react";
import { Character } from "../characters/Character";
import { CharacterKind, Expression, Hold } from "../characters/draw";
import { paint, glow, grass, tarmac } from "../materials";
import { setGroups, setOrigin, billboards } from "../shared/registry";
import { SHOTS, clamp, smooth, rand, easeOut, lerp } from "../shared/timeline";
import { Box, Cyl, Boxes, Tree, GradientSky, Stars, LampPost, Beam, tiled, haloMat, smokeMat, V3 } from "./props";

const SetRoot: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => {
  const o = setOrigin(id);
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set(id, g); }}>{children}</group>;
};
const S0 = (id: string) => SHOTS.find((x) => x.id === id)!.from;
const S1 = (id: string) => SHOTS.find((x) => x.id === id)!.to;
const inShot = (id: string, t: number, pad = 0.3) => t >= S0(id) - pad && t < S1(id) + pad;
const exAt = (t: number, list: [number, Expression][]) => { let e = list[0][1]; for (const [k, x] of list) if (t >= k) e = x; return e; };
/** quantised opacity so memoised additive materials stay few */
const q10 = (x: number) => Math.round(clamp(x) * 10) / 10;

const Key: React.FC<{ p: V3; color: string; intensity: number; size?: number; target?: V3; map?: number }> = ({ p, color, intensity, size = 8, target = [0, 0, 0], map = 2048 }) => {
  const light = useMemo(() => { const l = new THREE.DirectionalLight(color, intensity); l.castShadow = true; l.shadow.mapSize.set(map, map); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; l.shadow.radius = 3;
    const c = l.shadow.camera as THREE.OrthographicCamera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 0.5; c.far = 160; return l; }, [size, map]);
  light.intensity = intensity; light.color.set(color);
  return <><primitive object={light} position={p} /><primitive object={light.target} position={target} /></>;
};
/** hemisphere light whose colours / intensity may animate */
const Hemi: React.FC<{ sky: string; ground: string; i: number }> = ({ sky, ground, i }) => {
  const l = useMemo(() => new THREE.HemisphereLight(sky, ground, i), []);
  l.color.set(sky); l.groundColor.set(ground); l.intensity = i;
  return <primitive object={l} />;
};

const cv = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const memoM = new Map<string, any>();
const M = <T,>(k: string, f: () => T): T => { if (!memoM.has(k)) memoM.set(k, f()); return memoM.get(k); };
const sceneSign = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, emissive = 0) => M(`sg|${key}|${emissive}`, () => {
  const map = cv(w, h, draw);
  return new THREE.MeshStandardMaterial({ map, roughness: 0.85, transparent: true, alphaTest: 0.05, emissive: new THREE.Color(emissive ? "#ffffff" : "#000000"), emissiveMap: emissive ? map : null, emissiveIntensity: emissive, side: THREE.DoubleSide });
});
/** yellow comic sign (black rim) with one or two lines of text */
const yellowSign = (key: string, l1: string, l2 = "", bg = "#ffd21e", fg = "#111", w = 512, h = 256, f1 = 120, f2 = 64) => sceneSign(key, w, h, (c) => {
  c.fillStyle = "#000"; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 40); c.fill(); c.fillStyle = bg; c.beginPath(); c.roundRect(16, 16, w - 32, h - 32, 32); c.fill();
  c.fillStyle = fg; c.textAlign = "center"; c.font = `900 ${f1}px Arial Black, Arial`; c.fillText(l1, w / 2, l2 ? h * 0.52 : h * 0.5 + f1 * 0.36);
  if (l2) { c.font = `900 ${f2}px Arial Black, Arial`; c.fillText(l2, w / 2, h * 0.84); }
}, 0.35);
/** invisible depth-of-field focus marker (the pipeline focuses on the nearest billboard + 1 m) */
const Focus: React.FC<{ p: V3 }> = ({ p }) => <group position={p} ref={(o) => { if (o) { o.userData.billboard = true; billboards.add(o); } }} />;
/** a camera-facing group (for overlays that must stay glued to a billboard character) */
const Bill: React.FC<{ p: V3; children: React.ReactNode }> = ({ p, children }) => <group position={p} ref={(o) => { if (o) { o.userData.billboard = true; billboards.add(o); } }}>{children}</group>;

/** a character that can tumble (roll) and fly: wrapper group around the billboard character */
const Actor: React.FC<{ kind: CharacterKind; p: V3; roll?: number; s?: number; ex: Expression; armL?: number; armR?: number; hold?: Hold; t: number; tilt?: number; flip?: boolean; overlay?: React.ReactNode }> = ({ kind, p, roll = 0, s = 1, ex, armL = 0.2, armR = 0.2, hold = "none", t, tilt = 0, flip = false, overlay }) => (
  <group position={p} rotation={[0, 0, roll]}>
    <group position={[0, -1.25 * s, 0]}>
      <Character kind={kind} position={[0, 0, 0]} scale={s} expression={ex} armL={armL} armR={armR} holdR={hold} bounce={t * 1.6} headTilt={tilt} flip={flip} />
      {overlay && <Bill p={[0, 0, 0]}><group scale={s}>{overlay}</group></Bill>}
    </group>
  </group>
);

/** cartoon streak: long thin additive plane */
const Streak: React.FC<{ p: V3; len: number; w?: number; o?: number; r?: number; c?: string }> = ({ p, len, w = 0.05, o = 0.5, r = 0, c = "#ffffff" }) =>
  <mesh position={p} rotation={[0, 0, r]} material={haloMat(c, o)}><planeGeometry args={[len, w * 6]} /></mesh>;
/** pop flash: expanding additive glow + radiating streaks. k = seconds since the pop */
const PopFlash: React.FC<{ p: V3; k: number; size?: number; c?: string }> = ({ p, k, size = 1, c = "#fff6d8" }) => {
  if (k < 0 || k > 0.35) return null;
  const o = q10(1 - k / 0.35);
  return <group position={p} scale={size}>
    <mesh material={haloMat(c, o)} scale={1 + k * 6}><planeGeometry args={[4, 4]} /></mesh>
    {Array.from({ length: 10 }).map((_, i) => { const a = (i / 10) * Math.PI * 2; const r = 1.2 + k * 7; return <Streak key={i} p={[Math.cos(a) * r, Math.sin(a) * r, 0.1]} len={1.6} w={0.1} o={o} r={a} c={c} />; })}
  </group>;
};
/** dashed circle (the empty spot where the Moon used to be) */
const dashRing = (col = "#dfe8ff") => sceneSign(`dashring${col}`, 512, 512, (c) => {
  c.clearRect(0, 0, 512, 512); c.setLineDash([46, 30]); c.lineCap = "round";
  c.lineWidth = 26; c.strokeStyle = "#000"; c.beginPath(); c.arc(256, 256, 220, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 16; c.strokeStyle = col; c.beginPath(); c.arc(256, 256, 220, 0, Math.PI * 2); c.stroke();
}, 0.9);
const redX = () => sceneSign("redX", 512, 512, (c) => {
  c.lineCap = "round";
  for (const [w, col] of [[96, "#000"], [64, "#e0302a"]] as const) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(90, 90); c.lineTo(422, 422); c.moveTo(422, 90); c.lineTo(90, 422); c.stroke(); }
}, 0.6);
const qMark = (col = "#ffd21e") => sceneSign(`qmark${col}`, 256, 256, (c) => {
  c.textAlign = "center"; c.font = "900 220px Arial Black, Arial"; c.lineWidth = 22; c.strokeStyle = "#000"; c.strokeText("?", 128, 206); c.fillStyle = col; c.fillText("?", 128, 206);
}, 0.6);
const starTex = () => sceneSign("dizzystar", 128, 128, (c) => {
  c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 24 : 58; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath();
  c.fillStyle = "#ffd21e"; c.fill(); c.lineWidth = 8; c.strokeStyle = "#000"; c.stroke();
}, 0.8);

// ================================================================= MOON + EARTH bits
const moonTex = () => M("moonTex", () => cv(1024, 512, (c) => {
  c.fillStyle = "#cfcabe"; c.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 26; i++) { const x = rand(i * 5 + 2) * 1024, y = 60 + rand(i * 9 + 1) * 390, r = 14 + rand(i * 3) * 46;
    c.fillStyle = i % 3 ? "#aaa598" : "#b8b3a6"; c.beginPath(); c.ellipse(x, y, r, r * 0.9, 0, 0, 7); c.fill();
    c.strokeStyle = "#8e897c"; c.lineWidth = 5; c.stroke(); }
}));
const MoonBall: React.FC<{ p: V3; r: number; s?: number; spin?: number }> = ({ p, r, s = 1, spin = 0 }) => s <= 0.001 ? null : (
  <group position={p} scale={s}>
    <mesh rotation={[0.2, spin, 0]} material={M("moonMat", () => new THREE.MeshStandardMaterial({ map: moonTex(), roughness: 0.95, emissive: new THREE.Color("#2a2a30"), emissiveIntensity: 0.6 }))}><sphereGeometry args={[r, 48, 32]} /></mesh>
    <mesh position={[0, 0, -r * 0.5]} material={haloMat("#cfd8ff", 0.3)}><planeGeometry args={[r * 4.4, r * 4.4]} /></mesh>
  </group>
);
/** big flat sky Moon (beach): glowing disc with soft maria + halo */
const SkyMoon: React.FC<{ p: V3; r: number; s: number }> = ({ p, r, s }) => s <= 0.001 ? null : (
  <group position={p} scale={s}>
    <mesh material={glow("#ffe596", 3.0)}><circleGeometry args={[r, 48]} /></mesh>
    <mesh position={[r * 0.28, r * 0.22, 0.05]} material={glow("#e6d6aa", 1.7)}><circleGeometry args={[r * 0.24, 20]} /></mesh>
    <mesh position={[-r * 0.32, -r * 0.18, 0.05]} material={glow("#e6d6aa", 1.7)}><circleGeometry args={[r * 0.17, 20]} /></mesh>
    <mesh position={[-r * 0.05, r * 0.42, 0.05]} material={glow("#e6d6aa", 1.7)}><circleGeometry args={[r * 0.11, 16]} /></mesh>
    <mesh position={[0, 0, -1]} material={haloMat("#ffd890", 0.25)}><planeGeometry args={[r * 3.6, r * 3.6]} /></mesh>
  </group>
);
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
/** the dashed orbit circle (title) */
const Orbit = React.memo(({ r }: { r: number }) => {
  const items = useMemo(() => Array.from({ length: 64 }).map((_, i) => { const a = (i / 64) * Math.PI * 2; return { p: [Math.cos(a) * r, Math.sin(a) * r, 0] as V3, s: [0.5, 0.1, 0.1] as V3, r: [0, 0, a + Math.PI / 2] as V3 }; }), [r]);
  return <Boxes items={items} m={glow("#9ab8ff", 1.4)} />;
});
const rulerTex = () => sceneSign("ruler", 128, 1024, (c) => {
  c.fillStyle = "#000"; c.fillRect(0, 0, 128, 1024); c.fillStyle = "#ffd21e"; c.fillRect(8, 8, 112, 1008);
  c.fillStyle = "#111"; for (let i = 0; i < 40; i++) { const y = 20 + i * 25; c.fillRect(8, y, i % 5 === 0 ? 70 : 38, i % 5 === 0 ? 8 : 5); }
}, 0.3);

const MOON_SPOT: V3 = [1.6, 11.6, -0.5];
const Space: React.FC<{ t: number }> = ({ t }) => {
  const title = inShot("title", t), tides = inShot("tides", t), wob = inShot("wobble", t), fin = inShot("finale2", t);
  const gRot = 2.2 + t * 0.35;
  // ---- wobble: the axis starts to wobble harder and harder
  const w = t - S0("wobble");
  const amp = wob ? 0.12 + 0.62 * smooth((w - 0.5) / 1.9) : 0;
  const tiltX = wob ? 0.25 + amp * Math.sin(w * 6.5) : 0.41;
  const tiltZ = wob ? 0.18 + amp * Math.cos(w * 5.1 + 0.6) : 0.18;
  // ---- tides: the Moon pulls the ocean bulge, then pops away
  const tPop = 10.02, k = t - tPop;
  const moonS = !tides ? 0 : k < -0.14 ? 1 : k < 0 ? 1 + 0.2 * smooth((k + 0.14) / 0.14) : Math.max(0, 1.2 - k / 0.07);
  const bulge = !tides ? 0 : k < 0 ? 1.42 + Math.sin(t * 3) * 0.02 : lerp(1.42, 1.07, easeOut(k / 0.5));
  // ---- finale2: the Moon drifts away, Bruno waves goodbye
  const f = t - S0("finale2");
  const fm: V3 = [-1.2 - f * 0.25, 13 + f * 1.35, -1 - f * 0.5];
  const signK = easeOut(clamp((t - 29.85) / 0.35));
  const ghostO = title ? q10(0.5 - (t - S0("title")) * 0.25) : 0;
  return (
    <SetRoot id="space">
      <hemisphereLight args={["#8090e0", "#2a2a5a", 0.6]} />
      <Key p={[-30, 25, 40]} color="#fff2dc" intensity={2.4} size={20} target={[0, 4, 0]} map={1024} />
      <SpaceBack />
      <group rotation={[tiltX, 0, tiltZ]}>
        <mesh rotation={[0, gRot, 0]} material={M("earthMat", () => new THREE.MeshStandardMaterial({ map: earthTex(), roughness: 0.8 }))}><sphereGeometry args={[6, 72, 48]} /></mesh>
        <mesh rotation={[0, gRot * 1.15 + 0.3, 0]} material={M("cloudMat", () => new THREE.MeshStandardMaterial({ map: cloudTex(), transparent: true, depthWrite: false, roughness: 1 }))}><sphereGeometry args={[6.12, 64, 40]} /></mesh>
        {wob && <>
          <Cyl p={[0, 0, 0]} r1={0.14} h={17} m={paint("#c8ccd6", { metal: 0.6, rough: 0.35 })} />
          {[-1, 1].map((sd) => <mesh key={sd} position={[0, sd * 8.6, 0]} material={paint("#e0302a", { rough: 0.5 })}><sphereGeometry args={[0.38, 16, 12]} /></mesh>)}
        </>}
      </group>
      <mesh material={haloMat("#6ab0ff", 0.55)} position={[0, 0, -1]}><planeGeometry args={[19, 19]} /></mesh>
      {/* TITLE: the empty spot where the Moon was */}
      {title && <>
        <group position={[0, 0, -0.5]}><Orbit r={Math.hypot(MOON_SPOT[0], MOON_SPOT[1])} /></group>
        <mesh position={MOON_SPOT} material={dashRing()}><planeGeometry args={[4.6, 4.6]} /></mesh>
        {ghostO > 0 && <mesh position={[MOON_SPOT[0], MOON_SPOT[1], MOON_SPOT[2] - 0.2]} material={M(`ghost${ghostO}`, () => new THREE.MeshBasicMaterial({ color: "#c8d0e8", transparent: true, opacity: ghostO, depthWrite: false }))}><circleGeometry args={[1.8, 40]} /></mesh>}
        <mesh position={[MOON_SPOT[0], MOON_SPOT[1], MOON_SPOT[2] + 0.3]} material={qMark("#dfe8ff")} scale={0.6 + 0.08 * Math.sin(t * 6)}><planeGeometry args={[2.2, 2.2]} /></mesh>
      </>}
      {/* TIDES: ocean bulge pulled toward the Moon */}
      {tides && <>
        <group rotation={[0, 0, -Math.atan2(MOON_SPOT[0], MOON_SPOT[1])]}>
          <mesh scale={[0.97, bulge, 0.97]} material={M("bulgeMat", () => new THREE.MeshStandardMaterial({ color: "#2f86ea", transparent: true, opacity: 0.6, roughness: 0.3, emissive: new THREE.Color("#0a3a7a"), emissiveIntensity: 0.5, depthWrite: false }))}><sphereGeometry args={[6.25, 64, 40]} /></mesh>
          {/* little white wave crests on the bulge tips */}
          {[-1, 1].map((sd) => <mesh key={sd} position={[0, sd * 6.25 * bulge, 0.4]} scale={[1, 0.35, 1]} material={haloMat("#e8f4ff", 0.5)}><planeGeometry args={[4, 4]} /></mesh>)}
        </group>
        <MoonBall p={MOON_SPOT} r={1.8} s={moonS} spin={t * 0.3} />
        {moonS > 0.5 && <mesh position={[MOON_SPOT[0] + 3.2, MOON_SPOT[1] + 1.4, 0.5]} material={yellowSign("frueher", "FRÜHER", "", "#ffd21e", "#111", 512, 160, 96)} rotation={[0, 0, 0.12]}><planeGeometry args={[2.8, 0.88]} /></mesh>}
        <PopFlash p={[MOON_SPOT[0], MOON_SPOT[1], 0.5]} k={k} size={0.9} />
      </>}
      {/* WOBBLE: "Millionen Jahre" sign */}
      {wob && w > 0.3 && <group position={[-0.8, 11.5, 3]} rotation={[0, 0, 0.1 + Math.sin(t * 4) * 0.05]} scale={0.001 + easeOut(clamp((w - 0.35) / 0.3))}>
        <mesh material={yellowSign("mio", "MILLIONEN", "JAHRE", "#ffd21e", "#111", 512, 256, 82, 70)}><planeGeometry args={[7.6, 3.8]} /></mesh>
      </group>}
      {/* FINALE2: the Moon drifts away, ruler + sign, Bruno waving on top of the Earth */}
      {fin && <>
        <MoonBall p={fm} r={1.8} spin={t * 0.2} />
        <mesh position={[2.6, (6.6 + fm[1] - 1.6) / 2, 0.6]} material={rulerTex()} scale={[1, Math.max(0.1, fm[1] - 1.6 - 6.6), 1]}><planeGeometry args={[0.5, 1]} /></mesh>
        <mesh position={[2.6, fm[1] - 1.0, 0.6]} material={paint("#e0302a")}><coneGeometry args={[0.55, 1.0, 16]} /></mesh>
        {signK > 0 && <group position={[3.4, 6.8 + (fm[1] - 6.8) * 0.55, 2]} scale={0.001 + signK} rotation={[0, 0, -0.08]}>
          <mesh material={yellowSign("cm", "3,8 cm", "pro Jahr", "#ffd21e", "#111", 512, 256, 110, 64)}><planeGeometry args={[4.2, 2.1]} /></mesh>
        </group>}
        <Actor kind="bruno" p={[0, 5.95 + 1.25 * 0.9, 0.8]} s={0.9} t={t} ex={exAt(f, [[-9, "grin"], [1.5, "smile"], [3.2, "worried"]])}
          armR={2.5 + Math.sin(t * 11) * 0.4} armL={0.3} tilt={Math.sin(t * 5) * 0.05} />
      </>}
      <Focus p={fin ? [0, 6, 0.8] : [0, 0, 5.2]} />
    </SetRoot>
  );
};

// ================================================================= BEACH (evening): selfie with the Moon -> it blinks out
const TPOP = 0.6;
const BeachStatic = React.memo(() => <>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -80]} material={paint("#d2b07c", { rough: 1 })} receiveShadow><planeGeometry args={[240, 240]} /></mesh>
  {/* wet sand strip that gets revealed when the sea runs away */}
  {/* lifeguard hut (left), lamp posts, rocks, beach umbrella */}
  <group position={[-6.2, 0, -2.5]}>
    {[[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]].map(([x, z], i) => <Box key={i} p={[x, 1.2, z]} s={[0.16, 2.4, 0.16]} m={paint("#8a6a4a")} />)}
    <Box p={[0, 3.0, 0]} s={[2.2, 1.4, 2.0]} m={paint("#c84a3a")} />
    <Box p={[0, 3.0, 1.01]} s={[1.2, 0.6, 0.02]} m={glow("#ffd890", 0.7)} />
    <mesh position={[0, 4.0, 0]} rotation={[0, Math.PI / 4, 0]} material={paint("#f4f1ea")}><coneGeometry args={[1.9, 0.8, 4]} /></mesh>
  </group>
  <LampPost p={[5.6, 0, -1.2]} h={3.4} on={0.8} />
  <LampPost p={[-11, 0, -6]} h={3.4} on={0.8} />
  {[[4.2, -3.6, 0.7], [-3.4, -4.8, 0.5], [7.5, -6, 1.0]].map(([x, z, s], i) => <mesh key={i} position={[x, 0.2 * s, z]} scale={[s, s * 0.6, s * 0.8]} material={paint("#6a6a72")} castShadow><dodecahedronGeometry args={[0.7, 0]} /></mesh>)}
  <Stars n={160} r={140} seed={5} />
</>);
const Beach: React.FC<{ t: number }> = ({ t }) => {
  const cold = t < S1("cold") + 0.6;
  const k = t - TPOP; // seconds since the Moon popped
  const dark = cold ? smooth(clamp((k - 0.02) / 0.22)) : 0;
  const moonS = !cold ? 1 : k < -0.12 ? 1 : k < 0 ? 1 + 0.18 * smooth((k + 0.12) / 0.12) : Math.max(0, 1.18 - k / 0.06);
  const zEdge = cold ? -1.6 - 20 * Math.pow(clamp((k - 0.15) / 1.3), 1.3) : -2.0; // the waterline runs away
  const react = cold && k > 0.25; // people react
  const rk = Math.max(0, k - 0.25);
  const fz = t - S0("finale");
  const wave = Math.sin(t * 1.6) * 0.15;
  const darkDome = M("darkdome", () => new THREE.MeshBasicMaterial({ map: cv(4, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#050a26"); g.addColorStop(0.38, "#0e1844"); g.addColorStop(0.5, "#243060"); g.addColorStop(1, "#243060"); c.fillStyle = g; c.fillRect(0, 0, 4, 256); }), side: THREE.BackSide, fog: false, transparent: true, opacity: 0, depthWrite: false }));
  darkDome.opacity = dark;
  // extras: stroll calmly; after the pop they scream and run (vx, vz = running velocity)
  const people: { kind: CharacterKind; x: number; z: number; s: number; vx: number; vz: number; run: boolean }[] = [
    { kind: "walker1", x: -1.7, z: -0.6, s: 0.95, vx: -1.6, vz: 0.6, run: true },
    { kind: "walker2", x: 2.5, z: -2.2, s: 0.92, vx: 1.5, vz: 0.4, run: true },
    { kind: "walker3", x: -0.3, z: -3.6, s: 0.92, vx: 0, vz: 0, run: false },
    { kind: "walker1", x: 1.4, z: -6.2, s: 0.9, vx: 0.4, vz: 2.2, run: true },
    { kind: "walker2", x: -2.6, z: -7.4, s: 0.9, vx: 0, vz: 0, run: false },
    { kind: "walker3", x: 3.6, z: -9.0, s: 0.9, vx: -0.6, vz: 2.0, run: true },
  ];
  const fish = [[-1.0, -6.5], [2.2, -9.5], [-2.8, -11.5], [0.6, -13.0]];
  return (
    <SetRoot id="beach">
      <Hemi sky={dark ? "#4a5ca8" : "#9aa8e0"} ground={dark ? "#202840" : "#6a5a52"} i={lerp(0.95, 0.72, dark)} />
      <Key p={[-10, 22, -60]} color="#d8e2ff" intensity={lerp(1.3, 0.22, dark)} size={16} target={[0, 0, -4]} />
      <Key p={[8, 9, 14]} color={dark ? "#8aa0e0" : "#ffc890"} intensity={lerp(0.5, 0.45, dark)} size={12} target={[0, 1, -3]} map={1024} />
      <GradientSky top="#0e1a48" mid="#2a3a86" horizon="#d0789a" />
      {dark > 0.01 && <mesh material={darkDome} renderOrder={-1}><sphereGeometry args={[145, 24, 16]} /></mesh>}
      <BeachStatic />
      <SkyMoon p={[-9, 27, -92]} r={8.5} s={moonS} />
      <PopFlash p={[-9, 27, -90]} k={cold ? k : -1} size={2.2} />
      {/* shiny wet sand revealed by the retreating sea */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -14]} material={M("wetsand", () => new THREE.MeshStandardMaterial({ color: "#3e3c50", roughness: 0.55, metalness: 0.05, emissive: new THREE.Color("#141a30"), emissiveIntensity: 0.5 }))} receiveShadow><planeGeometry args={[240, 25]} /></mesh>
      {cold && [[-2.2, -5, 1.4], [1.8, -8, 1.1], [-0.4, -11, 1.8], [3.0, -13, 1.2]].map(([x, z, s], i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.025, z]} scale={[s * 1.6, s * 0.6, 1]} material={M("puddle2", () => new THREE.MeshStandardMaterial({ color: "#5a7ab8", roughness: 0.1, metalness: 0.5, emissive: new THREE.Color("#2a3a6a"), emissiveIntensity: 0.6 }))}><circleGeometry args={[1, 20]} /></mesh>)}
      {cold && [[-3.2, -9, 0.7], [2.8, -5.5, 0.5], [0.8, -15, 0.9]].map(([x, z, s], i) => <mesh key={`w${i}`} position={[x, 0.08, z]} scale={[s * 1.4, s * 0.3, s]} material={paint("#2e5a3a")}><sphereGeometry args={[0.6, 10, 6]} /></mesh>)}
      {/* the sea: its near edge slides out */}
      <group position={[0, 0.06, (zEdge - 200) / 2]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[1, 200 + zEdge, 1]} material={M("seaMat", () => new THREE.MeshStandardMaterial({ color: "#2a5aa0", roughness: 0.85, metalness: 0.0, emissive: new THREE.Color("#0c2450"), emissiveIntensity: 0.7 }))} receiveShadow><planeGeometry args={[260, 1]} /></mesh>
      </group>
      {Array.from({ length: 3 }).map((_, i) => <mesh key={i} position={[0, 0.09, zEdge - 0.15 - i * 0.7 + Math.sin(t * 3 + i) * 0.12]} rotation={[-Math.PI / 2, 0, 0]} material={paint("#eef4fa", { rough: 1 })}><planeGeometry args={[260, 0.32 - i * 0.08]} /></mesh>)}
      {moonS > 0.01 && <group position={[-4.5, 0.12, -48]} rotation={[-Math.PI / 2, 0, Math.atan2(9, 88)]}>
        <mesh material={haloMat("#ffe08a", 0.35)}><planeGeometry args={[3.5, 90]} /></mesh>
        {Array.from({ length: 34 }).map((_, i) => <mesh key={i} position={[(rand(i) - 0.5) * 3.2 * (0.3 + rand(i * 3)), -42 + i * 2.6, 0.02]} material={glow("#fff0b0", 2.0)}><planeGeometry args={[0.8 + rand(i * 5) * 1.2, 0.14]} /></mesh>)}
      </group>}
      {/* stranded fish flopping on the wet sand + a little boat left lying */}
      {cold && fish.map(([x, z], i) => zEdge < z - 0.5 && <group key={`f${i}`} position={[x, 0.15 + Math.abs(Math.sin(t * 13 + i * 2)) * 0.35, z]} rotation={[Math.sin(t * 17 + i) * 0.6, 0, Math.sin(t * 11 + i) * 0.5]} scale={1.6}>
        <mesh scale={[0.34, 0.2, 0.1]} material={paint(["#c8a04a", "#8aa0c0"][i % 2], { rough: 0.5 })}><sphereGeometry args={[1, 14, 10]} /></mesh>
        <mesh position={[-0.38, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.3]} material={paint(["#c8a04a", "#8aa0c0"][i % 2], { rough: 0.5 })}><coneGeometry args={[0.16, 0.22, 3]} /></mesh>
      </group>)}
      {cold && <group position={[-3.8, 0.25, -12]} rotation={[0.05, 0.6, zEdge < -12 ? 0.35 : 0]}>
        <mesh scale={[1.8, 0.6, 0.7]} rotation={[Math.PI, 0, 0]} material={paint("#b85a3a")} castShadow><sphereGeometry args={[1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <Box p={[0, 0.02, 0]} s={[3.2, 0.06, 1.1]} m={paint("#e0d8c4")} />
      </group>}
      {/* extras: calm strollers, then scream and run */}
      {cold && people.map((p, i) => {
        const x = p.x + (react ? p.vx * rk : 0.2 * Math.sin(i) * t), z = p.z + (react ? p.vz * rk : 0);
        const hop = react ? Math.abs(Math.sin(t * (p.run ? 16 : 12) + i)) * (p.run ? 0.22 : 0.1) : Math.abs(Math.sin(t * 7 + i)) * 0.04;
        return <Actor key={i} kind={p.kind} p={[x + (react && !p.run ? Math.sin(t * 40 + i) * 0.04 : 0), 1.25 * p.s + hop, z]} s={p.s} t={t + i}
          ex={react ? (i % 2 ? "shocked" : "scared") : i === 0 ? "talk" : i === 2 ? "smile" : "neutral"} flip={react ? p.vx > 0 : i % 2 === 1}
          roll={react && p.run ? -Math.sign(p.vx || 0.001) * 0.18 : 0}
          armL={react ? 2.7 + Math.sin(t * 20 + i) * 0.3 : 0.15 + Math.sin(t * 5 + i) * 0.12} armR={react ? 2.6 + Math.cos(t * 19 + i) * 0.3 : 0.15 - Math.sin(t * 5 + i) * 0.12} />;
      })}
      {/* BRUNO: selfie with the Moon (cold), suspicious look-up (finale) */}
      {cold ? <Actor kind="bruno" p={[1.1, 1.25 + (react ? Math.abs(Math.sin(t * 16)) * 0.1 : 0), 2.4]} t={t} hold="phone"
        ex={exAt(k, [[-9, "grin"], [0.0, "surprised"], [0.25, "shocked"]])}
        armR={k < 0.25 ? 2.35 : 2.55 + Math.sin(t * 17) * 0.2} armL={k < 0.25 ? 0.25 : 2.5 + Math.sin(t * 18) * 0.2} tilt={k < 0 ? -0.12 : 0.05 * Math.sin(t * 30)} />
        : <Actor kind="bruno" p={[0.6, 1.25, 1.2]} t={t} ex={exAt(fz, [[-9, "smug"], [1.85, "shocked"]])}
          armR={fz < 1.85 ? 0.25 : 2.6} armL={fz < 1.85 ? 0.3 : 2.4} tilt={fz < 1.85 ? 0.12 : -0.04 + wave * 0.1} />}
      <Focus p={cold ? [1.1, 0, 2.4] : [0.6, 0, 1.2]} />
    </SetRoot>
  );
};

// ================================================================= NIGHT: dark village street, Bruno trips over a bin
const VillageHouse: React.FC<{ p: V3; w?: number; h?: number; wall: string; roof: string; lit?: number[] }> = ({ p, w = 3.4, h = 3.2, wall, roof, lit = [] }) => (
  <group position={p}>
    <Box p={[0, h / 2, 0]} s={[w, h, 2.6]} m={paint(wall)} />
    <mesh position={[0, h + 0.75, 0]} rotation={[0, Math.PI / 4, 0]} scale={[w / 3.4 * 1.0, 1, 1]} material={paint(roof)} castShadow><coneGeometry args={[2.6, 1.5, 4]} /></mesh>
    <Box p={[-w * 0.28, 0.7, 1.31]} s={[0.7, 1.4, 0.05]} m={paint("#3a2a24")} />
    {[[w * 0.18, 1.5], [w * 0.18, 2.6], [-w * 0.28, 2.6]].map(([x, y], i) => <group key={i}>
      <Box p={[x, y, 1.31]} s={[0.8, 0.7, 0.05]} m={lit.includes(i) ? glow("#ffc870", 1.6) : paint("#1a2232")} shadow={false} />
      {lit.includes(i) && <mesh position={[x, y, 1.6]} material={haloMat("#ffb050", 0.35)}><planeGeometry args={[2.2, 2.0]} /></mesh>}
    </group>)}
  </group>
);
const NightStatic = React.memo(() => <>
  <GradientSky top="#03061a" mid="#0a1230" horizon="#18203e" />
  <Stars n={200} r={140} seed={9} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]} material={tiled("ngrass", grass(), 20, 10)} receiveShadow><planeGeometry args={[120, 60]} /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.4]} material={tiled("ntar", tarmac(), 20, 1)} receiveShadow><planeGeometry args={[120, 3.6]} /></mesh>
  <Box p={[0, 0.08, -1.9]} s={[120, 0.16, 1.0]} m={paint("#6a6a72")} />
  {[-12, -7.6, -3.4, 1.0, 5.4, 9.8].map((x, i) => <VillageHouse key={i} p={[x, 0, -5]} w={3.6 + rand(i) * 0.8} h={2.8 + rand(i * 3) * 1.0}
    wall={["#b8a888", "#a8b0b8", "#c0a890", "#a0a890", "#b8a8a0", "#a8a898"][i]} roof={["#7a3a32", "#3a4a6a", "#6a3a2a", "#4a5a3a", "#7a3a32", "#3a4a6a"][i]} lit={i === 1 ? [1] : i === 4 ? [0] : []} />)}
  {Array.from({ length: 22 }).map((_, i) => <Box key={i} p={[-14 + i * 1.3, 0.5, -2.5]} s={[0.1, 1.0, 0.1]} m={paint("#6a5a48")} />)}
  <Box p={[0, 0.85, -2.5]} s={[30, 0.08, 0.06]} m={paint("#6a5a48")} />
  <LampPost p={[-5.2, 0, -2.0]} h={3.6} on={0} />
  {[[-14, -9], [12, -9], [3, -11]].map(([x, z], i) => <Tree key={i} p={[x, 0, z]} s={1.8} c="#1e3a34" />)}
</>);
const Cat: React.FC<{ p: V3; r?: number }> = ({ p, r = 0 }) => (
  <group position={p} rotation={[0, 0, r]}>
    <mesh scale={[0.42, 0.24, 0.22]} material={paint("#4a4650")} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>
    <mesh position={[0.4, 0.2, 0]} material={paint("#4a4650")}><sphereGeometry args={[0.2, 14, 10]} /></mesh>
    {[-1, 1].map((sd) => <mesh key={sd} position={[0.4 + sd * 0.1, 0.4, 0]} material={paint("#4a4650")}><coneGeometry args={[0.07, 0.16, 6]} /></mesh>)}
    {[-1, 1].map((sd) => <mesh key={sd} position={[0.5 + sd * 0.07, 0.24, 0.17]} material={glow("#d8ff6a", 2.2)}><sphereGeometry args={[0.045, 8, 6]} /></mesh>)}
    <mesh position={[-0.5, 0.25, 0]} rotation={[0, 0, 0.9]} material={paint("#4a4650")}><cylinderGeometry args={[0.04, 0.05, 0.6, 6]} /></mesh>
  </group>
);
const Night: React.FC<{ t: number }> = ({ t }) => {
  const n = t - S0("night");
  const tTrip = 5.95, k = t - tTrip;
  const binX = -0.15;
  const walkX = -3.9 + 1.4 * Math.min(n, tTrip - S0("night"));
  // fall: rolls forward onto his face, slides a bit
  const fall = smooth(clamp(k / 0.32));
  const bx = k < 0 ? walkX : walkX + 0.9 * easeOut(clamp(k / 0.45));
  const by = k < 0 ? 1.25 + Math.abs(Math.sin(n * 7)) * 0.07 : lerp(1.25, 0.42, fall) + (k > 0.32 && k < 0.5 ? Math.sin((k - 0.32) / 0.18 * Math.PI) * 0.12 : 0);
  const roll = k < 0 ? 0 : -1.45 * fall;
  const binRot = k < 0 ? 0 : -1.35 * easeOut(clamp(k / 0.3));
  const lidK = Math.max(0, k);
  const catK = clamp((k - 0.08) / 0.7);
  const catP: V3 = k < 0.08 ? [binX, 0.4, -0.25] : [binX + 2.6 * catK, 0.4 + 2.2 * Math.sin(catK * Math.PI) + 0.6 * catK, -0.25 - 1.8 * catK];
  const xK = easeOut(clamp((t - 6.65) / 0.25));
  return (
    <SetRoot id="night">
      <hemisphereLight args={["#4a5a98", "#1a1e2c", 0.85]} />
      <Key p={[-6, 12, 8]} color="#8090d0" intensity={0.55} size={10} target={[0, 0, -1]} />
      <pointLight position={[-7.6 + 0.6, 2.6, -2.8]} color="#ffb060" intensity={6} distance={7} decay={1.6} />
      <pointLight position={[5.4 - 0.6, 1.5, -2.8]} color="#ffb060" intensity={6} distance={7} decay={1.6} />
      <NightStatic />
      {/* the empty sky: dashed circle where the full Moon would be, "never again" X */}
      <group position={[2.0, 19, -40]}>
        <mesh material={dashRing("#aab8e8")}><planeGeometry args={[7, 7]} /></mesh>
        {xK > 0 && <mesh position={[0, 0, 0.2]} scale={0.001 + xK * (1 + 0.2 * Math.sin(clamp((t - 6.65) / 0.25) * Math.PI))} material={redX()}><planeGeometry args={[6, 6]} /></mesh>}
      </group>
      {/* bin + lid + rubbish, the cat jumps out */}
      <group position={[binX + 0.35, 0, -0.25]} rotation={[0, 0, binRot]}>
        <Cyl p={[-0.35, 0.48, 0]} r1={0.34} r2={0.3} h={0.96} m={paint("#4a6a5a", { metal: 0.3, rough: 0.5 })} />
        {[0.2, 0.75].map((y) => <Cyl key={y} p={[-0.35, y, 0]} r1={0.35} h={0.05} m={paint("#2a3a32")} shadow={false} />)}
      </group>
      <group position={k < 0 ? [binX, 1.0, -0.25] : [binX + 1.2 * lidK, 1.0 + 3.2 * lidK - 6 * lidK * lidK, -0.25 + 0.4 * lidK]} rotation={[lidK * 9, 0, lidK * 12]}>
        {(k < 0 || 1.0 + 3.2 * lidK - 6 * lidK * lidK > 0.05) && <Cyl p={[0, 0, 0]} r1={0.38} h={0.06} m={paint("#3a5a4a", { metal: 0.3 })} />}
      </group>
      {k > 0 && Array.from({ length: 6 }).map((_, i) => { const d = Math.min(k, 0.5); return <mesh key={i} position={[binX + 0.2 + d * (1 + rand(i) * 2.5), Math.max(0.06, 0.4 + d * (2 + rand(i * 3) * 2) - 9 * d * d), -0.2 + (rand(i * 5) - 0.5) * 1.2]} rotation={[d * 8, d * 6 * rand(i), d * 10]} material={paint(["#c8c0a8", "#e8d84a", "#a87a4a"][i % 3])}><boxGeometry args={[0.18, 0.05, 0.14]} /></mesh>; })}
      {k > 0.05 && <Cat p={catP} r={catK < 1 ? -catK * 0.6 + 0.3 : 0} />}
      <Actor kind="bruno" p={[bx, by, 0.5]} roll={roll} t={t}
        ex={k < -0.25 ? exAt(n, [[-9, "neutral"], [0.6, "worried"]]) : k < 0.5 ? "shocked" : "stunned"}
        armL={k < 0 ? 0.25 + Math.sin(n * 7) * 0.2 : 2.6} armR={k < 0 ? 0.25 - Math.sin(n * 7) * 0.2 : 2.4} tilt={k < 0 ? Math.sin(n * 3.5) * 0.04 : 0} />
      {k > 0.3 && k < 1.6 && [0, 1, 2].map((i) => { const a = t * 5 + i * 2.1; return <mesh key={i} position={[bx + 0.9 + Math.cos(a) * 0.5, 0.95 + Math.sin(a) * 0.12, 0.6 + Math.sin(a) * 0.3]} material={starTex()}><planeGeometry args={[0.3, 0.3]} /></mesh>; })}
      <Focus p={[bx, 0, 0.5]} />
    </SetRoot>
  );
};

// ================================================================= HARBOUR (day, low tide): tiny wave, -50 %
const gaugeTex = () => sceneSign("tidegauge", 192, 1024, (c) => {
  c.fillStyle = "#000"; c.fillRect(0, 0, 192, 1024); c.fillStyle = "#f4f1ea"; c.fillRect(8, 8, 176, 1008);
  c.fillStyle = "#111"; for (let i = 0; i < 24; i++) c.fillRect(8, 60 + i * 40, i % 2 ? 60 : 100, 10);
  c.fillStyle = "#e0302a"; c.fillRect(8, 120, 176, 26); c.font = "900 46px Arial Black, Arial"; c.textAlign = "center"; c.fillText("FLUT", 96, 104);
  c.fillStyle = "#2a6ad0"; c.fillRect(8, 880, 176, 26); c.fillText("JETZT", 96, 960);
}, 0.25);
const minus50 = () => sceneSign("minus50", 512, 512, (c) => {
  c.fillStyle = "#000"; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill(); c.fillStyle = "#e0302a"; c.beginPath(); c.arc(256, 256, 232, 0, 7); c.fill();
  c.fillStyle = "#fff"; c.font = "900 160px Arial Black, Arial"; c.textAlign = "center"; c.fillText("−50%", 256, 310);
}, 0.45);
const HarbourStatic = React.memo(() => <>
  <GradientSky top="#1f5ac8" mid="#4a90e0" horizon="#bfe0f0" />
  <mesh position={[-30, 40, -120]} material={haloMat("#fff2c0", 0.6)}><planeGeometry args={[50, 50]} /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -60]} material={paint("#e2c48c", { rough: 1 })} receiveShadow><planeGeometry args={[240, 160]} /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -6]} material={paint("#a88a62", { rough: 0.6 })} receiveShadow><planeGeometry args={[240, 10]} /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -86]} material={M("harbourSea", () => new THREE.MeshStandardMaterial({ color: "#2f7ac0", roughness: 0.3, metalness: 0.15, emissive: new THREE.Color("#0a2a4a"), emissiveIntensity: 0.4 }))}><planeGeometry args={[240, 160]} /></mesh>
  {/* pier: deck on pilings with a dark high-water band */}
  <Box p={[-4.5, 2.6, -14]} s={[2.6, 0.2, 32]} m={paint("#9a7048")} />
  {Array.from({ length: 11 }).map((_, i) => [-5.6, -3.4].map((x) => <group key={`${i}${x}`} position={[x, 0, 1 - i * 3]}>
    <Cyl p={[0, 1.3, 0]} r1={0.18} h={2.6} m={paint("#7a5a3a")} />
    <Cyl p={[0, 1.05, 0]} r1={0.2} h={2.1} m={paint("#3e5a3a")} shadow={false} />
  </group>))}
  <Box p={[-3.4, 3.2, -14]} s={[0.08, 1.0, 32]} m={paint("#f4f1ea")} />
  {/* tide gauge on the first piling */}
  <Cyl p={[-0.75, 1.6, -0.75]} r1={0.12} h={3.2} m={paint("#7a5a3a")} />
  <Cyl p={[-0.75, 1.0, -0.75]} r1={0.135} h={2.0} m={paint("#3e5a3a")} shadow={false} />
  <mesh position={[-0.75, 1.75, -0.6]} material={gaugeTex()}><planeGeometry args={[0.55, 2.6]} /></mesh>
  {/* stranded boat on the mud + a boat far out */}
  <group position={[4.6, 0.25, -5]} rotation={[0.1, -0.5, 0.32]}>
    <mesh scale={[2.0, 0.7, 0.8]} rotation={[Math.PI, 0, 0]} material={paint("#c8644a")} castShadow><sphereGeometry args={[1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <Box p={[0, 0.02, 0]} s={[3.6, 0.06, 1.3]} m={paint("#e8e0cc")} />
    <Box p={[0.2, 0.2, 0]} s={[0.3, 0.3, 1.2]} m={paint("#8a6a4a")} />
  </group>
  <group position={[9, 0.3, -40]}><mesh scale={[2.4, 0.8, 0.9]} rotation={[Math.PI, 0, 0]} material={paint("#f4f1ea")}><sphereGeometry args={[1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <Cyl p={[0, 2, 0]} r1={0.06} h={4} m={paint("#ddd")} /><mesh position={[0.9, 2.2, 0]} material={paint("#e8e4d8")}><coneGeometry args={[1.0, 3, 3]} /></mesh></group>
  {[[6.5, 2.4], [-8, -1]].map(([x, z], i) => <mesh key={i} position={[x, 0.2, z]} scale={[1, 0.5, 0.8]} material={paint("#6a6a70")}><dodecahedronGeometry args={[0.6, 0]} /></mesh>)}
</>);
const Harbour: React.FC<{ t: number }> = ({ t }) => {
  const h = t - S0("beach2");
  const tArrive = 12.35;
  const wk = clamp((t - 11.5) / (tArrive - 11.5));
  const waveZ = lerp(-10.5, 0.9, smooth(wk));
  const waveS = t < tArrive ? 1 : Math.max(0, 1 - (t - tArrive) / 0.4);
  const tSad = 12.45;
  const boardFall = easeOut(clamp((t - 13.05) / 0.35));
  const signK = clamp((t - 13.55) / 0.3);
  const sk = signK <= 0 ? 0 : signK < 1 ? easeOut(signK) * (1 + 0.25 * Math.sin(signK * Math.PI)) : 1;
  const bx = 0.6, bz = 1.2;
  return (
    <SetRoot id="harbour">
      <hemisphereLight args={["#d4e4ff", "#9a8a6a", 1.0]} />
      <Key p={[-14, 18, 10]} color="#fff0d8" intensity={2.3} size={14} target={[0, 0, -3]} />
      <HarbourStatic />
      {/* the tiny wave: a little foam lip rolling over the wet sand */}
      {waveS > 0 && <group position={[0, 0.04, waveZ]} scale={[1, waveS, 1]}>
        <mesh rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.5]} material={M("tinywave", () => new THREE.MeshStandardMaterial({ color: "#3a8ad0", roughness: 0.3, emissive: new THREE.Color("#0a2a4a"), emissiveIntensity: 0.4 }))}><cylinderGeometry args={[0.14, 0.14, 40, 10, 1, false, 0, Math.PI]} /></mesh>
        <mesh position={[0, 0.1, 0.05]} material={paint("#f4f8ff", { rough: 1 })}><boxGeometry args={[40, 0.06, 0.16]} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -4.5]} material={M("tinywaveflat", () => new THREE.MeshStandardMaterial({ color: "#4a90d0", roughness: 0.25, transparent: true, opacity: 0.7, depthWrite: false }))}><planeGeometry args={[40, 9]} /></mesh>
      </group>}
      {/* surfboard next to Bruno: falls over when the wave is a joke */}
      <group position={[bx + 0.95, 0, bz - 0.1]} rotation={[0, 0, -1.45 * boardFall]}>
        <mesh position={[0, 1.3, 0]} scale={[0.36, 1.3, 0.06]} material={paint("#2ab8c0", { rough: 0.5 })} castShadow><sphereGeometry args={[1, 24, 16]} /></mesh>
        <mesh position={[0, 1.3, 0.065]} material={paint("#e0302a")}><boxGeometry args={[0.1, 2.3, 0.01]} /></mesh>
      </group>
      {sk > 0 && <group position={[-0.5, 0, -2.4]}>
        <Cyl p={[0, 1.9, 0]} r1={0.06} h={3.8} m={paint("#8a6a4a")} />
        <mesh position={[0, 4.0, 0.1]} scale={sk} rotation={[0, 0, Math.sin(t * 5) * 0.06]} material={minus50()}><planeGeometry args={[1.7, 1.7]} /></mesh>
      </group>}
      <Actor kind="bruno" p={[bx, 1.25 + (t < 12.0 ? Math.abs(Math.sin(t * 8)) * 0.1 : 0), bz]} t={t}
        ex={t < 11.55 ? "grin" : t < tSad ? "surprised" : t < 13.1 ? "stunned" : "worried"}
        armR={t < 13.05 ? 0.55 : 0.2} armL={t < 11.55 ? 2.4 + Math.sin(t * 9) * 0.3 : t < tSad ? 1.0 : 0.15} tilt={t > tSad ? 0.15 : 0} />
      <Focus p={[bx, 0, bz]} />
    </SetRoot>
  );
};

// ================================================================= REEF: corals spawn at the wrong time, fish confused
const CORALS: { p: V3; type: number; c: string; s: number; puff: string }[] = [
  { p: [-3.2, 0, -1.5], type: 0, c: "#e86a8a", s: 1.2, puff: "#ff6aa8" },
  { p: [2.8, 0, -1.2], type: 1, c: "#e8a83a", s: 1.1, puff: "#fff0c0" },
  { p: [-1.2, 0, -3.8], type: 2, c: "#9a5ad0", s: 1.3, puff: "#c07aff" },
  { p: [1.0, 0, -4.4], type: 0, c: "#f07a4a", s: 1.4, puff: "#ff9a4a" },
  { p: [4.6, 0, -4.8], type: 3, c: "#e8d04a", s: 1.2, puff: "#fff06a" },
  { p: [-4.8, 0, -5.2], type: 3, c: "#e85a6a", s: 1.3, puff: "#ff5a7a" },
  { p: [0.2, 0, -0.8], type: 1, c: "#c86ad8", s: 0.8, puff: "#e08aff" },
  { p: [-2.4, 0, 0.6], type: 2, c: "#3ab8a8", s: 0.8, puff: "#5affd8" },
  { p: [3.4, 0, 0.8], type: 0, c: "#f08a6a", s: 0.8, puff: "#ffa07a" },
];
const Coral: React.FC<{ type: number; c: string; s: number }> = ({ type, c, s }) => {
  const m = paint(c, { rough: 0.7 });
  return <group scale={s}>
    {type === 0 && [[-0.3, 0.5], [0, 0], [0.35, -0.4], [0.1, 0.8], [-0.1, -0.7]].map(([a, b], i) => <mesh key={i} position={[Math.sin(a) * 0.4, 0.7, Math.sin(b) * 0.2]} rotation={[b * 0.5, 0, a]} material={m} castShadow><cylinderGeometry args={[0.07, 0.11, 1.4, 8]} /></mesh>)}
    {type === 0 && [[-0.3, 0.5], [0, 0], [0.35, -0.4], [0.1, 0.8], [-0.1, -0.7]].map(([a, b], i) => <mesh key={`t${i}`} position={[Math.sin(a) * 0.4 - Math.sin(a) * 0.68, 1.38, Math.sin(b) * 0.2 + Math.sin(b * 0.5) * 0.68]} material={m}><sphereGeometry args={[0.1, 8, 6]} /></mesh>)}
    {type === 1 && <mesh position={[0, 0.1, 0]} scale={[1, 0.7, 1]} material={m} castShadow><sphereGeometry args={[0.7, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>}
    {type === 2 && <mesh position={[0, 0.9, 0]} material={M(`fan${c}`, () => { const x = paint(c, { rough: 0.7 }).clone(); x.side = THREE.DoubleSide; return x; })}><circleGeometry args={[0.9, 20, 0, Math.PI]} /></mesh>}
    {type === 2 && <Cyl p={[0, 0.45, 0]} r1={0.05} h={0.9} m={m} />}
    {type === 3 && [0, 1, 2, 3, 4].map((i) => <Cyl key={i} p={[Math.cos(i * 1.3) * 0.25, 0.3 + (i % 3) * 0.12, Math.sin(i * 1.3) * 0.25]} r1={0.13} r2={0.16} h={0.6 + (i % 3) * 0.24} m={m} />)}
  </group>;
};
const Fish: React.FC<{ p: V3; dir: number; c: string; roll?: number }> = ({ p, dir, c, roll = 0 }) => (
  <group position={p} rotation={[roll, dir > 0 ? 0 : Math.PI, 0]}>
    <mesh scale={[0.34, 0.2, 0.1]} material={paint(c, { rough: 0.5 })}><sphereGeometry args={[1, 14, 10]} /></mesh>
    <mesh position={[-0.38, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.3]} material={paint(c, { rough: 0.5 })}><coneGeometry args={[0.16, 0.22, 3]} /></mesh>
    {[-1, 1].map((sd) => <mesh key={sd} position={[0.2, 0.05, sd * 0.08]} material={paint("#111")}><sphereGeometry args={[0.035, 8, 6]} /></mesh>)}
  </group>
);
const snorkelMat = () => sceneSign("snorkel", 512, 512, (c) => {
  c.clearRect(0, 0, 512, 512);
  // strap
  c.fillStyle = "#111"; c.fillRect(70, 286, 380, 26);
  // snorkel tube on his right side (screen right) up past the head, orange tip
  c.lineCap = "round"; c.lineWidth = 34; c.strokeStyle = "#000"; c.beginPath(); c.moveTo(330, 420); c.quadraticCurveTo(440, 420, 440, 300); c.lineTo(440, 40); c.stroke();
  c.lineWidth = 20; c.strokeStyle = "#2a8ad0"; c.beginPath(); c.moveTo(330, 420); c.quadraticCurveTo(440, 420, 440, 300); c.lineTo(440, 40); c.stroke();
  c.fillStyle = "#000"; c.beginPath(); c.roundRect(418, 18, 46, 60, 10); c.fill(); c.fillStyle = "#ff8a1e"; c.beginPath(); c.roundRect(424, 24, 34, 48, 8); c.fill();
  // mask frame + lens
  c.fillStyle = "#000"; c.beginPath(); c.roundRect(128, 240, 256, 130, 50); c.fill();
  c.fillStyle = "#2a8ad0"; c.beginPath(); c.roundRect(138, 250, 236, 110, 42); c.fill();
  c.clearRect(156, 264, 200, 82); c.fillStyle = "rgba(170,225,255,0.32)"; c.beginPath(); c.roundRect(156, 264, 200, 82, 30); c.fill();
  c.fillStyle = "rgba(255,255,255,0.7)"; c.beginPath(); c.ellipse(180, 282, 16, 7, -0.5, 0, 7); c.fill();
}, 0.1);
const Reef: React.FC<{ t: number }> = ({ t }) => {
  const r = t - S0("reef");
  const rays = useMemo(() => Array.from({ length: 5 }).map((_, i) => ({ x: -6 + i * 3 + rand(i) * 1.5, z: -6 + rand(i * 3) * 4, a: -0.25 + rand(i * 5) * 0.2 })), []);
  return (
    <SetRoot id="reef">
      <hemisphereLight args={["#80d0f8", "#1a4a6a", 0.85]} />
      <Key p={[3, 16, 4]} color="#d0f4ff" intensity={1.25} size={10} target={[0, 0, -2]} />
      <mesh material={M("reefbg", () => new THREE.MeshBasicMaterial({ color: "#1a6a9a", side: THREE.BackSide, fog: false }))}><sphereGeometry args={[140, 16, 12]} /></mesh>
      <mesh position={[0, 24, -30]} material={haloMat("#8fdcff", 0.2)}><planeGeometry args={[80, 30]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]} material={paint("#c2a872", { rough: 1 })} receiveShadow><planeGeometry args={[120, 80]} /></mesh>
      {[[-6, -2, 1.4], [6.5, -3, 1.6], [-1, -8, 2.2], [5, -9, 1.8]].map(([x, z, s], i) => <mesh key={i} position={[x, 0.3 * s, z]} scale={[s, s * 0.7, s]} material={paint("#7a7a7a")} castShadow><dodecahedronGeometry args={[0.8, 0]} /></mesh>)}
      {rays.map((ry, i) => <Beam key={i} p={[ry.x, 14, ry.z]} r={[0, 0, Math.PI + ry.a]} len={16} radius={1.4} color="#cff6ff" opacity={0.025} />)}
      {/* kelp */}
      {Array.from({ length: 8 }).map((_, i) => <mesh key={i} position={[-6 + i * 1.7 + rand(i) * 0.6, 1.4, -6.5 - rand(i * 3) * 2]} rotation={[0, 0, Math.sin(t * 1.4 + i) * 0.12]} material={M("kelp", () => { const x = paint("#3a8a4a", { rough: 0.8 }).clone(); x.side = THREE.DoubleSide; return x; })}><planeGeometry args={[0.35, 2.8 + rand(i * 7) * 1.4]} /></mesh>)}
      {CORALS.map((cr, i) => <group key={i} position={cr.p}><Coral type={cr.type} c={cr.c} s={cr.s} /></group>)}
      {/* spawn clouds at random (wrong) moments */}
      {CORALS.flatMap((cr, i) => [0, 1].map((j) => {
        const ts = S0("reef") - 0.2 + rand(i * 7 + j * 13) * 3.0 + j * 0.4;
        const a = t - ts; if (a < 0 || a > 1.6) return null;
        const o = q10(0.95 * (1 - a / 1.6));
        return <group key={`${i}-${j}`} position={[cr.p[0], cr.p[1] + 1.0 * cr.s + a * 1.4, cr.p[2] + 0.3]}>
          {Array.from({ length: 5 }).map((_, m) => <mesh key={m} position={[(rand(m + i) - 0.5) * a * 1.6, rand(m * 3 + j) * a * 0.8, 0]} scale={0.6 + a * 1.8} material={smokeMat(cr.puff, o)}><planeGeometry args={[1, 1]} /></mesh>)}
          {Array.from({ length: 10 }).map((_, m) => <mesh key={`d${m}`} position={[(rand(m * 5 + i) - 0.5) * (0.3 + a * 2.2), rand(m * 7 + j) * a * 1.6, 0.1]} material={glow(cr.puff, 1.2)}><sphereGeometry args={[0.04, 6, 4]} /></mesh>)}
        </group>;
      }))}
      {/* confused fish: swim, stop, turn round, spin */}
      {Array.from({ length: 9 }).map((_, i) => {
        const w = 0.8 + rand(i) * 0.9, ph = rand(i * 3) * 6;
        const x = -4.5 + rand(i * 5) * 9 + 1.6 * (2 / Math.PI) * Math.asin(Math.sin(r * w + ph));
        const dir = Math.cos(r * w + ph) >= 0 ? 1 : -1;
        const y = 1.0 + rand(i * 7) * 3.2 + Math.sin(r * 3 + i) * 0.15;
        return <group key={i}>
          <Fish p={[x, y, -3 + rand(i * 9) * 3.5]} dir={dir} c={["#e8a040", "#5a8ac8", "#e8d05a", "#d86a5a"][i % 4]} roll={i % 3 === 0 ? r * 4 : 0} />
          {i % 3 === 1 && <mesh position={[x, y + 0.5, -3 + rand(i * 9) * 3.5]} material={qMark()} scale={0.9 + 0.1 * Math.sin(t * 8 + i)}><planeGeometry args={[0.5, 0.5]} /></mesh>}
        </group>;
      })}
      {/* bubbles from the snorkel */}
      {Array.from({ length: 10 }).map((_, i) => { const a = ((r * 0.7 + i / 10) % 1); return <mesh key={i} position={[0.75 + Math.sin(a * 9 + i) * 0.12, 3.3 + a * 5, 1.4]} material={M("bubble", () => new THREE.MeshStandardMaterial({ color: "#dff6ff", roughness: 0.1, transparent: true, opacity: 0.6, emissive: new THREE.Color("#6ac0e0"), emissiveIntensity: 0.4 }))}><sphereGeometry args={[0.06 + rand(i) * 0.06, 10, 8]} /></mesh>; })}
      <Actor kind="bruno" p={[0.1, 2.35 + Math.sin(t * 1.6) * 0.12, 1.4]} roll={Math.sin(t * 1.1) * 0.1} t={t}
        ex={exAt(r, [[-9, "surprised"], [0.9, "worried"], [2.3, "stunned"]])}
        armL={1.4 + Math.sin(t * 4) * 0.5} armR={1.4 + Math.sin(t * 4 + 1.6) * 0.5} tilt={Math.sin(t * 1.3) * 0.08}
        overlay={<mesh position={[0, 1.92, 0.09]} material={snorkelMat()}><planeGeometry args={[1.15, 1.15]} /></mesh>} />
      <Focus p={[0.1, 1.1, 1.4]} />
    </SetRoot>
  );
};

// ================================================================= FOREST (night): the owl bonks into a tree
const ForestStatic = React.memo(() => <>
  <GradientSky top="#03051a" mid="#0a1030" horizon="#141c38" />
  <Stars n={150} r={140} seed={13} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]} material={paint("#2a3a2a", { rough: 1 })} receiveShadow><planeGeometry args={[120, 80]} /></mesh>
  {Array.from({ length: 16 }).map((_, i) => <Tree key={i} p={[-14 + i * 1.9 + rand(i) * 1.2, 0, -6 - rand(i * 3) * 10]} s={1.6 + rand(i * 5) * 1.0} c={i % 2 ? "#1e3a34" : "#24443a"} />)}
  {/* the big tree trunk the owl hits */}
  <Cyl p={[1.6, 4, -0.8]} r1={0.42} r2={0.5} h={8} m={paint("#5a4030")} />
  <Box p={[2.5, 5.4, -0.8]} s={[1.8, 0.18, 0.18]} r={[0, 0, 0.4]} m={paint("#5a4030")} />
  {[[1.6, 8.2, -0.8, 2.6], [2.8, 7.6, -1.2, 1.8], [0.4, 7.8, -1.0, 1.9]].map(([x, y, z, s], i) => <mesh key={i} position={[x, y, z]} scale={[s, s * 0.7, s]} material={paint("#24443a")} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>)}
  {[[-4.5, 0.3, 0.6], [3.8, 0.25, 1.4]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} scale={[1, 0.6, 0.8]} material={paint("#2e4a30")}><sphereGeometry args={[0.6, 12, 8]} /></mesh>)}
</>);
const Forest: React.FC<{ t: number }> = ({ t }) => {
  const o = t - S0("owl");
  const tBonk = 19.0, k = t - tBonk;
  const fly = clamp((t - S0("owl") + 0.2) / (tBonk - S0("owl") + 0.2));
  const owlP: V3 = k < 0 ? [lerp(-5.8, 0.95, fly), lerp(5.6, 3.6, fly) + Math.sin(fly * 9) * 0.25, lerp(-1.6, -0.3, fly)]
    : k < 0.22 ? [0.95, 3.6, -0.3] : [0.95 - (k - 0.22) * 0.3, Math.max(0.62, 3.6 - 9 * (k - 0.22) * (k - 0.22) * 2), -0.2];
  const bruno: V3 = [-0.9, 1.25, 1.6];
  const sh: V3 = [bruno[0] + 0.2, bruno[1] - 1.25 + 1.36, bruno[2]];
  const aim: V3 = k < 0.4 ? [0.95 + Math.sin(t * 3) * 0.15, 3.6 + Math.sin(t * 2.3) * 0.15, -0.3] : owlP;
  const armR = Math.atan2(aim[0] - sh[0], -(aim[1] - sh[1]));
  const hand: V3 = [sh[0] + Math.sin(armR) * 0.62, sh[1] - Math.cos(armR) * 0.62, sh[2] + 0.1];
  const dist = Math.hypot(aim[0] - hand[0], aim[1] - hand[1]);
  return (
    <SetRoot id="forest">
      <hemisphereLight args={["#4a5a90", "#161a24", 0.85]} />
      <Key p={[-6, 14, 8]} color="#8090c8" intensity={0.5} size={10} target={[0, 2, -1]} />
      <pointLight position={[owlP[0] - 0.4, owlP[1], owlP[2] + 1.6]} color="#fff0c0" intensity={1.6} distance={6} decay={1.5} />
      <ForestStatic />
      <Beam p={hand} r={[0, 0, armR + Math.PI]} len={Math.max(0.5, dist - 0.55)} radius={0.55} color="#fff2c0" opacity={0.03} />
      <Actor kind="owl" p={owlP} s={0.72 * (k >= 0 && k < 0.22 ? 0.85 : 1)} t={t} roll={k < 0 ? -0.15 + Math.sin(t * 6) * 0.1 : k < 0.22 ? 0 : -(k - 0.22) * 4}
        ex={k < -0.35 ? "smug" : k < 0 ? "shocked" : "stunned"} armL={k < 0 ? 1.5 + Math.sin(t * 26) * 1.0 : 0.4} armR={k < 0 ? 1.5 + Math.sin(t * 26) * 1.0 : 0.4} />
      {k > 0 && k < 1.2 && Array.from({ length: 7 }).map((_, i) => <mesh key={i} position={[0.9 + (rand(i) - 0.5) * k * 3, 3.6 + rand(i * 3) * k * 1.5 - k * k * 1.2, -0.1 + rand(i * 5) * 0.4]} rotation={[0, 0, t * 6 + i]} material={paint("#8a765e")}><planeGeometry args={[0.12, 0.3]} /></mesh>)}
      {k > 0.05 && [0, 1, 2].map((i) => { const a = t * 6 + i * 2.1; const c = k < 0.3 ? [0.95, 4.2] : [owlP[0], owlP[1] + 0.7]; return <mesh key={i} position={[c[0] + Math.cos(a) * 0.45, c[1] + Math.sin(a) * 0.1, owlP[2] + 0.3 + Math.sin(a) * 0.3]} material={starTex()}><planeGeometry args={[0.28, 0.28]} /></mesh>; })}
      <Actor kind="bruno" p={bruno} t={t} hold="flashlight" ex={k < 0 ? exAt(o, [[-9, "worried"], [0.8, "surprised"]]) : k < 0.6 ? "shocked" : "worried"} armR={armR} armL={k > 0 && k < 0.6 ? 2.4 : 0.3} tilt={k > 0.6 ? 0.18 : 0} />
      <Focus p={[bruno[0], 0, bruno[2]]} />
    </SetRoot>
  );
};

// ================================================================= CLIMATE: snow, sun, snow, sun
const SNOW_PH: [number, number][] = [[22.0, 23.4], [24.15, 24.95]];
const isSnow = (t: number) => SNOW_PH.some(([a, b]) => t >= a && t < b);
const sunTime = (t: number) => { // accumulated sun seconds inside the shot (snowman melts)
  const segs: [number, number][] = [[23.4, 24.15], [24.95, 26.5]]; let s = 0;
  for (const [a, b] of segs) s += clamp(t - a, 0, b - a); return s;
};
const ClimateStatic = React.memo(() => <>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]} material={tiled("cgrass", grass(), 20, 20)} receiveShadow><planeGeometry args={[120, 80]} /></mesh>
  <group position={[-2.6, 0, -3.8]} scale={1.7}>
    <Box p={[0, 0.9, 0]} s={[2.2, 1.8, 1.8]} m={paint("#e8d8b8")} />
    <mesh position={[0, 2.25, 0]} rotation={[0, Math.PI / 4, 0]} material={paint("#b84a3a")} castShadow><coneGeometry args={[1.75, 1.0, 4]} /></mesh>
    <Box p={[-0.4, 0.5, 0.91]} s={[0.45, 1.0, 0.04]} m={paint("#6a3a2a")} />
    <Box p={[0.5, 1.15, 0.91]} s={[0.55, 0.5, 0.04]} m={paint("#8ab0d0")} />
    <mesh position={[-0.2, 2.75, 0.0]} material={paint("#ffd21e")}><boxGeometry args={[0.5, 0.5, 0.04]} /></mesh>
  </group>
  {Array.from({ length: 12 }).map((_, i) => <Box key={i} p={[-6 + i * 1.1, 0.45, -1.4]} s={[0.12, 0.9, 0.12]} m={paint("#f4f1ea")} />)}
  <Box p={[0.05, 0.7, -1.4]} s={[13, 0.08, 0.06]} m={paint("#f4f1ea")} />
  <Tree p={[4.6, 0, -3.5]} s={1.5} c="#2e7a40" />
  <Tree p={[-7.5, 0, -6]} s={1.8} c="#3a9a4a" />
</>);
const Climate: React.FC<{ t: number }> = ({ t }) => {
  const snow = isSnow(t);
  const melt = clamp(sunTime(t) / 1.6) * 0.55;
  const flips = [23.4, 24.15, 24.95];
  const sinceFlip = Math.min(...flips.map((f) => (t >= f ? t - f : 9)));
  const shiver = snow ? Math.sin(t * 70) * 0.05 : 0;
  return (
    <SetRoot id="climate">
      <hemisphereLight args={snow ? ["#a8bce8", "#4a5a80", 0.8] : ["#ffe4b0", "#a08050", 1.1]} />
      <Key p={snow ? [6, 14, 10] : [-8, 16, 8]} color={snow ? "#fff4e0" : "#ffd890"} intensity={snow ? 1.7 : 2.8} size={12} target={[0, 1, -1]} />
      {snow ? <GradientSky top="#3a5080" mid="#6a84b0" horizon="#a8bcd4" /> : <GradientSky top="#2a70e0" mid="#7ab8f0" horizon="#ffe0a0" />}
      <ClimateStatic />
      {!snow && <group position={[-7, 13, -30]}>
        <mesh material={glow("#ffd24a", 3)}><circleGeometry args={[3.2, 32]} /></mesh>
        <mesh position={[0, 0, -0.5]} material={haloMat("#ffb84a", 0.35)} scale={1 + Math.sin(t * 8) * 0.05}><planeGeometry args={[16, 16]} /></mesh>
      </group>}
      {/* snow cover + falling flakes */}
      {snow && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -10]} material={paint("#c8d6ec", { rough: 1 })} receiveShadow><planeGeometry args={[120, 40]} /></mesh>}
      {snow && Array.from({ length: 140 }).map((_, i) => { const y = 7 - ((t * (1.4 + rand(i) * 0.8) + rand(i * 3) * 7) % 7); return <mesh key={i} position={[-7 + rand(i * 5) * 14 + Math.sin(t * 2 + i) * 0.2, y, -5 + rand(i * 7) * 9]} material={paint("#ffffff", { rough: 1 })}><sphereGeometry args={[0.045, 6, 4]} /></mesh>; })}
      {/* heat shimmer in the sun phases */}
      {!snow && Array.from({ length: 6 }).map((_, i) => <Streak key={i} p={[-4 + i * 1.6, 0.6 + ((t * 0.8 + i * 0.3) % 1.5), -2]} len={1.2} w={0.03} o={0.25} r={Math.sin(t * 6 + i) * 0.2} c="#fff2c0" />)}
      {/* snowman: melts in every sun phase (half melted at the end) */}
      <group position={[2.3, 0, 0.2]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={0.6 + melt * 2.4} material={M("puddle", () => new THREE.MeshStandardMaterial({ color: "#9ac8f0", roughness: 0.15, metalness: 0.1 }))}><circleGeometry args={[0.6, 24]} /></mesh>
        <group scale={[1 + melt * 0.5, 1 - melt, 1 + melt * 0.5]}>
          <mesh position={[0, 0.5, 0]} material={paint("#f4f8ff", { rough: 1 })} castShadow><sphereGeometry args={[0.6, 20, 14]} /></mesh>
          <mesh position={[0, 1.25, 0]} material={paint("#f4f8ff", { rough: 1 })} castShadow><sphereGeometry args={[0.44, 20, 14]} /></mesh>
        </group>
        <group position={[melt * 0.35, 1.85 * (1 - melt) + melt * 0.4, 0]} rotation={[0, 0, -melt * 1.1]}>
          <mesh material={paint("#f4f8ff", { rough: 1 })} castShadow><sphereGeometry args={[0.32, 20, 14]} /></mesh>
          <mesh position={[0, 0.05, 0.34]} rotation={[Math.PI / 2, 0, 0]} material={paint("#f07d18")}><coneGeometry args={[0.06, 0.32, 10]} /></mesh>
          {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.11, 0.13, 0.28]} material={paint("#111")}><sphereGeometry args={[0.04, 8, 6]} /></mesh>)}
          <Cyl p={[0, 0.36, 0]} r1={0.22} h={0.3} m={paint("#2a2a30")} />
        </group>
        {[-1, 1].map((sd) => <Box key={sd} p={[sd * 0.65, 1.3 * (1 - melt), 0]} s={[0.7, 0.05, 0.05]} r={[0, 0, sd * (0.5 + melt * 1.2)]} m={paint("#5a3a24")} />)}
      </group>
      {/* sweat drops fly off in the heat */}
      {!snow && [0, 1, 2, 3].map((i) => { const a = ((t * 1.8 + i * 0.25) % 1); return <mesh key={i} position={[(i % 2 ? 1 : -1) * (0.45 + a * 0.6), 2.45 + a * 0.5 - a * a * 1.2, 1.2]} material={glow("#9fdcff", 0.8)}><sphereGeometry args={[0.06, 8, 6]} /></mesh>; })}
      {sinceFlip < 0.15 && <mesh position={[0, 3, -2]} material={haloMat(snow ? "#e8f0ff" : "#fff0c0", q10(0.4 - sinceFlip * 2.6))}><planeGeometry args={[20, 20]} /></mesh>}
      <Actor kind="bruno" p={[shiver, 1.25, 1.0]} t={t} ex={snow ? "scared" : "worried"}
        armL={snow ? 0.55 : 0.4} armR={snow ? 0.55 : 2.3 + Math.sin(t * 20) * 0.45} tilt={snow ? Math.sin(t * 50) * 0.04 : 0.1} />
      <Focus p={[0, 0, 1.0]} />
    </SetRoot>
  );
};

export const SET_FOG: Record<string, THREE.Fog | null> = {
  space: null,
  beach: new THREE.Fog("#1c2650", 110, 300),
  night: new THREE.Fog("#0c1228", 25, 90),
  harbour: new THREE.Fog("#9cc0e8", 60, 200),
  reef: new THREE.Fog("#1a6a9a", 9, 42),
  forest: new THREE.Fog("#0c1224", 10, 40),
  climate: new THREE.Fog("#8ea4c4", 45, 160),
};

export const World: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Space t={t} />
    <Beach t={t} />
    <Night t={t} />
    <Harbour t={t} />
    <Reef t={t} />
    <Forest t={t} />
    <Climate t={t} />
  </>
);
