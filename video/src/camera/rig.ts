// CAMERA — owned by the "camera" agent.
// cameraAt(shot, t) is a pure function: same input -> same camera.
//
// Reference (STYLE_RULES P5 + sheet reviews): the camera moves in ~84% of shots — constant slow
// push-ins and drift, a few fast accents (whips, fly-throughs through doors / pupils), never shake.
// Measured targets (reference p25–p75): mean shift 18.9–28 px/frame@1080 (30 fps), median speed
// 243–377 px/s, zoom frames 0.77–0.85, pan frames 0.57–0.72, static 0.04–0.08.
// So: a calm base motion (~10 px/frame) + short fast accents (tail of the distribution), and some
// stretches of pure pan / lateral track (no zoom) so not every frame is a push-in.
//
// Framing rules (lead): characters 25–45% of frame height in medium shots, heads never cut except
// deliberate close-ups, faces not on the subtitle band (0.62–0.78 of height), camera never inside
// geometry, environment visible around the characters.
import * as THREE from "three";
import { Shot, clamp, lerp } from "../shared/timeline";

export type Cam = { pos: THREE.Vector3; target: THREE.Vector3; fov: number; roll: number };
type V3 = [number, number, number];
/** u = normalised time inside the shot (0..1). Keys may lie slightly outside 0..1: the camera keeps
 *  moving through the transition overlap (the pipeline renders the outgoing shot after its end). */
type Key = { u: number; pos: V3; target: V3; fov: number; roll?: number; /** zero velocity here (ease in/out of a hold) */ stop?: boolean };

// Keyframes in SET-LOCAL coordinates (see world/Sets.tsx for where things stand).
const PATHS: Record<string, Key[]> = {
  // airfield. Open on a short near-hold on the night sky with the bombers, then tilt down to the
  // airfield (pure tilt = pan, no zoom), then a slow axial push-in to a two-shot of pilot + operator
  // with the night fighter, hangar and lamps around them (plane seen whole during the tilt, camera never near it).
  airfield: [
    { u: 0.0, pos: [6.5, 2.25, 18.9], target: [-3, 24.5, -40], fov: 46, stop: true },
    { u: 0.09, pos: [6.5, 2.26, 18.88], target: [-3, 24.35, -40], fov: 46, stop: true },
    { u: 0.22, pos: [6.6, 2.9, 18.2], target: [-0.8, 7.5, -14], fov: 46 },
    { u: 0.38, pos: [6.6, 3.4, 16.8], target: [-0.15, 1.5, 1.4], fov: 45 },
    { u: 0.7, pos: [5.52, 3.096, 14.336], target: [-0.15, 1.5, 1.4], fov: 44.5 },
    { u: 1.0, pos: [4.372, 2.773, 11.718], target: [-0.15, 1.5, 1.4], fov: 44 },
  ],
  // blitz (whip in). Whip settles from the right, then crane up from the street over the
  // first terrace roofs to the burning city, bomb falling, searchlights; settles into a near-hold.
  blitz: [
    { u: 0.0, pos: [4.0, 2.6, 8.0], target: [12, 5.0, -4], fov: 50 },
    { u: 0.1, pos: [3.8, 2.9, 7.7], target: [2.5, 5.4, -6], fov: 50 },
    { u: 0.45, pos: [2.6, 6.0, 5.2], target: [0.5, 6.2, -12], fov: 50 },
    { u: 0.88, pos: [0.45, 11.4, 0.6], target: [-0.5, 5.05, -24], fov: 48, stop: true },
    { u: 1.0, pos: [0.42, 11.42, 0.58], target: [-0.5, 5.04, -24], fov: 48, stop: true },
  ],
  // press (dissolve). Centred push-in on the newsboy in the print shop (press drum, paper stacks
  // visible), newsboy readable at ~35-45% height, then a fast push onto the flying newspaper.
  press: [
    { u: 0.0, pos: [-1.6, 2.1, 7.6], target: [0.15, 1.45, 0.0], fov: 46 },
    { u: 0.6, pos: [-1.285, 1.983, 6.232], target: [0.15, 1.45, 0.0], fov: 45 },
    { u: 0.8, pos: [0.3, 1.95, 5.6], target: [0.45, 1.6, 0.4], fov: 42 },
    { u: 1.0, pos: [0.85, 1.95, 3.3], target: [0.62, 1.88, 1.2], fov: 38 },
    { u: 1.06, pos: [0.8, 1.95, 2.9], target: [0.62, 1.9, 1.3], fov: 37 },
  ],
  // kitchen (cut). The whole family at the table, window + poster behind: wide lateral truck
  // (no dolly -> a pan-only stretch; the reference is not push-in all the time).
  kitchen: [
    { u: 0.0, pos: [-1.0, 3.0, 10.0], target: [0.05, 1.08, 0.0], fov: 39 },
    { u: 1.0, pos: [1.0, 3.0, 10.0], target: [0.55, 1.08, 0.0], fov: 39 },
  ],
  // kitchen2 (dissolve). Kid alone in the dark: slow axial push from low right to a close-up;
  // the last beat accelerates into his eye (pupil fly-through) and carries through the transition.
  kitchen2: [
    { u: 0.0, pos: [2.3, 1.45, 5.6], target: [0.1, 1.6, 0.3], fov: 40 },
    { u: 0.7, pos: [1.464, 1.507, 3.586], target: [0.1, 1.6, 0.3], fov: 38 },
    { u: 0.9, pos: [0.3, 1.74, 1.9], target: [0.08, 1.78, 0.3], fov: 36 },
    { u: 1.0, pos: [0.13, 1.8, 1.15], target: [0.09, 1.82, 0.3], fov: 34 },
    { u: 1.17, pos: [0.09, 1.82, 0.62], target: [0.09, 1.82, 0.0], fov: 31 },
  ],
  // radar (fly-through). We rush in through the fuselage ribs (out of the pupil), decelerate,
  // then a slow push toward the radar scope with the operator beside it.
  radar: [
    { u: 0.0, pos: [0.6, 2.2, 9.5], target: [-0.6, 1.4, -0.3], fov: 48 },
    { u: 0.16, pos: [1.2, 1.85, 6.2], target: [-0.75, 1.42, -0.1], fov: 45 },
    { u: 0.45, pos: [1.35, 1.75, 5.5], target: [-0.8, 1.45, 0.0], fov: 44 },
    { u: 1.0, pos: [1.0, 1.7, 4.7], target: [-0.85, 1.5, 0.1], fov: 43 },
  ],
  // radar2 (dissolve). "Only camouflage": the one (almost) locked-off shot — a barely perceptible
  // creep on the smug operator with the scope behind (reference: ~16% of shots have no camera move).
  radar2: [
    { u: 0.0, pos: [-2.5, 1.8, 5.6], target: [-0.65, 1.5, 0.15], fov: 44 },
    { u: 1.0, pos: [-2.454, 1.792, 5.464], target: [-0.65, 1.5, 0.15], fov: 44 },
  ],
  // finale (dissolve). Start on the radar scope ("the radar found the bombers"), pan + pull back
  // to the pilot with his carrot ("the carrot got the glory"), ending wide with the night fighter.
  finale: [
    { u: 0.0, pos: [2.6, 1.75, 3.6], target: [0.9, 1.5, -1.2], fov: 42 },
    { u: 0.3, pos: [1.9, 1.8, 4.6], target: [0.2, 1.48, -0.8], fov: 41 },
    { u: 0.55, pos: [-0.266, 1.801, 5.952], target: [-0.5, 1.45, -0.6], fov: 40 },
    { u: 1.0, pos: [-0.2, 1.9, 7.8], target: [-0.5, 1.45, -0.6], fov: 40 },
  ],
};

