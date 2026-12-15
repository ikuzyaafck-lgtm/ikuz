// 2D overlay (lead-owned): big key words / numbers in the centre (long 16:9 = no running subtitles; exact .srt is uploaded)
// + viewer-question cards (q1..q3, from the line start until the shot ends = the 2 s pause).
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { SHOTS, WORDS, clamp } from "../shared/timeline";

type KeyDef = { line: string; at: string; text: string; dur?: number; sub?: string; blink?: boolean };
/** at = spoken word (case-insensitive prefix) inside the line where the card pops */
const KEYS: KeyDef[] = [
  { line: "intro", at: "1997", text: "1997" },
  { line: "intro2", at: "internet", text: "KEIN INTERNET", dur: 0.9 },
  { line: "intro2", at: "navi", text: "KEIN NAVI", dur: 0.9 },
  { line: "intro2", at: "whatsapp", text: "KEIN WHATSAPP", dur: 1.2 },
  { line: "vcr", at: "null", text: "00:00", dur: 2.2, blink: true },
  { line: "teletext", at: "hundert", text: "SEITE 100" },
  { line: "pay", at: "euro", text: "1 € = 1,95583 DM", dur: 2.6 },
  { line: "teuro", at: "teuro", text: "„TEURO“", dur: 1.8 },
  { line: "photo", at: "siebenundzwanzig", text: "27 BILDER", dur: 1.8 },
  { line: "thumb", at: "woche", text: "1 WOCHE", dur: 1.6 },
  { line: "fountain", at: "17", text: "17:00", dur: 1.5 },
  { line: "run", at: "zwei", text: "2 BRUNNEN", dur: 1.1 },
  { line: "run", at: "null", text: "0 AHNUNG", dur: 1.3 },
];
const Q: Record<string, string[]> = {
  q1: ["Welche Nummer aus deiner Kindheit", "kannst du noch auswendig?"],
  q2: ["Welches Lied hast du", "vom Radio aufgenommen?"],
  q3: ["Was würdest du aus den", "90ern zurückholen?"],
};
const norm = (w: string) => w.toLowerCase().replace(/[^a-zäöüß0-9]/g, "");
const CUES = KEYS.map((k) => {
  const w = WORDS.find((x: any) => x.line === k.line && norm(x.w).startsWith(norm(k.at)));
  return w ? { ...k, s: w.s, e: w.s + (k.dur ?? 1.6) } : null;
}).filter(Boolean) as (KeyDef & { s: number; e: number })[];

const Pop: React.FC<{ text: string; k: number; out: number; blink?: boolean; t: number; h: number }> = ({ text, k, out, blink, t, h }) => {
  const q = k - 1, s = 0.5 + 0.5 * (1 + 2.70158 * q * q * q + 1.70158 * q * q); // easeOutBack pop
  const o = clamp(k * 3) * (1 - out) * (blink ? (Math.floor(t * 2) % 2 ? 0.35 : 1) : 1);
  return <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.4, textAlign: "center", transform: `scale(${s * (1 - 0.15 * out)}) rotate(-2deg)`, opacity: o,
    fontFamily: "SubFont", fontWeight: 900, fontSize: h * 0.13, color: "#fff", letterSpacing: h * 0.002,
    WebkitTextStroke: `${h * 0.009}px #111`, paintOrder: "stroke fill", textShadow: `0 ${h * 0.008}px 0 #c8282e, 0 ${h * 0.014}px ${h * 0.02}px rgba(0,0,0,0.45)` }}>{text}</div>;
};

export const Overlay: React.FC = () => {
  const f = useCurrentFrame(); const { fps, height: h, width: w } = useVideoConfig(); const t = f / fps;
  const cue = CUES.find((c) => t >= c.s && t < c.e);
  const qs = SHOTS.find((s) => Q[s.id] && t >= s.from && t < s.to);
  let card: React.ReactNode = null;
  if (qs) {
    const lw = WORDS.filter((x: any) => x.line === qs.id); const st = lw.length ? lw[0].s - 0.1 : qs.from;
    const k = clamp((t - st) / 0.35), out = clamp((t - (qs.to - 0.3)) / 0.3);
    if (t >= st) card = <div style={{ position: "absolute", left: w * 0.5, top: h * 0.075, transform: `translateX(-50%) scale(${0.7 + 0.3 * k - 0.1 * out}) rotate(-1.5deg)`, opacity: k * (1 - out),
      background: "#fff8e8", border: `${h * 0.006}px solid #111`, borderRadius: h * 0.03, padding: `${h * 0.02}px ${h * 0.04}px`, boxShadow: `0 ${h * 0.01}px 0 #c8282e`,
      fontFamily: "SubFont", fontWeight: 800, fontSize: h * 0.052, lineHeight: 1.15, color: "#111", textAlign: "center", whiteSpace: "nowrap" }}>
      <div style={{ fontSize: h * 0.03, color: "#c8282e", fontWeight: 900, letterSpacing: h * 0.004 }}>FRAGE AN DICH · KOMMENTARE ↓</div>
      {Q[qs.id].map((l, i) => <div key={i}>{l}</div>)}
    </div>;
  }
  return <>
    {card}
    {cue && <Pop text={cue.text} k={clamp((t - cue.s) / 0.22)} out={clamp((t - (cue.e - 0.2)) / 0.2)} blink={cue.blink} t={t} h={h} />}
  </>;
};
