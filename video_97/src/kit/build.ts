// KIT build helpers — owned by the street agent.
// GeoBuilder: collect many boxes / shapes in a local frame and merge them into ONE geometry per material
// (a whole house = ~8 draw calls instead of ~300) — keeps software-GL render time low with 3 passes
// (shadow, colour, normals). Plus the street's procedural surfaces (cobbles, slabs, roof tiles) and
// canvas signs. Everything is deterministic (seeded) and opaque.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { canvasTexture, paint, tone } from "../materials";

export type V3 = [number, number, number];

/** deterministic PRNG */
export function rng(seed: number) {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
export class GeoBuilder {
  parts = new Map<THREE.Material, THREE.BufferGeometry[]>();
  private stack: THREE.Matrix4[] = [new THREE.Matrix4()];
  get top() { return this.stack[this.stack.length - 1]; }
  /** enter a local frame (translate, then rotate about y / euler) */
  push(p: V3, r: number | V3 = 0, s: number | V3 = 1) {
    const rr: V3 = typeof r === "number" ? [0, r, 0] : r; const ss: V3 = typeof s === "number" ? [s, s, s] : s;
    _m.compose(_p.set(...p), _q.setFromEuler(_e.set(...rr)), _s.set(...ss));
    this.stack.push(this.top.clone().multiply(_m)); return this;
  }
  pop() { if (this.stack.length > 1) this.stack.pop(); return this; }
  geo(mat: THREE.Material, g: THREE.BufferGeometry, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]) {
    _m.compose(_p.set(...p), _q.setFromEuler(_e.set(...r)), _s.set(...s));
    const gg = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(this.top.clone().multiply(_m));
    for (const k of Object.keys(gg.attributes)) if (k !== "position" && k !== "normal" && k !== "uv") gg.deleteAttribute(k);
    gg.clearGroups();
    let l = this.parts.get(mat); if (!l) { l = []; this.parts.set(mat, l); } l.push(gg);
    return this;
  }
  box(mat: THREE.Material, p: V3, s: V3, r: V3 = [0, 0, 0]) { return this.geo(mat, new THREE.BoxGeometry(...s), p, r); }
  cyl(mat: THREE.Material, p: V3, r1: number, h: number, r2 = r1, seg = 10, rot: V3 = [0, 0, 0]) { return this.geo(mat, new THREE.CylinderGeometry(r1, r2, h, seg), p, rot); }
  /** extruded 2D shape in the local XY plane, depth along +z starting at p.z */
  shape(mat: THREE.Material, pts: [number, number][], depth: number, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0]) {
    const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    return this.geo(mat, new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }), p, r);
  }
  /** merge: one geometry per material */
  build(): { mat: THREE.Material; geo: THREE.BufferGeometry }[] {
    const out: { mat: THREE.Material; geo: THREE.BufferGeometry }[] = [];
    for (const [mat, list] of this.parts) {
      const g = mergeGeometries(list, false); if (!g) continue;
      g.computeBoundingSphere(); g.computeBoundingBox(); out.push({ mat, geo: g });
      list.forEach((x) => x.dispose());
    }
    return out;
  }
}

// ------------------------------------------------------------------ colours
const hx = (c: THREE.Color) => `#${c.getHexString()}`;
const T = (c: string, k = 1) => hx(tone(c, k));
function shadeHex(c: string, dl: number, ds = 0) {
  const o = { h: 0, s: 0, l: 0 }; new THREE.Color(c).getHSL(o, THREE.SRGBColorSpace);
  return hx(new THREE.Color().setHSL(o.h, THREE.MathUtils.clamp(o.s + ds, 0, 1), THREE.MathUtils.clamp(o.l + dl, 0, 1), THREE.SRGBColorSpace));
}

// ------------------------------------------------------------------ surfaces (world-projected, painted detail)
/** Kopfsteinpflaster: rows of rounded setts in warm/cool greys, dark joints (≈3 m tile). */
export const cobbles = (base = "#8a8478") => canvasTexture(`kit-cobble|${base}`, 512, 512, (c) => {
  const r = rng(7);
  c.fillStyle = T("#3a3640"); c.fillRect(0, 0, 512, 512);
  const rows = 14, h = 512 / rows;
  for (let row = 0; row < rows; row++) {
    let x = -r() * 30; const y = row * h;
    while (x < 512) {
      const w = h * (0.85 + r() * 0.6);
      const col = shadeHex(T(base), (r() - 0.5) * 0.16, (r() - 0.5) * 0.06);
      const g = c.createRadialGradient(x + w * 0.4, y + h * 0.35, 1, x + w / 2, y + h / 2, w * 0.7);
      g.addColorStop(0, shadeHex(col, 0.08)); g.addColorStop(1, shadeHex(col, -0.08));
      c.fillStyle = g; c.beginPath(); c.roundRect(x + 2.5, y + 2.5, w - 5, h - 5, 7); c.fill();
      for (const dx of [-512, 512]) if (x + dx > -w && x + dx < 512) { c.beginPath(); c.roundRect(x + dx + 2.5, y + 2.5, w - 5, h - 5, 7); c.fill(); }
      x += w;
    }
  }
  for (let i = 0; i < 2500; i++) { c.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.07)" : "rgba(0,0,20,0.09)"; c.fillRect(r() * 512, r() * 512, 2, 2); }
}, [1, 1], { worldMap: 3.2, bumpScale: 3.5, pattern: "stone", detail: 0.22, gradient: 0.15, rough: 0.92 });

