// 1997 long — agent "home": extra Bruno clips (confusion / smartphone-habit / clumsy gags), built only on the exported
// helpers of the Bruno library + s90 clips_home (no edits to characters/**).
//   wake_fall     in bed: asleep → jolt → gropes under the pillow (phone!) → tips over the edge, half out of bed
//   pager_up      stands holding the pager high (left hand), searching for "signal", sways, tiptoes
//   pager_shake   holds the pager at the chest and shakes it
//   cheek_slap    "not a dream": pats both cheeks
//   head_tap      taps his temple, smug ("it's all in your head")
//   shout         leans to a side and shouts ("Alexa, aus!")
//   slap_around   seated, slaps blindly at the nightstand ({side})
//   press         jabs buttons on a device at his side ({side})
//   double_tap    index finger taps twice on something at his side ({side}), then waits
//   dial          dials a rotary phone at his side ({side}) — finger circles
//   phone_talk    receiver at the left ear, right hand gestures, talking
//   tangled       arms pinned by the cord, wriggles
//   sit_idle      sits cross-legged on the floor, looking into the camera, small idle moves
import { CLIPS, Clip, ClipName, ClipOpts, Pose, REST, clamp, exAt, ground, kf, sstep, pose as libPose } from "../characters/anim/bruno";
import { HCLIPS, seat } from "../s90/clips_home";

const TAU = Math.PI * 2;
const P = (o: Partial<Pose>): Pose => ({ ...REST, ...o, fx: { ...(o.fx || {}) } });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const wob = (t: number, t0: number, amp: number, freq = 2.2, decay = 4) => t < t0 ? 0 : amp * Math.sin((t - t0) * freq * TAU) * Math.exp(-(t - t0) * decay);
/** left hand holds a pager at the chest (forearm across) */
const holdPagerL = (p: Pose) => { p.armL = -0.76; p.armLenL = 0.56; p.holdL = "none"; p.armLFront = true; return p; };

const X: Record<string, Clip> = {};

X.wake_fall = { duration: 2.0, loop: false, note: "in bed: asleep → JOLT → gropes under the pillow → tips over the bed edge (screen right)", pose: (t) => {
  const up = kf(t, [[0, -0.78], [0.22, -0.78], [0.34, 0.08], [0.42, -0.04], [0.5, 0]]);
  const grope = kf(t, [[0.42, 0], [0.55, 1], [1.15, 1], [1.3, 0]]);
  const g = Math.sin(t * TAU * 5) * grope;
  const tip = kf(t, [[1.2, 0], [1.62, 1]]);
  const p = P({
    dy: up - 0.32 * tip + wob(t, 1.62, 0.05, 3, 6), dx: 0.55 * tip,
    roll: -1.05 * tip + wob(t, 1.62, 0.08, 2.5, 5),
    squash: 1 + kf(t, [[0.22, 0], [0.3, 0.07], [0.42, -0.05], [0.55, 0]]),
    armL: lerp(t < 0.3 ? 0.15 : 1.35, 2.75 + 0.12 * g, grope) * (1 - tip) + 2.2 * tip, armLenL: lerp(1, 0.9, grope), holdL: "open",
    armR: lerp(t < 0.3 ? 0.15 : 1.2, 0.5 + 0.1 * g, grope) * (1 - tip) + 2.5 * tip, holdR: "open",
    lean: 0.18 * grope + 0.04 * g, headTilt: t < 0.22 ? 0.32 : 0.12 * grope - 0.1 * tip + wob(t, 0.34, 0.06, 3, 6),
    expression: exAt(t, [[0, "smile"], [0.24, "shocked"], [0.5, "panic"], [1.25, "scared"]]),
    fx: { mark: t > 0.26 && t < 0.8 ? 1 : 0, markText: "!", sweat: t > 0.5 && t < 1.3 ? 1 : 0 },
  });
  return p;
} };

X.pager_up = { duration: 3.2, loop: true, note: "holds the pager HIGH (left hand), looks up at it, sways left/right on tiptoes searching for signal", pose: (t) => {
  const sw = Math.sin(t / 3.2 * TAU), bob = Math.abs(Math.sin(t * 2.5));
  const p = ground(P({ armL: 2.75 + 0.12 * sw, armLenL: 1.05, holdL: "none", armR: 0.9 + 0.25 * Math.sin(t * 2.1), holdR: "open",
    lean: 0.07 * sw, headTilt: -0.12 - 0.05 * sw, headY: 0.02, liftL: 0.15 * bob, liftR: 0.15 * (1 - bob),
    expression: exAt((t % 3.2), [[0, "curious"], [1.4, "think"], [2.4, "annoyed"]]), fx: { mark: (t % 3.2) > 1.4 && (t % 3.2) < 2.4 ? 1 : 0, markText: "?" } }));
  p.dy += 0.06 + 0.03 * bob; return p;
} };

