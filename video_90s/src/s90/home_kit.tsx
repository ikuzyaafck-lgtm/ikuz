// GERMAN 90s APARTMENT KIT — agent A (home). Reusable for every flat interior of the 90er project.
//
// Scale: 1 unit ≈ 0.7 m (Bruno = 2.55). Real German Altbau/Neubau measures: ceiling 2.5 m = 3.6,
// window sill 0.9 m = 1.3, door 2.0 m = 2.9, table 0.75 m = 1.05, bench seat 0.45 m = 0.65.
//
// Structure (so the next rooms — Flur with the Wählscheiben-Telefon, Wohnzimmer with Schrankwand + Röhren-TV,
// Papas Arbeitszimmer with the beige PC — are a spec + a few furniture calls):
//   RoomSpec  -> <RoomShell spec/>   floor, 3 walls (Raufaser), skirting, ceiling, openings (windows/doors) built
//                                    from boxes, windows with frame/sill/radiator/blinds/curtains + outside view.
//   furniture -> home_furniture.tsx  builder functions (b: GeoBuilder, at, rot, opts) => merged into ONE mesh per material
//   <Built id build/>                merges any builder callback (static furniture)  → few draw calls
//   <RoomLight .../>                 morning sun through the window (real shadows of frames/slats) + warm fill
// Everything is opaque (PLAYBOOK §21A): no `transparent` anywhere, window "glass" is left out on purpose
// (the bright outside view sits behind the open frame), lamps are opaque glow materials.
import * as THREE from "three";
import { getInputProps } from "remotion";
import React, { useMemo } from "react";
import { GeoBuilder, V3, board, rng } from "../kit/build";
import { canvasTexture, paint, tone } from "../materials";

export type { V3 };
const hx = (c: THREE.Color) => `#${c.getHexString()}`;
/** palette-mapped hex (the KIT tone() remap, strength k) */
export const T = (c: string, k = 1) => hx(tone(c, k));

// ------------------------------------------------------------------ surfaces
/** Raufaser wallpaper: painted woodchip — off-white with tiny chips (bump from luminance), ≈0.6 m tile */
export const raufaser = (base = "#ece4d4") => canvasTexture(`h-rauf|${base}`, 512, 512, (c) => {
  const r = rng(41); c.fillStyle = base; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { const x = r() * 512, y = r() * 512, s = 1 + r() * 3.2;
    c.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.55)" : "rgba(90,70,50,0.22)"; c.beginPath(); c.ellipse(x, y, s, s * (0.5 + r() * 0.6), r() * 3, 0, 7); c.fill(); }
}, [1, 1], { worldMap: 0.9, bumpScale: 2.2, pattern: "plaster", detail: 0.12, gradient: 0.08, rough: 0.95 });

/** Teppichboden (wall-to-wall carpet), speckled loop pile */
export const carpet = (base = "#6f7a8c") => canvasTexture(`h-carpet|${base}`, 512, 512, (c) => {
  const r = rng(43); c.fillStyle = base; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { c.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.16)" : "rgba(0,0,20,0.2)"; c.fillRect(r() * 512, r() * 512, 2, 2); }
  for (let i = 0; i < 400; i++) { c.fillStyle = r() > 0.5 ? "rgba(200,120,90,0.25)" : "rgba(220,210,170,0.25)"; c.fillRect(r() * 512, r() * 512, 2, 2); }
}, [1, 1], { worldMap: 1.2, bumpScale: 1.2, pattern: "fabric", detail: 0.15, rough: 0.98 });

