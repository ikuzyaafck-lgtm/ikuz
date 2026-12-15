// 1997 long — agent "home" ONLY. Sets: "room" (bedroom), "hall" (Flur), "kitchen". See video_97/BRIEF.md.
// Shots: cold, intro, intro2, alarm (room) · vcr, phone, q1 (hall) · note (kitchen).
// Library: s90 apartment kit (home_kit / home_furniture / clips_home) + home_fx (sprites), home_clips (extra Bruno clips),
// home_hall (hall set, VCR, wall phone, coiled cord, fridge note).
// Timing: everything runs on the normalised shot fraction u (0..1); VO beats come from beat(shot, word) which reads the
// real word times from WORDS (vo.json) once they belong to this script, else a character-count estimate of the line.
import * as THREE from "three";
import React from "react";
import { setGroups, setOrigin } from "../shared/registry";
import { SHOTS, Shot, clamp } from "../shared/timeline";
import { todAt, light } from "../shared/tod";
import { cameraAt } from "../camera/rig";
import { Bruno } from "../characters/anim/Bruno";
import { Wurst } from "../characters/wurst/Wurst";
import { chain, clipAt } from "../characters/wurst/anim";
import type { WurstPose } from "../characters/wurst/anim";
import type { Pose } from "../characters/anim/bruno";
import { paint } from "../materials";
import { Built, HM, RoomShell, RoomSpec, V3 } from "../s90/home_kit";
import * as F from "../s90/home_furniture";
import { handPos, w_pop_up, w_sniff, w_lie_watch, wurstHead } from "../s90/clips_home";
import { playX, XSeg } from "./home_clips";
import { beat } from "./home_beats";
import * as X from "./home_fx";
import { HALL, VCR_AT, LCD_AT, PHONE_AT, PHONE_CORD0, buildHall, buildReceiver, vcrDigits, dialRing, CoilCord, fridgeNote } from "./home_hall";
import { Facing, Spr } from "./home_fx";

export const HAZE: Record<string, number> = { room: 0.0, hall: 0.0, kitchen: 0.0 };
export const FOG: Record<string, THREE.Fog | null> = { room: null, hall: null, kitchen: null };

const MY = ["cold", "intro", "intro2", "alarm", "vcr", "note", "phone", "q1"];
/** the active shot of one of my sets at time t (nearest one of the set outside its range: transitions render the outgoing shot) */
function local(set: string, t: number): { s: Shot; u: number } | null {
  const list = SHOTS.filter((s) => s.set === set && MY.includes(s.id));
  if (!list.length) return null;
  const s = list.find((x) => t >= x.from && t < x.to) ?? list.reduce((a, b) => (Math.abs(t - (a.from + a.to) / 2) < Math.abs(t - (b.from + b.to) / 2) ? a : b));
  return { s, u: clamp((t - s.from) / (s.to - s.from), -0.3, 1.3) };
}

/** shot seconds from u */
const secs = (s: Shot, u: number) => u * (s.to - s.from);

// ------------------------------------------------------------------ helpers
const Root: React.FC<{ id: string; children?: React.ReactNode }> = ({ id, children }) => { const o = setOrigin(id);
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set(id, g); }}>{children}</group>; };
/** yaw a billboard standing at p gets from the shot camera at time t (set-local) */
function yawAt(s: Shot, t: number, p: V3) { const c = cameraAt(s, t); return Math.atan2(c.pos.x - p[0], c.pos.z - p[2]); }
/** a point in a billboard's local frame (x right, y up, z toward the camera) → set-local */
function fromLocal(p: V3, yaw: number, l: V3): V3 { const c = Math.cos(yaw), sn = Math.sin(yaw); return [p[0] + l[0] * c + l[2] * sn, p[1] + l[1], p[2] - l[0] * sn + l[2] * c]; }
/** move p by d toward the camera (horizontal) */
function toward(s: Shot, t: number, p: V3, d: number, side = 0): V3 { const y = yawAt(s, t, p); return fromLocal(p, y, [side, 0, d]); }
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const sm = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
/** piecewise keyed vector path [[time, V3], ...] (smoothstep between keys) */
function pathV(t: number, keys: [number, V3][]): V3 {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) { const [t0, a] = keys[i], [t1, b] = keys[i + 1]; if (t <= t1) return lerpV(a, b, sm((t - t0) / Math.max(1e-6, t1 - t0))); }
  return keys[keys.length - 1][1];
}

/** Bruno + a prop sprite in one hand */
type PropSpec = { m: THREE.Material; side: 1 | -1; w: number; h: number; off?: [number, number]; r?: number };
const BrunoH: React.FC<{ t: number; pose: Pose; position: V3; prop?: PropSpec; prop2?: PropSpec }> = ({ t, pose, position, prop, prop2 }) => {
  const pr = [prop, prop2].filter(Boolean).map((q, i) => { const [hx, hy] = handPos(pose, q!.side, t);
    return <Spr key={i} m={q!.m} p={[hx + (q!.off?.[0] ?? 0), hy + (q!.off?.[1] ?? 0), 0.1]} w={q!.w} h={q!.h} r={q!.r} />; });
  return <><Bruno t={t} pose={pose} position={position} />{pr.length > 0 && <Facing position={position}>{pr}</Facing>}</>;
};
/** Wurst + optional "Wuff!" bubble (bubble sits beside her head, away from Bruno's face) */
const WurstB: React.FC<{ t: number; pose: WurstPose; position: V3; flip?: boolean; scale?: number; tape?: boolean }> = ({ t, pose, position, flip = false, scale = 1.15, tape }) => {
  const [hx, hy] = wurstHead(pose); const fx = flip ? -hx : hx;
  return <>
    <Wurst position={position} scale={scale} pose={pose} clock={t} flip={flip} />
    {(pose.say || tape) && <Facing position={position} scale={scale}>
      {pose.say && <Spr m={X.bubbleMat("Wuff!", "shout", flip ? 1 : -1, 512, 300, "#fff6c8")} p={[fx + (flip ? -0.32 : 0.32), hy + 0.42, 0.12]} w={0.62} h={0.36} />}
      {tape && <Spr m={X.tapeSprite()} p={[fx - 0.02, hy + 0.02, 0.09]} w={0.5} h={0.5} r={0.1 * Math.sin(t * 8)} />}
    </Facing>}
  </>;
};
/** music notes drifting up from a point */
const Notes: React.FC<{ t: number; at: V3; n?: number; spread?: number; size?: number; rise?: number; speed?: number; droop?: number }> = ({ t, at, n = 4, spread = 0.3, size = 0.2, rise = 0.9, speed = 0.7, droop = 0 }) => <>{
  Array.from({ length: n }, (_, i) => { const u = ((t * speed + i / n) % 1); const k = 1 - 0.3 * u;
    return <Facing key={i} position={[at[0] + spread * Math.sin(u * 6 + i * 2), at[1] + u * rise * (1 - droop) - droop * u * 0.3, at[2]]}><Spr m={X.noteSprite(i)} p={[0, 0, 0]} w={size * 0.8 * k} h={size * k} r={0.3 * Math.sin(t * 3 + i) + droop * 1.2} /></Facing>; })}</>;

