// Camera paths, agent A ONLY (sets "room", "kitchen"; set-local coordinates, u = 0..1 inside the shot).
// Lively but clean: near-holds (stop) + pushes/pans, 4-6 framing changes per 10 s, Bruno + Wurst readable at phone size.
import type { Key } from "./rig";
import type { Shot } from "../shared/timeline";
export const PATHS: Record<string, Key[]> = {
  // 2 s cold open: medium on the bed, quick push-in (shake on the jolt)
  cold: [
    { u: 0, pos: [-0.75, 2.55, 3.4], target: [-0.75, 1.25, -1.6], fov: 44 },
    { u: 0.3, pos: [-0.74, 2.5, 3.0], target: [-0.74, 1.3, -1.6], fov: 44 },
    { u: 1, pos: [-0.7, 2.4, 2.55], target: [-0.7, 1.35, -1.6], fov: 44 },
  ],
  // 4.4 s: close on stunned Bruno → swing left (posters, wardrobe) → swing right (desk, TV, lava lamp) → wide on Bruno + Wurst at the boombox
  hook: [
    { u: 0, pos: [-0.55, 2.1, 4.0], target: [-0.6, 1.9, -0.1], fov: 36 },
    { u: 0.12, pos: [-0.55, 2.08, 3.7], target: [-0.6, 1.95, -0.1], fov: 36, stop: true },
    { u: 0.33, pos: [0.9, 2.15, 3.4], target: [-1.3, 1.85, -1.5], fov: 44, stop: true },
    { u: 0.55, pos: [-1.9, 2.15, 3.4], target: [1.05, 1.5, -1.4], fov: 44, stop: true },
    { u: 0.8, pos: [0.15, 1.95, 4.7], target: [0.15, 1.35, 0.3], fov: 48, stop: true },
    { u: 1, pos: [0.15, 1.8, 4.2], target: [0.15, 1.3, 0.3], fov: 46 },
  ],
  // 5 s: medium (swipe) → push to a readable pager close-up (hold) → pull back to Bruno + Wurst head tilt
  // 7.4 s: medium (pats for the phone, looks, picks up the pager) → push to a readable pager close-up during swipe + message (hold to the end)
  pager: [
    { u: 0, pos: [-0.9, 1.9, 3.1], target: [-0.9, 1.6, -0.1], fov: 38 },
    { u: 0.22, pos: [-0.85, 1.85, 2.75], target: [-0.88, 1.55, -0.1], fov: 38, stop: true },
    { u: 0.36, pos: [-0.85, 1.7, 2.6], target: [-0.85, 1.4, -0.1], fov: 38 },
    { u: 0.48, pos: [-0.64, 1.76, 1.85], target: [-0.64, 1.74, 0.0], fov: 40, stop: true },
    { u: 1, pos: [-0.64, 1.75, 1.72], target: [-0.64, 1.73, 0.0], fov: 40 },
  ],
  // 4.4 s: calendar + Wurst on the Eckbank (VO "Samstag. 1997.") → reveal Bruno raising his empty hand → push on hand/face → shrug
  kitchen: [
    { u: 0, pos: [-0.75, 1.8, 0.4], target: [-0.7, 1.75, -2.4], fov: 34 },
    { u: 0.44, pos: [-0.7, 1.82, 0.15], target: [-0.66, 1.8, -2.4], fov: 34, stop: true },
    { u: 0.58, pos: [-0.1, 1.85, 1.3], target: [-0.1, 1.7, -2.0], fov: 40 },
    { u: 0.82, pos: [0.05, 1.98, 1.3], target: [0.02, 1.88, -1.9], fov: 37, stop: true },
    { u: 1, pos: [-0.05, 1.85, 1.6], target: [-0.1, 1.55, -1.9], fov: 40 },
  ],
};
/** cartoon shake on the cold-open jolt */
export const SHAKE = (shot: Shot, t: number): number => {
  if (shot.id !== "cold") return 0;
  const lt = (t - shot.from) / (shot.to - shot.from) * 2;
  return lt > 0.28 && lt < 0.6 ? 0.03 * (1 - (lt - 0.28) / 0.32) : 0;
};