/** floor tiles 30x30 (beige/brown 90s kitchen) */
export const floorTiles = (base = "#b89a78", joint = "#8a7a6a") => canvasTexture(`h-ftile|${base}|${joint}`, 512, 512, (c) => {
  const r = rng(47); const n = 4, s = 512 / n; c.fillStyle = joint; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = (r() - 0.5) * 18;
    c.fillStyle = `rgb(${parseInt(base.slice(1, 3), 16) + k},${parseInt(base.slice(3, 5), 16) + k},${parseInt(base.slice(5, 7), 16) + k})`; c.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
    for (let q = 0; q < 60; q++) { c.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.12)" : "rgba(60,30,10,0.12)"; c.fillRect(i * s + 3 + r() * (s - 6), j * s + 3 + r() * (s - 6), 3, 3); } }
}, [1, 1], { worldMap: 1.7, bumpScale: 2, pattern: "stone", detail: 0.1, rough: 0.6 });

/** Fliesenspiegel: 15x15 wall tiles, every few a brown flower décor tile */
export const wallTiles = (base = "#efe6d2", decor = "#8a5a32") => canvasTexture(`h-wtile|${base}|${decor}`, 512, 512, (c) => {
  const n = 4, s = 512 / n; c.fillStyle = "#cfc6b4"; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    c.fillStyle = base; c.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
    if ((i + 2 * j) % 4 === 1) { const cx = i * s + s / 2, cy = j * s + s / 2; c.fillStyle = decor;
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; c.beginPath(); c.ellipse(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26, 22, 12, a, 0, 7); c.fill(); }
      c.fillStyle = "#d89a3a"; c.beginPath(); c.arc(cx, cy, 15, 0, 7); c.fill(); }
  }
}, [1, 1], { worldMap: 0.85, bumpScale: 1.5, pattern: "stone", detail: 0.06, rough: 0.35 });

/** common paints (palette-mapped, cached) */
export const HM = {
  pine: () => paint("#c99a5a", { pattern: "wood", rough: 0.7 }),          // Kiefer massiv (teen room)
  pineDark: () => paint("#a8763e", { pattern: "wood", rough: 0.7 }),
  oak: () => paint("#8a6238", { pattern: "wood", rough: 0.75 }),           // Eiche rustikal (kitchen, Schrankwand)
  oakDark: () => paint("#5e3e22", { pattern: "wood", rough: 0.75 }),
  frameWhite: () => paint("#eeeae0", { rough: 0.6 }),                      // PVC window frame / door frame
  doorWhite: () => paint("#e6e0d0", { rough: 0.7 }),
  skirting: () => paint("#9a7048", { pattern: "wood", rough: 0.7 }),
  radiator: () => paint("#e8e4da", { rough: 0.5 }),
  sill: () => paint("#d8d0c4", { pattern: "stone", rough: 0.4 }),         // Fensterbank (Marmor-Optik)
  ceiling: () => paint("#f0ebe0", { pattern: "plaster", rough: 0.95 }),
  blackPlastic: () => paint("#2c2c34", { rough: 0.55 }),
  greyPlastic: () => paint("#7c7e86", { rough: 0.55 }),
  silverPlastic: () => paint("#b4b6bc", { rough: 0.45, metal: 0.2 }),
  beigePlastic: () => paint("#d9ceb4", { rough: 0.6 }),
  chrome: () => paint("#c8ccd4", { metal: 0.7, rough: 0.35, pattern: "metal" }),
  blind: () => paint("#d8d4c8", { metal: 0.2, rough: 0.5 }),               // Alu-Jalousie
  cord: () => paint("#e8e0cc", { rough: 0.9 }),
};

