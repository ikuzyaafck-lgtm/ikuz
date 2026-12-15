// 1997 long — agent "town2" ONLY. Sets: "bus","square","station". See video_97/BRIEF.md.
// Shots: walkman · skip · window · q2 (BUS), fountain (SQUARE, golden 17:00), run (STATION square + Bahnhofstraße).
// All choreography runs in REAL seconds from the shot start (lt), with beats taken from the voice-over words at runtime
// (beat(): vo.json word time inside the shot, else a char-position estimate from the line text) → retime-safe.
// Library: s90/town (MarketSquare), s90/town_props (booth, fountain, clock, sprites), s90/clips_town (clips + rigPoint),
// ./town2_props (tod sky/lights, bus copy, station, sprites, Jens).
import * as THREE from "three";
import React from "react";
import { setGroups, setOrigin } from "../shared/registry";
import { SHOTS, Shot, clamp } from "../shared/timeline";
import { todAt, light, Light } from "../shared/tod";
import { cameraAt } from "../camera/rig";
import { Bruno, headPos } from "../characters/anim/Bruno";
import { REST, Pose, kf } from "../characters/anim/bruno";
import { Wurst } from "../characters/wurst/Wurst";
import { WurstPose, clipAt, REST as WREST } from "../characters/wurst/anim";
import type { V3 } from "../kit/build";
import { MarketSquare, BOOTH_P, CLOCK_P } from "../s90/town";
import { PhoneBooth, PhoneCord, Billboard, Sprite, SignPost, burstMat, noteMat, ringArcMat, receiverMat, headphoneMat, walkmanMat, BOOTH } from "../s90/town_props";
import { playB, poseB, rigPoint, wSit, wWind, wSnap, wurstMouth } from "../s90/clips_town";
import { TodSky, TodLights, BusInterior, PassingTown, BUS, StationWorld, ST, thoughtMat, walkmanBigMat, reelMat, jamCassetteMat, pencilMat, spinArcMat, batteryMat,
  droopNoteMat, sparkleMat, speechMat, ghostPhoneMat, poofMat, speedMat, dustMat, cassetteMat, huffMat } from "./town2_props";
import { buildBike } from "../kit/street";
import { Merged } from "../s90/town_props";

export const HAZE: Record<string, number> = { bus: 0.12, square: 0.22, station: 0.22 };
export const FOG: Record<string, THREE.Fog | null> = { bus: new THREE.Fog("#e6dccc", 120, 420), square: new THREE.Fog("#e6dccc", 120, 420), station: new THREE.Fog("#e6dccc", 120, 420) };

const Root: React.FC<{ id: string; children?: React.ReactNode }> = ({ id, children }) => { const o = setOrigin(id);
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set(id, g); }}>{children}</group>; };

// ------------------------------------------------------------------ timing
import { beat, SHOT, runPhases } from "./town2_beats";
/** the set's shot containing t (or the nearest one in time) */
function activeShot(set: string, t: number): Shot {
  const l = SHOTS.filter((s) => s.set === set); const inS = l.find((s) => t >= s.from && t < s.to); if (inS) return inS;
  return l.reduce((a, s) => (Math.min(Math.abs(t - s.from), Math.abs(t - s.to)) < Math.min(Math.abs(t - a.from), Math.abs(t - a.to)) ? s : a), l[0]);
}
const env = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const popK = (t: number, a: number, b: number) => (t < a || t > b ? 0 : Math.min(1, (t - a) / 0.14, (b - t) / 0.12));
const pop = (k: number) => Math.min(1, k * 1.4) * (k < 1 ? 1 + Math.sin(k * Math.PI) * 0.18 : 1);
function yawFor(shot: Shot, t: number, p: V3) { const c = cameraAt(shot, t); return Math.atan2(c.pos.x - p[0], c.pos.z - p[2]); }
const toWorld = (p: V3, yaw: number, x: number, y: number, z = 0): V3 => [p[0] + x * Math.cos(yaw) + z * Math.sin(yaw), p[1] + y, p[2] - x * Math.sin(yaw) + z * Math.cos(yaw)];

// ------------------------------------------------------------------ pose helpers
const P = (o: Partial<Pose>): Pose => ({ ...REST, ...o, fx: { ...(o.fx || {}) } });
const withLegs = (up: Pose, low: Pose): Pose => ({ ...up, legL: low.legL, legR: low.legR, kneeL: low.kneeL, kneeR: low.kneeR, liftL: low.liftL, liftR: low.liftR, dy: low.dy, shinsFront: low.shinsFront });
const W = (o: Partial<WurstPose>): WurstPose => ({ ...WREST, ...o });
const mixP = (a: Pose, b: Pose, k: number): Pose => { const o: any = {}; for (const key of Object.keys(REST) as (keyof Pose)[]) { const va = a[key] as any, vb = b[key] as any; o[key] = typeof va === "number" ? va + (vb - va) * k : k < 0.5 ? va : vb; } o.fx = k < 0.5 ? a.fx : b.fx; return o; };

type Attach = { part: "head" | "handL" | "handR" | "torso"; x: number; y: number; z?: number; m: THREE.Material; w: number; h: number; r?: number; spin?: number };
/** Bruno (or Jens) + sprites glued to head/hands/torso (same billboard frame) */
const BrunoX: React.FC<{ t: number; p: V3; pose: Pose; items?: Attach[]; extra?: React.ReactNode; kind?: any; flip?: boolean }> = ({ t, p, pose, items = [], extra, kind, flip = false }) => <>
  <Bruno t={t} position={p} pose={pose} kind={kind} flip={flip} />
  {(items.length > 0 || extra) && <Billboard p={p}>
    {items.map((a, i) => { const [x, y, ang] = rigPoint(pose, t, a.part, a.x, a.y); return <Sprite key={i} m={a.m} p={[x, y, a.z ?? 0.09]} w={a.w} h={a.h} r={(a.part === "torso" ? 0 : ang) + (a.r ?? 0)} />; })}
    {extra}
  </Billboard>}
