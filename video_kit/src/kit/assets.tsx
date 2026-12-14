// KIT asset loader — owned by the street agent.
// Loads CC0 GLB models from public/kit/<pack>/<model>.glb deterministically under Remotion and restyles
// them to the channel look.
//
//   <KitModel name="kenney-train/train-electric-city-a" p={[0, 0, 0]} rot={Math.PI / 2} s={3.6} />
//   <KitModel name="kenney-nature/tree_oak" p={[4, 0, -2]} s={5} tint="#c8d8b0" />
//   <KitModel name="kenney-car/sedan" p={[...]} s={2.4} recolor={{ "#e05050": "#6a8aa8" }} />
//
// Determinism: every <KitModel> holds a delayRender() handle until its GLB is parsed, mounted AND drawn
// (we call R3F's advance() ourselves — @remotion/three renders with frameloop "never", so a model that
// arrives after the frame was drawn would otherwise be missing from the still). Parsed scenes are cached
// per browser tab; each instance is a cheap clone (geometry + materials shared).
//
// Look (PLAYBOOK §17/§21A): all materials become matte, opaque MeshStandardMaterial (no glossy/metal,
// never transparent → the outline pass sees every model as an occluder). Kenney's colormap textures are
// re-painted once per pack: desaturated, darks pulled to navy, whites to warm off-white (materials/tone),
// so the comic hero's red/yellow stays the most saturated thing on screen.
import * as THREE from "three";
import React, { useRef, useEffect, useMemo, useState } from "react";
import { useThree } from "@react-three/fiber";
import { continueRender, delayRender, cancelRender, staticFile } from "remotion";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { tone } from "../materials";
import { KIT_CATALOGUE, KIT_NAMES } from "./catalogue";

export { KIT_CATALOGUE, KIT_NAMES };
export type KitName = keyof typeof KIT_CATALOGUE | string;
type V3 = [number, number, number];

// ------------------------------------------------------------------ loading + cache
const loader = new GLTFLoader();
const pending = new Map<string, Promise<THREE.Group>>();
const ready = new Map<string, THREE.Group>();

export const kitUrl = (name: string) => staticFile(`kit/${name}.glb`);

/** start (or join) loading a model; resolves with the prepared (but un-restyled) source scene */
export function loadKit(name: string): Promise<THREE.Group> {
  let p = pending.get(name);
  if (!p) {
    p = new Promise<THREE.Group>((res, rej) => loader.load(kitUrl(name), (g) => {
      const root = g.scene;
      root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
      ready.set(name, root); res(root);
    }, undefined, (e) => rej(new Error(`kit model ${name}: ${String((e as any)?.message ?? e)}`))));
    pending.set(name, p);
  }
  return p;
}

/** hook: the source scene of a model (null until loaded). Blocks the Remotion frame until it is drawn. */
export function useKit(name: string): THREE.Group | null {
  const advance = useThree((s) => s.advance);
  const [handle] = useState(() => (ready.has(name) ? null : delayRender(`kit model ${name}`, { timeoutInMilliseconds: 240000 })));
  const [, setTick] = useState(0);
  const obj = ready.get(name) ?? null;
  const released = useRef(false);
  const release = () => { if (handle && !released.current) { released.current = true; continueRender(handle); } };
  useEffect(() => {
    if (!handle) return;
    let alive = true;
    loadKit(name).then(() => { if (alive) setTick((x) => x + 1); }).catch((e) => cancelRender(e));
    // unmounted before the model arrived (e.g. a car that only appears in some frames): never leave the frame blocked
    return () => { alive = false; release(); };
  }, [name, handle]);
  useEffect(() => { // model mounted -> draw the frame again, then release the still
    if (!handle || !obj) return;
    advance(performance.now());
    release();
  }, [obj, handle, advance]);
  return obj;
}

