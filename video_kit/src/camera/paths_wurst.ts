// Camera paths for the "wurst" part of the KIT showreel — owned by the wurst agent ONLY.
// Set-local coordinates (see characters/wurst/gallery.tsx): stage at the origin, clip wall at x = 30.
import type { Key } from "./rig";
import type { Shot } from "../shared/timeline";
const WX = 30, ROW_H = 1.45, ROWS = 11;
/** camera y that centres wall row r (row 0 = top) */
const rowY = (r: number) => (ROWS - 1 - r) * ROW_H + 0.75;
export const PATHS: Record<string, Key[]> = {
  // Wurst runs in, barks twice; low camera (her eye level-ish) slowly pushing in
  wurst_intro: [
    { u: 0, pos: [-0.1, 1.0, 6.9], target: [-0.05, 1.25, 0], fov: 36 },
    { u: 1, pos: [0.05, 1.05, 6.4], target: [0.05, 1.22, 0], fov: 36 },
  ],
  // the clip wall: scroll from the top rows to the bottom rows at an even speed
  wurst_wall: [
    { u: -0.05, pos: [WX, rowY(1.15), 9.7], target: [WX, rowY(1.15), 0], fov: 36 },
    { u: 0, pos: [WX, rowY(1.2), 9.7], target: [WX, rowY(1.2), 0], fov: 36 },
    { u: 0.5, pos: [WX, rowY(5.1), 9.5], target: [WX, rowY(5.1), 0], fov: 36 },
    { u: 1, pos: [WX, rowY(9.0), 9.7], target: [WX, rowY(9.0), 0], fov: 36 },
    { u: 1.05, pos: [WX, rowY(9.05), 9.7], target: [WX, rowY(9.05), 0], fov: 36 },
  ],
  // end ritual: two-shot, push in while Bruno bends down to listen, ease back out for his line
  wurst_ritual: [
    { u: 0, pos: [-0.05, 1.15, 6.9], target: [-0.05, 1.25, 0], fov: 36 },
    { u: 0.25, pos: [-0.05, 0.95, 6.4], target: [-0.05, 1.1, 0], fov: 36 },
    { u: 0.62, pos: [-0.05, 0.95, 6.2], target: [-0.05, 1.08, 0], fov: 36, stop: true },
    { u: 1, pos: [-0.1, 1.15, 6.7], target: [-0.1, 1.28, 0], fov: 36 },
  ],
};
export const SHAKE = (_shot: Shot, _t: number): number => 0;
