// Camera paths — agent "town2" ONLY. Set-local coords, u = 0..1 inside the shot; {cut:true} on a key = hard cut to a new set-up.
// Cut points are computed from the voice beats (src/s97/town2_beats.ts), so they stay in sync with the choreography
// when the shots are retimed. Layouts: bus (Bruno on the side bench at x≈0.1, z≈−1.44, window wall z=−2.1),
// square (s90 MarketSquare: fountain at 0, booth (3.9,0,0.8), clock (−2.4,·,−3.2)), station (fountain2 at 0, station front z=−16,
// Bahnhofstraße toward +z, corner z=30, sign post at z≈48).
import type { Key, V3 } from "./rig";
import type { Shot } from "../shared/timeline";
import { frac, SHOT, runPhases } from "../s97/town2_beats";

const k = (u: number, pos: V3, target: V3, fov: number, o: Partial<Key> = {}): Key => ({ u, pos, target, fov, ...o });
const c = (u: number, pos: V3, target: V3, fov: number, o: Partial<Key> = {}): Key => ({ u, pos, target, fov, cut: true, ...o });
/** clamp a cut fraction between neighbours so set-ups never collapse */
const after = (u: number, prev: number, min = 0.04) => Math.max(u, prev + min);

function walkman(): Key[] {
  const a = frac("walkman", "Eine", 0.6), b = after(frac("walkman", "saßt", -0.3), a), m = after(frac("walkman", "Moderator", -0.35), b);
  return [
    // wide along the aisle from the front: Bruno + Wurst on the side bench, the town sliding past
    k(0, [-5.2, 2.25, 0.45], [0.5, 1.35, -1.5], 44), k(a, [-4.4, 2.2, 0.3], [0.5, 1.4, -1.5], 44),
    // insert: the Walkman in his hands (reels turn), tilt up to the blissful face with the orange headphones
    c(a, [0.32, 1.22, -0.42], [0.1, 1.02, -1.42], 40), k(a + (b - a) * 0.45, [0.3, 1.28, -0.38], [0.1, 1.08, -1.42], 40, { stop: true }), k(b, [0.25, 1.75, -0.05], [0.1, 1.72, -1.44], 44),
    // medium front: the memory bubble (radio, finger on REC) — slow push
    c(b, [-0.45, 1.95, 1.75], [-0.3, 1.95, -1.5], 50), k(m, [-0.38, 1.92, 1.2], [-0.3, 1.95, -1.5], 49),
    // the DJ talks over the song: low angle from Wurst's side
    c(m, [2.55, 1.05, 0.75], [0.45, 1.65, -1.5], 46), k(1.05, [2.35, 1.1, 0.55], [0.45, 1.68, -1.5], 45),
  ];
}
function skip(): Key[] {
  const v = frac("skip", "Vorspulen"), bt = after(frac("skip", "Batterien", -0.1), v), bd = after(frac("skip", "Band", -0.3), bt), du = after(frac("skip", "Du", -0.1), bd);
  return [
    // medium close: he swipes on the Walkman like on a phone
    k(0, [0.45, 1.6, 0.75], [0.1, 1.55, -1.44], 42), k(v, [0.4, 1.58, 0.55], [0.1, 1.55, -1.44], 42),
    // insert: thumb on ▶▶, SSSRRR!
    c(v, [0.32, 1.18, -0.5], [0.12, 1.1, -1.42], 38), k(bt, [0.28, 1.16, -0.62], [0.12, 1.1, -1.42], 37),
    // front two-shot: batteries die, notes droop, Wurst's ears sag
    c(bt, [0.55, 1.75, 1.65], [0.5, 1.55, -1.5], 46), k(bd, [0.5, 1.72, 1.3], [0.5, 1.55, -1.5], 45),
    // extreme close: tape spaghetti + pencil crank (the move)
    c(bd, [0.1, 1.12, -0.5], [0.06, 0.98, -1.42], 40), k(du, [0.08, 1.08, -0.68], [0.06, 0.98, -1.42], 39),
    // proud, low angle
    c(du, [-1.25, 1.2, 0.95], [0.3, 1.7, -1.5], 44), k(1.05, [-1.05, 1.22, 0.75], [0.3, 1.72, -1.5], 43),
  ];
}
function windowShot(): Key[] {
  const w = frac("window", "Was"), d = after(frac("window", "Das"), w), l = after(frac("window", "leer.", -0.45), d, 0.03);
  return [
    // dreamy 3/4: warm light through the window, sparkles; slow push
    k(0, [-1.7, 1.75, 0.95], [0.1, 1.85, -1.5], 40), k(w, [-1.25, 1.78, 0.5], [0.1, 1.85, -1.5], 38),
    // POV out of the window: the old town sliding past (framed by the window posts)
    c(w, [-1.3, 1.95, -0.35], [-1.35, 1.75, -12], 50), k(d, [-1.15, 1.93, -0.45], [-0.95, 1.75, -12], 50),
    // "Das musst du fotografieren!" → pocket reflex
    c(d, [0.35, 1.75, 0.65], [0.15, 1.7, -1.44], 44), k(l, [0.32, 1.75, 0.45], [0.15, 1.72, -1.44], 43),
    // facepalm two-shot (Wurst copies it)
    c(l, [0.65, 1.6, 1.35], [0.55, 1.45, -1.5], 42), k(1.05, [0.62, 1.6, 1.2], [0.55, 1.45, -1.5], 41),
  ];
}
function q2(): Key[] {
  const m = frac("q2", "Mal", -0.2);
  return [
    k(0, [0.55, 1.62, 1.6], [0.55, 1.45, -1.5], 44), k(m, [0.55, 1.6, 1.28], [0.55, 1.45, -1.5], 43),
    c(m, [-0.3, 1.35, 1.05], [0.45, 1.5, -1.5], 40), k(1.05, [-0.2, 1.36, 0.85], [0.45, 1.52, -1.5], 39),
  ];
}
function fountain(): Key[] {
  const f = frac("fountain", "Fünf", -0.1), z = after(frac("fountain", "Zehn.", -0.1), f), e = after(frac("fountain", "Es", -0.1), z), b = after(frac("fountain", "Bahnhof!", -0.15), e);
  const S = SHOT("fountain"), L = S.to - S.from, s = (sec: number) => Math.min(f - 0.01, sec / L);
  return [
    // 17:00 on the Normaluhr, crane down and back to the (empty) square: Bruno waits at the fountain
    k(0, [-1.9, 5.6, 1.6], [-2.4, 6.35, -3.2], 30), k(s(0.55), [-1.85, 5.55, 1.7], [-2.35, 6.3, -3.2], 30, { stop: true }),
    k(f, [5.5, 4.6, 15.5], [0.8, 1.2, 1.5], 40),
    // 17:05 punch on the clock
    c(f, [-1.6, 5.9, 0.3], [-2.4, 6.42, -3.2], 26), k(z, [-1.7, 5.95, 0.6], [-2.4, 6.42, -3.2], 26),
    // 17:10: bored on the rim, the booth right next to him — it rings, he goes for it
    c(z, [0.6, 1.75, 8.6], [2.4, 1.45, 1.8], 44), k(e, [1.2, 1.8, 7.9], [2.8, 1.6, 1.6], 42),
    // in the booth: Jens's bubble
    c(e, [2.55, 2.15, 6.9], [3.45, 2.15, 0.9], 42), k(b, [2.75, 2.15, 6.3], [3.55, 2.15, 0.9], 41),
    // "… am BAHNHOF!" — fast push onto his face
    c(b, [3.9, 2.2, 4.4], [4.15, 2.05, 0.85], 38), k(Math.min(1, b + 0.05), [3.95, 2.2, 3.5], [4.15, 2.05, 0.85], 36), k(1.05, [3.98, 2.2, 3.3], [4.15, 2.05, 0.85], 36),
  ];
}
function run(): Key[] {
  const R = runPhases(), S = SHOT("run"), L = S.to - S.from, u = (t: number) => Math.min(0.995, Math.max(0.005, t / L));
  const st = u(R.bSt), a = after(u(R.tS), st), cc = after(u(R.tC), a), d = after(u(R.tD), cc), e = after(u(R.tE), d);
  return [
    // sign post: "Bahnhofsbrunnen 1,2 km" — two fountains, zero chance to know
    k(0, [-1.0, 1.95, 55.5], [-4.1, 1.9, 47.6], 42), k(st, [-1.3, 1.95, 54.5], [-4.0, 1.95, 47.8], 41),
    // the phantom phone in the empty hand: "Standort teilen?" … Nee.
    c(st, [-2.5, 2.15, 51.8], [-3.45, 2.1, 48.6], 40), k(a, [-2.55, 2.1, 51.3], [-3.45, 2.05, 48.6], 40),
    // Bahnhofstraße: side tracking run
    c(a, [5.6, 1.3, 47.5], [-1.0, 1.15, 45.6], 46), k(cc, [5.6, 1.3, 40.2], [-1.0, 1.15, 38.4], 46),
    // the corner: a bike shoots past (low)
    c(cc, [-2.9, 1.05, 24.6], [0.3, 1.35, 31.5], 46), k(d, [-2.6, 1.05, 25.2], [0.3, 1.35, 31.5], 45),
    // skid into the station square (very low, dust)
    c(d, [4.6, 0.6, 9.2], [-0.8, 0.95, 11.6], 46), k(e, [4.6, 0.6, 8.6], [-0.8, 0.95, 10.2], 46),
    // arrival at the Bahnhofsbrunnen: Jens waves, laughter; station + sign behind
    c(e, [0.35, 1.95, 10.8], [0.1, 1.7, 2.0], 42), k(1.05, [0.3, 1.85, 8.7], [0.1, 1.65, 2.0], 40),
  ];
}
export const PATHS: Record<string, Key[]> = { walkman: walkman(), skip: skip(), window: windowShot(), q2: q2(), fountain: fountain(), run: run() };
/** the bus rattles a little */
export const SHAKE = (shot: Shot, _t: number): number => (shot.set === "bus" ? 0.004 : 0);
