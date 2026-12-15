// 1997 long — agent "town2" ONLY: props, sprites, light/sky and the BUS + STATION builds for src/s97/town2.tsx.
// Library: s90/town_props (booth, fountain, sprites), s90/town_bus (copied + extended: end walls, both sides of the
// street passing, extras on the sidewalk), kit/street (houses, lanterns, bikes). Everything opaque or alpha-cut.
import * as THREE from "three";
import React, { useMemo } from "react";
import { paint, wood } from "../materials";
import { GeoBuilder, V3, board, fitText, rng, cobbles, slabs, MAT } from "../kit/build";
import { House, HouseSpec, buildLantern, buildBike, buildBench, buildTramStop, SunLight } from "../kit/street";
import { KitModel } from "../kit/assets";
import { Merged, spriteMat } from "../s90/town_props";
import { busFabric as busFabricRef } from "../s90/town_bus";
import { SPECS } from "../characters/draw";
import { Character } from "../characters/Character";
import type { Light } from "../shared/tod";

// ------------------------------------------------------------------ JENS: Bruno's best friend (own spec, calm colours, NOT a Bruno copy)
// registered at runtime into the shared spec table under a new key (no shared file is edited)
(SPECS as any).jens = { skin: "#f2cca8", hair: "#c8742a", hairStyle: "spiky", shirt: "#2f9a8c", shirtDark: "#237a6e", pants: "#3a4a7a", hat: "none", glasses: true };

// ------------------------------------------------------------------ helpers
const hex = (c: THREE.Color) => `#${c.getHexString()}`;
const ink = (c: CanvasRenderingContext2D, lw: number) => { c.lineWidth = lw; c.strokeStyle = "#000"; c.lineJoin = "round"; c.lineCap = "round"; };
const outl = (c: CanvasRenderingContext2D, path: () => void, fill: string, lw: number) => { c.beginPath(); path(); c.fillStyle = fill; c.fill(); ink(c, lw); c.stroke(); };

// ------------------------------------------------------------------ SKY (gradient follows tod) + inked cartoon clouds + soft shafts
const skyMat = new THREE.ShaderMaterial({
  uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 hor; varying vec3 vP;
    void main(){ float h = vP.y; vec3 c = h < 0.0 ? hor : (h < 0.24 ? mix(hor, mid, smoothstep(0.0, 0.24, h)) : mix(mid, top, smoothstep(0.24, 0.85, h)));
      gl_FragColor = vec4(c, 1.0); #include <colorspace_fragment> }`,
  side: THREE.BackSide, depthWrite: false, fog: false,
});
let _cloudM: THREE.MeshBasicMaterial[] | null = null;
function cloudMats() {
  if (_cloudM) return _cloudM;
  _cloudM = [0, 1, 2].map((v) => {
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256; const c = cv.getContext("2d")!; const r = rng(11 + v * 7);
    const blobs: [number, number, number][] = [];
    const n = 5 + v; for (let i = 0; i < n; i++) { const x = 90 + (i / (n - 1)) * 330 + (r() - 0.5) * 30; blobs.push([x, 165 - Math.sin((i / (n - 1)) * Math.PI) * (55 + r() * 25), 48 + Math.sin((i / (n - 1)) * Math.PI) * 30 + r() * 12]); }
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
let _shaftM: THREE.MeshBasicMaterial | null = null;
export function shaftMat() {
  if (_shaftM) return _shaftM;
  const cv = document.createElement("canvas"); cv.width = 64; cv.height = 256; const c = cv.getContext("2d")!;
  const g = c.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, "rgba(255,240,200,0)"); g.addColorStop(0.5, "rgba(255,240,200,1)"); g.addColorStop(1, "rgba(255,240,200,0)");
  c.fillStyle = g; c.fillRect(0, 0, 64, 256);
  const v = c.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(0.3, "rgba(0,0,0,1)"); v.addColorStop(1, "rgba(0,0,0,0)");
  c.globalCompositeOperation = "destination-in"; c.fillStyle = v; c.fillRect(0, 0, 64, 256);
  const t = new THREE.CanvasTexture(cv);
  _shaftM = new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.11, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });
  return _shaftM;
}
/** sky dome + clouds coloured by the time of day (L from tod.ts); shafts: [x, z, width] in set coords */
export const TodSky: React.FC<{ L: Light; ph: number; shafts?: [number, number, number][]; center?: V3 }> = ({ L, ph, shafts = [], center = [0, 0, 0] }) => {
  skyMat.uniforms.top.value.copy(L.skyTop); skyMat.uniforms.mid.value.copy(L.skyMid); skyMat.uniforms.hor.value.copy(L.skyHorizon);
  const cl = useMemo(() => { const r = rng(5); return Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2 + r() * 0.3, R = 38 + r() * 34; return { p: [Math.sin(a) * R, 70 + r() * 28, Math.cos(a) * R] as V3, s: 36 + r() * 20, a, v: i % 3 }; }); }, []);
  const M = cloudMats();
  // clouds pick up the warm light toward the evening
  const g = Math.min(1, Math.max(0, (ph - 0.3) / 0.4)); const tint = new THREE.Color(0.92, 0.92, 0.92).lerp(new THREE.Color(1.0, 0.86, 0.72), g);
  for (const m of M) m.color.copy(tint);
  return <group position={center}>
    <mesh material={skyMat} renderOrder={-1}><sphereGeometry args={[260, 32, 20]} /></mesh>
    {cl.map((c, i) => <mesh key={i} position={c.p} rotation={[0.9, c.a + Math.PI, 0, "YXZ"]} material={M[c.v]}><planeGeometry args={[c.s, c.s / 2]} /></mesh>)}
    {shafts.map(([x, z, w], i) => <mesh key={`s${i}`} position={[x - center[0], 7, z - center[2]]} rotation={[0, 0, 0.62]} material={shaftMat()} renderOrder={5}><planeGeometry args={[w, 22]} /></mesh>)}
  </group>;
};
/** sun + hemisphere from the tod light (ART: side sun). k scales the sun (interiors) */
export const TodLights: React.FC<{ L: Light; target: V3; size?: number; k?: number; hemiK?: number }> = ({ L, target, size = 30, k = 1, hemiK = 1 }) => {
  const hemi = useMemo(() => new THREE.HemisphereLight(), []);
  hemi.color.copy(L.hemiSky); hemi.groundColor.copy(L.hemiGround); hemi.intensity = L.hemiInt * hemiK;
  return <>
    <primitive object={hemi} />
    <SunLightC target={target} dir={L.sunDir} size={size} intensity={L.sunInt * k} color={L.sunColor} />
  </>;
};
const SunLightC: React.FC<{ target: V3; size: number; intensity: number; dir: V3; color: THREE.Color }> = ({ target, size, intensity, dir, color }) => {
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight("#ffffff", intensity); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0005; l.shadow.normalBias = 0.03; l.shadow.radius = 3;
    const c = l.shadow.camera as THREE.OrthographicCamera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 1; c.far = 200; c.updateProjectionMatrix(); return l;
  }, [size]);
  light.intensity = intensity; light.color.copy(color);
  return <><primitive object={light} position={[target[0] + dir[0] * 3, target[1] + dir[1] * 3, target[2] + dir[2] * 3]} /><primitive object={light.target} position={target} /></>;
};
void SunLight; void hex;

