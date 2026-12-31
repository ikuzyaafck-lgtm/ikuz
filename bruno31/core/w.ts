// WURST (drawing) — owned by the wurst agent.
// Wurst, Bruno's female dachshund sidekick: flat comic cut-out parts drawn with Canvas2D in the SAME
// style as characters/draw.ts (pure black ink, flat fills, no cel shading, dot eyes with a highlight).
//
// Every part is drawn in WORLD UNITS with Y UP, origin = the part's pivot (see PartBox). The caller
// sets up the canvas transform (partCanvas below does it). `lw` = outline width in world units;
// Wurst.tsx picks it per render from the on-screen size (same approach as Character.tsx).
// Side view, facing +x (right). Ground at y = 0, root x = 0 under the middle of the body.

export const WURST_EXPRESSIONS = [
  "neutral", "happy", "bark", "scared", "surprised", "proud", "sulky", "sly", "sleepy", "dizzy", "listening",
] as const;
export type WurstExpression = (typeof WURST_EXPRESSIONS)[number];
/** per-frame micro variants: blink, half-open bark (for "wuff" flaps), mouth holding a cap */
export type WurstFaceVariant = "base" | "blink" | "half" | "hold";

export type WurstSpec = {
  fur: string; furFar: string; furLight: string; earCol: string; earFar: string; nose: string;
  collar: string; collarDark: string; tag: string; cap: string; capDark: string;
  /** half body length (chest-rump), body height, leg length (ground -> belly) */
  bl: number; bh: number; leg: number;
  /** cranium radius, snout length (from cranium centre to nose tip), snout height at the base */
  headR: number; snout: number; snoutH: number;
  /** eye scale, ear length, ear width */
  eye: number; earLen: number; earW: number;
  /** leg thickness, tail length */
  legW: number; tail: number;
  /** optional outfit (part of the body): shirt colour, trim colour, chest mark colour */
  shirt?: string; shirtTrim?: string; shirtMark?: string;
  /** other dogs (not Wurst): no cap */
  noCap?: boolean;
};

const BASE: Omit<WurstSpec, "bl" | "bh" | "leg" | "headR" | "snout" | "snoutH" | "eye" | "earLen" | "earW" | "legW" | "tail"> = {
  fur: "#b8622c", furFar: "#8f4a20", furLight: "#e3a46a", earCol: "#8a4419", earFar: "#6a3212", nose: "#1a1210",
  collar: "#e0302a", collarDark: "#b82220", tag: "#ffd21e", cap: "#e0302a", capDark: "#b32620",
};
/** three close design variants (design sheet); "wurst" = the chosen one */
export const WURST_SPECS = {
  // A: classic proportions, smaller eyes
  wurst_a: { ...BASE, bl: 0.43, bh: 0.25, leg: 0.12, headR: 0.13, snout: 0.235, snoutH: 0.115, eye: 1.0, earLen: 0.21, earW: 0.11, legW: 0.075, tail: 0.24 },
  // B: big head, big eyes, short snout, huge ears (cute)
  wurst_b: { ...BASE, bl: 0.42, bh: 0.25, leg: 0.11, headR: 0.155, snout: 0.2, snoutH: 0.12, eye: 1.3, earLen: 0.25, earW: 0.125, legW: 0.08, tail: 0.24 },
  // C: extra-long sausage on tiny legs, medium head
  wurst_c: { ...BASE, bl: 0.5, bh: 0.24, leg: 0.09, headR: 0.145, snout: 0.215, snoutH: 0.115, eye: 1.18, earLen: 0.24, earW: 0.12, legW: 0.08, tail: 0.25 },
  // FINAL (picked from the sheet: C's long body + tiny legs, B's big eyes/ears)
  // OUTFIT VARIANT (approved by Kuzya 2026-12-30): tiny FC Blitz shirt, drawn as part of the body
  wurst_kit: { ...BASE, bl: 0.48, bh: 0.245, leg: 0.1, headR: 0.165, snout: 0.2, snoutH: 0.118, eye: 1.25, earLen: 0.25, earW: 0.125, legW: 0.08, tail: 0.25, shirt: "#f4f6fb", shirtTrim: "#1f56c8", shirtMark: "#ffd23f" },
  // OTHER DOG (V2, Kuzya 31.12): Frau Meyer's little dog — white/grey terrier-ish, black collar, NO cap (must not look like Wurst)
  meyer_dog: { ...BASE, fur: "#ecebe6", furFar: "#c9c7c0", furLight: "#ffffff", earCol: "#8f8a84", earFar: "#6f6a64", collar: "#2a5ad8", collarDark: "#1c3e9e", tag: "#c8ccd4", bl: 0.33, bh: 0.29, leg: 0.17, headR: 0.17, snout: 0.15, snoutH: 0.12, eye: 1.1, earLen: 0.13, earW: 0.1, legW: 0.085, tail: 0.17, noCap: true },
  wurst: { ...BASE, bl: 0.48, bh: 0.245, leg: 0.1, headR: 0.165, snout: 0.2, snoutH: 0.118, eye: 1.25, earLen: 0.25, earW: 0.125, legW: 0.08, tail: 0.25 },
} satisfies Record<string, WurstSpec>;
export type WurstKind = keyof typeof WURST_SPECS;

