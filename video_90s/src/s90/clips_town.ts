// TOWN clip additions (agent B) — extra Bruno + Wurst clips for the 90s town/bus shots, built on the
// library conventions (../characters/anim/bruno.ts, ../characters/wurst/anim.ts) WITHOUT editing them.
//
//   Bruno: phantom_phone  pat_pockets  check_wrist  wait_hips  dial  phone_listen  take_low  bliss_sit
//          snap_look  reach_slow  coin_insert   (+ every library clip by name)
//   Wurst: sit  wind_ears  carry  snap_head      (+ every library clip by name via chain())
//
//   const p = playB([["pat_pockets", 0, 1.4], ["take_low", 1.4, 2.6, { side: -1 }]], t);
//   <Bruno pose={p} t={t} position={…} />
//
// Arm geometry (Character.tsx): shoulders at (±0.2, 1.36), hand = shoulder + 0.531·len·(±sin a, −cos a);
// negative angles swing the hand across the body (use armXFront). Head centre ≈ (0, 1.92).
import { REST, Pose, ClipName, ClipOpts, CLIPS, pose as libPose, ground, kf, exAt, sstep, frog } from "../characters/anim/bruno";
import type { WurstPose } from "../characters/wurst/anim";
import { REST as WREST, kf as wkf } from "../characters/wurst/anim";

const TAU = Math.PI * 2;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const P = (o: Partial<Pose>): Pose => ({ ...REST, ...o, fx: { ...(o.fx || {}) } });
/** mirror a pose left/right (for {side:-1}) */
export function mirror(p: Pose): Pose {
  const q = { ...p, fx: { ...p.fx } };
  [q.armL, q.armR] = [p.armR, p.armL]; [q.holdL, q.holdR] = [p.holdR, p.holdL]; [q.armLenL, q.armLenR] = [p.armLenR, p.armLenL];
  [q.armLFront, q.armRFront] = [p.armRFront, p.armLFront]; [q.legL, q.legR] = [p.legR, p.legL]; [q.kneeL, q.kneeR] = [p.kneeR, p.kneeL];
  [q.liftL, q.liftR] = [p.liftR, p.liftL]; q.lean = -p.lean; q.headTilt = -p.headTilt; q.roll = -p.roll; q.dx = -p.dx;
  return q;
}

type TClip = { duration: number; loop: boolean; note: string; pose: (t: number, o: ClipOpts) => Pose };
const C: Record<string, TClip> = {};

C.phantom_phone = { duration: 3.0, loop: false, note: "REFLEX: hand dives into the hoodie pocket for the smartphone, pulls out… nothing; holds the empty hand up, thumb 'swipes' once, stares at it ({side})", pose: (t, o) => {
  const dive = kf(t, [[0, 0], [0.3, 1], [0.6, 1], [0.8, 0]]);
  const up = kf(t, [[0.6, 0], [0.95, 1], [2.6, 1], [3.0, 0]]);
  const swipe = t > 1.05 && t < 1.5 ? Math.sin((t - 1.05) / 0.45 * Math.PI) : 0;
  // pocket: a=-0.35 len .82 (front) ; held up beside the head: a=2.28 len 1.04
  let a = lerp(0.15, -0.35, dive), len = lerp(1, 0.82, dive);
  if (up > 0) { a = lerp(a, 2.28, up); len = lerp(len, 1.04, up); }
  const p = ground(P({ armR: a + 0.08 * swipe, armLenR: len, armRFront: dive > 0.2 && up < 0.5, holdR: up > 0.4 ? "open" : "none", armL: 0.14,
    headTilt: -0.2 * up - 0.06 * dive, headY: -0.04 * dive, lean: -0.04 * up,
    expression: exAt(t, [[0, "grin"], [0.95, "curious"], [1.55, "stunned"], [2.45, "worried"]]),
    fx: { mark: t > 1.6 && t < 2.6 ? 1 : 0, markText: "?" } }));
  return (o.side ?? 1) < 0 ? mirror(p) : p;
} };

