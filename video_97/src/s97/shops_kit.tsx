// SMALL-SHOP KIT (agent "shops") — shared by the three shop sets (kiosk / Videothek / Drogerie-Fotoservice).
// Everything opaque (§21A): props are merged builder geometry with canvas boards; FX / hand props are alpha-cut sprites
// flagged `cutout`. Lights read the global time-of-day (todAt → light) so the whole film shifts together.
import * as THREE from "three";
import React, { useMemo } from "react";
import { billboards, setGroups, setOrigin } from "../shared/registry";
import { todAt, light, Light } from "../shared/tod";
import { GeoBuilder, V3, board, fitText, rng } from "../kit/build";
import { paint } from "../materials";
import type { Pose } from "../characters/anim/bruno";
import { rigPoint } from "../s90/clips_town";
import { Built } from "../s90/home_kit";

export type { V3 };
export { Built };
// ------------------------------------------------------------------ set root
export const Root: React.FC<{ id: string; children?: React.ReactNode }> = ({ id, children }) => { const o = setOrigin(id);
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set(id, g); }}>{children}</group>; };
export const LT = (t: number): Light => light(todAt(t));

// ------------------------------------------------------------------ sprites (alpha-cut, lit like the characters)
const sprCache = new Map<string, THREE.MeshStandardMaterial>();
/** lit alpha-cut sprite (hand props): picks up the scene light a bit + emissive base so it never goes muddy */
export function spr(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, glowK = 0.35) {
  let m = sprCache.get(key);
  if (!m) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!, w, h);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    m = new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: new THREE.Color("#ffffff"), emissiveIntensity: glowK, roughness: 1, metalness: 0, alphaTest: 0.5, side: THREE.DoubleSide });
    sprCache.set(key, m);
  }
  return m;
}
const fxCache = new Map<string, THREE.MeshBasicMaterial>();
/** unlit alpha-cut FX sprite (bubbles, flashes, speed lines) */
export function fx(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, k = 0.95) {
  let m = fxCache.get(key);
  if (!m) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!, w, h);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    m = new THREE.MeshBasicMaterial({ map: tx, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false }); m.color.setScalar(k);
    fxCache.set(key, m);
  }
  return m;
}
export const ink = (c: CanvasRenderingContext2D, lw: number) => { c.lineWidth = lw; c.strokeStyle = "#000"; c.lineJoin = "round"; c.lineCap = "round"; };
const CUT = { cutout: true };
/** camera-yaw-facing group (same yaw a character at `position` gets) */
export const Facing: React.FC<{ position: V3; scale?: number; children?: React.ReactNode }> = ({ position, scale = 1, children }) => (
  <group position={position} scale={scale} ref={(g) => { if (g) { g.userData.billboard = true; billboards.add(g); } }}>{children}</group>);
export const Spr: React.FC<{ m: THREE.Material; p: V3; w: number; h: number; r?: number; flipX?: boolean }> = ({ m, p, w, h, r = 0, flipX }) => (
  <mesh position={p} rotation={[0, 0, r]} scale={[flipX ? -1 : 1, 1, 1]} material={m} userData={CUT}><planeGeometry args={[Math.max(1e-3, w), Math.max(1e-3, h)]} /></mesh>);
/** a sprite in a character's hand (root frame from rigPoint; flip mirrors the position, not the texture) */
export const Held: React.FC<{ pose: Pose; t: number; at: V3; flip?: boolean; scale?: number; hand: "handL" | "handR"; m: THREE.Material; w: number; h: number; off?: [number, number]; r?: number; z?: number }> =
  ({ pose, t, at, flip, scale = 1, hand, m, w, h, off = [0, 0], r = 0, z = 0.12 }) => {
    const [x, y] = rigPoint(pose, t, hand);
    const sx = flip ? -1 : 1;
    return <Facing position={at} scale={scale}><Spr m={m} p={[sx * (x + off[0]), y + off[1], z]} w={w} h={h} r={r} /></Facing>;
  };
/** a free FX sprite in the plane of a character standing at `at` */
export const FxAt: React.FC<{ at: V3; p: [number, number]; m: THREE.Material; w: number; h: number; r?: number; z?: number; scale?: number }> = ({ at, p, m, w, h, r = 0, z = 0.2, scale = 1 }) =>
  <Facing position={at} scale={scale}><Spr m={m} p={[p[0], p[1], z]} w={w} h={h} r={r} /></Facing>;

