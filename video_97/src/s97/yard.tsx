// 1997 long — agent "yard" ONLY. Set: "yard" (Hinterhof + Bolzplatz, light evening ph 0.7 → 1). See video_97/BRIEF.md.
// Shots: evening (kids play football, Bruno in goal, lamps switch on, mum calls from the balcony), miss (Bruno on the
// low wall, Wurst's head on his knee), q3 (both look into camera), ritual (Wuff! → lean + listen → "Sie sagt …" → laugh).
// Choreography runs on the normalised shot fraction u (retime-safe); key beats snap to VO word times when present.
import * as THREE from "three";
import React from "react";
import { setGroups, setOrigin } from "../shared/registry";
import { SHOTS, Shot, WORDS, clamp } from "../shared/timeline";
import { todAt, light, Light } from "../shared/tod";
import { cameraAt } from "../camera/rig";
import { Bruno } from "../characters/anim/Bruno";
import type { Pose } from "../characters/anim/bruno";
import { REST, ground, frog, kf, pose as libPose } from "../characters/anim/bruno";
import { Character } from "../characters/Character";
import type { CharacterKind, Expression } from "../characters/draw";
import { Wurst } from "../characters/wurst/Wurst";
import { WurstPose, REST as WREST, clipAt, chain } from "../characters/wurst/anim";
import { playB, poseB, wSit } from "../s90/clips_town";
import { Billboard, Sprite, spriteMat, burstMat } from "../s90/town_props";
import type { V3 } from "../kit/build";
import { YardStatic, YardSky, Lamps, YardSun, LAMPS, MUM_P, OPA_P, setWindowGlow } from "./yard_set";

export const HAZE: Record<string, number> = { yard: 0.2 };
export const FOG: Record<string, THREE.Fog | null> = { yard: new THREE.Fog("#d8b8b8", 120, 420) };

const Root: React.FC<{ id: string; children?: React.ReactNode }> = ({ id, children }) => { const o = setOrigin(id);
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set(id, g); }}>{children}</group>; };

// ------------------------------------------------------------------ timing helpers
const MY = ["evening", "miss", "q3", "ritual"];
const shotOf = (id: string) => SHOTS.find((s) => s.id === id);
function activeShot(t: number): Shot {
  const l = SHOTS.filter((s) => s.set === "yard" && MY.includes(s.id)); const inS = l.find((s) => t >= s.from && t < s.to); if (inS) return inS;
  return l.reduce((a, s) => (Math.min(Math.abs(t - s.from), Math.abs(t - s.to)) < Math.min(Math.abs(t - a.from), Math.abs(t - a.to)) ? s : a), l[0]);
}
/** fraction (0..1) inside shot `id` where a VO word matching re starts; fallback when the VO has no such word there */
function wordU(id: string, re: RegExp, fallback: number): number {
  const s = shotOf(id); if (!s) return fallback;
  const w = WORDS.find((x) => x.s >= s.from - 0.05 && x.s < s.to && re.test(x.w));
  return w ? clamp((w.s - s.from) / (s.to - s.from)) : fallback;
}
const env = (x: number, a: number, b: number) => clamp((x - a) / (b - a));
const popK = (x: number, a: number, b: number) => (x < a || x > b ? 0 : Math.min(1, (x - a) / 0.12, (b - x) / 0.12));
const P = (o: Partial<Pose>): Pose => ({ ...REST, ...o, fx: { ...(o.fx || {}) } });
const W = (o: Partial<WurstPose>): WurstPose => ({ ...WREST, ...o });
const withLegs = (up: Pose, low: Pose): Pose => ({ ...up, legL: low.legL, legR: low.legR, kneeL: low.kneeL, kneeR: low.kneeR, liftL: low.liftL, liftR: low.liftR, dy: low.dy, shinsFront: low.shinsFront });

