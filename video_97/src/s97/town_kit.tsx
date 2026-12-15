// Agent "town" props for the 1997 long video: bakery interior, split-flap price tags, Stadtplan (animated paper),
// 90s city bus (exterior), front street with the bus stop, sky/sun from tod.ts, comic sprites.
// All opaque (merged geometry / canvas boards); FX sprites are alpha-cut + flagged cutout (§21A).
import * as THREE from "three";
import React, { useMemo } from "react";
import { paint, wood, tarmac } from "../materials";
import { GeoBuilder, V3, board, fitText, rng, slabs, MAT } from "../kit/build";
import { House, HouseSpec, buildBench, buildLantern } from "../kit/street";
import { GradientSky } from "../world/props";
import type { Light } from "../shared/tod";
import { Merged, spriteMat } from "../s90/town_props";

const hex = (c: THREE.Color) => `#${c.getHexString()}`;
const ink = (c: CanvasRenderingContext2D, lw: number) => { c.lineWidth = lw; c.strokeStyle = "#000"; c.lineJoin = "round"; c.lineCap = "round"; };
const P = (c: string, o: any = {}) => paint(c, { raw: true, ...o });

// ================================================================== LIGHT + SKY (from tod.ts)
export const SunL: React.FC<{ L: Light; target: V3; size?: number; k?: number }> = ({ L, target, size = 30, k = 1 }) => {
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight("#ffffff", 1); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0005; l.shadow.normalBias = 0.03; l.shadow.radius = 3;
    const c = l.shadow.camera as THREE.OrthographicCamera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 1; c.far = 200; c.updateProjectionMatrix(); return l;
  }, [size]);
  light.intensity = L.sunInt * k; light.color.copy(L.sunColor);
  const d = L.sunDir;
  return <><primitive object={light} position={[target[0] + d[0] * 2, target[1] + d[1] * 2, target[2] + d[2] * 2]} /><primitive object={light.target} position={target} /></>;
};
let _cloudM: THREE.MeshBasicMaterial[] | null = null;
function cloudMats() {
  if (_cloudM) return _cloudM;
  _cloudM = [0, 1, 2].map((v) => {
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256; const c = cv.getContext("2d")!; const r = rng(11 + v * 7);
    const blobs: [number, number, number][] = []; const n = 5 + v;
    for (let i = 0; i < n; i++) { const x = 90 + (i / (n - 1)) * 330 + (r() - 0.5) * 30; blobs.push([x, 165 - Math.sin((i / (n - 1)) * Math.PI) * (55 + r() * 25), 48 + Math.sin((i / (n - 1)) * Math.PI) * 30 + r() * 12]); }
    blobs.push([256, 190, 70]);
    const path = (d: number) => { c.beginPath(); for (const [x, y, rr] of blobs) { c.moveTo(x + rr + d, y); c.arc(x, y, rr + d, 0, Math.PI * 2); } };
    c.save(); c.beginPath(); c.rect(0, 0, 512, 214); c.clip();
    path(7); c.fillStyle = "#1a2a4a"; c.fill(); path(0); c.fillStyle = "#ffffff"; c.fill();
    c.globalCompositeOperation = "source-atop"; const g = c.createLinearGradient(0, 120, 0, 214); g.addColorStop(0, "rgba(160,190,235,0)"); g.addColorStop(1, "rgba(150,180,230,0.75)"); c.fillStyle = g; c.fillRect(0, 0, 512, 256);
    c.restore(); c.fillStyle = "#1a2a4a"; c.fillRect(70, 207, 372, 7);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, fog: false, toneMapped: false, color: new THREE.Color(0.92, 0.92, 0.92) });
  });
  return _cloudM;
}
/** gradient sky in the tod colours + inked cartoon clouds (slow drift) */
export const TodSky: React.FC<{ L: Light; t: number }> = ({ L, t }) => {
  const cl = useMemo(() => { const r = rng(5); return Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2 + r() * 0.3, R = 38 + r() * 34; return { a, R, y: 70 + r() * 28, s: 36 + r() * 20, v: i % 3 }; }); }, []);
  const M = cloudMats();
  return <>
    <GradientSky top={hex(L.skyTop)} mid={hex(L.skyMid)} horizon={hex(L.skyHorizon)} r={260} />
    {cl.map((c, i) => { const a = c.a + t * 0.004; return <mesh key={i} position={[Math.sin(a) * c.R, c.y, Math.cos(a) * c.R]} rotation={[0.9, a + Math.PI, 0, "YXZ"]} material={M[c.v]}><planeGeometry args={[c.s, c.s / 2]} /></mesh>; })}
  </>;
};

