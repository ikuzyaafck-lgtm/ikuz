// YARD set (agent "yard" ONLY): a 90s German Hinterhof between apartment blocks with a fenced Bolzplatz
// (red cinder pitch, two small goals), street lamps that switch on, lit windows with curtains, balconies
// with satellite dishes / laundry / flower boxes, garages, Teppichstange, sandbox, bikes, bins, a low wall.
// All set-local coordinates. Light comes from src/shared/tod.ts (passed in as L).
import * as THREE from "three";
import React, { useMemo } from "react";
import { paint, wood } from "../materials";
import { GeoBuilder, V3, board, rng, slabs } from "../kit/build";
import { buildBike, buildBench } from "../kit/street";
import { KitModel } from "../kit/assets";
import { Merged, Billboard, Car90, CAR_COLS } from "../s90/town_props";
import type { Light } from "../shared/tod";

const P = (c: string, o: any = {}) => paint(c, { raw: true, ...o });
export const LAYOUT = {
  pitch: { x0: -9.5, x1: 9.5, z0: -14.5, z1: -1.5, cz: -8 },
  wall: { x0: -4.6, x1: 4.6, z0: 1.85, z1: 2.5, h: 0.82 },
  gate: [-6.6, -4.6] as [number, number],
};
/** street lamps: [x, z]; order = switch-on order */
export const LAMPS: [number, number][] = [[-10.5, 0.4], [-2.8, 0.7], [5.4, 0.7], [12.2, 0.4], [-10.6, -16.3], [10.6, -16.3]];
export const LAMP_H = 4.7;

// ------------------------------------------------------------------ window materials (own: never shared with other sets)
const winTex = (key: string, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void) => {
  const cv = document.createElement("canvas"); cv.width = 96; cv.height = 128; draw(cv.getContext("2d")!, 96, 128);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; void key; return t;
};
const cross = (c: CanvasRenderingContext2D, W: number, H: number, col = "#f4efe2") => {
  c.fillStyle = col; c.fillRect(W / 2 - 4, 0, 8, H); c.fillRect(0, H * 0.36 - 4, W, 8);
  c.fillRect(0, 0, W, 6); c.fillRect(0, H - 6, W, 6); c.fillRect(0, 0, 6, H); c.fillRect(W - 6, 0, 6, H);
};
/** lit window colours: warm yellow, orange, pink lamp, TV blue */
const LIT = ["#ffd27a", "#ffae5a", "#ffc0a0", "#9ac8ff"];
const CURT = ["#f8f0d8", "#f0a080", "#e8e0b0", "#c8d8f0"];
let _win: { lit: THREE.MeshStandardMaterial[][]; dark: THREE.MeshStandardMaterial } | null = null;
export function winMats() {
  if (_win) return _win;
  const lit = [0, 1, 2].map((g) => LIT.map((col, i) => {
    const t = winTex(`lit${i}`, (c, W, H) => {
      const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, col); gr.addColorStop(1, new THREE.Color(col).multiplyScalar(0.75).getStyle()); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      c.fillStyle = CURT[(i + g) % 4]; // curtains drawn to the sides + a ruffled valance
      c.beginPath(); c.moveTo(0, 0); c.lineTo(26, 0); c.quadraticCurveTo(12, H * 0.6, 22, H); c.lineTo(0, H); c.fill();
      c.beginPath(); c.moveTo(W, 0); c.lineTo(W - 26, 0); c.quadraticCurveTo(W - 12, H * 0.6, W - 22, H); c.lineTo(W, H); c.fill();
      for (let x = 0; x < W; x += 16) { c.beginPath(); c.arc(x + 8, 10, 9, 0, Math.PI); c.fill(); } c.fillRect(0, 0, W, 10);
      if (i === 3) { c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(30, 60, 36, 26); } // TV glow patch
      cross(c, W, H);
    });
    return new THREE.MeshStandardMaterial({ color: "#2a2c38", emissive: "#ffffff", emissiveMap: t, map: t, emissiveIntensity: 0, roughness: 0.7 });
  }));
  const dt = winTex("dark", (c, W, H) => {
    const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#c8b8d8"); gr.addColorStop(0.45, "#6a6a98"); gr.addColorStop(1, "#3a3e64"); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(255,255,255,0.35)"; c.beginPath(); c.moveTo(10, H); c.lineTo(40, 0); c.lineTo(52, 0); c.lineTo(22, H); c.fill();
    c.fillStyle = "#e8e0d0"; c.beginPath(); c.moveTo(0, 0); c.lineTo(18, 0); c.quadraticCurveTo(8, H * 0.6, 14, H); c.lineTo(0, H); c.fill();
    cross(c, W, H);
  });
  const dark = new THREE.MeshStandardMaterial({ map: dt, roughness: 0.55, metalness: 0.0 });
  _win = { lit, dark }; return _win;
}
/** per-frame window glow: group g switches on at its time (k 0..1) */
export function setWindowGlow(L: Light, on: [number, number, number], flick: number) {
  const W = winMats(); const base = 0.25 + 1.0 * Math.min(1, L.window / 0.75);
  W.lit.forEach((row, g) => row.forEach((m, i) => { m.emissiveIntensity = base * on[g] * (i === 3 ? 0.8 + 0.25 * flick : 1); }));
}

