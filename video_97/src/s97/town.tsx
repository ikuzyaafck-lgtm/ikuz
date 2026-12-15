// 1997 long — agent "town" ONLY. Sets: "town" (market square, day) + "bakery" (bakery interior). See video_97/BRIEF.md.
// Shots: bakery, teuro (bakery) · booth, mum, map, busstop (town). Choreography in NOMINAL seconds per shot
// (town_sync.ts warps them onto the real shot length / VO word times). Camera: src/camera/paths_town.ts.
import * as THREE from "three";
import React from "react";
import { setGroups, setOrigin } from "../shared/registry";
import { Shot, clamp } from "../shared/timeline";
import { todAt, light, Light } from "../shared/tod";
import { cameraAt } from "../camera/rig";
import { Bruno } from "../characters/anim/Bruno";
import type { Pose } from "../characters/anim/bruno";
import { CLIPS } from "../characters/anim/bruno";
import { Character } from "../characters/Character";
import { Wurst } from "../characters/wurst/Wurst";
import { WurstPose, clipAt, REST as WREST } from "../characters/wurst/anim";
import { V3 } from "../kit/build";
import { MarketSquare, BOOTH_P } from "../s90/town";
import { PhoneBooth, PhoneCord, Billboard, Sprite, burstMat, ringArcMat, lcdMat, cardMat, coinMat, receiverMat, BOOTH } from "../s90/town_props";
import { playB, poseB, rigPoint, wSit, wCarry, wurstMouth } from "../s90/clips_town";
import { activeShot, nominal } from "./town_sync";
import { SunL, TodSky, speechMat, payThoughtMat, pinchMat, zoomArrowsMat, windMat, rippleMat, spinnerMat, walletMat, goodsMat, stampMat, toqueMat,
  Coin3D, FlipCard, BakeryRoom, BakeryOutside, BAK, mapMat, Sheet, PaperBall, Bus90, FrontStreet, STOP } from "./town_kit";

export const HAZE: Record<string, number> = { town: 0.22, bakery: 0.0 };
export const FOG: Record<string, THREE.Fog | null> = { town: new THREE.Fog("#e6dccc", 120, 420), bakery: null };

const Root: React.FC<{ id: string; children?: React.ReactNode }> = ({ id, children }) => { const o = setOrigin(id);
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set(id, g); }}>{children}</group>; };

// ------------------------------------------------------------------ helpers
const env = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const sm = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const popK = (t: number, a: number, b: number) => (t < a || t > b ? 0 : Math.min(1, (t - a) / 0.14, (b - t) / 0.12));
const kf = (t: number, keys: [number, number][]) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) { const [a, va] = keys[i], [b, vb] = keys[i + 1]; if (t <= b) return lerp(va, vb, sm((t - a) / (b - a))); } return keys[keys.length - 1][1]; };
/** yaw of a billboard at p for the active camera (same formula as the pipeline) */
function yawFor(shot: Shot, t: number, p: V3) { const c = cameraAt(shot, t); return Math.atan2(c.pos.x - p[0], c.pos.z - p[2]); }
/** billboard-frame point -> set-local world point */
const toWorld = (p: V3, yaw: number, x: number, y: number, z = 0): V3 => [p[0] + x * Math.cos(yaw) + z * Math.sin(yaw), p[1] + y, p[2] - x * Math.sin(yaw) + z * Math.cos(yaw)];
/** true if moving from a to b goes screen-LEFT for the active camera (→ flip the cut-out) */
function goesLeft(shot: Shot, t: number, a: V3, b: V3) { const c = cameraAt(shot, t); const fx = c.target.x - c.pos.x, fz = c.target.z - c.pos.z; return (b[0] - a[0]) * -fz + (b[2] - a[2]) * fx < 0; }
const walkP = (dist: number) => poseB("walk", dist / (CLIPS.walk.speed ?? 1.3));
const runP = (dist: number) => poseB("run", dist / (CLIPS.run.speed ?? 3.6));

type Attach = { part: "head" | "handL" | "handR" | "torso"; x: number; y: number; z?: number; m: THREE.Material; w: number; h: number; r?: number };
/** Bruno + sprites glued to his head/hands (same billboard frame, flip-aware) */
const BrunoX: React.FC<{ t: number; p: V3; pose: Pose; flip?: boolean; items?: Attach[]; extra?: React.ReactNode }> = ({ t, p, pose, flip = false, items = [], extra }) => <>
  <Bruno t={t} position={p} pose={pose} flip={flip} />
  {(items.length > 0 || extra) && <Billboard p={p} s={[flip ? -1 : 1, 1, 1]}>
    {items.map((a, i) => { const [x, y, ang] = rigPoint(pose, t, a.part, a.x, a.y); return <Sprite key={i} m={a.m} p={[x, y, a.z ?? 0.09]} w={a.w} h={a.h} r={ang + (a.r ?? 0)} />; })}
    {extra}
  </Billboard>}
</>;
/** Wurst + a prop in her mouth */
const WurstX: React.FC<{ t: number; p: V3; pose: Partial<WurstPose>; flip?: boolean; mouth?: THREE.Material; mw?: number; scale?: number }> = ({ t, p, pose, flip = false, mouth, mw = 0.17, scale = 1.1 }) => {
  const full = { ...WREST, ...pose } as WurstPose; const [mx, my] = wurstMouth(full);
  return <>
    <Wurst position={p} pose={full} flip={flip} clock={t} scale={scale} />
    {mouth && <Billboard p={p}><Sprite m={mouth} p={[(flip ? -1 : 1) * mx * scale, my * scale, 0.07]} w={mw} h={mw * (mouth === coinMat() ? 1 : 0.66)} /></Billboard>}
  </>;
};
/** comic speech bubble / burst at a world point */
const Bub: React.FC<{ p: V3; m: THREE.Material; k: number; w: number; h: number; r?: number }> = ({ p, m, k, w, h, r = 0 }) => {
  if (k <= 0.01) return null;
  const s = Math.min(1, k * 1.5) * (k < 1 ? 1 + Math.sin(k * Math.PI) * 0.15 : 1);
  return <Billboard p={p}><Sprite m={m} p={[0, 0, 0]} w={w * s} h={h * s} r={r} /></Billboard>;
};
const Lights: React.FC<{ L: Light; target: V3 }> = ({ L, target }) => <>
  <hemisphereLight args={[L.hemiSky, L.hemiGround, L.hemiInt]} />
  <SunL L={L} target={target} />
</>;

