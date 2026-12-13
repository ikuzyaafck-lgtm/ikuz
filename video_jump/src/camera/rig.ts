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
  // cold (crowd): Bruno in the middle of the endless crowd; tension zoom while all crouch, tilt up as they jump
  cold: [
    { u: 0.0, pos: [0, 4.6, 9.0], target: [0, 2.0, 0], fov: 46 },
    { u: 0.66, pos: [0, 4.4, 8.2], target: [0, 1.9, 0], fov: 40 },
    { u: 1.0, pos: [0, 4.6, 8.4], target: [0, 3.6, 0], fov: 44 },
  ],
  // title (crowd): everyone in the air and landing, the camera rises above the sea of people
  title: [
    { u: 0.0, pos: [0, 4.6, 8.5], target: [0, 3.7, 0], fov: 44 },
    { u: 0.35, pos: [0, 6.5, 11], target: [0, 2.0, -2], fov: 46 },
    { u: 1.0, pos: [0, 15, 15], target: [0, 0, -9], fov: 50 },
  ],
  // globe (space): Earth, streams of people and planes flow to Mallorca (push in)
  globe: [
    { u: 0.0, pos: [0, 1.0, 30], target: [0, 0.3, 0], fov: 40 },
    { u: 1.0, pos: [0.6, 1.8, 19], target: [0.2, 0.6, 4], fov: 40 },
  ],
  // island: dive from the sky onto the packed island, down to Bruno
  island: [
    { u: 0.0, pos: [0, 80, 72], target: [0, 0, -4], fov: 50 },
    { u: 0.45, pos: [0, 14, 16], target: [0, 1, 0], fov: 48 },
    { u: 0.78, pos: [0.2, 3.5, 7.2], target: [0, 1.9, 0], fov: 44 },
    { u: 1.0, pos: [0.3, 3.4, 6.8], target: [0, 2.0, 0], fov: 44 },
  ],
  // jump: 3-2-1, everyone crouches, SPRUNG! (camera follows up)
  jump: [
    { u: 0.0, pos: [0.3, 3.4, 6.8], target: [0, 2.0, 0], fov: 45 },
    { u: 0.66, pos: [0.1, 3.3, 7.6], target: [0, 2.3, 0], fov: 47 },
    { u: 0.85, pos: [0, 5.6, 9.2], target: [0, 4.0, 0], fov: 50 },
    { u: 1.0, pos: [0, 6.4, 10], target: [0, 4.4, 0], fov: 52 },
  ],
  // atom (space): Earth, then the magnifier with the atom, Bruno's inset
  atom: [
    { u: 0.0, pos: [0, 0.8, 24], target: [0, 0.5, 0], fov: 40 },
    { u: 0.27, pos: [0, 0.3, 25], target: [0, 0.2, 0], fov: 40 },
    { u: 0.45, pos: [0, -4.0, 31], target: [0, -4.3, 0], fov: 42 },
    { u: 0.76, pos: [0.2, -3.6, 30.5], target: [0.1, -3.9, 0], fov: 42 },
    { u: 1.0, pos: [0.6, -2.2, 30], target: [0.4, -2.6, 0], fov: 42 },
  ],
  // stadium: wide over the field, push in to Bruno cheering, swing to the seismograph
  stadium: [
    { u: 0.0, pos: [-6, 15, -14], target: [0, 4, 18], fov: 50 },
    { u: 0.3, pos: [0.8, 4.6, 12.6], target: [0, 3.4, 19.9], fov: 44 },
    { u: 0.57, pos: [0.6, 4.3, 13.2], target: [0.2, 3.3, 19.9], fov: 44, stop: true },
    { u: 0.72, pos: [0.6, 3.6, 10.4], target: [2.6, 1.5, 15.4], fov: 44 },
    { u: 1.0, pos: [0.9, 3.3, 10.8], target: [2.7, 1.4, 15.4], fov: 42 },
  ],
  // island2: everybody turns to the airport and pushes; Bruno is pressed against the fence, then pull up
  island2: [
    { u: 0.0, pos: [31.5, 3.4, 2.4], target: [21.3, 1.5, 0.6], fov: 42 },
    { u: 0.55, pos: [30.6, 3.3, 2.2], target: [25.2, 1.5, 0.6], fov: 42 },
    { u: 1.0, pos: [38, 17, 9], target: [16, 0, 0], fov: 50 },
  ],
  // airport: from high above the counters along the endless queue, down to Bruno at the front
  airport: [
    { u: 0.0, pos: [7, 19, -5], target: [0, 0, 36], fov: 50 },
    { u: 0.5, pos: [1.2, 6, -4.6], target: [0, 2.4, 3], fov: 46 },
    { u: 1.0, pos: [0.4, 3.6, -4.6], target: [0, 2.0, 1], fov: 46 },
  ],
  // finale: the board flips to 2537, Bruno asleep under cobwebs, slow pull back over the endless queue
  finale: [
    { u: 0.0, pos: [0.3, 5.0, -4.2], target: [0, 7.0, 9], fov: 46 },
    { u: 0.32, pos: [0.3, 3.4, -4.6], target: [0, 1.8, 1], fov: 46 },
    { u: 1.0, pos: [0.3, 6.6, -5.6], target: [0.4, -1.2, 30], fov: 54 },
  ],
};

/** cartoon camera shake: landings, the stadium quake, the crowd surge */
function shake(shot: Shot, t: number): number {
  const l = t - shot.from;
  const hit = (t0: number, a: number, k = 4) => (t > t0 ? a * Math.exp(-(t - t0) * k) : 0);
  if (shot.id === "cold") return t > 1.5 ? 0.03 : 0.006;
  if (shot.id === "title") return hit(2.7, 0.3) + hit(4.55, 0.25);
  if (shot.id === "jump") return hit(10.93, 0.12, 6);
  if (shot.id === "atom") return hit(11.45, 0.06, 5);
  if (shot.id === "stadium") return t > 18.55 ? (t < 19.3 ? 0.09 : 0.05 + 0.08 * Math.exp(-Math.pow((t - 20.45) / 0.4, 2))) : 0.015;
  if (shot.id === "island2") return l > 0.9 && l < 3.2 ? 0.04 : 0;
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
  const keys = PATHS[shot.id] ?? PATHS.globe;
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
