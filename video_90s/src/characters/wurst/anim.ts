// WURST animation library — owned by the wurst agent.
// Pure functions: clip(localTime, options) -> WurstPose. No React, no state: same input, same pose.
// Chain clips with `chain([...steps])` (keeps x/facing continuity and cross-fades between clips).
//
// Pose conventions (she faces +x; all angles in radians, counter-clockwise positive):
//   x, y    root offset in world units (at scale 1); y > 0 = in the air
//   rot     whole-body roll around the body centre (+ = nose up / backflip direction)
//   sx, sy  squash & stretch (sx < 0 = turned around: cos-sweep sx from 1 to -1 for a cartoon turn)
//   stretch length of the middle body section (1 = normal, >1 = long sausage, <1 = curled up)
//   head    head rotation at the neck (+ = nose up); headX/headY small neck offsets
//   earN/F  ear swing (+ = flies back/up, - = flops forward)
//   legs    [frontNear, frontFar, backNear, backFar] (+ = swing forward)
//   tail    tail angle (+ = up, - = tucked)
//   say     optional text bubble for the scene ("Wuff!") — the scene decides how to show it
import { WURST_SPECS, WurstExpression, WurstFaceVariant, rig } from "./draw";

export type WurstPose = {
  x: number; y: number; rot: number; sx: number; sy: number; stretch: number;
  head: number; headX: number; headY: number; earN: number; earF: number;
  legs: [number, number, number, number]; tail: number;
  ex: WurstExpression; face?: WurstFaceVariant;
  cap: "on" | "off"; capPos: [number, number]; capRot: number;
  prop: "none" | "bruno_cap"; bubble: number; say?: string;
};
export const REST: WurstPose = {
  x: 0, y: 0, rot: 0, sx: 1, sy: 1, stretch: 1, head: 0, headX: 0, headY: 0, earN: 0.08, earF: 0.12,
  legs: [0, 0, 0, 0], tail: 0.15, ex: "neutral", cap: "on", capPos: [0, 0], capRot: 0, prop: "none", bubble: 0,
};

const S = WURST_SPECS.wurst, R = rig(S);
/** body centre height (rot pivot), back height, middle-slice width */
export const BODY_C = S.leg + S.bh / 2, BACK = R.top, MID_W = R.sliceB - R.sliceA;

// ---------------------------------------------------------------- helpers
const TAU = Math.PI * 2;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0..1 ramp of t between a and b */
export const env = (t: number, a: number, b: number) => cl((t - a) / (b - a));
/** smooth piecewise keyframes [[time, value], ...] */
export function kf(t: number, keys: [number, number][]): number {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) { const [t0, v0] = keys[i], [t1, v1] = keys[i + 1]; if (t <= t1) return lerp(v0, v1, sm((t - t0) / (t1 - t0))); }
  return keys[keys.length - 1][1];
}
/** springy settle toward 1: overshoot wobble after time t0 */
const spring = (t: number, t0: number, amp: number, freq = 9, damp = 6) => t < t0 ? 0 : amp * Math.exp(-(t - t0) * damp) * Math.cos((t - t0) * freq);
function pick<T>(t: number, list: [number, T][]): T { let v = list[0][1]; for (const [k, x] of list) if (t >= k) v = x; return v; }
const jit = (t: number, f: number, seed = 0) => Math.sin(t * f + seed) * 0.6 + Math.sin(t * f * 1.73 + seed * 2.1) * 0.4;
const P = (o: Partial<WurstPose>): WurstPose => ({ ...REST, ...o });
/** trot: diagonal leg pairs */
const trot = (ph: number, A: number): [number, number, number, number] => { const s = Math.sin(ph * TAU) * A; return [s, -s, -s, s]; };
/** gallop: front pair together, back pair together (bunny hop) */
const gallop = (ph: number, A: number): [number, number, number, number] => { const f = Math.sin(ph * TAU) * A, b = -Math.sin(ph * TAU + 0.9) * A; return [f, f * 0.8, b, b * 0.8]; };
/** height of the body centre above its rest height when rolled by `rot` around it (lowest point on the ground) */
const rollLift = (rot: number, a = 0.46, b = 0.15) => Math.sqrt(a * a * Math.sin(rot) ** 2 + b * b * Math.cos(rot) ** 2) - BODY_C;
/** cartoon turn-around: sx from `from` to -from between t0 and t1 */
const turn = (t: number, t0: number, t1: number, from = 1) => from * Math.cos(Math.PI * sm(env(t, t0, t1)));

