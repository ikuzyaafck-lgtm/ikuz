const getInputProps = (): any => ({})
// CHARACTERS (drawing) — owned by the "characters" agent.
// Flat comic characters drawn with Canvas2D: pure-black outline, clean flat fills, NO cel shadow
// (reference P1/P2). Head, body and arms are separate textures so faces can be swapped per frame.
// Every draw function takes the outline width `lw` in LOGICAL canvas px; Character.tsx picks `lw`
// per frame from the on-screen size so the line reads ~4.4 px at 1080 wide in every shot.
// Logical canvas sizes (the real canvas may be supersampled with c.scale):
//   head 512x512  (plane 1.15 x 1.15 -> 445 px/unit)
//   body 512x768  (plane 1.0  x 1.5  -> 512 px/unit)
//   arm  256x352  (plane 0.5  x 0.6875 -> 512 px/unit), shoulder pivot at (128, 20)

export const EXPRESSIONS = [
  "smile", "grin", "smug", "neutral", "talk", "surprised", "worried", "scared", "shocked", "stunned",
  // added for the Bruno animation library (anim/bruno.ts)
  "panic", "proud", "sly", "dizzy", "laugh", "ouch", "think", "aah", "achoo", "annoyed", "curious",
] as const; // 21 faces (the first 10 are the original set: smile -> stunned)
/** faces whose eyes are already closed / squeezed: no blink variant */
export const NO_BLINK: readonly Expression[] = ["smile", "proud", "laugh", "ouch", "achoo", "dizzy"];
/** faces that flap their mouth (FaceVariant "flap") while the clock runs */
export const FLAP: readonly Expression[] = ["talk", "laugh"];
export type Expression = (typeof EXPRESSIONS)[number];
/** internal per-frame micro variants (blink, mouth flap) — not part of the public face list */
export type FaceVariant = "base" | "blink" | "flap";

export type CharacterKind = "pilot" | "operator" | "newsboy" | "mum" | "kid" | "officer" | "carrot" | "official" | "inspector" | "catcher" | "rat" | "ratnt" | "drafter" | "drafter2" | "rival" | "keeper" | "bruno" | "bruno_a" | "bruno_b" | "bruno_c" | "bruno_d" | "bruno_e" | "bruno_nocap" | "astro" | "astro2";

export type Spec = {
  skin: string; hair: string; hairStyle: "short" | "bob" | "spiky" | "none" | "bun";
  shirt: string; shirtDark: string; pants: string;
  hat?: "flight" | "cap" | "beret" | "tophat" | "none" | "pith" | "conical" | "kepi" | "baseball";
  /** Bruno: hoodie with a "?", wide knee shorts, sneakers, baseball cap */
  hoodie?: string; shorts?: string; shoes?: string; jersey?: string; socks?: string; numCol?: string; capColor?: string; capBack?: boolean; tuft?: boolean; stubble?: boolean;
  goggles?: boolean; moustache?: boolean; glasses?: boolean; scarf?: string;
};

export const SPECS: Record<CharacterKind, Spec> = {
  pilot:    { skin: "#f8dcc0", hair: "#5a3a22", hairStyle: "short", shirt: "#8a5a35", shirtDark: "#6a4126", pants: "#4a5466", hat: "flight", goggles: true, scarf: "#f2f2ea" },
  operator: { skin: "#f6d6b8", hair: "#2f241d", hairStyle: "short", shirt: "#5e7391", shirtDark: "#465a76", pants: "#3c4658", hat: "none", glasses: true },
  newsboy:  { skin: "#f8dec4", hair: "#b8642d", hairStyle: "spiky", shirt: "#d9cfb6", shirtDark: "#c9bfa6", pants: "#5b4a3a", hat: "cap" },
  mum:      { skin: "#f8d9bc", hair: "#7a3b22", hairStyle: "bun", shirt: "#c4475a", shirtDark: "#9e3446", pants: "#c4475a", hat: "none" },
  kid:      { skin: "#fae2cb", hair: "#e0b25a", hairStyle: "bob", shirt: "#3f8f6b", shirtDark: "#2f7255", pants: "#3a4a68", hat: "none" },
  officer:  { skin: "#f5d3b3", hair: "#c9c9c9", hairStyle: "short", shirt: "#5b6b8c", shirtDark: "#46557a", pants: "#46557a", hat: "beret", moustache: true },
  official: { skin: "#f8d8bc", hair: "#3a2a20", hairStyle: "short", shirt: "#efe9da", shirtDark: "#d9d2c0", pants: "#e4ddcc", hat: "pith", moustache: true },
  inspector:{ skin: "#f5d4b6", hair: "#6a5040", hairStyle: "short", shirt: "#2f4a78", shirtDark: "#243a60", pants: "#2a3550", hat: "kepi", glasses: true },
  catcher:  { skin: "#eac39a", hair: "#1e1a18", hairStyle: "short", shirt: "#8a6a44", shirtDark: "#6e5434", pants: "#3e3a34", hat: "conical" },
  rat:      { skin: "#9a9aa6", hair: "#9a9aa6", hairStyle: "none", shirt: "#8e8e9c", shirtDark: "#76768a", pants: "#8e8e9c", hat: "none" },
  ratnt:    { skin: "#9a9aa6", hair: "#9a9aa6", hairStyle: "none", shirt: "#8e8e9c", shirtDark: "#76768a", pants: "#8e8e9c", hat: "none" },
  drafter:  { skin: "#f6d6b6", hair: "#9a9a9a", hairStyle: "short", shirt: "#f0e8d6", shirtDark: "#d8d0bc", pants: "#4a3a2a", hat: "none", glasses: true, moustache: true },
  drafter2: { skin: "#f8dcc0", hair: "#c07a3a", hairStyle: "short", shirt: "#6a8a5a", shirtDark: "#557048", pants: "#3a3a4a", hat: "cap" },
  rival:    { skin: "#f2cfae", hair: "#16161c", hairStyle: "short", shirt: "#2c2c38", shirtDark: "#22222c", pants: "#22222a", hat: "none", moustache: true },
  keeper:   { skin: "#f8d9bc", hair: "#6a3a22", hairStyle: "bun", shirt: "#c86a3a", shirtDark: "#a8542a", pants: "#c86a3a", hat: "none" },
  // BRUNO — the channel hero (ALWAYS the same outfit): red hoodie (no hood) with a yellow "?", wide yellow knee shorts, red sneakers, plain cap.
  bruno:    { skin: "#f4d0ae", hair: "#2e2018", hairStyle: "short", shirt: "#e0302a", shirtDark: "#b82220", pants: "#f4d0ae", hat: "baseball", hoodie: "#ffd21e", shorts: "#ffc81e", shoes: "#e0302a", capColor: "#e0302a", capBack: true, tuft: true }, // = variant B, chosen by the user (FINAL)
  // OUTFIT VARIANT (approved by Kuzya 2026-12-30): FC Blitz home kit as part of the model — white shirt with a blue #9, blue cuffs/hem/collar, blue shorts, white knee skin, blue socks, dark boots. Same head, cap, proportions.
  bruno_kit: { skin: "#f4d0ae", hair: "#2e2018", hairStyle: "short", shirt: "#f4f6fb", shirtDark: "#1f56c8", pants: "#f4d0ae", hat: "baseball", hoodie: "#1f56c8", shorts: "#1f56c8", shoes: "#1e1e26", capColor: "#e0302a", capBack: true, tuft: true, jersey: "9", socks: "#1f56c8", numCol: "#1f56c8" } as any,
  bruno_nocap: { skin: "#f4d0ae", hair: "#2e2018", hairStyle: "spiky", shirt: "#e0302a", shirtDark: "#b82220", pants: "#f4d0ae", hat: "none", hoodie: "#ffd21e", shorts: "#ffc81e", shoes: "#e0302a" }, // Bruno after his cap flew off
  astro:    { skin: "#f2cfae", hair: "#6a4a30", hairStyle: "short", shirt: "#2f4f8f", shirtDark: "#24406f", pants: "#3a4258", hat: "none" },
  astro2:   { skin: "#e8c09a", hair: "#2a2020", hairStyle: "bun", shirt: "#4a6a9a", shirtDark: "#3a5680", pants: "#3a4258", hat: "none" },
  bruno_a:  { skin: "#f6d5b5", hair: "#5a3b25", hairStyle: "short", shirt: "#e0302a", shirtDark: "#b82220", pants: "#f6d5b5", hat: "baseball", hoodie: "#ffd21e", shorts: "#ffc81e", shoes: "#e0302a", capColor: "#ffd21e" },
  bruno_b:  { skin: "#f4d0ae", hair: "#2e2018", hairStyle: "short", shirt: "#e0302a", shirtDark: "#b82220", pants: "#f4d0ae", hat: "baseball", hoodie: "#ffd21e", shorts: "#ffc81e", shoes: "#e0302a", capColor: "#e0302a", capBack: true, tuft: true },
  bruno_c:  { skin: "#f6d5b5", hair: "#8a5a30", hairStyle: "short", shirt: "#e0302a", shirtDark: "#b82220", pants: "#f6d5b5", hat: "baseball", hoodie: "#ffd21e", shorts: "#ffc81e", shoes: "#e0302a", capColor: "#24345e" },
  bruno_d:  { skin: "#f8d8bc", hair: "#c4602a", hairStyle: "short", shirt: "#e0302a", shirtDark: "#b82220", pants: "#f8d8bc", hat: "baseball", hoodie: "#ffd21e", shorts: "#ffc81e", shoes: "#e0302a", capColor: "#ffd21e", stubble: true, tuft: true },
  bruno_e:  { skin: "#eec39c", hair: "#16120f", hairStyle: "short", shirt: "#e0302a", shirtDark: "#b82220", pants: "#eec39c", hat: "baseball", hoodie: "#ffd21e", shorts: "#ffc81e", shoes: "#e0302a", capColor: "#f4f1ea", tuft: true },
  carrot:   { skin: "#f28a1e", hair: "#3f9a3a", hairStyle: "none", shirt: "#f28a1e", shirtDark: "#d06d0d", pants: "#d06d0d", hat: "tophat", glasses: true },
};