// ------------------------------------------------------------------ apartment block (Mietshaus / 60s block)
export type BlockSpec = { w: number; floors: number; wall: string; band?: string; seed: number; sp: number; d?: number;
  balc?: [number, number, string][]; door?: number; open?: [number, number][]; dish?: [number, number][]; laundry?: [number, number][]; flowers?: [number, number][] };
export const G0 = 1.1, FH = 3.5, WW = 1.5, WH = 1.9, SILL = 1.0;
export const colX = (s: BlockSpec, i: number) => -s.w / 2 + s.sp * (i + 0.5);
export const floorY = (k: number) => G0 + k * FH;
function buildBlock(b: GeoBuilder, s: BlockSpec) {
  const r = rng(s.seed * 31 + 7);
  const wall = P(s.wall, { pattern: "plaster" }), band = P(s.band ?? "#e8e0d0", { pattern: "plaster" }), sock = P("#8a8478", { pattern: "stone" });
  const d = s.d ?? 10, n = Math.floor(s.w / s.sp), H = G0 + s.floors * FH;
  const W = winMats(); const frame = P("#f4efe2");
  // body behind the facade shell (front face at z = -0.3)
  b.box(wall, [0, (H + 0.4) / 2, -0.3 - d / 2], [s.w, H + 0.4, d]);
  b.box(sock, [0, G0 / 2, -0.15], [s.w + 0.02, G0, 0.32]);
  for (let i = 0; i < n; i++) b.box(P("#3a3a44"), [colX(s, i), 0.55, 0.02], [0.9, 0.4, 0.04]); // cellar windows
  const isOpen = (i: number, k: number) => (s.open ?? []).some(([a, c]) => a === i && c === k);
  for (let k = 0; k < s.floors; k++) {
    const y0 = floorY(k);
    const holes = Array.from({ length: n }, (_, i) => i).filter((i) => !(k === 0 && i === s.door));
    // bands below / above the windows
    b.box(wall, [0, y0 + SILL / 2, -0.15], [s.w, SILL, 0.3]);
    b.box(wall, [0, y0 + (SILL + WH + FH) / 2, -0.15], [s.w, FH - SILL - WH, 0.3]);
    // piers between holes (window zone)
    let x = -s.w / 2;
    for (const i of holes) { const cx = colX(s, i), a = cx - WW / 2; if (a > x) b.box(wall, [(x + a) / 2, y0 + SILL + WH / 2, -0.15], [a - x, WH, 0.3]); x = cx + WW / 2; }
    if (x < s.w / 2) b.box(wall, [(x + s.w / 2) / 2, y0 + SILL + WH / 2, -0.15], [s.w / 2 - x, WH, 0.3]);
    b.box(band, [0, y0 + 0.08, 0.04], [s.w, 0.16, 0.1]); // floor line
    for (const i of holes) {
      const cx = colX(s, i);
      b.box(frame, [cx, y0 + SILL - 0.05, 0.06], [WW + 0.3, 0.12, 0.26]); // sill
      if (isOpen(i, k)) { // open window: a lit room behind (somebody leans out)
        b.box(P("#ffd8a0", { emissive: "#ffb870", emissiveIntensity: 0.55 }), [cx, y0 + SILL + WH / 2, -0.5], [WW, WH, 0.05]);
        b.box(P("#c84a3a"), [cx, y0 + SILL + 0.08, -0.08], [WW - 0.05, 0.16, 0.3]); // Fensterkissen
        continue;
      }
      const lit = r() < 0.62; const g = Math.floor(r() * 3), c = r() < 0.12 ? 3 : Math.floor(r() * 3);
      b.box(lit ? W.lit[g][c] : W.dark, [cx, y0 + SILL + WH / 2, -0.2], [WW, WH, 0.04]);
      if (r() < 0.35 && k > 0) for (let j = 0; j < 7; j++) b.geo(P(["#e0303a", "#f0c020", "#e85aa0"][j % 3]), new THREE.IcosahedronGeometry(0.13, 0), [cx - 0.6 + j * 0.2, y0 + SILL + 0.15, 0.22]);
      if (r() < 0.3 && k > 0) b.box(P("#c84a3a"), [cx, y0 + SILL + 0.06, 0.2], [WW, 0.2, 0.26]);
    }
  }
  // stairwell + entrance
  if (s.door !== undefined) {
    const cx = colX(s, s.door);
    b.box(P("#6a4a34", { pattern: "wood" }), [cx, G0 + 1.5, -0.25], [1.6, 3.0, 0.1]);
    b.box(P("#ffe2a8", { emissive: "#ffd080", emissiveIntensity: 0.45 }), [cx, G0 + 2.3, -0.18], [1.1, 1.0, 0.04]);
    b.box(P("#e8e4dc"), [cx, G0 + 3.25, 0.55], [2.6, 0.16, 1.3]); // canopy
    b.box(P("#b0aaa0", { pattern: "stone" }), [cx, G0 / 2, 0.9], [2.6, G0, 1.6]); // steps
    b.box(P("#b0aaa0", { pattern: "stone" }), [cx, G0 / 4, 1.9], [2.6, G0 / 2, 0.6]);
    b.box(P("#2a3a7a"), [cx + 1.05, G0 + 2.7, 0.04], [0.5, 0.4, 0.06]); // house number plate
  }
  // balconies (slab + coloured parapet panels)
  for (const [i, k, col] of s.balc ?? []) {
    const cx = colX(s, i), y0 = floorY(k), bw = WW + 1.9;
    b.box(P("#d8d2c6"), [cx, y0 - 0.12, 0.8], [bw, 0.24, 1.6]);
    b.box(P(col), [cx, y0 + 0.6, 1.57], [bw, 1.1, 0.08]);
    for (const sd of [-1, 1]) b.box(P(col), [cx + sd * (bw / 2 - 0.04), y0 + 0.6, 0.8], [0.08, 1.1, 1.6]);
    b.box(P("#e8e4dc"), [cx, y0 + 1.18, 1.57], [bw + 0.06, 0.08, 0.16]);
  }
  for (const [i, k] of s.dish ?? []) { const cx = colX(s, i) + 0.9, y0 = floorY(k);
    b.geo(P("#e6e6ea", { metal: 0.2 }), new THREE.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, 0, 0.9), [cx, y0 + 1.6, 1.45], [Math.PI / 2 - 0.35, 0, 0], [1, 0.35, 1]);
    b.box(P("#9a9aa0"), [cx, y0 + 1.45, 1.4], [0.06, 0.5, 0.06]); }
  for (const [i, k] of s.flowers ?? []) { const cx = colX(s, i), y0 = floorY(k);
    b.box(P("#a8502e"), [cx, y0 + 1.25, 1.66], [WW + 1.6, 0.26, 0.3]);
    for (let j = 0; j < 12; j++) b.geo(P(j % 3 === 2 ? "#3f8a36" : j % 2 ? "#e0303a" : "#ff6a8a"), new THREE.IcosahedronGeometry(0.15, 0), [cx - 1.4 + j * 0.25, y0 + 1.45, 1.66]); }
  for (const [i, k] of s.laundry ?? []) { const cx = colX(s, i), y0 = floorY(k);
    b.box(P("#dcdcdc"), [cx, y0 + 1.8, 1.2], [WW + 1.7, 0.03, 0.03]);
    ["#ffffff", "#4a8ad8", "#f0c030", "#e85a5a", "#ffffff"].forEach((c, j) => b.box(P(c), [cx - 1.2 + j * 0.6, y0 + 1.45, 1.2], [0.45, 0.65 - (j % 2) * 0.2, 0.03])); }
  // roof: cornice + TV antennas
  b.box(band, [0, H + 0.3, 0.1], [s.w + 0.4, 0.4, 0.5]);
  for (let j = 0; j < 4; j++) { const ax = -s.w / 2 + 3 + r() * (s.w - 6), az = -2 - r() * 6;
    b.cyl(P("#5a5a60"), [ax, H + 1.6, az], 0.04, 2.6, 0.04, 5);
    for (let q = 0; q < 4; q++) b.box(P("#5a5a60"), [ax, H + 2.0 + q * 0.25, az], [1.4 - q * 0.25, 0.04, 0.04], [0, 0.4, 0]); }
}
export const Block: React.FC<{ spec: BlockSpec; p: V3; rot?: number }> = ({ spec, p, rot = 0 }) =>
  <group position={p} rotation={[0, rot, 0]}><Merged deps={[JSON.stringify(spec)]} build={(b) => buildBlock(b, spec)} /></group>;

