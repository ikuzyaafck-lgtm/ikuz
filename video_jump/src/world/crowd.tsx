// CROWD system: thousands of cheap extras in ONE draw call.
// - one canvas atlas: 24 variants x 2 poses (arms down / arms up). Variants 0-7 = front view,
//   8-15 = the same people seen from behind, 16-23 = fans with green / blue scarves.
// - an InstancedBufferGeometry quad per person; the vertex shader does the cylindrical billboard
//   (yaw toward the camera), the crouch / jump / cheer / push animation and the pose switch, so the
//   CPU only updates a handful of uniforms per frame.
// - a second instanced mesh draws soft contact shadows that stay on the ground while people jump.
// The material is flagged `transparent` so the post pipeline leaves it out of the normal pass
// (the ink outline is drawn into the atlas instead) — the crowd still writes depth (haze + DOF work).
import * as THREE from "three";
import React, { useMemo } from "react";
import { rand, clamp } from "../shared/timeline";

export const COLS = 8, ROWS = 8; // 8 variants per row, rows: [front down, front up, back down, back up, scarf down, scarf up]
const CW = 128, CH = 208, SS = 2; // logical cell size, supersampling
/** world size of one extra (Bruno is ~2.55 tall at scale 1; extras are a touch smaller so he pops) */
export const PW = 1.42, PH = 2.3;

type Look = { skin: string; hair: string; shirt: string; pants: string; style: number };
const SKIN = ["#f0cfb0", "#e0b48e", "#c99670", "#a87452", "#f4d8c0", "#8a5a3e", "#ecc4a0", "#d2a07a"];
const HAIR = ["#3a2a22", "#6a4a30", "#1e1a1a", "#8a7a6a", "#a8743a", "#4a3a30", "#2a2020", "#c8b8a0"];
// muted, desaturated clothes so Bruno's red/yellow pops
const SHIRT = ["#7a8aa0", "#8a9a7a", "#a08a8a", "#9a9080", "#6f8a8c", "#8c7f9c", "#b0a48a", "#7c8670"];
const PANTS = ["#4a5060", "#5a5248", "#3e4a5a", "#6a6458", "#4c4c54", "#5c6a72", "#54483e", "#606a5a"];
const LOOKS: Look[] = Array.from({ length: 8 }, (_, i) => ({ skin: SKIN[i], hair: HAIR[(i * 3) % 8], shirt: SHIRT[i], pants: PANTS[(i * 5) % 8], style: i % 4 }));
const SCARF = ["#3f8a5a", "#3a6aa8", "#4f9a6a", "#4a7ab8"];
// summer / beach shirts: warmer and more varied (still softer than Bruno's red + yellow)
const BEACH = ["#e08a6a", "#e8c46a", "#5fb3a8", "#f4f0e4", "#e8a050", "#7fa8d8", "#d87a98", "#9ac46a"];

