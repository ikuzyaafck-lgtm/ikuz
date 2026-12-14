// Bruno animation gallery — owned by the bruno agent ONLY.
// KIT showreel part 1 (0–20 s): every clip of characters/anim/bruno.ts on two "shelf walls" of
// floating grass slabs (12 clips each, labelled), then a chained mini story built with play().
//   wall A  (set-local x =   0): shot bruno_a  0.0– 7.5 s
//   wall B  (set-local x =  40): shot bruno_b  7.5–15.0 s
//   story   (set-local x =  80): shot bruno_story 15.0–20.0 s
import * as THREE from "three";
import React, { useMemo } from "react";
import { setGroups, setOrigin } from "../shared/registry";
import { Bruno } from "../characters/anim/Bruno";
import { CLIPS, ClipName, ClipOpts, play } from "../characters/anim/bruno";

export const HAZE = 0.15;
export const FOG: THREE.Fog | null = null;

export const WALL_A: ClipName[] = ["idle", "talk", "wave", "walk", "run", "panic_run", "jump", "salto", "surprised_hop", "crouch", "sit", "celebrate"];
export const WALL_B: ClipName[] = ["trip_fall", "slip", "bump", "scared", "facepalm", "shrug", "think", "point", "dizzy", "laugh", "sneeze", "lean_listen"];
export const CELL = { w: 3.5, h: 4.7, cols: 3, rows: 4 };
export const WALL_X = { a: 0, b: 40, story: 80 };
/** cell centre (set-local, wall-relative): row 0 = top */
export const cellPos = (i: number): [number, number] => {
  const c = i % CELL.cols, r = Math.floor(i / CELL.cols);
  return [(c - (CELL.cols - 1) / 2) * CELL.w, (CELL.rows - 1 - r) * CELL.h];
};

// ------------------------------------------------------------- materials / textures (cached)
const M = new Map<string, any>();
const memo = <T,>(k: string, f: () => T): T => { if (!M.has(k)) M.set(k, f()); return M.get(k); };
const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const skyMat = () => memo("sky", () => new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(64, 512, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#3d7fd6"); g.addColorStop(0.55, "#8fc0f0"); g.addColorStop(1, "#e4f1fb");
  c.fillStyle = g; c.fillRect(0, 0, 64, 512); }), color: new THREE.Color(0.78, 0.78, 0.78) }));
const cloudMat = () => memo("cloud", () => new THREE.MeshBasicMaterial({ toneMapped: false, alphaTest: 0.5, color: new THREE.Color(0.84, 0.84, 0.84), map: canvasTex(256, 128, (c) => {
  c.fillStyle = "#ffffff"; c.beginPath(); for (const [x, y, r] of [[70, 84, 40], [120, 64, 52], [175, 80, 40], [210, 94, 26], [40, 98, 24]] as const) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } c.fill();
  c.fillRect(40, 90, 180, 30); }) }));