// world positions of a block column (for characters on balconies / at windows)
export const blockPoint = (s: BlockSpec, p: V3, rot: number, i: number, k: number, out: number, dy = 0): V3 => {
  const lx = colX(s, i), lz = out, c = Math.cos(rot), sn = Math.sin(rot);
  return [p[0] + lx * c + lz * sn, floorY(k) + dy, p[2] - lx * sn + lz * c];
};

// the three blocks around the yard
export const BACK: { s: BlockSpec; p: V3; rot: number } = { p: [-1, 0, -23], rot: 0, s: { w: 44.2, floors: 5, wall: "#f2c88a", band: "#f6ead2", seed: 3, sp: 3.4, door: 6,
  balc: [[2, 1, "#3a7ac0"], [2, 2, "#3a7ac0"], [2, 3, "#3a7ac0"], [9, 1, "#e05a3a"], [9, 2, "#e05a3a"], [9, 3, "#e05a3a"], [9, 4, "#e05a3a"], [4, 3, "#f0c030"]],
  dish: [[2, 2], [9, 4]], laundry: [[9, 1]], flowers: [[2, 1], [4, 3], [9, 3]] } };
export const LEFT: { s: BlockSpec; p: V3; rot: number } = { p: [-21, 0, -3], rot: Math.PI / 2, s: { w: 33, floors: 5, wall: "#e8a08a", band: "#f6e0d0", seed: 5, sp: 3.3, door: 2,
  balc: [[5, 1, "#f0c030"], [5, 2, "#f0c030"], [5, 3, "#f0c030"], [8, 1, "#3a9a6a"], [8, 2, "#3a9a6a"], [1, 2, "#3a7ac0"]],
  open: [[4, 0], [6, 2]], dish: [[5, 3], [8, 2]], laundry: [[8, 2]], flowers: [[5, 1], [1, 2]] } };
