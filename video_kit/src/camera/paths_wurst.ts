// Camera paths for the "wurst" part of the KIT showreel — owned by the wurst agent ONLY.
import type { Key } from "./rig";
import type { Shot } from "../shared/timeline";
export const PATHS: Record<string, Key[]> = {
  wurst_all: [
    { u: 0, pos: [0, 1.6, 7], target: [0, 1.2, 0], fov: 36 },
    { u: 1, pos: [0, 1.6, 7], target: [0, 1.2, 0], fov: 36 },
  ],
};
export const SHAKE = (_shot: Shot, _t: number): number => 0;
