// SHOPS clip additions (agent "shops") — built on the library (characters/anim/bruno.ts) + the s90 clip sets
// (clips_home HCLIPS, clips_town TCLIPS). No edits to src/characters/** or src/s90/**.
//   Bruno: air_type (types on an invisible search bar), card_tap ({side}: holds a card to the counter, waits),
//          hand_over ({side}: puts something on the counter / hands it over), count_fingers (mental maths),
//          pencil_wind (crouched: winds a cassette with a pencil, fast), cam_shoot (camera at the right eye, clicks),
//          selfie (holds the camera backwards at arm's length → FLASH → dazzled), egg_hold (holds a small toy at the chest, turns it),
//          walk_read (slow walk-in-place, head tilted reading the shelf), nod
//   Owner/clerks: lean_give ({side}: leans over the counter, hand down, gives a treat), finger_wag
//   Wurst: w_chew (head shakes, chewing, tail wags), w_beg (sits up on the hind legs, paws up), w_munch (happy chewing)
import { REST, Pose, ClipName, ClipOpts, pose as libPose, ground, kf, exAt, sstep, frog } from "../characters/anim/bruno";
import { REST as WREST, WurstPose, kf as wkf } from "../characters/wurst/anim";
import { HCLIPS, seat } from "../s90/clips_home";
import { TCLIPS, mirror } from "../s90/clips_town";

const TAU = Math.PI * 2;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const P = (o: Partial<Pose>): Pose => ({ ...REST, ...o, fx: { ...(o.fx || {}) } });
type SClip = { duration: number; loop: boolean; note: string; pose: (t: number, o: ClipOpts) => Pose };
const C: Record<string, SClip> = {};
const sided = (p: Pose, o: ClipOpts) => ((o.side ?? 1) < 0 ? mirror(p) : p);

C.air_type = { duration: 2.0, loop: true, note: "types on an invisible search bar in front of the chest, glances up, frowns", pose: (t) => {
  const jL = Math.max(0, Math.sin(t * 5.3 * TAU)), jR = Math.max(0, Math.sin(t * 5.3 * TAU + 2.2));
  return ground(P({ armL: -0.72 + 0.06 * jL, armLenL: 0.6 - 0.06 * jL, armLFront: true, holdL: "point", armR: -0.72 + 0.06 * jR, armLenR: 0.6 - 0.06 * jR, armRFront: true, holdR: "point",
    headTilt: 0.05 * Math.sin(t * 2.1), headY: -0.04, lean: 0.02 * Math.sin(t * 1.3), squash: 1 - 0.008 * (jL + jR),
    expression: (t % 2) < 1.2 ? "curious" : "annoyed", fx: { mark: (t % 2) > 1.3 ? 1 : 0, markText: "?" } }));
} };

C.card_tap = { duration: 2.6, loop: false, note: "holds a card to the counter on {side} (arm out, low), taps twice, waits… nothing", pose: (t, o) => {
  const r = kf(t, [[0, 0], [0.35, 1]]);
  const tap = t > 0.5 && t < 1.3 ? Math.max(0, Math.sin((t - 0.5) * 2.5 * TAU)) : 0;
  const shake = t > 1.8 && t < 2.3 ? Math.sin(t * 40) * 0.06 : 0;
  const p = ground(P({ armR: lerp(0.15, 1.05, r) - 0.1 * tap + shake, armLenR: lerp(1, 1.12, r), holdR: "open", armL: 0.18,
    lean: -0.08 * r, headTilt: -0.1 * r, headY: -0.03 * r,
    expression: exAt(t, [[0, "smug"], [0.9, "neutral"], [1.4, "curious"], [1.9, "stunned"]]), fx: { mark: t > 1.5 ? 1 : 0, markText: "?" } }));
  return sided(p, o);
} };

C.hand_over = { duration: 1.4, loop: false, note: "puts something on the counter / hands it over on {side}, then pulls the hand back", pose: (t, o) => {
  const r = kf(t, [[0, 0], [0.4, 1], [0.8, 1], [1.2, 0]]);
  const p = ground(P({ armR: lerp(0.15, 1.25, r), armLenR: lerp(1, 1.15, r), holdR: r > 0.3 ? "open" : "none", armL: 0.2, lean: -0.07 * r, headTilt: -0.08 * r,
    expression: exAt(t, [[0, "neutral"], [0.3, "smile"]]) }));
  return sided(p, o);
} };

