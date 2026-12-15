// 1997 long — agent "home2" ONLY. Sets: "living" (Wohnzimmer: Schrankwand, Röhren-TV, Sofa) and "study"
// (Papas Arbeitszimmer: beiger PC, Modem). Shots: teletext, dogshow, tvguide, pager (living) · pc, modem (study).
// All action is driven by the shot-local NOMINAL time lt (home2_time.ts) and key beats can follow the VO words (beat()).
import * as THREE from "three";
import React, { useMemo } from "react";
import { setGroups, setOrigin, billboards } from "../shared/registry";
import { clamp } from "../shared/timeline";
import { todAt, light } from "../shared/tod";
import { Bruno, headPos } from "../characters/anim/Bruno";
import { Wurst } from "../characters/wurst/Wurst";
import { chain, clipAt } from "../characters/wurst/anim";
import type { WurstPose } from "../characters/wurst/anim";
import type { Pose } from "../characters/anim/bruno";
import type { CharacterKind } from "../characters/draw";
import { board } from "../kit/build";
import { paint } from "../materials";
import { Built, HM, RoomShell, RoomSpec, V3, raufaser, panel } from "../s90/home_kit";
import * as F from "../s90/home_furniture";
import { handPos, w_sniff, wurstHead } from "../s90/clips_home";
import * as X from "./home2_props";
import { BCLIPS, play2, readMag, press, reach, w_sit, w_hypno, w_salute, w_howl, w_jolt, w_nod, w_ears_down, w_lie } from "./home2_clips";
import { beat, local } from "./home2_time";

export const HAZE: Record<string, number> = { living: 0.0, study: 0.0 };
export const FOG: Record<string, THREE.Fog | null> = { living: null, study: null };

const Root: React.FC<{ id: string; children?: React.ReactNode }> = ({ id, children }) => { const o = setOrigin(id);
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set(id, g); }}>{children}</group>; };

// ------------------------------------------------------------------ helpers
const Facing: React.FC<{ position: V3; scale?: number; children?: React.ReactNode }> = ({ position, scale = 1, children }) => (
  <group position={position} scale={[scale, scale, scale]} ref={(g) => { if (g) { g.userData.billboard = true; billboards.add(g); } }}>{children}</group>);
const cut = { cutout: true };
const Spr: React.FC<{ m: THREE.Material; p: V3; w: number; h: number; r?: number }> = ({ m, p, w, h, r = 0 }) => (
  <mesh position={p} rotation={[0, 0, r]} material={m} userData={cut} castShadow><planeGeometry args={[w, h]} /></mesh>);
/** FX sprite floating in the world, facing the camera */
const Fx: React.FC<{ m: THREE.Material; p: V3; w: number; h: number; r?: number }> = ({ m, p, w, h, r }) => <Facing position={p}><Spr m={m} p={[0, 0, 0]} w={w} h={h} r={r} /></Facing>;
type Prop = { m: THREE.Material; side: 1 | -1; w: number; h: number; off?: [number, number]; r?: number };
/** Bruno (or an extra in his rig) + props in hand + head-attached FX */
const Guy: React.FC<{ t: number; pose: Pose; p: V3; props?: Prop[]; head?: { m: THREE.Material; off: [number, number, number]; w: number; h: number; r?: number }[]; kind?: CharacterKind; scale?: number }> = ({ t, pose, p, props = [], head = [], kind = "bruno", scale = 1 }) => {
  const [hx, hy] = headPos(pose);
  return <>
    <Bruno t={t} pose={pose} position={p} kind={kind} scale={scale} />
    {(props.length > 0 || head.length > 0) && <Facing position={p} scale={scale}>
      {props.map((pr, i) => { const [x, y] = handPos(pose, pr.side, t); return <Spr key={i} m={pr.m} p={[x + (pr.off?.[0] ?? 0), y + (pr.off?.[1] ?? 0), 0.1 + i * 0.01]} w={pr.w} h={pr.h} r={pr.r} />; })}
      {head.map((h, i) => <Spr key={"h" + i} m={h.m} p={[hx + h.off[0], hy + h.off[1], h.off[2]]} w={h.w} h={h.h} r={h.r} />)}
    </Facing>}
  </>;
};
/** Wurst + head-attached sprites (police cap) */
const Dog: React.FC<{ t: number; pose: WurstPose; p: V3; flip?: boolean; scale?: number; head?: { m: THREE.Material; off: [number, number]; w: number; h: number; r?: number }[] }> = ({ t, pose, p, flip = false, scale = 1.15, head = [] }) => {
  const [hx, hy] = wurstHead(pose); const sx = flip ? -1 : 1;
  return <>
    <Wurst position={p} scale={scale} pose={pose} clock={t} flip={flip} />
    {head.length > 0 && <Facing position={p} scale={scale}>{head.map((h, i) => <Spr key={i} m={h.m} p={[sx * (hx + h.off[0]), hy + h.off[1], 0.12]} w={h.w} h={h.h} r={sx * (h.r ?? 0)} />)}</Facing>}
  </>;
};
const hide = (p: WurstPose): WurstPose => ({ ...p, cap: "off", capPos: [0, -4], capRot: 0 });