/** interior light: window sun (shadows) + front fill + hemi, coloured by the global time of day */
const InLight: React.FC<{ t: number; target: V3; sunFrom: V3; sun?: number; hemi?: number; front?: number; fill?: number; size?: number; shadow?: boolean }> = ({ t, target, sunFrom, sun = 2.6, hemi = 0.9, front = 0.8, fill = 0.55, size = 6, shadow = true }) => {
  const L = light(todAt(t));
  const sunL = React.useMemo(() => {
    const l = new THREE.DirectionalLight("#ffe0b0", sun); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; l.shadow.radius = 2.5;
    const c = l.shadow.camera as THREE.OrthographicCamera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 0.5; c.far = 60; c.updateProjectionMatrix(); return l;
  }, [size]); // eslint-disable-line react-hooks/exhaustive-deps
  sunL.color.copy(L.interiorWindow).lerp(new THREE.Color("#ffe0b0"), 0.5); sunL.intensity = sun; sunL.castShadow = shadow;
  const frontL = React.useMemo(() => new THREE.DirectionalLight("#fff1dc", front), []); // eslint-disable-line react-hooks/exhaustive-deps
  const sp: V3 = [target[0] + sunFrom[0], target[1] + sunFrom[1], target[2] + sunFrom[2]];
  return <>
    <primitive object={sunL} position={sp} /><primitive object={sunL.target} position={target} />
    <primitive object={frontL} position={[target[0] + 2, target[1] + 5, target[2] + 9]} /><primitive object={frontL.target} position={target} />
    <hemisphereLight args={["#fff2de", "#8a6a54", hemi]} />
    <pointLight args={["#ffcf9a", fill * 6, 9, 1.6]} position={[target[0], target[1] + 1.2, target[2] + 1.5]} />
  </>;
};

// ================================================================== BEDROOM
const ROOM: RoomSpec = {
  w: 6.2, d: 5.4, h: 3.6, floor: "carpet", floorColor: "#76808e", wall: "#ece4d2",
  walls: { back: [{ kind: "window", at: 1.7, w: 1.6, opts: { blinds: 0.42, slat: 0.3, curtains: true } }], left: [{ kind: "door", at: -1.7, open: 0, leaf: "white" }] },
};
const BED = { at: [-0.95, 0, -2.68] as V3, len: 2.85, wid: 2.0, top: 0.62 };
const NS: V3 = [0.48, 0, -2.36];
const RADIO0: V3 = [NS[0] + 0.12, 0.8, NS[2] - 0.08];
const SEAT: V3 = [-0.6, 0.42, -0.08];
const PAGER_LINES: [string, string] = ["BRUNNEN 17 UHR", "KOMM ALLEIN"];

const RoomStatic: React.FC = () => (
  <>
    <RoomShell id="room97" spec={ROOM} />
    <Built id="room97-furn" build={(b) => {
      F.bed(b, BED.at, 0, BED); F.bedding(b, BED.at, 0, { ...BED, z0: 0.5 });
      F.nightstand(b, NS, 0);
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
      F.poster(b, F.magCover(1), [0.35, 2.3, -2.69], 0, 0.5, 0.66, -0.05);
      F.ceilingLamp(b, [0.0, 3.6, -0.4], 0.5, "#e8c8e0");
      // floor clutter: clothes, a sock, cassettes, a comic
      b.geo(paint("#3a5a9a", { pattern: "fabric" }), new THREE.SphereGeometry(0.3, 12, 8), [1.1, 0.05, 0.9], [0, 0.4, 0], [1.4, 0.25, 0.9]);
      b.geo(paint("#e8e4dc", { pattern: "fabric" }), new THREE.SphereGeometry(0.1, 10, 6), [0.6, 0.03, 1.5], [0, 0, 0], [1.6, 0.4, 0.8]);
      F.cassette(b, [0.4, 0.015, 1.15], [0, 0.6, 0], "BRAVO HITS", "#3a8ae8"); F.cassette(b, [0.65, 0.015, 1.05], [0, -0.3, 0], "TANZ 97", "#e8c43a");
      b.push([-1.4, 0.008, 1.2], [0, 0.4, 0]); b.box(paint("#eee8da"), [0, 0, 0], [0.36, 0.012, 0.48]); b.geo(F.magCover(0), new THREE.PlaneGeometry(0.36, 0.48), [0, 0.007, 0], [-Math.PI / 2, 0, 0]); b.pop();
    }} />
  </>
);
const LavaLamp: React.FC<{ p: V3; t: number; s?: number }> = ({ p, t, s = 1 }) => (
  <group position={p} scale={s}>
    <Built id="lava97-base" build={(b) => F.lavaLampBase(b, [0, 0, 0])} />
    <mesh position={[0, 0.48, 0]} material={F.lavaGlass()}><cylinderGeometry args={[0.055, 0.12, 0.5, 16]} /></mesh>
    {[0, 1, 2].map((i) => { const y = 0.3 + 0.18 * (1 + Math.sin(t * (0.5 + i * 0.23) + i * 2)); return <mesh key={i} position={[0.02 * Math.sin(i * 3 + t), y, 0.03]} material={F.lavaWax()} scale={[1, 1.3 + 0.2 * Math.sin(t + i), 1]}><sphereGeometry args={[0.045 - i * 0.008, 12, 10]} /></mesh>; })}
  </group>
);
/** clock radio (dynamic: jitters while blaring, can be knocked off the nightstand) */
const ClockRadio: React.FC<{ p: V3; r: V3; time: string }> = ({ p, r, time }) => (
  <group position={p} rotation={r}><Built id={`radio97|${time}`} build={(b) => F.clockRadio(b, [0, 0, 0], 0, time)} /></group>
);
const PagerFlat: React.FC<{ p: V3; rz: number; lit: boolean; jit?: number }> = ({ p, rz, lit, jit = 0 }) => (
  <group position={[p[0] + jit, p[1], p[2]]} rotation={[-Math.PI / 2 + 0.25, 0, rz + jit * 4]}><mesh material={X.pagerMat(PAGER_LINES, lit)} userData={X.cut}><planeGeometry args={[0.32, 0.2]} /></mesh></group>
);

