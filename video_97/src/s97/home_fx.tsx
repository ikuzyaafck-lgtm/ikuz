// 1997 long — agent "home": hand-held props + FX sprites (opaque alpha-cut, lit like the characters; never `transparent`).
// Copied/extended from s90/home.tsx (pager, tape, buzz, notes) + new: speech/shout/think bubbles, heart, loading spinner,
// tap rings, receiver, signal icon, "?" cluster, music burst, DJ burst.
import * as THREE from "three";
import React from "react";
import { billboards } from "../shared/registry";
import type { V3 } from "../s90/home_kit";

const sprCache = new Map<string, THREE.MeshStandardMaterial>();
export function sprite(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, glowK = 0.08) {
  let m = sprCache.get(key);
  if (!m) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!, w, h);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    m = new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: new THREE.Color("#ffffff"), emissiveIntensity: glowK, roughness: 1, metalness: 0, alphaTest: 0.5, side: THREE.DoubleSide });
    sprCache.set(key, m);
  }
  return m;
}
export const ink = (c: CanvasRenderingContext2D, lw: number) => { c.lineWidth = lw; c.strokeStyle = "#000"; c.lineJoin = "round"; c.lineCap = "round"; };
const FONT = (s: number, w = 900) => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
function fit(c: CanvasRenderingContext2D, s: string, maxW: number, size: number, f = FONT) { let k = size; c.font = f(k); while (c.measureText(s).width > maxW && k > 12) { k -= 2; c.font = f(k); } return k; }

// ------------------------------------------------------------------ props
/** chunky cartoon pager with a 2-line LCD */
export const pagerMat = (lines: [string, string], lit: boolean) => sprite(`pager|${lines.join("/")}|${lit}`, 1024, 640, (c, W, H) => {
  ink(c, 22); c.fillStyle = "#2e3038"; c.beginPath(); c.roundRect(16, 16, W - 32, H - 32, 70); c.fill(); c.stroke();
  c.fillStyle = "#454852"; c.beginPath(); c.roundRect(40, 40, W - 80, 60, 30); c.fill();
  const lx = 70, ly = 120, lw = W - 140, lh = 330;
  c.fillStyle = "#15161a"; c.beginPath(); c.roundRect(lx - 14, ly - 14, lw + 28, lh + 28, 24); c.fill();
  c.fillStyle = lit ? "#b8e070" : "#94a87a"; c.beginPath(); c.roundRect(lx, ly, lw, lh, 14); c.fill();
  c.fillStyle = "rgba(0,0,0,0.08)"; for (let y = ly; y < ly + lh; y += 8) c.fillRect(lx, y, lw, 3);
  c.fillStyle = "#16220e"; c.textAlign = "center"; c.textBaseline = "middle";
  const mono = (k: number) => `bold ${k}px "DejaVu Sans Mono", monospace`;
  fit(c, lines[0], lw - 40, 104, mono); c.fillText(lines[0], W / 2, ly + 95); fit(c, lines[1], lw - 40, 104, mono); c.fillText(lines[1], W / 2, ly + 235);
  c.fillRect(lx + 20, ly + 14, 40, 18); c.fillRect(lx + lw - 70, ly + 14, 50, 18);
  for (const [x, col] of [[250, "#8a8c96"], [512, "#e8463a"], [774, "#8a8c96"]] as const) { c.fillStyle = col; ink(c, 12); c.beginPath(); c.roundRect(x - 90, 500, 180, 70, 35); c.fill(); c.stroke(); }
}, lit ? 0.35 : 0.1);
/** brown tape loops tangled round Wurst's ears */
export const tapeSprite = () => sprite("tape-tangle", 512, 512, (c) => {
  const loops: [number, number, number, number, number][] = [[256, 230, 150, 70, 0.3], [230, 270, 120, 90, -0.6], [300, 250, 90, 140, 0.9], [200, 330, 70, 120, 0.2], [330, 340, 110, 60, -0.3]];
  for (const pass of [0, 1]) for (const [x, y, a, b, r] of loops) { c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); c.ellipse(0, 0, a, b, 0, 0.2, 6.0); if (pass === 0) { ink(c, 26); c.stroke(); } else { c.lineWidth = 12; c.strokeStyle = "#7a4426"; c.stroke(); } c.restore(); }
  c.beginPath(); c.moveTo(330, 400); c.bezierCurveTo(380, 450, 420, 420, 470, 490); ink(c, 26); c.stroke(); c.lineWidth = 12; c.strokeStyle = "#7a4426"; c.stroke();
});
/** cassette in the hand */
export const cassetteSprite = () => sprite("cas-hand", 512, 330, (c, W, H) => {
  ink(c, 18); c.fillStyle = "#2a2a30"; c.beginPath(); c.roundRect(12, 12, W - 24, H - 24, 22); c.fill(); c.stroke();
  c.fillStyle = "#f2ead8"; c.fillRect(46, 40, W - 92, 170); c.fillStyle = "#e85a3a"; c.fillRect(46, 40, W - 92, 40);
  c.fillStyle = "#1a2a7a"; c.font = "italic bold 60px 'DejaVu Sans'"; c.textAlign = "center"; c.fillText("MIX 97", W / 2, 168);
  c.fillStyle = "#555"; c.beginPath(); c.roundRect(150, 228, 212, 66, 12); c.fill(); c.fillStyle = "#eee"; c.beginPath(); c.arc(205, 261, 20, 0, 7); c.arc(307, 261, 20, 0, 7); c.fill();
});
/** telephone handset (grey, 90s Post phone) */
export const receiverSprite = () => sprite("receiver", 512, 200, (c, W, H) => {
  ink(c, 16); c.fillStyle = "#8e9088";
  c.beginPath(); c.moveTo(40, 60); c.quadraticCurveTo(40, 20, 110, 24); c.lineTo(150, 40); c.quadraticCurveTo(256, 70, 362, 40); c.lineTo(402, 24); c.quadraticCurveTo(472, 20, 472, 60);
  c.lineTo(476, 140); c.quadraticCurveTo(470, 182, 404, 176); c.lineTo(370, 120); c.quadraticCurveTo(256, 104, 142, 120); c.lineTo(108, 176); c.quadraticCurveTo(42, 182, 36, 140); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#6e7068"; for (const x of [90, 422]) { c.beginPath(); c.ellipse(x, 120, 34, 26, 0, 0, 7); c.fill(); }
  c.fillStyle = "#3a3c36"; for (const x of [90, 422]) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { c.beginPath(); c.arc(x + i * 12, 120 + j * 9, 3.5, 0, 7); c.fill(); }
});