C.pat_pockets = { duration: 1.8, loop: false, note: "frantic pocket patting: shorts pockets L/R alternating, then the hoodie pocket", pose: (t) => {
  const ph = t * 4.2 * TAU;
  const on = kf(t, [[0, 0], [0.15, 1], [1.2, 1], [1.4, 0]]);
  const sL = on * (0.5 + 0.5 * Math.sin(ph)), sR = on * (0.5 + 0.5 * Math.sin(ph + Math.PI));
  const belly = kf(t, [[1.15, 0], [1.35, 1], [1.6, 1], [1.8, 0]]);
  const p = ground(P({ armL: lerp(0.15, 0.3, sL), armLenL: lerp(1, 1.12, sL), armR: lerp(0.15, 0.3, sR), armLenR: lerp(1, 1.12, sR), holdL: "open", holdR: "open",
    squash: 1 - 0.012 * Math.abs(Math.sin(ph)), headY: -0.03 * on, headTilt: 0.05 * Math.sin(ph * 0.5),
    legL: 0.04, legR: 0.04, expression: t < 0.9 ? "worried" : "panic", fx: { sweat: on * 0.8 } }));
  if (belly > 0) { p.armR = lerp(p.armR, -0.35, belly); p.armLenR = lerp(p.armLenR, 0.82, belly); p.armRFront = belly > 0.3; p.armL = lerp(p.armL, -0.35, belly); p.armLenL = lerp(p.armLenL, 0.82, belly); p.armLFront = belly > 0.3; }
  return p;
} };

C.check_wrist = { duration: 2.4, loop: false, note: "habit check of the watch: raises the left wrist, looks — bare wrist; shakes it, '?' ({side} flips)", pose: (t, o) => {
  const up = kf(t, [[0, 0], [0.3, 1], [1.9, 1], [2.3, 0]]);
  const shake = t > 1.0 && t < 1.6 ? Math.sin((t - 1.0) * 30) * 0.12 : 0;
  const p = ground(P({ armL: lerp(0.15, 1.05, up) + shake, armLenL: lerp(1, 0.78, up), holdL: "none", armR: 0.16,
    headTilt: 0.3 * up, headY: -0.05 * up, lean: 0.06 * up,
    expression: exAt(t, [[0, "neutral"], [0.35, "curious"], [0.95, "surprised"], [1.6, "annoyed"]]),
    fx: { mark: t > 1.0 && t < 2.1 ? 1 : 0, markText: "?" } }));
  return (o.side ?? 1) < 0 ? mirror(p) : p;
} };

C.wait_hips = { duration: 3.2, loop: true, note: "impatient waiting: hands on the hips, foot tapping, head turns left/right looking for someone", pose: (t) => {
  const look = Math.sin(t / 3.2 * TAU) ;
  const tap = Math.max(0, Math.sin(t * 2.6 * TAU));
  return ground(P({ armL: 0.45, armLenL: 0.96, armR: 0.45, armLenR: 0.96, holdL: "none", holdR: "none",
    liftR: 0.18 * tap, legR: 0.03, legL: 0.03, headTilt: 0.13 * look, lean: 0.03 * look, squash: 1 + 0.008 * Math.sin(t * TAU),
    expression: (t % 3.2) < 1.6 ? "curious" : "neutral" }));
} };

C.dial = { duration: 1.2, loop: true, note: "pokes the keypad: arm out to the phone at head height ({side} = where the phone is), finger jabs", pose: (t, o) => {
  const jab = Math.max(0, Math.sin(t * 3.3 * TAU));
  const p = ground(P({ armR: 2.35 + 0.05 * Math.sin(t * 1.7 * TAU), armLenR: 0.92 + 0.1 * jab, holdR: "point", armL: 0.15,
    headTilt: -0.1, lean: -0.03, expression: "curious" }));
  return (o.side ?? 1) < 0 ? mirror(p) : p;
} };

C.phone_listen = { duration: 3.2, loop: false, note: "receiver clamped between ear and shoulder (head tilted to {side}); polite nods & smile, then the bad news: sags, disappointed", pose: (t, o) => {
  const nod = t < 1.5 ? Math.max(0, Math.sin(t * 2.4 * TAU)) : 0;
  const sag = kf(t, [[1.6, 0], [2.2, 1]]);
  const p = ground(P({ headTilt: -0.24 - 0.05 * nod, headY: -0.025 * nod - 0.05 * sag, armR: lerp(0.35, 0.1, sag), armL: lerp(0.3, 0.08, sag), holdR: "open", holdL: "open",
    lean: -0.04, squash: 1 - 0.03 * sag, armLenR: 1, legL: 0.03, legR: 0.03,
    expression: exAt(t, [[0, "smile"], [0.55, "talk"], [1.2, "smile"], [1.6, "surprised"], [2.0, "worried"], [2.6, "annoyed"]]) }));
  return (o.side ?? 1) < 0 ? mirror(p) : p;
} };