export const FRONT: { s: BlockSpec; p: V3; rot: number } = { p: [0, 0, 19], rot: Math.PI, s: { w: 50, floors: 4, wall: "#a8c8a0", band: "#eef0e0", seed: 9, sp: 3.4, door: 7, balc: [[3, 1, "#e05a3a"], [10, 2, "#3a7ac0"]] } };
/** mum on the left block balcony (col 5, floor 1), grandpa at the open window (col 4, ground floor) */
export const MUM_P = blockPoint(LEFT.s, LEFT.p, LEFT.rot, 5, 1, 1.15);
export const OPA_P = blockPoint(LEFT.s, LEFT.p, LEFT.rot, 4, 0, -0.33);

// ------------------------------------------------------------------ pitch, fence, goals
const pitchMat = () => board("yard-pitch", 1024, 704, (c, W, H) => {
  c.fillStyle = "#c06a44"; c.fillRect(0, 0, W, H);
  const r = rng(4); for (let i = 0; i < 2600; i++) { c.fillStyle = r() < 0.5 ? "rgba(120,50,30,0.18)" : "rgba(255,210,170,0.16)"; c.fillRect(r() * W, r() * H, 2 + r() * 4, 2 + r() * 3); }
  for (let i = 0; i < 14; i++) { c.fillStyle = "rgba(110,50,30,0.16)"; c.beginPath(); c.ellipse(r() * W, r() * H, 30 + r() * 70, 18 + r() * 30, r() * 3, 0, 7); c.fill(); }
  c.strokeStyle = "#f4efe6"; c.lineWidth = 9; const m = 30;
  c.strokeRect(m, m, W - 2 * m, H - 2 * m); c.beginPath(); c.moveTo(W / 2, m); c.lineTo(W / 2, H - m); c.stroke();
  c.beginPath(); c.arc(W / 2, H / 2, 90, 0, 7); c.stroke();
  c.strokeRect(m, H / 2 - 150, 120, 300); c.strokeRect(W - m - 120, H / 2 - 150, 120, 300);
  c.fillStyle = "#f4efe6"; c.beginPath(); c.arc(W / 2, H / 2, 9, 0, 7); c.fill();
});
function fenceLine(b: GeoBuilder, a: [number, number], e: [number, number], h: number, skip?: [number, number]) {
  const post = P("#2f6a4a", { rough: 0.6 }), bar = P("#3a7a56", { rough: 0.6 });
  const dx = e[0] - a[0], dz = e[1] - a[1], L = Math.hypot(dx, dz), yaw = Math.atan2(-dz, dx);
  const at = (u: number): [number, number] => [a[0] + dx * u, a[1] + dz * u];
  const inSkip = (u: number) => { if (!skip) return false; const [x] = at(u); return x > skip[0] && x < skip[1]; };
  const np = Math.max(1, Math.round(L / 2.5));
  for (let i = 0; i <= np; i++) { const [x, z] = at(i / np); if (!inSkip(i / np)) b.box(post, [x, h / 2, z], [0.12, h, 0.12]); }
  const nb = Math.round(L / 0.3);
  for (let i = 0; i <= nb; i++) { const u = i / nb; if (inSkip(u)) continue; const [x, z] = at(u); b.box(bar, [x, h / 2, z], [0.035, h - 0.1, 0.035], [0, yaw, 0]); }
  // horizontal double rails (split around the gate)
  const segs: [number, number][] = skip ? [[0, (skip[0] - a[0]) / dx], [(skip[1] - a[0]) / dx, 1]] : [[0, 1]];
  for (const [u0, u1] of segs) { const [x0, z0] = at(u0), [x1, z1] = at(u1), l = L * (u1 - u0);
    for (let y = 0.15; y < h; y += 1.0) b.box(bar, [(x0 + x1) / 2, y, (z0 + z1) / 2], [l, 0.05, 0.05], [0, yaw, 0]);
    b.box(post, [(x0 + x1) / 2, h - 0.03, (z0 + z1) / 2], [l, 0.07, 0.07], [0, yaw, 0]); }
}
function goal(b: GeoBuilder, x: number, z: number, dir: number) {
  const fr = P("#f4f4f0", { metal: 0.2 }), net = P("#e8e8e4");
  const W = 4.4, H = 2.8, D = 1.4;
  b.push([x, 0, z], dir > 0 ? Math.PI : 0);
  for (const sz of [-W / 2, W / 2]) { b.box(fr, [0, H / 2, sz], [0.12, H, 0.12]); b.box(fr, [D, H * 0.4, sz], [0.08, H * 0.8, 0.08]); b.box(fr, [D / 2, H - 0.05, sz], [D, 0.07, 0.07], [0, 0, -0.35]); b.box(fr, [D / 2, 0.04, sz], [D, 0.06, 0.06]); }
  b.box(fr, [0, H, 0], [0.12, 0.12, W + 0.12]);
  for (let i = 0; i <= 14; i++) b.box(net, [D, H * 0.4, -W / 2 + (i * W) / 14], [0.025, H * 0.8, 0.025]);
  for (let j = 0; j <= 6; j++) b.box(net, [D, 0.1 + j * H * 0.12, 0], [0.025, 0.025, W]);
  for (let j = 0; j <= 4; j++) b.box(net, [(j * D) / 4, H - 0.05 - j * 0.12, 0], [0.025, 0.025, W]);
  b.pop();
}
function lamppost(b: GeoBuilder, x: number, z: number, h: number) {
  const m = P("#2f3e3a", { rough: 0.6 });
  b.push([x, 0, z]);
  b.cyl(m, [0, 0.3, 0], 0.22, 0.6, 0.28, 10); b.cyl(m, [0, h / 2, 0], 0.08, h, 0.11, 8);
  b.cyl(m, [0, h + 0.05, 0], 0.22, 0.12, 0.14, 6);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; b.box(m, [Math.cos(a) * 0.25, h + 0.5, Math.sin(a) * 0.25], [0.04, 0.84, 0.04], [0, -a, 0]); }
  b.cyl(m, [0, h + 1.05, 0], 0.08, 0.3, 0.42, 6); b.cyl(m, [0, h + 1.28, 0], 0.03, 0.2, 0.06, 6);
  b.pop();
}
function garages(b: GeoBuilder) {
  const roof = P("#9a968e", { pattern: "stone" }), wall = P("#d8d0c0", { pattern: "plaster" });
  const cols = ["#3a7ac0", "#e8c040", "#7a8a5a", "#c85a3a", "#e8e4dc", "#4a8a8a", "#a85a8a"];
  b.box(wall, [19.5, 1.6, -6], [7, 3.2, 24]); b.box(roof, [19.3, 3.3, -6], [7.6, 0.25, 24.4]);
  for (let i = 0; i < 7; i++) { const z = -16.3 + i * 3.4;
    const door = board(`garage|${cols[i]}`, 128, 128, (c, W, H) => { c.fillStyle = cols[i]; c.fillRect(0, 0, W, H); c.fillStyle = "rgba(0,0,0,0.18)"; for (let y = 6; y < H; y += 12) c.fillRect(0, y, W, 4); c.fillStyle = "#2a2a2a"; c.fillRect(W / 2 - 10, H * 0.62, 20, 6); });
    b.box(door, [15.98, 1.3, z], [0.06, 2.6, 2.7]); b.box(P("#f0ece0"), [16.0, 2.75, z], [0.1, 0.2, 3.0]); }
}
/** Teppichstange (carpet-beating rack) with a rug hanging over it */
function teppich(b: GeoBuilder, x: number, z: number, rot: number) {
  const m = P("#4a5a6a", { metal: 0.3 }); b.push([x, 0, z], rot);
  for (const sx of [-1.4, 1.4]) b.cyl(m, [sx, 1.4, 0], 0.06, 2.8, 0.06, 8);
  b.cyl(m, [0, 2.75, 0], 0.05, 2.9, 0.05, 8, [0, 0, Math.PI / 2]);
  const rug = board("rug", 128, 256, (c, W, H) => { c.fillStyle = "#a82a2a"; c.fillRect(0, 0, W, H); c.strokeStyle = "#f0c860"; c.lineWidth = 8; c.strokeRect(12, 12, W - 24, H - 24);
    c.fillStyle = "#1a3a6a"; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(W / 2, 40 + i * 50); c.lineTo(W / 2 + 26, 60 + i * 50); c.lineTo(W / 2, 80 + i * 50); c.lineTo(W / 2 - 26, 60 + i * 50); c.fill(); } });
  b.box(rug, [0.2, 2.0, 0.08], [1.6, 1.5, 0.04]); b.box(rug, [0.2, 2.0, -0.08], [1.6, 1.5, 0.04]);
  b.pop();
}
function sandbox(b: GeoBuilder, x: number, z: number) {
  const w = wood("#a8784a");
  b.push([x, 0, z]);
  for (const [px, pz, sx, sz] of [[0, -1.5, 3.2, 0.2], [0, 1.5, 3.2, 0.2], [-1.5, 0, 0.2, 3.2], [1.5, 0, 0.2, 3.2]]) b.box(w, [px, 0.22, pz], [sx, 0.44, sz]);
  b.box(P("#f0d8a0"), [0, 0.2, 0], [2.9, 0.12, 2.9]);
  b.cyl(P("#e0302a"), [0.6, 0.45, 0.3], 0.22, 0.4, 0.16, 12); b.box(P("#2a6ad0"), [-0.5, 0.3, -0.4], [0.5, 0.06, 0.18], [0, 0.6, 0.2]);
  b.geo(P("#f0c020"), new THREE.SphereGeometry(0.25, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), [-0.2, 0.26, 0.6]);
  b.pop();
}
function bins(b: GeoBuilder, x: number, z: number) {
  ["#5a5e66", "#5a5e66", "#3a7a3a", "#2a5ab0"].forEach((c, i) => { const bx = x, bz = z + i * 1.1;
    b.box(P(c), [bx, 0.6, bz], [0.95, 1.2, 0.95]); b.box(P(c), [bx - 0.05, 1.25, bz], [1.05, 0.12, 1.0]); });
}
function bushes(b: GeoBuilder, x0: number, x1: number, z: number, seed: number) {
  const r = rng(seed);
  for (let x = x0; x < x1; x += 0.55) { const s = 0.35 + r() * 0.2;
    b.geo(P(r() < 0.5 ? "#4a9a3e" : "#3a8a36"), new THREE.IcosahedronGeometry(s, 1), [x, s * 0.8, z + (r() - 0.5) * 0.3], [0, 0, 0], [1.2, 0.9, 1]);
    if (r() < 0.45) b.geo(P(["#e0303a", "#f0c020", "#e85aa0"][Math.floor(r() * 3)]), new THREE.IcosahedronGeometry(0.1, 0), [x + 0.1, s * 1.45, z + 0.25]); }
}
/** chalk hopscotch on the pavement */
const chalkMat = () => { const m = board("hopscotch", 256, 512, (c, W, H) => {
  c.clearRect(0, 0, W, H); c.strokeStyle = "#f8f4ff"; c.lineWidth = 7; c.fillStyle = "#f8f4ff"; c.font = "bold 44px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
  const cell = (x: number, y: number, n: string) => { c.strokeRect(x, y, 80, 80); c.fillText(n, x + 40, y + 42); };
  cell(88, 420, "1"); cell(88, 340, "2"); cell(48, 260, "3"); cell(128, 260, "4"); cell(88, 180, "5"); cell(48, 100, "6"); cell(128, 100, "7");
  c.beginPath(); c.arc(128, 70, 60, Math.PI, 0); c.stroke(); c.fillStyle = "#ffb0d0"; c.fillText("HIMMEL", 128, 40); }) as THREE.MeshStandardMaterial;
  m.transparent = false; m.alphaTest = 0.5; return m; };

