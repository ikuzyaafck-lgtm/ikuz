// 90s CITY BUS interior (agent B): loud patterned seats, yellow grab poles, STOP buttons, "Wagen hält" sign,
// ad cards, open sliding windows with the old town passing by (houses move along +x = fake drive).
// Bus-local frame: aisle along x (front of the bus at −x), window wall at z = −BUS.hw, floor y = 0.
import * as THREE from "three";
import { getInputProps } from "remotion";
import { GradientSky } from "../world/props";
import React, { useMemo } from "react";
import { paint } from "../materials";
import { GeoBuilder, board } from "../kit/build";
import { House, HouseSpec, buildLantern, TownSky, SunLight } from "../kit/street";
import { KitModel } from "../kit/assets";
import { Merged } from "./town_props";

export const BUS = { L: 16, hw: 2.1, H: 3.4, win0: 1.2, win1: 2.72, seatH: 0.66 };

/** 90s bus moquette: dark blue base with neon confetti squiggles (cached) */
let fabricM: THREE.MeshStandardMaterial | null = null;
export const busFabric = () => {
  if (fabricM) return fabricM;
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; const c = cv.getContext("2d")!;
  c.fillStyle = "#2a2f6a"; c.fillRect(0, 0, 256, 256);
  let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const cols = ["#e8408a", "#3ac8c0", "#f0c030", "#8a5ae0", "#f07040"];
  for (let i = 0; i < 70; i++) {
    const x = r() * 256, y = r() * 256, col = cols[i % cols.length]; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 4 + r() * 3; c.lineCap = "round";
    const k = i % 4;
    if (k === 0) { c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 12, y - 14, x + 18, y + 14, x + 30, y); c.stroke(); }
    else if (k === 1) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 10, y + 12); c.lineTo(x + 20, y); c.lineTo(x + 30, y + 12); c.stroke(); }
    else if (k === 2) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }
    else { c.fillRect(x, y, 14, 5); }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.anisotropy = 4;
  fabricM = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
  return fabricM;
};
const adCard = (i: number) => board(`busad|${i}`, 512, 160, (c, W, H) => {
  const A: [string, string, string, string][] = [["#f0d050", "#2a2a30", "Fahrschule Krause", "Führerschein? Jetzt!"], ["#2a4a8a", "#f4efe2", "Disco Sternchen", "Freitag: 90er-Nacht"], ["#c84a3a", "#f4efe2", "Monatskarte", "ab 49,– DM"], ["#3a7a5a", "#f4efe2", "Videothek", "3 Filme – 10 DM"]];
  const [bg, fg, a, b] = A[i % A.length]; c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.textAlign = "center";
  c.font = `900 54px "Arial Black", Arial`; c.fillText(a, W / 2, 70, W - 30); c.font = `bold 38px Arial`; c.fillText(b, W / 2, 126, W - 30);
});
const haeltSign = (on: boolean) => board(`wagenhaelt|${on}`, 512, 128, (c, W, H) => {
  c.fillStyle = "#141418"; c.fillRect(0, 0, W, H); c.fillStyle = on ? "#ff3a2a" : "#3a1a18"; c.textAlign = "center"; c.textBaseline = "middle";
  c.font = `bold 78px "DejaVu Sans", Arial`; c.fillText("Wagen hält", W / 2, H / 2 + 4);
}, on ? 1.4 : 0);
const stopTag = () => board("stop-tag", 128, 128, (c, W) => { c.fillStyle = "#2a5aa0"; c.fillRect(0, 0, W, W); c.fillStyle = "#d83a2a"; c.beginPath(); c.arc(W / 2, W / 2, 44, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = "bold 30px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("STOP", W / 2, W / 2 + 2); });

function buildShell(b: GeoBuilder) {
  const { L, hw, H, win0, win1 } = BUS;
  const cream = paint("#ddd4c0", { rough: 0.8 }), floor = paint("#5c6470", { pattern: "stone" }), rubber = paint("#26262c", { rough: 0.7 }), yel = paint("#f0b400", { rough: 0.45, raw: true }), metal = paint("#a8adb4", { metal: 0.5, rough: 0.4 });
  b.box(floor, [0, -0.05, 0], [L, 0.1, hw * 2 + 0.2]);
  b.box(cream, [0, H + 0.05, 0], [L, 0.1, hw * 2 + 0.2]);
  for (const sd of [-1, 1]) {
    const z = sd * (hw + 0.05);
    b.box(cream, [0, win0 / 2, z], [L, win0, 0.1]);
    b.box(cream, [0, (win1 + H) / 2, z], [L, H - win1, 0.1]);
    b.box(rubber, [0, win0 + 0.03, z - sd * 0.06], [L, 0.08, 0.06]); b.box(rubber, [0, win1 - 0.03, z - sd * 0.06], [L, 0.08, 0.06]);
    for (let x = -L / 2; x <= L / 2 + 0.01; x += 2.7) { b.box(cream, [x, (win0 + win1) / 2, z], [0.32, win1 - win0, 0.12]); b.box(rubber, [x, (win0 + win1) / 2, z - sd * 0.07], [0.4, win1 - win0, 0.03]); }
    // sliding top windows (frames only — open, no glass)
    for (let x = -L / 2 + 1.35; x < L / 2; x += 2.7) { b.box(rubber, [x + 0.3, win1 - 0.42, z - sd * 0.1], [1.2, 0.05, 0.03]); b.box(rubber, [x + 0.92, win1 - 0.21, z - sd * 0.1], [0.04, 0.42, 0.03]); b.box(rubber, [x - 0.3, win1 - 0.21, z - sd * 0.1], [0.04, 0.42, 0.03]); }
    // heater duct along the floor
    b.box(paint("#7a7e86", { metal: 0.3 }), [0, 0.22, z - sd * 0.15], [L, 0.44, 0.22]);
  }
  // ceiling light strips + handrails
  for (const sd of [-1, 1]) { b.box(paint("#f6f2e6", { emissive: "#fff6e0", emissiveIntensity: 0.6 }), [0, H - 0.02, sd * 1.05], [L - 1, 0.04, 0.32]); b.cyl(yel, [0, H - 0.42, sd * 0.95], 0.045, L - 0.6, 0.045, 8, [0, 0, Math.PI / 2]); }
  // vertical yellow poles (with a STOP button each)
  for (const [x, z] of [[2.3, -0.95], [-1.9, 0.95], [2.3, 0.95], [5.4, 0.95], [-6.4, 0.95]] as const) {
    b.cyl(yel, [x, H / 2, z], 0.05, H, 0.05, 10);
    b.box(paint("#2a5aa0"), [x, 1.62, z], [0.14, 0.2, 0.14]); b.cyl(paint("#d83a2a", { rough: 0.4 }), [x, 1.62, z + (z < 0 ? 0.08 : -0.08)], 0.06, 0.04, 0.06, 12, [Math.PI / 2, 0, 0]);
  }
  void metal;
}
/** forward-facing double seat (fabric seat + backrest, grey shell, yellow grab handle) */
function buildSeat(b: GeoBuilder, x: number, z: number, w = 1.6) {
  const shell = paint("#6a6e78", { rough: 0.6 }), fab = busFabric(), yel = paint("#f0b400", { rough: 0.45, raw: true });
  b.push([x, 0, z]);
  b.box(shell, [0, 0.32, 0], [0.7, 0.64, w * 0.9]);
  b.box(fab, [0.02, BUS.seatH, 0], [0.72, 0.14, w]);
  b.box(fab, [0.36, 1.25, 0], [0.16, 1.15, w], [0, 0, -0.08]);
  b.box(shell, [0.46, 1.25, 0], [0.06, 1.2, w], [0, 0, -0.08]);
  b.cyl(yel, [0.42, 1.92, 0], 0.04, w * 0.8, 0.04, 8, [Math.PI / 2, 0, 0]);
  b.pop();
}
/** side-facing bench along the window wall (Bruno + Wurst sit here) */
function buildBench(b: GeoBuilder, x0: number, x1: number) {
  const fab = busFabric(), shell = paint("#6a6e78", { rough: 0.6 }), z = -BUS.hw + 0.5;
  b.box(shell, [(x0 + x1) / 2, 0.32, z], [x1 - x0, 0.64, 0.66]);
  b.box(fab, [(x0 + x1) / 2, BUS.seatH, z + 0.02], [x1 - x0, 0.14, 0.74]);
  b.box(fab, [(x0 + x1) / 2, 1.0, -BUS.hw + 0.2], [x1 - x0, 0.62, 0.16], [-0.1, 0, 0]);
}

const RIGHT_ROW: HouseSpec[] = [
  { w: 10, floors: 2, style: "plain", wall: "#d8968a", roof: "#9a4a34", shutters: "#4f6a5a", seed: 41, shop: "metzgerei" },
  { w: 9, floors: 3, style: "fachwerk", wall: "#ece2c8", timber: "#4e3428", roof: "#8a4030", seed: 42 },
  { w: 10, floors: 2, style: "plain", wall: "#8fb0cc", roof: "#4a4a58", gable: true, seed: 43, shop: "buecher" },
  { w: 9.5, floors: 2, style: "fachwerk", wall: "#efe4c8", timber: "#7a3a2c", roof: "#9a4a34", seed: 44, shop: "baeckerei" },
  { w: 10, floors: 3, style: "plain", wall: "#e8b878", roof: "#a05a3a", shutters: "#5a6a8a", seed: 45 },
  { w: 9, floors: 2, style: "fachwerk", wall: "#ece2c8", timber: "#4e3428", roof: "#8a4030", seed: 46, shop: "blumen" },
  { w: 10.5, floors: 2, style: "plain", wall: "#9cc490", roof: "#7a4a3a", seed: 47, shop: "cafe" },
  { w: 9, floors: 3, style: "fachwerk", wall: "#e8d8b0", timber: "#4e3428", roof: "#9a4a34", seed: 48 },
];
/** the town passing by outside (moves +x at v u/s). lt = seconds since the shot started */
export const PassingTown: React.FC<{ lt: number; v?: number }> = ({ lt, v = 5.5 }) => {
  const off = (lt * v) % 79; // the 8 houses span ~78 units: wrap seamlessly
  const xs = useMemo(() => { let x = 0; return RIGHT_ROW.map((h) => { const c = x + h.w / 2; x += h.w; return c; }); }, []);
  return <group position={[0, -1.0, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -14]} material={paint("#6a6a70", { pattern: "stone" })}><planeGeometry args={[400, 30]} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, -8.2]} material={paint("#b0a898", { pattern: "stone" })}><planeGeometry args={[400, 4]} /></mesh>
    {[-1, 0].map((k) => <group key={k} position={[off + k * 79 - 30, 0, 0]}>
      {RIGHT_ROW.map((h, i) => <House key={i} spec={h} p={[xs[i] - 10, 0, -10.5]} />)}
      <Merged deps={[]} build={(b) => { for (let x = -6; x < 70; x += 13) buildLantern(b, x, -6.6, 4.6); }} />
      {[4, 30, 56].map((x) => <KitModel key={x} name="kenney-nature/tree_oak" p={[x, 0, -7.4]} s={6} sat={1.2} tint="#f4f0d8" />)}
    </group>)}
  </group>;
};

export const BusInterior: React.FC<{ stopOn?: boolean }> = ({ stopOn = true }) => <group>
  <Merged deps={[]} build={(b) => { buildShell(b); buildBench(b, -1.6, 2.0);
    for (const x of [3.4, 5.4]) buildSeat(b, x, -BUS.hw + 1.0);
    for (const x of [-3.6, -5.6, 3.4, 5.4]) buildSeat(b, x, BUS.hw - 1.0); }} />
  {/* ad cards above the windows */}
  {[-4.05, -1.35, 1.35, 4.05].map((x, i) => <mesh key={i} position={[x, 3.05, -BUS.hw + 0.02]} material={adCard(i)}><planeGeometry args={[1.9, 0.6]} /></mesh>)}
  {[-4.05, 1.35].map((x, i) => <mesh key={`b${i}`} position={[x, 3.05, BUS.hw - 0.02]} rotation={[0, Math.PI, 0]} material={adCard(i + 2)}><planeGeometry args={[1.9, 0.6]} /></mesh>)}
  {/* "Wagen hält" display at the front, STOP tags on the poles */}
  <mesh position={[-7.6, 3.0, 0]} rotation={[0, Math.PI / 2, 0]} material={haeltSign(stopOn)}><boxGeometry args={[1.8, 0.45, 0.12]} /></mesh>
  {[[2.3, -0.95], [-1.9, 0.95]].map(([x, z], i) => <mesh key={i} position={[x, 1.86, z + 0.06]} material={stopTag()}><planeGeometry args={[0.16, 0.16]} /></mesh>)}
</group>;

/** bus lighting: daylight outside + soft interior fill */
export const BusLights: React.FC = () => (getInputProps() as any).night ? <>
  {/* dark November morning: greenish fluorescent tubes inside, deep blue outside */}
  <hemisphereLight args={["#2a3a58", "#140f0a", 0.35]} />
  <pointLight position={[0, 3.0, 0.4]} intensity={7} distance={9} decay={1.4} color="#e6f4e8" />
  <pointLight position={[2.5, 3.0, 0.4]} intensity={4} distance={7} decay={1.5} color="#e6f4e8" />
  <pointLight position={[-1.5, 1.4, -2.6]} intensity={3} distance={6} decay={1.6} color="#ff9a40" />
  <GradientSky top="#05080f" mid="#132036" horizon="#3a3a48" r={260} />
</> : <>
  <hemisphereLight args={["#e8eeff", "#9a8a74", 1.25]} />
  <SunLight target={[0, 0, -10]} dir={[-6, 14, -10]} size={40} intensity={2.3} />
  <pointLight position={[0, 3.0, 0.4]} intensity={6} distance={9} decay={1.4} color="#fff0d8" />
  <TownSky seed={5} />
</>;