X.pager_shake = { duration: 1.6, loop: true, note: "holds the pager at the chest and shakes it, annoyed", pose: (t) => {
  const s = Math.sin(t * TAU * 6) * kf(t % 1.6, [[0, 0], [0.15, 1], [1.0, 1], [1.2, 0]]);
  const p = P({ armR: -0.5 + 0.1 * s, armLenR: 0.56, holdR: "open", armRFront: true, headTilt: -0.08 + 0.05 * s, headY: -0.05, squash: 1 + 0.01 * s,
    expression: (t % 1.6) < 1.1 ? "annoyed" : "think", fx: { mark: (t % 1.6) > 1.1 ? 1 : 0, markText: "?" } });
  holdPagerL(p); p.armL += 0.18 * s; p.lean = 0.03 * s; return ground(p);
} };

X.cheek_slap = { duration: 1.8, loop: false, note: "pats both cheeks (is this a dream?), blinks, shocked", pose: (t) => {
  const r = kf(t, [[0, 0], [0.25, 1], [1.3, 1], [1.6, 0]]);
  const pat = Math.max(0, Math.sin((t - 0.25) * TAU * 3.2)) * (t > 0.25 && t < 1.25 ? 1 : 0);
  return ground(P({ armL: lerp(0.15, 2.62, r), armR: lerp(0.15, 2.62, r), armLenL: lerp(1, 0.72 + 0.06 * pat, r), armLenR: lerp(1, 0.72 + 0.06 * pat, r), holdL: "open", holdR: "open",
    headTilt: 0.06 * Math.sin(t * 11) * r, squash: 1 - 0.015 * pat, expression: exAt(t, [[0, "worried"], [0.3, "ouch"], [0.9, "shocked"], [1.4, "stunned"]]) }));
} };

X.head_tap = { duration: 2.2, loop: false, note: "taps his temple with the index finger (it's all in your head), smug grin", pose: (t) => {
  const r = kf(t, [[0, 0], [0.3, 1], [1.7, 1], [2.1, 0]]);
  const tap = Math.max(0, Math.sin((t - 0.3) * TAU * 2.4)) * (t > 0.3 && t < 1.5 ? 1 : 0);
  return ground(P({ armR: lerp(0.15, 2.55, r), armLenR: lerp(1, 0.86 + 0.05 * tap, r), holdR: "point", armL: 0.2 + 0.1 * r, holdL: "open",
    headTilt: -0.1 * r + 0.03 * tap, lean: 0.03 * r, expression: exAt(t, [[0, "neutral"], [0.3, "smug"], [1.2, "grin"]]) }));
} };

X.shout = { duration: 1.6, loop: false, note: "leans to a side ({side}) and shouts, one arm thrown out", pose: (t, o) => {
  const sd = o.side ?? 1, r = kf(t, [[0, 0], [0.18, 1], [1.2, 1], [1.6, 0.3]]);
  const fl = Math.sin(t * TAU * 6) * r;
  const p = ground(P({ lean: -0.16 * sd * r, headTilt: -0.12 * sd * r + 0.03 * fl, headY: 0.02 * r, squash: 1 + 0.02 * r,
    expression: t < 0.12 ? "neutral" : t < 1.2 ? ((t * 7) % 1 < 0.6 ? "aah" : "talk") : "curious" }));
  if (sd > 0) { p.armR = lerp(0.15, 1.45, r) + 0.05 * fl; p.holdR = "open"; p.armL = lerp(0.15, 0.7, r); p.holdL = "open"; }
  else { p.armL = lerp(0.15, 1.45, r) + 0.05 * fl; p.holdL = "open"; p.armR = lerp(0.15, 0.7, r); p.holdR = "open"; }
  return p;
} };

X.slap_around = { duration: 1.2, loop: true, note: "slaps blindly at something at his side ({side}), face turned away", pose: (t, o) => {
  const sd = o.side ?? 1, ph = (t / 1.2) * TAU * 3;
  const s = Math.sin(ph), hit = Math.max(0, -s);
  const p = ground(P({ lean: -0.2 * sd - 0.04 * sd * hit, headTilt: 0.12 * sd + 0.04 * Math.sin(ph * 0.5), squash: 1 - 0.015 * hit,
    expression: (t % 1.2) < 0.6 ? "annoyed" : "ouch" }));
  const a = 1.15 + 0.5 * (1 + s) / 2, len = 1.2 + 0.15 * hit;
  if (sd > 0) { p.armR = a; p.armLenR = len; p.holdR = "open"; p.armL = 0.4; p.holdL = "open"; } else { p.armL = a; p.armLenL = len; p.holdL = "open"; p.armR = 0.4; p.holdR = "open"; }
  return p;
} };

