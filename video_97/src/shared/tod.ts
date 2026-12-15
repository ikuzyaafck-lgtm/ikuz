// TIME OF DAY — lead-owned. One global phase ph = 0 (bright day, like the approved ART frame) … 1 (light evening:
// low warm sun, pink-blue sky, street lamps + windows ON, but NOT dark). Every set's lights/sky read this, so the
// whole film shifts smoothly. Agents: use todAt(t) + light(ph); never hard-code your own day/evening values.
import * as THREE from "three";
import { SHOTS } from "./timeline";
/** target phase reached at the END of each shot (linear inside the shot from the previous shot's value) */
const PH: Record<string, number> = { booth: 0.0, mum: 0.03, map: 0.06, busstop: 0.1, walkman: 0.14, skip: 0.17, window: 0.2, q2: 0.22,
  video: 0.26, bandsalat: 0.28, photo: 0.3, thumb: 0.32, pc: 0.36, modem: 0.4, fountain: 0.55, run: 0.7, evening: 0.92, miss: 0.97, q3: 1, ritual: 1 };
export function todAt(t: number): number {
  let prev = 0;
  for (const s of SHOTS) { const v = PH[s.id] ?? prev; if (t < s.to) { const k = Math.min(1, Math.max(0, (t - s.from) / Math.max(0.01, s.to - s.from))); return prev + (v - prev) * k; } prev = v; }
  return prev;
}
const C = (a: string, b: string, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), k);
const seg = (ph: number, a: number, b: number) => Math.min(1, Math.max(0, (ph - a) / (b - a)));
export type Light = { sunDir: [number, number, number]; sunColor: THREE.Color; sunInt: number; hemiSky: THREE.Color; hemiGround: THREE.Color; hemiInt: number;
  skyTop: THREE.Color; skyMid: THREE.Color; skyHorizon: THREE.Color; lamp: number; window: number; fog: THREE.Color; interiorWindow: THREE.Color };
/** ph 0 = the town ART day values (hemi #bcd0ff/#7a6a58 0.62, sun [13,11,6] 3.6, sky #2a74e0/#7cbcf2/#dcecf6) */
export function light(ph: number): Light {
  const g = seg(ph, 0.3, 0.65), e = seg(ph, 0.65, 1); // g: afternoon→golden, e: golden→light evening
  const sunY = 11 - 5 * g - 3.2 * e;
  return {
    sunDir: [13, sunY, 6 - 2 * e],
    sunColor: C("#ffffff", "#ffd49a", g).lerp(new THREE.Color("#ff9c66"), e),
    sunInt: 3.6 - 0.5 * g - 1.0 * e,
    hemiSky: C("#bcd0ff", "#d8c8e8", g).lerp(new THREE.Color("#a8a0d8"), e),
    hemiGround: C("#7a6a58", "#806650", g).lerp(new THREE.Color("#6a5060"), e),
    hemiInt: 0.62 + 0.04 * g + 0.06 * e,
    skyTop: C("#2a74e0", "#3a6ac8", g).lerp(new THREE.Color("#4a58a8"), e),
    skyMid: C("#7cbcf2", "#f0c890", g).lerp(new THREE.Color("#ec9c94"), e),
    skyHorizon: C("#dcecf6", "#ffe2b0", g).lerp(new THREE.Color("#ffc890"), e),
    lamp: seg(ph, 0.75, 0.95), window: 0.15 * g + 0.75 * e,
    fog: C("#e6dccc", "#f0d8b8", g).lerp(new THREE.Color("#d8b8b8"), e),
    interiorWindow: C("#fff6e8", "#ffd8a0", g).lerp(new THREE.Color("#ffb890"), e),
  };
}
