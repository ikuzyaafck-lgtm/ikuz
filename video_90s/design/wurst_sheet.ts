// 2D design sheet for Wurst: composes the cut-out parts exactly like Wurst.tsx (no 3D).
// Build: esbuild design/wurst_sheet.ts --bundle --outfile=/tmp/x.js ; node design/shot.cjs /tmp/x.js out.png
import { WURST_SPECS, WurstKind, WurstExpression, WURST_EXPRESSIONS, rig, setupPart, drawBody, drawLeg, drawTail, drawEar, drawHead, drawCap, drawCollar, PartBox } from "../src/characters/wurst/draw";
import { WurstPose, REST, CLIPS, CLIP_INFO, ClipName, clipAt } from "../src/characters/wurst/anim";
import { drawBubble } from "../src/characters/wurst/draw";
import { drawHead as bHead, drawBody as bBody, drawArm as bArm, ARM } from "../src/characters/draw";

const MODE = (window as any).MODE || "variants";
const W = 2500, H = MODE === "design" ? 2100 : 1500;
const cv = document.createElement("canvas"); cv.width = W; cv.height = H; document.body.appendChild(cv);
const g = cv.getContext("2d")!;
const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#2b3f8f"); bg.addColorStop(1, "#7a5ec8"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, H - 170, W, 170);

