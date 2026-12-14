// HOME clip additions (agent A) — built ONLY on the exported helpers of the Bruno / Wurst libraries
// (no edits to src/characters/**). Confusion gags for the 90er teaser:
//   Bruno: wake_grab (jolts awake, slaps the nightstand for the phone, grabs a cassette, stares),
//          look (double-take to a side), look_down, stare, pager_swipe (swipes a pager like a smartphone),
//          pager_read (holds it still, reads), phone_photo (raises an EMPTY hand to "photograph", taps,
//          nothing happens, stares at his palm), pocket_pat (reflex pat for the phone).
//   seat(pose):   any standing clip → sitting on a bed edge / bench (legs forward, feet dangling)
//   playH(seq,t): like play(), but accepts library clips AND these clips; {seat:true} per segment
//   handPos(p,side): where a hand is in the Bruno root frame (attach props: cassette, pager)
//   Wurst: pop_up (bursts out of a duvet, ears flying), sniff (nose down, sniff-sniff, tail wag),
//          lie_watch (lies on a bench/bed, head up, looks around), wurstHead(pose) for head-attached props.
import { CLIPS, Clip, ClipName, ClipOpts, Pose, REST, clamp, exAt, ground, kf, pose as libPose, sstep } from "../characters/anim/bruno";
import { REST as WREST, WurstPose, ClipFn, kf as wkf, BODY_C } from "../characters/wurst/anim";
import { WURST_SPECS, rig } from "../characters/wurst/draw";

const TAU = Math.PI * 2;
const P = (o: Partial<Pose>): Pose => ({ ...REST, ...o, fx: { ...(o.fx || {}) } });
const wob = (t: number, t0: number, amp: number, freq = 2.2, decay = 4) => t < t0 ? 0 : amp * Math.sin((t - t0) * freq * TAU) * Math.exp(-(t - t0) * decay);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ------------------------------------------------------------------ geometry helpers
const HIP_Y = 298 / 512, LEAN_Y = (768 - 480) / 512, SH_X = 0.2, SH_Y = 1.36, HAND = (292 - 20) / 512;
/** hand centre of one arm in the Bruno ROOT frame (before flip). side +1 = right arm (screen right). */
export function handPos(p: Pose, side: 1 | -1, clock = 0): [number, number] {
  const a = side > 0 ? p.armR : p.armL, len = (side > 0 ? p.armLenR : p.armLenL) * HAND;
  let x = side * SH_X + side * len * Math.sin(a), y = SH_Y - len * Math.cos(a);
  const rot = (cx: number, cy: number, ang: number) => { const dx = x - cx, dy = y - cy, c = Math.cos(ang), s = Math.sin(ang); x = cx + dx * c - dy * s; y = cy + dx * s + dy * c; };
  rot(0, LEAN_Y, p.lean);
  const sq = 1 + Math.sin(clock * 1.6 * TAU) * 0.03, qx = Math.pow(Math.max(0.2, p.squash), -0.6);
  y = p.pivotY + (y - p.pivotY) * 1; // (scale is applied about the feet, below)
  x *= qx / sq; y *= p.squash * sq;
  rot(0, p.pivotY, p.roll);
  return [x + p.dx, y + p.dy];
}
/** sitting version of any pose: thighs toward the camera, shins hang, feet dangle (seat height ≈ hips 0.36 above the root) */
export function seat(p: Pose, k = 1): Pose {
  const o: Pose = { ...p, fx: p.fx };
  o.liftL = lerp(p.liftL, 1, k); o.liftR = lerp(p.liftR, 1, k); o.legL = lerp(p.legL, 0.1, k); o.legR = lerp(p.legR, 0.06, k);
  o.kneeL = lerp(p.kneeL, 0.05, k); o.kneeR = lerp(p.kneeR, 0.0, k);
  const keepDy = p.dy; o.dy = 0; ground(o); o.dy += Math.max(0, keepDy - groundDy(p)); return o;
}
const groundDy = (p: Pose) => { const q = { ...p, dy: 0 }; ground(q); return q.dy; };
/** seated rest pose (hands on the knees) */
const SEATED = (): Pose => seat(P({ armL: 0.32, armR: 0.32, holdL: "open", holdR: "open" }));

// ------------------------------------------------------------------ Bruno clips
const H: Record<string, Clip> = {};

