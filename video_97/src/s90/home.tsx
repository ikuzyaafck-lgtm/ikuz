// 90s home: bedroom ("room") + kitchen ("kitchen") — agent A ONLY.
// Built from the APARTMENT KIT (home_kit.tsx: shell/windows/doors/light, home_furniture.tsx: furniture + 90s art)
// and the clip additions (clips_home.ts). All action is driven by the shot-local time
//   lt = (t - shot.from) / (shot.to - shot.from) * NOMINAL[shot.id]
// so the lead can retime shots to the voice without touching this file.
import * as THREE from "three";
import React, { useMemo } from "react";
import { setGroups, setOrigin, billboards } from "../shared/registry";
import { SHOTS, Shot, clamp } from "../shared/timeline";
import { Bruno } from "../characters/anim/Bruno";
import { Wurst } from "../characters/wurst/Wurst";
import { chain, clipAt } from "../characters/wurst/anim";
import type { Pose } from "../characters/anim/bruno";
import { board } from "../kit/build";
import { paint } from "../materials";
import { Built, HM, RoomShell, RoomLight, RoomSpec, V3 } from "./home_kit";
import * as F from "./home_furniture";
import { HCLIPS, handPos, playH, seat, w_pop_up, w_sniff, wurstHead } from "./clips_home";

export const HAZE: Record<string, number> = { room: 0.0, kitchen: 0.0 };
export const FOG: Record<string, THREE.Fog | null> = { room: null, kitchen: null };

/** nominal shot lengths (s) the choreography was written for */
const NOMINAL: Record<string, number> = { cold: 2, hook: 4.4, pager: 7.4, kitchen: 4.4 } // = final VO shot lengths;
const MY = ["cold", "hook", "pager", "kitchen"];
/** active home shot for a set at time t + local nominal seconds */
function local(set: string, t: number): { id: string; lt: number } | null {
  const list = SHOTS.filter((s) => s.set === set && MY.includes(s.id));
  if (!list.length) return null;
  const s: Shot = list.find((x) => t >= x.from && t < x.to) ?? list.reduce((a, b) => (Math.abs(t - (a.from + a.to) / 2) < Math.abs(t - (b.from + b.to) / 2) ? a : b));
  return { id: s.id, lt: clamp((t - s.from) / (s.to - s.from), -0.2, 1.2) * NOMINAL[s.id] };
}

const Root: React.FC<{ id: string; children?: React.ReactNode }> = ({ id, children }) => { const o = setOrigin(id);
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set(id, g); }}>{children}</group>; };

