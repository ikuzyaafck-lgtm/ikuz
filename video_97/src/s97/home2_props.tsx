// home2 props (agent "home2" ONLY): LIVING room (Schrankwand, sofa, big CRT, VCR, coffee table, Deckenfluter, plants,
// Hirsch painting) + STUDY (beige PC tower, CRT monitor, keyboard, external modem, joystick, floppies, Leitz folders,
// office chair) + live screens (canvas textures redrawn from t) + hand-held / FX sprites.
// Builders follow the s90 kit pattern: piece(b, at, rotY, opts), front faces +z, units 1 ≈ 0.7 m. All opaque.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { GeoBuilder, V3, board, rng } from "../kit/build";
import { canvasTexture, paint } from "../materials";
import { HM, panel } from "../s90/home_kit";

const rbox = (w: number, h: number, d: number, r = 0.06, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
const FONT = (s: number, w = 900) => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
const COND = (s: number) => `bold ${s}px "DejaVu Sans Condensed", "DejaVu Sans", Arial, sans-serif`;
const MONO = (s: number) => `bold ${s}px "DejaVu Sans Mono", monospace`;
const SERIF = (s: number) => `bold ${s}px "DejaVu Serif", serif`;

// ================================================================== materials
export const P2 = {
  oak: () => paint("#8a5a30", { pattern: "wood", rough: 0.75 }),
  oakDark: () => paint("#5a3a1e", { pattern: "wood", rough: 0.75 }),
  oakPanel: () => paint("#6e4626", { pattern: "wood", rough: 0.75 }),
  brass: () => paint("#d8b04a", { metal: 0.6, rough: 0.35 }),
  cord: () => canvasTexture("h2-cord", 256, 256, (c) => { c.fillStyle = "#b8643a"; c.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 8) { c.fillStyle = "rgba(60,20,0,0.22)"; c.fillRect(x, 0, 3, 256); c.fillStyle = "rgba(255,220,180,0.12)"; c.fillRect(x + 4, 0, 2, 256); } }, [1, 1], { worldMap: 0.6, pattern: "fabric", detail: 0.12, rough: 0.95 }),
  cordDark: () => paint("#93492a", { pattern: "fabric", rough: 0.95 }),
  beige: () => paint("#ddd2b4", { rough: 0.55 }),
  beigeDark: () => paint("#bfb293", { rough: 0.55 }),
  black: () => paint("#26262c", { rough: 0.5 }),
  leaf: () => paint("#2f7a3a", { rough: 0.6 }),
  leafLight: () => paint("#4f9a44", { rough: 0.6 }),
  pot: () => paint("#c0603a", { rough: 0.8 }),
  chairBlue: () => paint("#2f4a7a", { pattern: "fabric", rough: 0.95 }),
};

// ================================================================== textures (static boards)
/** Perser-style rug (red/navy/cream) */
export const rugMat = () => board("h2-rug", 768, 512, (c, W, H) => {
  c.fillStyle = "#8a2a28"; c.fillRect(0, 0, W, H);
  c.fillStyle = "#1e2a4a"; c.fillRect(24, 24, W - 48, H - 48); c.fillStyle = "#a83a30"; c.fillRect(48, 48, W - 96, H - 96);
  c.strokeStyle = "#e8d4a8"; c.lineWidth = 6; c.strokeRect(36, 36, W - 72, H - 72);
  c.fillStyle = "#e8d4a8"; for (let i = 0; i < 40; i++) { const x = 36 + (i * (W - 72)) / 40; c.beginPath(); c.moveTo(x, 30); c.lineTo(x + 8, 42); c.lineTo(x + 16, 30); c.fill(); c.beginPath(); c.moveTo(x, H - 30); c.lineTo(x + 8, H - 42); c.lineTo(x + 16, H - 30); c.fill(); }
  c.save(); c.translate(W / 2, H / 2);
  c.fillStyle = "#1e2a4a"; c.beginPath(); c.moveTo(-200, 0); c.lineTo(0, -150); c.lineTo(200, 0); c.lineTo(0, 150); c.closePath(); c.fill();
  c.fillStyle = "#e8b04a"; c.beginPath(); c.moveTo(-130, 0); c.lineTo(0, -95); c.lineTo(130, 0); c.lineTo(0, 95); c.closePath(); c.fill();
  c.fillStyle = "#8a2a28"; c.beginPath(); c.arc(0, 0, 50, 0, 7); c.fill(); c.fillStyle = "#e8d4a8"; for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; c.beginPath(); c.ellipse(Math.cos(a) * 70, Math.sin(a) * 52, 14, 8, a, 0, 7); c.fill(); }
  c.restore();
  for (const [x, y] of [[110, 110], [W - 110, 110], [110, H - 110], [W - 110, H - 110]]) { c.fillStyle = "#e8b04a"; c.beginPath(); c.arc(x, y, 28, 0, 7); c.fill(); c.fillStyle = "#1e2a4a"; c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill(); }
});
/** crochet doily (Häkeldeckchen) */
export const doilyMat = () => board("h2-doily", 512, 512, (c, W) => {
  c.clearRect(0, 0, W, W); c.translate(W / 2, W / 2);
  c.fillStyle = "#f4efe2"; for (let k = 0; k < 24; k++) { const a = (k * Math.PI) / 12; c.beginPath(); c.arc(Math.cos(a) * 210, Math.sin(a) * 210, 44, 0, 7); c.fill(); }
  c.beginPath(); c.arc(0, 0, 215, 0, 7); c.fill();
  c.strokeStyle = "#d8cfb8"; c.lineWidth = 4; for (const r of [60, 110, 160, 200]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }
  for (let k = 0; k < 24; k++) { const a = (k * Math.PI) / 12; c.beginPath(); c.arc(Math.cos(a) * 135, Math.sin(a) * 135, 18, 0, 7); c.stroke(); c.beginPath(); c.arc(Math.cos(a) * 210, Math.sin(a) * 210, 26, 0, 7); c.stroke(); }
});
/** röhrender Hirsch (German living-room kitsch): stag at sunset in a forest */
export const stagPainting = () => board("h2-stag", 768, 512, (c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#f0a860"); g.addColorStop(0.5, "#f8d890"); g.addColorStop(0.75, "#7a8a5a"); g.addColorStop(1, "#3a4a2a"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = "#c8784a"; c.beginPath(); c.arc(W * 0.62, H * 0.5, 70, 0, 7); c.fill();
  c.fillStyle = "#2a3a24"; for (let i = 0; i < 14; i++) { const x = (i / 13) * W, h = 170 + ((i * 37) % 90); c.beginPath(); c.moveTo(x - 46, H * 0.72); c.lineTo(x, H * 0.72 - h); c.lineTo(x + 46, H * 0.72); c.fill(); }
  c.fillStyle = "#4a3020"; c.save(); c.translate(W * 0.36, H * 0.7);
  c.beginPath(); c.ellipse(0, -70, 110, 50, 0, 0, 7); c.fill(); // body
  for (const x of [-80, -55, 60, 85]) c.fillRect(x, -40, 16, 110);
  c.beginPath(); c.moveTo(80, -90); c.lineTo(130, -170); c.lineTo(165, -160); c.lineTo(120, -80); c.fill(); // neck
  c.beginPath(); c.ellipse(160, -175, 38, 22, -0.5, 0, 7); c.fill();
  c.strokeStyle = "#4a3020"; c.lineWidth = 9; c.lineCap = "round"; // antlers
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(150, -192); c.quadraticCurveTo(130 + s * 40, -260, 110 + s * 60, -300); c.stroke(); for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(138 + s * (14 + k * 16), -220 - k * 26); c.lineTo(150 + s * (34 + k * 20), -244 - k * 26); c.stroke(); } }
  c.restore();
  c.fillStyle = "#26301e"; c.fillRect(0, H * 0.86, W, H);
});
/** fictional TV guide cover (stack on the table) */
export const guideCover = () => board("h2-guide-cover", 384, 512, (c, W, H) => {
  c.fillStyle = "#e8302a"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = FONT(64); c.textAlign = "center"; c.fillText("TV", 70, 70); c.font = COND(46); c.fillText("WOCHE", 250, 66);
  c.fillStyle = "#ffd23a"; c.fillRect(0, 92, W, 50); c.fillStyle = "#1a1a22"; c.font = COND(32); c.fillText("15. – 21. NOVEMBER", W / 2, 128);
  c.fillStyle = "#f2d6b8"; c.beginPath(); c.arc(W / 2, 300, 100, 0, 7); c.fill(); c.fillStyle = "#3a2a1a"; c.beginPath(); c.arc(W / 2, 260, 100, Math.PI, 0); c.fill();
  c.fillStyle = "#1a1a22"; c.beginPath(); c.arc(W / 2 - 34, 300, 9, 0, 7); c.arc(W / 2 + 34, 300, 9, 0, 7); c.fill();
  c.fillStyle = "#fff"; c.font = COND(34); c.fillText("Alle Sender · 7 Tage", W / 2, 470);
});
/** VHS spines for the Schrankwand */
export const vhsSpines = () => board("h2-vhs-spines", 512, 256, (c, W, H) => {
  const r = rng(5); let x = 0;
  while (x < W) { const w = 56; c.fillStyle = ["#1a1a22", "#2a2a3a", "#e8e0cc", "#1a1a22"][Math.floor(r() * 4)]; c.fillRect(x, 0, w - 4, H);
    c.fillStyle = ["#e8302a", "#3a7ae8", "#ffd23a", "#f2f2f2"][Math.floor(r() * 4)]; c.fillRect(x + 6, 30, w - 16, 150);
    c.save(); c.translate(x + w / 2 - 2, 105); c.rotate(-Math.PI / 2); c.fillStyle = "#1a1a22"; c.font = COND(26); c.textAlign = "center"; c.fillText(["Urlaub 96", "Bello 1-4", "Hochzeit", "Fußball", "Spielfilm", "Weihnacht"][Math.floor(r() * 6)], 0, 9); c.restore();
    x += w; }
});
/** Leitz-style folder spines (Papa's Ordner) */
export const folderSpines = (seed: number) => board(`h2-folders${seed}`, 768, 384, (c, W, H) => {
  const labels = ["Steuer 95", "Steuer 96", "Versich.", "Auto", "Bank", "Rechn.", "Haus", "Telefon", "Garantie", "Urlaub", "Schule", "Strom"];
  const cols = ["#2a4a8a", "#3a3a40", "#8a2a2a", "#2a6a4a", "#c8a030", "#2a4a8a", "#3a3a40"];
  const n = 9, w = W / n;
  for (let i = 0; i < n; i++) { const x = i * w; c.fillStyle = cols[(i + seed) % cols.length]; c.fillRect(x + 2, 0, w - 4, H);
    c.fillStyle = "#f2eee2"; c.fillRect(x + 12, 40, w - 24, 150); c.fillStyle = "#1a1a22"; c.save(); c.translate(x + w / 2, 115); c.rotate(-Math.PI / 2); c.font = COND(30); c.textAlign = "center"; c.fillText(labels[(i * 5 + seed * 3) % labels.length], 0, 10); c.restore();
    c.fillStyle = "#1a1a22"; c.beginPath(); c.arc(x + w / 2, 290, 22, 0, 7); c.fill(); c.fillStyle = "#e8e4d8"; c.beginPath(); c.arc(x + w / 2, 290, 12, 0, 7); c.fill(); }
});
export const keyboardTop = () => board("h2-keys", 768, 256, (c, W, H) => {
  c.fillStyle = "#d4c8a8"; c.fillRect(0, 0, W, H);
  for (let r = 0; r < 5; r++) for (let k = 0; k < 15; k++) { const x = 16 + k * 38, y = 20 + r * 44; c.fillStyle = "#b8ab8c"; c.fillRect(x, y + 4, 34, 36); c.fillStyle = "#eae0c6"; c.fillRect(x + 2, y, 30, 32); }
  for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) { const x = 600 + k * 38, y = 20 + r * 44; c.fillStyle = "#b8ab8c"; c.fillRect(x, y + 4, 34, 36); c.fillStyle = "#eae0c6"; c.fillRect(x + 2, y, 30, 32); }
  c.fillStyle = "#eae0c6"; c.fillRect(150, 196, 280, 32);
  c.fillStyle = "#3ac83a"; for (let i = 0; i < 3; i++) c.fillRect(640 + i * 30, 4, 12, 8);
});
export const pinboardMat = () => board("h2-pinboard", 512, 384, (c, W, H) => {
  c.fillStyle = "#b8905a"; c.fillRect(0, 0, W, H); const r = rng(9); c.fillStyle = "rgba(90,60,20,0.25)"; for (let i = 0; i < 900; i++) c.fillRect(r() * W, r() * H, 3, 3);
  const notes: [number, number, number, string, string][] = [[40, 40, -0.08, "#fff36a", "Müll Di!"], [220, 30, 0.06, "#f2f2f2", "Zahnarzt\n17.11."], [360, 60, -0.04, "#8ad8f0", "Ostsee\n1996"], [70, 200, 0.05, "#f8b0c8", "Oma anrufen"], [270, 210, -0.07, "#fff36a", "Disketten\nkaufen"]];
  for (const [x, y, a, col, txt] of notes) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.fillRect(0, 0, 140, 120); c.fillStyle = "#1a1a22"; c.font = COND(24); txt.split("\n").forEach((l, i) => c.fillText(l, 12, 40 + i * 30)); c.fillStyle = "#d83a3a"; c.beginPath(); c.arc(70, 10, 8, 0, 7); c.fill(); c.restore(); }
});
export const calendarSmall = () => board("h2-cal", 384, 512, (c, W, H) => {
  c.fillStyle = "#f6f2e6"; c.fillRect(0, 0, W, H); c.fillStyle = "#3a6a9a"; c.fillRect(0, 0, W, 200);
  c.fillStyle = "#fff"; c.beginPath(); c.moveTo(0, 200); c.lineTo(120, 90); c.lineTo(200, 150); c.lineTo(290, 60); c.lineTo(W, 200); c.fill();
  c.fillStyle = "#c8281e"; c.font = FONT(40); c.textAlign = "center"; c.fillText("NOVEMBER 1997", W / 2, 250);
  c.fillStyle = "#1a1a22"; c.font = COND(26); const d = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]; d.forEach((s, i) => c.fillText(s, 34 + i * 50, 290));
  for (let i = 0; i < 30; i++) { const col = (i + 5) % 7, row = Math.floor((i + 5) / 7); c.fillStyle = i === 14 ? "#c8281e" : "#1a1a22"; c.fillText(String(i + 1), 34 + col * 50, 330 + row * 40); }
});

