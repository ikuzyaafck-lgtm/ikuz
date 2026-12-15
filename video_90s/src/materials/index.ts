import { getInputProps } from "remotion";
// MATERIALS — owned by the "materials" agent.
// Every surface in the world gets its material from here, so look-dev is in one place.
//
// Look: soft, stylised "premium" 3D — painted gradients, subtle surface noise, micro bump,
// wood grain, brick variation, fabric weave, brushed metal with soft specular, glass highlights.
// Everything is deterministic (seeded) and textures are ≤512 px and cached.
//
// Surface detail is added in the shader from WORLD position (no dependence on UVs, so stretched
// box faces still get even-sized detail): a seeded tileable noise texture is sampled triplanar
// at two scales → albedo mottling + large painted blotches, a soft height gradient, roughness
// variation and a bump-perturbed normal. A cheap rim term gives the clay/"sheen" look.
import * as THREE from "three";

const cache = new Map<string, any>();

// ───────────────────────── deterministic random ─────────────────────────
function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hashStr(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rnd(i: number) { const x = Math.sin(i * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); }

// ───────────────────────── palette remap (STYLE_RULES P3) ─────────────────────────
// Reference: muted mid-tones, navy/indigo darks (B > R), warm off-white lights, orange accents.
const NAVY_H = 0.655, WARM_H = 0.095;
/** Map an input albedo to the reference palette: desaturate, push darks to navy, lights to warm off-white. */
export function tone(color: string | THREE.Color, strength = 1): THREE.Color {
  const c = new THREE.Color(color as any); const hsl = { h: 0, s: 0, l: 0 }; c.getHSL(hsl, THREE.SRGBColorSpace);
  let { h, s, l } = hsl;
  const isOrange = h > 0.03 && h < 0.13 && s > 0.6; // keep orange accents punchy
  s *= isOrange ? 0.88 : 0.7;
  if (h > 0.18 && h < 0.48) { s *= 0.8; h += (0.44 - h) * 0.12; } // greens → muted, slightly teal
  if (l < 0.3) { // darks → navy / indigo, never neutral black
    const w = ((0.3 - l) / 0.3) * 0.75;
    const dh = ((NAVY_H - h + 1.5) % 1) - 0.5; h = (h + dh * w + 1) % 1;
    s = s * (1 - w) + Math.max(s, 0.32) * w; l = Math.max(l, 0.045);
  }
  if (l > 0.75 && s < 0.35) { // lights → warm off-white
    const w = Math.min(1, (l - 0.75) / 0.15) * 0.8;
    const dh = ((WARM_H - h + 1.5) % 1) - 0.5; h = (h + dh * w + 1) % 1;
    s = s * (1 - w) + Math.max(s, 0.38) * w; l = Math.min(l, 0.9);
  }
  const out = new THREE.Color().setHSL(h, s, l, THREE.SRGBColorSpace);
  return strength >= 1 ? out : new THREE.Color(color as any).lerp(out, strength);
}

// ───────────────────────── shared noise texture ─────────────────────────
// 256² tileable RGBA: R = fine value-noise fbm, G = cellular-ish blotches, B = streaks (grain/brushed), A = speckle.
function noiseTexture(): THREE.DataTexture {
  if (cache.has("noiseTex")) return cache.get("noiseTex");
  const N = 256, r = mulberry(1940);
  const grid = (g: number) => { const a = new Float32Array(g * g); for (let i = 0; i < a.length; i++) a[i] = r(); return a; };
  const sample = (a: Float32Array, g: number, x: number, y: number) => {
    const fx = (x / N) * g, fy = (y / N) * g; const x0 = Math.floor(fx), y0 = Math.floor(fy); const tx = fx - x0, ty = fy - y0;
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const v = (i: number, j: number) => a[((j % g + g) % g) * g + ((i % g + g) % g)];
    return (v(x0, y0) * (1 - sx) + v(x0 + 1, y0) * sx) * (1 - sy) + (v(x0, y0 + 1) * (1 - sx) + v(x0 + 1, y0 + 1) * sx) * sy;
  };
  const octs = [4, 8, 16, 32, 64].map((g) => [g, grid(g)] as const);
  const big = [3, 6].map((g) => [g, grid(g)] as const);
  const streak = grid(128);
  const data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let f = 0, amp = 0.5, tot = 0; for (const [g, a] of octs) { f += sample(a, g, x, y) * amp; tot += amp; amp *= 0.55; } f /= tot;
    let b = sample(big[0][1], 3, x, y) * 0.65 + sample(big[1][1], 6, x, y) * 0.35;
    // streaks: stretched noise along x (wood grain / brushed metal)
    const s = sample(streak, 128, x * 0.06, y) * 0.6 + sample(octs[3][1], 32, x * 0.25, y) * 0.4;
    const i = (y * N + x) * 4;
    data[i] = Math.round(Math.min(1, Math.max(0, (f - 0.5) * 1.8 + 0.5)) * 255);
    data[i + 1] = Math.round(Math.min(1, Math.max(0, (b - 0.5) * 1.8 + 0.5)) * 255);
    data[i + 2] = Math.round(s * 255);
    data[i + 3] = Math.round(r() * 255);
  }
  const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true;
  cache.set("noiseTex", t); return t;
}