</>;
const WurstX: React.FC<{ t: number; p: V3; pose: WurstPose; flip?: boolean; scale?: number }> = ({ t, p, pose, flip = false, scale = 1 }) => <Wurst position={p} pose={pose} flip={flip} clock={t} scale={scale} />;
const Burst: React.FC<{ p: V3; text: string; k: number; size?: number; tail?: number; fill?: string; fg?: string; r?: number }> = ({ p, text, k, size = 0.8, tail = 0, fill = "#fff", fg = "#e0302a", r = 0 }) => {
  if (k <= 0.01) return null; const s = size * pop(k);
  return <Billboard p={p}><Sprite m={burstMat(text, fill, fg, tail)} p={[0, 0, 0]} w={s} h={s * 0.75} r={r} /></Billboard>;
};

// ================================================================== BUS (walkman · skip · window · q2)
const B_BUS: V3 = [0.1, 0.31, -BUS.hw + 0.66], W_BUS: V3 = [1.0, BUS.seatH + 0.07, -BUS.hw + 0.62];
/** both hands hold the Walkman in front of the belly; nod = head bob amount */
const holdUp = (t: number, o: Partial<Pose> = {}, nod = 1): Pose => {
  const b = t / 0.6 * Math.PI * 2;
  return P({ armL: -0.42, armLenL: 0.8, armLFront: true, armR: -0.32, armLenR: 0.82, armRFront: true, holdL: "open", holdR: "open",
    headY: -0.03 * Math.abs(Math.sin(b / 2)) * nod, headTilt: 0.1 * Math.sin(b / 2) * nod, lean: 0.035 * Math.sin(b / 2 + 0.4) * nod, squash: 1 + 0.008 * Math.sin(b) * nod, expression: "smile", ...o });
};
const WM_Y = 0.93; // walkman centre on the torso (root frame)
const BusWorld: React.FC<{ t: number; L: Light; ph: number }> = ({ t, L, ph }) => {
  const s = activeShot("bus", t), id = s.id, lt = t - s.from, D = s.to - s.from;
  const legs = poseB("bliss_sit", lt);
  const vib = 0.012 * Math.sin(t * 23) + 0.006 * Math.sin(t * 37);
  let up: Pose = holdUp(lt);
  let wm: { m: THREE.Material; w: number; h: number; y: number; reel: number } | null = { m: walkmanBigMat(-1), w: 0.42, h: 0.323, y: WM_Y, reel: 1 };
  let wp: WurstPose = wWind(lt), wFlip = true;
  const items: Attach[] = [{ part: "head", x: 0, y: 0.5, m: headphoneMat(), w: 1.15, h: 1.15, z: 0.055 }];
  const fx: React.ReactNode[] = []; // sprites in Bruno's billboard frame (root coords)
  const world: React.ReactNode[] = [];
  let notes = 1, droop = 0, sparkle = 0, warm = 0;

  if (id === "walkman") {
    const bDu = beat("walkman", "saßt") - 0.2, bFin = beat("walkman", "Aufnahmetaste"), bMod = beat("walkman", "Moderator") - 0.15;
    up = holdUp(lt, { expression: lt < bDu ? "smile" : "smile" }, 1);
    if (lt > bDu && lt < bMod) up = { ...up, headTilt: up.headTilt * 0.5 + 0.12, expression: "smile" };
    if (lt >= bMod) { const k = lt - bMod; up = { ...up, expression: k < 0.5 ? "surprised" : "annoyed", headTilt: -0.12 * Math.sin(k * 9) * Math.exp(-k * 1.5) - 0.06, headY: -0.03, lean: 0.02, fx: { mark: k > 0.05 && k < 0.9 ? 1 : 0, markText: "!" } }; notes = 0; }
    const tk = popK(lt, bDu, D - 0.35);
    if (tk > 0) { const f: 0 | 1 | 2 = lt < bFin + 0.15 ? 0 : lt < bMod ? 1 : 2; const sc = pop(tk);
      fx.push(<Sprite key="th" m={thoughtMat(f)} p={[-0.95, 2.95 + 0.03 * Math.sin(lt * 2), 0.12]} w={1.5 * sc} h={1.22 * sc} r={f === 2 ? 0.03 * Math.sin(lt * 30) : 0} />); }
    if (lt > bMod) wp = { ...wWind(lt), ex: "sulky" };
  } else if (id === "skip") {
    const bVor = beat("skip", "Vorspulen"), bRat = beat("skip", "raten."), bBat = beat("skip", "Batterien") - 0.1, bBand = beat("skip", "Band") - 0.3, bBlei = beat("skip", "Bleistift."), bDu = beat("skip", "Du") - 0.1;
    if (lt < bVor) { // swipes on the Walkman like on a phone
      const sw = lt > 0.3 && lt < bVor - 0.6 ? Math.sin((lt - 0.3) * 7) : 0;
      up = P({ armL: -0.55, armLenL: 0.74, armLFront: true, holdL: "open", armR: -0.75 + 0.22 * sw, armLenR: 0.7, armRFront: true, holdR: "point",
        headY: -0.04, headTilt: -0.06, expression: lt < bVor * 0.55 ? "curious" : "stunned", fx: { mark: lt > bVor * 0.55 ? 1 : 0, markText: "?" } });
      wm = { m: walkmanBigMat(-1), w: 0.42, h: 0.323, y: 1.0, reel: 1 };
    } else if (lt < bBat) { // FF … guess … wrong song … FF again
      const ff1 = lt > bVor + 0.15 && lt < bRat + 0.2, ff2 = lt > bRat + 1.15 && lt < bBat - 0.15, ff = ff1 || ff2;
      const press = ff ? 0.04 : 0;
      up = P({ armL: -0.5, armLenL: 0.76, armLFront: true, holdL: "open", armR: -0.62, armLenR: 0.62 + press, armRFront: true, holdR: "point",
        headTilt: ff ? 0.05 * Math.sin(lt * 30) : 0.18, headY: -0.03, squash: 1 + (ff ? 0.01 * Math.sin(lt * 40) : 0),
        expression: ff ? "curious" : lt < bRat + 0.75 ? "think" : "annoyed", fx: { mark: !ff && lt > bRat + 0.75 && lt < bRat + 1.15 ? 1 : 0, markText: "?" } });
      wm = { m: walkmanBigMat(ff ? 2 : -1), w: 0.42, h: 0.323, y: 0.9, reel: ff ? 9 : 1 };
      notes = ff ? 0 : 1;
      if (ff) { const k = Math.min(1, ((lt - (ff1 ? bVor + 0.15 : bRat + 1.15)) / 0.2)); fx.push(<Sprite key="ff" m={burstMat("SSSRRR!", "#fff6c8", "#2a5ad8")} p={[0.4, 1.27 + 0.02 * Math.sin(lt * 50), 0.14]} w={0.46 * pop(k)} h={0.345 * pop(k)} r={0.05 * Math.sin(lt * 45)} />); }
    } else if (lt < bBand) { // batteries die: notes droop + warble
      const k = env(lt, bBat, bBat + 1.2);
      up = { ...holdUp(lt * (1 - 0.6 * k), {}, 1 - 0.7 * k), headY: -0.06 * k, headTilt: 0.15 * k + 0.04 * Math.sin(lt * 2.5), squash: 1 - 0.03 * k, expression: k < 0.3 ? "curious" : "worried" };
      wm = { m: walkmanBigMat(-1), w: 0.42, h: 0.323, y: WM_Y, reel: 1 - 0.8 * k };
      notes = 0; droop = 1;
      const bl = Math.floor(lt * 3) % 2 === 0;
      fx.push(<Sprite key="bat" m={batteryMat(bl)} p={[-0.55, 1.35, 0.14]} w={0.34} h={0.19} />);
      wp = { ...wSit(lt + 2), earN: -0.3, earF: -0.2, head: -0.1 + 0.05 * Math.sin(lt * 2), ex: "sulky" };
    } else if (lt < bDu) { // the tape hangs → pencil rescue
      const crank0 = bBlei - 0.6, kTape = 1 - env(lt, crank0 + 0.2, bDu - 0.1);
      const shock = lt < bBand + 0.7;
      up = P({ armL: -0.6, armLenL: 0.72, armLFront: true, holdL: "open", armR: -0.85 + (lt > crank0 ? 0.12 * Math.sin(lt * 12) : 0), armLenR: 0.62 + (lt > crank0 ? 0.05 * Math.cos(lt * 12) : 0), armRFront: true, holdR: "open",
        headY: -0.05, headTilt: shock ? 0.05 * Math.sin(lt * 25) : -0.08, expression: shock ? "shocked" : lt < crank0 ? "think" : "curious", fx: { mark: shock ? 1 : 0, markText: "!" } });
      wm = null; notes = 0;
      const CX = 0.0, CY = 1.02;
      fx.push(<Sprite key="cas" m={jamCassetteMat(Math.round(kTape * 5) / 5)} p={[CX, CY - 0.04, 0.12]} w={0.5} h={0.467} />);
      if (lt > crank0 - 0.25) { const a = (lt - crank0) * 12, R = 0.0, hubX = CX - 0.09, hubY = CY + 0.005; // pencil stuck in the left hub, cranked round
        fx.push(<Sprite key="pen" m={pencilMat()} p={[hubX + Math.sin(a) * 0.05 + 0.09, hubY - 0.2 + Math.cos(a) * 0.03, 0.15]} w={0.065} h={0.46} r={0.45 + 0.12 * Math.sin(a) + R} />);
        if (lt > crank0) fx.push(<Sprite key="arc" m={spinArcMat()} p={[hubX + 0.05, hubY - 0.12, 0.16]} w={0.34} h={0.34} r={-a * 0.5} />); }
    } else { // proud: holds the pencil up, "you know this move"
      const k = lt - bDu;
      up = P({ armL: -0.45, armLenL: 0.8, armLFront: true, holdL: "open", armR: kf(k, [[0, -0.6], [0.4, 2.2]]) + 0.06 * Math.sin(lt * 5), armLenR: 0.95, holdR: "open",
        headTilt: 0.1 * Math.sin(lt * 1.7), headY: 0.01, expression: k < 0.4 ? "smile" : "proud" });
      wm = null; notes = 1;
      items.push({ part: "handR", x: 0, y: 0.1, m: pencilMat(), w: 0.07, h: 0.5, r: 0.3 + 0.15 * Math.sin(lt * 5) });
      items.push({ part: "handL", x: 0.02, y: 0, m: cassetteMat(), w: 0.3, h: 0.19, r: -0.3 });
      wp = clipAt("tail_wag", k);
      fx.push(<Sprite key="sp" m={sparkleMat(0)} p={[0.62, 2.4 + 0.05 * Math.sin(lt * 4), 0.15]} w={0.2 * (0.7 + 0.3 * Math.sin(lt * 6))} h={0.2 * (0.7 + 0.3 * Math.sin(lt * 6))} />);
    }
  } else if (id === "window") {
    const bWas = beat("window", "Was"), bDas = beat("window", "Das"), bHand = beat("window", "Hand") - 0.2, bLeer = beat("window", "leer.") - 0.25;
    warm = 1 - env(lt, bWas - 0.4, bWas + 0.6);
    if (lt < bDas) { // dreamy: the light, the town, a kid again for a second
      const b = lt * 0.9;
      up = P({ armL: 0.32, armR: 0.3, holdL: "open", holdR: "open", headTilt: 0.16 + 0.05 * Math.sin(b), headY: 0.01, lean: 0.05 * Math.sin(b * 0.7), expression: "smile" });
      sparkle = lt < bWas ? 1 : 0; notes = 0.6; wm = null;
      items.push({ part: "torso", x: -0.3, y: 0.92, m: walkmanMat(), w: 0.3, h: 0.24, z: 0.06 });
    } else if (lt < bLeer) { // "Das musst du fotografieren!" → hand in the pocket … nothing
      const k = lt - bDas;
      up = k < bHand - bDas ? P({ armR: kf(k, [[0, 0.3], [0.25, 1.75]]) + 0.04 * Math.sin(lt * 6), holdR: "point", armL: 0.3, headTilt: -0.1, expression: "grin", fx: { mark: k < 0.9 ? 1 : 0, markText: "!" } })
        : poseB("phantom_phone", lt - bHand);
      wm = null; notes = 0;
      items.push({ part: "torso", x: -0.3, y: 0.92, m: walkmanMat(), w: 0.3, h: 0.24, z: 0.06 });
      wp = clipAt("head_tilt", k);
    } else { // FACEPALM — Wurst copies it with her paw
      const k = lt - bLeer;
      up = poseB("facepalm", k + 0.1); wm = null; notes = 0;
      items.push({ part: "torso", x: -0.3, y: 0.92, m: walkmanMat(), w: 0.3, h: 0.24, z: 0.06 });
      const pw = kf(k, [[0.35, 0], [0.8, 1], [2.6, 1], [3.0, 0.2]]);
      wp = { ...wSit(3), legs: [-2.4 * pw, -0.22, 1.25, 1.15], head: -0.22 - 0.2 * pw, headY: -0.01 * pw, earN: 0.05 - 0.2 * pw, earF: 0.1, ex: pw > 0.5 ? "sulky" : "neutral", tail: 0.1 - 0.3 * pw };
      wFlip = true;
    }
  } else { // q2: both look into the camera, waiting; head bob to the Walkman, holds up his mixtape on "Mixtape"
    const bMix = beat("q2", "Mixtape") - 0.3;
    up = holdUp(lt, { expression: "smile" }, 0.8);
    if (lt > bMix) { const k = lt - bMix; up = { ...up, armR: kf(k, [[0, -0.32], [0.35, 1.7]]) + 0.03 * Math.sin(lt * 3), armLenR: 0.9, armRFront: false, holdR: "open", expression: k < 0.3 ? "smile" : "grin" };
      if (k > 0.3) items.push({ part: "handR", x: 0, y: 0.06, m: cassetteMat(), w: 0.36, h: 0.23, r: -1.6 }); }
    if (Math.floor(lt / 2.9) % 2 === 1 && lt < bMix) up.expression = "grin";
    if (lt < 1.0) up = mixP(poseB("facepalm", 1.75 + lt * 0.5), up, env(lt, 0.45, 1.0)); // the facepalm from "window" slides off
    wm = { m: walkmanBigMat(-1), w: 0.42, h: 0.323, y: WM_Y, reel: 1 };
    const wq = (lt % 5.2);
    wp = wq < 2.3 ? clipAt("head_tilt", wq) : wq < 3.0 ? clipAt("idle", wq) : clipAt("tail_wag", wq - 3.0);
    if (lt < 1.6) { const pw = 1 - env(lt, 0.9, 1.6); wp = { ...wSit(3), legs: [-2.4 * pw, -0.22, 1.25, 1.15], head: -0.22 - 0.2 * pw, earN: 0.05 - 0.2 * pw, earF: 0.1, ex: pw > 0.5 ? "sulky" : "neutral", tail: 0.1 - 0.3 * pw }; }
    wFlip = true;
  }
  const pose = withLegs(up, legs); pose.dy += vib;
  if (wm) { const [tx, ty] = rigPoint(pose, t, "torso", 0, wm.y); const rs = lt * 6 * wm.reel;
    fx.push(<Sprite key="wm" m={wm.m} p={[tx, ty, 0.085]} w={wm.w} h={wm.h} />);
    for (const dx of [-0.0567, 0.0567]) fx.push(<Sprite key={`r${dx}`} m={reelMat()} p={[tx + dx * (wm.w / 0.42), ty - 0.0533 * (wm.h / 0.323), 0.0895]} w={0.05} h={0.05} r={-rs} />); }
  const [hx, hy] = headPos(pose);
  if (notes > 0) for (const i of [0, 1, 2]) { const q = (lt * 0.6 + i / 3) % 1; fx.push(<Sprite key={`n${i}`} m={noteMat(i)} p={[hx + (i % 2 ? 0.6 : -0.65) + 0.12 * Math.sin(q * 7 + i), hy + 0.35 + q * 1.0, 0.1]} w={0.3 * notes * (1 - q * 0.3)} h={0.37 * notes * (1 - q * 0.3)} r={0.2 * Math.sin(q * 6)} />); }
  if (droop > 0) for (const i of [0, 1, 2, 3]) { const q = (lt * 0.35 + i / 4) % 1; fx.push(<Sprite key={`d${i}`} m={droopNoteMat(i)} p={[hx + (i % 2 ? 0.55 : -0.6) + 0.15 * Math.sin(lt * 5 + i * 2), hy + 0.6 - q * 0.9, 0.1]} w={0.3} h={0.37 * (1 + 0.25 * Math.sin(lt * 9 + i))} r={0.4 * Math.sin(lt * 4 + i)} />); }
  if (sparkle > 0) for (const i of [0, 1, 2, 3, 4]) { const q = (lt * 0.4 + i / 5) % 1, a = i * 1.7 + lt * 0.5; fx.push(<Sprite key={`s${i}`} m={sparkleMat(i)} p={[hx + Math.cos(a) * 0.75, hy - 0.2 + q * 0.9, 0.12]} w={0.16 * Math.sin(q * Math.PI)} h={0.16 * Math.sin(q * Math.PI)} />); }
  const wy = W_BUS[1] + vib * 0.5;
  return <>
    <BusLights L={L} warm={warm} />
    <BusInterior stopOn={id === "window" && lt > beat("window", "leer.")} />
    <PassingTown lt={t - SHOT("walkman").from} />
    <BrunoX t={t} p={B_BUS} pose={pose} items={items} extra={fx} />
    <WurstX t={t} p={[W_BUS[0], wy, W_BUS[2]]} pose={wp} flip={wFlip} />
    {world}
    <TodSky L={L} ph={ph} />
  </>;
};
/** bus lights from the tod light: daylight outside + interior fill; warm = golden "memory" light through the window */
const BusLights: React.FC<{ L: Light; warm: number }> = ({ L, warm }) => <>
  <TodLights L={L} target={[0, 0, -10]} size={40} k={0.65} hemiK={1.9} />
  <directionalLight position={[2, 6, -12]} intensity={1.2 + 1.6 * warm} color={new THREE.Color("#ffd8a0").lerp(L.sunColor, 0.3)} />
  <pointLight position={[0, 3.0, 0.4]} intensity={6} distance={9} decay={1.4} color="#fff0d8" />
  <pointLight position={[0.6, 2.3, -1.9]} intensity={3.5 * warm} distance={4} decay={1.5} color="#ffc070" />