X.press = { duration: 1.5, loop: true, note: "jabs buttons on a device at his side ({side}), frowning", pose: (t, o) => {
  const sd = o.side ?? 1, u = t % 1.5;
  const jab = Math.max(0, Math.sin(u * TAU * 3)) * (u < 1.0 ? 1 : 0);
  const p = ground(P({ lean: -0.08 * sd - 0.03 * sd * jab, headTilt: -0.1 * sd, headY: -0.03,
    expression: u < 1.0 ? "annoyed" : "think", fx: { mark: u > 1.0 ? 1 : 0, markText: "?" } }));
  const a = 1.25 - 0.08 * jab, len = 1.0 + 0.18 * jab;
  if (sd > 0) { p.armR = a; p.armLenR = len; p.holdR = "point"; p.armL = 0.25; } else { p.armL = a; p.armLenL = len; p.holdL = "point"; p.armR = 0.25; }
  return p;
} };

X.double_tap = { duration: 2.6, loop: false, note: "raises the index finger to something at his side ({side}), taps twice, waits, nothing", pose: (t, o) => {
  const sd = o.side ?? 1, r = kf(t, [[0, 0], [0.3, 1], [2.2, 1], [2.6, 0.2]]);
  const tap = (k: number) => Math.exp(-Math.pow((t - k) / 0.05, 2));
  const tp = tap(0.55) + tap(0.8);
  const p = ground(P({ lean: -0.07 * sd * r, headTilt: -0.08 * sd * r + 0.04 * Math.sin(t * 3) * (t > 1.0 ? 1 : 0), squash: 1 - 0.01 * tp,
    expression: exAt(t, [[0, "neutral"], [0.3, "smug"], [1.0, "curious"], [1.7, "stunned"]]) }));
  const a = lerp(0.15, 1.5, r) - 0.06 * tp, len = lerp(1, 1.05, r) + 0.18 * tp;
  if (sd > 0) { p.armR = a; p.armLenR = len; p.holdR = "point"; p.armL = 0.2; } else { p.armL = a; p.armLenL = len; p.holdL = "point"; p.armR = 0.2; }
  return p;
} };

X.dial = { duration: 1.2, loop: true, note: "dials a rotary phone at his side ({side}): finger circles, confident", pose: (t, o) => {
  const sd = o.side ?? 1, ph = (t / 1.2) * TAU * 2;
  const p = ground(P({ lean: -0.05 * sd, headTilt: -0.06 * sd + 0.03 * Math.sin(ph), expression: (t % 1.2) < 0.9 ? "smug" : "grin" }));
  const a = 1.55 + 0.22 * Math.sin(ph), len = 0.95 + 0.1 * Math.cos(ph);
  if (sd > 0) { p.armR = a; p.armLenR = len; p.holdR = "point"; } else { p.armL = a; p.armLenL = len; p.holdL = "point"; }
  return p;
} };

/** receiver at the left ear (hand ≈ (-0.28, 1.86) in the root frame) */
const earL = (p: Pose) => { p.armL = 2.94; p.armLenL = 0.96; p.holdL = "none"; return p; };
X.phone_talk = { duration: 2.4, loop: true, note: "receiver at the left ear, right hand gestures, talks", pose: (t) => {
  const u = t % 2.4;
  const aR = kf(u, [[0, 0.5], [0.35, 1.1], [0.7, 0.9], [1.0, 1.2], [1.3, 0.6], [1.7, 0.75], [2.4, 0.5]]);
  const p = ground(P({ expression: "talk", armR: aR, holdR: "open", headTilt: 0.1 + 0.05 * Math.sin(t * TAU / 2.4), lean: 0.03 * Math.sin(t * TAU / 2.4 + 1), squash: 1 + 0.01 * Math.sin(t * 5) }));
  return earL(p);
} };
X.phone_think = { duration: 2.4, loop: true, note: "receiver at the ear, right hand scratches his head, can't remember", pose: (t) => {
  const sc = Math.sin(t * TAU * 3) * 0.06;
  const p = ground(P({ expression: (t % 2.4) < 1.6 ? "think" : "worried", armR: 2.55 + sc, armLenR: 0.82, holdR: "open", headTilt: -0.1 + 0.04 * Math.sin(t * 2), fx: { mark: 1, markText: "?" } }));
  return earL(p);
} };

