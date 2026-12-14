// BRUNO ANIMATION LIBRARY — named clips for <Character kind="bruno" .../> (the rig in ../Character.tsx).
//
// A clip is a pure function (local time in seconds, options) -> Pose. A Pose is exactly the set of
// rig props of <Character> (expression, arms, legs, lean, roll, squash, dx/dy root offset ...) plus
// an `fx` block (stars, dust, sweat, spray) that the <Bruno> wrapper (./Bruno.tsx) draws.
//
//   import { play, pose } from "../characters/anim/bruno";
//   const p = play([["walk", 0, 2, { move: true }], ["trip_fall", 2, 5.4], ["dizzy", 5.4, 7]], t);
//   <Bruno pose={p} t={t} position={[0, 0, 0]} />
//
// Conventions (front-facing flat cut-out): "+x" = screen right = "forward" for walk/run/trip/bump
// (use flip on the wrapper to go left). Angles in radians. All clips start AND end close to the
// rest pose (or loop), so play() can chain anything with short blends.
import type { Expression, Hold } from "../draw";

export type Fx = {
  /** 0..1 dizzy stars orbiting the head */ stars?: number;
  /** seconds since a ground impact (dust puff while < 0.8) */ dust?: number;
  /** 0..1 flying sweat drops */ sweat?: number;
  /** seconds since a sneeze (spray puff while < 0.7) */ spray?: number;
  /** 0..1 "!" / "?" marks above the head */ mark?: number; markText?: "!" | "?" | "♪";
};
export type Pose = {
  expression: Expression;
  armL: number; armR: number; holdL: Hold; holdR: Hold; armLenL: number; armLenR: number; armLFront: boolean; armRFront: boolean;
  legL: number; legR: number; kneeL: number; kneeR: number; liftL: number; liftR: number; shinsFront: boolean;
  lean: number; headTilt: number; headY: number; roll: number; pivotY: number; squash: number; dx: number; dy: number;
  fx: Fx;
};
export type ClipOpts = { /** side to look/point/lean at: +1 screen right (default), -1 left */ side?: 1 | -1; /** sit on a seat (crate/bench ~0.42 high) instead of the ground */ chair?: boolean };
export type Clip = { duration: number; loop: boolean; /** forward root speed (units/s) when moved with {move:true} */ speed?: number; note: string; pose: (t: number, o: ClipOpts) => Pose };

export const REST: Pose = {
  expression: "neutral", armL: 0.15, armR: 0.15, holdL: "none", holdR: "none", armLenL: 1, armLenR: 1, armLFront: false, armRFront: false,
  legL: 0, legR: 0, kneeL: 0, kneeR: 0, liftL: 0, liftR: 0, shinsFront: false, lean: 0, headTilt: 0, headY: 0, roll: 0, pivotY: 0.8, squash: 1, dx: 0, dy: 0, fx: {},
};

// ------------------------------------------------------------------ small timing helpers
const PI = Math.PI, TAU = PI * 2;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sstep = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** keyframes [[time, value], ...] with smoothstep easing between keys (holds outside) */
export function kf(t: number, keys: [number, number][]): number {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) return lerp(v0, v1, sstep((t - t0) / Math.max(1e-6, t1 - t0)));
  }
  return keys[keys.length - 1][1];
}
/** step through faces: [[time, expr], ...] */
export const exAt = (t: number, keys: [number, Expression][]): Expression => { let e = keys[0][1]; for (const [k, x] of keys) if (t >= k) e = x; return e; };
/** damped wobble after time t0 (0 before) */
const wob = (t: number, t0: number, amp: number, freq = 2.2, decay = 4) => t < t0 ? 0 : amp * Math.sin((t - t0) * freq * TAU) * Math.exp(-(t - t0) * decay);
/** jump arc: 0 outside [t0,t1], parabola of height h inside */
const arc = (t: number, t0: number, t1: number, h: number) => { const u = (t - t0) / (t1 - t0); return u <= 0 || u >= 1 ? 0 : 4 * h * u * (1 - u); };
const P = (o: Partial<Pose>): Pose => ({ ...REST, ...o, fx: { ...(o.fx || {}) } });

// ------------------------------------------------------------------ ground contact
// rig geometry (see Character.tsx / draw.ts LEG): hip height, thigh and shin(+sole) lengths, sole bottom at rest
const HIP_Y = 298 / 512, THIGH_L = 126 / 512, SHIN_L = 156 / 512, SOLE = 16 / 512;
const footY = (ang: number, knee: number, lift: number) => HIP_Y - THIGH_L * (1 - 0.55 * lift) * Math.cos(ang) - SHIN_L * (1 - 0.3 * lift) * Math.cos(ang + knee);
/** shift dy so the lower foot touches the floor (call before adding jump height) */
export function ground(p: Pose): Pose {
  const low = Math.min(footY(p.legL, p.kneeL, p.liftL), footY(p.legR, p.kneeR, p.liftR)) - SOLE;
  p.dy -= low * p.squash; return p;
}

// ------------------------------------------------------------------ the clips
const C: Record<string, Clip> = {};