const RoomSet: React.FC<{ t: number }> = ({ t }) => {
  const Lc = local("room", t); if (!Lc) return null;
  const { s, u } = Lc, id = s.id, T = secs(s, u); // T = shot seconds
  const out: React.ReactNode[] = [];
  let radioP: V3 = RADIO0, radioR: V3 = [0, -0.25, 0], blare = 0;

  if (id === "cold") {
    const lt = u * 2.0;
    const pose = playX([["wake_fall", 0, 2.2]], lt);
    out.push(<BrunoH key="b" t={t} pose={pose} position={[-0.5, 0.06, -2.02]} />);
    const wl = lt - 0.95, wp = wl < 0 ? { ...w_pop_up(0), y: -0.8 } : w_pop_up(wl);
    out.push(<WurstB key="w" t={t} pose={wp} position={[-1.45, 0.8, -0.75]} tape />);
    const buzz = lt > 1.1, jit = buzz ? Math.sin(t * 90) * 0.012 : 0;
    out.push(<PagerFlat key="pg" p={[NS[0] - 0.14, 0.83, NS[2] + 0.12]} rz={0.3} lit={buzz} jit={jit} />);
    if (buzz) out.push(<Facing key="bz" position={[NS[0] - 0.14, 0.97, NS[2] + 0.12]}><Spr m={X.buzzSprite()} p={[0, 0, 0]} w={0.5 + 0.08 * Math.sin(t * 40)} h={0.5} /></Facing>);
    out.push(<Built key="cas" id="ns97-cas" build={(b) => F.cassette(b, [NS[0] + 0.05, 0.815, NS[2] + 0.12], [0, -0.3, 0], "MIX 97")} />);
  } else if (id === "intro") {
    // VO beats
    const bDream = beat("intro", "Nicht"), bReal = beat("intro", "Wirklich"), bKopf = beat("intro", "Alles"), bHand = beat("intro", "Aber"), bPager = beat("intro", "piept");
    const k = (x: number) => secs(s, x);
    const held = T > k(bHand) + 1.05;
    const seq: XSeg[] = [
      ["look", 0, k(0.1), { side: -1, seat: true }], ["look", k(0.1), k(0.2), { side: 1, seat: true }], ["stare", k(0.2), k(bDream), { seat: true }],
      ["cheek_slap", k(bDream) + 0.3, k(bKopf), { seat: true }], ["head_tap", k(bKopf), k(bHand), { seat: true }],
      ["look_down", k(bHand), k(bHand) + 0.75, { side: -1, seat: true }], ["grab_side", k(bHand) + 0.75, k(bPager) - 0.1, { side: -1, seat: true }],
      ["pager_swipe", k(bPager) - 0.1, k(bPager) + 1.8, { seat: true }], ["pager_shake", k(bPager) + 1.8, 99, { seat: true }],
    ];
    const pose = playX(seq, T);
    const pagerLit = T > k(bPager) - 0.1;
    out.push(<BrunoH key="b" t={t} pose={pose} position={SEAT} prop={held ? { m: X.pagerMat(PAGER_LINES, pagerLit), side: -1, w: 0.54, h: 0.3375, off: [0.05, 0.0] } : undefined} />);
    if (!held) out.push(<PagerFlat key="pg" p={[-1.2, 0.85, 0.02]} rz={0.4} lit={false} />);
    if (held && pagerLit && T < k(bPager) + 1.4) out.push(<Facing key="bz" position={SEAT}><Spr m={X.buzzSprite()} p={[-0.25, 1.45, 0.15]} w={0.55 + 0.08 * Math.sin(t * 40)} h={0.55} /></Facing>);
    const wa = chain([{ clip: w_lie_watch, dur: secs(s, 0.4) }, { clip: "head_tilt", dur: 2.3 }, { clip: w_sniff, dur: 2.4 }, { clip: "tail_wag", dur: 9 }]);
    out.push(<WurstB key="w" t={t} pose={wa(T)} position={[-1.55, 0.8, -0.45]} tape={T < secs(s, 0.4)} />);
    out.push(<Built key="cas" id="ns97-cas" build={(b) => F.cassette(b, [NS[0] + 0.05, 0.815, NS[2] + 0.12], [0, -0.3, 0], "MIX 97")} />);
  } else if (id === "intro2") {
    const bInet = beat("intro2", "Internet"), bNavi = beat("intro2", "Navi"), bWA = beat("intro2", "WhatsApp"), bNur = beat("intro2", "Nur"), uC = beat("intro2", "Ein") - 0.01;
    const k = (x: number) => secs(s, x);
    const tJ = k(bNavi) - 0.55, tF = k(bWA) - 0.35, tD = k(bNur) - 0.25;
    if (T < k(uC)) {
      // floor: holds the pager up, searching for signal, steps left/right; Wurst sniffs the boombox
      const pose = playX([["pager_up", 0, 99]], T);
      const x = 0.75 + 0.35 * Math.sin(T * 0.9);
      const pos: V3 = [x, 0, 0.95];
      out.push(<BrunoH key="b" t={t} pose={pose} position={pos} prop={{ m: X.pagerMat(PAGER_LINES, true), side: -1, w: 0.42, h: 0.26, off: [0, 0.12] }} />);
      out.push(<Facing key="ns" position={pos}><Spr m={X.noSignalMat()} p={[-0.85, 3.05, 0.1]} w={0.42 * X.popIn(T - k(bInet))} h={0.42 * X.popIn(T - k(bInet))} /></Facing>);
    } else if (T < tD) {
      // beside the bed → hops onto the mattress → pager high, wobbles → topples along the bed
      const tl = T - (k(uC));
      let pose: Pose, pos: V3;
      if (T < tJ + 1.5) {
        pose = playX([["pager_up", 0, tJ - (k(uC))], ["jump", tJ - (k(uC)), 99]], tl);
        const ja = clamp((T - tJ - 0.38) / 0.62);
        pos = lerpV([0.55, 0, -0.15], [-0.9, 0.82, 0.0], sm(ja));
      } else {
        pose = playX([["pager_up", 0, tF - tJ - 1.5, { speed: 1.6 }], ["trip_fall", tF - tJ - 1.5, 99, { offset: 0.42 }]], T - tJ - 1.5);
        pos = [-0.9, 0.82, 0.0];
        if (T < tF) pose = { ...pose, lean: pose.lean + 0.12 * Math.sin(T * 7), roll: 0.08 * Math.sin(T * 5.3), fx: { ...pose.fx, sweat: 1 } };
      }
      const onFloorPager = T > tF + 0.3;
      out.push(<BrunoH key="b" t={t} pose={pose} position={pos} prop={onFloorPager ? undefined : { m: X.pagerMat(PAGER_LINES, true), side: -1, w: 0.42, h: 0.26, off: [0, 0.12] }} />);
      if (onFloorPager) { const fa = clamp((T - tF - 0.3) / 0.4); out.push(<PagerFlat key="pg" p={[-1.2 - 0.5 * fa, 0.85 + 0.9 * Math.sin(fa * Math.PI) * (1 - fa), -1.2 - 0.4 * fa]} rz={fa * 6} lit />); }
      out.push(<Facing key="ns" position={pos}><Spr m={X.noSignalMat()} p={[-0.85, 3.05, 0.1]} w={0.42} h={0.42} /></Facing>);
    } else {
      // sitting up on the bed foot, Wurst hops up beside him, both to camera
      const pose = playX([["dizzy", 0, 1.0, { seat: true }], ["wave", 1.0, 2.6, { seat: true }], ["idle", 2.6, 99, { seat: true }]], T - tD);
      out.push(<BrunoH key="b" t={t} pose={{ ...pose, expression: T - tD < 1.0 ? "dizzy" : "grin" }} position={SEAT} />);
      out.push(<PagerFlat key="pg" p={[-1.7, 0.85, -1.6]} rz={2.4} lit />);
    }
    // Wurst: sniffs the boombox the whole time until the end, then hops onto the bed
    if (T < tD) {
      const wa = chain([{ clip: w_sniff, dur: 3.0 }, { clip: "head_tilt", dur: 2.3 }, { clip: w_sniff, dur: 3.0 }, { clip: "tail_wag", dur: 2 }, { clip: w_sniff, dur: 9 }]);
      out.push(<WurstB key="w" t={t} pose={wa(T)} position={[-1.15, 0, 1.15]} />);
    } else {
      const wt = T - tD, hop = clamp(wt / 0.6);
      const wp = wt < 0.6 ? { ...clipAt("run", wt), y: 0.25 * Math.sin(hop * Math.PI) } : chain([{ clip: "tail_wag", dur: 1.6 }, { clip: "head_tilt", dur: 2.3 }, { clip: "tail_wag", dur: 9 }])(wt - 0.6);
      out.push(<WurstB key="w" t={t} pose={wp} position={lerpV([-1.15, 0, 1.15], [-1.45, 0.8, -0.35], sm(hop))} />);
    }
  } else if (id === "alarm") {
    const bMod = beat("alarm", "Und"), bRuf = beat("alarm", "rufst"), bKeine = beat("alarm", "Keine"), bKnopf = beat("alarm", "Knopf"), bNicht = beat("alarm", "findest");
    const k = (x: number) => secs(s, x);
    const tKnock = k(bNicht) - 0.2;
    const pos: V3 = [-0.6, 0.06, -2.0];
    const seq: XSeg[] = [
      ["wake_fall", 0, k(0.12), { speed: 0.0001 }],                                  // asleep
      ["scared", k(0.12), k(bRuf) + 0.2],                                            // woken, clutching his head (in bed)
      ["shout", k(bRuf) + 0.2, k(bKeine) - 0.1, { side: 1 }],
      ["stare", k(bKeine) - 0.1, k(bKnopf) - 0.3],
      ["slap_around", k(bKnopf) - 0.3, tKnock + 0.4, { side: 1 }],
      ["look", tKnock + 0.4, tKnock + 1.6, { side: 1 }], ["facepalm", tKnock + 1.6, 99],
    ];
    const pose = playX(seq, T);
    out.push(<BrunoH key="b" t={t} pose={pose} position={pos} />);
    if (T > k(bRuf) + 0.25 && T < k(bKeine) + 0.3) { const pk = X.popIn(T - k(bRuf) - 0.25);
      out.push(<Facing key="sb" position={pos}><Spr m={X.bubbleMat("Alexa, aus!", "shout", -1, 768, 360)} p={[1.15, 2.6, 0.15]} w={1.25 * pk} h={0.58 * pk} /></Facing>); }
    if (T > k(bKeine) + 0.1 && T < k(bKnopf)) out.push(<Facing key="q" position={pos}><Spr m={X.qMat()} p={[-0.6, 2.4, 0.15]} w={0.3} h={0.38} r={0.2} /></Facing>);
    // radio: blares all shot long; DJ talks over the song; knocked off at tKnock
    blare = 1;
    const jit = Math.sin(t * 70) * 0.01;
    if (T < tKnock) { radioP = [RADIO0[0] + jit, RADIO0[1], RADIO0[2]]; radioR = [0, -0.25, jit * 3]; }
    else { const f = clamp((T - tKnock) / 0.45); const bounce = Math.abs(Math.sin(clamp((T - tKnock - 0.45) / 0.4) * Math.PI)) * 0.08 * (T - tKnock < 0.85 ? 1 : 0);
      radioP = [RADIO0[0] + 0.45 * f + jit * 0.5, 0.8 * (1 - f * f) + bounce, RADIO0[2] + 0.35 * f]; radioR = [0.0, -0.25 - 1.2 * f, -1.7 * f]; }
    const djOn = T > k(bMod) + 0.4 && T < k(bRuf);
    const nAt: V3 = [radioP[0], radioP[1] + 0.25, radioP[2] + 0.1];
    out.push(<Notes key="n" t={t} at={nAt} n={6} spread={0.35} size={0.26} rise={1.1} speed={0.9} droop={djOn ? 0.5 : 0} />);
    out.push(<Facing key="bl" position={[radioP[0] + 0.12, radioP[1] + 0.12, radioP[2] + 0.05]}><Spr m={X.blareMat()} p={[0.25, 0, 0]} w={0.42 + 0.05 * Math.sin(t * 30)} h={0.42} /></Facing>);
    if (djOn) { const pk = X.popIn(T - k(bMod) - 0.4);
      out.push(<Facing key="dj" position={[radioP[0], radioP[1], radioP[2]]}><Spr m={X.bubbleMat("DJ: …und jetzt\nder Verkehr!", "shout", -1, 768, 380, "#fff6c8")} p={[0.55, 0.85, 0.1]} w={1.1 * pk} h={0.54 * pk} r={0.05 * Math.sin(t * 6)} /></Facing>); }
    // Wurst on the bed: wakes, covers her ears
    const wa = chain([{ clip: "sleep", dur: k(0.12) }, { clip: "scared", dur: 1.2 }, { clip: "hide_paws", dur: 2.2 }, { clip: "hide_paws", dur: 2.2 }, { clip: "head_tilt", dur: 2.3 }, { clip: "hide_paws", dur: 9 }]);
    out.push(<WurstB key="w" t={t} pose={wa(T)} position={[-1.5, 0.8, -0.55]} />);
    out.push(<PagerFlat key="pg" p={[NS[0] - 0.2, 0.83, NS[2] + 0.14]} rz={0.3} lit={false} />);
  }
  if (id !== "alarm") radioP = RADIO0;
  return <>{out}<ClockRadio p={radioP} r={radioR} time={id === "alarm" ? "7:00" : "6:58"} />{void blare}</>;
};

