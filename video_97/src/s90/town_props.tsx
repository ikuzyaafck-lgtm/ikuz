// 1997 TOWN PROPS (agent B) — reusable for the 16:9 long video. All opaque (merged geometry / canvas boards);
// the only see-through things are the booth's glass panes (light tint, depthWrite off, never between camera
// and characters in the planned shots). FX sprites are alpha-cut (alphaTest) and flagged cutout (§21A).
//   <PhoneBooth/>  yellow German booth (FeH style): card+coin phone, phone book on a chain, door open (hinge right)
//   <Fountain/>    "Marktbrunnen": octagonal stone basin, column, upper bowl, 4 jets, ripples
//   <StreetClock/> green "Normaluhr" on a pole, hh/mm, jolt on a minute jump
//   <Kiosk/>       "Büdchen": hatch with sweets, newspapers, ice-cream sign, gum machine, "Gemischte Tüte 1,– DM"
//   <Litfass/>     advertising column with generic 90s posters
//   <SignPost/>    pedestrian finger signs (Bahnhof / Bahnhofsbrunnen / Rathaus)
//   <Car90/>       boxy Kenney car, recoloured to calm 90s colours
//   <Billboard/>, <Sprite/>, spriteMat()   camera-facing alpha-cut FX
import * as THREE from "three";
import React, { useMemo } from "react";
import { billboards } from "../shared/registry";
import { paint, wood } from "../materials";
import { GeoBuilder, V3, board, fitText } from "../kit/build";
import { KitModel } from "../kit/assets";

// ------------------------------------------------------------------ merged geometry
export const Merged: React.FC<{ build: (b: GeoBuilder) => void; deps: any[]; shadow?: boolean }> = ({ build, deps, shadow = true }) => {
  const parts = useMemo(() => { const b = new GeoBuilder(); build(b); return b.build(); }, deps);
  return <>{parts.map((x, i) => <mesh key={i} geometry={x.geo} material={x.mat} castShadow={shadow} receiveShadow />)}</>;
};

// ------------------------------------------------------------------ sprites
const sCache = new Map<string, THREE.MeshBasicMaterial>();
/** alpha-cut unlit canvas sprite material (brought down to the lit-character brightness like Bruno's FX) */
export function spriteMat(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, k = 0.62) {
  let m = sCache.get(key);
  if (!m) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!, w, h);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    m = new THREE.MeshBasicMaterial({ map: tx, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false });
    m.color.setScalar(k); sCache.set(key, m);
  }
  return m;
}
const CUT = { cutout: true };
export const Sprite: React.FC<{ m: THREE.Material; p: V3; w: number; h: number; r?: number }> = ({ m, p, w, h, r = 0 }) =>
  <mesh position={p} rotation={[0, 0, r]} material={m} userData={CUT}><planeGeometry args={[Math.max(1e-3, w), Math.max(1e-3, h)]} /></mesh>;
/** yaw-faces the camera (the pipeline orients every registered billboard before each render) */
export const Billboard: React.FC<{ p: V3; s?: number | V3; children?: React.ReactNode }> = ({ p, s = 1, children }) =>
  <group position={p} scale={s as any} ref={(o) => { if (o) { o.userData.billboard = true; billboards.add(o); } }}>{children}</group>;