/** cubic Hermite through time-stamped keys with finite-difference tangents (C1 in time: no jerks,
 *  no dead stops at keyframes). */
function hermite(keys: Key[], u: number, get: (k: Key) => number): number {
  const n = keys.length;
  if (u <= keys[0].u) return get(keys[0]);
  if (u >= keys[n - 1].u) return get(keys[n - 1]);
  let i = 0;
  while (i < n - 2 && u > keys[i + 1].u) i++;
  const a = keys[i], b = keys[i + 1], dt = b.u - a.u;
  const tan = (j: number) => {
    if (keys[j].stop) return 0;
    const p = keys[Math.max(0, j - 1)], q = keys[Math.min(n - 1, j + 1)];
    return (get(q) - get(p)) / (q.u - p.u);
  };
  const s = (u - a.u) / dt, s2 = s * s, s3 = s2 * s;
  const m0 = tan(i) * dt, m1 = tan(i + 1) * dt;
  return (2 * s3 - 3 * s2 + 1) * get(a) + (s3 - 2 * s2 + s) * m0 + (-2 * s3 + 3 * s2) * get(b) + (s3 - s2) * m1;
}

export function cameraAt(shot: Shot, t: number): Cam {
  const keys = PATHS[shot.id] ?? PATHS.kitchen;
  const u = clamp((t - shot.from) / (shot.to - shot.from), keys[0].u, keys[keys.length - 1].u);
  const h = (f: (k: Key) => number) => hermite(keys, u, f);
  const pos = new THREE.Vector3(h((k) => k.pos[0]), h((k) => k.pos[1]), h((k) => k.pos[2]));
  const target = new THREE.Vector3(h((k) => k.target[0]), h((k) => k.target[1]), h((k) => k.target[2]));
  // very slow, low-amplitude float (a drifting crane, not handheld shake): keeps every frame alive
  const d = shot.id === "radar2" ? 0 : Math.min(1, pos.distanceTo(target) / 6);
  pos.x += Math.sin(t * 0.83 + 0.4) * 0.03 * d; pos.y += Math.sin(t * 0.61 + 1.3) * 0.02 * d;
  return { pos, target, fov: h((k) => k.fov), roll: h((k) => k.roll ?? 0) };
}

export function applyCam(cam: THREE.PerspectiveCamera, c: Cam, origin: THREE.Vector3) {
  cam.position.copy(c.pos).add(origin);
  cam.up.set(Math.sin(c.roll), Math.cos(c.roll), 0);
  cam.lookAt(c.target.clone().add(origin));
  if (cam.fov !== c.fov) { cam.fov = c.fov; cam.updateProjectionMatrix(); }
  cam.updateMatrixWorld();
}
