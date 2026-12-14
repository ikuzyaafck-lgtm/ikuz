// Camera paths for the "bruno" part of the KIT showreel — owned by the bruno agent ONLY.
// Set-local coords (see world/gallery_bruno.tsx): wall A at x=0, wall B at x=40, story stage at x=80.
import type { Key } from "./rig";
import type { Shot } from "../shared/timeline";
export const PATHS: Record<string, Key[]> = {
  // two 3x4 clip walls: near-orthographic long lens, slow push + drift
  bruno_a: [
    { u: 0, pos: [-0.3, 8.1, 38.5], target: [0, 8.0, 0], fov: 30 },
    { u: 1, pos: [0.3, 8.0, 37.0], target: [0, 8.0, 0], fov: 30 },
  ],
  bruno_b: [
    { u: 0, pos: [40.3, 8.1, 38.5], target: [40, 8.0, 0], fov: 30 },
    { u: 1, pos: [39.7, 8.0, 37.0], target: [40, 8.0, 0], fov: 30 },
  ],
  // chained story (play()): medium shot following the fall
  bruno_story: [
    { u: 0, pos: [78.6, 2.3, 13.0], target: [78.8, 1.6, 0], fov: 38 },
    { u: 0.3, pos: [79.8, 2.1, 12.6], target: [80.1, 1.4, 0], fov: 38 },
    { u: 1, pos: [80.4, 2.0, 11.6], target: [80.5, 1.4, 0], fov: 38 },
  ],
};
export const SHAKE = (_shot: Shot, _t: number): number => 0;