H.wake_grab = { duration: 2.0, loop: false, note: "in bed (legs hidden): asleep → JOLT up → slaps the nightstand (right) → grabs a cassette, stares at it → pager buzz glance", pose: (t) => {
  // dy: 0 = sitting upright (hips on the mattress), -0.78 = lying sunk into the pillow
  const up = kf(t, [[0, -0.78], [0.26, -0.78], [0.38, 0.06], [0.46, -0.04], [0.55, 0]]);
  const breathe = t < 0.26 ? 0.012 * Math.sin(t * 9) : 0;
  const slap = kf(t, [[0.42, 0], [0.62, 1], [0.86, 1], [1.05, 0]]);
  const hit = wob(t, 0.62, 0.12, 4, 9);
  const lift = kf(t, [[0.86, 0], [1.12, 1]]);
  const glance = kf(t, [[1.42, 0], [1.55, 1]]);
  const armR = t < 0.42 ? kf(t, [[0.26, 0.15], [0.36, 1.25]]) : lerp(lerp(1.25, 1.78 - hit, slap), 2.35, lift);
  const p = P({
    dy: up + breathe, squash: 1 + kf(t, [[0.26, 0], [0.34, 0.07], [0.46, -0.05], [0.6, 0]]),
    armL: kf(t, [[0.26, 0.15], [0.36, 1.35], [0.6, 0.5], [1.0, 0.3]]), holdL: t > 0.3 && t < 0.9 ? "open" : "none",
    armR, armLenR: lerp(lerp(1, 1.3, slap), 0.86, lift), holdR: t < 0.86 ? (t > 0.3 ? "open" : "none") : "none",
    lean: -0.32 * slap + 0.04 * lift - 0.06 * glance, headTilt: t < 0.26 ? 0.32 : -0.12 * slap - 0.14 * lift + 0.05 * glance + wob(t, 0.36, 0.06, 3, 6),
    headY: -0.04 * lift,
    expression: exAt(t, [[0, "smile"], [0.28, "shocked"], [0.9, "stunned"], [1.45, "surprised"]]),
    fx: { mark: t > 0.3 && t < 0.85 ? 1 : 0, markText: "!" },
  });
  return p;
} };

H.stare = { duration: 1.6, loop: true, note: "dumbstruck stare, tiny head shake", pose: (t) => ground(P({ expression: "stunned", headTilt: 0.04 * Math.sin(t * 7), armL: 0.2, armR: 0.2, squash: 1 + 0.01 * Math.sin(t * 4) })) };

H.look = { duration: 1.3, loop: false, note: "looks to a side with a double-take ({side})", pose: (t, o) => {
  const sd = o.side ?? 1;
  const a = kf(t, [[0, 0], [0.18, 0.7], [0.32, 0.5], [0.42, 1.15], [1.0, 1.0], [1.3, 0.0]]);
  return ground(P({ headTilt: -0.2 * sd * a, lean: -0.07 * sd * a, headY: 0.03 * kf(t, [[0.35, 0], [0.45, 1], [0.7, 0]]), armL: 0.3, armR: 0.3, holdL: "open", holdR: "open",
    expression: exAt(t, [[0, "curious"], [0.4, "surprised"], [1.0, "stunned"]]), fx: { mark: t > 0.42 && t < 1.0 ? 1 : 0, markText: "!" } }));
} };

H.look_down = { duration: 1.8, loop: false, note: "bends forward a bit to look down at the dog ({side})", pose: (t, o) => {
  const sd = o.side ?? 1, a = kf(t, [[0, 0], [0.4, 1]]);
  return ground(P({ headTilt: -0.16 * sd * a + 0.03 * Math.sin(t * 5), lean: -0.12 * sd * a, headY: -0.05 * a, armL: 0.35 + 0.2 * a, armR: 0.35, holdL: "open", holdR: "open",
    expression: exAt(t, [[0, "curious"], [0.9, "smile"]]) }));
} };

/** both forearms cross in front of the chest: left hand holds the pager high at the chest (≈0.0, 1.15) */
const holdPagerL = (p: Pose) => { p.armL = -0.76; p.armLenL = 0.56; p.holdL = "none"; p.armLFront = true; return p; };

H.pager_swipe = { duration: 1.9, loop: false, note: "holds the pager (left) and swipes over it with the right index finger like a smartphone, taps, frowns", pose: (t) => {
  // finger: two swipes (right→left), a pinch-ish tap tap
  const sw = kf(t, [[0, 0], [0.15, 1], [0.38, -0.6], [0.5, 1], [0.72, -0.6], [0.88, 0.2], [1.0, 0.25], [1.08, 0.2], [1.18, 0.25], [1.3, 0.2], [1.9, 0.2]]);
  const p = P({ armR: -0.5 + 0.27 * sw, armLenR: 0.56 - 0.04 * Math.abs(sw), holdR: "point", armRFront: true,
    headTilt: -0.08 + 0.05 * Math.sin(t * 6) * (t < 0.9 ? 1 : 0), headY: -0.05, lean: 0.02,
    expression: exAt(t, [[0, "curious"], [0.55, "annoyed"], [1.3, "think"]]), fx: { mark: t > 1.3 ? 1 : 0, markText: "?" } });
  holdPagerL(p); p.armL += 0.03 * Math.sin(t * 12) * (t < 0.9 ? 1 : 0);
  return ground(p);
} };

