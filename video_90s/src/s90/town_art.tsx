// ART base look: extra life on the market square (only with inputProps.art) — flower pots, market stalls,
// bunting, café tables, bin, bike, crates, pigeons. All opaque merged geometry, nothing see-through.
import * as THREE from "three";
import React from "react";
import { paint, wood } from "../materials";
import { GeoBuilder, V3, board } from "../kit/build";
import { MarketStall } from "../kit/props_extra";
import { buildBike } from "../kit/street";
import { Merged } from "./town_props";

const P = (c: string, o: any = {}) => paint(c, { raw: true, ...o });
const FL = ["#e0303a", "#f0c020", "#e85aa0", "#ff7a2a", "#9a5ae0"];

function pot(b: GeoBuilder, x: number, z: number, s = 1, seed = 1) {
  b.cyl(P("#b85a32"), [x, 0.45 * s, z], 0.55 * s, 0.9 * s, 0.4 * s, 14);
  b.cyl(P("#9a4a28"), [x, 0.92 * s, z], 0.6 * s, 0.1 * s, 0.6 * s, 14);
  b.geo(P("#3f8a36"), new THREE.IcosahedronGeometry(0.62 * s, 1), [x, 1.25 * s, z], [0, 0, 0], [1, 0.75, 1]);
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + seed, rr = 0.25 + (i % 3) * 0.14;
    b.geo(P(FL[(i + seed) % FL.length]), new THREE.IcosahedronGeometry(0.15 * s, 1), [x + Math.cos(a) * rr * s, (1.45 + (i % 2) * 0.12) * s, z + Math.sin(a) * rr * s]); }
}
function bin(b: GeoBuilder, x: number, z: number) {
  b.cyl(P("#2f7a3a"), [x, 0.55, z], 0.36, 1.1, 0.32, 14); b.cyl(P("#245e2c"), [x, 1.14, z], 0.4, 0.1, 0.4, 14);
  b.box(P("#c8c8c0", { metal: 0.5 }), [x, 0.6, z + 0.34], [0.5, 0.06, 0.06]);
}
function crates(b: GeoBuilder, x: number, z: number, rot: number) {
  b.push([x, 0, z], rot);
  const cr = wood("#b08850");
  for (const [cx, cy, c] of [[0, 0.3, "#e03a2a"], [0.95, 0.3, "#f09a20"], [0.45, 0.9, "#7ac03a"]] as [number, number, string][]) {
    b.box(cr, [cx, cy, 0], [0.9, 0.6, 0.7]);
    for (let i = 0; i < 6; i++) b.geo(P(c), new THREE.SphereGeometry(0.13, 10, 8), [cx - 0.28 + (i % 3) * 0.28, cy + 0.32, -0.15 + Math.floor(i / 3) * 0.3]);
  }
  b.pop();
}
function cafeTable(b: GeoBuilder, x: number, z: number, col: string) {
  const metal = P("#2a2a2e", { metal: 0.4, rough: 0.5 });
  b.cyl(P("#e8e4dc"), [x, 1.05, z], 0.6, 0.06, 0.6, 16); b.cyl(metal, [x, 0.52, z], 0.05, 1.0, 0.05, 6);
  for (const a of [0.4, 2.5, 4.3]) { const cx = x + Math.cos(a) * 1.0, cz = z + Math.sin(a) * 1.0;
    b.box(P(col), [cx, 0.62, cz], [0.5, 0.06, 0.5]); b.box(P(col), [cx + Math.cos(a) * 0.24, 0.95, cz + Math.sin(a) * 0.24], [0.5, 0.6, 0.06], [0, -a + Math.PI / 2, 0]);
    b.cyl(metal, [cx, 0.31, cz], 0.03, 0.62, 0.03, 5); }
  b.cyl(metal, [x, 1.9, z], 0.04, 1.8, 0.04, 6);
  const um = board(`parasol|${col}`, 128, 32, (c, W, H) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#f4f0e6" : col; c.fillRect((i * W) / 8, 0, W / 8, H); } });
  b.geo(um, new THREE.ConeGeometry(1.7, 0.7, 16, 1, true), [x, 2.95, z]);
}
function pigeon(b: GeoBuilder, x: number, z: number, a: number) {
  b.push([x, 0, z], a);
  b.geo(P("#8a8e9a"), new THREE.SphereGeometry(0.16, 10, 8), [0, 0.17, 0], [0, 0, 0], [1.4, 1, 1]);
  b.geo(P("#5a6a7a"), new THREE.SphereGeometry(0.09, 8, 6), [0.2, 0.3, 0]);
  b.geo(P("#e0a020"), new THREE.ConeGeometry(0.03, 0.08, 5), [0.3, 0.29, 0], [0, 0, -Math.PI / 2]);
  b.pop();
}
/** bunting: coloured pennants along a sagging line a→b */
function bunting(b: GeoBuilder, a: V3, c: V3, n = 22) {
  const line = P("#3a3a3a");
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n, tm = (t0 + t1) / 2, sag = (t: number) => -1.1 * 4 * t * (1 - t);
    const p0: V3 = [a[0] + (c[0] - a[0]) * t0, a[1] + (c[1] - a[1]) * t0 + sag(t0), a[2] + (c[2] - a[2]) * t0];
    const p1: V3 = [a[0] + (c[0] - a[0]) * t1, a[1] + (c[1] - a[1]) * t1 + sag(t1), a[2] + (c[2] - a[2]) * t1];
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2], L = Math.hypot(dx, dy, dz);
    const yaw = Math.atan2(-dz, dx), pitch = Math.atan2(dy, Math.hypot(dx, dz));
    b.box(line, [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2], [L, 0.03, 0.03], [0, yaw, pitch]);
    const sh = new THREE.Shape([new THREE.Vector2(-0.28, 0), new THREE.Vector2(0.28, 0), new THREE.Vector2(0, -0.62)]);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false });
    b.geo(P(FL[i % FL.length], { rough: 0.9 }), g, [a[0] + (c[0] - a[0]) * tm, a[1] + (c[1] - a[1]) * tm + sag(tm), a[2] + (c[2] - a[2]) * tm], [0, yaw, 0]);
  }
}

export const ArtClutter: React.FC = () => <>
  <Merged deps={[]} build={(b) => {
    pot(b, -3.1, 2.6, 1, 1); pot(b, 6.0, -0.4, 0.9, 3); pot(b, -2.9, -2.9, 1.1, 2); pot(b, 2.4, -3.4, 0.85, 4);
    bin(b, 5.7, 2.2);
    buildBike(b, 6.4, 0.9, 1.35, "#d03030", 0.12);
    crates(b, 8.6, -1.6, -0.4);
    cafeTable(b, -2.2, -10.2, "#c8282e"); cafeTable(b, 1.8, -10.6, "#2a5ab8");
    for (const [x, z, a] of [[-1.6, 4.6, 0.3], [-0.9, 5.3, 2.2], [3.2, 5.0, 4.0], [-4.2, 0.8, 1.0], [7.4, 3.4, 5.1]] as [number, number, number][]) pigeon(b, x, z, a);
    bunting(b, [-15.5, 6.4, -6], [15.5, 6.6, -7]); bunting(b, [-15.5, 6.0, -12], [15.5, 6.2, -11.5]);
  }} />
  <MarketStall p={[8.0, 0, -4.6]} rot={-0.35} cloth="#d02a2a" seed={3} />
  <MarketStall p={[-7.0, 0, -4.4]} rot={0.4} cloth="#2a6ad0" seed={5} />
</>;