// ================================================================== SPRITES (alpha-cut, camera-facing via Billboard)
/** speech bubble: text (+ optional lady/handset icon on the left) */
export const speechMat = (text: string, icon: "" | "lady" | "phone" = "", tail = -1) => spriteMat(`t97-speech|${text}|${icon}|${tail}`, 1024, 420, (c, W, H) => {
  const x0 = 30, y0 = 24, w = W - 60, h = H - 130;
  const shape = () => { c.beginPath(); c.roundRect(x0, y0, w, h, 70); c.moveTo(W / 2 + tail * 120, y0 + h - 4); c.lineTo(W / 2 + tail * 250, H - 18); c.lineTo(W / 2 + tail * 20, y0 + h - 4); };
  ink(c, 26); shape(); c.stroke(); c.fillStyle = "#fffdf4"; shape(); c.fill();
  let tx = W / 2;
  if (icon === "lady") { // round portrait: auburn bun, pearl necklace, lipstick smile
    const cx = 175, cy = y0 + h / 2; c.fillStyle = "#f4dcc0"; ink(c, 12); c.beginPath(); c.arc(cx, cy, 118, 0, 7); c.fillStyle = "#f6e6a8"; c.fill(); c.stroke();
    c.save(); c.beginPath(); c.arc(cx, cy, 112, 0, 7); c.clip();
    c.fillStyle = "#c4475a"; c.beginPath(); c.ellipse(cx, cy + 150, 120, 80, 0, 0, 7); c.fill(); // blouse
    c.fillStyle = "#7a3b22"; c.beginPath(); c.arc(cx, cy - 62, 44, 0, 7); c.fill(); // bun
    c.fillStyle = "#f8d9bc"; c.beginPath(); c.ellipse(cx, cy + 8, 58, 66, 0, 0, 7); c.fill(); ink(c, 7); c.stroke();
    c.fillStyle = "#7a3b22"; c.beginPath(); c.ellipse(cx, cy - 34, 62, 34, 0, Math.PI, 0); c.fill();
    c.fillStyle = "#111"; for (const sx of [-22, 22]) { c.beginPath(); c.arc(cx + sx, cy + 4, 7, 0, 7); c.fill(); }
    c.strokeStyle = "#c0303a"; c.lineWidth = 7; c.beginPath(); c.arc(cx, cy + 28, 18, 0.2, Math.PI - 0.2); c.stroke();
    c.fillStyle = "#fff"; for (let i = 0; i < 7; i++) { const a = 0.55 + i * 0.34; c.beginPath(); c.arc(cx + Math.cos(a) * 60, cy + 70 + Math.sin(a) * 14, 8, 0, 7); c.fill(); }
    c.restore(); ink(c, 12); c.beginPath(); c.arc(cx, cy, 112, 0, 7); c.stroke();
    tx = 175 + 118 + (W - 60 - 175 - 118) / 2 + 10;
  } else if (icon === "phone") {
    c.save(); c.translate(150, y0 + h / 2); c.rotate(-0.5); c.fillStyle = "#2c2f36"; c.beginPath(); c.roundRect(-80, -20, 160, 40, 18); c.fill(); for (const x of [-64, 64]) { c.beginPath(); c.roundRect(x - 26, -8, 52, 56, 16); c.fill(); } c.restore();
    tx = 150 + (W - 150) / 2;
  }
  c.fillStyle = "#1a1a22"; c.textAlign = "center"; c.textBaseline = "middle";
  const maxW = icon ? W - 60 - (tx - (W - tx)) - 40 : w - 80;
  const lines = text.split("\n");
  const size = Math.min(...lines.map((l) => fitText(c, l, Math.max(200, icon ? (W - 40 - tx) * 2 - 40 : maxW), lines.length > 1 ? 96 : 118, (s) => `900 ${s}px "Arial Black", "DejaVu Sans", Arial`)));
  c.font = `900 ${size}px "Arial Black", "DejaVu Sans", Arial`;
  lines.forEach((l, i) => c.fillText(l, tx, y0 + h / 2 + (i - (lines.length - 1) / 2) * size * 1.12 + 4));
});
/** thought cloud with a payslip ("Lohn 1997") */
export const payThoughtMat = () => spriteMat("t97-paythought", 640, 560, (c, W, H) => {
  const blobs: [number, number, number][] = [[200, 200, 120], [330, 160, 130], [450, 210, 115], [300, 300, 140], [440, 320, 100], [180, 320, 95]];
  const path = (d: number) => { c.beginPath(); for (const [x, y, r] of blobs) { c.moveTo(x + r + d, y); c.arc(x, y, r + d, 0, 7); } };
  c.fillStyle = "#000"; path(12); c.fill(); for (const [x, y, r] of [[150, 470, 34], [95, 525, 20]] as const) { c.beginPath(); c.arc(x, y, r + 10, 0, 7); c.fill(); }
  c.fillStyle = "#fffdf4"; path(0); c.fill(); for (const [x, y, r] of [[150, 470, 34], [95, 525, 20]] as const) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  // payslip
  c.save(); c.translate(320, 250); c.rotate(-0.06); ink(c, 8); c.fillStyle = "#f4f0dc"; c.fillRect(-150, -120, 300, 240); c.strokeRect(-150, -120, 300, 240);
  c.fillStyle = "#1e2a4a"; c.textAlign = "center"; c.font = `900 50px "Arial Black", Arial`; c.fillText("LOHN", 0, -64);
  c.font = `bold 30px "DejaVu Sans", Arial`; c.fillText("1997", 0, -24);
  c.fillStyle = "#8a8a90"; for (let i = 0; i < 3; i++) c.fillRect(-120, 0 + i * 22, 150, 8);
  c.fillStyle = "#c0302a"; c.font = `900 48px "Arial Black", Arial`; c.fillText("DM", 80, 70);
  c.fillStyle = "#c0302a"; c.beginPath(); c.moveTo(118, -60); c.lineTo(150, -60); c.lineTo(134, -20); c.closePath(); c.fill(); // small red down-arrow
  c.restore();
});
/** a hand with index finger + thumb (pinch-zoom gesture), drawn pointing up; open = 0..1 spread */
export const pinchMat = (open: number) => spriteMat(`t97-pinch|${Math.round(open * 4)}`, 320, 420, (c, W, H) => {
  const sp = Math.round(open * 4) / 4, sk = "#f4d0ae";
  c.save(); c.translate(W / 2, H - 40);
  const finger = (ang: number, len: number) => { c.save(); c.rotate(ang); ink(c, 16); c.fillStyle = sk; c.beginPath(); c.roundRect(-26, -len, 52, len, 26); c.stroke(); c.fill(); c.fillStyle = "#f8e4d0"; c.beginPath(); c.ellipse(0, -len + 22, 14, 10, 0, 0, 7); c.fill(); c.restore(); };
  // red hoodie sleeve
  ink(c, 16); c.fillStyle = "#e0302a"; c.beginPath(); c.roundRect(-70, -20, 140, 80, 20); c.stroke(); c.fill();
  finger(-0.25 - sp * 0.55, 200); finger(0.35 + sp * 0.5, 170);
  ink(c, 16); c.fillStyle = sk; c.beginPath(); c.ellipse(0, -60, 70, 66, 0, 0, 7); c.stroke(); c.fill();
  c.strokeStyle = "#c8946a"; c.lineWidth = 6; c.beginPath(); c.moveTo(-30, -80); c.quadraticCurveTo(0, -60, 30, -80); c.stroke();
  c.restore();
});
/** "zoom" arrows ↖ ↘ (failed pinch) */
export const zoomArrowsMat = () => spriteMat("t97-zoomarr", 320, 320, (c, W) => {
  const arr = (a: number) => { c.save(); c.translate(W / 2, W / 2); c.rotate(a); c.translate(70, 0);
    for (const pass of [0, 1]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(70, 0); c.moveTo(70, 0); c.lineTo(45, -22); c.moveTo(70, 0); c.lineTo(45, 22); if (pass === 0) ink(c, 26); else { c.lineWidth = 12; c.strokeStyle = "#ffd21e"; } c.stroke(); } c.restore(); };
  arr(-Math.PI * 0.75); arr(Math.PI * 0.25);
});
/** wind gust swooshes */
export const windMat = (v: number) => spriteMat(`t97-wind|${v}`, 512, 256, (c, W, H) => {
  for (const pass of [0, 1]) for (let i = 0; i < 3; i++) { const y = 60 + i * 66, x0 = 30 + ((i + v) % 3) * 40;
    c.beginPath(); c.moveTo(x0, y); c.bezierCurveTo(x0 + 160, y - 30, x0 + 300, y + 30, x0 + 380, y - 6); c.arc(x0 + 380, y - 36, 30, Math.PI / 2, -Math.PI * 0.6, true);
    if (pass === 0) ink(c, 22); else { c.lineWidth = 10; c.strokeStyle = "#ffffff"; } c.stroke(); }
});
/** tap ripple (double tap on paper) */
export const rippleMat = () => spriteMat("t97-ripple", 256, 256, (c, W) => {
  for (const pass of [0, 1]) for (const r of [40, 80, 112]) { c.beginPath(); c.arc(W / 2, W / 2, r, 0, 7); if (pass === 0) ink(c, 16); else { c.lineWidth = 7; c.strokeStyle = "#7fd0ff"; } c.stroke(); }
});
/** loading spinner (Bruno waits for paper to "load") */
export const spinnerMat = (k: number) => spriteMat(`t97-spin|${k % 8}`, 256, 256, (c, W) => {
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, on = (i + k) % 8; c.fillStyle = "#000"; c.beginPath(); c.arc(W / 2 + Math.cos(a) * 84, W / 2 + Math.sin(a) * 84, 30, 0, 7); c.fill();
    c.fillStyle = on < 3 ? "#ffd21e" : "#f4f0e4"; c.beginPath(); c.arc(W / 2 + Math.cos(a) * 84, W / 2 + Math.sin(a) * 84, 20, 0, 7); c.fill(); }
});
/** brown leather wallet, opened, a note sticking out */
export const walletMat = () => spriteMat("t97-wallet", 320, 240, (c, W, H) => {
  ink(c, 12); c.fillStyle = "#b8d8a8"; c.save(); c.translate(150, 70); c.rotate(-0.25); c.fillRect(-90, -40, 180, 80); c.strokeRect(-90, -40, 180, 80); c.fillStyle = "#4a6a3a"; c.font = `900 44px Arial`; c.textAlign = "center"; c.fillText("20", 0, 16); c.restore();
  ink(c, 12); c.fillStyle = "#7a4a26"; c.beginPath(); c.roundRect(30, 90, 260, 130, 22); c.fill(); c.stroke();
  c.strokeStyle = "#c89a5a"; c.lineWidth = 5; c.setLineDash([12, 8]); c.beginPath(); c.roundRect(44, 104, 232, 102, 16); c.stroke(); c.setLineDash([]);
});
/** goods for Bruno's armful: 0 loaf, 1 Brezel, 2 cake box, 3 Berliner, 4 baguette, 5 Brötchen bag */
export const goodsMat = (k: number) => spriteMat(`t97-goods|${k}`, 384, 256, (c, W, H) => {
  ink(c, 12);
  if (k === 0) { c.fillStyle = "#b8743a"; c.beginPath(); c.ellipse(W / 2, H / 2 + 20, 160, 80, 0, 0, 7); c.fill(); c.stroke(); c.strokeStyle = "#e8c090"; c.lineWidth = 9; for (const x of [-70, -10, 50]) { c.beginPath(); c.moveTo(W / 2 + x, H / 2 - 20); c.lineTo(W / 2 + x + 40, H / 2 + 40); c.stroke(); } }
  else if (k === 1) { c.lineWidth = 46; c.strokeStyle = "#000"; const br = () => { c.beginPath(); c.moveTo(130, 220); c.bezierCurveTo(120, 120, 40, 40, 110, 40); c.bezierCurveTo(170, 40, 200, 120, 192, 150); c.bezierCurveTo(184, 120, 214, 40, 274, 40); c.bezierCurveTo(344, 40, 264, 120, 254, 220); c.moveTo(110, 150); c.lineTo(274, 150); }; br(); c.stroke(); c.lineWidth = 26; c.strokeStyle = "#a8622e"; br(); c.stroke(); c.fillStyle = "#fff"; for (let i = 0; i < 14; i++) c.fillRect(90 + (i * 37) % 200, 50 + (i * 53) % 150, 6, 6); }
  else if (k === 2) { c.fillStyle = "#f4ecd8"; c.fillRect(40, 60, W - 80, 160); c.strokeRect(40, 60, W - 80, 160); c.strokeStyle = "#d83a5a"; c.lineWidth = 14; c.beginPath(); c.moveTo(W / 2, 60); c.lineTo(W / 2, 220); c.moveTo(40, 140); c.lineTo(W - 40, 140); c.stroke(); ink(c, 10); c.fillStyle = "#d83a5a"; c.beginPath(); c.ellipse(W / 2 - 30, 50, 34, 22, -0.4, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(W / 2 + 30, 50, 34, 22, 0.4, 0, 7); c.fill(); c.stroke(); }
  else if (k === 3) { for (const [x, y] of [[130, 150], [250, 150], [190, 100]] as const) { ink(c, 12); c.fillStyle = "#d8984a"; c.beginPath(); c.arc(x, y, 70, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#f8f4ec"; c.beginPath(); c.ellipse(x, y - 30, 46, 18, 0, 0, 7); c.fill(); c.fillStyle = "#c0303a"; c.beginPath(); c.arc(x + 30, y + 6, 10, 0, 7); c.fill(); } }
  else if (k === 4) { c.save(); c.translate(W / 2, H / 2); c.rotate(-0.12); c.fillStyle = "#c8843a"; c.beginPath(); c.roundRect(-180, -36, 360, 72, 36); c.fill(); c.stroke(); c.strokeStyle = "#f0d0a0"; c.lineWidth = 8; for (const x of [-120, -50, 20, 90]) { c.beginPath(); c.moveTo(x, -20); c.lineTo(x + 40, 14); c.stroke(); } c.restore(); }
  else { c.fillStyle = "#e8dcc0"; c.beginPath(); c.moveTo(90, 230); c.lineTo(80, 50); c.lineTo(300, 50); c.lineTo(290, 230); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#c8843a"; for (const x of [130, 200, 260]) { c.beginPath(); c.arc(x, 48, 34, Math.PI, 0); c.fill(); c.stroke(); } c.fillStyle = "#7a5a3a"; c.font = `bold 34px "DejaVu Serif", serif`; c.textAlign = "center"; c.fillText("Bäckerei", W / 2, 150); }
});
/** big red "×2" stamp */
export const stampMat = (txt: string) => spriteMat(`t97-stamp|${txt}`, 360, 260, (c, W, H) => {
  c.save(); c.translate(W / 2, H / 2); c.rotate(-0.16); ink(c, 18); c.fillStyle = "#fff4e0"; c.beginPath(); c.roundRect(-150, -90, 300, 180, 30); c.fill(); c.stroke();
  c.strokeStyle = "#d02a2a"; c.lineWidth = 12; c.beginPath(); c.roundRect(-130, -72, 260, 144, 20); c.stroke();
  c.fillStyle = "#d02a2a"; c.textAlign = "center"; c.textBaseline = "middle"; fitText(c, txt, 230, 130, (s) => `900 ${s}px "Arial Black", Arial`); c.fillText(txt, 0, 6); c.restore();
});
/** baker's toque (white hat) */
export const toqueMat = () => spriteMat("t97-toque", 256, 256, (c, W, H) => {
  ink(c, 14); c.fillStyle = "#fbfaf4";
  c.beginPath(); c.moveTo(60, 230); c.lineTo(60, 150); c.arc(70, 110, 50, Math.PI * 0.7, Math.PI * 1.7); c.arc(128, 70, 58, Math.PI * 1.1, Math.PI * 1.9); c.arc(186, 110, 50, Math.PI * 1.3, Math.PI * 0.3); c.lineTo(196, 230); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = "#d8d4c8"; c.lineWidth = 6; c.beginPath(); c.moveTo(60, 200); c.lineTo(196, 200); c.stroke();
}, 0.9);
/** spit-out of the Teuro-gasp etc: sweat-free generic speed lines */
export const speedMat = () => spriteMat("t97-speed", 256, 128, (c, W, H) => {
  for (const pass of [0, 1]) for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(20 + i * 10, 20 + i * 28); c.lineTo(W - 20 - i * 30, 20 + i * 28); if (pass === 0) ink(c, 14); else { c.lineWidth = 6; c.strokeStyle = "#fff"; } c.stroke(); }
});
/** "1 DM"-coin seen flat (ground coin, Wurst's mouth) — re-export of the s90 sprite is fine; this is the 3D one */
export const Coin3D: React.FC<{ p: V3; roll: number; tilt: number; yaw: number }> = ({ p, roll, tilt, yaw }) =>
  <group position={p} rotation={[0, yaw, 0]}>
    <group rotation={[tilt, 0, 0]}>
      <group rotation={[0, 0, roll]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={P("#d8dce0", { metal: 0.6, rough: 0.3 })} castShadow><cylinderGeometry args={[0.09, 0.09, 0.022, 24]} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={P("#a8adb4", { metal: 0.5, rough: 0.4 })}><torusGeometry args={[0.088, 0.008, 4, 24]} /></mesh>
      </group>
    </group>
  </group>;

// ================================================================== SPLIT-FLAP CARDS (price tags, year)
type CardDraw = (c: CanvasRenderingContext2D, W: number, H: number, v: string) => void;
const drawTag: CardDraw = (c, W, H, v) => {
  const [name, price] = v.split("|");
  c.fillStyle = "#fffaf0"; c.fillRect(0, 0, W, H);
  c.strokeStyle = "#c8282e"; c.lineWidth = 16; c.strokeRect(14, 14, W - 28, H - 28);
  c.fillStyle = "#2a2430"; c.textAlign = "center"; c.textBaseline = "middle";
  fitText(c, name, W - 80, 72, (s) => `bold italic ${s}px "DejaVu Serif", serif`); c.fillText(name, W / 2, H * 0.27);
  const euro = price.includes("€");
  c.fillStyle = euro ? "#1d3aa8" : "#c8282e"; fitText(c, price, W - 70, 132, (s) => `900 ${s}px "Arial Black", "DejaVu Sans", Arial`); c.fillText(price, W / 2, H * 0.69);
};
const drawYear: CardDraw = (c, W, H, v) => {
  c.fillStyle = "#f6f2e6"; c.fillRect(0, 0, W, H); c.fillStyle = "#c8282e"; c.fillRect(0, 0, W, H * 0.24);
  c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `bold ${Math.round(H * 0.13)}px "DejaVu Sans", Arial`; c.fillText("KALENDER", W / 2, H * 0.12);
  c.fillStyle = v === "2002" ? "#1d3aa8" : "#1e1e24"; c.font = `900 ${Math.round(H * 0.5)}px "Arial Black", "DejaVu Sans", Arial`; c.fillText(v, W / 2, H * 0.62);
};
const DRAW: Record<string, CardDraw> = { tag: drawTag, year: drawYear };
const halfMat = (kind: string, v: string, half: 0 | 1) => board(`t97-flap|${kind}|${v}|${half}`, 512, 180, (c, W, H) => {
  c.save(); c.translate(0, half ? -H : 0); DRAW[kind](c, W, H * 2, v); c.restore();
  c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(0, half ? 0 : H - 5, W, 5); // hinge shadow
});
/** split-flap card facing +z: values[i] shown after flips[i-1]; each flip takes `dur` s (time = local seconds) */
export const FlipCard: React.FC<{ p: V3; rot?: number; w: number; h: number; kind: "tag" | "year"; values: string[]; flips: number[]; time: number; dur?: number; frame?: boolean }> =
  ({ p, rot = 0, w, h, kind, values, flips, time, dur = 0.26, frame = true }) => {
    let i = 0; while (i < flips.length && time >= flips[i] + dur) i++;
    const flipping = i < flips.length && time >= flips[i];
    const prev = values[Math.min(i, values.length - 1)], next = values[Math.min(i + 1, values.length - 1)];
    const a = flipping ? Math.PI * Math.min(1, (time - flips[i]) / dur) : 0;
    const top = flipping ? next : prev, bottom = flipping && a > Math.PI / 2 ? next : prev;
    const hh = h / 2;
    return <group position={p} rotation={[0, rot, 0]}>
      {frame && <mesh position={[0, 0, -0.025]} material={P("#3a3a40", { rough: 0.6 })} castShadow><boxGeometry args={[w + 0.05, h + 0.05, 0.04]} /></mesh>}
      <mesh position={[0, hh / 2, 0]} material={halfMat(kind, top, 0)}><planeGeometry args={[w, hh]} /></mesh>
      <mesh position={[0, -hh / 2, 0]} material={halfMat(kind, bottom, 1)}><planeGeometry args={[w, hh]} /></mesh>
      {flipping && (a < Math.PI / 2
        ? <group rotation={[a, 0, 0]} position={[0, 0, 0.004]}><mesh position={[0, hh / 2, 0]} material={halfMat(kind, prev, 0)}><planeGeometry args={[w, hh]} /></mesh></group>
        : <group rotation={[a - Math.PI, 0, 0]} position={[0, 0, 0.004]}><mesh position={[0, -hh / 2, 0]} material={halfMat(kind, next, 1)}><planeGeometry args={[w, hh]} /></mesh></group>)}
      <mesh position={[0, 0, 0.006]} material={P("#222")}><planeGeometry args={[w, 0.008]} /></mesh>
    </group>;
  };

// ================================================================== BAKERY INTERIOR (set-local; room x −5..5, z −3.5..3.5, open front at +z)
export const BAK = { w: 10, d: 7, h: 3.6, counterZ: -1.55, counterD: 0.9, counterH: 1.05, counterX0: -4.4, counterX1: 1.9 };
const brezelCurve = () => {
  const Q: [number, number, number][] = [[-0.35, -0.62, 0], [-0.12, -0.25, 0.08], [0.1, 0.05, 0.1], [0.45, 0.5, 0], [0.82, 0.42, 0], [0.98, 0.0, 0], [0.78, -0.5, 0], [0.35, -0.78, 0],
    [0, -0.82, 0], [-0.35, -0.78, 0], [-0.78, -0.5, 0], [-0.98, 0.0, 0], [-0.82, 0.42, 0], [-0.45, 0.5, 0], [-0.1, 0.05, -0.1], [0.12, -0.25, -0.08], [0.35, -0.62, 0]];
  return new THREE.CatmullRomCurve3(Q.map((q) => new THREE.Vector3(...q)));
};
let _bz: THREE.BufferGeometry | null = null;
export const brezelGeo = () => (_bz ??= new THREE.TubeGeometry(brezelCurve(), 48, 0.15, 8, false));
const tile = (a: string, b: string) => board(`t97-floor|${a}|${b}`, 256, 256, (c, W) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * 64, j * 64, 64, 64); } c.strokeStyle = "rgba(0,0,0,0.12)"; c.lineWidth = 2; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, W); c.moveTo(0, i * 64); c.lineTo(W, i * 64); c.stroke(); } });
const floorMat = () => { const m = tile("#e8d8b4", "#b8603a").clone(); const t = (m.map as THREE.Texture).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 7); t.needsUpdate = true; m.map = t; return m; };
const wallTileMat = () => board("t97-walltile", 256, 256, (c, W) => { c.fillStyle = "#f4f0e4"; c.fillRect(0, 0, W, W); c.strokeStyle = "#d8d0bc"; c.lineWidth = 3; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, W); c.moveTo(0, i * 32); c.lineTo(W, i * 32); c.stroke(); } c.fillStyle = "#6a9a5a"; for (let i = 0; i < 8; i++) c.fillRect(i * 32 + 6, 100, 20, 20); });
const shopSignMat = () => board("t97-baksign", 1024, 220, (c, W, H) => {
  c.fillStyle = "#5a3420"; c.fillRect(0, 0, W, H); c.fillStyle = "#f6e6c0"; c.fillRect(14, 14, W - 28, H - 28);
  c.fillStyle = "#8a4a22"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `bold italic 120px "DejaVu Serif", serif`; c.fillText("Bäckerei Krümel", W / 2, H / 2 + 8);
  c.strokeStyle = "#c8943a"; c.lineWidth = 6; for (const x of [60, W - 60]) { c.beginPath(); c.arc(x, H / 2, 30, 0, 7); c.stroke(); }
});
const chalkMat = () => board("t97-chalk", 400, 520, (c, W, H) => {
  c.fillStyle = "#6a4a30"; c.fillRect(0, 0, W, H); c.fillStyle = "#24302a"; c.fillRect(16, 16, W - 32, H - 32);
  c.fillStyle = "#f4f0e4"; c.textAlign = "center"; c.font = `bold 52px "DejaVu Sans", Arial`; c.fillText("Heute", W / 2, 90);
  c.font = `bold 40px "DejaVu Sans", Arial`; c.fillStyle = "#f8d870"; c.fillText("Bienenstich", W / 2, 170);
  c.fillStyle = "#f4f0e4"; c.font = `bold 46px "DejaVu Sans", Arial`; c.fillText("1,80 DM", W / 2, 236);
  c.font = `bold 34px "DejaVu Sans", Arial`; c.fillStyle = "#a8e0f8"; c.fillText("Kaffee", W / 2, 330); c.fillText("1,50 DM", W / 2, 380);
  c.strokeStyle = "#f4f0e4"; c.lineWidth = 4; c.beginPath(); c.moveTo(80, 270); c.lineTo(W - 80, 270); c.stroke();
});
const eisBoard = () => board("t97-eisboard", 640, 400, (c, W, H) => {
  c.fillStyle = "#3a8ac8"; c.fillRect(0, 0, W, H); c.fillStyle = "#f8f4e8"; c.fillRect(14, 14, W - 28, H - 28);
  c.fillStyle = "#e05a8a"; c.font = `900 110px "Arial Black", Arial`; c.textAlign = "center"; c.fillText("EIS", W / 2 + 70, 130);
  // cone
  c.fillStyle = "#d8a050"; c.beginPath(); c.moveTo(70, 160); c.lineTo(170, 160); c.lineTo(120, 360); c.closePath(); c.fill(); c.strokeStyle = "#a87030"; c.lineWidth = 4; c.stroke();
  for (const [x, y, col] of [[92, 140, "#f8b8c8"], [148, 140, "#fff0c0"], [120, 96, "#8a5a3a"]] as const) { c.fillStyle = col; c.beginPath(); c.arc(x, y, 38, 0, 7); c.fill(); }
  c.fillStyle = "#2a3a5a"; c.font = `bold 44px "DejaVu Sans", Arial`; c.fillText("Vanille · Schoko", W / 2 + 70, 210); c.fillText("Erdbeer · Zitrone", W / 2 + 70, 266);
  c.fillText("Nuss · Malaga", W / 2 + 70, 322);
});
const photoMat = () => board("t97-photo", 400, 300, (c, W, H) => {
  c.fillStyle = "#8a6a3a"; c.fillRect(0, 0, W, H); const g = c.createLinearGradient(0, 20, 0, H - 20); g.addColorStop(0, "#8ac0e8"); g.addColorStop(0.55, "#f6e8c0"); g.addColorStop(0.56, "#e8b840"); g.addColorStop(1, "#c89028"); c.fillStyle = g; c.fillRect(20, 20, W - 40, H - 40);
  c.strokeStyle = "#a87818"; c.lineWidth = 4; for (let i = 0; i < 30; i++) { const x = 30 + i * 12; c.beginPath(); c.moveTo(x, H - 20); c.lineTo(x + 6, H * 0.55); c.stroke(); }
  c.fillStyle = "#fff8d0"; c.beginPath(); c.arc(W - 90, 70, 26, 0, 7); c.fill();
});
const registerFront = () => board("t97-register", 256, 128, (c, W, H) => { c.fillStyle = "#2a2a30"; c.fillRect(0, 0, W, H); c.fillStyle = "#2a3a20"; c.fillRect(16, 16, W - 32, H - 32); c.fillStyle = "#a8f070"; c.font = `bold 60px "DejaVu Sans Mono", monospace`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("0,40", W / 2, H / 2 + 4); }, 0.6);

