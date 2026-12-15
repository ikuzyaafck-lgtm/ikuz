import { getInputProps } from "remotion";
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
export type V3 = [number, number, number];
/** u = normalised time inside the shot (0..1). Keys may lie slightly outside 0..1: the camera keeps
 *  moving through the transition overlap (the pipeline renders the outgoing shot after its end). */
export type Key = { /** hard CUT: a new camera set-up starts at this key (no interpolation from the previous key) */ cut?: boolean; u: number; pos: V3; target: V3; fov: number; roll?: number; /** zero velocity here (ease in/out of a hold) */ stop?: boolean };

// Keyframes in SET-LOCAL coordinates. Each agent owns ONE paths file (camera/paths_<set>.ts) keyed by shot id.
import * as P1 from "./paths_home"; import * as P2 from "./paths_home2"; import * as P3 from "./paths_shops";
import * as P4 from "./paths_town"; import * as P5 from "./paths_town2"; import * as P6 from "./paths_yard";
const MODS = [P1, P2, P3, P4, P5, P6] as { PATHS: Record<string, Key[]>; SHAKE?: (s: Shot, t: number) => number }[];
const PATHS: Record<string, Key[]> = Object.assign({}, ...MODS.map((m) => m.PATHS));
const FALLBACK: Key[] = [{ u: 0, pos: [0, 1.6, 7], target: [0, 1.2, 0], fov: 36 }, { u: 1, pos: [0, 1.6, 7], target: [0, 1.2, 0], fov: 36 }];
/** cartoon camera shake (0 = none), per shot */
function shake(shot: Shot, t: number): number { return MODS.reduce((a, m) => a + (m.SHAKE ? m.SHAKE(shot, t) || 0 : 0), 0); }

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
  const CO = (getInputProps() as any).cam; // style tests: fixed camera {pos,target,fov} (+ slow dolly along dpos per second)
  if (CO && shot.id === (CO.shot ?? shot.id)) { const dt = t - shot.from, d = CO.dpos ?? [0, 0, 0];
    return { pos: new THREE.Vector3(CO.pos[0] + d[0] * dt, CO.pos[1] + d[1] * dt, CO.pos[2] + d[2] * dt), target: new THREE.Vector3(...CO.target), fov: CO.fov ?? 45, roll: 0 }; }
  const all = PATHS[shot.id] ?? FALLBACK;
  const u0 = (t - shot.from) / (shot.to - shot.from);
  // hard cuts: keep only the segment (cut key .. next cut key) that contains u
  let a = 0; for (let i = 1; i < all.length; i++) if (all[i].cut && u0 >= all[i].u) a = i;
  let b = all.length; for (let i = a + 1; i < all.length; i++) if (all[i].cut) { b = i; break; }
  const keys = all.slice(a, b);
  const u = clamp(u0, keys[0].u, keys[keys.length - 1].u);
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