// ================================================================== HALL (vcr, phone, q1)
const HallStatic: React.FC = () => (<>
  <RoomShell id="hall97" spec={HALL} />
  <Built id="hall97-furn" build={(b) => buildHall(b)} />
</>);
const RECV_HOOK: V3 = [PHONE_AT[0] - 0.29, PHONE_AT[1] - 0.02, PHONE_AT[2] + 0.17];
const BRUNO_PHONE: V3 = [1.72, 0, -1.3];

/** cord points: phone → (loops around Bruno) → (loop around Wurst) → receiver end */
function cordPts(s: Shot, t: number, end: V3, wrapB: number, bp: V3, wrapW: number, wp: V3, sitting = false): V3[] {
  const pts: V3[] = [PHONE_CORD0, [PHONE_CORD0[0] - 0.05, 0.75, PHONE_CORD0[2] + 0.2]];
  if (wrapW > 0.02) { const n = Math.round(10 * wrapW); for (let i = 0; i <= n; i++) { const a = (i / 10) * Math.PI * 2 + 1.0; pts.push([wp[0] + 0.5 * Math.cos(a), 0.22 + 0.06 * Math.sin(a * 2), wp[2] + 0.34 * Math.sin(a)]); } }
  if (wrapB > 0.02) {
    const yaw = yawAt(s, t, bp), n = Math.round(12 * wrapB * 2.2);
    const y0 = sitting ? 0.25 : 0.55, y1 = sitting ? 0.85 : 1.2;
    for (let i = 0; i <= n; i++) { const a = (i / 12) * Math.PI * 2 - 0.4, h = i / Math.max(1, n); pts.push(fromLocal(bp, yaw, [0.52 * Math.cos(a), y0 + (y1 - y0) * h, 0.34 * Math.sin(a)])); }
  } else pts.push([lerp(PHONE_CORD0[0], end[0], 0.6), Math.min(end[1], 0.9) - 0.2, lerp(PHONE_CORD0[2], end[2], 0.6) - 0.15]);
  pts.push(end);
  return pts;
}