C.idle = { duration: 4, loop: true, note: "breathing, weight shift, looks around", pose: (t) => {
  const b = Math.sin(t / 4 * TAU), w = Math.sin(t / 4 * TAU + 0.6);
  return ground(P({ squash: 1 + 0.014 * Math.sin(t * TAU / 2), armL: 0.13 + 0.03 * b, armR: 0.13 - 0.02 * b, lean: 0.025 * w, headTilt: 0.04 * Math.sin(t / 4 * TAU + 1),
    legL: 0.02 + 0.02 * w, legR: 0.02 - 0.02 * w, expression: (t % 4) > 2.6 && (t % 4) < 3.4 ? "smug" : "neutral" }));
} };

C.talk = { duration: 2.4, loop: true, note: "to camera, hand gestures, head bobs", pose: (t) => {
  const u = t % 2.4;
  const aR = kf(u, [[0, 0.5], [0.35, 1.15], [0.7, 0.95], [1.0, 1.2], [1.3, 0.6], [1.7, 0.75], [2.4, 0.5]]);
  const aL = kf(u, [[0, 0.2], [0.9, 0.25], [1.25, 1.0], [1.6, 0.85], [2.0, 0.3], [2.4, 0.2]]);
  return ground(P({ expression: "talk", armR: aR + 0.06 * Math.sin(t * 4 * TAU / 2.4), armL: aL, holdR: "open", holdL: "open",
    headTilt: 0.07 * Math.sin(t * TAU / 2.4), headY: 0.015 * Math.sin(t * 3 * TAU / 2.4), lean: 0.03 * Math.sin(t * TAU / 2.4 + 1), squash: 1 + 0.012 * Math.sin(t * 2 * TAU / 2.4) }));
} };

const gait = (t: number, period: number, amp: { lift: number; leg: number; knee: number; arm: number; armBase: number; bob: number; lean: number; tilt: number }) => {
  const ph = t / period * TAU, s = Math.sin(ph);
  const r = Math.max(0, s), l = Math.max(0, -s);
  return { liftR: amp.lift * r, liftL: amp.lift * l, legR: amp.leg * r - 0.02, legL: amp.leg * l - 0.02, kneeR: -amp.knee * r, kneeL: -amp.knee * l,
    armL: amp.armBase + amp.arm * s, armR: amp.armBase - amp.arm * s, bob: amp.bob * Math.abs(s), lean: amp.lean * s, tilt: amp.tilt * s, contact: Math.abs(Math.cos(ph)) };
};

C.walk = { duration: 1.0, loop: true, speed: 1.3, note: "bouncy cartoon walk in place (move with {move:true})", pose: (t) => {
  const g = gait(t, 1.0, { lift: 0.75, leg: 0.12, knee: 0.18, arm: 0.28, armBase: 0.22, bob: 0.06, lean: 0.035, tilt: -0.05 });
  const p = ground(P({ ...g, expression: "neutral", headTilt: g.tilt, squash: 1 - 0.025 * g.contact, roll: -0.03 }));
  p.dy += g.bob; return p;
} };

C.run = { duration: 0.5, loop: true, speed: 3.6, note: "jog: knees up, arms pumping, leaning forward", pose: (t) => {
  const g = gait(t, 0.5, { lift: 1, leg: 0.3, knee: 0.55, arm: 0.5, armBase: 0.55, bob: 0.16, lean: 0.05, tilt: -0.07 });
  const p = ground(P({ ...g, expression: "grin", headTilt: g.tilt, squash: 1 - 0.06 * g.contact + 0.04 * (1 - g.contact), roll: -0.13 }));
  p.dy += g.bob; return p;
} };

C.panic_run = { duration: 0.44, loop: true, speed: 4.2, note: "runs for his life, arms flailing over the head", pose: (t) => {
  const g = gait(t, 0.44, { lift: 1, leg: 0.34, knee: 0.6, arm: 0, armBase: 0, bob: 0.17, lean: 0.06, tilt: 0 });
  const ph = t / 0.44 * TAU;
  const p = ground(P({ ...g, armL: 2.55 + 0.5 * Math.sin(ph * 2), armR: 2.45 + 0.5 * Math.sin(ph * 2 + 2), holdL: "open", holdR: "open",
    expression: "panic", headTilt: 0.12 * Math.sin(ph * 2 + 1), squash: 1 - 0.05 * g.contact, roll: -0.16 + 0.05 * Math.sin(ph), fx: { sweat: 1 } }));
  p.dy += g.bob; return p;
} };

/** knees-out frog bend (0..1): the readable front-view crouch */
export const frog = (b: number, k = 1) => ({ legL: 0.62 * b * k, legR: 0.62 * b * k, kneeL: -1.15 * b * k, kneeR: -1.15 * b * k, liftL: 0.3 * b, liftR: 0.3 * b });
/** generic hop: crouch from c0, takeoff at k, land at l (seconds), height h. Returns squash/legs/dy parts. */
const hop = (t: number, c0: number, k: number, l: number, h: number, depth = 0.55) => {
  const crouch = t < k ? sstep((t - c0) / (k - c0)) : 0;
  const land = t >= l ? Math.max(0, Math.exp(-(t - l) * 7) * Math.cos((t - l) * 9)) : 0;
  const air = t >= k && t < l;
  const sq = 1 - 0.07 * crouch * depth / 0.55 - 0.14 * land + (air ? 0.12 * (1 - (t - k) / (l - k)) : 0);
  const bend = Math.max(crouch * depth, land * 0.7);
  return { sq, bend, air, y: arc(t, k, l, h), crouch, land };
};

