// Wurst gallery — owned by the wurst agent ONLY. Set "wurst", showreel window 20–35 s.
//   wurst_intro  20.0–22.5  Wurst runs in beside Bruno, double "Wuff!", tail wag, name plate
//   wurst_wall   22.5–30.5  the clip library: 2 columns x 11 rows of labelled cells, camera scrolls down
//   wurst_ritual 30.5–35.0  END RITUAL: Wurst barks, Bruno bends down to listen, straightens up
//                           (VO: "Sie sagt, ihr sollt abonnieren")
import * as THREE from "three";
import React, { useMemo } from "react";
import { setGroups, setOrigin } from "../../shared/registry";
import { Character } from "../Character";
import { Bruno as BrunoA } from "../anim/Bruno";
import type { CharacterKind, Expression } from "../draw";
import { Wurst, CapProp } from "./Wurst";
import { ClipName, ClipOpts, CLIP_INFO, WurstPose, chain, kf, loopClip, clipAt } from "./anim";

export const HAZE = 0.12;
export const FOG: THREE.Fog | null = null;

const T_INTRO = 20, T_WALL = 22.5, T_RIT = 30.5, T_END = 35;
/** set-local layout */
export const WALL_X = 30, ROW_H = 1.45, COL_W = 1.75, ROWS = 11, DS = 0.72; // DS = Wurst scale on the wall
export const rowFloor = (r: number) => (ROWS - 1 - r) * ROW_H;

// ---------------------------------------------------------------- small helpers
const memo = new Map<string, any>();
const M = <T,>(k: string, f: () => T): T => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };
const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
/** opaque cut-out sign material (alphaTest, never `transparent` — PLAYBOOK §21A) */
const signMat = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => M(`sign|${key}`, () =>
  new THREE.MeshBasicMaterial({ map: canvasTex(w, h, draw), alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false }));