export const INK = "#000000";
const MOUTH = "#6e1a1f", TONGUE = "#e56b6b", SWEAT = "#9fdcff";

/** box of a part plane in pivot-local world units */
export type PartBox = { x0: number; y0: number; x1: number; y1: number };

/** Rig: pivots of every part in root space (root = ground, middle of the body), facing +x. */
export function rig(s: WurstSpec) {
  const top = s.leg + s.bh;
  return {
    top,
    bodyBox: { x0: -s.bl - 0.05, y0: s.leg - 0.05, x1: s.bl + 0.05, y1: top + 0.035 } as PartBox,
    /** body slices (root x): rump | stretchy middle | chest */
    sliceA: -s.bl + 0.24, sliceB: s.bl - 0.3,
    hipY: s.leg + 0.065,
    frontX: s.bl - 0.16, backX: -s.bl + 0.16, farDX: -0.075,
    neck: [s.bl - 0.12, top - 0.035] as [number, number],
    tail: [-s.bl + 0.03, top - 0.055] as [number, number],
    /** cranium centre relative to the neck pivot */
    cran: [0.15, 0.115] as [number, number],
    legBox: { x0: -s.legW / 2 - 0.02, y0: -(s.leg + 0.065) - 0.03, x1: s.legW / 2 + 0.07, y1: s.legW / 2 + 0.01 } as PartBox,
    headBox: { x0: -0.17, y0: -0.16, x1: 0.15 + s.snout + 0.1, y1: 0.115 + s.headR + 0.17 } as PartBox,
    earBox: { x0: -s.earW * 0.75, y0: -s.earLen - 0.03, x1: s.earW * 0.75, y1: 0.04 } as PartBox,
    /** ear pivots relative to the cranium centre: near (in front of the head), far (behind) */
    earNear: [-s.headR * 0.5, s.headR * 0.55] as [number, number],
    earFar: [s.headR * 0.12, s.headR * 0.8] as [number, number],
    tailBox: { x0: -s.tail - 0.06, y0: -0.06, x1: 0.06, y1: s.tail * 0.75 + 0.05 } as PartBox,
    capBox: (k = 1) => ({ x0: -0.26 * k, y0: -0.09 * k, x1: 0.16 * k, y1: 0.12 * k }) as PartBox,
    collarBox: { x0: -0.12, y0: -0.13, x1: 0.13, y1: 0.08 } as PartBox,
    /** collar centre relative to the neck pivot */
    collarAt: [0.085, -0.045] as [number, number],
  };
}

// ---------------------------------------------------------------- helpers
function outlined(c: CanvasRenderingContext2D, path: () => void, fill: string, lw: number) {
  c.beginPath(); path(); c.fillStyle = fill; c.fill();
  if (lw > 0) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = "round"; c.lineCap = "round"; c.stroke(); }
}
function ell(c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot = 0) {
  c.ellipse(x, y, Math.max(1e-4, rx), Math.max(1e-4, ry), rot, 0, Math.PI * 2);
}
function line(c: CanvasRenderingContext2D, w: number, pts: [number, number][]) {
  c.lineWidth = w; c.strokeStyle = INK; c.lineCap = "round"; c.lineJoin = "round";
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]); c.stroke();
}
function stroke(c: CanvasRenderingContext2D, w: number, path: () => void, col = INK) {
  c.lineWidth = w; c.strokeStyle = col; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); path(); c.stroke();
}
/** set a canvas (already sized w*ppu x h*ppu device px) up for world-unit, y-up drawing of `box` */
export function setupPart(c: CanvasRenderingContext2D, box: PartBox, ppu: number) {
  c.setTransform(ppu, 0, 0, -ppu, -box.x0 * ppu, box.y1 * ppu);
}