// ------------------------------------------------------------------ light (time-of-day aware interior)
/** sun through the window (shadow-casting), sky fill, warm bounce, soft front fill. Colours follow tod light(ph). */
const Light2: React.FC<{ t: number; target: V3; sunFrom: V3; sun?: number; hemi?: number; front?: number; size?: number; lamp?: V3 }> = ({ t, target, sunFrom, sun = 2.6, hemi = 0.9, front = 0.75, size = 7, lamp }) => {
  const L = light(todAt(t));
  const sunL = useMemo(() => { const l = new THREE.DirectionalLight("#ffe0b0", sun); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; l.shadow.radius = 2.5;
    const c = l.shadow.camera as THREE.OrthographicCamera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 0.5; c.far = 60; c.updateProjectionMatrix(); return l; }, [size]); // eslint-disable-line react-hooks/exhaustive-deps
  const frontL = useMemo(() => new THREE.DirectionalLight("#fff1dc", front), []); // eslint-disable-line react-hooks/exhaustive-deps
  sunL.color.copy(L.interiorWindow).lerp(L.sunColor, 0.5); sunL.intensity = sun * (L.sunInt / 3.6);
  frontL.color.set("#fff1dc").lerp(L.interiorWindow, 0.3); frontL.intensity = front;
  const sky = new THREE.Color("#fff2de").lerp(L.hemiSky, 0.25), gnd = new THREE.Color("#8a6a54").lerp(L.hemiGround, 0.3);
  const sp: V3 = [target[0] + sunFrom[0], target[1] + sunFrom[1], target[2] + sunFrom[2]];
  return <>
    <primitive object={sunL} position={sp} /><primitive object={sunL.target} position={target} />
    <primitive object={frontL} position={[target[0] + 2, target[1] + 5, target[2] + 9]} /><primitive object={frontL.target} position={target} />
    <hemisphereLight args={[sky, gnd, hemi]} />
    <pointLight args={[new THREE.Color("#ffcf9a").lerp(L.interiorWindow, 0.3), 3.3, 9, 1.6]} position={[target[0], target[1] + 1.2, target[2] + 1.5]} />
    {lamp && <pointLight args={["#ffd8a0", 2.2, 6, 1.6]} position={lamp} />}
  </>;
};

// ------------------------------------------------------------------ small boards
const clockFaceBare = () => board("h2-clockface", 256, 256, (c, W) => {
  c.fillStyle = "#f6f0e2"; c.beginPath(); c.arc(W / 2, W / 2, 124, 0, 7); c.fill(); c.lineWidth = 14; c.strokeStyle = "#2a2a30"; c.stroke();
  c.fillStyle = "#222"; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.fillRect(W / 2 + Math.sin(a) * 96 - 4, W / 2 - Math.cos(a) * 96 - 10, 8, 20); }
  c.font = "bold 30px 'DejaVu Sans'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("12", W / 2, 50); c.fillText("6", W / 2, W - 50); c.fillText("3", W - 50, W / 2); c.fillText("9", 50, W / 2);
});
const WallClock: React.FC<{ p: V3; r?: number; hh: number; mm: number; s?: number }> = ({ p, r = 0, hh, mm, s = 1 }) => {
  const ha = -((hh % 12) + mm / 60) * Math.PI / 6, ma = -mm * Math.PI / 30; const m = paint("#1a1a20");
  return <group position={p} rotation={[0, r, 0]} scale={s}>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]} material={paint("#2a2a30")} castShadow><cylinderGeometry args={[0.4, 0.4, 0.06, 32]} /></mesh>
    <mesh position={[0, 0, 0.062]} material={clockFaceBare()}><circleGeometry args={[0.37, 32]} /></mesh>
    <group position={[0, 0, 0.075]} rotation={[0, 0, ha]}><mesh position={[0, 0.1, 0]} material={m}><boxGeometry args={[0.04, 0.22, 0.012]} /></mesh></group>
    <group position={[0, 0, 0.085]} rotation={[0, 0, ma]}><mesh position={[0, 0.14, 0]} material={m}><boxGeometry args={[0.025, 0.3, 0.012]} /></mesh></group>
    <mesh position={[0, 0, 0.095]} material={paint("#c8281e")}><circleGeometry args={[0.03, 12]} /></mesh>
  </group>;
};

// ================================================================== LIVING ROOM
export const LIV: RoomSpec = {
  w: 7.2, d: 6.8, h: 3.6, floor: "carpet", floorColor: "#8a7a62", wall: "#f0e2c2", front: 0.6,
  walls: { right: [{ kind: "window", at: -0.3, w: 1.9, opts: { curtains: true, halfCurtain: true, blinds: 0 } }], left: [{ kind: "door", at: -2.0, open: 0, leaf: "oak" }] },
};
const SWP: V3 = [-0.6, 0, -3.04];                 // Schrankwand centre
const TVP: V3 = [-0.6, X.SW.nicheY0, -2.93];      // TV base centre
const TVS: V3 = [TVP[0] - 0.06, TVP[1] + X.TVB.sy, TVP[2] + X.TVB.d / 2 + 0.012]; // screen centre
const VCRP: V3 = [-0.95, X.SW.shelfY + 0.02, -2.92];
const VCRF: V3 = [VCRP[0], VCRP[1] + X.VCRB.h / 2, VCRP[2] + X.VCRB.d / 2 + 0.004];
const SOFA: V3 = [-0.6, 0, 1.95];
const TABLE: V3 = [-0.6, 0, 0.45];
const SEAT_Y = 0.36; // Bruno root on the sofa
const B_SOFA: V3 = [-0.25, SEAT_Y, 1.58];
const W_SOFA: V3 = [-1.35, 0.6, 1.62];
const B_TV: V3 = [0.78, 0, -2.2];
const PAGER: [string, string] = ["BRUNNEN 17 UHR", "VON: ???"];

