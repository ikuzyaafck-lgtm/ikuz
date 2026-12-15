// home2 timing helpers: shot lookup + VO word sync (agent "home2" ONLY).
// Choreography is written in NOMINAL seconds (the provisional shot lengths). Key beats can be re-synced to the
// voice: beat(id, word, fallback) returns the nominal second of `word` inside shot `id` once vo.json has real
// word times for this shot (otherwise the fallback), so later retimes keep sync automatically.
import { SHOTS, WORDS, Shot, clamp } from "../shared/timeline";

export const NOMINAL: Record<string, number> = { teletext: 8.28, dogshow: 9.82, tvguide: 12.71, pager: 10.56, pc: 11.77, modem: 15.6 };
export const MY = Object.keys(NOMINAL);
export const shotById = (id: string): Shot | undefined => SHOTS.find((s) => s.id === id);

const norm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß0-9]/g, "");
/** nominal second of the first `word` (or word prefix) spoken inside shot `id`; fallback if the VO has none */
export function beat(id: string, word: string, fallback: number, nth = 0): number {
  const s = shotById(id); if (!s) return fallback;
  const n = norm(word); let k = 0;
  for (const w of WORDS) {
    if (w.s < s.from - 0.05 || w.s >= s.to) continue;
    if (norm(w.w).startsWith(n)) { if (k++ === nth) return ((w.s - s.from) / (s.to - s.from)) * NOMINAL[id]; }
  }
  return fallback;
}
/** same as beat() but as the shot fraction u (0..1) — for camera keys */
export const ubeat = (id: string, word: string, fallback: number, nth = 0) => beat(id, word, fallback, nth) / NOMINAL[id];

/** active shot of `set` at time t (or the nearest one of mine) + local nominal seconds */
export function local(set: string, t: number): { id: string; lt: number; u: number } | null {
  const list = SHOTS.filter((s) => s.set === set && MY.includes(s.id));
  if (!list.length) return null;
  const s: Shot = list.find((x) => t >= x.from && t < x.to) ?? list.reduce((a, b) => (Math.abs(t - (a.from + a.to) / 2) < Math.abs(t - (b.from + b.to) / 2) ? a : b));
  const u = clamp((t - s.from) / (s.to - s.from), -0.2, 1.2);
  return { id: s.id, lt: u * NOMINAL[s.id], u };
}