H.pager_read = { duration: 2.0, loop: false, note: "holds the pager still and reads (for the close-up), right hand rests", pose: (t) => {
  const p = P({ armR: 0.3, holdR: "open", headTilt: -0.06, headY: -0.06, expression: exAt(t, [[0, "curious"], [1.1, "surprised"]]), squash: 1 + 0.006 * Math.sin(t * 3) });
  holdPagerL(p); return ground(p);
} };

H.phone_photo = { duration: 2.4, loop: false, note: "raises an EMPTY hand like a phone ({side}) to photograph, tap-tap, nothing, pulls it in and stares at the palm", pose: (t, o) => {
  const sd = o.side ?? 1;
  const raise = kf(t, [[0, 0], [0.32, 1]]), pull = kf(t, [[1.15, 0], [1.5, 1]]), drop = kf(t, [[2.15, 0], [2.4, 0.3]]);
  const tap = (t > 0.45 && t < 0.95) ? Math.max(0, Math.sin((t - 0.45) * TAU * 3)) : 0;
  const arm = lerp(lerp(0.15, 2.0, raise), 2.6, pull) - 0.08 * tap - 0.3 * drop;
  const len = lerp(lerp(1, 1.15, raise), 0.75, pull);
  const p = P({ headTilt: -sd * (0.1 * raise + 0.12 * pull), lean: sd * (0.06 * raise - 0.08 * pull), headY: -0.02 * pull, squash: 1 - 0.01 * tap,
    armL: 0.18, armR: 0.18, expression: exAt(t, [[0, "neutral"], [0.12, "smug"], [0.95, "neutral"], [1.2, "curious"], [1.6, "stunned"]]),
    fx: { mark: t > 0.98 && t < 1.5 ? 1 : 0, markText: "?" } });
  if (sd > 0) { p.armR = arm; p.armLenR = len; p.holdR = "open"; p.armRFront = pull > 0.5; } else { p.armL = arm; p.armLenL = len; p.holdL = "open"; p.armLFront = pull > 0.5; }
  return ground(p);
} };

H.pocket_pat = { duration: 1.1, loop: false, note: "reflex: pats both hips/pockets for the phone", pose: (t) => {
  const pat = Math.abs(Math.sin(t * TAU * 2.6)) * kf(t, [[0, 0], [0.15, 1], [0.9, 1], [1.1, 0]]);
  return ground(P({ armL: -0.05 - 0.12 * pat, armR: -0.05 - 0.12 * pat, armLenL: 0.86, armLenR: 0.86, holdL: "open", holdR: "open", headY: -0.04, headTilt: 0.05 * Math.sin(t * 9),
    expression: exAt(t, [[0, "worried"], [0.7, "scared"]]), squash: 1 - 0.015 * pat }));
} };

H.grab_side = { duration: 0.75, loop: false, note: "seated: reaches down to its side ({side}) and picks something up", pose: (t, o) => {
  const sd = o.side ?? 1, r = kf(t, [[0, 0], [0.28, 1], [0.42, 1], [0.75, 0.15]]);
  const p = P({ lean: sd * -0.2 * r, headTilt: -sd * 0.18 * r, headY: -0.04 * r, armL: 0.3, armR: 0.3, holdL: "open", holdR: "open", expression: exAt(t, [[0, "curious"], [0.4, "surprised"]]) });
  if (sd > 0) { p.armR = 0.3 + 0.5 * r; p.armLenR = 1 + 0.15 * r; } else { p.armL = 0.3 + 0.5 * r; p.armLenL = 1 + 0.15 * r; }
  return ground(p);
} };

export const HCLIPS = H;
export type HClipName = "wake_grab" | "stare" | "look" | "look_down" | "pager_swipe" | "pager_read" | "phone_photo" | "pocket_pat" | "grab_side";
export type AnyClip = ClipName | HClipName;

