// CHARACTERS (drawing) — owned by the "characters" agent.
// Flat comic characters drawn with Canvas2D: thick black outline, flat fills, one soft
// cel shadow. Head and body are separate textures so faces can be swapped per frame.

export const EXPRESSIONS = [
  "smile", "grin", "smug", "neutral", "talk", "surprised", "worried", "scared", "shocked", "stunned",
] as const; // 10 faces: from smile to stunned (ошеломление)
export type Expression = (typeof EXPRESSIONS)[number];

export type CharacterKind = "pilot" | "operator" | "newsboy" | "mum" | "kid" | "officer" | "carrot";

export type Spec = {
  skin: string; hair: string; hairStyle: "short" | "bob" | "spiky" | "none" | "bun";
  shirt: string; shirtDark: string; pants: string;
  hat?: "flight" | "cap" | "beret" | "tophat" | "none";
  goggles?: boolean; moustache?: boolean; glasses?: boolean; scarf?: string;
};

export const SPECS: Record<CharacterKind, Spec> = {
  pilot:    { skin: "#f6d2b0", hair: "#5a3a22", hairStyle: "short", shirt: "#8a5a35", shirtDark: "#6a4126", pants: "#4a5466", hat: "flight", goggles: true, scarf: "#f2f2ea" },
  operator: { skin: "#f3c9a4", hair: "#2f241d", hairStyle: "short", shirt: "#5e7391", shirtDark: "#465a76", pants: "#3c4658", hat: "none", glasses: true },
  newsboy:  { skin: "#f7d7b8", hair: "#b8642d", hairStyle: "spiky", shirt: "#e8e1cf", shirtDark: "#c9bfa6", pants: "#5b4a3a", hat: "cap" },
  mum:      { skin: "#f6d0ae", hair: "#7a3b22", hairStyle: "bun", shirt: "#c4475a", shirtDark: "#9e3446", pants: "#c4475a", hat: "none" },
  kid:      { skin: "#f9dcc0", hair: "#e0b25a", hairStyle: "bob", shirt: "#3f8f6b", shirtDark: "#2f7255", pants: "#3a4a68", hat: "none" },
  officer:  { skin: "#f2c8a2", hair: "#c9c9c9", hairStyle: "short", shirt: "#5b6b8c", shirtDark: "#46557a", pants: "#46557a", hat: "beret", moustache: true },
  carrot:   { skin: "#f28a1e", hair: "#3f9a3a", hairStyle: "none", shirt: "#f28a1e", shirtDark: "#d06d0d", pants: "#d06d0d", hat: "tophat", glasses: true },
};

const INK = "#141414";

function outlined(c: CanvasRenderingContext2D, path: () => void, fill: string, lw: number) {
  c.beginPath(); path(); c.fillStyle = fill; c.fill();
  c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = "round"; c.lineCap = "round"; c.stroke();
}
function ellipse(c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot = 0) {
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
}

