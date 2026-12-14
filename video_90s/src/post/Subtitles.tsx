// SUBTITLES — owned by the "post" agent. Follows STYLE_RULES P6:
// 1–3 words per caption (avg 1.3–1.7), instant swap (no pop), white heavy sans with thick
// black stroke, line centre at 0.703 of frame height, glyph height ≈2.1 % of frame height.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { WORDS, Word } from "../shared/timeline";

export const SUB_STYLE = { fontSize: 74, stroke: 14, y: 0.703, maxChars: 11 };
/** KARAOKE (user, Dec 14): the word being spoken gets a red glow; the others stay plain white */
export const KARAOKE = { glow: "#ff1e1e", on: true };
/** [from, to, y]: move captions (e.g. above a held prop) for a time window */
export const SUB_LIFT: [number, number, number][] = [[9.25, 13.85, 0.625]];

type Cap = { text: string; s: number; e: number; words: Word[] };
/** group words into captions: join short neighbours while the caption stays <= maxChars and no sentence ends */
export function buildCaptions(words: Word[], maxChars = SUB_STYLE.maxChars): Cap[] {
  const caps: Cap[] = []; let cur: Word[] = [];
  const flush = () => { if (cur.length) caps.push({ text: cur.map((w) => w.w).join(" "), s: cur[0].s, e: cur[cur.length - 1].e, words: cur }); cur = []; };
  for (const w of words) {
    const txt = [...cur, w].map((x) => x.w).join(" ");
    if (cur.length && (txt.length > maxChars || cur.length >= 3 || w.s - cur[cur.length - 1].e > 0.35)) flush(); // a pause = a new caption
    cur.push(w);
    if (/[.!?…]$/.test(w.w)) flush();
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
  const y = SUB_LIFT.find(([a, b]) => t >= a && t < b)?.[2] ?? SUB_STYLE.y;
  const clean = (w: string) => w.replace(/[.,;:]+$/g, "");
  // active word: the last word of the caption that has started (stays lit through short gaps)
  let act = -1; cap.words.forEach((w, i) => { if (t >= w.s - 0.03) act = i; });
  const g = KARAOKE.glow, gs = (r: number) => `0 0 ${r * k}px ${g}`;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: `${y * 100}%`, display: "flex", justifyContent: "center", transform: "translateY(-50%)", gap: 0.3 * SUB_STYLE.fontSize * k }}>
      {cap.words.map((w, i) => { const on = KARAOKE.on && i === act;
        return <span key={i} style={{ fontFamily: "SubFont, 'Arial Black', 'Liberation Sans', sans-serif", fontWeight: 900, fontSize: SUB_STYLE.fontSize * k, lineHeight: 1, color: "white",
          WebkitTextStroke: `${SUB_STYLE.stroke * k}px ${on ? "#7a0000" : "#111"}`, paintOrder: "stroke fill", letterSpacing: 0.5 * k,
          textShadow: on ? [gs(10), gs(22), gs(36), gs(36)].join(",") : "none" }}>{clean(w.w)}</span>; })}
    </div>
  );
};
