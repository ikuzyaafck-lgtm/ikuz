// Agent "town" — retime-safe shot clock. Choreography + camera keys are written in NOMINAL seconds per shot;
// a piecewise-linear warp maps the real shot fraction u (0..1) onto those seconds. Anchor words (from vo.json,
// once the final voice is laid out) pin key beats: anchor [word, nominalSec] → the beat lands on that word.
// Without word times the warp is linear (lt = u * NOMINAL).
import { SHOTS, WORDS, Shot, clamp } from "../shared/timeline";

export const NOMINAL: Record<string, number> = { bakery: 12.4, teuro: 6.2, booth: 12.2, mum: 16.9, map: 13.85, busstop: 9.6 };
/** [word (lower-case, no punctuation; prefix match), nominal second the beat should land on] */
const ANCHORS: Record<string, [string, number][]> = {
  bakery: [["brötchen", 1.0], ["kugel", 3.3], ["liebsten", 5.6], ["moment", 9.0], ["gehälter", 9.9]],
  teuro: [["euro", 1.4], ["deutschland", 2.9], ["teuro", 5.0]],
  booth: [["telefonzelle", 3.6], ["leer", 5.4], ["kleingeld", 6.7], ["rollt", 7.6], ["bringt", 9.6]],
  mum: [["hallo", 1.3], ["nicht", 3.4], ["einen", 6.3], ["jens", 10.2], ["weg", 11.0], ["bis", 12.8], ["keiner", 15.0]],
  map: [["navi", 1.6], ["stadtplan", 3.0], ["riesig", 3.9], ["versuchst", 5.0], ["papier", 7.5], ["wieder", 11.1]],
  busstop: [["fahrplan", 1.4], ["bus", 2.6], ["keine", 4.4], ["kommt", 5.9], ["gerade", 8.2]],
};
const norm = (w: string) => w.toLowerCase().replace(/[^a-zäöüß]/g, "");

type Warp = { u: number[]; n: number[] };
const cache = new Map<string, Warp>();
function warpOf(s: Shot): Warp {
  let w = cache.get(s.id);
  if (w) return w;
  const N = NOMINAL[s.id] ?? Math.max(0.5, s.to - s.from), D = Math.max(0.01, s.to - s.from);
  const u = [0], n = [0];
  const words = WORDS.filter((x) => x.s >= s.from - 0.05 && x.s < s.to);
  let wi = 0;
  for (const [aw, an] of ANCHORS[s.id] ?? []) {
    let j = wi; while (j < words.length && !norm(words[j].w).startsWith(aw)) j++;
    if (j >= words.length) continue;
    const uu = (words[j].s - s.from) / D;
    if (uu > u[u.length - 1] + 0.02 && an > n[n.length - 1] + 0.1 && uu < 0.98 && an < N - 0.1) { u.push(uu); n.push(an); wi = j + 1; }
  }
  u.push(1); n.push(N);
  w = { u, n }; cache.set(s.id, w); return w;
}
const pl = (x: number, xs: number[], ys: number[]) => {
  if (x <= xs[0]) return ys[0] + (x - xs[0]) * (ys[1] - ys[0]) / (xs[1] - xs[0]);
  for (let i = 0; i < xs.length - 1; i++) if (x <= xs[i + 1]) return ys[i] + (x - xs[i]) * (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
  const k = xs.length - 1; return ys[k] + (x - xs[k]) * (ys[k] - ys[k - 1]) / (xs[k] - xs[k - 1]);
};
export const shotById = (id: string) => SHOTS.find((s) => s.id === id)!;
/** nominal local seconds of shot s at time t (extrapolates a little outside the shot for transitions) */
export function nominal(s: Shot, t: number): number { const w = warpOf(s); return pl(clamp((t - s.from) / Math.max(0.01, s.to - s.from), -0.3, 1.3), w.u, w.n); }
/** shot fraction u at which nominal second n happens (for camera keys) */
export function uAt(id: string, n: number): number { const s = shotById(id); if (!s) return n / (NOMINAL[id] ?? 1); const w = warpOf(s); return pl(n, w.n, w.u); }
/** the set's active shot at t (nearest in time during transitions) */
export function activeShot(set: string, t: number): Shot {
  const l = SHOTS.filter((s) => s.set === set);
  const inS = l.find((s) => t >= s.from && t < s.to); if (inS) return inS;
  return l.reduce((a, s) => (Math.min(Math.abs(t - s.from), Math.abs(t - s.to)) < Math.min(Math.abs(t - a.from), Math.abs(t - a.to)) ? s : a), l[0]);
}