// ------------------------------------------------------------------ sprites (bubbles, ball)
const ink = (c: CanvasRenderingContext2D, lw: number) => { c.lineWidth = lw; c.strokeStyle = "#000"; c.lineJoin = "round"; c.lineCap = "round"; };
/** speech bubble with an icon (pot / fish sticks) and a line of text */
const callMat = (text: string, icon: "pot" | "fish", tail: number) => spriteMat(`yardcall|${text}|${icon}|${tail}`, 768, 448, (c, W, H) => {
  ink(c, 16); c.fillStyle = "#fffaf0";
  c.beginPath(); c.roundRect(24, 24, W - 48, H - 130, 70); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(W / 2 - 60 + tail * 120, H - 112); c.lineTo(W / 2 + tail * 250, H - 14); c.lineTo(W / 2 + 40 + tail * 120, H - 112); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#fffaf0"; c.fillRect(W / 2 - 52 + tail * 120, H - 124, 84, 24);
  // icon
  c.save(); c.translate(150, (H - 106) / 2 + 22);
  if (icon === "pot") {
    ink(c, 10); c.fillStyle = "#d8402a"; c.beginPath(); c.roundRect(-80, -30, 160, 100, 18); c.fill(); c.stroke();
    c.fillStyle = "#e8e4dc"; c.beginPath(); c.ellipse(0, -34, 92, 18, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = "#2a2a2a"; c.fillRect(-120, -18, 40, 14); c.fillRect(80, -18, 40, 14); c.beginPath(); c.arc(0, -56, 12, 0, 7); c.fill();
    c.strokeStyle = "#9aa"; c.lineWidth = 8; for (const x of [-40, 0, 40]) { c.beginPath(); c.moveTo(x, -70); c.bezierCurveTo(x - 20, -95, x + 20, -110, x, -135); c.stroke(); }
  } else {
    ink(c, 10); c.fillStyle = "#f4f4f4"; c.beginPath(); c.ellipse(0, 30, 110, 40, 0, 0, 7); c.fill(); c.stroke();
    for (let i = 0; i < 4; i++) { c.save(); c.translate(-60 + i * 40, 10 - (i % 2) * 8); c.rotate(-0.2); c.fillStyle = "#f0a030"; c.beginPath(); c.roundRect(-14, -50, 28, 90, 8); c.fill(); c.stroke(); c.restore(); }
  }
  c.restore();
  c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#1a1a2a";
  let s = 92; c.font = `900 ${s}px "Arial Black", Arial, sans-serif`; while (c.measureText(text).width > W - 330 && s > 30) { s -= 4; c.font = `900 ${s}px "Arial Black", Arial, sans-serif`; }
  c.fillText(text, 255 + (W - 300) / 2, (H - 106) / 2 + 18);
}, 0.9);
/** thought bubble: a TV with the cartoon police dog (Wurst's dog series) */
const tvThoughtMat = () => spriteMat("yard-tvthought", 512, 512, (c, W) => {
  ink(c, 12); c.fillStyle = "#fffaf0";
  for (const [x, y, r] of [[256, 210, 190], [90, 440, 26], [140, 400, 38]] as const) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = "#6a4a34"; c.beginPath(); c.roundRect(130, 110, 252, 190, 24); c.fill(); c.stroke();
  c.fillStyle = "#8ad0ff"; c.beginPath(); c.roundRect(150, 130, 180, 150, 30); c.fill(); c.stroke();
  // dog in a police cap
  c.fillStyle = "#a8662e"; c.beginPath(); c.ellipse(240, 235, 44, 36, 0, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(205, 230, 14, 28, 0.3, 0, 7); c.fill(); c.stroke();
  c.fillStyle = "#1a2a6a"; c.beginPath(); c.roundRect(205, 180, 70, 28, 8); c.fill(); c.stroke(); c.fillStyle = "#f0c030"; c.beginPath(); c.arc(240, 194, 7, 0, 7); c.fill();
  c.fillStyle = "#000"; c.beginPath(); c.arc(232, 228, 5, 0, 7); c.arc(256, 228, 5, 0, 7); c.fill(); c.beginPath(); c.arc(278, 246, 8, 0, 7); c.fill();
  c.fillStyle = "#2a2a2a"; c.beginPath(); c.arc(356, 160, 10, 0, 7); c.arc(356, 200, 10, 0, 7); c.fill();
  c.strokeStyle = "#000"; c.lineWidth = 6; c.beginPath(); c.moveTo(210, 110); c.lineTo(180, 60); c.moveTo(300, 110); c.lineTo(330, 60); c.stroke();
  void W;
});
const heartMat = () => spriteMat("yard-heart", 128, 128, (c) => { ink(c, 10); c.fillStyle = "#ff5a7a"; c.beginPath(); c.moveTo(64, 112); c.bezierCurveTo(-10, 60, 20, 4, 64, 36); c.bezierCurveTo(108, 4, 138, 60, 64, 112); c.fill(); c.stroke(); });
const ballMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6 });
(() => { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128; const c = cv.getContext("2d")!; c.fillStyle = "#fafafa"; c.fillRect(0, 0, 256, 128);
  c.fillStyle = "#111"; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const x = i * 46 + (j % 2) * 23 + 10, y = 22 + j * 42; c.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57; c.lineTo(x + Math.cos(a) * 11, y + Math.sin(a) * 11); } c.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; ballMat.map = t; })();
