// WORLD sets for "Was wäre, wenn du in ein Schwarzes Loch fällst?" (what-if video 2, hero: Bruno).
// Sets: bh (stellar black hole: Bruno falls, stretches into spaghetti, freezes red at the edge),
// ship (his friend watching through the window), clocks (time runs differently), giant (supermassive hole).
import * as THREE from "three";
import React, { useMemo } from "react";
import { Character } from "../characters/Character";
import { CharacterKind, Expression, Hold } from "../characters/draw";
import { paint, glow } from "../materials";
import { setGroups, setOrigin, billboards } from "../shared/registry";
import { SHOTS, clamp, smooth, rand, easeOut } from "../shared/timeline";
import { Box, Boxes, haloMat, V3 } from "./props";

const SetRoot: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => {
  const o = setOrigin(id);
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set(id, g); }}>{children}</group>;
};
const S0 = (id: string) => SHOTS.find((x) => x.id === id)!.from;
const S1 = (id: string) => SHOTS.find((x) => x.id === id)!.to;
const cur = (t: number) => SHOTS.find((s) => t >= s.from - 0.2 && t < s.to + 0.2)?.id ?? "";
const near = (id: string, t: number, pad = 0.3) => t >= S0(id) - pad && t < S1(id) + pad;
const exAt = (t: number, list: [number, Expression][]) => { let e = list[0][1]; for (const [k, x] of list) if (t >= k) e = x; return e; };
const cv = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const memoM = new Map<string, any>();
const M = <T,>(k: string, f: () => T): T => { if (!memoM.has(k)) memoM.set(k, f()); return memoM.get(k); };
const sceneSign = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, emissive = 0) => M(`sg|${key}|${emissive}`, () => {
  const map = cv(w, h, draw);
  return new THREE.MeshStandardMaterial({ map, roughness: 0.85, transparent: true, alphaTest: 0.05, emissive: new THREE.Color(emissive ? "#ffffff" : "#000000"), emissiveMap: emissive ? map : null, emissiveIntensity: emissive });
});
const Focus: React.FC<{ p: V3 }> = ({ p }) => <group position={p} ref={(o) => { if (o) { o.userData.billboard = true; billboards.add(o); } }} />;