const INK = "#111";
function drawPerson(c: CanvasRenderingContext2D, L: Look, back: boolean, armsUp: boolean, scarf?: string) {
  const cx = CW / 2, lw = 3.2;
  const o = (path: () => void, fill: string, w = lw) => { c.beginPath(); path(); c.fillStyle = fill; c.fill(); c.lineWidth = w; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(); };
  // arms (behind the body)
  const arm = (sd: number) => {
    c.save(); c.translate(cx + sd * 28, 102); c.rotate(armsUp ? sd * -2.55 : sd * -0.18);
    o(() => c.roundRect(-7, -4, 14, 52, 7), L.shirt); o(() => c.ellipse(0, 50, 8, 8, 0, 0, 7), L.skin); c.restore();
  };
  if (armsUp) { arm(-1); arm(1); }
  // legs + shoes
  for (const sd of [-1, 1]) { o(() => c.roundRect(cx + sd * 13 - 7, 150, 14, 46, 6), L.pants); o(() => c.ellipse(cx + sd * 15, 198, 12, 6, 0, 0, 7), "#2a2624"); }
  // torso
  o(() => { c.moveTo(cx - 30, 98); c.quadraticCurveTo(cx, 88, cx + 30, 98); c.quadraticCurveTo(cx + 38, 130, cx + 30, 160); c.quadraticCurveTo(cx, 166, cx - 30, 160); c.quadraticCurveTo(cx - 38, 130, cx - 30, 98); c.closePath(); }, L.shirt);
  if (!armsUp) { arm(-1); arm(1); }
  // head
  const hy = 58, R = 34;
  o(() => c.ellipse(cx, hy, R, R * 0.98, 0, 0, 7), back ? L.hair : L.skin);
  if (back) { // back of the head: hair + ears
    for (const sd of [-1, 1]) o(() => c.ellipse(cx + sd * (R - 1), hy + 6, 6, 9, 0, 0, 7), L.skin, 2.4);
    o(() => c.ellipse(cx, hy, R, R * 0.98, 0, 0, 7), L.hair);
    c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - 6, hy - 26); c.quadraticCurveTo(cx + 4, hy - 8, cx - 2, hy + 18); c.stroke();
  } else {
    // hair styles: short cap / side part / bun / bald with fringe
    if (L.style === 0) o(() => { c.moveTo(cx - R + 2, hy - 4); c.quadraticCurveTo(cx - R, hy - R - 4, cx, hy - R - 3); c.quadraticCurveTo(cx + R, hy - R - 4, cx + R - 2, hy - 4); c.quadraticCurveTo(cx, hy - 22, cx - R + 2, hy - 4); c.closePath(); }, L.hair);
    if (L.style === 1) o(() => { c.moveTo(cx - R, hy + 6); c.quadraticCurveTo(cx - R - 4, hy - R - 6, cx + 4, hy - R - 4); c.quadraticCurveTo(cx + R + 2, hy - R, cx + R, hy + 2); c.quadraticCurveTo(cx + 10, hy - 26, cx - R, hy + 6); c.closePath(); }, L.hair);
    if (L.style === 2) { o(() => c.ellipse(cx, hy - R - 2, 13, 11, 0, 0, 7), L.hair); o(() => { c.moveTo(cx - R + 1, hy); c.quadraticCurveTo(cx - R, hy - R - 2, cx, hy - R - 2); c.quadraticCurveTo(cx + R, hy - R - 2, cx + R - 1, hy); c.quadraticCurveTo(cx, hy - 20, cx - R + 1, hy); c.closePath(); }, L.hair); }
    if (L.style === 3) o(() => { c.moveTo(cx - R + 1, hy - 2); c.quadraticCurveTo(cx - R + 4, hy - 20, cx - 16, hy - 24); c.lineTo(cx - 20, hy - 6); c.closePath(); }, L.hair, 2.4);
    // face: dot eyes + small smile
    c.fillStyle = INK; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(cx + sd * 11, hy + 4, 3.6, 5, 0, 0, 7); c.fill(); }
    c.lineWidth = 2.6; c.strokeStyle = INK; c.lineCap = "round"; c.beginPath(); c.arc(cx, hy + 10, 9, 0.25 * Math.PI, 0.75 * Math.PI); c.stroke();
  }
  if (scarf) { // scarf around the neck with a dangling end (stripes)
    o(() => c.roundRect(cx - 26, 90, 52, 12, 6), scarf, 2.6);
    o(() => c.roundRect(cx + 8, 96, 12, 34, 4), scarf, 2.6);
    c.fillStyle = "#e8e4d8"; c.fillRect(cx + 9.5, 108, 9, 4); c.fillRect(cx + 9.5, 118, 9, 4);
  }
}

let atlas: THREE.CanvasTexture | null = null;
export function crowdAtlas() {
  if (atlas) return atlas;
  const cv = document.createElement("canvas"); cv.width = COLS * CW * SS; cv.height = ROWS * CH * SS;
  const c = cv.getContext("2d")!; c.scale(SS, SS);
  for (let v = 0; v < 32; v++) for (let pose = 0; pose < 2; pose++) {
    const col = v % 8, grp = Math.floor(v / 8), row = grp * 2 + pose;
    const L = LOOKS[col];
    c.save(); c.translate(col * CW, row * CH); c.beginPath(); c.rect(0, 0, CW, CH); c.clip();
    drawPerson(c, grp === 2 ? { ...L, shirt: SHIRT[(col + 3) % 8] } : grp === 3 ? { ...L, shirt: BEACH[col], pants: ["#5a7ab0", "#e8e0c8", "#4a5a7a", "#c8a070"][col % 4] } : L, grp === 1, pose === 1, grp === 2 ? SCARF[col % 4] : undefined);
    c.restore();
  }
  atlas = new THREE.CanvasTexture(cv); atlas.colorSpace = THREE.SRGBColorSpace; atlas.anisotropy = 8;
  atlas.generateMipmaps = true; atlas.minFilter = THREE.LinearMipmapLinearFilter;
  return atlas;
}