const Ball: React.FC<{ p: V3; spin: number }> = ({ p, spin }) => <mesh position={p} rotation={[spin, spin * 0.6, 0]} material={ballMat} castShadow><sphereGeometry args={[0.2, 16, 12]} /></mesh>;
const Bubble: React.FC<{ p: V3; m: THREE.Material; k: number; w: number; h: number }> = ({ p, m, k, w, h }) => {
  if (k <= 0.01) return null; const s = Math.min(1, k * 1.6) * (k < 1 ? 1 + Math.sin(k * Math.PI) * 0.15 : 1);
  return <Billboard p={p}><Sprite m={m} p={[0, 0, 0]} w={w * s} h={h * s} /></Billboard>;
};

// ------------------------------------------------------------------ kids (football)
type Kid = { k: CharacterKind; base: [number, number]; amp: [number, number]; f: number; home: [number, number] };
const KIDS: Kid[] = [
  { k: "kid", base: [-3.2, -9.5], amp: [1.6, 1.4], f: 0.55, home: [-19.6, 5.2] },
  { k: "newsboy", base: [1.2, -6.2], amp: [1.4, 0.9], f: 0.7, home: [-19.6, 5.6] },
  { k: "drafter2", base: [3.8, -11.4], amp: [1.2, 1.0], f: 0.62, home: [-1.0, -21.6] },
  { k: "astro", base: [-0.4, -12.2], amp: [1.8, 0.8], f: 0.48, home: [-1.4, -21.6] },
];
const KS = 0.8; // kids are smaller than Bruno
const ORDER = [0, 1, 2, 3, 1, 0, 2, 1, 3, 0];
const PASS = 1.15;
const B_GOAL: V3 = [7.2, 0, -8.2], W_GOAL: V3 = [6.6, 0, -6.1];
const kidPos = (i: number, t: number): [number, number] => { const K = KIDS[i]; return [K.base[0] + K.amp[0] * Math.sin(t * K.f + i * 1.7), K.base[1] + K.amp[1] * Math.sin(t * K.f * 0.8 + i * 2.3)]; };
/** ball during free play: passes between kids (kicker index, receiver, s 0..1) */
function playBall(t: number): { p: V3; kicker: number; kick: number; recv: number } {
  const n = Math.floor(t / PASS), s = t / PASS - n;
  const a = ORDER[((n % ORDER.length) + ORDER.length) % ORDER.length], b = ORDER[(((n + 1) % ORDER.length) + ORDER.length) % ORDER.length];
  const pa = kidPos(a, n * PASS), pb = kidPos(b, (n + 1) * PASS);
  const e = 1 - Math.pow(1 - s, 1.6);
  const x = pa[0] + 0.35 + (pb[0] - pa[0] - 0.35) * e, z = pa[1] + 0.25 + (pb[1] - pa[1]) * e;
  return { p: [x, 0.2 + 0.45 * Math.sin(Math.PI * s) * (n % 3 === 0 ? 1 : 0.15), z], kicker: a, kick: s < 0.25 ? 1 - s / 0.25 : 0, recv: b };
}