const grassMat = () => memo("grassTop", () => new THREE.MeshStandardMaterial({ color: "#7fc25a", roughness: 1 }));
const soilMat = () => memo("soil", () => new THREE.MeshStandardMaterial({ roughness: 1, map: canvasTex(512, 64, (c) => {
  c.fillStyle = "#8a5a36"; c.fillRect(0, 0, 512, 64);
  c.fillStyle = "#6fb24c"; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= 512; x += 16) c.lineTo(x + 8, 12 + (x % 32 ? 6 : 0)); c.lineTo(512, 0); c.fill(); // grass fringe
  c.fillStyle = "#74492a"; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((i * 97) % 512, 28 + (i * 37) % 30, 3 + (i % 3), 0, 7); c.fill(); }
}) }));
/** label plate: navy plate, yellow clip name + grey duration */
const labelMat = (name: string, sub: string) => memo("lab|" + name + sub, () => new THREE.MeshBasicMaterial({ toneMapped: false, alphaTest: 0.5, color: new THREE.Color(0.8, 0.8, 0.8), map: canvasTex(640, 128, (c) => {
  c.fillStyle = "#000"; c.beginPath(); c.roundRect(2, 2, 636, 124, 30); c.fill();
  c.fillStyle = "#1d2a52"; c.beginPath(); c.roundRect(10, 10, 620, 108, 24); c.fill();
  c.textBaseline = "middle"; c.textAlign = "center";
  let fs = 64; c.font = `900 ${fs}px Arial Black, Arial`;
  const full = name.toUpperCase(); while (c.measureText(full).width > (sub ? 420 : 590) && fs > 20) { fs -= 2; c.font = `900 ${fs}px Arial Black, Arial`; }
  const nw = c.measureText(full).width; c.font = `700 38px Arial`; const sw = sub ? c.measureText(sub).width + 22 : 0;
  const x0 = 320 - (nw + sw) / 2;
  c.font = `900 ${fs}px Arial Black, Arial`; c.fillStyle = "#ffd21e"; c.textAlign = "left"; c.fillText(full, x0, 67);
  if (sub) { c.font = `700 38px Arial`; c.fillStyle = "#b8c4e4"; c.fillText(sub, x0 + nw + 22, 69); }
}) }));
const postMat = () => memo("post", () => new THREE.MeshStandardMaterial({ color: "#d9d2c0", roughness: 0.9 }));
const stripeMat = () => memo("stripe", () => new THREE.MeshStandardMaterial({ color: "#d8402e", roughness: 0.9 }));
const crateMat = () => memo("crate", () => new THREE.MeshStandardMaterial({ roughness: 1, map: canvasTex(128, 128, (c) => {
  c.fillStyle = "#c48a4c"; c.fillRect(0, 0, 128, 128); c.strokeStyle = "#7a4e26"; c.lineWidth = 8; c.strokeRect(4, 4, 120, 120);
  c.lineWidth = 5; for (const y of [44, 84]) { c.beginPath(); c.moveTo(8, y); c.lineTo(120, y); c.stroke(); } }) }));