// ------------------------------------------------------------------ Built: merge a builder callback into one mesh per material
export const Built: React.FC<{ id: string; build: (b: GeoBuilder) => void; cast?: boolean; receive?: boolean }> = ({ id, build, cast = true, receive = true }) => {
  const parts = useMemo(() => { const b = new GeoBuilder(); build(b); return b.build(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  return <>{parts.map((p, i) => <mesh key={i} geometry={p.geo} material={p.mat} castShadow={cast} receiveShadow={receive} />)}</>;
};
/** flat textured panel (front face of a device, poster, calendar) in the builder's local frame, facing +z */
export function panel(b: GeoBuilder, m: THREE.Material, p: V3, w: number, h: number, r: V3 = [0, 0, 0]) {
  return b.geo(m, new THREE.PlaneGeometry(w, h), p, r);
}

// ------------------------------------------------------------------ outside view (behind a window): opaque, self-lit
export type Outside = "street_morning" | "yard_morning";
const NIGHT_OUT = !!(getInputProps() as any).night;
export const outsideMat = (kind: Outside = "street_morning") => NIGHT_OUT ? board(`h-outN|${kind}`, 512, 640, (c, W, H) => {
  // dark November morning (90s mood): deep blue sky, dark block of flats with a few lit orange windows, sodium glow
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#070b16"); g.addColorStop(0.6, "#16223a"); g.addColorStop(1, "#3a2a24");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const r = rng(kind.length * 7);
  c.fillStyle = "#1c1e26"; c.fillRect(-10, H * 0.42, W * 0.72, H);
  c.fillStyle = "#24181a"; c.beginPath(); c.moveTo(-10, H * 0.42); c.lineTo(W * 0.36, H * 0.3); c.lineTo(W * 0.72, H * 0.42); c.fill();
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = r() < 0.35 ? "#ffb25a" : "#0e1220"; c.fillRect(24 + i * 88, H * 0.47 + j * 92, 46, 58); }
  c.fillStyle = "#0c1410"; for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(W * 0.86 + (r() - 0.5) * 120, H * 0.5 + (r() - 0.3) * 160, 50 + r() * 30, 0, 7); c.fill(); }
  const sg = c.createRadialGradient(W * 0.8, H * 0.95, 0, W * 0.8, H * 0.95, 220); sg.addColorStop(0, "rgba(255,140,50,0.55)"); sg.addColorStop(1, "rgba(255,140,50,0)");
  c.fillStyle = sg; c.fillRect(0, 0, W, H);
}, 0.9) : board(`h-out|${kind}`, 512, 640, (c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#9ccbee"); g.addColorStop(0.55, "#d6e8f2"); g.addColorStop(1, "#f6e6c6");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const r = rng(kind.length * 7);
  // soft morning clouds
  c.fillStyle = "rgba(255,255,255,0.75)"; for (let i = 0; i < 5; i++) { const x = r() * W, y = 40 + r() * 160; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + k * 26, y + (k % 2) * 8, 40, 18, 0, 0, 7); c.fill(); } }
  // block of flats opposite (Mehrfamilienhaus) with windows + a tree
  c.fillStyle = kind === "yard_morning" ? "#e2c9a4" : "#e8d6b6"; c.fillRect(-10, H * 0.42, W * 0.72, H);
  c.fillStyle = "#b9603c"; c.beginPath(); c.moveTo(-10, H * 0.42); c.lineTo(W * 0.36, H * 0.3); c.lineTo(W * 0.72, H * 0.42); c.fill();
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 3 ? "#7d97b0" : "#f3e7c8"; c.fillRect(24 + i * 88, H * 0.47 + j * 92, 46, 58); c.fillStyle = "#f8f4ea"; c.fillRect(20 + i * 88, H * 0.47 + j * 92 + 58, 54, 6); }
  c.fillStyle = "#6f9a5a"; for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(W * 0.86 + (r() - 0.5) * 120, H * 0.5 + (r() - 0.3) * 160, 50 + r() * 30, 0, 7); c.fill(); }
  c.fillStyle = "#5a7a48"; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(W * 0.86 + (r() - 0.5) * 120, H * 0.62 + r() * 100, 40, 0, 7); c.fill(); }
  c.fillStyle = "#6a4a32"; c.fillRect(W * 0.84, H * 0.7, 16, H * 0.3);
}, 1.05);