/** Head canvas: 512x512, head circle centred at (256, 280), radius ~190. */
export function drawHead(c: CanvasRenderingContext2D, kind: CharacterKind, ex: Expression, lw = 16) {
  const s = SPECS[kind]; c.clearRect(0, 0, 512, 512);
  const cx = 256, cy = 290, R = 180;
  if (kind === "carrot") return drawCarrotHead(c, ex, lw);
  // back hair
  if (s.hairStyle === "bob") outlined(c, () => { c.moveTo(cx - R - 18, cy + 40); c.quadraticCurveTo(cx - R - 30, cy - R - 20, cx, cy - R - 26); c.quadraticCurveTo(cx + R + 30, cy - R - 20, cx + R + 18, cy + 40); c.closePath(); }, s.hair, lw);
  if (s.hairStyle === "bun") outlined(c, () => ellipse(c, cx, cy - R - 20, 62, 50), s.hair, lw);
  // head + ears
  outlined(c, () => ellipse(c, cx - R + 4, cy + 20, 30, 40), s.skin, lw);
  outlined(c, () => ellipse(c, cx + R - 4, cy + 20, 30, 40), s.skin, lw);
  outlined(c, () => ellipse(c, cx, cy, R, R * 0.98), s.skin, lw);
  // soft cel shadow under hairline (one tone darker), clipped to head
  c.save(); c.beginPath(); ellipse(c, cx, cy, R - lw / 2, R * 0.98 - lw / 2); c.clip();
  c.fillStyle = "rgba(180,90,60,0.16)"; c.beginPath(); ellipse(c, cx + 70, cy + 70, R, R); c.fill();
  c.restore();
  // front hair / hats
  if (s.hairStyle === "short") outlined(c, () => { c.moveTo(cx - R + 6, cy - 30); c.quadraticCurveTo(cx - R + 10, cy - R - 10, cx, cy - R - 8); c.quadraticCurveTo(cx + R - 10, cy - R - 10, cx + R - 6, cy - 30); c.quadraticCurveTo(cx + 60, cy - 120, cx - 20, cy - 100); c.quadraticCurveTo(cx - 90, cy - 90, cx - R + 6, cy - 30); }, s.hair, lw);
  if (s.hairStyle === "spiky") outlined(c, () => { c.moveTo(cx - R + 4, cy - 40); for (let i = 0; i <= 8; i++) { const a = Math.PI + (i / 8) * Math.PI; const r2 = i % 2 ? R + 34 : R - 10; c.lineTo(cx + Math.cos(a) * r2, cy - 20 + Math.sin(a) * r2); } c.lineTo(cx + R - 4, cy - 40); c.quadraticCurveTo(cx, cy - 110, cx - R + 4, cy - 40); }, s.hair, lw);
  if (s.hairStyle === "bob" || s.hairStyle === "bun") outlined(c, () => { c.moveTo(cx - R + 2, cy - 10); c.quadraticCurveTo(cx - R + 10, cy - R - 12, cx, cy - R - 10); c.quadraticCurveTo(cx + R - 10, cy - R - 12, cx + R - 2, cy - 10); c.quadraticCurveTo(cx + 40, cy - 110, cx - 40, cy - 95); c.quadraticCurveTo(cx - 120, cy - 70, cx - R + 2, cy - 10); }, s.hair, lw);
  if (s.hat === "flight") {
    outlined(c, () => { c.moveTo(cx - R - 8, cy + 30); c.quadraticCurveTo(cx - R - 14, cy - R - 24, cx, cy - R - 22); c.quadraticCurveTo(cx + R + 14, cy - R - 24, cx + R + 8, cy + 30); c.lineTo(cx + R - 30, cy + 40); c.quadraticCurveTo(cx + R - 30, cy - 70, cx, cy - 80); c.quadraticCurveTo(cx - R + 30, cy - 70, cx - R + 30, cy + 40); c.closePath(); }, "#7b4b2a", lw);
    outlined(c, () => ellipse(c, cx - R + 10, cy + 30, 34, 46), "#6a3f22", lw);
    outlined(c, () => ellipse(c, cx + R - 10, cy + 30, 34, 46), "#6a3f22", lw);
    if (s.goggles) { // goggles pushed up on forehead
      outlined(c, () => c.rect(cx - 120, cy - 128, 240, 22), "#3b3b3b", lw * 0.7);
      outlined(c, () => ellipse(c, cx - 62, cy - 118, 50, 40), "#9fd6e8", lw);
      outlined(c, () => ellipse(c, cx + 62, cy - 118, 50, 40), "#9fd6e8", lw);
      c.fillStyle = "rgba(255,255,255,0.8)"; c.beginPath(); ellipse(c, cx - 76, cy - 130, 14, 9, -0.5); ellipse(c, cx + 48, cy - 130, 14, 9, -0.5); c.fill();
    }
  }
  if (s.hat === "cap") outlined(c, () => { c.moveTo(cx - R - 4, cy - 50); c.quadraticCurveTo(cx - R, cy - R - 40, cx + 10, cy - R - 36); c.quadraticCurveTo(cx + R + 10, cy - R - 30, cx + R + 70, cy - 60); c.lineTo(cx - R - 4, cy - 50); }, "#6b5b4a", lw);
  if (s.hat === "beret") outlined(c, () => ellipse(c, cx - 20, cy - R + 10, R * 0.95, 60, -0.12), "#2f3a55", lw);
  drawFace(c, cx, cy + 20, R, ex, lw, s);
}