export const YardStatic: React.FC = () => {
  const pm = useMemo(() => pitchMat(), []);
  const ch = useMemo(() => chalkMat(), []);
  const { pitch, wall } = LAYOUT;
  return <>
    {/* ground: lawn, pitch, paved courtyard */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -4]} material={P("#7ab84a", { rough: 0.95 })} receiveShadow><planeGeometry args={[120, 90]} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, pitch.cz]} material={pm} receiveShadow><planeGeometry args={[pitch.x1 - pitch.x0, pitch.z1 - pitch.z0]} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2, 0.008, 5.5]} material={slabs("#c8c0b0")} receiveShadow><planeGeometry args={[40, 9]} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-14.5, 0.009, -4]} material={slabs("#c8c0b0")} receiveShadow><planeGeometry args={[4, 20]} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0.0]} position={[5.6, 0.02, 5.6]} material={ch}><planeGeometry args={[1.6, 3.2]} /></mesh>
    <Merged deps={[]} build={(b) => {
      const { x0, x1, z0, z1 } = pitch;
      fenceLine(b, [x0, z0], [x1, z0], 3.2); fenceLine(b, [x0, z0], [x0, z1], 4.0); fenceLine(b, [x1, z0], [x1, z1], 4.0);
      fenceLine(b, [x0, z1], [x1, z1], 1.4, LAYOUT.gate);
      goal(b, -7.9, pitch.cz, 1); goal(b, 7.9, pitch.cz, -1);
      // the low wall (Mäuerchen) Bruno sits on + bushes behind it
      b.box(P("#d8d0c0", { pattern: "stone" }), [(wall.x0 + wall.x1) / 2, wall.h / 2, (wall.z0 + wall.z1) / 2], [wall.x1 - wall.x0, wall.h, wall.z1 - wall.z0]);
      b.box(P("#e8e2d4", { pattern: "stone" }), [(wall.x0 + wall.x1) / 2, wall.h + 0.03, (wall.z0 + wall.z1) / 2], [wall.x1 - wall.x0 + 0.1, 0.06, wall.z1 - wall.z0 + 0.1]);
      bushes(b, wall.x0 + 0.2, wall.x1, wall.z0 - 0.55, 3);
      for (const [x, z] of LAMPS) lamppost(b, x, z, LAMP_H);
      garages(b);
      teppich(b, -13.0, 4.2, 0.25);
      sandbox(b, -14.2, -11.5);
      bins(b, -17.6, 7.5);
      buildBench(b, 8.6, 4.4, Math.PI, 2.6);
      buildBike(b, 11.6, 3.4, 1.2, "#d03030", 0.12); buildBike(b, 12.6, 3.0, 1.1, "#3a6ad0", -0.1);
      // clothes lines on the lawn behind the pitch
      for (const x of [-7, 1, 9]) { b.cyl(P("#6a6a70"), [x, 1.4, -18.5], 0.05, 2.8, 0.05, 6); b.box(P("#6a6a70"), [x, 2.75, -18.5], [0.05, 0.05, 1.6]); }
      for (const dz of [-0.6, 0.6]) b.box(P("#e8e8e8"), [1, 2.7, -18.5 + dz], [16, 0.02, 0.02]);
      ["#ffffff", "#e85a5a", "#4a8ad8", "#ffffff", "#f0c030", "#9ad07a", "#ffffff", "#e8a0c8"].forEach((c, i) => b.box(P(c), [-6 + i * 1.9, 2.2, -18.5 + (i % 2 ? 0.6 : -0.6)], [1.1, 1.0 - (i % 3) * 0.2, 0.03]));
      // distant city beyond the garages (sunset side)
      const r = rng(17);
      for (let i = 0; i < 9; i++) { const z = -60 + i * 14 + r() * 4, h = 10 + r() * 18, x = 55 + r() * 20;
        b.box(P(["#b89ab8", "#a890b8", "#c8a0a8"][i % 3]), [x, h / 2, z], [8 + r() * 6, h, 8]); }
      b.box(P("#a890b0"), [70, 14, -12], [4, 28, 4]); b.cyl(P("#a890b0"), [70, 33, -12], 0.1, 10, 2.6, 4); // church spire
    }} />
    <Block {...BACK} spec={BACK.s} />
    <Block {...LEFT} spec={LEFT.s} />
    <Block {...FRONT} spec={FRONT.s} />
    {/* trees + a parked 90s car */}
    {([[-16, -18.5, 7], [13.5, -19, 6.5], [14.5, 9.5, 6], [-17, 11, 6.2]] as [number, number, number][]).map(([x, z, s], i) =>
      <KitModel key={i} name={i % 2 ? "kenney-nature/tree_oak" : "kenney-nature/tree_default"} p={[x, 0, z]} s={s} sat={1.2} tint="#f4f0d8" />)}
    <Car90 p={[13.2, 0, 7.6]} rot={Math.PI / 2 + 0.05} color={CAR_COLS.teal} />
  </>;
};

