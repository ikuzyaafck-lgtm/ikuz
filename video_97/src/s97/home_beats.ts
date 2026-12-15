// 1997 long — agent "home": VO beat lookup shared by the scene (home.tsx) and the camera (camera/paths_home.ts).
// beat(shot, word, n) = u (0..1) of the n-th word starting with `word` in the shot: the real word time from WORDS
// (vo.json) once vo.json belongs to this script (first + last word of the line match), else a character-count estimate.
import { SHOTS, WORDS } from "../shared/timeline";
const shotById = (id: string) => SHOTS.find((s) => s.id === id)!;
// ------------------------------------------------------------------ VO beats
export const TEXT: Record<string, string> = {
  intro: "Was wäre, wenn du heute Morgen aufwachst … und es ist neunzehnhundertsiebenundneunzig? Nicht im Traum. Wirklich. Alles, was du heute weißt, ist in deinem Kopf. Aber in deiner Hand … piept ein Pager.",
  intro2: "Wer damals dabei war, kennt diesen Tag. Alle anderen: gut festhalten. Ein Tag. Kein Internet. Kein Navi. Kein WhatsApp. Nur du, deine Dackeldame Wurst … und neunzehnhundertsiebenundneunzig.",
  alarm: "Der Wecker ist ein Radio! Und der Moderator quatscht natürlich genau über den besten Teil vom Song. Du rufst: „Alexa, aus!“ … Keine Alexa. Nur ein Knopf. Und den findest du nicht.",
  vcr: "Wie spät ist es? Du schaust auf den Videorekorder … und da blinkt: null null, null null. Wie immer. Diese Uhr konnte niemand einstellen. Wirklich niemand. Sogar Wurst merkt: Hier stimmt was nicht.",
  note: "In der Küche, am Kühlschrank, ein Zettel: „Bin einkaufen. Ruf Oma an!“ Keine Nachricht. Ein Zettel. Aus Papier. Du tippst zweimal drauf … Kein Herzchen.",
  phone: "Das Telefon hängt im Flur. Mit Kabel. Und die ganze Familie hört jedes Wort. Omas Nummer? Kennst du auswendig. Die von deinem besten Kumpel auch. Und die von der Pizzeria. Heute kennst du nicht mal deine eigene.",
  q1: "Sag mal ehrlich: Welche Nummer aus deiner Kindheit kannst du heute noch auswendig? Nicht die Nummer schreiben, nur, wem sie gehört. Ab in die Kommentare!",
};
const norm = (w: string) => w.toLowerCase().replace(/neunzehnhundertsiebenundneunzig/g, "1997").replace(/[^a-zäöüß0-9]/g, "");
const beatCache = new Map<string, number>();
/** u (0..1) of the n-th word starting with `word` inside shot `id`: real VO times when vo.json matches this script, else an estimate */
export function beat(id: string, word: string, n = 0): number {
  const key = `${id}|${word}|${n}`; const hit = beatCache.get(key); if (hit !== undefined) return hit;
  const s = shotById(id), txt = TEXT[id], wn = norm(word);
  const tw = txt.split(/\s+/).map(norm).filter(Boolean);
  const ws = WORDS.filter((w) => w.s >= s.from - 0.05 && w.s < s.to);
  let u: number | null = null;
  if (ws.length > 3 && norm(ws[0].w) === tw[0] && norm(ws[ws.length - 1].w) === tw[tw.length - 1]) {
    const m = ws.filter((w) => norm(w.w).startsWith(wn));
    if (m[n]) u = (m[n].s - s.from) / (s.to - s.from);
  }
  if (u === null) { // estimate: characters before the word, VO spread over [0.03, end]
    const end = id === "q1" ? 1 - 2.4 / (s.to - s.from) : 0.93;
    let idx = -1, from = 0; const low = txt.toLowerCase();
    for (let k = 0; k <= n; k++) { idx = low.indexOf(word.toLowerCase(), from); if (idx < 0) break; from = idx + 1; }
    u = idx < 0 ? 0.5 : 0.03 + (end - 0.03) * (idx / txt.length);
  }
  beatCache.set(key, u); return u;
}