export type ClipOpts = {
  /** walk/run/sneak travel speed multiplier (0 = in place) */
  speed?: number;
  /** keep the clip in place (gallery cells) */
  inPlace?: boolean;
  /** bark: "single" | "double" */
  variant?: "single" | "double";
  /** scared: x of Bruno's leg to hide behind (relative to the clip start) */
  hideX?: number;
  /** fail_jump: x distance to the step's edge (nose) */
  stepX?: number;
  /** roll_down: height lost while rolling (slope) */
  drop?: number;
  /** steal_cap: distance she runs away */
  runDist?: number;
};
export type ClipFn = (t: number, o?: ClipOpts) => WurstPose;

// ---------------------------------------------------------------- clips
const idle: ClipFn = (t) => {
  const br = Math.sin(t * TAU / 2.2);
  return P({ sy: 1 + br * 0.014, sx: 1 - br * 0.006, head: Math.sin(t * 0.9) * 0.04, tail: 0.25 + Math.sin(t * TAU * 1.1) * 0.22,
    earN: 0.08 + Math.sin(t * 1.3) * 0.04, earF: 0.12 + Math.sin(t * 1.3 + 0.5) * 0.04, ex: "neutral" });
};
const walk: ClipFn = (t, o = {}) => {
  const per = 0.46, ph = t / per, sp = o.inPlace ? 0 : 0.85 * (o.speed ?? 1);
  return P({ x: t * sp, y: Math.abs(Math.sin(ph * TAU)) * 0.012, legs: trot(ph, 0.42), head: Math.sin(ph * TAU * 2) * 0.03,
    rot: Math.sin(ph * TAU) * 0.015, tail: 0.35 + Math.sin(ph * TAU) * 0.3, earN: 0.2 + Math.sin(ph * TAU * 2) * 0.12, earF: 0.25 + Math.sin(ph * TAU * 2 + 0.6) * 0.12, ex: "happy" });
};
const run: ClipFn = (t, o = {}) => {
  const per = 0.3, ph = t / per, sp = o.inPlace ? 0 : 2.6 * (o.speed ?? 1);
  return P({ x: t * sp, y: Math.abs(Math.sin(ph * TAU)) * 0.05, rot: Math.sin(ph * TAU + 0.5) * 0.07, legs: gallop(ph, 0.85),
    sx: 1 + Math.sin(ph * TAU) * 0.03, stretch: 1 + Math.sin(ph * TAU) * 0.07, head: -0.05 + Math.sin(ph * TAU + 1) * 0.06,
    earN: 1.15 + Math.sin(ph * TAU * 2) * 0.4, earF: 1.0 + Math.sin(ph * TAU * 2 + 1.2) * 0.4, tail: 0.05 + Math.sin(ph * TAU * 2) * 0.15, ex: "happy" });
};
/** one or two "Wuff!" barks (single 0.9 s, double 1.3 s) */
const bark: ClipFn = (t, o = {}) => {
  const hits = o.variant === "double" ? [0.25, 0.62] : [0.28];
  let p = 0, last = -1;
  for (const h of hits) { const k = t - h; if (k > -0.12 && k < 0.3) { p = Math.max(p, k < 0 ? 0 : Math.exp(-k * 7)); if (k >= -0.02) last = h; } }
  const pre = hits.reduce((a, h) => Math.max(a, kf(t - h, [[-0.25, 0], [-0.04, 1], [0.02, 0]])), 0); // anticipation
  const open = hits.some((h) => t >= h - 0.02 && t < h + 0.2);
  return P({
    y: p * 0.06, sy: 1 - pre * 0.06 + p * 0.06, sx: 1 + pre * 0.03 - p * 0.03, rot: p * 0.12 - pre * 0.03,
    head: -pre * 0.12 + p * 0.32, earN: 0.08 + p * 0.9 + spring(t, hits[0] + 0.15, 0.2), earF: 0.12 + p * 0.8,
    legs: [p * 0.5, p * 0.4, -p * 0.15, -p * 0.1], tail: 0.3 + p * 0.5 + Math.sin(t * 30) * 0.15 * p,
    ex: open ? "bark" : t > hits[hits.length - 1] + 0.2 ? "happy" : "neutral", face: open && t - (last < 0 ? hits[0] : last) > 0.12 ? "half" : undefined,
    say: open ? "Wuff!" : undefined,
  });
};
const tail_wag: ClipFn = (t) => {
  const w = Math.sin(t * TAU * 5.5);
  return P({ tail: 0.55 + w * 0.6, rot: w * 0.025, x: Math.sin(t * TAU * 5.5 + 0.5) * 0.006, sy: 1 + Math.abs(w) * 0.015,
    legs: [0, 0, w * 0.08, -w * 0.08], head: 0.08 + Math.sin(t * TAU * 1.2) * 0.05, earN: 0.1 + Math.abs(w) * 0.12, earF: 0.15, ex: "happy" });
};
/** curious head tilt (Bruno says something) — tilt, hold, tilt the other way */
const head_tilt: ClipFn = (t) => {
  const a = kf(t, [[0, 0], [0.25, 0.32], [1.0, 0.32], [1.25, -0.12], [1.9, -0.12], [2.2, 0]]);
  return P({ head: a + spring(t, 0.25, 0.05), headY: Math.abs(a) * 0.02, earN: 0.05 - a * 1.2, earF: 0.15 + a * 0.9,
    tail: 0.2 + Math.sin(t * 6) * 0.08, ex: t < 2.1 ? "listening" : "neutral", sy: 1 + Math.sin(t * TAU / 2.2) * 0.01 });
};
/** startled jump, dash behind Bruno's leg (hideX), tremble + peek out */
const scared: ClipFn = (t, o = {}) => {
  const hx = o.hideX ?? 0.9;
  const jump = kf(t, [[0, 0], [0.12, 0.16], [0.3, 0]]);
  const dash = sm(env(t, 0.35, 0.85));
  const runPh = t / 0.22;
  const hidden = t > 0.85, tr = hidden ? jit(t, 90) * 0.008 : 0;
  const peek = hidden ? kf((t - 0.85) % 2.0, [[0, 0], [0.7, 0], [0.9, 0.06], [1.4, 0.06], [1.55, 0]]) : 0;
  return P({
    x: hx * dash + tr, y: jump + (t > 0.35 && t < 0.85 ? Math.abs(Math.sin(runPh * TAU)) * 0.03 : 0),
    sy: hidden ? 0.88 + jit(t, 70, 1) * 0.01 : 1 + jump * 0.6, sx: hidden ? 1.04 : 1, rot: t < 0.3 ? jump * 0.8 : 0,
    legs: t > 0.35 && t < 0.85 ? gallop(runPh, 0.8) : hidden ? [0.25, 0.2, -0.3, -0.25] : [-0.4 * jump * 6, -0.3 * jump * 6, 0.4 * jump * 6, 0.3 * jump * 6],
    head: hidden ? -0.12 + peek * 1.2 : 0.25 * jump * 6, headX: peek, earN: hidden ? 0.75 + tr * 5 : 0.4 + jump * 6, earF: 0.7, tail: -0.95 + tr * 4,
    ex: t < 0.35 ? "surprised" : "scared",
  });
};
/** lies down and hides her face behind her ears + paw, peeks once */
const hide_paws: ClipFn = (t) => {
  const down = sm(env(t, 0, 0.35)), cover = sm(env(t, 0.3, 0.6));
  const peek = kf(t, [[1.2, 0], [1.4, 1], [1.8, 1], [1.95, 0]]);
  const tr = jit(t, 60) * 0.004 * cover;
  return P({
    y: -0.045 * down, sy: 1 - 0.06 * down, x: tr, legs: [lerp(0, 1.25, down) + cover * 0.35, lerp(0, 1.2, down), lerp(0, -1.2, down), lerp(0, -1.15, down)],
    head: lerp(0, -0.42, down) + peek * 0.12, headY: -0.05 * down, earN: lerp(0.08, -1.62, cover) + peek * 0.55, earF: lerp(0.12, -1.3, cover) + peek * 0.4,
    tail: lerp(0.15, -0.7, down), ex: peek > 0.5 ? "scared" : "sulky",
  });
};
/** walks, steps on her own ears, nose-plants, flops down dizzy */
const trip_over_ears: ClipFn = (t, o = {}) => {
  const w = walk(Math.min(t, 0.85), o);
  const trip = sm(env(t, 0.78, 0.98)), flop = sm(env(t, 1.0, 1.25));
  const sp = o.inPlace ? 0 : 0.85 * (o.speed ?? 1);
  const x = Math.min(t, 0.85) * sp + (t > 0.85 ? eo(env(t, 0.85, 1.3)) * 0.18 * (o.inPlace ? 0.5 : 1) : 0);
  const rot = t < 1.0 ? -0.55 * trip : lerp(-0.55, 0, flop) + spring(t, 1.25, -0.06, 14, 8);
  const lie = flop;
  return P({
    ...w, x, rot, y: (t < 1.0 ? trip * 0.07 : lerp(0.07, -0.05, flop)) + (t > 1.2 ? 0 : 0),
    sy: t > 1.2 ? 1 - 0.1 * Math.exp(-(t - 1.25) * 6) : 1,
    legs: t < 0.8 ? w.legs : [lerp(0.9, 1.25, lie), lerp(0.7, 1.15, lie), lerp(-0.6, -1.25, lie), lerp(-0.5, -1.15, lie)],
    earN: t < 0.75 ? -0.55 + Math.sin(t * 15) * 0.2 : lerp(-1.1, 1.2, flop), earF: t < 0.75 ? -0.4 : lerp(-0.9, 0.9, flop),
    head: t < 0.8 ? -0.25 : t < 1.0 ? -0.4 : lerp(-0.4, -0.1, flop) + Math.sin(t * 9) * 0.06 * flop,
    tail: t < 0.8 ? w.tail : lerp(0.8, -0.3, flop), ex: t < 0.62 ? "happy" : t < 1.05 ? "surprised" : "dizzy",
  });
};
/** curls up and tumbles (rolls forward ~2 turns, optionally down a slope), flops out dizzy */
const roll_down: ClipFn = (t, o = {}) => {
  const T = 1.35, k = env(t, 0.1, T), turns = 2;
  const curl = sm(env(t, 0, 0.15)) * (1 - sm(env(t, T, T + 0.2)));
  const rot = -k * k * TAU * turns * 0.5 - (k > 0 ? k * TAU * turns * 0.5 : 0);
  const rf = t > T ? -TAU * turns : rot;
  const after = sm(env(t, T, T + 0.25));
  const dist = o.inPlace ? 0 : 1.0 * (o.speed ?? 1);
  return P({
    x: lerp(0, dist, sm(env(t, 0.1, T + 0.1))) + (o.inPlace ? Math.sin(k * Math.PI) * 0.15 : 0),
    y: (t < T ? rollLift(rf, lerp(0.46, 0.5, curl), 0.16) : lerp(rollLift(0, 0.33, 0.15), -0.045, after)) - (o.drop ?? 0) * sm(k),
    rot: rf, stretch: lerp(1, 0.55, curl), sx: lerp(1, 0.92, curl),
    legs: [lerp(0, -1.2, curl) + after * 1.35, lerp(0, -1.0, curl) + after * 1.2, lerp(0, 1.3, curl) - after * 1.3, lerp(0, 1.1, curl) - after * 1.2],
    head: lerp(0, -0.6, curl) + after * Math.sin(t * 8) * 0.07, earN: 0.9 * curl + Math.sin(t * 25) * 0.3 * curl + after * 1.0, earF: 0.8 * curl + after * 0.8,
    tail: lerp(0.2, -0.9, curl), ex: t < 0.12 ? "surprised" : t < T ? "scared" : "dizzy",
  });
};
/** tries to jump onto a step (edge at stepX), scrabbles at the edge, slides back, sulks */
const fail_jump: ClipFn = (t, o = {}) => {
  const ex0 = o.stepX ?? 0.35; // distance from her nose to the step edge
  const appr = sm(env(t, 0, 0.45));
  const crouch = kf(t, [[0.45, 0], [0.7, 1], [0.8, 0]]);
  const up = kf(t, [[0.75, 0], [0.95, 1], [1.55, 0.92], [1.85, 0]]);
  const scr = t > 0.95 && t < 1.7;
  return P({
    x: appr * ex0 * 0.5 + up * 0.1, y: up * 0.12, rot: up * 0.58 + (scr ? Math.sin(t * 40) * 0.03 : 0), sy: 1 - crouch * 0.12 + spring(t, 1.85, -0.08, 12, 7), sx: 1 + crouch * 0.05,
    legs: scr ? [Math.sin(t * 38) * 0.9 + 0.6, Math.sin(t * 38 + 2) * 0.9 + 0.6, Math.sin(t * 30 + 1) * 0.6 - 0.2, Math.sin(t * 30 + 3) * 0.6 - 0.2]
      : t < 0.45 ? trot(t / 0.36, 0.4) : [crouch * -0.3, crouch * -0.3, crouch * 0.3, crouch * 0.3],
    head: up * -0.25 + crouch * -0.1 + (t > 2.0 ? -0.18 : 0), earN: scr ? 0.4 + Math.sin(t * 30) * 0.3 : 0.1 + up * 0.8, earF: scr ? 0.3 : 0.15 + up * 0.6,
    tail: scr ? Math.sin(t * 35) * 0.6 : t > 1.9 ? -0.5 : 0.3, ex: t < 0.7 ? "neutral" : t < 1.6 ? "scared" : t < 1.9 ? "surprised" : "sulky",
  });
};
/** chest out, nose up, tail spinning like a propeller (back end lifts a little) */
const proud: ClipFn = (t) => {
  const inn = sm(env(t, 0, 0.35)), spin = sm(env(t, 0.3, 0.8));
  const lift = spin * (0.04 + Math.sin(t * 6) * 0.01);
  return P({ rot: inn * 0.1 - lift * 1.2, y: lift * 0.6, sx: 1 + inn * 0.03, sy: 1 + inn * 0.07, head: inn * 0.38, headY: inn * 0.02,
    tail: spin > 0.02 ? 0.4 + t * TAU * 3.2 * spin : 0.4 * inn, legs: [inn * -0.15, inn * -0.1, inn * 0.1 - lift * 3, inn * 0.1 - lift * 3],
    earN: 0.05 + spin * 0.35, earF: 0.1 + spin * 0.3, ex: inn > 0.5 ? "proud" : "happy" });
};
/** turns her back (cartoon flip), sits down sulking, tosses her head "hmpf" */
const sulk: ClipFn = (t) => {
  const sit = sm(env(t, 0.35, 0.6)), hmpf = kf(t, [[1.2, 0], [1.32, 1], [1.7, 0.1], [2.6, 0], [2.72, 1], [3.1, 0.1]]);
  return P({ sx: turn(t, 0.05, 0.3), y: -0.03 * sit, rot: sit * 0.18, sy: 1 - sit * 0.04,
    legs: [0, 0, sit * 1.25, sit * 1.15], head: -0.22 * sit + hmpf * 0.45, earN: 0.05 - hmpf * 0.15, earF: 0.1, tail: lerp(0.2, -0.55, sit) + hmpf * 0.2,
    ex: "sulky" });
};
/** sly tip-toe creeping: low body, exaggerated slow steps, moves in bursts */
const sneak: ClipFn = (t, o = {}) => {
  const per = 0.9, ph = t / per, f = ph % 1, step = sm(cl(f * 2)); // move during the first half of each beat
  const sp = o.inPlace ? 0 : 0.42 * (o.speed ?? 1);
  const legA = Math.sin(Math.min(1, f * 2) * Math.PI);
  const odd = Math.floor(ph) % 2 === 1;
  const lift = legA * 0.55;
  return P({ x: (Math.floor(ph) + step) * per * sp, y: -0.025, sy: 0.9, sx: 1.03, stretch: 1.04, rot: -0.03,
    legs: odd ? [lift, -0.1, -0.1, lift * 0.7] : [-0.1, lift, lift * 0.7, -0.1], head: -0.16 + legA * 0.03, headX: 0.02 + step * 0.01,
    earN: 0.35, earF: 0.35, tail: -0.05 + Math.sin(t * 2) * 0.03, ex: "sly" });
};
/** lying down asleep, breathing, snot bubble grows and pops */
const sleep: ClipFn = (t) => {
  const down = sm(env(t, 0, 0.5)), cyc = (t % 2.4) / 2.4;
  const bub = t < 0.8 ? 0 : cyc < 0.85 ? sm(cyc / 0.85) : 0;
  const br = Math.sin(cyc * TAU);
  return P({ y: -0.055 * down, sy: 1 - 0.05 * down + br * 0.02 * down, legs: [1.3 * down, 1.2 * down, -1.25 * down, -1.15 * down],
    head: -0.32 * down + br * 0.02, headY: -0.06 * down, earN: -0.25 * down, earF: -0.1 * down, tail: lerp(0.15, -0.35, down),
    ex: t < 0.35 ? "neutral" : "sleepy", bubble: bub * 1.35, say: t > 0.8 && cyc > 0.3 && cyc < 0.85 ? "Zzz" : undefined });
};
/** tries Bruno's backflip: crouch, leap, only half a turn, lands on her back — legs up, cap pops off */
const salto_fail: ClipFn = (t) => {
  const crouch = kf(t, [[0, 0], [0.35, 1], [0.45, 0]]);
  const air = env(t, 0.45, 1.05), inAir = t >= 0.45 && t < 1.05;
  const yAir = Math.sin(air * Math.PI) * 0.55;
  const rot = t < 0.45 ? -crouch * 0.05 : t < 1.05 ? eo(air) * Math.PI * 0.95 : Math.PI + spring(t, 1.05, -0.15, 10, 5);
  const land = t >= 1.05;
  const yBack = (BACK - BODY_C) - BODY_C + 0.01; // centre height when lying on the back, minus the rest height
  const kick = land ? Math.sin(t * 22) * 0.45 * Math.exp(-(t - 1.05) * 1.2) : 0;
  const capFly = env(t, 1.05, 1.6);
  return P({
    y: inAir ? yAir + (yBack + 0.04) * air : land ? yBack + 0.04 + spring(t, 1.05, 0.05, 14, 9) : 0, rot,
    sy: 1 - crouch * 0.14 + (land ? -0.12 * Math.exp(-(t - 1.05) * 7) : 0), sx: 1 + crouch * 0.06,
    legs: inAir ? [-0.6, -0.5, 0.7, 0.6] : land ? [0.3 + kick, 0.2 - kick, -0.3 - kick, -0.2 + kick] : [crouch * -0.35, crouch * -0.35, crouch * 0.4, crouch * 0.4],
    head: inAir ? 0.3 - air * 1.2 : land ? -1.3 + Math.sin(t * 5) * 0.05 : -crouch * 0.1, earN: inAir ? 1.3 : land ? 3.0 + kick * 0.2 : 0.1, earF: inAir ? 1.1 : land ? 2.7 : 0.15,
    tail: land ? 0.2 + kick * 0.5 : 0.6, ex: t < 0.45 ? "proud" : t < 1.05 ? "surprised" : "dizzy",
    cap: land ? "off" : "on", capPos: [lerp(0.1, 0.85, capFly), 0.07 + Math.sin(capFly * Math.PI) * 0.55], capRot: capFly * Math.PI * 2,
  });
};
/** Bruno's cap has just fallen to the ground in front of her nose (the scene animates that fall):
 *  she snaps it up at t = 0.62 (prop = "bruno_cap" from then on), turns around and runs off with it */
