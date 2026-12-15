// 1997 long — agent "shops" ONLY. Sets: "kiosk" (Büdchen at the corner), "video" (Videothek), "photo" (Drogerie photo counter).
// Choreography in NOMINAL seconds per shot (shops_beats.ts), scaled to the live shot length → retimes keep working.
// Props/FX: shops_kit.tsx · clips: shops_clips.ts · cameras: camera/paths_shops.ts
import * as THREE from "three";
import React from "react";
import { Bruno } from "../characters/anim/Bruno";
import { Wurst } from "../characters/wurst/Wurst";
import { chain, clipAt } from "../characters/wurst/anim";
import type { WurstPose } from "../characters/wurst/anim";
import type { Pose } from "../characters/anim/bruno";
import { board, rng, GeoBuilder } from "../kit/build";
import { paint, wood, tarmac } from "../materials";
import { House, buildLantern, buildBike, HouseSpec } from "../kit/street";
import { slabs } from "../kit/build";
import { RoomShell, RoomSpec, HM } from "../s90/home_kit";
import * as HF from "../s90/home_furniture";
import { wurstMouth, wSit } from "../s90/clips_town";
import { wurstHead, w_sniff } from "../s90/clips_home";
import { playS, w_chew, w_beg, w_munch, w_dazzle } from "./shops_clips";
import { beat, local } from "./shops_beats";
import {
  Root, LT, Built, Facing, Spr, Held, FxAt, SkyDome, ExtLight, IntLight, M, shelfUnit, bottleRow, tubeLamp, plant, signMat, paperSign,
  speechMat, burstMat, flashMat, speedMat, swirlMat, heartMat, boneMat, cardMat, noteMat, coinMat, walletMat, eggHandMat, eggIcon, drawEgg,
  vhsMat, pencilMat, tapeMat, dispoMat, envelopeMat, printMat, printSpr, calPageMat, centerText, F_BLACK, F_BOLD, F_HAND, F_SERIF, ink, spr, fx, V3,
} from "./shops_kit";

export const HAZE: Record<string, number> = { kiosk: 0.25, video: 0.0, photo: 0.0 };
export const FOG: Record<string, THREE.Fog | null> = { kiosk: null, video: null, photo: null };

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
const seg = (lt: number, a: number, b: number) => cl((lt - a) / (b - a));
const pathAt = (pts: [number, V3][], lt: number): V3 => { // piecewise-linear (eased) path through timed points
  if (lt <= pts[0][0]) return pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) { const [a, pa] = pts[i], [b, pb] = pts[i + 1]; if (lt <= b) { const k = (lt - a) / (b - a); return [lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k), lerp(pa[2], pb[2], k)]; } }
  return pts[pts.length - 1][1];
};
const WS = 1.0; // Wurst scale

// ================================================================== TEXTURES (lit boards)
const TITLES = ["LASER NINJA", "DINO ALARM", "KOMMISSAR DACKEL", "HILFE, OMA!", "TURBO TAXI", "SPACE COPS 2", "VULKAN!", "DIE WILDE PIZZA", "MONSTER DISCO", "SOMMER IN RIMINI",
  "ROBO-KATZE", "DER LETZTE BUS", "NINJA OMA", "GEISTERBAHN", "EISZEIT 3000", "KARATE KARL", "DIE MUMIE TANZT", "HAI-ALARM", "TOR!", "COWBOY KALLE", "ALIEN IM KELLER", "BLITZ UND DONNER"];
