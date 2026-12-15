// home2 clip additions (agent "home2" ONLY), built on the exported helpers of the Bruno / Wurst libraries
// and s90/clips_home (no edits there). Bruno: tv_swipe, zap, sofa_dig, yank, remote_aim, read_mag, shock, relieved,
// pager_mouth, nod, drum, doze, lean_in, cover_ears, worry, press(x,y). Wurst: sit, hypno, salute, howl, jolt, nod, ears_down.
import { CLIPS, Clip, ClipName, ClipOpts, Pose, REST, exAt, ground, kf, sstep } from "../characters/anim/bruno";
import { REST as WREST, WurstPose, ClipFn, kf as wkf } from "../characters/wurst/anim";
import { HCLIPS, seat } from "../s90/clips_home";

const TAU = Math.PI * 2;
const P = (o: Partial<Pose>): Pose => ({ ...REST, ...o, fx: { ...(o.fx || {}) } });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const wob = (t: number, t0: number, amp: number, freq = 2.2, decay = 4) => (t < t0 ? 0 : amp * Math.sin((t - t0) * freq * TAU) * Math.exp(-(t - t0) * decay));
const HAND = (292 - 20) / 512;

/** put one hand at (tx, ty) in the Bruno root frame (side +1 = right arm / screen right). Call after ground()/seat(). */
export function reach(p: Pose, side: 1 | -1, tx: number, ty: number, front = true): Pose {
  const dx = tx - p.dx - side * 0.2, dy = ty - p.dy - 1.36;
  const a = Math.atan2(side * dx, -dy), len = Math.max(0.35, Math.hypot(dx, dy) / HAND);
  if (side > 0) { p.armR = a; p.armLenR = len; p.armRFront = front; } else { p.armL = a; p.armLenL = len; p.armLFront = front; }
  return p;
}
const S = (p: Pose) => seat(p); // seated version
const base = (o: Partial<Pose>) => ground(P(o));

