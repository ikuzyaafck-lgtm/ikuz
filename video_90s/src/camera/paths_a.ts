// Camera paths, agent A ONLY.
import type { Key } from "./rig";
import type { Shot } from "../shared/timeline";
export const PATHS: Record<string, Key[]> = {
  cold: [{ u: 0, pos: [0, 1.6, 7], target: [0, 1.2, 0], fov: 36 }, { u: 1, pos: [0, 1.6, 7], target: [0, 1.2, 0], fov: 36 }],
  hook: [{ u: 0, pos: [0, 1.6, 7], target: [0, 1.2, 0], fov: 36 }, { u: 1, pos: [0, 1.6, 7], target: [0, 1.2, 0], fov: 36 }],
  pager: [{ u: 0, pos: [0, 1.6, 7], target: [0, 1.2, 0], fov: 36 }, { u: 1, pos: [0, 1.6, 7], target: [0, 1.2, 0], fov: 36 }],
  kitchen: [{ u: 0, pos: [0, 1.6, 7], target: [0, 1.2, 0], fov: 36 }, { u: 1, pos: [0, 1.6, 7], target: [0, 1.2, 0], fov: 36 }],
};
export const SHAKE = (_shot: Shot, _t: number): number => 0;
