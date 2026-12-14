// SUBTITLES — owned by the "post" agent. Follows STYLE_RULES P6:
// 1–3 words per caption (avg 1.3–1.7), instant swap (no pop), white heavy sans with thick
// black stroke, line centre at 0.703 of frame height, glyph height ≈2.1 % of frame height.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { WORDS, Word } from "../shared/timeline";

export const SUB_STYLE = { fontSize: 74, stroke: 14, y: 0.703, maxChars: 11 };

type Cap = { text: string; s: number; e: number };
/** group words into captions: join short neighbours while the caption stays <= maxChars and no sentence ends */
export function buildCaptions(words: Word[], maxChars = SUB_STYLE.maxChars): Cap[] {
  const caps: Cap[] = []; let cur: Word[] = [];
  const flush = () => { if (cur.length) caps.push({ text: cur.map((w) => w.w).join(" "), s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  for (const w of words) {
    const txt = [...cur, w].map((x) => x.w).join(" ");
    if (cur.length && (txt.length > maxChars || cur.length >= 3)) flush();
    cur.push(w);
    if (/[.!?]$/.test(w.w)) flush();
  }
  flush();
  return caps;
}
const CAPS = buildCaptions(WORDS);

export const Subtitles: React.FC = () => {
  const f = useCurrentFrame(); const { fps, width } = useVideoConfig(); const t = f / fps; const k = width / 1080;
  let cap: Cap | null = null;
  for (let i = 0; i < CAPS.length; i++) {
    const next = CAPS[i + 1];
    if (t >= CAPS[i].s - 0.02 && t < (next ? next.s - 0.02 : CAPS[i].e + 0.4)) cap = CAPS[i];
  }
  if (!cap) return null;
  const text = cap.text.replace(/[.,;:]+(?=\s|$)/g, "");
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: `${(t >= 9.25 && t < 13.85 ? 0.625 : SUB_STYLE.y) * 100}%`, display: "flex", justifyContent: "center", transform: "translateY(-50%)" }}>
      <span style={{ fontFamily: "SubFont, 'Arial Black', 'Liberation Sans', sans-serif", fontWeight: 900, fontSize: SUB_STYLE.fontSize * k, lineHeight: 1, color: "white",
        WebkitTextStroke: `${SUB_STYLE.stroke * k}px #111`, paintOrder: "stroke fill", letterSpacing: 0.5 * k }}>{text}</span>
    </div>
  );
};