C.count_fingers = { duration: 2.4, loop: true, note: "mental maths: counts on the fingers of the left hand with the right index, eyes up, sweat", pose: (t) => {
  const k = Math.max(0, Math.sin(t * 2.5 * TAU));
  return ground(P({ armL: -0.55, armLenL: 0.62, armLFront: true, holdL: "open", armR: -0.75 + 0.12 * k, armLenR: 0.62, armRFront: true, holdR: "point",
    headTilt: 0.14 + 0.03 * Math.sin(t * 3), headY: 0.02, lean: 0.03, expression: (t % 2.4) < 1.6 ? "think" : "worried", fx: { sweat: 0.6 } }));
} };

C.pencil_wind = { duration: 1.0, loop: true, note: "crouched/sitting: left hand holds a cassette at the chest, right hand winds a pencil in fast circles", pose: (t) => {
  const a = t * 3 * TAU;
  return ground(P({ armL: -0.66, armLenL: 0.58, armLFront: true, holdL: "open", armR: -0.6 + 0.16 * Math.sin(a), armLenR: 0.58 + 0.06 * Math.cos(a), armRFront: true, holdR: "point",
    headY: -0.06, headTilt: 0.04 * Math.sin(a * 0.25), squash: 1 - 0.006 * Math.sin(a), expression: "annoyed", fx: { sweat: 0.7 } }));
} };

C.cam_shoot = { duration: 0.5, loop: true, note: "camera at the right eye (both hands up), finger clicks, small recoil per shot; bounces happily", pose: (t) => {
  const c = Math.max(0, 1 - (t % 0.5) / 0.12);
  return ground(P({ armR: 2.72, armLenR: 0.86, armRFront: true, holdR: "open", armL: -2.5, armLenL: 0.62, armLFront: true, holdL: "open",
    headTilt: -0.12, headY: -0.02 - 0.015 * c, lean: -0.03 + 0.02 * c, legL: 0.06, legR: 0.06, kneeL: -0.08, kneeR: -0.08, liftL: 0.1, liftR: 0.1,
    squash: 1 - 0.015 * c, expression: "grin" }));
} };

C.selfie = { duration: 2.6, loop: false, note: "holds the camera backwards at arm's length up-right, grins… FLASH (1.0) → recoils, dazzled, stars", pose: (t) => {
  const up = kf(t, [[0, 0], [0.4, 1], [1.05, 1], [1.4, 0.2]]);
  const fl = kf(t, [[1.0, 0], [1.08, 1], [1.6, 0.6], [2.6, 0.2]]);
  const p = ground(P({ armR: lerp(0.15, 2.35, up), armLenR: lerp(1, 1.15, up), holdR: "open", armL: 0.2 + 0.9 * fl, armLenL: 1, holdL: "open",
    headTilt: -0.12 * up + 0.2 * fl, lean: -0.05 * up + 0.12 * fl, headY: -0.04 * fl, roll: 0.06 * fl * Math.sin(t * 6),
    expression: exAt(t, [[0, "grin"], [0.4, "smug"], [1.0, "shocked"], [1.3, "dizzy"]]), fx: { stars: t > 1.15 ? 1 : 0 } }));
  return p;
} };

C.egg_hold = { duration: 2.4, loop: true, note: "holds a small toy at the chest with the left hand, right index pokes it, turns his head (puzzled)", pose: (t) => {
  const poke = Math.max(0, Math.sin(t * 1.7 * TAU)) * ((t % 2.4) < 1.4 ? 1 : 0);
  return ground(P({ armL: -0.78, armLenL: 0.56, armLFront: true, holdL: "open", armR: -0.55 + 0.1 * poke, armLenR: 0.6, armRFront: true, holdR: "point",
    headTilt: 0.16 * Math.sin(t * TAU / 2.4), headY: -0.05, expression: (t % 2.4) < 1.2 ? "curious" : "think", fx: { mark: 1, markText: "?" } }));
} };

C.walk_read = { duration: 1.4, loop: true, note: "slow walk in place, head tilted to read the shelf on {side}, finger along the spines", pose: (t, o) => {
  const p = libPose("walk", t * 0.72);
  p.headTilt = -0.22 + 0.03 * Math.sin(t * 2); p.expression = "curious"; p.armR = 1.0 + 0.08 * Math.sin(t * 4.5); p.armLenR = 1.1; p.holdR = "point";
  return sided(p, o);
} };