const ink = (c: CanvasRenderingContext2D, lw: number) => { c.lineWidth = lw; c.strokeStyle = "#000"; c.lineJoin = "round"; c.lineCap = "round"; };
/** comic burst bubble with text (Wuff!, RIIING!) */
export const burstMat = (text: string, fill = "#fff", fg = "#e0302a", tail = 0) => spriteMat(`burst|${text}|${fill}|${fg}|${tail}`, 512, 384, (c, W, H) => {
  const burst = (r0: number, r1: number) => { c.beginPath(); const n = 14; for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? r0 : r1; const x = W / 2 + Math.cos(a) * r * 1.4, y = H / 2 - 20 + Math.sin(a) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); };
  if (tail) { c.fillStyle = "#000"; c.beginPath(); c.moveTo(W / 2 - tail * 30, H / 2 + 70); c.lineTo(W / 2 - tail * 150, H - 6); c.lineTo(W / 2 + tail * 30, H / 2 + 80); c.fill(); }
  c.fillStyle = "#000"; burst(116, 154); c.fill(); c.fillStyle = fill; burst(102, 138); c.fill();
  c.textAlign = "center"; c.textBaseline = "middle"; fitText(c, text, W - 150, 104, (s) => `900 ${s}px "Arial Black", Arial, sans-serif`);
  ink(c, 14); c.strokeText(text, W / 2, H / 2 - 16); c.fillStyle = fg; c.fillText(text, W / 2, H / 2 - 16);
});
/** music note ♪ / ♫ */
export const noteMat = (i: number) => spriteMat(`note|${i}`, 128, 160, (c) => {
  const col = ["#ffd21e", "#7fd0ff", "#ff8fb0"][i % 3];
  c.save(); c.translate(64, 80);
  const head = (x: number, y: number) => { c.beginPath(); c.ellipse(x, y, 22, 16, -0.45, 0, 7); };
  c.fillStyle = col; ink(c, 9);
  if (i % 2 === 0) { head(-14, 42); c.stroke(); c.fill(); c.fillRect(2, -58, 9, 100); c.strokeRect(2, -58, 9, 100); c.beginPath(); c.moveTo(6, -58); c.quadraticCurveTo(44, -40, 34, -6); c.stroke(); }
  else { head(-30, 44); c.stroke(); c.fill(); head(26, 30); c.stroke(); c.fill(); c.strokeRect(-14, -50, 8, 94); c.strokeRect(42, -64, 8, 94); c.beginPath(); c.moveTo(-10, -50); c.lineTo(46, -64); c.lineWidth = 20; c.stroke(); c.strokeStyle = col; c.lineWidth = 8; c.stroke(); }
  c.restore();
});
/** ringing arcs "(( ))" */
export const ringArcMat = () => spriteMat("ringarcs", 256, 256, (c, W) => {
  for (const r of [60, 96]) { ink(c, 22); c.beginPath(); c.arc(W / 2, W / 2, r, -0.6, 0.6); c.stroke(); c.strokeStyle = "#ffd21e"; c.lineWidth = 10; c.stroke(); }
});
/** the magnified card-phone display (inset bubble) */
export const lcdMat = (txt: string, sub: string) => spriteMat(`lcd|${txt}|${sub}`, 512, 300, (c, W, H) => {
  c.fillStyle = "#000"; c.beginPath(); c.roundRect(4, 4, W - 8, H - 8, 40); c.fill();
  c.fillStyle = "#b9c4a0"; c.beginPath(); c.roundRect(22, 22, W - 44, H - 44, 26); c.fill();
  c.fillStyle = "#2a3020"; c.textAlign = "center"; c.textBaseline = "middle";
  c.font = `bold 44px "DejaVu Sans Mono", monospace`; c.fillText(sub, W / 2, 74);
  c.font = `bold 140px "DejaVu Sans Mono", monospace`; c.fillText(txt, W / 2, 186);
});
/** generic phone card (no logo) */
export const cardMat = () => spriteMat("phonecard", 160, 104, (c, W, H) => {
  c.fillStyle = "#000"; c.beginPath(); c.roundRect(2, 2, W - 4, H - 4, 12); c.fill();
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#f2c84a"); g.addColorStop(1, "#e07a3a"); c.fillStyle = g; c.beginPath(); c.roundRect(9, 9, W - 18, H - 18, 8); c.fill();
  c.fillStyle = "#d8c070"; c.fillRect(24, 34, 34, 28); c.strokeStyle = "#7a6020"; c.lineWidth = 3; c.strokeRect(24, 34, 34, 28);
  c.fillStyle = "#3a5aa0"; c.beginPath(); c.arc(112, 52, 22, 0, 7); c.fill();
});
export const coinMat = () => spriteMat("coin1dm", 96, 96, (c, W) => {
  c.fillStyle = "#000"; c.beginPath(); c.arc(W / 2, W / 2, 46, 0, 7); c.fill();
  c.fillStyle = "#d8dce0"; c.beginPath(); c.arc(W / 2, W / 2, 38, 0, 7); c.fill();
  c.strokeStyle = "#8a9098"; c.lineWidth = 4; c.beginPath(); c.arc(W / 2, W / 2, 30, 0, 7); c.stroke();
  c.fillStyle = "#5a6068"; c.font = "bold 34px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("1", W / 2, W / 2 + 2);
});
/** receiver held in the hand / at the ear (side view, black) */
export const receiverMat = () => spriteMat("receiver", 96, 256, (c) => {
  ink(c, 10); c.fillStyle = "#2c2f36";
  c.beginPath(); c.roundRect(30, 30, 36, 196, 16); c.fill(); c.stroke();
  for (const y of [40, 186]) { c.beginPath(); c.roundRect(14, y - 8, 66, 46, 20); c.fill(); c.stroke(); }
});
/** Walkman headphones: thin steel band + orange foam pads (drawn for a 512 px head plane) */
export const headphoneMat = () => spriteMat("headphones", 512, 512, (c) => {
  ink(c, 22); c.beginPath(); c.arc(256, 300, 214, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  c.strokeStyle = "#b8c0c8"; c.lineWidth = 10; c.stroke();
  for (const x of [52, 460]) { ink(c, 12); c.fillStyle = "#f08a2a"; c.beginPath(); c.ellipse(x, 300, 46, 58, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = "#c86a1a"; c.beginPath(); c.ellipse(x, 300, 22, 30, 0, 0, 7); c.fill(); }
});
/** the Walkman (cassette player) clipped to the hoodie pocket */
export const walkmanMat = () => spriteMat("walkman", 160, 128, (c) => {
  ink(c, 9); c.fillStyle = "#4a7ab8"; c.beginPath(); c.roundRect(10, 10, 140, 108, 12); c.fill(); c.stroke();
  c.fillStyle = "#cfd6de"; c.beginPath(); c.roundRect(28, 28, 104, 56, 6); c.fill(); c.lineWidth = 5; c.stroke();
  c.fillStyle = "#2a2a30"; for (const x of [58, 102]) { c.beginPath(); c.arc(x, 56, 12, 0, 7); c.fill(); }
  c.fillStyle = "#e8b83a"; for (let i = 0; i < 4; i++) c.fillRect(30 + i * 26, 94, 18, 12);
});

// ------------------------------------------------------------------ PHONE BOOTH
const YEL = "#f0b800";
export const BOOTH = { W: 1.75, H: 3.4, phone: [-0.36, 1.86, -0.72] as V3 };
const telefonSign = () => board("booth-telefon", 1024, 192, (c, W, H) => {
  c.fillStyle = "#1e1e22"; c.fillRect(0, 0, W, H); c.fillStyle = "#f4f0e2"; c.fillRect(10, 14, W - 20, H - 28);
  c.fillStyle = "#1e1e22"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `bold 118px "DejaVu Sans", Arial, sans-serif`; c.fillText("Telefon", W / 2 + 70, H / 2 + 6);
  // handset pictogram
  c.save(); c.translate(170, H / 2); c.rotate(-0.5); c.beginPath(); c.roundRect(-70, -16, 140, 32, 14); c.fill(); for (const x of [-58, 58]) { c.beginPath(); c.roundRect(x - 22, -6, 44, 46, 14); c.fill(); } c.restore();
});
const lcdBoard = (txt: string) => board(`booth-lcd|${txt}`, 256, 96, (c, W, H) => {
  c.fillStyle = "#2a2e34"; c.fillRect(0, 0, W, H); c.fillStyle = "#aab894"; c.fillRect(10, 10, W - 20, H - 20);
  c.fillStyle = "#1e2418"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `bold 62px "DejaVu Sans Mono", monospace`; c.fillText(txt, W / 2, H / 2 + 3);
}, 0.15);
const keypad = () => board("booth-keys", 192, 256, (c, W, H) => {
  c.fillStyle = "#8c9096"; c.fillRect(0, 0, W, H);
  const k = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
  c.textAlign = "center"; c.textBaseline = "middle"; c.font = `bold 34px Arial`;
  k.forEach((s, i) => { const x = 18 + (i % 3) * 58, y = 14 + Math.floor(i / 3) * 60; c.fillStyle = "#2a2c30"; c.beginPath(); c.roundRect(x, y, 46, 48, 8); c.fill(); c.fillStyle = "#e8e8e0"; c.fillText(s, x + 23, y + 26); });
});
const notrufPlate = () => board("booth-notruf", 256, 192, (c, W, H) => {
  c.fillStyle = "#f2efe6"; c.fillRect(0, 0, W, H); c.strokeStyle = "#c03028"; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10);
  c.fillStyle = "#c03028"; c.textAlign = "center"; c.font = `bold 40px Arial`; c.fillText("Notruf", W / 2, 58);
  c.fillStyle = "#222"; c.font = `bold 34px Arial`; c.fillText("Polizei 110", W / 2, 110); c.fillText("Feuerwehr 112", W / 2, 154);
});
const phoneBook = () => board("booth-book", 256, 192, (c, W, H) => {
  c.fillStyle = "#d8b838"; c.fillRect(0, 0, W, H); c.fillStyle = "#2a2a30"; c.textAlign = "center"; c.font = `bold 42px "DejaVu Serif", serif`; c.fillText("Telefon", W / 2, 80); c.fillText("buch", W / 2, 128);
  c.fillStyle = "#b89828"; c.fillRect(0, H - 30, W, 30);
});
let glassMat: THREE.MeshStandardMaterial | null = null;
/** the ONLY see-through material in the set: pale tint, no depth write (never in front of a character) */
const boothGlass = () => glassMat ??= new THREE.MeshStandardMaterial({ color: "#dff0f4", roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide });

/** one framed wall (local: spans x −w/2..w/2 at z=0, panes = glass) */
function boothWall(b: GeoBuilder, w: number, H: number, frame: THREE.Material, glass: boolean, door = false) {
  const lo = 0.78, top = H - 0.55;
  b.box(frame, [0, (0.14 + lo) / 2, 0], [w, lo - 0.14, 0.06]);              // lower solid panel
  for (const y of [lo, (lo + top) / 2, top]) b.box(frame, [0, y, 0], [w, 0.08, 0.09]);   // rails
  for (const y of [lo + (top - lo) * 0.25, lo + (top - lo) * 0.75]) b.box(frame, [0, y, 0], [w, 0.04, 0.07]);
  b.box(frame, [0, (lo + top) / 2, 0], [0.05, top - lo, 0.07]);              // centre mullion
  if (door) { b.box(frame, [-w / 2 + 0.05, (0.14 + top) / 2, 0], [0.09, top - 0.14, 0.1]); b.box(frame, [w / 2 - 0.05, (0.14 + top) / 2, 0], [0.09, top - 0.14, 0.1]);
    b.box(paint("#3a3a40", { metal: 0.4, rough: 0.4 }), [w / 2 - 0.16, 1.45, 0.07], [0.05, 0.42, 0.05]); }
  void glass;
}
export const PhoneBooth: React.FC<{ p: V3; rot?: number; display?: string; card?: boolean; ring?: number; t?: number; receiverOff?: boolean }> = ({ p, rot = 0, display = "", card = false, ring = 0, t = 0, receiverOff = false }) => {
  const { W, H } = BOOTH, h = W / 2 - 0.05;
  const shake = ring > 0 ? Math.sin(t * 60) * 0.006 * ring : 0;
  const jig = ring > 0 ? Math.sin(t * 75) * 0.025 * ring : 0;
  const [px, py, pz] = BOOTH.phone;
  return <group position={p} rotation={[0, rot, shake]}>
    <Merged deps={[]} build={(b) => {
      const fr = paint(YEL, { rough: 0.5, raw: true, detail: 0.02, bump: 0.004 }), dark = paint("#3a3c42", { rough: 0.6 }), grey = paint("#8a8e94", { pattern: "stone" });
      b.box(grey, [0, 0.07, 0], [W + 0.2, 0.14, W + 0.2]);                 // plinth
      b.box(paint("#5a5c60", { rough: 0.9 }), [0, 0.145, 0], [W - 0.1, 0.01, W - 0.1]); // floor mat
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(fr, [sx * h, H / 2, sz * h], [0.11, H - 0.1, 0.11]); // corner posts
      b.box(fr, [0, H - 0.02, 0], [W + 0.16, 0.1, W + 0.16]);              // roof
      b.box(fr, [0, H + 0.05, 0], [W - 0.2, 0.06, W - 0.2]);
      b.push([0, 0, -h]); boothWall(b, W - 0.1, H, fr, true); b.pop();       // back
      b.push([-h, 0, 0], Math.PI / 2); boothWall(b, W - 0.1, H, fr, true); b.pop(); // left
      b.push([h, 0, 0], -Math.PI / 2); boothWall(b, W - 0.1, H, fr, true); b.pop(); // right
      b.box(fr, [0, H - 0.55, h], [W - 0.1, 0.08, 0.09]);                    // door lintel
      // door: hinge at the front-right post, swung open ~100° to the right (never between a camera on the left and Bruno)
      b.push([h, 0, h + 0.02], 1.78); b.push([-(W - 0.12) / 2, 0, 0]); boothWall(b, W - 0.12, H, fr, true, true); b.pop(); b.pop();
      // phone: body, top hood, card slot, coin slot, hook
      b.push([px, py, pz]);
      b.box(paint("#a9adb2", { metal: 0.35, rough: 0.45 }), [0, 0, 0], [0.56, 0.92, 0.14]);
      b.box(paint("#7e8288", { metal: 0.35, rough: 0.5 }), [0, 0.5, 0.02], [0.6, 0.1, 0.2]);
      b.box(dark, [0.17, 0.2, 0.075], [0.16, 0.025, 0.02]);   // card slot
      b.box(dark, [0.2, 0.47, 0.06], [0.12, 0.02, 0.06]);     // coin slot (top)
      b.box(dark, [-0.33, 0.12, 0.04], [0.08, 0.08, 0.1]);    // hook
      b.box(paint("#6a6e74", { metal: 0.3 }), [0, -0.55, 0.04], [0.5, 0.06, 0.24]); // shelf
      b.pop();
      // phone book on a chain under the shelf
      b.push([px + 0.02, py - 0.86, pz + 0.12], [-0.35, 0, 0.12]);
      for (let i = 0; i < 4; i++) b.geo(paint("#9aa0a8", { metal: 0.5 }), new THREE.TorusGeometry(0.025, 0.008, 4, 8), [-0.16, 0.22 - i * 0.045, 0], [0, i % 2 ? Math.PI / 2 : 0, 0]);
      b.box(paint("#f0eadc"), [0, 0, -0.03], [0.4, 0.3, 0.07]);
      b.pop();
    }} />
    {/* glass panes: back + sides only (door side open). Light tint, no depth write. */}
    {[[0, -h, 0], [-h, 0, Math.PI / 2], [h, 0, -Math.PI / 2]].map(([x, z, r], i) =>
      <mesh key={i} position={[x, (0.78 + H - 0.55) / 2, z]} rotation={[0, r, 0]} material={boothGlass()} renderOrder={2}><planeGeometry args={[W - 0.2, H - 0.55 - 0.78]} /></mesh>)}
    {/* sign band on all four sides */}
    {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((r, i) => <mesh key={i} rotation={[0, r, 0]} position={[Math.sin(r) * (h + 0.04), H - 0.3, Math.cos(r) * (h + 0.04)]} material={telefonSign()}><planeGeometry args={[W - 0.12, 0.42]} /></mesh>)}
    {/* phone face: display + keypad + notruf plate + book cover */}
    <mesh position={[px, py + 0.3, pz + 0.075]} material={lcdBoard(display)}><planeGeometry args={[0.36, 0.13]} /></mesh>
    <mesh position={[px - 0.04, py - 0.12, pz + 0.075]} material={keypad()}><planeGeometry args={[0.27, 0.36]} /></mesh>
    <mesh position={[px + 0.62, py + 0.1, pz - 0.0]} material={notrufPlate()}><planeGeometry args={[0.36, 0.27]} /></mesh>
    <mesh position={[px + 0.02, py - 0.86, pz + 0.12]} rotation={[-0.35, 0, 0.12]} material={phoneBook()}><planeGeometry args={[0.38, 0.28]} /></mesh>
    {card && <mesh position={[px + 0.17, py + 0.2, pz + 0.12]} rotation={[Math.PI / 2, 0, 0]} material={paint("#e8a040")}><boxGeometry args={[0.13, 0.12, 0.008]} /></mesh>}
    {!receiverOff && <group position={[px - 0.33 + jig, py - 0.02, pz + 0.12]} rotation={[0, 0, jig * 2]}>
      <mesh material={paint("#2c2f36", { rough: 0.5 })} castShadow><boxGeometry args={[0.09, 0.5, 0.09]} /></mesh>
      {[-0.22, 0.22].map((y) => <mesh key={y} position={[0, y, 0.03]} material={paint("#2c2f36", { rough: 0.5 })}><boxGeometry args={[0.13, 0.14, 0.13]} /></mesh>)}
    </group>}
  </group>;
};
/** armoured cord from the phone to a world point (set-local), as a sagging tube */
export const PhoneCord: React.FC<{ a: V3; b: V3 }> = ({ a, b }) => {
  const geo = useMemo(() => {
    const m = new THREE.Vector3((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 0.35, (a[2] + b[2]) / 2);
    return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), m, new THREE.Vector3(...b)), 16, 0.022, 5, false);
  }, [a.join(), b.join()]);
  return <mesh geometry={geo} material={paint("#8a9098", { metal: 0.5, rough: 0.4 })} />;
};