X.tangled = { duration: 1.4, loop: true, note: "arms pinned by the cord, wriggles and hops", pose: (t) => {
  const w = Math.sin(t / 1.4 * TAU * 2), hop = Math.max(0, Math.sin(t / 1.4 * TAU)) * 0.05;
  const p = ground(P({ armL: -0.06 + 0.05 * w, armR: -0.06 - 0.05 * w, armLenL: 0.92, armLenR: 0.92, holdL: "open", holdR: "open",
    lean: 0.08 * w, headTilt: -0.08 * w, squash: 1 - 0.02 * Math.abs(w), legL: 0.06 * w, legR: -0.06 * w, expression: (t % 2.8) < 1.4 ? "worried" : "annoyed", fx: { sweat: 1 } }));
  p.dy += hop; return p;
} };

/** sits cross-legged on the floor (library "sit" end pose) + idle moves; {side} = where the dog sits */
X.sit_idle = { duration: 6.0, loop: true, note: "sits on the floor, looks into the camera, small idle moves (shrug, head tilt, smile)", pose: (t) => {
  const p = libPose("sit", 3.0);
  const u = t % 6;
  p.headTilt += 0.06 * Math.sin(t * 0.9) + 0.1 * kf(u, [[2.0, 0], [2.3, 1], [3.4, 1], [3.7, 0]]);
  p.squash *= 1 + 0.012 * Math.sin(t * 2.6);
  p.lean += 0.02 * Math.sin(t * 0.7);
  p.expression = exAt(u, [[0, "curious"], [1.6, "smile"], [3.0, "think"], [4.4, "grin"]]);
  p.fx = { mark: u > 3.0 && u < 4.2 ? 1 : 0, markText: "?" };
  return p;
} };

// ------------------------------------------------------------------ sequencing (library + s90 home + these)
export type XName = ClipName | keyof typeof HCLIPS | "wake_fall" | "pager_up" | "pager_shake" | "cheek_slap" | "head_tap" | "shout" | "slap_around" | "press" | "double_tap" | "dial" | "phone_talk" | "phone_think" | "tangled" | "sit_idle";
export type XOpts = ClipOpts & { blend?: number; offset?: number; seat?: boolean; speed?: number; move?: boolean };
export type XSeg = [XName, number, number] | [XName, number, number, XOpts];
function xpose(n: XName, t: number, o: ClipOpts): Pose {
  const c = ((X as any)[n] ?? (HCLIPS as any)[n]) as Clip | undefined;
  if (!c) return libPose(n as ClipName, t, o);
  const lt = c.loop ? ((t % c.duration) + c.duration) % c.duration : clamp(t, 0, c.duration);
  return c.pose(lt, o);
}
const mixPose = (a: Pose, b: Pose, k: number): Pose => {
  const o: any = {};
  for (const key of Object.keys(REST) as (keyof Pose)[]) { const va = a[key] as any, vb = b[key] as any; o[key] = typeof va === "number" ? lerp(va, vb, k) : k < 0.5 ? va : vb; }
  o.fx = k < 0.5 ? a.fx : b.fx; return o as Pose;
};
/** play() over all clips; {seat:true} = sitting version, {move:true} = root travel (library speed) accumulates into dx */
export function playX(seq: XSeg[], t: number, blend = 0.22): Pose {
  if (!seq.length) return { ...REST, fx: {} };
  const travel = (i: number, tt: number) => { let d = 0; for (let j = 0; j <= i; j++) { const [n, a, b, o] = seq[j] as any; const sp = (o?.move && (CLIPS as any)[n]?.speed) || 0; d += sp * (o?.speed ?? 1) * (clamp(tt, a, j === seq.length - 1 ? Infinity : b) - a); } return d; };
  const ev = (i: number, tt: number) => { const [n, a, , o] = seq[i] as any; let p = xpose(n, (tt - a) * (o?.speed ?? 1) + (o?.offset || 0), o || {}); if (o?.seat) p = seat(p); p = { ...p, dx: p.dx + travel(i, tt) }; return p; };
  let i = 0; while (i < seq.length - 1 && t >= seq[i + 1][1]) i++;
  const cur = ev(i, Math.max(t, seq[0][1]));
  const bl = (seq[i] as any)[3]?.blend ?? blend;
  if (i > 0 && t - seq[i][1] < bl) return mixPose(ev(i - 1, t), cur, sstep((t - seq[i][1]) / bl));
  return cur;
}