const Q = 900; // part texture px per world unit
function part(box: PartBox, lw: number, f: (c: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas"); c.width = Math.ceil((box.x1 - box.x0) * Q); c.height = Math.ceil((box.y1 - box.y0) * Q);
  const x = c.getContext("2d")!; setupPart(x, box, Q); f(x); return c;
}
/** draw a part canvas in a y-up world-unit context */
function put(img: HTMLCanvasElement, box: PartBox) { g.save(); g.translate(box.x0, box.y1); g.scale(1, -1); g.drawImage(img, 0, 0, box.x1 - box.x0, box.y1 - box.y0); g.restore(); }

type P2 = { head?: number; earN?: number; earF?: number; tail?: number; legs?: [number, number, number, number] };
function wurst(k: WurstKind, ex: WurstExpression, ox: number, oy: number, P: number, pose: P2 = {}, lwPx = 4.4) {
  const s = WURST_SPECS[k], r = rig(s), lw = lwPx / P;
  const L = pose.legs ?? [0, 0, 0, 0];
  g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(ox, oy, 0.62 * P, 0.07 * P, 0, 0, 7); g.fill();
  g.save(); g.translate(ox, oy); g.scale(P, -P);
  const legAt = (x: number, far: boolean, back: boolean, a: number) => { g.save(); g.translate(x + (far ? r.farDX : 0), r.hipY); g.rotate(a); put(part(r.legBox, lw, (c) => drawLeg(c, s, lw, far, back)), r.legBox); g.restore(); };
  legAt(r.frontX, true, false, L[1]); legAt(r.backX, true, true, L[3]);
  g.save(); g.translate(r.tail[0], r.tail[1]); g.rotate(pose.tail ?? 0); put(part(r.tailBox, lw, (c) => drawTail(c, s, lw)), r.tailBox); g.restore();
  put(part(r.bodyBox, lw, (c) => drawBody(c, s, lw)), r.bodyBox);
  legAt(r.frontX, false, false, L[0]); legAt(r.backX, false, true, L[2]);
  g.save(); g.translate(r.neck[0], r.neck[1]); g.rotate(pose.head ?? 0);
  const [cx, cy] = r.cran;
  g.save(); g.translate(cx + r.earFar[0], cy + r.earFar[1]); g.rotate(pose.earF ?? 0.15); put(part(r.earBox, lw, (c) => drawEar(c, s, lw, true)), r.earBox); g.restore();
  put(part(r.headBox, lw, (c) => drawHead(c, s, ex, lw)), r.headBox);
  g.save(); g.translate(r.collarAt[0], r.collarAt[1]); put(part(r.collarBox, lw, (c) => drawCollar(c, s, lw)), r.collarBox); g.restore();
  g.save(); g.translate(cx + r.earNear[0], cy + r.earNear[1]); g.rotate(pose.earN ?? -0.12); put(part(r.earBox, lw, (c) => drawEar(c, s, lw, false)), r.earBox); g.restore();
  g.save(); g.translate(cx - 0.01, cy + s.headR * 1.0); g.rotate(0.2); put(part(r.capBox(), lw, (c) => drawCap(c, s, lw)), r.capBox()); g.restore();
  g.restore();
  g.restore();
}
/** full pose composer: mirrors Wurst.tsx exactly (for filmstrip QA) */
function wurstPose(pp: Partial<WurstPose>, ox: number, oy: number, P: number, lwPx = 4, flip = false) {
  const p: WurstPose = { ...REST, ...pp }, s = WURST_SPECS.wurst, r = rig(s), lw = lwPx / P;
  const b = r.bodyBox, bh = b.y1 - b.y0, midW0 = r.sliceB - r.sliceA, st = Math.max(0.4, p.stretch), dx = -(st - 1) * midW0;
  const bodyC = s.leg + s.bh / 2;
  g.fillStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.ellipse(ox + (flip ? -1 : 1) * (p.x + dx / 2) * P, oy, 0.62 * P, 0.07 * P, 0, 0, 7); g.fill();
  g.save(); g.translate(ox, oy); g.scale(P * (flip ? -1 : 1), -P);
  g.save(); g.translate(p.x, p.y); g.scale(p.sx, p.sy); g.translate(0, bodyC); g.rotate(p.rot); g.translate(0, -bodyC);
  const legAt = (x: number, far: boolean, back: boolean, a: number) => { g.save(); g.translate(x, r.hipY); g.rotate(a); put(part(r.legBox, lw, (c) => drawLeg(c, s, lw, far, back)), r.legBox); g.restore(); };
  legAt(r.frontX + r.farDX, true, false, p.legs[1]); legAt(r.backX + r.farDX + dx, true, true, p.legs[3]);
  g.save(); g.translate(r.tail[0] + dx, r.tail[1]); g.rotate(-p.tail); put(part(r.tailBox, lw, (c) => drawTail(c, s, lw)), r.tailBox); g.restore();
  const body = part(b, lw, (c) => drawBody(c, s, lw)), W = b.x1 - b.x0, sl = (u0: number, u1: number, x0: number, w: number) => {
    g.save(); g.translate(x0, b.y1); g.scale(1, -1); g.drawImage(body, u0 * body.width, 0, (u1 - u0) * body.width, body.height, 0, 0, w, bh); g.restore(); };
  const uA = (r.sliceA - b.x0) / W, uB = (r.sliceB - b.x0) / W;
  sl(0, uA, b.x0 + dx, r.sliceA - b.x0); sl(uA, uB, r.sliceA + dx, midW0 * st); sl(uB, 1, r.sliceB, b.x1 - r.sliceB);
  legAt(r.frontX, false, false, p.legs[0]); legAt(r.backX + dx, false, true, p.legs[2]);
  g.save(); g.translate(r.neck[0] + p.headX, r.neck[1] + p.headY); g.rotate(p.head);
  const [cx, cy] = r.cran;
  g.save(); g.translate(cx + r.earFar[0], cy + r.earFar[1]); g.rotate(-p.earF); put(part(r.earBox, lw, (c) => drawEar(c, s, lw, true)), r.earBox); g.restore();
  put(part(r.headBox, lw, (c) => drawHead(c, s, p.ex, lw, p.face ?? (p.prop === "bruno_cap" ? "hold" : "base"))), r.headBox);
  g.save(); g.translate(r.collarAt[0], r.collarAt[1]); put(part(r.collarBox, lw, (c) => drawCollar(c, s, lw)), r.collarBox); g.restore();
  g.save(); g.translate(cx + r.earNear[0], cy + r.earNear[1]); g.rotate(-p.earN); put(part(r.earBox, lw, (c) => drawEar(c, s, lw, false)), r.earBox); g.restore();
  if (p.cap === "on") { g.save(); g.translate(cx - 0.01, cy + s.headR); g.rotate(0.2); put(part(r.capBox(), lw, (c) => drawCap(c, s, lw)), r.capBox()); g.restore(); }
  if (p.prop === "bruno_cap") { g.save(); g.translate(cx + s.snout * 0.75 + 0.27, cy - s.headR * 0.45 - 0.34); g.rotate(-0.9); put(part(r.capBox(1.8), lw, (c) => drawCap(c, s, lw, 1.8)), r.capBox(1.8)); g.restore(); }
  if (p.bubble > 0.02) { const B = { x0: -0.12, y0: -0.12, x1: 0.12, y1: 0.12 }; g.save(); g.translate(cx + s.snout + 0.04 + p.bubble * 0.08, cy - s.headR * 0.1); g.scale(p.bubble, p.bubble); put(part(B, lw, (c) => drawBubble(c, lw)), B); g.restore(); }
  g.restore(); g.restore();
  if (p.cap === "off") { g.save(); g.translate(p.capPos[0], p.capPos[1]); g.rotate(p.capRot); put(part(r.capBox(), lw, (c) => drawCap(c, s, lw)), r.capBox()); g.restore(); }
  g.restore();
}
function bruno(ox: number, oy: number, P: number) {
  const pp = (w: number, h: number, f: (c: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = w * 2; c.height = h * 2; const x = c.getContext("2d")!; x.scale(2, 2); f(x); return c; };
  const lb = 4.4 * 512 / P;
  const body = pp(512, 768, (c) => bBody(c, "bruno", lb)), head = pp(512, 512, (c) => bHead(c, "bruno", "smile", lb * 445 / 512)), arm = pp(ARM.w, ARM.h, (c) => bArm(c, "bruno", lb));
  g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(ox, oy, 0.48 * P, 0.1 * P, 0, 0, 7); g.fill();
  g.drawImage(body, ox - 0.5 * P, oy - 1.5 * P, P, 1.5 * P);
  const armW = ARM.w / ARM.ppu * P, armH = ARM.h / ARM.ppu * P, pvy = ARM.pivotY / ARM.ppu * P;
  for (const sx of [-1, 1]) { g.save(); g.translate(ox + sx * 0.2 * P, oy - 1.36 * P); g.rotate(-sx * 0.15); g.scale(sx, 1); g.drawImage(arm, -armW / 2, -pvy, armW, armH); g.restore(); }
  g.drawImage(head, ox - 0.575 * P, oy - (1.42 + 0.5 + 0.575) * P, 1.15 * P, 1.15 * P);
}
function label(t: string, x: number, y: number, size = 90, col = "#ffd21e") {
  g.font = `900 ${size}px sans-serif`; g.textAlign = "center"; g.lineWidth = size * 0.16; g.strokeStyle = "#000"; g.lineJoin = "round"; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y);
}

if (MODE === "variants") {
  const P = 560;
  (["wurst_a", "wurst_b", "wurst_c"] as WurstKind[]).forEach((k, i) => {
    const ox = 430 + i * 820, oy = 720;
    wurst(k, i === 1 ? "happy" : "neutral", ox, oy, P);
    label("ABC"[i], ox, 160);
    wurst(k, "bark", ox - 180, 1330, P * 0.55); wurst(k, "scared", ox + 200, 1330, P * 0.55, { earN: 0.3, earF: 0.4, tail: -0.6 });
  });
} else if (MODE === "design") {
  // user-facing sheet: 3 close variants (top) + the pick beside Bruno + all 11 expressions
  label("WURST — Design", W / 2, 110, 100);
  const P = 330;
  (["wurst_a", "wurst_b", "wurst_c"] as WurstKind[]).forEach((k, i) => {
    const ox = 470 + i * 790, oy = 470;
    wurst(k, i === 1 ? "happy" : "neutral", ox, oy, P, {}, 4);
    label(["A  klassisch", "B  Knuddel", "C  Extra-Wurst"][i], ox, 545, 46, "#ffffff");
  });
  g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(60, 600, W - 120, 6);
  label("GEWÄHLT: langer Körper von C + große Augen/Ohren von B", W / 2, 690, 54, "#ffd21e");
  const P2 = 330;
  bruno(330, 1880, P2);
  wurst("wurst", "happy", 790, 1880, P2, { tail: 0.3 });
  label("Größe: bis Brunos Knie/Shorts", 560, 1990, 38, "#ffffff");
  const poses: Record<string, P2> = { listening: { head: 0.3 }, proud: { head: 0.2, tail: 0.5 }, scared: { earN: 0.35, earF: 0.4, tail: -0.7, head: -0.1 }, sulky: { head: -0.15, tail: -0.4 }, sleepy: { head: -0.12, earN: 0.05 }, surprised: { earN: -0.5, earF: -0.3 }, bark: { head: 0.12, earN: -0.4 } };
  WURST_EXPRESSIONS.forEach((e, i) => {
    const col = i % 4, row = Math.floor(i / 4), cw = 335, ch = 380, x0 = 1095 + col * cw, y0 = 760 + row * ch, PF = 520;
    g.fillStyle = "rgba(255,255,255,0.10)"; g.beginPath(); g.roundRect(x0 + 6, y0 + 6, cw - 12, ch - 12, 24); g.fill();
    g.save(); g.beginPath(); g.roundRect(x0 + 6, y0 + 6, cw - 12, ch - 12, 24); g.clip();
    wurst("wurst", e, x0 + cw / 2 - 0.6 * PF + 55, y0 + ch / 2 + 0.6 * PF - 55, PF, poses[e] ?? {}, 4);
    g.restore(); label(e, x0 + cw / 2, y0 + ch - 22, 40, "#ffffff");
  });
} else if (MODE.startsWith("clips")) {
  // filmstrips: one row per clip, 8 samples over its length
  const names = (Object.keys(CLIP_INFO) as ClipName[]);
  const half = MODE === "clips1" ? names.slice(0, 10) : names.slice(10);
  g.fillStyle = "#4a5ab0"; g.fillRect(0, 0, W, H);
  const rows = half.length, rh = H / rows, P = rh * 0.95, N = 8;
  half.forEach((n, ri) => {
    const d = CLIP_INFO[n].dur, y = (ri + 1) * rh - rh * 0.12;
    g.fillStyle = "#e8c27a"; g.fillRect(0, y, W, 4);
    label(n, 110, y - rh * 0.72, 26, "#ffffff");
    for (let k = 0; k < N; k++) { const t = d * k / (N - 1);
      const pz = clipAt(n, t, { inPlace: true, variant: n === "bark" ? "double" : undefined, runDist: 0.4 });
      wurstPose(pz, 250 + k * 300 + Math.max(-140, Math.min(140, pz.x * P)) - pz.x * P, y, P, 2.4);
      g.font = "600 18px sans-serif"; g.fillStyle = "#fff"; g.textAlign = "center"; g.fillText(t.toFixed(2) + "s " + pz.ex + (pz.say ? " " + pz.say : ""), 250 + k * 300, y + 22);
    }
  });
} else if (MODE === "faces") {
  // close-up QA of all faces: 4 x 3 cells, each clipped around the head
  const ex = WURST_EXPRESSIONS, P = 760;
  const poses: Record<string, P2> = { listening: { head: 0.3 }, proud: { head: 0.2 }, scared: { earN: 0.35, earF: 0.4, head: -0.1 }, sulky: { head: -0.15 }, sleepy: { head: -0.12 }, surprised: { earN: -0.5, earF: -0.3 }, bark: { head: 0.12, earN: -0.4 } };
  ex.forEach((e, i) => {
    const col = i % 4, row = Math.floor(i / 4), x0 = col * 625, y0 = row * 500;
    g.save(); g.beginPath(); g.rect(x0 + 4, y0 + 4, 617, 492); g.clip();
    wurst("wurst", e, x0 + 300 - 0.58 * P, y0 + 700, P, poses[e] ?? {}, 4.5);
    g.restore(); label(e, x0 + 110, y0 + 60, 40, "#ffffff");
  });
} else {
  // FINAL sheet: big Wurst beside Bruno for scale, plus the expression strip
  const P = 380;
  bruno(300, 1200, P);
  wurst("wurst", "happy", 900, 1200, P, { tail: 0.25 });
  label("WURST", 1830, 150, 120); label("Dackel-Dame · rote Mütze verkehrt · rotes Halsband", 1830, 230, 44, "#ffffff");
  const ex = WURST_EXPRESSIONS;
  const poses: Record<string, P2> = { listening: { head: 0.3 }, proud: { head: 0.2, tail: 0.5 }, scared: { earN: 0.35, earF: 0.4, tail: -0.7, head: -0.1 }, sulky: { head: -0.15, tail: -0.4 }, sleepy: { head: -0.12, earN: 0.05 }, surprised: { earN: -0.5, earF: -0.3 }, bark: { head: 0.12, earN: -0.4 } };
  ex.forEach((e, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const ox = 1560 + col * 320, oy = 500 + row * 280;
    wurst("wurst", e, ox - 40, oy, 215, poses[e] ?? {}, 3.4);
    label(e, ox, oy + 52, 38, "#ffffff");
  });
}
(window as any).done = cv.toDataURL("image/png");