const steal_cap: ClipFn = (t, o = {}) => {
  const grab = 0.7, runD = o.runDist ?? 2.5;
  const dip = kf(t, [[0.3, 0], [0.58, 1], [0.75, 0]]);
  const runT = Math.max(0, t - 0.95), ph = runT / 0.3;
  const moving = t > 0.95;
  return P({
    x: moving ? -Math.min(runD, runT * 2.4) : dip * 0.05, y: moving ? Math.abs(Math.sin(ph * TAU)) * 0.05 : 0, sx: turn(t, 0.75, 0.95),
    rot: -dip * 0.14 + (moving ? Math.sin(ph * TAU + 0.5) * 0.07 : 0), head: -dip * 0.6 + (moving ? 0.12 : t > grab ? 0.2 : 0), headX: dip * 0.03,
    legs: moving ? gallop(ph, 0.85) : [dip * 0.3, dip * 0.25, -dip * 0.1, -dip * 0.1], sy: 1 - dip * 0.05,
    earN: moving ? 1.1 + Math.sin(ph * TAU * 2) * 0.4 : 0.1 - dip * 0.6, earF: moving ? 1.0 + Math.sin(ph * TAU * 2 + 1) * 0.4 : 0.15 - dip * 0.4,
    tail: moving ? 0.3 + Math.sin(t * 30) * 0.4 : 0.3 + dip * 0.4, ex: t < grab ? "sly" : "happy", prop: t >= grab ? "bruno_cap" : "none",
  });
};
/** walks through a dog flap: chest passes, the long middle gets stuck, front pulls (stretch), pops through */
const stuck_in_door: ClipFn = (t, o = {}) => {
  const walkT = Math.min(t, 0.7), sp = 0.85 * (o.speed ?? 1);
  const pull = sm(env(t, 0.9, 1.9)), pop = t > 2.1;
  const st = pop ? 1 + spring(t, 2.1, 0.5, 16, 7) - 0.0 : 1 + pull * 0.55 + (t > 1.9 ? Math.sin(t * 50) * 0.02 : 0);
  // root (= chest side) moves forward by the stretch so the rear stays stuck; after the pop the rear shoots forward
  const xs = walkT * sp + (st - 1) * MID_W * (pop ? 0 : 1) + (pop ? 0.55 * MID_W + eo(env(t, 2.1, 2.5)) * 0.2 : 0);
  const scr = t > 0.9 && !pop;
  return P({
    x: xs, stretch: st, y: pop ? Math.max(0, Math.sin(env(t, 2.1, 2.4) * Math.PI)) * 0.06 : 0,
    legs: t < 0.7 ? trot(t / 0.46, 0.42) : scr ? [Math.sin(t * 34) * 0.8 + 0.2, Math.sin(t * 34 + 2) * 0.8 + 0.2, -0.35 + Math.sin(t * 25) * 0.2, -0.3] : [0, 0, 0, 0],
    rot: scr ? -0.05 : 0, head: scr ? 0.15 + Math.sin(t * 20) * 0.05 : 0, earN: scr ? 0.6 + Math.sin(t * 30) * 0.2 : 0.2, earF: 0.3,
    tail: t > 0.9 && !pop ? Math.sin(t * 40) * 0.5 : 0.4, ex: t < 0.85 ? "happy" : pop ? (t < 2.4 ? "surprised" : "happy") : t < 1.3 ? "surprised" : "scared",
  });
};
/** runs, skids, turns — the front dashes off and the long body "catches up" (stretch then snap) */
const stretch: ClipFn = (t, o = {}) => {
  const sp = o.inPlace ? 0 : 2.2 * (o.speed ?? 1);
  const r = run(Math.min(t, 0.55), { inPlace: true });
  const skid = sm(env(t, 0.55, 0.75));
  const sxT = turn(t, 0.8, 0.95);
  const dash = sm(env(t, 0.95, 1.2)), catchup = env(t, 1.2, 1.45);
  let st = t < 0.55 ? 1 : t < 0.8 ? lerp(1, 0.72, skid) : t < 0.95 ? 0.72 : t < 1.2 ? lerp(0.72, 1.7, dash) : lerp(1.7, 1, eo(catchup)) + spring(t, 1.45, -0.15, 16, 6);
  // x: forward run, stop; after the turn the front shoots back the other way while the rear stays put
  const x0 = Math.min(t, 0.55) * sp;
  const xs = t < 0.95 ? x0 : x0 - (st - 0.72) * MID_W - (t > 1.2 ? (t - 1.2) * sp * 0.6 : 0);
  const after = t > 0.95;
  return P({
    ...(t < 0.55 ? r : {}), x: xs, stretch: st, sx: sxT * (t < 0.55 ? r.sx : 1),
    rot: t > 0.55 && t < 0.8 ? -0.08 * skid : after ? -0.04 : r.rot,
    legs: t < 0.55 ? r.legs : t < 0.95 ? [0.6, 0.5, 0.7, 0.6] : gallop((t - 0.95) / 0.28, 0.8),
    earN: t < 0.55 ? r.earN : t < 0.95 ? -0.6 : 1.2 + Math.sin(t * 40) * 0.3, earF: t < 0.55 ? r.earF : t < 0.95 ? -0.4 : 1.0,
    head: after ? -0.05 : t > 0.55 ? -0.15 : r.head, tail: after ? 0.2 : 0.4, ex: t < 0.55 ? "happy" : t < 1.2 ? "surprised" : "happy",
  });
};