const LivingStatic: React.FC = () => (
  <>
    <RoomShell id="living" spec={LIV} />
    <Built id="living-front" build={(b) => {
      b.box(raufaser(LIV.wall), [0, 1.8, LIV.d / 2 + 0.11], [LIV.w + 0.5, 3.6, 0.22]).box(HM.skirting(), [0, 0.085, LIV.d / 2 - 0.015], [LIV.w, 0.17, 0.03]);
      X.framed(b, X.stagPainting(), [-0.6, 2.35, LIV.d / 2], Math.PI, 1.5, 1.0);
      X.uplighter(b, [-3.0, 0, 2.95]);
      X.rubberTree(b, [2.85, 0, 2.75], 2.5, 4);
      b.box(paint("#5a3a1e", { pattern: "wood" }), [2.5, 0.4, 2.95], [0.9, 0.8, 0.5]); // small sideboard with a lamp
      b.cyl(paint("#e8d8b0"), [2.3, 1.0, 2.95], 0.08, 0.4, 0.1, 10).cyl(paint("#f0c870", { rough: 0.6 }), [2.3, 1.35, 2.95], 0.14, 0.3, 0.24, 14);
    }} />
    <Built id="living-furn" build={(b) => {
      X.schrankwand(b, SWP, 0);
      X.bigTV(b, TVP, 0);
      X.vcrBody(b, VCRP, 0);
      X.hangingPlant(b, [-2.3, X.SW.h, -3.0], 1.2, 3); X.hangingPlant(b, [1.25, X.SW.h, -3.0], 0.9, 5);
      X.rubberTree(b, [2.55, 0, -2.75], 2.6, 2);
      X.uplighter(b, [3.15, 0, -2.0]);
      X.sofa(b, SOFA, Math.PI, 2.9);
      X.armchair(b, [2.35, 0, 0.75], -2.25);
      X.coffeeTable(b, TABLE, 0);
      panel(b, X.rugMat(), [-0.6, 0.006, -0.2], 3.9, 2.8, [-Math.PI / 2, 0, 0]);
      F.ceilingLamp(b, [-0.6, 3.6, 0.0], 0.55, "#f0d8a8");
      X.framed(b, board("h2-photo-wedding", 256, 320, (c, W, H) => { c.fillStyle = "#c8b898"; c.fillRect(0, 0, W, H); c.fillStyle = "#3a2a20"; c.beginPath(); c.arc(90, 140, 40, 0, 7); c.arc(170, 130, 38, 0, 7); c.fill(); c.fillStyle = "#f8f4ea"; c.fillRect(120, 170, 100, 150); c.fillStyle = "#2a2a3a"; c.fillRect(40, 180, 90, 140); }), [-3.59, 2.15, 0.6], Math.PI / 2, 0.5, 0.62);
      X.framed(b, board("h2-photo-oma", 256, 320, (c, W, H) => { c.fillStyle = "#b8c8d8"; c.fillRect(0, 0, W, H); c.fillStyle = "#e8d8c8"; c.beginPath(); c.arc(128, 130, 56, 0, 7); c.fill(); c.fillStyle = "#c8c8c8"; c.beginPath(); c.arc(128, 100, 60, Math.PI, 0); c.fill(); c.fillStyle = "#6a3a5a"; c.fillRect(60, 200, 136, 120); }), [-3.59, 2.2, -0.35], Math.PI / 2, 0.42, 0.52);
      // dog bed + chew toy, slippers, newspaper on the armchair
      b.cyl(paint("#a83a3a", { pattern: "fabric" }), [1.6, 0.1, -1.1], 0.55, 0.2, 0.6, 20).cyl(paint("#e8d0a8", { pattern: "fabric" }), [1.6, 0.16, -1.1], 0.42, 0.12, 0.42, 20);
      b.geo(paint("#3a8ae8"), new THREE.TorusGeometry(0.08, 0.03, 8, 14), [1.25, 0.03, -0.55], [Math.PI / 2, 0, 0]);
      for (const sx of [-1, 1]) b.geo(paint("#7a4a8a", { pattern: "fabric" }), new THREE.CapsuleGeometry(0.08, 0.2, 4, 8), [0.65 + sx * 0.12, 0.06, 1.05], [Math.PI / 2, 0, 0.3 * sx]);
    }} />
  </>
);