// ------------------------------------------------------------------ fonts
export const F_BLACK = (s: number) => `900 ${s}px "Arial Black", "DejaVu Sans", Arial, sans-serif`;
export const F_BOLD = (s: number) => `bold ${s}px "DejaVu Sans", Arial, sans-serif`;
export const F_SERIF = (s: number) => `bold italic ${s}px "DejaVu Serif", Georgia, serif`;
export const F_HAND = (s: number) => `bold ${s}px "Comic Sans MS", "DejaVu Sans", sans-serif`;
const centerText = (c: CanvasRenderingContext2D, txt: string, x: number, y: number, maxW: number, size: number, font: (s: number) => string, fill: string, stroke = 0) => {
  c.textAlign = "center"; c.textBaseline = "middle"; fitText(c, txt, maxW, size, font);
  if (stroke) { ink(c, stroke); c.strokeText(txt, x, y); }
  c.fillStyle = fill; c.fillText(txt, x, y);
};
export { centerText };

// ------------------------------------------------------------------ bubbles / FX
/** speech bubble: icon drawer + optional text, tail toward bottom-left (tail=-1) or bottom-right (1) */
export const speechMat = (key: string, text: string, icon: ((c: CanvasRenderingContext2D, x: number, y: number, s: number) => void) | null, tail = -1, thought = false) =>
  fx(`speech|${key}|${text}|${tail}|${thought}`, 768, 512, (c, W, H) => {
    const bx = 40, by = 30, bw = W - 80, bh = H - 170;
    const path = () => { c.beginPath(); c.roundRect(bx, by, bw, bh, 120); };
    if (thought) {
      for (const [x, y, r] of [[W / 2 + tail * 150, H - 105, 34], [W / 2 + tail * 210, H - 45, 22]] as [number, number, number][]) { c.beginPath(); c.arc(x, y, r, 0, 7); ink(c, 14); c.stroke(); c.fillStyle = "#fff"; c.fill(); }
    } else {
      c.beginPath(); c.moveTo(W / 2 + tail * 40, by + bh - 10); c.lineTo(W / 2 + tail * 220, H - 20); c.lineTo(W / 2 + tail * 130, by + bh - 10); c.closePath(); ink(c, 16); c.stroke(); c.fillStyle = "#fff"; c.fill();
    }
    path(); ink(c, 16); c.stroke(); c.fillStyle = "#fff"; c.fill();
    if (!thought) { c.fillStyle = "#fff"; c.fillRect(W / 2 + tail * 40 - (tail > 0 ? 0 : 90), by + bh - 24, 90, 30); }
    const hasT = !!text;
    if (icon) icon(c, hasT ? bx + 150 : W / 2, by + bh / 2, hasT ? 110 : 150);
    if (hasT) centerText(c, text, icon ? bx + 150 + (bw - 150) / 2 + 30 : W / 2, by + bh / 2, icon ? bw - 330 : bw - 80, 96, F_BLACK, "#1a1a22");
  });
/** comic burst with text */
export const burstMat = (text: string, fill = "#fff", fg = "#e0302a") => fx(`burst97|${text}|${fill}|${fg}`, 512, 384, (c, W, H) => {
  const burst = (r0: number, r1: number) => { c.beginPath(); const n = 13; for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? r0 : r1; const x = W / 2 + Math.cos(a) * r * 1.4, y = H / 2 + Math.sin(a) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); };
  c.fillStyle = "#000"; burst(118, 160); c.fill(); c.fillStyle = fill; burst(104, 144); c.fill();
  centerText(c, text, W / 2, H / 2 + 4, W - 160, 100, F_BLACK, fg, 14);
});
/** white-yellow camera flash star */
export const flashMat = () => fx("flash", 512, 512, (c, W) => {
  const star = (r0: number, r1: number, n: number) => { c.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? r0 : r1; const x = W / 2 + Math.cos(a) * r, y = W / 2 + Math.sin(a) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); };
  c.fillStyle = "#000"; star(110, 250, 12); c.fill(); c.fillStyle = "#fff6b0"; star(96, 232, 12); c.fill(); c.fillStyle = "#ffffff"; c.beginPath(); c.arc(W / 2, W / 2, 110, 0, 7); c.fill();
}, 1.0);
/** radial speed lines (around a spinning hand) */
export const speedMat = () => fx("speedlines", 512, 512, (c, W) => {
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + (i % 2) * 0.1; const r0 = 150 + (i % 3) * 18, r1 = 235;
    c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * r0, W / 2 + Math.sin(a) * r0); c.lineTo(W / 2 + Math.cos(a) * r1, W / 2 + Math.sin(a) * r1); ink(c, 16); c.stroke(); c.lineWidth = 7; c.strokeStyle = "#fff"; c.stroke(); }
});
/** curved motion arcs (circular winding) */
export const swirlMat = () => fx("swirl", 512, 512, (c, W) => {
  for (const r of [120, 170]) { c.beginPath(); c.arc(W / 2, W / 2, r, -0.3, 2.2); ink(c, 18); c.stroke(); c.lineWidth = 8; c.strokeStyle = "#fff"; c.stroke(); }
  for (const r of [120, 170]) { c.beginPath(); c.arc(W / 2, W / 2, r, 3.0, 5.4); ink(c, 18); c.stroke(); c.lineWidth = 8; c.strokeStyle = "#fff"; c.stroke(); }
});
export const heartMat = () => fx("heart", 256, 256, (c) => {
  c.beginPath(); c.moveTo(128, 210); c.bezierCurveTo(10, 130, 40, 30, 128, 80); c.bezierCurveTo(216, 30, 246, 130, 128, 210); ink(c, 16); c.stroke(); c.fillStyle = "#ff4a6a"; c.fill();
});