C.nod = { duration: 1.2, loop: true, note: "nods, smiles", pose: (t) => ground(P({ headY: -0.04 * Math.max(0, Math.sin(t * 2.5 * TAU)), headTilt: 0.04, armL: 0.2, armR: 0.2, holdL: "open", holdR: "open", expression: "smile" })) };

C.lean_give = { duration: 2.0, loop: false, note: "(owner) leans over the counter toward {side}, arm down, gives a treat, straightens", pose: (t, o) => {
  const b = kf(t, [[0, 0], [0.5, 1], [1.3, 1], [1.8, 0]]);
  const p = ground(P({ lean: -0.38 * b, headTilt: -0.2 * b, armR: lerp(0.2, 0.45, b), armLenR: lerp(1, 1.25, b), holdR: b > 0.4 ? "open" : "none", armL: 0.25 + 0.3 * b,
    expression: exAt(t, [[0, "smile"], [0.5, "grin"], [1.4, "smile"]]) }));
  return sided(p, o);
} };

C.finger_wag = { duration: 1.6, loop: true, note: "(clerk) raises the index finger and wags it: 'zurückspulen!'", pose: (t) => ground(P({ armR: 2.5 + 0.18 * Math.sin(t * 4 * TAU), armLenR: 0.8, holdR: "point", armL: 0.4, holdL: "open",
  headTilt: 0.06 * Math.sin(t * 2 * TAU), expression: "talk" })) };

C.sit_floor = { duration: 2.0, loop: true, note: "sits on the floor, legs forward (use seat-less: knees up)", pose: (t) => {
  const p = ground(P({ ...frog(0.6), armL: 0.3, armR: 0.3, holdL: "open", holdR: "open", headTilt: 0.04 * Math.sin(t * 2), expression: "neutral" }));
  return p;
} };

C.hop_bonk = { duration: 2.4, loop: false, note: "excited little hop under a low canopy → BONK (head hits it at 0.42) → drops, wobbles, stars, rubs his head", pose: (t) => {
  const crouch = kf(t, [[0, 0], [0.2, 1], [0.3, 0]]);
  const dy = kf(t, [[0.22, 0], [0.42, 0.3], [0.5, 0.26], [0.72, 0]]);
  const rub = kf(t, [[1.0, 0], [1.25, 1], [2.1, 1], [2.4, 0]]);
  const p = ground(P({ ...frog(0.3 * crouch + 0.2 * kf(t, [[0.68, 0], [0.74, 1], [0.95, 0]])), armL: kf(t, [[0, 0.2], [0.3, 1.2], [0.45, 1.5], [0.9, 0.4]]), armR: lerp(kf(t, [[0, 0.2], [0.3, 1.3], [0.45, 1.6], [0.9, 0.5]]), 2.75, rub) + (rub > 0.9 ? 0.08 * Math.sin(t * 40) : 0),
    armLenR: lerp(1, 1.22, rub), holdR: rub > 0.5 ? "open" : "none", headY: -0.08 * kf(t, [[0.42, 0], [0.48, 1], [0.8, 0]]), roll: 0.06 * Math.sin(Math.max(0, t - 0.45) * 9) * Math.exp(-Math.max(0, t - 0.45) * 2.5),
    squash: 1 + 0.06 * kf(t, [[0.3, 0], [0.38, 1], [0.42, 0]]) - 0.08 * kf(t, [[0.42, 0], [0.46, 1], [0.58, 0]]) - 0.06 * kf(t, [[0.7, 0], [0.74, 1], [0.86, 0]]),
    expression: exAt(t, [[0, "grin"], [0.42, "ouch"], [0.8, "dizzy"], [1.8, "annoyed"]]), fx: { stars: t > 0.45 && t < 2.0 ? 1 : 0, mark: t > 0.42 && t < 0.8 ? 1 : 0, markText: "!", dust: t >= 0.72 ? t - 0.72 : undefined } }));
  p.dy += dy; return p;
} };

export const SCLIPS = C;
export type SClipName = "air_type" | "card_tap" | "hand_over" | "count_fingers" | "pencil_wind" | "cam_shoot" | "selfie" | "egg_hold" | "walk_read" | "nod" | "lean_give" | "finger_wag" | "sit_floor";
export type AnyS = ClipName | SClipName | string;