// ---------------------------------------------------------------- body
/** body sausage (root space): rump left, chest right, chest keel dips a little lower */
export function drawBody(c: CanvasRenderingContext2D, s: WurstSpec, lw: number) {
  const r = rig(s), L = s.leg, T = r.top, bl = s.bl;
  const path = () => {
    c.moveTo(-bl + 0.1, T);
    c.bezierCurveTo(-0.1, T + 0.03, 0.15, T + 0.01, bl - 0.16, T - 0.005); // back line (slight arch)
    c.bezierCurveTo(bl + 0.02, T - 0.01, bl + 0.06, L + 0.05, bl - 0.08, L - 0.03); // chest front, keel
    c.bezierCurveTo(bl - 0.2, L - 0.05, 0.1, L - 0.005, -0.05, L + 0.01); // belly
    c.bezierCurveTo(-0.25, L + 0.02, -bl + 0.06, L - 0.02, -bl - 0.01, L + 0.08); // tuck to the rump
    c.bezierCurveTo(-bl - 0.05, L + 0.15, -bl - 0.02, T - 0.005, -bl + 0.1, T); // round rump
    c.closePath();
  };
  outlined(c, path, s.fur, lw);
  // lighter chest patch (clipped, no ink) + a faint lighter belly
  c.save(); c.beginPath(); path(); c.clip();
  c.fillStyle = s.furLight; c.beginPath(); ell(c, bl - 0.04, L + 0.05, 0.17, 0.11, 0.25); c.fill();
  c.beginPath(); ell(c, 0.0, L - 0.035, bl * 0.75, 0.06); c.fill();
  if (s.shirt) { // the shirt covers the torso from the shoulder to the hip (chest patch and rump stay fur)
    const x0 = -bl + 0.13, x1 = bl - 0.13;
    c.fillStyle = s.shirt; c.fillRect(x0, L - 0.2, x1 - x0, T - L + 0.4);
    c.fillStyle = s.shirtTrim!; c.fillRect(x0, L - 0.2, 0.05, T - L + 0.4); c.fillRect(x1 - 0.05, L - 0.2, 0.05, T - L + 0.4); c.fillRect(x0, T - 0.04, x1 - x0, 0.06);
    c.beginPath(); c.moveTo(0.05, T - 0.06); c.lineTo(-0.01, L + 0.12); c.lineTo(0.03, L + 0.12); c.lineTo(-0.01, L + 0.03); c.lineTo(0.07, L + 0.14); c.lineTo(0.03, L + 0.14); c.closePath();
    c.fillStyle = s.shirtMark!; c.fill(); c.lineWidth = lw * 0.7; c.strokeStyle = INK; c.stroke();
    stroke(c, lw * 0.8, () => { c.moveTo(x0, L - 0.2); c.lineTo(x0, T + 0.2); c.moveTo(x1, L - 0.2); c.lineTo(x1, T + 0.2); });
  }
  c.restore();
  c.beginPath(); path(); c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke();
  // haunch curve (back thigh) + a shoulder hint: short inner lines
  stroke(c, lw * 0.75, () => { c.moveTo(-bl + 0.24, L + 0.05); c.bezierCurveTo(-bl + 0.2, L + 0.2, -bl + 0.06, L + 0.19, -bl + 0.03, L + 0.14); });
  stroke(c, lw * 0.6, () => { c.moveTo(bl - 0.06, L + 0.03); c.bezierCurveTo(bl - 0.1, L + 0.12, bl - 0.2, L + 0.12, bl - 0.24, L + 0.08); });
}