// ================================================================== LIVING furniture
/** Schrankwand (oak wall unit): left vitrine, middle TV niche (+ open VCR shelf), right bar/books. Origin = centre bottom front-ish. */
export const SW = { left: 1.45, mid: 1.9, right: 1.5, h: 2.95, d: 0.72, nicheY0: 0.66, nicheY1: 2.0, shelfY: 0.36 };
export function schrankwand(b: GeoBuilder, at: V3, rot = 0) {
  const { left, mid, right, h, d } = SW, w = left + mid + right, wd = P2.oak(), dk = P2.oakDark(), pn = P2.oakPanel(), br = P2.brass();
  const x0 = -w / 2, xs = [x0, x0 + left, x0 + left + mid, x0 + w];
  b.push(at, rot);
  b.box(dk, [0, 0.05, 0], [w, 0.1, d - 0.04]); // plinth
  b.box(wd, [0, h / 2, -d / 2 + 0.02], [w, h, 0.04]); // back
  b.box(wd, [0, h - 0.025, 0.01], [w + 0.06, 0.05, d + 0.04]); // top
  b.box(dk, [0, h - 0.1, d / 2 + 0.02], [w + 0.04, 0.1, 0.04]); // cornice
  for (const x of xs) b.box(wd, [x, h / 2, 0], [0.05, h, d]);
  const door = (cx: number, cy: number, dw: number, dh: number, knob: 1 | -1 = 1) => {
    b.box(wd, [cx, cy, d / 2 - 0.01], [dw - 0.02, dh - 0.02, 0.03]);
    b.box(pn, [cx, cy, d / 2 + 0.008], [dw - 0.16, dh - 0.16, 0.012]);
    b.box(dk, [cx, cy, d / 2 + 0.016], [dw - 0.24, dh - 0.24, 0.008]);
    b.cyl(br, [cx + knob * (dw / 2 - 0.08), cy, d / 2 + 0.04], 0.025, 0.05, 0.025, 8, [Math.PI / 2, 0, 0]);
  };
  // LEFT: lower doors, vitrine (open, with cups + books), top doors
  const lx = (xs[0] + xs[1]) / 2;
  door(lx - left / 4, 0.55, left / 2, 0.9, 1); door(lx + left / 4, 0.55, left / 2, 0.9, -1);
  for (const y of [1.0, 1.55, 2.05]) b.box(wd, [lx, y, 0], [left - 0.05, 0.04, d - 0.06]);
  b.box(paint("#e8dcc0", { rough: 0.8 }), [lx, 1.75, -d / 2 + 0.05], [left - 0.08, 1.5, 0.02]); // light back of the vitrine
  for (const sx of [-1, 1]) b.box(wd, [lx + sx * (left / 2 - 0.06), 1.75, d / 2 - 0.02], [0.06, 1.5, 0.04]);
  b.box(wd, [lx, 1.75, d / 2 - 0.02], [0.04, 1.5, 0.04]);
  for (let i = 0; i < 4; i++) { const x = lx - left / 2 + 0.22 + i * 0.33; // Sammeltassen on two saucers rows
    b.cyl(paint("#f2ece0"), [x, 1.03, 0.05], 0.1, 0.015, 0.1, 14).cyl(paint(i % 2 ? "#f2ece0" : "#e8d8f0"), [x, 1.1, 0.05], 0.06, 0.1, 0.05, 12);
    b.cyl(paint("#d8a83a", { metal: 0.4 }), [x, 1.15, 0.05], 0.061, 0.012, 0.061, 12); }
  { const r = rng(3); let x = lx - left / 2 + 0.06; while (x < lx + left / 2 - 0.12) { const bw = 0.06 + r() * 0.05, bh = 0.3 + r() * 0.12; b.box(paint(["#7a2a22", "#2a3a6a", "#c8a84a", "#2a5a3a", "#e8e0cc"][Math.floor(r() * 5)], { rough: 0.8 }), [x + bw / 2, 1.57 + bh / 2, 0.0], [bw, bh, 0.4]); x += bw + 0.008; } }
  b.geo(paint("#3a6aa8", { rough: 0.3 }), new THREE.SphereGeometry(0.1, 12, 8), [lx - 0.3, 2.17, 0.05]); // vase + figurines on top shelf
  b.cyl(paint("#f0e8d8"), [lx + 0.25, 2.18, 0.05], 0.07, 0.22, 0.09, 12);
  door(lx - left / 4, 2.55, left / 2, 0.68, 1); door(lx + left / 4, 2.55, left / 2, 0.68, -1);
  // MIDDLE: VCR shelf, TV niche, book shelf, top doors
  const mx = (xs[1] + xs[2]) / 2;
  b.box(wd, [mx, SW.shelfY, 0], [mid - 0.05, 0.04, d - 0.04]);
  b.box(wd, [mx, SW.nicheY0 - 0.02, 0.01], [mid - 0.05, 0.05, d - 0.02]);
  b.box(wd, [mx, SW.nicheY1 + 0.02, 0], [mid - 0.05, 0.05, d - 0.04]);
  b.box(wd, [mx, 2.45, 0], [mid - 0.05, 0.04, d - 0.04]);
  panel(b, vhsSpines(), [mx + 0.55, 0.11 + 0.24 / 2, d / 2 - 0.12], 0.62, 0.24); // tapes beside the VCR (lower shelf)
  b.box(paint("#1a1a22"), [mx + 0.55, 0.23, -0.05], [0.62, 0.24, 0.3]);
  { const r = rng(7); let x = mx - mid / 2 + 0.08; while (x < mx + mid / 2 - 0.5) { const bw = 0.06 + r() * 0.05, bh = 0.26 + r() * 0.1; b.box(paint(["#8a3a2a", "#3a4a7a", "#d8b84a", "#3a6a4a", "#efe6d0"][Math.floor(r() * 5)], { rough: 0.8 }), [x + bw / 2, 2.05 + bh / 2, 0.0], [bw, bh, 0.4]); x += bw + 0.006; } }
  b.cyl(P2.brass(), [mx + 0.62, 2.16, 0.05], 0.09, 0.18, 0.07, 10); // trophy-ish brass candle holder
  door(mx - mid / 4, 2.72, mid / 2, 0.5, 1); door(mx + mid / 4, 2.72, mid / 2, 0.5, -1);
  // RIGHT: drawers, Barfach (flap), open shelf with books + radio, top doors
  const rx = (xs[2] + xs[3]) / 2;
  for (let i = 0; i < 3; i++) { b.box(wd, [rx, 0.24 + i * 0.27, d / 2 - 0.01], [right - 0.06, 0.25, 0.03]); b.box(br, [rx, 0.27 + i * 0.27, d / 2 + 0.03], [0.24, 0.03, 0.03]); }
  door(rx, 1.3, right, 0.68, 1);
  b.box(wd, [rx, 1.66, 0], [right - 0.05, 0.04, d - 0.04]);
  { const r = rng(11); let x = rx - right / 2 + 0.06; while (x < rx + 0.1) { const bw = 0.06 + r() * 0.05, bh = 0.32 + r() * 0.12; b.box(paint(["#2a2a3a", "#7a2a22", "#c8a84a", "#efe6d0"][Math.floor(r() * 4)], { rough: 0.8 }), [x + bw / 2, 1.68 + bh / 2, 0.0], [bw, bh, 0.4]); x += bw + 0.006; } }
  b.geo(paint("#c84a3a", { rough: 0.4 }), new THREE.SphereGeometry(0.12, 12, 8), [rx + 0.42, 1.8, 0.05]);
  b.box(wd, [rx, 2.2, 0], [right - 0.05, 0.04, d - 0.04]);
  door(rx - right / 4, 2.55, right / 2, 0.68, 1); door(rx + right / 4, 2.55, right / 2, 0.68, -1);
  b.pop();
}
/** hanging plant (Efeutute) on top of a cabinet */
export function hangingPlant(b: GeoBuilder, at: V3, len = 1.1, seed = 1) {
  b.push(at); b.cyl(P2.pot(), [0, 0.1, 0], 0.13, 0.2, 0.1, 12); const r = rng(seed);
  for (let s = 0; s < 4; s++) { const dir = (s - 1.5) * 0.25; for (let i = 0; i < 9; i++) { const k = i / 8, y = 0.18 - k * len * (0.6 + r() * 0.4), x = dir * (0.3 + k * 0.6) + Math.sin(i + s) * 0.04;
    b.geo(i % 2 ? P2.leaf() : P2.leafLight(), new THREE.SphereGeometry(0.07, 8, 6), [x, y, 0.12 + k * 0.1], [0, 0, i], [1, 0.6, 0.35]); } }
  b.pop();
}
/** rubber tree (Gummibaum) in a pot */
export function rubberTree(b: GeoBuilder, at: V3, h = 2.4, seed = 2) {
  b.push(at); b.cyl(P2.pot(), [0, 0.25, 0], 0.32, 0.5, 0.24, 16).cyl(paint("#4a3020"), [0, 0.49, 0], 0.3, 0.03, 0.3, 16);
  b.cyl(paint("#6a5030", { pattern: "wood" }), [0, h / 2 + 0.25, 0], 0.035, h - 0.2, 0.045, 6);
  const r = rng(seed);
  for (let i = 0; i < 16; i++) { const y = 0.9 + (i / 15) * (h - 0.8), a = i * 2.4, l = 0.32 - (i / 15) * 0.1;
    b.geo(i % 3 ? P2.leaf() : P2.leafLight(), new THREE.SphereGeometry(1, 10, 6), [Math.cos(a) * l * 0.9, y, Math.sin(a) * l * 0.9], [0.3 + r() * 0.3, -a, 0.6], [l * 0.95, 0.03, 0.13]); }
  b.pop();
}
/** Deckenfluter (90s halogen uplighter); bowl glow handled by the scene light */
export function uplighter(b: GeoBuilder, at: V3, h = 2.7) {
  b.push(at); const m = P2.black();
  b.cyl(m, [0, 0.03, 0], 0.26, 0.06, 0.28, 18).cyl(m, [0, h / 2, 0], 0.025, h, 0.025, 8);
  b.cyl(m, [0, h + 0.06, 0], 0.4, 0.14, 0.12, 20).cyl(paint("#d8b04a", { metal: 0.5, rough: 0.3 }), [0, h + 0.135, 0], 0.39, 0.012, 0.39, 20);
  b.cyl(m, [0, h * 0.55, 0.03], 0.03, 0.1, 0.03, 8, [Math.PI / 2, 0, 0]);
  b.pop();
}
/** 3-seat sofa, corduroy, front +z. seat top 0.66 */
export function sofa(b: GeoBuilder, at: V3, rot = 0, w = 2.8) {
  const c = P2.cord(), cd = P2.cordDark(), d = 1.15; b.push(at, rot);
  b.geo(cd, rbox(w, 0.34, d, 0.08), [0, 0.27, 0]);
  for (const sx of [-1, 1]) b.geo(c, rbox(0.3, 0.68, d, 0.13), [sx * (w / 2 - 0.15), 0.5, 0]); // arm rests
  const n = 3, cw = (w - 0.6) / n;
  for (let i = 0; i < n; i++) { const x = -w / 2 + 0.3 + cw * (i + 0.5);
    b.geo(c, rbox(cw - 0.02, 0.24, d - 0.3, 0.1), [x, 0.54, 0.1]); // seat cushion
    b.geo(c, rbox(cw - 0.04, 0.74, 0.32, 0.14), [x, 0.98, -d / 2 + 0.2], [-0.12, 0, 0]); } // back cushion
  b.geo(cd, rbox(w - 0.1, 0.7, 0.18, 0.08), [0, 0.8, -d / 2 + 0.06]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(P2.oakDark(), [sx * (w / 2 - 0.1), 0.05, sz * (d / 2 - 0.12)], 0.04, 0.1, 0.03, 8);
  // crochet doily on the backrest + two scatter cushions
  b.push([0, 1.36, -d / 2 + 0.2], [-0.12 - Math.PI / 2, 0, 0]); panel(b, doilyMat(), [0, 0, 0], 0.5, 0.5); b.pop();
  b.geo(paint("#3a7a6a", { pattern: "fabric", rough: 0.95 }), rbox(0.46, 0.44, 0.16, 0.08), [-w / 2 + 0.52, 0.86, -0.18], [-0.25, 0.3, 0.12]);
  b.geo(paint("#e8b84a", { pattern: "fabric", rough: 0.95 }), rbox(0.42, 0.42, 0.15, 0.08), [w / 2 - 0.5, 0.86, -0.18], [-0.25, -0.3, -0.12]);
  b.pop();
}
export function armchair(b: GeoBuilder, at: V3, rot = 0) {
  const c = P2.cord(), cd = P2.cordDark(), w = 1.3, d = 1.15; b.push(at, rot);
  b.geo(cd, rbox(w, 0.34, d, 0.08), [0, 0.27, 0]);
  for (const sx of [-1, 1]) b.geo(c, rbox(0.28, 0.68, d, 0.13), [sx * (w / 2 - 0.14), 0.5, 0]);
  b.geo(c, rbox(w - 0.56, 0.24, d - 0.3, 0.1), [0, 0.54, 0.1]); b.geo(c, rbox(w - 0.58, 0.74, 0.32, 0.14), [0, 0.98, -d / 2 + 0.2], [-0.12, 0, 0]);
  b.geo(cd, rbox(w - 0.1, 0.7, 0.18, 0.08), [0, 0.8, -d / 2 + 0.06]);
  b.pop();
}
/** low oak coffee table with tiled top, doily, candy bowl, flowers, TV guide stack */
export function coffeeTable(b: GeoBuilder, at: V3, rot = 0) {
  const w = 1.7, d = 0.95, h = 0.6, wd = P2.oak(); b.push(at, rot);
  b.box(wd, [0, h - 0.04, 0], [w, 0.08, d]);
  b.box(canvasTexture("h2-tiles", 256, 256, (c) => { c.fillStyle = "#6a4a30"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? "#e8c890" : "#d8a868"; c.fillRect(i * 64 + 3, j * 64 + 3, 58, 58); c.fillStyle = "#a8603a"; c.beginPath(); c.arc(i * 64 + 32, j * 64 + 32, 12, 0, 7); c.fill(); } }, [1, 1], { worldMap: 1.2, pattern: "stone", detail: 0.05, rough: 0.4 }), [0, h + 0.005, 0], [w - 0.16, 0.012, d - 0.16]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(wd, [sx * (w / 2 - 0.08), (h - 0.08) / 2, sz * (d / 2 - 0.08)], [0.09, h - 0.08, 0.09]);
  b.box(wd, [0, 0.14, 0], [w - 0.2, 0.04, d - 0.2]);
  b.push([0.12, h + 0.014, 0]); panel(b, doilyMat(), [0, 0, 0], 0.62, 0.62, [-Math.PI / 2, 0, 0]); b.pop();
  // candy bowl + vase with flowers
  b.cyl(paint("#c8e0e8", { rough: 0.2 }), [0.12, h + 0.07, 0], 0.15, 0.1, 0.08, 16);
  for (let i = 0; i < 6; i++) b.geo(paint(["#e8302a", "#ffd23a", "#3a8ae8"][i % 3]), new THREE.SphereGeometry(0.035, 8, 6), [0.12 + Math.cos(i) * 0.07, h + 0.13, Math.sin(i) * 0.07]);
  b.cyl(paint("#2a5aa8", { rough: 0.3 }), [-0.55, h + 0.14, -0.2], 0.06, 0.26, 0.08, 12);
  for (let i = 0; i < 5; i++) { const a = i * 1.26; b.cyl(P2.leaf(), [-0.55 + Math.cos(a) * 0.04, h + 0.38, -0.2 + Math.sin(a) * 0.04], 0.008, 0.26, 0.008, 4, [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3]);
    b.geo(paint(["#e8402a", "#ffd23a", "#f0f0e8", "#e85a9a", "#e8402a"][i]), new THREE.SphereGeometry(0.05, 8, 6), [-0.55 + Math.cos(a) * 0.1, h + 0.52, -0.2 + Math.sin(a) * 0.1]); }
  // TV guide stack
  for (let i = 0; i < 2; i++) { b.push([0.6, h + 0.012 + i * 0.016, 0.18], [0, 0.2 - i * 0.35, 0]); b.box(paint("#eee8da"), [0, 0, 0], [0.34, 0.014, 0.46]); if (i === 1) panel(b, guideCover(), [0, 0.008, 0], 0.34, 0.46, [-Math.PI / 2, 0, 0]); b.pop(); }
  b.pop();
}
/** big living-room CRT (casing only — the live screen is a separate mesh at TVSCREEN). front +z, stands on y=0 */
export const TVB = { w: 1.28, h: 1.02, d: 0.9, sw: 1.0, sh: 0.76, sy: 0.53 };
export function bigTV(b: GeoBuilder, at: V3, rot = 0) {
  const { w, h, d } = TVB, m = paint("#3a3a42", { rough: 0.45 }), m2 = paint("#2a2a30", { rough: 0.5 }); b.push(at, rot);
  b.geo(m, rbox(w, h, 0.32, 0.05), [0, h / 2, d / 2 - 0.16]);
  b.geo(m2, rbox(w * 0.78, h * 0.82, d * 0.7, 0.1), [0, h * 0.47, -0.1]);
  b.geo(paint("#121216", { rough: 0.4 }), rbox(TVB.sw + 0.07, TVB.sh + 0.07, 0.04, 0.05), [-0.06, TVB.sy, d / 2 + 0.005]);
  b.box(paint("#55555e", { rough: 0.5 }), [0, 0.07, d / 2 + 0.01], [w - 0.06, 0.1, 0.02]); // control strip
  for (let i = 0; i < 6; i++) b.box(paint("#8a8a92"), [-0.1 + i * 0.08, 0.07, d / 2 + 0.025], [0.05, 0.035, 0.02]);
  b.box(paint("#e84a3a"), [-0.48, 0.07, d / 2 + 0.025], [0.035, 0.035, 0.02]);
  for (let i = 0; i < 9; i++) b.box(paint("#1c1c20"), [w / 2 - 0.08, 0.3 + i * 0.065, d / 2 + 0.004], [0.06, 0.025, 0.01]); // speaker slits
  b.pop();
}
/** VCR body (front panel = live texture) */
export const VCRB = { w: 0.92, h: 0.2, d: 0.6 };
export function vcrBody(b: GeoBuilder, at: V3, rot = 0) { b.push(at, rot); b.geo(paint("#2a2a30", { rough: 0.45 }), rbox(VCRB.w, VCRB.h, VCRB.d, 0.02), [0, VCRB.h / 2, 0]); b.pop(); }
/** framed picture on a wall (gold frame) */
export function framed(b: GeoBuilder, m: THREE.Material, at: V3, rot: number, w: number, h: number) {
  b.push(at, rot); const fr = paint("#b8903a", { metal: 0.4, rough: 0.4 });
  b.box(fr, [0, 0, 0.02], [w + 0.14, h + 0.14, 0.04]); b.box(m, [0, 0, 0.045], [w, h, 0.01]); b.pop();
}

// ================================================================== STUDY furniture
export function bigDesk(b: GeoBuilder, at: V3, rot = 0, w = 3.0) {
  const d = 1.0, h = 1.05, wd = paint("#c8a878", { pattern: "wood", rough: 0.7 }), dk = paint("#a88a5a", { pattern: "wood", rough: 0.7 }); b.push(at, rot);
  b.box(wd, [0, h - 0.03, 0], [w, 0.06, d]);
  for (const sx of [-1, 1]) { b.box(wd, [sx * (w / 2 - 0.32), (h - 0.06) / 2, 0], [0.6, h - 0.06, d - 0.06]);
    for (let i = 0; i < 3; i++) { b.box(dk, [sx * (w / 2 - 0.32), h - 0.24 - i * 0.29, d / 2 - 0.02], [0.54, 0.25, 0.02]); b.box(HM.chrome(), [sx * (w / 2 - 0.32), h - 0.2 - i * 0.29, d / 2 + 0.01], [0.18, 0.025, 0.03]); } }
  b.box(wd, [0, h * 0.55, -d / 2 + 0.03], [w - 1.2, h * 0.6, 0.03]);
  b.pop();
}
/** beige minitower (front panel = live texture TOWERF at front) */
export const TWB = { w: 0.46, h: 0.95, d: 0.9 };
export function towerBody(b: GeoBuilder, at: V3, rot = 0) { b.push(at, rot); b.geo(P2.beige(), rbox(TWB.w, TWB.h, TWB.d, 0.03), [0, TWB.h / 2, 0]); b.box(P2.beigeDark(), [0, 0.02, 0], [TWB.w + 0.02, 0.04, TWB.d]); b.pop(); }
/** beige CRT monitor (screen = live texture). front +z */
export const MNB = { w: 0.86, h: 0.74, d: 0.78, sw: 0.66, sh: 0.5, sy: 0.47, base: 0.12 };
export function monitorBody(b: GeoBuilder, at: V3, rot = 0) {
  const { w, h, d, base } = MNB; b.push(at, rot);
  b.cyl(P2.beigeDark(), [0, 0.03, 0], 0.26, 0.06, 0.3, 18).cyl(P2.beige(), [0, 0.09, 0], 0.12, 0.08, 0.16, 12);
  b.geo(P2.beige(), rbox(w, h, 0.26, 0.05), [0, base + h / 2, d / 2 - 0.13]);
  b.geo(P2.beige(), rbox(w * 0.7, h * 0.72, d * 0.66, 0.1), [0, base + h * 0.47, -0.12]);
  b.geo(paint("#2a2a2e", { rough: 0.4 }), rbox(MNB.sw + 0.05, MNB.sh + 0.05, 0.03, 0.04), [0, MNB.sy + base, d / 2 + 0.004]);
  b.box(P2.beigeDark(), [w / 2 - 0.1, base + 0.05, d / 2 + 0.01], [0.06, 0.04, 0.02]);
  b.pop();
}
export function keyboard(b: GeoBuilder, at: V3, rot = 0) {
  b.push(at, rot); b.geo(P2.beige(), rbox(0.96, 0.05, 0.34, 0.02), [0, 0.025, 0], [0.08, 0, 0]); panel(b, keyboardTop(), [0, 0.056, 0.0], 0.92, 0.3, [-Math.PI / 2 + 0.08, 0, 0]); b.pop();
}
export function mouseAndPad(b: GeoBuilder, at: V3, rot = 0) {
  b.push(at, rot); b.box(paint("#2a5aa8", { rough: 0.9 }), [0, 0.006, 0], [0.38, 0.012, 0.32]);
  b.geo(P2.beige(), new THREE.SphereGeometry(0.09, 12, 8), [0, 0.03, 0], [0, 0, 0], [0.7, 0.45, 1]); b.pop();
}
/** external modem body (front = live LED texture) */
export const MDB = { w: 0.62, h: 0.12, d: 0.44 };
export function modemBody(b: GeoBuilder, at: V3, rot = 0) { b.push(at, rot); b.geo(paint("#30303a", { rough: 0.4 }), rbox(MDB.w, MDB.h, MDB.d, 0.03), [0, MDB.h / 2 + 0.02, 0]);
  for (const sx of [-1, 1]) b.box(P2.black(), [sx * 0.25, 0.01, 0], [0.06, 0.02, 0.3]); b.pop(); }
export function joystick(b: GeoBuilder, at: V3, rot = 0) {
  b.push(at, rot); b.geo(P2.black(), rbox(0.3, 0.1, 0.3, 0.04), [0, 0.05, 0]);
  b.cyl(P2.black(), [0, 0.25, 0], 0.035, 0.32, 0.03, 10, [0.2, 0, 0.1]); b.geo(paint("#e83a2a", { rough: 0.3 }), new THREE.SphereGeometry(0.06, 12, 8), [0.04, 0.42, 0.06]);
  b.cyl(paint("#e83a2a", { rough: 0.3 }), [0.09, 0.11, 0.09], 0.03, 0.03, 0.03, 10); b.pop();
}
export function floppyBox(b: GeoBuilder, at: V3, rot = 0) {
  b.push(at, rot); b.box(paint("#7a7a84", { rough: 0.3 }), [0, 0.11, 0], [0.3, 0.22, 0.42]);
  for (let i = 0; i < 7; i++) b.box(paint(["#2a2a30", "#e83a2a", "#3a6ae8", "#ffd23a", "#2a2a30", "#3ac85a", "#2a2a30"][i]), [0, 0.28, -0.15 + i * 0.05], [0.26, 0.2, 0.012], [-0.12, 0, 0]);
  for (let i = 0; i < 3; i++) { b.push([0.32 + i * 0.05, 0.004 + i * 0.006, 0.12 - i * 0.04], [0, 0.4 * i, 0]); b.box(paint(["#3a6ae8", "#2a2a30", "#e83a2a"][i]), [0, 0, 0], [0.26, 0.008, 0.26]); b.box(HM.chrome(), [0, 0.006, -0.07], [0.14, 0.004, 0.1]); b.box(paint("#f2f2ea"), [0, 0.006, 0.06], [0.2, 0.004, 0.12]); b.pop(); }
  b.pop();
}
export function deskLamp(b: GeoBuilder, at: V3, rot = 0) {
  b.push(at, rot); const m = paint("#2a6a4a", { rough: 0.4 });
  b.cyl(m, [0, 0.03, 0], 0.16, 0.06, 0.18, 14).cyl(HM.chrome(), [0, 0.35, 0], 0.02, 0.6, 0.02, 6, [0, 0, 0.25]);
  b.cyl(HM.chrome(), [-0.15, 0.75, 0.1], 0.02, 0.5, 0.02, 6, [0.6, 0, -0.7]);
  b.cyl(m, [-0.32, 0.86, 0.26], 0.06, 0.24, 0.17, 14, [0.9, 0, 0]); b.pop();
}
/** tall shelf with Leitz folders + a few boxes */
export function folderShelf(b: GeoBuilder, at: V3, rot = 0, w = 1.6, h = 2.9) {
  const d = 0.65, wd = paint("#efe6d4", { rough: 0.7 }); b.push(at, rot);
  b.box(wd, [0, h / 2, -d / 2 + 0.02], [w, h, 0.03]); for (const sx of [-1, 1]) b.box(wd, [sx * w / 2, h / 2, 0], [0.04, h, d]);
  const ys = [0.06, 0.75, 1.45, 2.15, h - 0.02];
  for (const y of ys) b.box(wd, [0, y, 0], [w, 0.04, d]);
  for (let i = 0; i < 3; i++) panel(b, folderSpines(i), [0, ys[i] + 0.36, d / 2 - 0.12], w - 0.1, 0.62);
  for (let i = 0; i < 3; i++) b.box(paint(["#2a4a8a", "#3a3a40", "#8a2a2a"][i]), [0, ys[i] + 0.34, -0.06], [w - 0.1, 0.62, 0.5]);
  b.box(paint("#d8c8a0"), [-0.4, ys[3] + 0.18, 0], [0.6, 0.32, 0.5]); b.box(paint("#a8c8e8"), [0.35, ys[3] + 0.12, 0], [0.5, 0.2, 0.45]);
  panel(b, board("h2-box-label", 256, 128, (c, W, H) => { c.fillStyle = "#d8c8a0"; c.fillRect(0, 0, W, H); c.fillStyle = "#1a1a22"; c.font = COND(44); c.textAlign = "center"; c.fillText("Fotos 1994", W / 2, 80); }), [-0.4, ys[3] + 0.18, 0.252], 0.5, 0.25);
  b.pop();
}
export function officeChair(b: GeoBuilder, at: V3, rot = 0) {
  b.push(at, rot); const m = P2.black(), f = P2.chairBlue();
  for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5; b.box(m, [Math.sin(a) * 0.22, 0.08, Math.cos(a) * 0.22], [0.06, 0.05, 0.44], [0, a, 0]); b.geo(m, new THREE.SphereGeometry(0.045, 8, 6), [Math.sin(a) * 0.42, 0.045, Math.cos(a) * 0.42]); }
  b.cyl(HM.chrome(), [0, 0.35, 0], 0.04, 0.5, 0.04, 8);
  b.geo(f, rbox(0.66, 0.12, 0.62, 0.05), [0, 0.64, 0]); b.geo(f, rbox(0.6, 0.8, 0.1, 0.05), [0, 1.18, -0.3], [-0.1, 0, 0]);
  b.box(m, [0, 0.82, -0.32], [0.08, 0.36, 0.05]);
  b.pop();
}
/** wall phone (hallway), receiver separate */
export function wallPhoneBody(b: GeoBuilder, at: V3, rot = 0) {
  b.push(at, rot); b.geo(paint("#e8dcc0", { rough: 0.5 }), rbox(0.3, 0.46, 0.12, 0.04), [0, 0, 0.06]);
  for (let i = 0; i < 12; i++) b.box(paint("#8a8070"), [-0.07 + (i % 3) * 0.07, 0.06 - Math.floor(i / 3) * 0.06, 0.125], [0.05, 0.04, 0.01]); b.pop();
}