// ------------------------------------------------------------------ small hand props
export const boneMat = () => spr("bone", 256, 128, (c) => {
  ink(c, 12); c.fillStyle = "#f2e2c0";
  c.beginPath(); c.roundRect(60, 46, 136, 36, 14); for (const [x, y] of [[50, 44], [50, 84], [206, 44], [206, 84]]) { c.moveTo(x + 26, y); c.arc(x, y, 26, 0, 7); } c.stroke(); c.fill();
  c.fillStyle = "#f2e2c0"; c.fillRect(60, 50, 136, 28);
});
export const cardMat = () => spr("bankcard", 320, 200, (c, W, H) => {
  ink(c, 12); const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#2a5ad0"); g.addColorStop(1, "#7a3ad0");
  c.fillStyle = g; c.beginPath(); c.roundRect(10, 10, W - 20, H - 20, 22); c.fill(); c.stroke();
  c.fillStyle = "#e8c860"; c.beginPath(); c.roundRect(40, 70, 56, 44, 8); c.fill(); c.lineWidth = 3; c.stroke();
  c.strokeStyle = "#fff"; c.lineWidth = 7; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(220, 92, 18 + i * 18, -0.8, 0.8); c.stroke(); }
  c.fillStyle = "#fff"; c.font = F_BOLD(22); c.fillText("**** 2026", 40, 160);
});
/** fictional DM-like notes (no portraits): value, colour */
export const noteMat = (v: number) => spr(`dmnote|${v}`, 400, 200, (c, W, H) => {
  const col = v === 10 ? "#5a5ab8" : v === 20 ? "#3a9a5a" : "#b8723a";
  ink(c, 10); c.fillStyle = "#f2ead6"; c.fillRect(8, 8, W - 16, H - 16); c.strokeRect(8, 8, W - 16, H - 16);
  c.fillStyle = col; c.fillRect(20, 20, W - 40, H - 40);
  c.fillStyle = "#f2ead6"; c.beginPath(); c.ellipse(110, H / 2, 70, 62, 0, 0, 7); c.fill();
  c.strokeStyle = col; c.lineWidth = 4; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(110, H / 2, 20 + i * 10, 18 + i * 9, 0.4 * i, 0, 7); c.stroke(); }
  c.fillStyle = "#fff"; c.textAlign = "right"; c.font = F_BLACK(64); c.fillText(String(v), W - 34, 92); c.font = F_BOLD(26); c.fillText("MARK", W - 34, 140);
  c.fillStyle = "rgba(255,255,255,0.35)"; for (let i = 0; i < 6; i++) c.fillRect(200, 40 + i * 8, 80, 3);
});
export const coinMat = (txt = "1", gold = false) => spr(`coin97|${txt}|${gold}`, 128, 128, (c, W) => {
  ink(c, 9); c.fillStyle = gold ? "#d8b048" : "#c8ccd2"; c.beginPath(); c.arc(W / 2, W / 2, 56, 0, 7); c.fill(); c.stroke();
  c.lineWidth = 3; c.beginPath(); c.arc(W / 2, W / 2, 44, 0, 7); c.stroke();
  c.fillStyle = "#3a3a42"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = F_BLACK(txt.length > 2 ? 26 : 40); c.fillText(txt, W / 2, W / 2 - 4); c.font = F_BOLD(16); c.fillText(gold ? "PF" : "DM", W / 2, W / 2 + 28);
});
export const walletMat = () => spr("wallet", 256, 192, (c, W, H) => {
  ink(c, 12); c.fillStyle = "#6a3a22"; c.beginPath(); c.roundRect(14, 30, W - 28, H - 50, 18); c.fill(); c.stroke();
  c.fillStyle = "#8a5232"; c.beginPath(); c.roundRect(14, 30, W - 28, 60, 18); c.fill(); c.stroke();
  c.fillStyle = "#5a5ab8"; c.fillRect(40, 14, 120, 30); c.strokeRect(40, 14, 120, 30); c.fillStyle = "#3a9a5a"; c.fillRect(80, 8, 110, 30); c.strokeRect(80, 8, 110, 30);
  c.fillStyle = "#d8b048"; c.beginPath(); c.arc(200, 70, 14, 0, 7); c.fill(); c.stroke();
});
/** egg toy (held), with a tiny pixel pet */
export const eggHandMat = (frame = 0) => spr(`egghand|${frame}`, 256, 300, (c, W, H) => { drawEgg(c, W / 2, H / 2 + 6, 110, frame); }, 0.4);
export function drawEgg(c: CanvasRenderingContext2D, cx: number, cy: number, s: number, frame = 0) {
  c.save(); c.translate(cx, cy);
  ink(c, s * 0.09); c.fillStyle = "#ff7ab8";
  c.beginPath(); c.ellipse(0, 0, s * 0.95, s * 1.18, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = "rgba(255,255,255,0.35)"; c.beginPath(); c.ellipse(-s * 0.45, -s * 0.6, s * 0.18, s * 0.3, -0.5, 0, 7); c.fill();
  c.fillStyle = "#ffd0e6"; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(Math.cos(i * 2.4) * s * 0.7, Math.sin(i * 1.7) * s * 0.9, s * 0.06, 0, 7); c.fill(); }
  // screen
  c.fillStyle = "#e8e0d0"; c.beginPath(); c.roundRect(-s * 0.58, -s * 0.62, s * 1.16, s * 0.98, s * 0.14); c.fill(); ink(c, s * 0.05); c.stroke();
  c.fillStyle = "#a8c878"; c.fillRect(-s * 0.46, -s * 0.5, s * 0.92, s * 0.74);
  // pixel pet (blob with eyes), 2 frames
  const px = s * 0.085, ox = -s * 0.28 + (frame ? s * 0.08 : 0), oy = -s * 0.42 + (frame ? s * 0.04 : 0);
  const pet = ["..XXXX..", ".XXXXXX.", "XX.XX.XX", "XXXXXXXX", "XX....XX", ".XXXXXX.", ".X....X."];
  c.fillStyle = "#1e2a12"; pet.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === "X") c.fillRect(ox + i * px, oy + j * px, px * 0.92, px * 0.92); }));
  c.fillRect(-s * 0.42, s * 0.14, s * 0.84, px * 0.5);
  // 3 buttons
  for (const [x, y] of [[-0.42, 0.68], [0, 0.82], [0.42, 0.68]]) { c.fillStyle = "#ffe23a"; c.beginPath(); c.arc(x * s, y * s, s * 0.12, 0, 7); c.fill(); ink(c, s * 0.04); c.stroke(); }
  c.restore();
}
export const eggIcon = (c: CanvasRenderingContext2D, x: number, y: number, s: number) => drawEgg(c, x, y, s * 0.72, 0);
export const vhsMat = (title = "LASER NINJA", col = "#d02a2a") => spr(`vhs|${title}|${col}`, 384, 220, (c, W, H) => {
  ink(c, 12); c.fillStyle = "#24242a"; c.beginPath(); c.roundRect(10, 10, W - 20, H - 20, 12); c.fill(); c.stroke();
  c.fillStyle = "#f2ead8"; c.fillRect(40, 28, W - 80, 64); c.fillStyle = col; c.fillRect(40, 28, W - 80, 18);
  centerText(c, title, W / 2, 70, W - 100, 34, F_BLACK, "#1a1a22");
  c.fillStyle = "#3a3a44"; c.beginPath(); c.roundRect(100, 110, W - 200, 70, 10); c.fill();
  c.fillStyle = "#d8d8d8"; c.beginPath(); c.arc(150, 145, 24, 0, 7); c.arc(W - 150, 145, 24, 0, 7); c.fill();
  c.fillStyle = "#6a3a22"; c.fillRect(175, 136, W - 350, 18);
});
export const pencilMat = () => spr("pencil", 64, 384, (c, W, H) => {
  ink(c, 8); c.fillStyle = "#ffcf2a"; c.beginPath(); c.moveTo(14, 60); c.lineTo(50, 60); c.lineTo(50, H - 30); c.lineTo(14, H - 30); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#f0c8a0"; c.beginPath(); c.moveTo(14, 60); c.lineTo(32, 6); c.lineTo(50, 60); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#2a2a2a"; c.beginPath(); c.moveTo(26, 24); c.lineTo(32, 6); c.lineTo(38, 24); c.fill();
  c.fillStyle = "#ff8aa0"; c.fillRect(14, H - 30, 36, 24); c.strokeRect(14, H - 30, 36, 24);
});
/** brown magnetic tape spaghetti (seed = variant) */
export const tapeMat = (seed = 1) => spr(`tape97|${seed}`, 512, 512, (c) => {
  const r = rng(seed * 31 + 5);
  const loops: [number, number, number, number, number][] = Array.from({ length: 7 }, () => [120 + r() * 270, 140 + r() * 240, 50 + r() * 120, 30 + r() * 90, r() * 3]);
  for (const pass of [0, 1]) {
    for (const [x, y, a, b, rr] of loops) { c.save(); c.translate(x, y); c.rotate(rr); c.beginPath(); c.ellipse(0, 0, a, b, 0, 0.3, 5.9); if (pass === 0) { ink(c, 22); c.stroke(); } else { c.lineWidth = 9; c.strokeStyle = "#7a4426"; c.stroke(); } c.restore(); }
    c.beginPath(); c.moveTo(40, 470); c.bezierCurveTo(200, 380, 300, 520, 480, 440); if (pass === 0) { ink(c, 22); c.stroke(); } else { c.lineWidth = 9; c.strokeStyle = "#8a5030"; c.stroke(); }
  }
}, 0.25);
/** disposable camera (front) with the frame counter window showing n (readable in a close-up) */
export const dispoMat = (n: number) => spr(`dispo|${n}`, 420, 260, (c, W, H) => {
  ink(c, 12); c.fillStyle = "#2a2a30"; c.beginPath(); c.roundRect(10, 30, W - 20, H - 44, 22); c.fill(); c.stroke();
  c.fillStyle = "#f2c81e"; c.beginPath(); c.roundRect(10, 30, W - 20, 70, [22, 22, 0, 0]); c.fill(); c.stroke();
  c.fillStyle = "#2a8a4a"; c.fillRect(12, 100, W - 24, 26);
  centerText(c, "SCHNAPPI 27", 150, 66, 230, 40, F_BLACK, "#c8281e");
  // lens
  c.fillStyle = "#555"; c.beginPath(); c.arc(220, 172, 52, 0, 7); c.fill(); ink(c, 10); c.stroke(); c.fillStyle = "#1a1a28"; c.beginPath(); c.arc(220, 172, 30, 0, 7); c.fill();
  c.fillStyle = "rgba(160,200,255,0.6)"; c.beginPath(); c.arc(210, 162, 9, 0, 7); c.fill();
  // flash window + viewfinder
  c.fillStyle = "#e8eef4"; c.fillRect(40, 140, 80, 44); ink(c, 6); c.strokeRect(40, 140, 80, 44);
  c.fillStyle = "#7a8a9a"; c.fillRect(300, 44, 60, 36); c.strokeRect(300, 44, 60, 36);
  // counter window (top-right): big readable number
  c.fillStyle = "#f8f4e8"; c.beginPath(); c.roundRect(300, 136, 92, 72, 10); c.fill(); ink(c, 7); c.stroke();
  c.fillStyle = n <= 3 ? "#d82a1e" : "#1a1a22"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = F_BLACK(54); c.fillText(String(n), 346, 174);
  // shutter button
  c.fillStyle = "#c8281e"; c.beginPath(); c.roundRect(60, 16, 60, 22, 6); c.fill(); ink(c, 6); c.stroke();
});
export const envelopeMat = () => spr("photoenv", 320, 230, (c, W, H) => {
  ink(c, 10); c.fillStyle = "#f2e2a8"; c.fillRect(10, 10, W - 20, H - 20); c.strokeRect(10, 10, W - 20, H - 20);
  c.fillStyle = "#c8281e"; c.fillRect(10, 10, W - 20, 50); centerText(c, "FOTO-EXPRESS", W / 2, 36, W - 60, 34, F_BLACK, "#fff");
  centerText(c, "Ihre Bilder!", W / 2, 110, W - 60, 40, F_HAND, "#1a1a22"); centerText(c, "27 Abzüge · 9×13", W / 2, 162, W - 60, 26, F_BOLD, "#3a3a44");
});
/** a photo print: "wurst" pose variants, or "thumb" = giant blurry pink thumb over it */
export function drawPrint(c: CanvasRenderingContext2D, W: number, H: number, kind: "wurst" | "thumb" | "nose", v: number) {
  c.fillStyle = "#fbf8f0"; c.fillRect(0, 0, W, H);
  const x0 = 18, y0 = 18, w = W - 36, h = H - 36;
  c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip();
  // background: shop shelf colours
  const g = c.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, ["#e8c890", "#b8d0e0", "#e0b8a0"][v % 3]); g.addColorStop(1, "#c8a070"); c.fillStyle = g; c.fillRect(x0, y0, w, h);
  c.fillStyle = "rgba(255,255,255,0.25)"; for (let i = 0; i < 5; i++) c.fillRect(x0, y0 + 20 + i * 40, w, 6);
  if (kind === "nose") {
    c.fillStyle = "#f4d0ae"; c.fillRect(x0, y0, w, h);
    c.fillStyle = "#3a1a14"; c.beginPath(); c.ellipse(x0 + w * 0.32, y0 + h * 0.58, w * 0.14, h * 0.2, 0.3, 0, 7); c.ellipse(x0 + w * 0.68, y0 + h * 0.58, w * 0.14, h * 0.2, -0.3, 0, 7); c.fill();
    c.fillStyle = "rgba(255,255,255,0.4)"; c.beginPath(); c.ellipse(x0 + w * 0.5, y0 + h * 0.2, w * 0.3, h * 0.1, 0, 0, 7); c.fill();
  } else {
    // simple Wurst (dachshund, red collar + cap) in different poses
    const cx = x0 + w * (0.45 + 0.1 * Math.sin(v)), cy = y0 + h * 0.62, s = w * 0.0042 * (1 + 0.1 * (v % 2));
    c.save(); c.translate(cx, cy); c.scale(s * 100 / 100, s * 100 / 100); c.rotate(0.15 * Math.sin(v * 1.7));
    ink(c, 6 / s * 0.01 + 5); c.fillStyle = "#b8682e";
    c.beginPath(); c.roundRect(-60, -18, 120, 40, 20); c.fill(); c.stroke();
    for (const lx of [-48, -30, 30, 46]) { c.beginPath(); c.roundRect(lx - 6, 14, 12, 26, 5); c.fill(); c.stroke(); }
    c.beginPath(); c.ellipse(70, -30, 26, 22, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(94, -24, 16, 11, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(108, -26, 5, 0, 7); c.fill(); c.beginPath(); c.arc(74, -36, 4, 0, 7); c.fill();
    c.fillStyle = "#8a4a1e"; c.beginPath(); c.ellipse(58, -20, 10, 20, 0.3, 0, 7); c.fill(); c.stroke();
    c.fillStyle = "#e0302a"; c.fillRect(46, -14, 10, 26); c.beginPath(); c.ellipse(66, -54, 20, 9, -0.2, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = "#b8682e"; c.lineWidth = 8; c.beginPath(); c.moveTo(-58, -8); c.quadraticCurveTo(-82, -40, -74, -52); c.stroke();
    c.restore();
    if (kind === "thumb") {
      const tx = x0 + w * (v % 2 ? 0.12 : 0.85), ty = y0 + h * (v % 3 === 0 ? 0.2 : 0.75);
      c.filter = "blur(14px)";
      const tg = c.createRadialGradient(tx, ty, 10, tx, ty, w * 0.6); tg.addColorStop(0, "#ffb8a0"); tg.addColorStop(0.6, "#f08a78"); tg.addColorStop(1, "#c85a50");
      c.fillStyle = tg; c.beginPath(); c.ellipse(tx, ty, w * 0.5, h * 0.62, v % 2 ? 0.5 : -0.5, 0, 7); c.fill();
      c.fillStyle = "rgba(255,230,220,0.6)"; c.beginPath(); c.ellipse(tx + (v % 2 ? 30 : -30), ty - 20, w * 0.18, h * 0.24, 0.4, 0, 7); c.fill();
      c.filter = "none";
    }
  }
  c.restore();
  c.strokeStyle = "rgba(0,0,0,0.25)"; c.lineWidth = 3; c.strokeRect(1.5, 1.5, W - 3, H - 3);
}
export const printMat = (kind: "wurst" | "thumb" | "nose", v: number) => board(`print|${kind}|${v}`, 360, 260, (c, W, H) => drawPrint(c, W, H, kind, v));
export const printSpr = (kind: "wurst" | "thumb" | "nose", v: number) => spr(`prints|${kind}|${v}`, 360, 260, (c, W, H) => { drawPrint(c, W, H, kind, v); ink(c, 8); c.strokeRect(4, 4, W - 8, H - 8); }, 0.45);
/** flying calendar page */
export const calPageMat = (day: string, wd: string) => spr(`calpage|${day}|${wd}`, 300, 380, (c, W, H) => {
  ink(c, 10); c.fillStyle = "#f6f0e2"; c.fillRect(10, 10, W - 20, H - 20); c.strokeRect(10, 10, W - 20, H - 20);
  c.fillStyle = "#c8281e"; c.fillRect(10, 10, W - 20, 70); centerText(c, "NOVEMBER", W / 2, 46, W - 60, 38, F_BLACK, "#fff");
  centerText(c, day, W / 2, 190, W - 60, 150, F_BLACK, "#1a1a22"); centerText(c, wd, W / 2, 320, W - 60, 48, F_BLACK, "#c8281e");
});

// ------------------------------------------------------------------ sky dome (uniform colours from L, cheap)
export const SkyDome: React.FC<{ L: Light; r?: number }> = ({ L, r = 120 }) => {
  const m = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "uniform vec3 top; uniform vec3 mid; uniform vec3 hor; varying vec3 vP; void main(){ float y = vP.y; vec3 c = y < 0.08 ? hor : (y < 0.35 ? mix(hor, mid, (y-0.08)/0.27) : mix(mid, top, clamp((y-0.35)/0.5,0.0,1.0))); gl_FragColor = vec4(c, 1.0); }",
  }), []);
  // colours are sRGB hex → shader writes them as-is into the linear pipeline like GradientSky's texture does
  m.uniforms.top.value.copy(L.skyTop); m.uniforms.mid.value.copy(L.skyMid); m.uniforms.hor.value.copy(L.skyHorizon);
  return <mesh material={m} renderOrder={-1}><sphereGeometry args={[r, 24, 16]} /></mesh>;
};