function hpose(n: AnyClip, t: number, o: ClipOpts): Pose {
  const c = (H as any)[n] as Clip | undefined;
  if (!c) return libPose(n as ClipName, t, o);
  const lt = c.loop ? ((t % c.duration) + c.duration) % c.duration : clamp(t, 0, c.duration);
  return c.pose(lt, o);
}
export type HSegOpts = ClipOpts & { blend?: number; offset?: number; seat?: boolean; /** clip playback speed (1 = natural) */ speed?: number };
export type HSeg = [AnyClip, number, number] | [AnyClip, number, number, HSegOpts];
const mixPose = (a: Pose, b: Pose, k: number): Pose => {
  const o: any = {};
  for (const key of Object.keys(REST) as (keyof Pose)[]) { const va = a[key] as any, vb = b[key] as any; o[key] = typeof va === "number" ? lerp(va, vb, k) : k < 0.5 ? va : vb; }
  o.fx = k < 0.5 ? a.fx : b.fx; return o as Pose;
};
/** play() for library + home clips (no root travel); {seat:true} turns a segment into its sitting version */
export function playH(seq: HSeg[], t: number, blend = 0.22): Pose {
  if (!seq.length) return { ...REST, fx: {} };
  const ev = (i: number, tt: number) => { const [n, a, , o] = seq[i] as any; const p = hpose(n, (tt - a) * (o?.speed ?? 1) + (o?.offset || 0), o || {}); return o?.seat ? seat(p) : p; };
  let i = 0; while (i < seq.length - 1 && t >= seq[i + 1][1]) i++;
  const cur = ev(i, Math.max(t, seq[0][1]));
  const bl = (seq[i] as any)[3]?.blend ?? blend;
  if (i > 0 && t - seq[i][1] < bl) return mixPose(ev(i - 1, t), cur, sstep((t - seq[i][1]) / bl));
  return cur;
}
export { SEATED };
void CLIPS;

// ------------------------------------------------------------------ Wurst clips (ClipFn: usable in chain([{clip: fn, dur}]))
const WP = (o: Partial<WurstPose>): WurstPose => ({ ...WREST, ...o });
/** bursts up out of a duvet: hidden (y=-0.5) → pops up with ears flying, startled, then dazed shake */
export const w_pop_up: ClipFn = (t) => {
  const y = wkf(t, [[0, -0.55], [0.12, 0.12], [0.24, -0.02], [0.34, 0.02], [0.45, 0]]);
  const ears = wkf(t, [[0, 0.1], [0.12, 1.5], [0.4, 0.9], [0.8, 0.5]]);
  const shake = t > 0.55 ? Math.sin((t - 0.55) * 30) * Math.exp(-(t - 0.55) * 3) : 0;
  return WP({ y, sy: 1 + wkf(t, [[0, 0], [0.1, 0.12], [0.24, -0.06], [0.36, 0]]), head: 0.25 * wkf(t, [[0, 0], [0.12, 1], [0.6, 0.6]]) + 0.12 * shake, headX: 0.01 * shake,
    earN: ears + 0.4 * shake, earF: ears * 0.9 - 0.3 * shake, legs: [0.5, 0.4, -0.2, -0.1], tail: 0.6, ex: t < 0.5 ? "surprised" : "dizzy" });
};
/** nose down, sniff-sniff (quick head bobs), steps forward a bit, tail wags */
export const w_sniff: ClipFn = (t) => {
  const sn = Math.max(0, Math.sin(t * TAU * 4.2)) * (Math.sin(t * TAU * 0.7) > -0.3 ? 1 : 0.2);
  const step = Math.min(1, t / 1.6);
  return WP({ x: 0.12 * step, head: -0.42 + 0.06 * sn, headX: 0.02 * sn, headY: -0.02, earN: -0.1 + 0.05 * sn, earF: 0.0, rot: -0.05,
    legs: [0.08 * Math.sin(t * 5), -0.08 * Math.sin(t * 5), 0, 0], tail: 0.55 + 0.45 * Math.sin(t * TAU * 3.2), ex: "neutral", sy: 1 - 0.01 * sn });
};
/** lies flat (on a bench / bed), head up, looks around, tail thumps */
export const w_lie_watch: ClipFn = (t) => {
  const look = Math.sin(t * 1.3);
  return WP({ y: -0.06, sy: 0.9, legs: [1.25, 1.15, -1.2, -1.1], head: 0.12 + 0.08 * look, headX: 0.01 * look, earN: 0.1 + 0.05 * Math.sin(t * 2), earF: 0.12,
    tail: 0.1 + 0.3 * Math.max(0, Math.sin(t * TAU * 1.4)), ex: "neutral" });
};
/** head centre (cranium) of a Wurst pose in her root frame (before flip), at scale 1 */
export function wurstHead(p: WurstPose): [number, number] {
  const s = WURST_SPECS.wurst, R = rig(s);
  const c = Math.cos(p.head), sn = Math.sin(p.head);
  let x = R.neck[0] + p.headX + R.cran[0] * c - R.cran[1] * sn, y = R.neck[1] + p.headY + R.cran[0] * sn + R.cran[1] * c;
  const cr = Math.cos(p.rot), sr = Math.sin(p.rot), dy = y - BODY_C;
  [x, y] = [x * cr - dy * sr, BODY_C + x * sr + dy * cr];
  return [p.x + x * p.sx, p.y + y * p.sy];
}
