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
  // cold (beach, evening): selfie with the huge Moon, pop, darkness, the sea runs away (slow push + shake on the pop)
  cold: [
    { u: 0.0, pos: [3.0, 1.9, 11.4], target: [-0.6, 4.6, -10], fov: 40 },
    { u: 0.3, pos: [2.7, 1.85, 10.8], target: [-0.6, 4.4, -10], fov: 40 },
    { u: 0.55, pos: [1.6, 4.6, 12.8], target: [0.1, 1.0, -6], fov: 42 },
    { u: 1.0, pos: [0.9, 6.2, 13.8], target: [0.1, 0.0, -6], fov: 44 },
  ],
  // title (space): Earth + the empty dashed spot, push in
  title: [
    { u: 0.0, pos: [-1.5, 3.0, 44], target: [0.5, 5.0, 0], fov: 40 },
    { u: 1.0, pos: [0.8, 4.2, 29], target: [0.8, 5.6, 0], fov: 40 },
  ],
  // night (village street): lateral track with Bruno, then push in on him lying on the road
  night: [
    { u: 0.0, pos: [-4.6, 2.3, 8.6], target: [-3.4, 1.7, 0], fov: 42 },
    { u: 0.55, pos: [-1.6, 2.1, 8.0], target: [-0.9, 1.5, 0], fov: 42 },
    { u: 0.72, pos: [0.2, 1.8, 7.4], target: [0.4, 1.2, 0], fov: 43 },
    { u: 1.0, pos: [0.6, 1.4, 7.6], target: [1.0, 4.6, -10], fov: 44 },
  ],
  // tides (space): Earth + Moon + ocean bulge, slow drift
  tides: [
    { u: 0.0, pos: [-4.5, 4.0, 50], target: [0.4, 3.6, 0], fov: 40 },
    { u: 1.0, pos: [-1.2, 4.4, 43], target: [0.6, 3.8, 0], fov: 40 },
  ],
  // beach2 (harbour, day): tide gauge, Bruno with the board, tiny wave
  beach2: [
    { u: 0.0, pos: [3.6, 2.5, 10.2], target: [-0.6, 1.9, -1.5], fov: 42 },
    { u: 1.0, pos: [2.2, 2.2, 8.4], target: [-0.4, 1.8, -1.0], fov: 42 },
  ],
  // reef: drifting through the corals toward Bruno
  reef: [
    { u: 0.0, pos: [-2.6, 2.9, 9.0], target: [0.2, 2.2, -1], fov: 44, roll: 0.04 },
    { u: 1.0, pos: [1.2, 2.6, 7.6], target: [0.2, 2.2, -1], fov: 44, roll: -0.04 },
  ],
  // owl (forest): Bruno + flashlight, the owl flies into the tree
  owl: [
    { u: 0.0, pos: [-2.4, 2.8, 10.4], target: [-0.6, 3.0, -1], fov: 44 },
    { u: 1.0, pos: [-0.6, 2.3, 8.6], target: [0.1, 2.3, -1], fov: 44 },
  ],
  // wobble (space): Earth with its axis rod wobbling, camera rocks along
  wobble: [
    { u: 0.0, pos: [0, 1.6, 54], target: [0, 1.2, 0], fov: 40, roll: 0 },
    { u: 0.5, pos: [1.2, 1.8, 47], target: [0, 1.2, 0], fov: 40, roll: 0.06 },
    { u: 1.0, pos: [2.0, 2.0, 42], target: [0, 1.2, 0], fov: 40, roll: -0.08 },
  ],
  // climate: Bruno in front of his house
  climate: [
    { u: 0.0, pos: [2.2, 2.3, 9.6], target: [0.2, 2.0, -1], fov: 42 },
    { u: 1.0, pos: [0.8, 2.1, 7.9], target: [0.4, 1.9, -1], fov: 42 },
  ],
  // finale (beach): low angle, Bruno looks up at the Moon
  finale: [
    { u: 0.0, pos: [2.4, 1.0, 8.4], target: [-1.2, 4.6, -10], fov: 42 },
    { u: 1.0, pos: [1.7, 1.2, 6.8], target: [-1.0, 4.2, -10], fov: 42 },
  ],
  // finale2 (space): close on waving Bruno, pull far back as the Moon drifts off
  finale2: [
    { u: 0.0, pos: [2.0, 8.0, 9.5], target: [0.0, 7.9, 0], fov: 42 },
    { u: 0.3, pos: [2.6, 8.6, 17], target: [0.0, 8.0, 0], fov: 42 },
    { u: 1.0, pos: [3.2, 9.0, 40], target: [0.0, 9.6, 0], fov: 44 },
  ],
};

/** cartoon camera shake on impacts */
function shake(shot: Shot, t: number): number {
  const hit = (t0: number, a: number, d = 5) => (t >= t0 ? a * Math.exp(-(t - t0) * d) : 0);
  if (shot.id === "cold") return hit(0.6, 0.18, 4) + (t > 0.9 ? 0.025 : 0);
  if (shot.id === "night") return hit(6.25, 0.12, 6);
  if (shot.id === "tides") return hit(10.02, 0.25, 5);
  if (shot.id === "beach2") return hit(13.35, 0.05, 6);
  if (shot.id === "owl") return hit(19.0, 0.12, 5);
  if (shot.id === "wobble") return 0.02 + 0.08 * clamp((t - 20.5) / 1.8);
  if (shot.id === "climate") return [23.4, 24.15, 24.95].reduce((s, f) => s + hit(f, 0.06, 8), 0);
  if (shot.id === "finale") return hit(27.73, 0.05, 6);
  return 0;
}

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
  const keys = PATHS[shot.id] ?? PATHS.title;
  const u = clamp((t - shot.from) / (shot.to - shot.from), keys[0].u, keys[keys.length - 1].u);
  const h = (f: (k: Key) => number) => hermite(keys, u, f);
  const pos = new THREE.Vector3(h((k) => k.pos[0]), h((k) => k.pos[1]), h((k) => k.pos[2]));
  const target = new THREE.Vector3(h((k) => k.target[0]), h((k) => k.target[1]), h((k) => k.target[2]));
  // very slow, low-amplitude float (a drifting crane, not handheld shake): keeps every frame alive
  const d = Math.min(1, pos.distanceTo(target) / 6);
  pos.x += Math.sin(t * 0.83 + 0.4) * 0.03 * d; pos.y += Math.sin(t * 0.61 + 1.3) * 0.02 * d;
  const k = shake(shot, t);
  if (k > 0) { const s1 = Math.sin(t * 61.3) + Math.sin(t * 37.1 + 1), s2 = Math.sin(t * 53.7 + 2) + Math.sin(t * 29.3); pos.x += s1 * k * 0.5; pos.y += s2 * k * 0.5; target.x += s2 * k * 0.3; target.y += s1 * k * 0.3; }
  return { pos, target, fov: h((k) => k.fov), roll: h((k) => k.roll ?? 0) };
}

export function applyCam(cam: THREE.PerspectiveCamera, c: Cam, origin: THREE.Vector3) {
  cam.position.copy(c.pos).add(origin);
  cam.up.set(Math.sin(c.roll), Math.cos(c.roll), 0);
  cam.lookAt(c.target.clone().add(origin));
  if (cam.fov !== c.fov) { cam.fov = c.fov; cam.updateProjectionMatrix(); }
  cam.updateMatrixWorld();
}