// ------------------------------------------------------------------ lights
/** exterior: sun (shadows) + hemisphere, all from L */
export const ExtLight: React.FC<{ L: Light; target: V3; size?: number; k?: number }> = ({ L, target, size = 16, k = 1 }) => {
  const sun = useMemo(() => {
    const l = new THREE.DirectionalLight("#ffffff", 1); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0005; l.shadow.normalBias = 0.03; l.shadow.radius = 3;
    const c = l.shadow.camera as THREE.OrthographicCamera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 1; c.far = 120; c.updateProjectionMatrix(); return l;
  }, [size]);
  sun.color.copy(L.sunColor); sun.intensity = L.sunInt * k;
  const hemi = useMemo(() => new THREE.HemisphereLight("#ffffff", "#000000", 1), []);
  hemi.color.copy(L.hemiSky); hemi.groundColor.copy(L.hemiGround); hemi.intensity = L.hemiInt;
  const d = L.sunDir;
  return <><primitive object={sun} position={[target[0] + d[0] * 2.5, target[1] + d[1] * 2.5, target[2] + d[2] * 2.5]} /><primitive object={sun.target} position={target} /><primitive object={hemi} /></>;
};
/** interior shop light: window sun (colour from L.interiorWindow × sun), sky fill, warm ceiling tubes, soft front fill */
export const IntLight: React.FC<{ L: Light; target: V3; sunFrom: V3; sun?: number; hemi?: number; front?: number; frontFrom?: V3; tubes?: V3[]; tube?: number; size?: number }> =
  ({ L, target, sunFrom, sun = 2.4, hemi = 0.95, front = 0.8, frontFrom = [2, 5, 9], tubes = [], tube = 5, size = 8 }) => {
    const sunL = useMemo(() => {
      const l = new THREE.DirectionalLight("#ffe0b0", 1); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; l.shadow.radius = 2.5;
      const c = l.shadow.camera as THREE.OrthographicCamera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 0.5; c.far = 60; c.updateProjectionMatrix(); return l;
    }, [size]);
    sunL.color.copy(L.interiorWindow).multiply(L.sunColor); sunL.intensity = sun * (L.sunInt / 3.6);
    const frontL = useMemo(() => new THREE.DirectionalLight("#fff1dc", 1), []);
    frontL.intensity = front; frontL.color.set("#fff1dc").lerp(L.interiorWindow, 0.4);
    const hemiL = useMemo(() => new THREE.HemisphereLight("#fff2de", "#8a6a54", 1), []);
    hemiL.color.set("#fff2de").lerp(L.hemiSky, 0.3); hemiL.groundColor.set("#8a6a54"); hemiL.intensity = hemi;
    const sp: V3 = [target[0] + sunFrom[0], target[1] + sunFrom[1], target[2] + sunFrom[2]];
    return <>
      <primitive object={sunL} position={sp} /><primitive object={sunL.target} position={target} />
      <primitive object={frontL} position={[target[0] + frontFrom[0], target[1] + frontFrom[1], target[2] + frontFrom[2]]} /><primitive object={frontL.target} position={target} />
      <primitive object={hemiL} />
      {tubes.map((p, i) => <pointLight key={i} args={["#ffe8c8", tube, 9, 1.6]} position={p} />)}
    </>;
  };