// ================================================================== SPRITES (alpha-cut, flagged cutout by <Sprite/>)
/** memory thought bubble: kid at the radio, finger on REC. f: 0 hover, 1 REC pressed (notes), 2 the DJ talks over the song */
export const thoughtMat = (f: 0 | 1 | 2) => spriteMat(`t2-thought|${f}`, 640, 520, (c) => {
  // trailing small bubbles (bottom-left, toward the head)
  for (const [x, y, r] of [[70, 488, 14], [112, 448, 22]] as const) outl(c, () => c.arc(x, y, r, 0, 7), "#ffffff", 8);
  const blobs: [number, number, number][] = [[200, 170, 110], [330, 120, 120], [460, 160, 110], [520, 270, 95], [430, 350, 110], [280, 360, 115], [160, 290, 100], [340, 250, 150]];
  c.beginPath(); for (const [x, y, r] of blobs) { c.moveTo(x + r + 8, y); c.arc(x, y, r + 8, 0, 7); } c.fillStyle = "#000"; c.fill();
  c.beginPath(); for (const [x, y, r] of blobs) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } c.fillStyle = "#fff8ea"; c.fill();
  // the radio-cassette recorder
  c.save(); c.translate(330, 265);
  outl(c, () => c.roundRect(-150, -80, 300, 160, 22), "#b8bcc6", 8);
  outl(c, () => c.roundRect(-110, -125, 220, 26, 10), "#8a8e98", 7); // handle
  for (const x of [-95, 95]) { outl(c, () => c.arc(x, 10, 50, 0, 7), "#3a3e48", 7); c.fillStyle = "#24262e"; c.beginPath(); c.arc(x, 10, 20, 0, 7); c.fill(); }
  outl(c, () => c.roundRect(-40, -30, 80, 56, 6), "#2a2c34", 6); c.fillStyle = "#e8e0c8"; c.fillRect(-32, -22, 64, 22);
  // buttons on top: REC (red) + 3 grey
  const pressed = f >= 1;
  for (let i = 0; i < 4; i++) { const x = -54 + i * 36, rec = i === 0; outl(c, () => c.roundRect(x - 14, -80 - (rec && pressed ? 4 : 14), 28, rec && pressed ? 6 : 16, 4), rec ? "#e8302a" : "#6a6e78", 5); }
  if (pressed) { c.fillStyle = "#ff3020"; c.beginPath(); c.arc(0, 50, 10, 0, 7); c.fill(); c.fillStyle = "#c01010"; c.font = "bold 22px 'DejaVu Sans'"; c.textAlign = "left"; c.fillText("REC", 16, 58); }
  // the finger coming in from the top-left
  const fy = pressed ? -88 : -132;
  outl(c, () => { c.moveTo(-210, fy - 70); c.lineTo(-70, fy - 8); c.quadraticCurveTo(-40, fy + 2, -50, fy + 20); c.lineTo(-200, fy - 20); c.closePath(); }, "#f4d0ae", 7);
  outl(c, () => c.roundRect(-232, fy - 82, 50, 72, 16), "#e0302a", 7); // red hoodie cuff
  c.restore();
  if (f === 1) { c.font = "bold 70px 'DejaVu Sans'"; c.textAlign = "center"; for (const [x, y, s] of [[470, 150, "♪"], [520, 230, "♫"], [190, 150, "♪"]] as const) { ink(c, 12); c.strokeText(s, x, y); c.fillStyle = "#3a6ad8"; c.fillText(s, x, y); } }
  if (f === 2) { // DJ talks over the song
    const W = 640; c.save(); c.translate(470, 150); c.rotate(-0.12);
    c.beginPath(); const n = 12; for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 70 : 100; const x = Math.cos(a) * r * 1.5, y = Math.sin(a) * r * 0.85; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath();
    c.fillStyle = "#ffe23a"; c.fill(); ink(c, 9); c.stroke();
    c.textAlign = "center"; c.textBaseline = "middle"; fitText(c, "BLA BLA!", 200, 56, (s) => `900 ${s}px "Arial Black", Arial`); ink(c, 10); c.strokeText("BLA BLA!", 0, -4); c.fillStyle = "#e0302a"; c.fillText("BLA BLA!", 0, -4);
    c.restore(); void W;
    c.font = "bold 30px 'DejaVu Sans'"; c.fillStyle = "#3a2a2a"; c.textAlign = "center"; c.fillText("Moderator", 470, 250);
  }
});
/** the Walkman, big (held in the hand for close-ups). pressed: index of the pressed key (-1 none). Keys: ◀◀ ▶ ▶▶ ■ */
export const walkmanBigMat = (pressed: number, lidOpen = false) => spriteMat(`t2-wm|${pressed}|${lidOpen}`, 520, 400, (c) => {
  outl(c, () => c.roundRect(20, 70, 480, 310, 30), "#3f74c8", 12);
  outl(c, () => c.roundRect(20, 70, 480, 40, [30, 30, 0, 0] as any), "#2f5aa8", 8);
  // keys on the top edge
  const labels = ["◀◀", "▶", "▶▶", "■"];
  for (let i = 0; i < 4; i++) { const x = 70 + i * 100, pr = i === pressed;
    outl(c, () => c.roundRect(x, pr ? 54 : 22, 84, pr ? 24 : 56, 10), pr ? "#d8a020" : "#e8eaee", 8);
    if (!pr) { c.fillStyle = "#2a2a30"; c.font = "bold 30px 'DejaVu Sans'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(labels[i], x + 42, 50); } }
  // cassette window
  outl(c, () => c.roundRect(70, 140, 380, 190, 16), lidOpen ? "#2a2c34" : "#cfd8e4", 9);
  if (!lidOpen) {
    outl(c, () => c.roundRect(100, 165, 320, 140, 10), "#2a2a30", 6);
    c.fillStyle = "#f4ecd8"; c.fillRect(112, 175, 296, 52); c.fillStyle = "#e85a3a"; c.fillRect(112, 175, 296, 14);
    c.fillStyle = "#1a2a7a"; c.font = "italic bold 34px 'DejaVu Sans'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("MIX 97", 260, 210);
    c.fillStyle = "#4a4a52"; c.beginPath(); c.roundRect(170, 238, 180, 56, 10); c.fill();
    c.fillStyle = "#7a4a2a"; c.fillRect(205, 258, 110, 16);
  }
  c.fillStyle = "#e8eef8"; c.font = "bold 22px 'DejaVu Sans'"; c.textAlign = "left"; c.fillText("STEREO  ·  AUTO REVERSE", 70, 362);
});
/** cassette hub reel (rotate it) */
export const reelMat = () => spriteMat("t2-reel", 128, 128, (c) => {
  outl(c, () => c.arc(64, 64, 52, 0, 7), "#f2f2f4", 10);
  c.fillStyle = "#2a2a30"; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; c.save(); c.translate(64, 64); c.rotate(a); c.fillRect(-7, -40, 14, 18); c.restore(); }
  c.fillStyle = "#2a2a30"; c.beginPath(); c.arc(64, 64, 14, 0, 7); c.fill();
});
/** cassette with tape spaghetti (k 0..1 = how much tape still hangs out) */
export const jamCassetteMat = (k: number) => spriteMat(`t2-jam|${k}`, 600, 560, (c) => {
  outl(c, () => c.roundRect(40, 30, 520, 330, 26), "#2c2c34", 12);
  c.fillStyle = "#f4ecd8"; c.fillRect(80, 60, 440, 150); c.fillStyle = "#e85a3a"; c.fillRect(80, 60, 440, 34);
  c.fillStyle = "#1a2a7a"; c.font = "italic bold 72px 'DejaVu Sans'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("MIX 97", 300, 160);
  c.fillStyle = "#4a4a52"; c.beginPath(); c.roundRect(150, 225, 300, 96, 14); c.fill();
  for (const x of [215, 385]) { c.fillStyle = "#f2f2f4"; c.beginPath(); c.arc(x, 273, 36, 0, 7); c.fill(); }
  c.fillStyle = "#6a4426"; c.fillRect(250, 262, 100, 22);
  // tape loops hanging out of the bottom edge
  if (k > 0.02) {
    const loops: [number, number, number, number][] = [[220, 400, 90, 60], [330, 430, 110, 80], [420, 390, 70, 50], [260, 470, 80, 50]];
    for (const pass of [0, 1]) loops.forEach(([x, y, a, b], i) => { if (i / loops.length > k * 1.05) return; c.beginPath(); c.moveTo(x - 40, 355); c.bezierCurveTo(x - a, y + (b * k) - 20, x + a, y + b * k, x + 30, 355);
      if (pass === 0) { ink(c, 18); c.stroke(); } else { c.lineWidth = 8; c.strokeStyle = "#7a4426"; c.stroke(); } });
  }
});
/** yellow pencil (pointing down: graphite tip at the bottom) */
export const pencilMat = () => spriteMat("t2-pencil", 80, 560, (c) => {
  outl(c, () => c.roundRect(18, 20, 44, 40, 10), "#f08aa0", 7);            // eraser
  outl(c, () => c.rect(16, 58, 48, 34), "#b8bcc4", 7);                     // ferrule
  outl(c, () => c.rect(16, 90, 48, 360), "#f4c020", 7);                    // body
  c.fillStyle = "#d8a010"; c.fillRect(36, 94, 8, 352);
  outl(c, () => { c.moveTo(16, 450); c.lineTo(64, 450); c.lineTo(40, 540); c.closePath(); }, "#e8c898", 7);
  outl(c, () => { c.moveTo(31, 506); c.lineTo(49, 506); c.lineTo(40, 540); c.closePath(); }, "#3a3a40", 4);
});
/** circular motion arcs around the pencil crank */
export const spinArcMat = () => spriteMat("t2-spin", 256, 256, (c) => {
  for (const [a0, a1] of [[0.3, 1.5], [2.4, 3.6], [4.5, 5.7]]) { c.beginPath(); c.arc(128, 128, 104, a0, a1); ink(c, 18); c.stroke(); c.strokeStyle = "#ffffff"; c.lineWidth = 8; c.stroke();
    const x = 128 + Math.cos(a1) * 104, y = 128 + Math.sin(a1) * 104; c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(a1 - 0.9) * 26, y - Math.sin(a1 - 0.9) * 26); ink(c, 14); c.stroke(); }
});
/** empty battery icon */
export const batteryMat = (on: boolean) => spriteMat(`t2-batt|${on}`, 256, 140, (c) => {
  outl(c, () => c.roundRect(14, 20, 200, 100, 16), "#f4f4f0", 12); outl(c, () => c.roundRect(214, 48, 26, 44, 6), "#f4f4f0", 10);
  if (on) { c.fillStyle = "#e8302a"; c.fillRect(32, 38, 38, 64); }
});
/** sagging, warbling grey music note */
export const droopNoteMat = (i: number) => spriteMat(`t2-droop|${i}`, 128, 160, (c) => {
  c.font = "bold 130px 'DejaVu Sans'"; c.textAlign = "center"; c.textBaseline = "middle"; ink(c, 14); const s = i % 2 ? "♪" : "♫";
  c.save(); c.translate(64, 84); c.transform(1, 0, i % 2 ? 0.25 : -0.25, 1, 0, 0); c.strokeText(s, 0, 0); c.fillStyle = ["#9aa4b4", "#b4a8c0", "#a8b4a0"][i % 3]; c.fillText(s, 0, 0); c.restore();
});
/** sparkle star */
export const sparkleMat = (i: number) => spriteMat(`t2-spark|${i}`, 128, 128, (c) => {
  c.beginPath(); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 16 : 56; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath();
  c.fillStyle = ["#fff2a8", "#ffffff", "#ffd8f0"][i % 3]; c.fill(); ink(c, 8); c.stroke();
});
/** speech bubble with a small caller icon (Jens). lines: [text, colour][] */
export const speechMat = (key: string, lines: [string, string][], icon = true) => spriteMat(`t2-speech|${key}`, 760, 420, (c, W) => {
  outl(c, () => { c.roundRect(20, 20, W - 40, 310, 60); c.moveTo(560, 320); c.lineTo(640, 400); c.lineTo(470, 322); }, "#ffffff", 12);
  c.fillStyle = "#fff"; c.fillRect(480, 300, 140, 26);
  let x0 = 60;
  if (icon) { // caller icon: Jens's face
    c.save(); c.translate(120, 175);
    outl(c, () => c.arc(0, 0, 70, 0, 7), "#cfe8e4", 8);
    c.beginPath(); for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI, r = i % 2 ? 46 : 66; c.lineTo(Math.cos(a) * r, -10 + Math.sin(a) * r * 0.9); } c.closePath(); c.fillStyle = "#c8742a"; c.fill(); ink(c, 6); c.stroke();
    outl(c, () => c.ellipse(0, 10, 40, 42, 0, 0, 7), "#f2cca8", 6);
    c.fillStyle = "#000"; for (const x of [-15, 15]) { c.beginPath(); c.arc(x, 4, 6, 0, 7); c.fill(); } ink(c, 4); for (const x of [-15, 15]) { c.beginPath(); c.arc(x, 4, 13, 0, 7); c.stroke(); }
    c.beginPath(); c.arc(0, 22, 14, 0.2, Math.PI - 0.2); c.stroke();
    c.restore(); x0 = 210;
    c.fillStyle = "#3a3a44"; c.font = "bold 30px 'DejaVu Sans'"; c.textAlign = "center"; c.fillText("Jens", 120, 290);
  }
  c.textAlign = "left"; c.textBaseline = "middle";
  const n = lines.length, lh = n === 1 ? 0 : 230 / n;
  lines.forEach(([txt, col], i) => { const y = 175 + (i - (n - 1) / 2) * lh; fitText(c, txt, W - x0 - 60, n === 1 ? 92 : 74, (s) => `900 ${s}px "Arial Black", Arial, sans-serif`); c.fillStyle = col; c.fillText(txt, x0, y); });
});
/** the phantom smartphone in the empty hand (dashed ghost outline): s 0 = "Standort teilen?", 1 = crossed out */
export const ghostPhoneMat = (s: 0 | 1) => spriteMat(`t2-ghost|${s}`, 360, 600, (c, W, H) => {
  c.fillStyle = "#e4f2fb"; c.beginPath(); c.roundRect(30, 20, W - 60, H - 40, 46); c.fill();
  c.setLineDash([26, 18]); ink(c, 12); c.strokeStyle = "#2a5a9a"; c.beginPath(); c.roundRect(30, 20, W - 60, H - 40, 46); c.stroke(); c.setLineDash([]);
  // map with streets + pin
  c.fillStyle = "#d4ead0"; c.fillRect(56, 80, W - 112, 300); c.strokeStyle = "#ffffff"; c.lineWidth = 16; for (const y of [150, 270]) { c.beginPath(); c.moveTo(56, y); c.lineTo(W - 56, y + 20); c.stroke(); } c.beginPath(); c.moveTo(150, 80); c.lineTo(190, 380); c.stroke();
  c.save(); c.translate(W / 2, 220); outl(c, () => { c.arc(0, -30, 40, Math.PI * 0.8, Math.PI * 2.2); c.lineTo(0, 40); c.closePath(); }, "#e8302a", 7); c.fillStyle = "#fff"; c.beginPath(); c.arc(0, -30, 15, 0, 7); c.fill(); c.restore();
  outl(c, () => c.roundRect(56, 410, W - 112, 120, 24), "#2a7ae0", 7);
  c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; fitText(c, "Standort", W - 150, 46, (q) => `bold ${q}px "DejaVu Sans"`); c.fillText("Standort", W / 2, 448); c.fillText("teilen?", W / 2, 494);
  if (s === 1) { c.lineCap = "round"; for (const [a, b, d, e] of [[60, 60, W - 60, H - 60], [W - 60, 60, 60, H - 60]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); ink(c, 56); c.stroke(); c.strokeStyle = "#e8302a"; c.lineWidth = 34; c.stroke(); } }
});
/** grey poof cloud (the ghost phone vanishes) */
export const poofMat = () => spriteMat("t2-poof", 256, 256, (c) => {
  const bl: [number, number, number][] = [[128, 140, 70], [80, 120, 50], [176, 118, 52], [100, 176, 46], [160, 180, 48], [128, 90, 46]];
  c.beginPath(); for (const [x, y, r] of bl) { c.moveTo(x + r + 8, y); c.arc(x, y, r + 8, 0, 7); } c.fillStyle = "#000"; c.fill();
  c.beginPath(); for (const [x, y, r] of bl) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } c.fillStyle = "#eef0f4"; c.fill();
});
/** horizontal speed lines (running) */
export const speedMat = () => spriteMat("t2-speed", 512, 256, (c) => {
  const r = rng(3); for (let i = 0; i < 9; i++) { const y = 20 + i * 26 + r() * 8, x0 = r() * 140, x1 = 300 + r() * 200; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); ink(c, 12); c.stroke(); c.strokeStyle = "#ffffff"; c.lineWidth = 5; c.stroke(); }
});
/** dust cloud for skids */
export const dustMat = () => spriteMat("t2-dust", 256, 160, (c) => {
  const bl: [number, number, number][] = [[60, 110, 40], [120, 96, 52], [186, 108, 44], [226, 124, 26], [24, 128, 22]];
  c.beginPath(); for (const [x, y, r] of bl) { c.moveTo(x + r + 6, y); c.arc(x, y, r + 6, 0, 7); } c.fillStyle = "#000"; c.fill();
  c.beginPath(); for (const [x, y, r] of bl) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } c.fillStyle = "#e8dcc4"; c.fill();
});
/** hand-held cassette (q2: holds his mixtape up) */
export const cassetteMat = () => spriteMat("t2-cas", 512, 330, (c, W, H) => {
  ink(c, 18); c.fillStyle = "#2a2a30"; c.beginPath(); c.roundRect(12, 12, W - 24, H - 24, 22); c.fill(); c.stroke();
  c.fillStyle = "#f2ead8"; c.fillRect(46, 40, W - 92, 170); c.fillStyle = "#e85a3a"; c.fillRect(46, 40, W - 92, 40);
  c.fillStyle = "#1a2a7a"; c.font = "italic bold 60px 'DejaVu Sans'"; c.textAlign = "center"; c.fillText("MIX 97", W / 2, 168);
  c.fillStyle = "#555"; c.beginPath(); c.roundRect(150, 228, 212, 66, 12); c.fill(); c.fillStyle = "#eee"; c.beginPath(); c.arc(205, 261, 20, 0, 7); c.arc(307, 261, 20, 0, 7); c.fill();
  c.fillStyle = "#7a4a2a"; c.fillRect(225, 252, 62, 18);
});
/** wiggly "huff" lines for panting */
export const huffMat = () => spriteMat("t2-huff", 192, 128, (c) => {
  for (const y of [30, 64, 98]) { c.beginPath(); c.moveTo(14, y); c.bezierCurveTo(60, y - 22, 100, y + 22, 176, y - 6); ink(c, 14); c.stroke(); c.strokeStyle = "#ffffff"; c.lineWidth = 6; c.stroke(); }
});

