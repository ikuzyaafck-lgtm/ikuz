// 2D design sheet for Bruno: composes head/body/arm textures exactly like Character.tsx (no 3D).
import { drawHead, drawBody, drawArm, ARM, CharacterKind, Expression } from "../src/characters/draw";
const W = 2500, H = 1500, P = 400; // px per world unit
const cv = document.createElement("canvas"); cv.width = W; cv.height = H; document.body.appendChild(cv);
const g = cv.getContext("2d")!;
const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#2b3f8f"); bg.addColorStop(1, "#7a5ec8"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, H - 170, W, 170);
function part(w: number, h: number, f: (c: CanvasRenderingContext2D) => void) { const c = document.createElement("canvas"); c.width = w * 2; c.height = h * 2; const x = c.getContext("2d")!; x.scale(2, 2); f(x); return c; }
function figure(k: CharacterKind, ex: Expression, ox: number, oy: number, armL = 0.15, armR = 0.15) {
  const body = part(512, 768, (c) => drawBody(c, k, 8)), head = part(512, 512, (c) => drawHead(c, k, ex, 8 * 445 / 512));
  const arm = part(ARM.w, ARM.h, (c) => drawArm(c, k, 8));
  g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(ox, oy, 0.48 * P, 0.1 * P, 0, 0, 7); g.fill();
  g.drawImage(body, ox - 0.5 * P, oy - 1.5 * P, P, 1.5 * P);
  const armW = ARM.w / ARM.ppu * P, armH = ARM.h / ARM.ppu * P, pvy = ARM.pivotY / ARM.ppu * P;
  for (const [sx, ang] of [[-1, armL], [1, armR]] as const) {
    g.save(); g.translate(ox + sx * 0.2 * P, oy - 1.36 * P); g.rotate(-sx * ang); g.scale(sx, 1);
    g.drawImage(arm, -armW / 2, -pvy, armW, armH); g.restore();
  }
  g.drawImage(head, ox - 0.575 * P, oy - (1.42 + 0.5 + 0.575) * P, 1.15 * P, 1.15 * P);
}
const ks: [CharacterKind, Expression, string, number, number][] = [
  ["bruno_a", "grin", "A", 0.15, 2.5], ["bruno_b", "smug", "B", 0.15, 0.6], ["bruno_c", "talk", "C", 0.5, 0.5],
  ["bruno_d", "surprised", "D", 2.6, 2.6], ["bruno_e", "grin", "E", 0.15, 2.3]];
ks.forEach(([k, ex, lab, aL, aR], i) => {
  const ox = 290 + i * 480, oy = H - 140; figure(k, ex, ox, oy, aL, aR);
  g.font = "900 90px sans-serif"; g.textAlign = "center"; g.lineWidth = 14; g.strokeStyle = "#000"; g.strokeText(lab, ox, 360); g.fillStyle = "#ffd21e"; g.fillText(lab, ox, 360);
});
(window as any).done = cv.toDataURL("image/png");