C.take_low = { duration: 1.4, loop: false, note: "bends down sideways to the dog ({side}), takes something from her mouth, straightens up holding it", pose: (t, o) => {
  const bend = kf(t, [[0, 0], [0.45, 1], [0.8, 1], [1.25, 0]]);
  const p = ground(P({ ...frog(0.35 * bend), lean: -0.55 * bend, headTilt: -0.25 * bend, armR: lerp(0.15, 0.55, bend), armLenR: lerp(1, 1.25, bend), holdR: bend > 0.5 ? "open" : "none",
    armL: lerp(0.15, 0.6, bend), expression: exAt(t, [[0, "surprised"], [0.4, "grin"]]) }));
  return (o.side ?? 1) < 0 ? mirror(p) : p;
} };

C.coin_insert = { duration: 0.9, loop: false, note: "pushes a coin/card into a slot at head height on {side}, little push", pose: (t, o) => {
  const r = kf(t, [[0, 0], [0.35, 1], [0.6, 1.08], [0.9, 1]]);
  const p = ground(P({ armR: lerp(0.15, 2.3, r), armLenR: lerp(1, 0.98, r), holdR: "none", armL: 0.15, headTilt: -0.12 * r, lean: -0.03 * r, expression: "curious" }));
  return (o.side ?? 1) < 0 ? mirror(p) : p;
} };

C.bliss_sit = { duration: 1.2, loop: true, note: "seated on a seat (~0.42) with headphones: eyes closed (^^), head nods to the beat, shoulders sway, foot taps", pose: (t) => {
  const b = t / 0.6 * TAU; // 100 bpm
  const p = ground(P({ liftL: 1, liftR: 1, legL: 0.08, legR: 0.08 + 0.04 * Math.max(0, Math.sin(b)), armL: 0.3 + 0.04 * Math.sin(b), armR: 0.3 - 0.04 * Math.sin(b),
    headY: -0.03 * Math.abs(Math.sin(b / 2)), headTilt: 0.1 * Math.sin(b / 2), lean: 0.04 * Math.sin(b / 2 + 0.4), squash: 1 + 0.01 * Math.sin(b),
    expression: "smile" }));
  return p;
} };

C.snap_look = { duration: 1.0, loop: false, note: "startled head snap toward {side}: jolt, '!' mark, wide eyes", pose: (t, o) => {
  const j = kf(t, [[0, 0], [0.08, 1], [0.3, 0.85], [1.0, 0.8]]);
  const p = ground(P({ headTilt: -0.18 * j, headY: 0.06 * kf(t, [[0, 0], [0.08, 1], [0.25, 0.2]]), lean: -0.06 * j, armL: 0.15 + 0.4 * j, armR: 0.15 + 0.45 * j, holdL: "open", holdR: "open",
    squash: 1 + 0.04 * kf(t, [[0, 0], [0.08, 1], [0.3, 0]]), expression: exAt(t, [[0, "neutral"], [0.05, "shocked"], [0.45, "surprised"]]), fx: { mark: t < 0.9 ? 1 : 0, markText: "!" } }));
  return (o.side ?? 1) < 0 ? mirror(p) : p;
} };

C.reach_slow = { duration: 1.6, loop: false, note: "slow, nervous reach toward {side} at head height (receiver), then lifts it a little at the end", pose: (t, o) => {
  const r = kf(t, [[0, 0], [1.25, 1]]), lift = kf(t, [[1.25, 0], [1.6, 1]]);
  const p = ground(P({ armR: lerp(0.2, 2.2, r) + 0.25 * lift, armLenR: lerp(1, 1.0, r) - 0.08 * lift, holdR: r > 0.6 ? "open" : "none", armL: 0.25 + 0.15 * r,
    lean: -0.1 * r, headTilt: -0.12 * r, headY: -0.02 * r, liftR: 0.1 * r, legR: 0.08 * r,
    expression: exAt(t, [[0, "worried"], [0.6, "stunned"], [1.3, "scared"]]), fx: { sweat: 0.5 * r } }));
  return (o.side ?? 1) < 0 ? mirror(p) : p;
} };