// ------------------------------------------------------------------ FX
export const buzzSprite = () => sprite("buzz", 256, 256, (c) => {
  for (const pass of [0, 1]) for (const r of [70, 110]) for (const a0 of [0, Math.PI]) { c.beginPath(); c.arc(128, 128, r, a0 - 0.6, a0 + 0.6); if (pass === 0) ink(c, 22); else { c.lineWidth = 10; c.strokeStyle = "#ffe23a"; } c.stroke(); }
}, 0.4);
export const noteSprite = (k: number) => sprite(`note${k}`, 160, 200, (c) => {
  c.font = "bold 170px 'DejaVu Sans'"; c.textAlign = "center"; c.textBaseline = "middle"; ink(c, 16); const s = k % 2 ? "♪" : "♫";
  c.strokeText(s, 80, 105); c.fillStyle = ["#ffd23a", "#f2f2f2", "#ff7ab0", "#7ad8ff"][k % 4]; c.fillText(s, 80, 105);
}, 0.25);
/** speech bubble (rounded, tail bottom-left/right); kind shout = jagged burst */
export const bubbleMat = (text: string, kind: "say" | "shout" | "think" = "say", tail: -1 | 1 = -1, w = 640, h = 300, col = "#ffffff") => sprite(`bub|${text}|${kind}|${tail}|${w}|${h}|${col}`, w, h, (c, W, H) => {
  const cx = W / 2, cy = H * 0.42, rx = W * 0.44, ry = H * 0.34;
  ink(c, 14); c.fillStyle = col;
  c.beginPath();
  if (kind === "shout") {
    const n = 18; for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 0.82 : 1.06; c.lineTo(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r); }
    c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(cx + tail * rx * 0.2, cy + ry * 0.7); c.lineTo(cx + tail * rx * 0.62, H - 12); c.lineTo(cx + tail * rx * 0.42, cy + ry * 0.62); c.closePath(); c.fill(); c.stroke();
  } else if (kind === "think") {
    c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.fill(); c.stroke();
    for (const [k, r] of [[0.75, 0.07], [0.9, 0.045]] as const) { c.beginPath(); c.arc(cx + tail * rx * k, cy + ry + (H - cy - ry) * (k - 0.55) * 2, H * r, 0, 7); c.fill(); c.stroke(); }
  } else {
    c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(cx + tail * rx * 0.25, cy + ry * 0.8); c.lineTo(cx + tail * rx * 0.7, H - 10); c.lineTo(cx + tail * rx * 0.5, cy + ry * 0.7); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = col; c.beginPath(); c.ellipse(cx, cy, rx - 8, ry - 8, 0, 0, 7); c.fill();
  }
  c.fillStyle = "#1a1a22"; c.textAlign = "center"; c.textBaseline = "middle";
  const lines = text.split("\n"); const sz = Math.min(...lines.map((l) => fit(c, l, rx * 1.5, Math.min(110, (ry * 1.5) / lines.length))));
  c.font = FONT(sz); lines.forEach((l, i) => c.fillText(l, cx, cy + (i - (lines.length - 1) / 2) * sz * 1.08));
}, 0.3);
/** heart (filled red, or empty dashed grey outline) */
export const heartMat = (filled: boolean) => sprite(`heart|${filled}`, 256, 240, (c) => {
  const path = () => { c.beginPath(); c.moveTo(128, 214); c.bezierCurveTo(20, 140, 10, 60, 70, 34); c.bezierCurveTo(105, 20, 125, 44, 128, 66); c.bezierCurveTo(131, 44, 151, 20, 186, 34); c.bezierCurveTo(246, 60, 236, 140, 128, 214); c.closePath(); };
  if (filled) { path(); ink(c, 18); c.fillStyle = "#ff3a5a"; c.fill(); c.stroke(); c.fillStyle = "#ffb0c0"; c.beginPath(); c.ellipse(80, 76, 22, 12, -0.6, 0, 7); c.fill(); }
  else { path(); ink(c, 18); c.setLineDash([26, 18]); c.stroke(); c.setLineDash([]); path(); c.lineWidth = 8; c.strokeStyle = "#c8c8d0"; c.setLineDash([26, 18]); c.stroke(); }
}, 0.3);
/** loading spinner ring (rotate the mesh) */
export const spinnerMat = () => sprite("spinner", 256, 256, (c) => {
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; c.save(); c.translate(128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80); ink(c, 12); c.fillStyle = `hsl(210,70%,${30 + i * 8}%)`; c.beginPath(); c.arc(0, 0, 14 + i * 2.2, 0, 7); c.fill(); c.stroke(); c.restore(); }
}, 0.3);
/** tap ring (finger tap feedback) */
export const ringMat = () => sprite("tapring", 256, 256, (c) => { for (const pass of [0, 1]) { c.beginPath(); c.arc(128, 128, 96, 0, 7); if (pass === 0) ink(c, 24); else { c.lineWidth = 11; c.strokeStyle = "#ffe23a"; } c.stroke(); } }, 0.4);
/** single "?" mark */
export const qMat = (col = "#ffd21e") => sprite(`q|${col}`, 128, 160, (c) => {
  c.font = "900 140px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; ink(c, 16); c.strokeText("?", 64, 86); c.fillStyle = col; c.fillText("?", 64, 86);
}, 0.3);
/** antenna / signal icon with a red X (no network) */
export const noSignalMat = () => sprite("nosignal", 256, 256, (c) => {
  ink(c, 14); c.fillStyle = "#ffffff";
  c.beginPath(); c.arc(128, 128, 112, 0, 7); c.fill(); c.stroke();
  c.fillStyle = "#3a3a44"; for (let i = 0; i < 4; i++) { const h = 30 + i * 30; c.beginPath(); c.roundRect(52 + i * 40, 190 - h, 28, h, 6); c.fill(); }
  c.lineWidth = 22; c.strokeStyle = "#e0302a"; c.beginPath(); c.moveTo(60, 60); c.lineTo(196, 196); c.moveTo(196, 60); c.lineTo(60, 196); c.stroke();
}, 0.3);
/** a tiny dust puff */
export const puffMat = () => sprite("hpuff", 128, 128, (c) => {
  c.beginPath(); for (const [x, y, r] of [[64, 74, 40], [38, 78, 28], [90, 78, 28], [64, 50, 30]] as const) { c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2); } c.fillStyle = "#000"; c.fill();
  c.beginPath(); for (const [x, y, r] of [[64, 74, 40], [38, 78, 28], [90, 78, 28], [64, 50, 30]] as const) { c.moveTo(x + r - 7, y); c.arc(x, y, r - 7, 0, Math.PI * 2); } c.fillStyle = "#efe6d2"; c.fill();
});
/** zig-zag "sound" strokes */
export const blareMat = () => sprite("blare", 256, 256, (c) => {
  for (const pass of [0, 1]) for (const [a, l] of [[-0.6, 90], [0, 110], [0.6, 90]] as const) { c.save(); c.translate(40, 128); c.rotate(a); c.beginPath(); c.moveTo(20, 0); for (let i = 1; i <= 6; i++) c.lineTo(20 + i * l / 6, i % 2 ? -14 : 14); if (pass === 0) ink(c, 22); else { c.lineWidth = 9; c.strokeStyle = "#ffe23a"; } c.stroke(); c.restore(); }
}, 0.4);

// ------------------------------------------------------------------ placement helpers
/** camera-facing group at `position` (same yaw as a character standing there) */
export const Facing: React.FC<{ position: V3; scale?: number; flip?: boolean; children?: React.ReactNode }> = ({ position, scale = 1, flip = false, children }) => (
  <group position={position} scale={[scale * (flip ? -1 : 1), scale, scale]} ref={(g) => { if (g) { g.userData.billboard = true; billboards.add(g); } }}>{children}</group>
);
export const cut = { cutout: true };
export const Spr: React.FC<{ m: THREE.Material; p: V3; w: number; h: number; r?: number }> = ({ m, p, w, h, r = 0 }) => (
  <mesh position={p} rotation={[0, 0, r]} material={m} userData={cut} castShadow={false}><planeGeometry args={[w, h]} /></mesh>);
/** a sprite pop-in scale (0 → overshoot → 1) for time since appearance */
export const popIn = (dt: number) => { if (dt <= 0) return 0; const s = Math.min(1, dt / 0.22) - 1; return 1 + 2.70158 * s * s * s + 1.70158 * s * s; };