// ================================================================== BUS (copied from s90/town_bus + end walls, both street sides, extras)
export const BUS = { L: 16, hw: 2.1, H: 3.4, win0: 1.2, win1: 2.72, seatH: 0.66 };
const adCard = (i: number) => board(`t2-busad|${i}`, 512, 160, (c, W) => {
  const A: [string, string, string, string][] = [["#f0d050", "#2a2a30", "Fahrschule Krause", "Führerschein? Jetzt!"], ["#2a4a8a", "#f4efe2", "Disco Sternchen", "Freitag: 90er-Nacht"], ["#c84a3a", "#f4efe2", "Monatskarte", "ab 49,– DM"], ["#3a7a5a", "#f4efe2", "Videothek", "3 Filme – 10 DM"], ["#7a3a8a", "#f4efe2", "Radio Welle 97", "Die Hits von heute!"], ["#e8e0c8", "#2a2a30", "Bitte nicht", "mit dem Fahrer sprechen"]];
  const [bg, fg, a, b] = A[i % A.length]; c.fillStyle = bg; c.fillRect(0, 0, W, 160); c.fillStyle = fg; c.textAlign = "center";
  c.font = `900 54px "Arial Black", Arial`; c.fillText(a, W / 2, 70, W - 30); c.font = `bold 38px Arial`; c.fillText(b, W / 2, 126, W - 30);
});
const haeltSign = (on: boolean) => board(`t2-wagenhaelt|${on}`, 512, 128, (c, W, H) => {
  c.fillStyle = "#141418"; c.fillRect(0, 0, W, H); c.fillStyle = on ? "#ff3a2a" : "#3a1a18"; c.textAlign = "center"; c.textBaseline = "middle";
  c.font = `bold 78px "DejaVu Sans", Arial`; c.fillText("Wagen hält", W / 2, H / 2 + 4);
}, on ? 1.4 : 0);
const lineSign = () => board("t2-linie", 512, 128, (c, W, H) => {
  c.fillStyle = "#141418"; c.fillRect(0, 0, W, H); c.fillStyle = "#ffb020"; c.textBaseline = "middle"; c.font = `bold 64px "DejaVu Sans Mono", monospace`;
  c.textAlign = "left"; c.fillText("7", 24, H / 2 + 4); c.textAlign = "center"; c.fillText("Bahnhof", W / 2 + 40, H / 2 + 4);
}, 1.2);
const stopTag = () => board("t2-stop-tag", 128, 128, (c, W) => { c.fillStyle = "#2a5aa0"; c.fillRect(0, 0, W, W); c.fillStyle = "#d83a2a"; c.beginPath(); c.arc(W / 2, W / 2, 44, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = "bold 30px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("STOP", W / 2, W / 2 + 2); });
const entwerter = () => board("t2-entwerter", 256, 256, (c, W) => { c.fillStyle = "#e86a1a"; c.fillRect(0, 0, W, W); c.fillStyle = "#2a2a30"; c.fillRect(40, 60, W - 80, 26); c.fillStyle = "#fff"; c.font = "bold 40px 'DejaVu Sans'"; c.textAlign = "center"; c.fillText("Entwerter", W / 2, 150); c.font = "28px 'DejaVu Sans'"; c.fillText("Fahrschein hier", W / 2, 200); });
const noticeBoard = () => board("t2-notice", 512, 384, (c, W, H) => { c.fillStyle = "#f4f0e4"; c.fillRect(0, 0, W, H); c.fillStyle = "#2a4a8a"; c.fillRect(0, 0, W, 80); c.fillStyle = "#fff"; c.font = "bold 46px 'DejaVu Sans'"; c.textAlign = "center"; c.fillText("Liniennetz", W / 2, 56);
  c.lineWidth = 12; const cols = ["#e8302a", "#2a8a4a", "#f0a020", "#2a6ad8"]; cols.forEach((col, i) => { c.strokeStyle = col; c.beginPath(); c.moveTo(40, 130 + i * 60); c.bezierCurveTo(180, 100 + i * 70, 300, 260 - i * 30, W - 40, 150 + i * 50); c.stroke(); });
  c.fillStyle = "#fff"; c.strokeStyle = "#000"; c.lineWidth = 5; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(70 + i * 55, 140 + ((i * 37) % 160), 11, 0, 7); c.fill(); c.stroke(); } void H; });

function buildShell(b: GeoBuilder) {
  const { L, hw, H, win0, win1 } = BUS;
  const cream = paint("#ddd4c0", { rough: 0.8 }), floor = paint("#5c6470", { pattern: "stone" }), rubber = paint("#26262c", { rough: 0.7 }), yel = paint("#f0b400", { rough: 0.45, raw: true });
  b.box(floor, [0, -0.05, 0], [L, 0.1, hw * 2 + 0.2]);
  b.box(cream, [0, H + 0.05, 0], [L, 0.1, hw * 2 + 0.2]);
  for (const sd of [-1, 1]) {
    const z = sd * (hw + 0.05);
    b.box(cream, [0, win0 / 2, z], [L, win0, 0.1]);
    b.box(cream, [0, (win1 + H) / 2, z], [L, H - win1, 0.1]);
    b.box(rubber, [0, win0 + 0.03, z - sd * 0.06], [L, 0.08, 0.06]); b.box(rubber, [0, win1 - 0.03, z - sd * 0.06], [L, 0.08, 0.06]);
    for (let x = -L / 2; x <= L / 2 + 0.01; x += 2.7) { b.box(cream, [x, (win0 + win1) / 2, z], [0.32, win1 - win0, 0.12]); b.box(rubber, [x, (win0 + win1) / 2, z - sd * 0.07], [0.4, win1 - win0, 0.03]); }
    for (let x = -L / 2 + 1.35; x < L / 2; x += 2.7) { b.box(rubber, [x + 0.3, win1 - 0.42, z - sd * 0.1], [1.2, 0.05, 0.03]); b.box(rubber, [x + 0.92, win1 - 0.21, z - sd * 0.1], [0.04, 0.42, 0.03]); b.box(rubber, [x - 0.3, win1 - 0.21, z - sd * 0.1], [0.04, 0.42, 0.03]); }
    b.box(paint("#7a7e86", { metal: 0.3 }), [0, 0.22, z - sd * 0.15], [L, 0.44, 0.22]);
  }
  // END WALLS: rear (with the back window + emergency hammer) and the driver's partition at the front
  b.box(cream, [L / 2 + 0.05, win0 / 2, 0], [0.1, win0, hw * 2 + 0.2]); b.box(cream, [L / 2 + 0.05, (win1 + H) / 2, 0], [0.1, H - win1, hw * 2 + 0.2]);
  for (const z of [-hw + 0.4, hw - 0.4, 0]) b.box(cream, [L / 2 + 0.05, (win0 + win1) / 2, z], [0.12, win1 - win0, z === 0 ? 0.3 : 0.8]);
  b.box(paint("#d83a2a"), [L / 2 - 0.02, 1.9, -hw + 0.55], [0.06, 0.24, 0.1]);
  b.box(cream, [-L / 2 - 0.05, H / 2, 0], [0.1, H, hw * 2 + 0.2]);
  b.box(paint("#8a8e96", { metal: 0.3, rough: 0.5 }), [-L / 2 + 0.5, 1.0, -0.9], [0.08, 2.0, 2.2]); // driver's partition
  for (const sd of [-1, 1]) { b.box(paint("#f6f2e6", { emissive: "#fff6e0", emissiveIntensity: 0.6 }), [0, H - 0.02, sd * 1.05], [L - 1, 0.04, 0.32]); b.cyl(yel, [0, H - 0.42, sd * 0.95], 0.045, L - 0.6, 0.045, 8, [0, 0, Math.PI / 2]); }
  for (const [x, z] of [[2.3, -0.95], [-1.9, 0.95], [2.3, 0.95], [5.4, 0.95], [-6.4, 0.95], [-4.2, -0.95]] as const) {
    b.cyl(yel, [x, H / 2, z], 0.05, H, 0.05, 10);
    b.box(paint("#2a5aa0"), [x, 1.62, z], [0.14, 0.2, 0.14]); b.cyl(paint("#d83a2a", { rough: 0.4 }), [x, 1.62, z + (z < 0 ? 0.08 : -0.08)], 0.06, 0.04, 0.06, 12, [Math.PI / 2, 0, 0]);
  }
  // hanging grab straps along the rails
  for (let x = -6.5; x <= 6.6; x += 0.9) for (const sd of [-1, 1]) { b.box(paint("#3a3a42"), [x, H - 0.62, sd * 0.95], [0.05, 0.36, 0.05]); b.geo(paint("#e8e2d2"), new THREE.TorusGeometry(0.08, 0.025, 6, 14), [x, H - 0.86, sd * 0.95], [0, Math.PI / 2, 0]); }
}
function buildSeat(b: GeoBuilder, x: number, z: number, w = 1.6) {
  const shell = paint("#6a6e78", { rough: 0.6 }), fab = busFabricRef(), yel = paint("#f0b400", { rough: 0.45, raw: true });
  b.push([x, 0, z]);
  b.box(shell, [0, 0.32, 0], [0.7, 0.64, w * 0.9]);
  b.box(fab, [0.02, BUS.seatH, 0], [0.72, 0.14, w]);
  b.box(fab, [0.36, 1.25, 0], [0.16, 1.15, w], [0, 0, -0.08]);
  b.box(shell, [0.46, 1.25, 0], [0.06, 1.2, w], [0, 0, -0.08]);
  b.cyl(yel, [0.42, 1.92, 0], 0.04, w * 0.8, 0.04, 8, [Math.PI / 2, 0, 0]);
  b.pop();
}
function buildSideBench(b: GeoBuilder, x0: number, x1: number) {
  const fab = busFabricRef(), shell = paint("#6a6e78", { rough: 0.6 }), z = -BUS.hw + 0.5;
  b.box(shell, [(x0 + x1) / 2, 0.32, z], [x1 - x0, 0.64, 0.66]);
  b.box(fab, [(x0 + x1) / 2, BUS.seatH, z + 0.02], [x1 - x0, 0.14, 0.74]);
  b.box(fab, [(x0 + x1) / 2, 1.0, -BUS.hw + 0.2], [x1 - x0, 0.62, 0.16], [-0.1, 0, 0]);
}
export const BusInterior: React.FC<{ stopOn?: boolean }> = ({ stopOn = false }) => <group>
  <Merged deps={[]} build={(b) => { buildShell(b); buildSideBench(b, -1.6, 2.0);
    for (const x of [3.4, 5.4, -3.6, -5.6]) buildSeat(b, x, -BUS.hw + 1.0);
    for (const x of [-3.6, -5.6, 3.4, 5.4]) buildSeat(b, x, BUS.hw - 1.0); }} />
  {[-4.05, -1.35, 1.35, 4.05].map((x, i) => <mesh key={i} position={[x, 3.05, -BUS.hw + 0.02]} material={adCard(i)}><planeGeometry args={[1.9, 0.6]} /></mesh>)}
  {[-4.05, -1.35, 1.35, 4.05].map((x, i) => <mesh key={`b${i}`} position={[x, 3.05, BUS.hw - 0.02]} rotation={[0, Math.PI, 0]} material={adCard(i + 2)}><planeGeometry args={[1.9, 0.6]} /></mesh>)}
  <mesh position={[-7.85, 3.0, 0]} rotation={[0, Math.PI / 2, 0]} material={haeltSign(stopOn)}><boxGeometry args={[1.8, 0.45, 0.12]} /></mesh>
  <mesh position={[-7.85, 2.45, 0]} rotation={[0, Math.PI / 2, 0]} material={lineSign()}><boxGeometry args={[1.8, 0.45, 0.12]} /></mesh>
  <mesh position={[7.93, 2.0, 1.2]} rotation={[0, -Math.PI / 2, 0]} material={noticeBoard()}><planeGeometry args={[1.0, 0.75]} /></mesh>
  <mesh position={[-4.2, 1.25, -0.82]} material={entwerter()} castShadow><boxGeometry args={[0.32, 0.32, 0.2]} /></mesh>
  {[[2.3, -0.95], [-1.9, 0.95]].map(([x, z], i) => <mesh key={i} position={[x, 1.86, z + 0.06]} material={stopTag()}><planeGeometry args={[0.16, 0.16]} /></mesh>)}
</group>;

const ROW_A: HouseSpec[] = [
  { w: 10, floors: 2, style: "plain", wall: "#f2907e", roof: "#9a4a34", shutters: "#4f6a5a", seed: 41, shop: "metzgerei" },
  { w: 9, floors: 3, style: "fachwerk", wall: "#f8ecc8", timber: "#4e3428", roof: "#8a4030", seed: 42 },
  { w: 10, floors: 2, style: "plain", wall: "#7ab4e8", roof: "#4a4a58", gable: true, seed: 43, shop: "buecher" },
  { w: 9.5, floors: 2, style: "fachwerk", wall: "#f6e0a8", timber: "#7a3a2c", roof: "#9a4a34", seed: 44, shop: "baeckerei" },
  { w: 10, floors: 3, style: "plain", wall: "#f6b060", roof: "#a05a3a", shutters: "#5a6a8a", seed: 45 },
  { w: 9, floors: 2, style: "fachwerk", wall: "#f8ecc8", timber: "#4e3428", roof: "#8a4030", seed: 46, shop: "blumen" },
  { w: 10.5, floors: 2, style: "plain", wall: "#8ed08a", roof: "#7a4a3a", seed: 47, shop: "cafe" },
  { w: 9, floors: 3, style: "fachwerk", wall: "#f4c890", timber: "#4e3428", roof: "#9a4a34", seed: 48 },
];
const ROW_B: HouseSpec[] = ROW_A.map((h, i) => ({ ...ROW_A[(i + 3) % 8], seed: 90 + i, shop: i % 3 === 0 ? "none" : ROW_A[(i + 5) % 8].shop }));
const SIDEWALK_EXTRAS: { k: any; x: number; e: any; s?: number }[] = [
  { k: "mum", x: 6, e: "smile" }, { k: "newsboy", x: 21, e: "talk" }, { k: "kid", x: 33, e: "grin", s: 0.8 }, { k: "officer", x: 48, e: "neutral" }, { k: "keeper", x: 61, e: "smile" }, { k: "drafter", x: 72, e: "curious" },
];
/** the town passing by outside (moves +x at v u/s) on BOTH sides. lt = seconds */
export const PassingTown: React.FC<{ lt: number; v?: number; extras?: boolean }> = ({ lt, v = 5.5, extras = true }) => {
  const off = (lt * v) % 79;
  const xs = useMemo(() => { let x = 0; return ROW_A.map((h) => { const c = x + h.w / 2; x += h.w; return c; }); }, []);
  return <group position={[0, -1.0, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} material={paint("#6a6a70", { pattern: "stone" })}><planeGeometry args={[400, 60]} /></mesh>
    {[-1, 1].map((sd) => <mesh key={sd} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, sd * 8.2]} material={paint("#b0a898", { pattern: "stone" })}><planeGeometry args={[400, 4]} /></mesh>)}
    {[-1, 0].map((k) => <group key={k} position={[off + k * 79 - 30, 0, 0]}>
      {ROW_A.map((h, i) => <House key={i} spec={h} p={[xs[i] - 10, 0, -10.5]} />)}
      {ROW_B.map((h, i) => <House key={`b${i}`} spec={h} p={[xs[i] - 6, 0, 10.5]} rot={Math.PI} />)}
      <Merged deps={[]} build={(b) => { for (let x = -6; x < 70; x += 13) { buildLantern(b, x, -6.6, 4.6); buildLantern(b, x + 6, 6.6, 4.6); } buildBike(b, 14, -7.4, 0.1, "#d03030"); buildBike(b, 40, -7.2, -0.1, "#3a6ad0"); buildBench(b, 26, -8.6, 0); }} />
      {[4, 30, 56].map((x) => <KitModel key={x} name="kenney-nature/tree_oak" p={[x, 0, -7.4]} s={6} sat={1.2} tint="#f4f0d8" />)}
      {[16, 44, 68].map((x) => <KitModel key={`t${x}`} name="kenney-nature/tree_default" p={[x, 0, 7.4]} s={6} sat={1.2} tint="#f4f0d8" />)}
      {extras && SIDEWALK_EXTRAS.map((x, i) => <Character key={i} kind={x.k} position={[x.x - 10, 0, -8.0]} scale={(x.s ?? 1) * 0.95} expression={x.e} armL={0.12} armR={i % 2 ? 0.5 : 0.12} bounce={(lt * 0.9 + i * 0.37) % 1} headTilt={0.05 * Math.sin(lt + i)} flip={i % 2 === 0} />)}
    </group>)}
  </group>;
};

// ================================================================== STATION SQUARE (Bahnhofsplatz) — building, second fountain, street to the old town
const bahnhofSign = () => board("t2-bahnhof", 1024, 200, (c, W, H) => {
  c.fillStyle = "#1f4a8a"; c.fillRect(0, 0, W, H); c.strokeStyle = "#f4f4f0"; c.lineWidth = 10; c.strokeRect(14, 14, W - 28, H - 28);
  c.fillStyle = "#f4f4f0"; c.textAlign = "center"; c.textBaseline = "middle"; fitText(c, "Bahnhof", W - 120, 140, (s) => `bold ${s}px "DejaVu Sans", sans-serif`); c.fillText("Bahnhof", W / 2, H / 2 + 6);
});
const stationClockFace = (hh: number, mm: number) => board(`t2-sclock|${hh}|${mm}`, 256, 256, (c, W) => {
  c.fillStyle = "#2a2a30"; c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, 7); c.fill(); c.fillStyle = "#f6f2e6"; c.beginPath(); c.arc(W / 2, W / 2, W / 2 - 12, 0, 7); c.fill();
  c.fillStyle = "#1a1a1e"; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.save(); c.translate(W / 2, W / 2); c.rotate(a); c.fillRect(-5, -104, 10, 26); c.restore(); }
  const hand = (a: number, len: number, wdt: number) => { c.save(); c.translate(W / 2, W / 2); c.rotate(a); c.fillStyle = "#1a1a1e"; c.fillRect(-wdt / 2, -len, wdt, len + 18); c.restore(); };
  hand(((hh % 12) + mm / 60) / 12 * Math.PI * 2, 62, 15); hand((mm / 60) * Math.PI * 2, 94, 10);
});
const plaque2 = () => board("t2-plaque2", 512, 160, (c, W, H) => {
  c.fillStyle = "#3a4a3a"; c.fillRect(0, 0, W, H); c.fillStyle = "#c8b070"; c.fillRect(8, 8, W - 16, H - 16);
  c.fillStyle = "#2a2a1a"; c.textAlign = "center"; c.textBaseline = "middle"; fitText(c, "Bahnhofsbrunnen", W - 40, 60, (s) => `bold ${s}px "DejaVu Serif", serif`); c.fillText("Bahnhofsbrunnen", W / 2, 62); c.font = `38px "DejaVu Serif", serif`; c.fillText("1912", W / 2, 120);
});
const taxiSign = () => board("t2-taxi", 256, 96, (c, W, H) => { c.fillStyle = "#f8e060"; c.fillRect(0, 0, W, H); c.fillStyle = "#1a1a1e"; c.font = "bold 64px 'DejaVu Sans'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TAXI", W / 2, H / 2 + 4); });