const COVER = ["#c8281e", "#1e3a8a", "#2a8a4a", "#e8a21e", "#6a2a8a", "#1a1a22", "#d8581e", "#2a7aa8", "#a81e5a", "#3a3a3a"];
/** a row of VHS covers (face out), 8 per board */
const vhsStock = (seed: number, kids = false) => board(`vhsrow|${seed}|${kids}`, 1024, 256, (c, W, H) => {
  const r = rng(seed * 13 + 7); c.fillStyle = "#1a1a1a"; c.fillRect(0, 0, W, H);
  const n = 8, bw = W / n;
  for (let i = 0; i < n; i++) {
    const x = i * bw + 4, w = bw - 8, col = kids ? ["#f0c020", "#ff7ab8", "#4ac0f0", "#7ad04a"][i % 4] : COVER[Math.floor(r() * COVER.length)];
    c.fillStyle = col; c.fillRect(x, 6, w, H - 12);
    // cover art: big shape + title block
    c.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.25)";
    const k = Math.floor(r() * 3); if (k === 0) { c.beginPath(); c.arc(x + w / 2, H * 0.55, w * 0.32, 0, 7); c.fill(); } else if (k === 1) { c.beginPath(); c.moveTo(x + 10, H - 20); c.lineTo(x + w / 2, H * 0.3); c.lineTo(x + w - 10, H - 20); c.fill(); } else c.fillRect(x + 12, H * 0.35, w - 24, H * 0.45);
    c.fillStyle = "#fff"; c.fillRect(x + 6, 14, w - 12, 62);
    const t = TITLES[Math.floor(r() * TITLES.length)];
    centerText(c, t, x + w / 2, 45, w - 18, 30, F_BLACK, "#1a1a22");
    c.fillStyle = "#f2e030"; c.beginPath(); c.arc(x + w - 22, H - 30, 16, 0, 7); c.fill(); c.fillStyle = "#1a1a22"; c.font = F_BOLD(13); c.textAlign = "center"; c.fillText(kids ? "6" : r() > 0.5 ? "12" : "16", x + w - 22, H - 25);
  }
});
const magWall = () => board("kiosk-mags", 1024, 512, (c, W, H) => {
  const T = ["HITS & STARS", "TEENIE POP", "AUTO WELT", "RÄTSEL SPASS", "TV HEUTE", "FUSSBALL WOCHE", "COMPUTER SPIELE", "PFERDE & PONYS", "GARTEN", "COMIC KÖNIG", "FRAU & HEIM", "ANGELN", "MOTORRAD", "STRICKEN", "KREUZWORT"];
  const r = rng(3); c.fillStyle = "#7a5a3a"; c.fillRect(0, 0, W, H);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) {
    const x = 12 + i * 168 + (row % 2) * 10, y = 10 + row * 168, w = 150, h = 150; const col = COVER[Math.floor(r() * COVER.length)];
    c.fillStyle = "#f4efe4"; c.fillRect(x, y, w, h); c.fillStyle = col; c.fillRect(x + 4, y + 4, w - 8, 40);
    centerText(c, T[(row * 6 + i) % T.length], x + w / 2, y + 24, w - 16, 26, F_BLACK, "#fff");
    c.fillStyle = ["#f0c8a0", "#9ac0e0", "#f0a0b0", "#b8e0a0"][(i + row) % 4]; c.fillRect(x + 10, y + 52, w - 20, h - 64);
    c.fillStyle = "rgba(0,0,0,0.3)"; c.beginPath(); c.arc(x + w / 2, y + 100, 30, 0, 7); c.fill();
    c.fillStyle = "#e0302a"; c.beginPath(); c.arc(x + w - 24, y + h - 24, 18, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = F_BOLD(13); c.textAlign = "center"; c.fillText("NEU", x + w - 24, y + h - 20);
  }
  c.fillStyle = "#5a3a22"; for (let row = 0; row < 3; row++) c.fillRect(0, 164 + row * 168, W, 8);
});
const sweetsShelf = (seed: number) => board(`kiosk-sweets|${seed}`, 1024, 256, (c, W, H) => {
  const r = rng(seed); c.fillStyle = "#3a2a20"; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) { const x = 6 + i * 85, w = 78, h = 150 + r() * 80; const col = ["#e0302a", "#f0c020", "#3a7ad0", "#4ab04a", "#ff7ab8", "#ff8a2a"][Math.floor(r() * 6)];
    c.fillStyle = col; c.fillRect(x, H - h, w, h); c.fillStyle = "#fff"; c.fillRect(x + 6, H - h + 16, w - 12, 30); c.fillStyle = col; c.font = F_BLACK(18); c.textAlign = "center";
    c.fillText(["SCHOKO", "LAKRITZ", "KAUGUMMI", "BONBON", "WAFFEL", "RIEGEL"][i % 6], x + w / 2, H - h + 38); c.fillStyle = "rgba(255,255,255,0.3)"; c.beginPath(); c.arc(x + w / 2, H - h / 2 + 10, 20, 0, 7); c.fill(); }
});
const drinksFront = () => board("kiosk-cooler", 512, 1024, (c, W, H) => {
  c.fillStyle = "#e8e8ec"; c.fillRect(0, 0, W, H); c.fillStyle = "#c8281e"; c.fillRect(0, 0, W, 120); centerText(c, "EISKALT", W / 2, 62, W - 40, 80, F_BLACK, "#fff");
  c.fillStyle = "#b8e0f0"; c.fillRect(30, 140, W - 60, H - 200);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) { const x = 50 + i * 72, y = 170 + row * 200; c.fillStyle = ["#5a2a12", "#f0a020", "#3a9a3a", "#e0302a"][row]; c.beginPath(); c.roundRect(x, y + 40, 50, 140, 12); c.fill(); c.fillRect(x + 16, y, 18, 50); c.fillStyle = "#fff"; c.fillRect(x + 4, y + 90, 42, 30); c.fillStyle = "#7a8a9a"; c.fillRect(30, y + 186, W - 60, 6); }
});
const newspaper = (name: string, head: string, sub: string) => board(`np97|${name}|${head}`, 512, 700, (c, W, H) => {
  c.fillStyle = "#efe8d6"; c.fillRect(0, 0, W, H);
  centerText(c, name, W / 2, 54, W - 40, 64, F_SERIF, "#1a1a22"); c.fillStyle = "#1a1a22"; c.fillRect(20, 96, W - 40, 5);
  c.fillStyle = "#c8281e"; c.fillRect(20, 112, W - 40, 130); centerText(c, head, W / 2, 178, W - 70, 96, F_BLACK, "#fff");
  centerText(c, sub, W / 2, 285, W - 60, 40, F_BOLD, "#1a1a22");
  c.fillStyle = "#6a6a78"; c.fillRect(24, 320, 220, 170); c.fillStyle = "rgba(255,255,255,0.3)"; c.beginPath(); c.arc(134, 400, 50, 0, 7); c.fill();
  c.fillStyle = "#4a4a56"; for (let i = 0; i < 8; i++) c.fillRect(262, 326 + i * 22, 220 * (0.7 + 0.3 * ((i * 7) % 3) / 2), 8);
  for (let i = 0; i < 8; i++) for (let k = 0; k < 2; k++) c.fillRect(24 + k * 240, 510 + i * 22, 220 * (0.6 + 0.4 * ((i + k) % 3) / 2), 8);
  c.fillStyle = "#1a1a22"; c.font = F_BOLD(22); c.textAlign = "right"; c.fillText("1,20 DM", W - 24, H - 20);
});
const kioskSign = () => board("kiosk-sign97", 1024, 160, (c, W, H) => {
  c.fillStyle = "#1a3a2a"; c.fillRect(0, 0, W, H); c.fillStyle = "#f2e6c8"; c.fillRect(8, 8, W - 16, H - 16);
  centerText(c, "Büdchen am Eck", W * 0.4, H / 2 + 4, W * 0.68, 104, F_SERIF, "#1e5a3a");
  c.fillStyle = "#c8281e"; c.beginPath(); c.roundRect(W * 0.76, 24, W * 0.21, H - 48, 14); c.fill(); centerText(c, "Lotto · Zeitungen", W * 0.865, H / 2, W * 0.19, 30, F_BOLD, "#fff");
});
const awningMat = () => board("kiosk-awning97", 512, 128, (c, W, H) => { for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? "#f2ead6" : "#2e7a56"; c.fillRect((i * W) / 10, 0, W / 10, H); } });
const fringeMat = () => board("kiosk-fringe97", 512, 64, (c, W, H) => { c.fillStyle = "#2e7a56"; c.fillRect(0, 0, W, H); for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? "#f2ead6" : "#2e7a56"; c.beginPath(); c.moveTo((i * W) / 10, 0); c.lineTo(((i + 1) * W) / 10, 0); c.lineTo(((i + 1) * W) / 10, H * 0.6); c.arc(((i + 0.5) * W) / 10, H * 0.6, W / 20, 0, Math.PI); c.fill(); } });
const candyJar = (k: number) => board(`jar97|${k}`, 256, 256, (c, W, H) => {
  const cols = [["#e0302a", "#f0c020", "#4ab04a", "#ff7ab8"], ["#5a2a12", "#2a1a0a", "#e8e0d0"], ["#ffffff", "#ff7ab8", "#e0302a"], ["#f0c020", "#ff8a2a", "#e0302a", "#4ab04a"]][k % 4];
  c.fillStyle = "#d8e8ec"; c.fillRect(0, 0, W, H); const r = rng(k + 3);
  for (let i = 0; i < 90; i++) { c.fillStyle = cols[i % cols.length]; c.beginPath(); c.ellipse(r() * W, 40 + r() * (H - 40), 12 + r() * 6, 9 + r() * 4, r() * 3, 0, 7); c.fill(); }
  c.fillStyle = "rgba(255,255,255,0.45)"; c.fillRect(30, 10, 18, H - 20);
  c.fillStyle = "#fff"; c.fillRect(60, 120, 136, 54); c.strokeStyle = "#1a1a22"; c.lineWidth = 3; c.strokeRect(60, 120, 136, 54);
  centerText(c, ["Gummi 5 Pf", "Lakritz 2 Pf", "Mäuse 5 Pf", "Saure 10 Pf"][k % 4], 128, 148, 126, 28, F_HAND, "#1a1a22");
});
const brauseBox = () => board("brause-box", 512, 256, (c, W, H) => {
  c.fillStyle = "#f0c020"; c.fillRect(0, 0, W, H); centerText(c, "BRAUSE", W / 2, 50, W - 40, 70, F_BLACK, "#c8281e", 6);
  const cols = ["#e0302a", "#4ab04a", "#3a7ad0", "#ff8a2a", "#ff7ab8", "#9a4ad0"];
  for (let i = 0; i < 8; i++) { c.fillStyle = cols[i % 6]; c.save(); c.translate(40 + i * 58, 150); c.rotate(((i % 3) - 1) * 0.12); c.fillRect(-24, -40, 48, 90); c.fillStyle = "#fff"; c.font = F_BOLD(14); c.textAlign = "center"; c.fillText("BRAUSE", 0, 0); c.restore(); }
  c.fillStyle = "#fff"; c.beginPath(); c.roundRect(W - 140, H - 60, 128, 48, 10); c.fill(); centerText(c, "10 Pf", W - 76, H - 36, 110, 34, F_BLACK, "#c8281e");
});
const stickerBox = () => board("sticker-box", 512, 256, (c, W, H) => {
  c.fillStyle = "#1e5aa8"; c.fillRect(0, 0, W, H); centerText(c, "STICKER '97", W / 2, 46, W - 40, 60, F_BLACK, "#f0e030", 6);
  for (let i = 0; i < 6; i++) { c.fillStyle = "#f4efe4"; c.save(); c.translate(50 + i * 80, 150); c.rotate(((i % 3) - 1) * 0.1); c.fillRect(-32, -45, 64, 96); c.fillStyle = ["#e0302a", "#2a8a4a", "#f0c020"][i % 3]; c.fillRect(-32, -45, 64, 30); c.fillStyle = "#1a1a22"; c.font = F_BOLD(13); c.textAlign = "center"; c.fillText("Fußball", 0, 10); c.fillText("5 Bilder", 0, 30); c.restore(); }
  c.fillStyle = "#fff"; c.beginPath(); c.roundRect(W - 140, H - 60, 128, 48, 10); c.fill(); centerText(c, "60 Pf", W - 76, H - 36, 110, 34, F_BLACK, "#1e5aa8");
});
const eggDisplay = () => board("egg-display", 512, 384, (c, W, H) => {
  c.fillStyle = "#7a3ad0"; c.fillRect(0, 0, W, H); centerText(c, "DAS KULT-EI!", W / 2, 46, W - 40, 60, F_BLACK, "#f0e030", 6);
  for (let i = 0; i < 3; i++) drawEgg(c, 110 + i * 150, 205, 52, i % 2);
  c.fillStyle = "#fff"; c.beginPath(); c.roundRect(W / 2 - 110, H - 70, 220, 56, 12); c.fill(); centerText(c, "29,95 DM", W / 2, H - 42, 200, 42, F_BLACK, "#c8281e");
});
const cashSign = () => paperSign(["Nur Bargeld!", "Kein Anschreiben"], "cash", 0);
const eisSign = () => board("eis97", 300, 380, (c, W, H) => {
  c.fillStyle = "#f4efe4"; c.fillRect(0, 0, W, H); c.fillStyle = "#e0302a"; c.fillRect(0, 0, W, 90); centerText(c, "EIS", W / 2, 48, W - 40, 72, F_BLACK, "#fff");
  for (let i = 0; i < 3; i++) { const x = 60 + i * 90; c.fillStyle = "#d8a050"; c.beginPath(); c.moveTo(x - 22, 200); c.lineTo(x + 22, 200); c.lineTo(x, 300); c.fill(); c.fillStyle = ["#ff9ab8", "#f4efe4", "#8a5a3a"][i]; c.beginPath(); c.arc(x, 185, 30, 0, 7); c.fill(); }
  centerText(c, "Kugel 1,– DM", W / 2, 340, W - 30, 40, F_HAND, "#1a1a22");
});
const lottoSign = () => board("lotto97", 400, 200, (c, W, H) => { c.fillStyle = "#f0c020"; c.fillRect(0, 0, W, H); c.fillStyle = "#c8281e"; c.beginPath(); c.arc(70, H / 2, 54, 0, 7); c.fill(); centerText(c, "7", 70, H / 2 + 4, 80, 70, F_BLACK, "#fff"); centerText(c, "LOTTO", 250, H / 2, 240, 80, F_BLACK, "#c8281e"); });
const registerFront = () => board("register97", 256, 160, (c, W, H) => { c.fillStyle = "#8a8c96"; c.fillRect(0, 0, W, H); c.fillStyle = "#1a2a1a"; c.fillRect(20, 14, W - 40, 40); c.fillStyle = "#7af07a"; c.font = F_BOLD(28); c.textAlign = "right"; c.fillText("0,60", W - 30, 44);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) { c.fillStyle = k === 4 ? "#e0302a" : "#e8e4d8"; c.fillRect(24 + k * 42, 66 + i * 22, 34, 16); } });
const crateMat = () => board("crate97", 256, 160, (c, W, H) => { c.fillStyle = "#c8281e"; c.fillRect(0, 0, W, H); c.fillStyle = "#a81e14"; c.fillRect(0, 0, W, 16); c.fillRect(0, H - 16, W, 16); c.fillStyle = "#3a1a10"; c.beginPath(); c.roundRect(W / 2 - 40, 26, 80, 26, 12); c.fill(); centerText(c, "SPRUDEL", W / 2, 100, W - 40, 34, F_BLACK, "#fff"); });

// ---- Videothek
const neonMat = (text: string, col: string) => board(`neon97|${text}|${col}`, 1024, 220, (c, W, H) => {
  c.fillStyle = "#1a1424"; c.fillRect(0, 0, W, H);
  c.shadowColor = col; c.shadowBlur = 30; centerText(c, text, W / 2, H / 2 + 6, W - 80, 150, F_BLACK, col); c.shadowBlur = 0; centerText(c, text, W / 2, H / 2 + 6, W - 80, 150, F_BLACK, "#fff8f0");
}, 0.9);
const catSign = (text: string, col: string) => board(`cat97|${text}|${col}`, 600, 160, (c, W, H) => { c.fillStyle = "#1a1a22"; c.fillRect(0, 0, W, H); c.fillStyle = col; c.fillRect(8, 8, W - 16, H - 16); centerText(c, text, W / 2, H / 2 + 4, W - 60, 100, F_BLACK, "#fff", 8); });
const rewindSign = () => board("rewind97", 1024, 400, (c, W, H) => {
  c.fillStyle = "#1a1a22"; c.fillRect(0, 0, W, H); c.fillStyle = "#f0e030"; c.fillRect(14, 14, W - 28, H - 28);
  c.fillStyle = "#c8281e"; for (const x of [90, 190]) { c.beginPath(); c.moveTo(x + 90, 90); c.lineTo(x, 160); c.lineTo(x + 90, 230); c.fill(); }
  centerText(c, "Bitte", 640, 95, 600, 90, F_BLACK, "#1a1a22"); centerText(c, "zurückspulen!", 600, 200, 700, 120, F_BLACK, "#c8281e");
  centerText(c, "Sonst 1,– DM extra", W / 2, 320, W - 120, 70, F_BOLD, "#1a1a22");
});
const filmPoster = (title: string, col: string, sub: string) => board(`fposter|${title}`, 512, 720, (c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, col); g.addColorStop(1, "#1a1a22"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(255,255,255,0.18)"; c.beginPath(); c.arc(W / 2, H * 0.45, 170, 0, 7); c.fill();
  c.fillStyle = "#1a1a22"; c.beginPath(); c.moveTo(W / 2 - 90, H * 0.7); c.lineTo(W / 2, H * 0.25); c.lineTo(W / 2 + 90, H * 0.7); c.fill();
  c.fillStyle = "#1a1a22"; c.beginPath(); c.arc(W / 2, H * 0.24, 46, 0, 7); c.fill();
  centerText(c, title, W / 2, H * 0.8, W - 50, 80, F_BLACK, "#f0e030", 8); centerText(c, sub, W / 2, H * 0.9, W - 60, 34, F_BOLD, "#fff");
});
const standeeMat = () => spr("standee", 512, 900, (c, W, H) => {
  // cardboard action hero (fictional, Bruno style: round head, sunglasses, headband)
  ink(c, 14); c.fillStyle = "#d8c8a0"; c.fillRect(150, H - 80, 210, 70); c.strokeRect(150, H - 80, 210, 70);
  c.fillStyle = "#1a1a22"; c.beginPath(); c.roundRect(180, 300, 150, 360, 40); c.fill(); c.stroke();
  for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(255 + sx * 70, 330); c.lineTo(255 + sx * 170, 230 + (sx > 0 ? -80 : 140)); c.lineWidth = 50; c.strokeStyle = "#000"; c.stroke(); c.lineWidth = 34; c.strokeStyle = "#1a1a22"; c.stroke(); }
  c.fillStyle = "#3a3a44"; c.fillRect(195, 640, 50, 180); c.fillRect(265, 640, 50, 180); ink(c, 12); c.strokeRect(195, 640, 50, 180); c.strokeRect(265, 640, 50, 180);
  c.fillStyle = "#f4d0ae"; c.beginPath(); c.arc(255, 220, 92, 0, 7); c.fill(); c.stroke();
  c.fillStyle = "#1a1a22"; c.fillRect(175, 195, 160, 34); c.fillStyle = "#c8281e"; c.fillRect(165, 148, 180, 22); ink(c, 6); c.strokeRect(165, 148, 180, 22);
  c.beginPath(); c.arc(255, 262, 24, 0.2, Math.PI - 0.2); c.stroke();
  c.fillStyle = "#f0e030"; c.beginPath(); c.roundRect(40, 20, W - 80, 100, 16); c.fill(); ink(c, 10); c.stroke(); centerText(c, "LASER NINJA 2", W / 2, 58, W - 120, 52, F_BLACK, "#c8281e"); centerText(c, "Jetzt auf Video!", W / 2, 100, W - 120, 26, F_BOLD, "#1a1a22");
}, 0.3);
const tvStatic = (k: number) => board(`tvstatic|${k}`, 256, 192, (c, W, H) => {
  const r = rng(k * 5 + 1); c.fillStyle = "#1a2a3a"; c.fillRect(0, 0, W, H);
  // music-video-ish colour bars + title
  const cols = ["#e0302a", "#f0c020", "#3a7ad0", "#4ab04a", "#ff7ab8"]; for (let i = 0; i < 5; i++) { c.fillStyle = cols[(i + k) % 5]; c.fillRect(i * W / 5, 0, W / 5, H * 0.7); }
  c.fillStyle = "#1a1a22"; c.fillRect(0, H * 0.7, W, H * 0.3); centerText(c, "TRAILER", W / 2, H * 0.85, W - 40, 34, F_BLACK, "#fff");
  for (let i = 0; i < 400; i++) { c.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.15)"; c.fillRect(r() * W, r() * H, 3, 2); }
}, 0.9);