// ---------------------------------------------------------------- legs / tail / ears
/** leg: pivot at the hip (inside the body), paw on the ground at y = -(leg+0.065), toes point +x */
export function drawLeg(c: CanvasRenderingContext2D, s: WurstSpec, lw: number, far: boolean, back: boolean) {
  const r = rig(s), h = r.hipY, w = s.legW, col = far ? s.furFar : s.fur;
  const inkFrom = -(h - s.leg) - 0.01; // ink only below the belly line, so the top merges with the body
  const leg = () => { c.moveTo(-w / 2, 0); c.lineTo(-w / 2 * 0.92, -h + 0.03); c.lineTo(w / 2 * 0.92, -h + 0.03); c.lineTo(w / 2, 0); c.arc(0, 0, w / 2, 0, Math.PI); c.closePath(); };
  c.beginPath(); leg(); c.fillStyle = col; c.fill();
  const bx = back ? -0.01 : 0;
  line(c, lw, [[-w / 2 * 0.98, inkFrom], [-w / 2 * 0.92 + bx, -h + 0.035]]);
  line(c, lw, [[w / 2 * 0.98, inkFrom], [w / 2 * 0.92, -h + 0.035]]);
  // paw: rounded bean pointing forward, two toe lines
  const py = -h + 0.024, pw = w * 0.82;
  outlined(c, () => { c.moveTo(-w / 2 - 0.004, py + 0.018); c.bezierCurveTo(-w / 2 - 0.012, py - 0.026, w / 2 + pw * 0.9, py - 0.03, w / 2 + pw * 0.55, py + 0.012); c.bezierCurveTo(w / 2 + pw * 0.3, py + 0.04, -w / 2 + 0.01, py + 0.042, -w / 2 - 0.004, py + 0.018); c.closePath(); }, col, lw);
  stroke(c, lw * 0.55, () => { c.moveTo(w / 2 + pw * 0.2, py - 0.02); c.lineTo(w / 2 + pw * 0.16, py + 0.0); c.moveTo(w / 2 + pw * 0.45, py - 0.014); c.lineTo(w / 2 + pw * 0.38, py + 0.004); });
}
/** tail: pivot at the rump (inside the body); a tapered curve pointing back-up */
export function drawTail(c: CanvasRenderingContext2D, s: WurstSpec, lw: number) {
  const L = s.tail;
  outlined(c, () => {
    c.moveTo(0.03, 0.034); c.lineTo(-0.035, 0.034); c.bezierCurveTo(-L * 0.4, 0.05, -L * 0.75, L * 0.25, -L * 0.98, L * 0.7);
    c.quadraticCurveTo(-L * 1.0, L * 0.74, -L * 0.94, L * 0.7);
    c.bezierCurveTo(-L * 0.72, L * 0.2, -L * 0.4, -0.02, -0.03, -0.03); c.lineTo(0.03, -0.035);
    c.closePath();
  }, s.fur, 0);
  stroke(c, lw, () => { c.moveTo(-0.035, 0.034); c.bezierCurveTo(-L * 0.4, 0.05, -L * 0.75, L * 0.25, -L * 0.98, L * 0.7); c.quadraticCurveTo(-L * 1.0, L * 0.74, -L * 0.94, L * 0.7); c.bezierCurveTo(-L * 0.72, L * 0.2, -L * 0.4, -0.02, -0.03, -0.03); });
}
/** floppy ear: pivot at the top, hangs down (-y). Near ear = fur coloured with darker inner edge. */
export function drawEar(c: CanvasRenderingContext2D, s: WurstSpec, lw: number, far: boolean) {
  const L = s.earLen, W = s.earW;
  const p = () => { c.moveTo(-W * 0.25, 0.02); c.bezierCurveTo(-W * 0.75, -L * 0.25, -W * 0.7, -L * 0.85, -W * 0.18, -L * 0.99); c.bezierCurveTo(W * 0.15, -L * 1.05, W * 0.6, -L * 0.9, W * 0.55, -L * 0.55); c.bezierCurveTo(W * 0.5, -L * 0.25, W * 0.35, -0.02, W * 0.18, 0.025); c.quadraticCurveTo(0, 0.045, -W * 0.25, 0.02); c.closePath(); };
  outlined(c, p, far ? s.earFar : s.earCol, lw);
  if (!far) { c.save(); c.beginPath(); p(); c.clip(); c.fillStyle = "rgba(0,0,0,0.16)"; c.beginPath(); ell(c, W * 0.42, -L * 0.6, W * 0.22, L * 0.45, 0.1); c.fill(); c.restore();
    stroke(c, lw * 0.5, () => { c.moveTo(W * 0.05, -L * 0.2); c.quadraticCurveTo(W * 0.2, -L * 0.55, W * 0.05, -L * 0.82); }); }
}

// ---------------------------------------------------------------- cap + collar
/** mini red cap worn BACKWARDS (plain, no logo): dome + visor pointing back (-x), strap opening at the front.
 *  Pivot = top of the cranium. k scales it (k ~2.6 = Bruno's own cap as a prop). */