/** the station building (faces +z), centred at x=0, front at z = 0 (local) */
export const StationBuilding: React.FC<{ hh: number; mm: number }> = ({ hh, mm }) => <group>
  <Merged deps={[]} build={(b) => {
    const brick = paint("#c8684a", { pattern: "stone", detail: 0.05 }), sand = paint("#e8d2a4", { pattern: "stone", detail: 0.05 }), slate = paint("#4a5262", { rough: 0.7 }), glass = MAT.glass(), dark = paint("#3a3a44");
    // central hall
    b.box(sand, [0, 6, -6], [16, 12, 12]);
    b.geo(slate, new THREE.CylinderGeometry(0.01, 9.2, 4.2, 4, 1), [0, 14.1, -6], [0, Math.PI / 4, 0], [1.25, 1, 0.92]);
    // three tall arched windows + portal
    for (const x of [-4.6, 0, 4.6]) { b.box(glass, [x, 5.0, 0.05], [3.2, 6.4, 0.1]); b.geo(glass, new THREE.CylinderGeometry(1.6, 1.6, 0.1, 18, 1, false, 0, Math.PI), [x, 8.2, 0.05], [Math.PI / 2, 0, Math.PI / 2]);
      b.box(sand, [x, 5.0, 0.12], [0.16, 6.4, 0.08]); for (const y of [3.0, 5.2, 7.2]) b.box(sand, [x, y, 0.12], [3.2, 0.12, 0.08]); }
    for (const x of [-2.3, 2.3, -6.9, 6.9]) b.box(brick, [x, 6, 0.3], [0.9, 12, 0.6]);
    b.box(brick, [0, 11.4, 0.3], [16.4, 1.2, 0.6]); b.box(brick, [0, 0.4, 0.3], [16.4, 0.8, 0.6]);
    // wings
    for (const sd of [-1, 1]) { const cx = sd * 17;
      b.box(brick, [cx, 4.6, -5], [18, 9.2, 10]); b.box(slate, [cx, 10.0, -5], [18.6, 1.6, 10.6]);
      for (let i = 0; i < 5; i++) for (const y of [2.6, 6.6]) { const x = cx - 7.2 + i * 3.6; b.box(glass, [x, y, 0.05], [1.5, 2.2, 0.1]); b.box(sand, [x, y - 1.2, 0.15], [1.9, 0.2, 0.3]); b.box(sand, [x, y + 1.2, 0.12], [1.9, 0.24, 0.2]); } }
    // clock tower (left of the hall)
    b.box(brick, [-9.5, 10, -2], [4.4, 20, 4.4]); b.box(sand, [-9.5, 20.4, -2], [5.0, 0.8, 5.0]);
    b.geo(slate, new THREE.ConeGeometry(3.4, 5, 4), [-9.5, 23.3, -2], [0, Math.PI / 4, 0]);
    // entrance canopy
    b.box(dark, [0, 4.0, 2.0], [10, 0.3, 4.0]); for (const x of [-4.6, 4.6]) b.cyl(dark, [x, 2.0, 3.7], 0.12, 4.0, 0.12, 8);
    b.box(paint("#5a3a2a", { pattern: "wood" }), [0, 1.6, 0.1], [2.6, 3.2, 0.12]);
  }} />
  <mesh position={[0, 10.0, 0.62]} material={bahnhofSign()}><boxGeometry args={[9.0, 1.75, 0.1]} /></mesh>
  <mesh position={[-9.5, 16.6, 0.25]} rotation={[Math.PI / 2, 0, 0]} material={stationClockFace(hh, mm)}><cylinderGeometry args={[1.5, 1.5, 0.16, 32]} /></mesh>