function drawFace(c: CanvasRenderingContext2D, cx: number, cy: number, R: number, ex: Expression, lw: number, s: Spec) {
  const ey = cy - 10, ex1 = cx - 62, ex2 = cx + 62;
  // eyes
  const eye = (x: number, w: number, h: number, pupil: number, look = 0, lid = 0) => {
    outlined(c, () => ellipse(c, x, ey, w, h), "#ffffff", lw * 0.8);
    c.fillStyle = INK; c.beginPath(); ellipse(c, x + look, ey + 4, pupil, pupil * 1.1); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); ellipse(c, x + look - pupil * 0.35, ey - pupil * 0.3, pupil * 0.3, pupil * 0.3); c.fill();
    if (lid > 0) { c.save(); c.beginPath(); ellipse(c, x, ey, w, h); c.clip(); c.fillStyle = s.skin; c.fillRect(x - w - 4, ey - h - 4, 2 * w + 8, (2 * h + 8) * lid); c.restore();
      c.lineWidth = lw * 0.8; c.strokeStyle = INK; c.beginPath(); c.moveTo(x - w, ey - h + (2 * h) * lid); c.lineTo(x + w, ey - h + (2 * h) * lid); c.stroke(); }
  };
  const closedArc = (x: number, up: boolean) => { c.lineWidth = lw; c.strokeStyle = INK; c.lineCap = "round"; c.beginPath(); c.arc(x, ey + (up ? 12 : -6), 28, up ? Math.PI * 1.15 : Math.PI * 0.15, up ? Math.PI * 1.85 : Math.PI * 0.85); c.stroke(); };
  const brow = (x: number, ang: number, dy = 0) => { c.save(); c.translate(x, ey - 62 + dy); c.rotate(ang); c.fillStyle = INK; c.beginPath(); c.roundRect(-34, -8, 68, 16, 8); c.fill(); c.restore(); };
  const mouth = (kind: string) => {
    const my = cy + 92;
    c.lineWidth = lw; c.strokeStyle = INK; c.lineCap = "round";
    if (kind === "smile") { c.beginPath(); c.arc(cx, my - 30, 50, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); }
    if (kind === "flat") { c.beginPath(); c.moveTo(cx - 32, my); c.lineTo(cx + 32, my); c.stroke(); }
    if (kind === "smug") { c.beginPath(); c.moveTo(cx - 30, my + 4); c.quadraticCurveTo(cx + 10, my + 14, cx + 46, my - 12); c.stroke(); }
    if (kind === "grin") outlined(c, () => { c.moveTo(cx - 66, my - 18); c.quadraticCurveTo(cx, my - 6, cx + 66, my - 18); c.quadraticCurveTo(cx + 50, my + 60, cx, my + 62); c.quadraticCurveTo(cx - 50, my + 60, cx - 66, my - 18); }, "#7a1f22", lw);
    if (kind === "grin") { c.fillStyle = "#fff"; c.fillRect(cx - 52, my - 14, 104, 16); }
    if (kind === "talk") outlined(c, () => ellipse(c, cx, my + 8, 30, 24), "#7a1f22", lw);
    if (kind === "o") outlined(c, () => ellipse(c, cx, my + 14, 26, 34), "#7a1f22", lw);
    if (kind === "big") outlined(c, () => ellipse(c, cx, my + 22, 46, 56), "#7a1f22", lw);
    if (kind === "wobble") { c.beginPath(); c.moveTo(cx - 44, my + 6); for (let i = 1; i <= 6; i++) c.lineTo(cx - 44 + i * 14.6, my + (i % 2 ? -8 : 6)); c.stroke(); }
    if (kind === "big" || kind === "o" || kind === "talk") { c.fillStyle = "#e86a6a"; c.beginPath(); ellipse(c, cx, my + (kind === "big" ? 52 : kind === "o" ? 34 : 20), kind === "big" ? 26 : 14, kind === "big" ? 14 : 7); c.fill(); }
  };
  const sweat = (x: number, y: number) => outlined(c, () => { c.moveTo(x, y - 30); c.quadraticCurveTo(x + 22, y + 4, x, y + 14); c.quadraticCurveTo(x - 22, y + 4, x, y - 30); }, "#8fd3ff", lw * 0.6);
  const blush = () => { c.fillStyle = "rgba(240,110,110,0.35)"; c.beginPath(); ellipse(c, cx - 110, cy + 50, 30, 16); ellipse(c, cx + 110, cy + 50, 30, 16); c.fill(); };
  switch (ex) {
    case "smile": closedArc(ex1, true); closedArc(ex2, true); brow(ex1, -0.1); brow(ex2, 0.1); mouth("smile"); blush(); break;
    case "grin": eye(ex1, 34, 40, 15); eye(ex2, 34, 40, 15); brow(ex1, -0.15, -6); brow(ex2, 0.15, -6); mouth("grin"); blush(); break;
    case "smug": eye(ex1, 34, 36, 14, 6, 0.5); eye(ex2, 34, 36, 14, 6, 0.5); brow(ex1, 0.12, 6); brow(ex2, -0.25, -6); mouth("smug"); break;
    case "neutral": eye(ex1, 32, 38, 14); eye(ex2, 32, 38, 14); brow(ex1, 0); brow(ex2, 0); mouth("flat"); break;
    case "talk": eye(ex1, 32, 38, 14); eye(ex2, 32, 38, 14); brow(ex1, -0.08, -4); brow(ex2, 0.08, -4); mouth("talk"); break;
    case "surprised": eye(ex1, 38, 46, 12); eye(ex2, 38, 46, 12); brow(ex1, -0.2, -20); brow(ex2, 0.2, -20); mouth("o"); break;
    case "worried": eye(ex1, 32, 38, 13); eye(ex2, 32, 38, 13); brow(ex1, 0.35, -6); brow(ex2, -0.35, -6); mouth("wobble"); sweat(cx + R - 40, cy - 90); break;
    case "scared": eye(ex1, 40, 48, 9); eye(ex2, 40, 48, 9); brow(ex1, 0.4, -18); brow(ex2, -0.4, -18); mouth("wobble"); sweat(cx + R - 40, cy - 90); sweat(cx - R + 50, cy - 70); break;
    case "shocked": eye(ex1, 44, 52, 7); eye(ex2, 44, 52, 7); brow(ex1, -0.3, -28); brow(ex2, 0.3, -28); mouth("big"); break;
    case "stunned": eye(ex1, 48, 56, 5); eye(ex2, 48, 56, 5); brow(ex1, -0.45, -34); brow(ex2, 0.45, -34); mouth("big"); sweat(cx + R - 30, cy - 100);
      c.lineWidth = lw * 0.7; c.strokeStyle = INK; for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * 0.5; c.beginPath(); c.moveTo(cx + Math.cos(a) * (R + 40), cy - 60 + Math.sin(a) * (R + 40)); c.lineTo(cx + Math.cos(a) * (R + 80), cy - 60 + Math.sin(a) * (R + 80)); c.stroke(); }
      break;
  }
  if (s.glasses) { c.lineWidth = lw * 0.6; c.strokeStyle = INK; c.beginPath(); ellipse(c, ex1, ey, 50, 50); c.moveTo(ex1 + 50, ey); c.lineTo(ex2 - 50, ey); ellipse(c, ex2, ey, 50, 50); c.stroke(); }
  if (s.moustache) outlined(c, () => { c.moveTo(cx, cy + 62); c.quadraticCurveTo(cx - 70, cy + 40, cx - 96, cy + 80); c.quadraticCurveTo(cx - 40, cy + 76, cx, cy + 70); c.quadraticCurveTo(cx + 40, cy + 76, cx + 96, cy + 80); c.quadraticCurveTo(cx + 70, cy + 40, cx, cy + 62); }, s.hair, lw * 0.7);
}