export function drawCap(c: CanvasRenderingContext2D, s: WurstSpec, lw: number, k = 1) {
  c.save(); c.scale(k, k); const l = lw / k;
  // visor (behind, pointing back and a bit down)
  outlined(c, () => { c.moveTo(-0.08, -0.035); c.bezierCurveTo(-0.16, -0.03, -0.22, -0.05, -0.245, -0.075); c.bezierCurveTo(-0.2, -0.085, -0.12, -0.075, -0.06, -0.06); c.closePath(); }, s.capDark, l);
  // dome
  const dome = () => { c.moveTo(-0.13, -0.055); c.bezierCurveTo(-0.14, 0.06, -0.06, 0.105, 0.01, 0.105); c.bezierCurveTo(0.09, 0.105, 0.145, 0.04, 0.135, -0.045); c.quadraticCurveTo(0.0, -0.025, -0.13, -0.055); c.closePath(); };
  outlined(c, dome, s.cap, l);
  // panel seams + strap opening (front, since it is backwards)
  c.save(); c.beginPath(); dome(); c.clip();
  stroke(c, l * 0.5, () => { c.moveTo(0.01, 0.105); c.quadraticCurveTo(-0.03, 0.03, -0.02, -0.04); c.moveTo(0.01, 0.105); c.quadraticCurveTo(0.07, 0.04, 0.08, -0.035); });
  outlined(c, () => { c.moveTo(0.075, -0.04); c.quadraticCurveTo(0.09, 0.02, 0.12, 0.0); c.lineTo(0.14, -0.04); c.closePath(); }, s.capDark, l * 0.6);
  c.restore();
  c.beginPath(); dome(); c.lineWidth = l; c.strokeStyle = INK; c.stroke();
  outlined(c, () => ell(c, 0.01, 0.108, 0.018, 0.011), s.cap, l * 0.8); // button
  c.restore();
}
/** red collar band around the neck + small yellow tag. Pivot = collar centre. */
export function drawCollar(c: CanvasRenderingContext2D, s: WurstSpec, lw: number) {
  c.save(); c.rotate(-0.42);
  outlined(c, () => c.roundRect(-0.085, -0.022, 0.17, 0.044, 0.018), s.collar, lw);
  c.fillStyle = s.collarDark; c.fillRect(-0.075, -0.016, 0.15, 0.01);
  c.restore();
  line(c, lw * 0.7, [[0.03, -0.035], [0.032, -0.055]]);
  outlined(c, () => ell(c, 0.034, -0.075, 0.024, 0.024), s.tag, lw * 0.85);
}