export const CLIPS = { idle, walk, run, bark, tail_wag, head_tilt, scared, hide_paws, trip_over_ears, roll_down, fail_jump, proud, sulk, sneak, sleep, salto_fail, steal_cap, stuck_in_door, stretch } satisfies Record<string, ClipFn>;
export type ClipName = keyof typeof CLIPS;
/** natural length of each clip in seconds; loop = can be repeated seamlessly */
export const CLIP_INFO: Record<ClipName, { dur: number; loop: boolean }> = {
  idle: { dur: 2.2, loop: true }, walk: { dur: 0.92, loop: true }, run: { dur: 0.6, loop: true }, bark: { dur: 0.9, loop: false },
  tail_wag: { dur: 1.45, loop: true }, head_tilt: { dur: 2.3, loop: false }, scared: { dur: 2.9, loop: false }, hide_paws: { dur: 2.2, loop: false },
  trip_over_ears: { dur: 2.2, loop: false }, roll_down: { dur: 2.0, loop: false }, fail_jump: { dur: 2.6, loop: false }, proud: { dur: 2.0, loop: true },
  sulk: { dur: 3.2, loop: false }, sneak: { dur: 1.8, loop: true }, sleep: { dur: 2.4, loop: true }, salto_fail: { dur: 2.6, loop: false },
  steal_cap: { dur: 2.2, loop: false }, stuck_in_door: { dur: 2.8, loop: false }, stretch: { dur: 1.9, loop: false },
};
/** evaluate a clip by name */
export const clipAt = (name: ClipName, t: number, o?: ClipOpts) => CLIPS[name](Math.max(0, t), o);