/** Gehweg: big square concrete slabs (≈2.8 m tile). */
export const slabs = (base = "#b8b0a2") => canvasTexture(`kit-slabs|${base}`, 512, 512, (c) => {
  const r = rng(11); const n = 4, s = 512 / n;
  c.fillStyle = T("#6a6470"); c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    c.fillStyle = shadeHex(T(base), (r() - 0.5) * 0.07); c.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
  }
  for (let i = 0; i < 3000; i++) { c.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,30,0.07)"; c.fillRect(r() * 512, r() * 512, 2, 2); }
}, [1, 1], { worldMap: 2.8, bumpScale: 1.5, pattern: "stone", detail: 0.18, gradient: 0.1, rough: 0.9 });

/** Dachziegel (Biberschwanz): overlapping rounded tiles in rows (≈2 m tile). */
export const roofTiles = (base = "#a04a32") => canvasTexture(`kit-roof|${base}`, 512, 512, (c) => {
  const r = rng(13 + base.length); const rows = 10, h = 512 / rows, cols = 12, w = 512 / cols;
  c.fillStyle = shadeHex(T(base), -0.2); c.fillRect(0, 0, 512, 512);
  for (let row = rows; row >= -1; row--) for (let k = -1; k <= cols; k++) {
    const x = k * w + (row % 2 ? w / 2 : 0), y = row * h;
    const col = shadeHex(T(base), (r() - 0.5) * 0.12, (r() - 0.5) * 0.08);
    const g = c.createLinearGradient(0, y, 0, y + h * 1.3); g.addColorStop(0, shadeHex(col, -0.06)); g.addColorStop(1, shadeHex(col, 0.06));
    c.fillStyle = g; c.beginPath(); c.moveTo(x + 1.5, y); c.lineTo(x + w - 1.5, y); c.lineTo(x + w - 1.5, y + h * 0.95); c.quadraticCurveTo(x + w / 2, y + h * 1.35, x + 1.5, y + h * 0.95); c.closePath(); c.fill();
    c.strokeStyle = "rgba(20,10,20,0.35)"; c.lineWidth = 1.5; c.stroke();
  }
}, [1, 1], { worldMap: 2.0, bumpScale: 3.0, pattern: "stone", detail: 0.25, gradient: 0.2, rough: 0.85 });

// ------------------------------------------------------------------ canvas signs (opaque boards)
const signCache = new Map<string, THREE.MeshStandardMaterial>();
/** opaque lit sign board: draw(c, w, h) on a canvas; emissive > 0 for LED boards */
export function board(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, emissive = 0) {
  let m = signCache.get(key);
  if (!m) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    draw(cv.getContext("2d")!, w, h);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, metalness: 0, emissive: new THREE.Color(emissive ? "#ffffff" : "#000000"), emissiveMap: emissive ? t : null, emissiveIntensity: emissive });
    signCache.set(key, m);
  }
  return m;
}
/** fit text to a width */
export function fitText(c: CanvasRenderingContext2D, text: string, maxW: number, size: number, font: (s: number) => string) {
  let s = size; c.font = font(s); while (c.measureText(text).width > maxW && s > 8) { s -= 2; c.font = font(s); } return s;
}
/** shop sign: cream board, dark frame, serif lettering */
export const shopSign = (text: string, bg = "#efe4c8", fg = "#2a2430") => board(`shop|${text}|${bg}|${fg}`, 1024, 200, (c, w, h) => {
  c.fillStyle = T("#3a2a26"); c.fillRect(0, 0, w, h);
  c.fillStyle = T(bg); c.fillRect(12, 12, w - 24, h - 24);
  c.strokeStyle = T("#8a6a3a"); c.lineWidth = 4; c.strokeRect(26, 26, w - 52, h - 52);
  c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle";
  fitText(c, text, w - 120, 128, (s) => `bold italic ${s}px "DejaVu Serif", serif`);
  c.fillText(text, w / 2, h / 2 + 6);
});

// ------------------------------------------------------------------ common materials
export const MAT = {
  timber: () => paint("#5a3a2a", { pattern: "wood", rough: 0.85 }),
  timberDark: () => paint("#3e2a24", { pattern: "wood", rough: 0.85 }),
  frame: () => paint("#f2ede0", { rough: 0.8 }),
  glass: () => paint("#3a4a66", { rough: 0.45, sheen: 0.25, pattern: "glass" }),
  glassShop: () => paint("#4a5a74", { rough: 0.45, sheen: 0.3, pattern: "glass" }),
  stoneBase: () => paint("#9a8e7c", { pattern: "stone" }),
  sandstone: () => paint("#c2a27a", { pattern: "stone" }),
  door: () => paint("#6a4a34", { pattern: "wood" }),
  ironDark: () => paint("#2e3a3a", { rough: 0.7 }),
  curb: () => paint("#9a96a0", { pattern: "stone" }),
  concrete: () => paint("#a8a49c", { pattern: "stone" }),
  white: () => paint("#ecebe4", { rough: 0.85 }),
  lineYellowish: () => paint("#e8e2c8", { rough: 0.85 }),
};