// ------------------------------------------------------------------ sky: gradient + low sunset sun + pink inked clouds
let _sky: THREE.ShaderMaterial | null = null;
const skyMat = () => _sky ??= new THREE.ShaderMaterial({
  uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sun: { value: new THREE.Vector3(1, 0.2, 0.3) }, sunCol: { value: new THREE.Color("#ffb070") } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform vec3 top, mid, hor, sun, sunCol; varying vec3 vD;
    void main(){ float h = vD.y; vec3 c = h < 0.04 ? hor : h < 0.3 ? mix(hor, mid, smoothstep(0.04, 0.3, h)) : mix(mid, top, smoothstep(0.3, 0.85, h));
      float s = max(0.0, dot(normalize(vD), normalize(sun)));
      c += sunCol * (0.55 * pow(s, 6.0) + 0.35 * pow(s, 40.0));
      gl_FragColor = vec4(c, 1.0); }`,
  side: THREE.BackSide, depthWrite: false, fog: false,
});
let _cloud: THREE.MeshBasicMaterial[] | null = null;
function cloudMats() {
  if (_cloud) return _cloud;
  _cloud = [0, 1, 2].map((v) => {
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256; const c = cv.getContext("2d")!; const r = rng(11 + v * 7);
    const blobs: [number, number, number][] = []; const n = 5 + v;
    for (let i = 0; i < n; i++) { const x = 90 + (i / (n - 1)) * 330 + (r() - 0.5) * 30; blobs.push([x, 165 - Math.sin((i / (n - 1)) * Math.PI) * (55 + r() * 25), 48 + Math.sin((i / (n - 1)) * Math.PI) * 30 + r() * 12]); }
    blobs.push([256, 190, 70]);
    const path = (d: number) => { c.beginPath(); for (const [x, y, rr] of blobs) { c.moveTo(x + rr + d, y); c.arc(x, y, rr + d, 0, Math.PI * 2); } };
    c.save(); c.beginPath(); c.rect(0, 0, 512, 214); c.clip();
    path(7); c.fillStyle = "#3a2a4a"; c.fill(); path(0); c.fillStyle = "#fff4ea"; c.fill();
    c.globalCompositeOperation = "source-atop"; const g = c.createLinearGradient(0, 90, 0, 214); g.addColorStop(0, "rgba(255,190,170,0)"); g.addColorStop(1, "rgba(240,120,140,0.85)"); c.fillStyle = g; c.fillRect(0, 0, 512, 256);
    c.restore(); c.fillStyle = "#3a2a4a"; c.fillRect(70, 207, 372, 7);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, fog: false, toneMapped: false });
  });
  return _cloud;
}
let _sunM: THREE.MeshBasicMaterial | null = null;
const sunMat = () => { if (_sunM) return _sunM; const cv = document.createElement("canvas"); cv.width = cv.height = 256; const c = cv.getContext("2d")!;
  const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "#fff6d0"); g.addColorStop(0.22, "#ffe0a0"); g.addColorStop(0.26, "rgba(255,170,110,0.55)"); g.addColorStop(1, "rgba(255,120,90,0)");
  c.fillStyle = g; c.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return _sunM = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }); };
export const YardSky: React.FC<{ L: Light }> = ({ L }) => {
  const m = skyMat(); m.uniforms.top.value.copy(L.skyTop); m.uniforms.mid.value.copy(L.skyMid); m.uniforms.hor.value.copy(L.skyHorizon);
  const sd = new THREE.Vector3(...L.sunDir).normalize(); m.uniforms.sun.value.copy(sd); m.uniforms.sunCol.value.copy(L.sunColor).multiplyScalar(0.55);
  const cl = useMemo(() => { const r = rng(8); return Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2 + r() * 0.3, R = 40 + r() * 34; return { p: [Math.sin(a) * R, 62 + r() * 26, Math.cos(a) * R] as V3, s: 34 + r() * 22, a, v: i % 3 }; }); }, []);
  const CM = cloudMats(); const tint = new THREE.Color("#ffffff").lerp(new THREE.Color("#ffc8b8"), 0.6);
  CM.forEach((c) => c.color.copy(tint));
  const sp = sd.clone().multiplyScalar(235);
  return <>
    <mesh material={m} renderOrder={-10}><sphereGeometry args={[260, 32, 20]} /></mesh>
    {cl.map((c, i) => <mesh key={i} position={c.p} rotation={[0.9, c.a + Math.PI, 0, "YXZ"]} material={CM[c.v]}><planeGeometry args={[c.s, c.s / 2]} /></mesh>)}
    <Billboard p={[sp.x, sp.y, sp.z]}><mesh material={sunMat()}><planeGeometry args={[70, 70]} /></mesh></Billboard>
  </>;
};

// ------------------------------------------------------------------ lamps: heads glow + real lights + soft halo
const lampHeadMat = new Map<number, THREE.MeshStandardMaterial>();
const headMat = (i: number) => { let m = lampHeadMat.get(i); if (!m) { m = new THREE.MeshStandardMaterial({ color: "#efe6c8", emissive: "#ffc878", emissiveIntensity: 0, roughness: 0.6 }); lampHeadMat.set(i, m); } return m; };
let _halo: THREE.MeshBasicMaterial | null = null;
const haloMat = () => { if (_halo) return _halo; const cv = document.createElement("canvas"); cv.width = cv.height = 128; const c = cv.getContext("2d")!;
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,214,150,1)"); g.addColorStop(0.2, "rgba(255,200,130,0.55)"); g.addColorStop(0.6, "rgba(255,180,110,0.12)"); g.addColorStop(1, "rgba(255,180,110,0)");
  c.fillStyle = g; c.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return _halo = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }); };
const haloMats = new Map<number, THREE.MeshBasicMaterial>();
const haloFor = (i: number) => { let m = haloMats.get(i); if (!m) { m = haloMat().clone(); haloMats.set(i, m); } return m; };
export const Lamps: React.FC<{ on: number[] }> = ({ on }) => <>
  {LAMPS.map(([x, z], i) => { const k = on[i] ?? 0; const hm = headMat(i); hm.emissiveIntensity = 0.05 + 3.2 * k; const ha = haloFor(i); ha.opacity = 1.0 * k;
    return <group key={i}>
      <mesh position={[x, LAMP_H + 0.5, z]} material={hm}><cylinderGeometry args={[0.27, 0.18, 0.8, 6]} /></mesh>
      {k > 0.01 && <pointLight position={[x, LAMP_H + 0.2, z]} color="#ffc070" intensity={7 * k} distance={11} decay={1.5} />}
      {k > 0.01 && <Billboard p={[x, LAMP_H + 0.5, z]}><mesh material={ha} position={[0, 0, 0.3]}><planeGeometry args={[3.4, 3.4]} /></mesh></Billboard>}
    </group>; })}
</>;

/** directional sun with colour from the time of day */
export const YardSun: React.FC<{ target: V3; L: Light; size?: number }> = ({ target, L, size = 30 }) => {
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight("#ffffff", 1); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0005; l.shadow.normalBias = 0.03; l.shadow.radius = 3;
    const c = l.shadow.camera as THREE.OrthographicCamera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 1; c.far = 220; c.updateProjectionMatrix(); return l;
  }, [size]);
  light.intensity = L.sunInt; light.color.copy(L.sunColor);
  const d = L.sunDir;
  return <><primitive object={light} position={[target[0] + d[0] * 4, target[1] + d[1] * 4, target[2] + d[2] * 4]} /><primitive object={light.target} position={target} /></>;
};