// ------------------------------------------------------------------ hand-held / FX sprites (opaque alpha-cut, lit like the characters)
const sprCache = new Map<string, THREE.MeshStandardMaterial>();
function sprite(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, glowK = 0.08) {
  let m = sprCache.get(key);
  if (!m) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!, w, h);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    m = new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: new THREE.Color("#ffffff"), emissiveIntensity: glowK, roughness: 1, metalness: 0, alphaTest: 0.5, side: THREE.DoubleSide });
    sprCache.set(key, m);
  }
  return m;
}
const ink = (c: CanvasRenderingContext2D, lw: number) => { c.lineWidth = lw; c.strokeStyle = "#000"; c.lineJoin = "round"; c.lineCap = "round"; };
/** the pager: chunky cartoon pager, LCD with 2 lines (readable in a phone-size close-up) */
const pagerMat = (lines: [string, string], lit: boolean) => sprite(`pager|${lines.join("/")}|${lit}`, 1024, 640, (c, W, H) => {
  ink(c, 22); c.fillStyle = "#2e3038"; c.beginPath(); c.roundRect(16, 16, W - 32, H - 32, 70); c.fill(); c.stroke();
  c.fillStyle = "#454852"; c.beginPath(); c.roundRect(40, 40, W - 80, 60, 30); c.fill();
  // LCD
  const lx = 70, ly = 120, lw = W - 140, lh = 330;
  c.fillStyle = "#15161a"; c.beginPath(); c.roundRect(lx - 14, ly - 14, lw + 28, lh + 28, 24); c.fill();
  c.fillStyle = lit ? "#b8e070" : "#94a87a"; c.beginPath(); c.roundRect(lx, ly, lw, lh, 14); c.fill();
  c.fillStyle = "rgba(0,0,0,0.08)"; for (let y = ly; y < ly + lh; y += 8) c.fillRect(lx, y, lw, 3);
  c.fillStyle = "#16220e"; c.textAlign = "center"; c.textBaseline = "middle";
  const fit = (s: string, size: number) => { let k = size; c.font = `bold ${k}px "DejaVu Sans Mono", monospace`; while (c.measureText(s).width > lw - 40 && k > 20) { k -= 2; c.font = `bold ${k}px "DejaVu Sans Mono", monospace`; } };
  fit(lines[0], 104); c.fillText(lines[0], W / 2, ly + 95); fit(lines[1], 104); c.fillText(lines[1], W / 2, ly + 235);
  c.fillRect(lx + 20, ly + 14, 40, 18); c.fillRect(lx + lw - 70, ly + 14, 50, 18); // tiny status icons
  // buttons
  for (const [x, col] of [[250, "#8a8c96"], [512, "#e8463a"], [774, "#8a8c96"]] as const) { c.fillStyle = col; ink(c, 12); c.beginPath(); c.roundRect(x - 90, 500, 180, 70, 35); c.fill(); c.stroke(); }
}, lit ? 0.35 : 0.1);
const cassetteSprite = () => sprite("cas-hand", 512, 330, (c, W, H) => {
  ink(c, 18); c.fillStyle = "#2a2a30"; c.beginPath(); c.roundRect(12, 12, W - 24, H - 24, 22); c.fill(); c.stroke();
  c.fillStyle = "#f2ead8"; c.fillRect(46, 40, W - 92, 170); c.fillStyle = "#e85a3a"; c.fillRect(46, 40, W - 92, 40);
  c.fillStyle = "#1a2a7a"; c.font = "italic bold 60px 'DejaVu Sans'"; c.textAlign = "center"; c.fillText("MIX 97", W / 2, 168);
  c.fillStyle = "#555"; c.beginPath(); c.roundRect(150, 228, 212, 66, 12); c.fill(); c.fillStyle = "#eee"; c.beginPath(); c.arc(205, 261, 20, 0, 7); c.arc(307, 261, 20, 0, 7); c.fill();
  c.fillStyle = "#7a4a2a"; c.fillRect(225, 252, 62, 18);
});
/** brown tape loops tangled round Wurst's head/ears */
const tapeSprite = () => sprite("tape-tangle", 512, 512, (c) => {
  const loops: [number, number, number, number, number][] = [[256, 230, 150, 70, 0.3], [230, 270, 120, 90, -0.6], [300, 250, 90, 140, 0.9], [200, 330, 70, 120, 0.2], [330, 340, 110, 60, -0.3]];
  for (const pass of [0, 1]) for (const [x, y, a, b, r] of loops) { c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); c.ellipse(0, 0, a, b, 0, 0.2, 6.0); if (pass === 0) { ink(c, 26); c.stroke(); } else { c.lineWidth = 12; c.strokeStyle = "#7a4426"; c.stroke(); } c.restore(); }
  c.beginPath(); c.moveTo(330, 400); c.bezierCurveTo(380, 450, 420, 420, 470, 490); ink(c, 26); c.stroke(); c.lineWidth = 12; c.strokeStyle = "#7a4426"; c.stroke();
});
const buzzSprite = () => sprite("buzz", 256, 256, (c) => {
  for (const pass of [0, 1]) for (const r of [70, 110]) { c.beginPath(); c.arc(128, 128, r, -0.6, 0.6); if (pass === 0) ink(c, 22); else { c.lineWidth = 10; c.strokeStyle = "#ffe23a"; } c.stroke(); c.beginPath(); c.arc(128, 128, r, Math.PI - 0.6, Math.PI + 0.6); if (pass === 0) ink(c, 22); else { c.lineWidth = 10; c.strokeStyle = "#ffe23a"; } c.stroke(); }
}, 0.4);
const noteSprite = (k: number) => sprite(`note${k}`, 160, 200, (c) => {
  c.font = "bold 170px 'DejaVu Sans'"; c.textAlign = "center"; c.textBaseline = "middle"; ink(c, 16); const s = k % 2 ? "♪" : "♫";
  c.strokeText(s, 80, 105); c.fillStyle = k % 3 === 0 ? "#ffd23a" : "#f2f2f2"; c.fillText(s, 80, 105);
}, 0.25);