const paint = (c: string) => M(`paint|${c}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }));

/** small label plate: black rim, yellow plate, name + duration */
const Label: React.FC<{ p: [number, number, number]; text: string; sub?: string; h?: number }> = ({ p, text, sub = "", h = 0.2 }) => {
  const W = 900, H = 128;
  const mat = signMat(`lab|${text}|${sub}`, W, H, (c) => {
    c.font = "900 76px Arial Black, Arial"; const tw = c.measureText(text).width; c.font = "700 54px Arial"; const sw = sub ? c.measureText(sub).width + 24 : 0;
    const w = Math.min(W - 8, tw + sw + 60);
    c.fillStyle = "#000"; c.beginPath(); c.roundRect(4, 4, w, H - 8, 28); c.fill();
    c.fillStyle = "#ffd21e"; c.beginPath(); c.roundRect(14, 14, w - 20, H - 28, 20); c.fill();
    c.fillStyle = "#111"; c.textBaseline = "middle"; c.font = "900 76px Arial Black, Arial"; c.fillText(text, 32, H / 2 + 3);
    if (sub) { c.font = "700 54px Arial"; c.fillStyle = "#6a4a10"; c.fillText(sub, 32 + tw + 22, H / 2 + 4); }
  });
  const w = h * W / H;
  return <mesh position={[p[0] + w / 2, p[1], p[2]]} material={mat} userData={{ cutout: true }}><planeGeometry args={[w, h]} /></mesh>;
};
/** big title plate */
const Title: React.FC<{ p: [number, number, number]; text: string; sub: string; w?: number }> = ({ p, text, sub, w = 1.3 }) => {
  const W = 1024, H = 400;
  const mat = signMat(`title|${text}|${sub}`, W, H, (c) => {
    c.fillStyle = "#000"; c.beginPath(); c.roundRect(4, 4, W - 8, H - 8, 56); c.fill();
    c.fillStyle = "#e0302a"; c.beginPath(); c.roundRect(22, 22, W - 44, H - 44, 42); c.fill();
    c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
    c.font = "900 190px Arial Black, Arial"; c.lineWidth = 26; c.strokeStyle = "#000"; c.strokeText(text, W / 2, 165); c.fillStyle = "#ffd21e"; c.fillText(text, W / 2, 165);
    c.font = "800 64px Arial"; c.fillStyle = "#fff"; c.fillText(sub, W / 2, 312);
  });
  return <mesh position={p} material={mat} userData={{ cutout: true }}><planeGeometry args={[w, w * H / W]} /></mesh>;
};
/** comic "Wuff!" burst bubble; k = 0..1 pop scale */
const Bubble: React.FC<{ p: [number, number, number]; text: string; k: number; size?: number; tail?: 1 | -1 }> = ({ p, text, k, size = 0.62, tail = 1 }) => {
  const W = 512, H = 384;
  const mat = signMat(`bub|${text}|${tail}`, W, H, (c) => {
    const burst = (r0: number, r1: number) => { c.beginPath(); const n = 14; for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? r0 : r1; const x = W / 2 + Math.cos(a) * r * 1.3, y = H / 2 - 20 + Math.sin(a) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); };
    c.fillStyle = "#000"; burst(118, 156); c.fill();
    c.fillStyle = "#fff"; burst(104, 140); c.fill();
    // little tail toward the speaker
    c.fillStyle = "#000"; c.beginPath(); c.moveTo(W / 2 - tail * 40, H / 2 + 80); c.lineTo(W / 2 - tail * 150, H - 8); c.lineTo(W / 2 + tail * 10, H / 2 + 90); c.fill();
    c.font = "900 96px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#e0302a"; c.lineWidth = 14; c.strokeStyle = "#000"; c.lineJoin = "round";
    c.strokeText(text, W / 2, H / 2 - 16); c.fillText(text, W / 2, H / 2 - 16);
  });
  if (k <= 0.01) return null;
  const pop = k < 1 ? 1 + Math.sin(k * Math.PI) * 0.25 : 1;
  const s = size * Math.min(1, k * 1.6) * pop;
  return <mesh position={p} scale={[s, s * H / W, 1]} material={mat} userData={{ cutout: true }}><planeGeometry args={[1, 1]} /></mesh>;
};
/** bubble pop-in envelope for a "say" window */
const sayK = (t: number, t0: number, t1: number) => t < t0 || t > t1 ? 0 : Math.min(1, (t - t0) / 0.12, (t1 - t) / 0.1);

/** Bruno leaning around the hips (copied pattern from jump_reference's Actor); scale s */
const Bruno: React.FC<{ p: [number, number, number]; s?: number; lean?: number; ex: Expression; armL?: number; armR?: number; tilt?: number; t: number; kind?: CharacterKind; sy?: number }> =
  ({ p, s = 1, lean = 0, ex, armL = 0.15, armR = 0.15, tilt = 0, t, kind = "bruno", sy = 1 }) => (
  <group position={p}>
    <group position={[0, 1.1 * s, 0]} rotation={[0, 0, lean]}>
      <group position={[0, -1.1 * s, 0]} scale={[1, sy, 1]}>
        <Character kind={kind} position={[0, 0, 0]} scale={s} expression={ex} armL={armL} armR={armR} headTilt={tilt} bounce={t * 1.6} />
      </group>
    </group>
  </group>
);

const Key: React.FC<{ p: [number, number, number]; target: [number, number, number]; size: number; intensity?: number }> = ({ p, target, size, intensity = 2.2 }) => {
  const l = useMemo(() => { const l = new THREE.DirectionalLight("#fff4e4", intensity); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; l.shadow.radius = 3;
    const c = l.shadow.camera as THREE.OrthographicCamera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 0.5; c.far = 80; return l; }, [size, intensity]);
  return <><primitive object={l} position={p} /><primitive object={l.target} position={target} /></>;
};

// ---------------------------------------------------------------- the clip wall
type Cell = { clip: ClipName; label: string; col: 0 | 1; row: number; span?: 2; opts?: ClipOpts; x?: number; flip?: boolean; extra?: "bruno_hide" | "bruno_cap" | "step" | "door" };
const CELLS: Cell[] = [
  { clip: "idle", label: "idle", col: 0, row: 0 }, { clip: "walk", label: "walk", col: 1, row: 0 },
  { clip: "run", label: "run", col: 0, row: 1 }, { clip: "bark", label: "bark", col: 1, row: 1 },
  { clip: "bark", label: "bark x2", col: 0, row: 2, opts: { variant: "double" } }, { clip: "tail_wag", label: "tail_wag", col: 1, row: 2 },
  { clip: "head_tilt", label: "head_tilt", col: 0, row: 3 }, { clip: "proud", label: "proud", col: 1, row: 3 },
  { clip: "scared", label: "scared", col: 0, row: 4, span: 2, extra: "bruno_hide", x: -0.5, opts: { hideX: 1.05 } },
  { clip: "hide_paws", label: "hide_paws", col: 1, row: 4 }, { clip: "sneak", label: "sneak", col: 1, row: 5, x: -0.25 },
  { clip: "trip_over_ears", label: "trip_over_ears", col: 0, row: 6, x: -0.15, opts: { inPlace: true } }, { clip: "roll_down", label: "roll_down", col: 1, row: 6, opts: { inPlace: true } },
  { clip: "fail_jump", label: "fail_jump", col: 0, row: 7, x: -0.3, extra: "step" }, { clip: "stuck_in_door", label: "stuck_in_door", col: 1, row: 7, x: -0.42, extra: "door" },
  { clip: "sulk", label: "sulk", col: 0, row: 8 }, { clip: "steal_cap", label: "steal_cap", col: 1, row: 8, span: 2, extra: "bruno_cap", x: 0.05, flip: true, opts: { runDist: 0.55 } },
  { clip: "sleep", label: "sleep", col: 0, row: 9 },
  { clip: "salto_fail", label: "salto_fail", col: 0, row: 10, x: 0.1 }, { clip: "stretch", label: "stretch", col: 1, row: 10, x: 0.15, opts: { inPlace: true } },
];
const cellLen = (c: Cell) => CLIP_INFO[c.clip].dur * (c.opts?.variant === "double" ? 1.45 : 1);
/** pose of a wall cell at wall-local time tc (looped, with a hold on one-shot clips) */
function cellPose(c: Cell, tc: number): { pose: WurstPose; lt: number } {
  const d = cellLen(c), L = CLIP_INFO[c.clip].loop ? d : d + 0.7, lt = ((tc % L) + L) % L;
  return { pose: clipAt(c.clip, lt, { inPlace: true, ...c.opts }), lt };
}
const colX = (col: number) => WALL_X + (col === 0 ? -COL_W / 2 : COL_W / 2);

const WallCell: React.FC<{ c: Cell; i: number; t: number }> = ({ c, i, t }) => {
  const tc = t - T_WALL + 0.6 + i * 0.41;
  const { pose, lt } = cellPose(c, tc);
  const cx = colX(c.col), fy = rowFloor(c.row + (c.span === 2 ? 1 : 0)), top = rowFloor(c.row) + ROW_H;
  const dx = cx + (c.x ?? 0);
  const extras: React.ReactNode[] = [];
  if (c.extra === "bruno_hide") { // Bruno stands, Wurst dashes behind his (thin) leg
    const look = lt > 0.3 ? -0.18 : 0;
    extras.push(<Bruno key="b" p={[dx + 1.05 * DS, fy, 0.18]} s={DS} ex={lt < 0.3 ? "neutral" : lt < 1.2 ? "surprised" : "worried"} tilt={look} armL={0.3} armR={0.15} t={t} />);
  }
  if (c.extra === "bruno_cap") { // Bruno bends down, his cap falls, she snaps it and runs off
    const bx = cx - 0.5, lean = -kf(lt, [[0, 0], [0.2, 0.42], [0.7, 0.42], [0.95, 0.05]]);
    const capGone = lt > 0.22;
    const fall = Math.min(1, Math.max(0, (lt - 0.22) / 0.4));
    const nose: [number, number] = [dx - 0.68 * DS, fy + 0.06];
    const cs: [number, number] = [bx + 0.36, fy + 1.55 * DS + 0.2];
    if (capGone && lt < 0.7) extras.push(<CapProp key="cap" position={[cs[0] + (nose[0] - cs[0]) * fall, cs[1] + (nose[1] - cs[1]) * fall * fall + 0.05, 0.12]} rot={fall * 2.5} k={1.8} scale={DS} />);
    extras.push(<Bruno key="b" p={[bx, fy, -0.12]} s={DS} lean={lean} kind={capGone ? "bruno_nocap" : "bruno"} ex={lt < 0.22 ? "smile" : lt < 0.7 ? "surprised" : "shocked"}
      armR={lt > 0.7 ? 1.2 + Math.sin(lt * 14) * 0.3 : 0.4} armL={lt > 0.7 ? 2.4 : 0.2} tilt={lean * 0.5} t={t} />);
  }
  if (c.extra === "step") extras.push(<mesh key="st" position={[dx + 1.02 * DS + 0.35, fy + 0.4 * DS / 2, 0]} material={paint("#c98a4a")} castShadow receiveShadow><boxGeometry args={[0.7, 0.4 * DS, 0.7]} /></mesh>);
  if (c.extra === "door") { // a wall with a dog flap, seen from the side: a post in front of her middle
    const px = dx + 0.47 * DS;
    extras.push(<group key="door"><mesh position={[px, fy + 0.62, 0.24]} material={paint("#8a6a4e")} castShadow><boxGeometry args={[0.16, 1.24, 0.1]} /></mesh>
      <mesh position={[px, fy + 0.22 * DS, 0.3]} material={paint("#5a4030")}><boxGeometry args={[0.2, 0.42 * DS, 0.02]} /></mesh></group>);
  }
  return (
    <group>
      <Wurst position={[dx, fy, 0]} scale={DS} pose={pose} flip={c.flip} clock={t + i * 0.7} />
      {pose.say && <Bubble p={[dx + (c.flip ? -1 : 1) * 0.55, fy + 0.85, 0.3]} text={pose.say === "Zzz" ? "Zzz" : "Wuff!"} k={1} size={0.5} tail={c.flip ? -1 : 1} />}
      <Label p={[cx - COL_W / 2 + 0.06, fy - 0.135, 0.62]} text={c.label} sub={`${cellLen(c).toFixed(1)} s`} h={0.24} />
      {extras}
    </group>
  );
};

const Wall: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <Key p={[WALL_X - 4, 14, 10]} target={[WALL_X, 7, 0]} size={10} intensity={2.0} />
    {/* backdrop + shelves + column divider */}
    <mesh position={[WALL_X, rowFloor(0) / 2 + 1, -0.6]} material={paint("#4a5ab0")} receiveShadow><planeGeometry args={[12, ROWS * ROW_H + 8]} /></mesh>
    {Array.from({ length: ROWS * 2 }).map((_, i) => {
      const r = i >> 1, col = i & 1;
      if (CELLS.some((c) => c.span === 2 && c.col === col && c.row === r)) return null; // inside a tall cell
      return <mesh key={i} position={[colX(col), rowFloor(r) - 0.05, 0]} material={paint(r % 2 ? "#e8c27a" : "#f0d08e")} receiveShadow castShadow><boxGeometry args={[COL_W + 0.02, 0.1, 1.2]} /></mesh>;
    })}
    <mesh position={[WALL_X, rowFloor(0) / 2 + 0.6, -0.4]} material={paint("#2e3a80")}><boxGeometry args={[0.05, ROWS * ROW_H + 1, 0.3]} /></mesh>
    {CELLS.map((c, i) => <WallCell key={i} c={c} i={i} t={t} />)}
  </group>
);

// ---------------------------------------------------------------- intro + end ritual stage
const introWurst = chain([{ clip: "run", dur: 0.72 }, { clip: "bark", opts: { variant: "double" }, dur: 1.3, blend: 0.2 }, { clip: "tail_wag", dur: 3 }]);
const ritualWurst = chain([{ clip: "tail_wag", dur: 0.45 }, { clip: "bark", dur: 0.9 }, { clip: "head_tilt", dur: 0.5, blend: 0.2 }, { clip: "bark", dur: 1.3, opts: { variant: "double" } }, { clip: "proud", dur: 3 }]);

const Stage: React.FC<{ t: number }> = ({ t }) => {
  const intro = t < T_WALL + 0.3;
  const u = intro ? t - T_INTRO : t - T_RIT;
  // --- Wurst
  const wp = intro ? introWurst(u) : ritualWurst(u);
  const wx = intro ? -1.5 : 0.22, wz = 0.3;
  // --- Bruno
  let lean = 0, ex: Expression = "smile", armL = 0.15, armR = 0.15, tilt = 0, sy = 1;
  if (intro) { ex = u < 0.8 ? "neutral" : u < 1.1 ? "surprised" : "grin"; tilt = -0.12 * Math.min(1, u); armR = u > 1.2 ? 0.5 : 0.15; }
  else {
    const bend = kf(u, [[1.15, 0], [1.6, 1], [2.95, 1], [3.35, 0]]);
    lean = -0.24 * bend; tilt = -0.3 * bend + (u > 1.6 && u < 2.95 ? Math.sin(u * 9) * 0.04 : 0); sy = 1 - 0.09 * bend;
    armR = 0.15 + bend * 2.2; armL = 0.15 + bend * 0.05;
    ex = u < 0.5 ? "smile" : u < 1.15 ? "surprised" : u < 2.95 ? "neutral" : u < 3.45 ? "smug" : "talk";
    if (u > 3.45) { armL = 0.35 + Math.max(0, Math.sin((u - 3.45) * 3)) * 0.25; armR = 0.9; }
  }
  const bark = wp.say ? 1 : 0;
  return (
    <group>
      <Key p={[-4, 9, 7]} target={[0, 0.8, 0]} size={5} intensity={2.3} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} material={paint("#8fb26e")} receiveShadow><planeGeometry args={[30, 20]} /></mesh>
      <mesh position={[0, 4, -5]} material={paint("#6a8ad8")}><planeGeometry args={[30, 12]} /></mesh>
      {/* a few soft props so the stage is not empty: hedge + fence */}
      {[-3.2, -1.6, 0, 1.6, 3.2].map((x, i) => <mesh key={i} position={[x, 0.5, -3.2]} material={paint("#4e8a4a")} castShadow><sphereGeometry args={[0.95, 16, 12]} /></mesh>)}
      {Array.from({ length: 13 }).map((_, i) => <mesh key={`f${i}`} position={[-3.6 + i * 0.6, 0.55, -2.2]} material={paint("#f3ead8")} castShadow><boxGeometry args={[0.12, 1.1, 0.06]} /></mesh>)}
      <mesh position={[0, 0.8, -2.2]} material={paint("#f3ead8")} castShadow><boxGeometry args={[8, 0.1, 0.05]} /></mesh>
      {intro ? <Bruno p={[-0.62, 0, -0.25]} lean={lean} ex={ex} armL={armL} armR={armR} tilt={tilt} sy={sy} t={t} />
        : <BrunoA t={t} clip="lean_listen" start={T_RIT + 0.4} opts={{ side: 1 }} position={[-0.66, 0, -0.25]} />}
      <Wurst position={[wx, 0, wz]} pose={wp} flip={!intro} clock={t} />
      <Bubble p={intro ? [wx + wp.x + 0.42, 1.2, wz + 0.4] : [wx + 0.42, 2.0, wz + 0.4]} text="Wuff!" k={bark} size={0.62} tail={intro ? 1 : -1} />
      {intro && <Title p={[0.5, 2.5, -0.1]} text="WURST" sub="Dackel · bellt nur" w={1.05 * Math.min(1, Math.max(0.001, (u - 0.25) / 0.2))} />}
    </group>
  );
};

export const WurstGallery: React.FC<{ t: number }> = ({ t }) => {
  const o = setOrigin("wurst");
  const live = t > T_INTRO - 1 && t < T_END + 1; // only build the heavy wall while it can be on screen
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set("wurst", g); }}>
    <hemisphereLight args={["#dfe8ff", "#7a6a58", 1.15]} />
    {live && <Stage t={t} />}
    {live && t > T_WALL - 0.6 && t < T_RIT + 0.6 && <Wall t={t} />}
  </group>;
};
