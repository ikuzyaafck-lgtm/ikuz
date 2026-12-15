// 90s APARTMENT KIT — furniture + painted 90s details (agent A). Generic designs, no brands/logos.
// Every piece is a builder function: piece(b, at, rotY, opts) in set-local units (1 ≈ 0.7 m), front faces +z
// before rotation. Merge many pieces with <Built id build={(b) => { bed(b, …); desk(b, …) }} />.
// Planned for the next rooms (same pattern): schrankwand(), sofa(), crtTV({big}), phoneTable()+cordedPhone(), beigePC().
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { GeoBuilder, V3, board, fitText, rng } from "../kit/build";
import { canvasTexture, paint, glow } from "../materials";
import { HM, panel } from "./home_kit";

const rbox = (w: number, h: number, d: number, r = 0.06, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
const FONT = (s: number, w = 900) => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
const COND = (s: number) => `bold ${s}px "DejaVu Sans Condensed", "DejaVu Sans", Arial, sans-serif`;
const SERIF = (s: number) => `bold ${s}px "DejaVu Serif", serif`;

// ================================================================== textiles
/** loud 90s duvet: teal/purple ground, yellow + magenta zigzags, triangles and squiggles (world-projected) */
export const duvetMat = () => canvasTexture("h-duvet97", 512, 512, (c) => {
  const r = rng(97); c.fillStyle = "#2f7f86"; c.fillRect(0, 0, 512, 512);
  c.fillStyle = "#5a3f8a"; for (let i = 0; i < 4; i++) c.fillRect(0, i * 128 + 64, 512, 64);
  c.lineWidth = 12; c.lineJoin = "round";
  for (let k = 0; k < 4; k++) { c.strokeStyle = k % 2 ? "#e8c43a" : "#d44a86"; c.beginPath(); for (let x = -20; x <= 540; x += 40) c.lineTo(x, k * 128 + 40 + ((x / 40) % 2 ? -18 : 18)); c.stroke(); }
  for (let i = 0; i < 26; i++) { const x = r() * 512, y = r() * 512, s = 14 + r() * 16; c.fillStyle = ["#f0e6d0", "#e8c43a", "#3a2a5a", "#e07a3a"][i % 4];
    c.save(); c.translate(x, y); c.rotate(r() * 6); c.beginPath(); c.moveTo(-s, s); c.lineTo(s, s); c.lineTo(0, -s); c.fill(); c.restore(); }
  c.lineWidth = 6; c.strokeStyle = "#f0e6d0";
  for (let i = 0; i < 14; i++) { const x = r() * 512, y = r() * 512; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 15, y - 20, x + 30, y + 20, x + 45, y); c.stroke(); }
  for (let i = 0; i < 40; i++) { c.fillStyle = "#e8c43a"; c.beginPath(); c.arc(r() * 512, r() * 512, 5, 0, 7); c.fill(); }
}, [1, 1], { worldMap: 1.3, bumpScale: 0.6, pattern: "fabric", detail: 0.08, rough: 0.95 });
export const pillowMat = () => canvasTexture("h-pillow97", 256, 256, (c) => {
  c.fillStyle = "#e6dcc6"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#5a3f8a"; for (let i = 0; i < 8; i++) c.fillRect(0, i * 32, 256, 8);
}, [1, 1], { worldMap: 0.7, pattern: "fabric", rough: 0.95 });
export const sheetMat = () => paint("#e9e2d2", { pattern: "fabric", rough: 0.95 });
/** Eckbank cushions: brown/orange floral (Cord-Polster look) */
export const cushionMat = () => canvasTexture("h-cushion", 256, 256, (c) => {
  const r = rng(5); c.fillStyle = "#8a5a36"; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 18; i++) { const x = r() * 256, y = r() * 256; c.fillStyle = i % 2 ? "#c9863e" : "#e0b46a"; for (let k = 0; k < 5; k++) { const a = k * 1.256; c.beginPath(); c.ellipse(x + Math.cos(a) * 10, y + Math.sin(a) * 10, 9, 5, a, 0, 7); c.fill(); } c.fillStyle = "#5e3a22"; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }
  c.fillStyle = "rgba(0,0,0,0.12)"; for (let x = 0; x < 256; x += 8) c.fillRect(x, 0, 3, 256);
}, [1, 1], { worldMap: 0.8, pattern: "fabric", bumpScale: 1.0, rough: 0.95 });
/** Wachstuch (oilcloth): red/white gingham with little fruit */
export const oilclothMat = () => canvasTexture("h-oilcloth", 512, 512, (c) => {
  c.fillStyle = "#f2ead8"; c.fillRect(0, 0, 512, 512);
  c.fillStyle = "rgba(200,60,50,0.55)"; for (let i = 0; i < 8; i += 2) { c.fillRect(i * 64, 0, 64, 512); c.fillRect(0, i * 64, 512, 64); }
  c.fillStyle = "rgba(170,40,40,0.35)"; for (let i = 0; i < 8; i += 2) for (let j = 0; j < 8; j += 2) c.fillRect(i * 64, j * 64, 64, 64);
  const r = rng(9); for (let i = 0; i < 10; i++) { const x = 32 + Math.floor(r() * 8) * 64, y = 32 + Math.floor(r() * 8) * 64;
    if (i % 2) { c.fillStyle = "#d8342a"; c.beginPath(); c.arc(x - 6, y + 4, 10, 0, 7); c.arc(x + 7, y + 6, 10, 0, 7); c.fill(); c.strokeStyle = "#3a6a2a"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 6, y - 4); c.lineTo(x, y - 16); c.lineTo(x + 7, y - 2); c.stroke(); }
    else { c.fillStyle = "#e8b83a"; c.beginPath(); c.ellipse(x, y, 16, 11, 0.5, 0, 7); c.fill(); c.fillStyle = "#4a7a32"; c.beginPath(); c.ellipse(x + 10, y - 12, 7, 4, -0.6, 0, 7); c.fill(); } }
}, [1, 1], { worldMap: 1.4, pattern: "plaster", rough: 0.35, sheen: 0.2 });