</group>;

/** Bahnhofsbrunnen: ROUND basin (the Marktbrunnen is octagonal), column with a bronze fish spitting water */
export const Fountain2: React.FC<{ t: number }> = ({ t }) => {
  const R = 2.5, rim = 0.78, water = 0.56;
  const jets = [0, 1, 2, 3, 4, 5].map((i) => (i / 6) * Math.PI * 2);
  const jetGeo = useMemo(() => jets.map((a) => { const d = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const s = new THREE.Vector3(0, 1.3, 0).addScaledVector(d, 0.5), e = new THREE.Vector3(0, water, 0).addScaledVector(d, 1.5), m = new THREE.Vector3(0, 1.75, 0).addScaledVector(d, 1.1);
    return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(s, m, e), 18, 0.04, 6, false); }), []);
  const jetM = useMemo(() => paint("#bfe6f6", { rough: 0.2, emissive: "#6fb8dc", emissiveIntensity: 0.25 }), []);
  const ringM = useMemo(() => paint("#a8d8ee", { rough: 0.3 }), []);
  const fishJet = useMemo(() => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.35, 3.05, 0), new THREE.Vector3(1.3, 3.5, 0), new THREE.Vector3(1.9, water, 0)), 20, 0.055, 6, false), []);
  return <group>
    <Merged deps={[]} build={(b) => {
      const st = paint("#c4b49a", { pattern: "stone", detail: 0.05, bump: 0.004, rough: 0.7 }), st2 = paint("#a89880", { pattern: "stone", detail: 0.05, rough: 0.7 }), bronze = paint("#5a8a6a", { metal: 0.5, rough: 0.4 });
      const ring = (r0: number, r1: number, h: number, y: number, m: THREE.Material) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, 0, Math.PI * 2, false); const hp = new THREE.Path(); hp.absarc(0, 0, r0, 0, Math.PI * 2, true); s.holes.push(hp);
        const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 40 }); g.rotateX(-Math.PI / 2); b.geo(m, g, [0, y, 0]); };
      ring(R - 0.38, R, rim - 0.1, 0, st); ring(R - 0.46, R + 0.1, 0.12, rim - 0.12, st2); ring(R - 0.05, R + 0.22, 0.12, 0, st2);
      b.cyl(st, [0, 0.05, 0], R - 0.38, 0.1, R - 0.38, 36);
      b.cyl(st2, [0, 0.75, 0], 0.55, 0.5, 0.7, 16); b.cyl(st, [0, 1.6, 0], 0.32, 1.4, 0.4, 16);
      for (const a of jets) { b.push([0, 1.3, 0], [0, -a, 0]); b.cyl(bronze, [0.48, 0, 0], 0.06, 0.2, 0.06, 8, [0, 0, Math.PI / 2]); b.pop(); }
      b.cyl(st2, [0, 2.4, 0], 0.62, 0.22, 0.5, 16);
      // bronze fish standing on its tail, mouth up/out
      b.geo(bronze, new THREE.SphereGeometry(0.42, 16, 12), [0, 2.95, 0], [0, 0, -0.5], [1.4, 0.7, 0.6]);
      b.geo(bronze, new THREE.ConeGeometry(0.32, 0.5, 8), [-0.62, 2.62, 0], [0, 0, 2.3], [1, 1, 0.3]);
      b.geo(bronze, new THREE.ConeGeometry(0.16, 0.4, 6), [0.0, 3.38, 0], [0, 0, 0.3], [1, 1, 0.3]);
      b.geo(paint("#f4f0e0"), new THREE.SphereGeometry(0.07, 8, 6), [0.28, 3.1, 0.22]); b.geo(paint("#f4f0e0"), new THREE.SphereGeometry(0.07, 8, 6), [0.28, 3.1, -0.22]);
    }} />
    <mesh position={[0, water, 0]} rotation={[-Math.PI / 2, 0, 0]} material={paint("#3f86ae", { rough: 0.25, sheen: 0.4, pattern: "glass" })} receiveShadow><circleGeometry args={[R - 0.38, 40]} /></mesh>
    {jetGeo.map((g, i) => <mesh key={i} geometry={g} material={jetM} />)}
    <mesh geometry={fishJet} material={jetM} />
    {jets.map((a, i) => [0, 0.5].map((ph) => { const u = ((t * 0.9 + ph + i * 0.13) % 1); const r = 0.1 + u * 0.5;
      return <mesh key={`${i}-${ph}`} position={[Math.cos(a) * 1.5, water + 0.008, Math.sin(a) * 1.5]} rotation={[-Math.PI / 2, 0, 0]} material={ringM} scale={[r, r, 1]}><ringGeometry args={[0.86, 1, 20]} /></mesh>; }))}
    <mesh position={[0, rim * 0.5, R + 0.012]} material={plaque2()}><planeGeometry args={[1.0, 0.31]} /></mesh>
  </group>;
};