/** static bakery room */
export const BakeryRoom: React.FC = () => {
  const { w, d, h } = BAK;
  return <Merged deps={[]} build={(b) => {
    const wallC = P("#f6dca8", { pattern: "plaster", rough: 0.9 }), trim = wood("#8a5a34"), oak = wood("#a8743e"), oakD = wood("#6a4426"), marble = P("#efe8dc", { rough: 0.35 });
    // floor (checker tiles) + extension toward the camera
    b.box(floorMat(), [0, -0.05, 1.5], [w + 0.6, 0.1, d + 3]);
    // back wall with tile band, left wall with a big shop window (outside: the square), right wall with door
    const wt = wallTileMat();
    b.box(wallC, [0, h / 2, -d / 2 - 0.11], [w + 0.4, h, 0.22]);
    b.box(wt, [0, 0.8, -d / 2 + 0.005], [w, 1.6, 0.02]);
    // left wall: segments around a window z −1.6..2.0, y 0.7..3.0
    const lx = -w / 2 - 0.11;
    b.box(wallC, [lx, h / 2, -2.55], [0.22, h, 1.9]).box(wallC, [lx, h / 2, 2.9], [0.22, h, 1.8]);
    b.box(wallC, [lx, 0.35, 0.2], [0.22, 0.7, 3.6]).box(wallC, [lx, 3.3, 0.2], [0.22, 0.6, 3.6]);
    b.box(P("#f0ece0"), [lx + 0.13, 0.66, 0.2], [0.34, 0.08, 3.7]); // sill
    for (const z of [-1.6, 0.2, 2.0]) b.box(P("#5a3a26", { rough: 0.6 }), [lx + 0.05, 1.85, z], [0.12, 2.4, 0.1]);
    b.box(P("#5a3a26"), [lx + 0.05, 3.0, 0.2], [0.12, 0.1, 3.7]); b.box(P("#5a3a26"), [lx + 0.05, 0.72, 0.2], [0.12, 0.08, 3.7]);
    // right wall with the shop door (glass door = opaque outside board)
    const rx = w / 2 + 0.11;
    b.box(wallC, [rx, h / 2, -1.4], [0.22, h, 4.2]).box(wallC, [rx, h / 2, 3.2], [0.22, h, 1.2]).box(wallC, [rx, 3.3, 1.65], [0.22, 0.6, 1.9]);
    b.box(wt, [rx - 0.115, 0.8, -1.4], [0.02, 1.6, 4.2]);
    b.box(P("#6a4426"), [rx - 0.05, 1.5, 0.66], [0.14, 3.0, 0.1]).box(P("#6a4426"), [rx - 0.05, 1.5, 2.64], [0.14, 3.0, 0.1]).box(P("#6a4426"), [rx - 0.05, 3.0, 1.65], [0.14, 0.1, 2.1]);
    b.box(P("#6a4426"), [rx - 0.05, 1.1, 1.65], [0.06, 0.12, 1.9]); // door push bar
    // ceiling + cove + pendant lamps
    b.box(P("#f4efe2"), [0, h + 0.05, 0.5], [w + 0.5, 0.1, d + 1]);
    for (const x of [-3.0, -1.0, 1.0]) { b.cyl(P("#2a2a30"), [x, h - 0.4, BAK.counterZ], 0.01, 0.8, 0.01, 4); b.geo(P("#2f6a4a", { rough: 0.5 }), new THREE.ConeGeometry(0.32, 0.3, 16, 1, true), [x, h - 0.86, BAK.counterZ]); b.geo(P("#fff6d8", { emissive: "#ffe6a0", emissiveIntensity: 1.2 }), new THREE.SphereGeometry(0.11, 10, 8), [x, h - 0.98, BAK.counterZ]); }
    // ---- bread shelf (back wall) x −4.7..1.9
    const sx0 = -4.7, sx1 = 1.9, sz = -d / 2 + 0.3, sw = sx1 - sx0, scx = (sx0 + sx1) / 2;
    b.box(oakD, [scx, 1.65, sz - 0.18], [sw, 2.3, 0.06]);
    for (const x of [sx0, sx0 + sw / 3, sx0 + 2 * sw / 3, sx1]) b.box(oak, [x, 1.6, sz], [0.1, 2.4, 0.45]);
    const r = rng(7), loafs = [P("#a8622e"), P("#8a4a22"), P("#c27a3a"), P("#6a3a1e")], bun = P("#cf8a44"), bunL = P("#e0a860");
    [0.9, 1.55, 2.2, 2.8].forEach((y, row) => {
      b.box(oak, [scx, y - 0.04, sz], [sw, 0.08, 0.5]);
      if (row === 0) { // wicker baskets of Brötchen
        for (let i = 0; i < 5; i++) { const x = sx0 + 0.6 + i * (sw - 1.2) / 4; b.cyl(P("#c8a060", { rough: 0.9 }), [x, y + 0.14, sz], 0.42, 0.26, 0.36, 14); for (let k = 0; k < 7; k++) b.geo(k % 2 ? bun : bunL, new THREE.SphereGeometry(0.13, 10, 8), [x + Math.cos(k * 0.9) * 0.24 * (k ? 1 : 0), y + 0.33 + (k % 3) * 0.03, sz + Math.sin(k * 0.9) * 0.18 * (k ? 1 : 0)], [0, 0, 0], [1.1, 0.72, 0.85]); }
      } else if (row === 3) { // Brezeln on the top board
        for (let i = 0; i < 7; i++) b.geo(P("#a05a28"), brezelGeo(), [sx0 + 0.5 + i * (sw - 1) / 6, y + 0.22, sz + 0.05], [-0.3, 0, 0], [0.22, 0.22, 0.22]);
      } else for (let i = 0; i < 9; i++) { const x = sx0 + 0.4 + i * (sw - 0.8) / 8; b.geo(loafs[(i + row) % 4], new THREE.SphereGeometry(0.22, 12, 8), [x, y + 0.13, sz + (r() - 0.5) * 0.08], [0, r() * 0.5, 0], [1.4, 0.62, 0.85]); }
    });
    b.geo(shopSignMat(), new THREE.PlaneGeometry(4.6, 0.95), [scx, 3.2, -d / 2 + 0.02]);
    // ---- counter (Theke)
    const { counterZ: cz, counterD: cd, counterH: ch, counterX0: c0, counterX1: c1 } = BAK, cw = c1 - c0, ccx = (c0 + c1) / 2;
    b.box(oak, [ccx, ch / 2, cz], [cw, ch, cd]);
    b.box(marble, [ccx, ch + 0.03, cz], [cw + 0.1, 0.06, cd + 0.12]);
    for (let i = 0; i < 6; i++) b.box(oakD, [c0 + 0.5 + i * (cw - 1) / 5, ch / 2, cz + cd / 2 + 0.01], [0.06, ch - 0.15, 0.03]);
    b.box(P("#e8c86a"), [ccx, 0.62, cz + cd / 2 + 0.02], [cw - 0.3, 0.06, 0.02]);
    b.box(oakD, [ccx, 0.06, cz + cd / 2 - 0.05], [cw, 0.12, 0.05]);
    // counter goods (front row; price tags stand in front of them, set by the scene)
    const top = ch + 0.06;
    // Torte on a stand
    b.cyl(P("#e8e8e4", { metal: 0.3, rough: 0.4 }), [-3.55, top + 0.06, cz - 0.05], 0.06, 0.12, 0.08, 10).cyl(P("#e8e8e4", { metal: 0.3, rough: 0.4 }), [-3.55, top + 0.13, cz - 0.05], 0.45, 0.03, 0.45, 20);
    b.cyl(P("#f6e8d0"), [-3.55, top + 0.27, cz - 0.05], 0.4, 0.26, 0.4, 24).cyl(P("#f2a0b4"), [-3.55, top + 0.42, cz - 0.05], 0.41, 0.05, 0.41, 24);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; b.geo(P("#c0202a", { rough: 0.3 }), new THREE.SphereGeometry(0.045, 8, 6), [-3.55 + Math.cos(a) * 0.3, top + 0.48, cz - 0.05 + Math.sin(a) * 0.3]); b.geo(P("#fffaf0"), new THREE.SphereGeometry(0.06, 8, 6), [-3.55 + Math.cos(a + 0.2) * 0.3, top + 0.46, cz - 0.05 + Math.sin(a + 0.2) * 0.3]); }
    // Streuselkuchen tray + Bienenstich tray
    b.box(P("#c8c8cc", { metal: 0.4 }), [-2.45, top + 0.02, cz], [0.9, 0.04, 0.6]); b.box(P("#e0b064"), [-2.45, top + 0.09, cz], [0.84, 0.1, 0.54]);
    for (let i = 0; i < 26; i++) b.geo(P(i % 2 ? "#f0d090" : "#c8904a"), new THREE.SphereGeometry(0.04, 6, 4), [-2.8 + (i % 7) * 0.12, top + 0.15, cz - 0.22 + Math.floor(i / 7) * 0.14]);
    // Brötchen basket (hero, centre)
    b.cyl(P("#c8a060", { rough: 0.9 }), [-1.35, top + 0.13, cz], 0.5, 0.26, 0.4, 16);
    for (let k = 0; k < 11; k++) { const a = k * 2.4, rr = k ? 0.12 + (k % 3) * 0.1 : 0; b.geo(k % 3 ? bun : bunL, new THREE.SphereGeometry(0.14, 10, 8), [-1.35 + Math.cos(a) * rr, top + 0.33 + (k % 2) * 0.04, cz + Math.sin(a) * rr * 0.8], [0, a, 0], [1.15, 0.72, 0.85]); }
    // Brezel tray
    b.box(P("#c8c8cc", { metal: 0.4 }), [-0.2, top + 0.02, cz], [0.8, 0.04, 0.6]);
    for (let i = 0; i < 4; i++) b.geo(P("#a05a28"), brezelGeo(), [-0.38 + (i % 2) * 0.36, top + 0.1, cz - 0.12 + Math.floor(i / 2) * 0.26], [-Math.PI / 2 + 0.1, 0, i * 0.3], [0.2, 0.2, 0.2]);
    // Berliner tray
    b.box(P("#c8c8cc", { metal: 0.4 }), [0.85, top + 0.02, cz], [0.7, 0.04, 0.55]);
    for (let i = 0; i < 6; i++) { const x = 0.65 + (i % 3) * 0.2, z = cz - 0.12 + Math.floor(i / 3) * 0.24; b.geo(P("#d8984a"), new THREE.SphereGeometry(0.1, 10, 8), [x, top + 0.1, z], [0, 0, 0], [1, 0.75, 1]); b.geo(P("#fbf8f0"), new THREE.SphereGeometry(0.07, 8, 6), [x, top + 0.16, z], [0, 0, 0], [1, 0.3, 1]); }
    // cash register (beige, keys, display to the customer)
    b.box(P("#d8ceb4"), [1.55, top + 0.18, cz - 0.1], [0.55, 0.36, 0.5]).box(P("#c8bea4"), [1.55, top + 0.4, cz - 0.2], [0.5, 0.12, 0.3], [-0.4, 0, 0]);
    for (let i = 0; i < 12; i++) b.box(P(i === 11 ? "#c83a30" : "#f4f0e4"), [1.4 + (i % 4) * 0.1, top + 0.46 + Math.floor(i / 4) * 0.02, cz - 0.18 + Math.floor(i / 4) * 0.05], [0.07, 0.03, 0.04], [-0.4, 0, 0]);
    b.box(P("#2a2a30"), [1.55, top + 0.58, cz - 0.3], [0.32, 0.16, 0.06]);
    b.geo(registerFront(), new THREE.PlaneGeometry(0.3, 0.14), [1.55, top + 0.58, cz - 0.266]);
    // ---- ice-cream freezer (Eistruhe), right
    const fx = 3.55, fz = -2.3;
    b.box(P("#f2f2ee", { rough: 0.5 }), [fx, 0.45, fz], [1.9, 0.9, 1.0]);
    b.box(P("#3a8ac8"), [fx, 0.45, fz + 0.505], [1.9, 0.25, 0.01]);
    b.box(P("#d8d8d4", { metal: 0.4 }), [fx, 0.92, fz], [1.95, 0.05, 1.05]);
    const flav = ["#f8ecc8", "#7a4a2a", "#f49ab0", "#a8d878", "#fff07a", "#c89a6a", "#e8e0f0", "#f8b070"];
    for (let i = 0; i < 8; i++) { const x = fx - 0.67 + (i % 4) * 0.45, z = fz - 0.22 + Math.floor(i / 4) * 0.44;
      b.box(P("#c8ccd0", { metal: 0.4 }), [x, 0.9, z], [0.42, 0.04, 0.4]); b.box(P(flav[i]), [x, 0.93, z], [0.38, 0.04, 0.36]);
      for (let k = 0; k < 3; k++) b.geo(P(flav[i]), new THREE.SphereGeometry(0.09, 8, 6), [x - 0.1 + k * 0.1, 0.98, z + (k % 2) * 0.08 - 0.04], [0, 0, 0], [1, 0.7, 1]); }
    // cone stack on the freezer edge
    for (let k = 0; k < 4; k++) b.geo(P("#d8a050"), new THREE.ConeGeometry(0.07, 0.22, 10), [fx + 0.85, 1.05 + k * 0.05, fz + 0.38], [Math.PI, 0, 0]);
    b.geo(eisBoard(), new THREE.PlaneGeometry(1.7, 1.06), [fx, 2.35, -d / 2 + 0.02]);
    // ---- decor
    b.geo(chalkMat(), new THREE.PlaneGeometry(0.75, 0.98), [w / 2 - 0.03, 1.8, -2.6], [0, -Math.PI / 2, 0]);
    b.geo(photoMat(), new THREE.PlaneGeometry(1.0, 0.75), [w / 2 - 0.03, 2.3, -0.9], [0, -Math.PI / 2, 0]);
    // bistro table by the window + 2 chairs + coffee cup
    b.cyl(P("#2a2a2e", { metal: 0.4 }), [-3.6, 0.5, 2.2], 0.04, 1.0, 0.04, 8).cyl(P("#f0ece2"), [-3.6, 1.02, 2.2], 0.5, 0.05, 0.5, 20).cyl(P("#2a2a2e", { metal: 0.4 }), [-3.6, 0.03, 2.2], 0.3, 0.06, 0.3, 14);
    b.cyl(P("#fbfaf4"), [-3.45, 1.1, 2.1], 0.06, 0.12, 0.05, 12).cyl(P("#fbfaf4"), [-3.45, 1.05, 2.1], 0.11, 0.015, 0.11, 14);
    for (const [x, z, a] of [[-4.3, 2.4, 0.8], [-2.9, 2.9, -2.4]] as const) { b.push([x, 0, z], a); b.box(wood("#7a5a3a"), [0, 0.55, 0], [0.5, 0.06, 0.5]); for (const [lx2, lz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) b.box(P("#2a2a2e"), [lx2, 0.27, lz], [0.04, 0.54, 0.04]); b.box(wood("#7a5a3a"), [0, 0.95, -0.24], [0.5, 0.7, 0.05]); b.pop(); }
    // window decor: plant pots on the sill + a hanging Brezel sign inside the window
    for (const z of [-1.2, 1.6]) { b.cyl(P("#b85a32"), [lx + 0.2, 0.84, z], 0.14, 0.24, 0.11, 12); b.geo(P("#3f8a36"), new THREE.IcosahedronGeometry(0.24, 1), [lx + 0.2, 1.08, z]); for (let i = 0; i < 5; i++) b.geo(P(["#e0303a", "#f0c020", "#e85aa0"][i % 3]), new THREE.IcosahedronGeometry(0.06, 0), [lx + 0.2 + Math.cos(i * 1.3) * 0.15, 1.2, z + Math.sin(i * 1.3) * 0.15]); }
    // plant in the corner
    b.cyl(P("#c8b8a0"), [4.4, 0.3, 2.9], 0.25, 0.6, 0.2, 12); for (let i = 0; i < 9; i++) b.geo(P("#3f8a36"), new THREE.IcosahedronGeometry(0.28, 1), [4.4 + Math.cos(i) * 0.22, 0.9 + i * 0.13, 2.9 + Math.sin(i * 1.7) * 0.2], [0, 0, 0], [0.9, 1.3, 0.9]);
    // wall clock (back wall, right) is drawn by the scene? — static one here
    b.cyl(P("#2a2a30"), [-0.3, 3.25, -d / 2 + 0.06], 0.3, 0.06, 0.3, 24, [Math.PI / 2, 0, 0]);
  }} />;
};
/** outside views through the window / glass door: opaque self-lit boards that cast no shadow (the sun comes in) */
export const BakeryOutside: React.FC = () => <>
  <mesh position={[-BAK.w / 2 - 1.7, 2.0, 0.2]} rotation={[0, Math.PI / 2, 0]} material={outsideSquare()}><planeGeometry args={[6.4, 4.2]} /></mesh>
  <mesh position={[BAK.w / 2 + 1.3, 1.8, 1.65]} rotation={[0, -Math.PI / 2, 0]} material={outsideSquare()}><planeGeometry args={[4, 4]} /></mesh>