// ------------------------------------------------------------------ room shell
export type WallId = "back" | "left" | "right";
export type WindowOpts = { blinds?: number; /** 0 = open slats .. 1 = closed */ slat?: number; curtains?: boolean; halfCurtain?: boolean; radiator?: boolean; outside?: Outside; sillDepth?: number };
export type Opening =
  | { kind: "window"; at: number; w: number; sill?: number; top?: number; opts?: WindowOpts }
  | { kind: "door"; at: number; w?: number; open?: number; leaf?: "white" | "oak" }
  | { kind: "pass"; at: number; w: number; top?: number };
export type RoomSpec = {
  /** width along x, depth along z (back wall at z = -d/2, open front at z = +d/2) */ w: number; d: number; h?: number;
  wall?: string; floor?: "carpet" | "tiles" | "parquet"; floorColor?: string;
  walls?: Partial<Record<WallId, Opening[]>>;
  /** wall tiles (Fliesenspiegel) on [wall, from, to, y0, y1] */ tiles?: [WallId, number, number, number, number][];
  ceiling?: boolean; front?: number; /** floor extension in front of the room (camera space) */
};
const TH = 0.22; // wall thickness

/** wall-local frame: x along the wall (left→right as seen from inside), y up, +z into the room.
 *  back: x = world x; left: x = world z (back→front... from the back corner) ; right: x = world -z */
export function wallFrame(spec: RoomSpec, wall: WallId): { p: V3; r: number; len: number } {
  const { w, d } = spec;
  if (wall === "back") return { p: [0, 0, -d / 2], r: 0, len: w };
  if (wall === "left") return { p: [-w / 2, 0, 0], r: Math.PI / 2, len: d };
  return { p: [w / 2, 0, 0], r: -Math.PI / 2, len: d };
}
/** world (set-local) position of a point given in a wall's local frame */
export function onWall(spec: RoomSpec, wall: WallId, x: number, y: number, z = 0): V3 {
  const f = wallFrame(spec, wall), c = Math.cos(f.r), s = Math.sin(f.r);
  return [f.p[0] + x * c + z * s, y, f.p[2] - x * s + z * c];
}