/** camera-facing group at `position` (same yaw as a character standing there) */
const Facing: React.FC<{ position: V3; scale?: number; flip?: boolean; children?: React.ReactNode }> = ({ position, scale = 1, flip = false, children }) => (
  <group position={position} scale={[scale * (flip ? -1 : 1), scale, scale]} ref={(g) => { if (g) { g.userData.billboard = true; billboards.add(g); } }}>{children}</group>
);
const cut = { cutout: true };
const Spr: React.FC<{ m: THREE.Material; p: V3; w: number; h: number; r?: number }> = ({ m, p, w, h, r = 0 }) => (
  <mesh position={p} rotation={[0, 0, r]} material={m} userData={cut} castShadow><planeGeometry args={[w, h]} /></mesh>);

/** Bruno + a prop in one hand */
const BrunoH: React.FC<{ t: number; pose: Pose; position: V3; prop?: { m: THREE.Material; side: 1 | -1; w: number; h: number; off?: [number, number]; r?: number } }> = ({ t, pose, position, prop }) => {
  let pr: React.ReactNode = null;
  if (prop) { const [hx, hy] = handPos(pose, prop.side, t); pr = <Facing position={position}><Spr m={prop.m} p={[hx + (prop.off?.[0] ?? 0), hy + (prop.off?.[1] ?? 0), 0.1]} w={prop.w} h={prop.h} r={prop.r} /></Facing>; }
  return <><Bruno t={t} pose={pose} position={position} />{pr}</>;
};

// ------------------------------------------------------------------ animated bits
const LavaLamp: React.FC<{ p: V3; t: number; s?: number }> = ({ p, t, s = 1 }) => (
  <group position={p} scale={s}>
    <Built id="lava-base" build={(b) => F.lavaLampBase(b, [0, 0, 0])} />
    <mesh position={[0, 0.48, 0]} material={F.lavaGlass()}><cylinderGeometry args={[0.055, 0.12, 0.5, 16]} /></mesh>
    {[0, 1, 2].map((i) => { const y = 0.3 + 0.18 * (1 + Math.sin(t * (0.5 + i * 0.23) + i * 2)); return <mesh key={i} position={[0.02 * Math.sin(i * 3 + t), y, 0.03]} material={F.lavaWax()} scale={[1, 1.3 + 0.2 * Math.sin(t + i), 1]}><sphereGeometry args={[0.045 - i * 0.008, 12, 10]} /></mesh>; })}
  </group>
);

// ================================================================== BEDROOM
export const ROOM: RoomSpec = {
  w: 6.2, d: 5.4, h: 3.6, floor: "carpet", floorColor: "#76808e", wall: "#ece4d2",
  walls: { back: [{ kind: "window", at: 1.7, w: 1.6, opts: { blinds: 0.42, slat: 0.3, curtains: true } }], left: [{ kind: "door", at: -1.7, open: 0, leaf: "white" }] },
};
const BED = { at: [-0.95, 0, -2.68] as V3, len: 2.85, wid: 2.0, top: 0.62 };
const NS: V3 = [0.48, 0, -2.36];
const PAGER_LINES: [string, string] = ["BRUNNEN 17 UHR", "KOMM ALLEIN"];