C.hang_up = { duration: 1.8, loop: false, note: "slowly takes the receiver from the ear (clamped on {side}) and hangs it up on {side}, then sags", pose: (t, o) => {
  const a = kf(t, [[0, 0.15], [0.45, 2.8], [0.7, 2.75], [1.1, 2.3], [1.35, 2.3], [1.8, 0.12]]);
  const len = kf(t, [[0, 1], [0.45, 0.97], [1.1, 1.0]]);
  const sag = kf(t, [[1.1, 0], [1.7, 1]]);
  const p = ground(P({ armR: a, armLenR: len, holdR: t > 0.3 && t < 1.4 ? "open" : "none", armL: 0.1, headTilt: kf(t, [[0, -0.24], [0.7, -0.05], [1.8, 0.08]]),
    headY: -0.06 * sag, squash: 1 - 0.035 * sag, lean: -0.03 + 0.03 * sag, expression: exAt(t, [[0, "worried"], [1.2, "annoyed"]]) }));
  return (o.side ?? 1) < 0 ? mirror(p) : p;
} };

export const TCLIPS = C;
export type TClipName = "phantom_phone" | "pat_pockets" | "check_wrist" | "wait_hips" | "dial" | "phone_listen" | "take_low" | "coin_insert" | "bliss_sit" | "snap_look" | "reach_slow" | "hang_up";
export type AnyClip = ClipName | TClipName;

/** pose of a library OR town clip at local time t */
export function poseB(name: AnyClip, t: number, o: ClipOpts = {}): Pose {
  const c = C[name];
  if (!c) return libPose(name as ClipName, t, o);
  const lt = c.loop ? ((t % c.duration) + c.duration) % c.duration : Math.min(Math.max(t, 0), c.duration);
  return c.pose(lt, o);
}
const mix = (a: Pose, b: Pose, k: number): Pose => {
  const o: any = {};
  for (const key of Object.keys(REST) as (keyof Pose)[]) { const va = a[key] as any, vb = b[key] as any; o[key] = typeof va === "number" ? lerp(va, vb, k) : k < 0.5 ? va : vb; }
  o.fx = k < 0.5 ? a.fx : b.fx; return o as Pose;
};
export type SegB = [AnyClip, number, number] | [AnyClip, number, number, ClipOpts & { blend?: number; offset?: number }];
/** play() for library + town clips (no root travel; place him with position instead) */
export function playB(seq: SegB[], t: number, blend = 0.22): Pose {
  let i = 0; while (i < seq.length - 1 && t >= seq[i + 1][1]) i++;
  const ev = (j: number, tt: number) => { const [n, a, , o] = seq[j] as any; return poseB(n, tt - a + (o?.offset || 0), o || {}); };
  const cur = ev(i, Math.max(t, seq[0][1]));
  const bl = (seq[i] as any)[3]?.blend ?? blend;
  if (i > 0 && t - seq[i][1] < bl) return mix(ev(i - 1, t), cur, sstep((t - seq[i][1]) / bl));
  return cur;
}
void CLIPS;

// ------------------------------------------------------------------ attachment math (mirrors Character.tsx)
const LEAN_Y = 288 / 512, SH_X = 0.2, SH_Y = 1.36, ARM_L = (292 - 20) / 512;
const rot = (x: number, y: number, a: number): [number, number] => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
/** point given in a body part's local frame -> Bruno root frame (before position/scale). Returns [x, y, angle].
 *  part "head": origin at the neck pivot, head centre at (0, 0.5). "handL"/"handR": origin at the hand. */