// ---------------------------------------------------------------- sequencing
const NUM: (keyof WurstPose)[] = ["x", "y", "rot", "sx", "sy", "stretch", "head", "headX", "headY", "earN", "earF", "tail", "capRot", "bubble"];
/** blend two poses (numbers lerp, discrete fields switch at k = 0.5) */
export function blendPose(a: WurstPose, b: WurstPose, k: number): WurstPose {
  if (k <= 0) return a; if (k >= 1) return b;
  const o: any = { ...(k < 0.5 ? a : b) };
  for (const n of NUM) o[n] = lerp(a[n] as number, b[n] as number, k);
  o.legs = a.legs.map((v, i) => lerp(v, b.legs[i], k));
  o.capPos = [lerp(a.capPos[0], b.capPos[0], k), lerp(a.capPos[1], b.capPos[1], k)];
  return o;
}
export type Step = { clip: ClipName | ClipFn; dur?: number; opts?: ClipOpts; /** cross-fade into this step, s (default 0.15) */ blend?: number };
/**
 * Chain clips into one pose function of time. x and facing carry over: a clip that ends turned
 * around (sx < 0) makes the next clips run mirrored, and the next clip starts where the last one ended.
 *   const wurstAt = chain([{ clip: "walk", dur: 1.2 }, { clip: "bark", opts: { variant: "double" } }, { clip: "tail_wag", dur: 1 }]);
 *   <Wurst position={[0, 0, 0]} pose={wurstAt(t - 3)} clock={t} />
 */