function drawCarrotHead(c: CanvasRenderingContext2D, ex: Expression, lw: number) {
  const s = SPECS.carrot; const cx = 256, cy = 300;
  // leaves
  for (let i = -1; i <= 1; i++) outlined(c, () => ellipse(c, cx + i * 40, 90, 26, 70, i * 0.4), s.hair, lw);
  // top hat
  outlined(c, () => c.rect(cx - 90, 40, 180, 110), "#222", lw);
  outlined(c, () => c.rect(cx - 140, 140, 280, 26), "#222", lw);
  c.fillStyle = "#c33"; c.fillRect(cx - 82, 118, 164, 18);
  outlined(c, () => { c.moveTo(cx - 170, 180); c.quadraticCurveTo(cx, 150, cx + 170, 180); c.lineTo(cx + 150, 512); c.lineTo(cx - 150, 512); c.closePath(); }, s.skin, lw);
  c.strokeStyle = "rgba(150,70,0,0.5)"; c.lineWidth = 6; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(cx - 140 + (i % 2) * 220, 250 + i * 60); c.lineTo(cx - 90 + (i % 2) * 220, 250 + i * 60); c.stroke(); }
  drawFace(c, cx, cy + 20, 160, ex, lw, s);
}

/** Body canvas: 512x768. Shoulders at y~60, feet at bottom. Arms drawn separately. */
export function drawBody(c: CanvasRenderingContext2D, kind: CharacterKind, lw = 16) {
  const s = SPECS[kind]; c.clearRect(0, 0, 512, 768);
  const cx = 256;
  if (kind === "carrot") {
    outlined(c, () => { c.moveTo(cx - 150, 0); c.lineTo(cx + 150, 0); c.quadraticCurveTo(cx + 100, 420, cx, 560); c.quadraticCurveTo(cx - 100, 420, cx - 150, 0); }, s.skin, lw);
    outlined(c, () => c.rect(cx - 70, 540, 22, 200), INK, 4); outlined(c, () => c.rect(cx + 48, 540, 22, 200), INK, 4);
    outlined(c, () => ellipse(c, cx - 70, 742, 44, 18), INK, 4); outlined(c, () => ellipse(c, cx + 70, 742, 44, 18), INK, 4);
    return;
  }
  // legs (stick legs, like the reference style)
  outlined(c, () => c.roundRect(cx - 70, 470, 40, 250, 18), s.pants, lw);
  outlined(c, () => c.roundRect(cx + 30, 470, 40, 250, 18), s.pants, lw);
  outlined(c, () => ellipse(c, cx - 62, 728, 52, 26), "#2a2220", lw);
  outlined(c, () => ellipse(c, cx + 62, 728, 52, 26), "#2a2220", lw);
  // torso (rounded bean)
  outlined(c, () => { c.moveTo(cx - 120, 40); c.quadraticCurveTo(cx, 0, cx + 120, 40); c.quadraticCurveTo(cx + 150, 280, cx + 120, 500); c.quadraticCurveTo(cx, 530, cx - 120, 500); c.quadraticCurveTo(cx - 150, 280, cx - 120, 40); }, s.shirt, lw);
  // cel shadow on right side
  c.save(); c.beginPath(); c.moveTo(cx - 120, 40); c.quadraticCurveTo(cx, 0, cx + 120, 40); c.quadraticCurveTo(cx + 150, 280, cx + 120, 500); c.quadraticCurveTo(cx, 530, cx - 120, 500); c.quadraticCurveTo(cx - 150, 280, cx - 120, 40); c.clip();
  c.fillStyle = s.shirtDark; c.beginPath(); ellipse(c, cx + 170, 300, 120, 320); c.fill(); c.restore();
  if (kind === "pilot") { // jacket zip, fur collar
    c.strokeStyle = INK; c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(cx, 60); c.lineTo(cx, 500); c.stroke();
    outlined(c, () => { c.moveTo(cx - 130, 50); c.quadraticCurveTo(cx, 120, cx + 130, 50); c.quadraticCurveTo(cx, 10, cx - 130, 50); }, "#efe6d4", lw);
  }
  if (kind === "operator" || kind === "officer") { outlined(c, () => c.rect(cx - 16, 40, 32, 200), "#2b2b2b", lw * 0.5); c.fillStyle = "#e9c24a"; for (let i = 0; i < 3; i++) { c.beginPath(); ellipse(c, cx + 60, 140 + i * 70, 9, 9); c.fill(); } }
  if (kind === "newsboy") { outlined(c, () => c.rect(cx - 140, 280, 280, 40), "#6b5b4a", lw * 0.6); }
  if (kind === "mum") { outlined(c, () => { c.moveTo(cx - 90, 120); c.lineTo(cx + 90, 120); c.lineTo(cx + 110, 480); c.lineTo(cx - 110, 480); c.closePath(); }, "#f1ead8", lw * 0.8); }
  if (s.scarf) outlined(c, () => { c.moveTo(cx + 20, 60); c.lineTo(cx + 120, 70); c.lineTo(cx + 100, 210); c.lineTo(cx + 60, 200); c.closePath(); }, s.scarf, lw * 0.8);
}

/** Arm canvas: 128x320, shoulder at top centre, hand at bottom. */
export function drawArm(c: CanvasRenderingContext2D, kind: CharacterKind, lw = 14, holding: "none" | "carrot" | "paper" = "none") {
  const s = SPECS[kind]; c.clearRect(0, 0, 128, 320);
  const sleeve = kind === "carrot" ? INK : s.shirt;
  if (kind === "carrot") { outlined(c, () => c.roundRect(54, 10, 20, 250, 10), INK, 2); }
  else outlined(c, () => c.roundRect(40, 8, 48, 250, 22), sleeve, lw);
  outlined(c, () => ellipse(c, 64, 272, 34, 34), kind === "carrot" ? "#fff" : s.skin, lw);
  if (holding === "carrot") { outlined(c, () => { c.moveTo(40, 250); c.lineTo(110, 230); c.lineTo(64, 316); c.closePath(); }, "#f28a1e", lw * 0.7); }
}