function buildWindow(b: GeoBuilder, o: Extract<Opening, { kind: "window" }>, h: number) {
  const sill = o.sill ?? 1.3, top = o.top ?? 3.0, w = o.w, x = o.at, op = o.opts ?? {};
  const fr = HM.frameWhite(), ft = 0.09;
  b.push([x, 0, 0]);
  // frame (Blendrahmen) + mullion: two Dreh-Kipp sashes
  b.box(fr, [0, top - ft / 2, -0.06], [w, ft, 0.14]).box(fr, [0, sill + ft / 2, -0.06], [w, ft, 0.14]);
  b.box(fr, [-w / 2 + ft / 2, (sill + top) / 2, -0.06], [ft, top - sill, 0.14]).box(fr, [w / 2 - ft / 2, (sill + top) / 2, -0.06], [ft, top - sill, 0.14]);
  b.box(fr, [0, (sill + top) / 2, -0.06], [ft * 1.4, top - sill, 0.15]);
  for (const sd of [-1, 1]) { // sash frames + handle (Olive)
    const cx = sd * w / 4; b.box(fr, [cx, top - ft * 1.5, -0.03], [w / 2 - ft * 1.6, 0.05, 0.06]).box(fr, [cx, sill + ft * 1.5, -0.03], [w / 2 - ft * 1.6, 0.05, 0.06]);
    b.box(HM.chrome(), [sd * ft * 1.1, (sill + top) / 2, 0.03], [0.035, 0.16, 0.04]);
  }
  // reveal (Laibung) + inner sill (Fensterbank)
  const rv = raufaser(); b.box(rv, [-w / 2 - 0.02, (sill + top) / 2, -TH / 2], [0.04, top - sill, TH]).box(rv, [w / 2 + 0.02, (sill + top) / 2, -TH / 2], [0.04, top - sill, TH]);
  b.box(rv, [0, top + 0.02, -TH / 2], [w + 0.08, 0.04, TH]);
  const sd0 = op.sillDepth ?? 0.34; b.box(HM.sill(), [0, sill - 0.03, sd0 / 2 - TH], [w + 0.3, 0.06, sd0 + TH]);
  // outside view: opaque self-lit board well behind the frame
  panel(b, outsideMat(op.outside), [0, (sill + top) / 2 + 0.3, -2.2], w * 2.6, (top - sill) * 2.6);
  // radiator (Rippen-Heizkörper) under the window + thermostat
  if (op.radiator !== false) {
    const rw = Math.min(w * 0.85, 1.5), ry0 = 0.22, ry1 = Math.min(sill - 0.18, 1.0);
    for (let i = 0; i < Math.floor(rw / 0.075); i++) b.box(HM.radiator(), [-rw / 2 + 0.04 + i * 0.075, (ry0 + ry1) / 2, 0.12], [0.05, ry1 - ry0, 0.12]);
    b.box(HM.radiator(), [0, ry1 + 0.01, 0.12], [rw, 0.03, 0.14]).box(HM.radiator(), [0, ry0 - 0.01, 0.12], [rw, 0.03, 0.14]);
    b.cyl(HM.radiator(), [rw / 2 + 0.08, ry1 - 0.08, 0.14], 0.045, 0.12, 0.045, 12, [Math.PI / 2, 0, 0]);
  }
  // Jalousie (venetian blind) — real slats, so the sun casts stripes
  if (op.blinds !== undefined && op.blinds > 0) {
    const bw = w + 0.1, drop = (top - sill) * op.blinds, n = Math.max(1, Math.round(drop / 0.07)), ang = 0.25 + (op.slat ?? 0.35) * 1.2;
    b.box(HM.blind(), [0, top + 0.06, 0.1], [bw + 0.06, 0.09, 0.1]);
    for (let i = 0; i < n; i++) b.box(HM.blind(), [0, top - 0.02 - i * 0.07, 0.1], [bw, 0.006, 0.065], [ang, 0, 0]);
    b.box(HM.blind(), [0, top - drop - 0.02, 0.1], [bw, 0.025, 0.07]);
    for (const sd of [-0.32, 0.32]) b.box(HM.cord(), [sd * bw, top - drop / 2, 0.135], [0.008, drop, 0.008]);
  }
  // side curtains (Übergardinen) on a rail
  if (op.curtains) {
    b.box(HM.chrome(), [0, top + 0.28, 0.2], [w + 1.0, 0.03, 0.03]);
    for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) b.box(curtainFabric(), [sd * (w / 2 + 0.25) + sd * (k - 1.5) * 0.09, (top + 0.27) / 2 + 0.05, 0.22 + (k % 2) * 0.05], [0.11, top + 0.17, 0.05]);
  }
  // Scheibengardine (half curtain on the lower sash, German kitchen classic) — opaque lace print
  if (op.halfCurtain) panel(b, laceMat(), [0, sill + (top - sill) * 0.27, 0.0], w - 0.2, (top - sill) * 0.46);
  b.pop();
}
const curtainFabric = () => paint("#b0705a", { pattern: "fabric", rough: 0.95 });
const laceMat = () => board("h-lace", 512, 256, (c, W, H) => {
  c.fillStyle = "#eee6d2"; c.fillRect(0, 0, W, H);
  c.strokeStyle = "#d4c8ae"; c.lineWidth = 3;
  for (let x = 0; x < W; x += 32) for (let y = 0; y < H; y += 32) { c.beginPath(); c.arc(x + 16, y + 16, 9, 0, 7); c.stroke(); }
  c.fillStyle = "#eee6d2"; for (let x = 0; x < W; x += 40) { c.beginPath(); c.arc(x + 20, H, 20, Math.PI, 0); c.fill(); }
  c.fillStyle = "#d9cfb6"; c.fillRect(0, 0, W, 10);
});