// ───────────────────────── shader injection ─────────────────────────
export type Pattern = "paint" | "wood" | "metal" | "fabric" | "stone" | "glass" | "plaster" | "none";
const PATTERN_ID: Record<Pattern, number> = { none: 0, paint: 1, wood: 2, metal: 3, fabric: 4, stone: 5, glass: 6, plaster: 7 };

interface Detail {
  pattern?: Pattern;
  /** albedo variation amount (0..1) */ detail?: number;
  /** bump strength */ bump?: number;
  /** metres per noise tile (fine layer) */ scale?: number;
  /** rim/sheen strength */ sheen?: number;
  /** vertical painted gradient strength */ gradient?: number;
  /** world-space projection of the material's own map (metres per tile); 0 = use UVs */ worldMap?: number;
}

const VERT_PARS = `
varying vec3 vMatWPos;
varying vec3 vMatWNrm;
`;
const VERT_MAIN = `
vMatWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
vMatWNrm = normalize(mat3(modelMatrix) * objectNormal);
`;
const FRAG_PARS = `
uniform sampler2D uNoise;
uniform vec4 uMatA; // detail, bump, scale, sheen
uniform vec4 uMatB; // pattern, gradient, worldMap, seed
uniform vec4 uMatC; // texture-luminance bump height (m)
varying vec3 vMatWPos;
varying vec3 vMatWNrm;
vec3 triW(vec3 n){ vec3 w = pow(abs(n), vec3(4.0)); return w / (w.x + w.y + w.z + 1e-4); }
vec4 tri(vec3 p, vec3 w){
  return texture2D(uNoise, p.zy) * w.x + texture2D(uNoise, p.xz) * w.y + texture2D(uNoise, p.xy) * w.z;
}
// grain/brushed streaks run horizontally on walls and along x/z on floors
float triStreak(vec3 p, vec3 w){
  return texture2D(uNoise, p.zy * vec2(1.0, 3.0)).b * w.x + texture2D(uNoise, p.xz * vec2(1.0, 3.0)).b * w.y + texture2D(uNoise, p.xy * vec2(1.0, 3.0)).b * w.z;
}
vec2 worldUV(vec3 p, vec3 n){
  vec3 a = abs(n);
  if (a.y >= a.x && a.y >= a.z) return p.xz;
  if (a.x >= a.z) return vec2(p.z, p.y);
  return p.xy;
}
`;
// computed once, used by map / albedo / roughness / normal / emissive chunks
const FRAG_SETUP = `
vec3 mW = triW(vMatWNrm);
vec3 mP = vMatWPos / uMatA.z + uMatB.w;
vec4 nFine = tri(mP, mW);
vec4 nBig = tri(mP * 0.16, mW);
float pat = uMatB.x;
float mTexH = 0.0;
float mStreak = (pat > 0.5 && pat < 3.5) ? triStreak(mP * 0.5, mW) : 0.5;
float mH = nFine.r;                                       // height field for bump
if (pat > 0.5 && pat < 1.5) mH = mix(nFine.r, mStreak, 0.35);    // painted: faint brush strokes
if (pat > 1.5 && pat < 2.5) mH = mix(nFine.r, mStreak, 0.75);       // wood grain
else if (pat > 2.5 && pat < 3.5) mH = nBig.g * 0.6 + nFine.r * 0.3 + mStreak * 0.1; // soft hammered/brushed metal
else if (pat > 3.5 && pat < 4.5) {                       // fabric weave
  vec2 q = worldUV(vMatWPos, vMatWNrm) * 90.0;
  mH = 0.5 + 0.25 * (sin(q.x) * sin(q.y)) + (nFine.a - 0.5) * 0.3;
}
else if (pat > 4.5 && pat < 5.5) mH = mix(nFine.r, nFine.a, 0.35);  // stone / speckle
else if (pat > 5.5 && pat < 6.5) mH = 0.5 + (nBig.g - 0.5) * 0.2;   // glass: almost flat
`;
const FRAG_MAP_WORLD = `
#ifdef USE_MAP
  vec2 mUV = (uMatB.z > 0.0) ? worldUV(vMatWPos, vMatWNrm) / uMatB.z : vMapUv;
  vec4 sampledDiffuseColor = texture2D( map, mUV );
  diffuseColor *= sampledDiffuseColor;
  mTexH = dot(sampledDiffuseColor.rgb, vec3(0.3, 0.55, 0.15));
#endif
`;
const FRAG_ALBEDO = `
{
  float d = uMatA.x;
  // painted look: large soft blotches + fine mottling + speckle
  float v = (nBig.g - 0.5) * 0.55 + (nFine.r - 0.5) * 0.6 + (nFine.a - 0.5) * 0.12 + (mStreak - 0.5) * 0.3;
  if (pat > 1.5 && pat < 2.5) v = (mStreak - 0.5) * 1.1 + (nBig.g - 0.5) * 0.4;
  if (pat > 2.5 && pat < 3.5) v = (mStreak - 0.5) * 0.3 + (nBig.g - 0.5) * 0.5 + (nFine.r - 0.5) * 0.2;
  if (pat > 3.5 && pat < 4.5) v = (mH - 0.5) * 0.9 + (nBig.g - 0.5) * 0.4;
  diffuseColor.rgb *= clamp(1.0 + v * d, 0.55, 1.45);
  // slight hue drift in the blotches (warm ↔ cool) — painted, not plastic
  diffuseColor.rgb *= mix(vec3(1.0), vec3(1.04, 1.0, 0.95), clamp((nBig.g - 0.5) * 2.0, -1.0, 1.0) * d * 0.6 + 0.0);
  // soft vertical gradient: darker, cooler toward the ground (ambient occlusion feel)
  float g = smoothstep(-0.2, 2.6, vMatWPos.y - floor(vMatWPos.y / 40.0) * 40.0);
  diffuseColor.rgb *= mix(vec3(1.0 - 0.28 * uMatB.y, 1.0 - 0.24 * uMatB.y, 1.0 - 0.16 * uMatB.y), vec3(1.0), g);
}
`;
const FRAG_ROUGH = `
roughnessFactor = clamp(roughnessFactor * (0.86 + 0.28 * nFine.r) + (nBig.g - 0.5) * 0.08, 0.04, 1.0);
`;
const FRAG_NORMAL = `
{
  if (uMatA.y + uMatC.x > 0.0) {
    float hh = mH * uMatA.y + mTexH * uMatC.x;
    vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
    float hx = dFdx(hh), hy = dFdy(hh);
    vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx);
    float det = dot(dpx, r1);
    vec3 grad = sign(det) * (hx * r1 + hy * r2);
    normal = normalize(abs(det) * normal - grad);
  }
}
`;
const FRAG_RIM = `
{
  float ndv = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
  float rim = pow(1.0 - ndv, 3.0);
  totalEmissiveRadiance += diffuseColor.rgb * rim * uMatA.w;
}
`;