/** pure black comic ink (reference P2) */
export const INK = "#000000";
const MOUTH = "#6e1a1f", TONGUE = "#e56b6b", SWEAT = "#9fdcff";

function outlined(c: CanvasRenderingContext2D, path: () => void, fill: string, lw: number) {
  c.beginPath(); path(); c.fillStyle = fill; c.fill();
  if (lw > 0) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = "round"; c.lineCap = "round"; c.stroke(); }
}
function ellipse(c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot = 0) {
  c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
}
function line(c: CanvasRenderingContext2D, w: number, pts: [number, number][]) {
  c.lineWidth = w; c.strokeStyle = INK; c.lineCap = "round"; c.lineJoin = "round";
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]); c.stroke();
}

/** Head canvas: 512x512 logical, head circle centred at (256, 290), radius 180. */
export function drawHead(c: CanvasRenderingContext2D, kind: CharacterKind, ex: Expression, lw = 8, variant: FaceVariant = "base") {
  const s = SPECS[kind];
  if (kind === "carrot") return drawCarrotHead(c, ex, lw, variant);
  if (kind === "rat" || kind === "ratnt") return drawRatHead(c, ex, lw, variant);
  const cx = 256, cy = 290, R = 180;
  // back hair
  if (s.hairStyle === "bob") outlined(c, () => { c.moveTo(cx - R - 18, cy + 40); c.quadraticCurveTo(cx - R - 30, cy - R - 20, cx, cy - R - 26); c.quadraticCurveTo(cx + R + 30, cy - R - 20, cx + R + 18, cy + 40); c.closePath(); }, s.hair, lw);
  if (s.hairStyle === "bun") outlined(c, () => ellipse(c, cx, cy - R - 20, 62, 50), s.hair, lw);
  // ears + head (flat fill, no cel shadow)
  outlined(c, () => ellipse(c, cx - R + 4, cy + 20, 28, 38), s.skin, lw);
  outlined(c, () => ellipse(c, cx + R - 4, cy + 20, 28, 38), s.skin, lw);
  outlined(c, () => ellipse(c, cx, cy, R, R * 0.98), s.skin, lw);
  // front hair / hats
  if (s.hairStyle === "short") outlined(c, () => { c.moveTo(cx - R + 6, cy - 30); c.quadraticCurveTo(cx - R + 10, cy - R - 10, cx, cy - R - 8); c.quadraticCurveTo(cx + R - 10, cy - R - 10, cx + R - 6, cy - 30); c.quadraticCurveTo(cx + 60, cy - 120, cx - 20, cy - 108); c.quadraticCurveTo(cx - 90, cy - 98, cx - R + 6, cy - 30); }, s.hair, lw);
  if (s.hairStyle === "spiky") outlined(c, () => { c.moveTo(cx - R + 4, cy - 40); for (let i = 0; i <= 8; i++) { const a = Math.PI + (i / 8) * Math.PI; const r2 = i % 2 ? R + 34 : R - 10; c.lineTo(cx + Math.cos(a) * r2, cy - 20 + Math.sin(a) * r2); } c.lineTo(cx + R - 4, cy - 40); c.quadraticCurveTo(cx, cy - 118, cx - R + 4, cy - 40); }, s.hair, lw);
  if (s.hairStyle === "bob" || s.hairStyle === "bun") outlined(c, () => { c.moveTo(cx - R + 2, cy - 10); c.quadraticCurveTo(cx - R + 10, cy - R - 12, cx, cy - R - 10); c.quadraticCurveTo(cx + R - 10, cy - R - 12, cx + R - 2, cy - 10); c.quadraticCurveTo(cx + 40, cy - 118, cx - 40, cy - 104); c.quadraticCurveTo(cx - 120, cy - 78, cx - R + 2, cy - 10); }, s.hair, lw);
  if (s.hat === "flight") {
    outlined(c, () => { c.moveTo(cx - R - 8, cy + 30); c.quadraticCurveTo(cx - R - 14, cy - R - 24, cx, cy - R - 22); c.quadraticCurveTo(cx + R + 14, cy - R - 24, cx + R + 8, cy + 30); c.lineTo(cx + R - 30, cy + 40); c.quadraticCurveTo(cx + R - 30, cy - 80, cx, cy - 92); c.quadraticCurveTo(cx - R + 30, cy - 80, cx - R + 30, cy + 40); c.closePath(); }, "#7b4b2a", lw);
    outlined(c, () => ellipse(c, cx - R + 8, cy + 30, 32, 44), "#6a3f22", lw);
    outlined(c, () => ellipse(c, cx + R - 8, cy + 30, 32, 44), "#6a3f22", lw);
    if (s.goggles) { // goggles pushed up on the cap
      outlined(c, () => c.rect(cx - 118, cy - 140, 236, 20), "#3b3b3b", lw * 0.8);
      outlined(c, () => ellipse(c, cx - 60, cy - 132, 46, 36), "#9fd6e8", lw);
      outlined(c, () => ellipse(c, cx + 60, cy - 132, 46, 36), "#9fd6e8", lw);
      c.fillStyle = "rgba(255,255,255,0.85)"; c.beginPath(); ellipse(c, cx - 74, cy - 142, 13, 8, -0.5); ellipse(c, cx + 46, cy - 142, 13, 8, -0.5); c.fill();
    }
  }
  if (s.hat === "cap") outlined(c, () => { c.moveTo(cx - R - 4, cy - 56); c.quadraticCurveTo(cx - R, cy - R - 40, cx + 10, cy - R - 36); c.quadraticCurveTo(cx + R + 10, cy - R - 30, cx + R + 70, cy - 66); c.lineTo(cx - R - 4, cy - 56); }, "#6b5b4a", lw);
  if (s.hat === "pith") { // colonial pith helmet: dome + brim + band
    outlined(c, () => ellipse(c, cx, cy - R + 36, R + 62, 34), "#ece4cc", lw);
    outlined(c, () => { c.moveTo(cx - R + 2, cy - R + 40); c.quadraticCurveTo(cx - R + 10, cy - R - 120, cx, cy - R - 124); c.quadraticCurveTo(cx + R - 10, cy - R - 120, cx + R - 2, cy - R + 40); c.closePath(); }, "#f2ead2", lw);
    outlined(c, () => c.rect(cx - R + 6, cy - R + 8, 2 * R - 12, 26), "#8a7a58", lw * 0.8);
    outlined(c, () => ellipse(c, cx, cy - R - 120, 18, 12), "#e2d8bc", lw * 0.8);
  }
  if (s.hat === "kepi") { // French kepi: cylinder cap tilted forward, visor, gold band
    outlined(c, () => { c.moveTo(cx - 140, cy - R + 50); c.lineTo(cx - 120, cy - R - 90); c.lineTo(cx + 120, cy - R - 90); c.lineTo(cx + 140, cy - R + 50); c.closePath(); }, "#b8333a", lw);
    outlined(c, () => c.rect(cx - 138, cy - R + 10, 276, 36), "#2a3550", lw * 0.9);
    c.fillStyle = "#e9c24a"; c.fillRect(cx - 132, cy - R + 4, 264, 8);
    outlined(c, () => { c.moveTo(cx - 150, cy - R + 46); c.quadraticCurveTo(cx, cy - R + 96, cx + 150, cy - R + 46); c.closePath(); }, "#1c1c22", lw);
  }
  if (s.hat === "conical") { // nón lá: wide straw cone with weave rings
    outlined(c, () => { c.moveTo(cx - R - 120, cy - 40); c.lineTo(cx, cy - R - 150); c.lineTo(cx + R + 120, cy - 40); c.quadraticCurveTo(cx, cy - 10, cx - R - 120, cy - 40); }, "#e8cf86", lw);
    c.strokeStyle = "rgba(120,90,30,0.55)"; c.lineWidth = Math.max(2, lw * 0.4);
    for (let i = 1; i <= 4; i++) { const k = i / 5; c.beginPath(); c.moveTo(cx - (R + 120) * k, cy - R - 150 + (R + 110) * k); c.quadraticCurveTo(cx, cy - R - 140 + (R + 140) * k, cx + (R + 120) * k, cy - R - 150 + (R + 110) * k); c.stroke(); }
  }
  if (s.hat === "baseball") { // plain fitted cap, front view: crown dome + curved visor over the forehead (or strap when backwards)
    const cc = s.capColor || "#ffd21e";
    const dark = (h: string) => { const n = parseInt(h.slice(1), 16); const f = (v: number) => Math.round(v * 0.8); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
    const by = cy - 92; // bottom edge of the crown
    if (s.capBack) outlined(c, () => { c.moveTo(cx - 70, cy - R - 6); c.quadraticCurveTo(cx, cy - R - 70, cx + 70, cy - R - 6); c.closePath(); }, dark(cc), lw);
    outlined(c, () => { c.moveTo(cx - R + 2, by + 6); c.quadraticCurveTo(cx - R + 6, cy - R - 36, cx, cy - R - 34); c.quadraticCurveTo(cx + R - 6, cy - R - 36, cx + R - 2, by + 6); c.quadraticCurveTo(cx, by - 18, cx - R + 2, by + 6); c.closePath(); }, cc, lw);
    c.lineWidth = Math.max(2.5, lw * 0.45); c.strokeStyle = INK; c.lineCap = "round";
    c.beginPath(); c.moveTo(cx, cy - R - 32); c.lineTo(cx, by - 12); c.stroke();
    c.beginPath(); c.moveTo(cx - 60, cy - R - 20); c.quadraticCurveTo(cx - 74, by - 40, cx - 66, by - 6); c.moveTo(cx + 60, cy - R - 20); c.quadraticCurveTo(cx + 74, by - 40, cx + 66, by - 6); c.stroke();
    outlined(c, () => ellipse(c, cx, cy - R - 34, 15, 9), cc, lw * 0.8);
    if (s.capBack) outlined(c, () => c.roundRect(cx - 50, by - 14, 100, 22, 8), dark(cc), lw * 0.8);
    else { c.save(); c.translate(cx + 6, by - 6); c.rotate(-0.06);
      outlined(c, () => { c.moveTo(-R - 14, 0); c.quadraticCurveTo(0, -26, R + 14, 0); c.quadraticCurveTo(R - 10, 34, 0, 36); c.quadraticCurveTo(-R + 10, 34, -R - 14, 0); c.closePath(); }, dark(cc), lw);
      c.restore(); }
    if (s.tuft) outlined(c, () => { c.moveTo(cx - R + 14, by + 2); c.quadraticCurveTo(cx - R - 40, by - 20, cx - R - 34, by - 56); c.quadraticCurveTo(cx - R - 10, by - 24, cx - R + 30, by - 14); c.closePath(); }, s.hair, lw * 0.9); // tuft sticking out sideways
  }
  if (s.hat === "beret") outlined(c, () => ellipse(c, cx - 20, cy - R + 6, R * 0.95, 58, -0.12), "#2f3a55", lw);
  if (s.hat === "baseball") { // sideburns + optional light stubble: reads as a young adult, not a kid
    for (const sd of [-1, 1]) outlined(c, () => { c.moveTo(cx + sd * (R - 6), cy - 70); c.lineTo(cx + sd * (R - 40), cy - 70); c.quadraticCurveTo(cx + sd * (R - 34), cy - 10, cx + sd * (R - 22), cy + 14); c.quadraticCurveTo(cx + sd * (R - 4), cy - 20, cx + sd * (R - 6), cy - 70); c.closePath(); }, s.hair, lw * 0.8);
    if (s.stubble) { c.save(); c.beginPath(); ellipse(c, cx, cy, R - lw, R * 0.98 - lw); c.clip();       c.fillStyle = "rgba(70,45,30,0.32)"; for (let i = 0; i < 46; i++) { const a = 0.15 * Math.PI + (i * 0.618 % 1) * 0.7 * Math.PI, r = R * (0.62 + ((i * 0.37) % 1) * 0.32); c.beginPath(); c.arc(cx + Math.cos(a) * r, cy + 26 + Math.sin(a) * r * 0.8, 2.4, 0, 7); c.fill(); } c.restore(); }
  }
  drawFace(c, cx, cy + 20, R, ex, lw, s, variant);
}

/** Faces: simple black oval eyes (reference style), 10 clearly different expressions.
 *  cx,cy = face centre, R = head radius. */
function drawFace(c: CanvasRenderingContext2D, cx: number, cy: number, R: number, ex: Expression, lw: number, s: Spec, variant: FaceVariant) {
  // face line width: follows the outline but stays readable on close-ups and clean on far shots
  const fl = Math.min((getInputProps() as any).art ? 20 : 13, Math.max(6, lw * 1.05));
  const ey = cy - 8, ex1 = cx - 60, ex2 = cx + 60, my = cy + 82;
  const dot = (x: number, sc = 1, lookX = 0, lookY = 0) => {
    c.fillStyle = INK; c.beginPath(); ellipse(c, x + lookX, ey + lookY, 15 * sc, 22 * sc); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); ellipse(c, x + lookX - 5 * sc, ey + lookY - 9 * sc, 5 * sc, 5.5 * sc); c.fill();
  };
  const white = (x: number, w: number, h: number, p: number, lookX = 0, lookY = 0) => {
    outlined(c, () => ellipse(c, x, ey, w, h), "#ffffff", fl);
    c.fillStyle = INK; c.beginPath(); ellipse(c, x + lookX, ey + lookY, p, p * 1.15); c.fill();
  };
  const lidded = (x: number, lid: number, lookX = 0) => { // heavy lid: dot eye cut by a lid line
    const w = 17, h = 23;
    c.fillStyle = INK; c.beginPath(); ellipse(c, x + lookX, ey + 2, w, h); c.fill();
    c.fillStyle = s.skin; const ly = ey + 2 - h + 2 * h * lid; c.fillRect(x - w - 12, ey - h - 30, 2 * w + 24, ly - (ey - h - 30));
    line(c, fl, [[x - w - 8, ly], [x + w + 8, ly]]);
  };
  const happy = (x: number) => { c.lineWidth = fl * 1.25; c.strokeStyle = INK; c.lineCap = "round"; c.beginPath(); c.arc(x, ey + 12, 21, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); };
  const closed = (x: number) => line(c, fl * 1.1, [[x - 18, ey + 4], [x + 18, ey + 4]]);
  // brow: ang>0 lowers the OUTER end on the left eye... use sign per side so that
  // inner(+)= angry, inner(-)= worried for both eyes
  const brow = (x: number, inner: number, dy = 0, len = 30) => {
    const side = x < cx ? 1 : -1; const a = inner * side;
    c.save(); c.translate(x, ey - 52 + dy); c.rotate(a); line(c, fl * 1.25, [[-len, 0], [len, 0]]); c.restore();
  };
  const archBrow = (x: number, dy: number) => { c.lineWidth = fl * 1.2; c.strokeStyle = INK; c.lineCap = "round"; c.beginPath(); c.arc(x, ey - 30 + dy, 34, Math.PI * 1.22, Math.PI * 1.78); c.stroke(); };
  const sweat = (x: number, y: number, k = 1) => outlined(c, () => { c.moveTo(x, y - 30 * k); c.quadraticCurveTo(x + 20 * k, y + 2 * k, x, y + 14 * k); c.quadraticCurveTo(x - 20 * k, y + 2 * k, x, y - 30 * k); }, SWEAT, fl * 0.8);
  const blush = () => { c.fillStyle = "rgba(240,105,105,0.45)"; c.beginPath(); ellipse(c, cx - 108, cy + 42, 28, 14); ellipse(c, cx + 108, cy + 42, 28, 14); c.fill(); };
  const blinkEyes = variant === "blink";
  const eyesOr = (draw: () => void) => { if (blinkEyes) { closed(ex1); closed(ex2); } else draw(); };
  const flap = variant === "flap";

  switch (ex) {
    case "smile": // ^ ^ eyes, soft closed smile, blush
      happy(ex1); happy(ex2); archBrow(ex1, -14); archBrow(ex2, -14);
      c.lineWidth = fl * 1.1; c.strokeStyle = INK; c.lineCap = "round"; c.beginPath(); c.arc(cx, my - 40, 46, 0.22 * Math.PI, 0.78 * Math.PI); c.stroke();
      blush(); break;
    case "grin": { // big open D grin with teeth, raised brows
      eyesOr(() => { dot(ex1, 1.05); dot(ex2, 1.05); }); archBrow(ex1, -20); archBrow(ex2, -20);
      const p = () => { c.moveTo(cx - 70, my - 22); c.quadraticCurveTo(cx, my - 12, cx + 70, my - 22); c.quadraticCurveTo(cx + 58, my + 52, cx, my + 56); c.quadraticCurveTo(cx - 58, my + 52, cx - 70, my - 22); c.closePath(); };
      c.save(); c.beginPath(); p(); c.fillStyle = MOUTH; c.fill(); c.clip();
      c.fillStyle = TONGUE; c.beginPath(); ellipse(c, cx, my + 50, 34, 18); c.fill();
      c.fillStyle = "#fff"; c.fillRect(cx - 80, my - 40, 160, 34);
      c.restore(); c.beginPath(); p(); c.lineWidth = fl; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke();
      blush(); break; }
    case "smug": // heavy lids looking aside, one brow up, side smirk
      eyesOr(() => { lidded(ex1, 0.5, 7); lidded(ex2, 0.5, 7); }); brow(ex1, 0.1, 4); brow(ex2, -0.18, -16);
      c.lineWidth = fl * 1.1; c.strokeStyle = INK; c.lineCap = "round"; c.beginPath(); c.moveTo(cx - 34, my + 4); c.quadraticCurveTo(cx + 14, my + 14, cx + 50, my - 14); c.stroke();
      line(c, fl * 0.8, [[cx + 44, my - 22], [cx + 56, my - 6]]); break;
    case "neutral": // plain dots, flat brows, short flat mouth
      eyesOr(() => { dot(ex1); dot(ex2); }); brow(ex1, 0, 0, 26); brow(ex2, 0, 0, 26);
      line(c, fl * 1.1, [[cx - 26, my + 4], [cx + 26, my + 4]]); break;
    case "talk": { // open rounded mouth (flap variant = half-closed) — the "speaking" face
      eyesOr(() => { dot(ex1); dot(ex2); }); brow(ex1, -0.08, -6); brow(ex2, -0.08, -6);
      const h = flap ? 10 : 26;
      const p = () => { c.moveTo(cx - 38, my - 6); c.quadraticCurveTo(cx, my - 14, cx + 38, my - 6); c.quadraticCurveTo(cx + 34, my + h + 8, cx, my + h + 10); c.quadraticCurveTo(cx - 34, my + h + 8, cx - 38, my - 6); c.closePath(); };
      c.save(); c.beginPath(); p(); c.fillStyle = MOUTH; c.fill(); c.clip(); c.fillStyle = TONGUE; c.beginPath(); ellipse(c, cx, my + h + 10, 22, 12); c.fill(); c.restore();
      c.beginPath(); p(); c.lineWidth = fl; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(); break; }
    case "surprised": // bigger dots, high arched brows, small o
      eyesOr(() => { dot(ex1, 1.25); dot(ex2, 1.25); }); archBrow(ex1, -30); archBrow(ex2, -30);
      outlined(c, () => ellipse(c, cx, my + 12, 17, 23), MOUTH, fl); break;
    case "worried": // dots looking down-aside, brows up in the middle, wavy mouth, one drop
      eyesOr(() => { dot(ex1, 0.95, -6, 4); dot(ex2, 0.95, -6, 4); }); brow(ex1, -0.38, -8); brow(ex2, -0.38, -8);
      { const pts: [number, number][] = []; for (let i = 0; i <= 6; i++) pts.push([cx - 40 + i * 13.3, my + 8 + (i % 2 ? -8 : 6)]); line(c, fl, pts); }
      sweat(cx + R - 48, cy - 92); break;
    case "scared": { // white eyes + small pupils, clenched teeth grimace, two drops, tremble marks
      eyesOr(() => { white(ex1, 27, 33, 8, 0, 2); white(ex2, 27, 33, 8, 0, 2); }); brow(ex1, -0.45, -20); brow(ex2, -0.45, -20);
      const mw = 50, mh = 20;
      outlined(c, () => c.roundRect(cx - mw, my - mh + 6, mw * 2, mh * 2, 14), "#ffffff", fl);
      c.lineWidth = fl * 0.6; c.strokeStyle = INK; c.beginPath(); c.moveTo(cx - mw + 4, my + 6); c.lineTo(cx + mw - 4, my + 6);
      for (let i = -2; i <= 2; i++) { c.moveTo(cx + i * 19, my - mh + 8); c.lineTo(cx + i * 19, my + mh + 4); } c.stroke();
      sweat(cx + R - 46, cy - 92); sweat(cx - R + 56, cy - 70, 0.8);
      for (const sd of [-1, 1]) { line(c, fl * 0.7, [[cx + sd * (R + 30), cy - 40], [cx + sd * (R + 44), cy - 20], [cx + sd * (R + 30), cy]]); }
      break; }
    case "shocked": { // big white eyes, pinpoint pupils, brows sky high, big open mouth
      eyesOr(() => { white(ex1, 33, 40, 5.5); white(ex2, 33, 40, 5.5); }); brow(ex1, 0.25, -40); brow(ex2, 0.25, -40);
      const p = () => ellipse(c, cx, my + 18, 36, 46);
      c.save(); c.beginPath(); p(); c.fillStyle = MOUTH; c.fill(); c.clip(); c.fillStyle = TONGUE; c.beginPath(); ellipse(c, cx, my + 58, 26, 16); c.fill(); c.restore();
      c.beginPath(); p(); c.lineWidth = fl; c.strokeStyle = INK; c.stroke();
      sweat(cx + R - 44, cy - 96); break; }
    case "stunned": { // dumbstruck: hollow eyes, jaw dropped long, gloom lines, shock spikes
      // blue gloom on the forehead (clipped to the head)
      c.save(); c.beginPath(); ellipse(c, cx, cy - 20, R - lw * 0.6, R * 0.98 - lw * 0.6); c.clip();
      c.fillStyle = "rgba(90,110,220,0.32)"; c.fillRect(cx - R, ey - 100, 2 * R, 70);
      c.lineWidth = Math.max(4, fl * 0.55); c.strokeStyle = "rgba(40,50,140,0.85)";
      for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(cx + i * 30, ey - 100); c.lineTo(cx + i * 30, ey - 50 + (i % 2 ? 0 : 16)); c.stroke(); }
      c.restore();
      eyesOr(() => { white(ex1, 38, 46, 3.5, -4, -6); white(ex2, 38, 46, 3.5, 4, -6); });
      line(c, fl * 1.2, [[ex1 - 30, ey - 82], [ex1 + 28, ey - 96]]); line(c, fl * 1.2, [[ex2 - 28, ey - 96], [ex2 + 30, ey - 82]]);
      const p = () => { c.moveTo(cx - 30, my - 8); c.quadraticCurveTo(cx, my - 16, cx + 30, my - 8); c.lineTo(cx + 26, my + 62); c.quadraticCurveTo(cx, my + 80, cx - 26, my + 62); c.closePath(); };
      c.save(); c.beginPath(); p(); c.fillStyle = MOUTH; c.fill(); c.clip(); c.fillStyle = TONGUE; c.beginPath(); ellipse(c, cx, my + 70, 22, 14); c.fill(); c.restore();
      c.beginPath(); p(); c.lineWidth = fl; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke();
      // shock spikes above the head
      for (let i = -2; i <= 2; i++) { const a = -Math.PI / 2 + i * 0.36; line(c, fl * 0.9, [[cx + Math.cos(a) * (R + 16), cy - 40 + Math.sin(a) * (R + 16)], [cx + Math.cos(a) * (R + 58), cy - 40 + Math.sin(a) * (R + 58)]]); }
      break; }
    // ---- added faces (Bruno animation library) ----
    case "panic": { // huge white eyes, tiny pupils looking apart, worried brows, wide screaming mouth with top teeth, two drops
      eyesOr(() => { white(ex1, 34, 42, 6, -8, 4); white(ex2, 34, 42, 6, 8, 4); }); brow(ex1, -0.5, -34); brow(ex2, -0.5, -34);
      const p = () => { c.moveTo(cx - 62, my - 10); c.quadraticCurveTo(cx, my - 22, cx + 62, my - 10); c.quadraticCurveTo(cx + 66, my + 60, cx, my + 66); c.quadraticCurveTo(cx - 66, my + 60, cx - 62, my - 10); c.closePath(); };
      c.save(); c.beginPath(); p(); c.fillStyle = MOUTH; c.fill(); c.clip();
      c.fillStyle = TONGUE; c.beginPath(); ellipse(c, cx, my + 62, 34, 18); c.fill(); c.fillStyle = "#fff"; c.fillRect(cx - 80, my - 30, 160, 26);
      c.restore(); c.beginPath(); p(); c.lineWidth = fl; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke();
      sweat(cx + R - 44, cy - 96); sweat(cx - R + 50, cy - 80, 0.85); break; }
    case "proud": { // eyes closed happily, brows high, big closed toothy smile, blush
      happy(ex1); happy(ex2); archBrow(ex1, -26); archBrow(ex2, -26);
      const p = () => { c.moveTo(cx - 72, my - 18); c.quadraticCurveTo(cx, my - 4, cx + 72, my - 18); c.quadraticCurveTo(cx + 52, my + 30, cx, my + 32); c.quadraticCurveTo(cx - 52, my + 30, cx - 72, my - 18); c.closePath(); };
      c.save(); c.beginPath(); p(); c.fillStyle = "#fff"; c.fill(); c.clip(); line(c, fl * 0.55, [[cx - 80, my + 9], [cx + 80, my + 9]]); c.restore();
      c.beginPath(); p(); c.lineWidth = fl; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke();
      blush(); break; }
    case "sly": { // one eye squinted, the other lidded looking aside, angled brows, crooked toothy grin
      eyesOr(() => { lidded(ex1, 0.62, 9); lidded(ex2, 0.42, 9); }); brow(ex1, 0.22, 2); brow(ex2, -0.12, -18);
      const p = () => { c.moveTo(cx - 40, my + 2); c.quadraticCurveTo(cx + 10, my + 14, cx + 64, my - 20); c.quadraticCurveTo(cx + 46, my + 34, cx, my + 30); c.quadraticCurveTo(cx - 30, my + 26, cx - 40, my + 2); c.closePath(); };
      c.save(); c.beginPath(); p(); c.fillStyle = "#fff"; c.fill(); c.clip(); line(c, fl * 0.5, [[cx - 50, my + 14], [cx + 70, my + 2]]); c.restore();
      c.beginPath(); p(); c.lineWidth = fl; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(); break; }
    case "dizzy": { // spiral eyes, wobbly open mouth with the tongue lolling out
      for (const x of [ex1, ex2]) { c.lineWidth = fl * 0.62; c.strokeStyle = INK; c.lineCap = "round"; c.beginPath();
        for (let i = 0; i <= 48; i++) { const a = i * 0.21 * (x < cx ? 1 : -1), r = 2 + i * 0.66; const px = x + Math.cos(a) * r, py = ey + Math.sin(a) * r * 1.1; if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke(); }
      const p = () => { c.moveTo(cx - 44, my); c.quadraticCurveTo(cx - 20, my - 16, cx, my - 2); c.quadraticCurveTo(cx + 22, my - 16, cx + 44, my - 2); c.quadraticCurveTo(cx + 30, my + 34, cx, my + 30); c.quadraticCurveTo(cx - 30, my + 34, cx - 44, my); c.closePath(); };
      c.save(); c.beginPath(); p(); c.fillStyle = MOUTH; c.fill(); c.restore();
      c.beginPath(); p(); c.lineWidth = fl; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke();
      outlined(c, () => { c.moveTo(cx + 4, my + 14); c.lineTo(cx + 36, my + 12); c.quadraticCurveTo(cx + 44, my + 50, cx + 22, my + 52); c.quadraticCurveTo(cx + 2, my + 50, cx + 4, my + 14); c.closePath(); }, TONGUE, fl * 0.8);
      break; }
    case "laugh": { // eyes squeezed (> <), huge open laugh (flap = half closed), tears, blush
      const sq = (x: number) => { const d = x < cx ? 1 : -1; line(c, fl * 1.2, [[x - d * 20, ey - 16], [x + d * 16, ey + 2], [x - d * 20, ey + 18]]); };
      sq(ex1); sq(ex2); brow(ex1, -0.25, -24); brow(ex2, -0.25, -24);
      const h = flap ? 30 : 58;
      const p = () => { c.moveTo(cx - 74, my - 22); c.quadraticCurveTo(cx, my - 10, cx + 74, my - 22); c.quadraticCurveTo(cx + 62, my + h, cx, my + h + 4); c.quadraticCurveTo(cx - 62, my + h, cx - 74, my - 22); c.closePath(); };
      c.save(); c.beginPath(); p(); c.fillStyle = MOUTH; c.fill(); c.clip();
      c.fillStyle = TONGUE; c.beginPath(); ellipse(c, cx, my + h + 2, 36, 18); c.fill(); c.fillStyle = "#fff"; c.fillRect(cx - 80, my - 40, 160, 32);
      c.restore(); c.beginPath(); p(); c.lineWidth = fl; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke();
      sweat(ex1 - 30, ey + 40, 0.7); sweat(ex2 + 30, ey + 40, 0.7); blush(); break; }
    case "ouch": { // squeezed eyes, pained brows, gritted wavy open mouth
      const sq = (x: number) => { const d = x < cx ? 1 : -1; line(c, fl * 1.2, [[x - d * 20, ey - 14], [x + d * 16, ey + 2], [x - d * 20, ey + 18]]); };
      sq(ex1); sq(ex2); brow(ex1, -0.45, -14); brow(ex2, -0.45, -14);
      const mw = 46, mh = 18;
      outlined(c, () => c.roundRect(cx - mw, my - mh + 8, mw * 2, mh * 2, 16), "#ffffff", fl);
      c.lineWidth = fl * 0.6; c.strokeStyle = INK; c.beginPath(); c.moveTo(cx - mw + 6, my + 8); for (let i = 1; i <= 6; i++) c.lineTo(cx - mw + 6 + i * ((mw * 2 - 12) / 6), my + 8 + (i % 2 ? -8 : 8)); c.stroke();
      sweat(cx + R - 46, cy - 92); break; }
    case "think": { // eyes up-aside, one brow raised, small mouth pushed to the side
      eyesOr(() => { dot(ex1, 1, 10, -12); dot(ex2, 1, 10, -12); }); brow(ex1, 0.12, -2); archBrow(ex2, -30);
      c.lineWidth = fl * 1.1; c.strokeStyle = INK; c.lineCap = "round"; c.beginPath(); c.moveTo(cx + 4, my + 8); c.quadraticCurveTo(cx + 30, my - 4, cx + 52, my + 4); c.stroke(); break; }
    case "aah": { // pre-sneeze: eyes half shut squinting up, brows lifted, tall open mouth
      eyesOr(() => { lidded(ex1, 0.7, 0); lidded(ex2, 0.7, 0); }); brow(ex1, -0.3, -28); brow(ex2, -0.3, -28);
      const p = () => ellipse(c, cx, my + 14, 26, 36);
      c.save(); c.beginPath(); p(); c.fillStyle = MOUTH; c.fill(); c.clip(); c.fillStyle = TONGUE; c.beginPath(); ellipse(c, cx, my + 46, 20, 12); c.fill(); c.restore();
      c.beginPath(); p(); c.lineWidth = fl; c.strokeStyle = INK; c.stroke(); break; }
    case "achoo": { // the sneeze: eyes squeezed shut, mouth blasted wide, spray puffs
      const sq = (x: number) => { const d = x < cx ? 1 : -1; line(c, fl * 1.3, [[x - d * 22, ey - 12], [x + d * 18, ey + 4], [x - d * 22, ey + 20]]); };
      sq(ex1); sq(ex2); brow(ex1, 0.3, -6); brow(ex2, 0.3, -6);
      const p = () => { c.moveTo(cx - 80, my - 6); c.quadraticCurveTo(cx, my - 30, cx + 80, my - 6); c.quadraticCurveTo(cx + 60, my + 46, cx, my + 44); c.quadraticCurveTo(cx - 60, my + 46, cx - 80, my - 6); c.closePath(); };
      c.save(); c.beginPath(); p(); c.fillStyle = MOUTH; c.fill(); c.clip(); c.fillStyle = TONGUE; c.beginPath(); ellipse(c, cx, my + 44, 34, 16); c.fill(); c.restore();
      c.beginPath(); p(); c.lineWidth = fl; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke();
      for (const [x, y, r] of [[cx - 96, my + 40, 9], [cx + 100, my + 36, 11], [cx - 60, my + 76, 7], [cx + 64, my + 74, 8], [cx, my + 92, 6]] as const) outlined(c, () => ellipse(c, x, y, r, r), "#e6f6ff", fl * 0.5);
      break; }
    case "annoyed": { // deadpan: half-lidded eyes straight ahead, flat low brows, flat slightly-down mouth
      eyesOr(() => { lidded(ex1, 0.55, 0); lidded(ex2, 0.55, 0); }); brow(ex1, 0.06, 12, 30); brow(ex2, 0.06, 12, 30);
      c.lineWidth = fl * 1.1; c.strokeStyle = INK; c.lineCap = "round"; c.beginPath(); c.moveTo(cx - 34, my + 10); c.quadraticCurveTo(cx, my + 2, cx + 34, my + 10); c.stroke(); break; }
    case "curious": { // listening: eyes looking down-aside, one brow up, small "o"
      eyesOr(() => { dot(ex1, 1.08, -10, 8); dot(ex2, 1.08, -10, 8); }); archBrow(ex1, -24); brow(ex2, 0.1, -4);
      outlined(c, () => ellipse(c, cx - 6, my + 10, 12, 15), MOUTH, fl); break; }
  }
  if (s.glasses) { c.lineWidth = Math.max(4, fl * 0.7); c.strokeStyle = INK; c.beginPath(); ellipse(c, ex1, ey, 44, 42); c.moveTo(ex1 + 44, ey); c.lineTo(ex2 - 44, ey); ellipse(c, ex2, ey, 44, 42); c.stroke(); }
  if (s.moustache) outlined(c, () => { c.moveTo(cx, cy + 56); c.quadraticCurveTo(cx - 70, cy + 34, cx - 96, cy + 74); c.quadraticCurveTo(cx - 40, cy + 70, cx, cy + 64); c.quadraticCurveTo(cx + 40, cy + 70, cx + 96, cy + 74); c.quadraticCurveTo(cx + 70, cy + 34, cx, cy + 56); }, s.hair, fl * 0.8);
}