// ------------------------------------------------------------------ builders
const T = paint;
export const M = {
  shelfWood: () => T("#c8a070", { pattern: "wood", rough: 0.7 }),
  shelfWhite: () => T("#eeeae0", { rough: 0.6 }),
  shelfMetal: () => T("#b8bcc4", { metal: 0.3, rough: 0.5 }),
  counterTop: () => T("#7a5032", { pattern: "wood", rough: 0.6 }),
  formica: () => T("#d8c8a0", { rough: 0.6 }),
  green: () => T("#3a7a5a", { rough: 0.7 }),
  cream: () => T("#f0e6cc", { rough: 0.8 }),
  red: () => T("#c8382a", { rough: 0.7 }),
  dark: () => T("#2c2c34", { rough: 0.55 }),
  chrome: () => T("#c8ccd4", { metal: 0.7, rough: 0.35, pattern: "metal" }),
  tube: () => T("#fff8e8", { emissive: "#fff4dc", emissiveIntensity: 1.2 }),
};
/** shelf unit: back board + n shelves; `face` = board texture covering the front of the stock on each shelf (one per shelf) */
export function shelfUnit(b: GeoBuilder, at: V3, rot: number, o: { w: number; h: number; d?: number; n: number; mat?: THREE.Material; stock?: (i: number) => THREE.Material | null; stockH?: number; back?: THREE.Material; base?: number }) {
  const d = o.d ?? 0.55, m = o.mat ?? M.shelfWood(), base = o.base ?? 0.25;
  b.push(at, rot);
  b.box(o.back ?? m, [0, o.h / 2, -d / 2 + 0.02], [o.w, o.h, 0.04]);
  for (const sx of [-1, 1]) b.box(m, [sx * (o.w / 2 - 0.03), o.h / 2, 0], [0.06, o.h, d]);
  b.box(m, [0, o.h - 0.03, 0], [o.w, 0.06, d]); b.box(m, [0, base / 2, 0.0], [o.w, base, d]);
  const step = (o.h - base - 0.1) / o.n;
  for (let i = 0; i < o.n; i++) {
    const y = base + i * step; b.box(m, [0, y, 0], [o.w - 0.06, 0.04, d]);
    const s = o.stock?.(i); if (s) { const sh = Math.min(step - 0.06, o.stockH ?? step * 0.78); b.box(s, [0, y + 0.02 + sh / 2, -0.04], [o.w - 0.12, sh, d - 0.16]); }
  }
  b.pop();
}
/** a row of cylinders (bottles / jars) along x */
export function bottleRow(b: GeoBuilder, at: V3, n: number, gap: number, h: number, r: number, mats: THREE.Material[], cap?: THREE.Material) {
  for (let i = 0; i < n; i++) { const m = mats[i % mats.length]; const hh = h * (0.9 + 0.1 * ((i * 7) % 3) / 2);
    b.cyl(m, [at[0] + i * gap, at[1] + hh / 2, at[2]], r, hh, r, 10); if (cap) b.cyl(cap, [at[0] + i * gap, at[1] + hh + 0.03, at[2]], r * 0.45, 0.06, r * 0.45, 8); }
}
/** a bunch of fluorescent tubes on the ceiling */
export function tubeLamp(b: GeoBuilder, at: V3, len = 1.6, rot = 0) {
  b.push(at, rot); b.box(M.shelfWhite(), [0, 0.04, 0], [len + 0.1, 0.06, 0.3]); b.cyl(M.tube(), [0, -0.04, -0.07], 0.04, len, 0.04, 8, [0, 0, Math.PI / 2]); b.cyl(M.tube(), [0, -0.04, 0.07], 0.04, len, 0.04, 8, [0, 0, Math.PI / 2]); b.pop();
}
/** potted plant (rubber tree / Ficus) */
export function plant(b: GeoBuilder, at: V3, s = 1) {
  const pot = T("#b8582e", { raw: true }), leaf = T("#3f8a36", { raw: true }), leaf2 = T("#56a040", { raw: true });
  b.push(at, 0, s); b.cyl(pot, [0, 0.25, 0], 0.3, 0.5, 0.22, 12); b.cyl(T("#5a3a22"), [0, 0.8, 0], 0.03, 1.0, 0.04, 6);
  const r = rng(Math.round(at[0] * 10 + at[2] * 3));
  for (let i = 0; i < 9; i++) { const a = i * 2.1, y = 0.7 + i * 0.12; b.geo(i % 2 ? leaf : leaf2, new THREE.SphereGeometry(0.2, 8, 6), [Math.cos(a) * (0.22 + r() * 0.1), y, Math.sin(a) * 0.22], [0, a, 0.6], [1.2, 0.35, 0.7]); }
  b.pop();
}
/** a board with a German sign drawn on it (cream / red etc.) */
export const signMat = (text: string, bg = "#c8281e", fg = "#fff", w = 1024, h = 256, font = F_BLACK, sub = "") => board(`sign97|${text}|${bg}|${fg}|${w}|${h}|${sub}`, w, h, (c, W, H) => {
  c.fillStyle = "#1a1a22"; c.fillRect(0, 0, W, H); c.fillStyle = bg; c.fillRect(10, 10, W - 20, H - 20);
  if (sub) { centerText(c, text, W / 2, H * 0.4, W - 80, H * 0.42, font, fg); centerText(c, sub, W / 2, H * 0.78, W - 80, H * 0.2, F_BOLD, fg); }
  else centerText(c, text, W / 2, H / 2 + 4, W - 80, H * 0.6, font, fg);
});
/** handwritten paper sign (A4-ish, taped) */
export const paperSign = (lines: string[], key = "", red = 0) => board(`paper97|${lines.join("/")}|${key}|${red}`, 600, 420, (c, W, H) => {
  c.fillStyle = "#fbf7ea"; c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(230,220,180,0.9)"; c.fillRect(W / 2 - 60, 0, 120, 26);
  const n = lines.length, lh = (H - 60) / n;
  lines.forEach((l, i) => centerText(c, l, W / 2, 40 + lh * (i + 0.5), W - 60, Math.min(lh * 0.8, 110), F_HAND, i === red ? "#c8281e" : "#1a2a7a"));
});
