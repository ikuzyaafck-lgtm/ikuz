// Camera paths — agent "yard" ONLY. Set-local coords, u = 0..1 inside the shot; {cut:true} on a key = hard cut to a new set-up.
// Yard layout: pitch x -9.5..9.5 / z -14.5..-1.5 (goal Bruno defends at x = 8.9), low wall z ≈ 2.2 (Bruno sits at x 0.15),
// left block facade x = -21 (mum's balcony ≈ (-20.2, 4.6, -4.65)), sunset to +x (garages + far city).
import type { Key } from "./rig";
import type { Shot } from "../shared/timeline";
export const PATHS: Record<string, Key[]> = {
  evening: [
    // A: high wide over the yard — sunset sky, blocks, kids on the pitch, Bruno in goal (slow crane down)
    { u: -0.02, pos: [-9.5, 6.2, 11.5], target: [2, 2.8, -10], fov: 44 },
    { u: 0.22, pos: [-7.8, 4.4, 9.0], target: [2.5, 2.4, -10], fov: 42 },
    // B: behind the shooter, looking at the goal + the sunset: Bruno checks his pocket, the ball flies in
    { cut: true, u: 0.22, pos: [-0.8, 1.45, -11.6], target: [7.6, 1.45, -7.6], fov: 34 },
    { u: 0.42, pos: [0.2, 1.4, -11.8], target: [7.6, 1.4, -7.5], fov: 31 },
    // C: low along the row of lamps: they switch on one by one against the pink sky
    { cut: true, u: 0.42, pos: [-14.2, 0.7, 2.6], target: [0, 4.2, -0.6], fov: 46 },
    { u: 0.62, pos: [-13.6, 0.95, 2.2], target: [0, 4.9, -1.2], fov: 44 },
    // D: low angle up to mum on the balcony (grandpa at the open window below)
    { cut: true, u: 0.62, pos: [-10.6, 2.6, 2.4], target: [-19.6, 6.0, -4.4], fov: 40 },
    { u: 0.8, pos: [-11.4, 2.7, 1.7], target: [-19.6, 6.3, -4.5], fov: 37 },
    // E: Bruno + Wurst at the pitch gate, mum's balcony behind them: the whole yard hears what's for dinner
    { cut: true, u: 0.8, pos: [-6.6, 1.8, 5.0], target: [-13.6, 2.9, -3.6], fov: 38 },
    { u: 1.02, pos: [-7.3, 1.75, 4.3], target: [-13.8, 3.0, -3.7], fov: 36 },
  ],
  miss: [ // one slow push-in on Bruno on the wall, Wurst's head on his knee, lamps + empty pitch behind
    { u: -0.02, pos: [0.9, 1.6, 10.0], target: [-0.2, 1.5, 2.6], fov: 30 },
    { u: 1.02, pos: [0.4, 1.35, 6.4], target: [-0.3, 1.5, 2.6], fov: 29 },
  ],
  q3: [
    { u: -0.02, pos: [0.1, 1.35, 8.4], target: [-0.3, 1.45, 2.6], fov: 30 },
    { u: 0.55, pos: [-0.1, 1.35, 7.9], target: [-0.3, 1.45, 2.6], fov: 30 },
    { cut: true, u: 0.55, pos: [2.8, 0.95, 6.9], target: [-0.35, 1.5, 2.6], fov: 29 },
    { u: 1.02, pos: [2.5, 1.0, 6.5], target: [-0.35, 1.5, 2.6], fov: 29 },
  ],
  ritual: [
    { u: -0.02, pos: [0.9, 1.45, 10.0], target: [0.35, 1.25, 3.2], fov: 32 },
    { u: 0.33, pos: [0.8, 1.4, 9.3], target: [0.35, 1.25, 3.2], fov: 32 },
    { cut: true, u: 0.33, pos: [-1.9, 1.15, 7.6], target: [0.3, 1.35, 3.2], fov: 30 },
    { u: 0.7, pos: [-1.5, 1.2, 7.0], target: [0.3, 1.4, 3.2], fov: 30 },
    { cut: true, u: 0.7, pos: [3.2, 2.1, 10.8], target: [0.2, 1.7, 2.6], fov: 36 },
    { u: 1.02, pos: [3.6, 2.5, 12.2], target: [0.2, 1.9, 2.4], fov: 37 },
  ],
};
export const SHAKE = (_shot: Shot, _t: number): number => 0;