function drawRatHead(c: CanvasRenderingContext2D, kind_ex: Expression, lw: number, variant: FaceVariant) {
  const s = SPECS.rat; const cx = 256, cy = 300, R = 150;
  for (const sd of [-1, 1]) { outlined(c, () => ellipse(c, cx + sd * 132, cy - 120, 78, 78), s.skin, lw); c.fillStyle = "#f2a7b4"; c.beginPath(); ellipse(c, cx + sd * 132, cy - 116, 46, 48); c.fill(); }
  outlined(c, () => { c.moveTo(cx - R, cy - 10); c.quadraticCurveTo(cx - R, cy - R - 10, cx, cy - R - 10); c.quadraticCurveTo(cx + R, cy - R - 10, cx + R, cy - 10); c.quadraticCurveTo(cx + R - 10, cy + 120, cx, cy + 190); c.quadraticCurveTo(cx - R + 10, cy + 120, cx - R, cy - 10); }, s.skin, lw);
  drawFace(c, cx, cy - 10, 125, kind_ex, lw, s, variant);
  outlined(c, () => ellipse(c, cx, cy + 172, 24, 18), "#f07c92", lw * 0.8);
  c.strokeStyle = INK; c.lineWidth = Math.max(2, lw * 0.45); c.lineCap = "round";
  for (const sd of [-1, 1]) for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(cx + sd * 34, cy + 160 + i * 10); c.lineTo(cx + sd * 120, cy + 150 + i * 26); c.stroke(); }
}