const RoomStatic: React.FC = () => (
  <>
    <RoomShell id="room" spec={ROOM} />
    <Built id="room-furn" build={(b) => {
      F.bed(b, BED.at, 0, BED); F.bedding(b, BED.at, 0, { ...BED, z0: 0.5 });
      F.nightstand(b, NS, 0); F.clockRadio(b, [NS[0] + 0.12, 0.8, NS[2] - 0.08], -0.25, "6:58");
      F.cassette(b, [NS[0] - 0.12, 0.813, NS[2] - 0.12], [0, 0.5, 0], "HITS 3", "#3a6ac8");
      F.wardrobe(b, [-2.68, 0, 0.0], Math.PI / 2, { w: 1.7 });
      F.desk(b, [2.65, 0, -0.75], -Math.PI / 2, { w: 1.9 });
      F.crtTV(b, [2.68, 1.05, -1.25], -Math.PI / 2 - 0.45, 0.9);
      F.deskStuff(b, [2.55, 1.05, -0.35], -Math.PI / 2 + 0.2);
      F.chair(b, [1.85, 0, -0.65], Math.PI / 2 + 0.3);
      F.cassetteTower(b, [2.85, 0, -2.45], -0.55, 1.95);
      F.boombox(b, [-0.25, 0, 0.8], -0.12);
      F.wallShelf(b, [-0.95, 2.35, -2.7], 0, 1.3);
      F.poster(b, F.bandPoster(), [-2.45, 2.15, -2.69], 0, 0.95, 1.33, 0.03);
      F.poster(b, F.dolphinPoster(), [-3.09, 2.05, -1.55], Math.PI / 2, 0.85, 1.13, -0.04);
      F.ceilingLamp(b, [0.0, 3.6, -0.4], 0.5, "#e8c8e0");
    }} />
  </>
);