// ------------------------------------------------------------------ FOUNTAIN (Marktbrunnen)
function octShape(r: number) { const pts: THREE.Vector2[] = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r)); } return pts; }
function octRing(r0: number, r1: number, h: number) {
  const s = new THREE.Shape(octShape(r1)); s.holes.push(new THREE.Path(octShape(r0).reverse()));
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-Math.PI / 2); return g;
}
export const FOUNTAIN = { R: 2.7, rim: 0.82, water: 0.6 };
const waterMat = () => paint("#3f86ae", { rough: 0.25, sheen: 0.4, pattern: "glass" });
const plaque = () => board("brunnen-plaque", 512, 160, (c, W, H) => {
  c.fillStyle = "#6a5a3a"; c.fillRect(0, 0, W, H); c.fillStyle = "#c8a860"; c.fillRect(8, 8, W - 16, H - 16);
  c.fillStyle = "#3a2a1a"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `bold 64px "DejaVu Serif", serif`; c.fillText("Marktbrunnen", W / 2, 66); c.font = `40px "DejaVu Serif", serif`; c.fillText("1888", W / 2, 122);
});
export const Fountain: React.FC<{ p: V3; t: number }> = ({ p, t }) => {
  const { R, rim, water } = FOUNTAIN;
  const jets = [0, 1, 2, 3].map((i) => (i / 4) * Math.PI * 2 + Math.PI / 4);
  const jetGeo = useMemo(() => jets.map((a) => {
    const d = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const s = new THREE.Vector3(0, 1.62, 0).addScaledVector(d, 0.42), e = new THREE.Vector3(0, water, 0).addScaledVector(d, 1.45), m = new THREE.Vector3(0, 1.95, 0).addScaledVector(d, 1.0);
    return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(s, m, e), 18, 0.045, 6, false);
  }), []);
  const jetM = useMemo(() => paint("#bfe6f6", { rough: 0.2, emissive: "#6fb8dc", emissiveIntensity: 0.25 }), []);
  const ringM = useMemo(() => paint("#a8d8ee", { rough: 0.3 }), []);
  return <group position={p}>
    <Merged deps={[]} build={(b) => {
      const st = paint("#b4a48a", { pattern: "stone", detail: 0.05, bump: 0.004, rough: 0.7 }), st2 = paint("#a09078", { pattern: "stone", detail: 0.05, bump: 0.004, rough: 0.7 }), gold = paint("#c8a040", { metal: 0.6, rough: 0.35 });
      b.geo(st, octRing(R - 0.42, R, rim - 0.1));
      b.geo(st2, octRing(R - 0.5, R + 0.08, 0.12), [0, rim - 0.12, 0]);  // coping
      b.geo(st2, octRing(R - 0.05, R + 0.18, 0.12));                     // footing
      b.geo(st, new THREE.CylinderGeometry(R - 0.4, R - 0.4, 0.1, 8), [0, 0.05, 0], [0, Math.PI / 8, 0]); // floor
      b.geo(st2, new THREE.CylinderGeometry(0.72, 0.8, 0.55, 8), [0, water + 0.2, 0], [0, Math.PI / 8, 0]);
      b.cyl(st, [0, 1.6, 0], 0.3, 2.0, 0.36, 12);                        // column
      for (const a of jets) { b.push([0, 1.62, 0], [0, -a, 0]); b.cyl(gold, [0.36, 0, 0], 0.07, 0.22, 0.07, 8, [0, 0, Math.PI / 2]); b.pop(); }
      b.geo(st2, new THREE.CylinderGeometry(1.15, 0.4, 0.42, 8), [0, 2.72, 0], [0, Math.PI / 8, 0]); // upper bowl
      b.cyl(st, [0, 3.2, 0], 0.18, 0.7, 0.22, 10);
      b.cyl(st2, [0, 3.6, 0], 0.32, 0.14, 0.28, 10);
      b.geo(gold, new THREE.SphereGeometry(0.26, 16, 12), [0, 3.92, 0]);
      b.cyl(gold, [0, 4.32, 0], 0.02, 0.6, 0.06, 6);
    }} />
    {/* water: basin + upper bowl (opaque) */}
    <mesh position={[0, water, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 8]} material={waterMat()} receiveShadow><circleGeometry args={[R - 0.4, 8]} /></mesh>
    <mesh position={[0, 2.92, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 8]} material={waterMat()}><circleGeometry args={[1.08, 8]} /></mesh>
    {jetGeo.map((g, i) => <mesh key={i} geometry={g} material={jetM} />)}
    {/* ripples at the jet impact points */}
    {jets.map((a, i) => [0, 0.5].map((ph) => { const u = ((t * 0.9 + ph + i * 0.13) % 1); const r = 0.12 + u * 0.55;
      return <mesh key={`${i}-${ph}`} position={[Math.cos(a) * 1.45, water + 0.008, Math.sin(a) * 1.45]} rotation={[-Math.PI / 2, 0, 0]} material={ringM} scale={[r, r, 1]}><ringGeometry args={[0.86, 1, 20]} /></mesh>; }))}
    {/* drips over the upper bowl rim */}
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * Math.PI * 2, u = (t * 1.3 + i * 0.37) % 1;
      return <mesh key={`d${i}`} position={[Math.cos(a) * 1.1, 2.6 - u * (2.6 - water), Math.sin(a) * 1.1]} material={jetM}><sphereGeometry args={[0.04, 6, 4]} /></mesh>; })}
    <mesh position={[0, rim * 0.48, R * Math.cos(Math.PI / 8) + 0.005]} material={plaque()}><planeGeometry args={[0.9, 0.28]} /></mesh>
  </group>;
};

