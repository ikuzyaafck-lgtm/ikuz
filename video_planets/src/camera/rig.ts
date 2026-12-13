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
const COLD: Key[] = [
  { u: 0.0, pos: [2.4, 1.0, 10.0], target: [0, 2.3, 0], fov: 46 },
  { u: 1.0, pos: [0.5, 1.15, 7.6], target: [0, 2.25, 0], fov: 46 },
];
const PATHS: Record<string, Key[]> = {
  cold: COLD,
  title: [
    { u: 0.0, pos: [-4.0, 1.4, 13.5], target: [-7.5, -1.8, 0], fov: 52 },
    { u: 0.5, pos: [37.5, 0.8, 12.0], target: [37.0, -1.8, 0], fov: 52 },
    { u: 1.0, pos: [78.0, 1.4, 13.5], target: [82.5, -1.8, 0], fov: 52 },
  ],
  mars: [
    { u: 0.0, pos: [1.6, 1.5, 10.0], target: [0.4, 1.9, 0], fov: 48 },
    { u: 1.0, pos: [0.7, 1.35, 7.2], target: [0.5, 1.75, 0], fov: 48 },
  ],
  mars2: [
    { u: 0.0, pos: [0.2, 1.8, 6.2], target: [0.0, 1.9, 0], fov: 46 },
    { u: 0.45, pos: [0.4, 2.0, 6.6], target: [0.2, 2.1, 0], fov: 46 },
    { u: 1.0, pos: [-0.2, 1.7, 7.6], target: [-0.3, 1.4, 0], fov: 48 },
  ],
  venus: [
    { u: 0.0, pos: [1.0, 2.2, 9.6], target: [0, 1.9, 0], fov: 48 },
    { u: 1.0, pos: [0.2, 1.6, 7.0], target: [0, 1.6, 0], fov: 48 },
  ],
  venus2: [
    { u: 0.0, pos: [6.0, 4.4, 29.2], target: [1.4, 4.6, 21.9], fov: 46 },
    { u: 0.35, pos: [7.0, 5.0, 30.6], target: [1.5, 4.6, 21.9], fov: 46 },
    { u: 1.0, pos: [16.0, 14.0, 44.0], target: [1.0, 3.5, 14.0], fov: 52 },
  ],
  jupiter: [
    { u: 0.0, pos: [0.6, -2.6, 41.5], target: [0.4, -0.5, 0], fov: 50 },
    { u: 1.0, pos: [-0.2, -3.2, 39.0], target: [0.0, -1.0, 0], fov: 50 },
  ],
  jupiter2: [
    { u: 0.0, pos: [0.8, 2.0, 8.2], target: [0, 1.3, 0], fov: 48, roll: 0.0 },
    { u: 1.0, pos: [-0.8, 1.6, 7.2], target: [0, 1.2, 0], fov: 48, roll: -0.08 },
  ],
  mercury: COLD,
  mercury2: [
    { u: 0.0, pos: [0.5, 1.15, 7.6], target: [0, 2.25, 0], fov: 46 },
    { u: 1.0, pos: [-0.5, 1.5, 9.0], target: [0, 2.2, 0], fov: 46 },
  ],
  mercury3: [
    { u: 0.0, pos: [-1.2, 1.9, 9.0], target: [0.8, 2.2, 0], fov: 48 },
    { u: 1.0, pos: [0.8, 2.0, 8.4], target: [1.0, 2.3, 0], fov: 48 },
  ],
  finale: [
    { u: 0.0, pos: [0.3, 1.9, 6.6], target: [0, 1.3, 0], fov: 46 },
    { u: 0.35, pos: [0.6, 2.4, 8.0], target: [0, 1.3, 0], fov: 46 },
    { u: 1.0, pos: [3.0, 13.0, 27.0], target: [0, 1.0, -2], fov: 50 },
  ],
};

/** cartoon camera shake: hot feet, the freeze, the squash, the fall, the cloud tumble */
function shake(shot: Shot, t: number): number {
  const hit = (t0: number, k: number, d = 5) => (t > t0 ? k * Math.exp(-(t - t0) * d) : 0);
  if (shot.id === "cold" || shot.id === "mercury") return 0.025;
  if (shot.id === "mercury2") return (t < 33.6 ? 0.02 : 0) + hit(33.6, 0.14);
  if (shot.id === "mars2") return hit(13.25, 0.12) + hit(10.45, 0.05);
  if (shot.id === "venus") return hit(16.3, 0.16, 4);
  if (shot.id === "jupiter2") return t > 25.9 ? 0.04 : 0;
  if (shot.id === "title") return 0.015;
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
  const keys = PATHS[shot.id] ?? PATHS.cold;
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