</>;

// ================================================================== SQUARE (fountain, golden 17:00)
const W_RIM: V3 = [0.75, 0.82, 2.3];
const B_WAIT: V3 = [1.75, 0, 3.3], B_SIT: V3 = [1.85, 0.4, 2.05], B_NEAR: V3 = [3.0, 0, 2.55];
const B_BOOTH: V3 = [BOOTH_P[0] + 0.3, 0.14, BOOTH_P[2] + 0.05];
const W_SIDE: V3 = [1.15, 0.82, 2.05], W_DOOR: V3 = [2.35, 0, 2.55];
const HOOK: V3 = [BOOTH_P[0] + BOOTH.phone[0] - 0.33, BOOTH.phone[1] - 0.24, BOOTH_P[2] + BOOTH.phone[2] + 0.12];
const SquareWorld: React.FC<{ t: number; L: Light; ph: number }> = ({ t, L, ph }) => {
  const s = activeShot("square", t), lt = t - s.from, D = s.to - s.from;
  const bNie = beat("fountain", "Niemand."), bF = beat("fountain", "Fünf") - 0.1, bZ = beat("fountain", "Zehn.") - 0.1, bK = beat("fountain", "klingelt") - 0.25, bEs = beat("fountain", "Es") - 0.1,
    bWo = beat("fountain", "Wo"), bIch = beat("fountain", "Ich"), bBhf = beat("fountain", "Bahnhof!") - 0.15;
  const hh = 17, mm = lt < bF ? 0 : lt < bZ ? 5 : 10;
  const jolt = lt >= bF && lt < bF + 0.45 ? 1 - env(lt, bF, bF + 0.45) : lt >= bZ && lt < bZ + 0.45 ? 1 - env(lt, bZ, bZ + 0.45) : 0;
  const nodes: React.ReactNode[] = [];
  let booth = { ring: 0, receiverOff: false };
  if (lt < bZ) { // waiting at the fountain: hands on hips, looking around; checks the (missing) watch
    const p = playB([["wait_hips", 0, bNie + 0.3], ["check_wrist", bNie + 0.3, bNie + 2.6, { side: -1 }], ["wait_hips", bNie + 2.6, 99]], lt);
    if (lt < 0.8) p.expression = "smile";
    nodes.push(<BrunoX key="b" t={t} p={B_WAIT} pose={p} />);
    const wpp = lt < bNie + 0.5 ? wSit(lt + 1) : { ...wSit(lt + 1), ...clipAt("head_tilt", lt - bNie - 0.5), y: -0.035, rot: 0.3, legs: [-0.28, -0.22, 1.25, 1.15] as [number, number, number, number] };
    nodes.push(<WurstX key="w" t={t} p={W_RIM} pose={wpp} />);
  } else if (lt < bEs) { // bored on the rim → the booth next to him rings → up and to the phone
    const sitP = poseB("sit", 1.0, { chair: true });
    const k = lt - bZ, kr = lt - bK;
    const bored = P({ armL: 0.5, armR: 0.5, armLenL: 0.9, armLenR: 0.9, headTilt: 0.14 * Math.sin(k * 1.6), headY: -0.04, lean: 0.04 * Math.sin(k * 1.2), squash: 0.97, expression: k < 1.0 ? "annoyed" : "worried" });
    let p: Pose, pos: V3 = B_SIT;
    if (kr < 0) p = withLegs(bored, sitP);
    else if (kr < 0.55) p = withLegs(poseB("snap_look", kr, { side: 1 }), sitP);
    else { // stands up and hurries to the booth, reaches for the receiver
      const walkT = bEs - bK - 1.25, w = env(kr, 0.55, 0.55 + walkT);
      const stand = poseB("walk", kr * 1.6); stand.expression = "surprised";
      p = kr < 0.55 + walkT ? mixP(withLegs(poseB("snap_look", 0.5, { side: 1 }), sitP), stand, Math.min(1, (kr - 0.55) / 0.25)) : poseB("reach_slow", (kr - 0.55 - walkT) * 2.2 + 0.3, { side: 1 });
      pos = [B_SIT[0] + (B_NEAR[0] - B_SIT[0]) * w, B_SIT[1] * (1 - Math.min(1, (kr - 0.55) / 0.25)), B_SIT[2] + (B_NEAR[2] - B_SIT[2]) * w];
    }
    nodes.push(<BrunoX key="b" t={t} p={pos} pose={p} />);
    const wpp = kr < 0.15 ? { ...clipAt("sleep", k + 0.6), head: -0.25 } : wSnap(kr - 0.15);
    nodes.push(<WurstX key="w" t={t} p={W_SIDE} pose={wpp} flip={false} />);
    booth.ring = kr > 0 ? 1 : 0;
  } else { // in the booth: it's Jens — "Wo bist du?! Ich steh am Brunnen … am Bahnhof!"
    const k = lt - bEs;
    let p = playB([["phone_listen", 0, 99, { side: -1, offset: -9 }]], k);
    p = { ...p, headTilt: -0.24, expression: lt < bWo ? "smile" : lt < bIch ? "surprised" : lt < bBhf ? "curious" : "shocked", fx: { mark: lt > bBhf ? 1 : 0, markText: "!" } };
    if (lt > bBhf) { const q = lt - bBhf; p.squash = 1 + 0.05 * Math.exp(-q * 4) * Math.sin(q * 20); p.armL = 0.15 + 1.6 * kf(q, [[0, 0], [0.2, 1]]); p.holdL = "open"; p.headY = 0.04 * Math.exp(-q * 3); }
    const RX = -0.4, RY = 0.36;
    const items: Attach[] = [{ part: "head", x: RX, y: RY, m: receiverMat(), w: 0.17, h: 0.46, r: 0.25, z: 0.07 }];
    nodes.push(<BrunoX key="b" t={t} p={B_BOOTH} pose={p} items={items} />);
    const yaw = yawFor(s, t, B_BOOTH), [rx, ry, ra] = rigPoint(p, t, "head", RX, RY);
    nodes.push(<PhoneCord key="cord" a={HOOK} b={toWorld(B_BOOTH, yaw, rx + Math.sin(ra) * 0.2, ry - Math.cos(ra) * 0.2, -0.02)} />);
    booth = { ring: 0, receiverOff: true };
    // speech bubble (Jens)
    const kb = popK(lt, bWo - 0.1, D + 1);
    if (kb > 0) { const lines: [string, string][] = lt < bIch ? [["Wo bist du?!", "#2a2a30"]] : lt < bBhf ? [["Wo bist du?!", "#2a2a30"], ["Ich steh am Brunnen …", "#2a2a30"]] : [["Ich steh am Brunnen …", "#2a2a30"], ["… am BAHNHOF!", "#e0302a"]];
      const sc = pop(lt < bIch ? kb : Math.min(1, (lt - (lt < bBhf ? bIch : bBhf)) / 0.14 + 0.4));
      nodes.push(<Billboard key="sp" p={[BOOTH_P[0] - 1.2, 3.05, BOOTH_P[2] + 1.3]}><Sprite m={speechMat(lines.map((l) => l[0]).join("/"), lines)} p={[0, 0, 0]} w={1.75 * sc} h={0.97 * sc} r={lt > bBhf ? 0.02 * Math.sin(lt * 30) * Math.exp(-(lt - bBhf) * 2) : 0} /></Billboard>); }
    const wpp = lt < bBhf ? { ...wSit(k + 1), ...clipAt("head_tilt", k % 2.3), y: -0.035, rot: 0.3, legs: [-0.28, -0.22, 1.25, 1.15] as [number, number, number, number] } : wSnap(lt - bBhf);
    nodes.push(<WurstX key="w" t={t} p={W_DOOR} pose={wpp} />);
  }
  // ringing FX
  if (booth.ring) { const q = Math.floor(lt * 5) % 2;
    nodes.push(<Billboard key="rfx" p={[BOOTH_P[0], 0, BOOTH_P[2] + 0.9]}>
      <Sprite m={burstMat("RIIING!", "#fff6c8", "#d83a2a")} p={[q ? 0.5 : -0.45, 4.15 + 0.05 * Math.sin(lt * 40), 0]} w={1.25} h={0.94} r={q ? -0.12 : 0.12} />
      <Sprite m={ringArcMat()} p={[0.95, 3.2, 0]} w={0.7} h={0.7} r={0.1 * Math.sin(lt * 50)} />
      <Sprite m={ringArcMat()} p={[-0.95, 3.2, 0]} w={0.7} h={0.7} r={Math.PI + 0.1 * Math.sin(lt * 50)} />
    </Billboard>); }
  for (const f of [FOG.square!]) f.color.copy(L.fog);
  return <>
    <TodLights L={L} target={[1.5, 0, 1.5]} />
    <TodSky L={L} ph={ph} shafts={[[-6, -9, 2.6], [2, -11, 3.6], [9, -8, 2.2], [-12, -4, 3.0]]} />
    <MarketSquare t={t} hh={hh} mm={mm} jolt={jolt} carX={-30 + ((t - 360) * 2.2) % 60} />
    <PhoneBooth p={BOOTH_P} display="" card={false} ring={booth.ring} t={t} receiverOff={booth.receiverOff} />
    {nodes}
  </>;
};
void CLOCK_P;

