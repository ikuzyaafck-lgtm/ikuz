// YouTube channel banner 2560x1440. Everything important inside the safe area 1546x423 (x 507..2053, y 508..931).
import { drawHead, drawBody, drawArm, ARM } from "../src/characters/draw";
const W = 2560, H = 1440, SX0 = 507, SX1 = 2053, SY0 = 508, SY1 = 931, CY = (SY0 + SY1) / 2;
const cv = document.createElement("canvas"); cv.width = W; cv.height = H; document.body.appendChild(cv);
const g = cv.getContext("2d")!;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
(async () => {
  await document.fonts.load("900 100px M");
  // background: deep space blue -> violet -> warm on the right
  const bg = g.createLinearGradient(0, 0, W, 0);
  bg.addColorStop(0, "#0b2a8a"); bg.addColorStop(0.45, "#2a1a9a"); bg.addColorStop(0.75, "#5a149a"); bg.addColorStop(1, "#1a0630");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 700; i++) { const r = rnd() * 2.6 + 0.6; g.globalAlpha = 0.35 + rnd() * 0.65; g.fillStyle = "#fff"; g.beginPath(); g.arc(rnd() * W, rnd() * H, r, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  // left: Earth
  const ex = 330, ey = CY + 20, er = 250;
  let rg = g.createRadialGradient(ex, ey, er * 0.9, ex, ey, er * 1.5); rg.addColorStop(0, "rgba(90,170,255,0.55)"); rg.addColorStop(1, "rgba(90,170,255,0)");
  g.fillStyle = rg; g.fillRect(0, 0, 900, H);
  g.save(); g.beginPath(); g.arc(ex, ey, er, 0, 7); g.clip();
  const sea = g.createRadialGradient(ex - 80, ey - 90, 20, ex, ey, er); sea.addColorStop(0, "#4ab0ff"); sea.addColorStop(1, "#1550c0"); g.fillStyle = sea; g.fillRect(ex - er, ey - er, 2 * er, 2 * er);
  g.fillStyle = "#4cc061"; for (const [x, y, a, b, r] of [[-70, -60, 120, 80, 0.4], [60, 70, 90, 130, -0.3], [-140, 110, 60, 50, 0], [150, -120, 70, 40, 0.6]]) { g.beginPath(); g.ellipse(ex + x, ey + y, a, b, r, 0, 7); g.fill(); }
  g.fillStyle = "rgba(255,255,255,0.85)"; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(ex - er + rnd() * 2 * er, ey - er + rnd() * 2 * er, 30 + rnd() * 40, 12 + rnd() * 10, 0, 0, 7); g.fill(); }
  const sh = g.createLinearGradient(ex - er, 0, ex + er, 0); sh.addColorStop(0.55, "rgba(0,0,40,0)"); sh.addColorStop(1, "rgba(0,0,40,0.55)"); g.fillStyle = sh; g.fillRect(ex - er, ey - er, 2 * er, 2 * er);
  g.restore(); g.lineWidth = 10; g.strokeStyle = "#0a1030"; g.beginPath(); g.arc(ex, ey, er, 0, 7); g.stroke();
  // right: black hole with glowing disk
  const bx = 2260, by = CY + 10, br = 150;
  rg = g.createRadialGradient(bx, by, br, bx, by, br * 3); rg.addColorStop(0, "rgba(255,140,40,0.7)"); rg.addColorStop(0.4, "rgba(255,60,90,0.25)"); rg.addColorStop(1, "rgba(255,60,90,0)");
  g.fillStyle = rg; g.fillRect(bx - br * 3, by - br * 3, br * 6, br * 6);
  const disk = (back: boolean) => { g.save(); g.translate(bx, by); g.scale(1, 0.28); g.rotate(0); for (let k = 0; k < 3; k++) { g.lineWidth = 46 - k * 12; g.strokeStyle = ["#ff7a1a", "#ffb43a", "#fff0b0"][k]; g.beginPath(); g.arc(0, 0, br * 2, back ? Math.PI : 0, back ? 2 * Math.PI : Math.PI); g.stroke(); } g.restore(); };
  disk(true);
  g.fillStyle = "#ffcf6a"; g.beginPath(); g.arc(bx, by, br * 1.08, 0, 7); g.fill();
  g.fillStyle = "#000"; g.beginPath(); g.arc(bx, by, br, 0, 7); g.fill();
  disk(false);
  // rocket streaking up near the top of the safe area
  g.save(); g.translate(2010, 330); g.rotate(0.6);
  const fl = g.createLinearGradient(0, 40, 0, 160); fl.addColorStop(0, "#fff3a0"); fl.addColorStop(1, "rgba(255,90,0,0)"); g.fillStyle = fl; g.beginPath(); g.moveTo(-16, 40); g.lineTo(0, 160); g.lineTo(16, 40); g.fill();
  g.fillStyle = "#e0302a"; g.beginPath(); g.moveTo(-26, 40); g.lineTo(-40, 62); g.lineTo(-18, 40); g.moveTo(26, 40); g.lineTo(40, 62); g.lineTo(18, 40); g.fill();
  g.fillStyle = "#f4f4f4"; g.strokeStyle = "#0a1030"; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -60); g.quadraticCurveTo(28, -20, 22, 45); g.lineTo(-22, 45); g.quadraticCurveTo(-28, -20, 0, -60); g.fill(); g.stroke();
  g.fillStyle = "#3aa0ff"; g.beginPath(); g.arc(0, -5, 10, 0, 7); g.fill(); g.stroke(); g.restore();
  // floating question marks
  g.font = "900 90px M"; g.textAlign = "center"; g.textBaseline = "middle";
  for (const [x, y, s, r, c] of [[1150, 1030, 1, -0.3, "#ffd21e"], [2110, 1000, 0.8, 0.25, "#ff5a4a"], [560, 1010, 0.9, 0.2, "#ffd21e"], [1860, 1080, 1.2, -0.2, "#ffd21e"], [620, 400, 0.8, 0.3, "#ff5a4a"], [1300, 390, 0.7, 0.2, "#ff5a4a"]] as const) {
    g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.lineWidth = 12; g.strokeStyle = "#0a1030"; g.strokeText("?", 0, 0); g.fillStyle = c; g.fillText("?", 0, 0); g.restore(); }
  // Bruno on a yellow burst (same look as the avatar)
  const ox = 780, P = 300, oy = SY0 + 2.495 * P + 2;
  const hx = ox, hy = oy - 1.92 * P;
  g.save(); g.beginPath(); g.arc(hx, CY + 20, 265, 0, 7); g.clip(); g.translate(hx, CY + 20);
  for (let i = 0; i < 24; i++) { g.rotate(Math.PI / 12); g.fillStyle = i % 2 ? "#ffc400" : "#ffe04a"; g.beginPath(); g.moveTo(0, 0); g.lineTo(400, -60); g.lineTo(400, 60); g.closePath(); g.fill(); }
  g.restore(); g.lineWidth = 12; g.strokeStyle = "#0a1030"; g.beginPath(); g.arc(hx, CY + 20, 265, 0, 7); g.stroke();
  function part(w: number, h: number, f: (c: CanvasRenderingContext2D) => void) { const c = document.createElement("canvas"); c.width = w * 2; c.height = h * 2; const x = c.getContext("2d")!; x.scale(2, 2); f(x); return c; }
  const body = part(512, 768, (c) => drawBody(c, "bruno", 8)), head = part(512, 512, (c) => drawHead(c, "bruno", "grin", 8 * 445 / 512));
  const arm = part(ARM.w, ARM.h, (c) => drawArm(c, "bruno", 8));
  g.drawImage(body, ox - 0.5 * P, oy - 1.5 * P, P, 1.5 * P);
  const armW = ARM.w / ARM.ppu * P, armH = ARM.h / ARM.ppu * P, pvy = ARM.pivotY / ARM.ppu * P;
  for (const [sx, ang] of [[-1, 0.25], [1, 2.55]] as const) { g.save(); g.translate(ox + sx * 0.2 * P, oy - 1.36 * P); g.rotate(-sx * ang); g.scale(sx, 1); g.drawImage(arm, -armW / 2, -pvy, armW, armH); g.restore(); }
  g.drawImage(head, ox - 0.575 * P, oy - (1.42 + 0.5 + 0.575) * P, 1.15 * P, 1.15 * P);
  // title
  const tx = 1545;
  const txt = (s: string, x: number, y: number, size: number, fill: string, stroke = "#0a1030", sw = 18) => { g.font = `900 ${size}px M`; g.lineJoin = "round"; g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(s, x, y); g.fillStyle = fill; g.fillText(s, x, y); };
  g.textAlign = "center";
  g.save(); g.shadowColor = "rgba(0,0,0,0.5)"; g.shadowBlur = 30; g.shadowOffsetY = 10; txt("WAS WÄRE,", tx, SY0 + 92, 132, "#ffffff"); g.restore();
  // yellow banner with red text
  g.save(); g.translate(tx, SY0 + 238); g.rotate(-0.03);
  g.font = "900 132px M"; const bw = g.measureText("WENN…?").width + 90;
  g.fillStyle = "#0a1030"; g.fillRect(-bw / 2 + 12, -78 + 12, bw, 156); g.fillStyle = "#ffd21e"; g.fillRect(-bw / 2, -78, bw, 156);
  g.lineWidth = 10; g.strokeStyle = "#0a1030"; g.strokeRect(-bw / 2, -78, bw, 156);
  txt("WENN…?", 0, 6, 132, "#e0302a", "#0a1030", 14); g.restore();
  txt("Echte Wissenschaft · Verrückte Fragen", tx + 10, SY1 - 50, 40, "#ffffff", "#0a1030", 12);
  (window as any).done = cv.toDataURL("image/png");
})();