const H: Record<string, Clip> = {};
H.tv_swipe = { duration: 2.6, loop: false, note: "standing right of the TV: swipes over the screen with the left index finger, taps, frowns", pose: (t) => {
  const up = kf(t, [[0, 0], [0.3, 1]]);
  const sw = t < 0.35 ? 0 : t < 1.5 ? ((t - 0.35) % 0.38) / 0.38 : 1; // swipe phase
  const swx = t < 1.5 ? kf(sw, [[0, 0], [0.65, 1], [1, 0]]) : 0;
  const tap = t > 1.6 && t < 2.1 ? Math.max(0, Math.sin((t - 1.6) * TAU * 4)) : 0;
  const p = base({ lean: -0.06 * up, headTilt: 0.12 * up + 0.03 * Math.sin(t * 7), headY: -0.02, holdL: "point", holdR: "open", armR: 0.2,
    expression: exAt(t, [[0, "curious"], [0.9, "think"], [1.55, "annoyed"], [2.2, "stunned"]]), fx: { mark: t > 2.1 ? 1 : 0, markText: "?" } });
  return reach(p, -1, lerp(-0.25, -0.72 - 0.4 * swx + 0.06 * tap, up), lerp(0.75, 1.42 + 0.05 * Math.sin(sw * Math.PI), up), true);
} };
H.zap = { duration: 2.2, loop: false, note: "electric shock from the TV: jolt, arms out, jitter, then stunned wobble", pose: (t) => {
  const j = t < 0.9 ? Math.sin(t * 70) * Math.exp(-t * 2.2) : 0;
  const hop = kf(t, [[0, 0], [0.08, 0.16], [0.3, 0.05], [0.5, 0]]);
  const p = base({ armL: 1.45 + 0.2 * j, armR: 1.45 - 0.2 * j, armLenL: 1.1, armLenR: 1.1, holdL: "open", holdR: "open", roll: 0.06 * j + wob(t, 0.9, 0.05, 1.2, 1.5), squash: 1 + 0.06 * j,
    legL: 0.25 * Math.abs(j), legR: 0.25 * Math.abs(j), headTilt: 0.1 * j, expression: exAt(t, [[0, "shocked"], [1.0, "stunned"], [1.8, "dizzy"]]), fx: { mark: t < 0.9 ? 1 : 0, markText: "!", stars: t > 1.6 ? 0.8 : 0 } });
  p.dy += hop; return p;
} };
H.sofa_dig = { duration: 2.2, loop: false, note: "seated: digs into the sofa cushion at his side ({side}) for the remote", pose: (t, o) => {
  const sd = o.side ?? 1, k = kf(t, [[0, 0], [0.3, 1]]), dig = Math.sin(t * TAU * 2.4);
  const p = S(P({ lean: -sd * 0.22 * k, headTilt: -sd * 0.2 * k + 0.05 * dig, headY: -0.05 * k, holdL: "open", holdR: "open", armL: 0.3, armR: 0.3,
    expression: exAt(t, [[0, "curious"], [0.8, "worried"], [1.6, "annoyed"]]) }));
  reach(p, sd as 1 | -1, sd * lerp(0.5, 0.85 + 0.08 * dig, k), lerp(0.9, 0.55 + 0.06 * Math.abs(dig), k), false);
  return reach(p, (-sd) as 1 | -1, -sd * 0.0 + sd * lerp(-0.2, 0.55 + 0.06 * Math.sin(t * TAU * 2.4 + 2), k), lerp(0.9, 0.62, k), true);
} };
H.yank = { duration: 1.6, loop: false, note: "seated: yanks the remote out from under the dog and holds it up high ({side})", pose: (t, o) => {
  const sd = o.side ?? 1, up = kf(t, [[0, 0], [0.25, 1]]);
  const p = S(P({ lean: -sd * 0.1 * (1 - up), headTilt: -sd * 0.12 + 0.04 * Math.sin(t * 6), holdL: "open", holdR: "open", armL: 0.3, armR: 0.3, squash: 1 + 0.04 * wob(t, 0.25, 1, 3, 5),
    expression: exAt(t, [[0, "surprised"], [0.35, "grin"]]), fx: { mark: t > 0.3 && t < 1.2 ? 1 : 0, markText: "!" } }));
  return reach(p, sd as 1 | -1, sd * lerp(0.85, 0.55, up), lerp(0.55, 2.0, up), false);
} };
H.remote_aim = { duration: 2.4, loop: true, note: "seated: aims the remote at the TV (towards camera) and clicks, clicks, clicks", pose: (t) => {
  const click = Math.max(0, Math.sin(t * TAU * 2.5)) * (t % 2.4 < 1.8 ? 1 : 0);
  const p = S(P({ lean: 0.03, headTilt: 0.04 * Math.sin(t * 3), holdL: "open", armL: 0.3, expression: exAt(t % 2.4, [[0, "curious"], [1.0, "annoyed"]]), fx: { mark: t % 2.4 > 1.6 ? 1 : 0, markText: "?" } }));
  return reach(p, 1, 0.62, 1.38 + 0.04 * click, true);
} };
/** both hands hold the magazine at the chest; the right hand turns pages at `flips` (local seconds) */
export const readMag = (flips: number[]): Clip => ({ duration: 99, loop: false, note: "seated: reads a TV guide, turns pages", pose: (t) => {
  let f = 0; for (const t0 of flips) if (t >= t0 && t < t0 + 0.45) f = (t - t0) / 0.45;
  const arc = Math.sin(f * Math.PI);
  const p = S(P({ headY: -0.06, headTilt: 0.04 * Math.sin(t * 1.7), holdL: "open", holdR: "open", expression: exAt(t % 3, [[0, "curious"], [1.4, "think"]]) }));
  reach(p, -1, -0.34, 1.12, true);
  return reach(p, 1, lerp(0.34, -0.15, f), 1.12 + 0.14 * arc, true);
} });
H.shock = { duration: 3.0, loop: false, note: "seated: the magazine drops a bit, eyes wide, trembling, sweat", pose: (t) => {
  const k = kf(t, [[0, 0], [0.25, 1]]), tr = Math.sin(t * 55) * 0.012 * k;
  const p = S(P({ lean: 0.04 * k, headY: 0.03 * k, headTilt: tr * 3, squash: 1 + 0.03 * k + tr, holdL: "open", holdR: "open", expression: exAt(t, [[0, "surprised"], [0.2, "shocked"], [1.6, "scared"]]), fx: { sweat: k, mark: t > 0.15 && t < 1.0 ? 1 : 0, markText: "!" } }));
  reach(p, -1, -0.38, lerp(1.12, 0.92, k), true); return reach(p, 1, 0.38, lerp(1.12, 0.92, k), true);
} };
H.relieved = { duration: 2.4, loop: false, note: "seated: wipes his brow, phew, smiles", pose: (t) => {
  const w = kf(t, [[0, 0], [0.3, 1], [0.9, 1], [1.2, 0]]), sx = Math.sin(t * TAU * 1.2) * w;
  const p = S(P({ squash: 1 - 0.03 * kf(t, [[1.0, 0], [1.3, 1], [2.0, 0.3]]), headTilt: 0.06, holdL: "open", holdR: "open", armL: 0.3, expression: exAt(t, [[0, "worried"], [1.0, "smile"], [1.8, "grin"]]) }));
  return reach(p, 1, lerp(0.45, 0.05 + 0.15 * sx, w), lerp(0.8, 2.08, w), true);
} };
H.pager_mouth = { duration: 3.4, loop: false, note: "seated: holds the pager to his mouth like a voice message, talks, then looks at it, waits", pose: (t) => {
  const m = kf(t, [[0, 0], [0.35, 1], [1.8, 1], [2.2, 0]]);
  const p = S(P({ headTilt: 0.05 + 0.04 * Math.sin(t * 6) * m, headY: -0.03 * (1 - m), holdR: "open", armR: 0.3,
    expression: t < 0.35 ? "curious" : t < 1.85 ? "talk" : t < 2.6 ? "curious" : "stunned", fx: { mark: t > 2.5 ? 1 : 0, markText: "?" } }));
  return reach(p, -1, lerp(-0.1, -0.12, m), lerp(1.15, 1.66, m), true);
} };
H.nod = { duration: 2.0, loop: true, note: "seated: determined nods 'Also gut'", pose: (t) => {
  const n = Math.max(0, Math.sin(t * TAU * 1.5));
  return S(P({ headY: -0.045 * n, headTilt: -0.04, squash: 1 - 0.01 * n, holdL: "open", holdR: "open", armL: 0.28, armR: 0.28, expression: exAt(t % 2, [[0, "smug"], [1.2, "smile"]]) }));
} };
H.drum = { duration: 99, loop: false, note: "seated at the desk: chin on the left hand, right fingers drum on the desk", pose: (t) => {
  const d = Math.abs(Math.sin(t * TAU * 3.2)) * (Math.sin(t * 1.1) > -0.5 ? 1 : 0.2);
  const p = S(P({ headTilt: -0.14 + 0.02 * Math.sin(t * 0.8), headY: -0.04, lean: -0.04, holdL: "open", holdR: "open", expression: exAt(t % 4, [[0, "annoyed"], [2.2, "neutral"], [3.0, "annoyed"]]) }));
  reach(p, -1, -0.12, 1.62, true); return reach(p, 1, 0.62, 1.0 + 0.04 * d, true);
} };
H.doze = { duration: 99, loop: false, note: "seated: head droops, nods off, jerks up", pose: (t) => {
  const c = t % 3.2, droop = kf(c, [[0, 0], [2.2, 1], [2.4, 0.1]]);
  const p = S(P({ headTilt: -0.1 - 0.22 * droop, headY: -0.03 - 0.07 * droop, lean: -0.05 * droop, holdL: "open", holdR: "open", expression: c > 2.2 && c < 2.6 ? "surprised" : droop > 0.5 ? "smile" : "neutral" }));
  reach(p, -1, -0.12, 1.6 - 0.1 * droop, true); return reach(p, 1, 0.5, 0.9, true);
} };
H.lean_in = { duration: 99, loop: false, note: "seated: leans in to the screen, impatient", pose: (t) => {
  const p = S(P({ lean: -0.12, headTilt: 0.12 + 0.03 * Math.sin(t * 2), headY: 0.02, holdL: "open", holdR: "open", expression: exAt(t % 3.5, [[0, "curious"], [1.6, "annoyed"], [2.6, "think"]]) }));
  reach(p, -1, -0.5, 1.0, true); return reach(p, 1, 0.5, 1.0 + 0.03 * Math.abs(Math.sin(t * 9)), true);
} };
H.cover_ears = { duration: 99, loop: false, note: "seated: covers the ears, squints", pose: (t) => {
  const k = kf(t, [[0, 0], [0.3, 1]]);
  const p = S(P({ squash: 1 - 0.02 * Math.abs(Math.sin(t * 9)), headTilt: 0.04 * Math.sin(t * 11), holdL: "open", holdR: "open", expression: exAt(t, [[0, "surprised"], [0.3, "ouch"]]) }));
  reach(p, -1, lerp(-0.4, -0.5, k), lerp(1.0, 1.86, k), false); return reach(p, 1, lerp(0.4, 0.5, k), lerp(1.0, 1.86, k), false);
} };
H.worry = { duration: 99, loop: false, note: "seated: hands on the cheeks, worried, sweat", pose: (t) => {
  const p = S(P({ headTilt: 0.05 * Math.sin(t * 4), squash: 1 + 0.01 * Math.sin(t * 20), holdL: "open", holdR: "open", expression: exAt(t % 3, [[0, "worried"], [1.5, "scared"]]), fx: { sweat: 1 } }));
  reach(p, -1, -0.36, 1.68, true); return reach(p, 1, 0.36, 1.68, true);
} };
H.sit_watch = { duration: 99, loop: false, note: "seated on the sofa, relaxed, watching", pose: (t) => {
  const b = Math.sin(t * 1.3);
  return S(P({ lean: 0.02 * b, headTilt: 0.04 * Math.sin(t * 0.9), squash: 1 + 0.01 * Math.sin(t * 3), armL: 0.35, armR: 0.35, holdL: "open", holdR: "open", expression: exAt(t % 5, [[0, "neutral"], [2.5, "smile"], [3.6, "neutral"]]) }));
} };
H.sit_laugh = { duration: 99, loop: false, note: "seated: laughs at the TV", pose: (t) => S(CLIPS.laugh.pose(t % 1.6, {})) };
H.sit_facepalm = { duration: 2.4, loop: false, note: "seated facepalm", pose: (t) => S(CLIPS.facepalm.pose(Math.min(t, 2.4), {})) };
H.sit_celebrate = { duration: 2.2, loop: false, note: "seated cheer", pose: (t) => S(CLIPS.celebrate.pose(Math.min(t, 2.2), {})) };
H.sit_shrug = { duration: 1.8, loop: false, note: "seated shrug", pose: (t) => S(CLIPS.shrug.pose(Math.min(t, 1.8), {})) };
/** reach and press a button at (x, y) (root frame), with a poke */
export const press = (x: number, y: number, side: 1 | -1 = 1, seated = true): Clip => ({ duration: 99, loop: false, note: "press a button", pose: (t) => {
  const k = kf(t, [[0, 0], [0.35, 1]]), poke = kf(t, [[0.45, 0], [0.55, 1], [0.75, 0], [0.85, 1], [1.0, 0]]);
  const p0 = P({ lean: side * 0.05 * k, headTilt: -side * 0.1 * k, holdL: "open", holdR: "point", armL: 0.3, expression: exAt(t, [[0, "grin"], [0.5, "smug"], [1.1, "curious"]]) });
  if (side < 0) { p0.holdL = "point"; p0.holdR = "open"; p0.armR = 0.3; }
  const p = seated ? S(p0) : ground(p0);
  return reach(p, side, lerp(side * 0.4, x + side * 0.03 * poke, sstep(k)), lerp(0.9, y, sstep(k)), true);
} });

