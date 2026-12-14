// Camera paths for the "street" part of the KIT showreel — owned by the street agent ONLY.
// Set-local coordinates (the station area sits at STATION_O = [140, 0, 0] inside the street set).
import type { Key } from "./rig";
import type { Shot } from "../shared/timeline";
const SX = 140; // keep in sync with kit/street.tsx STATION_O
export const PATHS: Record<string, Key[]> = {
  // down the old-town street: slow push-in towards Bruno, tram approaching behind him
  street_main: [
    { u: 0, pos: [0.2, 3.9, 14.5], target: [-0.9, 3.1, -10], fov: 40 },
    { u: 1.1, pos: [-0.6, 3.3, 10.5], target: [-1.1, 2.9, -10], fov: 40 },
  ],
  // lateral track along the bakery: Bruno at the shop window, "Bäckerei" sign + Brezel above
  street_bakery: [
    { u: -0.1, pos: [1.8, 2.8, -9.5], target: [-6.4, 3.3, 4.2], fov: 44 },
    { u: 1.1, pos: [1.4, 2.6, -7.0], target: [-6.4, 3.1, 5.0], fov: 44 },
  ],
  // on the platform: red regional train brakes in, departure board says "Verspätung +5 Min"
  street_platform: [
    { u: -0.1, pos: [SX - 17.5, 3.9, 1.5], target: [SX + 6, 3.0, 1.1], fov: 42 },
    { u: 1.1, pos: [SX - 14.8, 3.7, 1.9], target: [SX + 6, 2.9, 1.0], fov: 42 },
  ],
  // (bakery) see street_bakery above
};
export const SHAKE = (_shot: Shot, _t: number): number => 0;