const RoomSet: React.FC<{ t: number }> = ({ t }) => {
  const L = local("room", t);
  const id = L?.id ?? "cold", lt = L?.lt ?? 0;
  let bruno: React.ReactNode, wurst: React.ReactNode, extra: React.ReactNode = null;
  // pager on the nightstand (cold) — buzzes
  const buzz = id === "cold" && lt > 1.35;
  const jit = buzz ? Math.sin(t * 90) * 0.012 : 0;
  const nsPager = id === "cold" ? <group position={[NS[0] - 0.14 + jit, 0.83, NS[2] + 0.12]} rotation={[-Math.PI / 2 + 0.25, 0, 0.3 + jit * 4]}>
    <mesh material={pagerMat(PAGER_LINES, buzz)} userData={cut}><planeGeometry args={[0.32, 0.2]} /></mesh></group> : null;
  if (id === "cold") {
    const pose = HCLIPS.wake_grab.pose(clamp(lt, 0, 2), {});
    const grabbed = lt > 0.86;
    bruno = <BrunoH t={t} pose={pose} position={[-0.85, 0.06, -2.02]} prop={grabbed ? { m: cassetteSprite(), side: 1, w: 0.42, h: 0.27, off: [0.06, 0.06], r: -0.25 } : undefined} />;
    const wl = lt - 0.95, wp = wl < 0 ? { ...w_pop_up(0), y: -0.8 } : w_pop_up(wl);
    const [hx, hy] = wurstHead(wp);
    wurst = <><Wurst position={[-1.6, 0.8, -0.7]} scale={1.15} pose={wp} clock={t} />
      <Facing position={[-1.6, 0.8, -0.7]} scale={1.15}><Spr m={tapeSprite()} p={[hx - 0.02, hy + 0.02, 0.09]} w={0.5} h={0.5} r={0.1 * Math.sin(t * 8)} /></Facing></>;
    extra = <>{nsPager}
      {!grabbed && <Built id="ns-cas" build={(b) => F.cassette(b, [NS[0] - 0.2, 0.815, NS[2] + 0.02], [0, -0.3, 0], "MIX 97")} />}
      {buzz && <Facing position={[NS[0] - 0.14, 0.95, NS[2] + 0.12]}><Spr m={buzzSprite()} p={[0, 0, 0]} w={0.5 + 0.08 * Math.sin(t * 40)} h={0.5} /></Facing>}</>;
  } else {
    const seatP: V3 = [-0.6, 0.42, -0.08]; // sitting ON the bed foot (legs hidden behind the duvet)
    if (id === "hook") {
      const pose = playH([["stare", 0, 0.5, { seat: true }], ["look", 0.5, 1.55, { side: -1, seat: true }], ["look", 1.55, 2.5, { side: 1, seat: true }], ["point", 2.5, 3.55, { side: 1, seat: true, speed: 1.3 }], ["look_down", 3.55, 4.8, { side: 1, seat: true }]], lt);
      bruno = <BrunoH t={t} pose={pose} position={seatP} />;
      const wa = chain([{ clip: w_sniff, dur: 2.4 }, { clip: "tail_wag", dur: 0.9 }, { clip: "head_tilt", dur: 2.3 }]);
      wurst = <Wurst position={[1.02, 0, 1.0]} scale={1.15} pose={wa(Math.max(0, lt))} clock={t} flip />;
    } else { // pager — VO: "Deine Hand sucht das Handy" 0.06 · "Kein Handy." 1.5 · "Nur ein Pager." 2.4 · "Und eine Nachricht:" 3.54 · "Am Brunnen. 17 Uhr. Komm allein." 4.84–7.3
      const held = lt > 2.62;
      let pose = playH([["pocket_pat", 0, 1.3, { seat: true }], ["look", 1.3, 2.3, { side: 1, seat: true }], ["grab_side", 2.3, 3.05, { side: -1, seat: true }],
        ["pager_swipe", 3.05, 4.95, { seat: true }], ["pager_read", 4.95, 8, { seat: true }]], lt);
      if (lt > 6.7) pose = { ...pose, expression: "stunned", fx: { mark: 1, markText: "?" } };
      bruno = <BrunoH t={t} pose={pose} position={seatP} prop={held ? { m: pagerMat(PAGER_LINES, true), side: -1, w: 0.54, h: 0.3375, off: lt < 3.05 ? [0, -0.04] : [0.05, 0.0] } : undefined} />;
      if (!held) extra = <group position={[-1.2, 0.85, 0.02]} rotation={[-Math.PI / 2, 0, 0.4]}><mesh material={pagerMat(PAGER_LINES, lt > 2.0)} userData={cut}><planeGeometry args={[0.32, 0.2]} /></mesh></group>;
      const wa = chain([{ clip: "idle", dur: 1.5 }, { clip: "head_tilt", dur: 2.3 }, { clip: "head_tilt", dur: 2.3 }, { clip: "idle", dur: 2 }]);
      wurst = <Wurst position={[-1.75, 0.81, -0.35]} scale={1.15} pose={wa(Math.max(0, lt))} clock={t} />;
    }
  }
  return <>{bruno}{wurst}{extra}</>;
};

