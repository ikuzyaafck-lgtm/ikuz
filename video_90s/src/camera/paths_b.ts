// Camera paths, agent B ONLY (sets "town" + "bus", set-local coordinates; see s90/town.tsx for the layout).
// Lively: near-holds on the gag beats, pushes, a few fast accents (0,00 push, clock punches, ring push-in).
import type { Key } from "./rig";
import type { Shot } from "../shared/timeline";
export const PATHS: Record<string, Key[]> = {
  // booth (nominal 9 s; u = n/9): card -> push to "0,00" -> hold -> pull back for Wurst + coin -> push in on the call
  booth: [
    { u: 0, pos: [2.8, 2.55, 9.6], target: [3.6, 1.7, 0.8], fov: 48 },
    { u: 0.22, pos: [2.9, 2.5, 9.6], target: [3.6, 1.75, 0.8], fov: 48 },
    { u: 0.29, pos: [3.4, 2.35, 7.4], target: [3.65, 2.0, 0.7], fov: 44 },
    { u: 0.36, pos: [3.4, 2.33, 7.2], target: [3.65, 1.95, 0.7], fov: 44, stop: true },
    { u: 0.42, pos: [2.6, 2.3, 9.8], target: [3.2, 1.35, 1.0], fov: 48 },
    { u: 0.48, pos: [2.65, 2.2, 9.6], target: [3.3, 1.35, 1.0], fov: 48 },
    { u: 0.58, pos: [3.3, 2.4, 8.0], target: [3.75, 1.85, 0.7], fov: 44 },
    { u: 0.8, pos: [3.55, 2.4, 6.9], target: [3.9, 2.0, 0.6], fov: 42, stop: true },
    { u: 1, pos: [3.3, 2.35, 7.9], target: [3.8, 1.85, 0.7], fov: 44 },
  ],
  // bus (nominal 8 s): slow drift along the aisle, accent push at the pocket reflex (n 4.6 -> u .58), hold on the empty hand
  bus: [
    { u: 0, pos: [-6.3, 2.4, 0.15], target: [0.7, 1.45, -1.5], fov: 46 },
    { u: 0.6, pos: [-5.5, 2.3, 0.1], target: [0.7, 1.45, -1.5], fov: 46 },
    { u: 0.74, pos: [-4.5, 2.2, 0.0], target: [0.4, 1.6, -1.45], fov: 44 },
    { u: 0.88, pos: [-4.35, 2.2, -0.02], target: [0.4, 1.62, -1.45], fov: 44, stop: true },
    { u: 1, pos: [-4.2, 2.2, -0.04], target: [0.4, 1.65, -1.45], fov: 43 },
  ],
  // fountain (nominal 10 s): wide, punch to the clock at each jump (17:05, 17:10), back to Bruno
  fountain: [
    { u: 0, pos: [0.8, 2.0, 13.4], target: [0.7, 3.1, 0], fov: 46 },
    { u: 0.48, pos: [1.0, 2.1, 12.0], target: [0.8, 3.0, 0], fov: 46 },
    { u: 0.545, pos: [-0.4, 3.3, 11.8], target: [-1.2, 3.75, -0.5], fov: 42 },
    { u: 0.77, pos: [-0.35, 3.3, 11.4], target: [-1.2, 3.75, -0.5], fov: 42, stop: true },
    { u: 0.83, pos: [1.7, 2.2, 10.8], target: [1.6, 2.6, 1.0], fov: 42 },
    { u: 1, pos: [1.9, 2.15, 9.9], target: [1.8, 2.5, 1.0], fov: 40 },
  ],
  // ring (anchored to the end): starts wide on booth + Bruno + Wurst, accelerating push-in onto the receiver
  ring: [
    { u: 0, pos: [1.2, 2.3, 9.6], target: [2.6, 1.9, 1.6], fov: 46 },
    { u: 0.35, pos: [1.5, 2.3, 8.7], target: [2.8, 1.95, 1.5], fov: 44 },
    { u: 1, pos: [2.0, 2.25, 6.7], target: [2.95, 2.0, 1.7], fov: 40 },
  ],
  // ritual: medium two-shot by the fountain, gentle push
  ritual: [
    { u: 0, pos: [1.55, 2.0, 9.8], target: [1.5, 1.55, 3.4], fov: 40 },
    { u: 0.3, pos: [1.5, 2.0, 9.4], target: [1.5, 1.55, 3.4], fov: 40 },
    { u: 0.4, pos: [1.35, 2.05, 8.4], target: [1.35, 1.6, 3.4], fov: 40 },
    { u: 1, pos: [1.3, 2.05, 8.0], target: [1.3, 1.62, 3.4], fov: 40 },
  ],
};
/** the bus rattles a little */
export const SHAKE = (shot: Shot, _t: number): number => (shot.id === "bus" ? 0.006 : 0);