C.jump = { duration: 1.5, loop: false, note: "anticipation crouch, big jump, squash landing", pose: (t) => {
  const h = hop(t, 0.05, 0.38, 1.0, 1.15);
  const tuck = h.air ? Math.sin(clamp((t - 0.38) / 0.62) * PI) : 0;
  const f = frog(h.bend);
  const p = ground(P({ squash: h.sq, liftL: f.liftL + tuck * 0.6, liftR: f.liftR + tuck * 0.6, legL: f.legL + 0.2 * tuck, legR: f.legR + 0.2 * tuck, kneeL: f.kneeL - 0.3 * tuck, kneeR: f.kneeR - 0.3 * tuck,
    armL: h.air ? kf(t, [[0.38, 0.1], [0.6, 2.7], [1.0, 1.4]]) : t < 0.38 ? kf(t, [[0, 0.15], [0.38, -0.25]]) : kf(t, [[1.0, 1.4], [1.25, 0.4], [1.5, 0.15]]),
    armR: h.air ? kf(t, [[0.38, 0.1], [0.6, 2.7], [1.0, 1.4]]) : t < 0.38 ? kf(t, [[0, 0.15], [0.38, -0.25]]) : kf(t, [[1.0, 1.4], [1.25, 0.4], [1.5, 0.15]]),
    headY: -0.04 * h.crouch, expression: exAt(t, [[0, "smug"], [0.38, "grin"], [1.0, "surprised"], [1.2, "grin"]]), fx: { dust: t >= 1.0 ? t - 1.0 : undefined } }));
  p.dy += h.y; return p;
} };

C.salto = { duration: 2.6, loop: false, note: "backflip: crouch, tucked 360, lands with a big balance wobble", pose: (t) => {
  const k = 0.45, l = 1.35;
  const h = hop(t, 0.05, k, l, 1.7, 0.7);
  const u = clamp((t - k) / (l - k));
  const tuck = h.air ? Math.sin(clamp(u * 1.15) * PI) : 0;
  const rot = h.air ? TAU * (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2) : 0;
  const wb = wob(t, l + 0.05, 0.3, 1.6, 2.6); // balance wobble after landing
  const flail = t > l ? Math.exp(-(t - l) * 1.6) : 0;
  const p = ground(P({ squash: h.sq, pivotY: 0.85 - 0.15 * tuck,
    liftL: 0.3 * h.bend + 0.5 * tuck, liftR: 0.3 * h.bend + 0.5 * tuck, legL: 0.62 * h.bend + 0.5 * tuck + Math.max(0, wb) * 0.8, legR: 0.62 * h.bend + 0.5 * tuck + Math.max(0, -wb) * 0.8,
    kneeL: -1.15 * h.bend - 0.5 * tuck, kneeR: -1.15 * h.bend - 0.5 * tuck,
    armL: t < k ? kf(t, [[0, 0.15], [k, -0.3]]) : h.air ? lerp(kf(t, [[k, -0.3], [k + 0.12, 2.8]]), 0.55, tuck) : 0.2 + flail * (1.7 + 0.7 * Math.sin((t - l) * 13)),
    armR: t < k ? kf(t, [[0, 0.15], [k, -0.3]]) : h.air ? lerp(kf(t, [[k, -0.3], [k + 0.12, 2.8]]), 0.55, tuck) : 0.2 + flail * (1.7 + 0.7 * Math.sin((t - l) * 13 + 2)),
    holdL: t > l ? "open" : "none", holdR: t > l ? "open" : "none",
    lean: -wb * 0.6, headTilt: wb * 0.5, headY: -0.05 * h.crouch,
    expression: exAt(t, [[0, "smug"], [k, "shocked"], [l, "worried"], [l + 0.75, "surprised"], [l + 0.95, "proud"]]),
    fx: { dust: t >= l ? t - l : undefined } }));
  p.roll = rot + wb * 0.35; p.dy += h.y; return p;
} };

C.crouch = { duration: 2.2, loop: false, note: "ducks down low (hiding), peeks left/right, stands up", pose: (t) => {
  const d = kf(t, [[0, 0], [0.3, 1], [1.8, 1], [2.2, 0]]) + wob(t, 0.3, 0.12, 2.5, 6);
  const look = kf(t, [[0.5, 0], [0.8, 0.14], [1.2, 0.14], [1.45, -0.14], [1.75, -0.14], [2.0, 0]]);
  return ground(P({ ...frog(d, 1.25), squash: 1 - 0.04 * d,
    armL: 0.15 + 0.35 * d, armR: 0.15 + 0.35 * d, headY: -0.07 * d, headTilt: look, lean: look * 0.3, expression: d > 0.5 ? "worried" : "neutral" }));
} };