// ================================================================== bedroom
/** Kiefer bed along z (headboard at the back, foot toward +z). at = back-left-floor corner? no: at = centre of the headboard foot line. */
export function bed(b: GeoBuilder, at: V3, rot = 0, o: { len?: number; wid?: number; top?: number } = {}) {
  const L = o.len ?? 2.85, W = o.wid ?? 1.4, top = o.top ?? 0.62, wd = HM.pine(), wdD = HM.pineDark();
  b.push(at, rot);
  // frame
  b.box(wd, [0, top - 0.28, L / 2], [W + 0.1, 0.2, L]);
  for (const sx of [-1, 1]) for (const z of [0.05, L - 0.05]) b.box(wdD, [sx * (W / 2), 0.15, z], [0.1, 0.3, 0.1]);
  // headboard: posts + rails + slats
  for (const sx of [-1, 1]) b.box(wd, [sx * (W / 2 + 0.02), 0.65, 0.04], [0.12, 1.3, 0.12]);
  b.box(wd, [0, 1.26, 0.04], [W + 0.04, 0.1, 0.1]).box(wd, [0, top + 0.02, 0.04], [W, 0.08, 0.08]);
  for (let i = 0; i < 9; i++) b.box(wdD, [-W / 2 + 0.12 + i * (W - 0.24) / 8, (top + 1.26) / 2, 0.04], [0.055, 1.26 - top, 0.04]);
  // low footboard
  for (const sx of [-1, 1]) b.box(wd, [sx * (W / 2 + 0.02), 0.42, L], [0.12, 0.84, 0.12]);
  b.box(wd, [0, 0.8, L], [W + 0.04, 0.09, 0.1]).box(wd, [0, 0.52, L], [W, 0.22, 0.05]);
  // mattress + sheet
  b.geo(sheetMat(), rbox(W - 0.04, 0.24, L - 0.12, 0.07), [0, top - 0.1, L / 2]);
  b.pop();
}
/** duvet as a soft rounded slab (y0 = mattress top), optional pillow at the head end */
export function bedding(b: GeoBuilder, at: V3, rot = 0, o: { len?: number; wid?: number; top?: number; z0?: number; thick?: number; pillow?: boolean } = {}) {
  const L = o.len ?? 2.85, W = o.wid ?? 1.4, top = o.top ?? 0.62, z0 = o.z0 ?? 0.55, th = o.thick ?? 0.24;
  b.push(at, rot);
  if (o.pillow !== false) b.geo(pillowMat(), rbox(W * 0.78, 0.26, 0.5, 0.1), [0, top + 0.12, 0.34], [-0.35, 0, 0]);
  const dl = L - z0 - 0.02;
  b.geo(duvetMat(), rbox(W + 0.12, th, dl, 0.1), [0, top + th / 2 - 0.03, z0 + dl / 2]);
  // hanging sides of the duvet
  for (const sx of [-1, 1]) b.geo(duvetMat(), rbox(0.08, 0.36, dl - 0.1, 0.035), [sx * (W / 2 + 0.07), top - 0.12, z0 + dl / 2 + 0.03]);
  b.geo(duvetMat(), rbox(W + 0.1, 0.3, 0.08, 0.035), [0, top - 0.08, L - 0.06]);
  b.pop();
}
export function nightstand(b: GeoBuilder, at: V3, rot = 0, h = 0.8) {
  const wd = HM.pine(), w = 0.66, d = 0.56; b.push(at, rot);
  b.box(wd, [0, h / 2 + 0.04, 0], [w, h - 0.08, d]).box(wd, [0, h - 0.02, 0], [w + 0.04, 0.05, d + 0.04]);
  b.box(HM.pineDark(), [0, h * 0.68, d / 2 + 0.005], [w - 0.08, h * 0.28, 0.02]).box(HM.pineDark(), [0, h * 0.28, d / 2 + 0.005], [w - 0.08, h * 0.4, 0.02]);
  b.geo(HM.pineDark(), new THREE.SphereGeometry(0.035, 10, 8), [0, h * 0.68, d / 2 + 0.03]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(HM.pineDark(), [sx * (w / 2 - 0.04), 0.02, sz * (d / 2 - 0.04)], [0.06, 0.04, 0.06]);
  b.pop();
}
/** Radiowecker: red LED digits */
export function clockRadio(b: GeoBuilder, at: V3, rot = 0, time = "6:58") {
  b.push(at, rot);
  b.geo(HM.blackPlastic(), rbox(0.36, 0.14, 0.18, 0.03), [0, 0.07, 0]);
  panel(b, board(`h-clock|${time}`, 256, 96, (c, W, H) => {
    c.fillStyle = "#1c1c22"; c.fillRect(0, 0, W, H); c.fillStyle = "#120808"; c.fillRect(10, 12, 150, 72);
    c.fillStyle = "#ff3a2a"; c.font = COND(62); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(time, 85, 50);
    c.fillStyle = "#555"; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(185 + i * 16, 28 + j * 20, 4, 0, 7); c.fill(); }
  }, 0.6), [0, 0.07, 0.092], 0.33, 0.124);
  b.pop();
}
/** cassette (lying flat or standing in a case) */
export const cassetteLabelMat = (txt: string, col = "#e85a3a") => board(`h-cas|${txt}|${col}`, 256, 160, (c, W, H) => {
  c.fillStyle = "#2a2a30"; c.fillRect(0, 0, W, H); c.fillStyle = "#f0e8d6"; c.fillRect(14, 12, W - 28, 92);
  c.fillStyle = col; c.fillRect(14, 12, W - 28, 22); c.fillStyle = "#222"; c.font = "italic bold 30px 'DejaVu Sans'"; c.textAlign = "center"; c.fillText(txt, W / 2, 80);
  c.fillStyle = "#555"; c.fillRect(70, 112, 116, 34); c.fillStyle = "#ddd"; c.beginPath(); c.arc(98, 129, 11, 0, 7); c.arc(158, 129, 11, 0, 7); c.fill();
});
export function cassette(b: GeoBuilder, at: V3, r: V3 = [0, 0, 0], txt = "MIX 97", col = "#e85a3a") {
  b.push(at, r); b.box(HM.blackPlastic(), [0, 0, 0], [0.2, 0.026, 0.13]); panel(b, cassetteLabelMat(txt, col), [0, 0.014, 0], 0.19, 0.12, [-Math.PI / 2, 0, 0]); b.pop();
}
/** Kassettenturm: tall rack full of tape spines */
export const spinesMat = () => board("h-spines", 256, 1024, (c, W, H) => {
  const r = rng(17); c.fillStyle = "#3a2a22"; c.fillRect(0, 0, W, H);
  const cols = ["#e8e0cc", "#d84a3a", "#3a6ac8", "#f0c83a", "#2a2a30", "#7ac85a", "#e87ab8", "#f2f2f2", "#ff8a2a"];
  for (let y = 8; y < H - 20; y += 34) { c.fillStyle = cols[Math.floor(r() * cols.length)]; c.fillRect(14, y, W - 28, 28); c.fillStyle = "rgba(0,0,0,0.5)"; c.fillRect(14, y + 24, W - 28, 4);
    c.fillStyle = "rgba(20,20,40,0.6)"; c.fillRect(30 + r() * 20, y + 9, 60 + r() * 100, 8); }
});
export function cassetteTower(b: GeoBuilder, at: V3, rot = 0, h = 1.9) {
  b.push(at, rot); const w = 0.36, d = 0.28;
  b.box(HM.blackPlastic(), [-w / 2 + 0.02, h / 2, 0], [0.04, h, d]).box(HM.blackPlastic(), [w / 2 - 0.02, h / 2, 0], [0.04, h, d]);
  b.box(HM.blackPlastic(), [0, h - 0.02, 0], [w, 0.04, d]).box(HM.blackPlastic(), [0, 0.04, 0], [w + 0.1, 0.08, d + 0.1]).box(HM.blackPlastic(), [0, h / 2, -d / 2 + 0.01], [w, h, 0.02]);
  panel(b, spinesMat(), [0, h / 2 + 0.03, d / 2 - 0.04], w - 0.06, h - 0.14);
  b.pop();
}
/** Radiorekorder ("Ghettoblaster"): two speakers, double deck, graphic EQ, handle, antenna */
export const boomboxFront = () => board("h-boombox", 768, 320, (c, W, H) => {
  c.fillStyle = "#3a3a42"; c.fillRect(0, 0, W, H); c.fillStyle = "#b8bac2"; c.fillRect(8, 8, W - 16, H - 16);
  for (const x of [130, W - 130]) { c.fillStyle = "#26262c"; c.beginPath(); c.arc(x, 170, 112, 0, 7); c.fill(); c.fillStyle = "#3a3a44"; c.beginPath(); c.arc(x, 170, 92, 0, 7); c.fill();
    c.fillStyle = "#18181c"; for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) if (i * i + j * j < 36) { c.beginPath(); c.arc(x + i * 14, 170 + j * 14, 4, 0, 7); c.fill(); }
    c.fillStyle = "#52525c"; c.beginPath(); c.arc(x, 170, 30, 0, 7); c.fill(); }
  c.fillStyle = "#2a2a30"; c.fillRect(262, 120, 244, 150); // decks
  for (const x of [270, 390]) { c.fillStyle = "#4a4a52"; c.fillRect(x, 130, 110, 80); c.fillStyle = "#151518"; c.fillRect(x + 20, 158, 70, 26); c.fillStyle = "#ddd"; c.beginPath(); c.arc(x + 36, 171, 8, 0, 7); c.arc(x + 74, 171, 8, 0, 7); c.fill(); }
  c.fillStyle = "#c8cad2"; for (let i = 0; i < 12; i++) c.fillRect(272 + i * 19, 222, 14, 36);
  c.fillStyle = "#1a1a1e"; c.fillRect(262, 30, 244, 70); c.fillStyle = "#6ad0b8"; for (let i = 0; i < 10; i++) c.fillRect(276 + i * 22, 50 + (i * 37) % 30, 10, 40 - (i * 37) % 30);
  c.fillStyle = "#e84a3a"; c.fillRect(540, 30, 30, 14);
});
export function boombox(b: GeoBuilder, at: V3, rot = 0, s = 1) {
  b.push(at, rot, s); const w = 1.0, h = 0.42, d = 0.24;
  b.geo(HM.silverPlastic(), rbox(w, h, d, 0.05), [0, h / 2, 0]);
  panel(b, boomboxFront(), [0, h / 2, d / 2 + 0.003], w - 0.04, h - 0.04);
  for (const sx of [-1, 1]) b.box(HM.blackPlastic(), [sx * 0.36, h + 0.07, 0], [0.05, 0.14, 0.06]);
  b.box(HM.blackPlastic(), [0, h + 0.14, 0], [0.78, 0.05, 0.07]);
  b.cyl(HM.chrome(), [0.4, h + 0.3, -0.06], 0.008, 0.62, 0.008, 6, [0, 0, -0.5]);
  b.pop();
}
/** small portable CRT TV (14") with rabbit-ear antenna */
export const tvFront = (on = false) => board(`h-tvfront|${on}`, 512, 420, (c, W, H) => {
  c.fillStyle = "#2c2c32"; c.fillRect(0, 0, W, H); c.fillStyle = "#3c3c44"; c.fillRect(10, 10, W - 20, H - 20);
  const sx = 34, sy = 30, sw = 360, sh = 290;
  c.fillStyle = "#121418"; c.beginPath(); c.roundRect(sx - 8, sy - 8, sw + 16, sh + 16, 30); c.fill();
  if (on) { const cols = ["#d8d8d8", "#d8d83a", "#3ad8d8", "#3ad83a", "#d83ad8", "#d83a3a", "#3a3ad8"]; cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(sx + i * sw / 7, sy, sw / 7 + 1, sh * 0.7); }); c.fillStyle = "#222"; c.fillRect(sx, sy + sh * 0.7, sw, sh * 0.3); }
  else { const g = c.createRadialGradient(sx + sw * 0.35, sy + sh * 0.3, 10, sx + sw / 2, sy + sh / 2, sw * 0.7); g.addColorStop(0, "#5a6a66"); g.addColorStop(1, "#262e2e"); c.fillStyle = g; c.beginPath(); c.roundRect(sx, sy, sw, sh, 26); c.fill();
    c.fillStyle = "rgba(255,255,255,0.18)"; c.beginPath(); c.ellipse(sx + 90, sy + 70, 60, 26, -0.5, 0, 7); c.fill(); }
  c.fillStyle = "#1c1c20"; for (let i = 0; i < 9; i++) c.fillRect(420, 40 + i * 14, 70, 6);
  for (let i = 0; i < 3; i++) { c.fillStyle = "#8a8a92"; c.beginPath(); c.arc(455, 220 + i * 50, 14, 0, 7); c.fill(); }
  c.fillStyle = "#e84a3a"; c.fillRect(430, 370, 12, 8); c.fillStyle = "#9a9aa2"; c.fillRect(452, 366, 36, 16);
});
export function crtTV(b: GeoBuilder, at: V3, rot = 0, s = 1, on = false) {
  b.push(at, rot, s); const w = 0.86, h = 0.72, d = 0.42;
  b.geo(HM.greyPlastic(), rbox(w, h, 0.2, 0.04), [0, h / 2, d / 2 - 0.1]);
  b.geo(HM.greyPlastic(), rbox(w * 0.72, h * 0.8, d * 0.75, 0.06), [0, h * 0.45, -0.06]);
  panel(b, tvFront(on), [0, h / 2, d / 2 + 0.003], w - 0.03, h - 0.03);
  for (const a of [-0.45, 0.5]) b.cyl(HM.chrome(), [Math.sin(a) * 0.25, h + 0.26, -0.05], 0.007, 0.55, 0.007, 6, [0, 0, a]);
  b.geo(HM.blackPlastic(), new THREE.SphereGeometry(0.05, 10, 6), [0, h + 0.02, -0.05]);
  b.pop();
}
export function desk(b: GeoBuilder, at: V3, rot = 0, o: { w?: number; d?: number; h?: number } = {}) {
  const w = o.w ?? 1.9, d = o.d ?? 0.9, h = o.h ?? 1.05, wd = HM.pine(); b.push(at, rot);
  b.box(wd, [0, h - 0.03, 0], [w, 0.06, d]);
  b.box(wd, [w / 2 - 0.3, (h - 0.06) / 2, 0], [0.56, h - 0.06, d - 0.06]); // drawer pedestal
  for (let i = 0; i < 3; i++) { b.box(HM.pineDark(), [w / 2 - 0.3, h - 0.25 - i * 0.3, d / 2 - 0.02], [0.5, 0.26, 0.02]); b.box(HM.chrome(), [w / 2 - 0.3, h - 0.2 - i * 0.3, d / 2 + 0.01], [0.16, 0.025, 0.03]); }
  b.box(wd, [-w / 2 + 0.04, (h - 0.06) / 2, 0], [0.06, h - 0.06, d - 0.06]).box(wd, [0, h * 0.5, -d / 2 + 0.03], [w - 0.1, h * 0.6, 0.03]);
  b.pop();
}
export function chair(b: GeoBuilder, at: V3, rot = 0, wd = HM.pine(), seat?: THREE.Material) {
  b.push(at, rot); const s = 0.66;
  b.box(seat ?? wd, [0, s, 0], [0.62, 0.06, 0.6]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(wd, [sx * 0.26, s / 2, sz * 0.25], [0.06, s, 0.06]);
  for (const sx of [-1, 1]) b.box(wd, [sx * 0.26, s + 0.5, -0.27], [0.06, 1.0, 0.06]);
  for (let i = 0; i < 3; i++) b.box(wd, [0, s + 0.4 + i * 0.22, -0.27], [0.56, 0.09, 0.04]);
  b.pop();
}
export function wardrobe(b: GeoBuilder, at: V3, rot = 0, o: { w?: number; h?: number } = {}) {
  const w = o.w ?? 1.6, h = o.h ?? 3.0, d = 0.85, wd = HM.pine(); b.push(at, rot);
  b.box(wd, [0, h / 2, 0], [w, h, d]).box(wd, [0, h + 0.03, 0], [w + 0.08, 0.06, d + 0.06]);
  for (const sx of [-1, 1]) { b.box(HM.pineDark(), [sx * w / 4, h / 2 + 0.05, d / 2 + 0.01], [w / 2 - 0.08, h - 0.3, 0.02]);
    b.box(wd, [sx * w / 4, h / 2 + 0.05, d / 2 + 0.025], [w / 2 - 0.26, h - 0.55, 0.02]); b.box(HM.chrome(), [sx * 0.06, h * 0.5, d / 2 + 0.05], [0.03, 0.2, 0.03]); }
  b.pop();
}
/** wall poster (thin board) with 4 tape strips; on a wall: give the wall-local frame via at/rot */
export function poster(b: GeoBuilder, m: THREE.Material, at: V3, rot: number, w: number, h: number, tilt = 0) {
  b.push(at, [0, rot, tilt]); b.box(m, [0, 0, 0.006], [w, h, 0.012]);
  const tape = paint("#efe8cc", { rough: 0.6 });
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) b.box(tape, [sx * (w / 2 - 0.03), sy * (h / 2 - 0.03), 0.014], [0.14, 0.045, 0.004], [0, 0, sx * sy * 0.7]);
  b.pop();
}
/** made-up band "NEONHERZ" tour poster (no real band, no logos) */
export const bandPoster = () => board("h-poster-band", 512, 720, (c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2a1650"); g.addColorStop(1, "#7a2a6a"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = "#ff5aa8"; c.beginPath(); c.arc(W / 2, 300, 170, 0, 7); c.fill(); c.fillStyle = "#ffb43a"; c.beginPath(); c.arc(W / 2, 300, 120, 0, 7); c.fill();
  c.fillStyle = "#1a0e30"; // four band silhouettes
  [[120, 1.0], [210, 1.12], [300, 1.08], [390, 0.96]].forEach(([x, s]) => { c.beginPath(); c.arc(x, 330 - 70 * s, 34 * s, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - 50 * s, 520); c.quadraticCurveTo(x - 46 * s, 330 - 30 * s, x, 330 - 34 * s); c.quadraticCurveTo(x + 46 * s, 330 - 30 * s, x + 50 * s, 520); c.fill(); });
  c.fillStyle = "#1a0e30"; c.fillRect(0, 510, W, H);
  c.textAlign = "center"; c.lineJoin = "round";
  c.font = FONT(92); c.lineWidth = 14; c.strokeStyle = "#1a0e30"; c.strokeText("NEONHERZ", W / 2, 120); c.fillStyle = "#5af0e0"; c.fillText("NEONHERZ", W / 2, 120);
  c.fillStyle = "#ffe25a"; c.font = FONT(44); c.fillText("TOUR '97", W / 2, 590); c.fillStyle = "#f0d8ff"; c.font = COND(26); c.fillText("LIVE · LAUT · LILA", W / 2, 640);
});
/** dreamy dolphin sunset poster (very 90s) */
export const dolphinPoster = () => board("h-poster-dolphin", 512, 680, (c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#3a2a8a"); g.addColorStop(0.45, "#e85a8a"); g.addColorStop(0.62, "#ffc86a"); g.addColorStop(0.63, "#2a5aa8"); g.addColorStop(1, "#14306a"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = "#fff0b0"; c.beginPath(); c.arc(W / 2, 420, 90, Math.PI, 0); c.fill();
  c.fillStyle = "#f0f4ff"; for (let i = 0; i < 40; i++) { c.fillRect((i * 97) % W, (i * 53) % 240, 3, 3); }
  const dol = (x: number, y: number, s: number, a: number) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.fillStyle = "#1a2050"; c.beginPath(); c.moveTo(-90, 10); c.quadraticCurveTo(-20, -60, 70, -10); c.lineTo(100, -4); c.lineTo(70, 6); c.quadraticCurveTo(0, 30, -70, 20); c.lineTo(-110, 40); c.lineTo(-96, 12); c.lineTo(-120, -12); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-10, -35); c.lineTo(10, -70); c.lineTo(20, -28); c.fill(); c.restore(); };
  dol(200, 360, 1.1, -0.5); dol(330, 330, 0.8, -0.3);
  c.fillStyle = "rgba(255,255,255,0.35)"; for (let i = 0; i < 8; i++) c.fillRect(140 + i * 30, 440 + i * 12, 120 - i * 10, 3);
});
/** magazines + sticker album on a desk */
export const magCover = (i: number) => board(`h-mag${i}`, 256, 340, (c, W, H) => {
  const bg = ["#e83a5a", "#3a8ae8", "#f0c83a"][i % 3]; c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.fillStyle = "#fff"; c.font = FONT(56); c.textAlign = "center"; c.fillText(["POP!", "STARS", "HITS"][i % 3], W / 2, 64);
  c.fillStyle = "#f2d6b8"; c.beginPath(); c.arc(W / 2, 200, 70, 0, 7); c.fill(); c.fillStyle = "#4a2a1a"; c.beginPath(); c.arc(W / 2, 170, 72, Math.PI, 0); c.fill();
  c.fillStyle = "#fff36a"; c.save(); c.translate(60, 290); c.rotate(-0.2); c.fillRect(-50, -20, 100, 40); c.fillStyle = "#c22"; c.font = FONT(22); c.fillText("POSTER", 0, 8); c.restore();
  c.fillStyle = "#fff"; c.font = COND(20); c.fillText("Die Charts der Woche", W / 2, 325);
});
export const stickerAlbum = () => board("h-album", 512, 320, (c, W, H) => {
  c.fillStyle = "#f2ecdc"; c.fillRect(0, 0, W, H); c.fillStyle = "#c8bfa8"; c.fillRect(W / 2 - 3, 0, 6, H);
  const r = rng(3); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) for (const side of [0, 1]) { const x = 20 + side * 256 + i * 56, y = 24 + j * 96;
    if (r() > 0.3) { c.fillStyle = ["#3a8a4a", "#d84a3a", "#3a5ac8", "#e8b83a"][Math.floor(r() * 4)]; c.fillRect(x, y, 46, 78); c.fillStyle = "#f2d6b8"; c.beginPath(); c.arc(x + 23, y + 30, 14, 0, 7); c.fill(); c.fillStyle = "#fff"; c.fillRect(x + 4, y + 58, 38, 14); }
    else { c.strokeStyle = "#b0a68c"; c.lineWidth = 2; c.strokeRect(x, y, 46, 78); c.fillStyle = "#9a9078"; c.font = COND(18); c.textAlign = "center"; c.fillText(String(100 + i * 7 + j * 3), x + 23, y + 46); } }
});
export function deskStuff(b: GeoBuilder, at: V3, rot = 0) {
  b.push(at, rot);
  for (let i = 0; i < 3; i++) { b.push([-0.1 + i * 0.03, 0.012 + i * 0.012, 0.02 * i], [0, 0.25 * i - 0.2, 0]); b.box(paint("#eee8da"), [0, 0, 0], [0.36, 0.012, 0.48]); panel(b, magCover(i), [0, 0.0065, 0], 0.36, 0.48, [-Math.PI / 2, 0, 0]); b.pop(); }
  b.push([0.62, 0.008, 0.05], [0, -0.15, 0]); b.box(paint("#3a5aa8"), [0, 0, 0], [0.7, 0.014, 0.44]); panel(b, stickerAlbum(), [0, 0.0075, 0], 0.68, 0.42, [-Math.PI / 2, 0, 0]); b.pop();
  b.pop();
}
/** Wandregal with books + a few things */
export function wallShelf(b: GeoBuilder, at: V3, rot = 0, w = 1.4) {
  b.push(at, rot); b.box(HM.pine(), [0, 0, 0.14], [w, 0.04, 0.28]);
  const r = rng(Math.round(w * 10)); let x = -w / 2 + 0.06;
  while (x < w / 2 - 0.2) { const bw = 0.05 + r() * 0.05, bh = 0.26 + r() * 0.12; b.box(paint(["#8a3a2a", "#2a4a7a", "#c8a84a", "#3a6a4a", "#e8e0cc"][Math.floor(r() * 5)], { rough: 0.8 }), [x + bw / 2, bh / 2 + 0.02, 0.15], [bw, bh, 0.22]); x += bw + 0.005; }
  b.pop();
}