export const BCLIPS = H;
type AnyClip = string | Clip;
export type Seg2 = [AnyClip, number, number] | [AnyClip, number, number, ClipOpts & { blend?: number; offset?: number; speed?: number; seat?: boolean; move?: boolean }];
function evalClip(c: AnyClip, t: number, o: ClipOpts): Pose {
  const clip: Clip | undefined = typeof c === "string" ? (H[c] ?? (HCLIPS as any)[c] ?? (CLIPS as any)[c as ClipName]) : c;
  if (!clip) return { ...REST, fx: {} };
  const lt = clip.loop ? ((t % clip.duration) + clip.duration) % clip.duration : Math.min(Math.max(t, 0), clip.duration);
  return clip.pose(lt, o);
}
const mixPose = (a: Pose, b: Pose, k: number): Pose => {
  const o: any = {};
  for (const key of Object.keys(REST) as (keyof Pose)[]) { const va = a[key] as any, vb = b[key] as any; o[key] = typeof va === "number" ? lerp(va, vb, k) : k < 0.5 ? va : vb; }
  o.fx = k < 0.5 ? a.fx : b.fx; return o as Pose;
};
/** play() over library + clips_home + home2 clips (string names or Clip objects); {move:true} advances dx at the clip speed */
export function play2(seq: Seg2[], t: number, blend = 0.22): Pose {
  const travel = (i: number, tt: number) => { let d = 0; for (let j = 0; j <= i; j++) { const [n, a, b, o] = seq[j] as any; const cl = typeof n === "string" ? (CLIPS as any)[n] : n; const sp = (o?.move && cl?.speed) || 0; d += sp * (Math.min(Math.max(tt, a), j === seq.length - 1 ? Infinity : b) - a); } return d; };
  const ev = (i: number, tt: number) => { const [n, a, , o] = seq[i] as any; let p = evalClip(n, (tt - a) * (o?.speed ?? 1) + (o?.offset || 0), o || {}); if (o?.seat) p = seat(p); p = { ...p, dx: p.dx + travel(i, tt) }; return p; };
  let i = 0; while (i < seq.length - 1 && t >= seq[i + 1][1]) i++;
  const cur = ev(i, Math.max(t, seq[0][1]));
  const bl = (seq[i] as any)[3]?.blend ?? blend;
  if (i > 0 && t - seq[i][1] < bl) return mixPose(ev(i - 1, t), cur, sstep((t - seq[i][1]) / bl));
  return cur;
}