function drawCarrotHead(c: CanvasRenderingContext2D, ex: Expression, lw: number, variant: FaceVariant) {
  const s = SPECS.carrot; const cx = 256, cy = 300;
  for (let i = -1; i <= 1; i++) outlined(c, () => ellipse(c, cx + i * 40, 90, 26, 70, i * 0.4), s.hair, lw);
  outlined(c, () => c.rect(cx - 90, 40, 180, 110), "#222", lw);
  outlined(c, () => c.rect(cx - 140, 140, 280, 26), "#222", lw);
  c.fillStyle = "#c33"; c.fillRect(cx - 82, 118, 164, 18);
  outlined(c, () => { c.moveTo(cx - 170, 180); c.quadraticCurveTo(cx, 150, cx + 170, 180); c.lineTo(cx + 150, 512); c.lineTo(cx - 150, 512); c.closePath(); }, s.skin, lw);
  c.strokeStyle = INK; c.lineWidth = Math.max(3, lw * 0.6); c.lineCap = "round";
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(cx - 150 + (i % 2) * 250, 250 + i * 80); c.lineTo(cx - 112 + (i % 2) * 250, 250 + i * 80); c.stroke(); }
  drawFace(c, cx, cy + 20, 160, ex, lw, s, variant);
}

/** Body canvas: 512x768 logical. Shoulders at y~40, feet at the bottom. Arms drawn separately. */
/** withLegs=false (all kinds): torso only — legs come from drawThigh/drawShin/drawPelvis. */
export function drawBody(c: CanvasRenderingContext2D, kind: CharacterKind, lw = 8, withLegs = true) {
  const s = SPECS[kind];
  const cx = 256;
  const legW = 28, footY = 734;
  const legs = (col: string) => {
    for (const sd of [-1, 1]) outlined(c, () => c.roundRect(cx + sd * 52 - legW / 2, 440, legW, footY - 440, legW / 2), col, lw);
    for (const sd of [-1, 1]) outlined(c, () => ellipse(c, cx + sd * 60, footY, 40, 20), "#221c1a", lw);
  };
  if (kind === "carrot") {
    legs(INK);
    outlined(c, () => { c.moveTo(cx - 150, 0); c.lineTo(cx + 150, 0); c.quadraticCurveTo(cx + 100, 420, cx, 560); c.quadraticCurveTo(cx - 100, 420, cx - 150, 0); }, s.skin, lw);
    c.strokeStyle = INK; c.lineWidth = Math.max(3, lw * 0.6); c.lineCap = "round";
    for (let i = 0; i < 4; i++) { c.beginPath(); const y = 80 + i * 100, hw = 130 - i * 30; c.moveTo(cx + (i % 2 ? hw - 40 : -hw), y); c.lineTo(cx + (i % 2 ? hw : -hw + 40), y); c.stroke(); }
    return;
  }
  if (kind === "rat" || kind === "ratnt") {
    for (const sd of [-1, 1]) outlined(c, () => ellipse(c, cx + sd * 70, 700, 56, 30), "#f2a7b4", lw);
    if (kind === "rat") outlined(c, () => { c.moveTo(cx + 100, 600); c.bezierCurveTo(cx + 260, 640, cx + 250, 420, cx + 236, 300); c.lineTo(cx + 222, 302); c.bezierCurveTo(cx + 230, 420, cx + 236, 610, cx + 96, 580); c.closePath(); }, "#f2a7b4", lw * 0.8);
    else { outlined(c, () => ellipse(c, cx + 118, 590, 26, 20), "#f2a7b4", lw * 0.8); outlined(c, () => c.rect(cx + 104, 578, 20, 24), "#f4f0e6", lw * 0.5); }
    outlined(c, () => { c.moveTo(cx - 120, 40); c.quadraticCurveTo(cx, 0, cx + 120, 40); c.quadraticCurveTo(cx + 190, 420, cx + 110, 680); c.quadraticCurveTo(cx, 720, cx - 110, 680); c.quadraticCurveTo(cx - 190, 420, cx - 120, 40); c.closePath(); }, s.shirt, lw);
    c.fillStyle = "#c9c9d2"; c.beginPath(); ellipse(c, cx, 420, 80, 190); c.fill();
    return;
  }
  if (s.hoodie) return drawBrunoBody(c, s, lw, withLegs);
  if (withLegs) legs(s.pants); // withLegs=false: articulated rigs (man/person) draw their own legs + shoes (no static legs through clothes)
  // torso (rounded bean) — flat fill, no cel band
  const torso = () => { c.moveTo(cx - 118, 40); c.quadraticCurveTo(cx, 4, cx + 118, 40); c.quadraticCurveTo(cx + 148, 270, cx + 118, 486); c.quadraticCurveTo(cx, 516, cx - 118, 486); c.quadraticCurveTo(cx - 148, 270, cx - 118, 40); c.closePath(); };
  outlined(c, torso, s.shirt, lw);
  c.save(); c.beginPath(); torso(); c.clip();
  const dl = Math.max(3, lw * 0.7);
  if (kind === "pilot") { // jacket zip, fur collar
    line(c, dl, [[cx, 60], [cx, 500]]);
    outlined(c, () => { c.moveTo(cx - 130, 46); c.quadraticCurveTo(cx, 120, cx + 130, 46); c.quadraticCurveTo(cx, 6, cx - 130, 46); }, "#efe6d4", lw);
  }
  if (kind === "operator" || kind === "officer") { outlined(c, () => c.rect(cx - 15, 30, 30, 200), "#2b2b2b", dl); c.fillStyle = "#e9c24a"; for (let i = 0; i < 3; i++) outlined(c, () => ellipse(c, cx + 62, 140 + i * 70, 10, 10), "#e9c24a", dl * 0.6); }
  if (kind === "officer") { outlined(c, () => c.rect(cx - 120, 320, 240, 34), "#2b2b2b", dl); outlined(c, () => c.rect(cx - 20, 318, 40, 38), "#e9c24a", dl * 0.7); }
  if (kind === "newsboy") { outlined(c, () => c.rect(cx - 150, 290, 300, 38), "#6b5b4a", dl); outlined(c, () => { c.moveTo(cx - 118, 40); c.lineTo(cx + 40, 300); c.lineTo(cx + 70, 290); c.lineTo(cx - 80, 30); c.closePath(); }, "#7a5a3a", dl); }
  if (kind === "mum") { outlined(c, () => { c.moveTo(cx - 88, 130); c.lineTo(cx + 88, 130); c.lineTo(cx + 108, 520); c.lineTo(cx - 108, 520); c.closePath(); }, "#f1ead8", dl); }
  if (kind === "official") { // white colonial suit: lapels, tie, buttons
    outlined(c, () => { c.moveTo(cx - 60, 30); c.lineTo(cx, 200); c.lineTo(cx + 60, 30); c.closePath(); }, "#ffffff", dl);
    outlined(c, () => { c.moveTo(cx - 12, 40); c.lineTo(cx + 12, 40); c.lineTo(cx + 16, 190); c.lineTo(cx, 214); c.lineTo(cx - 16, 190); c.closePath(); }, "#2a3f6e", dl * 0.8);
    line(c, dl, [[cx - 60, 30], [cx - 4, 260]]); line(c, dl, [[cx + 60, 30], [cx + 4, 260]]);
    for (let i = 0; i < 3; i++) outlined(c, () => ellipse(c, cx + 22, 290 + i * 60, 9, 9), "#d8cfb4", dl * 0.6);
  }
  if (kind === "inspector") { outlined(c, () => c.rect(cx - 120, 330, 240, 30), "#1c1c22", dl); outlined(c, () => c.rect(cx - 16, 326, 32, 38), "#e9c24a", dl * 0.7); for (let i = 0; i < 4; i++) outlined(c, () => ellipse(c, cx, 90 + i * 60, 10, 10), "#e9c24a", dl * 0.6); }
  if (kind === "drafter") { // brown vest + bow tie + sleeve garters look
    outlined(c, () => { c.moveTo(cx - 120, 60); c.lineTo(cx - 30, 60); c.lineTo(cx, 220); c.lineTo(cx + 30, 60); c.lineTo(cx + 120, 60); c.lineTo(cx + 130, 480); c.lineTo(cx - 130, 480); c.closePath(); }, "#7a5a3a", dl);
    outlined(c, () => { c.moveTo(cx - 34, 36); c.lineTo(cx, 50); c.lineTo(cx + 34, 36); c.lineTo(cx + 34, 70); c.lineTo(cx, 56); c.lineTo(cx - 34, 70); c.closePath(); }, "#8a1e22", dl * 0.7);
    for (let i = 0; i < 3; i++) outlined(c, () => ellipse(c, cx, 260 + i * 60, 8, 8), "#d8c08a", dl * 0.5);
  }
  if (kind === "drafter2") { line(c, dl * 1.4, [[cx - 70, 30], [cx - 60, 480]]); line(c, dl * 1.4, [[cx + 70, 30], [cx + 60, 480]]); outlined(c, () => c.rect(cx - 30, 120, 60, 40), "#f2ead2", dl * 0.6); }
  if (kind === "rival") { // white shirt V + red tie + pocket square
    outlined(c, () => { c.moveTo(cx - 54, 30); c.lineTo(cx, 220); c.lineTo(cx + 54, 30); c.closePath(); }, "#f4f2ec", dl);
    outlined(c, () => { c.moveTo(cx - 12, 40); c.lineTo(cx + 12, 40); c.lineTo(cx + 16, 190); c.lineTo(cx, 214); c.lineTo(cx - 16, 190); c.closePath(); }, "#c4242c", dl * 0.8);
    outlined(c, () => { c.moveTo(cx + 60, 120); c.lineTo(cx + 104, 120); c.lineTo(cx + 96, 100); c.lineTo(cx + 66, 100); c.closePath(); }, "#c4242c", dl * 0.6);
  }
  if (kind === "keeper") outlined(c, () => { c.moveTo(cx - 88, 120); c.lineTo(cx + 88, 120); c.lineTo(cx + 108, 520); c.lineTo(cx - 108, 520); c.closePath(); }, "#f4efe0", dl);
  if (kind === "catcher") { outlined(c, () => c.rect(cx - 150, 330, 300, 24), "#c9a46a", dl); line(c, dl, [[cx - 40, 30], [cx - 10, 330]]); }
  if (kind === "kid") { c.fillStyle = "#f2d36b"; c.fillRect(cx - 160, 180, 320, 40); c.fillRect(cx - 160, 290, 320, 40); }
  c.restore();
  if (kind === "kid") outlined(c, torso, "rgba(0,0,0,0)", lw);
  if (s.scarf) outlined(c, () => { c.moveTo(cx + 20, 56); c.lineTo(cx + 120, 66); c.lineTo(cx + 100, 210); c.lineTo(cx + 60, 200); c.closePath(); }, s.scarf, dl);
}