C.sit = { duration: 3.0, loop: false, note: "sits down cross-legged on the ground ({chair:true}: on a ~0.42 seat), relaxed", pose: (t, o) => {
  const d = kf(t, [[0, 0], [0.55, 1]]); const bump = wob(t, 0.55, 0.06, 2.4, 5);
  if (o.chair) { // thighs toward the camera, shins hanging, butt on a seat of height ~0.42
    const p = P({ liftL: d, liftR: d, legL: 0.08 * d, legR: 0.08 * d, armL: 0.15 + 0.15 * d, armR: 0.15 + 0.15 * d, squash: 1 - bump, expression: exAt(t, [[0, "neutral"], [0.8, "smile"]]), headTilt: 0.05 * Math.sin(t * 1.4) * d });
    return ground(p);
  }
  const p = P({ legL: 1.4 * d, legR: 1.4 * d, kneeL: -2.85 * d, kneeR: -2.85 * d, liftL: 0.1 * d, liftR: 0.1 * d, shinsFront: d > 0.6, armL: 0.15 + 0.3 * d, armR: 0.15 + 0.3 * d,
    squash: 1 - bump, headTilt: 0.06 * Math.sin(t * 1.4) * d, expression: exAt(t, [[0, "neutral"], [0.4, "surprised"], [0.9, "smile"]]), fx: { dust: t >= 0.55 ? t - 0.55 : undefined } });
  p.dy = -0.36 * d; return p; // butt on the ground (hidden behind the crossed shins)
} };

C.trip_fall = { duration: 3.6, loop: false, speed: 1.3, note: "stumbles, falls flat (timber!), lies there, gets back up", pose: (t) => {
  // 0-0.45 walking, 0.45 catches foot, 0.45-0.95 windmills + topples, 0.95 impact, 1.0-2.3 lies (ouch/dizzy), 2.3-3.3 gets up
  const walk = t < 0.5 ? gait(t, 1.0, { lift: 0.75, leg: 0.12, knee: 0.18, arm: 0.28, armBase: 0.22, bob: 0.06, lean: 0.035, tilt: -0.05 }) : null;
  const fall = clamp((t - 0.45) / 0.5); const fallA = fall * fall; // accelerating topple
  const up = sstep((t - 2.3) / 0.9);
  const lie = Math.min(fallA, 1 - up);
  const bounce = wob(t, 0.95, 0.08, 3, 7);
  const ang = -(PI / 2) * lie + (t > 0.95 && t < 2.3 ? bounce : 0) + wob(t, 3.2, 0.12, 2, 5);
  const wind = t > 0.45 && t < 1.0 ? Math.sin((t - 0.45) * 30) : 0;
  const p = P({ ...(walk || {}), pivotY: 0.0,
    armL: t < 0.45 ? walk!.armL : t < 1.0 ? 2.4 + 0.6 * wind : lerp(2.6, 0.15, up), armR: t < 0.45 ? walk!.armR : t < 1.0 ? 2.2 - 0.6 * wind : lerp(2.3, 0.15, up),
    holdL: t > 0.45 && t < 2.6 ? "open" : "none", holdR: t > 0.45 && t < 2.6 ? "open" : "none",
    legL: t < 0.45 ? walk!.legL : lerp(0.25 * (1 - up), 0, 0), legR: t < 0.45 ? walk!.legR : 0.15 * (1 - up), liftL: t < 0.45 ? walk!.liftL : 0, liftR: t < 0.45 ? walk!.liftR : kf(t, [[0.45, 0.8], [0.7, 0]]),
    headTilt: t > 0.95 && t < 2.3 ? 0.15 + bounce : 0, squash: t > 0.95 && t < 1.15 ? 0.92 : 1,
    expression: exAt(t, [[0, "neutral"], [0.45, "surprised"], [0.62, "shocked"], [0.95, "ouch"], [1.5, "dizzy"], [2.3, "annoyed"], [3.3, "worried"]]),
    fx: { dust: t >= 0.95 ? t - 0.95 : undefined, stars: t > 1.3 && t < 2.4 ? 1 : 0 } });
  if (walk) { ground(p); p.dy += walk.bob; }
  p.roll = ang; p.dy += 0.3 * Math.sin(lie * PI / 2); // lying on his side: lift so the body rests ON the floor
  p.dx = 0.25 * fall;
  return p;
} };

