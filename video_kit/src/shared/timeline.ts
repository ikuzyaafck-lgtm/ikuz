// Single source of truth for timing. Owned by the lead (not by any topic agent).
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_S = 45;
export const DURATION = FPS * DURATION_S;

export type SetId = "bruno" | "wurst" | "street";

export type Shot = {
  id: string;
  set: SetId;
  from: number; // seconds
  to: number; // seconds
  /** transition INTO this shot */
  transition: "cut" | "dissolve" | "whip" | "flythrough";
};

// Filled from the voice-over alignment (scripts/align.json); these are the fallback
// estimates used until the real ElevenLabs timing exists.
import vo from "./vo.json";
export type Word = { w: string; s: number; e: number };
export const WORDS: Word[] = (vo as any).words;
import sb from "./shots_bruno.json"; import sw from "./shots_wurst.json"; import ss from "./shots_street.json";
// KIT showreel: 0-20 s Bruno animation library, 20-35 s Wurst, 35-45 s German street kit.
export const SHOTS: Shot[] = [...(sb as any).shots, ...(sw as any).shots, ...(ss as any).shots];

export const sec = (f: number) => f / FPS;
export const shotAt = (t: number) => SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const easeInOut = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** deterministic pseudo random */
export const rand = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
