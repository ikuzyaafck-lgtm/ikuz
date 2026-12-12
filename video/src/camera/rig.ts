// CAMERA — owned by the "camera" agent.
// cameraAt(shot, t) is a pure function: same input -> same camera. Every shot has a
// continuously moving camera (reference: camera static in ~1% of frames).
import * as THREE from "three";
import { Shot, clamp, easeInOut, lerp } from "../shared/timeline";

export type Cam = { pos: THREE.Vector3; target: THREE.Vector3; fov: number; roll: number };
type Key = { u: number; pos: [number, number, number]; target: [number, number, number]; fov?: number; roll?: number };

// Keyframes in SET-LOCAL coordinates (each set is built around its own origin).
// u = 0..1 normalised time inside the shot.
const PATHS: Record<string, Key[]> = {
  kitchen: [
    { u: 0, pos: [0.9, 1.9, 6.4], target: [0.1, 1.35, 0], fov: 34 },
    { u: 1, pos: [0.2, 1.7, 4.6], target: [0, 1.45, 0], fov: 32 },
  ],
  blitz: [
    { u: 0, pos: [-6, 9, 22], target: [0, 4, -10], fov: 42 },
    { u: 1, pos: [2, 6.5, 10], target: [0, 5, -20], fov: 40 },
  ],
  radar2: [
    { u: 0, pos: [1.6, 1.7, 3.2], target: [-0.4, 1.3, 0], fov: 36 },
    { u: 1, pos: [0.9, 1.55, 2.4], target: [-0.6, 1.4, 0], fov: 34 },
  ],
  airfield: [
    { u: 0, pos: [0, 3.2, 16], target: [0, 1.8, 0], fov: 38 },
    { u: 0.6, pos: [1.2, 2.4, 9.5], target: [0, 1.6, 0], fov: 36 },
    { u: 1, pos: [0.4, 2.0, 7.2], target: [0, 1.5, 0], fov: 34 },
  ],
  press: [
    { u: 0, pos: [-1.4, 1.9, 6.0], target: [0.1, 1.45, 0], fov: 36, roll: -0.03 },
    { u: 1, pos: [0.5, 1.75, 4.2], target: [0.2, 1.6, 0], fov: 33, roll: 0.0 },
  ],
  kitchen2: [
    { u: 0, pos: [-2.2, 2.6, 7.6], target: [0.2, 1.3, 0], fov: 38 },
    { u: 1, pos: [1.2, 2.1, 6.2], target: [0.2, 1.3, 0], fov: 36 },
  ],
  radar: [
    { u: 0, pos: [-0.4, 1.8, 6.0], target: [-0.4, 1.35, 0], fov: 38 },
    { u: 0.55, pos: [-0.2, 1.6, 3.6], target: [-0.3, 1.35, 0], fov: 36 },
    { u: 1, pos: [0.1, 1.5, 2.4], target: [-0.1, 1.35, 0], fov: 33 },
  ],
  finale: [
    { u: 0, pos: [1.6, 2.0, 6.4], target: [0.2, 1.5, 0], fov: 34 },
    { u: 1, pos: [0.3, 1.8, 4.6], target: [0.2, 1.6, 0], fov: 31 },
  ],
};

const v = (a: [number, number, number]) => new THREE.Vector3(...a);

export function cameraAt(shot: Shot, t: number): Cam {
  const keys = PATHS[shot.id] ?? PATHS.kitchen;
  const u = clamp((t - shot.from) / (shot.to - shot.from));
  let i = 0;
  while (i < keys.length - 2 && u > keys[i + 1].u) i++;
  const a = keys[i], b = keys[i + 1];
  const lu = easeInOut((u - a.u) / (b.u - a.u || 1)) * 0.75 + ((u - a.u) / (b.u - a.u || 1)) * 0.25;
  const pos = v(a.pos).lerp(v(b.pos), lu);
  const target = v(a.target).lerp(v(b.target), lu);
  // subtle handheld drift (deterministic), the reference never holds a dead-still frame
  const n = t * 0.9;
  pos.x += Math.sin(n * 1.7) * 0.02; pos.y += Math.sin(n * 2.3 + 1) * 0.015;
  return { pos, target, fov: lerp(a.fov ?? 36, b.fov ?? 36, lu), roll: lerp(a.roll ?? 0, b.roll ?? 0, lu) };
}

export function applyCam(cam: THREE.PerspectiveCamera, c: Cam, origin: THREE.Vector3) {
  cam.position.copy(c.pos).add(origin);
  cam.up.set(Math.sin(c.roll), Math.cos(c.roll), 0);
  cam.lookAt(c.target.clone().add(origin));
  if (cam.fov !== c.fov) { cam.fov = c.fov; cam.updateProjectionMatrix(); }
  cam.updateMatrixWorld();
}