</>;
/** the market square seen through the bakery window (opaque, self-lit) */
const outsideSquare = () => board("t97-outside", 640, 480, (c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#5a9ae8"); g.addColorStop(0.5, "#b8dcf4"); g.addColorStop(1, "#e8f0f4"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = "#fff"; for (const [x, y] of [[120, 60], [430, 90]] as const) for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + k * 30, y + (k % 2) * 8, 40, 20, 0, 0, 7); c.fill(); }
  const houses = [["#f2907e", "#9a4a34"], ["#f8ecc8", "#9a4a34"], ["#7ab4e8", "#4a4a58"], ["#f4c890", "#a05a3a"]];
  houses.forEach(([wall, roof], i) => { const x = i * 165 - 10, y = 170; c.fillStyle = roof; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 80, y - 60); c.lineTo(x + 160, y); c.fill(); c.fillStyle = wall; c.fillRect(x, y, 160, 230);
    c.fillStyle = "#3a4a66"; for (let r2 = 0; r2 < 2; r2++) for (let k = 0; k < 3; k++) { c.fillRect(x + 18 + k * 48, y + 24 + r2 * 80, 30, 44); } c.fillStyle = "#f4f0e4"; for (let k = 0; k < 3; k++) c.fillRect(x + 14 + k * 48, y + 70, 38, 6); });
  c.fillStyle = "#a89c88"; c.fillRect(0, 400, W, 80); c.fillStyle = "#8e8678"; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((i * 37) % W, 410 + (i * 13) % 60, 10, 0, 7); c.fill(); }
  c.fillStyle = "#f0b800"; c.fillRect(470, 300, 60, 110); c.fillStyle = "#3f8a36"; c.beginPath(); c.arc(80, 330, 60, 0, 7); c.fill(); c.fillStyle = "#6a4a32"; c.fillRect(74, 360, 12, 50);
}, 1.0);