const bubbleMat = (txt: string) => memo("bub|" + txt, () => new THREE.MeshBasicMaterial({ toneMapped: false, alphaTest: 0.5, color: new THREE.Color(0.8, 0.8, 0.8), map: canvasTex(256, 160, (c) => {
  c.fillStyle = "#000"; c.beginPath(); c.ellipse(128, 70, 120, 62, 0, 0, 7); c.moveTo(60, 110); c.lineTo(40, 156); c.lineTo(100, 120); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.ellipse(128, 70, 110, 52, 0, 0, 7); c.moveTo(66, 108); c.lineTo(50, 142); c.lineTo(98, 114); c.fill();
  c.fillStyle = "#111"; c.font = "900 52px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, 128, 72); }) }));

const fmt = (n: ClipName) => { const c = CLIPS[n]; return c.loop ? `loop ${c.duration}s` : `${c.duration}s`; };

/** one floating grass slab (a row of the wall) */
const Slab: React.FC<{ y: number; w: number }> = ({ y, w }) => (
  <group position={[0, y, 0]}>
    <mesh position={[0, -0.03, 0]} material={grassMat()} receiveShadow><boxGeometry args={[w, 0.06, 2.0]} /></mesh>
    <mesh position={[0, -0.34, 0]} material={soilMat()} receiveShadow castShadow><boxGeometry args={[w, 0.56, 2.0]} /></mesh>
  </group>
);

/** one labelled cell playing a clip on repeat (one-shots pause 0.7 s between runs) */
const Cell: React.FC<{ name: ClipName; x: number; y: number; t: number; i: number }> = ({ name, x, y, t, i }) => {
  const c = CLIPS[name];
  const cycle = c.loop ? c.duration : c.duration + 0.7;
  const lt = ((t + i * 0.37) % cycle + cycle) % cycle; // stagger the cells a little
  const o: ClipOpts = {};
  let bx = 0;
  const extra: React.ReactNode[] = [];
  if (name === "bump") { bx = -0.5; extra.push(<group key="post" position={[0.62, 0, -0.1]}>
    <mesh position={[0, 1.2, 0]} material={postMat()} castShadow receiveShadow><boxGeometry args={[0.22, 2.4, 0.4]} /></mesh>
    {[0.5, 1.3, 2.1].map((yy) => <mesh key={yy} position={[0, yy, 0]} material={stripeMat()}><boxGeometry args={[0.23, 0.3, 0.41]} /></mesh>)}</group>); }
  if (name === "lean_listen") { bx = -0.45; extra.push(<mesh key="wuff" position={[0.95, 0.55 + (lt < 0.6 ? 0.06 * Math.sin(lt * 40) : 0), 0.3]} material={bubbleMat("Wuff!")} userData={{ cutout: true }} visible={lt < 1.6} ><planeGeometry args={[0.9, 0.56]} /></mesh>); }
  if (name === "point") bx = -0.35;
  if (name === "trip_fall") bx = -1.25; // falls to the right, ~2.6 long
  if (name === "slip") bx = 0.55;       // lands on his back, head to the left
  return (
    <group position={[x, y, 0]}>
      <Bruno t={lt} clip={name} opts={o} position={[bx, 0, 0]} />
      {extra}
      <mesh position={[0, -0.33, 1.012]} material={labelMat(name, fmt(name))} userData={{ cutout: true }}><planeGeometry args={[2.75, 0.55]} /></mesh>
    </group>
  );
};

const Wall: React.FC<{ x: number; clips: ClipName[]; t: number }> = ({ x, clips, t }) => {
  const W = CELL.w * CELL.cols + 0.6;
  return (
    <group position={[x, 0, 0]}>
      {Array.from({ length: CELL.rows }).map((_, r) => <Slab key={r} y={(CELL.rows - 1 - r) * CELL.h} w={W} />)}
      {clips.map((n, i) => { const [cx, cy] = cellPos(i); return <Cell key={n} name={n} x={cx} y={cy} t={t} i={i} />; })}
    </group>
  );
};

const Sky: React.FC<{ x: number }> = ({ x }) => (
  <group position={[x, 0, 0]}>
    <mesh position={[0, 7, -14]} material={skyMat()}><planeGeometry args={[60, 60]} /></mesh>
    {[[-9, 15, 1.4], [7, 12.5, 1.1], [-5, 4, 0.9], [10, 1, 1.3], [-11, -3, 1.0], [3, 18.5, 0.8]].map(([cx, cy, s], i) =>
      <mesh key={i} position={[cx, cy, -12]} material={cloudMat()}><planeGeometry args={[4 * s, 2 * s]} /></mesh>)}
  </group>
);

/** the story stage: one Bruno, a chained sequence via play() */
export const STORY: Parameters<typeof play>[0] = [["walk", 0, 0.9, { move: true }], ["trip_fall", 0.9, 4.15], ["shrug", 4.15, 6]];
const Story: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - 15;
  const p = play(STORY, Math.max(0, lt));
  return (
    <group position={[WALL_X.story, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={grassMat()} receiveShadow><planeGeometry args={[40, 30]} /></mesh>
      <mesh position={[0, 7, -14]} material={skyMat()}><planeGeometry args={[60, 30]} /></mesh>
      {[[-6, 5.5, 1.3], [5, 7, 1.0], [0, 9.5, 0.8]].map(([cx, cy, s], i) => <mesh key={i} position={[cx, cy, -12]} material={cloudMat()}><planeGeometry args={[4 * s, 2 * s]} /></mesh>)}
      <Bruno t={lt} pose={p} position={[-2.4, 0, 0]} />
      <mesh position={[0, 3.55, -0.5]} material={labelMat("play(walk → trip_fall → shrug)", "")} userData={{ cutout: true }}><planeGeometry args={[3.9, 0.78]} /></mesh>
    </group>
  );
};

export const BrunoGallery: React.FC<{ t: number }> = ({ t }) => {
  const o = setOrigin("bruno");
  const sun = useMemo(() => { const l = new THREE.DirectionalLight("#fff4e0", 2.2); l.castShadow = true; l.shadow.mapSize.set(2048, 2048);
    const c = l.shadow.camera as THREE.OrthographicCamera; c.left = -9; c.right = 9; c.top = 13; c.bottom = -13; c.near = 1; c.far = 80; l.shadow.bias = -0.0008; l.shadow.normalBias = 0.02; return l; }, []);
  // aim the shadow frustum at the wall that is on screen
  const cx = t < 7.5 ? WALL_X.a : t < 15 ? WALL_X.b : WALL_X.story, cy = t < 15 ? 7 : 1.5;
  sun.position.set(cx - 6, cy + 14, 16); sun.target.position.set(cx, cy, 0);
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set("bruno", g); }}>
    <hemisphereLight args={["#e4efff", "#7a8a5a", 1.05]} />
    <primitive object={sun} /><primitive object={sun.target} />
    <Sky x={WALL_X.a} /><Sky x={WALL_X.b} />
    <Wall x={WALL_X.a} clips={WALL_A} t={t} />
    <Wall x={WALL_X.b} clips={WALL_B} t={t} />
    <Story t={t} />
  </group>;
};