/** ART look: cel shading — direct light quantised into flat bands (light / half / shadow) */
const FRAG_TOON = `
{
  vec3 dcT = max(diffuseColor.rgb, vec3(0.03));
  float lT = dot(reflectedLight.directDiffuse / dcT, vec3(0.299, 0.587, 0.114));
  float st = 0.55;                      // band width in irradiance units
  float x = lT / st, fx = floor(x), fr = x - fx;
  float qT = (fx + smoothstep(0.42, 0.58, fr)) * st;
  reflectedLight.directDiffuse *= qT / max(lT, 1e-4);
  reflectedLight.directSpecular *= 0.35;
}
`;
const TOON = !!(getInputProps() as any).art && !(getInputProps() as any).night; // banding is calibrated for daylight; at night it crushes to black
function inject(m: THREE.MeshStandardMaterial, d: Required<Detail>, seed: number, texBump = 0) {
  const uC = { value: new THREE.Vector4(texBump, 0, 0, 0) };
  const uA = { value: new THREE.Vector4(d.detail, d.bump, d.scale, d.sheen) };
  const uB = { value: new THREE.Vector4(PATTERN_ID[d.pattern], d.gradient, d.worldMap, (seed % 97) * 0.137) };
  m.userData.matUniforms = { uMatA: uA, uMatB: uB };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNoise = { value: noiseTexture() }; sh.uniforms.uMatA = uA; sh.uniforms.uMatB = uB; sh.uniforms.uMatC = uC;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\n" + VERT_PARS)
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\n" + VERT_MAIN);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\n" + FRAG_PARS)
      .replace("#include <map_fragment>", FRAG_SETUP + FRAG_MAP_WORLD + FRAG_ALBEDO)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n" + FRAG_ROUGH)
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" + FRAG_NORMAL)
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n");
    // rim needs the final normal → append right before lighting accumulation output
    sh.fragmentShader = sh.fragmentShader.replace("#include <lights_fragment_begin>", FRAG_RIM + "\n#include <lights_fragment_begin>");
    if (TOON) sh.fragmentShader = sh.fragmentShader.replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n" + FRAG_TOON);
  };
  m.customProgramCacheKey = () => (TOON ? "matPaintedToon" : "matPainted1");
  return m;
}