const SQ_HOUSES_L: HouseSpec[] = [
  { w: 10, floors: 3, style: "plain", wall: "#f6b060", roof: "#9a4a34", shutters: "#5a6a8a", shop: "cafe", seed: 131 },
  { w: 9, floors: 2, style: "fachwerk", wall: "#f8ecc8", timber: "#4e3428", roof: "#8a4030", seed: 132 },
  { w: 10, floors: 3, style: "plain", wall: "#b89ae8", roof: "#4a4a58", gable: true, seed: 133, shop: "buecher" },
];
const SQ_HOUSES_R: HouseSpec[] = [
  { w: 10, floors: 2, style: "plain", wall: "#8ed08a", roof: "#7a4a3a", seed: 141, shop: "baeckerei" },
  { w: 9.5, floors: 3, style: "fachwerk", wall: "#f6e0a8", timber: "#6a3428", roof: "#a05a3a", seed: 142 },
  { w: 10, floors: 2, style: "plain", wall: "#f2907e", roof: "#9a4a34", shutters: "#4f6a5a", seed: 143, shop: "blumen" },
];
const ST_L: HouseSpec[] = [
  { w: 9, floors: 3, style: "fachwerk", wall: "#f8ecc8", timber: "#4e3428", roof: "#8a4030", seed: 151, shop: "metzgerei" },
  { w: 10, floors: 2, style: "plain", wall: "#7ab4e8", roof: "#4a4a58", gable: true, seed: 152 },
  { w: 9.5, floors: 2, style: "fachwerk", wall: "#f4c890", timber: "#7a3a2c", roof: "#9a4a34", seed: 153, shop: "cafe" },
  { w: 10, floors: 3, style: "plain", wall: "#f6b060", roof: "#a05a3a", shutters: "#5a6a8a", seed: 154 },
];
const ST_R: HouseSpec[] = [
  { w: 10, floors: 2, style: "plain", wall: "#f2907e", roof: "#9a4a34", shutters: "#4f6a5a", seed: 161, shop: "blumen" },
  { w: 9, floors: 3, style: "fachwerk", wall: "#f6e0a8", timber: "#4e3428", roof: "#8a4030", seed: 162 },
  { w: 10, floors: 2, style: "plain", wall: "#8ed08a", roof: "#7a4a3a", seed: 163, shop: "baeckerei" },
  { w: 9.5, floors: 3, style: "fachwerk", wall: "#f8ecc8", timber: "#6a3428", roof: "#a05a3a", seed: 164 },
];
/** Station set layout (set-local):
 *  - Bahnhofsplatz around the origin: station front at z = -16, Bahnhofsbrunnen at (0,0,0)
 *  - Bahnhofstraße runs from the square toward +z (facades at x = ±7.5, z 12 … 52)
 *  - cross street (corner) at z ≈ 30 along x */