C.slip = { duration: 3.4, loop: false, note: "banana slip: feet shoot up, lands on his back, stars, scrambles up", pose: (t) => {
  // 0-0.3 steps on it, 0.3-0.8 feet fly up (airborne), 0.8 crash on the back, 0.8-2.3 lies dazed, 2.3-3.2 up
  const up = sstep((t - 2.3) / 0.8);
  const ang = t < 0.78 ? kf(t, [[0.25, 0], [0.62, 1.95], [0.78, PI / 2]]) : lerp(PI / 2 + wob(t, 0.78, 0.2, 2.6, 6), 0, up);
  const kick = t > 0.25 && t < 2.4 ? Math.sin(t * 22) * (t < 0.9 ? 1 : 0.3) : 0;
  const p = P({ pivotY: 0.75, roll: ang + wob(t, 3.1, 0.12, 2, 5),
    legL: (0.35 + 0.15 * kick) * (1 - up), legR: (0.15 - 0.15 * kick) * (1 - up), kneeL: -0.2 * (1 - up), liftR: 0.3 * (1 - up),
    armL: t < 0.25 ? 0.15 : lerp(2.4 + 0.4 * kick, 0.15, up), armR: t < 0.25 ? 0.15 : lerp(1.9 - 0.4 * kick, 0.15, up), holdL: "open", holdR: "open",
    squash: t > 0.78 && t < 0.95 ? 0.9 : 1, headTilt: t >= 0.78 ? 0.2 * (1 - up) : 0,
    expression: exAt(t, [[0, "neutral"], [0.25, "shocked"], [0.78, "ouch"], [1.3, "dizzy"], [2.4, "annoyed"]]),
    fx: { dust: t >= 0.78 ? t - 0.78 : undefined, stars: t > 1.1 && t < 2.5 ? 1 : 0 } });
  // flat on the back = rotated 90° about the hips (0.75): the body side then rests at 0.75-0.3 -> lower by 0.43
  p.dy = arc(t, 0.3, 0.78, 0.7) + kf(t, [[0.3, 0], [0.78, -0.43], [2.3, -0.43], [3.1, 0]]);
  return p;
} };

C.bump = { duration: 2.4, loop: false, speed: 1.3, note: "walks into a wall/post (at dx≈0.55), bounces back, wobbles, rubs head", pose: (t) => {
  // 0-0.6 walks forward 0 -> 0.55, 0.6 hits, 0.6-1.05 bounces back with a hop, 1.05 lands, wobble, rub
  const walk = t < 0.62 ? gait(t, 1.0, { lift: 0.75, leg: 0.12, knee: 0.18, arm: 0.28, armBase: 0.22, bob: 0.06, lean: 0.035, tilt: -0.05 }) : null;
  const back = sstep((t - 0.6) / 0.5);
  const p = P({ ...(walk || {}), headTilt: walk ? walk.tilt : 0, expression: exAt(t, [[0, "neutral"], [0.6, "ouch"], [1.1, "dizzy"], [1.9, "annoyed"]]) });
  if (walk) { ground(p); p.dy += walk.bob; }
  p.dx = t < 0.6 ? 0.55 * (t / 0.6) : lerp(0.55, -0.15, back);
  p.dy += arc(t, 0.6, 1.05, 0.3);
  const hit = t >= 0.6 && t < 0.72 ? 1 - (t - 0.6) / 0.12 : 0;
  p.squash = 1 - 0.0 * hit; p.lean = 0.35 * Math.max(0, kf(t, [[0.6, 0], [0.7, 1], [1.2, 0.2], [1.6, 0]])) + wob(t, 1.05, 0.12, 2, 3);
  p.roll = kf(t, [[0.6, 0], [0.75, 0.3], [1.05, 0.05], [1.3, 0]]) + wob(t, 1.05, 0.1, 2.5, 4);
  p.armL = t < 0.6 ? p.armL : kf(t, [[0.6, 1.4], [1.05, 0.9], [1.4, 0.2]]);
  p.armR = t < 0.6 ? p.armR : kf(t, [[0.6, 1.6], [1.05, 1.2], [1.45, 2.75], [2.15, 2.75], [2.4, 0.15]]) + (t > 1.45 && t < 2.15 ? 0.08 * Math.sin(t * 40) : 0);
  p.armLenR = t > 1.3 && t < 2.3 ? kf(t, [[1.3, 1], [1.45, 1.22], [2.15, 1.22], [2.3, 1]]) : 1;
  p.squash = t >= 1.05 && t < 1.25 ? 0.9 : 1;
  p.fx = { stars: t > 0.65 && t < 1.9 ? 1 : 0, mark: t > 0.6 && t < 0.95 ? 1 : 0, markText: "!" };
  return p;
} };

C.surprised_hop = { duration: 1.4, loop: false, note: "startled jump on the spot, arms out, lands stiff", pose: (t) => {
  const h = hop(t, 0.02, 0.12, 0.6, 0.55, 0.25);
  const spread = kf(t, [[0.1, 0], [0.22, 1], [0.6, 0.8], [1.0, 0.2], [1.4, 0]]);
  const p = ground(P({ squash: h.sq + (h.air ? 0.06 : 0), legL: 0.35 * spread + 0.62 * h.bend, legR: 0.35 * spread + 0.62 * h.bend, liftL: 0.3 * h.bend, liftR: 0.3 * h.bend, kneeL: -1.15 * h.bend, kneeR: -1.15 * h.bend,
    armL: 0.15 + 1.9 * spread, armR: 0.15 + 1.9 * spread, holdL: "open", holdR: "open", headY: 0.05 * spread,
    expression: exAt(t, [[0, "shocked"], [0.8, "surprised"]]), fx: { mark: t > 0.1 && t < 0.9 ? 1 : 0, markText: "!" } }));
  p.dy += h.y; return p;
} };