// ------------------------------------------------------------------ the yard world
const YardWorld: React.FC<{ t: number }> = ({ t }) => {
  const s = activeShot(t), id = s.id, L0 = Math.max(0.5, s.to - s.from), u = (t - s.from) / L0, lt = t - s.from;
  const L: Light = light(todAt(t));
  FOG.yard!.color.copy(L.fog);
  // ---- beats (u inside the evening shot; snap to the VO words when present)
  const ev = shotOf("evening")!; const uE = (t - ev.from) / (ev.to - ev.from);
  const uLamp = wordU("evening", /^Laternen/i, 0.5), uMum = wordU("evening", /^Mama/i, 0.64), uEssen = wordU("evening", /^Abendessen/i, 0.88);
  const lampOn = LAMPS.map((_, i) => { const a = uLamp + 0.015 + i * 0.022; if (uE < a) return 0; const x = (uE - a) * (ev.to - ev.from);
    return x > 0.35 ? 1 : x < 0.06 ? 0.7 : x < 0.12 ? 0.1 : x < 0.2 ? 0.9 : x < 0.25 ? 0.3 : 1; });
  const win: [number, number, number] = [0.85, clamp((uE - 0.3) / 0.15) * 0.95, clamp((uE - uMum + 0.05) / 0.1)];
  setWindowGlow(L, win, 0.5 + 0.5 * Math.sin(t * 9) * Math.sin(t * 3.1));
  const nodes: React.ReactNode[] = [];
  let lightT: V3 = [0, 0, -4];

  // ---- kids: play until the lamps go on, look up, then run home (one boy carries the ball away later)
  const tLampG = ev.from + uLamp * (ev.to - ev.from) + 0.3, tHome = tLampG + 1.4;
  const ballFree = t < tLampG;
  const ballP = playBall(t);
  const B0 = id === "evening" ? uE : 1;
  const uShoot = 0.355; // the goal (shot B)
  const inB = id === "evening" && uE >= 0.22 && uE < 0.42;
  KIDS.forEach((K, i) => {
    let [x, z] = kidPos(i, Math.min(t, tLampG));
    let flip = ballP.p[0] < x, run = ballFree ? 0.6 : 0, armUp = 0, look = 0, ex: Expression = "grin", legKick = 0;
    if (ballFree && ballP.kicker === i) legKick = ballP.kick;
    if (inB && i === 1) { x = 3.4; z = -8.9; flip = false; const sh = env(uE, uShoot - 0.02, uShoot + 0.01); legKick = sh > 0 && sh < 1 ? 1 : 0; }
    if (inB && uE > uShoot + 0.04) { armUp = i !== 1 ? 1 : 0.6; ex = "laugh"; }
    if (!ballFree) { // lamps on: stop, look up, then walk home
      look = clamp((t - tLampG) / 0.4) * (t < tHome ? 1 : 0); run = 0; ex = t < tHome ? "surprised" : "smile";
      if (t >= tHome) { const d = (t - tHome) * 2.6, hx = K.home[0] - x, hz = K.home[1] - z, D = Math.hypot(hx, hz), k = Math.min(1, d / D);
        x += hx * k; z += hz * k; flip = hx < 0; run = k < 1 ? 1 : 0; if (k >= 1) return; }
    }
    const ph = t * 7 + i;
    nodes.push(<Character key={`kid${i}`} kind={K.k} position={[x, 0, z]} scale={KS} flip={flip} expression={ex}
      armL={armUp ? 2.6 + 0.2 * Math.sin(t * 14 + i) : 0.15 + run * 0.4 * Math.sin(ph)} armR={armUp ? 2.5 + 0.2 * Math.sin(t * 13 + i) : 0.15 - run * 0.4 * Math.sin(ph)}
      legL={run * 0.45 * Math.sin(ph)} legR={-run * 0.45 * Math.sin(ph) + legKick * 0.9} kneeR={-legKick * 0.4} bounce={(t * (run ? 2.2 : 0.9) + i * 0.3) % 1}
      headTilt={look * (flip ? 0.25 : -0.25) + 0.05 * Math.sin(t * 2 + i)} headY={look * 0.04} dy={armUp ? Math.abs(Math.sin(t * 7 + i)) * 0.25 : 0} />);
  });
  // last kid crossing with the ball under the arm (miss / q3 background)
  if (id === "miss" || id === "q3") {
    const k = id === "miss" ? u : 1 + u; const x = -9 + k * 6.5;
    if (x < 6) nodes.push(<Character key="kidlast" kind="kid" position={[x, 0, -3.2]} scale={KS} expression="smile" armL={0.4} armR={id === "q3" && u > 0.4 ? 2.4 + 0.3 * Math.sin(t * 9) : 0.15 + 0.35 * Math.sin(t * 7)}
      legL={0.4 * Math.sin(t * 7)} legR={-0.4 * Math.sin(t * 7)} bounce={(t * 2) % 1} />);
  }

  // ---- ball
  if (id === "evening") {
    if (inB) { // dribble at the shooter's foot, the shot whizzes past Bruno into the net, rolls out
      const tS = ev.from + uShoot * (ev.to - ev.from);
      if (t < tS) nodes.push(<Ball key="ball" p={[3.95 + 0.1 * Math.sin(t * 8), 0.2, -8.8]} spin={t * 4} />);
      else { const k = clamp((t - tS) / 0.42), net: V3 = [9.0, 0.95, -7.3], x0 = 3.95, z0 = -8.8;
        const bp: V3 = k < 1 ? [x0 + (net[0] - x0) * k, 0.2 + (net[1] - 0.2) * k + 1.0 * Math.sin(Math.PI * k), z0 + (net[2] - z0) * k] : [9.0 - 0.2 * clamp((t - tS - 0.42) / 0.5), Math.max(0.2, 0.95 - (t - tS - 0.42) * 3), -7.3];
        nodes.push(<Ball key="ball" p={bp} spin={t * 18} />); }
    } else if (ballFree) nodes.push(<Ball key="ball" p={ballP.p} spin={t * 9} />);
    else if (t < tHome + 0.1) nodes.push(<Ball key="ball" p={[ballP.p[0], 0.2, ballP.p[2]]} spin={0} />);
  }

  // ---- Bruno + Wurst per shot
  if (id === "evening") {
    const E = ev.to - ev.from, n = uE * E;
    if (uE < 0.62) { // in goal
      const tS = uShoot * E, ref = tS - 1.25;
      let p: Pose;
      const gk = (x: number) => ground(P({ ...frog(0.35), armL: 0.95 + 0.1 * Math.sin(x * 5), armR: 0.95 + 0.1 * Math.sin(x * 5 + 1), holdL: "open", holdR: "open", lean: 0.07 * Math.sin(x * 2.2), dx: 0.3 * Math.sin(x * 2.2), headTilt: 0.06 * Math.sin(x * 2.2 + 0.5), expression: "curious" }));
      if (n < ref) p = gk(n);
      else if (n < tS + 0.25) p = playB([["phantom_phone", ref, tS + 0.25]], n);
      else if (n < tS + 1.2) p = playB([["snap_look", tS + 0.25, tS + 1.2, { side: 1 }]], n);
      else if (uE < uLamp + 0.02) p = playB([["facepalm", tS + 1.2, 99]], n);
      else { const lk = n - (uLamp + 0.02) * E; p = P({ ...poseB("idle", lk), headTilt: -0.28, headY: 0.03, expression: lk < 1.2 ? "surprised" : "smile", fx: { mark: lk < 1 ? 1 : 0, markText: "!" } }); ground(p); }
      nodes.push(<Bruno key="b" t={t} position={B_GOAL} pose={p} />);
      // Wurst sits by the post, then chases the ball into the net and tangles herself in it
      const wt = n - tS - 0.15;
      let wp: WurstPose, wx = 0;
      if (wt < 0) wp = { ...wSit(n), ex: "happy", tail: 0.4 + 0.4 * Math.sin(n * 8) };
      else { const f = chain([{ clip: "run", dur: 0.55 }, { clip: "trip_over_ears" }, { clip: "sulk" }, { clip: "tail_wag", dur: 30 }]); wp = f(wt); wx = 0; }
      nodes.push(<Wurst key="w" position={[W_GOAL[0] + wx, 0, W_GOAL[2]]} pose={wp} clock={t} />);
      lightT = [3, 0, -8];
    } else { // at the pitch gate: mum calls, the whole yard hears what's for dinner
      const BP: V3 = [-12.6, 0, -1.6], WP: V3 = [-11.4, 0, -1.2];
      const m = (uE - 0.8) * E, mE = (uEssen - 0.8) * E;
      let p: Pose;
      if (uE < 0.8) p = P({ ...poseB("idle", n), headTilt: 0.3, expression: "curious" });
      else if (m < mE) p = playB([["idle", -1, 0.3], ["wave", 0.3, 2]], m);
      else p = playB([["think", mE, mE + 2.0], ["shrug", mE + 2.0, 99]], m);
      if (uE >= 0.8 && m < mE) p = { ...p, headTilt: p.headTilt + 0.18, expression: "grin" };
      if (uE >= 0.8 && m >= mE && m < mE + 2.0) p = { ...p, expression: "worried", fx: { ...p.fx, sweat: 0.6 } };
      ground(p);
      nodes.push(<Bruno key="b" t={t} position={BP} pose={p} />);
      const yum = uE >= 0.8 && m > mE + 0.25;
      const wp = yum ? { ...clipAt("proud", m - mE), ex: "happy" as const, tail: 0.6 + 0.6 * Math.sin(m * 32), earN: 0.6 + 0.3 * Math.sin(m * 20), head: 0.3 } : { ...wSit(n), head: 0.25, ex: "listening" as const };
      nodes.push(<Wurst key="w" position={WP} pose={wp} clock={t} flip />);
      if (yum) nodes.push(<Bubble key="heart" p={[WP[0] - 0.4, 1.25 + 0.2 * ((m * 1.3) % 1), WP[2] + 0.3]} m={heartMat()} k={popK(m, mE + 0.3, E)} w={0.4} h={0.4} />);
      lightT = [-8, 0, -2];
    }
    // mum on the balcony + the grandpa at the open window
    const mc = env(uE, uMum, uMum + 0.03), mt = (uE - uMum) * E;
    nodes.push(<Character key="mum" kind="mum" position={[MUM_P[0], MUM_P[1], MUM_P[2]]} expression={uE < uMum ? "smile" : Math.floor(mt * 3) % 2 ? "talk" : "talk"}
      armR={uE < uMum ? 0.2 : 2.2 + 0.15 * Math.sin(t * 12)} armL={uE < uMum ? 0.4 : 0.9} holdR={uE < uMum ? "none" : "open"} armLenR={1} bounce={(t * 1.1) % 1} headTilt={-0.08 + 0.06 * Math.sin(t * 3) * mc} />);
    nodes.push(<Character key="opa" kind="drafter" position={OPA_P} expression={uE > uEssen ? "laugh" : uE > uMum ? "curious" : "smile"} armL={-0.3} armR={-0.3} armLenL={0.85} armLenR={0.85} armLFront armRFront
      headTilt={uE > uMum ? -0.25 : 0.05 * Math.sin(t)} bounce={(t * 0.8) % 1} />);
    const bubP: V3 = [MUM_P[0] + 1.6, MUM_P[1] + 3.0, MUM_P[2] + 1.6];
    nodes.push(<Bubble key="call1" p={bubP} m={callMat("Abendessen!", "pot", -0.6)} k={popK(uE, uMum + 0.015, uEssen - 0.01)} w={3.0} h={1.75} />);
    nodes.push(<Bubble key="call2" p={[bubP[0] + 0.2, bubP[1] + 0.2, bubP[2] + 0.4]} m={callMat("Fischstäbchen!", "fish", -0.6)} k={popK(uE, uEssen, 1.1)} w={3.3} h={1.92} />);
  } else {
    // ---- the low wall: miss / q3 sitting, ritual standing
    const SEAT: V3 = [0.15, 0.4, 2.58];
    if (id === "miss" || id === "q3") {
      const sit = libPose("sit", 1.2, { chair: true });
      let up: Pose;
      if (id === "miss") { // looks over the empty pitch, wistful smile, strokes Wurst
        const stroke = kf(lt, [[1.2, 0], [1.8, 1], [L0 + 1, 1]]);
        up = { ...sit, armL: 0.3 + 0.35 * stroke + 0.07 * Math.sin(lt * 2.4) * stroke, armLenL: 1.0 - 0.1 * stroke, holdL: stroke > 0.5 ? "open" : "none", armR: 0.28,
          headTilt: kf(lt, [[0, 0.22], [1.6, 0.18], [3.2, 0.06]]) + 0.03 * Math.sin(lt * 0.9), headY: -0.02 + 0.01 * Math.sin(lt * 1.3), lean: 0.03 * Math.sin(lt * 0.7),
          expression: lt < 1.4 ? "neutral" : lt < 3.6 ? "smile" : "think" } as Pose;
      } else { // q3: both look into camera, waiting: eyebrows, knee drum, phantom pocket reach, caught himself, grin
        const x = lt;
        const drum = x > 1.6 && x < 3.2 ? Math.abs(Math.sin(x * 14)) : 0;
        const pocket = kf(x, [[3.8, 0], [4.2, 1], [4.9, 1], [5.2, 0]]);
        up = { ...sit, armL: 0.32 + 0.08 * drum, armR: 0.32 - 0.25 * pocket + 0.1 * drum, armLenR: 1 - 0.12 * pocket, armRFront: pocket > 0.3, headTilt: 0.12 * Math.sin(x * 1.4) - 0.1 * pocket, headY: 0.02 * drum,
          expression: x < 1.2 ? "curious" : x < 3.6 ? "smile" : x < 4.9 ? "surprised" : x < 6.0 ? "grin" : "curious", fx: { mark: x > 4.2 && x < 5.0 ? 1 : 0, markText: "?" } } as Pose;
      }
      nodes.push(<Bruno key="b" t={t} position={SEAT} pose={withLegs(up, sit)} />);
      // Wurst on the wall, lying, head on his knee (miss) / head up looking at the camera (q3)
      const WS: V3 = [-0.82, 0.84, 2.72];
      const wp: WurstPose = id === "miss"
        ? W({ ...clipAt("sleep", 1.0 + lt * 0.4), ex: lt < 2.4 ? "sleepy" : "happy", head: -0.05 + 0.03 * Math.sin(lt * 1.2), headY: 0.03, tail: 0.15 + 0.2 * Math.sin(lt * 2.2), earN: 0.1, bubble: 0, say: undefined })
        : W({ ...clipAt("head_tilt", (lt * 0.9) % 2.3), legs: [0, 0, 0, 0], y: 0, ex: lt > 4.0 && lt < 5.4 ? "sly" : "listening" });
      nodes.push(<Wurst key="w" position={id === "miss" ? WS : [-0.95, 0.84, 2.72]} pose={wp} clock={t} />);
      if (id === "miss") nodes.push(<Bubble key="h" p={[-0.25, 1.5 + 0.25 * ((lt * 0.5) % 1), 2.9]} m={heartMat()} k={popK(lt, 2.6, 4.4)} w={0.32} h={0.32} />);
      lightT = [0, 0, 2.5];
    } else { // ritual
      const B_RIT: V3 = [-0.1, 0, 3.15], W_RIT: V3 = [1.0, 0, 3.4];
      const uSie = wordU("ritual", /^Sie$/i, 2.9 / 9.18), uZur = wordU("ritual", /^zurück/i, 6.3 / 9.18), uHund = wordU("ritual", /^Hundeserie/i, 5.4 / 9.18);
      const tSie = uSie * L0, tZur = uZur * L0 + 0.35, tHund = uHund * L0;
      const wpF = chain([{ clip: "idle", dur: 0.12 }, { clip: "bark", opts: { variant: "single" } }, { clip: "tail_wag", dur: 30 }]);
      let wp = wpF(lt);
      if (lt > tHund - 0.2 && lt < tHund + 1.6) wp = { ...wp, ex: "proud", head: 0.2 };
      if (lt > tZur) wp = { ...clipAt("proud", lt - tZur), ex: "happy" };
      const ct = lt < 0.45 ? 0 : lt < tSie ? (lt - 0.45) * 3.45 / Math.max(0.5, tSie - 0.45) : 3.45 + (lt - tSie);
      let bp: Pose;
      if (lt < 0.45) bp = poseB("idle", lt);
      else if (ct < 5.0 && lt < tZur) bp = poseB("lean_listen", ct, { side: 1 });
      else if (lt < tZur) bp = playB([["talk", 0, 99]], lt);
      else bp = playB([["laugh", tZur, 99]], lt);
      nodes.push(<Bruno key="b" t={t} position={B_RIT} pose={bp} />);
      nodes.push(<Wurst key="w" position={W_RIT} pose={wp} clock={t} flip />);
      nodes.push(<Bubble key="wuff" p={[W_RIT[0] + 0.2, 1.35, W_RIT[2] + 0.2]} m={burstMat("Wuff!", "#fff", "#e0302a", -1)} k={popK(lt, 0.36, 0.95)} w={0.8} h={0.6} />);
      nodes.push(<Bubble key="tv" p={[W_RIT[0] + 0.75, 1.75, W_RIT[2] + 0.1]} m={tvThoughtMat()} k={popK(lt, tHund - 0.1, tHund + 1.9)} w={1.15} h={1.15} />);
      lightT = [0, 0, 3];
    }
  }
  void B0;
  return <>
    <hemisphereLight args={[L.hemiSky, L.hemiGround, L.hemiInt]} />
    <YardSun target={lightT} L={L} size={32} />
    {/* soft warm fill from the camera side: keeps faces and facades readable in the light evening */}
    <directionalLight position={[2, 6, 14]} color="#ffe0c8" intensity={0.75} />
    <YardSky L={L} />
    <Lamps on={id === "evening" ? lampOn : LAMPS.map(() => 1)} />
    {/* warm rim from the lamp behind the wall (miss / q3 / ritual) */}
    {id !== "evening" && <pointLight position={[-1.2, 2.6, 0.2]} color="#ffb060" intensity={5} distance={6} decay={1.5} />}
    <YardStatic />
    {nodes}
  </>;
};
void cameraAt;

export const YardSets: React.FC<{ t: number }> = ({ t }) => <Root id="yard"><YardWorld t={t} /></Root>;