const HallSet: React.FC<{ t: number }> = ({ t }) => {
  const Lc = local("hall", t); if (!Lc) return null;
  const { s, u } = Lc, id = s.id, T = secs(s, u);
  const k = (x: number) => secs(s, x);
  const out: React.ReactNode[] = [];
  const blinkOn = (t % 1) < 0.5;
  let receiverInHand = false;

  if (id === "vcr") {
    const bSchau = beat("vcr", "schaust"), bBlinkt = beat("vcr", "blinkt"), bImmer = beat("vcr", "Wie", 1), bSogar = beat("vcr", "Sogar"), bHier = beat("vcr", "Hier");
    const tArrive = k(bSchau) + 0.2;
    // walk in from Bruno's room door (left wall) to the Kommode
    const walkT = Math.min(T, tArrive);
    const pos: V3 = pathV(T, [[0, [-3.1, 0, 0.45]], [k(bSchau) * 0.55, [-1.8, 0, -0.6]], [tArrive, [-0.55, 0, -1.25]]]);
    const seq: XSeg[] = [
      ["walk", 0, k(bSchau) * 0.45], ["pocket_pat", k(bSchau) * 0.45, k(bSchau) * 0.45 + 1.1], ["walk", k(bSchau) * 0.45 + 1.1, tArrive],
      ["look", tArrive, k(bBlinkt) + 0.4, { side: 1 }], ["stare", k(bBlinkt) + 0.4, k(bImmer)],
      ["press", k(bImmer), k(bSogar) - 0.1, { side: 1 }], ["shrug", k(bSogar) - 0.1, k(bSogar) + 1.7], ["think", k(bSogar) + 1.7, 99],
    ];
    void walkT;
    const pose = playX(seq, T);
    out.push(<BrunoH key="b" t={t} pose={pose} position={pos} />);
    // Wurst trots in behind him, sits under the Kommode, barks at the digits from "Sogar Wurst"
    const wpos: V3 = pathV(T, [[0.6, [-3.2, 0, 0.9]], [tArrive + 0.5, [0.95, 0, -1.1]]]);
    const wa = chain([{ clip: "walk", dur: Math.max(0.1, tArrive - 0.1), opts: { inPlace: true } }, { clip: "head_tilt", dur: Math.max(0.1, k(bSogar) - tArrive + 0.1) }, { clip: "bark", dur: 0.9, opts: { variant: "double" } },
      { clip: "bark", dur: 0.9 }, { clip: "head_tilt", dur: 1.2 }, { clip: "bark", dur: 1.3, opts: { variant: "double" } }, { clip: "bark", dur: 0.9 }, { clip: "tail_wag", dur: 9 }]);
    const wp = wa(T);
    const facingLeft = T > tArrive + 0.3;
    out.push(<WurstB key="w" t={t} pose={{ ...wp, head: wp.head + (T > k(bSogar) ? 0.35 : 0) }} position={wpos} flip={facingLeft} />);
    if (T > k(bHier)) out.push(<Facing key="q" position={wpos}><Spr m={X.qMat()} p={[-0.05, 1.0, 0.1]} w={0.22} h={0.28} r={0.2} /></Facing>);
  } else if (id === "phone" || id === "q1") {
    let bp: V3 = BRUNO_PHONE, pose: Pose, wpos: V3 = [0.9, 0, -0.9], wp: WurstPose, wrapB = 0, wrapW = 0, sitting = false, wflip = false;
    if (id === "phone") {
      const bFam = beat("phone", "Und"), bOma = beat("phone", "Omas"), bKumpel = beat("phone", "Die", 1), bPizza = beat("phone", "Pizzeria"), bHeute = beat("phone", "Heute");
      const tPick = k(0.12);
      receiverInHand = T > tPick + 0.25;
      const tPace0 = k(bKumpel) - 0.2, tPace1 = k(bHeute) - 0.4;
      const seq: XSeg[] = [
        ["idle", 0, tPick - 0.4], ["grab_side", tPick - 0.4, tPick + 0.3, { side: 1 }], ["phone_talk", tPick + 0.3, k(bOma) - 0.1],
        ["dial", k(bOma) - 0.1, tPace0, { side: 1 }], ["walk", tPace0, tPace1], ["tangled", tPace1, k(bHeute) + 0.3], ["phone_think", k(bHeute) + 0.3, 99],
      ];
      pose = playX(seq, T);
      if (T > tPace0 && T < tPace1) { pose = { ...pose, armL: 2.94, armLenL: 0.96, holdL: "none", expression: "talk" }; }
      if (T > tPick + 0.3 && T < tPace0 && !(T > k(bOma) - 0.1)) pose = { ...pose, armL: 2.94, armLenL: 0.96, holdL: "none" };
      if (T > k(bOma) - 0.1 && T < tPace0) pose = { ...pose, armL: 2.94, armLenL: 0.96, holdL: "none", armR: pose.armR + 0.3 };
      if (T > tPace1) pose = { ...pose, armL: 2.94, armLenL: 0.96, holdL: "none" };
      // pacing: two small circles → cord wraps round him; Wurst runs the other way round and gets wrapped too
      const pc = clamp((T - tPace0) / Math.max(0.1, tPace1 - tPace0));
      const ang = pc * Math.PI * 2 * 1.5;
      bp = [BRUNO_PHONE[0] - 0.35 + 0.35 * Math.cos(ang), 0, BRUNO_PHONE[2] + 0.3 * Math.sin(ang)];
      wrapB = clamp((T - tPace0 - 0.5) / Math.max(0.1, tPace1 - tPace0)) * 1.3;
      wrapW = clamp((T - tPace0 - 1.0) / Math.max(0.1, tPace1 - tPace0 - 1.0));
      if (T < tPace0) { wpos = [0.75, 0, -0.85]; wp = chain([{ clip: "idle", dur: k(bFam) }, { clip: "head_tilt", dur: 2.3 }, { clip: "tail_wag", dur: 99 }])(T); }
      else if (T < tPace1 + 0.3) { const wa2 = -ang * 1.3 + Math.PI; wpos = [bp[0] + 0.75 * Math.cos(wa2), 0, bp[2] + 0.5 * Math.sin(wa2)]; wp = clipAt("run", T, { inPlace: true }); wflip = Math.sin(wa2) > 0; }
      else { wpos = [bp[0] - 0.75, 0, bp[2] + 0.45]; wp = { ...clipAt("scared", Math.min(T - tPace1, 1.2)), ex: "dizzy" }; }
      if (T > tPace1) { const q = clamp((T - k(bHeute)) / 0.6); if (q > 0) out.push(<Facing key="qq" position={bp}>
        {[0, 1, 2].map((i) => <Spr key={i} m={X.qMat(i === 1 ? "#ffffff" : "#ffd21e")} p={[0.55 + i * 0.32, 2.45 + 0.12 * Math.sin(t * 3 + i), 0.15]} w={0.28 * X.popIn(T - k(bHeute) - i * 0.25)} h={0.35 * X.popIn(T - k(bHeute) - i * 0.25)} r={0.2 - i * 0.15} />)}</Facing>); }
      // family listening: mum + kid at the living-room door, dad at the other door
      const lis = T > k(bFam) - 0.3;
      const fp = (t0: number) => playX([["idle", 0, t0], ["lean_listen", t0, t0 + 3.0], ["idle", t0 + 3.0, 99]], T);
      if (lis) {
        out.push(<Bruno key="mum" kind="mum" t={t} pose={{ ...fp(k(bFam) - 0.3), fx: {} }} position={[3.68, 0, -0.45]} scale={0.98} />);
        out.push(<Bruno key="kid" kind="kid" t={t} pose={{ ...fp(k(bFam)), fx: {} }} position={[3.62, 0, 0.15]} scale={0.72} />);
        out.push(<Bruno key="dad" kind="operator" t={t} pose={{ ...fp(k(bFam) + 0.3), fx: {} }} position={[-3.68, 0, 0.75]} scale={1.0} />);
      }
    } else { // q1: on the floor, tangled, Wurst on his lap, both look into the camera
      receiverInHand = true; sitting = true; wrapB = 1.2; wrapW = 0;
      bp = [1.25, 0, -1.0];
      pose = playX([["sit_idle", 0, 99]], T + 1.0);
      pose = { ...pose, armL: 2.6 + 0.04 * Math.sin(t * 1.3), armLenL: 0.82, holdL: "none", armR: 0.5 + 0.1 * Math.sin(t * 0.8) };
      wpos = toward(s, t, [bp[0], 0, bp[2]], 0.45, 0.12); wpos = [wpos[0], 0.12, wpos[2]];
      wp = chain([{ clip: "idle", dur: 2.6 }, { clip: "head_tilt", dur: 2.3 }, { clip: "tail_wag", dur: 1.6 }, { clip: "idle", dur: 2.0 }, { clip: "head_tilt", dur: 2.3 }, { clip: "tail_wag", dur: 9 }])(T);
    }
    out.push(<BrunoH key="b" t={t} pose={pose} position={bp} prop={receiverInHand ? { m: X.receiverSprite(), side: -1, w: 0.2, h: 0.5, off: [-0.02, -0.02], r: 0.15 } : undefined} />);
    out.push(<WurstB key="w" t={t} pose={wp} position={wpos} flip={wflip} scale={id === "q1" ? 1.0 : 1.15} />);
    // the receiver + coiled cord
    let end: V3;
    if (receiverInHand) { const yaw = yawAt(s, t, bp); const [hx, hy] = handPos(pose, -1, t); end = fromLocal(bp, yaw, [hx - 0.02, hy - 0.26, -0.05]); }
    else {
      const tPick = k(0.12), g = clamp((T - (tPick - 0.15)) / 0.4);
      const rp: V3 = lerpV(RECV_HOOK, [RECV_HOOK[0] - 0.15, RECV_HOOK[1] + 0.2, RECV_HOOK[2] + 0.25], g);
      out.push(<group key="rcv" position={rp} rotation={[0, 0, 0.1 * g]}><Built id="hall97-recv" build={(b) => buildReceiver(b)} /></group>);
      end = [rp[0], rp[1] - 0.24, rp[2] + 0.02];
    }
    out.push(<CoilCord key="cord" pts={cordPts(s, t, end, wrapB, bp, wrapW, wpos, sitting)} />);
    // rotary dial: the finger ring turns while dialling
    const dialing = id === "phone" && T > k(beat("phone", "Omas")) - 0.1 && T < k(beat("phone", "Die", 1)) - 0.2;
    const ringRot = dialing ? -((t * 2.2) % 1) * 2.6 * (Math.sin(t * 2.2 * Math.PI * 2) > 0 ? 1 : 0.4) : 0;
    out.push(<mesh key="ring" position={[PHONE_AT[0], PHONE_AT[1], PHONE_AT[2] + 0.17]} rotation={[0, 0, ringRot]} material={dialRing()}><circleGeometry args={[0.15, 32]} /></mesh>);
    if (id === "phone" && T < k(0.12)) out.push(<Facing key="ring2" position={[PHONE_AT[0] + 0.05, PHONE_AT[1] + 0.25, PHONE_AT[2] + 0.3]}><Spr m={X.buzzSprite()} p={[0, 0.1, 0]} w={0.55 + 0.06 * Math.sin(t * 40)} h={0.55} /></Facing>);
  }
  if (id !== "phone" && id !== "q1") {
    out.push(<group key="rcv" position={RECV_HOOK}><Built id="hall97-recv" build={(b) => buildReceiver(b)} /></group>);
    out.push(<CoilCord key="cord" pts={[PHONE_CORD0, [PHONE_CORD0[0] - 0.08, 0.95, PHONE_CORD0[2] + 0.12], [RECV_HOOK[0], RECV_HOOK[1] - 0.24, RECV_HOOK[2] + 0.02]]} />);
    out.push(<mesh key="ring" position={[PHONE_AT[0], PHONE_AT[1], PHONE_AT[2] + 0.17]} material={dialRing()}><circleGeometry args={[0.15, 32]} /></mesh>);
  }
  // VCR digits: "00:00" blinking at 1 Hz in every hall shot
  out.push(<mesh key="lcd" position={LCD_AT} material={vcrDigits(blinkOn)}><planeGeometry args={[0.205, 0.087]} /></mesh>);
  return <>{out}</>;
};