// ================================================================== STADTPLAN (paper map)
let _mapM: THREE.MeshStandardMaterial | null = null;
export const mapMat = () => {
  if (_mapM) return _mapM;
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 728; const c = cv.getContext("2d")!; const W = 1024, H = 728;
  c.fillStyle = "#f4ecd2"; c.fillRect(0, 0, W, H);
  // parks + river
  c.fillStyle = "#b8d89a"; c.beginPath(); c.ellipse(220, 180, 150, 90, 0.3, 0, 7); c.fill(); c.beginPath(); c.ellipse(800, 560, 130, 80, -0.2, 0, 7); c.fill();
  c.strokeStyle = "#7ab4e0"; c.lineWidth = 46; c.beginPath(); c.moveTo(-20, 520); c.bezierCurveTo(250, 420, 420, 700, 1040, 600); c.stroke();
  // streets: white with dark edges, yellow main roads
  const road = (pts: [number, number][], wd: number, col: string) => { for (const [lw, cc] of [[wd + 8, "#8a7a62"], [wd, col]] as const) { c.strokeStyle = cc; c.lineWidth = lw; c.lineJoin = "round"; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); } };
  for (let i = 0; i < 9; i++) road([[i * 130 - 30, -10], [i * 120 + 20, H + 10]], 12, "#ffffff");
  for (let j = 0; j < 7; j++) road([[-10, j * 110 + 20], [W + 10, j * 104 + 60]], 12, "#ffffff");
  road([[-10, 300], [400, 330], [620, 250], [W + 10, 280]], 24, "#f6d24a");
  road([[500, -10], [520, 360], [470, H + 10]], 24, "#f6d24a");
  // blocks tint
  c.globalAlpha = 0.25; c.fillStyle = "#e0a088"; for (let i = 0; i < 26; i++) c.fillRect((i * 173) % W, (i * 97) % H, 60, 40); c.globalAlpha = 1;
  // places
  const pin = (x: number, y: number, txt: string, col: string) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, 18, 0, 7); c.fill(); c.strokeStyle = "#000"; c.lineWidth = 5; c.stroke();
    c.font = `bold 34px "DejaVu Sans", Arial`; c.fillStyle = "#1e1e24"; c.textAlign = "left"; c.textBaseline = "middle"; c.strokeStyle = "#f4ecd2"; c.lineWidth = 8; c.strokeText(txt, x + 26, y); c.fillText(txt, x + 26, y); };
  pin(520, 330, "Markt", "#d83a2a"); pin(860, 170, "Bahnhof", "#2a5ad8"); pin(300, 610, "Rathaus", "#2a9a4a"); pin(180, 400, "Kirche", "#8a5ad8");
  // tiny fountain symbols (both!)
  for (const [x, y] of [[560, 360], [900, 205]] as const) { c.fillStyle = "#3a8ad8"; c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill(); }
  // grid letters + title block
  c.fillStyle = "#6a5a40"; c.font = `bold 22px "DejaVu Sans", Arial`; c.textAlign = "center"; for (let i = 0; i < 8; i++) c.fillText(String.fromCharCode(65 + i), 64 + i * 128, 22); for (let j = 0; j < 6; j++) c.fillText(String(j + 1), 14, 70 + j * 120);
  c.fillStyle = "#c8282e"; c.fillRect(W - 330, H - 120, 300, 92); c.fillStyle = "#fff"; c.font = `900 50px "Arial Black", Arial`; c.fillText("STADTPLAN", W - 180, H - 70); c.font = `bold 20px Arial`; c.fillText("1 : 15 000 · Ausgabe 1997", W - 180, H - 40);
  // fold lines (4 x 3 panels) with alternating shade
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { c.fillStyle = (i + j) % 2 ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.06)"; c.fillRect(i * W / 4, j * H / 3, W / 4, H / 3); }
  c.strokeStyle = "rgba(90,70,40,0.45)"; c.lineWidth = 3; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(i * W / 4, 0); c.lineTo(i * W / 4, H); c.stroke(); } for (let j = 1; j < 3; j++) { c.beginPath(); c.moveTo(0, j * H / 3); c.lineTo(W, j * H / 3); c.stroke(); }
  c.strokeStyle = "#2a2420"; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  _mapM = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.22, roughness: 0.9, side: THREE.DoubleSide });
  return _mapM;
};
/** a sheet whose vertices are displaced by `disp(x, y) -> [dx, dy, dz]` (plane in local XY, size w x h, centred) */
export const Sheet: React.FC<{ w: number; h: number; disp: (x: number, y: number) => [number, number, number]; m: THREE.Material; p?: V3; r?: V3; seg?: [number, number] }> = ({ w, h, disp, m, p = [0, 0, 0], r = [0, 0, 0], seg = [24, 16] }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1, seg[0], seg[1]), [seg[0], seg[1]]);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array as Float32Array), [geo]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) { const x = base[i * 3] * w, y = base[i * 3 + 1] * h; const [dx, dy, dz] = disp(x, y); pos.setXYZ(i, x + dx, y + dy, dz); }
  pos.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
  return <mesh geometry={geo} material={m} position={p} rotation={r} castShadow receiveShadow userData={{ cutout: true }} />;
};
/** crumpled paper ball */
export const PaperBall: React.FC<{ p: V3; s: number; spin?: number }> = ({ p, s, spin = 0 }) => {
  const geo = useMemo(() => { const g = new THREE.IcosahedronGeometry(1, 2); const a = g.attributes.position as THREE.BufferAttribute; const r = rng(3);
    for (let i = 0; i < a.count; i++) { const k = 0.78 + r() * 0.36; a.setXYZ(i, a.getX(i) * k, a.getY(i) * k, a.getZ(i) * k); } g.computeVertexNormals(); return g; }, []);
  return <mesh geometry={geo} material={mapMat()} position={p} scale={s} rotation={[spin, spin * 0.7, 0]} castShadow />;
};