const DEFAULTS: Record<Pattern, Omit<Required<Detail>, "pattern" | "worldMap">> = {
  none: { detail: 0, bump: 0, scale: 1, sheen: 0, gradient: 0 },
  paint: { detail: 0.46, bump: 0.02, scale: 1.1, sheen: 0.1, gradient: 0.45 },
  plaster: { detail: 0.5, bump: 0.028, scale: 1.0, sheen: 0.06, gradient: 0.8 },
  wood: { detail: 0.45, bump: 0.018, scale: 1.4, sheen: 0.08, gradient: 0.6 },
  metal: { detail: 0.22, bump: 0.004, scale: 1.0, sheen: 0.14, gradient: 0.45 },
  fabric: { detail: 0.28, bump: 0.01, scale: 1.4, sheen: 0.18, gradient: 0.6 },
  stone: { detail: 0.42, bump: 0.025, scale: 1.0, sheen: 0.05, gradient: 0.8 },
  glass: { detail: 0.06, bump: 0.002, scale: 2.0, sheen: 0.35, gradient: 0.2 },
};

type PaintOpts = {
  rough?: number; metal?: number; emissive?: string; emissiveIntensity?: number;
  /** surface character; auto-picked from rough/metal when omitted */ pattern?: Pattern;
  detail?: number; bump?: number; scale?: number; sheen?: number; gradient?: number;
  /** skip palette remap (use the exact colour) */ raw?: boolean;
  transparent?: boolean; opacity?: number;
};

function autoPattern(o: PaintOpts): Pattern {
  if (o.pattern) return o.pattern;
  const metal = o.metal ?? 0, rough = o.rough ?? 0.85;
  if (rough <= 0.2 && metal < 0.5) return "glass";
  if (metal >= 0.3) return "metal";
  return "paint";
}

/** Soft "painted" PBR surface: palette-mapped albedo, painted noise/gradient, micro bump, roughness variation, rim sheen. */
/** "art" look: clean, flat, hand-painted surfaces (no procedural speckle/bump) */
const ARTK = (getInputProps() as any).art ? 0.15 : 1;
export function paint(color: string, opts: PaintOpts = {}) {
  const key = `paint|${color}|${JSON.stringify(opts)}`;
  if (!cache.has(key)) {
    const pattern = autoPattern(opts); const D = DEFAULTS[pattern];
    const metal = opts.metal ?? 0;
    // energy-conserving roughness: painted 0.6–0.9, metal keeps a soft (not mirror) highlight
    let rough = opts.rough ?? 0.82;
    if (pattern === "paint" || pattern === "plaster" || pattern === "fabric" || pattern === "wood") rough = Math.min(0.92, Math.max(0.6, rough));
    if (pattern === "metal") rough = Math.max(0.32, rough);
    const col = opts.raw ? new THREE.Color(color) : tone(color);
    const m = new THREE.MeshStandardMaterial({
      color: col, roughness: rough, metalness: pattern === "metal" ? Math.min(metal, 0.75) : metal,
      emissive: new THREE.Color(opts.emissive ?? "#000000"), emissiveIntensity: opts.emissiveIntensity ?? 1,
      envMapIntensity: 1,
    });
    if (pattern === "glass") { m.roughness = Math.max(0.12, opts.rough ?? 0.15); m.color = col.clone().lerp(new THREE.Color("#dfe9f2"), 0.25); }
    if (opts.transparent) { m.transparent = true; m.opacity = opts.opacity ?? 0.5; }
    inject(m, {
      pattern, worldMap: 0,
      detail: (opts.detail ?? D.detail) * ARTK, bump: (opts.bump ?? D.bump) * ARTK, scale: opts.scale ?? D.scale,
      sheen: opts.sheen ?? D.sheen, gradient: opts.gradient ?? D.gradient,
    }, hashStr(color));
    cache.set(key, m);
  }
  return cache.get(key)! as THREE.MeshStandardMaterial;
}