// ================================================================== KITCHEN
export const KITCHEN: RoomSpec = {
  w: 6.0, d: 5.0, h: 3.6, floor: "tiles", floorColor: "#b89a78", wall: "#efe6cf",
  walls: { back: [{ kind: "window", at: 0.45, w: 1.4, opts: { halfCurtain: true, outside: "yard_morning" } }], right: [{ kind: "door", at: 1.9, w: 1.2, open: 0.0 }] },
  tiles: [["right", -2.5, 0.75, 1.36, 2.42]],
};
const KitchenStatic: React.FC = () => (
  <>
    <RoomShell id="kitchen" spec={KITCHEN} />
    <Built id="kitchen-furn" build={(b) => {
      F.eckbank(b, [-3.0, 0, -2.5], 0, { a: 2.35, c: 2.0 });
      F.kitchenTable(b, [-1.85, 0, -1.5], 0, { w: 1.6, d: 1.1 });
      F.chair(b, [-1.85, 0, -0.6], Math.PI, HM.oak(), F.cushionMat());
      F.kitchenRow(b, [3.0, 0, -2.5], -Math.PI / 2, { len: 3.25, sinkAt: 1.2, stoveAt: 2.6 });
      F.coffeeMachine(b, [2.55, 1.33, -2.0], -Math.PI / 2 - 0.5, 1.15);
      F.fridge(b, [-2.55, 0, 1.35], Math.PI / 2, 2.6);
      F.kitchenRadio(b, [0.55, 1.3, -2.5], 0.12, 0.9);
      F.wallCalendar(b, [-0.62, 2.2, -2.5], 0, 1.0);
      F.wallClock(b, [-1.9, 2.85, -2.5]);
      F.ceilingLamp(b, [-1.85, 3.6, -1.5], 0.9, "#e8d6b0");
      // on the table: mug + sugar bowl + bread basket
      b.cyl(paint("#e8e0cc"), [-1.45, 1.08, -1.35], 0.07, 0.14, 0.065, 14).cyl(paint("#3a5a9a"), [-2.0, 1.06, -1.6], 0.09, 0.1, 0.07, 14);
      b.cyl(paint("#b08050", { pattern: "wood" }), [-2.2, 1.07, -1.25], 0.2, 0.12, 0.16, 16).box(paint("#d8a860"), [-2.2, 1.13, -1.25], [0.22, 0.06, 0.12]);
    }} />
    <Built id="kitchen-note" build={(b) => F.fridgeNote(b, [-2.1, 1.75, 1.2], Math.PI / 2)} />
  </>
);
const KitchenSet: React.FC<{ t: number }> = ({ t }) => {
  const L = local("kitchen", t); const lt = L?.lt ?? 0;
  const pose = playH([["look", 0, 1.2, { side: -1 }], ["idle", 1.2, 2.45], ["phone_photo", 2.45, 3.85, { side: -1, speed: 1.35 }], ["shrug", 3.85, 6, { speed: 1.2 }]], lt);
  // VO: "Samstag. 1997." 0.06–2.5 (calendar) · "Ein Foto davon?" 2.68 (empty hand up) · "Womit denn?" 3.72 (palm stare → shrug)
  const wa = chain([{ clip: "tail_wag", dur: 1.4 }, { clip: "idle", dur: 1.3 }, { clip: "head_tilt", dur: 2.3 }]);
  // radio playing: notes drift up
  const notes = [0, 1, 2].map((i) => { const u = ((t * 0.55 + i / 3) % 1); return <Facing key={i} position={[0.55 + 0.15 * Math.sin(u * 6 + i), 1.75 + u * 0.9, -2.35]}><Spr m={noteSprite(i)} p={[0, 0, 0]} w={0.17 * (1 - 0.3 * u)} h={0.21 * (1 - 0.3 * u)} r={0.3 * Math.sin(t * 3 + i)} /></Facing>; });
  return <>
    <BrunoH t={t} pose={pose} position={[0.25, 0, -1.55]} />
    <Wurst position={[-1.3, 0.72, -2.1]} scale={1.15} pose={wa(Math.max(0, lt))} clock={t} />
    {notes}
  </>;
};

// ================================================================== export
export const HomeSets: React.FC<{ t: number }> = ({ t }) => {
  void useMemo;
  return (<>
    <Root id="room">
      <RoomStatic />
      <RoomLight target={[0, 1, -0.6]} sunFrom={[-2.2, 5.5, -9]} sun={2.8} hemi={0.85} front={0.75} size={6} />
      <LavaLamp p={[2.75, 1.05, -0.05]} t={t} s={1.15} />
      <RoomSet t={t} />
    </Root>
    <Root id="kitchen">
      <KitchenStatic />
      <RoomLight target={[0, 1, -0.8]} sunFrom={[2.2, 5.5, -9]} sun={2.6} hemi={0.9} front={0.75} size={6} />
      <KitchenSet t={t} />
    </Root>
  </>);
};
void clipAt; void board;