function buildDoor(b: GeoBuilder, o: Extract<Opening, { kind: "door" }>) {
  const w = o.w ?? 1.25, top = 2.9, fr = HM.doorWhite(), leaf = o.leaf === "oak" ? HM.oak() : HM.doorWhite();
  b.push([o.at, 0, 0]);
  b.box(fr, [-w / 2 - 0.05, top / 2, 0.02], [0.1, top, TH + 0.08]).box(fr, [w / 2 + 0.05, top / 2, 0.02], [0.1, top, TH + 0.08]).box(fr, [0, top + 0.05, 0.02], [w + 0.2, 0.1, TH + 0.08]);
  // leaf (swings into the room by `open`, hinge on the left)
  const a = -(o.open ?? 0) * 1.6;
  b.push([-w / 2, 0, 0.08], a);
  b.box(leaf, [w / 2, top / 2, 0], [w - 0.02, top - 0.02, 0.06]);
  b.box(paint("#d4ccbc", { rough: 0.7 }), [w / 2, top * 0.72, 0.035], [w * 0.7, top * 0.3, 0.012]).box(paint("#d4ccbc", { rough: 0.7 }), [w / 2, top * 0.3, 0.035], [w * 0.7, top * 0.36, 0.012]);
  b.box(HM.chrome(), [w - 0.12, 1.45, 0.09], [0.2, 0.03, 0.03]).box(HM.chrome(), [w - 0.1, 1.45, 0.05], [0.05, 0.12, 0.04]);
  b.pop();
  // dark corridor behind the open door
  panel(b, paint("#5a5048", { rough: 1 }), [0, top / 2, -0.8], w + 0.4, top + 0.2);
  b.pop();
}

/** One wall with openings: solid segments + lintels + parapets, skirting along the bottom (not in doors). */
function buildWall(b: GeoBuilder, spec: RoomSpec, wall: WallId) {
  const h = spec.h ?? 3.6, f = wallFrame(spec, wall), L = f.len, ops = [...(spec.walls?.[wall] ?? [])].sort((a, c) => a.at - c.at);
  const wm = raufaser(spec.wall), ext = TH; // extend each wall by the thickness so corners close
  b.push(f.p, f.r);
  let x = -L / 2 - ext;
  const seg = (x0: number, x1: number, y0: number, y1: number) => { if (x1 - x0 > 0.001 && y1 - y0 > 0.001) b.box(wm, [(x0 + x1) / 2, (y0 + y1) / 2, -TH / 2], [x1 - x0, y1 - y0, TH]); };
  const skirt = (x0: number, x1: number) => { if (x1 - x0 > 0.01) b.box(HM.skirting(), [(x0 + x1) / 2, 0.085, 0.015], [x1 - x0, 0.17, 0.03]); };
  for (const o of ops) {
    const w = o.kind === "door" ? (o.w ?? 1.25) + 0.2 : o.w, x0 = o.at - w / 2, x1 = o.at + w / 2;
    seg(x, x0, 0, h); skirt(Math.max(x, -L / 2), x0);
    if (o.kind === "window") { seg(x0, x1, 0, o.sill ?? 1.3); seg(x0, x1, o.top ?? 3.0, h); skirt(x0, x1); buildWindow(b, o, h); }
    else if (o.kind === "door") { seg(x0, x1, 2.95, h); buildDoor(b, o); }
    else { seg(x0, x1, o.top ?? 2.9, h); }
    x = x1;
  }
  seg(x, L / 2 + ext, 0, h); skirt(x, L / 2);
  // ceiling cove (Stuckleiste, simple)
  b.box(HM.ceiling(), [0, h - 0.04, 0.03], [L, 0.08, 0.06]);
  b.pop();
}