C.scared = { duration: 1.6, loop: true, note: "hands clutching the head, knees knocking, trembling", pose: (t) => {
  const W = TAU / 1.6, sh = Math.sin(t * 14 * W), kn = Math.sin(t * 5 * W);
  return ground(P({ armL: 2.73 + 0.04 * sh, armR: 2.73 - 0.04 * sh, armLenL: 1.2, armLenR: 1.2, holdL: "open", holdR: "open",
    legL: -0.06 + 0.05 * kn, legR: -0.06 - 0.05 * kn, liftL: 0.3, liftR: 0.3, kneeL: 0.18, kneeR: 0.18, dx: 0.015 * sh, squash: 0.95 + 0.01 * sh,
    headY: -0.05, headTilt: 0.03 * Math.sin(t * 10 * W), expression: "scared", fx: { sweat: 0.6 } }));
} };

C.facepalm = { duration: 2.4, loop: false, note: "deadpan, slaps hand to face, sags, drags it down", pose: (t, o) => {
  const reach = kf(t, [[0.25, 0], [0.55, 1], [1.8, 1], [2.2, 0]]);
  const slap = wob(t, 0.55, 0.08, 3, 7);
  const ang = lerp(0.15, -2.74, reach), len = lerp(1, 1.0, reach);
  const p = ground(P({ armR: ang, armLenR: len - kf(t, [[1.6, 0], [1.9, 0.18], [2.2, 0]]), armRFront: true, holdR: "open", armL: 0.12,
    headTilt: -0.06 * reach + slap, headY: -0.05 * kf(t, [[0.6, 0], [1.2, 1], [1.8, 1], [2.2, 0]]), lean: 0.04 * reach, squash: 1 - 0.04 * kf(t, [[0.6, 0], [1.2, 1], [2.0, 0]]),
    expression: exAt(t, [[0, "annoyed"], [0.55, "ouch"], [0.8, "annoyed"]]) }));
  void o; return p;
} };

C.shrug = { duration: 1.8, loop: false, note: "I dunno: palms up, shoulders up, head tilt", pose: (t) => {
  const s = kf(t, [[0, 0], [0.3, 1.08], [0.45, 1], [1.3, 1], [1.7, 0]]);
  return ground(P({ armL: 0.15 + 0.85 * s, armR: 0.15 + 0.85 * s, armLenL: 1 - 0.12 * s, armLenR: 1 - 0.12 * s, holdL: "open", holdR: "open",
    headY: -0.07 * s, headTilt: 0.16 * s, squash: 1 + 0.02 * s, lean: -0.03 * s, expression: s > 0.4 ? "worried" : "neutral" }));
} };

C.think = { duration: 2.4, loop: true, note: "scratches the back of his head, eyes up, '?' mark", pose: (t, o) => {
  const inn = 1; // looping hold pose; play() blends into it
  const sc = 0.07 * Math.sin(t * 15 * TAU / 2.4) * inn;
  void o;
  return ground(P({ armR: lerp(0.15, 2.8, inn) + sc, armLenR: lerp(1, 1.28, inn), holdR: "open", armL: 0.12,
    headTilt: 0.12 * inn + 0.03 * Math.sin(t * TAU / 2.4), lean: 0.03 * inn, legL: 0.04, legR: 0.0, expression: "think", fx: { mark: inn, markText: "?" } }));
} };

C.point = { duration: 1.8, loop: false, note: "spots something and points at it ({side:-1} = to the left)", pose: (t, o) => {
  const sd = o.side ?? 1;
  const a = kf(t, [[0, 0.15], [0.12, -0.1], [0.32, 1.75], [0.45, 1.55], [1.5, 1.55], [1.8, 0.15]]);
  const lean = kf(t, [[0.1, 0], [0.35, -0.08], [1.5, -0.06], [1.8, 0]]);
  const arm = { arm: a + 0.04 * Math.sin(t * 6), other: 0.2 };
  const p = ground(P({ expression: exAt(t, [[0, "neutral"], [0.12, "surprised"], [0.5, "talk"], [1.4, "grin"]]), headTilt: -0.05 * sd * (a > 1 ? 1 : 0), legR: 0.05, legL: 0.05 }));
  if (sd > 0) { p.armR = arm.arm; p.holdR = "point"; p.armL = arm.other; p.lean = lean; }
  else { p.armL = arm.arm; p.holdL = "point"; p.armR = arm.other; p.lean = -lean; p.headTilt *= -1; }
  return p;
} };

C.celebrate = { duration: 2.2, loop: false, note: "jumps with both fists up, then fist pumps", pose: (t) => {
  const h = hop(t, 0.0, 0.25, 0.8, 0.7, 0.4);
  const pump = t > 1.0 ? Math.max(0, Math.sin((t - 1.0) * 9)) * kf(t, [[1.0, 1], [2.0, 1], [2.2, 0]]) : 0;
  const up = kf(t, [[0, 0.15], [0.25, 0], [0.4, 2.85], [0.9, 2.6], [1.05, 2.2], [1.9, 2.2], [2.2, 0.15]]);
  const p = ground(P({ squash: h.sq, liftL: 0.3 * h.bend + (h.air ? 0.9 : 0), liftR: 0.3 * h.bend, kneeL: h.air ? -0.6 : -1.15 * h.bend, kneeR: -1.15 * h.bend, legL: h.air ? 0.4 : 0.62 * h.bend, legR: h.air ? 0.1 : 0.62 * h.bend,
    armL: up, armR: t > 1.0 ? up + 0.35 * pump : up, headY: -0.03 * pump, expression: exAt(t, [[0, "grin"], [0.25, "laugh"], [0.9, "proud"], [1.1, "laugh"]]),
    fx: { dust: t >= 0.8 ? t - 0.8 : undefined } }));
  p.dy += h.y - 0.025 * pump; return p;
} };

