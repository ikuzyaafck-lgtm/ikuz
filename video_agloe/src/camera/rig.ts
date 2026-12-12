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
  // office (cut): two mapmakers at the drafting table at night (slow push)
  office: [
    { u: 0.0, pos: [0.7, 2.4, 7.6], target: [0.2, 1.6, -1.2], fov: 46 },
    { u: 1.0, pos: [0.45, 2.3, 6.3], target: [0.2, 1.6, -1.2], fov: 45 },
  ],
  // office2 (whip): settle from the left, crane down toward the map as "Agloe" is written
  office2: [
    { u: 0.0, pos: [-2.6, 2.0, 5.6], target: [-0.6, 1.4, -1.2], fov: 48 },
    { u: 0.15, pos: [-2.3, 2.1, 5.2], target: [-0.3, 1.35, -1.1], fov: 47 },
    { u: 1.0, pos: [-1.3, 2.6, 4.0], target: [0.1, 1.15, -0.9], fov: 46 },
  ],
  // trap (dissolve): close on the map: the name, the red circle, the mousetrap snaps
  trap: [
    { u: 0.0, pos: [0.3, 3.4, 0.6], target: [0.3, 1.12, -0.85], fov: 40 },
    { u: 1.0, pos: [0.38, 2.8, 0.2], target: [0.4, 1.1, -0.9], fov: 37 },
  ],
  // rival (cut): the competitor's office, the copied map on the wall
  rival: [
    { u: 0.0, pos: [1.9, 2.0, 6.6], target: [0.2, 1.6, -1.4], fov: 46 },
    { u: 1.0, pos: [1.1, 1.95, 5.6], target: [0.2, 1.6, -1.4], fov: 44 },
  ],
  // rival2 (dissolve): mapmaker confronts the rival (lateral)
  rival2: [
    { u: 0.0, pos: [0.1, 1.9, 7.4], target: [-0.4, 1.5, -0.6], fov: 48 },
    { u: 1.0, pos: [-0.6, 1.9, 7.2], target: [-0.6, 1.5, -0.6], fov: 48 },
  ],
  // cross (fly-through): rush along the dirt road to the real shop called "Agloe"
  cross: [
    { u: 0.0, pos: [0.0, 2.3, 22.0], target: [1.4, 1.8, -3.0], fov: 56 },
    { u: 0.4, pos: [0.4, 2.05, 10.0], target: [2.2, 1.7, -2.8], fov: 50 },
    { u: 1.0, pos: [0.8, 1.95, 6.6], target: [2.6, 1.6, -2.5], fov: 46 },
  ],
  // store (dissolve): the storekeeper on the porch holding the map, under the sign
  store: [
    { u: 0.0, pos: [2.0, 2.0, 4.6], target: [3.7, 1.85, -2.2], fov: 44 },
    { u: 1.0, pos: [2.5, 1.95, 3.7], target: [3.8, 1.85, -2.2], fov: 42 },
  ],
  // finale (dissolve): mapmakers stunned in front of the shop, crane up to the whole crossroads
  finale: [
    { u: 0.0, pos: [0.8, 1.8, 5.8], target: [1.3, 1.6, -0.8], fov: 46 },
    { u: 0.4, pos: [0.7, 2.4, 7.4], target: [1.4, 1.5, -1.2], fov: 47 },
    { u: 1.0, pos: [0.6, 4.6, 11.5], target: [1.6, 1.2, -2.0], fov: 50 },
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