// ================================================================== BAKERY
const TAGS: { x: number; v: string[] }[] = [
  { x: -3.55, v: ["Stück Torte|2,20 DM", "Stück Torte|1,10 €", "Stück Torte|2,20 €"] },
  { x: -1.35, v: ["Brötchen|0,40 DM", "Brötchen|0,20 €", "Brötchen|0,40 €"] },
  { x: -0.2, v: ["Brezel|0,70 DM", "Brezel|0,35 €", "Brezel|0,70 €"] },
  { x: 0.85, v: ["Berliner|0,90 DM", "Berliner|0,45 €", "Berliner|0,90 €"] },
];
const TAG_Z = BAK.counterZ + BAK.counterD / 2 + 0.07, TAG_Y = BAK.counterH + 0.06 + 0.26, TAG_W = 0.56, TAG_H = 0.4;
const GOODS = [0, 4, 2, 3, 5, 1]; // bottom → top (top = Brezel, Wurst's target)
/** the leaning tower of bakery goods in Bruno's arms (billboard frame) */
function stackSprites(n: number, t: number, wob: number, drop = -1, dropT = 0): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const k = GOODS[i], sway = wob * Math.sin(t * 5.5 + i * 0.5) * (0.05 + i * 0.045);
    let x = -0.12 - i * 0.1 + sway * (1 + i * 0.6), y = 0.95 + i * 0.32, r = sway * 1.5 + (i % 2 ? 0.08 : -0.06);
    if (drop >= 0 && dropT > 0) { const fall = Math.min(1, dropT / 0.55), d = (i - 2.5) * 0.5; x += d * fall + 0.1 * dropT; y = lerp(y, 0.12 + (i % 3) * 0.08, fall * fall); r += fall * (i % 2 ? 2.2 : -1.8); }
    out.push(<Sprite key={`g${i}`} m={goodsMat(k)} p={[x, y, 0.13 + i * 0.004]} w={0.78} h={0.52} r={r} />);
  }
  return out;
}
const holdPose = (base: Pose, wob: number, t: number): Pose => ({ ...base, armL: 0.62 + 0.08 * wob * Math.sin(t * 5.5), armR: -0.25 + 0.06 * wob * Math.sin(t * 5.5 + 1), armLenL: 0.86, armLenR: 0.95,
  armRFront: true, armLFront: true, holdL: "open", holdR: "open", lean: base.lean + 0.05 * wob * Math.sin(t * 5.5 + 0.4) });

const Baker: React.FC<{ t: number; p: V3; ex?: string; armR?: number; armL?: number; tilt?: number }> = ({ t, p, ex = "smile", armR = 0.3, armL = 0.12, tilt = 0 }) =>
  <Character kind="drafter" position={p} expression={ex as any} armR={armR} armL={armL} holdR="open" bounce={t * 1.3} headTilt={tilt + Math.sin(t * 1.7) * 0.04}>
    <mesh position={[0.02, 2.55 + 0.02 * Math.sin(t * 1.3), 0.05]} rotation={[0, 0, tilt * 0.8]} material={toqueMat()} userData={{ cutout: true }}><planeGeometry args={[0.72, 0.72]} /></mesh>
  </Character>;