C.dizzy = { duration: 2.0, loop: true, note: "wobbles in circles, stars round the head", pose: (t) => {
  const a = t / 2.0 * TAU;
  return ground(P({ roll: 0.11 * Math.sin(a), pivotY: 0.0, dx: 0.06 * Math.cos(a), headTilt: -0.2 * Math.sin(a + 0.8), lean: 0.08 * Math.sin(a + 0.4),
    legL: 0.12 + 0.06 * Math.sin(a), legR: 0.12 - 0.06 * Math.sin(a), kneeL: -0.1, kneeR: -0.1, liftL: 0.15, liftR: 0.15,
    armL: 0.4 + 0.25 * Math.sin(a * 2), armR: 0.4 - 0.25 * Math.sin(a * 2), expression: "dizzy", fx: { stars: 1 } }));
} };

C.lean_listen = { duration: 5.2, loop: false, note: "dog barks -> bends down sideways (ear to the dog), listens & nods, straightens up, tells the camera ({side} = where the dog is)", pose: (t, o) => {
  const sd = o.side ?? 1; // +1: dog on screen right
  // 0-0.5 hears (small surprised hop of the head), 0.5-1.2 bends down, 1.2-2.9 listens + nods, 2.9-3.5 straightens, 3.5-5.2 talks to camera
  const bend = kf(t, [[0.5, 0], [1.15, 1.05], [1.35, 1], [2.9, 1], [3.4, -0.06], [3.6, 0]]);
  const nod = t > 1.5 && t < 2.8 ? Math.max(0, Math.sin((t - 1.5) * 9)) : 0;
  const cup = kf(t, [[0.7, 0], [1.2, 1], [2.85, 1], [3.2, 0]]);
  const gest = kf(t, [[3.5, 0], [3.8, 1], [4.9, 1], [5.2, 0]]);
  const p = ground(P({ lean: -0.62 * bend, headTilt: -0.3 * bend - 0.06 * nod, headY: kf(t, [[0, 0], [0.15, 0.05], [0.35, 0]]) - 0.03 * nod,
    legL: 0.12 * bend, legR: 0.12 * bend, liftL: 0.25 * bend, liftR: 0.45 * bend, kneeR: -0.2 * bend, kneeL: -0.1 * bend,
    armR: lerp(0.15, 2.35, cup) + lerp(0, 1.15, gest) * (1 - cup), armLenR: lerp(1, 1.05, cup), holdR: gest > 0.2 ? "open" : cup > 0.3 ? "open" : "none",
    armL: lerp(0.15, 0.55, bend) + 0.08 * Math.sin(t * 9) * gest, holdL: "none",
    expression: exAt(t, [[0, "surprised"], [0.5, "curious"], [2.95, "smile"], [3.45, "talk"]]),
    fx: { mark: t > 0.0 && t < 0.5 ? 1 : 0, markText: "!" } }));
  // knees bend while leaning: lower the hips a little
  p.dy -= 0.03 * bend;
  if (sd < 0) { [p.armL, p.armR] = [p.armR, p.armL]; [p.holdL, p.holdR] = [p.holdR, p.holdL]; [p.armLenL, p.armLenR] = [p.armLenR, p.armLenL]; [p.liftL, p.liftR] = [p.liftR, p.liftL]; [p.kneeL, p.kneeR] = [p.kneeR, p.kneeL]; p.lean *= -1; p.headTilt *= -1; }
  return p;
} };

C.wave = { duration: 1.2, loop: true, note: "friendly wave hello / goodbye", pose: (t) => {
  const inn = 1;
  return ground(P({ armR: lerp(0.15, 2.15, inn) + 0.32 * Math.sin(t * 3 * TAU / 1.2) * inn, holdR: "open", armL: 0.15, headTilt: -0.08 * inn + 0.03 * Math.sin(t * TAU / 1.2),
    lean: 0.03 * inn, squash: 1 + 0.015 * Math.sin(t * 3 * TAU / 1.2), expression: "grin" }));
} };

C.laugh = { duration: 1.6, loop: true, note: "belly laugh: hands on the belly, bouncing, leaning", pose: (t) => {
  const inn = 1, W = TAU / 1.6, ha = Math.abs(Math.sin(t * 1.5 * W));
  return ground(P({ armL: lerp(0.15, -0.3, inn), armR: lerp(0.15, -0.3, inn), armLenL: lerp(1, 0.82, inn), armLenR: lerp(1, 0.82, inn),
    squash: 1 - 0.045 * ha * inn, headY: 0.03 * ha * inn, headTilt: 0.12 * Math.sin(t * W) * inn, lean: 0.1 * Math.sin(t * W) * inn,
    legL: 0.05, legR: 0.05, expression: "laugh" }));
} };