// ---- Drogerie
const photoSign = () => board("photo97", 1024, 220, (c, W, H) => {
  c.fillStyle = "#1a1a22"; c.fillRect(0, 0, W, H); c.fillStyle = "#f0c020"; c.fillRect(10, 10, W - 20, H - 20);
  c.fillStyle = "#c8281e"; c.beginPath(); c.roundRect(40, 40, 170, 140, 20); c.fill(); c.fillStyle = "#1a1a22"; c.beginPath(); c.arc(125, 112, 46, 0, 7); c.fill(); c.fillStyle = "#7a8a9a"; c.beginPath(); c.arc(125, 112, 26, 0, 7); c.fill(); c.fillStyle = "#fff"; c.fillRect(150, 52, 40, 18);
  centerText(c, "FOTO-SERVICE", 610, 92, 720, 110, F_BLACK, "#c8281e"); centerText(c, "Entwickeln · Abzüge · Passbilder", 610, 172, 720, 40, F_BOLD, "#1a1a22");
});
const pickupSign = () => board("pickup97", 700, 400, (c, W, H) => {
  c.fillStyle = "#1a1a22"; c.fillRect(0, 0, W, H); c.fillStyle = "#fbf7ea"; c.fillRect(10, 10, W - 20, H - 20);
  c.fillStyle = "#c8281e"; c.fillRect(10, 10, W - 20, 90); centerText(c, "ABHOLUNG", W / 2, 58, W - 60, 70, F_BLACK, "#fff");
  centerText(c, "in 1 Woche", W / 2, 200, W - 60, 120, F_BLACK, "#1a1a22"); centerText(c, "9×13  0,49 DM pro Bild", W / 2, 320, W - 60, 48, F_BOLD, "#3a3a44");
});
const drogSign = () => board("drog97", 1024, 180, (c, W, H) => { c.fillStyle = "#1a1a22"; c.fillRect(0, 0, W, H); c.fillStyle = "#fbf7ea"; c.fillRect(8, 8, W - 16, H - 16); centerText(c, "Drogerie Sonnenschein", W / 2, H / 2 + 4, W - 80, 110, F_SERIF, "#2a5aa8"); });
const dispoDisplay = () => board("dispo-display", 512, 360, (c, W, H) => {
  c.fillStyle = "#2a8a4a"; c.fillRect(0, 0, W, H); centerText(c, "EINWEG-KAMERA", W / 2, 44, W - 40, 50, F_BLACK, "#f0e030", 6);
  for (let i = 0; i < 3; i++) { c.save(); c.translate(90 + i * 165, 190); c.fillStyle = "#2a2a30"; c.fillRect(-62, -40, 124, 84); c.fillStyle = "#f2c81e"; c.fillRect(-62, -40, 124, 26); c.fillStyle = "#555"; c.beginPath(); c.arc(0, 16, 22, 0, 7); c.fill(); c.restore(); }
  c.fillStyle = "#fff"; c.beginPath(); c.roundRect(W / 2 - 150, H - 80, 300, 62, 12); c.fill(); centerText(c, "27 Bilder · 14,95 DM", W / 2, H - 49, 280, 36, F_BLACK, "#c8281e");
});
const filmBoxes = () => board("filmboxes", 512, 200, (c, W, H) => { c.fillStyle = "#3a2a20"; c.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#f0c020" : "#2a8a4a"; c.fillRect(8 + i * 63, 40, 56, 150); c.fillStyle = "#1a1a22"; c.font = F_BOLD(16); c.textAlign = "center"; c.fillText(i % 2 ? "200" : "400", 36 + i * 63, 120); } });
const productRow = (seed: number) => board(`prod97|${seed}`, 1024, 256, (c, W, H) => {
  const r = rng(seed * 11); c.fillStyle = "#e8e4dc"; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) { const x = 4 + i * 73, w = 64, h = 120 + r() * 120, col = ["#3a7ad0", "#e0302a", "#f0c020", "#4ab04a", "#ff7ab8", "#9a4ad0", "#f4efe4", "#ff8a2a"][Math.floor(r() * 8)];
    c.fillStyle = col; c.beginPath(); c.roundRect(x, H - h, w, h, i % 3 ? 4 : 22); c.fill(); c.fillStyle = "#fff"; c.fillRect(x + 6, H - h * 0.6, w - 12, 34); c.fillStyle = col; c.font = F_BOLD(13); c.textAlign = "center"; c.fillText(["SHAMPOO", "SEIFE", "CREME", "ZAHNPASTA", "DUSCHE", "HAARSPRAY"][i % 6], x + w / 2, H - h * 0.6 + 22); }
});

// ================================================================== characters helpers
type Fac = { pose: Pose; at: V3; flip?: boolean; kind?: any; scale?: number };
const Ch: React.FC<{ t: number } & Fac> = ({ t, pose, at, flip, kind, scale = 1 }) => <Bruno t={t} pose={pose} position={at} flip={flip} kind={kind} scale={scale} />;
/** Wurst + optional prop in her mouth */
const Dog: React.FC<{ t: number; pose: WurstPose; at: V3; flip?: boolean; mouth?: { m: THREE.Material; w: number; h: number; r?: number; dx?: number; dy?: number } | null; head?: { m: THREE.Material; w: number; h: number; r?: number } | null; s?: number }> = ({ t, pose, at, flip, mouth, head, s = WS }) => {
  const sx = flip ? -1 : 1;
  let extra: React.ReactNode = null;
  if (mouth) { const [mx, my] = wurstMouth(pose); extra = <Facing position={at} scale={s}><Spr m={mouth.m} p={[sx * (mx + (mouth.dx ?? 0)), my + (mouth.dy ?? 0), 0.12]} w={mouth.w} h={mouth.h} r={sx * (mouth.r ?? 0)} /></Facing>; }
  let hd: React.ReactNode = null;
  if (head) { const [hx, hy] = wurstHead(pose); hd = <Facing position={at} scale={s}><Spr m={head.m} p={[sx * hx, hy, 0.14]} w={head.w} h={head.h} r={head.r ?? 0} /></Facing>; }
  return <><Wurst position={at} scale={s} pose={pose} clock={t} flip={flip} />{extra}{hd}</>;
};

// ================================================================== KIOSK SET
const KW = 2.8, KD = 3.6, KH = 3.7, HATCH = { x: 1.6, y0: 1.3, y1: 2.75 }, CTR = 1.34;
const OPP: HouseSpec[] = [{ w: 7, floors: 3, style: "plain", wall: "#e8c898", seed: 11, shutters: "#3a5a9a" }, { w: 6.5, floors: 3, style: "fachwerk", seed: 12 }, { w: 7.5, floors: 3, style: "plain", wall: "#d8a888", seed: 13, shop: "cafe" }, { w: 6, floors: 2, style: "plain", wall: "#c8d8b8", seed: 14 }];
const BEHIND: HouseSpec[] = [{ w: 8, floors: 3, style: "plain", wall: "#e8d4b0", seed: 21 }, { w: 7, floors: 3, style: "plain", wall: "#f0dcc0", seed: 22, shutters: "#2f6a4a" }, { w: 7, floors: 2, style: "fachwerk", seed: 23 }];

const KioskStatic: React.FC = () => <>
  {/* ground: sidewalk slabs, curb, street, far sidewalk */}
  <Built id="kiosk-ground" build={(b) => {
    b.box(slabs("#c4bcae"), [0, -0.1, -4.5], [40, 0.2, 16]);
    b.box(paint("#9a96a0", { pattern: "stone" }), [0, -0.05, 3.55], [40, 0.3, 0.3]);
    b.box(tarmac(), [0, -0.3, 7.2], [40, 0.2, 7.0]);
    b.box(slabs("#bcb4a6"), [0, -0.1, 12.5], [40, 0.2, 3.6]);
    for (let i = -4; i <= 4; i++) b.box(paint("#f2efe4"), [i * 4, -0.19, 7.2], [2.0, 0.02, 0.18]);
  }} />
  {OPP.map((s, i) => <House key={`o${i}`} spec={s} p={[-10.5 + i * 7, 0, 14.4]} rot={Math.PI} />)}
  {BEHIND.map((s, i) => <House key={`b${i}`} spec={s} p={[-7.5 + i * 7.6, 0, -7.0]} />)}
  <Built id="kiosk-street" build={(b) => {
    buildLantern(b, 4.6, 2.9, 5.0); buildLantern(b, -8, 2.9, 5.0);
    buildBike(b, -4.3, 1.9, 0.2, "#d03030", 0.14);
    // street tree in a grate
    b.cyl(paint("#5a3a22"), [7.5, 1.4, 2.4], 0.16, 2.8, 0.2, 8); for (let i = 0; i < 6; i++) b.geo(paint("#4f9a40", { raw: true }), new THREE.SphereGeometry(1.0, 10, 8), [7.5 + Math.cos(i) * 0.7, 3.4 + (i % 3) * 0.4, 2.4 + Math.sin(i) * 0.6]);
    b.box(paint("#5a5a60"), [7.5, 0.01, 2.4], [1.4, 0.04, 1.4]);
    // bins + bench by the kiosk
    b.cyl(paint("#e07a1e"), [-3.6, 0.5, 0.9], 0.3, 1.0, 0.26, 12);
  }} />
  {/* the Büdchen pavilion */}
  <Built id="kiosk-shell" build={(b) => {
    const wall = paint("#cfe0c8", { pattern: "plaster" }), trim = paint("#2e6a4e"), white = paint("#f2ede0"), inner = paint("#efe2c4", { pattern: "plaster" });
    // walls (outer) — front with the hatch opening
    b.box(wall, [0, HATCH.y0 / 2, -0.11], [KW * 2, HATCH.y0, 0.22]);
    b.box(wall, [0, (HATCH.y1 + KH) / 2, -0.11], [KW * 2, KH - HATCH.y1, 0.22]);
    for (const sx of [-1, 1]) b.box(wall, [sx * (KW + HATCH.x) / 2, (HATCH.y0 + HATCH.y1) / 2, -0.11], [KW - HATCH.x, HATCH.y1 - HATCH.y0, 0.22]);
    for (const sx of [-1, 1]) b.box(wall, [sx * (KW - 0.11), KH / 2, -KD / 2], [0.22, KH, KD]);
    b.box(wall, [0, KH / 2, -KD + 0.11], [KW * 2, KH, 0.22]);
    // inner faces (warm) so the interior reads cosy
    b.box(inner, [0, KH / 2, -KD + 0.23], [KW * 2 - 0.5, KH, 0.02]); for (const sx of [-1, 1]) b.box(inner, [sx * (KW - 0.23), KH / 2, -KD / 2], [0.02, KH, KD - 0.4]);
    b.box(paint("#8a6a4a", { pattern: "wood" }), [0, 0.01, -KD / 2], [KW * 2 - 0.4, 0.02, KD - 0.4]);
    b.box(inner, [0, KH - 0.1, -KD / 2], [KW * 2 - 0.3, 0.06, KD - 0.3]);
    // roof + trims
    b.box(trim, [0, KH + 0.1, -KD / 2 + 0.1], [KW * 2 + 0.5, 0.2, KD + 0.5]); b.box(trim, [0, 0.15, 0.02], [KW * 2 + 0.06, 0.3, 0.06]);
    // hatch frame + counter
    b.box(white, [0, HATCH.y1 + 0.05, 0.02], [HATCH.x * 2 + 0.2, 0.1, 0.1]); for (const sx of [-1, 1]) b.box(white, [sx * (HATCH.x + 0.05), (HATCH.y0 + HATCH.y1) / 2, 0.02], [0.1, HATCH.y1 - HATCH.y0, 0.1]);
    b.box(M.counterTop(), [0, CTR - 0.04, -0.08], [HATCH.x * 2 + 0.3, 0.08, 1.0]);
    // rolled-up shutter box above the hatch
    b.box(paint("#9aa0a8", { metal: 0.3, rough: 0.5 }), [0, HATCH.y1 - 0.08, -0.3], [HATCH.x * 2, 0.16, 0.2]);
    // inside: back shelving
    shelfUnit(b, [-1.4, 0, -KD + 0.55], 0, { w: 2.4, h: 3.2, n: 5, d: 0.6, mat: M.shelfWood(), stock: (i) => (i < 2 ? sweetsShelf(i + 1) : null), base: 0.3 });
    b.box(magWall(), [-1.4, 2.45, -KD + 0.33], [2.3, 1.3, 0.04]);
    b.box(drinksFront(), [1.3, 1.15, -KD + 0.7], [1.1, 2.2, 0.02]); b.box(paint("#e8e8ec"), [1.3, 1.15, -KD + 1.06 - 0.7 + 0.35], [1.2, 2.3, 0.7]);
    b.box(lottoSign(), [1.3, 2.75, -KD + 0.26], [1.0, 0.5, 0.02]);
    // inside counter body
    b.box(paint("#7a5032", { pattern: "wood" }), [0, 0.6, -0.55], [HATCH.x * 2, 1.2, 0.5]);
    tubeLamp(b, [0, KH - 0.17, -1.6], 2.2);
    // outside: newspaper rack (left), gum machine (right wall), crates (Wurst's podium), ice-cream sign
    b.push([-2.25, 0, 0.55]); b.box(trim, [0, 0.8, 0], [0.06, 1.6, 0.06]); b.box(trim, [0, 1.45, 0.06], [0.95, 0.04, 0.22]); b.box(trim, [0, 0.85, 0.06], [0.95, 0.04, 0.22]); b.pop();
    b.box(crateMat(), [1.45, 0.25, 0.55], [0.8, 0.5, 0.6]); b.box(crateMat(), [1.45, 0.75, 0.55], [0.8, 0.5, 0.6]);
    for (let k = 0; k < 6; k++) b.cyl(paint("#3a7a3a", { rough: 0.3 }), [1.2 + (k % 3) * 0.25, 1.05, 0.42 + Math.floor(k / 3) * 0.25], 0.06, 0.12, 0.06, 6);
    b.push([3.25, 0, 1.25], -0.3); b.box(eisSign(), [0, 1.35, 0], [0.62, 0.8, 0.05]); b.cyl(M.chrome(), [0, 0.5, 0], 0.04, 1.0, 0.04, 6); b.cyl(paint("#6a6e74"), [0, 0.03, 0], 0.3, 0.06, 0.3, 12); b.pop();
    // counter goods (outer edge): candy jars, brause box, sticker box, newspaper stack, register (inside)
    for (let i = 0; i < 4; i++) { b.cyl(candyJar(i), [0.25 + i * 0.3, CTR + 0.2, -0.36], 0.13, 0.4, 0.13, 16); b.cyl(paint("#c8281e"), [0.25 + i * 0.3, CTR + 0.43, -0.36], 0.1, 0.06, 0.1, 12); }
    b.box(brauseBox(), [0.3, CTR + 0.12, 0.14], [0.6, 0.24, 0.32], [-0.3, 0, 0]);
    b.box(stickerBox(), [0.98, CTR + 0.12, 0.16], [0.6, 0.24, 0.32], [-0.3, 0, 0]);
    b.box(eggDisplay(), [-0.55, CTR + 0.22, -0.25], [0.6, 0.45, 0.05], [-0.15, 0, 0]);
    b.box(registerFront(), [-1.15, CTR + 0.18, -0.55], [0.5, 0.32, 0.4], [-0.25, Math.PI, 0]);
    b.box(newspaper("Stadtanzeiger", "Neues Freibad!", "Eröffnung am Samstag"), [-1.35, CTR + 0.04, 0.15], [0.46, 0.03, 0.62], [Math.PI / 2 - 0.0, 0, 0.1]);
  }} />
  <mesh position={[0, 3.3, 0.04]} material={kioskSign()}><planeGeometry args={[4.6, 0.72]} /></mesh>
  {/* awning (opaque) + scalloped fringe */}
  <mesh position={[0, 2.88, 0.5]} rotation={[0.36 + Math.PI / 2 - Math.PI / 2, 0, 0]} material={awningMat()} castShadow>
    <boxGeometry args={[3.9, 0.03, 1.02]} />
  </mesh>
  <mesh position={[0, 2.66, 0.97]} material={fringeMat()} castShadow><boxGeometry args={[3.9, 0.14, 0.02]} /></mesh>
  {/* newspapers in the rack */}
  <mesh position={[-2.25, 1.15, 0.67]} rotation={[-0.15, 0, 0]} material={newspaper("Tagesblatt", "Hitze-Rekord!", "34 Grad im Schatten")}><planeGeometry args={[0.42, 0.56]} /></mesh>
  <mesh position={[-2.25, 1.75, 0.67]} rotation={[-0.15, 0, 0]} material={newspaper("Abendpost", "Tor in letzter Minute", "Derby-Sieg für die Elf")}><planeGeometry args={[0.42, 0.56]} /></mesh>
  <mesh position={[1.62, 1.75, 0.02]} material={cashSign()}><planeGeometry args={[0.5, 0.35]} /></mesh>
  {/* gum machine on the right pillar */}
  <group position={[2.2, 1.55, 0.06]}>
    <mesh material={paint("#c8281e")} castShadow><boxGeometry args={[0.36, 0.6, 0.24]} /></mesh>
    <mesh position={[0, 0.48, 0]} material={paint("#e8e0d0")}><sphereGeometry args={[0.2, 16, 12]} /></mesh>
    <mesh position={[0, 0.05, 0.125]} material={board("gum97", 128, 200, (c, W, H) => { c.fillStyle = "#c8281e"; c.fillRect(0, 0, W, H); c.fillStyle = "#f4efe4"; c.font = F_BOLD(30); c.textAlign = "center"; c.fillText("10 Pf", W / 2, 50); c.fillStyle = "#c8ccd2"; c.beginPath(); c.arc(W / 2, 120, 30, 0, 7); c.fill(); })}><planeGeometry args={[0.3, 0.46]} /></mesh>
  </group>
</>;

/** the counter egg toy (upright on a little stand), pixel pet blinks */
const CounterEgg: React.FC<{ t: number; p: V3; s?: number }> = ({ t, p, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.17, 0]} material={eggHandMat(Math.floor(t * 2) % 2)} userData={{ cutout: true }}><planeGeometry args={[0.28, 0.33]} /></mesh>
    <mesh position={[0, 0.01, -0.02]} material={paint("#e8e0d0")}><boxGeometry args={[0.2, 0.02, 0.12]} /></mesh>
  </group>);