const LivingSet: React.FC<{ t: number }> = ({ t }) => {
  const Lc = local("living", t); const id = Lc?.id ?? "teletext", lt = Lc?.lt ?? 0;
  const out: React.ReactNode[] = [];
  // ---- screen states
  const tv = X.screen("h2-tv", 640, 480), vcr = X.screen("h2-vcr", 512, 112, 0.95);
  let tvMat: THREE.Material = tv.mat; let vcrState = { rec: false, t: 0, slot: 0 };
  const q = (x: number, f = 12) => Math.floor(x * f); // quantised redraw keys

  if (id === "teletext") {
    const bSwipe = beat("teletext", "weiterwischen", 4.3), bZap = beat("teletext", "knistert", 6.7) - 0.25, bAt = beat("teletext", "Du", 3.65);
    const smear = lt > bSwipe - 0.6 ? clamp((lt - (bSwipe - 0.6)) / 1.2) : 0;
    tvMat = lt < bZap ? X.paintScreen(tv, `tt|${Math.floor(t)}|${q(smear, 6)}`, (c, W, H) => X.drawTeletext(c, W, H, t, smear))
      : X.paintScreen(tv, `st|${q(t, 15)}`, (c, W, H) => X.drawStatic(c, W, H, q(t, 15), lt - bZap < 1.2 ? 1.5 : 0.6));
    if (lt < bAt) { // on the sofa, zapping to page 100
      out.push(<Guy key="b" t={t} pose={play2([["remote_aim", 0, 99]], lt)} p={B_SOFA} props={[{ m: X.remoteMat(), side: 1, w: 0.13, h: 0.32, off: [0.02, 0.06], r: -0.3 }]} />);
      out.push(<Dog key="w" t={t} pose={w_lie(lt)} p={W_SOFA} />);
    } else {
      const s = lt - bAt, z = lt - bZap;
      const pose = play2([["idle", 0, 0.5], ["tv_swipe", 0.5, bZap - bAt], ["zap", bZap - bAt, 99, { blend: 0.06 }]], s);
      const head = z > 0 && z < 1.7 ? [{ m: X.hairMat(), off: [0, 0.08 + 0.03 * Math.sin(t * 40), -0.03] as [number, number, number], w: 1.15, h: 1.15 }] : [];
      out.push(<Guy key="b" t={t} pose={pose} p={B_TV} head={head} />);
      const wp = z < 0 ? (s < 1.2 ? w_sit(s) : clipAt("head_tilt", s - 1.2)) : w_jolt(z);
      out.push(<Dog key="w" t={t} pose={wp} p={[-0.05, 0, -1.55]} flip />);
      if (z > 0 && z < 1.4) for (let i = 0; i < 4; i++) { const a = i * 1.7 + Math.floor(t * 15) * 0.9;
        out.push(<Fx key={"z" + i} m={X.zapMat(i + (Math.floor(t * 15) % 3) * 4)} p={[TVS[0] + 0.55 + Math.cos(a) * 0.3, TVS[1] + Math.sin(a) * 0.35, TVS[2] + 0.25]} w={0.5} h={0.5} r={a} />); }
      if (z > 0 && z < 1.0) out.push(<Fx key="zb" m={X.zapMat(9 + (Math.floor(t * 15) % 2))} p={[B_TV[0] - 0.55, 1.5, B_TV[2] + 0.05]} w={0.6} h={0.4} r={0.2} />);
    }
  } else if (id === "dogshow") {
    const bW = beat("dogshow", "Wurst", 5.9), bP = beat("dogshow", "Polizeihund", 8.1);
    tvMat = X.paintScreen(tv, `dog|${q(t, 15)}`, (c, W, H) => X.drawDogShow(c, W, H, t));
    let wp: WurstPose; const capOn = lt > bP - 0.35;
    if (lt < bW + 0.2) wp = w_hypno(lt);
    else if (lt < bP - 0.35) wp = chain([{ clip: "head_tilt", dur: 1.2 }, { clip: w_sit, dur: 9 }])(lt - bW - 0.2);
    else wp = w_salute(lt - (bP - 0.35));
    if (capOn) wp = hide(wp);
    const cap = capOn ? [{ m: X.policeCapMat(), off: [0.0, 0.2] as [number, number], w: 0.42 * (lt - bP + 0.35 < 0.2 ? 0.6 + 2 * (lt - bP + 0.35) : 1), h: 0.33, r: 0.15 }] : [];
    out.push(<Dog key="w" t={t} pose={wp} p={[-0.25, 0, -1.7]} flip={lt < bW + 0.2} head={cap} />);
    if (capOn && lt - bP < 0.9) for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; out.push(<Fx key={"s" + i} m={X.starMat()} p={[-0.25 + Math.cos(a) * 0.45, 1.05 + Math.sin(a) * 0.25, -1.55]} w={0.16} h={0.16} r={a} />); }
    const bp = play2([["sit_watch", 0, bW - 1], ["sit_laugh", bW - 1, bW + 1.4], ["sit_watch", bW + 1.4, bP], ["sit_laugh", bP + 0.5, 99]], lt);
    out.push(<Guy key="b" t={t} pose={bp} p={B_SOFA} props={[{ m: X.chipsMat(), side: -1, w: 0.4, h: 0.27, off: [0.05, -0.05] }]} />);
  } else if (id === "tvguide") {
    const bN = beat("tvguide", "Netflix", 2.0), bB = beat("tvguide", "blätterst", 3.3), bV = beat("tvguide", "verpasst", 6.3), bA = beat("tvguide", "Außer", 9.1), bR = beat("tvguide", "aufgenommen", 11.6);
    const relief = bA + 2.2;
    tvMat = X.paintScreen(tv, `dog2|${q(t, 15)}`, (c, W, H) => X.drawDogShow(c, W, H, t, true));
    const bp = play2([["sofa_dig", 0, bN - 0.75, { side: 1 }], ["yank", bN - 0.75, bN - 0.1, { side: 1 }], ["remote_aim", bN - 0.1, bB - 0.1], [readMag([bB + 0.6, bB + 1.4, bB + 2.2].map((x) => x - (bB - 0.1))), bB - 0.1, bV - 0.2],
      ["shock", bV - 0.2, relief], ["relieved", relief, 99]], lt);
    const yanked = lt > bN - 0.55;
    const props: Prop[] = [];
    if (yanked && lt < bB - 0.1) props.push({ m: X.remoteMat(), side: 1, w: 0.13, h: 0.32, off: [0.0, 0.08], r: -0.2 });
    if (lt >= bB - 0.1 && lt < relief) props.push({ m: X.magazineMat(Math.floor(clamp((lt - bB - 0.6) / 0.8 + 1, 0, 3))), side: -1, w: 0.95, h: 0.65, off: [0.34, 0.08] });
    const head = lt > bN - 0.2 && lt < bB - 0.15 ? [{ m: X.bubbleMat("?", "play", -1), off: [0.85, 0.75, 0.05] as [number, number, number], w: 0.85, h: 0.53 }] : [];
    out.push(<Guy key="b" t={t} pose={bp} p={B_SOFA} props={props} head={head} />);
    // turning page
    if (lt >= bB - 0.1 && lt < bV - 0.2) for (const f0 of [bB + 0.6, bB + 1.4, bB + 2.2]) { const f = (lt - f0) / 0.45; if (f > 0 && f < 1) { const [hx, hy] = handPos(bp, -1, t);
      out.push(<Facing key={"pg" + f0} position={B_SOFA}><group position={[hx + 0.34, hy + 0.08, 0.13]} rotation={[0, -f * Math.PI, 0]}><mesh position={[0.23, 0, 0]} material={X.pageMat()} userData={cut}><planeGeometry args={[0.46, 0.62]} /></mesh></group></Facing>); } }
    // Wurst: lies on the remote → jolt → sits; at the VCR she nudges the tape in
    let wp: WurstPose, wpos: V3 = W_SOFA, flip = false;
    if (lt < bA - 0.3) { wp = lt < bN - 0.6 ? w_lie(lt) : lt < bN + 1.4 ? w_jolt(lt - (bN - 0.6)) : w_sit(lt); }
    else if (lt < relief) { wp = lt < bA + 0.9 ? w_sniff(lt - bA + 0.3) : clipAt("tail_wag", lt); wpos = [0.25, 0, -2.0]; flip = true; }
    else { wp = clipAt("tail_wag", lt); wpos = [0.25, 0, -2.0]; flip = true; }
    out.push(<Dog key="w" t={t} pose={wp} p={wpos} flip={flip} />);
    // VCR: tape slides in, REC
    const ins = clamp((lt - (bA + 0.5)) / 0.7); const rec = lt > bA + 1.3;
    vcrState = { rec, t: Math.max(0, lt - bA - 1.3), slot: ins };
    if (lt > bA - 0.3 && ins < 1) out.push(<mesh key="cas" position={[VCRF[0] - 0.13, VCRF[1] - 0.0, VCRF[2] + 0.18 - 0.2 * ins]} rotation={[-Math.PI / 2 + 0.05, 0, 0]} material={X.cassetteMat()} userData={cut}><planeGeometry args={[0.36, 0.22]} /></mesh>);
    void bR;
  } else { // pager
    const bG = beat("pager", "piept", 0.9), bA = beat("pager", "Antworten", 4.3), bM = beat("pager", "Mund", 5.3), bN = beat("pager", "Nein", 7.3);
    const grab = bG + 0.75;
    tvMat = X.paintScreen(tv, `dog3|${q(t, 15)}`, (c, W, H) => X.drawDogShow(c, W, H, t, true));
    const bp = play2([["sit_watch", 0, grab - 0.5], [press(-0.38, 0.32, -1), grab - 0.5, grab + 0.15], ["pager_read", grab + 0.15, bA - 0.2, { seat: true }], ["pager_mouth", bM - 1.0, bN - 0.2], ["sit_shrug", bN - 0.2, bN + 1.3], ["nod", bN + 1.3, 99]], lt);
    const held = lt > grab;
    if (!held) { const buzz = lt > bG - 0.1; const jit = buzz ? Math.sin(t * 90) * 0.012 : 0;
      out.push(<group key="pg" position={[-0.25 + jit, 0.615, 0.5]} rotation={[-Math.PI / 2, 0, 0.25 + jit * 4]}><mesh material={X.pagerMat(PAGER, buzz)} userData={cut}><planeGeometry args={[0.32, 0.2]} /></mesh></group>);
      if (buzz) out.push(<Fx key="bz" m={X.buzzMat()} p={[-0.25, 0.8, 0.5]} w={0.45 + 0.08 * Math.sin(t * 40)} h={0.45} />); }
    const props: Prop[] = held ? [{ m: X.pagerMat(PAGER, true), side: -1, w: 0.5, h: 0.3125, off: lt < bA - 0.2 ? [0.08, 0.02] : [0.03, 0.0] }] : [];
    const head = lt > bM - 0.3 && lt < bN - 0.3 ? [{ m: X.bubbleMat("Sprachnachricht?", "mic", -1), off: [0.95, 0.72, 0.05] as [number, number, number], w: 1.1, h: 0.69 }] : [];
    out.push(<Guy key="b" t={t} pose={bp} p={B_SOFA} props={props} head={head} />);
    const wp = lt < bN + 1.0 ? (lt < bA ? w_sit(lt) : clipAt("head_tilt", lt - bA)) : w_nod(lt);
    out.push(<Dog key="w" t={t} pose={wp} p={[-1.3, 0.6, 1.62]} />);
  }
  const vcrMat = X.paintScreen(vcr, `vcr|${vcrState.rec}|${q(vcrState.t, 2)}|${q(vcrState.slot, 10)}`, (c, W, H) => X.drawVCR(c, W, H, vcrState));
  return <>
    <mesh position={TVS} material={tvMat}><planeGeometry args={[X.TVB.sw, X.TVB.sh]} /></mesh>
    <mesh position={VCRF} material={vcrMat}><planeGeometry args={[X.VCRB.w - 0.02, X.VCRB.h - 0.02]} /></mesh>
    <pointLight args={[id === "dogshow" ? "#9ab0ff" : "#cfe0ff", 1.2, 4, 2]} position={[TVS[0], TVS[1], TVS[2] + 0.8]} />
    {out}
  </>;
};