// ================================================================== kitchen
export function eckbank(b: GeoBuilder, at: V3, rot = 0, o: { a?: number; c?: number } = {}) {
  // L-shaped corner bench: arm A along +x from the corner, arm C along +z from the corner (corner = at)
  const A = o.a ?? 2.6, C = o.c ?? 2.1, sh = 0.62, sd = 0.66, wd = HM.oak(), cu = cushionMat();
  b.push(at, rot);
  const arm = (len: number, horiz: boolean) => {
    const p = (u: number, v: number, y: number): V3 => horiz ? [u, y, v] : [v, y, u];
    const s = (lu: number, lv: number, ly: number): V3 => horiz ? [lu, ly, lv] : [lv, ly, lu];
    b.box(wd, p(len / 2, sd / 2, sh / 2 - 0.04), s(len, sd - 0.04, sh - 0.08));               // box base
    b.box(HM.oakDark(), p(len / 2, sd - 0.01, 0.06), s(len, 0.04, 0.12));                    // kick plinth
    b.box(wd, p(len / 2, sd / 2, sh - 0.02), s(len, sd + 0.02, 0.05));                         // seat board
    b.geo(cu, horiz ? rbox(len - 0.06, 0.1, sd - 0.06, 0.04) : rbox(sd - 0.06, 0.1, len - 0.06, 0.04), p(len / 2, sd / 2 + 0.02, sh + 0.05));
    b.box(wd, p(len / 2, 0.06, sh + 0.55), s(len, 0.12, 1.1));                                  // backrest panel
    b.geo(cu, horiz ? rbox(len - 0.12, 0.6, 0.1, 0.04) : rbox(0.1, 0.6, len - 0.12, 0.04), p(len / 2, 0.17, sh + 0.45), horiz ? [-0.12, 0, 0] : [0, 0, 0.12]);
    b.box(wd, p(len / 2, 0.08, sh + 1.12), s(len, 0.16, 0.06));                                // top rail
  };
  arm(A, true); arm(C, false);
  b.pop();
}
export function kitchenTable(b: GeoBuilder, at: V3, rot = 0, o: { w?: number; d?: number } = {}) {
  const w = o.w ?? 1.6, d = o.d ?? 1.1, h = 1.05, wd = HM.oak(); b.push(at, rot);
  b.box(wd, [0, h - 0.07, 0], [w, 0.06, d]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(wd, [sx * (w / 2 - 0.1), (h - 0.1) / 2, sz * (d / 2 - 0.1)], [0.09, h - 0.1, 0.09]);
  b.box(wd, [0, h - 0.18, d / 2 - 0.1], [w - 0.2, 0.12, 0.04]).box(wd, [0, h - 0.18, -d / 2 + 0.1], [w - 0.2, 0.12, 0.04]);
  // oilcloth: top + hanging skirt (slightly larger than the top)
  const oc = oilclothMat(); b.box(oc, [0, h - 0.035, 0], [w + 0.14, 0.012, d + 0.14]);
  for (const sz of [-1, 1]) b.box(oc, [0, h - 0.13, sz * (d / 2 + 0.07)], [w + 0.14, 0.2, 0.012]);
  for (const sx of [-1, 1]) b.box(oc, [sx * (w / 2 + 0.07), h - 0.13, 0], [0.012, 0.2, d + 0.14]);
  b.pop();
}
/** Einbauküche row: base cabinets (Eiche-rustikal fronts), worktop, wall cabinets, sink, 4-plate stove, tiles are on the wall */
export function kitchenRow(b: GeoBuilder, at: V3, rot = 0, o: { len?: number; sinkAt?: number; stoveAt?: number; wall?: boolean } = {}) {
  const L = o.len ?? 3.2, h = 1.3, d = 0.86, wd = HM.oak(), fr = HM.oakDark(); b.push(at, rot);
  b.box(paint("#3a2a22"), [L / 2, 0.08, d / 2 - 0.08], [L, 0.16, d - 0.16]);
  const n = Math.round(L / 0.6);
  for (let i = 0; i < n; i++) { const x = (i + 0.5) * L / n; b.box(wd, [x, (h + 0.12) / 2, d / 2], [L / n - 0.03, h - 0.2, 0.86]);
    b.box(fr, [x, (h + 0.12) / 2, d - 0.01], [L / n - 0.12, h - 0.4, 0.03]); b.box(HM.chrome(), [x, h - 0.28, d + 0.02], [0.16, 0.03, 0.03]); }
  b.box(paint("#c8b89a", { pattern: "stone", rough: 0.5 }), [L / 2, h + 0.02, d / 2], [L + 0.04, 0.06, d + 0.04]); // worktop
  if (o.sinkAt !== undefined) { b.box(HM.chrome(), [o.sinkAt, h + 0.035, d / 2], [0.7, 0.02, 0.6]); b.box(paint("#6a6e76", { metal: 0.6, rough: 0.4 }), [o.sinkAt - 0.12, h + 0.04, d / 2], [0.36, 0.02, 0.42]);
    b.cyl(HM.chrome(), [o.sinkAt - 0.1, h + 0.25, 0.12], 0.025, 0.4).box(HM.chrome(), [o.sinkAt - 0.1, h + 0.44, 0.26], [0.04, 0.04, 0.3]); }
  if (o.stoveAt !== undefined) { b.box(paint("#e8e4da"), [o.stoveAt, h + 0.04, d / 2], [0.62, 0.03, 0.62]);
    for (const [sx, sz, r] of [[-1, -1, 0.1], [1, -1, 0.08], [-1, 1, 0.08], [1, 1, 0.1]] as const) b.cyl(paint("#26262c", { rough: 0.5 }), [o.stoveAt + sx * 0.15, h + 0.06, d / 2 + sz * 0.15], r, 0.02, r, 16); }
  if (o.wall !== false) { const y0 = 2.45, hh = 0.95; for (let i = 0; i < n; i++) { const x = (i + 0.5) * L / n; b.box(wd, [x, y0 + hh / 2, 0.2], [L / n - 0.03, hh, 0.42]); b.box(fr, [x, y0 + hh / 2, 0.42], [L / n - 0.12, hh - 0.14, 0.03]); b.box(HM.chrome(), [x, y0 + 0.12, 0.45], [0.16, 0.03, 0.03]); } }
  b.pop();
}
/** Filterkaffeemaschine: beige body, water tank, swing filter, glass carafe (opaque coffee-brown + rim), hot plate */
export function coffeeMachine(b: GeoBuilder, at: V3, rot = 0, s = 1) {
  b.push(at, rot, s); const bp = HM.beigePlastic();
  b.box(bp, [0, 0.03, 0], [0.34, 0.06, 0.36]).box(bp, [0, 0.33, -0.11], [0.34, 0.66, 0.14]).box(bp, [0, 0.6, 0.02], [0.34, 0.14, 0.38]);
  b.cyl(paint("#26262c"), [0, 0.065, 0.05], 0.12, 0.012, 0.12, 18);
  b.cyl(paint("#4a2a1a", { rough: 0.3, sheen: 0.4 }), [0, 0.16, 0.05], 0.1, 0.18, 0.115, 18);           // coffee in the carafe
  b.cyl(paint("#9ab0b8", { rough: 0.15, sheen: 0.5, pattern: "glass" }), [0, 0.3, 0.05], 0.105, 0.1, 0.1, 18); // carafe upper (opaque glass look)
  b.box(paint("#26262c"), [0.13, 0.2, 0.05], [0.04, 0.16, 0.04]);
  b.box(paint("#e84a2a", { emissive: "#ff3a1a", emissiveIntensity: 1.2 }), [0.1, 0.1, 0.175], [0.04, 0.025, 0.01]);
  b.pop();
}
/** fridge (white, freezer compartment door on top) */
export function fridge(b: GeoBuilder, at: V3, rot = 0, h = 2.5) {
  b.push(at, rot); const w = 0.86, d = 0.86, wh = paint("#ece8dc", { rough: 0.45 });
  b.geo(wh, rbox(w, h, d, 0.05), [0, h / 2, 0]);
  b.box(paint("#d8d2c4", { rough: 0.5 }), [0, h * 0.72, d / 2 + 0.005], [w - 0.02, 0.015, 0.01]);
  b.box(paint("#bab4a6"), [-w / 2 + 0.08, h * 0.82, d / 2 + 0.03], [0.04, 0.3, 0.04]).box(paint("#bab4a6"), [-w / 2 + 0.08, h * 0.5, d / 2 + 0.03], [0.04, 0.4, 0.04]);
  b.pop();
}
export const noteMat = () => board("h-fridge-note", 300, 300, (c, W, H) => {
  c.fillStyle = "#fff3a0"; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(80,120,200,0.35)"; c.lineWidth = 2; for (let y = 70; y < H; y += 44) { c.beginPath(); c.moveTo(10, y); c.lineTo(W - 10, y); c.stroke(); }
  c.fillStyle = "#1a2a7a"; c.font = "italic bold 40px 'DejaVu Serif', serif"; c.textAlign = "left";
  c.fillText("Bin beim", 26, 100); c.fillText("Bäcker!", 26, 146); c.font = "italic 34px 'DejaVu Serif', serif"; c.fillText("Kuss, Mama", 60, 220);
  c.strokeStyle = "#c22"; c.lineWidth = 4; c.beginPath(); c.moveTo(220, 260); c.bezierCurveTo(200, 236, 240, 222, 246, 246); c.bezierCurveTo(252, 222, 292, 236, 266, 260); c.lineTo(246, 280); c.closePath(); c.stroke();
});
export function fridgeNote(b: GeoBuilder, at: V3, rot = 0) {
  b.push(at, [0, rot, 0.06]); b.box(noteMat(), [0, 0, 0], [0.46, 0.46, 0.004]);
  b.geo(paint("#e84a3a", { rough: 0.4 }), rbox(0.12, 0.12, 0.04, 0.02), [0, 0.2, 0.02]);
  b.geo(paint("#3a8ae8", { rough: 0.4 }), new THREE.SphereGeometry(0.045, 10, 8), [0.36, 0.45, 0.01]); b.geo(paint("#e8c43a", { rough: 0.4 }), new THREE.SphereGeometry(0.045, 10, 8), [0.5, 0.36, 0.01]);
  b.pop();
}
/** Küchenradio: small beige/brown radio with speaker grille, dial and antenna */
export const radioFront = () => board("h-radio", 512, 256, (c, W, H) => {
  c.fillStyle = "#e6d8b8"; c.fillRect(0, 0, W, H); c.fillStyle = "#6a4a32"; c.fillRect(0, 0, W, 16); c.fillRect(0, H - 16, W, 16);
  c.fillStyle = "#4a3a2e"; c.beginPath(); c.roundRect(20, 34, 230, 186, 16); c.fill();
  c.fillStyle = "#2a2420"; for (let x = 32; x < 240; x += 14) for (let y = 46; y < 210; y += 14) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
  c.fillStyle = "#f6eed6"; c.fillRect(270, 40, 220, 70); c.fillStyle = "#3a2a1a"; c.font = COND(20); ["UKW", "88", "92", "96", "100", "104"].forEach((s, i) => c.fillText(s, 278 + i * 36, 66));
  c.fillStyle = "#c22"; c.fillRect(372, 46, 5, 60); c.fillStyle = "#3a2a1a"; for (let i = 0; i < 20; i++) c.fillRect(278 + i * 10, 84, 2, i % 5 ? 8 : 16);
  for (const x of [320, 440]) { c.fillStyle = "#6a4a32"; c.beginPath(); c.arc(x, 170, 34, 0, 7); c.fill(); c.fillStyle = "#c8b48a"; c.beginPath(); c.arc(x, 170, 22, 0, 7); c.fill(); }
});
export function kitchenRadio(b: GeoBuilder, at: V3, rot = 0, s = 1) {
  b.push(at, rot, s); const w = 0.7, h = 0.36, d = 0.2;
  b.geo(paint("#d8c8a6", { rough: 0.55 }), rbox(w, h, d, 0.04), [0, h / 2, 0]);
  panel(b, radioFront(), [0, h / 2, d / 2 + 0.003], w - 0.03, h - 0.03);
  b.cyl(HM.chrome(), [w / 2 - 0.08, h + 0.25, -0.05], 0.007, 0.55, 0.007, 6, [0, 0, -0.6]);
  b.box(paint("#6a4a32"), [0, h + 0.03, 0], [0.4, 0.04, 0.05]);
  b.pop();
}
/** Abreißkalender (tear-off day calendar) — big readable weekday + year */
export const calendarMat = (day = "15", month = "NOVEMBER", weekday = "Samstag", year = "1997") => board(`h-cal|${day}|${month}|${weekday}|${year}`, 600, 820, (c, W, H) => {
  c.fillStyle = "#6a4a32"; c.fillRect(0, 0, W, H); // wooden backboard
  c.fillStyle = "#f6f0e2"; c.fillRect(34, 120, W - 68, H - 160);
  c.fillStyle = "#c8281e"; c.fillRect(34, 120, W - 68, 150);
  c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = FONT(120); c.fillText(year, W / 2, 200);
  c.fillStyle = "#1a1a22"; c.font = FONT(260); c.fillText(day, W / 2, 420);
  c.fillStyle = "#c8281e"; c.font = FONT(64); c.fillText(month, W / 2, 575);
  c.fillStyle = "#1a1a22"; fitText(c, weekday.toUpperCase(), W - 110, 96, (s) => FONT(s)); c.fillText(weekday.toUpperCase(), W / 2, 680);
  c.fillStyle = "rgba(0,0,0,0.15)"; for (let i = 0; i < 6; i++) c.fillRect(34, H - 40 + i * 3, W - 68, 1);
  c.fillStyle = "#e8d8a8"; c.font = SERIF(34); c.fillText("Guten Morgen!", W / 2, 68);
});
export function wallCalendar(b: GeoBuilder, at: V3, rot = 0, s = 1) {
  b.push(at, rot, s); b.box(calendarMat(), [0, 0, 0.015], [0.6, 0.82, 0.03]);
  b.box(paint("#e8e0cc"), [0, -0.35, 0.034], [0.5, 0.06, 0.006]); b.cyl(HM.chrome(), [0, 0.45, 0.02], 0.012, 0.03, 0.012, 6, [Math.PI / 2, 0, 0]); b.pop();
}
/** round kitchen wall clock */
export const clockFace = (hh = 7, mm = 12) => board(`h-wclock|${hh}|${mm}`, 256, 256, (c, W) => {
  c.fillStyle = "#f6f0e2"; c.beginPath(); c.arc(W / 2, W / 2, 124, 0, 7); c.fill(); c.lineWidth = 12; c.strokeStyle = "#8a5a32"; c.stroke();
  c.fillStyle = "#222"; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.fillRect(W / 2 + Math.sin(a) * 96 - 3, W / 2 - Math.cos(a) * 96 - 8, 6, 16); }
  c.lineCap = "round"; const hand = (a: number, l: number, w: number) => { c.lineWidth = w; c.beginPath(); c.moveTo(W / 2, W / 2); c.lineTo(W / 2 + Math.sin(a) * l, W / 2 - Math.cos(a) * l); c.stroke(); };
  c.strokeStyle = "#222"; hand((hh % 12 + mm / 60) * Math.PI / 6, 60, 10); hand(mm * Math.PI / 30, 92, 6);
});
export function wallClock(b: GeoBuilder, at: V3, rot = 0) { b.push(at, rot); b.cyl(clockFace(), [0, 0, 0.025], 0.36, 0.05, 0.36, 28, [Math.PI / 2, 0, 0]); b.pop(); }
/** hanging 90s ceiling lamp (opaque, off): glass globe look */
export function ceilingLamp(b: GeoBuilder, at: V3, drop = 0.6, col = "#e8dcc0") {
  b.push(at); b.cyl(HM.chrome(), [0, -0.03, 0], 0.08, 0.06).cyl(HM.cord(), [0, -drop / 2, 0], 0.01, drop);
  b.geo(paint(col, { rough: 0.5 }), new THREE.SphereGeometry(0.28, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), [0, -drop - 0.22, 0], [Math.PI, 0, 0]);
  b.pop();
}
/** lava lamp body (static parts); the glowing wax is animated in home.tsx (LavaWax) */
export function lavaLampBase(b: GeoBuilder, at: V3, s = 1) {
  b.push(at, 0, s); const m = HM.chrome();
  b.cyl(m, [0, 0.12, 0], 0.07, 0.24, 0.13, 16).cyl(m, [0, 0.74, 0], 0.05, 0.14, 0.06, 16);
  b.pop();
}
export const lavaGlass = () => glow("#c83a8a", 0.55);
export const lavaWax = () => glow("#ff8a2a", 1.6);