export function chain(steps: Step[]): (t: number) => WurstPose {
  const fn = (s: Step) => typeof s.clip === "string" ? CLIPS[s.clip] : s.clip;
  const durOf = (s: Step) => s.dur ?? (typeof s.clip === "string" ? CLIP_INFO[s.clip].dur : 1);
  // precompute start time, x offset and facing per step
  const meta: { t0: number; x0: number; dir: number }[] = [];
  let t0 = 0, x0 = 0, dir = 1;
  for (const s of steps) {
    meta.push({ t0, x0, dir });
    const d = durOf(s), end = fn(s)(d, s.opts);
    x0 += dir * end.x; dir *= Math.sign(end.sx) || 1; t0 += d;
  }
  const evalStep = (i: number, t: number) => {
    const s = steps[i], m = meta[i], p = fn(s)(Math.max(0, t - m.t0), s.opts);
    return { ...p, x: m.x0 + m.dir * p.x, sx: m.dir * p.sx };
  };
  return (t: number) => {
    let i = 0; while (i < steps.length - 1 && t >= meta[i + 1].t0) i++;
    const p = evalStep(i, Math.min(t, meta[i].t0 + durOf(steps[i]) + (i === steps.length - 1 ? 1e9 : 0)));
    const bl = steps[i].blend ?? 0.15;
    if (i > 0 && t - meta[i].t0 < bl) return blendPose(evalStep(i - 1, meta[i].t0), p, sm((t - meta[i].t0) / bl));
    return p;
  };
}
/** loop a clip (for gallery cells): plays it, holds the last pose `hold` s, repeats */
export const loopClip = (name: ClipName, t: number, o?: ClipOpts, hold = 0.6) => {
  const d = CLIP_INFO[name].dur; const L = CLIP_INFO[name].loop ? d : d + hold;
  return clipAt(name, ((t % L) + L) % L, o);
};