/** Arm canvas: 256x352 logical. Shoulder pivot = centre of the top cap at (128, 20); the hand at
 *  (128, 292). The cap has NO outline so the sleeve merges with the torso when it rotates. */
export const ARM = { w: 256, h: 352, pivotX: 128, pivotY: 20, ppu: 512 } as const;
export type Hold = "none" | "carrot" | "paper" | "tail" | "lantern" | "sandwich" | "mug" | "point" | "open";
export function drawArm(c: CanvasRenderingContext2D, kind: CharacterKind, lw = 8, holding: Hold = "none") {
  const s = SPECS[kind]; const x = ARM.pivotX, y0 = ARM.pivotY, hy = 292;
  const isCarrot = kind === "carrot";
  const sw = isCarrot ? 10 : 30; // sleeve width (thin stick limbs)
  // sleeve: filled body + only the two long sides and the cuff are inked
  c.fillStyle = isCarrot ? INK : s.shirt; c.beginPath(); c.roundRect(x - sw / 2, y0 - sw / 2, sw, hy - y0 + sw / 2, sw / 2); c.fill();
  if (!isCarrot) { line(c, lw, [[x - sw / 2, y0 + 4], [x - sw / 2, hy - 10]]); line(c, lw, [[x + sw / 2, y0 + 4], [x + sw / 2, hy - 10]]); }
  if (s.hoodie) outlined(c, () => c.roundRect(x - sw / 2 - 3, hy - 44, sw + 6, 26, 6), s.shirtDark, lw * 0.8); // hoodie cuff
  const hand = () => outlined(c, () => ellipse(c, x, hy, 19, 19), isCarrot ? "#ffffff" : s.skin, lw);
  if (holding === "carrot") {
    // a proper carrot gripped in the fist: tapered body pointing out, leaf tuft behind the hand
    const bx = x - 22, by = hy + 4, tx = x + 112, ty = hy - 40; // butt centre -> tip
    const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, r = 21;
    for (let i = -1; i <= 1; i++) { const a = Math.atan2(-uy, -ux) + i * 0.5; outlined(c, () => ellipse(c, bx + Math.cos(a) * 26, by + Math.sin(a) * 26, 22, 8, a), "#3f9a3a", lw * 0.85); }
    outlined(c, () => {
      c.moveTo(bx + nx * r, by + ny * r);
      c.quadraticCurveTo(bx + ux * L * 0.55 + nx * r * 0.75, by + uy * L * 0.55 + ny * r * 0.75, tx, ty);
      c.quadraticCurveTo(bx + ux * L * 0.55 - nx * r * 0.75, by + uy * L * 0.55 - ny * r * 0.75, bx - nx * r, by - ny * r);
      c.arc(bx, by, r, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false);
      c.closePath();
    }, "#f28a1e", lw);
    c.lineWidth = Math.max(2.5, lw * 0.5); c.strokeStyle = INK; c.lineCap = "round";
    for (const [k, sd] of [[0.5, 1], [0.66, -1], [0.8, 1]] as const) { const px = bx + ux * L * k, py = by + uy * L * k, w = r * (1 - k) * 0.9; c.beginPath(); c.moveTo(px + sd * nx * w, py + sd * ny * w); c.lineTo(px + sd * nx * w * 0.2 + ux * 4, py + sd * ny * w * 0.2 + uy * 4); c.stroke(); }
    hand();
    // thumb wrapped over the carrot
    outlined(c, () => ellipse(c, x + 10, hy - 12, 9, 12, 0.6), isCarrot ? "#ffffff" : s.skin, lw * 0.8);
  } else if (holding === "paper") {
    c.save(); c.translate(x + 46, hy - 10); c.rotate(-0.18);
    outlined(c, () => c.rect(-34, -56, 92, 112), "#f1ecdc", lw);
    c.fillStyle = "#222"; c.fillRect(-24, -44, 72, 14);
    c.fillStyle = "#8a8578"; for (let i = 0; i < 5; i++) c.fillRect(-24, -20 + i * 13, i % 2 ? 50 : 72, 5);
    c.restore(); hand();
  } else if (holding === "tail") { // a single rat tail dangling from the fist
    outlined(c, () => { c.moveTo(x - 4, hy); c.bezierCurveTo(x + 30, hy + 30, x - 30, hy + 50, x + 6, hy + 58); c.lineTo(x + 10, hy + 56); c.bezierCurveTo(x - 20, hy + 46, x + 40, hy + 28, x + 6, hy - 2); c.closePath(); }, "#f2a7b4", lw * 0.7);
    hand();
  } else if (holding === "lantern") {
    line(c, Math.max(3, lw * 0.6), [[x, hy], [x, hy + 22]]);
    outlined(c, () => c.rect(x - 22, hy + 22, 44, 34), "#ffd77a", lw * 0.8);
    outlined(c, () => c.rect(x - 26, hy + 18, 52, 8), "#3a3a3a", lw * 0.6);
    hand();
  } else if (holding === "sandwich") { // triangle toast sandwich: bread, lettuce, cheese
    c.save(); c.translate(x + 30, hy - 16); c.rotate(-0.3);
    outlined(c, () => { c.moveTo(-30, 30); c.lineTo(50, 30); c.lineTo(10, -40); c.closePath(); }, "#f0c87a", lw);
    c.fillStyle = "#5ab84a"; c.fillRect(-26, 22, 72, 7); c.fillStyle = "#ffd84a"; c.fillRect(-22, 14, 60, 6);
    line(c, Math.max(2.5, lw * 0.5), [[-26, 22], [46, 22]]); c.restore(); hand();
  } else if (holding === "mug") {
    outlined(c, () => c.roundRect(x - 4, hy - 46, 52, 56, 8), "#f4f1ea", lw);
    c.lineWidth = lw; c.strokeStyle = INK; c.beginPath(); c.arc(x + 54, hy - 18, 14, -1.4, 1.4); c.stroke();
    c.fillStyle = "#d02a2a"; c.fillRect(x + 4, hy - 30, 36, 10); hand();
  } else if (holding === "point") { // fist with the index finger pointing along the arm (away from the shoulder)
    outlined(c, () => c.roundRect(x - 7, hy, 14, 50, 7), isCarrot ? "#ffffff" : s.skin, lw * 0.85);
    hand();
    c.fillStyle = isCarrot ? "#ffffff" : s.skin; c.beginPath(); c.roundRect(x - 7 + lw * 0.45, hy + 4, 14 - lw * 0.9, 16, 4); c.fill(); // merge finger root into the fist
    outlined(c, () => ellipse(c, x + 13, hy - 6, 8, 11, 0.5), isCarrot ? "#ffffff" : s.skin, lw * 0.75); // thumb
  } else if (holding === "open") { // open palm with four spread fingers + thumb (wave / stop / shrug)
    const sk = isCarrot ? "#ffffff" : s.skin;
    for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.3; c.save(); c.translate(x + Math.sin(a) * 14, hy + 8); c.rotate(-a); outlined(c, () => c.roundRect(-6.5, 0, 13, 34 - Math.abs(i - 1.5) * 4, 6.5), sk, lw * 0.8); c.restore(); }
    c.save(); c.translate(x + 18, hy - 6); c.rotate(-1.0); outlined(c, () => c.roundRect(-6, 0, 12, 26, 6), sk, lw * 0.8); c.restore();
    outlined(c, () => ellipse(c, x, hy, 21, 19), sk, lw);
  } else hand();
}