// ================================================================== STUDY (Papas Arbeitszimmer)
export const STU: RoomSpec = {
  w: 6.4, d: 5.6, h: 3.6, floor: "carpet", floorColor: "#6a7a6a", wall: "#ece6d2", front: 0.6,
  walls: { back: [{ kind: "pass", at: -2.05, w: 1.3, top: 2.9 }], right: [{ kind: "window", at: -0.9, w: 1.7, opts: { blinds: 0.38, slat: 0.25 } }] },
};
const DESK: V3 = [0.6, 0, -2.3];
const DT = 1.05; // desk top
const MON: V3 = [0.4, DT, -2.4];
const TWR: V3 = [1.68, DT, -2.4];
const MDM: V3 = [-0.5, DT, -2.25];
const MONS: V3 = [MON[0], MON[1] + X.MNB.base + X.MNB.sy, MON[2] + X.MNB.d / 2 + 0.024];
const TWRF: V3 = [TWR[0], TWR[1] + X.TWB.h / 2, TWR[2] + X.TWB.d / 2 + 0.004];
const MDMF: V3 = [MDM[0], MDM[1] + 0.02 + X.MDB.h / 2, MDM[2] + X.MDB.d / 2 + 0.004];
const CHAIR: V3 = [1.05, 0, -1.3];
const B_CHAIR: V3 = [1.05, 0.42, -1.42];
const W_DESK: V3 = [-0.35, DT, -1.98];
const MUM: V3 = [-2.15, 0, -4.25];
const PHONE: V3 = [-1.55, 1.7, -4.98];