const BakeryWorld: React.FC<{ t: number }> = ({ t }) => {
  const s = activeShot("bakery", t), n = nominal(s, t), L = light(todAt(t));
  const nodes: React.ReactNode[] = [];
  let tagTime = -1, calT = -1; // split-flap clocks
  if (s.id === "bakery") {
    if (n < 3.0) { // A: close on the Brötchen tag — jaw drop
      const P0: V3 = [-0.3, 0, -0.45];
      const p = playB([["idle", -1, 0.5], ["point", 0.5, 1.45, { side: -1 }], ["surprised_hop", 1.45, 2.6], ["idle", 2.6, 4]], n);
      p.expression = n < 0.5 ? "curious" : n < 1.45 ? "talk" : n < 2.2 ? "shocked" : "stunned";
      if (n > 1.45) p.fx = { ...p.fx, mark: 1, markText: "!" };
      nodes.push(<BrunoX key="b" t={t} p={P0} pose={p} />);
      nodes.push(<Baker key="bk" t={t} p={[-1.9, 0, -2.5]} ex={n < 1.6 ? "smile" : "smug"} armR={0.5 + 0.3 * Math.sin(t * 2)} />);
    } else if (n < 5.4) { // B: ice cream freezer — "rund eine Mark"
      const P0: V3 = [2.15, 0, -0.8];
      const p = playB([["idle", 2.5, 3.35], ["snap_look", 3.35, 4.0], ["point", 4.0, 5.4, { side: 1 }]], n);
      p.expression = n < 3.35 ? "neutral" : n < 4.0 ? "shocked" : n < 4.6 ? "surprised" : "grin";
      nodes.push(<BrunoX key="b" t={t} p={P0} pose={p} />);
      const wp = { ...wSit(n - 2.6), head: 0.42 + 0.05 * Math.sin(n * 3), ex: "happy" as const, tail: 0.5 + 0.5 * Math.sin(n * 18) };
      nodes.push(<WurstX key="w" t={t} p={[3.05, 0, -1.05]} pose={wp} />);
    } else if (n < 8.6) { // C: wide — wallet out, buys EVERYTHING, arms full
      const P0: V3 = [-0.55, 0, -0.35];
      const nItems = Math.min(6, Math.max(0, Math.floor((n - 6.9) / 0.22) + 1));
      let p: Pose;
      if (n < 6.9) {
        p = playB([["pat_pockets", 5.2, 5.9], ["celebrate", 5.9, 6.9]], n);
        p.expression = n < 5.9 ? "grin" : "laugh";
      } else {
        const wob = 0.4 + 0.6 * env(n, 7.0, 8.4);
        p = holdPose(playB([["walk", 6.9, 9]], n * 0.35), wob, t); p.expression = n < 7.8 ? "grin" : "worried"; p.dx = 0.05 * Math.sin(n * 3);
      }
      const items: Attach[] = n >= 5.95 && n < 6.9 ? [{ part: "handR", x: 0, y: 0.06, m: walletMat(), w: 0.42, h: 0.32, r: 0.2 }] : [];
      nodes.push(<BrunoX key="b" t={t} p={P0} pose={p} items={items} extra={n >= 6.9 ? stackSprites(nItems, t, 0.4 + 0.6 * env(n, 7.0, 8.4)) : null} />);
      const give = n > 6.8 ? Math.abs(Math.sin((n - 6.8) * Math.PI / 0.44)) : 0;
      nodes.push(<Baker key="bk" t={t} p={[-1.05, 0, -2.5]} ex={n < 6.6 ? "surprised" : "laugh"} armR={0.4 + 1.3 * give} armL={0.2 + 0.9 * (1 - give)} />);
      nodes.push(<WurstX key="w" t={t} p={[0.75, 0, 0.25]} pose={{ ...clipAt("tail_wag", n), head: 0.2 }} flip />);
      if (n > 5.95 && n < 6.9) nodes.push(<Bub key="cash" p={[0.6, 2.75, -0.35]} m={burstMat("ALLES!", "#fff6c8", "#e0302a")} k={popK(n, 6.0, 6.9)} w={1.25} h={0.94} />);
    } else { // D: low angle — "Aber Moment…" — the Brezel falls into Wurst's mouth
      const P0: V3 = [-0.6, 0, -0.4], WP: V3 = [-1.6, 0, 0.3];
      const wob = lerp(1, 0.35, env(n, 8.6, 9.6)) + 0.6 * popK(n, 10.4, 10.9);
      const fallT = n - 10.6, fallen = fallT > 0;
      const p = holdPose(n < 9.0 ? poseB("walk", n * 0.4) : playB([["idle", 9.0, 13]], n), wob, t);
      p.expression = n < 9.0 ? "worried" : n < 10.5 ? "think" : n < 11.3 ? "surprised" : "worried";
      if (n > 10.5) p.fx = { sweat: 0.7 };
      if (n > 9.0 && n < 10.5) p.headTilt += 0.12;
      const yaw = yawFor(s, t, P0);
      nodes.push(<BrunoX key="b" t={t} p={P0} pose={p} extra={<>{stackSprites(fallen ? 5 : 6, t, wob)}</>} />);
      nodes.push(<Bub key="th" p={toWorld(P0, yaw, 0.95, 3.05, 0.1)} m={payThoughtMat()} k={popK(n, 9.6, 12.6)} w={1.25} h={1.1} />);
      // Wurst: sits, stares up at the top Brezel; catches it
      const wpS = wSit(n - 8.6);
      const wp = { ...wpS, head: fallen ? (fallT < 0.5 ? 0.5 - fallT * 0.6 : 0.2) : 0.62 + 0.04 * Math.sin(n * 2.2), ex: (fallen && fallT > 0.45 ? "proud" : "listening") as any,
        tail: fallen && fallT > 0.45 ? 0.6 + 0.6 * Math.sin(n * 25) : 0.2 + 0.1 * Math.sin(n * 3), earN: 0.3 };
      const caught = fallT > 0.5;
      nodes.push(<WurstX key="w" t={t} p={WP} pose={wp} mouth={caught ? goodsMat(1) : undefined} mw={0.42} />);
      if (fallen && !caught) { // falling Brezel: parabola from the stack top to her mouth
        const a = toWorld(P0, yaw, -0.62, 0.95 + 5 * 0.32, 0.14), wy = yawFor(s, t, WP), [mx, my] = wurstMouth({ ...WREST, ...wp } as WurstPose), b = toWorld(WP, wy, mx * 1.1, my * 1.1, 0.07);
        const k = fallT / 0.5, q = lerp3(a, b, k); q[1] += 0.6 * 4 * k * (1 - k);
        nodes.push(<Billboard key="fb" p={q}><Sprite m={goodsMat(1)} p={[0, 0, 0]} w={0.6} h={0.4} r={k * 5} /></Billboard>);
      }
      nodes.push(<Baker key="bk" t={t} p={[-1.4, 0, -2.5]} ex={n < 10.6 ? "smile" : "laugh"} armR={0.3} />);
    }
  } else { // TEURO
    if (n < 2.3) { calT = n; tagTime = 0;
      nodes.push(<WurstX key="w" t={t} p={[1.25, 0, -0.35]} pose={{ ...wSit(2) }} />);
    } else {
      tagTime = n;
      const P0: V3 = [-2.25, 0, 0.1], WP: V3 = [1.2, 0, -0.3];
      const dropT = n - 5.0;
      let p: Pose;
      if (n < 5.0) { p = holdPose(playB([["idle", 2.3, 6]], n), 0.4 + 0.5 * env(n, 3.4, 4.0), t); p.expression = n < 2.6 ? "smile" : n < 3.6 ? "curious" : "worried"; if (n > 3.6) p.fx = { sweat: 0.5 }; }
      else { p = playB([["surprised_hop", 5.0, 6.4], ["scared", 6.4, 8]], n); p.expression = n < 5.6 ? "shocked" : "stunned"; }
      nodes.push(<BrunoX key="b" t={t} p={P0} pose={p} extra={<>{stackSprites(5, t, 0.5, dropT > 0 ? 0 : -1, Math.max(0, dropT))}</>} />);
      const wp = n < 5.0 ? { ...wSit(n), head: 0.1 + 0.05 * Math.sin(n * 9), ex: "happy" as const } : { ...clipAt("scared", Math.min(0.5, n - 5.0) + 0.02), ex: "scared" as const };
      nodes.push(<WurstX key="w" t={t} p={WP} pose={wp} mouth={n < 5.0 ? goodsMat(1) : undefined} mw={0.42} flip />);
      if (n >= 5.0) nodes.push(<Billboard key="wb" p={[WP[0] - 0.1, 0.06, WP[2] + 0.25]}><Sprite m={goodsMat(1)} p={[0, 0, 0]} w={0.36} h={0.24} r={0.4} /></Billboard>);
      nodes.push(<Baker key="bk" t={t} p={[-0.65, 0, -2.5]} ex={n < 4.9 ? "smile" : "smug"} armR={n > 4.9 ? 1.3 : 0.3} tilt={n > 4.9 ? 0.1 : 0} />);
      nodes.push(<Bub key="teuro" p={[-0.1, 3.05, -2.2]} m={burstMat("TEURO!", "#fff6c8", "#1d3aa8")} k={popK(n, 4.95, 6.5)} w={1.7} h={1.27} r={-0.08} />);
      TAGS.slice(1).forEach((g, i) => nodes.push(<Bub key={`x2${i}`} p={[g.x + 0.32, TAG_Y + 0.32, TAG_Z + 0.08]} m={stampMat("×2")} k={popK(n, 3.75 + i * 0.15, 6.5)} w={0.36} h={0.26} r={0.1 * (i - 1)} />));
    }
  }
  // split-flap tags (bakery: static DM; teuro: DM -> fair € -> doubled €)
  const tagNodes = TAGS.map((g, i) => <group key={`tag${i}`}>
    <mesh position={[g.x, BAK.counterH + 0.1, TAG_Z - 0.03]} material={P_METAL}><boxGeometry args={[0.03, 0.12, 0.03]} /></mesh>
    <FlipCard p={[g.x, TAG_Y, TAG_Z]} w={TAG_W} h={TAG_H} kind="tag" values={g.v} flips={tagTime < 0 ? [] : [2.6 + i * 0.1, 3.2 + i * 0.1]} time={tagTime < 0 ? 0 : tagTime} />
  </group>);
  return <>
    <BakeryLight L={L} />
    <BakeryRoom />
    <BakeryOutside />
    {tagNodes}
    <FlipCard p={[3.55, 1.25, -1.73]} w={0.66} h={0.47} kind="tag" values={["Kugel Eis|1,00 DM"]} flips={[]} time={0} />
    <FlipCard p={[2.3, 2.3, -BAK.d / 2 + 0.06]} w={0.62} h={0.8} kind="year" values={["1997", "1998", "1999", "2000", "2001", "2002"]} flips={calT < 0 ? [] : [0.45, 0.75, 1.05, 1.35, 1.65]} time={calT < 0 ? 0 : calT} dur={0.2} />
    <WallClock t={t} />
    {nodes}
  </>;
};
const P_METAL = new THREE.MeshStandardMaterial({ color: "#8a8e94", metalness: 0.5, roughness: 0.4 });
const WallClock: React.FC<{ t: number }> = ({ t }) => <group position={[-0.3, 3.25, -BAK.d / 2 + 0.1]}>
  <mesh material={new THREE.MeshStandardMaterial({ color: "#f6f2e6", roughness: 0.7 })}><circleGeometry args={[0.26, 28]} /></mesh>
  <mesh position={[0, 0, 0.01]} rotation={[0, 0, -t * 0.02]} material={P_DARK}><planeGeometry args={[0.03, 0.34]} /></mesh>
  <mesh position={[0, 0, 0.012]} rotation={[0, 0, -t * 0.5]}><planeGeometry args={[0.015, 0.44]} /><meshStandardMaterial color="#c0302a" /></mesh>