/** pose of ANY clip by name: shops → town → home → library */
export function poseS(name: AnyS, t: number, o: ClipOpts = {}): Pose {
  const c = (C as any)[name] ?? (TCLIPS as any)[name] ?? (HCLIPS as any)[name];
  if (!c) return libPose(name as ClipName, t, o);
  const lt = c.loop ? ((t % c.duration) + c.duration) % c.duration : Math.min(Math.max(t, 0), c.duration);
  return c.pose(lt, o);
}
const mix = (a: Pose, b: Pose, k: number): Pose => {
  const o: any = {};
  for (const key of Object.keys(REST) as (keyof Pose)[]) { const va = a[key] as any, vb = b[key] as any; o[key] = typeof va === "number" ? lerp(va, vb, k) : k < 0.5 ? va : vb; }
  o.fx = k < 0.5 ? a.fx : b.fx; return o as Pose;
};
export type SOpts = ClipOpts & { blend?: number; offset?: number; speed?: number; seat?: boolean };
export type SSeg = [AnyS, number, number] | [AnyS, number, number, SOpts];
/** play() for every clip set (no root travel: move him with position) */
export function playS(seq: SSeg[], t: number, blend = 0.22): Pose {
  let i = 0; while (i < seq.length - 1 && t >= seq[i + 1][1]) i++;
  const ev = (j: number, tt: number) => { const [n, a, , o] = seq[j] as any; const p = poseS(n, (tt - a) * (o?.speed ?? 1) + (o?.offset || 0), o || {}); return o?.seat ? seat(p) : p; };
  const cur = ev(i, Math.max(t, seq[0][1]));
  const bl = (seq[i] as any)[3]?.blend ?? blend;
  if (i > 0 && t - seq[i][1] < bl) return mix(ev(i - 1, t), cur, sstep((t - seq[i][1]) / bl));
  return cur;
}

// ------------------------------------------------------------------ Wurst
const W = (o: Partial<WurstPose>): WurstPose => ({ ...WREST, ...o });
/** chews on something held in the mouth: head shakes side to side, growly, tail wags */
export const w_chew = (t: number): WurstPose => {
  const s = Math.sin(t * 7 * TAU);
  return W({ head: -0.2 + 0.18 * s, headX: 0.02 * s, headY: -0.02, rot: -0.04 + 0.03 * s, earN: 0.6 + 0.5 * s, earF: 0.5 - 0.4 * s, legs: [0.25, 0.2, -0.1, -0.1],
    tail: 0.7 + 0.4 * Math.sin(t * 4 * TAU), sx: 1, sy: 1 + 0.02 * s, ex: (t % 1.2) < 0.9 ? "sly" : "happy" });
};
/** sits up and begs (front paws up), head tilt, tail sweeping */
export const w_beg = (t: number): WurstPose => {
  const d = sstep(Math.min(1, t / 0.4));
  return W({ rot: 0.75 * d, y: 0.02 * d, legs: [-1.2 * d + 0.2 * Math.sin(t * 9) * d, -1.0 * d + 0.2 * Math.sin(t * 9 + 1) * d, 1.3 * d, 1.2 * d], head: -0.55 * d + 0.12 * Math.sin(t * 2.2),
    earN: 0.3 + 0.1 * Math.sin(t * 3), earF: 0.3, tail: 0.3 + 0.4 * Math.sin(t * 3 * TAU), ex: "happy" });
};
/** happy munching (mouth works, eyes closed-ish, tail wagging fast) */
export const w_munch = (t: number): WurstPose => {
  const m = Math.max(0, Math.sin(t * 4 * TAU));
  return W({ head: 0.12 + 0.05 * m, headY: -0.01 * m, earN: 0.15 + 0.06 * m, earF: 0.18, tail: 0.6 + 0.5 * Math.sin(t * 5 * TAU), sy: 1 + 0.015 * m, ex: m > 0.5 ? "happy" : "proud" });
};
/** dazzled by a flash: eyes squeezed, wobble */
export const w_dazzle = (t: number): WurstPose => W({ head: 0.1 * Math.sin(t * 5), rot: 0.05 * Math.sin(t * 4), earN: 0.6, earF: 0.5, tail: 0.1, ex: "dizzy" });
export { wkf };