/** Convenience surfaces (all go through paint()). */
export const metal = (color = "#8a93a0", rough = 0.4) => paint(color, { metal: 0.7, rough, pattern: "metal" });
export const fabric = (color = "#a04a3a") => paint(color, { rough: 0.9, pattern: "fabric" });
export const wood = (color = "#8a5a34") => paint(color, { rough: 0.75, pattern: "wood" });
export const plaster = (color = "#d8cdb8") => paint(color, { rough: 0.9, pattern: "plaster" });
export const stone = (color = "#7a7a80") => paint(color, { rough: 0.9, pattern: "stone" });
/** Glass: cool tint, soft highlight and fresnel rim; optionally see-through. */
export const glass = (color = "#9ed0e6", opacity = 1) => paint(color, { rough: 0.12, metal: 0.1, pattern: "glass", transparent: opacity < 1, opacity });

/** Self-lit material for windows, lamps, fire, radar screens (feeds bloom).
 *  Intensity is soft-compressed so big values bloom with colour instead of clipping to white blobs;
 *  the surface falls off slightly toward silhouettes (rounded lamp look) and carries a faint noise. */
export function glow(color: string, intensity = 2.5) {
  const key = `glow|${color}|${intensity}`;
  if (!cache.has(key)) {
    const c = new THREE.Color(color); const hsl = { h: 0, s: 0, l: 0 }; c.getHSL(hsl, THREE.SRGBColorSpace);
    c.setHSL(hsl.h, hsl.s * 0.85, Math.min(hsl.l, 0.72), THREE.SRGBColorSpace); // keep hue: no pure white core
    const I = 2.0 * (1 - Math.exp(-intensity / 2.0)) + 0.06 * intensity; // 0.9→0.78, 2.5→1.58, 4→1.97
    const m = new THREE.MeshStandardMaterial({ color: "#000000", emissive: c, emissiveIntensity: I, roughness: 1 });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uNoise = { value: noiseTexture() };
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\n" + VERT_PARS)
        .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\n" + VERT_MAIN);
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform sampler2D uNoise;\n" + VERT_PARS)
        .replace("#include <lights_fragment_begin>", `{
          float ndv = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
          vec3 w = pow(abs(vMatWNrm), vec3(4.0)); w /= (w.x + w.y + w.z + 1e-4);
          vec3 p = vMatWPos * 0.6;
          float n = texture2D(uNoise, p.zy).r * w.x + texture2D(uNoise, p.xz).r * w.y + texture2D(uNoise, p.xy).r * w.z;
          totalEmissiveRadiance *= mix(0.6, 1.0, pow(ndv, 0.6)) * (0.9 + 0.2 * n);
        }
        #include <lights_fragment_begin>`);
    };
    m.customProgramCacheKey = () => "matGlow1";
    cache.set(key, m);
  }
  return cache.get(key)! as THREE.MeshStandardMaterial;
}

export interface CanvasTexOpts extends Detail {
  /** bump from the texture's luminance (1 ≈ 5 mm relief) */ bumpScale?: number;
  rough?: number; metal?: number;
}

/** Canvas-generated texture (planks, bricks, newsprint...) — deterministic.
 *  Optional 6th arg adds world-space projection, a luminance bump map and the painted detail layer. */
export function canvasTexture(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, repeat: [number, number] = [1, 1], o: CanvasTexOpts = {}) {
  const k = `tex|${key}`;
  if (!cache.has(k)) {
    const cv = document.createElement("canvas"); cv.width = Math.min(512, w); cv.height = Math.min(512, h);
    const ctx = cv.getContext("2d")!; if (cv.width !== w || cv.height !== h) ctx.scale(cv.width / w, cv.height / h); draw(ctx);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]);
    t.anisotropy = 4;
    const m = new THREE.MeshStandardMaterial({ map: t, roughness: o.rough ?? 0.88, metalness: o.metal ?? 0 });
    const pattern = o.pattern ?? "paint"; const D = DEFAULTS[pattern];
    inject(m, {
      pattern, worldMap: o.worldMap ?? 0,
      detail: (o.detail ?? D.detail * 0.6) * ARTK, bump: (o.bump ?? D.bump * 0.7) * ARTK, scale: o.scale ?? D.scale,
      sheen: o.sheen ?? D.sheen * 0.7, gradient: o.gradient ?? D.gradient * 0.7,
    }, hashStr(key), (o.bumpScale ?? 0) * 0.005);
    cache.set(k, m);
  }
  return cache.get(k)! as THREE.MeshStandardMaterial;
}