// ------------------------------------------------------------------ animation parameters
/** One synchronized jump: crouch from `c`, take off at `k`, air time `air`, height `h`. */
export type Jump = { c: number; k: number; air: number; h: number };
export type CrowdAnim = {
  jumps?: Jump[];
  /** per-person random delay (s) applied to the jump timeline: 0 = perfectly in sync */
  spread?: number;
  /** cheering: continuous random hopping + arm waving (0..1) and hop height */
  cheer?: number; cheerH?: number;
  /** arms up baseline (0..1 share of people with raised arms) */
  arms?: number;
  /** push toward a point: target (set-local xz), amount 0..1, inner radius */
  pushTo?: [number, number]; push?: number; pushR?: number;
  /** share of people seen from behind (0..1); 0 = everyone faces the camera */
  backs?: number;
  /** idle sway amount */
  sway?: number;
  /** walking bob amount */
  walk?: number;
  /** light multiplier (rgb) */
  light?: [number, number, number];
  fog?: { color: string; near: number; far: number } | null;
};

/** CPU copy of the jump curve (same maths as the shader) so Bruno can jump in sync. */
export function jumpState(t: number, jumps: Jump[]) {
  let y = 0, crouch = 0, air = false, s = 0;
  for (const j of jumps) {
    if (t >= j.c && t < j.k) crouch = Math.max(crouch, smoothstep(j.c, j.c + Math.min(0.45, (j.k - j.c) * 0.7), t));
    if (t >= j.k && t < j.k + j.air) { s = (t - j.k) / j.air; y = 4 * j.h * s * (1 - s); air = true; }
    const l = t - j.k - j.air; if (l >= 0 && l < 0.3) crouch = Math.max(crouch, 0.75 * (1 - l / 0.3));
  }
  return { y, crouch, air, s };
}
const smoothstep = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

const VERT = /* glsl */ `
#include <common>
attribute vec3 aPos; attribute vec4 aData; // variant, seed, scale, delay
uniform float uT; uniform vec4 uJc; uniform vec4 uJk; uniform vec4 uJair; uniform vec4 uJh; uniform float uSpread;
uniform float uCheer; uniform float uCheerH; uniform float uArms; uniform vec3 uPush; uniform float uPushR; uniform float uBacks; uniform float uSway; uniform float uWalk;
varying vec2 vUv; varying float vShade; varying float vFogDepth; varying float vAlpha;
void jump(float tl, float c, float k, float air, float h, inout float y, inout float cr, inout float up, inout float st){
  if (k <= 0.0) return;
  if (tl >= c && tl < k) cr = max(cr, smoothstep(c, c + min(0.45, (k - c) * 0.7), tl));
  if (tl >= k && tl < k + air) { float s = (tl - k) / air; y = 4.0 * h * s * (1.0 - s); up = 1.0; st = max(st, (1.0 - s) * 0.18); }
  float l = tl - k - air; if (l >= 0.0 && l < 0.3) cr = max(cr, 0.75 * (1.0 - l / 0.3));
}
void main(){
  float seed = aData.y; float sc = aData.z;
  float tl = uT - aData.w * uSpread;
  float y = 0.0, cr = 0.0, up = 0.0, st = 0.0;
  jump(tl, uJc.x, uJk.x, uJair.x, uJh.x, y, cr, up, st);
  jump(tl, uJc.y, uJk.y, uJair.y, uJh.y, y, cr, up, st);
  jump(tl, uJc.z, uJk.z, uJair.z, uJh.z, y, cr, up, st);
  jump(tl, uJc.w, uJk.w, uJair.w, uJh.w, y, cr, up, st);
  // cheering: each person hops on its own phase, arms pumping
  if (uCheer > 0.0) {
    float ph = tl * (5.0 + seed * 2.0) + seed * 40.0;
    float hop = abs(sin(ph)); y += uCheer * uCheerH * hop * step(0.25, fract(seed * 13.7));
    up = max(up, uCheer * step(0.0, sin(ph * 0.5 + seed * 9.0)));
  }
  up = max(up, step(fract(seed * 31.7), uArms));
  // push toward a point (everyone squeezes in)
  vec3 p = aPos;
  if (uPush.z > 0.0) {
    vec2 d = p.xz - uPush.xy; float dist = length(d);
    float nd = mix(dist, uPushR + dist * 0.55, uPush.z);
    p.xz = uPush.xy + d / max(dist, 1e-3) * nd;
    y += abs(sin(tl * 9.0 + seed * 30.0)) * 0.12 * uWalk;
  }
  float sway = sin(tl * 2.1 + seed * 17.0) * uSway;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  #ifdef SHADOW
    float k = 1.0 / (1.0 + y * 0.35);
    vec3 w = wp.xyz + vec3(position.x * 1.1 * sc * k, 0.03, position.y * 0.55 * sc * k);
    vAlpha = 0.45 * k;
    vUv = uv;
  #else
    vec2 f = normalize(cameraPosition.xz - wp.xz + vec2(1e-4));
    vec3 right = vec3(f.y, 0.0, -f.x);
    float sx = 1.0 + 0.22 * cr - st * 0.5, sy = 1.0 - 0.33 * cr + st;
    vec3 w = wp.xyz + right * (position.x * ${PW.toFixed(3)} * sc * sx + sway * (position.y + 0.5) * 0.25) + vec3(0.0, (position.y + 0.5) * ${PH.toFixed(3)} * sc * sy + y, 0.0);
    float v = aData.x;
    float back = step(fract(seed * 7.31), uBacks);
    if (v < 7.5) v += back * 8.0;
    float col = mod(v, 8.0); float grp = floor(v / 8.0 + 0.01);
    float row = grp * 2.0 + step(0.5, up);
    vUv = vec2((col + uv.x) / ${COLS.toFixed(1)}, 1.0 - (row + 1.0 - uv.y) / ${ROWS.toFixed(1)});
    vShade = 0.86 + fract(seed * 5.13) * 0.2;
    vAlpha = 1.0;
  #endif
  vec4 mv = viewMatrix * vec4(w, 1.0);
  vFogDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const FRAG = /* glsl */ `
