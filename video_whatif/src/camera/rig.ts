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
  // space (cut): the whole Earth spinning ... and STOP (shake on the stop)
  space: [
    { u: 0.0, pos: [0, 0.8, 36], target: [0, 0, 0], fov: 40 },
    { u: 1.0, pos: [0.3, 0.6, 31], target: [0, 0, 0], fov: 40 },
  ],
  // room (whip): Bruno eats his sandwich, turns to us in shock (push-in)
  room: [
    { u: 0.0, pos: [-1.0, 2.0, 5.0], target: [0.2, 1.75, -0.6], fov: 44 },
    { u: 1.0, pos: [-0.3, 1.95, 3.5], target: [0.2, 1.8, -0.6], fov: 42 },
  ],
  // globe (fly-through): from deep space down onto tiny-planet Bruno racing along, the 1000 km/h sign pops
  globe: [
    { u: 0.0, pos: [80, 22, 62], target: [80, 10, 0], fov: 46 },
    { u: 0.38, pos: [81.2, 17.6, 11], target: [80.2, 15.8, 0], fov: 42 },
    { u: 1.0, pos: [81.4, 17.0, 8.0], target: [80.2, 16.0, 0.4], fov: 42 },
  ],
  // globe2 (cut): lateral, the airliner falls behind Bruno
  globe2: [
    { u: 0.0, pos: [77.6, 17.6, 7.4], target: [80.2, 16.3, -0.2], fov: 46 },
    { u: 1.0, pos: [76.9, 17.4, 6.8], target: [79.9, 16.3, -0.2], fov: 46 },
  ],
  // room2 (whip): hold on Bruno, the jolt, whip after him to the shattered window and out
  room2: [
    { u: 0.0, pos: [-0.9, 2.0, 5.2], target: [0.3, 1.7, -0.6], fov: 46 },
    { u: 0.26, pos: [-0.8, 2.0, 5.0], target: [0.4, 1.7, -0.6], fov: 46, stop: true },
    { u: 0.45, pos: [0.2, 2.1, 4.6], target: [3.2, 2.1, -0.2], fov: 48 },
    { u: 1.0, pos: [1.2, 2.4, 0.7], target: [9.0, 3.4, 0.4], fov: 50 },
  ],
  // sky (cut): flying with the flock: Bruno, house, car, forests
  sky: [
    { u: 0.0, pos: [0.4, 1.2, 8.0], target: [-0.3, 0.6, -2.5], fov: 54, roll: 0.04 },
    { u: 1.0, pos: [0.0, 1.0, 7.0], target: [-0.3, 0.6, -2.5], fov: 54, roll: -0.05 },
  ],
  // sky2 (whip): low angle into the storm
  sky2: [
    { u: 0.0, pos: [-3.2, -2.2, 8.4], target: [0.2, 1.0, -3], fov: 54, roll: 0.12 },
    { u: 1.0, pos: [-1.4, -1.6, 7.2], target: [0.2, 1.0, -3], fov: 52, roll: 0.02 },
  ],
  // city (cut): wide, the ocean wall rolls over the houses
  city: [
    { u: 0.0, pos: [16, 7, 30], target: [-8, 7, -2], fov: 52 },
    { u: 1.0, pos: [13, 6.5, 26], target: [-6, 7.5, -2], fov: 52 },
  ],
  // sky3 (whip): close on Bruno tumbling, "who survives that?"
  sky3: [
    { u: 0.0, pos: [0.6, 0.9, 6.4], target: [0.2, 0.5, 2.0], fov: 44, roll: 0.15 },
    { u: 1.0, pos: [0.2, 0.7, 5.0], target: [0, 0.5, 2.0], fov: 40, roll: -0.12 },
  ],
  // iss (dissolve): calm module, the crew sipping coffee (slow lateral drift)
  iss: [
    { u: 0.0, pos: [-1.8, 1.8, 4.2], target: [0.2, 1.8, -1.2], fov: 50 },
    { u: 1.0, pos: [-0.6, 1.75, 3.5], target: [0.4, 1.8, -1.2], fov: 50 },
  ],
  // finale (dissolve): Bruno back on his tiny planet, then pull far back into space
  finale: [
    { u: 0.0, pos: [81.8, 16.1, 4.6], target: [80.1, 15.5, 0.4], fov: 42 },
    { u: 0.5, pos: [81.4, 16.6, 6.8], target: [80.1, 15.4, 0.4], fov: 42 },
    { u: 1.0, pos: [80.4, 22, 34], target: [80, 9, 0], fov: 46 },
  ],
};

/** cartoon camera shake: the stop, the jolt in the room, turbulence in the sky, the rumble of the wave */
function shake(shot: Shot, t: number): number {
  const l = t - shot.from;
  if (shot.id === "space") return l > 1.2 ? 0.35 * Math.exp(-(l - 1.2) * 5) : 0;
  if (shot.id === "room2") return l > 0.45 && l < 0.75 ? 0.05 : l >= 0.75 ? 0.14 * Math.exp(-(l - 0.75) * 2.5) : 0;
  if (shot.id === "sky" || shot.id === "sky2" || shot.id === "sky3") return shot.id === "sky2" ? 0.07 : 0.04;
  if (shot.id === "city") return 0.09;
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
  const keys = PATHS[shot.id] ?? PATHS.space;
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
