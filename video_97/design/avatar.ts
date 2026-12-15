// Channel avatar: Bruno bust on a bold yellow/red burst (reads at 48 px).
import { drawHead, drawBody, drawArm, ARM } from "../src/characters/draw";
const W = 1024; const cv = document.createElement("canvas"); cv.width = cv.height = W; document.body.appendChild(cv);
const g = cv.getContext("2d")!;
g.fillStyle = "#ffd21e"; g.fillRect(0, 0, W, W);
g.save(); g.translate(W / 2, W * 0.52); for (let i = 0; i < 24; i++) { g.rotate(Math.PI / 12); g.fillStyle = i % 2 ? "#ffc400" : "#ffe04a"; g.beginPath(); g.moveTo(0, 0); g.lineTo(900, -120); g.lineTo(900, 120); g.closePath(); g.fill(); } g.restore();
function part(w: number, h: number, f: (c: CanvasRenderingContext2D) => void) { const c = document.createElement("canvas"); c.width = w * 2; c.height = h * 2; const x = c.getContext("2d")!; x.scale(2, 2); f(x); return c; }
const P = 680, ox = W / 2, oy = 1690;
const body = part(512, 768, (c) => drawBody(c, "bruno", 8)), head = part(512, 512, (c) => drawHead(c, "bruno", "grin", 8 * 445 / 512));
const arm = part(ARM.w, ARM.h, (c) => drawArm(c, "bruno", 8));
g.drawImage(body, ox - 0.5 * P, oy - 1.5 * P, P, 1.5 * P);
const armW = ARM.w / ARM.ppu * P, armH = ARM.h / ARM.ppu * P, pvy = ARM.pivotY / ARM.ppu * P;
for (const [sx, ang] of [[-1, 0.25], [1, 2.55]] as const) { g.save(); g.translate(ox + sx * 0.2 * P, oy - 1.36 * P); g.rotate(-sx * ang); g.scale(sx, 1); g.drawImage(arm, -armW / 2, -pvy, armW, armH); g.restore(); }
g.drawImage(head, ox - 0.575 * P, oy - (1.42 + 0.5 + 0.575) * P, 1.15 * P, 1.15 * P);
(window as any).done = cv.toDataURL("image/png");