// ------------------------------------------------------------------ STREET CLOCK (Normaluhr)
const clockFace = (hh: number, mm: number) => board(`town-clock|${hh}|${mm}`, 256, 256, (c, W) => {
  c.fillStyle = "#24302c"; c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, 7); c.fill(); c.fillStyle = "#f6f2e6"; c.beginPath(); c.arc(W / 2, W / 2, W / 2 - 12, 0, 7); c.fill();
  c.fillStyle = "#1a1a1e"; for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; c.save(); c.translate(W / 2, W / 2); c.rotate(a); c.fillRect(-(i % 5 ? 2 : 5), -104, i % 5 ? 4 : 10, i % 5 ? 10 : 26); c.restore(); }
  const hand = (a: number, len: number, wdt: number) => { c.save(); c.translate(W / 2, W / 2); c.rotate(a); c.fillStyle = "#1a1a1e"; c.fillRect(-wdt / 2, -len, wdt, len + 18); c.restore(); };
  hand(((hh % 12) + mm / 60) / 12 * Math.PI * 2, 62, 15); hand((mm / 60) * Math.PI * 2, 94, 10);
  c.fillStyle = "#1a1a1e"; c.beginPath(); c.arc(W / 2, W / 2, 9, 0, 7); c.fill();
});
export const StreetClock: React.FC<{ p: V3; rot?: number; hh: number; mm: number; jolt?: number }> = ({ p, rot = 0, hh, mm, jolt = 0 }) => {
  const H = 5.6;
  return <group position={p} rotation={[0, rot, 0]}>
    <Merged deps={[]} build={(b) => {
      const g = paint("#2f4a40", { rough: 0.55, metal: 0.2 });
      b.cyl(g, [0, 0.35, 0], 0.32, 0.7, 0.4, 10); b.cyl(g, [0, 0.8, 0], 0.22, 0.2, 0.3, 10);
      b.cyl(g, [0, H / 2, 0], 0.11, H, 0.15, 10);
      b.cyl(g, [0, H - 0.1, 0], 0.2, 0.3, 0.14, 10);
    }} />
    <group position={[0, H + 0.82, 0]} rotation={[0, 0, Math.sin(jolt * 30) * 0.05 * jolt]}>
      <mesh material={paint("#2f4a40", { rough: 0.55, metal: 0.2 })} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.86, 0.86, 0.3, 32]} /></mesh>
      {[1, -1].map((sd) => <mesh key={sd} material={clockFace(hh, mm)} position={[0, 0, sd * 0.155]} rotation={[0, sd > 0 ? 0 : Math.PI, 0]}><circleGeometry args={[0.76, 40]} /></mesh>)}
      <mesh material={paint("#2f4a40")} position={[0, 0.95, 0]}><sphereGeometry args={[0.13, 10, 8]} /></mesh>
    </group>
  </group>;
};