const StudyStatic: React.FC = () => (
  <>
    <RoomShell id="study" spec={STU} />
    <Built id="study-extra" build={(b) => {
      const wm = raufaser(STU.wall);
      b.box(wm, [0, 1.8, STU.d / 2 + 0.11], [STU.w + 0.5, 3.6, 0.22]); // front wall
      // door frame + open leaf (against the left wall) + hallway behind
      const fr = HM.doorWhite(), dx = -2.05;
      b.box(fr, [dx - 0.7, 1.45, -2.8], [0.1, 2.9, 0.3]).box(fr, [dx + 0.7, 1.45, -2.8], [0.1, 2.9, 0.3]).box(fr, [dx, 2.95, -2.8], [1.5, 0.1, 0.3]);
      b.push([dx - 0.65, 0, -2.66], -Math.PI / 2 + 0.25); b.box(fr, [0.62, 1.45, 0], [1.24, 2.88, 0.06]); b.box(HM.chrome(), [1.1, 1.45, 0.06], [0.2, 0.03, 0.03]); b.pop();
      const hw = raufaser("#e6dcc0");
      b.box(paint("#8a6a48", { pattern: "wood" }), [-2.05, -0.05, -4.0], [2.6, 0.1, 2.6]);
      b.box(hw, [-3.25, 1.8, -4.0], [0.2, 3.6, 2.6]).box(hw, [-0.85, 1.8, -4.0], [0.2, 3.6, 2.6]).box(hw, [-2.05, 1.8, -5.1], [2.6, 3.6, 0.2]).box(HM.ceiling(), [-2.05, 3.65, -4.0], [2.6, 0.1, 2.6]);
      b.box(HM.skirting(), [-2.05, 0.085, -4.99], [2.4, 0.17, 0.03]);
      X.wallPhoneBody(b, PHONE, 0);
      b.box(paint("#5a3a1e", { pattern: "wood" }), [-2.7, 0.5, -4.75], [0.9, 1.0, 0.5]); // small hall table
      F.poster(b, board("h2-hall-pic", 256, 256, (c, W, H) => { c.fillStyle = "#8ac8e8"; c.fillRect(0, 0, W, H); c.fillStyle = "#e8d8a0"; c.fillRect(0, H * 0.65, W, H); c.fillStyle = "#2a6aa8"; c.fillRect(0, H * 0.5, W, H * 0.15); c.fillStyle = "#ffd23a"; c.beginPath(); c.arc(190, 60, 30, 0, 7); c.fill(); }), [-2.55, 2.2, -4.99], 0, 0.6, 0.6);
      // room furniture
      X.bigDesk(b, DESK, 0, 3.0);
      X.monitorBody(b, MON, 0); X.towerBody(b, TWR, 0); X.modemBody(b, MDM, 0);
      X.keyboard(b, [0.45, DT, -1.98], 0); X.mouseAndPad(b, [1.1, DT, -1.98], 0.1);
      X.joystick(b, [1.95, DT, -1.98], -0.3); X.floppyBox(b, [1.1, DT, -2.6], 0.2); X.deskLamp(b, [-0.75, DT, -2.6], 0.5);
      b.box(paint("#e8e4d8"), [-0.45, DT + 0.02, -2.6], [0.42, 0.04, 0.3]).box(paint("#f2eee6"), [-0.45, DT + 0.05, -2.6], [0.38, 0.02, 0.28]); // paper stack
      b.cyl(paint("#c8281e"), [2.15, DT + 0.1, -2.55], 0.07, 0.2, 0.06, 12); // mug
      X.officeChair(b, CHAIR, Math.PI + 0.25);
      X.folderShelf(b, [-3.0, 0, 0.2], Math.PI / 2, 1.7, 2.9);
      b.box(paint("#3a3a40"), [-1.0, 1.7, -2.79], [0.02, 0.02, 0.02]);
      panel(b, X.pinboardMat(), [-0.25, 2.35, -2.78], 1.0, 0.75);
      panel(b, X.calendarSmall(), [2.35, 2.3, -2.78], 0.55, 0.73);
      b.box(paint("#e8dcc0"), [2.7, 0.45, 0.9], [0.9, 0.9, 0.7]); // printer table + dot-matrix printer
      b.geo(paint("#d8cfb0", { rough: 0.6 }), new THREE.BoxGeometry(0.7, 0.22, 0.5), [2.7, 1.01, 0.9]); b.box(paint("#f6f4ec"), [2.7, 1.2, 0.85], [0.56, 0.3, 0.02], [-0.3, 0, 0]);
      F.ceilingLamp(b, [0.4, 3.6, -0.8], 0.5, "#e8e4d0");
      X.rubberTree(b, [2.75, 0, 2.3], 2.2, 7);
      panel(b, X.rugMat(), [0.6, 0.006, -0.8], 2.6, 1.8, [-Math.PI / 2, 0, 0]);
    }} />
  </>
);