// ------------------------------------------------------------------------------------------------
// SEPARATE LEGS (Bruno kinds = specs with a hoodie). Drawn in BODY canvas coordinates (cx = 256,
// 512 px per unit) so that, at rest, pelvis + 2 thighs + 2 shins + the leg-less body reproduce the
// old one-piece body exactly. Only the RIGHT leg is drawn; the left one is the mirrored mesh.
//   thigh = one wide yellow shorts leg (outer side, hem, inner split), pivot at the hip
//   shin  = skin shin + red sneaker with white sole, pivot at the knee (top cap hidden in the shorts)
//   pelvis = shorts seat behind the thighs (only visible when the legs spread / the torso leans)
/** canvas rects in body coords: [x0, y0, w, h]; pivots in body coords */
export const LEG = {
  thigh: [232, 380, 196, 262] as const, hip: [312, 470] as const,
  shin: [262, 546, 136, 222] as const, knee: [308, 596] as const,
  pelvis: [130, 386, 252, 150] as const,
  ppu: 512,
};
export const hasLegs = (kind: CharacterKind) => !!SPECS[kind].hoodie;
export function drawThigh(c: CanvasRenderingContext2D, kind: CharacterKind, lw = 8) {
  const s = SPECS[kind], cx = 256, dl = Math.max(3, lw * 0.7);
  c.save(); c.translate(-LEG.thigh[0], -LEG.thigh[1]);
  const top = 392, ox = (y: number) => cx + 116 + (y - 430) * 24 / 180; // outer side, same line as the old shorts
  c.beginPath(); c.moveTo(cx - 12, top); c.lineTo(ox(top), top); c.lineTo(cx + 140, 610); c.lineTo(cx + 12, 616); c.lineTo(cx, 520); c.lineTo(cx, 506); c.lineTo(cx - 12, 494); c.closePath();
  c.fillStyle = s.shorts!; c.fill();
  // ink only on the visible edges: outer side, hem, inner split up to the crotch
  c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = "round"; c.lineCap = "round";
  c.beginPath(); c.moveTo(ox(top), top); c.lineTo(cx + 140, 610); c.lineTo(cx + 12, 616); c.lineTo(cx, 520); c.stroke();
  line(c, dl * 0.8, [[cx + 96, 590], [cx + 30, 596]]);
  c.restore();
}
export function drawShin(c: CanvasRenderingContext2D, kind: CharacterKind, lw = 8) {
  const s = SPECS[kind], cx = 256, footY = 728, legW = 28, sd = 1;
  c.save(); c.translate(-LEG.shin[0], -LEG.shin[1]);
  outlined(c, () => c.roundRect(cx + sd * 52 - legW / 2, 560, legW, footY - 560, legW / 2), s.skin, lw);
  if (s.socks) { outlined(c, () => c.roundRect(cx + sd * 52 - legW / 2 - 3, 640, legW + 6, footY - 640, 8), s.socks, lw); line(c, Math.max(3, lw * 0.7) * 0.8, [[cx + sd * 52 - legW / 2, 656], [cx + sd * 52 + legW / 2, 656]]); }
  outlined(c, () => { c.moveTo(cx + sd * 30, footY - 24); c.quadraticCurveTo(cx + sd * 64, footY - 40, cx + sd * 104, footY - 6); c.lineTo(cx + sd * 104, footY + 10); c.lineTo(cx + sd * 22, footY + 10); c.closePath(); }, s.shoes!, lw);
  outlined(c, () => c.roundRect(Math.min(cx + sd * 20, cx + sd * 108), footY + 6, 88, 18, 8), "#ffffff", lw * 0.8);
  c.restore();
}
export function drawPelvis(c: CanvasRenderingContext2D, kind: CharacterKind, lw = 8) {
  const s = SPECS[kind], cx = 256;
  c.save(); c.translate(-LEG.pelvis[0], -LEG.pelvis[1]);
  outlined(c, () => c.roundRect(cx - 110, 398, 220, 118, [8, 8, 54, 54]), s.shorts!, lw);
  c.restore();
}