</group>;
const P_DARK = new THREE.MeshStandardMaterial({ color: "#1e1e24" });
const BakeryLight: React.FC<{ L: Light }> = ({ L }) => {
  const sun = React.useMemo(() => { const l = new THREE.DirectionalLight("#ffffff", 2.6); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; l.shadow.radius = 2.5;
    const c = l.shadow.camera as THREE.OrthographicCamera; c.left = -8; c.right = 8; c.top = 8; c.bottom = -8; c.near = 0.5; c.far = 60; c.updateProjectionMatrix(); return l; }, []);
  sun.color.copy(L.interiorWindow); sun.intensity = 2.7;
  const tg: V3 = [-0.6, 0.8, -0.6];
  return <>
    <primitive object={sun} position={[tg[0] - 11, tg[1] + 4.2, tg[2] + 2.2]} /><primitive object={sun.target} position={tg} />
    <directionalLight position={[2, 5, 9]} intensity={0.8} color="#fff1dc" />
    <hemisphereLight args={["#fff2de", "#8a6a54", 0.9]} />
    <pointLight args={["#ffd8a0", 5.5, 7, 1.6]} position={[-1.2, 2.7, -1.0]} />
    <pointLight args={["#ffe6c0", 3, 7, 1.6]} position={[2.6, 2.6, 0.5]} />
  </>;
};

// ================================================================== TOWN (market square)
const B_BOOTH: V3 = [BOOTH_P[0] + 0.3, 0.14, BOOTH_P[2] + 0.05];
const HOOK: V3 = [BOOTH_P[0] + BOOTH.phone[0] - 0.33, BOOTH.phone[1] - 0.24, BOOTH_P[2] + BOOTH.phone[2] + 0.12];
const B_OUT: V3 = [3.15, 0, 2.45], W_OUT: V3 = [2.25, 0, 2.75];
const COIN_A: V3 = [3.95, 0.14, 1.75], COIN_B: V3 = [1.15, 0, 3.75];
const MAP_B: V3 = [-6.0, 0, 4.2], MAP_W: V3 = [-5.15, 0, 3.45];
const RX = -0.4, RY = 0.36; // receiver at the ear (head frame)

/** the receiver at the ear + armoured cord to the hook */
function phoneAt(s: Shot, t: number, p: Pose, items: Attach[], nodes: React.ReactNode[], inHand = false) {
  items.push(inHand ? { part: "handL", x: 0, y: 0.02, m: receiverMat(), w: 0.17, h: 0.46, r: 0.2, z: 0.07 } : { part: "head", x: RX, y: RY, m: receiverMat(), w: 0.17, h: 0.46, r: 0.25, z: 0.07 });
  const yaw = yawFor(s, t, B_BOOTH), [rx, ry, ra] = inHand ? rigPoint(p, t, "handL", 0, 0.02) : rigPoint(p, t, "head", RX, RY);
  nodes.push(<PhoneCord key="cord" a={HOOK} b={toWorld(B_BOOTH, yaw, rx + Math.sin(ra) * 0.2, ry - Math.cos(ra) * 0.2, -0.02)} />);
}

