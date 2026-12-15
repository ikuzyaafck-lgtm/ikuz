// 1997 long — agent "home": the HALL (Flur) of the 90s flat + hall props (VCR with blinking 00:00, grey rotary wall
// phone with a long COILED cord, coat rack, mirror, shoe pile, runner rug, Kommode) + the kitchen fridge note.
// Builders follow the s90 apartment kit pattern (piece(b, at, rot, opts), merged via <Built/>).
import * as THREE from "three";
import React, { useEffect, useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { GeoBuilder, board, rng } from "../kit/build";
import { paint } from "../materials";
import { HM, RoomSpec, V3, panel } from "../s90/home_kit";
import * as F from "../s90/home_furniture";

const rbox = (w: number, h: number, d: number, r = 0.06, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
const FONT = (s: number, w = 900) => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
const HAND = (s: number) => `italic bold ${s}px "DejaVu Serif", serif`;

// ================================================================== HALL spec (back wall z = -2.1, x -3.6..3.6)
export const HALL: RoomSpec = {
  w: 7.2, d: 4.2, h: 3.6, floor: "parquet", floorColor: "#a87648", wall: "#efe2c8",
  walls: {
    back: [{ kind: "door", at: -2.65, w: 1.25, open: 0, leaf: "oak" }],
    left: [{ kind: "door", at: -0.5, w: 1.2, open: 0.55, leaf: "white" }],   // to Bruno's room (world z ≈ 0.5)
    right: [{ kind: "door", at: -0.2, w: 1.2, open: 0.42, leaf: "white" }],  // living room, ajar (world z ≈ -0.2)
  },
};
export const VCR_AT: V3 = [0.3, 1.0, -1.78];     // VCR body centre-bottom on the Kommode
export const LCD_AT: V3 = [0.445, 1.121, -1.476];   // LCD centre (front face)
export const PHONE_AT: V3 = [2.45, 1.55, -2.04]; // rotary wall phone, dial centre
export const PHONE_CORD0: V3 = [2.3, 1.3, -1.98]; // where the coiled cord leaves the phone body

// ------------------------------------------------------------------ textures
const runnerMat = () => board("hall-runner", 256, 1024, (c, W, H) => {
  c.fillStyle = "#8a2a2a"; c.fillRect(0, 0, W, H); c.fillStyle = "#e8d6a8"; c.fillRect(10, 10, W - 20, H - 20); c.fillStyle = "#9a3028"; c.fillRect(22, 22, W - 44, H - 44);
  c.fillStyle = "#1e3a5a"; c.fillRect(40, 40, W - 80, H - 80); c.fillStyle = "#b8402e"; c.fillRect(52, 52, W - 104, H - 104);
  for (let y = 120; y < H - 100; y += 160) { c.fillStyle = "#e8c070"; c.beginPath(); c.moveTo(W / 2, y - 60); c.lineTo(W / 2 + 60, y); c.lineTo(W / 2, y + 60); c.lineTo(W / 2 - 60, y); c.closePath(); c.fill();
    c.fillStyle = "#1e3a5a"; c.beginPath(); c.moveTo(W / 2, y - 34); c.lineTo(W / 2 + 34, y); c.lineTo(W / 2, y + 34); c.lineTo(W / 2 - 34, y); c.closePath(); c.fill(); c.fillStyle = "#f2e2b8"; c.beginPath(); c.arc(W / 2, y, 10, 0, 7); c.fill(); }
  c.fillStyle = "#e8d6a8"; for (let y = 0; y < H; y += 12) { c.fillRect(0, y, 4, 6); c.fillRect(W - 4, y, 4, 6); }
});
const vcrFront = () => board("hall-vcr", 768, 180, (c, W, H) => {
  c.fillStyle = "#2a2b30"; c.fillRect(0, 0, W, H); c.fillStyle = "#3a3b42"; c.fillRect(0, 0, W, 10);
  c.fillStyle = "#121216"; c.beginPath(); c.roundRect(40, 40, 300, 56, 8); c.fill(); c.fillStyle = "#2a2a2e"; c.fillRect(56, 60, 268, 14); // tape flap
  c.fillStyle = "#c8c8d0"; c.font = FONT(20, 700); c.fillText("VIDEO · HQ · 4 KÖPFE", 44, 130);
  c.fillStyle = "#0c0e0c"; c.beginPath(); c.roundRect(390, 34, 220, 92, 10); c.fill(); // LCD window (digits = separate blinking panel)
  for (let i = 0; i < 6; i++) { c.fillStyle = i === 3 ? "#d83a2a" : "#8a8c94"; c.beginPath(); c.roundRect(390 + i * 37, 140, 30, 20, 5); c.fill(); }
  c.fillStyle = "#8a8c94"; c.font = FONT(13, 700); ["◀◀", "▶", "▶▶", "●", "■", "⏏"].forEach((s, i) => c.fillText(s, 396 + i * 37, 176));
  c.fillStyle = "#b8bac2"; c.beginPath(); c.arc(680, 80, 26, 0, 7); c.fill(); c.fillStyle = "#2a2b30"; c.beginPath(); c.arc(680, 80, 16, 0, 7); c.fill();
});
/** VFD digits "00:00" (lit) or a dark LCD — the scene swaps them at 1 Hz */
export const vcrDigits = (on: boolean) => board(`hall-vcr-digits|${on}`, 512, 216, (c, W, H) => {
  c.fillStyle = "#06120e"; c.fillRect(0, 0, W, H);
  c.font = `bold 170px "DejaVu Sans Mono", monospace`; c.textAlign = "center"; c.textBaseline = "middle";
  if (on) { c.fillStyle = "#3affd0"; c.fillText("00:00", W / 2, H / 2 + 8); c.fillStyle = "#1a8a70"; c.font = FONT(26); c.fillText("PM", W - 40, 28); }
  else { c.fillStyle = "#0e2a22"; c.fillText("88:88", W / 2, H / 2 + 8); }
}, on ? 1.4 : 0.05);
const dialMat = () => board("hall-dial", 256, 256, (c, W) => {
  c.fillStyle = "#e8e4d8"; c.beginPath(); c.arc(W / 2, W / 2, 124, 0, 7); c.fill();
  c.fillStyle = "#1a1a1e"; c.font = FONT(20); c.textAlign = "center"; c.textBaseline = "middle";
  for (let i = 0; i < 10; i++) { const a = -Math.PI * 0.35 - i * (Math.PI * 1.55 / 9); c.fillText(String((i + 1) % 10), W / 2 + Math.cos(a) * 62, W / 2 + Math.sin(a) * 62); }
  c.fillStyle = "#d8402e"; c.beginPath(); c.arc(W / 2, W / 2, 30, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = FONT(14); c.fillText("110", W / 2, W / 2);
});
/** finger-hole ring (rotates while dialling) */
export const dialRing = () => board("hall-dialring", 256, 256, (c, W) => {
  c.fillStyle = "#7c7e78"; c.beginPath(); c.arc(W / 2, W / 2, 126, 0, 7); c.fill(); c.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 10; i++) { const a = -Math.PI * 0.35 - i * (Math.PI * 1.55 / 9); c.beginPath(); c.arc(W / 2 + Math.cos(a) * 92, W / 2 + Math.sin(a) * 92, 24, 0, 7); c.fill(); }
  c.beginPath(); c.arc(W / 2, W / 2, 44, 0, 7); c.fill(); c.globalCompositeOperation = "source-over";
});
const notepadMat = () => board("hall-notepad", 300, 400, (c, W, H) => {
  c.fillStyle = "#fffbe6"; c.fillRect(0, 0, W, H); c.fillStyle = "#e84a3a"; c.fillRect(0, 0, W, 30);
  c.strokeStyle = "rgba(60,90,180,0.35)"; c.lineWidth = 2; for (let y = 80; y < H; y += 54) { c.beginPath(); c.moveTo(10, y); c.lineTo(W - 10, y); c.stroke(); }
  c.fillStyle = "#1a2a7a"; c.font = HAND(30); c.fillText("Oma 47 11 08", 16, 72); c.fillText("Jens 3 18 25", 16, 126); c.fillText("Pizza 5 55 01", 16, 180);
  c.font = HAND(24); c.fillText("Zahnarzt Di!", 16, 236);
});
const phonebookMat = () => board("hall-pbook", 360, 480, (c, W, H) => {
  c.fillStyle = "#f2c81e"; c.fillRect(0, 0, W, H); c.fillStyle = "#1a1a22"; c.font = FONT(48); c.textAlign = "center"; c.fillText("Telefon-", W / 2, 120); c.fillText("buch", W / 2, 176);
  c.font = FONT(30, 700); c.fillText("1997 / 98", W / 2, 260); c.fillStyle = "#1a1a22"; c.fillRect(30, 300, W - 60, 6);
});
const mirrorMat = () => board("hall-mirror", 256, 320, (c, W, H) => {
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#c8dce6"); g.addColorStop(0.5, "#e6f0f2"); g.addColorStop(1, "#a8c0cc"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(255,255,255,0.7)"; c.save(); c.translate(W * 0.3, H * 0.3); c.rotate(-0.7); c.fillRect(-90, -10, 180, 14); c.fillRect(-60, 18, 120, 8); c.restore();
  c.fillStyle = "rgba(120,90,70,0.25)"; c.fillRect(0, H * 0.72, W, H * 0.28);
});
const pictureMat = () => board("hall-picture", 400, 300, (c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#8ac0e8"); g.addColorStop(0.55, "#e8f0e0"); g.addColorStop(0.56, "#6a9a4a"); g.addColorStop(1, "#3a6a3a"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = "#e8eef2"; c.beginPath(); c.moveTo(60, 170); c.lineTo(170, 50); c.lineTo(260, 170); c.fill(); c.fillStyle = "#8a9aaa"; c.beginPath(); c.moveTo(150, 170); c.lineTo(260, 70); c.lineTo(360, 170); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.moveTo(240, 88); c.lineTo(260, 70); c.lineTo(282, 90); c.fill();
  c.fillStyle = "#c8a040"; c.fillRect(280, 190, 40, 30); c.fillStyle = "#b83a2a"; c.beginPath(); c.moveTo(274, 192); c.lineTo(300, 172); c.lineTo(326, 192); c.fill();
});
const keyboardMat = () => board("hall-keys", 300, 200, (c, W, H) => {
  c.fillStyle = "#8a5a32"; c.fillRect(0, 0, W, H); c.fillStyle = "#f2e6c8"; c.font = HAND(34); c.textAlign = "center"; c.fillText("Schlüssel", W / 2, 50);
  c.fillStyle = "#c8a040"; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(50 + i * 66, 90, 8, 0, 7); c.fill(); }
});

// ================================================================== builders
function coatRack(b: GeoBuilder, at: V3) {
  b.push(at); const wd = HM.oak();
  b.box(wd, [0, 2.35, 0.03], [1.4, 0.16, 0.05]).box(wd, [0, 2.82, 0.16], [1.5, 0.05, 0.32]);
  for (let i = 0; i < 5; i++) b.cyl(HM.chrome(), [-0.56 + i * 0.28, 2.35, 0.1], 0.02, 0.12, 0.02, 8, [Math.PI / 2, 0, 0]);
  const jackets: [number, string, number][] = [[-0.5, "#2a4a6a", 1.25], [-0.18, "#a8482a", 1.05], [0.15, "#d8c088", 1.2], [0.46, "#4a6a3a", 0.95]];
  for (const [x, col, len] of jackets) { const m = paint(col, { pattern: "fabric", rough: 0.95 }); b.geo(m, rbox(0.34, len, 0.2, 0.08), [x, 2.32 - len / 2, 0.17], [0.06, 0, (x * 7) % 0.1 - 0.05]); b.geo(m, rbox(0.16, 0.12, 0.16, 0.05), [x, 2.34, 0.16]); }
  b.geo(paint("#e8b83a", { pattern: "fabric" }), new THREE.SphereGeometry(0.17, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), [0.35, 2.85, 0.16]); // knitted hat
  b.cyl(paint("#d8402e", { pattern: "fabric" }), [-0.4, 2.92, 0.16], 0.18, 0.14, 0.2, 14); // folded scarf
  // umbrella stand + 2 umbrellas
  b.cyl(paint("#6a7a8a", { metal: 0.3 }), [0.75, 0.32, 0.25], 0.14, 0.64, 0.12, 14);
  b.cyl(paint("#2a2a30"), [0.72, 0.85, 0.24], 0.025, 0.7, 0.05, 8, [0, 0, 0.1]).cyl(paint("#c83a5a"), [0.8, 0.82, 0.27], 0.03, 0.62, 0.06, 8, [0.1, 0, -0.12]);
  b.pop();
}
function shoePile(b: GeoBuilder, at: V3) {
  b.push(at); const r = rng(21);
  const cols = ["#2a2a30", "#e8e4dc", "#8a5a32", "#d8402e", "#3a5a9a", "#e8e4dc", "#5a4a3a", "#2a2a30"];
  for (let i = 0; i < 9; i++) { const x = (r() - 0.5) * 1.0, z = (r() - 0.5) * 0.5, a = r() * 3;
    b.push([x, 0.06 + (i > 6 ? 0.1 : 0), z], [r() * 0.3 - 0.15, a, i > 6 ? 0.4 : 0]); b.geo(paint(cols[i % cols.length], { rough: 0.7 }), rbox(0.32, 0.12, 0.13, 0.05), [0, 0, 0]); b.box(paint("#f2f0ea"), [0, -0.05, 0], [0.33, 0.03, 0.14]); b.pop(); }
  // rubber boot
  b.geo(paint("#3a7a3a", { rough: 0.5 }), rbox(0.16, 0.5, 0.18, 0.06), [0.55, 0.25, 0.1]).geo(paint("#3a7a3a", { rough: 0.5 }), rbox(0.3, 0.12, 0.18, 0.05), [0.62, 0.06, 0.1]);
  // doormat
  b.box(board("hall-mat", 256, 160, (c, W, H) => { c.fillStyle = "#9a7a4a"; c.fillRect(0, 0, W, H); c.fillStyle = "#5a3a22"; c.font = FONT(44); c.textAlign = "center"; c.fillText("Moin!", W / 2, H / 2 + 14); }), [-0.5, 0.012, 0.0], [1.0, 0.02, 0.6]);
  b.pop();
}
function kommode(b: GeoBuilder, at: V3) {
  b.push(at); const wd = HM.oak(), wdD = HM.oakDark(), w = 1.6, h = 1.0, d = 0.55;
  b.box(wd, [0, h / 2 + 0.06, 0], [w, h - 0.12, d]).box(wd, [0, h - 0.02, 0], [w + 0.06, 0.05, d + 0.04]);
  for (let i = 0; i < 2; i++) for (const sx of [-1, 1]) { b.box(wdD, [sx * w / 4, 0.32 + i * 0.4, d / 2 + 0.01], [w / 2 - 0.08, 0.34, 0.02]); b.box(HM.chrome(), [sx * w / 4, 0.38 + i * 0.4, d / 2 + 0.04], [0.16, 0.03, 0.03]); }
  for (const sx of [-1, 1]) b.box(wdD, [sx * (w / 2 - 0.06), 0.03, 0], [0.08, 0.06, d - 0.04]);
  // doily + plant + key bowl
  b.cyl(paint("#f2ecdc", { pattern: "fabric" }), [0.55, h + 0.006, 0.02], 0.26, 0.01, 0.26, 18);
  b.cyl(paint("#c8643a"), [0.6, h + 0.12, 0.0], 0.11, 0.22, 0.08, 14);
  for (let i = 0; i < 7; i++) { const a = i * 0.9; b.geo(paint("#4a8a3a", { rough: 0.8 }), new THREE.SphereGeometry(0.1, 8, 6), [0.6 + Math.cos(a) * 0.1, h + 0.32 + (i % 3) * 0.07, Math.sin(a) * 0.08], [0, 0, 0], [0.7, 1.4, 0.5]); }
  b.pop();
}
function vcr(b: GeoBuilder, at: V3) {
  b.push(at); const w = 0.98, h = 0.22, d = 0.6;
  b.geo(paint("#2c2d32", { rough: 0.45 }), rbox(w, h, d, 0.02), [0, h / 2, 0]);
  panel(b, vcrFront(), [0, h / 2, d / 2 + 0.002], w - 0.02, h - 0.03);
  // a stack of tapes next to it
  for (let i = 0; i < 3; i++) b.box(paint(["#2a2a30", "#e8e0cc", "#2a2a30"][i]), [-0.12 + i * 0.01, h + 0.03 + i * 0.05, -0.05], [0.42, 0.045, 0.24], [0, 0.1 * i - 0.1, 0]);
  b.pop();
}
function wallPhone(b: GeoBuilder) {
  const [x, y, z] = PHONE_AT; b.push([x, y, z]);
  const body = paint("#a8aaa2", { rough: 0.5 });
  b.geo(body, rbox(0.46, 0.62, 0.16, 0.06), [0, -0.05, 0.08]);
  panel(b, dialMat(), [0, 0.0, 0.165], 0.3, 0.3);
  // receiver hook on the left side (the receiver itself is a separate mesh: hangs here or is in Bruno's hand)
  b.box(paint("#6e7068"), [-0.27, 0.0, 0.1], [0.06, 0.5, 0.1]);
  // shelf with phone book + notepad + pen below
  b.box(HM.oak(), [0.05, -0.72, 0.18], [0.8, 0.04, 0.36]).box(HM.oakDark(), [-0.25, -0.85, 0.03], [0.05, 0.24, 0.05]).box(HM.oakDark(), [0.35, -0.85, 0.03], [0.05, 0.24, 0.05]);
  b.push([-0.1, -0.67, 0.18], [0, 0.15, 0]); b.box(paint("#f2c81e"), [0, 0, 0], [0.36, 0.07, 0.46]); panel(b, phonebookMat(), [0, 0.036, 0], 0.35, 0.45, [-Math.PI / 2, 0, 0]); b.pop();
  b.push([0.28, -0.695, 0.2], [0, -0.2, 0]); b.box(paint("#fffbe6"), [0, 0, 0], [0.24, 0.02, 0.32]); panel(b, notepadMat(), [0, 0.011, 0], 0.24, 0.32, [-Math.PI / 2, 0, 0]); b.pop();
  b.cyl(paint("#2a4aa8"), [0.42, -0.69, 0.26], 0.012, 0.22, 0.012, 6, [Math.PI / 2, 0, 0.4]);
  b.pop();
}
export function buildHall(b: GeoBuilder) {
  const W = HALL.w, D = HALL.d, z0 = -D / 2;
  // runner rug along the hall + small rug under the phone
  b.push([0.0, 0.012, -0.75], [0, Math.PI / 2, 0]); b.box(runnerMat(), [0, 0, 0], [1.3, 0.024, 5.8]); b.pop();
  coatRack(b, [-1.0, 0, z0]);
  shoePile(b, [-1.55, 0, z0 + 0.45]);
  kommode(b, [0.45, 0, z0 + 0.3]);
  vcr(b, VCR_AT);
  // mirror above the Kommode (opaque painted "reflection")
  b.push([0.45, 2.25, z0 + 0.02]); b.box(HM.oakDark(), [0, 0, 0.02], [0.96, 1.16, 0.04]); panel(b, mirrorMat(), [0, 0, 0.045], 0.82, 1.02); b.pop();
  wallPhone(b);
  b.push([2.0, 2.65, z0 + 0.02]); b.box(HM.oak(), [0, 0, 0.015], [0.5, 0.34, 0.03]); panel(b, keyboardMat(), [0, 0, 0.032], 0.46, 0.3); b.pop();
  // picture on the right wall + a little Telefonhocker
  b.push([W / 2 - 0.02, 2.2, 1.0], -Math.PI / 2); b.box(HM.oak(), [0, 0, 0.02], [1.0, 0.78, 0.04]); panel(b, pictureMat(), [0, 0, 0.042], 0.88, 0.66); b.pop();
  b.push([3.05, 0, -1.35]); b.cyl(HM.oak(), [0, 0.62, 0], 0.26, 0.06, 0.26, 18); for (let i = 0; i < 3; i++) { const a = i * 2.1; b.cyl(HM.oakDark(), [Math.cos(a) * 0.18, 0.3, Math.sin(a) * 0.18], 0.03, 0.62, 0.03, 6); } b.cyl(paint("#c84a3a", { pattern: "fabric" }), [0, 0.67, 0], 0.24, 0.05, 0.25, 18); b.pop();
  F.ceilingLamp(b, [0.2, 3.6, -0.6], 0.35, "#f0d8a8");
  F.ceilingLamp(b, [-2.4, 3.6, -0.6], 0.35, "#f0d8a8");
  // calendar near the front door + a poster-ish "Hausordnung"
  F.wallCalendar(b, [-1.75, 2.0, z0 + 0.02], 0, 0.7);
}

// ================================================================== the receiver (3D, hangs on the hook or floats at a point)
export function buildReceiver(b: GeoBuilder) {
  const m = paint("#a8aaa2", { rough: 0.5 });
  b.geo(m, rbox(0.07, 0.42, 0.08, 0.03), [0, 0, 0]);
  b.geo(m, rbox(0.12, 0.12, 0.12, 0.04), [0.02, 0.2, 0.03]).geo(m, rbox(0.12, 0.12, 0.12, 0.04), [0.02, -0.2, 0.03]);
}

// ================================================================== coiled cord (helix around a smooth path), rebuilt per frame
class CoilCurve extends THREE.Curve<THREE.Vector3> {
  base: THREE.CatmullRomCurve3; turns: number; r: number;
  constructor(pts: THREE.Vector3[], turns: number, r: number) { super(); this.base = new THREE.CatmullRomCurve3(pts, false, "centripetal"); this.turns = turns; this.r = r; }
  getPoint(u: number, out = new THREE.Vector3()) {
    const p = this.base.getPoint(u), tg = this.base.getTangent(u);
    const up = Math.abs(tg.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const n = new THREE.Vector3().crossVectors(tg, up).normalize(), bn = new THREE.Vector3().crossVectors(tg, n).normalize();
    const a = u * this.turns * Math.PI * 2, fade = Math.min(1, u * 30, (1 - u) * 30);
    return out.copy(p).addScaledVector(n, Math.cos(a) * this.r * fade).addScaledVector(bn, Math.sin(a) * this.r * fade);
  }
}
const cordMat = () => paint("#8e9088", { rough: 0.5 });
export const CoilCord: React.FC<{ pts: V3[]; perUnit?: number; r?: number; thick?: number }> = ({ pts, perUnit = 16, r = 0.035, thick = 0.012 }) => {
  const key = pts.map((p) => p.map((v) => v.toFixed(3)).join(",")).join("|");
  const geo = useMemo(() => {
    const v = pts.map((p) => new THREE.Vector3(...p));
    let len = 0; for (let i = 1; i < v.length; i++) len += v[i].distanceTo(v[i - 1]);
    const c = new CoilCurve(v, Math.max(4, Math.round(len * perUnit)), r);
    return new THREE.TubeGeometry(c, Math.min(1600, Math.max(64, Math.round(len * perUnit * 10))), thick, 5, false);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => geo.dispose(), [geo]);
  return <mesh geometry={geo} material={cordMat()} castShadow />;
};

// ================================================================== kitchen fridge note (readable close-up)
export const noteMat = () => board("h97-fridge-note", 420, 420, (c, W, H) => {
  c.fillStyle = "#fff3a0"; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(80,120,200,0.35)"; c.lineWidth = 2; for (let y = 96; y < H; y += 58) { c.beginPath(); c.moveTo(12, y); c.lineTo(W - 12, y); c.stroke(); }
  c.fillStyle = "#1a2a7a"; c.textAlign = "left";
  c.font = HAND(54); c.fillText("Bin einkaufen.", 26, 132); c.font = HAND(62); c.fillText("Ruf Oma an!", 26, 214);
  c.strokeStyle = "#1a2a7a"; c.lineWidth = 5; c.beginPath(); c.moveTo(30, 230); c.quadraticCurveTo(200, 246, 370, 226); c.stroke();
  c.font = HAND(40); c.fillText("Mama", 220, 330);
});
export function fridgeNote(b: GeoBuilder, at: V3, rot = 0) {
  b.push(at, [0, rot, 0.05]); b.box(noteMat(), [0, 0, 0], [0.56, 0.56, 0.004]);
  b.geo(paint("#e84a3a", { rough: 0.4 }), rbox(0.12, 0.12, 0.04, 0.02), [0, 0.24, 0.02]);
  b.pop();
  // fridge magnets + a child's drawing
  b.push(at, [0, rot, 0]);
  b.geo(paint("#3a8ae8", { rough: 0.4 }), new THREE.SphereGeometry(0.045, 10, 8), [0.48, 0.5, 0.01]); b.geo(paint("#e8c43a", { rough: 0.4 }), new THREE.SphereGeometry(0.045, 10, 8), [0.6, 0.38, 0.01]);
  b.box(board("h97-drawing", 256, 200, (c, W, H) => { c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.fillStyle = "#ffcc22"; c.beginPath(); c.arc(200, 50, 30, 0, 7); c.fill(); c.fillStyle = "#3a9a3a"; c.fillRect(0, 150, W, 50);
    c.fillStyle = "#c83a2a"; c.fillRect(60, 90, 80, 60); c.beginPath(); c.moveTo(50, 92); c.lineTo(100, 50); c.lineTo(150, 92); c.fill(); }), [0.0, -0.55, 0.0], [0.44, 0.34, 0.004]);
  b.geo(paint("#3ac85a", { rough: 0.4 }), rbox(0.08, 0.08, 0.04, 0.02), [0, -0.4, 0.02]);
  b.pop();
}