C.sneeze = { duration: 2.8, loop: false, note: "aah... aah... ACHOO! (recoils), sniffs, rubs nose", pose: (t) => {
  const inh = kf(t, [[0, 0], [0.5, 0.5], [0.62, 0.35], [1.0, 0.8], [1.1, 0.65], [1.35, 1]]); // two false starts
  const blast = t >= 1.35 ? Math.exp(-(t - 1.35) * 5) : 0;
  const rub = kf(t, [[1.9, 0], [2.15, 1], [2.55, 1], [2.8, 0]]);
  const p = ground(P({ headY: 0.07 * inh - 0.12 * blast, squash: 1 + 0.05 * inh - 0.12 * blast, lean: 0.06 * inh - 0.12 * blast,
    armL: 0.15 + 0.5 * inh * (1 - blast) + 0.8 * blast, armR: t < 1.9 ? 0.15 + 0.5 * inh * (1 - blast) + 0.8 * blast : lerp(0.15, -2.82, rub) + 0.1 * Math.sin(t * 30) * rub,
    armRFront: t > 1.8, holdR: "none", armLenR: lerp(1, 0.94, rub),
    headTilt: 0.1 * inh - 0.15 * blast, expression: exAt(t, [[0, "aah"], [1.35, "achoo"], [1.75, "annoyed"], [2.5, "smile"]]),
    fx: { spray: t >= 1.35 ? t - 1.35 : undefined } }));
  p.dx = -0.18 * kf(t, [[1.35, 0], [1.5, 1], [2.2, 0.6]]); return p;
} };

export const CLIPS = C as Record<ClipName, Clip>;
export type ClipName = "idle" | "talk" | "walk" | "run" | "panic_run" | "jump" | "salto" | "crouch" | "sit" | "trip_fall" | "slip" | "bump" | "surprised_hop" | "scared"
  | "facepalm" | "shrug" | "think" | "point" | "celebrate" | "dizzy" | "lean_listen" | "wave" | "laugh" | "sneeze";
export const CLIP_NAMES = Object.keys(C) as ClipName[];

/** pose of one clip at local time t (loops wrap, one-shots hold their last frame) */
export function pose(name: ClipName, t: number, o: ClipOpts = {}): Pose {
  const c = CLIPS[name]; if (!c) return { ...REST, fx: {} };
  const lt = c.loop ? ((t % c.duration) + c.duration) % c.duration : clamp(t, 0, c.duration);
  return c.pose(lt, o);
}

export type Seg = [ClipName, number, number] | [ClipName, number, number, SegOpts];
export type SegOpts = ClipOpts & { /** advance dx at the clip's speed (walk/run/panic_run/trip/bump) */ move?: boolean; /** blend-in time (s), default 0.22 */ blend?: number; /** local clip time offset */ offset?: number };

const mixPose = (a: Pose, b: Pose, k: number): Pose => {
  const o: any = {};
  for (const key of Object.keys(REST) as (keyof Pose)[]) {
    const va = a[key] as any, vb = b[key] as any;
    o[key] = typeof va === "number" ? lerp(va, vb, k) : k < 0.5 ? va : vb;
  }
  o.fx = k < 0.5 ? a.fx : b.fx;
  return o as Pose;
};

/** Sequence clips on a global timeline: play([["walk",0,2,{move:true}],["trip_fall",2,5.6],["dizzy",5.6,8]], t).
 *  Neighbouring clips cross-blend over `blend` s at the start of each segment; root travel from
 *  {move:true} segments accumulates into dx. Before the first segment = its first frame; after
 *  the last = it keeps playing/holding. */
export function play(seq: Seg[], t: number, blend = 0.22): Pose {
  if (!seq.length) return { ...REST, fx: {} };
  const travel = (i: number, tt: number) => { // forward root distance at global time tt from segments 0..i
    let d = 0;
    for (let j = 0; j <= i; j++) { const [n, a, b, o] = seq[j] as any; const sp = (o?.move && CLIPS[n as ClipName].speed) || 0; d += sp * (clamp(tt, a, j === seq.length - 1 ? Infinity : b) - a); }
    return d;
  };
  const evalSeg = (i: number, tt: number) => {
    const [n, a, , o] = seq[i] as any; const p = pose(n, tt - a + (o?.offset || 0), o || {});
    p.dx += travel(i, tt); return p;
  };
  let i = 0; while (i < seq.length - 1 && t >= seq[i + 1][1]) i++;
  const cur = evalSeg(i, Math.max(t, seq[0][1]));
  const bl = (seq[i] as any)[3]?.blend ?? blend;
  if (i > 0 && t - seq[i][1] < bl) { const prev = evalSeg(i - 1, t); return mixPose(prev, cur, sstep((t - seq[i][1]) / bl)); }
  return cur;
}

/** Character props from a pose (spread onto <Character kind="bruno" .../>); `clock` = seconds (blinks / mouth flaps) */
export function poseProps(p: Pose, clock: number) {
  const o: any = {};
  for (const k of Object.keys(REST)) if (k !== "fx") o[k] = (p as any)[k];
  return { ...(o as Omit<Pose, "fx">), bounce: clock * 1.6 };
}