/** preload many models with ONE delayRender (optional; <KitModel> also works without it) */
export const KitPreload: React.FC<{ names: string[] }> = ({ names }) => {
  const advance = useThree((s) => s.advance);
  const [handle] = useState(() => (names.every((n) => ready.has(n)) ? null : delayRender(`kit preload (${names.length})`, { timeoutInMilliseconds: 240000 })));
  useEffect(() => {
    if (!handle) return;
    Promise.all(names.map(loadKit)).then(() => { advance(performance.now()); continueRender(handle); }).catch((e) => cancelRender(e));
  }, [handle]);
  return null;
};

// ------------------------------------------------------------------ restyle
export type Restyle = {
  /** multiply colour (applied after the palette remap) */ tint?: string;
  /** swap colour families in the model's colormap: { "#d84040": "#c03028" } keeps the shading gradient */
  recolor?: Record<string, string>;
  /** lightness window for neutral (grey/white) recolor keys (default 0.4; smaller = only greys close to the key) */
  recolorTol?: number;
  /** saturation multiplier on top of the palette remap (default 1) */ sat?: number;
  /** extra brightness multiplier (default 1) */ bright?: number;
  /** skip the palette remap (keep Kenney's original colours) */ raw?: boolean;
};

const matCache = new Map<string, THREE.Material>();
const texCache = new Map<string, THREE.Texture>();
const hsl = { h: 0, s: 0, l: 0 };
const _c = new THREE.Color(), _d = new THREE.Color();
const hueDist = (a: number, b: number) => { const d = Math.abs(a - b) % 1; return Math.min(d, 1 - d); };

function remapColor(r: number, g: number, b: number, o: Restyle, rules: Rule[]): [number, number, number] {
  _c.setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
  _c.getHSL(hsl, THREE.SRGBColorSpace);
  const C = (Math.max(r, g, b) - Math.min(r, g, b)) / 255, V = Math.max(r, g, b) / 255;
  for (const R of rules) { // recolor: same hue family (or both near-neutral, by chroma) → target colour, keep relative lightness
    const hit = R.neutral ? C < 0.16 && Math.abs(V - R.v) < (o.recolorTol ?? 0.4) : C > 0.15 && hueDist(hsl.h, R.h) < 0.045 && Math.abs(hsl.l - R.l) < 0.35;
    if (hit) { const tl = { h: 0, s: 0, l: 0 }; R.to.getHSL(tl, THREE.SRGBColorSpace); _c.setHSL(tl.h, tl.s, THREE.MathUtils.clamp(tl.l + (hsl.l - R.l) * 0.9, 0.03, 0.95), THREE.SRGBColorSpace); break; }
  }
  const out = o.raw ? _c : tone(_c);
  if (o.sat !== undefined && o.sat !== 1) { out.getHSL(hsl, THREE.SRGBColorSpace); out.setHSL(hsl.h, Math.min(1, hsl.s * o.sat), hsl.l, THREE.SRGBColorSpace); }
  const k = o.bright ?? 1;
  out.getRGB(_d, THREE.SRGBColorSpace);
  return [Math.min(255, _d.r * 255 * k), Math.min(255, _d.g * 255 * k), Math.min(255, _d.b * 255 * k)];
}
type Rule = { h: number; s: number; l: number; v: number; neutral: boolean; to: THREE.Color };
const rulesOf = (o: Restyle): Rule[] => Object.entries(o.recolor ?? {}).map(([f, t]) => {
  const c = new THREE.Color(f); const x = { h: 0, s: 0, l: 0 }; c.getHSL(x, THREE.SRGBColorSpace);
  const rgb = c.clone().convertLinearToSRGB(); const mx = Math.max(rgb.r, rgb.g, rgb.b), mn = Math.min(rgb.r, rgb.g, rgb.b);
  return { ...x, v: mx, neutral: mx - mn < 0.12, to: new THREE.Color(t) };
});