// ---------------------------------------------------------------- head + face
/** head (3/4 view, looking right): pivot at the neck. Includes the neck stub, snout, nose, eyes, brows, mouth. */
export function drawHead(c: CanvasRenderingContext2D, s: WurstSpec, ex: WurstExpression, lw: number, v: WurstFaceVariant = "base") {
  const [cx, cy] = rig(s).cran, R = s.headR, S = s.snout, SH = s.snoutH;
  const fl = Math.min(0.016, Math.max(0.0065, lw * 0.95)); // face line width
  const nx = cx + S, ny = cy - R * 0.18; // nose tip
  // --- neck stub (fill only at the bottom so it merges into the body), throat + nape inked
  const neck = () => { c.moveTo(cx - R * 0.85, cy - R * 0.2); c.bezierCurveTo(-0.07, 0.04, -0.11, -0.02, -0.13, -0.1); c.lineTo(0.08, -0.12); c.bezierCurveTo(0.08, -0.04, cx + 0.02, cy - R * 0.6, cx + R * 0.4, cy - R * 0.55); c.closePath(); };
  c.beginPath(); neck(); c.fillStyle = s.fur; c.fill();
  stroke(c, lw, () => { c.moveTo(cx - R * 0.85, cy - R * 0.2); c.bezierCurveTo(-0.07, 0.04, -0.1, 0.0, -0.115, -0.05); });
  // light throat patch
  c.save(); c.beginPath(); neck(); c.clip(); c.fillStyle = s.furLight; c.beginPath(); ell(c, 0.07, -0.02, 0.07, 0.11, 0.3); c.fill(); c.restore();
  stroke(c, lw, () => { c.moveTo(cx + R * 0.2, cy - R * 0.6); c.bezierCurveTo(0.08, -0.0, 0.08, -0.04, 0.085, -0.07); });
  // --- lower jaw (open mouth) drawn first so the snout overlaps it
  const open = ex === "bark" ? (v === "half" ? 0.45 : 1) : ex === "happy" ? 0.38 : ex === "surprised" ? 0.32 : ex === "dizzy" ? 0.3 : ex === "scared" ? 0.22 : v === "hold" ? 0.5 : 0;
  const jawA = open * (ex === "bark" ? 0.8 : 0.62); // jaw rotation around the cheek
  const jx = cx + R * 0.35, jy = cy - R * 0.55;
  if (open > 0) {
    c.beginPath(); c.moveTo(jx, jy + 0.01);
    c.lineTo(nx - 0.015, ny - SH * 0.42);
    const ang = -jawA, ex1 = jx + Math.cos(ang) * (S * 0.88), ey1 = jy + Math.sin(ang) * (S * 0.88);
    c.lineTo(ex1, ey1); c.closePath(); c.fillStyle = MOUTH; c.fill();
    c.save(); c.translate(jx, jy); c.rotate(ang);
    // tongue
    if (ex !== "scared") outlined(c, () => ell(c, S * 0.55, 0.018, S * 0.26, 0.022), TONGUE, fl * 0.8);
    // jaw
    outlined(c, () => { c.moveTo(-0.02, 0.012); c.lineTo(S * 0.86, 0.012); c.quadraticCurveTo(S * 0.93, -0.005, S * 0.84, -0.03); c.bezierCurveTo(S * 0.5, -0.045, 0.05, -0.05, -0.04, -0.02); c.closePath(); }, s.fur, lw);
    c.restore();
  }
  // --- cranium + snout as one silhouette
  const head = () => {
    c.moveTo(cx + R * 0.55, cy + R * 0.8); // forehead -> stop
    c.bezierCurveTo(cx + R * 0.9, cy + R * 0.5, nx - S * 0.45, ny + SH * 0.62, nx - 0.03, ny + SH * 0.5); // bridge of the snout
    c.quadraticCurveTo(nx + 0.012, ny + SH * 0.42, nx + 0.012, ny); // nose end
    c.quadraticCurveTo(nx + 0.01, ny - SH * 0.45, nx - 0.04, ny - SH * 0.5); // upper lip
    c.bezierCurveTo(nx - S * 0.5, ny - SH * 0.62, cx + R * 0.55, cy - R * 0.75, cx + R * 0.1, cy - R * 0.92); // under the snout -> cheek
    c.bezierCurveTo(cx - R * 0.6, cy - R * 1.05, cx - R * 1.05, cy - R * 0.5, cx - R * 1.0, cy); // jowl -> back of the head
    c.bezierCurveTo(cx - R * 0.98, cy + R * 0.7, cx - R * 0.35, cy + R * 1.05, cx + R * 0.15, cy + R * 0.98);
    c.quadraticCurveTo(cx + R * 0.4, cy + R * 0.94, cx + R * 0.55, cy + R * 0.8);
    c.closePath();
  };
  outlined(c, head, s.fur, lw);
  // muzzle: lighter lower snout, clipped
  c.save(); c.beginPath(); head(); c.clip();
  c.fillStyle = s.furLight; c.beginPath(); ell(c, nx - S * 0.38, ny - SH * 0.42, S * 0.55, SH * 0.32, 0.06); c.fill();
  c.restore();
  c.beginPath(); head(); c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke();
  // nose
  outlined(c, () => ell(c, nx - 0.008, ny + SH * 0.12, 0.028, 0.022, 0.15), s.nose, lw * 0.7);
  c.fillStyle = "rgba(255,255,255,0.8)"; c.beginPath(); ell(c, nx - 0.016, ny + SH * 0.19, 0.008, 0.005, 0.2); c.fill();
  // mouth line under the snout (closed) / smile
  const mx = nx - 0.045, my = ny - SH * 0.42;
  // --- face
  const e = s.eye, eR = 0.028 * e, eH = 0.04 * e;
  const E1: [number, number] = [cx + R * 0.32, cy + R * 0.18]; // near eye
  const E2: [number, number] = [cx + R * 0.82, cy + R * 0.3]; // far eye (smaller, by the stop)
  const k2 = 0.74;
  const dot = (p: [number, number], sc: number, lx = 0, ly = 0) => {
    c.fillStyle = INK; c.beginPath(); ell(c, p[0] + lx, p[1] + ly, eR * sc, eH * sc); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); ell(c, p[0] + lx - eR * 0.33 * sc, p[1] + ly + eH * 0.38 * sc, eR * 0.36 * sc, eR * 0.4 * sc); c.fill();
    c.beginPath(); ell(c, p[0] + lx + eR * 0.25 * sc, p[1] + ly - eH * 0.45 * sc, eR * 0.16 * sc, eR * 0.16 * sc); c.fill();
  };
  const white = (p: [number, number], sc: number, pupil: number, lx = 0, ly = 0) => {
    outlined(c, () => ell(c, p[0], p[1], eR * 1.35 * sc, eH * 1.1 * sc), "#fff", fl);
    c.fillStyle = INK; c.beginPath(); ell(c, p[0] + lx, p[1] + ly, pupil * sc, pupil * 1.15 * sc); c.fill();
  };
  const closed = (p: [number, number], sc: number) => line(c, fl * 1.1, [[p[0] - eR * 1.1 * sc, p[1]], [p[0] + eR * 1.1 * sc, p[1] + 0.002]]);
  const happyEye = (p: [number, number], sc: number) => stroke(c, fl * 1.2, () => c.arc(p[0], p[1] - eH * 0.35 * sc, eR * 1.15 * sc, Math.PI * 0.12, Math.PI * 0.88));
  const sleepEye = (p: [number, number], sc: number) => stroke(c, fl * 1.1, () => c.arc(p[0], p[1] + eH * 0.3 * sc, eR * 1.1 * sc, Math.PI * 1.15, Math.PI * 1.85));
  const lidded = (p: [number, number], sc: number, lid: number, lx = 0) => {
    const ly = p[1] + eH * sc - 2 * eH * sc * lid;
    c.save(); c.beginPath(); c.rect(p[0] - 0.1, ly - 0.2, 0.2, 0.2); c.clip();
    c.fillStyle = INK; c.beginPath(); ell(c, p[0] + lx, p[1], eR * sc * 1.05, eH * sc); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); ell(c, p[0] + lx - eR * 0.3 * sc, p[1] - eH * 0.3 * sc, eR * 0.3 * sc, eR * 0.3 * sc); c.fill();
    c.restore();
    line(c, fl, [[p[0] + lx - eR * 1.25 * sc, ly], [p[0] + lx + eR * 1.25 * sc, ly]]);
  };
  const spiral = (p: [number, number], sc: number) => stroke(c, fl * 0.85, () => { for (let i = 0; i <= 40; i++) { const a = i * 0.45, rr = eR * 1.3 * sc * (i / 40); const x = p[0] + Math.cos(a) * rr, y = p[1] + Math.sin(a) * rr; if (i) c.lineTo(x, y); else c.moveTo(x, y); } });
  /** brow: dy offset; tilt>0 = angry (inner end down), tilt<0 = worried (inner end up). inner end = toward +x */
  const brow = (p: [number, number], sc: number, tilt: number, dy = 0, len = 1) => {
    c.save(); c.translate(p[0], p[1] + eH * sc + 0.016 * e + dy); c.rotate(-tilt); line(c, fl * 1.2, [[-eR * 1.1 * sc * len, 0], [eR * 1.1 * sc * len, 0]]); c.restore();
  };
  const archBrow = (p: [number, number], sc: number, dy = 0) => stroke(c, fl * 1.15, () => c.arc(p[0], p[1] + eH * sc * 0.4 + dy, eR * 1.6 * sc, Math.PI * 0.25, Math.PI * 0.75));
  const blush = () => { c.fillStyle = "rgba(240,105,105,0.5)"; c.beginPath(); ell(c, cx + R * 0.2, cy - R * 0.3, R * 0.2, R * 0.1); c.fill(); };
  const sweat = (x: number, y: number, kk = 1) => outlined(c, () => { c.moveTo(x, y + 0.035 * kk); c.quadraticCurveTo(x + 0.022 * kk, y - 0.002, x, y - 0.016 * kk); c.quadraticCurveTo(x - 0.022 * kk, y - 0.002, x, y + 0.035 * kk); }, SWEAT, fl * 0.7);
  const smile = (w = 1) => stroke(c, fl * 1.05, () => { c.moveTo(mx - 0.07 * w, my + 0.012); c.quadraticCurveTo(mx - 0.02, my - 0.022 * w, mx + 0.02, my + 0.002); });
  const flat = () => line(c, fl, [[mx - 0.08, my + 0.006], [mx + 0.015, my]]);
  const blinkEyes = v === "blink";
  const eyes = (f: () => void) => { if (blinkEyes) { closed(E1, 1); closed(E2, k2); } else f(); };

  switch (ex) {
    case "neutral":
      eyes(() => { dot(E1, 1); dot(E2, k2); }); brow(E1, 1, 0); brow(E2, k2, 0); flat(); break;
    case "listening": // one brow up, eyes looking up-forward (the head tilt comes from the pose)
      eyes(() => { dot(E1, 1, 0.006, 0.006); dot(E2, k2, 0.006, 0.006); }); brow(E1, 1, -0.25, 0.012); brow(E2, k2, 0.1, -0.004); flat(); break;
    case "happy": // ^^ eyes, open smile with tongue, blush
      happyEye(E1, 1); happyEye(E2, k2); blush(); break;
    case "bark": // eyes squeezed a little, brows up, mouth wide open
      eyes(() => { dot(E1, 1.05); dot(E2, k2 * 1.05); }); brow(E1, 1, -0.2, 0.01); brow(E2, k2, -0.2, 0.01);
      if (v !== "half") for (let i = -1; i <= 1; i++) { const a = -0.1 + i * 0.32; line(c, fl * 0.85, [[nx + 0.02 + Math.cos(a) * 0.045, ny + Math.sin(a) * 0.045], [nx + 0.02 + Math.cos(a) * 0.1, ny + Math.sin(a) * 0.1]]); }
      break;
    case "scared": // white eyes + tiny pupils, worried brows, teeth, sweat
      eyes(() => { white(E1, 1, eR * 0.38); white(E2, k2, eR * 0.38, 0.002, 0); }); brow(E1, 1, -0.45, 0.018); brow(E2, k2, -0.45, 0.018);
      sweat(cx - R * 0.45, cy + R * 0.55); sweat(cx + R * 0.9, cy + R * 0.85, 0.7);
      break;
    case "surprised": // big dots, high arched brows, small o
      eyes(() => { dot(E1, 1.25); dot(E2, k2 * 1.25); }); archBrow(E1, 1.25, 0.03); archBrow(E2, k2 * 1.25, 0.025); break;
    case "proud": // eyes shut smugly, nose up (pose), confident smile, blush
      closed(E1, 1); closed(E2, k2); brow(E1, 1, 0.12, 0.004); brow(E2, k2, 0.12, 0.004); smile(1.1); blush();
      stroke(c, fl * 0.7, () => { c.moveTo(E1[0] - eR * 1.1, E1[1]); c.lineTo(E1[0] - eR * 1.5, E1[1] - 0.008); }); // lash flick
      break;
    case "sulky": // half lids looking down, angry-ish brows, pouty frown, puffed cheek
      eyes(() => { lidded(E1, 1, 0.55, -0.004); lidded(E2, k2, 0.55, -0.004); }); brow(E1, 1, 0.3, -0.004); brow(E2, k2, 0.3, -0.004);
      stroke(c, fl * 1.05, () => { c.moveTo(mx - 0.07, my - 0.004); c.quadraticCurveTo(mx - 0.03, my + 0.02, mx + 0.012, my - 0.004); });
      break;
    case "sly": // lids half down looking forward, one brow up, side smirk with a fang
      eyes(() => { lidded(E1, 1, 0.5, 0.008); lidded(E2, k2, 0.5, 0.008); }); brow(E1, 1, 0.25, -0.006); brow(E2, k2, -0.25, 0.008);
      stroke(c, fl * 1.05, () => { c.moveTo(mx - 0.085, my + 0.022); c.quadraticCurveTo(mx - 0.03, my - 0.015, mx + 0.02, my + 0.003); });
      outlined(c, () => { c.moveTo(mx - 0.06, my + 0.004); c.lineTo(mx - 0.048, my - 0.02); c.lineTo(mx - 0.038, my - 0.002); c.closePath(); }, "#fff", fl * 0.6);
      break;
    case "sleepy":
      sleepEye(E1, 1); sleepEye(E2, k2); flat(); break;
    case "dizzy": { // spiral eyes, wobbly brows, tongue out, stars
      spiral(E1, 1); spiral(E2, k2);
      const star = (x: number, y: number, r: number) => outlined(c, () => { for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; i ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); }, "#ffd21e", fl * 0.7);
      star(cx - R * 0.6, cy + R * 1.45, 0.035); star(cx + R * 0.35, cy + R * 1.7, 0.03); star(cx + R * 1.2, cy + R * 1.35, 0.028);
      break; }
  }
}

// ---------------------------------------------------------------- props
/** sleep bubble (snot bubble at the nose), pivot = bubble centre */
export function drawBubble(c: CanvasRenderingContext2D, lw: number) {
  c.fillStyle = "rgba(190,230,255,0.92)"; c.beginPath(); ell(c, 0, 0, 0.1, 0.1); c.fill();
  c.lineWidth = lw * 0.8; c.strokeStyle = INK; c.beginPath(); ell(c, 0, 0, 0.1, 0.1); c.stroke();
  c.fillStyle = "#fff"; c.beginPath(); ell(c, -0.035, 0.04, 0.025, 0.016, -0.6); c.fill();
}