// ================================================================== 90s CITY BUS (exterior), front faces +x when rot = 0
const destMat = (txt: string) => board(`t97-dest|${txt}`, 512, 96, (c, W, H) => { c.fillStyle = "#141414"; c.fillRect(0, 0, W, H); c.fillStyle = "#ffb020"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `bold 64px "DejaVu Sans Mono", monospace`; c.fillText(txt, W / 2, H / 2 + 3); }, 0.9);
const busAd = () => board("t97-busad", 768, 160, (c, W, H) => { c.fillStyle = "#2a6ab8"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 70px "Arial Black", Arial`; c.fillText("Stadtwerke · Linie 7", W / 2, H / 2 + 4); });
export const Bus90: React.FC<{ p: V3; rot?: number; wheel?: number; door?: number }> = ({ p, rot = 0, wheel = 0, door = 0 }) => {
  const L = 11, Wd = 2.5, H = 3.1;
  return <group position={p} rotation={[0, rot, 0]}>
    <Merged deps={[]} build={(b) => {
      const body = P("#efe4c4", { rough: 0.5 }), band = P("#2a6ab8", { rough: 0.5 }), dark = P("#2a2c34", { rough: 0.6 }), glassM = P("#2e3e58", { rough: 0.25 }), roof = P("#d8d0b8");
      b.box(body, [0, 0.35 + (H - 0.35) / 2, 0], [L, H - 0.35, Wd]);
      b.box(roof, [0, H + 0.05, 0], [L - 0.4, 0.12, Wd - 0.3]);
      b.box(band, [0, 1.0, 0], [L + 0.02, 0.28, Wd + 0.02]);
      b.box(dark, [0, 0.42, 0], [L + 0.04, 0.16, Wd + 0.04]); // bumper strip
      for (const sd of [-1, 1]) { // side windows
        for (let i = 0; i < 6; i++) b.box(glassM, [-L / 2 + 1.7 + i * 1.5, 2.05, sd * (Wd / 2 + 0.005)], [1.32, 1.15, 0.02]);
      }
      b.box(glassM, [L / 2 + 0.005, 2.0, 0], [0.02, 1.45, Wd - 0.2]); // windscreen
      b.box(glassM, [-L / 2 - 0.005, 2.1, 0], [0.02, 1.0, Wd - 0.5]);
      b.box(dark, [L / 2 + 0.02, 2.85, 0], [0.04, 0.32, Wd - 0.4]);
      for (const [x, z] of [[L / 2 - 2.0, 1], [L / 2 - 2.0, -1], [-L / 2 + 2.2, 1], [-L / 2 + 2.2, -1]] as const) b.box(P("#1e1e22"), [x, 0.5, z * (Wd / 2 - 0.15)], [1.4, 0.8, 0.4]); // wheel arches
      b.box(P("#f8f0c8", { emissive: "#fff0a0", emissiveIntensity: 0.5 }), [L / 2 + 0.01, 0.75, 0.85], [0.03, 0.2, 0.34]).box(P("#f8f0c8", { emissive: "#fff0a0", emissiveIntensity: 0.5 }), [L / 2 + 0.01, 0.75, -0.85], [0.03, 0.2, 0.34]);
      b.box(P("#c83a30"), [-L / 2 - 0.01, 0.8, 0.9], [0.03, 0.3, 0.2]).box(P("#c83a30"), [-L / 2 - 0.01, 0.8, -0.9], [0.03, 0.3, 0.2]);
    }} />
    {/* doors on the +z side (kerb side when rot = π): front + middle, folding */}
    {[L / 2 - 1.2, 0.2].map((x, i) => <group key={i} position={[x, 0, Wd / 2 + 0.01]}>
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * (0.33 + door * 0.22), 1.55, 0.01 + door * 0.12]} rotation={[0, sd * door * 1.2, 0]} material={P("#3a4a60", { rough: 0.3 })}><boxGeometry args={[0.6, 2.4, 0.04]} /></mesh>)}
    </group>)}
    <mesh position={[L / 2 + 0.03, 2.85, 0]} rotation={[0, Math.PI / 2, 0]} material={destMat("7 Bahnhof")}><planeGeometry args={[Wd - 0.5, 0.28]} /></mesh>
    {[1, -1].map((sd) => <mesh key={sd} position={[L / 2 - 2.0, 2.85, sd * (Wd / 2 + 0.01)]} rotation={[0, sd > 0 ? 0 : Math.PI, 0]} material={destMat("7 Bahnhof")}><planeGeometry args={[1.4, 0.26]} /></mesh>)}
    {[1, -1].map((sd) => <mesh key={`ad${sd}`} position={[-0.8, 1.32, sd * (Wd / 2 + 0.012)]} rotation={[0, sd > 0 ? 0 : Math.PI, 0]} material={busAd()}><planeGeometry args={[4.2, 0.4]} /></mesh>)}
    {[[L / 2 - 2.0, 1], [L / 2 - 2.0, -1], [-L / 2 + 2.2, 1], [-L / 2 + 2.2, -1]].map(([x, z], i) => <group key={i} position={[x, 0.5, z * (Wd / 2 - 0.12)]} rotation={[Math.PI / 2, 0, 0]}>
      <group rotation={[0, -wheel, 0]}>
        <mesh material={P("#1a1a1e", { rough: 0.9 })} castShadow><cylinderGeometry args={[0.5, 0.5, 0.32, 18]} /></mesh>
        <mesh position={[0, z * 0.17, 0]} material={P("#c8ccd0", { metal: 0.5 })}><cylinderGeometry args={[0.26, 0.26, 0.02, 10]} /></mesh>
        <mesh position={[0.12, z * 0.18, 0]} material={P("#5a5e66")}><boxGeometry args={[0.06, 0.02, 0.06]} /></mesh>
      </group>
    </group>)}
  </group>;
};

// ================================================================== FRONT STREET of the market square (z > 11): road, kerb, bus stop, house row
export const STOP = { pole: [-2.2, 0, 10.75] as V3, laneZ: 12.9, kerbZ: 11.2 };
const fahrplanMat = () => board("t97-fahrplan", 512, 768, (c, W, H) => {
  c.fillStyle = "#f8f6ee"; c.fillRect(0, 0, W, H); c.fillStyle = "#2f7a4a"; c.fillRect(0, 0, W, 120);
  c.fillStyle = "#fff"; c.textAlign = "center"; c.font = `900 70px "Arial Black", Arial`; c.fillText("Fahrplan", W / 2, 70); c.font = `bold 32px "DejaVu Sans", Arial`; c.fillText("Haltestelle Marktplatz", W / 2, 108);
  c.fillStyle = "#e8c838"; c.beginPath(); c.arc(70, 190, 46, 0, 7); c.fill(); c.fillStyle = "#1e3a2a"; c.font = `900 56px "Arial Black", Arial`; c.fillText("7", 70, 210);
  c.textAlign = "left"; c.font = `bold 40px "DejaVu Sans", Arial`; c.fillText("→ Bahnhof", 140, 205);
  c.fillStyle = "#1e1e24"; c.font = `bold 30px "DejaVu Sans Mono", monospace`;
  const rows = [["Std", "Minute"], ["13", "05  25  45"], ["14", "05  25  45"], ["15", "05  25  45"], ["16", "05  25  45"], ["17", "05  35"], ["18", "05  35"]];
  rows.forEach(([a, b2], i) => { const y = 290 + i * 58; c.fillStyle = i % 2 ? "#eef2e8" : "#f8f6ee"; c.fillRect(30, y - 38, W - 60, 56); c.fillStyle = i ? "#1e1e24" : "#2f7a4a"; c.fillText(a, 50, y); c.fillText(b2, 160, y); });
  c.fillStyle = "#c8282e"; c.font = `bold 26px "DejaVu Sans", Arial`; c.textAlign = "center"; c.fillText("Sa / So: Sonderfahrplan", W / 2, H - 40);
  c.strokeStyle = "#2f7a4a"; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10);
});
const hDisc = () => board("t97-hdisc", 256, 256, (c, W, H) => { c.fillStyle = "#2a2a2a"; c.beginPath(); c.arc(W / 2, H / 2, W / 2, 0, 7); c.fill(); c.fillStyle = "#e8c838"; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 10, 0, 7); c.fill(); c.fillStyle = "#2f7a4a"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 180px "DejaVu Sans", Arial`; c.fillText("H", W / 2, H / 2 + 8); });
const stopName = () => board("t97-stopname", 512, 128, (c, W, H) => { c.fillStyle = "#f0f0ea"; c.fillRect(0, 0, W, H); c.strokeStyle = "#2f7a4a"; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10); c.fillStyle = "#1e3a2a"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `bold 72px "DejaVu Sans", Arial`; c.fillText("Marktplatz", W / 2, H / 2 + 4); });
const shelterPoster = () => board("t97-shelterposter", 256, 384, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#f07a3a"); g.addColorStop(1, "#f6d27a"); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.textAlign = "center"; c.font = `900 44px "Arial Black", Arial`; c.fillText("Stadtfest", W / 2, 80); c.font = `bold 30px Arial`; c.fillText("Samstag", W / 2, 124); c.fillStyle = "#c83a5a"; c.beginPath(); c.arc(W / 2, 250, 64, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = `900 40px Arial`; c.fillText("Eintritt", W / 2, 244); c.fillText("frei!", W / 2, 284); });
const FRONT: HouseSpec[] = [
  { w: 10, floors: 3, style: "plain", wall: "#f6b060", roof: "#9a4a34", shutters: "#4f6a5a", seed: 81 },
  { w: 9.5, floors: 2, style: "fachwerk", wall: "#f8ecc8", timber: "#4e3428", roof: "#a05a3a", shop: "buecher", seed: 82 },
  { w: 11, floors: 3, style: "plain", wall: "#8ed08a", roof: "#7a4a3a", seed: 83 },
  { w: 10, floors: 2, style: "fachwerk", wall: "#f6e0a8", timber: "#6a3428", roof: "#8a4030", shop: "blumen", seed: 84 },
  { w: 10.5, floors: 3, style: "plain", wall: "#b89ae8", roof: "#4a4a58", gable: true, seed: 85 },
];
export const FrontStreet: React.FC = () => {
  const xs = (() => { let x = -26; return FRONT.map((s) => { const c = x + s.w / 2; x += s.w; return c; }); })();
  return <>
    <Merged deps={[]} build={(b) => {
      const kz = STOP.kerbZ;
      b.box(tarmacM(), [0, 0.012, kz + 3.2], [80, 0.02, 6.4]);
      b.box(MAT.curb(), [0, 0.08, kz], [80, 0.16, 0.22]);
      b.box(MAT.curb(), [0, 0.08, kz + 6.4], [80, 0.16, 0.22]);
      b.box(slabs(), [0, 0.09, kz + 7.8], [80, 0.18, 2.6]);
      for (let i = -9; i < 10; i++) b.box(P("#f4f0e4"), [i * 4.2, 0.025, kz + 3.2], [2.2, 0.01, 0.14]); // centre dashes
      // bus stop: pole + H disc + name + timetable case (both faces), shelter right of the pole
      const [px, , pz] = STOP.pole, m = P("#5a6a6a", { metal: 0.3, rough: 0.5 });
      b.cyl(m, [px, 2.0, pz], 0.07, 4.0, 0.07, 8);
      b.geo(hDisc(), new THREE.CylinderGeometry(0.5, 0.5, 0.06, 24), [px, 4.25, pz], [Math.PI / 2, 0, 0]);
      b.geo(stopName(), new THREE.BoxGeometry(1.4, 0.36, 0.05), [px, 3.55, pz]);
      b.box(P("#2f7a4a"), [px, 1.82, pz], [0.72, 1.02, 0.1]);
      b.geo(fahrplanMat(), new THREE.PlaneGeometry(0.62, 0.92), [px, 1.82, pz - 0.055], [0, Math.PI, 0]);
      b.geo(fahrplanMat(), new THREE.PlaneGeometry(0.62, 0.92), [px, 1.82, pz + 0.055]);
      const sx = px + 2.5;
      for (const x of [sx - 1.8, sx + 1.8]) b.box(m, [x, 1.55, pz - 0.6], [0.12, 3.1, 0.12]);
      b.box(m, [sx, 3.15, pz - 0.3], [4.0, 0.16, 1.5]);
      b.box(m, [sx - 0.6, 1.9, pz - 0.62], [2.3, 1.7, 0.04]);
      b.geo(shelterPoster(), new THREE.BoxGeometry(1.1, 1.7, 0.06), [sx + 1.2, 1.9, pz - 0.62]);
      buildBench(b, sx - 0.3, pz - 0.25, 0, 2.2);
      buildLantern(b, 12.5, kz - 0.8, 5.0); buildLantern(b, -13.0, kz - 0.8, 5.0);
    }} />
    {FRONT.map((s, i) => <House key={i} spec={s} p={[xs[i], 0, STOP.kerbZ + 9.2]} rot={Math.PI} />)}
  </>;
};
let _tm: THREE.Material | null = null;
const tarmacM = () => { if (_tm) return _tm; const t = tarmac() as any; _tm = t.isMaterial ? t : new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }); return _tm!; };