// ───────────────────────── canvas helpers ─────────────────────────
/** HSL offset in sRGB (perceptual) space — Color.offsetHSL works in linear and blows up darks. */
function shade(c: THREE.Color, dh: number, ds: number, dl: number) {
  const o = { h: 0, s: 0, l: 0 }; c.getHSL(o, THREE.SRGBColorSpace);
  return new THREE.Color().setHSL((o.h + dh + 1) % 1, Math.min(1, Math.max(0, o.s + ds)), Math.min(1, Math.max(0, o.l + dl)), THREE.SRGBColorSpace);
}
const hex = (c: THREE.Color) => `#${c.getHexString()}`;
function speckle(c: CanvasRenderingContext2D, W: number, H: number, n: number, r: () => number, light: string, dark: string, maxA = 0.12, size = 2) {
  for (let i = 0; i < n; i++) { c.fillStyle = r() > 0.5 ? light : dark; c.globalAlpha = r() * maxA; const s = size * (0.5 + r()); c.fillRect(r() * W, r() * H, s, s); }
  c.globalAlpha = 1;
}
/** soft blotches: big radial gradients for the painted variation */
function blotches(c: CanvasRenderingContext2D, W: number, H: number, n: number, r: () => number, cols: string[], maxA = 0.18) {
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * H, rad = (0.1 + r() * 0.3) * Math.max(W, H);
    for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) { // tileable
      const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rad);
      const col = cols[Math.floor(r() * cols.length)];
      g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)");
      c.globalAlpha = r() * maxA; c.fillStyle = g; c.fillRect(x + dx - rad, y + dy - rad, rad * 2, rad * 2);
    }
  }
  c.globalAlpha = 1;
}