// ------------------------------------------------------------------ Wurst
const WP = (o: Partial<WurstPose>): WurstPose => ({ ...WREST, ...o });
const SIT = { rot: 0.34, y: -0.035, legs: [-0.34, -0.3, 1.25, 1.15] as [number, number, number, number] };
export const w_sit: ClipFn = (t) => { const br = Math.sin(t * TAU / 2.2);
  return WP({ ...SIT, sy: 1 + br * 0.012, head: -0.2 + Math.sin(t * 0.9) * 0.05, tail: 0.25 + Math.sin(t * TAU * 1.1) * 0.25, earN: 0.06 + Math.sin(t * 1.3) * 0.04, earF: 0.1, ex: "neutral" }); };
export const w_hypno: ClipFn = (t) => { const sway = Math.sin(t * 1.6);
  return WP({ ...SIT, rot: SIT.rot - 0.04 + 0.03 * sway, head: -0.16 + 0.1 * sway, headX: 0.015 * sway, earN: -0.15, earF: -0.05, tail: 0.15 + 0.05 * Math.sin(t * 2), ex: Math.sin(t * 0.7) > 0.6 ? "listening" : "surprised", sy: 1 + Math.sin(t * 5) * 0.008 }); };
export const w_salute: ClipFn = (t) => { const k = wkf(t, [[0, 0], [0.35, 1]]), tr = Math.sin(t * 40) * 0.03 * k;
  return WP({ ...SIT, legs: [-0.34 + 2.75 * k + tr, -0.3, 1.25, 1.15], head: -0.2 + 0.32 * k, sy: 1 + 0.05 * k, sx: 1 - 0.02 * k, earN: 0.06 + 0.2 * k, earF: 0.1 + 0.1 * k, tail: 0.3 + 0.5 * k + Math.sin(t * 25) * 0.2 * k, ex: k > 0.5 ? "proud" : "neutral" }); };