// ------------------------------------------------------------------ KIOSK (Büdchen)
const kioskSign = () => board("kiosk-sign", 1024, 256, (c, W, H) => {
  c.fillStyle = "#2a3a5a"; c.fillRect(0, 0, W, H); c.fillStyle = "#f2ead4"; c.textAlign = "center"; c.textBaseline = "middle";
  c.font = `bold 150px "DejaVu Sans", Arial`; c.fillText("Kiosk", W / 2, 106); c.font = `bold 46px "DejaVu Sans", Arial`; c.fillStyle = "#e8c860"; c.fillText("Zeitungen · Getränke · Süßes", W / 2, 206);
});
const kioskInside = () => board("kiosk-inside", 512, 320, (c, W, H) => {
  c.fillStyle = "#4a3a30"; c.fillRect(0, 0, W, H);
  for (let s = 0; s < 3; s++) { const y = 40 + s * 92; c.fillStyle = "#7a5a40"; c.fillRect(0, y + 60, W, 10);
    for (let i = 0; i < 9; i++) { const x = 20 + i * 54; const col = ["#e05a5a", "#f0c040", "#6ab0e0", "#80c070", "#e890c0", "#f09040"][(i + s * 2) % 6];
      if (s === 0) { c.fillStyle = "#cfd8dc"; c.fillRect(x, y + 4, 40, 56); c.fillStyle = col; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x + 9 + (k % 3) * 11, y + 24 + Math.floor(k / 3) * 16, 6, 0, 7); c.fill(); } c.fillStyle = "#8a8a8a"; c.fillRect(x - 2, y, 44, 6); }
      else if (s === 1) { c.fillStyle = col; c.fillRect(x, y + 10, 44, 50); c.fillStyle = "#f4f0e4"; c.fillRect(x + 4, y + 14, 36, 12); }
      else { c.fillStyle = col; c.fillRect(x + 8, y + 6, 26, 54); c.fillStyle = "#f4f0e4"; c.fillRect(x + 8, y + 26, 26, 14); } } }
});
const chalk = () => board("kiosk-chalk", 256, 320, (c, W, H) => {
  c.fillStyle = "#6a4a30"; c.fillRect(0, 0, W, H); c.fillStyle = "#26302c"; c.fillRect(12, 12, W - 24, H - 24);
  c.fillStyle = "#f2efe4"; c.textAlign = "center"; c.font = `bold 34px "DejaVu Sans", Arial`;
  c.fillText("Gemischte", W / 2, 62); c.fillText("Tüte", W / 2, 102); c.fillStyle = "#f0d060"; c.font = `bold 50px "DejaVu Sans", Arial`; c.fillText("1,– DM", W / 2, 160);
  c.fillStyle = "#f2efe4"; c.font = `bold 28px "DejaVu Sans", Arial`; c.fillText("Wassereis", W / 2, 222); c.fillStyle = "#9fd8f0"; c.fillText("50 Pf", W / 2, 260);
});
const eisSign = () => board("kiosk-eis", 256, 320, (c, W, H) => {
  c.fillStyle = "#f4efe2"; c.fillRect(0, 0, W, H); c.strokeStyle = "#c04a50"; c.lineWidth = 12; c.strokeRect(6, 6, W - 12, H - 12);
  c.fillStyle = "#d8a050"; c.beginPath(); c.moveTo(88, 150); c.lineTo(168, 150); c.lineTo(128, 270); c.closePath(); c.fill();
  for (const [x, y, col] of [[100, 132, "#f4a0b8"], [156, 132, "#f8e8c0"], [128, 100, "#9a6040"]] as const) { c.fillStyle = col; c.beginPath(); c.arc(x, y, 34, 0, 7); c.fill(); }
  c.fillStyle = "#c04a50"; c.font = `900 64px "Arial Black", Arial`; c.textAlign = "center"; c.fillText("Eis", W / 2, 60);
});
const paper = (name: string, head: string) => board(`kiosk-paper|${name}|${head}`, 256, 320, (c, W, H) => {
  c.fillStyle = "#ece8dc"; c.fillRect(0, 0, W, H); c.fillStyle = "#1e2230"; c.textAlign = "center"; c.font = `bold 40px "DejaVu Serif", serif`; c.fillText(name, W / 2, 50);
  c.fillRect(14, 64, W - 28, 4); c.fillStyle = "#b02a2a"; fitText(c, head, W - 30, 50, (s) => `900 ${s}px "Arial Black", Arial`); c.fillText(head, W / 2, 120);
  c.fillStyle = "#9aa4b0"; c.fillRect(20, 140, 110, 90); c.fillStyle = "#8a8a8a"; for (let i = 0; i < 9; i++) c.fillRect(140, 146 + i * 10, 96, 4); for (let i = 0; i < 6; i++) c.fillRect(20, 246 + i * 11, W - 40, 4);
});
const gumMat = () => board("kiosk-gum", 192, 320, (c, W, H) => {
  c.fillStyle = "#c83a30"; c.fillRect(0, 0, W, H); c.fillStyle = "#2a2a30"; c.fillRect(20, 20, W - 40, 150);
  const cols = ["#f05050", "#f0d040", "#50a0f0", "#60d070", "#f090d0", "#ffffff"]; for (let i = 0; i < 40; i++) { c.fillStyle = cols[i % 6]; c.beginPath(); c.arc(34 + (i % 7) * 20, 40 + Math.floor(i / 7) * 22, 9, 0, 7); c.fill(); }
  c.fillStyle = "#d8dce0"; c.beginPath(); c.arc(W / 2, 220, 30, 0, 7); c.fill(); c.fillStyle = "#f4efe4"; c.font = `bold 30px Arial`; c.textAlign = "center"; c.fillText("10 Pf", W / 2, 292);
});
export const Kiosk: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => {
  const W = 4.6, H = 3.5, D = 3.2;
  return <group position={p} rotation={[0, rot, 0]}>
    <Merged deps={[]} build={(b) => {
      const wall = paint("#cfdcc8", { pattern: "plaster" }), trim = paint("#3a5a4a"), wd = wood("#7a5a3a");
      b.box(wall, [0, H / 2, -D / 2], [W, H, D]);
      b.box(trim, [0, H + 0.08, -D / 2], [W + 0.3, 0.16, D + 0.3]);
      b.box(trim, [0, 0.2, -D / 2], [W + 0.06, 0.4, D + 0.06]);
      // hatch frame + counter
      b.box(paint("#f2ede0"), [0, 1.35, 0.03], [2.9, 0.12, 0.12]); b.box(paint("#f2ede0"), [0, 2.75, 0.03], [2.9, 0.12, 0.12]);
      for (const x of [-1.45, 1.45]) b.box(paint("#f2ede0"), [x, 2.05, 0.03], [0.12, 1.5, 0.12]);
      b.box(wd, [0, 1.36, 0.28], [3.0, 0.08, 0.5]);
      // newspaper rack (left)
      b.push([-1.9, 0, 0.7]); b.box(trim, [0, 0.9, 0], [0.08, 1.8, 0.08]); b.box(trim, [0, 1.55, 0.05], [0.9, 0.05, 0.2]); b.box(trim, [0, 0.95, 0.05], [0.9, 0.05, 0.2]); b.pop();
      // awning frame
      b.box(trim, [0, 3.0, 0.75], [3.6, 0.05, 0.05]);
      // crates of bottles on the right
      for (let i = 0; i < 2; i++) { b.box(paint("#d84a3a"), [1.85, 0.25 + i * 0.5, 0.55], [0.75, 0.5, 0.55]); for (let k = 0; k < 6; k++) b.cyl(paint("#5a3a20", { rough: 0.3 }), [1.6 + (k % 3) * 0.24, 0.62 + i * 0.5, 0.42 + Math.floor(k / 3) * 0.24], 0.06, 0.32, 0.06, 6); }
    }} />
    <mesh position={[0, 2.05, -0.02]} material={kioskInside()}><planeGeometry args={[2.8, 1.38]} /></mesh>
    <mesh position={[0, H - 0.2, 0.02]} material={kioskSign()}><planeGeometry args={[3.8, 0.85]} /></mesh>
    {/* striped awning (opaque) */}
    <mesh position={[0, 3.18, 0.42]} rotation={[0.55, 0, 0]} material={board("kiosk-awn", 256, 64, (c, w, h) => { for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? "#ece4d0" : "#4a7a68"; c.fillRect((i * w) / 10, 0, w / 10, h); } })} castShadow><planeGeometry args={[3.6, 0.85]} /></mesh>
    {[["Tageblatt", "Hitzewelle!"], ["Abendpost", "Tor in letzter Minute"]].map(([n, h], i) => <mesh key={i} position={[-1.9, 1.25 + i * 0.0, 0.79 + i * 0.01]} rotation={[-0.08, 0, 0]} material={paper(n, h)}><planeGeometry args={[0.42, 0.52]} /></mesh>).slice(0, 1)}
    <mesh position={[-1.9, 1.85, 0.8]} rotation={[-0.08, 0, 0]} material={paper("Abendpost", "Tor in letzter Minute")}><planeGeometry args={[0.42, 0.52]} /></mesh>
    <mesh position={[2.33, 2.0, -0.6]} rotation={[0, Math.PI / 2, 0]} material={gumMat()}><planeGeometry args={[0.42, 0.7]} /></mesh>
    {/* chalk board + ice cream sign on stands */}
    <group position={[2.65, 0, 1.0]} rotation={[0, -0.35, 0]}><mesh position={[0, 0.85, 0]} material={chalk()} castShadow><boxGeometry args={[0.8, 1.0, 0.05]} /></mesh><mesh position={[0, 0.2, -0.1]} rotation={[0.3, 0, 0]} material={paint("#6a4a30")}><boxGeometry args={[0.7, 0.05, 0.4]} /></mesh></group>
    <group position={[-2.75, 0, 1.1]} rotation={[0, 0.4, 0]}><mesh position={[0, 1.4, 0]} material={eisSign()} castShadow><boxGeometry args={[0.66, 0.82, 0.05]} /></mesh><mesh position={[0, 0.5, 0]} material={paint("#9aa0a8", { metal: 0.4 })}><cylinderGeometry args={[0.04, 0.04, 1.0, 6]} /></mesh><mesh position={[0, 0.03, 0]} material={paint("#6a6e74")}><cylinderGeometry args={[0.3, 0.3, 0.06, 12]} /></mesh></group>
  </group>;
};

