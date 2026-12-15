// Camera paths — agent "home2" ONLY. Set-local coords, u = 0..1 inside the shot; {cut:true} on a key = hard cut to a new set-up.
import type { Key } from "./rig";
import type { Shot } from "../shared/timeline";
export const PATHS: Record<string, Key[]> = {};
export const SHAKE = (_shot: Shot, _t: number): number => 0;