export const w_howl: ClipFn = (t) => { const h = Math.sin(t * TAU * 0.9);
  return WP({ ...SIT, rot: SIT.rot + 0.1, head: 0.65 + 0.12 * h, headY: 0.03, earN: 0.5 + 0.35 * Math.sin(t * 14), earF: 0.4 + 0.3 * Math.sin(t * 14 + 1), sy: 1.04 + 0.02 * h, tail: 0.4 + 0.3 * Math.sin(t * 9), ex: "bark" }); };
export const w_jolt: ClipFn = (t) => { const y = wkf(t, [[0, -0.05], [0.12, 0.2], [0.3, 0], [0.38, 0.03], [0.5, 0]]), ears = wkf(t, [[0, 0.1], [0.12, 1.4], [0.6, 0.5], [1.2, 0.1]]);
  const sh = t > 0.5 ? Math.sin((t - 0.5) * 28) * Math.exp(-(t - 0.5) * 3) : 0;
  return WP({ y, sy: 1 + wkf(t, [[0, -0.1], [0.12, 0.12], [0.3, -0.05], [0.4, 0]]), earN: ears + 0.3 * sh, earF: ears * 0.9, head: 0.2 * wkf(t, [[0, 0], [0.12, 1], [0.8, 0]]) + 0.1 * sh, legs: [0.5 * (1 - Math.min(1, t * 2)), 0.4 * (1 - Math.min(1, t * 2)), -0.2, -0.1], tail: 0.6, ex: t < 0.6 ? "surprised" : t < 1.6 ? "dizzy" : "sulky" }); };
export const w_nod: ClipFn = (t) => { const n = Math.max(0, Math.sin(t * TAU * 1.5));
  return WP({ ...SIT, head: -0.15 - 0.2 * n, earN: 0.1 + 0.25 * n, earF: 0.12, tail: 0.5 + 0.4 * Math.sin(t * 20), ex: "happy" }); };
export const w_ears_down: ClipFn = (t) => WP({ ...SIT, rot: SIT.rot - 0.08, head: -0.38 + 0.03 * Math.sin(t * 2), earN: -0.35, earF: -0.2, tail: -0.3, ex: "sulky" });
export const w_lie: ClipFn = (t) => { const look = Math.sin(t * 1.3);
  return WP({ y: -0.06, sy: 0.9, legs: [1.25, 1.15, -1.2, -1.1], head: 0.1 + 0.06 * look, earN: 0.1, earF: 0.12, tail: 0.1 + 0.3 * Math.max(0, Math.sin(t * TAU * 1.2)), ex: "neutral" }); };
export const w_tv_glow: ClipFn = (t) => w_hypno(t);
void wkf;