// ───────────────────────── surfaces ─────────────────────────
/** Brick wall: varied bricks with per-brick gradient & chips, recessed mortar (bump), world-projected (≈1.1 m tile). */
export const brick = (base = "#9a4a36") => canvasTexture(`brick${base}`, 512, 512, (c) => {
  const r = mulberry(hashStr("brick" + base)); const B = tone(base, 0.75);
  c.fillStyle = hex(tone("#8a7f74", 0.6)); c.fillRect(0, 0, 512, 512); // mortar
  speckle(c, 512, 512, 4000, r, "#ffffff", "#000000", 0.18, 2);
  const rows = 12, cols = 5, bw = 512 / cols, bh = 512 / rows, gap = 5;
  for (let row = 0; row < rows; row++) for (let k = -1; k <= cols; k++) {
    const off = row % 2 ? bw / 2 : 0; const x = k * bw + off + gap / 2, y = row * bh + gap / 2, w = bw - gap, h = bh - gap;
    const col = shade(B, (r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.16);
    const g = c.createLinearGradient(x, y, x + w * 0.3, y + h);
    g.addColorStop(0, hex(shade(col, 0, 0, 0.06))); g.addColorStop(1, hex(shade(col, 0, 0, -0.07)));
    c.fillStyle = g; c.beginPath(); (c as any).roundRect ? (c as any).roundRect(x, y, w, h, 3) : c.rect(x, y, w, h); c.fill();
    c.fillStyle = "rgba(255,240,220,0.18)"; c.fillRect(x + 2, y + 1, w - 4, 2); // lit top edge
    c.fillStyle = "rgba(20,15,30,0.28)"; c.fillRect(x + 1, y + h - 3, w - 2, 3);  // shadowed bottom edge
    for (let i = 0; i < 40; i++) { c.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.12)"; c.fillRect(x + r() * w, y + r() * h, 1 + r() * 3, 1 + r() * 2); }
    if (r() < 0.3) { c.fillStyle = "rgba(30,20,30,0.35)"; c.beginPath(); c.arc(x + r() * w, y + (r() < 0.5 ? 2 : h - 2), 2 + r() * 4, 0, Math.PI * 2); c.fill(); } // chip
  }
  blotches(c, 512, 512, 8, r, ["#20203a", "#f0d0a0"], 0.14);
}, [1, 1], { worldMap: 2.2, bumpScale: 2.5, pattern: "stone", detail: 0.18, gradient: 0.9 });

/** Wooden floor: planks with grain lines, knots, gaps and nail heads (world-projected, ≈2.4 m tile). */
export const planks = (base = "#8a5a34") => canvasTexture(`planks${base}`, 512, 512, (c) => {
  const r = mulberry(hashStr("planks" + base)); const B = tone(base, 0.8); const n = 8, ph = 512 / n;
  for (let i = 0; i < n; i++) {
    const y = i * ph; const col = shade(B, (r() - 0.5) * 0.02, (r() - 0.5) * 0.08, (r() - 0.5) * 0.12);
    // plank segments with butt joints
    let x = -r() * 200;
    while (x < 512) {
      const len = 180 + r() * 220; const cc = shade(col, 0, 0, (r() - 0.5) * 0.06);
      const g = c.createLinearGradient(0, y, 0, y + ph); g.addColorStop(0, hex(shade(cc, 0, 0, 0.04))); g.addColorStop(1, hex(shade(cc, 0, 0, -0.05)));
      c.fillStyle = g; c.fillRect(x, y, len, ph);
      // grain
      for (let k = 0; k < 14; k++) {
        const gy = y + 3 + r() * (ph - 6), amp = 1 + r() * 3, fr = 0.01 + r() * 0.03, ph0 = r() * 6;
        c.strokeStyle = r() > 0.4 ? "rgba(40,20,10,0.22)" : "rgba(255,220,170,0.12)"; c.lineWidth = 0.6 + r() * 1.2;
        c.beginPath(); for (let xx = x; xx <= x + len; xx += 8) { const yy = gy + Math.sin(xx * fr + ph0) * amp; xx === x ? c.moveTo(xx, yy) : c.lineTo(xx, yy); } c.stroke();
      }
      if (r() < 0.5) { const kx = x + r() * len, ky = y + ph * (0.3 + r() * 0.4); c.strokeStyle = "rgba(50,25,10,0.4)"; c.lineWidth = 1.2; for (let q = 1; q < 4; q++) { c.beginPath(); c.ellipse(kx, ky, 3 * q + 2, 1.6 * q + 1, 0, 0, Math.PI * 2); c.stroke(); } }
      c.fillStyle = "rgba(20,10,15,0.55)"; c.fillRect(x + len - 1, y, 2, ph); // butt joint
      c.fillStyle = "rgba(30,30,40,0.6)"; c.beginPath(); c.arc(x + len - 9, y + 9, 1.8, 0, 7); c.arc(x + len - 9, y + ph - 9, 1.8, 0, 7); c.fill(); // nails
      x += len;
    }
    c.fillStyle = "rgba(15,8,15,0.35)"; c.fillRect(0, y, 512, 2); // gap
    c.fillStyle = "rgba(255,230,190,0.12)"; c.fillRect(0, y + 3, 512, 1.5);
  }
  blotches(c, 512, 512, 6, r, ["#1d1a30", "#ffd9a0"], 0.12);
}, [1, 1], { worldMap: 2.4, bumpScale: 2.0, pattern: "wood", detail: 0.12, gradient: 0.6, rough: 0.72 });

/** Tarmac: aggregate speckle, patches, cracks and oil stains (world-projected, ≈5 m tile). */
export const tarmac = () => canvasTexture("tarmac", 512, 512, (c) => {
  const r = mulberry(hashStr("tarmac"));
  c.fillStyle = hex(tone("#3d4450")); c.fillRect(0, 0, 512, 512);
  blotches(c, 512, 512, 14, r, ["#5a6272", "#262a3a", "#4a4a52"], 0.35);
  speckle(c, 512, 512, 9000, r, "#c8c8d0", "#101018", 0.22, 2);
  for (let i = 0; i < 5; i++) { // patches
    c.fillStyle = r() > 0.5 ? "rgba(20,22,34,0.25)" : "rgba(120,125,140,0.12)"; c.fillRect(r() * 512, r() * 512, 40 + r() * 120, 30 + r() * 80);
  }
  c.lineCap = "round";
  for (let i = 0; i < 9; i++) { // cracks
    let x = r() * 512, y = r() * 512; c.strokeStyle = "rgba(10,10,20,0.55)"; c.lineWidth = 0.8 + r() * 1.3; c.beginPath(); c.moveTo(x, y);
    for (let k = 0; k < 10; k++) { x += (r() - 0.5) * 40; y += (r() - 0.5) * 40; c.lineTo(x, y); } c.stroke();
  }
  for (let i = 0; i < 4; i++) { const x = r() * 512, y = r() * 512, rad = 15 + r() * 30; const g = c.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, "rgba(10,10,25,0.35)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
}, [6, 6], { worldMap: 5, bumpScale: 1.5, pattern: "stone", detail: 0.2, gradient: 0.3, rough: 0.92 });

/** Grass: muted layered blades over mottled ground (world-projected, ≈3 m tile). */
export const grass = () => canvasTexture("grass", 512, 512, (c) => {
  const r = mulberry(hashStr("grass"));
  c.fillStyle = hex(tone("#3f7a3a")); c.fillRect(0, 0, 512, 512);
  blotches(c, 512, 512, 16, r, [hex(tone("#6a8a3a")), hex(tone("#24452e")), "#283050"], 0.35);
  const cols = ["#5f9a52", "#2f5f3a", "#7aa25a", "#294a3c", "#8a9a50"].map((x) => hex(tone(x)));
  c.lineCap = "round";
  for (let i = 0; i < 5000; i++) {
    const x = r() * 512, y = r() * 512, len = 4 + r() * 9, lean = (r() - 0.5) * 5;
    c.strokeStyle = cols[Math.floor(r() * cols.length)]; c.globalAlpha = 0.35 + r() * 0.45; c.lineWidth = 0.8 + r() * 1.2;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * 0.3, y - len * 0.6, x + lean, y - len); c.stroke();
  }
  c.globalAlpha = 1;
  speckle(c, 512, 512, 800, r, "#e8e0a0", "#102018", 0.25, 2);
}, [10, 10], { worldMap: 3, bumpScale: 2.0, pattern: "paint", detail: 0.25, gradient: 0.3, rough: 0.95 });

/** Newspaper page: warm paper with fibres, ink bleed, columns, photo block. */
export const newsprint = (headline: string, sub = "") => canvasTexture(`news${headline}|${sub}`, 512, 704, (c) => {
  const r = mulberry(hashStr("news" + headline));
  c.fillStyle = "#ece2c8"; c.fillRect(0, 0, 512, 704);
  blotches(c, 512, 704, 8, r, ["#c9b48a", "#fff6e0"], 0.25);
  for (let i = 0; i < 1500; i++) { c.strokeStyle = r() > 0.5 ? "rgba(120,100,70,0.10)" : "rgba(255,255,255,0.18)"; c.lineWidth = 0.6; const x = r() * 512, y = r() * 704, a = r() * 6.28, l = 2 + r() * 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  c.fillStyle = "#1e1c2a"; c.font = "bold 40px Georgia, serif"; c.textAlign = "center";
  c.fillText("THE DAILY GAZETTE", 256, 56); c.fillRect(24, 70, 464, 4); c.fillRect(24, 77, 464, 1.5);
  c.font = "900 92px Impact, Arial Black, sans-serif"; c.fillText(headline, 256, 175);
  if (sub) { c.font = "bold 30px Georgia, serif"; c.fillText(sub, 256, 225); }
  // photo block
  const g = c.createLinearGradient(30, 250, 200, 400); g.addColorStop(0, "#5b5866"); g.addColorStop(1, "#2a2836");
  c.fillStyle = g; c.fillRect(30, 250, 170, 140);
  for (let y = 252; y < 388; y += 4) for (let x = 32; x < 198; x += 4) { c.fillStyle = `rgba(236,226,200,${0.08 + 0.25 * rnd(x * 7 + y)})`; c.beginPath(); c.arc(x, y, 1.1, 0, 7); c.fill(); }
  c.fillStyle = "#4a4656";
  for (let ln = 0; ln < 6; ln++) c.fillRect(214, 256 + ln * 22, 270 * (0.6 + r() * 0.4), 8);
  for (let rr = 0; rr < 12; rr++) for (let col = 0; col < 3; col++) c.fillRect(30 + col * 156, 410 + rr * 22, 140 * (0.6 + rnd(rr * 3 + col) * 0.4), 8);
  c.fillStyle = "rgba(30,28,42,0.5)"; c.fillRect(184, 410, 1, 260); c.fillRect(340, 410, 1, 260);
  // edge wear
  const v = c.createRadialGradient(256, 352, 200, 256, 352, 460); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(120,90,50,0.25)"); c.fillStyle = v; c.fillRect(0, 0, 512, 704);
}, [1, 1], { pattern: "paint", detail: 0.08, bump: 0.004, gradient: 0.15, sheen: 0.04 });

/** Wallpaper: vertical stripes + small damask dots, slightly faded (world-projected, ≈1.2 m tile). */
export const wallpaper = (base = "#c9b48e", accent = "#8a4a3a") => canvasTexture(`wallpaper${base}${accent}`, 256, 256, (c) => {
  const r = mulberry(hashStr("wp" + base + accent)); const B = tone(base), A = tone(accent);
  c.fillStyle = hex(B); c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) { c.fillStyle = hex(shade(B, 0, 0, -0.05)); c.fillRect(i * 64 + 40, 0, 18, 256); c.fillStyle = hex(A); c.globalAlpha = 0.55; c.fillRect(i * 64 + 47, 0, 3, 256); c.globalAlpha = 1; }
  for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 64) { const yy = y + (x / 64 % 2) * 16; c.fillStyle = hex(A); c.globalAlpha = 0.4; c.beginPath(); c.moveTo(x + 18, yy + 4); c.lineTo(x + 24, yy + 12); c.lineTo(x + 18, yy + 20); c.lineTo(x + 12, yy + 12); c.fill(); c.globalAlpha = 1; }
  blotches(c, 256, 256, 8, r, ["#ffffff", "#3a2a30"], 0.12);
  speckle(c, 256, 256, 1500, r, "#ffffff", "#000000", 0.08, 1.5);
}, [1, 1], { worldMap: 1.2, bumpScale: 0.6, pattern: "plaster", detail: 0.15, gradient: 0.9 });