const TownWorld: React.FC<{ t: number }> = ({ t }) => {
  const s = activeShot("town", t), n = nominal(s, t), id = s.id;
  const L = light(todAt(t)); FOG.town!.color.copy(L.fog);
  const nodes: React.ReactNode[] = [];
  let booth = { display: "", card: false, ring: 0, receiverOff: false };
  let bus: React.ReactNode = null;

  if (id === "booth") {
    if (n < 3.4) { // establishing: walks across the square to the booth, Wurst trots behind
      const a: V3 = [-1.4, 0, 5.8], b: V3 = [3.3, 0, 2.7], k = sm(env(n, 0.0, 3.2)) * 0.15 + env(n, 0.0, 3.2) * 0.85, pos = lerp3(a, b, k);
      const d = Math.hypot(b[0] - a[0], b[2] - a[2]) * k;
      const p = n < 3.2 ? walkP(d) : poseB("idle", n); p.expression = n < 1.6 ? "grin" : "smile";
      if (n > 1.8 && n < 3.0) { p.fx = { mark: 1, markText: "!" }; }
      nodes.push(<BrunoX key="b" t={t} p={pos} pose={p} flip={goesLeft(s, t, a, b)} />);
      const wpos = lerp3([-2.4, 0, 6.3], [2.3, 0, 3.1], clamp(k * 1.02 - 0.02));
      nodes.push(<WurstX key="w" t={t} p={wpos} pose={n < 3.2 ? clipAt("walk", d / 0.85 * 1.2, { inPlace: true }) : clipAt("tail_wag", n)} flip={goesLeft(s, t, a, b)} />);
    } else if (n < 6.6) { // in the booth: card -> "0,00"
      const p = playB([["idle", 3.0, 3.55], ["coin_insert", 3.55, 4.4, { side: -1 }], ["snap_look", 4.4, 5.3, { side: -1 }], ["hang_up", 5.3, 5.31, { side: -1 }], ["shrug", 5.6, 7]], n);
      p.expression = n < 4.4 ? "curious" : n < 5.0 ? "shocked" : n < 5.6 ? "stunned" : "worried";
      const items: Attach[] = n > 3.6 && n < 4.15 ? [{ part: "handL", x: 0, y: -0.02, m: cardMat(), w: 0.2, h: 0.13 }] : [];
      booth = { display: n < 4.3 ? "" : Math.floor(n * 4) % 2 ? "" : "0,00", card: n >= 4.15, ring: 0, receiverOff: false };
      nodes.push(<BrunoX key="b" t={t} p={B_BOOTH} pose={p} items={items} />);
      const k = popK(n, 4.55, 6.7);
      if (k > 0) nodes.push(<Billboard key="lcd" p={[BOOTH_P[0] - 0.75, 2.55, BOOTH_P[2] + 0.9]}><Sprite m={lcdMat("0,00", "Guthaben DM")} p={[0, 0, 0]} w={0.95 * Math.min(1, k * 1.5)} h={0.56 * Math.min(1, k * 1.5)} /></Billboard>);
    } else if (n < 9.0) { // coin fumble: rolls out of the booth across the cobbles (low angle)
      const p = playB([["pat_pockets", 6.4, 7.5], ["coin_insert", 7.5, 7.95, { side: -1 }], ["surprised_hop", 7.95, 8.5], ["walk", 8.5, 10]], n);
      p.expression = n < 7.5 ? "worried" : n < 7.95 ? "grin" : "shocked";
      const out = env(n, 8.4, 9.0), pos = lerp3(B_BOOTH, [3.35, 0, 2.0], out);
      const items: Attach[] = n > 7.4 && n < 7.95 ? [{ part: "handL", x: 0, y: -0.02, m: coinMat(), w: 0.15, h: 0.15 }] : [];
      nodes.push(<BrunoX key="b" t={t} p={pos} pose={p} items={items} flip={n > 8.4} />);
      if (n > 7.95) { // coin: drop, bounce, roll
        const c = n - 7.95, roll = env(c, 0.25, 1.05), dir = [COIN_B[0] - COIN_A[0], COIN_B[2] - COIN_A[2]], yaw = Math.atan2(-dir[1], dir[0]);
        const pos2: V3 = lerp3(COIN_A, [COIN_A[0] + (COIN_B[0] - COIN_A[0]) * 0.75, 0, COIN_A[2] + (COIN_B[2] - COIN_A[2]) * 0.75], 1 - Math.pow(1 - roll, 1.6));
        const y = c < 0.25 ? 1.75 - (1.75 - 0.23) * (c / 0.25) ** 2 : 0.09 + Math.abs(Math.sin(roll * 9)) * 0.05 * (1 - roll) + (pos2[1] > 0.1 ? 0.14 : 0);
        nodes.push(<Coin3D key="coin" p={[pos2[0], y, pos2[2]]} roll={-roll * 30} tilt={0.15 * Math.sin(c * 14)} yaw={yaw} />);
      }
      nodes.push(<WurstX key="w" t={t} p={[1.9, 0, 2.7]} pose={n < 8.3 ? { ...wSit(n), head: -0.1 } : { ...clipAt("idle", n), head: -0.35, ex: "surprised", earN: 0.6 }} />);
    } else { // Wurst fetches the coin and brings it back
      const T0 = 9.15, T1 = 9.85, T2 = 10.3, T3 = 11.15;
      const W0: V3 = [2.3, 0, 2.85], WC: V3 = [COIN_B[0] + 0.55, 0, COIN_B[2]], WB: V3 = [2.45, 0, 2.6];
      let wp: Partial<WurstPose>, wpos: V3, flip = false, mouthCoin = false;
      if (n < T0) { wp = { ...clipAt("idle", n), head: 0.1, ex: "surprised", earN: 0.9 }; wpos = W0; }
      else if (n < T1) { const k = env(n, T0, T1); wpos = lerp3(W0, WC, k); wp = clipAt("run", (n - T0), { inPlace: true }); flip = goesLeft(s, t, W0, WC); }
      else if (n < T2) { wpos = WC; wp = { ...clipAt("idle", n), head: -0.55 * Math.sin(env(n, T1, T2) * Math.PI), ex: "happy" }; flip = true; mouthCoin = n > (T1 + T2) / 2; }
      else if (n < T3) { const k = env(n, T2, T3); wpos = lerp3(WC, WB, k); wp = { ...wCarry(n - T2, 0), x: 0 }; flip = goesLeft(s, t, WC, WB); mouthCoin = true; }
      else { wpos = WB; wp = n < 11.6 ? { ...wSit(n - T3), ex: "proud", tail: 0.6 + 0.6 * Math.sin(n * 30) } : { ...clipAt("tail_wag", n), ex: "happy" }; mouthCoin = n < 11.6; }
      nodes.push(<WurstX key="w" t={t} p={wpos} pose={wp} flip={flip} mouth={mouthCoin ? coinMat() : undefined} mw={0.17} />);
      if (n < T1 + 0.18) nodes.push(<mesh key="gcoin" position={[COIN_B[0], 0.012, COIN_B[2]]} material={coinMat()} rotation={[-Math.PI / 2, 0, 0]} userData={{ cutout: true }}><planeGeometry args={[0.18, 0.18]} /></mesh>);
      const p = playB([["shrug", 8.6, 9.3], ["idle", 9.3, 11.0], ["take_low", 11.0, 12.3, { side: -1 }], ["idle", 12.3, 14]], n);
      p.expression = n < 9.3 ? "worried" : n < 10.4 ? "surprised" : n < 11.2 ? "smile" : "grin";
      const items: Attach[] = n > 11.6 ? [{ part: "handL", x: 0, y: -0.02, m: coinMat(), w: 0.15, h: 0.15 }] : [];
      nodes.push(<BrunoX key="b" t={t} p={[3.4, 0, 2.35]} pose={p} items={items} />);
      if (n > 11.7) nodes.push(<Bub key="wuff" p={[WB[0] + 0.1, 1.25, WB[2] + 0.2]} m={burstMat("Wuff!", "#fff", "#e0302a", -1)} k={popK(n, 11.7, 12.6)} w={0.8} h={0.6} />);
    }
  } else if (id === "mum") {
    const items: Attach[] = [];
    if (n < 12.6) { // in the booth, receiver at the ear
      let p: Pose;
      if (n < 3.2) { p = playB([["phone_listen", -2, 3.2, { side: -1, offset: -9 }]], n); p.expression = n < 1.2 ? "smile" : n < 2.8 ? "talk" : "smile"; p.headTilt -= 0.05 * Math.sin(n * 2); }
      else if (n < 6.2) { p = playB([["phone_listen", 3.2, 6.2, { side: -1, offset: -9 }]], n); p.expression = n < 3.6 ? "surprised" : n < 4.6 ? "worried" : "scared"; p.fx = { sweat: env(n, 3.8, 4.4) }; p.headY -= 0.03 * env(n, 3.4, 4); }
      else if (n < 10.0) { const nod = Math.max(0, Math.sin((n - 6.2) * 5.5)); p = playB([["phone_listen", 6.2, 10, { side: -1, offset: -9 }]], n);
        p.expression = Math.floor(n * 2.4) % 3 === 0 ? "talk" : "smile"; p.headY -= 0.05 * nod; p.lean = -0.04 - 0.06 * nod; p.squash = 1 + 0.02 * (1 - nod); }
      else { p = playB([["phone_listen", 10.0, 11.6, { side: -1, offset: 0.4 }], ["hang_up", 11.6, 14, { side: -1 }]], n); }
      const onEar = n < 11.6 + 0.47, inHand = !onEar && n < 11.6 + 1.2;
      booth = { display: n < 11.6 ? "0,90" : "", card: false, ring: 0, receiverOff: onEar || inHand };
      if (onEar || inHand) phoneAt(s, t, p, items, nodes, inHand);
      nodes.push(<BrunoX key="b" t={t} p={B_BOOTH} pose={p} items={items} />);
      const yaw = yawFor(s, t, B_BOOTH);
      // FX: ringing tone arcs, "Hallo?", the mum bubbles, Bruno's polite line
      if (n < 1.25) { const ph = Math.floor(n * 4) % 2; nodes.push(<Billboard key="arc" p={toWorld(B_BOOTH, yaw, -0.6, 2.15, 0.1)}><Sprite m={ringArcMat()} p={[0, 0, 0]} w={0.42 + 0.06 * ph} h={0.42 + 0.06 * ph} r={Math.PI} /></Billboard>); }
      nodes.push(<Bub key="hallo" p={toWorld(B_BOOTH, yaw, 0.85, 2.85, 0.2)} m={speechMat("Hallo?", "", -1)} k={popK(n, 1.25, 3.0)} w={1.1} h={0.45} />);
      nodes.push(<Bub key="mum1" p={toWorld(B_BOOTH, yaw, -0.75, 2.75, 0.2)} m={speechMat("Ja, bitte?", "lady", 1)} k={popK(n, 3.35, 6.1)} w={1.35} h={0.55} />);
      nodes.push(<Bub key="polite" p={toWorld(B_BOOTH, yaw, 0.95, 2.9, 0.2)} m={speechMat("Guten Tag!\nIst Jens da?", "", -1)} k={popK(n, 6.6, 9.8)} w={1.3} h={0.53} />);
      nodes.push(<Bub key="mum2" p={toWorld(B_BOOTH, yaw, -0.85, 2.8, 0.2)} m={speechMat("Jens ist\nschon weg.", "lady", 1)} k={popK(n, 10.1, 12.5)} w={1.4} h={0.57} />);
      // Wurst outside: sits politely, copies Bruno's nods
      const wnod = n > 6.2 && n < 10 ? Math.max(0, Math.sin((n - 6.2) * 5.5 + 0.6)) : 0;
      nodes.push(<WurstX key="w" t={t} p={[2.7, 0, 2.45]} pose={{ ...wSit(n + 2), head: 0.15 - 0.2 * wnod, ex: n < 10 ? (n > 6.2 ? "happy" : "listening") : "sulky", earN: 0.1 + 0.2 * wnod }} />);
    } else { // high wide: nobody there. People, but no Jens.
      const p = playB([["wait_hips", 12.6, 15.1], ["shrug", 15.1, 17], ["idle", 17, 20]], n);
      p.expression = n < 15.1 ? "curious" : "worried";
      nodes.push(<BrunoX key="b" t={t} p={B_OUT} pose={p} />);
      nodes.push(<WurstX key="w" t={t} p={W_OUT} pose={{ ...clipAt("head_tilt", (n - 12.6) % 2.3), ex: "listening" }} />);
    }
  } else if (id === "map") {
    const yaw = yawFor(s, t, MAP_B);
    let p: Pose, flip = false;
    let mapNode: React.ReactNode = null, sheet: React.ReactNode = null;
    const wurstHidden = n >= 9.75 && n < 11.2;
    const mw = 2.2, mh = 1.56;
    if (n < 2.6) { // "Wo ist der Brunnen? Navi gibt's nicht."
      p = playB([["wait_hips", -1, 0.9], ["phantom_phone", 0.9, 2.6]], n);
    } else if (n < 5.0) { // unfold — riesig
      const steps = [2.85, 3.2, 3.55, 3.9], k = steps.filter((x) => n > x).length;
      const sx = [0.25, 0.5, 0.5, 1, 1][k], sy = [0.25, 0.25, 0.5, 0.5, 1][k];
      const pop = steps.reduce((a, x) => Math.max(a, popK(n, x, x + 0.18)), 0);
      p = playB([["idle", 2.4, 5]], n); p.armL = 0.6 + 0.9 * sx; p.armR = 0.6 + 0.9 * sx; p.holdL = "open"; p.holdR = "open"; p.armLenL = 0.95; p.armLenR = 0.95;
      p.expression = k < 2 ? "curious" : k < 4 ? "surprised" : "stunned"; p.dy -= 0.04 * pop;
      if (k >= 4) p.fx = { mark: 1, markText: "!" };
      const w = mw * sx, h = mh * sy;
      mapNode = <Sheet w={w} h={h} m={mapMat()} p={[0, 0.85 + (1 - sy) * 0.55, 0.22]} r={[0, 0, 0]} disp={(x, y) => [0, 0, 0.05 * Math.sin(x * 3 + n * 6) * pop + 0.03 * Math.sin(y * 4 + x * 2)]} />;
    } else if (n < 8.4) { // pinch-zoom … Papier zoomt nicht
      p = playB([["idle", 4.8, 9]], n); p.armL = 1.3; p.armR = 0.55; p.holdL = "open"; p.holdR = "point"; p.armLenR = 0.8; p.armRFront = true;
      p.expression = n < 7.3 ? "curious" : "annoyed"; p.headTilt = 0.06 * Math.sin(n * 2);
      if (n > 7.3) p.fx = { mark: 1, markText: "?" };
      mapNode = <Sheet w={mw} h={mh} m={mapMat()} p={[0, 0.85, 0.22]} disp={(x, y) => [0, 0, 0.025 * Math.sin(y * 4 + x * 2 + n)]} />;
    } else if (n < 11.2) { // wind: the map wraps over his head; then blows onto Wurst
      if (n < 9.75) {
        const g = env(n, 8.4, 8.75);
        p = playB([["panic_run", 8.4, 10]], n * 0.5); p.dy = Math.max(0, p.dy); p.expression = "panic"; p.dx = 0.25 * Math.sin(n * 4.5);
        mapNode = <Sheet w={mw} h={mh} m={mapMat()} p={[p.dx, lerp(0.85, 1.7, g), lerp(0.22, 0.3, g)]} r={[-0.15 * g, 0, 0.2 * Math.sin(n * 7) * g]}
          disp={(x, y) => [0, -0.08 * g * Math.max(0, y) * Math.sin(n * 9), (0.16 * Math.sin(x * 3.5 - n * 14) + 0.12 * Math.sin(y * 5 + n * 11)) * g - 0.35 * g * Math.max(0, y - 0.3)]} />;
      } else {
        p = playB([["surprised_hop", 9.75, 11.2]], n); p.expression = n < 10.4 ? "surprised" : "worried";
        // flying sheet: from his head to Wurst, turning flat; then lying over her with a moving bump
        const k = sm(env(n, 9.75, 10.35)), a = toWorld(MAP_B, yaw, 0, 1.7, 0.3), b: V3 = [MAP_W[0], 0.02, MAP_W[2]];
        const pos = lerp3(a, b, k); pos[1] += 0.9 * Math.sin(k * Math.PI);
        const bx = k < 1 ? 0 : 0.3 * Math.sin((n - 10.35) * 3.2), by = k < 1 ? 0 : 0.15 * Math.sin((n - 10.35) * 4.1);
        sheet = <Sheet w={mw} h={mh} m={mapMat()} p={pos} r={[-Math.PI / 2 * k, yaw + 0.6 * k, 0]}
          disp={(x, y) => { const d2 = (x - bx) ** 2 + ((y - by) * 1.4) ** 2; const bump = k * 0.55 * Math.exp(-d2 / 0.18); return [0, 0, bump + 0.12 * Math.sin(x * 4 + n * 10) * (1 - k) + 0.02 * Math.sin(x * 9 + y * 7) * k]; }} />;
        if (n > 10.5) nodes.push(<Bub key="wuff" p={[MAP_W[0] + 0.2, 1.05, MAP_W[2] + 0.2]} m={burstMat("Wuff?", "#fff", "#e0302a", -1)} k={popK(n, 10.5, 11.3)} w={0.7} h={0.52} />);
      }
      nodes.push(<Billboard key="wind" p={toWorld(MAP_B, yaw, -1.3 + 0.8 * env(n, 8.2, 9.6), 1.9, 0.3)}><Sprite m={windMat(Math.floor(n * 6) % 3)} p={[0, 0, 0]} w={1.4} h={0.7} /></Billboard>);
    } else { // refolding fails → crumpled ball
      const c = env(n, 11.6, 12.8);
      p = playB([["idle", 11.0, 12.9], ["shrug", 12.9, 15]], n); p.expression = n < 12.0 ? "curious" : n < 12.9 ? "annoyed" : "worried";
      if (n < 12.9) { p.armL = 0.9 - 0.4 * c; p.armR = 0.9 - 0.4 * c; p.holdL = "open"; p.holdR = "open"; }
      const fold = Math.min(3, Math.floor((n - 11.2) / 0.4));
      const sx = [1, 0.62, 0.45, 0.32][fold] * (1 - 0.6 * c), sy = [1, 0.8, 0.55, 0.42][fold] * (1 - 0.6 * c);
      if (c < 1) mapNode = <Sheet w={mw * sx} h={mh * sy} m={mapMat()} p={[0, 1.0, 0.22]} r={[0, 0, [0, 0.25, -0.35, 0.5][fold] + 0.3 * c]}
        disp={(x, y) => [0, 0, (0.05 + 0.3 * c) * Math.sin(x * 11 + y * 7) * Math.cos(y * 9 - x * 3) + 0.12 * (fold % 2) * Math.abs(x)]} />;
      else { const [hx, hy] = rigPoint(p, t, "handR", 0, -0.05); nodes.push(<PaperBall key="ball" p={toWorld(MAP_B, yaw, hx + 0.05, hy + 0.2, 0.18)} s={0.3} spin={n * 2} />); }
    }
    nodes.push(<BrunoX key="b" t={t} p={MAP_B} pose={p} flip={flip} extra={<>
      {mapNode}
      {id === "map" && n >= 5.0 && n < 8.4 && <Sprite m={pinchMat(0.5 + 0.5 * Math.sin((n - 5.0) * 7))} p={[0.25, 1.05, 0.26]} w={0.42} h={0.55} r={-0.2} />}
      {id === "map" && n >= 5.4 && n < 7.3 && Math.sin((n - 5.0) * 7) > 0.3 && <Sprite m={zoomArrowsMat()} p={[0.3, 1.2, 0.27]} w={0.7} h={0.7} />}
    </>} />);
    if (sheet) nodes.push(<React.Fragment key="sheet">{sheet}</React.Fragment>);
    if (!wurstHidden) {
      const wp: Partial<WurstPose> = n < 2.6 ? { ...clipAt("sneak", n, { inPlace: true }), head: -0.35 + 0.05 * Math.sin(n * 9), ex: "listening" }
        : n < 8.4 ? { ...wSit(n - 2.6), head: 0.3, ex: n < 5 ? "surprised" : "neutral" }
        : n < 9.75 ? { ...clipAt("scared", n - 8.4), ex: "scared" }
        : { ...clipAt("trip_over_ears", Math.min(2.1, n - 11.2)), ex: n < 12 ? "dizzy" : "happy" };
      nodes.push(<WurstX key="w" t={t} p={MAP_W} pose={wp} />);
    }
  } else { // busstop
    let bx = 60, door = 0, wheel = 0;
    const STOPX = STOP.pole[0] + 4.3; // bus centre when the front door is at the pole
    if (n < 4.6) bx = 60;
    else if (n < 6.4) { const k = env(n, 4.6, 6.4); bx = STOPX + 36 * Math.pow(1 - k, 2); }
    else if (n < 7.6) { bx = STOPX; door = kf(n, [[6.45, 0], [6.75, 1], [7.2, 1], [7.5, 0]]); }
    else { const k = n - 7.6; bx = STOPX - 2.2 * k * k - 0.5 * k; }
    wheel = -(bx - STOPX) / 0.5;
    bus = <Bus90 p={[bx, 0, STOP.laneZ]} rot={Math.PI} wheel={wheel} door={door} />;
    const PB: V3 = [-2.9, 0, 10.15], PW: V3 = [-3.75, 0, 9.85];
    if (n < 2.4) { // arrives at the stop
      const a: V3 = [1.6, 0, 8.6], k = env(n, 0, 1.9), pos = lerp3(a, PB, k), d = Math.hypot(PB[0] - a[0], PB[2] - a[2]) * k;
      const p = n < 1.9 ? walkP(d) : playB([["point", 1.9, 3.5, { side: -1 }]], n); p.expression = n < 1.9 ? "smile" : "curious";
      nodes.push(<BrunoX key="b" t={t} p={pos} pose={p} flip={n < 1.9 && goesLeft(s, t, a, PB)} />);
      const wa: V3 = [2.4, 0, 8.9], wk = env(n, 0.1, 2.1), wpos = lerp3(wa, PW, wk);
      nodes.push(<WurstX key="w" t={t} p={wpos} pose={n < 2.1 ? clipAt("walk", n, { inPlace: true }) : wSit(n - 2.1)} flip={goesLeft(s, t, wa, PW)} />);
    } else if (n < 4.6) { // taps the paper timetable like a phone
      const p = playB([["dial", 2.2, 3.7, { side: -1 }], ["think", 3.7, 5]], n); p.expression = n < 3.0 ? "curious" : n < 3.7 ? "talk" : "annoyed";
      const yaw = yawFor(s, t, PB), [hx, hy] = rigPoint(p, t, "handL", 0, -0.02);
      nodes.push(<BrunoX key="b" t={t} p={PB} pose={p} />);
      const tap = (n * 3.3) % 1;
      if (n < 3.7 && tap < 0.45) nodes.push(<Billboard key="rip" p={toWorld(PB, yaw, hx, hy, 0.3)}><Sprite m={rippleMat()} p={[0, 0, 0]} w={0.12 + tap * 0.5} h={0.12 + tap * 0.5} /></Billboard>);
      if (n > 3.0 && n < 3.9) nodes.push(<Billboard key="spin" p={toWorld(PB, yaw, -0.55, 2.55, 0.3)}><Sprite m={spinnerMat(Math.floor(n * 10))} p={[0, 0, 0]} w={0.34} h={0.34} /></Billboard>);
      nodes.push(<WurstX key="w" t={t} p={PW} pose={{ ...wSit(n), head: 0.25, ex: "listening" }} />);
    } else if (n < 7.6) { // waits facing us — the bus pulls in behind him
      const p = playB([["wait_hips", 4.4, 6.3], ["shrug", 6.3, 8]], n); p.expression = n < 6.3 ? "neutral" : "worried";
      nodes.push(<BrunoX key="b" t={t} p={PB} pose={p} />);
      const wp = n < 6.2 ? { ...clipAt("idle", n), head: 0.1 } : { ...clipAt("head_tilt", n - 6.2), ex: "surprised" as const };
      nodes.push(<WurstX key="w" t={t} p={PW} pose={wp} />);
      if (n > 6.6 && n < 7.4) nodes.push(<Bub key="ding" p={[STOPX - 4.3, 3.6, STOP.laneZ - 1.4]} m={burstMat("Pssscht!", "#fff", "#2a5ab8")} k={popK(n, 6.6, 7.4)} w={1.2} h={0.9} />);
    } else { // "gerade ist er weg": turns, runs after it, trips
      const run0 = 7.95, trip = 8.85, A: V3 = PB, B: V3 = [-6.2, 0, 10.45];
      const k = env(n, run0, trip), pos = n < run0 ? A : n < trip ? lerp3(A, B, k) : B;
      const p = n < run0 ? playB([["snap_look", 7.5, 8]], n) : n < trip ? runP(k * 3.3) : poseB("trip_fall", (n - trip) + 0.42);
      if (n >= run0 && n < trip) p.expression = "panic";
      nodes.push(<BrunoX key="b" t={t} p={pos} pose={p} flip={n >= run0 && goesLeft(s, t, A, B)} />);
      const WA: V3 = PW, WB2: V3 = [-7.6, 0, 10.6], wk = env(n, 7.8, 9.4), wpos = lerp3(WA, WB2, wk);
      nodes.push(<WurstX key="w" t={t} p={wpos} pose={n < 7.8 ? wSit(n) : n < 9.4 ? clipAt("run", n, { inPlace: true }) : clipAt("bark", (n - 9.4) % 0.9)} flip={goesLeft(s, t, WA, WB2)} />);
      if (n > 8.95) nodes.push(<Bub key="wuff" p={[WB2[0], 1.2, WB2[2] + 0.2]} m={burstMat("Wuff!", "#fff", "#e0302a", 1)} k={popK(n, 8.95, 10)} w={0.75} h={0.56} />);
    }
  }
  const lightT: V3 = id === "map" ? [-5, 0, 3] : id === "busstop" ? [-2, 0, 10] : [3, 0, 1.5];
  return <>
    <Lights L={L} target={lightT} />
    <TodSky L={L} t={t} />
    <MarketSquare t={t} hh={16} mm={id === "busstop" ? 12 : id === "map" ? 8 : 5} carX={-30 + ((t - 19) * 2.2) % 60} />
    <FrontStreet />
    <PhoneBooth p={BOOTH_P} display={booth.display} card={booth.card} ring={booth.ring} t={t} receiverOff={booth.receiverOff} />
    {bus}
    {nodes}
  </>;
};
void lerp3;

export const TownSets: React.FC<{ t: number }> = ({ t }) => (<>
  <Root id="town"><TownWorld t={t} /></Root>
  <Root id="bakery"><BakeryWorld t={t} /></Root>
</>);