/** Bruno (or anyone) that can tumble, and stretch like a noodle: f = stretch factor (1 = normal) */
const Actor: React.FC<{ kind: CharacterKind; p: V3; roll?: number; s?: number; f?: number; ex: Expression; armL?: number; armR?: number; hold?: Hold; t: number; tilt?: number }> = ({ kind, p, roll = 0, s = 1, f = 1, ex, armL = 0.2, armR = 0.2, hold = "none", t, tilt = 0 }) => (
  <group position={p} rotation={[0, 0, roll]} scale={[1 / Math.sqrt(f), f, 1]}>
    <group position={[0, -1.25 * s, 0]}>
      <Character kind={kind} position={[0, 0, 0]} scale={s} expression={ex} armL={armL} armR={armR} holdR={hold} bounce={t * 1.6} headTilt={tilt} />
    </group>
  </group>
);
/** Bruno's red cap as a separate object (it flies off) */
const Cap: React.FC<{ p: V3; r?: V3; s?: number }> = ({ p, r = [0, 0, 0], s = 1 }) => <group position={p} rotation={r} scale={s}>
  <mesh material={paint("#e0302a")}><sphereGeometry args={[0.42, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
  <mesh position={[0, 0.02, 0.42]} rotation={[0.12, 0, 0]} material={paint("#b82220")}><boxGeometry args={[0.6, 0.05, 0.42]} /></mesh>
  <mesh position={[0, 0.43, 0]} material={paint("#b82220")}><sphereGeometry args={[0.06, 8, 6]} /></mesh>
</group>;

// ================================================================= the black hole (drawn in code)
const diskTex = () => M("diskTex", () => cv(1024, 1024, (c) => {
  const g = c.createRadialGradient(512, 512, 0, 512, 512, 512);
  g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.38, "rgba(0,0,0,0)"); g.addColorStop(0.4, "rgba(255,250,230,1)"); g.addColorStop(0.5, "rgba(255,200,90,1)");
  g.addColorStop(0.68, "rgba(240,110,40,0.9)"); g.addColorStop(0.86, "rgba(160,40,40,0.45)"); g.addColorStop(1, "rgba(80,10,40,0)");
  c.fillStyle = g; c.fillRect(0, 0, 1024, 1024);
  c.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 160; i++) { const a = rand(i) * Math.PI * 2, r = 210 + rand(i * 3) * 280; c.strokeStyle = `rgba(0,0,0,${0.15 + rand(i * 5) * 0.35})`; c.lineWidth = 2 + rand(i * 7) * 6; c.beginPath(); c.arc(512, 512, r, a, a + 0.3 + rand(i * 9) * 0.9); c.stroke(); }
}));
const ringTex = () => M("ringTex", () => cv(512, 512, (c) => {
  const g = c.createRadialGradient(256, 256, 0, 256, 256, 256);
  g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.6, "rgba(0,0,0,0)"); g.addColorStop(0.64, "rgba(255,240,200,1)"); g.addColorStop(0.72, "rgba(255,170,70,0.85)"); g.addColorStop(0.9, "rgba(200,70,40,0.25)"); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(0, 0, 512, 512);
}));
const addMat = (key: string, map: THREE.Texture, opacity = 1) => M(`add|${key}|${opacity}`, () => new THREE.MeshBasicMaterial({ map, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
const BlackHole: React.FC<{ p?: V3; r: number; t: number; tilt?: number; spin?: number }> = ({ p = [0, 0, 0], r, t, tilt = -1.32, spin = 0.25 }) => (
  <group position={p}>
    <mesh material={M("bhBlack", () => new THREE.MeshBasicMaterial({ color: "#000000", fog: false }))} renderOrder={2}><sphereGeometry args={[r, 48, 32]} /></mesh>
    {/* lensed back of the disk: a glowing ring around the shadow, facing the camera */}
    <mesh position={[0, 0, -r * 0.2]} material={addMat("ring", ringTex(), 0.95)}><planeGeometry args={[r * 3.3, r * 3.3]} /></mesh>
    {/* the accretion disk, nearly edge-on, spinning */}
    <group rotation={[tilt, 0, 0.12]}><mesh rotation={[0, 0, t * spin]} material={addMat("disk", diskTex())} renderOrder={3}><planeGeometry args={[r * 6.2, r * 6.2]} /></mesh></group>
    <mesh position={[0, 0, -r * 1.2]} material={haloMat("#ff9a40", 0.35)}><planeGeometry args={[r * 9, r * 9]} /></mesh>
  </group>
);
const SpaceBack = React.memo(() => {
  const items = useMemo(() => Array.from({ length: 420 }).map((_, i) => {
    const u = rand(i * 3 + 1) * 2 - 1, a = rand(i * 5 + 2) * Math.PI * 2, r = 130, q = Math.sqrt(1 - u * u), s = 0.18 + rand(i * 7) * 0.4;
    return { p: [Math.cos(a) * q * r, u * r, Math.sin(a) * q * r] as V3, s: [s, s, s] as V3 };
  }), []);
  return <>
    <mesh material={M("spacebg", () => new THREE.MeshBasicMaterial({ color: "#0a0a22", side: THREE.BackSide, fog: false }))}><sphereGeometry args={[150, 24, 16]} /></mesh>
    <Boxes items={items} m={glow("#e8eeff", 2.4)} />
    <mesh position={[-60, 30, -110]} material={haloMat("#6a3ab8", 0.35)}><planeGeometry args={[120, 70]} /></mesh>
    <mesh position={[50, -30, -120]} material={haloMat("#2a5ab8", 0.3)}><planeGeometry args={[110, 80]} /></mesh>
  </>;
});
const arrowMat = () => sceneSign("arrow", 128, 256, (c) => { c.beginPath(); c.moveTo(40, 0); c.lineTo(88, 0); c.lineTo(88, 150); c.lineTo(124, 150); c.lineTo(64, 250); c.lineTo(4, 150); c.lineTo(40, 150); c.closePath(); c.fillStyle = "#ffd21e"; c.fill(); c.lineWidth = 8; c.strokeStyle = "#000"; c.stroke(); }, 0.6);

// ================================================================= BH: Bruno falls in (stellar black hole, r = 3)
const BH: React.FC<{ t: number }> = ({ t }) => {
  const id = cur(t);
  const b0 = t - S0("bh"), st = t - S0("stretch"), pl = t - S0("pull"), nd = t - S0("noodle"), fz = t - S0("frozen");
  const frozen = id === "frozen";
  // stretch factor along the fall
  const f = id === "bh" ? 1 : id === "stretch" ? 1 + 0.7 * smooth(clamp(st / 1.4)) + Math.sin(st * 9) * 0.04 : id === "pull" ? 1.7 + 0.4 * smooth(clamp(pl / 3)) : id === "noodle" ? 2.1 + 2.6 * smooth(clamp(nd / 2.8)) : 1;
  const capOff = id === "noodle" && nd > 0.7;
  // frozen: as seen from far away, Bruno slows down and stops at the edge, turning red
  const fzx = 1 - Math.exp(-fz * 1.1); // 0 -> 1 (asymptotic)
  const red = frozen ? smooth(clamp(fz / 2.6)) : 0;
  const bp: V3 = id === "bh" ? [-2.2 + b0 * 1.1, 6.5 - b0 * 0.9, 9 - b0 * 1.2] : frozen ? [1.0 - fzx * 0.7, 7.6 - fzx * 3.6, 2.0] : [0, 5.2, 6.5];
  const roll = id === "bh" ? -b0 * 1.6 : frozen ? 0.4 - fzx * 0.2 : Math.sin(t * 1.3) * 0.08;
  const ex: Expression = id === "bh" ? exAt(b0, [[-9, "surprised"], [0.9, "scared"]]) : id === "stretch" ? exAt(st, [[-9, "shocked"], [1.2, "stunned"]]) : id === "pull" ? exAt(pl, [[-9, "worried"], [1.6, "scared"]]) : id === "noodle" ? exAt(nd, [[-9, "shocked"], [1.4, "stunned"], [2.8, "grin"]]) : "stunned";
  return (
    <SetRoot id="bh">
      <hemisphereLight args={[red > 0 ? new THREE.Color("#c8d0ff").lerp(new THREE.Color("#ff1206"), red) : "#c8d0ff", red > 0 ? new THREE.Color("#4a2a3a").lerp(new THREE.Color("#a00800"), red) : "#4a2a3a", 0.9 + red * 0.6]} />
      <directionalLight position={[0, -10, 6]} color={red > 0 ? new THREE.Color("#ffb070").lerp(new THREE.Color("#ff2010"), red) : "#ffb070"} intensity={2.2} />
      <SpaceBack />
      <BlackHole r={3} t={t} />
      <Actor kind={capOff ? "bruno_nocap" : "bruno"} p={bp} roll={roll} f={frozen ? 1.3 : f} s={id === "bh" ? 0.55 : frozen ? 0.45 : 1} ex={ex} t={frozen ? S0("frozen") + Math.min(fz, 0.8 + fz * 0.05) : t}
        armL={2.5 + (frozen ? 0 : Math.sin(t * 11) * 0.25)} armR={2.7 + (frozen ? 0 : Math.cos(t * 10) * 0.25)} />
      {frozen && <mesh position={[bp[0], bp[1], bp[2] - 0.3]} material={haloMat("#ff3020", 0.6 * red)}><planeGeometry args={[3, 3]} /></mesh>}
      {/* the cap flies off in the noodle shot (and keeps going) */}
      {capOff && <Cap p={[0.3 + (nd - 0.7) * 1.1, 5.2 + 1.15 * (2.1 + 2.6 * smooth(clamp(0.7 / 2.8))) + (nd - 0.7) * 0.7, 6.8 + (nd - 0.7) * 0.5]} r={[(nd - 0.7) * 3, (nd - 0.7) * 2, (nd - 0.7) * 4]} s={1.0} />}
      {/* gravity arrows: big at the feet, small at the head */}
      {id === "pull" && <>
        <mesh position={[0.9, 5.2 - 1.25 * f + 0.7, 6.7]} scale={0.001 + easeOut(clamp((pl - 0.9) / 0.3))} material={arrowMat()}><planeGeometry args={[0.8, 1.6]} /></mesh>
        <mesh position={[0.75, 5.2 + 1.0 * f, 6.7]} scale={0.001 + easeOut(clamp((pl - 1.9) / 0.3))} material={arrowMat()}><planeGeometry args={[0.3, 0.6]} /></mesh>
      </>}
      <Focus p={[bp[0], bp[1] - 1, bp[2]]} />
    </SetRoot>
  );
};

// ================================================================= SHIP: the friend watches through the window
const hullTex = () => sceneSign("hull", 256, 256, (c) => { c.fillStyle = "#4a5068"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#353a50"; c.lineWidth = 6; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, 256); c.stroke(); } for (let i = 0; i < 12; i++) { c.fillStyle = ["#7ad0ff", "#ff6a4a", "#ffd21e"][i % 3]; c.fillRect(10 + rand(i) * 230, 10 + rand(i + 4) * 230, 8, 8); } });
const wallGeo = () => M("wallGeo", () => { const sh = new THREE.Shape(); sh.moveTo(-8, -6); sh.lineTo(8, -6); sh.lineTo(8, 8); sh.lineTo(-8, 8); sh.lineTo(-8, -6); const hole = new THREE.Path(); hole.absarc(0, 0.4, 2.6, 0, Math.PI * 2, true); sh.holes.push(hole); return new THREE.ShapeGeometry(sh); });
const Ship: React.FC<{ t: number }> = ({ t }) => {
  const s1 = t - S0("ship"), s2 = t - S0("ship2"), second = t >= S0("ship2") - 0.2;
  const fz = t - S0("frozen"); const fzx = 1 - Math.exp(-Math.max(0, fz) * 1.1);
  return (
    <SetRoot id="ship">
      <hemisphereLight args={["#a8b0e0", "#2a2a3a", 0.85]} />
      <pointLight position={[0, 3.2, 2]} color="#a8c8ff" intensity={5} distance={10} decay={1.5} />
      <pointLight position={[0, 1.6, -3]} color="#ff9a50" intensity={4} distance={8} decay={1.5} />
      <SpaceBack />
      {/* the view: the black hole outside, frozen red Bruno at its edge */}
      <BlackHole p={[0, 2, -40]} r={6} t={t} />
      <mesh position={[-1.2 - fzx * 1.4, 7 - fzx * 3, -33]} material={haloMat("#ff3a20", second ? 0.9 : 0.6)}><planeGeometry args={[1.2, 1.2]} /></mesh>
      {/* cockpit: wall with a big round window, console, seat */}
      <mesh position={[0, 2, -3]} material={paint("#3a3f58")} geometry={wallGeo()} />
      <mesh position={[0, 2.4, -2.98]} material={paint("#8a90a8", { metal: 0.6 })}><ringGeometry args={[2.6, 2.9, 48]} /></mesh>
      <Box p={[0, 0.6, -1.9]} s={[4.4, 1.2, 1.2]} m={hullTex()} />
      <Box p={[0, 1.25, -1.5]} s={[4.4, 0.1, 0.8]} m={paint("#2a2e40")} />
      {[-1.2, 0, 1.2].map((x, i) => <mesh key={i} position={[x, 1.32, -1.4]} rotation={[-1.2, 0, 0]} material={glow(["#7ad0ff", "#ff6a4a", "#9aff7a"][i], 0.9)}><planeGeometry args={[0.7, 0.35]} /></mesh>)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={paint("#2a2e40")} receiveShadow><planeGeometry args={[14, 10]} /></mesh>
      <Character kind="astro" position={[0.9, 0, 0.2]} expression={second ? exAt(s2, [[-9, "worried"], [0.6, "stunned"]]) : exAt(s1, [[-9, "neutral"], [0.5, "surprised"], [1.5, "talk"]])}
        armR={second ? 2.2 : 1.2 + Math.sin(t * 6) * 0.1} armL={second ? 2.2 : 0.4} bounce={t * 1.4} headTilt={second ? 0.15 : 0} />
    </SetRoot>
  );
};

// ================================================================= CLOCKS: your time vs. his time
const clockFace = (label: string, col: string) => sceneSign(`clock|${label}`, 512, 620, (c) => {
  c.fillStyle = "#000"; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill();
  c.fillStyle = "#f4f1ea"; c.beginPath(); c.arc(256, 256, 236, 0, 7); c.fill();
  c.fillStyle = "#222"; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.save(); c.translate(256 + Math.sin(a) * 200, 256 - Math.cos(a) * 200); c.rotate(a); c.fillRect(-6, -18, 12, 36); c.restore(); }
  c.fillStyle = col; c.beginPath(); c.roundRect(56, 530, 400, 84, 20); c.fill(); c.lineWidth = 8; c.strokeStyle = "#000"; c.stroke();
  c.fillStyle = "#111"; c.font = "900 56px Arial Black, Arial"; c.textAlign = "center"; c.fillText(label, 256, 592);
}, 0.25);
const Hand: React.FC<{ a: number; len: number; w: number; z: number }> = ({ a, len, w, z }) => <group rotation={[0, 0, -a]} position={[0, 0, z]}><mesh position={[0, len / 2, 0]} material={paint("#111")}><boxGeometry args={[w, len, 0.03]} /></mesh></group>;
const Clocks: React.FC<{ t: number }> = ({ t }) => {
  const c = t - S0("clocks");
  const slow = c * 0.25, fast = c * 6;
  return (
    <SetRoot id="clocks">
      <hemisphereLight args={["#d0d8ff", "#3a2a4a", 1.0]} />
      <SpaceBack />
      <BlackHole p={[0, -9, -30]} r={4} t={t} />
      {[[-1.55, "DU", "#e0302a", slow], [1.55, "DEIN FREUND", "#7ad0ff", fast]].map(([x, l, col, a], i) => <group key={i} position={[x as number, 2.6, 0]}>
        <mesh position={[0, -0.27, 0]} material={clockFace(l as string, col as string)}><planeGeometry args={[2.5, 3.03]} /></mesh>
        <group position={[0, 0.25, 0.02]}><Hand a={(a as number) * Math.PI * 2 / 12} len={0.62} w={0.09} z={0} /><Hand a={(a as number) * Math.PI * 2} len={0.95} w={0.06} z={0.01} /></group>
      </group>)}
      <Character kind="bruno" position={[-1.55, -1.5, 0.6]} scale={0.62} expression={exAt(c, [[-9, "surprised"], [1.4, "smug"]])} armR={2.4} armL={0.3} bounce={t * 0.4} />
      <Character kind="astro" position={[1.55, -1.5, 0.6]} scale={0.62} expression={exAt(c, [[-9, "talk"], [1.4, "shocked"]])} armR={0.3} armL={2.3 + Math.sin(t * 14) * 0.2} bounce={t * 3} />
    </SetRoot>
  );
};

// ================================================================= GIANT: supermassive hole, you feel nothing ... until
const Giant: React.FC<{ t: number }> = ({ t }) => {
  const g = t - S0("giant"), fi = t - S0("finale"), fin = t >= S0("finale") - 0.2;
  const sink = fin ? smooth(clamp((fi - 0.6) / 2.0)) : 0;
  const ex: Expression = fin ? exAt(fi, [[-9, "surprised"], [0.5, "shocked"], [1.3, "scared"]]) : exAt(g, [[-9, "neutral"], [1.0, "smile"], [2.6, "smug"], [3.6, "grin"]]);
  const capFly = fin && fi > 0.7;
  return (
    <SetRoot id="giant">
      <hemisphereLight args={["#ffd0a0", "#3a2a4a", 1.0]} />
      <directionalLight position={[0, -20, 10]} color="#ffb070" intensity={1.6} />
      <SpaceBack />
      <BlackHole p={[0, -52, -70]} r={45} t={t * 0.3} tilt={-1.4} spin={0.08} />
      {/* the edge (event horizon) as a faint glowing line Bruno drifts across */}
      <mesh position={[0, -1.2, 0]} rotation={[-Math.PI / 2, 0, 0]} material={haloMat("#ffb070", 0.25)}><planeGeometry args={[30, 3]} /></mesh>
      <Actor kind={capFly ? "bruno_nocap" : "bruno"} p={[0.2, 1.6 - g * 0.12 - sink * 3.5, 0]} roll={Math.sin(t * 0.7) * 0.12 + sink * 0.8} s={1} ex={ex} t={t}
        armL={fin ? 2.6 : g > 2.4 ? 1.6 : 0.5} armR={fin ? 2.7 : g > 2.4 ? 1.6 : 0.6} />
      {capFly && <Cap p={[0.2 + (fi - 0.7) * 0.5, 3.0 - sink * 1.2 + (fi - 0.7) * 0.9, 0.3 + (fi - 0.7) * 1.4]} r={[(fi - 0.7) * 1.5, (fi - 0.7), (fi - 0.7) * 2]} />}
      {/* darkness swallows everything in the finale */}
      {fin && <mesh position={[0, -9 + sink * 7, 1.5]} material={M("dark", () => new THREE.MeshBasicMaterial({ map: cv(4, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.45, "rgba(0,0,0,0.92)"); g.addColorStop(1, "rgba(0,0,0,1)"); c.fillStyle = g; c.fillRect(0, 0, 4, 256); }), transparent: true, depthWrite: false, fog: false }))}><planeGeometry args={[40, 16]} /></mesh>}
      <Focus p={[0.2, 0.4 - g * 0.12 - sink * 3.5, 0]} />
    </SetRoot>
  );
};

export const SET_FOG: Record<string, THREE.Fog | null> = { bh: null, ship: null, clocks: null, giant: null };

export const World: React.FC<{ t: number }> = ({ t }) => (
  <>
    <BH t={t} />
    <Ship t={t} />
    <Clocks t={t} />
    <Giant t={t} />
  </>
);