// ------------------------------------------------------------------ LITFASSSÄULE
const posters = () => board("litfass", 1024, 512, (c, W, H) => {
  c.fillStyle = "#d8d0c0"; c.fillRect(0, 0, W, H);
  const P: [string, string, string, string][] = [["#2a4a8a", "#f0d050", "DISCO", "Samstag 21 Uhr"], ["#c84a3a", "#f4efe2", "Weihnachtsmarkt", "ab 27. November"], ["#3a7a5a", "#f4efe2", "Flohmarkt", "jeden Sonntag"], ["#e8c040", "#2a2a30", "ZIRKUS", "auf der Festwiese"], ["#7a4a8a", "#f4efe2", "Kirmes", "Riesenrad & Autoscooter"]];
  P.forEach(([bg, fg, a, b], i) => { const x = i * (W / 5) + 8, w = W / 5 - 16; c.fillStyle = bg; c.fillRect(x, 30, w, H - 60); c.fillStyle = fg; c.textAlign = "center";
    fitText(c, a, w - 20, 64, (s) => `900 ${s}px "Arial Black", Arial`); c.fillText(a, x + w / 2, 130); c.font = `bold 24px Arial`; fitText(c, b, w - 20, 26, (s) => `bold ${s}px Arial`); c.fillText(b, x + w / 2, 180);
    c.globalAlpha = 0.5; c.beginPath(); c.arc(x + w / 2, 320, 60, 0, 7); c.fill(); c.globalAlpha = 1; });
});
export const Litfass: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => <group position={p} rotation={[0, rot, 0]}>
  <mesh position={[0, 2.1, 0]} material={posters()} castShadow receiveShadow><cylinderGeometry args={[0.85, 0.85, 3.4, 28, 1, true]} /></mesh>
  <mesh position={[0, 0.2, 0]} material={paint("#2f4a40")} castShadow><cylinderGeometry args={[0.95, 1.0, 0.4, 28]} /></mesh>
  <mesh position={[0, 3.9, 0]} material={paint("#2f4a40")} castShadow><cylinderGeometry args={[0.6, 0.98, 0.35, 28]} /></mesh>
  <mesh position={[0, 4.15, 0]} material={paint("#2f4a40")}><sphereGeometry args={[0.45, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
</group>;

// ------------------------------------------------------------------ SIGNPOST
const finger = (txt: string, dir: 1 | -1) => board(`finger|${txt}|${dir}`, 512, 96, (c, W, H) => {
  c.fillStyle = "#f4f0e4"; c.beginPath(); if (dir > 0) { c.moveTo(0, 0); c.lineTo(W - 48, 0); c.lineTo(W, H / 2); c.lineTo(W - 48, H); c.lineTo(0, H); } else { c.moveTo(48, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(48, H); c.lineTo(0, H / 2); } c.closePath(); c.fill();
  c.strokeStyle = "#2a5a3a"; c.lineWidth = 6; c.stroke(); c.fillStyle = "#1e2a24"; c.textAlign = "center"; c.textBaseline = "middle";
  fitText(c, txt, W - 120, 52, (s) => `bold ${s}px "DejaVu Sans", Arial`); c.fillText(txt, W / 2 + (dir > 0 ? -18 : 18), H / 2 + 2);
});
export const SignPost: React.FC<{ p: V3; rot?: number; signs?: [string, 1 | -1, number][] }> = ({ p, rot = 0, signs = [["Bahnhof · Bahnhofsbrunnen", 1, 0.35], ["Rathaus", -1, -0.3], ["Stadtbücherei", 1, -0.9]] }) =>
  <group position={p} rotation={[0, rot, 0]}>
    <mesh position={[0, 2.0, 0]} material={paint("#2f4a40")} castShadow><cylinderGeometry args={[0.07, 0.08, 4.0, 8]} /></mesh>
    {signs.map(([txt, d, a], i) => <mesh key={i} position={[Math.cos(a) * 0.7 * d, 3.6 - i * 0.42, -Math.sin(a) * 0.7 * d]} rotation={[0, a, 0]} material={finger(txt, d)} castShadow><boxGeometry args={[1.5, 0.3, 0.04]} /></mesh>)}
  </group>;

// ------------------------------------------------------------------ 90s CARS (calm colours, boxy)
export const CAR_COLS = { wine: "#8a3a3a", teal: "#4a7a7a", beige: "#c8b890", blue: "#4a5a8a", green: "#5a7a4a", silver: "#9aa0a8" };
export const Car90: React.FC<{ name?: string; p: V3; rot?: number; color: string; s?: number }> = ({ name = "kenney-car/sedan", p, rot = 0, color, s = 2.35 }) =>
  <KitModel name={name} p={p} rot={rot} s={[s, s * 0.88, s * 1.02]} recolor={{ "#de433e": color, "#cf534f": color, "#6794d9": color, "#6895d9": color }} sat={0.8} />;