const OWNER: V3 = [0.3, 0, -0.85];
const B_CTR: V3 = [-0.95, 0, 0.8];
const W_CRATE: V3 = [1.45, 1.0, 0.62];

const KioskSet: React.FC<{ t: number }> = ({ t }) => {
  const L = local("kiosk", t); const id = L?.id ?? "kiosk", lt = L?.lt ?? 0;
  let bruno: React.ReactNode = null, wurst: React.ReactNode = null, owner: React.ReactNode = null, extra: React.ReactNode[] = [];
  const ownerIdle = (o: number) => playS([["idle", 0, 99]], lt + o);
  if (id === "kiosk") {
    // VO: Erster Halt: das Büdchen (0) · Kaugummi, Brausepulver, Sticker (2.6) · Und ein Typ … kennt (5.6) · Und jeden Hund (8) · Wurst kriegt ein Leckerli (9) · Umsonst … normal (10.8)
    const bTyp = beat("kiosk", "Typ", 5.9), bHund = beat("kiosk", "Hund", 8.0), bLeck = beat("kiosk", "Leckerli", 9.3), bUms = beat("kiosk", "Umsonst", 10.9);
    // Bruno: walks in from the left (0–1.6), hop-bonk under the awning (1.6–4.0), looks at the goods, greets, surprised, smiles
    const walkEnd = 1.5;
    const bp: V3 = lt < walkEnd ? pathAt([[0, [-4.6, 0, 1.4]], [walkEnd, B_CTR]], lt) : B_CTR;
    const pose = playS([["walk", 0, walkEnd], ["hop_bonk", walkEnd, 3.9], ["look", 3.9, 5.2, { side: 1 }], ["wave", bTyp, bTyp + 1.6], ["idle", bTyp + 1.6, bHund],
      ["look_down", bHund, bLeck + 0.9, { side: 1 }], ["surprised_hop", bUms, bUms + 1.3], ["laugh", bUms + 1.3, 20]], lt);
    if (lt >= bTyp + 1.6 && lt < bHund) { pose.expression = "smile"; pose.armL = 0.2; pose.armR = 0.2; }
    bruno = <Ch t={t} pose={pose} at={bp} />;
    // Wurst: trots in behind him, then sits on the crates; begs, snaps the treat, munches
    const wp: V3 = lt < 2.4 ? pathAt([[0, [-5.8, 0, 1.6]], [1.9, [0.5, 0, 1.5]], [2.4, [0.9, 0.5, 1.2]]], lt) : W_CRATE;
    const wa = lt < 2.4 ? clipAt("walk", lt, { inPlace: true }) : lt < bHund ? chain([{ clip: w_sniff, dur: 2.0 }, { clip: "tail_wag", dur: 1.4 }, { clip: "head_tilt", dur: 2.3 }, { clip: "idle", dur: 9 }])(lt - 2.4)
      : lt < bLeck + 0.4 ? w_beg(lt - bHund) : w_munch(lt - bLeck - 0.4);
    const treat = lt > bLeck + 0.35;
    wurst = <Dog t={t} pose={wa} at={wp} flip={lt >= 2.4} mouth={treat && lt < bLeck + 2.2 ? { m: boneMat(), w: 0.3, h: 0.15, r: 0.3 } : null} />;
    if (lt > bLeck + 0.4 && lt < bLeck + 2.6) extra.push(<FxAt key="hrt" at={W_CRATE} p={[-0.3, 1.25 + 0.3 * (lt - bLeck - 0.4)]} m={heartMat()} w={0.32} h={0.32} />);
    // owner: idle → waves (knows everyone) → leans out with the treat
    const op = playS([["idle", 0, bTyp - 0.3], ["talk", bTyp - 0.3, bHund], ["lean_give", bHund + 0.4, bHund + 2.6, { side: 1 }], ["laugh", bUms + 0.4, 20]], lt);
    owner = <><Ch t={t} pose={op} at={OWNER} kind="drafter" scale={0.98} />
      {lt > bHund + 0.6 && lt < bLeck + 0.35 && <Held pose={op} t={t} at={OWNER} scale={0.98} hand="handR" m={boneMat()} w={0.3} h={0.15} off={[0.05, -0.05]} />}</>;
    // a neighbour kid passes on the far sidewalk and waves to the owner
    const kx = lerp(-12, 10, seg(lt, 4.5, 13));
    extra.push(<Bruno key="kid" t={t} kind="kid" scale={0.8} position={[kx, 0, 11.8]} pose={playS([["walk", 0, 99]], lt)} />);
  } else if (id === "tamagotchi") {
    // VO: kleines Ei mit Bildschirm (0) · Was ist das denn? (2.8) · ChatGPT fragen … Hand in die Tasche … leer (4.3) · [laughs] Das ChatGPT von 1997? (8.2) · Der Mann im Kiosk (10.9) · Tamagotchi, Junge (12)
    const bWas = beat("tamagotchi", "Was", 2.8), bChat = beat("tamagotchi", "ChatGPT", 4.4), bLeer = beat("tamagotchi", "leer", 6.6), bLaugh = beat("tamagotchi", "Das", 8.2, 1), bMann = beat("tamagotchi", "Mann", 10.9), bTama = beat("tamagotchi", "Tamagotchi", 12.0);
    const holding = lt > bWas && lt < bChat + 0.1;
    const pose = playS([["look_down", 0, bWas, { side: 1 }], ["egg_hold", bWas, bChat], ["phantom_phone", bChat, bLeer + 1.0], ["stare", bLeer + 1.0, bLaugh], ["look", bLaugh, bMann, { side: 1 }], ["nod", bTama + 0.8, 20]], lt);
    if (lt >= bLaugh && lt < bMann) { pose.expression = lt < bLaugh + 1.4 ? "laugh" : "curious"; }
    if (lt >= bMann && lt < bTama + 0.8) { pose.expression = "curious"; pose.headTilt = -0.12; }
    bruno = <><Ch t={t} pose={pose} at={B_CTR} />
      {holding && <Held pose={pose} t={t} at={B_CTR} hand="handL" m={eggHandMat(Math.floor(t * 2) % 2)} w={0.26} h={0.3} off={[0.02, 0.06]} />}</>;
    if (!holding) extra.push(<CounterEgg key="egg" t={t} p={[-0.4, CTR, 0.28]} />);
    // the egg beeps (little "PIEP!" burst) when he picks it up, Wurst barks at it
    if (lt > bWas + 0.3 && lt < bWas + 1.3) extra.push(<FxAt key="piep" at={B_CTR} p={[-0.6, 2.75]} m={burstMat("PIEP!", "#fff", "#7a3ad0")} w={0.75} h={0.56} r={0.1} />);
    const wa = chain([{ clip: "head_tilt", dur: 2.3 }, { clip: "idle", dur: bWas + 0.4 - 2.3 }, { clip: "bark", dur: 1.3, opts: { variant: "double" } }, { clip: "head_tilt", dur: 2.3 }, { clip: "tail_wag", dur: 3 }, { clip: "head_tilt", dur: 2.3 }, { clip: "idle", dur: 9 }])(Math.max(0, lt));
    wurst = <Dog t={t} pose={wa} at={W_CRATE} flip />;
    // owner: amused, then explains with a speech bubble (egg icon + text)
    const op = playS([["idle", 0, bLaugh], ["laugh", bLaugh, bMann], ["talk", bMann, 20]], lt);
    owner = <Ch t={t} pose={op} at={OWNER} kind="drafter" scale={0.98} />;
    if (lt > bTama - 0.3) extra.push(<FxAt key="bub" at={OWNER} p={[-0.75, 3.05]} m={speechMat("tama", "Hat doch jeder!", eggIcon, 1)} w={1.6} h={1.07} />);
    if (lt > bLaugh - 0.2 && lt < bMann) extra.push(<FxAt key="q" at={B_CTR} p={[0.0, 3.0]} m={speechMat("chat97", "", (c, x, y, s) => { c.fillStyle = "#1a1a22"; c.font = F_BLACK(s * 0.9); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", x - s * 0.9, y); drawEgg(c, x + s * 0.6, y, s * 0.6); }, -1, true)} w={1.2} h={0.8} />);
  } else { // pay
    // VO: Du bezahlst … Karte an die Theke (0) · Piept nicht (3.0) · Hier zahlt man mit Mark (4.3) · dein Kopf rechnet: durch zwei. Fast. (6.0) · Ein Euro sind eine Mark fünfundneunzig (9.4)
    const bPiept = beat("pay", "Piept", 3.0), bMark = beat("pay", "Hier", 4.3), bKopf = beat("pay", "Und", 6.0), bFast = beat("pay", "Fast", 8.4), bEuro = beat("pay", "Ein", 9.5);
    const pose = playS([["card_tap", 0, bPiept + 1.0, { side: 1 }], ["shrug", bPiept + 1.0, bMark + 0.2], ["hand_over", bMark + 0.4, bKopf, { side: 1 }], ["count_fingers", bKopf, bEuro], ["dizzy", bEuro + 0.6, 20]], lt);
    if (lt >= bEuro && lt < bEuro + 0.6) { pose.expression = "shocked"; }
    bruno = <><Ch t={t} pose={pose} at={B_CTR} />
      {lt < bPiept + 1.0 && <Held pose={pose} t={t} at={B_CTR} hand="handR" m={cardMat()} w={0.32} h={0.2} off={[0.04, -0.02]} r={-0.3} />}
      {lt > bMark + 0.4 && lt < bMark + 1.0 && <Held pose={pose} t={t} at={B_CTR} hand="handR" m={noteMat(20)} w={0.42} h={0.21} off={[0.06, 0]} r={-0.2} />}</>;
    // contactless waves + "?" while tapping, then a "PIEP?" burst with a question
    if (lt > 0.6 && lt < bPiept + 0.9) extra.push(<FxAt key="nfc" at={B_CTR} p={[0.95, 1.75]} m={burstMat("PIEP?", "#fff", "#2a5ad0")} w={0.7 * (0.9 + 0.1 * Math.sin(t * 9))} h={0.52} r={-0.1} />);
    // money on the counter (after paying): notes + coins
    if (lt > bMark + 0.9) {
      extra.push(<group key="money" position={[0.1, CTR + 0.012, 0.08]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh position={[0, 0, 0]} rotation={[0, 0, 0.2]} material={noteMat(20)} userData={{ cutout: true }}><planeGeometry args={[0.42, 0.21]} /></mesh>
        <mesh position={[-0.12, 0.08, 0.003]} rotation={[0, 0, -0.3]} material={noteMat(10)} userData={{ cutout: true }}><planeGeometry args={[0.42, 0.21]} /></mesh>
        {[[0.24, -0.08], [0.3, 0.04], [0.18, 0.1]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.006 + i * 0.001]} material={coinMat(i === 1 ? "5" : "1")} userData={{ cutout: true }}><planeGeometry args={[0.1, 0.1]} /></mesh>)}
      </group>);
    }
    // mental maths bubbles
    if (lt > bKopf + 0.2 && lt < bEuro) extra.push(<FxAt key="m1" at={B_CTR} p={[-0.85, 3.0]} m={speechMat("half", lt < bFast ? "÷ 2 …" : "÷ 2 … fast?", null, 1, true)} w={1.5} h={1.0} />);
    if (lt > bEuro) extra.push(<FxAt key="m2" at={B_CTR} p={[-0.15, 3.15]} m={speechMat("euro", "1 € = 1,95583 DM", null, -1, true)} w={2.2} h={1.47} />);
    // Wurst: sits on the crates, watches the coins, tilts her head at the maths
    const wa = chain([{ clip: "idle", dur: bPiept }, { clip: "head_tilt", dur: 2.3 }, { clip: "tail_wag", dur: 2 }, { clip: "head_tilt", dur: 2.3 }, { clip: "scared", dur: 2.9 }, { clip: "idle", dur: 9 }])(Math.max(0, lt));
    wurst = <Dog t={t} pose={wa} at={W_CRATE} flip />;
    // owner: raised eyebrow at the card, points at the "Nur Bargeld" sign, takes the money
    const op = playS([["idle", 0, bPiept - 0.2], ["point", bPiept - 0.2, bMark + 0.6, { side: 1 }], ["nod", bMark + 0.6, bKopf + 1], ["idle", bKopf + 1, bEuro], ["laugh", bEuro + 0.5, 20]], lt);
    if (lt > 1.0 && lt < bPiept - 0.2) op.expression = "curious";
    owner = <Ch t={t} pose={op} at={OWNER} kind="drafter" scale={0.98} />;
  }
  return <>{bruno}{wurst}{owner}{extra}</>;
};

// ================================================================== VIDEOTHEK SET
const VROOM: RoomSpec = { w: 11, d: 8.4, h: 3.6, floor: "carpet", floorColor: "#5a5a7a", wall: "#e6d8c0",
  walls: { left: [{ kind: "window", at: -0.6, w: 2.2, sill: 0.9, top: 3.0, opts: { blinds: 0.35, slat: 0.25, radiator: false, outside: "street_morning" } }], right: [{ kind: "door", at: 2.6, w: 1.3, open: 0 }] } };
const VB: { back: number; island: number; ctrX: number } = { back: -4.2, island: -0.7, ctrX: 3.4 };
const VideoStatic: React.FC = () => <>
  <RoomShell id="video" spec={VROOM} />
  <Built id="video-furn" build={(b) => {
    const wd = paint("#3a3a48", { rough: 0.6 });
    // back wall: 3 tall VHS shelves
    [-3.7, -0.9, 1.9].forEach((x, k) => shelfUnit(b, [x, 0, VB.back + 0.32], 0, { w: 2.6, h: 2.85, n: 5, d: 0.55, mat: wd, stock: (i) => vhsStock(k * 10 + i), stockH: 0.42, base: 0.3 }));
    // island (double-sided), lower so Bruno shows over it
    shelfUnit(b, [-1.6, 0, VB.island - 0.3], 0, { w: 4.2, h: 1.85, n: 3, d: 0.55, mat: wd, stock: (i) => vhsStock(40 + i), stockH: 0.42, base: 0.25 });
    shelfUnit(b, [-1.6, 0, VB.island + 0.3], Math.PI, { w: 4.2, h: 1.85, n: 3, d: 0.55, mat: wd, stock: (i) => vhsStock(50 + i), stockH: 0.42, base: 0.25 });
    // kids' low shelf (front left) — Wurst's height
    shelfUnit(b, [-4.1, 0, 2.2], Math.PI / 2, { w: 2.2, h: 1.0, n: 2, d: 0.5, mat: paint("#e8a21e"), stock: (i) => vhsStock(70 + i, true), stockH: 0.36, base: 0.12 });
    // counter (along z, right side)
    b.box(paint("#2a4a8a"), [VB.ctrX, 0.6, -0.9], [0.8, 1.2, 3.6]); b.box(M.counterTop(), [VB.ctrX, 1.24, -0.9], [1.0, 0.08, 3.8]);
    b.box(paint("#e8e0d0"), [VB.ctrX - 0.41, 0.62, -0.9], [0.02, 0.6, 3.2]);
    // rewinder (red car shape) + register + returned tapes on the counter
    b.push([VB.ctrX - 0.1, 1.28, -0.2]); b.box(paint("#d82a1e"), [0, 0.1, 0], [0.5, 0.2, 0.32]); b.box(paint("#d82a1e"), [-0.04, 0.26, 0], [0.3, 0.14, 0.3]); b.box(paint("#1a1a22"), [0, 0.27, 0.0], [0.24, 0.1, 0.31]);
    for (const [x, z] of [[-0.17, 0.17], [0.17, 0.17], [-0.17, -0.17], [0.17, -0.17]]) b.cyl(paint("#1a1a22"), [x, 0.04, z], 0.07, 0.05, 0.07, 10, [Math.PI / 2, 0, 0]); b.pop();
    b.box(registerFront(), [VB.ctrX + 0.05, 1.44, -2.0], [0.5, 0.32, 0.4], [0, -Math.PI / 2, 0]);
    for (let i = 0; i < 5; i++) b.box(paint(["#1a1a22", "#2a2a30"][i % 2]), [VB.ctrX - 0.05, 1.31 + i * 0.05, 0.55], [0.32, 0.045, 0.2], [0, 0.1 * (i % 3), 0]);
    // TV on a wall bracket above the counter
    b.box(paint("#2c2c34"), [5.25, 2.75, -1.7], [0.5, 0.08, 0.5]); HF.crtTV(b, [5.15, 2.8, -1.7], -Math.PI / 2, 0.75, true);
    // ceiling tubes + plant
    tubeLamp(b, [-1.6, 3.55, -2.3], 2.4); tubeLamp(b, [-1.6, 3.55, 1.0], 2.4); tubeLamp(b, [3.0, 3.55, -0.9], 2.0, Math.PI / 2);
    plant(b, [4.6, 0, 2.6], 1.1);
    // return box ("Rückgabe") by the door — Bruno sits on it later
    b.box(paint("#2a4a8a"), [2.2, 0.32, 2.3], [0.9, 0.64, 0.7]);
  }} />
  {/* signs */}
  <mesh position={[-0.9, 3.28, VB.back + 0.02]} material={neonMat("VIDEOTHEK", "#ff4ab0")}><planeGeometry args={[3.0, 0.62]} /></mesh>
  <mesh position={[-3.7, 3.2, VB.back + 0.04]} material={catSign("NEUHEITEN", "#c8281e")}><planeGeometry args={[1.5, 0.4]} /></mesh>
  <mesh position={[1.9, 3.2, VB.back + 0.04]} material={catSign("ACTION", "#1e3a8a")}><planeGeometry args={[1.5, 0.4]} /></mesh>
  <mesh position={[-1.6, 2.15, VB.island]} material={catSign("KOMÖDIE", "#2a8a4a")}><boxGeometry args={[1.4, 0.36, 0.04]} /></mesh>
  <mesh position={[-4.45, 1.3, 2.2]} rotation={[0, Math.PI / 2, 0]} material={catSign("KINDER", "#e8a21e")}><planeGeometry args={[1.1, 0.3]} /></mesh>
  <mesh position={[5.38, 2.45, -0.2]} rotation={[0, -Math.PI / 2, 0]} material={rewindSign()}><planeGeometry args={[2.2, 0.86]} /></mesh>
  <mesh position={[VB.ctrX - 0.42, 0.75, 0.2]} rotation={[0, -Math.PI / 2, 0]} material={paperSign(["Rückgabe bis", "20 Uhr!"], "ret")}><planeGeometry args={[0.6, 0.42]} /></mesh>
  <mesh position={[-5.38, 2.15, 2.6]} rotation={[0, Math.PI / 2, 0]} material={filmPoster("DINO ALARM", "#2a8a4a", "Ab Freitag in der Videothek")}><planeGeometry args={[0.9, 1.27]} /></mesh>
  <mesh position={[-5.38, 2.15, -3.0]} rotation={[0, Math.PI / 2, 0]} material={filmPoster("TURBO TAXI", "#c8281e", "Der Hit des Jahres")}><planeGeometry args={[0.9, 1.27]} /></mesh>
  <mesh position={[2.4, 0.86, 2.66]} material={paint("#2a4a8a")}><planeGeometry args={[0.01, 0.01]} /></mesh>
  <mesh position={[2.2, 0.48, 2.66]} material={board("ruckg97", 400, 200, (c, W, H) => { c.fillStyle = "#2a4a8a"; c.fillRect(0, 0, W, H); centerText(c, "RÜCKGABE", W / 2, H / 2, W - 40, 70, F_BLACK, "#fff"); })}><planeGeometry args={[0.8, 0.4]} /></mesh>
</>;
const VideoTV: React.FC<{ t: number }> = ({ t }) => <mesh position={[4.95, 2.92, -1.7]} rotation={[0, -Math.PI / 2, 0]} material={tvStatic(Math.floor(t * 1.5) % 4)}><planeGeometry args={[0.46, 0.34]} /></mesh>;

const V_CLERK: V3 = [4.25, 0, -0.7];
const VideoSet: React.FC<{ t: number }> = ({ t }) => {
  const L = local("video", t); const id = L?.id ?? "video", lt = L?.lt ?? 0;
  const out: React.ReactNode[] = [];
  const standee = <Facing key="stand" position={[1.05, 0, 0.75]}><Spr m={standeeMat()} p={[0, 1.15, 0]} w={1.3} h={2.3} /></Facing>;
  out.push(standee);
  // a customer browsing in the back (extra, Bruno style)
  out.push(<Bruno key="cust" t={t} kind="operator" scale={0.97} position={[2.4, 0, -3.15]} pose={playS([["walk_read", 0, 99, { side: -1 }]], lt * 0.6)} flip />);
  if (id === "video") {
    // VO: Die Videothek. Samstagabend (0) · Eine Suchleiste? Gibt's nicht. (3.3) · Regal für Regal (5.4) · Regel Nummer eins: zurückspulen (7.4) · Regel Nummer zwei: Gib die Kassette nicht dem Hund (11.0)
    const bSuch = beat("video", "Eine", 3.3), bRegal = beat("video", "Du", 5.4), bR1 = beat("video", "Regel", 7.4), bR2 = beat("video", "Regel", 11.0, 1), bHund = beat("video", "Hund", 13.4);
    // Bruno path: enters (0–bSuch) to the front of the island, types in the air, walks along the back aisle, goes to the counter, turns to the dog
    let bp: V3; let pose: Pose; let flip = false;
    if (lt < bSuch) { bp = pathAt([[0, [-4.0, 0, 2.6]], [bSuch - 0.3, [-1.2, 0, 0.9]]], lt); pose = playS([["walk", 0, bSuch - 0.3], ["look", bSuch - 0.3, 9, { side: -1 }]], lt); pose.expression = lt < bSuch - 0.3 ? "grin" : pose.expression; }
    else if (lt < bRegal) { bp = [-1.2, 0, 0.9]; pose = playS([["air_type", bSuch, 99]], lt); }
    else if (lt < bR1) { bp = pathAt([[bRegal, [-3.6, 0, -2.7]], [bR1, [1.3, 0, -2.7]]], lt); pose = playS([["walk_read", bRegal, 99, { side: -1 }]], lt); }
    else if (lt < bR2) { bp = [2.35, 0, -0.5]; pose = playS([["look", bR1, bR1 + 1.3, { side: 1 }], ["nod", bR1 + 1.3, bR2]], lt); }
    else { bp = [2.35, 0, -0.5]; pose = playS([["snap_look", bR2, bR2 + 1.0, { side: -1 }], ["point", bR2 + 1.0, bHund, { side: -1 }], ["scared", bHund, 99]], lt); flip = false; }
    out.push(<Ch key="b" t={t} pose={pose} at={bp} flip={flip} />);
    if (lt > bSuch + 0.2 && lt < bRegal) out.push(<FxAt key="srch" at={[-1.2, 0, 0.9]} p={[0, 3.05]} m={speechMat("search", "Suche…", (c, x, y, s) => { ink(c, s * 0.12); c.beginPath(); c.arc(x - s * 0.15, y - s * 0.15, s * 0.42, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x + s * 0.15, y + s * 0.15); c.lineTo(x + s * 0.55, y + s * 0.55); c.stroke(); c.strokeStyle = "#e0302a"; c.lineWidth = s * 0.14; c.beginPath(); c.moveTo(x - s * 0.7, y - s * 0.7); c.lineTo(x + s * 0.7, y + s * 0.7); c.stroke(); }, -1, true)} w={1.6} h={1.07} />);
    // clerk: idle → wags the finger at rule 1 → laughs at rule 2
    const cp = playS([["idle", 0, bR1], ["finger_wag", bR1 + 0.3, bR2], ["surprised_hop", bHund, bHund + 1.4], ["laugh", bHund + 1.4, 99]], lt);
    out.push(<Ch key="clerk" t={t} pose={cp} at={V_CLERK} kind="newsboy" scale={0.95} />);
    // Wurst: trots in, sniffs the kids' shelf, grabs a tape (bR2+…), trots away proudly with it
    const grab = bR2 + 0.9;
    let wp: V3, wa: WurstPose, wflip = false, mouth = false;
    if (lt < bSuch) { wp = pathAt([[0, [-5.0, 0, 3.1]], [bSuch, [-2.2, 0, 2.0]]], lt); wa = clipAt("walk", lt, { inPlace: true }); }
    else if (lt < bR2) { wp = [-2.2, 0, 2.0]; wa = chain([{ clip: "idle", dur: 1.5 }, { clip: "head_tilt", dur: 2.3 }, { clip: "tail_wag", dur: 1.5 }, { clip: w_sniff, dur: 99 }])(lt - bSuch); wflip = true; }
    else if (lt < grab + 0.4) { wp = [-3.2, 0, 2.0]; wa = chain([{ clip: w_sniff, dur: 0.9 }, { clip: "stretch", dur: 1.9 }])(lt - bR2); wflip = true; mouth = lt > grab; }
    else { const k = lt - grab - 0.4; wp = [-3.2 + 1.1 * k, 0, 2.0 + 0.25 * k]; wa = { ...clipAt("walk", k, { inPlace: true }), ex: "proud" }; mouth = true; }
    out.push(<Dog key="w" t={t} pose={wa} at={wp} flip={wflip} mouth={mouth ? { m: vhsMat("HAI-ALARM", "#2a7aa8"), w: 0.42, h: 0.24, r: wflip ? 0.1 : -0.1 } : null} />);
    if (lt > bHund - 0.2 && lt < bHund + 1.4) out.push(<FxAt key="nein" at={[2.35, 0, -0.5]} p={[-0.8, 2.85]} m={burstMat("NEIN!")} w={0.9} h={0.68} r={0.12} />);
  } else { // bandsalat
    // VO: Wurst kannte Regel Nummer zwei nicht (0) · [laughs] Bandsalat (2.3) · Und wieder rettet ein Bleistift die Welt (3.6)
    const bSal = beat("bandsalat", "Bandsalat", 2.3), bBlei = beat("bandsalat", "Und", 3.6);
    const WP: V3 = [-1.0, 0, 2.0];
    // tape spaghetti grows around Wurst
    const n = Math.min(7, 2 + Math.floor(lt * 2.2));
    for (let i = 0; i < n; i++) { const a = i * 2.3, r = 0.35 + (i % 3) * 0.28;
      out.push(<mesh key={`ts${i}`} position={[WP[0] + Math.cos(a) * r * 1.4, 0.015 + i * 0.002, WP[2] + Math.sin(a) * r]} rotation={[-Math.PI / 2, 0, a]} material={tapeMat(i + 2)} userData={{ cutout: true }}><planeGeometry args={[0.9, 0.9]} /></mesh>); }
    // the chewed cassette on the floor
    out.push(<mesh key="cas" position={[WP[0] + 0.55, 0.02, WP[2] + 0.35]} rotation={[-Math.PI / 2, 0, 0.4]} material={vhsMat("HAI-ALARM", "#2a7aa8")} userData={{ cutout: true }}><planeGeometry args={[0.42, 0.24]} /></mesh>);
    const wa = lt < bBlei ? w_chew(lt) : chain([{ clip: "head_tilt", dur: 2.3 }, { clip: "tail_wag", dur: 9 }])(lt - bBlei);
    out.push(<Dog key="w" t={t} pose={wa} at={WP} flip head={{ m: tapeMat(9), w: 0.62, h: 0.62, r: 0.2 * Math.sin(t * 6) }} mouth={lt < bBlei ? { m: tapeMat(4), w: 0.5, h: 0.5 } : null} />);
    // Bruno: shocked (0–bSal), facepalm, then sits on the return box winding the tape with a pencil
    const BP: V3 = [1.0, 0, 2.0];
    if (lt < bBlei) {
      const pose = playS([["snap_look", 0, 1.0, { side: -1 }], ["scared", 1.0, bSal + 0.3], ["facepalm", bSal + 0.3, 9]], lt);
      out.push(<Ch key="b" t={t} pose={pose} at={BP} />);
    } else {
      const SP: V3 = [1.9, 0.6, 2.3];
      const pose = playS([["pencil_wind", bBlei, 99, { seat: true }]], lt);
      out.push(<Ch key="b" t={t} pose={pose} at={SP} />);
      const [hx, hy] = [0.02, 1.32 - 0.28];
      out.push(<Held key="cas2" pose={pose} t={t} at={SP} hand="handL" m={vhsMat("HAI-ALARM", "#2a7aa8")} w={0.42} h={0.24} off={[0.05, 0.04]} />);
      out.push(<Held key="pen" pose={pose} t={t} at={SP} hand="handR" m={pencilMat()} w={0.06} h={0.34} off={[0, 0.06]} r={t * 18} z={0.16} />);
      out.push(<Held key="sw" pose={pose} t={t} at={SP} hand="handR" m={swirlMat()} w={0.55} h={0.55} r={-t * 6} z={0.18} />);
      out.push(<FxAt key="sl" at={SP} p={[hx, hy + 0.1]} m={speedMat()} w={1.1} h={1.1} r={t * 2} z={0.05} />);
      // tape being wound back: a strand from the floor to the cassette
      if (lt > bBlei + 1.8) out.push(<FxAt key="ok" at={SP} p={[-0.7, 2.55]} m={burstMat("GERETTET!", "#fff", "#2a8a4a")} w={1.05} h={0.78} r={0.08} />);
    }
    const cp = playS([["laugh", 0, 99]], lt);
    out.push(<Ch key="clerk" t={t} pose={cp} at={V_CLERK} kind="newsboy" scale={0.95} />);
  }
  return <>{out}</>;
};

// ================================================================== DROGERIE / PHOTO SET
const PROOM: RoomSpec = { w: 10, d: 8, h: 3.6, floor: "tiles", floorColor: "#d8ccb8", wall: "#f0e8d8",
  walls: { left: [{ kind: "window", at: -0.8, w: 2.4, sill: 0.9, top: 3.0, opts: { blinds: 0.3, slat: 0.2, radiator: false, outside: "street_morning" } }] } };
const PB = { back: -4.0, ctrX: 3.1 };
const PhotoStatic: React.FC = () => <>
  <RoomShell id="photo" spec={PROOM} />
  <Built id="photo-furn" build={(b) => {
    const wh = M.shelfWhite();
    // back wall shelves with real bottles (front rows) + product boards
    [-3.3, -0.6, 2.1].forEach((x, k) => {
      shelfUnit(b, [x, 0, PB.back + 0.32], 0, { w: 2.6, h: 2.6, n: 4, d: 0.55, mat: wh, stock: (i) => productRow(k * 4 + i + 1), stockH: 0.34, base: 0.3 });
      for (let i = 0; i < 4; i++) { const y = 0.3 + i * ((2.6 - 0.4) / 4) + 0.02; const cols = [["#3a7ad0", "#e0302a", "#f0c020"], ["#4ab04a", "#ff7ab8", "#f4efe4"], ["#9a4ad0", "#ff8a2a", "#3a7ad0"]][(k + i) % 3];
        bottleRow(b, [x - 1.1, y, PB.back + 0.48], 10, 0.24, 0.3 + (i % 2) * 0.06, 0.075, cols.map((c) => paint(c, { rough: 0.35 })), paint("#f4efe4")); }
    });
    // photo counter (along z, right side) + back counter
    b.box(paint("#f0c020"), [PB.ctrX, 0.6, -0.6], [0.8, 1.2, 3.6]); b.box(M.counterTop(), [PB.ctrX, 1.24, -0.6], [1.0, 0.08, 3.8]);
    b.box(paint("#c8281e"), [PB.ctrX - 0.41, 0.62, -0.6], [0.02, 0.3, 3.4]);
    b.box(dispoDisplay(), [PB.ctrX - 0.05, 1.56, -1.7], [0.05, 0.5, 0.7], [0, Math.PI / 2, -0.1]);
    b.box(filmBoxes(), [PB.ctrX + 0.1, 1.38, 0.6], [0.6, 0.22, 0.05], [0, -Math.PI / 2 + 0.3, 0]);
    // envelope box
    b.box(paint("#f2e2a8"), [PB.ctrX + 0.1, 1.36, 0.0], [0.5, 0.18, 0.35]);
    // shelf behind the counter with photo bags
    shelfUnit(b, [4.65, 0, -0.6], -Math.PI / 2, { w: 3.0, h: 2.2, n: 3, d: 0.5, mat: wh, stock: () => board("photobags", 512, 128, (c, W, H) => { c.fillStyle = "#e8dcc8"; c.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { c.fillStyle = i % 3 ? "#f2e2a8" : "#c8281e"; c.fillRect(4 + i * 42, 10 + (i % 2) * 8, 36, H - 20); } }), stockH: 0.3, base: 0.2 });
    // middle gondola (low) with sunglasses / postcards
    shelfUnit(b, [-1.6, 0, -0.3], 0, { w: 2.6, h: 1.5, n: 3, d: 0.5, mat: wh, stock: (i) => productRow(30 + i), stockH: 0.32, base: 0.22 });
    tubeLamp(b, [-1.2, 3.55, -2.0], 2.4); tubeLamp(b, [-1.2, 3.55, 1.0], 2.4); tubeLamp(b, [3.2, 3.55, -0.6], 2.0, Math.PI / 2);
    plant(b, [-4.3, 0, 2.8], 1.0);
  }} />
  <mesh position={[3.6, 3.12, -0.6]} rotation={[0, -Math.PI / 2, 0]} material={photoSign()}><boxGeometry args={[3.2, 0.68, 0.06]} /></mesh>
  <mesh position={[-0.6, 3.15, PB.back + 0.03]} material={drogSign()}><planeGeometry args={[4.2, 0.72]} /></mesh>
  <mesh position={[PB.ctrX - 0.43, 0.82, 0.35]} rotation={[0, -Math.PI / 2, 0]} material={pickupSign()}><planeGeometry args={[0.95, 0.54]} /></mesh>
  <mesh position={[4.88, 2.45, 0.9]} rotation={[0, -Math.PI / 2, 0]} material={pickupSign()}><planeGeometry args={[1.0, 0.57]} /></mesh>
</>;

const P_CLERK: V3 = [3.85, 0, -0.5];
const CAL: V3 = [4.86, 2.3, -1.9]; // wall calendar behind the counter
const WDAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const PhotoSet: React.FC<{ t: number }> = ({ t }) => {
  const L = local("photo", t); const id = L?.id ?? "photo", lt = L?.lt ?? 0;
  const out: React.ReactNode[] = [];
  out.push(<Bruno key="cust" t={t} kind="mum" scale={0.95} position={[-3.0, 0, -2.9]} pose={playS([["walk_read", 0, 99, { side: 1 }]], lt * 0.5)} />);
  // wall calendar (thumb: pages fly from 3 → 10)
  const calDay = id === "thumb" ? Math.min(7, Math.max(0, Math.floor((lt - beat("thumb", "Und", 2.2)) / 0.33))) : 0;
  out.push(<mesh key="cal" position={CAL} rotation={[0, -Math.PI / 2, 0]} material={HF.calendarMat(String(3 + calDay), "NOVEMBER", ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag", "Montag"][calDay], "1997")}><planeGeometry args={[0.6, 0.82]} /></mesh>);
  if (id === "photo") {
    // VO: Fotos? 27 Bilder (0) · Du verballerst alle in einer Minute, alle auf Wurst (3.3) · Und ein Selfie (6.6) · von deinem Nasenloch (8.3)
    const bVer = beat("photo", "Du", 3.3), bSelf = beat("photo", "Und", 6.6), bNase = beat("photo", "Nasenloch", 8.4);
    const BP: V3 = [0.6, 0, 1.2];
    const pose = playS([["egg_hold", 0, 1.6], ["idle", 1.6, bVer - 0.4], ["cam_shoot", bVer - 0.2, bSelf - 0.2], ["selfie", bSelf, 20]], lt);
    if (lt < 1.6) { pose.fx = {}; pose.expression = "grin"; }
    if (lt >= 1.6 && lt < bVer - 0.4) { pose.expression = "smug"; pose.armR = 2.4; pose.armLenR = 1.05; pose.holdR = "open"; }
    // counter: 27 → 1 during the shooting spree, last one = selfie
    const shots = lt < bVer - 0.2 ? 0 : Math.min(26, Math.floor((lt - bVer + 0.2) / 0.5) + 1 + Math.floor(Math.max(0, lt - bVer - 1) * 3));
    const n = lt > bSelf + 1.0 ? 0 : 27 - shots;
    const camHand: "handL" | "handR" = "handR";
    const camOff: [number, number] = lt < 1.6 ? [0.04, 0.08] : lt < bSelf ? [-0.12, 0.02] : [0.02, 0.06];
    out.push(<Ch key="b" t={t} pose={pose} at={BP} />);
    out.push(<Held key="cam" pose={pose} t={t} at={BP} hand={lt < 1.6 ? "handL" : camHand} m={dispoMat(n)} w={lt < bSelf ? 0.42 : 0.38} h={lt < bSelf ? 0.26 : 0.24} off={camOff} r={lt >= bSelf ? Math.PI : 0} z={0.2} />);
    // flashes: every click during the spree; the selfie flash in his face
    const click = lt > bVer - 0.2 && lt < bSelf - 0.2 && ((lt - bVer) % 0.5) < 0.09;
    if (click) out.push(<Held key="fl" pose={pose} t={t} at={BP} hand="handR" m={flashMat()} w={0.7} h={0.7} off={[-0.5, 0.0]} z={0.25} />);
    if (lt > bSelf + 1.0 && lt < bSelf + 1.25) out.push(<FxAt key="fls" at={BP} p={[0.1, 2.0]} m={flashMat()} w={1.8} h={1.8} z={0.3} />);
    if (lt > bSelf + 1.0 && lt < bSelf + 2.4) out.push(<FxAt key="blitz" at={BP} p={[-0.9, 2.9]} m={burstMat("BLITZ!", "#fff8a0", "#c8281e")} w={0.95} h={0.71} r={0.1} />);
    // Wurst poses: proud, salto fail, sits, dazzled
    const WP: V3 = [-1.4, 0, 1.0];
    const wa = lt < bVer ? chain([{ clip: "tail_wag", dur: 1.5 }, { clip: "head_tilt", dur: 9 }])(lt) : lt < bSelf + 0.6 ? chain([{ clip: "proud", dur: 1.0 }, { clip: w_beg, dur: 1.0 }, { clip: "salto_fail", dur: 1.4 }, { clip: "proud", dur: 9 }])(lt - bVer) : w_dazzle(lt);
    out.push(<Dog key="w" t={t} pose={wa} at={WP} />);
    if (lt > bVer && lt < bSelf && (lt % 0.5) < 0.1) out.push(<FxAt key="wfl" at={WP} p={[0.3, 1.4]} m={burstMat("KLICK!", "#fff", "#1a1a22")} w={0.6} h={0.45} r={-0.1} />);
    const cp = playS([["idle", 0, bSelf + 1.0], ["laugh", bSelf + 1.3, 20]], lt);
    out.push(<Ch key="clerk" t={t} pose={cp} at={P_CLERK} kind="keeper" scale={0.95} />);
    // close-up insert prop: the camera on its own (big, readable) — used by the counter close-up camera
    out.push(<group key="ins" position={[-3.6, 1.6, 3.2]}><Facing position={[0, 0, 0]}><Spr m={dispoMat(n)} p={[0, 0, 0]} w={0.84} h={0.52} /></Facing></group>);
    void bNase;
  } else { // thumb
    // VO: Dann bringst du den Film in die Drogerie (0) · Und wartest. (2.2) · Eine Woche! (3.2) · Und erst dann erfährst du (4.6) · Auf der Hälfte der Fotos … ist dein Daumen (6.0)
    const bWart = beat("thumb", "Und", 2.2), bWoche = beat("thumb", "Eine", 3.2), bErst = beat("thumb", "Und", 4.6, 1), bDaum = beat("thumb", "Daumen", 8.2);
    const BP: V3 = [2.2, 0, 0.1];
    const pose = playS([["hand_over", 0.2, 1.8, { side: 1 }], ["idle", 1.8, bWart], ["wait_hips", bWart, bErst], ["hand_over", bErst, bErst + 1.2, { side: 1 }], ["stare", bErst + 1.2, bDaum], ["facepalm", bDaum, 20]], lt);
    if (lt > bWoche && lt < bErst) { pose.expression = "annoyed"; pose.fx = { sweat: 0.5 }; }
    out.push(<Ch key="b" t={t} pose={pose} at={BP} />);
    if (lt < 0.9) out.push(<Held key="cam" pose={pose} t={t} at={BP} hand="handR" m={dispoMat(0)} w={0.38} h={0.24} off={[0.04, 0.0]} />);
    if (lt > bErst + 0.5 && lt < bDaum + 0.3) out.push(<Held key="env" pose={pose} t={t} at={BP} hand="handR" m={envelopeMat()} w={0.42} h={0.3} off={[0.0, 0.05]} />);
    // flying calendar pages during the wait
    for (let i = 0; i < 7; i++) { const t0 = bWart + i * 0.33, k = (lt - t0) / 0.9; if (k > 0 && k < 1) {
      out.push(<group key={`pg${i}`} position={[CAL[0] - 0.1 - k * 1.6, CAL[1] + Math.sin(k * 3) * 0.5 - k * 0.6, CAL[2] + k * 1.5]} rotation={[0, -Math.PI / 2 + k * 2, k * 3]}>
        <mesh material={calPageMat(String(3 + i), WDAYS[i])} userData={{ cutout: true }}><planeGeometry args={[0.45, 0.57]} /></mesh></group>); } }
    if (lt > bWoche - 0.1 && lt < bErst) out.push(<FxAt key="woche" at={BP} p={[-0.9, 2.95]} m={burstMat("1 WOCHE!", "#fff", "#c8281e")} w={1.1} h={0.82} r={0.08} />);
    // prints spread on the counter (close-up readable), appear one by one
    if (lt > bErst + 1.0) {
      const PR: ["wurst" | "thumb" | "nose", number][] = [["wurst", 1], ["thumb", 2], ["thumb", 3], ["wurst", 4], ["thumb", 5], ["nose", 6]];
      PR.forEach(([k, v], i) => { const ap = bErst + 1.0 + i * 0.32; if (lt < ap) return; const d = sm((lt - ap) / 0.25);
        out.push(<mesh key={`pr${i}`} position={[PB.ctrX - 0.22 + (i % 2) * 0.05 - 0.3 * (1 - d), 1.285 + i * 0.003, -1.25 + i * 0.36]} rotation={[-Math.PI / 2, 0, Math.PI / 2 + (i % 2 ? 0.12 : -0.1)]} material={printMat(k, v)}><planeGeometry args={[0.46, 0.33]} /></mesh>); });
    }
    // Wurst: waits, falls asleep during the week, wakes, looks at the prints
    const WP: V3 = [0.6, 0, 1.0];
    const wa = lt < bWart ? chain([{ clip: "tail_wag", dur: 9 }])(lt) : lt < bErst ? chain([{ clip: "idle", dur: 0.6 }, { clip: "sleep", dur: 9 }])(lt - bWart) : chain([{ clip: "stretch", dur: 1.9 }, { clip: "head_tilt", dur: 2.3 }, { clip: "head_tilt", dur: 9 }])(lt - bErst);
    out.push(<Dog key="w" t={t} pose={wa} at={WP} />);
    if (lt > bWart + 0.3 && lt < bErst) out.push(<FxAt key="zz" at={WP} p={[0.6, 1.25 + 0.1 * Math.sin(t * 3)]} m={burstMat("Zzz", "#fff", "#2a5aa8")} w={0.5} h={0.38} />);
    // clerk takes the camera, waves goodbye, later hands over the envelope
    const cp = playS([["hand_over", 0.2, 1.6, { side: -1 }], ["nod", 1.6, bWart], ["idle", bWart, bErst], ["hand_over", bErst, bErst + 1.2, { side: -1 }], ["idle", bErst + 1.2, bDaum], ["laugh", bDaum + 0.3, 20]], lt);
    out.push(<Ch key="clerk" t={t} pose={cp} at={P_CLERK} kind="keeper" scale={0.95} />);
    if (lt > 0.7 && lt < 1.8) out.push(<Held key="ccam" pose={cp} t={t} at={P_CLERK} scale={0.95} hand="handL" m={dispoMat(0)} w={0.38} h={0.24} />);
    // a big readable print held up at the end (insert near the counter for the close-up camera)
    if (lt > bDaum - 0.6) out.push(<group key="big" position={[1.4, 1.95, 1.6]}><Facing position={[0, 0, 0]}><Spr m={printSpr("thumb", 7)} p={[-0.32, 0, 0]} w={0.6} h={0.43} r={0.08} /><Spr m={printSpr("thumb", 8)} p={[0.32, 0.02, 0.01]} w={0.6} h={0.43} r={-0.06} /></Facing></group>);
  }
  return <>{out}</>;
};

// ================================================================== export
export const ShopsSets: React.FC<{ t: number }> = ({ t }) => {
  const L = LT(t);
  return (<>
    <Root id="kiosk">
      <SkyDome L={L} r={140} />
      <KioskStatic />
      <ExtLight L={L} target={[0, 1, 0]} size={14} />
      <pointLight args={["#ffe2b8", 4.5, 6, 1.6]} position={[0, 3.1, -1.6]} />
      <CounterEggSpare />
      <KioskSet t={t} />
    </Root>
    <Root id="video">
      <VideoStatic />
      <VideoTV t={t} />
      <IntLight L={L} target={[-0.5, 1, -0.5]} sunFrom={[-9, 6, 3]} sun={2.4} hemi={0.95} front={0.75} tubes={[[-1.6, 3.2, -2.3], [-1.6, 3.2, 1.0], [3.0, 3.2, -0.9]]} tube={3.5} />
      <VideoSet t={t} />
    </Root>
    <Root id="photo">
      <PhotoStatic />
      <IntLight L={L} target={[0, 1, -0.5]} sunFrom={[-9, 6, 2]} sun={2.4} hemi={1.0} front={0.75} tubes={[[-1.2, 3.2, -2.0], [-1.2, 3.2, 1.0], [3.2, 3.2, -0.6]]} tube={3.5} />
      <PhotoSet t={t} />
    </Root>
  </>);
};
const CounterEggSpare: React.FC = () => null;
void [printSpr, coinMat, walletMat, F_HAND, fx, rng, wood, HM, GeoBuilder, w_munch, sm];