// ================================================================== KITCHEN (note)
const KITCHEN: RoomSpec = {
  w: 6.0, d: 5.0, h: 3.6, floor: "tiles", floorColor: "#b89a78", wall: "#efe6cf",
  walls: { back: [{ kind: "window", at: 0.45, w: 1.4, opts: { halfCurtain: true, outside: "yard_morning" } }], right: [{ kind: "door", at: 1.9, w: 1.2, open: 0.5 }] },
  tiles: [["right", -2.5, 0.75, 1.36, 2.42]],
};
const NOTE_AT: V3 = [-2.1, 1.78, 1.2];
const KitchenStatic: React.FC = () => (
  <>
    <RoomShell id="kitchen97" spec={KITCHEN} />
    <Built id="kitchen97-furn" build={(b) => {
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
      b.cyl(paint("#e8e0cc"), [-1.45, 1.08, -1.35], 0.07, 0.14, 0.065, 14).cyl(paint("#3a5a9a"), [-2.0, 1.06, -1.6], 0.09, 0.1, 0.07, 14);
      b.cyl(paint("#b08050", { pattern: "wood" }), [-2.2, 1.07, -1.25], 0.2, 0.12, 0.16, 16).box(paint("#d8a860"), [-2.2, 1.13, -1.25], [0.22, 0.06, 0.12]);
      fridgeNote(b, NOTE_AT, Math.PI / 2);
    }} />
  </>
);
const KitchenSet: React.FC<{ t: number }> = ({ t }) => {
  const Lc = local("kitchen", t); if (!Lc) return null;
  const { s, u } = Lc, T = secs(s, u), k = (x: number) => secs(s, x);
  const bZettel = beat("note", "Zettel"), bKeine = beat("note", "Keine"), bTipp = beat("note", "tippst"), bHerz = beat("note", "Herzchen");
  const tArr = k(bZettel) + 0.3;
  const pos: V3 = pathV(T, [[0, [2.6, 0, 1.9]], [tArr, [-1.55, 0, 1.75]]]);
  const tTap = k(bTipp) + 0.15;
  const seq: XSeg[] = [["walk", 0, tArr], ["look", tArr, tArr + 1.2, { side: -1 }], ["idle", tArr + 1.2, k(bKeine)], ["think", k(bKeine), tTap - 0.3],
    ["double_tap", tTap - 0.3, k(bHerz) + 0.3, { side: -1 }], ["stare", k(bHerz) + 0.3, k(bHerz) + 1.2], ["shrug", k(bHerz) + 1.2, 99]];
  const pose = playX(seq, T);
  const out: React.ReactNode[] = [<BrunoH key="b" t={t} pose={pose} position={pos} />];
  // "loading": spinner beside the note while he waits
  const NOTE_FX: V3 = [NOTE_AT[0] + 0.12, NOTE_AT[1], NOTE_AT[2]];
  if (T > k(bKeine) - 0.6 && T < tTap - 0.2) out.push(<Facing key="sp" position={NOTE_FX}><mesh position={[0.0, 0.52, 0.05]} rotation={[0, 0, -t * 6]} material={X.spinnerMat()} userData={X.cut}><planeGeometry args={[0.3, 0.3]} /></mesh></Facing>);
  // tap rings (2 taps) on the note
  for (const [i, tt] of [[0, tTap + 0.25], [1, tTap + 0.5]] as const) { const d = T - tt; if (d > 0 && d < 0.35) out.push(<Facing key={"r" + i} position={NOTE_FX}><Spr m={X.ringMat()} p={[0.0, -0.05, 0.06]} w={0.12 + d * 0.9} h={0.12 + d * 0.9} /></Facing>); }
  // the expected heart: dashed outline pops, hangs, then drops + puff ("Kein Herzchen")
  const hd = T - (tTap + 0.75);
  if (hd > 0 && hd < k(bHerz) - tTap + 1.4) {
    const fall = clamp((T - k(bHerz) - 0.2) / 0.5);
    out.push(<Facing key="h" position={NOTE_FX}><Spr m={X.heartMat(false)} p={[0.05, 0.5 - 0.9 * fall * fall + 0.03 * Math.sin(t * 4), 0.08]} w={0.36 * X.popIn(hd)} h={0.34 * X.popIn(hd)} r={0.6 * fall} /></Facing>);
  }
  const pd = T - (k(bHerz) + 0.7);
  if (pd > 0 && pd < 0.5) out.push(<Facing key="pf" position={NOTE_FX}><Spr m={X.puffMat()} p={[0.1, -0.35, 0.08]} w={0.3 + pd} h={0.3 + pd} /></Facing>);
  // Wurst on the Eckbank
  const wa = chain([{ clip: w_lie_watch, dur: tArr + 0.5 }, { clip: "head_tilt", dur: 2.3 }, { clip: w_lie_watch, dur: Math.max(0.1, tTap - tArr - 2.0) }, { clip: "head_tilt", dur: 2.3 }, { clip: "tail_wag", dur: 9 }]);
  out.push(<WurstB key="w" t={t} pose={wa(T)} position={[-2.35, 0.66, -1.0]} flip={false} />);
  // kitchen radio plays softly
  out.push(<Notes key="n" t={t} at={[0.55, 1.75, -2.35]} n={3} spread={0.15} size={0.18} speed={0.55} />);
  return <>{out}</>;
};

// ================================================================== export
export const HomeSets: React.FC<{ t: number }> = ({ t }) => (<>
  <Root id="room">
    <RoomStatic />
    <InLight t={t} target={[0, 1, -0.6]} sunFrom={[-2.2, 5.5, -9]} sun={2.8} hemi={0.85} front={0.75} />
    <LavaLamp p={[2.75, 1.05, -0.05]} t={t} s={1.15} />
    <RoomSet t={t} />
  </Root>
  <Root id="hall">
    <HallStatic />
    <InLight t={t} target={[0, 1, -0.8]} sunFrom={[-5, 6, 6]} sun={1.6} hemi={0.95} front={0.85} shadow={false} />
    <HallSet t={t} />
  </Root>
  <Root id="kitchen">
    <KitchenStatic />
    <InLight t={t} target={[0, 1, -0.8]} sunFrom={[2.2, 5.5, -9]} sun={2.6} hemi={0.9} front={0.75} />
    <KitchenSet t={t} />
  </Root>
</>);