const StudySet: React.FC<{ t: number }> = ({ t }) => {
  const Lc = local("study", t); const id = Lc?.id ?? "pc", lt = Lc?.lt ?? 0;
  const out: React.ReactNode[] = [];
  const mon = X.screen("h2-mon", 640, 480), twr = X.screen("h2-twr", 256, 528, 0.95), mdm = X.screen("h2-mdm", 512, 100, 0.95);
  const q = (x: number, f = 12) => Math.floor(x * f);
  let monSt: { mode: "off" | "bios" | "splash" | "desk" | "dial" | "web" | "lost"; k: number; t: number } = { mode: "off", k: 0, t };
  let twrSt = { on: false, press: 0, hdd: false }, mdmSt = { on: false, t, data: false };
  let clock = { hh: 15, mm: 10 };
  let mumPose: Pose | null = null; let mumProps: Prop[] = []; let mumHead: { m: THREE.Material; off: [number, number, number]; w: number; h: number }[] = [];

  if (id === "pc") {
    const bG = beat("pc", "gezockt", 3.3), bK = beat("pc", "Knopf", 4.9), bW = beat("pc", "wartest", 5.7), bS = beat("pc", "schläft", 10.9);
    const sitAt = bG + 1.0, pressAt = bK - 0.3, on = lt > pressAt + 0.55;
    twrSt = { on, press: lt > pressAt + 0.45 && lt < pressAt + 0.75 ? 1 : 0, hdd: on && Math.sin(t * 23) > 0.2 };
    const k1 = clamp((lt - pressAt - 0.6) / 2.2);
    monSt = !on ? { mode: "off", k: 0, t } : k1 < 1 ? { mode: "bios", k: k1, t } : { mode: "splash", k: clamp((lt - pressAt - 2.8) / 9), t };
    const spin = clamp((lt - (bW + 1.9)) / 2.2); clock = { hh: 15 + Math.floor((10 + spin * 170) / 60), mm: (10 + spin * 170) % 60 };
    // Bruno: walks in from the hallway → cheers → sits → presses power → drums → dozes
    let bp: Pose, bpos: V3;
    if (lt < bG - 0.6) { const k = clamp(lt / (bG - 0.7)); bpos = [THREE.MathUtils.lerp(-2.05, 1.05, k), 0, THREE.MathUtils.lerp(-3.3, -1.42, k)]; bp = play2([["walk", 0, 99]], lt); }
    else if (lt < sitAt) { bpos = [1.05, 0, -1.42]; bp = play2([["surprised_hop", 0, 0.5], ["celebrate", 0.5, 99]], lt - (bG - 0.6)); }
    else { bpos = B_CHAIR; const tw = TWRF; bp = play2([["sit_watch", 0, pressAt - sitAt], [press(tw[0] - B_CHAIR[0] - 0.05, tw[1] - B_CHAIR[1] + 0.08, 1), pressAt - sitAt, bW - sitAt + 0.2], [BCLIPS.drum, bW - sitAt + 0.2, bS - sitAt - 0.6], [BCLIPS.doze, bS - sitAt - 0.6, 99]], lt - sitAt); }
    out.push(<Guy key="b" t={t} pose={bp} p={bpos} />);
    // Wurst: trots in behind him, then sits on the desk, falls asleep on the keyboard
    if (lt < bG - 0.6) { const k = clamp((lt - 0.4) / (bG - 0.9)); out.push(<Dog key="w" t={t} pose={clipAt("walk", lt, { inPlace: true })} p={[THREE.MathUtils.lerp(-2.6, 0.0, k), 0, THREE.MathUtils.lerp(-3.6, -1.0, k)]} />); }
    else { const wp = lt < bS - 0.4 ? (lt < bW + 2 ? w_sit(lt) : chain([{ clip: "head_tilt", dur: 1.8 }, { clip: w_sit, dur: 9 }])(lt - bW - 2)) : clipAt("sleep", lt - (bS - 0.4));
      out.push(<Dog key="w" t={t} pose={wp} p={W_DESK} scale={1.0} />);
      if (lt > bS) out.push(<Fx key="zz" m={X.zzzMat()} p={[W_DESK[0] + 0.55 + 0.05 * Math.sin(t * 2), W_DESK[1] + 0.75 + 0.06 * ((t * 0.8) % 1), W_DESK[2] + 0.1]} w={0.38} h={0.38} />); }
  } else { // modem
    const bW = beat("modem", "Wurst", 2.2), bS = beat("modem", "Seite", 3.4), bJ = beat("modem", "Jede", 6.6), bU = beat("modem", "solange", 8.4), bM = beat("modem", "Mama", 11.0), bH = beat("modem", "Hörer", 11.9), bV = beat("modem", "vorbei", 14.4);
    const lost = lt > bH + 0.35;
    twrSt = { on: true, press: 0, hdd: !lost && Math.sin(t * 17) > 0.3 };
    mdmSt = { on: !lost, t, data: lt > bS - 0.2 && !lost };
    monSt = lt < bS - 0.2 ? { mode: "dial", k: 0, t } : !lost ? { mode: "web", k: clamp((lt - bS + 0.2) / 11) * 0.8, t: lt } : { mode: "lost", k: clamp((bH + 0.35 - bS + 0.2) / 11) * 0.8, t: bH + 0.35 };
    clock = { hh: 15, mm: 22 + Math.floor(lt / 3) };
    const bp = play2([[BCLIPS.cover_ears, 0, bS - 0.2], [BCLIPS.lean_in, bS - 0.2, bJ - 0.1], [BCLIPS.worry, bJ - 0.1, bU], [BCLIPS.lean_in, bU, bH + 0.3], ["sit_facepalm", bV - 1.4, 99]], lt);
    if (lt > bH + 0.3 && lt < bV - 1.4) { bp.expression = "shocked"; bp.fx = { mark: 1, markText: "!" }; }
    out.push(<Guy key="b" t={t} pose={bp} p={B_CHAIR} />);
    // modem song + Wurst howl
    if (lt < bS - 0.2) for (let i = 0; i < 2; i++) { const u = (t * 0.6 + i * 0.5) % 1; out.push(<Fx key={"song" + i} m={X.modemSongMat(Math.floor(t * 1.5 + i * 2) % 4)} p={[MDMF[0] + 0.1 + u * 0.3, MDMF[1] + 0.3 + u * 0.6, MDMF[2] + 0.2]} w={0.9 * (1 - 0.3 * u)} h={0.28 * (1 - 0.3 * u)} r={0.15 * Math.sin(t * 3 + i)} />); }
    const wp = lt < bW - 0.6 ? w_sit(lt) : lt < bS + 0.6 ? w_howl(lt) : lt < bV - 1.4 ? w_sit(lt) : w_ears_down(lt);
    out.push(<Dog key="w" t={t} pose={wp} p={W_DESK} scale={1.0} />);
    if (lt > bW - 0.6 && lt < bS + 0.6) for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; out.push(<Fx key={"n" + i} m={X.noteMat(i)} p={[W_DESK[0] + 0.5 + 0.12 * Math.sin(u * 6 + i), W_DESK[1] + 0.8 + u * 0.7, W_DESK[2] + 0.1]} w={0.16} h={0.2} r={0.3 * Math.sin(t * 3 + i)} />); }
    // fee counter (Jede Minute kostet Geld)
    if (lt > bJ - 0.1 && lt < bU + 0.5) { const fee = (0.12 * (4 + Math.floor((lt - bJ) * 4))).toFixed(2).replace(".", ",");
      out.push(<Fx key="fee" m={X.feeMat(fee)} p={[MDMF[0] + 0.05, MDMF[1] + 0.62, MDMF[2] + 0.25]} w={0.72} h={0.34} />);
      for (let i = 0; i < 3; i++) { const u = (t * 1.1 + i / 3) % 1; out.push(<Fx key={"c" + i} m={X.coinMat()} p={[MDMF[0] - 0.3 + i * 0.3, MDMF[1] + 1.0 - u * 0.9, MDMF[2] + 0.3]} w={0.13} h={0.13} r={t * 5 + i} />); } }
    // Mama in the hallway lifts the receiver
    const mk = lt - (bM - 0.6);
    if (mk > -3) {
      const lift = clamp((lt - (bH - 0.5)) / 0.5);
      const p = play2([["walk", 0, 99]], lt); const pp: Pose = mk < 0.4 ? p : { ...play2([["idle", 0, 99]], lt) };
      if (mk >= 0.4) { reach(pp, 1, lift < 1 ? THREE.MathUtils.lerp(0.65, 0.45, lift) : 0.42, lift < 1 ? THREE.MathUtils.lerp(1.55, 1.85, lift) : 1.85, false); pp.holdR = "open"; pp.expression = lift > 0.5 ? "talk" : "curious"; pp.headTilt = -0.1; }
      mumPose = pp;
      if (lift > 0) mumProps = [{ m: X.receiverMat(), side: 1, w: 0.42, h: 0.17, off: [0.02, 0.02], r: -1.2 }];
      if (lt > bH + 0.2) mumHead = [{ m: X.bubbleMat("Hallo?", "phone", -1), off: [0.8, 0.7, 0.05], w: 0.9, h: 0.56 }];
    }
    if (mumPose) { const mk2 = clamp((lt - (bM - 2.0)) / 1.5); const mpos: V3 = [THREE.MathUtils.lerp(-3.0, MUM[0], mk2), 0, MUM[2]];
      out.push(<Guy key="mum" t={t} pose={mumPose} p={mpos} kind="mum" props={mumProps} head={mumHead} />); }
    if (!(lt > bH - 0.5)) out.push(<mesh key="rcv" position={[PHONE[0] + 0.0, PHONE[1] + 0.02, PHONE[2] + 0.16]} rotation={[0, 0, Math.PI / 2]} material={X.receiverMat()} userData={cut}><planeGeometry args={[0.42, 0.17]} /></mesh>);
  }
  const monMat = X.paintScreen(mon, `${monSt.mode}|${q(monSt.k, 40)}|${q(monSt.t, 3)}`, (c, W, H) => X.drawMonitor(c, W, H, monSt));
  const twrMat = X.paintScreen(twr, `${twrSt.on}|${twrSt.press}|${twrSt.hdd}`, (c, W, H) => X.drawTower(c, W, H, twrSt));
  const mdmMat = X.paintScreen(mdm, `${mdmSt.on}|${mdmSt.data}|${q(t, 10)}`, (c, W, H) => X.drawModem(c, W, H, mdmSt));
  return <>
    <mesh position={MONS} material={monMat}><planeGeometry args={[X.MNB.sw, X.MNB.sh]} /></mesh>
    <mesh position={TWRF} material={twrMat}><planeGeometry args={[X.TWB.w - 0.04, X.TWB.h - 0.04]} /></mesh>
    <mesh position={MDMF} material={mdmMat}><planeGeometry args={[X.MDB.w - 0.04, X.MDB.h - 0.02]} /></mesh>
    <WallClock p={[1.3, 2.72, -2.79]} hh={clock.hh} mm={clock.mm} s={0.9} />
    <pointLight args={["#cfe0ff", 0.9, 3.5, 2]} position={[MONS[0], MONS[1], MONS[2] + 0.7]} />
    {out}
  </>;
};

// ================================================================== export
export const Home2Sets: React.FC<{ t: number }> = ({ t }) => (<>
  <Root id="living">
    <LivingStatic />
    <Light2 t={t} target={[0, 1, -0.5]} sunFrom={[9, 5.5, -1.5]} sun={2.7} hemi={0.85} front={0.75} size={7} lamp={[-3.0, 2.6, 2.9]} />
    <LivingSet t={t} />
  </Root>
  <Root id="study">
    <StudyStatic />
    <Light2 t={t} target={[0, 1, -1.2]} sunFrom={[9, 5, -2.5]} sun={2.6} hemi={0.85} front={0.7} size={7} lamp={[-2.05, 3.2, -4.0]} />
    <StudySet t={t} />
  </Root>
</>);
void F.crtTV;
