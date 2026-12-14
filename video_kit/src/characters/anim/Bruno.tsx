// <Bruno> — Character + the clip library pose + small cartoon FX (stars, dust, sweat, sneeze spray, !/? marks).
// All FX are opaque alpha-cut sprites (alphaTest, never `transparent`) so they take part in the
// normal/outline pass like the character (PLAYBOOK §21A). They live in the character's billboarded
// root frame, i.e. they always face the camera.
//
//   <Bruno t={t} pose={play([...], t)} position={[x, 0, z]} />      // or clip="walk" (local time = t)
import * as THREE from "three";
import React from "react";
import { Character } from "../Character";
import type { CharacterKind } from "../draw";
import { ClipName, ClipOpts, Pose, pose as clipPose, poseProps, REST } from "./bruno";

const cache = new Map<string, THREE.MeshBasicMaterial>();
function spriteMat(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  let m = cache.get(key);
  if (!m) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const c = cv.getContext("2d")!; draw(c);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    m = new THREE.MeshBasicMaterial({ map: tx, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false });
    m.color.setScalar(0.62); // unlit, brought down to the lit character brightness (stays under bloom)
    cache.set(key, m);
  }
  return m;
}
const starMat = () => spriteMat("star", 128, 128, (c) => {
  c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 26 : 58; c.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r); } c.closePath();
  c.fillStyle = "#ffd21e"; c.fill(); c.lineWidth = 9; c.lineJoin = "round"; c.strokeStyle = "#000"; c.stroke();
});
const puffMat = () => spriteMat("puff", 128, 128, (c) => {
  c.beginPath(); for (const [x, y, r] of [[64, 74, 40], [38, 78, 28], [90, 78, 28], [64, 50, 30]] as const) { c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2); }
  c.fillStyle = "#000"; c.fill();
  c.beginPath(); for (const [x, y, r] of [[64, 74, 40], [38, 78, 28], [90, 78, 28], [64, 50, 30]] as const) { c.moveTo(x + r - 7, y); c.arc(x, y, r - 7, 0, Math.PI * 2); }
  c.fillStyle = "#efe6d2"; c.fill();
});
const dropMat = (col = "#9fdcff") => spriteMat("drop" + col, 64, 96, (c) => {
  c.beginPath(); c.moveTo(32, 8); c.quadraticCurveTo(58, 56, 32, 86); c.quadraticCurveTo(6, 56, 32, 8); c.closePath();
  c.fillStyle = col; c.fill(); c.lineWidth = 7; c.strokeStyle = "#000"; c.lineJoin = "round"; c.stroke();
});
const markMat = (txt: string) => spriteMat("mark" + txt, 128, 160, (c) => {
  c.font = "900 140px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle";
  c.lineWidth = 16; c.strokeStyle = "#000"; c.lineJoin = "round"; c.strokeText(txt, 64, 86); c.fillStyle = "#ffd21e"; c.fillText(txt, 64, 86);
});
const cut = { cutout: true };

/** approximate head centre of a pose in the character's root frame (for FX placement) */
export function headPos(p: Pose): [number, number] {
  const LEAN_Y = 288 / 512;
  // head centre at rest ~ (0, 1.86); lean about the hips, nod, squash from the feet, roll about pivotY, root offset
  let x = 0, y = 1.86 + p.headY;
  const rl = (cx: number, cy: number, a: number) => { const dx = x - cx, dy = y - cy, c = Math.cos(a), s = Math.sin(a); x = cx + dx * c - dy * s; y = cy + dx * s + dy * c; };
  rl(0, LEAN_Y, p.lean);
  y *= p.squash;
  rl(0, p.pivotY, p.roll);
  return [x + p.dx, y + p.dy];
}

export type BrunoProps = {
  t: number; position: [number, number, number]; scale?: number; flip?: boolean; kind?: CharacterKind;
  /** a ready pose (e.g. from play()) ... */ pose?: Pose;
  /** ... or a single clip played at local time t - (start ?? 0) */ clip?: ClipName; start?: number; opts?: ClipOpts;
  noFx?: boolean;
};
export const Bruno: React.FC<BrunoProps> = ({ t, position, scale = 1, flip = false, kind = "bruno", pose, clip, start = 0, opts, noFx }) => {
  const p = pose ?? (clip ? clipPose(clip, t - start, opts) : { ...REST, fx: {} });
  const fx = noFx ? {} : p.fx;
  const [hx, hy] = headPos(p);
  const items: React.ReactNode[] = [];
  if (fx.stars && fx.stars > 0) for (let i = 0; i < 3; i++) {
    const a = t * 5 + i * (Math.PI * 2 / 3), s = 0.22 * fx.stars;
    items.push(<mesh key={"s" + i} position={[hx + Math.cos(a) * 0.5, hy + 0.52 + Math.sin(a) * 0.12, Math.sin(a) * 0.3 + 0.08]} rotation={[0, 0, a * 0.5]} material={starMat()} userData={cut}><planeGeometry args={[s, s]} /></mesh>);
  }
  if (fx.dust !== undefined && fx.dust >= 0 && fx.dust < 0.8) {
    const u = fx.dust / 0.8, s = 0.45 * Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5) * (1 - u * u);
    for (let i = 0; i < 4; i++) { const sd = i % 2 ? 1 : -1, far = i < 2 ? 1 : 0.55;
      items.push(<mesh key={"d" + i} position={[p.dx + sd * (0.35 + u * 0.75 * far), 0.12 + u * 0.12 * (2 - far), 0.12 + (i < 2 ? 0 : -0.05)]} material={puffMat()} userData={cut}><planeGeometry args={[s * far + 0.001, s * far + 0.001]} /></mesh>); }
  }
  if (fx.sweat && fx.sweat > 0) for (let i = 0; i < 2; i++) {
    const u = ((t * 2.2 + i * 0.5) % 1), sd = i ? 1 : -1;
    items.push(<mesh key={"w" + i} position={[hx + sd * (0.42 + u * 0.35), hy + 0.25 + u * 0.25 - u * u * 0.5, 0.1]} rotation={[0, 0, -sd * (0.6 + u)]} material={dropMat()} userData={cut}><planeGeometry args={[0.09 * (1 - u * 0.4), 0.135 * (1 - u * 0.4)]} /></mesh>);
  }
  if (fx.spray !== undefined && fx.spray >= 0 && fx.spray < 0.7) {
    const u = fx.spray / 0.7;
    for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3, r = 0.3 + u * 0.9 * (0.7 + (i % 3) * 0.15), s = 0.09 * (1 - u);
      items.push(<mesh key={"p" + i} position={[hx + Math.sin(a) * r, hy - 0.2 - Math.cos(a) * r * 0.35 + 0.15, 0.2]} material={dropMat("#e6f6ff")} userData={cut}><planeGeometry args={[s + 0.001, s * 1.4 + 0.001]} /></mesh>); }
  }
  if (fx.mark && fx.mark > 0) {
    const s = 0.42 * Math.min(1, fx.mark) * (1 + 0.15 * Math.sin(t * 9));
    items.push(<mesh key="m" position={[hx + 0.48, hy + 0.62, 0.12]} rotation={[0, 0, -0.15]} material={markMat(fx.markText || "!")} userData={cut}><planeGeometry args={[s * 0.8, s]} /></mesh>);
  }
  return <Character kind={kind} position={position} scale={scale} flip={flip} {...poseProps(p, t)}>{items}</Character>;
};
