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
  // sewer (cut): push along the vaulted tunnel onto the catcher holding a tail; rats multiply; the coin pops at the end
  sewer: [
    { u: 0.0, pos: [0.9, 2.0, 9.0], target: [-1.3, 1.3, -2.0], fov: 50 },
    { u: 0.6, pos: [0.55, 1.9, 7.2], target: [-1.45, 1.35, -0.8], fov: 47 },
    { u: 1.0, pos: [0.35, 1.95, 5.6], target: [-1.3, 1.6, -0.4], fov: 45 },
  ],
  // villa (whip): settle from the right, push in to the rat rising out of the toilet, official recoiling at right
  villa: [
    { u: 0.0, pos: [3.4, 2.0, 5.0], target: [1.6, 1.2, -1.4], fov: 50 },
    { u: 0.15, pos: [2.6, 1.9, 4.8], target: [0.6, 1.05, -1.5], fov: 48 },
    { u: 1.0, pos: [0.7, 1.55, 3.8], target: [0.5, 1.15, -1.4], fov: 46 },
  ],
  // office (dissolve): official behind the desk under the "1 ¢ par queue de rat" sign, catcher at left
  office: [
    { u: 0.0, pos: [-1.3, 2.2, 8.0], target: [-0.4, 1.7, -1.0], fov: 46 },
    { u: 1.0, pos: [-0.7, 2.1, 6.4], target: [-0.1, 1.8, -1.2], fov: 44 },
  ],
  // office2 (cut): low angle from the right, crates of tails piling up, queue of catchers (lateral track)
  office2: [
    { u: 0.0, pos: [3.6, 1.4, 5.6], target: [-0.6, 1.1, -0.2], fov: 48 },
    { u: 1.0, pos: [2.4, 1.5, 5.6], target: [-1.0, 1.1, -0.2], fov: 48 },
  ],
  // street (dissolve): low camera, tailless rats dart across, inspector stares
  street: [
    { u: 0.0, pos: [0.9, 1.1, 7.0], target: [-0.4, 1.3, -1.0], fov: 48 },
    { u: 1.0, pos: [0.4, 0.95, 5.6], target: [-0.5, 1.25, -0.6], fov: 46 },
  ],
  // sewer2 (fly-through): rush down the tunnel to the catcher releasing a tailless rat
  sewer2: [
    { u: 0.0, pos: [0.0, 1.6, 13.0], target: [-0.4, 1.3, -2.0], fov: 58 },
    { u: 0.35, pos: [0.4, 1.75, 7.6], target: [-1.0, 1.25, -0.6], fov: 49 },
    { u: 1.0, pos: [0.6, 1.6, 6.2], target: [-0.8, 1.05, -0.8], fov: 47 },
  ],
  // farm (dissolve): stacked cages full of rats, inspector + official in shock (slow lateral)
  farm: [
    { u: 0.0, pos: [3.9, 1.9, 8.0], target: [0.4, 1.2, -0.8], fov: 46 },
    { u: 1.0, pos: [2.5, 1.8, 7.4], target: [0.1, 1.2, -0.6], fov: 46 },
  ],
  // finale (dissolve): close on the stunned official, then pull back and up to rats everywhere
  finale: [
    { u: 0.0, pos: [0.3, 1.95, 4.2], target: [0.3, 1.75, -1.4], fov: 44 },
    { u: 0.45, pos: [0.4, 2.2, 6.0], target: [0.3, 1.5, -1.2], fov: 45 },
    { u: 1.0, pos: [0.6, 3.1, 8.8], target: [0.2, 1.0, -0.4], fov: 48 },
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
  const keys = PATHS[shot.id] ?? PATHS.office;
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