export function buildRoomShell(b: GeoBuilder, spec: RoomSpec) {
  const { w, d } = spec, h = spec.h ?? 3.6, front = spec.front ?? 6;
  const fl = spec.floor === "tiles" ? floorTiles(spec.floorColor) : spec.floor === "parquet" ? paint(spec.floorColor ?? "#a8784a", { pattern: "wood" }) : carpet(spec.floorColor);
  b.box(fl, [0, -0.05, front / 2], [w + 0.5, 0.1, d + front]);
  for (const wl of ["back", "left", "right"] as WallId[]) buildWall(b, spec, wl);
  if (spec.ceiling !== false) b.box(HM.ceiling(), [0, h + 0.05, front / 2 - 0.5], [w + 0.5, 0.1, d + front - 1]);
  for (const [wl, x0, x1, y0, y1] of spec.tiles ?? []) { b.push(wallFrame(spec, wl).p, wallFrame(spec, wl).r); b.box(wallTiles(), [(x0 + x1) / 2, (y0 + y1) / 2, 0.012], [x1 - x0, y1 - y0, 0.024]); b.pop(); }
}

export const RoomShell: React.FC<{ id: string; spec: RoomSpec }> = ({ id, spec }) => <Built id={`shell|${id}`} build={(b) => buildRoomShell(b, spec)} />;

// ------------------------------------------------------------------ light
/** Morning sun through a window (shadow-casting directional light from outside) + sky fill + warm bounce + soft front fill
 *  (keeps flat characters readable). `sunFrom` = light position relative to `target`. */
export const RoomLight: React.FC<{ target: V3; sunFrom: V3; sun?: number; fill?: number; hemi?: number; front?: number; frontFrom?: V3; size?: number }> = ({ target, sunFrom, sun = 2.6, fill = 0.55, hemi = 1.0, front = 0.9, frontFrom = [2, 5, 9], size = 6 }) => {
  const sunL = useMemo(() => {
    const l = new THREE.DirectionalLight("#ffe0b0", sun); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; l.shadow.radius = 2.5;
    const c = l.shadow.camera as THREE.OrthographicCamera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 0.5; c.far = 60; c.updateProjectionMatrix(); return l;
  }, [size]); // eslint-disable-line react-hooks/exhaustive-deps
  const night = !!(getInputProps() as any).night; // thumbnail poster mode: moonlight + warm bedside glow
  sunL.intensity = night ? 0.45 : sun; sunL.color.set(night ? "#7d9cff" : "#ffe0b0");
  const frontL = useMemo(() => new THREE.DirectionalLight("#fff1dc", front), []); // eslint-disable-line react-hooks/exhaustive-deps
  frontL.intensity = night ? front * 0.12 : front; frontL.color.set(night ? "#ffb070" : "#fff1dc");
  const sp: V3 = [target[0] + sunFrom[0], target[1] + sunFrom[1], target[2] + sunFrom[2]];
  return <>
    <primitive object={sunL} position={sp} /><primitive object={sunL.target} position={target} />
    <primitive object={frontL} position={[target[0] + frontFrom[0], target[1] + frontFrom[1], target[2] + frontFrom[2]]} /><primitive object={frontL.target} position={target} />
    {night ? <>
      <hemisphereLight args={["#3a4a70", "#120c08", hemi * 0.1]} />
      <pointLight args={["#ffb060", fill * 3.2, 6, 1.6]} position={[target[0] + 1.3, target[1] + 0.9, target[2] + 1.3]} />
      <pointLight args={["#ff9a50", fill * 1.0, 5, 1.6]} position={[target[0] - 1.6, target[1] + 0.6, target[2] + 0.6]} />
    </> : <>
    <hemisphereLight args={["#fff2de", "#8a6a54", hemi]} />
    <pointLight args={["#ffcf9a", fill * 6, 9, 1.6]} position={[target[0], target[1] + 1.2, target[2] + 1.5]} /></>}
  </>;
};
