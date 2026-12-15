// Extra KIT props for planned topics — owned by the street agent.
//   <BanknotePile />  money/economy videos: a heap of generic "euro-like" notes (no real currency design:
//                     plain colour bands, a big number and the word "GELD", no symbols, no EU stars, no portraits)
//   <MarketStall />   "a day in the past": medieval market stall (timber frame, striped cloth roof, crates, bread, apples)
// Both are merged geometry (few draw calls) and fully opaque.
import * as THREE from "three";
import React, { useMemo } from "react";
import { paint, wood, fabric } from "../materials";
import { GeoBuilder, V3, board, rng } from "./build";

const NOTE: Record<number, string> = { 5: "#9aa0a0", 10: "#c88a7a", 20: "#7a9ac0", 50: "#d8a060", 100: "#8ab08a", 200: "#c8b070" };
/** a generic banknote face (opaque) */
export const noteMat = (val: number) => board(`note|${val}`, 512, 256, (c, W, H) => {
  const col = NOTE[val] ?? "#9ab09a";
  c.fillStyle = "#efe8d8"; c.fillRect(0, 0, W, H);
  c.fillStyle = col; c.fillRect(0, 0, W, 60); c.fillRect(0, H - 40, W, 40);
  c.globalAlpha = 0.35; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(360, 140, 20 + i * 14, 0, 7); c.strokeStyle = col; c.lineWidth = 3; c.stroke(); } c.globalAlpha = 1;
  c.fillStyle = col; c.font = `900 120px "Inter", sans-serif`; c.textBaseline = "middle"; c.fillText(String(val), 30, 140);
  c.fillStyle = "#4a4a50"; c.font = `bold 34px "Inter", sans-serif`; c.fillText("GELD", 360, 140);
  c.strokeStyle = "#3a3a40"; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6);
});

/** a heap of notes + a few bundles. n = loose notes */
export const BanknotePile: React.FC<{ p?: V3; s?: number; n?: number; seed?: number; values?: number[] }> = ({ p = [0, 0, 0], s = 1, n = 70, seed = 4, values = [10, 20, 50, 100] }) => {
  const parts = useMemo(() => {
    const b = new GeoBuilder(); const r = rng(seed); const nw = 1.2, nh = 0.6;
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * 1.6, h = Math.max(0, 0.9 - rad * 0.55) * r() + i * 0.004;
      b.geo(noteMat(values[Math.floor(r() * values.length)]), new THREE.BoxGeometry(nw, 0.012, nh), [Math.cos(a) * rad, h + 0.01, Math.sin(a) * rad], [(r() - 0.5) * 0.5, r() * Math.PI, (r() - 0.5) * 0.5]);
    }
    for (let i = 0; i < 6; i++) { // banded bundles
      const a = (i / 6) * Math.PI * 2 + r(), rad = 0.4 + r() * 0.8, y = 0.25 + r() * 0.35, v = values[i % values.length];
      b.geo(noteMat(v), new THREE.BoxGeometry(nw, 0.22, nh), [Math.cos(a) * rad, y, Math.sin(a) * rad], [(r() - 0.5) * 0.3, r() * Math.PI, (r() - 0.5) * 0.3]);
      b.geo(paint("#e8e0c8"), new THREE.BoxGeometry(0.16, 0.235, nh + 0.02), [Math.cos(a) * rad, y, Math.sin(a) * rad], [0, 0, 0]);
    }
    return b.build();
  }, [n, seed, values.join(",")]);
  return <group position={p} scale={s}>{parts.map((x, i) => <mesh key={i} geometry={x.geo} material={x.mat} castShadow receiveShadow />)}</group>;
};

/** medieval market stall (≈ 4.5 x 2.6 footprint, 4.2 tall) */
export const MarketStall: React.FC<{ p?: V3; rot?: number; cloth?: string; seed?: number }> = ({ p = [0, 0, 0], rot = 0, cloth = "#8a5a4a", seed = 2 }) => {
  const parts = useMemo(() => {
    const b = new GeoBuilder(); const r = rng(seed);
    const post = wood("#6a4a30"), plank = wood("#8a6a44");
    const stripes = board(`stall-cloth|${cloth}`, 256, 64, (c, W, H) => { for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? "#e4dcc8" : cloth; c.fillRect((i * W) / 6, 0, W / 6, H); } });
    for (const x of [-2.1, 2.1]) for (const z of [-1.1, 1.1]) b.box(post, [x, z > 0 ? 1.7 : 2.1, z], [0.2, z > 0 ? 3.4 : 4.2, 0.2]);
    b.box(plank, [0, 1.3, 0.2], [4.5, 0.14, 2.0]);                // counter
    b.box(plank, [0, 0.65, 1.15], [4.4, 1.2, 0.08]);               // front board
    b.box(stripes, [0, 3.85, 0], [4.8, 0.08, 2.9], [-0.15, 0, 0]); // cloth roof
    b.box(stripes, [0, 3.45, 1.45], [4.8, 0.5, 0.05]);             // valance
    // goods: crates with apples, bread loaves, a sack
    const apple = paint("#b8584a"), bread = paint("#b0703a", { rough: 0.8 }), crate = wood("#9a7a4a");
    for (const cx of [-1.4, 0.1]) {
      b.box(crate, [cx, 1.55, 0.3], [1.1, 0.36, 0.8]);
      for (let i = 0; i < 10; i++) b.geo(cx < 0 ? apple : paint("#d0a040"), new THREE.SphereGeometry(0.14, 8, 6), [cx - 0.38 + (i % 5) * 0.19, 1.78 + Math.floor(i / 5) * 0.05, 0.12 + Math.floor(i / 5) * 0.3]);
    }
    for (let i = 0; i < 4; i++) b.geo(bread, new THREE.CapsuleGeometry(0.15, 0.35, 3, 8), [1.3 + (i % 2) * 0.3, 1.52, 0.0 + i * 0.22], [0, r() * 0.4, Math.PI / 2]);
    b.geo(fabric("#a89070"), new THREE.SphereGeometry(0.45, 10, 8), [2.6, 0.45, 0.9], [0, 0, 0], [1, 1.1, 1]);
    return b.build();
  }, [cloth, seed]);
  return <group position={p} rotation={[0, rot, 0]}>{parts.map((x, i) => <mesh key={i} geometry={x.geo} material={x.mat} castShadow receiveShadow />)}</group>;
};
