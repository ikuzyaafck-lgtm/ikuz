// SHOPS timing helpers (agent "shops"): choreography is written in NOMINAL seconds per shot (the provisional
// shots.json lengths) and scaled to the live shot length at runtime. Key beats can be pinned to a VO word:
// if vo.json has that word inside the shot, its start time (as a shot fraction) wins over the fallback.
import { SHOTS, WORDS, Shot, clamp } from "../shared/timeline";

export const NOMINAL: Record<string, number> = { kiosk: 13.786, tamagotchi: 14.66, pay: 12.376, video: 14.728, bandsalat: 6.263, photo: 10.024, thumb: 9.488 };
export const MY = Object.keys(NOMINAL);
export const shotById = (id: string): Shot | undefined => SHOTS.find((s) => s.id === id);
const norm = (w: string) => w.toLowerCase().replace(/[^a-zäöüß0-9]/g, "");
/** fraction (0..1) of the shot where `word` (n-th occurrence inside the shot) starts; fallback = nominal seconds */
export function beatU(id: string, word: string | null, fallbackLt: number, n = 0): number {
  const s = shotById(id), nom = NOMINAL[id] ?? 10;
  if (s && word) {
    const hits = WORDS.filter((w) => w.s >= s.from && w.s < s.to && norm(w.w).startsWith(norm(word)));
    if (hits[n]) return clamp((hits[n].s - s.from) / (s.to - s.from), 0, 1);
  }
  return clamp(fallbackLt / nom, 0, 1);
}
/** same beat in nominal seconds (for the choreography) */
export const beat = (id: string, word: string | null, fallbackLt: number, n = 0) => beatU(id, word, fallbackLt, n) * (NOMINAL[id] ?? 10);
/** active shop shot for a set at time t (or the nearest one), with nominal local time lt and fraction u */
export function local(set: string, t: number): { id: string; lt: number; u: number } | null {
  const list = SHOTS.filter((s) => s.set === set && MY.includes(s.id));
  if (!list.length) return null;
  const s: Shot = list.find((x) => t >= x.from && t < x.to) ?? list.reduce((a, b) => (Math.abs(t - (a.from + a.to) / 2) < Math.abs(t - (b.from + b.to) / 2) ? a : b));
  const u = clamp((t - s.from) / (s.to - s.from), -0.2, 1.2);
  return { id: s.id, lt: u * NOMINAL[s.id], u };
}