uniform sampler2D uMap; uniform float uNormalPass; uniform vec3 uLight; uniform vec3 uFogColor; uniform float uFogNear; uniform float uFogFar; uniform float uFogOn;
varying vec2 vUv; varying float vShade; varying float vFogDepth; varying float vAlpha;
void main(){
  #ifdef SHADOW
    float r = length(vUv - 0.5) * 2.0; float a = (1.0 - smoothstep(0.2, 1.0, r)) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(0.0, 0.0, 0.0, a);
  #else
    vec4 c = texture2D(uMap, vUv);
    if (c.a < 0.5) discard;
    // normal pass of the post pipeline: flat camera-facing normal, so the outline shader sees the crowd as an
    // occluder and does NOT draw edges of objects behind it across the faces (PLAYBOOK §21A)
    if (uNormalPass > 0.5) { gl_FragColor = vec4(0.5, 0.5, 1.0, 0.0); return; }
    vec3 col = c.rgb * uLight * vShade;
    float f = uFogOn * smoothstep(uFogNear, uFogFar, vFogDepth);
    gl_FragColor = vec4(mix(col, uFogColor, f), 1.0);
  #endif
}`;

export type CrowdPoint = { x: number; z: number; y?: number; v?: number; s?: number; d?: number };

function buildGeo(pts: CrowdPoint[], shadow: boolean) {
  const g = new THREE.InstancedBufferGeometry();
  const base = new THREE.PlaneGeometry(1, 1);
  g.index = base.index; g.setAttribute("position", base.getAttribute("position")); g.setAttribute("uv", base.getAttribute("uv"));
  const P = new Float32Array(pts.length * 3), D = new Float32Array(pts.length * 4);
  pts.forEach((p, i) => {
    P[i * 3] = p.x; P[i * 3 + 1] = p.y ?? 0; P[i * 3 + 2] = p.z;
    D[i * 4] = p.v ?? Math.floor(rand(i * 1.37 + 3) * 8); D[i * 4 + 1] = rand(i * 2.71 + 11); D[i * 4 + 2] = p.s ?? (0.92 + rand(i * 3.3 + 5) * 0.16); D[i * 4 + 3] = p.d ?? rand(i * 4.9 + 7);
  });
  g.setAttribute("aPos", new THREE.InstancedBufferAttribute(P, 3)); g.setAttribute("aData", new THREE.InstancedBufferAttribute(D, 4));
  g.instanceCount = pts.length;
  if (shadow) { /* shadow quad lies flat: uses position.xy as ground xz */ }
  return g;
}

function makeMat(shadow: boolean) {
  const m = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: shadow ? null : crowdAtlas() }, uT: { value: 0 }, uJc: { value: new THREE.Vector4() }, uJk: { value: new THREE.Vector4() }, uJair: { value: new THREE.Vector4(1, 1, 1, 1) }, uJh: { value: new THREE.Vector4() },
      uSpread: { value: 0 }, uCheer: { value: 0 }, uCheerH: { value: 0.5 }, uArms: { value: 0 }, uPush: { value: new THREE.Vector3() }, uPushR: { value: 3 }, uBacks: { value: 0 }, uSway: { value: 0.04 }, uWalk: { value: 0 },
      uNormalPass: { value: 0 }, uLight: { value: new THREE.Vector3(1, 1, 1) }, uFogColor: { value: new THREE.Color() }, uFogNear: { value: 50 }, uFogFar: { value: 200 }, uFogOn: { value: 0 },
    },
    vertexShader: VERT, fragmentShader: FRAG, defines: shadow ? { SHADOW: 1 } : {},
    transparent: true, depthWrite: !shadow, side: THREE.DoubleSide,
  });
  if (!shadow) m.userData.normalPass = "self"; // Pipeline renders it with uNormalPass=1 instead of skipping it
  return m;
}

function setUniforms(m: THREE.ShaderMaterial, t: number, a: CrowdAnim) {
  const u = m.uniforms; u.uT.value = t;
  const js = (a.jumps ?? []).slice(0, 4); const g = (f: (j: Jump) => number, d: number) => [0, 1, 2, 3].map((i) => (js[i] ? f(js[i]) : d)) as [number, number, number, number];
  u.uJc.value.set(...g((j) => j.c, -99)); u.uJk.value.set(...g((j) => j.k, -1)); u.uJair.value.set(...g((j) => j.air, 1)); u.uJh.value.set(...g((j) => j.h, 0));
  u.uSpread.value = a.spread ?? 0; u.uCheer.value = a.cheer ?? 0; u.uCheerH.value = a.cheerH ?? 0.5; u.uArms.value = a.arms ?? 0;
  u.uPush.value.set(a.pushTo?.[0] ?? 0, a.pushTo?.[1] ?? 0, a.pushTo ? a.push ?? 0 : 0); u.uPushR.value = a.pushR ?? 3;
  u.uBacks.value = a.backs ?? 0; u.uSway.value = a.sway ?? 0.04; u.uWalk.value = a.walk ?? 0;
  const L = a.light ?? [1, 1, 1]; if (u.uLight) u.uLight.value.set(L[0], L[1], L[2]);
  if (a.fog) { u.uFogOn.value = 1; u.uFogColor.value.set(a.fog.color); u.uFogNear.value = a.fog.near; u.uFogFar.value = a.fog.far; } else u.uFogOn.value = 0;
}

/** the crowd: pts are set-local positions; all animation is driven by `t` + `anim` */
export const Crowd: React.FC<{ pts: CrowdPoint[]; t: number; anim: CrowdAnim; shadows?: boolean }> = ({ pts, t, anim, shadows = true }) => {
  const R = useMemo(() => {
    const body = new THREE.Mesh(buildGeo(pts, false), makeMat(false)); body.frustumCulled = false; body.renderOrder = 2;
    const sh = new THREE.Mesh(buildGeo(pts, true), makeMat(true)); sh.frustumCulled = false; sh.renderOrder = 1;
    return { body, sh };
  }, [pts]);
  setUniforms(R.body.material as THREE.ShaderMaterial, t, anim);
  setUniforms(R.sh.material as THREE.ShaderMaterial, t, anim);
  return <>{shadows && <primitive object={R.sh} />}<primitive object={R.body} /></>;
};

/** helper: CPU version of the push displacement (to move Bruno with the crowd) */
export function pushPos(x: number, z: number, a: CrowdAnim): [number, number] {
  if (!a.pushTo || !a.push) return [x, z];
  const dx = x - a.pushTo[0], dz = z - a.pushTo[1], d = Math.hypot(dx, dz) || 1e-3;
  const nd = d + ((a.pushR ?? 3) + d * 0.55 - d) * a.push;
  return [a.pushTo[0] + (dx / d) * nd, a.pushTo[1] + (dz / d) * nd];
}

/** fill an area with people: grid with jitter, spacing may grow with a function of position */
export function fillCrowd(o: { x0: number; x1: number; z0: number; z1: number; step: (z: number) => number; inside: (x: number, z: number) => boolean; seed?: number; jitter?: number; variant?: (i: number, x: number, z: number) => number; scale?: (z: number) => number }): CrowdPoint[] {
  const out: CrowdPoint[] = []; const seed = o.seed ?? 1; const jit = o.jitter ?? 0.35;
  let z = o.z1, row = 0;
  while (z > o.z0) {
    const st = o.step(z);
    const off = (row % 2) * 0.5 * st;
    for (let x = o.x0 + off; x < o.x1; x += st) {
      const i = out.length + row * 7919 + seed * 104729;
      const px = x + (rand(i * 1.1 + 2) - 0.5) * st * jit * 2, pz = z + (rand(i * 1.7 + 9) - 0.5) * st * jit * 2;
      if (!o.inside(px, pz)) continue;
      out.push({ x: px, z: pz, v: o.variant ? o.variant(i, px, pz) : undefined, s: o.scale ? o.scale(pz) * (0.92 + rand(i * 3.3) * 0.16) : undefined });
    }
    z -= st; row++;
  }
  return out;
}