// ================================================================== live screens (canvas redrawn per state key)
type Scr = { cv: HTMLCanvasElement; c: CanvasRenderingContext2D; tex: THREE.CanvasTexture; mat: THREE.MeshBasicMaterial; key: string };
const scrCache = new Map<string, Scr>();
export function screen(id: string, w: number, h: number, bright = 0.92): Scr {
  let s = scrCache.get(id);
  if (!s) { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const c = cv.getContext("2d")!;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }); mat.color.setScalar(bright);
    s = { cv, c, tex, mat, key: "" }; scrCache.set(id, s); }
  return s;
}
export function paintScreen(s: Scr, key: string, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void) {
  if (s.key === key) return s.mat;
  s.key = key; s.c.save(); s.c.setTransform(1, 0, 0, 1, 0, 0); s.c.globalAlpha = 1; s.c.imageSmoothingEnabled = true; draw(s.c, s.cv.width, s.cv.height); s.c.restore(); s.tex.needsUpdate = true; return s.mat;
}
/** CRT glass finish: scanlines, vignette, highlight */
function crt(c: CanvasRenderingContext2D, W: number, H: number, k = 1) {
  c.fillStyle = `rgba(0,0,0,${0.12 * k})`; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 2);
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.72); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${0.55 * k})`); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(255,255,255,0.07)"; c.beginPath(); c.ellipse(W * 0.28, H * 0.2, W * 0.22, H * 0.08, -0.35, 0, 7); c.fill();
}
const blocky = (() => { let cv: HTMLCanvasElement | null = null; return () => { if (!cv) { cv = document.createElement("canvas"); cv.width = 160; cv.height = 40; } return cv; }; })();
/** pixel/mosaic text (teletext style) */
function mosaic(c: CanvasRenderingContext2D, txt: string, x: number, y: number, h: number, col: string, px = 6) {
  const cv = blocky(), b = cv.getContext("2d")!; const ph = Math.round(h / px);
  b.clearRect(0, 0, cv.width, cv.height); b.font = `bold ${ph}px "DejaVu Sans Mono", monospace`; b.textBaseline = "top"; b.fillStyle = col; b.fillText(txt, 0, 0);
  const w = Math.ceil(b.measureText(txt).width);
  c.imageSmoothingEnabled = false; c.drawImage(cv, 0, 0, w, ph + 2, x, y, w * px, (ph + 2) * px); c.imageSmoothingEnabled = true;
}
/** Videotext page 100 */
export function drawTeletext(c: CanvasRenderingContext2D, W: number, H: number, t: number, smear = 0) {
  c.fillStyle = "#000"; c.fillRect(0, 0, W, H);
  const ch = H / 24, cw = W / 40; c.textBaseline = "top"; c.font = MONO(ch * 0.92);
  const row = (r: number, x: number, s: string, col: string, bg?: string) => { if (bg) { c.fillStyle = bg; c.fillRect(x * cw, r * ch, s.length * cw, ch); } c.fillStyle = col; c.fillText(s, x * cw, r * ch + ch * 0.04); };
  const sec = Math.floor(t) % 60; row(0, 0, " 100  TV1-TEXT   Sa 15.11.97 09:41:" + String(sec).padStart(2, "0"), "#f2f2f2");
  c.fillStyle = "#1a3ad8"; c.fillRect(0, ch * 1.2, W, ch * 4.2);
  mosaic(c, "TV1 TEXT", cw * 2, ch * 1.45, ch * 3.4, "#ffe23a", Math.max(4, Math.round(ch / 4)));
  c.fillStyle = "#e83a2a"; c.fillRect(W - cw * 9, ch * 1.6, cw * 7, ch * 3.4); c.fillStyle = "#fff"; c.font = MONO(ch * 2.2); c.fillText("100", W - cw * 8.6, ch * 2.05); c.font = MONO(ch * 0.92);
  row(6, 1, "Handy-Boom: Immer mehr Deutsche", "#3af0f0"); row(7, 1, "telefonieren mobil ......... 104", "#3af0f0");
  const L: [string, string, string][] = [["Nachrichten", "101", "#f2f2f2"], ["Wetter", "150", "#ffe23a"], ["Sport", "200", "#3af03a"], ["Börse", "400", "#f2f2f2"], ["TV-Programm", "300", "#ffe23a"], ["Lotto/Toto", "555", "#3af0f0"], ["Reise", "600", "#f2f2f2"]];
  L.forEach(([a, n, col], i) => row(9 + i * 1.6, 2, (a + " ").padEnd(28, ".") + " " + n, col));
  const bars: [string, string][] = [["Nachr.", "#e83a2a"], ["Sport", "#2ac83a"], ["Wetter", "#e8d82a"], ["Progr.", "#2ac8e8"]];
  bars.forEach(([s, col], i) => { c.fillStyle = col; c.fillRect(i * W / 4 + 4, ch * 22.4, W / 4 - 8, ch * 1.3); c.fillStyle = i === 0 ? "#fff" : "#000"; c.fillText(s, i * W / 4 + cw * 2.2, ch * 22.6); });
  if (smear > 0) { c.strokeStyle = `rgba(255,255,255,${0.35 * smear})`; c.lineWidth = 14; c.lineCap = "round"; c.beginPath(); c.moveTo(W * 0.78, H * 0.55); c.quadraticCurveTo(W * 0.5, H * 0.5, W * (0.78 - 0.5 * smear), H * 0.58); c.stroke(); }
  crt(c, W, H);
}
/** snow + zap lines */
export function drawStatic(c: CanvasRenderingContext2D, W: number, H: number, seed: number, zap = 1) {
  const n = 96, m = 72, cw = W / n, chh = H / m; let s = seed * 9301 + 49297;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const v = Math.floor(rnd() * 230); c.fillStyle = `rgb(${v},${v},${v + 10})`; c.fillRect(x * cw, y * chh, cw + 1, chh + 1); }
  c.fillStyle = "rgba(255,255,255,0.85)"; for (let i = 0; i < 4 * zap; i++) { const y = rnd() * H; c.fillRect(0, y, W, 3 + rnd() * 8); }
  c.fillStyle = "rgba(0,0,0,0.35)"; const by = ((seed * 37) % 100) / 100 * H; c.fillRect(0, by, W, H * 0.12);
  crt(c, W, H, 0.8);
}
/** "Kommissar Bello" — fictional cartoon dog-detective series */
export function drawDogShow(c: CanvasRenderingContext2D, W: number, H: number, t: number, credits = false) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1a2050"); g.addColorStop(0.7, "#4a3a7a"); g.addColorStop(1, "#2a2a3a"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = "#121630"; for (let i = 0; i < 7; i++) { const x = i * 100 - 10, h = 140 + ((i * 53) % 90); c.fillRect(x, H * 0.72 - h, 84, h);
    c.fillStyle = "#ffd25a"; for (let k = 0; k < 6; k++) if ((i + k) % 3) c.fillRect(x + 12 + (k % 2) * 36, H * 0.72 - h + 16 + Math.floor(k / 2) * 34, 18, 20); c.fillStyle = "#121630"; }
  c.fillStyle = "#fff6c0"; c.beginPath(); c.arc(W * 0.84, H * 0.16, 34, 0, 7); c.fill();
  c.fillStyle = "#3a3a48"; c.fillRect(0, H * 0.72, W, H);
  // siren flash
  const on = Math.floor(t * 4) % 2 === 0; c.fillStyle = on ? "rgba(60,120,255,0.35)" : "rgba(255,60,60,0.25)"; c.beginPath(); c.moveTo(0, 0); c.lineTo(W * 0.4, 0); c.lineTo(0, H * 0.5); c.fill();
  // paw-print trail
  c.fillStyle = "#e8e4d0"; for (let i = 0; i < 5; i++) { const x = W * 0.9 - i * 60, y = H * 0.86 + (i % 2) * 18; c.beginPath(); c.ellipse(x, y, 12, 9, 0, 0, 7); c.fill(); for (let k = -1; k <= 1; k++) { c.beginPath(); c.arc(x + k * 10, y - 14, 5, 0, 7); c.fill(); } }
  // the dog
  const bob = Math.sin(t * 5) * 6, cx = W * 0.38, cy = H * 0.56 + bob; c.lineWidth = 7; c.strokeStyle = "#111"; c.lineJoin = "round";
  const sh = (f: () => void, col: string) => { c.beginPath(); f(); c.fillStyle = col; c.fill(); c.stroke(); };
  sh(() => c.ellipse(cx, cy + 60, 90, 70, 0, 0, 7), "#c8864a"); // body
  sh(() => c.ellipse(cx, cy + 40, 70, 40, 0, Math.PI, 0), "#3a2a1e"); // saddle
  sh(() => c.ellipse(cx + 10, cy - 50, 62, 56, 0, 0, 7), "#c8864a"); // head
  sh(() => { c.moveTo(cx - 40, cy - 80); c.lineTo(cx - 56, cy - 150); c.lineTo(cx - 6, cy - 100); c.closePath(); }, "#3a2a1e");
  sh(() => { c.moveTo(cx + 30, cy - 92); c.lineTo(cx + 50, cy - 160); c.lineTo(cx + 70, cy - 86); c.closePath(); }, "#3a2a1e");
  sh(() => c.ellipse(cx + 62, cy - 30, 42, 24, 0.1, 0, 7), "#e8c090"); // snout
  sh(() => c.ellipse(cx + 98, cy - 40, 13, 10, 0, 0, 7), "#111");
  c.fillStyle = "#111"; c.beginPath(); c.arc(cx + 22, cy - 60, 9, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(cx + 25, cy - 63, 3, 0, 7); c.fill();
  // police cap
  sh(() => { c.moveTo(cx - 50, cy - 96); c.quadraticCurveTo(cx + 10, cy - 150, cx + 64, cy - 100); c.lineTo(cx + 60, cy - 84); c.lineTo(cx - 46, cy - 82); c.closePath(); }, "#2a5a3a");
  sh(() => c.ellipse(cx + 8, cy - 84, 62, 10, 0, 0, 7), "#111"); c.fillStyle = "#ffd23a"; c.beginPath(); c.arc(cx + 8, cy - 114, 11, 0, 7); c.fill();
  // magnifier sweeping
  const mx = cx + 150 + Math.sin(t * 1.7) * 40, my = cy + 10 + Math.cos(t * 2.3) * 18;
  c.lineWidth = 14; c.strokeStyle = "#6a3a1a"; c.beginPath(); c.moveTo(cx + 70, cy + 50); c.lineTo(mx - 30, my + 30); c.stroke();
  c.lineWidth = 8; c.strokeStyle = "#111"; c.fillStyle = "rgba(190,230,255,0.55)"; c.beginPath(); c.arc(mx, my, 40, 0, 7); c.fill(); c.stroke();
  // title bar
  c.fillStyle = "rgba(0,0,0,0.55)"; c.fillRect(0, H * 0.79, W, H * 0.21);
  c.textAlign = "center"; c.font = FONT(H * 0.1); c.lineWidth = 10; c.strokeStyle = "#111"; c.strokeText("KOMMISSAR BELLO", W / 2, H * 0.89); c.fillStyle = "#ffd23a"; c.fillText("KOMMISSAR BELLO", W / 2, H * 0.89);
  c.font = COND(H * 0.055); c.fillStyle = "#fff"; c.fillText(credits ? "Nächste Folge: Samstag 19:25" : "Folge 12: Die Spur im Schnee", W / 2, H * 0.965); c.textAlign = "left";
  c.fillStyle = "rgba(255,255,255,0.8)"; c.font = FONT(H * 0.05); c.fillText("TV1", W * 0.88, H * 0.08);
  crt(c, W, H);
}
/** PC monitor states */
export function drawMonitor(c: CanvasRenderingContext2D, W: number, H: number, st: { mode: "off" | "bios" | "splash" | "desk" | "dial" | "web" | "lost"; k: number; t: number }) {
  const { mode, k, t } = st; c.textAlign = "left"; c.textBaseline = "top";
  if (mode === "off") { const g = c.createRadialGradient(W * 0.35, H * 0.3, 10, W / 2, H / 2, W * 0.7); g.addColorStop(0, "#4a5450"); g.addColorStop(1, "#1a201e"); c.fillStyle = g; c.fillRect(0, 0, W, H); crt(c, W, H); return; }
  if (mode === "bios") {
    c.fillStyle = "#000"; c.fillRect(0, 0, W, H); c.font = MONO(H * 0.055); const lines = ["BIOS-Version 4.51  (C) 1995", "CPU: 486DX2 - 66 MHz", `Speichertest: ${String(Math.min(8192, Math.floor(k * 3 * 8192))).padStart(5, " ")} KB ${k > 0.33 ? "OK" : ""}`, "Diskettenlaufwerk A: 1,44 MB", "Festplatte C: 540 MB", "", "Starte System ..."];
    const n = Math.min(lines.length, 2 + Math.floor(k * 7)); for (let i = 0; i < n; i++) { c.fillStyle = i === 0 ? "#f2f2f2" : "#c8c8c8"; c.fillText(lines[i], W * 0.05, H * 0.06 + i * H * 0.085); }
    c.fillStyle = "#8adaff"; c.font = FONT(H * 0.07); c.fillText("★ ENERGIE-SPAR", W * 0.6, H * 0.84);
    if (Math.floor(t * 3) % 2) { c.fillStyle = "#c8c8c8"; c.fillRect(W * 0.05, H * 0.06 + n * H * 0.085, W * 0.03, H * 0.05); }
    crt(c, W, H); return;
  }
  if (mode === "splash") {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#3a7ad8"); g.addColorStop(1, "#9ac8f0"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(255,255,255,0.85)"; for (const [x, y, s] of [[0.2, 0.2, 1], [0.7, 0.15, 1.3], [0.85, 0.5, 0.9], [0.15, 0.65, 1.1]]) for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(W * x + i * 26 * s, H * y + (i % 2) * 8, 34 * s, 18 * s, 0, 0, 7); c.fill(); }
    c.textAlign = "center"; c.fillStyle = "#fff"; c.strokeStyle = "#1a3a7a"; c.lineWidth = 8; c.font = FONT(H * 0.14); c.strokeText("System 95", W / 2, H * 0.3); c.fillText("System 95", W / 2, H * 0.3);
    c.font = COND(H * 0.07); c.fillStyle = "#10204a"; c.fillText("wird gestartet … bitte warten", W / 2, H * 0.52);
    // hourglass
    const hx = W / 2, hy = H * 0.68; c.save(); c.translate(hx, hy); c.rotate(Math.floor(t * 1.5) % 2 ? Math.PI : 0); c.fillStyle = "#fff"; c.strokeStyle = "#111"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-18, -26); c.lineTo(18, -26); c.lineTo(0, 0); c.lineTo(18, 26); c.lineTo(-18, 26); c.lineTo(0, 0); c.closePath(); c.fill(); c.stroke(); c.restore();
    c.fillStyle = "#10204a"; c.fillRect(W * 0.15, H * 0.84, W * 0.7, H * 0.07); c.fillStyle = "#c8d8f0"; c.fillRect(W * 0.155, H * 0.85, W * 0.69, H * 0.05);
    const blocks = Math.floor(k * 22); c.fillStyle = "#1a3ad8"; for (let i = 0; i < blocks; i++) c.fillRect(W * 0.16 + i * W * 0.031, H * 0.855, W * 0.026, H * 0.04);
    c.textAlign = "left"; crt(c, W, H); return;
  }
  // desktop base
  c.fillStyle = "#1a8a8a"; c.fillRect(0, 0, W, H);
  const icon = (x: number, y: number, label: string, col: string) => { c.fillStyle = col; c.fillRect(x, y, W * 0.07, H * 0.08); c.strokeStyle = "#111"; c.lineWidth = 2; c.strokeRect(x, y, W * 0.07, H * 0.08); c.fillStyle = "#fff"; c.font = COND(H * 0.04); c.textAlign = "center"; c.fillText(label, x + W * 0.035, y + H * 0.09); c.textAlign = "left"; };
  icon(W * 0.03, H * 0.04, "Arbeitsplatz", "#d8d8c8"); icon(W * 0.03, H * 0.22, "Papierkorb", "#a8a8b0"); icon(W * 0.03, H * 0.4, "Internet", "#3a8ae8"); icon(W * 0.03, H * 0.58, "Spiele", "#e8b83a");
  c.fillStyle = "#c0c0c0"; c.fillRect(0, H * 0.93, W, H * 0.07); c.fillStyle = "#e0e0e0"; c.fillRect(W * 0.005, H * 0.94, W * 0.1, H * 0.05); c.fillStyle = "#111"; c.font = COND(H * 0.04); c.fillText("Start", W * 0.02, H * 0.945);
  const win = (x: number, y: number, w: number, h: number, title: string, active = true) => { c.fillStyle = "#c0c0c0"; c.fillRect(x, y, w, h); c.strokeStyle = "#fff"; c.lineWidth = 3; c.strokeRect(x, y, w, h); c.fillStyle = active ? "#10208a" : "#808080"; c.fillRect(x + 4, y + 4, w - 8, H * 0.06); c.fillStyle = "#fff"; c.font = COND(H * 0.042); c.fillText(title, x + 12, y + 8); c.fillStyle = "#c0c0c0"; c.fillRect(x + w - H * 0.065, y + 7, H * 0.05, H * 0.045); c.fillStyle = "#111"; c.fillText("x", x + w - H * 0.055, y + 6); };
  if (mode === "desk" || mode === "dial") {
    if (mode === "dial") { win(W * 0.22, H * 0.2, W * 0.62, H * 0.5, "DFÜ-Netzwerk");
      c.fillStyle = "#111"; c.font = COND(H * 0.05); c.fillText("Verbindung wird hergestellt …", W * 0.26, H * 0.32); c.fillText("Wähle: 0191 0815 4711", W * 0.26, H * 0.42); c.fillText("Modem: 28.800 bps", W * 0.26, H * 0.52);
      const dots = Math.floor(t * 3) % 4; c.fillStyle = "#10208a"; for (let i = 0; i < dots; i++) c.fillRect(W * 0.26 + i * 30, H * 0.61, 20, 20); }
    crt(c, W, H); return;
  }
  // browser
  win(W * 0.12, H * 0.02, W * 0.86, H * 0.9, "WebSurfer 2.0 – Meine Homepage", mode === "web");
  c.fillStyle = "#fff"; c.fillRect(W * 0.14, H * 0.1, W * 0.82, H * 0.05); c.fillStyle = "#111"; c.font = MONO(H * 0.032); c.fillText("http://www.meine-homepage97.de", W * 0.15, H * 0.108);
  const px = W * 0.14, py = H * 0.17, pw = W * 0.82, ph = H * 0.66;
  c.fillStyle = "#e8e0c8"; c.fillRect(px, py, pw, ph); // background tile
  c.fillStyle = "#d8d0b8"; for (let x = 0; x < pw; x += 24) for (let y = 0; y < ph; y += 24) if (((x + y) / 24) % 2 === 0) c.fillRect(px + x, py + y, 12, 12);
  const rows = Math.floor(k * 100); // 0..100 page rows loaded
  const clip = py + ph * Math.min(1, k * 1.02);
  c.save(); c.beginPath(); c.rect(px, py, pw, clip - py); c.clip();
  c.textAlign = "center"; c.font = FONT(H * 0.075); const tt = "Willkommen auf meiner Homepage!"; const cols = ["#e8302a", "#e8a02a", "#2a9a3a", "#2a6ae8", "#9a3ae8"];
  let x0 = px + pw / 2 - c.measureText(tt).width / 2; c.textAlign = "left"; for (let i = 0; i < tt.length; i++) { c.fillStyle = cols[i % 5]; c.fillText(tt[i], x0, py + H * 0.02); x0 += c.measureText(tt[i]).width; }
  // under construction stripes
  c.save(); c.beginPath(); c.rect(px + pw * 0.08, py + H * 0.13, pw * 0.84, H * 0.06); c.clip(); for (let i = -2; i < 30; i++) { c.fillStyle = i % 2 ? "#111" : "#ffd23a"; c.beginPath(); c.moveTo(px + pw * 0.08 + i * 30, py + H * 0.13); c.lineTo(px + pw * 0.08 + i * 30 + 30, py + H * 0.13); c.lineTo(px + pw * 0.08 + i * 30, py + H * 0.19); c.lineTo(px + pw * 0.08 + i * 30 - 30, py + H * 0.19); c.fill(); } c.restore();
  c.fillStyle = "#111"; c.textAlign = "center"; c.font = COND(H * 0.045); c.fillText("Achtung: Baustelle!", px + pw / 2, py + H * 0.205);
  // photo of a dog (loading in rows)
  c.fillStyle = "#8ac8e8"; c.fillRect(px + pw * 0.06, py + H * 0.27, pw * 0.4, H * 0.3); c.fillStyle = "#6aa84a"; c.fillRect(px + pw * 0.06, py + H * 0.47, pw * 0.4, H * 0.1);
  c.fillStyle = "#a8683a"; c.beginPath(); c.ellipse(px + pw * 0.26, py + H * 0.46, pw * 0.12, H * 0.05, 0, 0, 7); c.fill(); c.beginPath(); c.arc(px + pw * 0.36, py + H * 0.41, H * 0.045, 0, 7); c.fill(); c.fillStyle = "#e8302a"; c.fillRect(px + pw * 0.33, py + H * 0.36, pw * 0.06, H * 0.015);
  c.textAlign = "left"; c.fillStyle = "#1a1aa8"; c.font = COND(H * 0.045);
  ["» Mein Hund", "» Meine Lieblingslieder", "» Gästebuch", "» Coole Links"].forEach((s, i) => { c.fillText(s, px + pw * 0.52, py + H * 0.29 + i * H * 0.07); c.fillRect(px + pw * 0.52, py + H * 0.33 + i * H * 0.07, c.measureText(s).width, 2); });
  c.fillStyle = "#111"; c.fillRect(px + pw * 0.3, py + H * 0.6, pw * 0.4, H * 0.05); c.fillStyle = "#3af03a"; c.font = MONO(H * 0.035); c.textAlign = "center"; c.fillText("Besucher: 000042", px + pw / 2, py + H * 0.61);
  c.restore();
  // half-loaded row noise at the loading edge
  if (k < 1) { c.fillStyle = "#b8b0a0"; c.fillRect(px, clip, pw, H * 0.012); }
  // status bar
  c.textAlign = "left"; c.fillStyle = "#c0c0c0"; c.fillRect(W * 0.12, H * 0.84, W * 0.86, H * 0.07); c.fillStyle = "#111"; c.font = COND(H * 0.042);
  const sec = Math.floor(185 + t * 9); const mm = Math.floor(sec / 60), ss = sec % 60; const fee = (0.12 * Math.ceil(sec / 90)).toFixed(2).replace(".", ",");
  c.fillText(mode === "lost" ? "Offline" : `Lade … ${Math.min(100, rows)} %`, W * 0.14, H * 0.855);
  c.fillStyle = "#a01010"; c.fillText(`Online ${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}  ·  ${fee} DM`, W * 0.56, H * 0.855);
  if (mode === "lost") { c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(0, 0, W, H);
    const dw = W * 0.7, dh = H * 0.42, dx = W * 0.15, dy = H * 0.28; win(dx, dy, dw, dh, "DFÜ-Netzwerk");
    c.fillStyle = "#d82a1a"; c.beginPath(); c.arc(dx + dw * 0.13, dy + dh * 0.45, dh * 0.15, 0, 7); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 8; c.beginPath(); c.moveTo(dx + dw * 0.13 - 14, dy + dh * 0.45 - 14); c.lineTo(dx + dw * 0.13 + 14, dy + dh * 0.45 + 14); c.moveTo(dx + dw * 0.13 + 14, dy + dh * 0.45 - 14); c.lineTo(dx + dw * 0.13 - 14, dy + dh * 0.45 + 14); c.stroke();
    c.fillStyle = "#111"; c.font = FONT(H * 0.06); c.fillText("VERBINDUNG", dx + dw * 0.26, dy + dh * 0.26); c.fillText("GETRENNT", dx + dw * 0.26, dy + dh * 0.43);
    c.font = COND(H * 0.038); c.fillText("Die Telefonleitung wird benutzt.", dx + dw * 0.26, dy + dh * 0.63);
    c.fillStyle = "#e0e0e0"; c.fillRect(dx + dw * 0.4, dy + dh * 0.76, dw * 0.2, dh * 0.15); c.strokeStyle = "#111"; c.lineWidth = 2; c.strokeRect(dx + dw * 0.4, dy + dh * 0.76, dw * 0.2, dh * 0.15); c.fillStyle = "#111"; c.textAlign = "center"; c.fillText("OK", dx + dw * 0.5, dy + dh * 0.79); c.textAlign = "left"; }
  crt(c, W, H);
}
/** VCR front: slot flap, buttons, VFD display ("--:--" | "REC" + counter) */
export function drawVCR(c: CanvasRenderingContext2D, W: number, H: number, st: { rec: boolean; t: number; slot: number }) {
  c.fillStyle = "#2a2a30"; c.fillRect(0, 0, W, H); c.fillStyle = "#3a3a42"; c.fillRect(8, 8, W - 16, H - 16);
  c.fillStyle = "#111"; c.fillRect(W * 0.06, H * 0.28, W * 0.42, H * 0.34); c.fillStyle = "#4a4a52"; c.fillRect(W * 0.07, H * 0.3 + H * 0.3 * st.slot, W * 0.4, H * 0.3 * (1 - st.slot));
  c.fillStyle = "#c8c8d0"; c.font = COND(H * 0.15); c.textBaseline = "middle"; c.fillText("VIDEO  HQ  6-KOPF", W * 0.07, H * 0.16);
  c.fillStyle = "#0a1a18"; c.fillRect(W * 0.56, H * 0.22, W * 0.3, H * 0.44);
  c.font = MONO(H * 0.24);
  if (st.rec) { const on = Math.floor(st.t * 2) % 2 === 0; c.fillStyle = "#ff3a2a"; if (on) { c.beginPath(); c.arc(W * 0.6, H * 0.44, H * 0.07, 0, 7); c.fill(); } c.fillText("REC", W * 0.63, H * 0.44); c.fillStyle = "#4af0d8"; c.font = MONO(H * 0.16); const s = Math.floor(st.t); c.fillText(`0:00:${String(s % 60).padStart(2, "0")}`, W * 0.735, H * 0.45); }
  else { c.fillStyle = "#4af0d8"; c.fillText("--:--", W * 0.63, H * 0.44); }
  for (let i = 0; i < 5; i++) { c.fillStyle = i === 4 ? "#d82a1a" : "#8a8a92"; c.fillRect(W * 0.56 + i * W * 0.065, H * 0.74, W * 0.05, H * 0.14); }
  c.fillStyle = "#c8c8d0"; c.font = COND(H * 0.1); c.fillText("REC", W * 0.56 + 4 * W * 0.065 - 2, H * 0.94);
}
/** PC tower front: drive bays, floppy slot, MHz display, power button + LEDs */
export function drawTower(c: CanvasRenderingContext2D, W: number, H: number, st: { on: boolean; press: number; hdd: boolean }) {
  c.fillStyle = "#ddd2b4"; c.fillRect(0, 0, W, H); c.textBaseline = "middle";
  for (let i = 0; i < 2; i++) { c.fillStyle = "#cfc4a6"; c.fillRect(W * 0.08, H * (0.06 + i * 0.1), W * 0.84, H * 0.085); c.fillStyle = "#bdb294"; c.fillRect(W * 0.12, H * (0.09 + i * 0.1), W * 0.76, H * 0.012); }
  c.fillStyle = "#cfc4a6"; c.fillRect(W * 0.2, H * 0.29, W * 0.6, H * 0.07); c.fillStyle = "#2a2a2e"; c.fillRect(W * 0.26, H * 0.315, W * 0.48, H * 0.014); c.fillStyle = "#8a8070"; c.fillRect(W * 0.66, H * 0.34, W * 0.08, H * 0.012);
  c.fillStyle = "#1a0a0a"; c.fillRect(W * 0.3, H * 0.42, W * 0.4, H * 0.08); c.fillStyle = st.on ? "#ff3a2a" : "#3a1a1a"; c.font = MONO(H * 0.065); c.textAlign = "center"; c.fillText("66", W * 0.5, H * 0.462);
  c.fillStyle = "#6a604e"; c.font = COND(H * 0.032); c.fillText("TURBO", W * 0.5, H * 0.535);
  c.fillStyle = "#2a2a2e"; c.fillText("486 DX2", W * 0.5, H * 0.94);
  // vents
  for (let i = 0; i < 6; i++) { c.fillStyle = "#bdb294"; c.fillRect(W * 0.15, H * (0.8 + i * 0.018), W * 0.7, H * 0.008); }
  // power button (big, square) + LEDs
  const pr = st.press; c.fillStyle = "#a89c7e"; c.fillRect(W * 0.3, H * 0.6, W * 0.4, H * 0.12);
  c.fillStyle = pr > 0.5 ? "#c8bc9e" : "#eae0c6"; c.fillRect(W * 0.32 + pr * 4, H * 0.605 + pr * 4, W * 0.36 - pr * 8, H * 0.11 - pr * 8);
  c.fillStyle = "#4a4030"; c.font = FONT(H * 0.045); c.fillText("⏻", W * 0.5, H * 0.66);
  c.fillStyle = st.on ? "#3aff4a" : "#1a3a1a"; c.beginPath(); c.arc(W * 0.35, H * 0.76, W * 0.04, 0, 7); c.fill();
  c.fillStyle = st.hdd ? "#ffb02a" : "#3a2a10"; c.beginPath(); c.arc(W * 0.65, H * 0.76, W * 0.04, 0, 7); c.fill();
  c.textAlign = "left";
}
/** external modem front: label + 8 LEDs */
export function drawModem(c: CanvasRenderingContext2D, W: number, H: number, st: { on: boolean; t: number; data: boolean }) {
  c.fillStyle = "#30303a"; c.fillRect(0, 0, W, H); c.fillStyle = "#c8c8d0"; c.font = COND(H * 0.28); c.textBaseline = "middle"; c.fillText("FAXMODEM 28.8", W * 0.04, H * 0.3);
  const labels = ["HS", "AA", "CD", "OH", "RD", "SD", "TR", "MR"];
  labels.forEach((l, i) => { const x = W * 0.08 + i * W * 0.115, on = st.on && (i === 3 ? true : i === 7 || i === 6 ? true : i === 2 ? st.data : i === 4 ? st.data && Math.sin(st.t * 37 + i) > 0 : i === 5 ? Math.sin(st.t * 29) > -0.2 : i === 0);
    c.fillStyle = on ? (i === 4 || i === 5 ? "#ffd23a" : "#ff3a2a") : "#4a2a2a"; c.beginPath(); c.arc(x, H * 0.62, H * 0.08, 0, 7); c.fill();
    if (on) { c.fillStyle = "rgba(255,120,80,0.35)"; c.beginPath(); c.arc(x, H * 0.62, H * 0.14, 0, 7); c.fill(); }
    c.fillStyle = "#a8a8b0"; c.font = COND(H * 0.15); c.fillText(l, x - W * 0.02, H * 0.86); });
}

// ================================================================== sprites (opaque alpha-cut)
const sprCache = new Map<string, THREE.MeshStandardMaterial>();
export function sprite(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, glowK = 0.08) {
  let m = sprCache.get(key);
  if (!m) { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!, w, h);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    m = new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: new THREE.Color("#ffffff"), emissiveIntensity: glowK, roughness: 1, metalness: 0, alphaTest: 0.5, side: THREE.DoubleSide });
    sprCache.set(key, m); }
  return m;
}
const ink = (c: CanvasRenderingContext2D, lw: number) => { c.lineWidth = lw; c.strokeStyle = "#000"; c.lineJoin = "round"; c.lineCap = "round"; };
export const pagerMat = (lines: [string, string], lit: boolean) => sprite(`h2pager|${lines.join("/")}|${lit}`, 1024, 640, (c, W, H) => {
  ink(c, 22); c.fillStyle = "#2e3038"; c.beginPath(); c.roundRect(16, 16, W - 32, H - 32, 70); c.fill(); c.stroke();
  c.fillStyle = "#454852"; c.beginPath(); c.roundRect(40, 40, W - 80, 60, 30); c.fill();
  const lx = 70, ly = 120, lw = W - 140, lh = 330;
  c.fillStyle = "#15161a"; c.beginPath(); c.roundRect(lx - 14, ly - 14, lw + 28, lh + 28, 24); c.fill();
  c.fillStyle = lit ? "#b8e070" : "#94a87a"; c.beginPath(); c.roundRect(lx, ly, lw, lh, 14); c.fill();
  c.fillStyle = "rgba(0,0,0,0.08)"; for (let y = ly; y < ly + lh; y += 8) c.fillRect(lx, y, lw, 3);
  c.fillStyle = "#16220e"; c.textAlign = "center"; c.textBaseline = "middle";
  const fit = (s: string, size: number) => { let k = size; c.font = MONO(k); while (c.measureText(s).width > lw - 40 && k > 20) { k -= 2; c.font = MONO(k); } };
  fit(lines[0], 110); c.fillText(lines[0], W / 2, ly + 95); fit(lines[1], 90); c.fillText(lines[1], W / 2, ly + 240);
  c.fillRect(lx + 20, ly + 14, 40, 18); c.fillRect(lx + lw - 70, ly + 14, 50, 18);
  for (const [x, col] of [[250, "#8a8c96"], [512, "#e8463a"], [774, "#8a8c96"]] as const) { c.fillStyle = col; ink(c, 12); c.beginPath(); c.roundRect(x - 90, 500, 180, 70, 35); c.fill(); c.stroke(); }
}, lit ? 0.35 : 0.1);
export const remoteMat = () => sprite("h2-remote", 256, 640, (c, W, H) => {
  ink(c, 14); c.fillStyle = "#2a2a32"; c.beginPath(); c.roundRect(20, 10, W - 40, H - 20, 40); c.fill(); c.stroke();
  c.fillStyle = "#e83a2a"; c.beginPath(); c.arc(W / 2, 70, 26, 0, 7); c.fill();
  for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { c.fillStyle = "#9a9aa4"; c.beginPath(); c.roundRect(50 + k * 56, 140 + r * 62, 42, 42, 10); c.fill(); c.fillStyle = "#1a1a22"; c.font = FONT(26); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(r * 3 + k + 1).slice(-1), 71 + k * 56, 162 + r * 62); }
  c.fillStyle = "#3a8ae8"; c.beginPath(); c.roundRect(60, 420, 136, 50, 12); c.fill(); c.fillStyle = "#3ac85a"; c.beginPath(); c.roundRect(60, 490, 136, 50, 12); c.fill();
});
/** open TV guide spread (hand-held), readable listing */
export const magazineMat = (page: number) => sprite(`h2-mag|${page}`, 1024, 700, (c, W, H) => {
  ink(c, 16); c.fillStyle = "#f6f2e6"; c.beginPath(); c.roundRect(10, 10, W - 20, H - 20, 14); c.fill(); c.stroke();
  c.strokeStyle = "#c8c0a8"; c.lineWidth = 6; c.beginPath(); c.moveTo(W / 2, 14); c.lineTo(W / 2, H - 14); c.stroke();
  const days = ["SAMSTAG 15.11.", "SONNTAG 16.11.", "MONTAG 17.11."]; const col = ["#e8302a", "#2a6ae8", "#2a9a3a"][page % 3];
  for (const side of [0, 1]) { const x0 = 30 + side * (W / 2);
    c.fillStyle = col; c.fillRect(x0, 30, W / 2 - 60, 70); c.fillStyle = "#fff"; c.font = FONT(40); c.textBaseline = "middle"; c.fillText(side === 0 ? days[page % 3] : "TV1  ·  ABEND", x0 + 14, 66);
    const prog = side === 0 ? [["19:25", "Kommissar Bello"], ["20:15", "Der große Spielfilm"], ["22:00", "Nachrichten"], ["22:30", "Talk um halb elf"]] : [["18:00", "Hitparade"], ["19:25", "Bello – Folge 13"], ["20:15", "Quiz-Show"], ["23:00", "Spätfilm"]];
    prog.forEach(([tm, ti], i) => { const y = 150 + i * 128; c.fillStyle = "#1a1a22"; c.font = MONO(40); c.fillText(tm, x0 + 8, y); c.font = FONT(34, 800); c.fillText(ti, x0 + 136, y);
      c.fillStyle = "#8a8070"; c.font = COND(24); c.fillText("Serie · Krimi · 45 Min.", x0 + 136, y + 42);
      if (ti.includes("Bello")) { c.strokeStyle = "#e8302a"; c.lineWidth = 7; c.beginPath(); c.ellipse(x0 + 230, y + 8, 220, 46, -0.02, 0, 7); c.stroke(); } }); }
});
/** a single page turning (front side) */
export const pageMat = () => sprite("h2-page", 512, 700, (c, W, H) => { ink(c, 14); c.fillStyle = "#efe8d6"; c.fillRect(8, 8, W - 16, H - 16); c.strokeRect(8, 8, W - 16, H - 16);
  c.fillStyle = "#c8bfa8"; for (let i = 0; i < 9; i++) c.fillRect(40, 60 + i * 66, W - 80 - (i % 3) * 60, 18); });
export const policeCapMat = () => sprite("h2-pcap", 512, 400, (c, W, H) => {
  ink(c, 22); c.fillStyle = "#2a5a3a"; c.beginPath(); c.moveTo(60, 230); c.quadraticCurveTo(250, 20, 460, 200); c.lineTo(450, 260); c.lineTo(70, 280); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#1a1a22"; c.beginPath(); c.ellipse(250, 280, 220, 40, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = "#e8e0c8"; c.fillRect(110, 230, 290, 26); c.strokeRect(110, 230, 290, 26);
  c.fillStyle = "#ffd23a"; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 22 : 50; c.lineTo(250 + Math.cos(a) * r, 150 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke();
}, 0.15);
export const buzzMat = () => sprite("h2-buzz", 256, 256, (c) => {
  for (const pass of [0, 1]) for (const r of [70, 110]) for (const a0 of [0, Math.PI]) { c.beginPath(); c.arc(128, 128, r, a0 - 0.6, a0 + 0.6); if (pass === 0) ink(c, 22); else { c.lineWidth = 10; c.strokeStyle = "#ffe23a"; } c.stroke(); }
}, 0.4);
export const noteMat = (k: number) => sprite(`h2-note${k}`, 160, 200, (c) => {
  c.font = "bold 170px 'DejaVu Sans'"; c.textAlign = "center"; c.textBaseline = "middle"; ink(c, 16); const s = k % 2 ? "♪" : "♫";
  c.strokeText(s, 80, 105); c.fillStyle = k % 3 === 0 ? "#ffd23a" : k % 3 === 1 ? "#f2f2f2" : "#8ae0ff"; c.fillText(s, 80, 105);
}, 0.25);
/** electric zap bolt */
export const zapMat = (k: number) => sprite(`h2-zap${k}`, 256, 256, (c) => {
  const r = rng(k + 3); const pts: [number, number][] = []; for (let i = 0; i < 7; i++) pts.push([30 + i * 32, 128 + (r() - 0.5) * 150]);
  for (const pass of [0, 1]) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (pass === 0) ink(c, 30); else { c.lineWidth = 13; c.strokeStyle = "#fff36a"; } c.stroke(); }
}, 0.6);
/** hair standing on end (black spikes ring) — peeks out around the head */
export const hairMat = () => sprite("h2-hair", 512, 512, (c, W) => {
  c.translate(W / 2, W / 2 + 40); c.fillStyle = "#2e2018"; ink(c, 14);
  c.beginPath(); for (let i = 0; i <= 18; i++) { const a = Math.PI + (i / 18) * Math.PI, r = i % 2 ? 150 : 235; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke();
});
export const zzzMat = () => sprite("h2-zzz", 256, 256, (c) => { c.textAlign = "center"; c.textBaseline = "middle"; ink(c, 14); for (const [x, y, s] of [[70, 190, 80], [140, 120, 100], [200, 50, 70]] as const) { c.font = `900 ${s}px Arial Black, Arial`; c.strokeText("Z", x, y); c.fillStyle = "#cfe8ff"; c.fillText("Z", x, y); } }, 0.3);
/** speech/thought bubble with text (+ optional icon) */
export const bubbleMat = (text: string, icon: "" | "play" | "mic" | "pot" | "phone" = "", tail: 1 | -1 = -1) => sprite(`h2-bub|${text}|${icon}|${tail}`, 640, 400, (c, W, H) => {
  ink(c, 16); c.fillStyle = "#fffdf4"; c.beginPath(); c.roundRect(20, 20, W - 40, H - 110, 80); c.fill(); c.stroke();
  const tx = tail < 0 ? 140 : W - 140; c.beginPath(); c.moveTo(tx - 40, H - 94); c.lineTo(tx + tail * 10 - 50 * tail, H - 18); c.lineTo(tx + 40, H - 94); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#fffdf4"; c.fillRect(tx - 32, H - 104, 64, 20);
  let x = W / 2; if (icon) { x = W / 2 + 70; const ix = 150, iy = (H - 90) / 2;
    if (icon === "play") { c.fillStyle = "#e8302a"; c.beginPath(); c.roundRect(ix - 70, iy - 50, 140, 100, 22); c.fill(); c.stroke(); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(ix - 18, iy - 28); c.lineTo(ix + 30, iy); c.lineTo(ix - 18, iy + 28); c.closePath(); c.fill(); }
    if (icon === "mic") { c.fillStyle = "#3a8ae8"; c.beginPath(); c.roundRect(ix - 28, iy - 70, 56, 96, 28); c.fill(); c.stroke(); c.beginPath(); c.arc(ix, iy + 4, 50, 0.1, Math.PI - 0.1); c.stroke(); c.beginPath(); c.moveTo(ix, iy + 54); c.lineTo(ix, iy + 80); c.stroke(); }
    if (icon === "phone") { c.fillStyle = "#e8dcc0"; c.beginPath(); c.ellipse(ix, iy, 70, 34, -0.5, 0, 7); c.fill(); c.stroke(); } }
  c.fillStyle = "#1a1a22"; c.textAlign = "center"; c.textBaseline = "middle"; let s = 120; c.font = FONT(s); while (c.measureText(text).width > (icon ? W - 300 : W - 120) && s > 30) { s -= 4; c.font = FONT(s); } c.fillText(text, x, (H - 90) / 2 + 4);
}, 0.25);
/** modem song: squiggly sound waves + onomatopoeia */
export const modemSongMat = (k: number) => sprite(`h2-song${k}`, 1024, 320, (c, W, H) => {
  const words = ["PIIIEP", "KRRRZZ", "DÜDELDÜ", "SCHHHH"]; c.textAlign = "center"; c.textBaseline = "middle";
  for (const pass of [0, 1]) { c.beginPath(); for (let x = 20; x < W - 20; x += 6) { const y = H * 0.75 + Math.sin(x * 0.06 + k) * 26 * Math.sin(x * 0.011 + k * 2); x === 20 ? c.moveTo(x, y) : c.lineTo(x, y); } if (pass === 0) ink(c, 22); else { c.lineWidth = 9; c.strokeStyle = "#8ae0ff"; } c.stroke(); }
  const s = words[k % 4]; c.font = "900 150px Arial Black, Arial"; ink(c, 22); c.strokeText(s, W / 2, H * 0.36); c.fillStyle = ["#ffd23a", "#ff7a5a", "#8ae0ff", "#b8f07a"][k % 4]; c.fillText(s, W / 2, H * 0.36);
}, 0.3);
/** fee counter sign (Gebührenzähler) */
export const feeMat = (dm: string) => sprite(`h2-fee|${dm}`, 640, 300, (c, W, H) => {
  ink(c, 18); c.fillStyle = "#2a2a32"; c.beginPath(); c.roundRect(14, 14, W - 28, H - 28, 30); c.fill(); c.stroke();
  c.fillStyle = "#d8d0b8"; c.font = COND(48); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("GEBÜHREN", W / 2, 70);
  c.fillStyle = "#0a1a10"; c.fillRect(60, 110, W - 120, 140); c.fillStyle = "#ff5a3a"; c.font = MONO(110); c.fillText(dm + " DM", W / 2, 186);
}, 0.4);
export const coinMat = () => sprite("h2-coin", 256, 256, (c) => { ink(c, 14); c.fillStyle = "#e8c050"; c.beginPath(); c.arc(128, 128, 104, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#b08a2a"; c.font = FONT(110); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("1", 128, 136); }, 0.25);
export const receiverMat = () => sprite("h2-receiver", 512, 200, (c, W, H) => { ink(c, 16); c.fillStyle = "#e8dcc0"; c.beginPath(); c.moveTo(40, 120); c.quadraticCurveTo(W / 2, 40, W - 40, 120); c.lineTo(W - 30, 170); c.lineTo(W - 130, 170); c.quadraticCurveTo(W / 2, 110, 130, 170); c.lineTo(30, 170); c.closePath(); c.fill(); c.stroke(); });
export const cassetteMat = () => sprite("h2-vhs", 512, 300, (c, W, H) => {
  ink(c, 18); c.fillStyle = "#1e1e24"; c.beginPath(); c.roundRect(12, 12, W - 24, H - 24, 16); c.fill(); c.stroke();
  c.fillStyle = "#f2ead8"; c.fillRect(60, 40, W - 120, 90); c.fillStyle = "#1a2a7a"; c.font = "italic bold 52px 'DejaVu Sans'"; c.textAlign = "center"; c.fillText("Bello 13", W / 2, 105);
  c.fillStyle = "#3a3a44"; c.fillRect(90, 160, W - 180, 90); c.fillStyle = "#6a4a2a"; c.beginPath(); c.arc(170, 205, 34, 0, 7); c.arc(W - 170, 205, 34, 0, 7); c.fill();
});
export const starMat = () => sprite("h2-star", 128, 128, (c) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 24 : 58; c.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r); } c.closePath(); c.fillStyle = "#ffe23a"; c.fill(); ink(c, 9); c.stroke(); }, 0.4);
export const chipsMat = () => sprite("h2-chips", 384, 256, (c, W, H) => { ink(c, 14); c.fillStyle = "#3a8ae8"; c.beginPath(); c.moveTo(30, 90); c.lineTo(W - 30, 90); c.lineTo(W - 70, H - 20); c.lineTo(70, H - 20); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#ffd23a"; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(70 + i * 30, 90 - (i % 3) * 14, 26, 16, i, 0, 7); c.fill(); c.stroke(); } });
export const SERIF_ = SERIF; // (keep import used)