// ================================================================== STATION (run)
const SIGN_P: V3 = [-5.3, 0, 47.5];
export const RUN_SPOTS = { sign: [-3.6, 0, 48.6] as V3, street: 40, corner: ST.cross, slide: 10.5, jens: [-1.4, 0, 3.4] as V3, arrive: [1.0, 0, 3.6] as V3 };
const StationSet: React.FC<{ t: number; L: Light; ph: number }> = ({ t, L, ph }) => {
  const s = activeShot("station", t), lt = t - s.from, D = s.to - s.from;
  const { bNull, bSt, bNee, bSpass, tS, tC, tD, tE } = runPhases();
  const nodes: React.ReactNode[] = [];
  let lightT: V3 = [0, 0, 6];
  const run = (k: number) => poseB("run", k);
  if (lt < tS) { // by the sign post: two fountains … "Standort teilen?" … Nee.
    lightT = [-3, 0, 46];
    let p: Pose; const items: Attach[] = [];
    if (lt < bNull) { p = poseB("think", lt); p.fx = { mark: 1, markText: "?" }; p.expression = "think"; }
    else if (lt < bSt) { p = playB([["shrug", 0, 99]], lt - bNull); }
    else if (lt < bNee + 0.45) { // the phantom phone in the empty hand
      const k = lt - bSt; p = P({ armR: kf(k, [[0, 0.2], [0.3, 2.28]]), armLenR: 1.04, holdR: "open", armL: 0.14, headTilt: -0.2, lean: -0.04, expression: k < 0.6 ? "curious" : "stunned" });
      p = { ...p, dy: 0 };
      const gk = pop(Math.min(1, k / 0.25));
      if (lt < bNee + 0.2) items.push({ part: "handR", x: 0.02, y: 0.18, m: ghostPhoneMat(lt < bNee ? 0 : 1), w: 0.3 * gk, h: 0.5 * gk, r: Math.PI - 0.15, z: 0.1 });
    } else { p = playB([["laugh", 0, 0.9], ["point", 0.9, 99, { side: -1 }]], lt - bNee - 0.45); if (lt - bNee - 0.45 > 0.9) p.expression = "grin"; }
    nodes.push(<BrunoX key="b" t={t} p={RUN_SPOTS.sign} pose={p} items={items} />);
    if (lt > bNee + 0.15 && lt < bNee + 0.75) { const k = (lt - bNee - 0.15) / 0.6; const [hx, hy] = rigPoint(p, t, "handR", 0, 0.2);
      nodes.push(<Billboard key="poof" p={RUN_SPOTS.sign}><Sprite m={poofMat()} p={[hx, hy, 0.15]} w={0.5 + 0.4 * k} h={0.5 + 0.4 * k} /></Billboard>); }
    const wp = lt < bNee ? (lt % 4.6 < 2.3 ? clipAt("head_tilt", lt % 4.6) : clipAt("idle", lt)) : clipAt("tail_wag", lt - bNee);
    nodes.push(<WurstX key="w" t={t} p={[RUN_SPOTS.sign[0] + 1.0, 0, RUN_SPOTS.sign[2] + 0.45]} pose={wp} flip />);
  } else if (lt < tC) { // Bahnhofstraße: running (side view, screen right = −z)
    const k = lt - tS, z = RUN_SPOTS.street + 6 - k * 5.2;
    lightT = [0, 0, z];
    const p = run(k); p.expression = "grin";
    nodes.push(<BrunoX key="b" t={t} p={[-1.0, 0, z]} pose={p} extra={<Sprite m={speedMat()} p={[-0.95, 1.1, -0.05]} w={1.0} h={0.5} />} />);
    nodes.push(<WurstX key="w" t={t} p={[-0.2, 0, z + 1.7]} pose={clipAt("run", k, { inPlace: true })} />);
  } else if (lt < tD) { // the corner: a cyclist shoots past, Bruno hops back, Wurst ducks
    const k = lt - tC, dur = tD - tC;
    lightT = [0, 0, ST.cross];
    const hop = dur * 0.35;
    const bz = ST.cross + 4.5 - Math.min(k, hop) * 4.5 - Math.max(0, k - hop - 0.75) * 4.5;
    const p = k < hop ? run(k) : k < hop + 0.75 ? poseB("surprised_hop", k - hop) : run(k);
    nodes.push(<BrunoX key="b" t={t} p={[0.2, 0, bz]} pose={p} />);
    const wpp = k < hop ? clipAt("run", k, { inPlace: true }) : k < hop + 0.8 ? clipAt("scared", (k - hop) * 1.4) : clipAt("run", k, { inPlace: true });
    nodes.push(<WurstX key="w" t={t} p={[1.3, 0, bz + 0.6]} pose={wpp} />);
    // cyclist along the cross street (−x), passes x≈0 at k = hop + 0.1
    const bx = 9 - (k - hop - 0.1 + 9 / 7) * 7;
    nodes.push(<group key="bike" position={[bx, 0, ST.cross - 0.4]}>
      <Merged deps={[]} build={(b) => buildBike(b, 0, 0, Math.PI, "#2f8a5a", 0.0)} />
    </group>);
    nodes.push(<Bruno key="rider" t={t} kind="operator" position={[bx - 0.1, 0.55, ST.cross - 0.35]} pose={P({ armL: 1.2, armR: 1.1, holdL: "open", holdR: "open", expression: k > hop ? "shocked" : "neutral", squash: 0.92, legL: 0.3, legR: 0.3 })} />);
    nodes.push(<Burst key="kling" p={[bx + 0.6, 2.7, ST.cross - 0.4]} text="KLING!" k={popK(k, hop - 0.15, hop + 0.7)} size={0.95} fill="#fff6c8" fg="#2a5ad8" />);
  } else if (lt < tE) { // skid into the station square: lean back, dust
    const k = lt - tD, dur = tE - tD, v = 6 * (1 - 0.55 * k / dur);
    const z = RUN_SPOTS.slide + 3 - k * v;
    lightT = [0, 0, z];
    const slide = P({ lean: 0.38, roll: 0.05, legL: 0.5, legR: 0.25, kneeR: -0.4, liftL: 0.2, armL: 1.6 + 0.2 * Math.sin(lt * 18), armR: 1.9 + 0.2 * Math.sin(lt * 15), holdL: "open", holdR: "open", headTilt: 0.15, expression: "panic", fx: { sweat: 1 } });
    const p = k < 0.15 ? mixP(run(k), slide, k / 0.15) : slide;
    nodes.push(<BrunoX key="b" t={t} p={[-0.8, 0, z]} pose={{ ...p, dy: p.dy - 0.03 }} extra={<Sprite m={dustMat()} p={[-0.75, 0.25, 0.05]} w={0.9 + 0.3 * Math.sin(lt * 9)} h={0.56} />} />);
    nodes.push(<WurstX key="w" t={t} p={[0.4, 0, z + 1.4]} pose={W({ ...clipAt("run", 0.1, { inPlace: true }), rot: 0.25, legs: [0.9, 0.8, -0.7, -0.6], earN: 1.2, earF: 1.0, ex: "surprised" })} />);
    nodes.push(<Billboard key="wd" p={[0.4, 0, z + 1.4]}><Sprite m={dustMat()} p={[-0.45, 0.18, 0.05]} w={0.6} h={0.38} /></Billboard>);
  } else { // arrival at the Bahnhofsbrunnen: panting, Jens waves, they laugh together
    const k = lt - tE;
    lightT = [0, 0, 3];
    const inK = env(k, 0, 0.7), arr: V3 = [RUN_SPOTS.arrive[0] + 3.5 * (1 - inK), 0, RUN_SPOTS.arrive[2] + 0.6 * (1 - inK)];
    const laughAt = Math.max(bSpass - tE, 1.4);
    let p: Pose;
    if (k < 0.7) p = run(k);
    else if (k < laughAt) { const br = Math.sin(k * 9); p = P({ ...{ legL: 0.12, legR: 0.12 }, armL: 0.45, armR: 0.45, armLenL: 1.12, armLenR: 1.12, holdL: "open", holdR: "open", squash: 0.93 + 0.025 * br, headY: -0.07 + 0.02 * br, headTilt: 0.08, expression: "aah", fx: { sweat: 0.8 } }); }
    else p = poseB("laugh", k - laughAt);
    const items: Attach[] = [];
    nodes.push(<BrunoX key="b" t={t} p={arr} pose={p} items={items} extra={k > 0.7 && k < laughAt ? <Sprite m={huffMat()} p={[0.62, 1.7 + 0.04 * Math.sin(k * 9), 0.12]} w={0.42} h={0.28} r={-0.2} /> : null} />);
    // Jens: waves, then laughs
    const jp = k < laughAt ? poseB("wave", k) : poseB("laugh", k - laughAt + 0.4);
    if (k < laughAt) jp.expression = k < 0.9 ? "grin" : "smile";
    nodes.push(<Bruno key="jens" t={t} kind={"jens" as any} position={RUN_SPOTS.jens} pose={jp} flip />);
    const wpp = k < 0.7 ? clipAt("run", k, { inPlace: true }) : k < laughAt ? W({ ...clipAt("idle", k), ex: "happy", head: 0.1, tail: 0.3 + 0.3 * Math.sin(k * 20), sy: 0.97 + 0.03 * Math.sin(k * 12) }) : clipAt("tail_wag", k);
    nodes.push(<WurstX key="w" t={t} p={[arr[0] + 1.05, 0, arr[2] + 0.5]} pose={wpp} flip={k >= 0.7} />);
  }
  FOG.station!.color.copy(L.fog);
  void D; void wurstMouth;
  return <>
    <TodLights L={L} target={lightT} />
    <TodSky L={L} ph={ph} center={[0, 0, 20]} shafts={[[-10, -14, 3], [6, -13, 3.6], [14, -10, 2.4]]} />
    <StationWorld t={t} hh={17} mm={25} />
    <SignPost p={SIGN_P} rot={0.35} signs={[["Bahnhofsbrunnen 1,2 km", -1, 0.25], ["Marktbrunnen", 1, -0.4], ["Rathaus", 1, 0.9]]} />
    {nodes}
  </>;
};

// ================================================================== export
export const Town2Sets: React.FC<{ t: number }> = ({ t }) => {
  const ph = todAt(t), L = light(ph);
  return (<>
    <Root id="bus"><BusWorld t={t} L={L} ph={ph} /></Root>
    <Root id="square"><SquareWorld t={t} L={L} ph={ph} /></Root>
    <Root id="station"><StationSet t={t} L={L} ph={ph} /></Root>
  </>);
};