export const ST = { streetX: 7.5, cross: 30, z0: 12 };
export const StationWorld: React.FC<{ t: number; hh: number; mm: number }> = ({ t, hh, mm }) => {
  // houses along Bahnhofstraße (two blocks each side, gap = cross street at z 26..34)
  const blk = (list: HouseSpec[], zStart: number) => { let z = zStart; return list.map((s) => { const c = z + s.w / 2; z += s.w; return c; }); };
  const lA = blk(ST_L.slice(0, 2), 7), lB = blk(ST_L.slice(2), 34.5), rA = blk(ST_R.slice(0, 2), 7), rB = blk(ST_R.slice(2), 34.5);
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 15]} material={cobbles("#8e8678")} receiveShadow><planeGeometry args={[110, 110]} /></mesh>
    <group position={[0, 0, -16]}><StationBuilding hh={hh} mm={mm} /></group>
    <group position={[0, 0, 0]}><Fountain2 t={t} /></group>
    {/* square edges: houses left/right of the square */}
    {SQ_HOUSES_L.map((s, i) => <House key={`ql${i}`} spec={s} p={[-26, 0, -12 + i * 10 + s.w / 2 - 4]} rot={Math.PI / 2} />)}
    {SQ_HOUSES_R.map((s, i) => <House key={`qr${i}`} spec={s} p={[26, 0, -12 + i * 10 + s.w / 2 - 4]} rot={-Math.PI / 2} />)}
    {/* Bahnhofstraße */}
    {ST_L.slice(0, 2).map((s, i) => <House key={`la${i}`} spec={s} p={[-ST.streetX - 0.3, 0, lA[i]]} rot={Math.PI / 2} />)}
    {ST_L.slice(2).map((s, i) => <House key={`lb${i}`} spec={s} p={[-ST.streetX - 0.3, 0, lB[i]]} rot={Math.PI / 2} />)}
    {ST_R.slice(0, 2).map((s, i) => <House key={`ra${i}`} spec={s} p={[ST.streetX + 0.3, 0, rA[i]]} rot={-Math.PI / 2} />)}
    {ST_R.slice(2).map((s, i) => <House key={`rb${i}`} spec={s} p={[ST.streetX + 0.3, 0, rB[i]]} rot={-Math.PI / 2} />)}
    {/* cross street houses (seen past the corner) */}
    {[0, 1, 2].map((i) => <House key={`cx${i}`} spec={{ ...ST_R[(i + 1) % 4], seed: 170 + i }} p={[ST.streetX + 6 + i * 10, 0, ST.cross - 5]} rot={0} />)}
    {[0, 1, 2].map((i) => <House key={`cy${i}`} spec={{ ...ST_L[(i + 2) % 4], seed: 180 + i }} p={[-ST.streetX - 6 - i * 10, 0, ST.cross + 5]} rot={Math.PI} />)}
    <Merged deps={[]} build={(b) => {
      b.box(slabs(), [0, 0.1, -9.5], [60, 0.2, 3.0]);
      for (const sd of [-1, 1]) { b.box(slabs(), [sd * (ST.streetX - 1.2), 0.1, 19], [2.4, 0.2, 14]); b.box(slabs(), [sd * (ST.streetX - 1.2), 0.1, 43], [2.4, 0.2, 18]); }
      for (const [x, z] of [[-9, -5], [9, -5], [-13, 6], [13, 6], [-5.6, 16], [5.6, 22], [-5.6, 40], [5.6, 46]]) buildLantern(b, x, z, 5.0);
      buildBench(b, -6.0, 3.6, Math.PI / 2 + 0.25); buildBench(b, 6.0, 3.6, -Math.PI / 2 - 0.25);
      for (let i = 0; i < 5; i++) buildBike(b, 14 + i * 0.9, -7.6, Math.PI / 2, ["#d03030", "#3a6ad0", "#4a8a4a", "#e8b020", "#8a4ab0"][i], 0.0);
      buildTramStop(b, -15, -6.5, 0, "Bahnhof");
      // flower beds round the fountain
      for (const a of [0.6, 2.2, 3.9, 5.4]) { const x = Math.cos(a) * 5.2, z = Math.sin(a) * 5.2;
        b.cyl(paint("#9a8e7c", { pattern: "stone" }), [x, 0.25, z], 0.9, 0.5, 0.9, 16); b.geo(paint("#3f8a36", { raw: true }), new THREE.IcosahedronGeometry(0.85, 1), [x, 0.75, z], [0, 0, 0], [1, 0.5, 1]);
        for (let i = 0; i < 7; i++) { const q = i * 2.4 + a; b.geo(paint(["#e0303a", "#f0c020", "#e85aa0", "#ff7a2a"][i % 4], { raw: true }), new THREE.IcosahedronGeometry(0.16, 1), [x + Math.cos(q) * 0.5, 1.0, z + Math.sin(q) * 0.5]); } }
      // pigeons
      for (const [x, z, a] of [[-3.2, 3.4, 0.3], [-3.8, 4.0, 2.0], [3.5, -3.2, 4.0], [4.1, -3.8, 1.1]] as [number, number, number][]) { b.push([x, 0, z], a);
        b.geo(paint("#9aa0ae", { raw: true }), new THREE.SphereGeometry(0.15, 12, 8), [0, 0.15, 0], [0, 0, 0.25], [1.5, 0.95, 1.05]); b.geo(paint("#5a6a86", { raw: true }), new THREE.SphereGeometry(0.085, 10, 8), [0.2, 0.3, 0]); b.pop(); }
    }} />
    <mesh position={[3.0, 2.06, -12.6]} rotation={[0, -0.25, 0]} material={taxiSign()}><boxGeometry args={[0.7, 0.26, 0.26]} /></mesh>
    <KitModel name="kenney-car/sedan" p={[3.0, 0, -12.6]} rot={Math.PI / 2 - 0.25} s={2.35} tint="#f4e8c8" />
    <KitModel name="kenney-car/sedan" p={[-4.5, 0, -12.4]} rot={Math.PI / 2 + 0.2} s={2.35} tint="#f4e8c8" />
    {[[-18, -4], [18, -4], [-18, 9], [18, 9], [-10, 52], [10, 52]].map(([x, z], i) => <KitModel key={i} name={i % 2 ? "kenney-nature/tree_oak" : "kenney-nature/tree_default"} p={[x, 0, z]} s={6.5} sat={1.2} tint="#f4f0d8" />)}
    <KitModel name="kenney-city-suburban/planter" p={[-6.2, 0.2, 14]} rot={Math.PI / 2} s={4.2} />
    <KitModel name="kenney-city-suburban/planter" p={[6.2, 0.2, 28]} rot={Math.PI / 2} s={4.2} />
  </group>;
};
void wood; void React;