export function rigPoint(p: Pose, clock: number, part: "head" | "handL" | "handR" | "torso", lx = 0, ly = 0): [number, number, number] {
  let x: number, y: number, a: number;
  if (part === "head") { [x, y] = rot(lx, ly, p.headTilt); y += 1.42 + p.headY; a = p.headTilt; }
  else if (part === "handR") { const L = ARM_L * p.armLenR; [x, y] = rot(lx, ly - L, p.armR); x += SH_X; y += SH_Y; a = p.armR; }
  else if (part === "handL") { const L = ARM_L * p.armLenL; [x, y] = rot(-lx, ly - L, -p.armL); x -= SH_X; y += SH_Y; a = -p.armL; }
  else { x = lx; y = ly; a = 0; }
  // lean about (0, LEAN_Y)
  [x, y] = rot(x, y - LEAN_Y, p.lean); y += LEAN_Y; a += p.lean;
  // squash (from the feet)
  const sq = 1 + Math.sin(clock * 1.6 * Math.PI * 2) * 0.03, qx = Math.pow(Math.max(0.2, p.squash), -0.6);
  x *= qx / sq; y *= p.squash * sq;
  // roll about pivotY
  [x, y] = rot(x, y - p.pivotY, p.roll); y += p.pivotY; a += p.roll;
  return [x + p.dx, y + p.dy, a];
}

// ------------------------------------------------------------------ WURST additions
const W = (o: Partial<WurstPose>): WurstPose => ({ ...WREST, ...o });
/** sits on her haunches (rump down, chest up), looks around, tail sweeps */
export const wSit = (t: number): WurstPose => {
  const d = sstep(Math.min(1, t / 0.4));
  return W({ y: -0.035 * d, rot: 0.3 * d, sy: 1 - 0.03 * d, legs: [-0.28 * d, -0.22 * d, 1.25 * d, 1.15 * d], head: -0.22 * d + 0.06 * Math.sin(t * 1.1),
    earN: 0.06 + 0.03 * Math.sin(t * 1.3), earF: 0.1, tail: lerp(0.2, -0.1, d) + 0.18 * Math.sin(t * 3.1), ex: "neutral" });
};
/** head into the wind at an open window: ears flap wildly, eyes half shut, happy */
export const wWind = (t: number): WurstPose => {
  const f = t * 7.5 * TAU;
  return W({ head: 0.28 + 0.04 * Math.sin(t * 2.3), headY: 0.02, earN: 1.35 + 0.45 * Math.sin(f) + 0.15 * Math.sin(f * 2.3), earF: 1.25 + 0.45 * Math.sin(f + 1.4),
    tail: 0.5 + 0.5 * Math.sin(t * 5.5 * TAU), sy: 1 + 0.01 * Math.sin(t * 3), legs: [0.05, 0.05, 0, 0], ex: "happy" });
};
/** proud trot carrying something in the mouth (speed u/s) */
export const wCarry = (t: number, speed = 1.2): WurstPose => {
  const ph = t / 0.36;
  const s = Math.sin(ph * TAU);
  return W({ x: t * speed, y: Math.abs(s) * 0.02, legs: [s * 0.5, -s * 0.5, -s * 0.5, s * 0.5], head: 0.18 + Math.sin(ph * TAU * 2) * 0.03, rot: s * 0.02,
    tail: 0.7 + 0.35 * Math.sin(ph * TAU * 2), earN: 0.35 + 0.15 * Math.sin(ph * TAU * 2), earF: 0.4, ex: "proud" });
};
/** startled snap of the head toward something (up), ears jump */
export const wSnap = (t: number): WurstPose => {
  const j = wkf(t, [[0, 0], [0.08, 1], [1, 0.9]]);
  return W({ head: 0.35 * j, headY: 0.03 * j, y: 0.05 * wkf(t, [[0, 0], [0.08, 1], [0.25, 0]]), earN: 0.08 + 0.9 * j, earF: 0.12 + 0.8 * j, tail: 0.2 - 0.3 * j, ex: t < 0.05 ? "neutral" : "surprised" });
};
/** Wurst mouth position (root frame, facing +x, before flip/scale) for carried props */
export function wurstMouth(p: WurstPose): [number, number] {
  const nx = 0.36 + p.headX, ny = 0.31 + p.headY; // neck pivot (rig: bl-0.12, top-0.035)
  const [mx, my] = rot(0.15 + 0.16, 0.115 - 0.085, p.head);
  return [p.x + nx + mx, p.y + ny + my];
}