/** Bruno body: skin legs, red sneakers, wide yellow knee shorts, red hoodie (no hood) with a big yellow "?" + kangaroo pocket. */
function drawBrunoBody(c: CanvasRenderingContext2D, s: Spec, lw: number, withLegs = true) {
  const cx = 256, footY = 728, legW = 28, dl = Math.max(3, lw * 0.7);
  if (withLegs) {
  for (const sd of [-1, 1]) outlined(c, () => c.roundRect(cx + sd * 52 - legW / 2, 560, legW, footY - 560, legW / 2), s.skin, lw);
  for (const sd of [-1, 1]) { // sneakers: red upper, white sole, white toe cap
    outlined(c, () => { c.moveTo(cx + sd * 30, footY - 24); c.quadraticCurveTo(cx + sd * 64, footY - 40, cx + sd * 104, footY - 6); c.lineTo(cx + sd * 104, footY + 10); c.lineTo(cx + sd * 22, footY + 10); c.closePath(); }, s.shoes!, lw);
    outlined(c, () => c.roundRect(Math.min(cx + sd * 20, cx + sd * 108), footY + 6, 88, 18, 8), "#ffffff", lw * 0.8);
  }
  // wide knee shorts: flared legs with a centre split
  outlined(c, () => { c.moveTo(cx - 116, 430); c.lineTo(cx + 116, 430); c.lineTo(cx + 140, 610); c.lineTo(cx + 12, 616); c.lineTo(cx, 520); c.lineTo(cx - 12, 616); c.lineTo(cx - 140, 610); c.closePath(); }, s.shorts!, lw);
  line(c, dl * 0.8, [[cx - 96, 590], [cx - 30, 596]]); line(c, dl * 0.8, [[cx + 96, 590], [cx + 30, 596]]);
  }
  const torso = () => { c.moveTo(cx - 124, 40); c.quadraticCurveTo(cx, 2, cx + 124, 40); c.quadraticCurveTo(cx + 156, 270, cx + 128, 478); c.quadraticCurveTo(cx, 500, cx - 128, 478); c.quadraticCurveTo(cx - 156, 270, cx - 124, 40); c.closePath(); };
  outlined(c, torso, s.shirt, lw);
  c.save(); c.beginPath(); torso(); c.clip();
  c.fillStyle = s.shirtDark; c.fillRect(cx - 170, 446, 340, 60); line(c, dl * 0.8, [[cx - 170, 446], [cx + 170, 446]]); // rib hem
  if (!s.jersey) outlined(c, () => { c.moveTo(cx - 76, 300); c.lineTo(cx + 76, 300); c.lineTo(cx + 104, 420); c.lineTo(cx - 104, 420); c.closePath(); }, s.shirtDark, dl); // kangaroo pocket
  else { c.fillStyle = s.shirtDark; c.fillRect(cx - 170, 30, 30, 460); c.fillRect(cx + 140, 30, 30, 460); } // kit: blue side panels
  outlined(c, () => { c.moveTo(cx - 52, 38); c.quadraticCurveTo(cx, 78, cx + 52, 38); }, s.shirtDark, dl); // crew neck rib
  c.restore();
  if (s.jersey) { // kit number on the chest (part of the shirt: drawn with the torso, moves with it)
    c.save(); c.font = "900 italic 190px Montserrat, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
    c.lineWidth = 18; c.strokeStyle = INK; c.strokeText(s.jersey, cx, 250); c.fillStyle = s.numCol || s.shirtDark; c.fillText(s.jersey, cx, 250); c.restore();
    return;
  }
  // the "?" : thick yellow stroke over a thicker black one
  const q = (w: number, col: string) => { c.lineWidth = w; c.strokeStyle = col; c.lineCap = "round"; c.lineJoin = "round";
    c.beginPath(); c.arc(cx, 150, 46, Math.PI * 1.08, Math.PI * 2.32); c.quadraticCurveTo(cx - 2, 200, cx, 226); c.stroke(); };
  q(40 + lw * 2, INK); q(40, s.hoodie!);
  outlined(c, () => ellipse(c, cx, 270, 21, 21), s.hoodie!, lw);
}
