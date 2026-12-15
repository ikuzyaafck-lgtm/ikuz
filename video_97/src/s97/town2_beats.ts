// 1997 long — agent "town2" ONLY: voice beats for the town2 shots (shared by src/s97/town2.tsx and src/camera/paths_town2.ts,
// so choreography AND camera cuts follow the voice when vo.json / shots.json are retimed).
import { SHOTS, WORDS } from "../shared/timeline";
/** VO text per shot (copy of scripts/lines_de.json, tags removed at runtime) — only used for the fallback beat estimate */
const TEXT: Record<string, string> = {
  walkman: "Im Bus: der Walkman. Eine Kassette, die du selbst aus dem Radio aufgenommen hast. Du saßt vor dem Radio, den Finger auf der Aufnahmetaste, und hast auf dein Lied gewartet. [sighs] Und der Moderator hat wieder reingequatscht.",
  skip: "Nächster Song? Kein Überspringen. Vorspulen … und raten. Die Batterien werden schwach, das Lied leiert. Und wenn das Band hängt, rettet dich ein Bleistift. [softly] Du kennst diese Bewegung.",
  window: "[softly] Und für einen Moment … bist du wieder Kind. [excited] Was für ein Blick aus dem Fenster! Das musst du fotografieren! Hand in die Tasche … [sighs] leer.",
  q2: "[curious] Welches Lied hast du damals aus dem Radio aufgenommen? Schreib's in die Kommentare. Mal sehen, wer das beste Mixtape hatte!",
  fountain: "Siebzehn Uhr. Der Brunnen. Niemand. [whispers] Fünf Minuten. Zehn. Und dann klingelt die Telefonzelle neben dir. [excited] Es ist Jens: „Wo bist du?! Ich steh am Brunnen … am Bahnhof!“",
  run: "Zwei Brunnen in der Stadt. Null Möglichkeiten, das rauszufinden. Standort teilen? [laughs] Nee. Also rennst du mit Wurst quer durch die Stadt. Und weißt du was? Es hat sogar Spaß gemacht.",
};
const norm = (w: string) => w.toLowerCase().replace(/[^a-zäöüß0-9]/g, "");
export const SHOT = (id: string) => SHOTS.find((s) => s.id === id)!;
const beatCache = new Map<string, number>();
/** seconds from the shot start at which `word` (k-th occurrence) is spoken */
export function beat(id: string, word: string, k = 0): number {
  const key = `${id}|${word}|${k}`; const c = beatCache.get(key); if (c !== undefined) return c;
  const s = SHOT(id), L = s.to - s.from, nw = norm(word);
  const hits = WORDS.filter((w) => w.s >= s.from - 0.05 && w.s < s.to && norm(w.w) === nw);
  let v: number;
  if (hits[k]) v = hits[k].s - s.from;
  else {
    const txt = TEXT[id].replace(/\[[^\]]*\]/g, "").replace(/\s+/g, " ").trim();
    const toks = txt.split(" "); let pos = 0, n = 0, at = -1;
    for (const tk of toks) { if (norm(tk) === nw) { if (n === k) { at = pos; break; } n++; } pos += tk.length + 1; }
    const speech = L - 0.15 - (id.startsWith("q") ? 2.0 : 0);
    v = at < 0 ? L * 0.5 : speech * at / txt.length;
  }
  beatCache.set(key, v); return v;
}
/** beat as a fraction of the shot (u), with an offset in seconds */
export const frac = (id: string, word: string, off = 0, k = 0) => { const s = SHOT(id); return Math.min(0.995, Math.max(0.005, (beat(id, word, k) + off) / (s.to - s.from))); };
/** run: phase times (s from shot start): sign post → street → corner → slide → arrival */
export function runPhases() {
  const bNull = beat("run", "Null"), bSt = beat("run", "Standort") - 0.15, bNee = beat("run", "Nee.") - 0.1, bAlso = beat("run", "Also") - 0.2, bUnd = beat("run", "Und") - 0.2, bSpass = beat("run", "Spaß") - 0.3;
  const tS = bAlso, tC = tS + (bUnd - bAlso) * 0.42, tD = tS + (bUnd - bAlso) * 0.8, tE = bUnd + 0.15;
  return { bNull, bSt, bNee, bAlso, bUnd, bSpass, tS, tC, tD, tE };
}