/** re-paint a colormap texture once per (image, restyle) */
function restyleTex(src: THREE.Texture, o: Restyle, key: string): THREE.Texture {
  const k = `${src.uuid}|${key}`;
  let t = texCache.get(k);
  if (t) return t;
  const img = src.image as CanvasImageSource & { width: number; height: number };
  const cv = document.createElement("canvas"); cv.width = img.width; cv.height = img.height;
  const c = cv.getContext("2d", { willReadFrequently: true })!; c.drawImage(img, 0, 0);
  const id = c.getImageData(0, 0, cv.width, cv.height); const d = id.data;
  const memo = new Map<number, [number, number, number]>(); const rules = rulesOf(o);
  for (let i = 0; i < d.length; i += 4) {
    const key2 = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
    let v = memo.get(key2); if (!v) { v = remapColor(d[i], d[i + 1], d[i + 2], o, rules); memo.set(key2, v); }
    d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = 255;
  }
  c.putImageData(id, 0, 0);
  t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.flipY = src.flipY; t.wrapS = src.wrapS; t.wrapT = src.wrapT;
  // colormap atlases: no mipmaps (mips would bleed neighbouring swatches into each other at distance)
  t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4;
  texCache.set(k, t);
  return t;
}

/** matte, opaque, palette-mapped replacement for a GLB material */
export function restyleMaterial(src: THREE.Material, o: Restyle = {}): THREE.Material {
  const key = JSON.stringify(o);
  const k = `${src.uuid}|${key}`;
  let m = matCache.get(k);
  if (m) return m;
  const s = src as THREE.MeshStandardMaterial;
  const nm = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, transparent: false, opacity: 1, side: THREE.FrontSide });
  if (s.map) { nm.map = restyleTex(s.map, o, key); nm.color.set("#ffffff"); }
  else { // flat-coloured material (nature kit): palette-map the base colour
    const col = s.color ? s.color.clone() : new THREE.Color("#cccccc");
    const v = remapColor(Math.round(col.clone().convertLinearToSRGB().r * 255), Math.round(col.clone().convertLinearToSRGB().g * 255), Math.round(col.clone().convertLinearToSRGB().b * 255), o, rulesOf(o));
    nm.color.setRGB(v[0] / 255, v[1] / 255, v[2] / 255, THREE.SRGBColorSpace);
  }
  if (o.tint) nm.color.multiply(new THREE.Color(o.tint));
  nm.name = `kit:${s.name}`;
  matCache.set(k, nm);
  return nm;
}

// ------------------------------------------------------------------ component
export type KitModelProps = Restyle & {
  name: string;
  p?: V3;
  /** yaw (radians) or full euler */ rot?: number | V3;
  /** uniform scale or per-axis */ s?: number | V3;
  shadow?: boolean;
  /** anchor: "base" (default, model origin as authored) or "center-bottom" (centre x/z on the bbox, y=0 at its bottom) */
  anchor?: "base" | "center-bottom";
};

/** One restyled GLB instance. */
export const KitModel: React.FC<KitModelProps> = ({ name, p = [0, 0, 0], rot = 0, s = 1, shadow = true, anchor = "base", ...restyle }) => {
  const src = useKit(name);
  const rk = JSON.stringify(restyle);
  const obj = useMemo(() => {
    if (!src) return null;
    const o = src.clone(true);
    o.traverse((x) => {
      const m = x as THREE.Mesh; if (!m.isMesh) return;
      const sm = m.material as THREE.Material | THREE.Material[]; // the clone still shares the source's original materials
      m.material = Array.isArray(sm) ? sm.map((q) => restyleMaterial(q, restyle)) : restyleMaterial(sm, restyle);
      m.castShadow = shadow; m.receiveShadow = true;
    });
    return o;
  }, [src, rk, shadow]);
  if (!obj) return null;
  const r: V3 = typeof rot === "number" ? [0, rot, 0] : rot;
  const sc: V3 = typeof s === "number" ? [s, s, s] : s;
  const bb = KIT_CATALOGUE[name];
  const off: V3 = anchor === "center-bottom" && bb ? [-(bb[0] + bb[3] / 2), -bb[1], -(bb[2] + bb[5] / 2)] : [0, 0, 0];
  return <group position={p} rotation={r} scale={sc}><primitive object={obj} position={off} /></group>;
};

/** model size in world units at scale s (from the catalogue) */
export const kitSize = (name: string, s = 1): V3 => { const b = KIT_CATALOGUE[name]; return b ? [b[3] * s, b[4] * s, b[5] * s] : [1, 1, 1]; };
