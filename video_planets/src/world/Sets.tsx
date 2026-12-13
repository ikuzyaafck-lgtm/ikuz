// WORLD sets for "Was wäre, wenn du einen Tag auf jedem Planeten verbringst?" (hero: Bruno).
// Sets (400 units apart, see SET_ORDER): mercury (glowing-hot plain, huge sun; cold open + callback, day→night ice),
// space (title: planet lineup, Bruno on a rocket), mars (red desert, deck chair, bubble helmet),
// venus (murky yellow hell, volcanoes, squashed by pressure), orbit (Venus crawling round the sun, bored Bruno),
// jupspace (giant spinning Jupiter, fast days), jupiter (falling through cloud bands), earth (meadow, hammock).
// Lighting recipe as in the template: hemisphere fill (never black darks) + one shadow key + practicals.
import * as THREE from "three";
import React, { useMemo } from "react";
import { Character } from "../characters/Character";
import { CharacterKind, Expression, Hold } from "../characters/draw";
import { paint, glow, grass } from "../materials";
import { setGroups, setOrigin, billboards } from "../shared/registry";
import { SHOTS, clamp, smooth, rand, easeOut, lerp, easeInOut } from "../shared/timeline";
import { Box, Cyl, Boxes, Clouds, GradientSky, tiled, smokeMat, haloMat, V3 } from "./props";

const SetRoot: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => {
  const o = setOrigin(id);
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set(id, g); }}>{children}</group>;
};
const S0 = (id: string) => SHOTS.find((x) => x.id === id)!.from;
const S1 = (id: string) => SHOTS.find((x) => x.id === id)!.to;
const inShot = (id: string, t: number, pad = 0.3) => t >= S0(id) - pad && t < S1(id) + pad;
const exAt = (t: number, list: [number, Expression][]) => { let e = list[0][1]; for (const [k, x] of list) if (t >= k) e = x; return e; };

const Key: React.FC<{ p: V3; color: string; intensity: number; size?: number; target?: V3; map?: number }> = ({ p, color, intensity, size = 8, target = [0, 0, 0], map = 2048 }) => {
  const light = useMemo(() => { const l = new THREE.DirectionalLight(color, intensity); l.castShadow = true; l.shadow.mapSize.set(map, map); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; l.shadow.radius = 3;
    const c = l.shadow.camera as THREE.OrthographicCamera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 0.5; c.far = 200; return l; }, [size, map]);
  light.intensity = intensity; light.color.set(color);
  return <><primitive object={light} position={p} /><primitive object={light.target} position={target} /></>;
};

const cv = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const memoM = new Map<string, any>();
const M = <T,>(k: string, f: () => T): T => { if (!memoM.has(k)) memoM.set(k, f()); return memoM.get(k); };
const sceneSign = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, emissive = 0) => M(`sg|${key}|${emissive}`, () => {
  const map = cv(w, h, draw);
  return new THREE.MeshStandardMaterial({ map, roughness: 0.85, transparent: true, alphaTest: 0.05, emissive: new THREE.Color(emissive ? "#ffffff" : "#000000"), emissiveMap: emissive ? map : null, emissiveIntensity: emissive, side: THREE.DoubleSide });
});
/** comic sign: black-outlined rounded board with big text lines */
const board = (key: string, lines: [string, number, string][], bg: string, w = 512, h = 256, emissive = 0.35) => sceneSign(`board|${key}|${bg}`, w, h, (c) => {
  c.fillStyle = "#000"; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 36); c.fill();
  c.fillStyle = bg; c.beginPath(); c.roundRect(16, 16, w - 32, h - 32, 28); c.fill();
  c.textAlign = "center"; c.textBaseline = "middle";
  const tot = lines.reduce((a, l) => a + l[1] * 1.05, 0); let y = h / 2 - tot / 2;
  for (const [txt, size, col] of lines) { c.font = `900 ${size}px Arial Black, Arial`; c.fillStyle = col; c.fillText(txt, w / 2, y + size * 0.55); y += size * 1.05; }
}, emissive);
/** invisible depth-of-field focus marker (the pipeline focuses on the nearest billboard + 1 m) */
const Focus: React.FC<{ p: V3 }> = ({ p }) => <group position={p} ref={(o) => { if (o) { o.userData.billboard = true; billboards.add(o); } }} />;

/** a character that can tumble (roll), fly and squash: wrapper group around the billboard character.
 *  children live in the FEET frame of the character (scaled with the squash), e.g. a helmet at y = 1.92*s */
const Actor: React.FC<{ kind?: CharacterKind; p: V3; roll?: number; s?: number; ex: Expression; armL?: number; armR?: number; hold?: Hold; t: number; tilt?: number; sq?: number; children?: React.ReactNode }> =
  ({ kind = "bruno", p, roll = 0, s = 1, ex, armL = 0.2, armR = 0.2, hold = "none", t, tilt = 0, sq = 1, children }) => (
  <group position={p} rotation={[0, 0, roll]}>
    <group position={[0, -1.25 * s, 0]} scale={[1 + (1 - sq) * 1.1, sq, 1]}>
      <Character kind={kind} position={[0, 0, 0]} scale={s} expression={ex} armL={armL} armR={armR} holdR={hold} bounce={t * 1.6} headTilt={tilt} />
      {children}
    </group>
  </group>
);

/** cartoon speed streak: long thin additive plane */
const Streak: React.FC<{ p: V3; len: number; w?: number; o?: number; r?: number; c?: string }> = ({ p, len, w = 0.05, o = 0.5, r = 0, c = "#ffffff" }) =>
  <mesh position={p} rotation={[0, 0, r]} material={haloMat(c, o)}><planeGeometry args={[len, w * 6]} /></mesh>;

/** rising smoke puffs from an emitter (deterministic in t) */
const Puffs: React.FC<{ p: V3; t: number; n?: number; life?: number; rise?: number; size?: number; color?: string; op?: number; spread?: number; drift?: number }> =
  ({ p, t, n = 7, life = 0.9, rise = 1.4, size = 0.4, color = "#8a8890", op = 0.6, spread = 0.12, drift = 0 }) => (
  <group position={p}>
    {Array.from({ length: n }).map((_, i) => {
      const u = (((t / life + i / n) % 1) + 1) % 1;
      const s = size * (0.35 + u * 1.7) * (u < 0.8 ? 1 : (1 - u) / 0.2);
      return <mesh key={i} position={[(rand(i * 3 + 1) - 0.5) * spread * 2 + Math.sin(i * 2.7 + t * 3) * spread * u + drift * u, u * rise, 0.02 * i]} scale={[s, s, 1]} material={smokeMat(color, op)}><planeGeometry args={[1, 1]} /></mesh>;
    })}
  </group>
);

/** glowing sun: core + layered halos */
const Sun: React.FC<{ p: V3; r: number; core?: string; halo?: string; haloK?: number; wash?: number }> = ({ p, r, core = "#fff2b0", halo = "#ffa030", haloK = 1, wash = 1 }) => (
  <group position={p}>
    <mesh material={glow(core, 7)}><sphereGeometry args={[r, 40, 24]} /></mesh>
    <mesh position={[0, 0, r * 0.2]} material={haloMat(halo, 0.85 * haloK)}><planeGeometry args={[r * 4.2, r * 4.2]} /></mesh>
    <mesh position={[0, 0, r * 0.3]} material={haloMat("#ffe08a", 0.5 * haloK)}><planeGeometry args={[r * 2.6, r * 2.6]} /></mesh>
    {wash > 0 && <mesh position={[0, 0, -r]} material={haloMat(halo, 0.4 * haloK * wash)}><planeGeometry args={[r * 8, r * 8]} /></mesh>}
  </group>
);

const skyMatFor = (id: string, color: string) => M(`sky|${id}`, () => new THREE.MeshBasicMaterial({ color, side: THREE.BackSide, fog: false }));
/** star field on a far shell + coloured nebula blobs; sky colour material can be animated */
const StarSky: React.FC<{ id: string; color: string; n?: number; r?: number; neb?: [string, string] }> = React.memo(({ id, color, n = 420, r = 140, neb }) => {
  const items = useMemo(() => Array.from({ length: n }).map((_, i) => {
    const u = rand(i * 3 + 1) * 2 - 1, a = rand(i * 5 + 2) * Math.PI * 2, q = Math.sqrt(1 - u * u), s = 0.18 + rand(i * 7) * 0.42;
    return { p: [Math.cos(a) * q * r, u * r, Math.sin(a) * q * r] as V3, s: [s, s, s] as V3 };
  }), [n, r]);
  return <>
    <mesh material={skyMatFor(id, color)}><sphereGeometry args={[r + 10, 24, 16]} /></mesh>
    <Boxes items={items} m={glow("#e8eeff", 2.4)} />
    {neb && <><mesh position={[-60, 30, -110]} material={haloMat(neb[0], 0.35)}><planeGeometry args={[120, 70]} /></mesh>
      <mesh position={[50, -20, -120]} material={haloMat(neb[1], 0.3)}><planeGeometry args={[110, 80]} /></mesh></>}
  </>;
});

// ================================================================= planet textures
const planetTex = (key: string, draw: (c: CanvasRenderingContext2D) => void) => M(`ptex|${key}`, () => cv(1024, 512, draw));
const bands = (c: CanvasRenderingContext2D, cols: string[], wav = 6, seed = 1) => {
  const n = cols.length, h = 512 / n;
  for (let i = 0; i < n; i++) {
    c.fillStyle = cols[i]; c.beginPath(); c.moveTo(0, i * h - 6);
    for (let x = 0; x <= 1024; x += 32) c.lineTo(x, i * h + Math.sin(x * 0.02 + i * 1.7 + seed) * wav);
    c.lineTo(1024, 512); c.lineTo(0, 512); c.closePath(); c.fill();
  }
};
const mercuryTex = () => planetTex("mercury", (c) => {
  c.fillStyle = "#a09890"; c.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 90; i++) { const x = rand(i * 3) * 1024, y = rand(i * 7) * 512, r = 6 + rand(i * 11) * 26;
    c.fillStyle = "#857d76"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = "#b8b0a6"; c.beginPath(); c.arc(x - r * 0.2, y - r * 0.2, r * 0.7, 0, 7); c.fill(); }
});
const venusTex = () => planetTex("venus", (c) => {
  bands(c, ["#f4d890", "#e8c070", "#f0d080", "#dca850", "#f4dc98", "#e4b460", "#f0cc78", "#e8bc68"], 14, 2);
  c.globalAlpha = 0.35; for (let i = 0; i < 40; i++) { c.strokeStyle = i % 2 ? "#fff0c0" : "#c8903a"; c.lineWidth = 6 + rand(i) * 10; c.beginPath(); const y = rand(i * 5) * 512; c.moveTo(0, y); c.bezierCurveTo(300, y + 40, 700, y - 40, 1024, y); c.stroke(); } c.globalAlpha = 1;
});
const marsTex = () => planetTex("mars", (c) => {
  c.fillStyle = "#cc5a30"; c.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? "#9a3a1e" : "#e07a48"; c.beginPath(); c.ellipse(rand(i * 3) * 1024, 100 + rand(i * 5) * 320, 40 + rand(i) * 90, 18 + rand(i * 2) * 40, rand(i * 9), 0, 7); c.fill(); }
  c.fillStyle = "#f8f4ee"; c.fillRect(0, 0, 1024, 34); c.fillRect(0, 486, 1024, 26);
});
const earthTex = () => planetTex("earth", (c) => {
  const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#2a5ab8"); g.addColorStop(0.5, "#2f78d8"); g.addColorStop(1, "#2a5ab8");
  c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
  const land = (pts: number[][], col: string) => { c.beginPath(); c.moveTo(pts[0][0] / 2, pts[0][1] / 2); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; c.quadraticCurveTo(a[0] / 2, a[1] / 2, (a[0] + b[0]) / 4, (a[1] + b[1]) / 4); } c.closePath(); c.fillStyle = col; c.fill(); };
  land([[330, 180], [520, 150], [640, 260], [560, 380], [470, 420], [430, 520], [360, 430], [260, 330], [240, 230]], "#5aa84a");
  land([[520, 540], [600, 520], [660, 620], [620, 760], [560, 880], [520, 760], [480, 620]], "#6ab84a");
  land([[960, 360], [1120, 340], [1200, 470], [1150, 640], [1080, 760], [1010, 640], [940, 480]], "#c8a85a");
  land([[1130, 160], [1500, 120], [1700, 220], [1640, 380], [1480, 420], [1300, 380], [1180, 300]], "#5aa84a");
  c.fillStyle = "rgba(255,255,255,0.8)"; for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(rand(i) * 1024, 60 + rand(i + 3) * 400, 40, 9, 0, 0, 7); c.fill(); }
  c.fillStyle = "#f4f8ff"; c.fillRect(0, 0, 1024, 28); c.fillRect(0, 482, 1024, 30);
});
const jupiterTex = () => planetTex("jupiter", (c) => {
  bands(c, ["#efe2c4", "#c89668", "#f2e4c8", "#b87446", "#ead2a6", "#d49a64", "#f6ead2", "#a8683e", "#ecd6ae", "#c88c58", "#f2e2c2", "#b8865a"], 9, 1);
  c.globalAlpha = 0.4; for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? "#fff6e0" : "#8a5030"; c.beginPath(); c.ellipse(rand(i * 3) * 1024, rand(i * 7) * 512, 20 + rand(i) * 50, 4 + rand(i * 2) * 5, 0, 0, 7); c.fill(); } c.globalAlpha = 1;
  // the Great Red Spot
  c.fillStyle = "#f0c8a0"; c.beginPath(); c.ellipse(620, 318, 92, 50, 0, 0, 7); c.fill();
  c.fillStyle = "#c8482a"; c.beginPath(); c.ellipse(620, 318, 76, 38, 0, 0, 7); c.fill();
  c.fillStyle = "#e0643a"; c.beginPath(); c.ellipse(612, 314, 46, 20, 0, 0, 7); c.fill();
});
const saturnTex = () => planetTex("saturn", (c) => bands(c, ["#f2e2b0", "#e0c88a", "#f4e6bc", "#d8bc7a", "#f0dca8", "#e4cc90", "#f6e8c0"], 5, 3));
const ringTex = () => M("ringTex", () => { const t = cv(512, 8, (c) => { for (let x = 0; x < 512; x++) { const v = 0.5 + 0.5 * Math.sin(x * 0.2) * Math.sin(x * 0.05); c.fillStyle = `rgba(${220 + v * 30},${196 + v * 30},${140 + v * 40},${x < 60 || x > 480 ? 0.2 : 0.55 + v * 0.4})`; c.fillRect(x, 0, 1, 8); } }); return t; });
const planetMat = (key: string, tex: () => THREE.Texture, em = 0.12) => M(`pmat|${key}`, () => new THREE.MeshStandardMaterial({ map: tex(), roughness: 0.9, emissive: new THREE.Color("#ffffff"), emissiveMap: tex(), emissiveIntensity: em }));
const Planet: React.FC<{ p: V3; r: number; m: THREE.Material; rot?: number; tilt?: number; ring?: boolean; atmo?: string }> = ({ p, r, m, rot = 0, tilt = 0.2, ring = false, atmo }) => (
  <group position={p} rotation={[tilt, 0, tilt * 0.6]}>
    <mesh rotation={[0, rot, 0]} material={m}><sphereGeometry args={[r, 56, 36]} /></mesh>
    {ring && <mesh rotation={[-Math.PI / 2 + 0.25, 0, 0]} material={M("ringMat", () => { const g = new THREE.MeshBasicMaterial({ map: ringTex(), transparent: true, side: THREE.DoubleSide, depthWrite: false }); return g; })}>
      <ringGeometry args={[r * 1.3, r * 2.2, 64, 1]} /></mesh>}
    {atmo && <mesh position={[0, 0, -r * 0.2]} material={haloMat(atmo, 0.45)}><planeGeometry args={[r * 3.2, r * 3.2]} /></mesh>}
  </group>
);

// ================================================================= MERCURY: glowing-hot plain, huge sun (cold open, callback, night)
const rockTex = (key: string, base: string, dark: string, light: string, crack: string) => M(`rock|${key}`, () => {
  const t = cv(512, 512, (c) => {
    c.fillStyle = base; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 140; i++) { c.fillStyle = i % 2 ? dark : light; c.globalAlpha = 0.25; c.beginPath(); c.ellipse(rand(i * 3) * 512, rand(i * 5) * 512, 8 + rand(i) * 40, 6 + rand(i * 2) * 26, rand(i * 7) * 3, 0, 7); c.fill(); }
    c.globalAlpha = 1; c.strokeStyle = crack; c.lineWidth = 5; c.lineJoin = "round";
    for (let k = 0; k < 9; k++) { c.beginPath(); let x = rand(k * 13) * 512, y = rand(k * 17) * 512; c.moveTo(x, y); for (let s = 0; s < 9; s++) { x += (rand(k * 31 + s) - 0.5) * 120; y += (rand(k * 37 + s) - 0.3) * 90; c.lineTo(x, y); } c.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
});
const crackTex = () => M("crackTex", () => {
  const t = cv(512, 512, (c) => {
    c.fillStyle = "#000"; c.fillRect(0, 0, 512, 512);
    for (let pass = 0; pass < 2; pass++) {
      c.strokeStyle = pass ? "#fff2c0" : "#ff7a20"; c.lineWidth = pass ? 4 : 13; c.lineJoin = "round";
      for (let k = 0; k < 9; k++) { c.beginPath(); let x = rand(k * 13) * 512, y = rand(k * 17) * 512; c.moveTo(x, y); for (let s = 0; s < 9; s++) { x += (rand(k * 31 + s) - 0.5) * 120; y += (rand(k * 37 + s) - 0.3) * 90; c.lineTo(x, y); } c.stroke(); }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
});
const mercGround = () => M("mercGround", () => {
  const map = rockTex("merc", "#8a4026", "#5a2414", "#b05a30", "#2a0a04").clone(), em = crackTex().clone();
  for (const x of [map, em]) { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(36, 36); x.needsUpdate = true; }
  return new THREE.MeshStandardMaterial({ map, emissiveMap: em, emissive: new THREE.Color("#ff5a10"), emissiveIntensity: 1.6, roughness: 1 });
});
const frostMat = () => M("frostMat", () => new THREE.MeshStandardMaterial({ color: "#dff2ff", transparent: true, opacity: 0, roughness: 0.6, depthWrite: false }));
const iceMat = () => M("iceMat", () => new THREE.MeshStandardMaterial({ color: "#a8e4ff", transparent: true, opacity: 0.42, roughness: 0.15, metalness: 0.1, emissive: new THREE.Color("#2a6a9a"), emissiveIntensity: 0.25, depthWrite: false, side: THREE.DoubleSide }));
const MercRocks = React.memo(() => {
  const rocks = useMemo(() => Array.from({ length: 46 }).map((_, i) => {
    const a = rand(i * 3) * Math.PI * 2, d = 3.5 + rand(i * 5) * 50; return { p: [Math.cos(a) * d, 0, Math.sin(a) * d - 4] as V3, s: 0.3 + rand(i * 7) * (d > 20 ? 3 : 1.0), r: rand(i * 11) * 3 };
  }).filter((o) => !(Math.abs(o.p[0]) < 2.6 && o.p[2] > -2 && o.p[2] < 12)), []);
  return <>
    {rocks.map((o, i) => <group key={i} position={o.p} rotation={[0, o.r, 0]}>
      <mesh position={[0, o.s * 0.35, 0]} scale={[1, 0.65, 1]} material={paint(i % 3 ? "#5a4a44" : "#6e5c50", { rough: 1 })} castShadow receiveShadow><dodecahedronGeometry args={[o.s, 0]} /></mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={haloMat("#ff6a1a", 0.5)}><planeGeometry args={[o.s * 3.2, o.s * 3.2]} /></mesh>
    </group>)}
    {/* crater rims and a ridge line on the horizon */}
    {[[-14, -26, 6], [16, -38, 9], [-30, -60, 12], [30, -18, 5]].map(([x, z, r], i) => <mesh key={i} position={[x, 0, z]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.5]} material={paint("#6a5850", { rough: 1 })}><torusGeometry args={[r, r * 0.18, 8, 28]} /></mesh>)}
    {Array.from({ length: 14 }).map((_, i) => <mesh key={i} position={[-120 + i * 18 + rand(i) * 8, 0, -95 - rand(i * 3) * 30]} scale={[1, 0.45 + rand(i * 5) * 0.5, 1]} material={paint("#4a3c38", { rough: 1 })}><coneGeometry args={[12 + rand(i * 7) * 10, 22, 6]} /></mesh>)}
  </>;
});
/** Bruno on the hot ground: hops from foot to foot, sneakers + cap smoke */
const hotBruno = (l: number) => {
  const hop = Math.abs(Math.sin(l * Math.PI * 3.6));
  const side = Math.sin(l * Math.PI * 3.6) > 0 ? 1 : -1;
  const look = smooth((l - 1.25) / 0.2);
  return {
    y: hop * 0.32 * (1 - look * 0.8), roll: side * 0.13 * (1 - look) + look * 0.05, armL: 1.0 + hop * 0.9 * (1 - look) + look * 0.4, armR: 1.3 + (1 - hop) * 0.9 * (1 - look) + look * 0.5,
    ex: exAt(l, [[-9, "surprised"], [0.35, "worried"], [0.8, "scared"], [1.3, "shocked"]]) as Expression, tilt: look * 0.22 + side * 0.06 * (1 - look),
  };
};
const Mercury: React.FC<{ t: number }> = ({ t }) => {
  const callback = t > 20;
  const l = !callback ? t : t < S0("mercury2") ? t - S0("mercury") : (t - S0("mercury2")) % 1.2;
  // day → night on "nachts" (33.27), ice on "minus" (33.75)
  const night = smooth((t - 32.95) / 0.75);
  const ice = smooth((t - 33.6) / 0.35);
  const frozen = t >= 33.6;
  const m3 = t - S0("mercury3");
  const g = mercGround(); g.emissiveIntensity = 2.8 * (1 - night) * (0.85 + Math.sin(t * 7) * 0.08);
  g.color.set(new THREE.Color("#ffffff").lerp(new THREE.Color("#9ab8e8"), night));
  const fm = frostMat(); fm.opacity = ice * 0.55;
  const sky = skyMatFor("merc", "#050308");
  sky.color.set(new THREE.Color("#050308").lerp(new THREE.Color("#0c1a4a"), night));
  // the sun: huge, sets fast at night, then (mercury3) creeps up again at the horizon, very slowly
  const sunY = t < 32.9 ? 44 : lerp(44, -30, easeInOut((t - 32.9) / 0.8));
  const sunP: V3 = t >= S0("mercury3") - 0.05 ? [24, -21.5 + m3 * 0.6, -112] : [-6, sunY, -112];
  const hb = hotBruno(l);
  const isHot = !frozen;
  const ex: Expression = frozen ? (t > S0("mercury3") ? exAt(m3, [[-9, "stunned"], [1.0, "worried"], [1.9, "stunned"]]) : "shocked") : callback && t >= S0("mercury2") ? exAt(t - S0("mercury2"), [[-9, "scared"], [1.0, "shocked"]]) : hb.ex;
  const by = frozen ? 0 : hb.y;
  // calendar (mercury3): day counter climbing to 176, pages flying off
  const calOn = t > S0("mercury3") - 0.3;
  const dayN = Math.max(1, Math.round(176 * smooth((m3 - 0.25) / 1.8)));
  const calPop = easeOut(clamp((m3 + 0.1) / 0.3));
  const hotPhase = !frozen && (t < 2.3 || callback);
  return (
    <SetRoot id="mercury">
      <hemisphereLight color={new THREE.Color("#ff9a50").lerp(new THREE.Color("#5a78d8"), night)} groundColor={new THREE.Color("#7a3a20").lerp(new THREE.Color("#1a2a5a"), night)} intensity={0.8} />
      <Key p={[-8, 18, 14]} color={night > 0.5 ? "#9ab8ff" : "#ffd8a0"} intensity={lerp(2.6, 1.2, night)} size={14} target={[0, 0, -2]} />
      {night < 0.5 && <pointLight position={[0, 0.4, 1.2]} color="#ff6a20" intensity={6 * (1 - night * 2)} distance={6} decay={1.5} />}
      {night > 0.3 && <pointLight position={[2, 3, 4]} color="#8ab8ff" intensity={5 * night} distance={12} decay={1.5} />}
      <StarSky id="merc" color="#050308" />
      <Sun p={sunP} r={21} core="#ffe890" halo="#ff7a10" haloK={0.55 - night * 0.2} wash={0} />
      {/* horizon glow of the sun after sunset (mercury3) */}
      {t >= S0("mercury3") - 0.05 && <mesh position={[24, 2, -100]} material={haloMat("#ff9a40", 0.6)}><planeGeometry args={[90, 18]} /></mesh>}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={g} receiveShadow><planeGeometry args={[420, 420]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={fm}><planeGeometry args={[420, 420]} /></mesh>
      <MercRocks />
      {/* the glowing patch under his feet + embers */}
      {isHot && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} material={haloMat("#ff7a20", 0.9)}><planeGeometry args={[4.2, 3.0]} /></mesh>}
      {isHot && Array.from({ length: 16 }).map((_, i) => { const u = ((t * 0.7 + rand(i)) % 1); return <mesh key={i} position={[(rand(i * 3) - 0.5) * 6, u * 4, (rand(i * 5) - 0.5) * 3]} material={glow(i % 2 ? "#ffb040" : "#ff6a20", 4)}><boxGeometry args={[0.05, 0.05, 0.05]} /></mesh>; })}
      {/* frost sparkles + falling snow at night */}
      {frozen && Array.from({ length: 30 }).map((_, i) => { const u = ((t * 0.25 + rand(i * 7)) % 1); return <mesh key={i} position={[(rand(i * 3) - 0.5) * 9, 5 - u * 5.5, (rand(i * 5) - 0.5) * 5]} material={glow("#e8f6ff", 2)}><boxGeometry args={[0.05, 0.05, 0.05]} /></mesh>; })}
      <Actor p={[0, 1.25 + by, 0]} roll={frozen ? 0.03 : hb.roll} ex={ex} t={frozen ? 33.6 : t} tilt={frozen ? 0.05 : hb.tilt} armL={frozen ? 1.5 : hb.armL} armR={frozen ? 1.7 : hb.armR}>
        {/* smoking sneakers and (from ~0.7 s) a smoking cap brim */}
        {hotPhase && <><Puffs p={[-0.42, 0.02, 0.1]} t={t} n={9} size={0.26} rise={0.55} color="#7a7880" op={0.85} spread={0.08} drift={-0.3} />
          <Puffs p={[0.42, 0.02, 0.1]} t={t + 0.4} n={9} size={0.26} rise={0.55} color="#7a7880" op={0.85} spread={0.08} drift={0.3} /></>}
        {hotPhase && (l > 0.5 || callback) && <Puffs p={[0.35, 2.55, 0.35]} t={t * 1.3} n={8} size={0.42} rise={1.3} color="#3a3a42" op={0.9} drift={0.5} />}
      </Actor>
      {/* the ice block grows up from the ground */}
      {ice > 0 && <group position={[0, 0, 0]} scale={[1, ice, 1]}>
        <mesh position={[0, 1.55, 0]} material={iceMat()}><boxGeometry args={[2.3, 3.1, 1.4]} /></mesh>
        {[[-1.15, 0.7], [1.15, 0.7], [-1.15, -0.7], [1.15, -0.7]].map(([x, z], i) => <Box key={i} p={[x, 1.55, z]} s={[0.07, 3.1, 0.07]} m={paint("#e8f8ff", { raw: true, rough: 0.3 })} shadow={false} />)}
        {[0.02, 3.08].map((y) => [[0, 0.7, 2.3, 0.07], [0, -0.7, 2.3, 0.07]].map(([x, z, w, d], i) => <Box key={y + "-" + i} p={[x, y, z]} s={[w, 0.07, d]} m={paint("#e8f8ff", { raw: true, rough: 0.3 })} shadow={false} />))}
        {[-1.15, 1.15].map((x) => [0.02, 3.08].map((y) => <Box key={x + "|" + y} p={[x, y, 0]} s={[0.07, 0.07, 1.4]} m={paint("#e8f8ff", { raw: true, rough: 0.3 })} shadow={false} />))}
        <mesh position={[-0.6, 2.3, 0.72]} rotation={[0, 0, 0.6]} material={haloMat("#ffffff", 0.55)}><planeGeometry args={[1.2, 0.18]} /></mesh>
        <mesh position={[0.5, 1.0, 0.72]} rotation={[0, 0, 0.6]} material={haloMat("#ffffff", 0.4)}><planeGeometry args={[0.8, 0.12]} /></mesh>
        {[-0.8, -0.3, 0.3, 0.8].map((x, i) => <mesh key={i} position={[x, 3.08 - 0.25 - rand(i) * 0.1, 0.72]} rotation={[Math.PI, 0, 0]} material={paint("#d8f0ff", { raw: true, rough: 0.2 })}><coneGeometry args={[0.07, 0.45 + rand(i * 3) * 0.3, 6]} /></mesh>)}
      </group>}
      {/* calendar on a post: TAG n climbing to 176, pages fly off */}
      {calOn && <group position={[1.75, 0, 0.9]} rotation={[0, -0.25, 0]} scale={0.001 + calPop * 0.85}>
        <Cyl p={[0, 0.9, -0.05]} r1={0.06} h={1.8} m={paint("#6a4a34")} />
        <mesh position={[0, 2.35, 0]} material={board("cal-head", [["TAG", 60, "#ffffff"]], "#d8302a", 256, 96, 0.4)}><planeGeometry args={[1.5, 0.56]} /></mesh>
        <mesh position={[0, 1.55, 0]} material={board(`cal|${dayN}`, [[String(dayN), 150, "#111"]], "#f6f2e8", 256, 200, 0.45)}><planeGeometry args={[1.5, 1.17]} /></mesh>
        {m3 > 0.2 && m3 < 2.2 && Array.from({ length: 7 }).map((_, i) => { const u = (((m3 - 0.2) * 3.2 + i / 7) % 1); return <mesh key={i} position={[u * 2.6, 1.6 + u * 1.8 + Math.sin(u * 6 + i) * 0.2, 0.1 + u]} rotation={[u * 3, u * 4 + i, u * 6]} material={paint("#f6f2e8", { raw: true })}><planeGeometry args={[0.9, 0.7]} /></mesh>; })}
      </group>}
      {t > S0("mercury3") + 1.05 && <group position={[0.05, 3.85, 0.9]} scale={0.001 + easeOut(clamp((m3 - 1.05) / 0.25))}>
        <mesh material={board("176", [["176", 120, "#111"], ["ERDTAGE", 46, "#111"]], "#ffd21e", 512, 256, 0.35)}><planeGeometry args={[2.3, 1.15]} /></mesh>
      </group>}
      <Focus p={[0, 0, 0]} />
    </SetRoot>
  );
};

// ================================================================= SPACE (title): planet lineup, Bruno on a cartoon rocket
const rocketX = (t: number) => lerp(-8, 82, (t - S0("title")) / (S1("title") - S0("title")));
const Rocket: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <mesh rotation={[0, 0, -Math.PI / 2]} material={paint("#f2f0ea")} castShadow><capsuleGeometry args={[0.55, 2.0, 8, 20]} /></mesh>
    <mesh position={[1.75, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={paint("#2f6ad0")}><coneGeometry args={[0.5, 0.8, 20]} /></mesh>
    <mesh position={[0.7, 0.05, 0.5]} material={paint("#6ac8f0", { rough: 0.2 })}><circleGeometry args={[0.22, 20]} /></mesh>
    <mesh position={[0.7, 0.05, 0.49]} material={paint("#2a2a34")}><ringGeometry args={[0.2, 0.28, 20]} /></mesh>
    {[1, -1].map((s) => <mesh key={s} position={[-1.15, s * 0.55, 0]} rotation={[0, 0, s * 0.5]} material={paint("#2f6ad0")}><boxGeometry args={[0.8, 0.5, 0.08]} /></mesh>)}
    <mesh position={[-1.15, 0, 0.55]} rotation={[0.0, 0, 0]} material={paint("#2f6ad0")}><boxGeometry args={[0.8, 0.08, 0.5]} /></mesh>
    <mesh position={[-1.55, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={paint("#5a5a66", { metal: 0.5 })}><cylinderGeometry args={[0.35, 0.45, 0.3, 16]} /></mesh>
    {/* flame */}
    <group position={[-2.1 - Math.sin(t * 40) * 0.08, 0, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={glow("#ff7a1a", 4)}><coneGeometry args={[0.38, 1.4 + Math.sin(t * 37) * 0.2, 12]} /></mesh>
      <mesh position={[0.2, 0, 0.05]} rotation={[0, 0, Math.PI / 2]} material={glow("#ffe060", 5)}><coneGeometry args={[0.22, 0.8, 12]} /></mesh>
      <mesh position={[-0.3, 0, 0]} material={haloMat("#ff9a3a", 0.8)}><planeGeometry args={[3.2, 2.2]} /></mesh>
    </group>
  </group>
);
const Space: React.FC<{ t: number }> = ({ t }) => {
  if (!inShot("title", t, 0.4)) return <SetRoot id="space"><group /></SetRoot>;
  const l = t - S0("title");
  const rx = rocketX(t), ry = 0.0 + Math.sin(t * 3.1) * 0.25;
  return (
    <SetRoot id="space">
      <hemisphereLight args={["#a0b0ff", "#3a2a5a", 0.8]} />
      <Key p={[-40, 30, 40]} color="#fff2dc" intensity={2.6} size={30} target={[40, 0, -10]} />
      <group position={[rx * 0.55, 0, 0]}><StarSky id="space" color="#0b0f2a" neb={["#7a5ad8", "#3a7ad8"]} /></group>
      {/* the lineup (z = -28): Mercury, Venus, Earth, Mars, Jupiter, Saturn */}
      <Planet p={[-2, -4.5, -24]} r={2.4} m={planetMat("mercury", mercuryTex)} rot={t * 0.3} />
      <Planet p={[11, -6.0, -26]} r={3.6} m={planetMat("venus", venusTex)} rot={t * 0.1} atmo="#ffd070" />
      <Planet p={[25, -5.0, -26]} r={3.8} m={planetMat("earth", earthTex)} rot={t * 0.4} atmo="#6ab0ff" />
      <Planet p={[37, -5.5, -24]} r={3.0} m={planetMat("mars", marsTex)} rot={t * 0.4} atmo="#ff8a5a" />
      <Planet p={[57, -8, -40]} r={11} m={planetMat("jupiter", jupiterTex)} rot={t * 0.6} tilt={0.1} />
      <Planet p={[80, -5, -32]} r={6} m={planetMat("saturn", saturnTex)} rot={t * 0.4} ring tilt={0.3} />
      <Sun p={[-60, 20, -90]} r={7} />
      {/* Bruno on his rocket */}
      <group position={[rx, ry, 0]} rotation={[0, 0, 0.08 + Math.sin(t * 2.3) * 0.06]}>
        <Rocket t={t} />
        <Actor p={[0.15, -0.15 + 1.25 * 0.85, -0.05]} s={0.85} ex={exAt(l, [[-9, "grin"], [1.6, "smile"], [2.4, "grin"]])} t={t} armR={2.4 + Math.sin(t * 9) * 0.35} armL={0.9} tilt={-0.05} />
      </group>
      {Array.from({ length: 16 }).map((_, i) => { const x = rx + 14 - (((t * 30 + rand(i * 7) * 40) % 40)); return <Streak key={i} p={[x, -4 + rand(i * 3) * 9, -3 + rand(i * 9) * 2]} len={2 + rand(i) * 3} o={0.3} />; })}
      <Focus p={[rx, -1.2, 0]} />
    </SetRoot>
  );
};

// ================================================================= MARS: red desert, deck chair, bubble helmet
const marsSand = () => M("marsSand", () => {
  const t = cv(512, 512, (c) => {
    c.fillStyle = "#c8643a"; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 160; i++) { c.fillStyle = i % 3 ? "#a84a28" : "#e08a58"; c.globalAlpha = 0.3; c.beginPath(); c.ellipse(rand(i * 3) * 512, rand(i * 5) * 512, 6 + rand(i) * 30, 3 + rand(i * 2) * 10, 0, 0, 7); c.fill(); }
    c.globalAlpha = 0.25; c.strokeStyle = "#8a3a20"; c.lineWidth = 3; for (let k = 0; k < 18; k++) { c.beginPath(); const y = k * 29; c.moveTo(0, y); for (let x = 0; x <= 512; x += 16) c.lineTo(x, y + Math.sin(x * 0.03 + k) * 6); c.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30);
  return new THREE.MeshStandardMaterial({ map: t, roughness: 1 });
});
const stripes = () => M("stripes", () => cv(128, 128, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#f4f1ea" : "#1f9aa8"; c.fillRect(i * 16, 0, 16, 128); } }));
const DeckChair: React.FC = () => {
  const fab = M("chairFab", () => new THREE.MeshStandardMaterial({ map: stripes(), roughness: 0.9, side: THREE.DoubleSide }));
  const wood = paint("#c89050");
  return <group>
    {/* seat (along x), inclined back towards -x */}
    <mesh position={[0.35, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0.1]} material={fab} castShadow><planeGeometry args={[1.3, 0.75]} /></mesh>
    <mesh position={[-0.55, 1.0, 0]} rotation={[-Math.PI / 2, -0.95, 0]} material={fab} castShadow><planeGeometry args={[1.45, 0.75]} /></mesh>
    {[0.4, -0.4].map((z) => <group key={z}>
      <Box p={[0.25, 0.32, z]} s={[1.6, 0.07, 0.06]} m={wood} r={[0, 0, -0.42]} />
      <Box p={[-0.35, 0.55, z]} s={[0.07, 1.1, 0.06]} m={wood} r={[0, 0, 0.35]} />
      <Box p={[-0.6, 1.0, z]} s={[1.6, 0.07, 0.06]} m={wood} r={[0, 0, -0.95]} />
    </group>)}
  </group>;
};
/** glass bubble helmet around Bruno's head (in the Actor's feet frame) */
const Helmet: React.FC<{ s?: number }> = ({ s = 1 }) => <group position={[0, 1.95 * s, 0]}>
  <mesh material={M("helmGlass", () => new THREE.MeshStandardMaterial({ color: "#c8ecff", transparent: true, opacity: 0.26, roughness: 0.05, metalness: 0.2, depthWrite: false, emissive: new THREE.Color("#4aa0d0"), emissiveIntensity: 0.15 }))}><sphereGeometry args={[0.66 * s, 32, 20]} /></mesh>
  <mesh position={[-0.25 * s, 0.28 * s, 0.6 * s]} rotation={[0, 0, 0.7]} material={haloMat("#ffffff", 0.7)}><planeGeometry args={[0.42 * s, 0.14 * s]} /></mesh>
  <mesh position={[0, -0.55 * s, 0]} rotation={[Math.PI / 2, 0, 0]} material={paint("#b8bcc6", { metal: 0.5 })}><torusGeometry args={[0.42 * s, 0.07 * s, 8, 24]} /></mesh>
</group>;
const starShape = () => M("starShape", () => cv(128, 128, (c) => { c.fillStyle = "#000"; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 26 : 60, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill();
  c.fillStyle = "#ffd21e"; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 18 : 50, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }));
const DizzyStars: React.FC<{ t: number; p: V3; r?: number }> = ({ t, p, r = 0.55 }) => <group position={p}>
  {[0, 1, 2, 3].map((i) => { const a = t * 6 + i * Math.PI / 2; return <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r * 0.28, Math.sin(a) * 0.3]} rotation={[0, 0, t * 4]} material={M("starMat", () => new THREE.MeshBasicMaterial({ map: starShape(), transparent: true, alphaTest: 0.3 }))}><planeGeometry args={[0.3, 0.3]} /></mesh>; })}
</group>;
const MarsStatic = React.memo(() => <>
  <GradientSky top="#b86a5a" mid="#e8a888" horizon="#f2c8a4" />
  <mesh rotation={[-Math.PI / 2, 0, 0]} material={marsSand()} receiveShadow><planeGeometry args={[300, 300]} /></mesh>
  {/* dunes, rocks, mesas */}
  {Array.from({ length: 10 }).map((_, i) => <mesh key={i} position={[-40 + i * 9 + rand(i) * 4, -1.2, -14 - rand(i * 3) * 20]} scale={[6 + rand(i * 5) * 5, 2.2 + rand(i) * 1.5, 4]} material={paint("#d0724a", { rough: 1 })}><sphereGeometry args={[1, 16, 10]} /></mesh>)}
  {Array.from({ length: 22 }).map((_, i) => { const a = rand(i * 3) * Math.PI * 2, d = 3 + rand(i * 5) * 22, x = Math.cos(a) * d, z = Math.sin(a) * d - 3; if (Math.abs(x) < 2.8 && z > -1.5) return null; const s = 0.25 + rand(i * 7) * 0.7;
    return <mesh key={i} position={[x, s * 0.3, z]} scale={[1, 0.7, 1]} rotation={[0, rand(i) * 3, 0]} material={paint(i % 2 ? "#7a3220" : "#8a4028", { rough: 1 })} castShadow receiveShadow><dodecahedronGeometry args={[s, 0]} /></mesh>; })}
  {[[-46, -70, 14, 12], [-18, -88, 20, 16], [24, -80, 16, 10], [56, -64, 12, 14]].map(([x, z, r, h], i) => <group key={i} position={[x, 0, z]}>
    <mesh position={[0, h / 2, 0]} material={paint("#a84a30", { rough: 1 })}><cylinderGeometry args={[r * 0.75, r, h, 9]} /></mesh>
    <mesh position={[0, h + 0.3, 0]} material={paint("#8a3a24", { rough: 1 })}><cylinderGeometry args={[r * 0.78, r * 0.75, 0.8, 9]} /></mesh>
  </group>)}
  {/* side table with a drink (and a straw that cannot pass the helmet) */}
  <Cyl p={[1.15, 0.3, 0.35]} r1={0.05} h={0.6} m={paint("#f4f1ea")} />
  <Cyl p={[1.15, 0.62, 0.35]} r1={0.34} h={0.05} m={paint("#f4f1ea")} />
  <Cyl p={[1.15, 0.8, 0.35]} r1={0.09} r2={0.07} h={0.3} m={paint("#ff8a3a", { rough: 0.3 })} />
  <Box p={[1.2, 1.0, 0.35]} s={[0.025, 0.3, 0.025]} m={paint("#e0302a")} r={[0, 0, -0.3]} />
</>);
const Mars: React.FC<{ t: number }> = ({ t }) => {
  if (!(inShot("mars", t, 0.4) || inShot("mars2", t, 0.4))) return <SetRoot id="mars"><group /></SetRoot>;
  const m1 = t - S0("mars"), m2 = t - S0("mars2");
  const two = t >= S0("mars2");
  // sun crosses the sky during "Ein Tag dauert hier ..."
  const su = clamp((t - 5.4) / 4.6);
  const sunP: V3 = [lerp(-26, 26, su), 22 + Math.sin(su * Math.PI) * 14, -90];
  // the clock counts up to 24:39
  const v = (24 * 60 + 39) * smooth((t - 6.6) / 2.3);
  const clock = `${String(Math.floor(v / 60)).padStart(2, "0")}:${String(Math.floor(v % 60)).padStart(2, "0")}`;
  // mars2: helmet pops at "ohne Raumanzug" (10.5), countdown 15 → 0 from "15" (11.98), keels over on "bewusstlos" (12.85)
  const popT = 10.45, pop = t - popT;
  const helmetOn = t < popT;
  const count = Math.max(0, 15 - Math.floor(clamp((t - 11.95) / 0.95) * 15));
  const fall = easeOut(clamp((t - 12.85) / 0.45));
  const fallBounce = t > 13.3 ? Math.sin((t - 13.3) * 18) * 0.05 * Math.exp(-(t - 13.3) * 6) : 0;
  const ex: Expression = two ? exAt(m2, [[-9, "smile"], [popT - S0("mars2"), "shocked"], [1.0, "scared"], [1.8, "stunned"]]) : exAt(m1, [[-9, "smile"], [1.2, "smug"], [2.0, "surprised"], [3.0, "grin"], [4.0, "smile"]]);
  return (
    <SetRoot id="mars">
      <hemisphereLight args={["#ffd8c0", "#8a4a30", 1.05]} />
      <Key p={[sunP[0] * 0.3, 16, 10]} color="#fff0e0" intensity={2.3} size={10} target={[0, 0, 0]} />
      <MarsStatic />
      {/* small, pale Martian sun with a bluish halo */}
      <group position={sunP}>
        <mesh material={glow("#fff6e0", 6)}><circleGeometry args={[2.2, 32]} /></mesh>
        <mesh position={[0, 0, -0.5]} material={haloMat("#a8c8ff", 0.55)}><planeGeometry args={[14, 14]} /></mesh>
      </group>
      {/* dust drifting */}
      {Array.from({ length: 10 }).map((_, i) => <mesh key={i} position={[((rand(i) * 40 + t * 1.5) % 40) - 20, 0.6 + rand(i * 3) * 1.5, -6 - rand(i * 5) * 10]} material={smokeMat("#f0b890", 0.25)}><planeGeometry args={[6, 2]} /></mesh>)}
      {/* chair + Bruno: the whole group tips over backwards in mars2 */}
      <group position={[-0.95, 0, 0]} rotation={[0, 0, fall * 1.25 + fallBounce]}>
        <group position={[0.95, 0, 0]}>
          <DeckChair />
          <Actor p={[0.1, 1.12, 0.05]} roll={0.85} ex={ex} t={t} tilt={two && m2 > 1.6 ? Math.sin(t * 5) * 0.15 : 0.05} armL={two ? (pop > 0 && pop < 1.5 ? 2.6 : 0.6) : 0.4} armR={two ? (pop > 0 && pop < 1.5 ? 2.8 : 0.8) : 2.6}>
            {helmetOn && <Helmet />}
            {two && t > 11.6 && <DizzyStars t={t} p={[0, 2.55, 0.1]} />}
          </Actor>
        </group>
      </group>
      {/* the helmet pops off and spins away */}
      {!helmetOn && pop < 2.5 && <group position={[-0.6 + pop * 1.6, 2.3 + pop * 6 - pop * pop * 2.2, 0.3]} rotation={[pop * 3, 0, pop * 9]}><Helmet /></group>}
      {!helmetOn && pop < 0.35 && <mesh position={[-0.6, 2.3, 0.5]} scale={0.5 + pop * 8} material={haloMat("#ffffff", 0.8 * (1 - pop / 0.35))}><planeGeometry args={[1, 1]} /></mesh>}
      {/* digital day clock on a post */}
      {!two && <group position={[1.45, 0, -0.8]} rotation={[0, -0.2, 0]} scale={0.001 + 0.8 * easeOut(clamp((m1 - 0.9) / 0.3))}>
        <Cyl p={[0, 1.6, -0.05]} r1={0.06} h={3.2} m={paint("#5a5a66")} />
        <mesh position={[0, 3.6, 0]} material={board(`clk|${clock}`, [[clock, 120, "#ffd21e"], ["STUNDEN", 40, "#f4f1ea"]], "#1a1a26", 512, 256, 0.9)}><planeGeometry args={[2.1, 1.05]} /></mesh>
      </group>}
      {/* the 15 s countdown */}
      {two && t > 11.8 && <group position={[0.35, 4.1, 0.4]} rotation={[0, -0.1, 0]} scale={0.001 + easeOut(clamp((t - 11.8) / 0.2))}>
        <mesh material={board(`cnt|${count}`, [[`${count} s`, 130, count <= 3 ? "#e0302a" : "#111"]], "#ffd21e", 512, 256, 0.35)}><planeGeometry args={[1.5, 0.75]} /></mesh>
      </group>}
      <Focus p={[0, 0, 0]} />
    </SetRoot>
  );
};

// ================================================================= VENUS: murky yellow hell, volcanoes, the pressure squashes him
const Volcano: React.FC<{ p: V3; r: number; h: number; t: number; k: number }> = ({ p, r, h, t, k }) => <group position={p}>
  <mesh position={[0, h / 2, 0]} material={paint("#5a3a2a", { rough: 1 })}><coneGeometry args={[r, h, 9, 1, true]} /></mesh>
  <mesh position={[0, h - 0.6, 0]} material={glow("#ff6a1a", 4)}><cylinderGeometry args={[r * 0.17, r * 0.2, 1.2, 9]} /></mesh>
  {[0, 1, 2].map((i) => <mesh key={i} position={[Math.cos(i * 2.1 + k) * r * 0.35, h * 0.62, Math.sin(i * 2.1 + k) * r * 0.35 + r * 0.25]} rotation={[0.3, i * 2.1 + k, 0.12]} material={glow("#ff7a20", 3)}><boxGeometry args={[0.4, h * 0.7, 0.2]} /></mesh>)}
  <mesh position={[0, h + 1, 0]} material={haloMat("#ff8a30", 0.7)}><planeGeometry args={[r * 1.6, r * 1.2]} /></mesh>
  <Puffs p={[0, h, 0]} t={t + k} n={8} life={3} rise={h * 1.1} size={r * 0.4} color="#6a4a3a" op={0.55} drift={r * 0.3} />
</group>;
const venusGround = () => M("venusGround", () => {
  const map = rockTex("venus", "#8a5a30", "#5a3a20", "#a8743c", "#3a2010").clone(); map.repeat.set(30, 30); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.needsUpdate = true;
  const em = crackTex().clone(); em.repeat.set(30, 30); em.wrapS = em.wrapT = THREE.RepeatWrapping; em.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map, emissiveMap: em, emissive: new THREE.Color("#ff6a10"), emissiveIntensity: 0.6, roughness: 1 });
});
const thermo = () => sceneSign("thermo", 256, 640, (c) => {
  c.fillStyle = "#000"; c.beginPath(); c.roundRect(78, 20, 100, 500, 50); c.fill(); c.beginPath(); c.arc(128, 540, 90, 0, 7); c.fill();
  c.fillStyle = "#f4f1ea"; c.beginPath(); c.roundRect(92, 34, 72, 480, 36); c.fill();
  c.fillStyle = "#e0302a"; c.beginPath(); c.arc(128, 540, 74, 0, 7); c.fill(); c.fillRect(106, 60, 44, 480);
  c.fillStyle = "#000"; for (let i = 0; i < 9; i++) c.fillRect(150, 80 + i * 48, 26, 6);
}, 0.3);
const arrowTex = () => M("arrowTex", () => cv(128, 256, (c) => {
  const path = () => { c.beginPath(); c.moveTo(40, 6); c.lineTo(88, 6); c.lineTo(88, 150); c.lineTo(122, 150); c.lineTo(64, 250); c.lineTo(6, 150); c.lineTo(40, 150); c.closePath(); };
  path(); c.fillStyle = "#d8302a"; c.fill(); c.lineWidth = 10; c.strokeStyle = "#000"; c.lineJoin = "round"; c.stroke();
}));
const fishTex = () => M("fishTex", () => cv(256, 160, (c) => {
  c.lineWidth = 8; c.strokeStyle = "#000"; c.lineJoin = "round";
  c.fillStyle = "#7a9ab8"; c.beginPath(); c.moveTo(200, 80); c.lineTo(250, 30); c.lineTo(250, 130); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(115, 80, 95, 55, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = "#fff"; c.beginPath(); c.arc(60, 66, 18, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#000"; c.beginPath(); c.arc(56, 66, 8, 0, 7); c.fill();
  c.beginPath(); c.arc(32, 98, 10, 0, Math.PI); c.stroke();
}));
const Venus: React.FC<{ t: number }> = ({ t }) => {
  if (!inShot("venus", t, 0.4)) return <SetRoot id="venus"><group /></SetRoot>;
  const v = t - S0("venus");
  // pressure on "Druck" (16.19): arrows slam down, Bruno is squashed flat
  const press = 16.15;
  const sq = t < press ? 1 : t < press + 0.18 ? lerp(1, 0.32, easeOut((t - press) / 0.18)) : 0.32 + Math.sin((t - press - 0.18) * 22) * 0.06 * Math.exp(-(t - press - 0.18) * 5);
  const arrowY = t < press - 0.35 ? 9 : lerp(9, 3.0, easeInOut((t - press + 0.35) / 0.5));
  const ex: Expression = exAt(t, [[-9, "surprised"], [14.3, "worried"], [15.3, "scared"], [press, "shocked"], [press + 0.6, "stunned"]]);
  const fishX = lerp(3.5, -3.5, clamp((t - 16.75) / 1.8));
  const signPop = easeOut(clamp((t - 14.25) / 0.3));
  return (
    <SetRoot id="venus">
      <hemisphereLight args={["#ffd890", "#7a4a20", 1.1]} />
      <Key p={[6, 14, 10]} color="#ffd890" intensity={2.0} size={10} target={[0, 0, 0]} />
      <pointLight position={[0, 1.5, 2.5]} color="#ff8a30" intensity={5} distance={8} decay={1.5} />
      <GradientSky top="#a8742a" mid="#d8a044" horizon="#eab860" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={venusGround()} receiveShadow><planeGeometry args={[300, 300]} /></mesh>
      {/* low, heavy cloud ceiling */}
      <Clouds p={[-10, 16, -20]} n={9} seed={4} s={2.2} c="#c89040" />
      <Clouds p={[14, 18, -30]} n={8} seed={9} s={2.4} c="#b8802e" />
      <Volcano p={[-14, 0, -30]} r={9} h={12} t={t} k={0} />
      <Volcano p={[16, 0, -40]} r={12} h={16} t={t} k={1.7} />
      <Volcano p={[2, 0, -60]} r={16} h={20} t={t} k={3.1} />
      {Array.from({ length: 16 }).map((_, i) => { const a = rand(i * 3) * Math.PI * 2, d = 4 + rand(i * 5) * 18, x = Math.cos(a) * d, z = Math.sin(a) * d - 4; if (Math.abs(x) < 2.6 && z > -2) return null; const s = 0.3 + rand(i * 7) * 0.8;
        return <mesh key={i} position={[x, s * 0.3, z]} scale={[1, 0.6, 1]} material={paint("#4a3020", { rough: 1 })} castShadow><dodecahedronGeometry args={[s, 0]} /></mesh>; })}
      {/* heat haze puffs */}
      {Array.from({ length: 8 }).map((_, i) => <mesh key={i} position={[((rand(i) * 30 + t * 0.8) % 30) - 15, 1 + rand(i * 3) * 3, -4 - rand(i * 5) * 8]} material={smokeMat("#ffd080", 0.28)}><planeGeometry args={[7, 3]} /></mesh>)}
      <Actor p={[0, 1.25, 0]} ex={ex} t={t} sq={sq} armL={t < press ? 0.6 + Math.sin(t * 6) * 0.2 : 1.4} armR={t < press ? 2.5 + Math.sin(t * 7) * 0.2 : 1.5} tilt={t < press ? Math.sin(t * 3) * 0.06 : 0}>
        {/* sweat drops fly off */}
        {t < press + 0.1 && Array.from({ length: 6 }).map((_, i) => { const u = ((v * 1.4 + i / 6) % 1); const side = i % 2 ? 1 : -1; return <mesh key={i} position={[side * (0.35 + u * 1.0), 2.3 + u * 0.8 - u * u * 2.2, 0.3]} scale={[1, 1.4, 1]} material={paint("#7ad0ff", { raw: true, rough: 0.2 })}><sphereGeometry args={[0.07, 10, 8]} /></mesh>; })}
      </Actor>
      {/* pressure arrows */}
      {t > press - 0.4 && t < press + 0.55 && [-0.6, 0, 0.6].map((x, i) => <mesh key={i} position={[x, arrowY + (i === 1 ? 0.3 : 0), 0.3]} material={M("arrowMat", () => new THREE.MeshBasicMaterial({ map: arrowTex(), transparent: true, alphaTest: 0.3 }))}><planeGeometry args={[0.6, 1.2]} /></mesh>)}
      {t > press && t < press + 0.3 && <mesh position={[0, 0.3, 0.4]} scale={1 + (t - press) * 6} material={haloMat("#fff0c0", 0.35)}><planeGeometry args={[1, 0.3]} /></mesh>}
      {/* 460 °C thermometer sign */}
      <group position={[-0.95, 0.9, -0.6]} rotation={[0, 0.2, 0]} scale={0.001 + signPop * 0.8}>
        <Cyl p={[0, 0.8, -0.05]} r1={0.06} h={1.6} m={paint("#5a5a66")} />
        <mesh position={[0.65, 2.6, 0]} material={thermo()}><planeGeometry args={[0.6, 1.5]} /></mesh>
        <mesh position={[-0.3, 2.6, 0]} material={board("460", [["460", 120, "#e0302a"], ["°C", 64, "#111"]], "#ffd21e", 384, 320, 0.35)}><planeGeometry args={[1.35, 1.12]} /></mesh>
      </group>
      {/* "900 m deep": a puzzled fish swims past */}
      {t > 16.7 && <mesh position={[fishX, 3.2 + Math.sin(t * 4) * 0.15, 0.8]} rotation={[0, 0, Math.sin(t * 6) * 0.1]} material={M("fishMat", () => new THREE.MeshStandardMaterial({ map: fishTex(), transparent: true, alphaTest: 0.3, roughness: 1, side: THREE.DoubleSide }))}><planeGeometry args={[1.0, 0.62]} /></mesh>}
      {t > 16.85 && <group position={[0.45, 4.35, 0.3]} rotation={[0, -0.1, 0]} scale={0.001 + easeOut(clamp((t - 16.85) / 0.25))}>
        <mesh material={board("900m", [["900 m", 96, "#f4f1ea"], ["TIEF", 52, "#9ad8ff"]], "#1a3a6a", 512, 256, 0.5)}><planeGeometry args={[1.3, 0.65]} /></mesh>
      </group>}
      <Focus p={[0, 0, 0]} />
    </SetRoot>
  );
};

// ================================================================= ORBIT (venus2): Venus crawls round the sun, Bruno waits on top, bored
const ORB_R = 22, ORB_A = Math.PI / 2 - 0.12;
const venusPos = (t: number): V3 => { const a = ORB_A + (t - S0("venus2")) * 0.02; return [Math.cos(a) * ORB_R, 0, Math.sin(a) * ORB_R]; };
const webTex = () => M("webTex", () => cv(256, 256, (c) => {
  c.strokeStyle = "rgba(255,255,255,0.9)"; c.lineWidth = 3;
  for (let i = 0; i < 9; i++) { const a = i * Math.PI / 16; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 256, Math.sin(a) * 256); c.stroke(); }
  for (let r = 40; r < 256; r += 40) { c.beginPath(); for (let i = 0; i < 9; i++) { const a = i * Math.PI / 16; const rr = r + Math.sin(i) * 6; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.stroke(); }
}));
const Orbit: React.FC<{ t: number }> = ({ t }) => {
  if (!inShot("venus2", t, 0.4)) return <SetRoot id="orbit"><group /></SetRoot>;
  const o = t - S0("venus2");
  const vp = venusPos(t);
  const rot = -(t - S0("venus2")) * 0.012; // a turn takes longer than its year (and backwards)
  const web = clamp((o - 0.6) / 2.0);
  const bannerPop = easeOut(clamp((t - 20.6) / 0.3));
  return (
    <SetRoot id="orbit">
      <hemisphereLight args={["#ffe0b0", "#3a2a5a", 0.85]} />
      <pointLight position={[0, 0, 0]} color="#fff0d0" intensity={1800} distance={0} decay={2} />
      <Key p={[-6, 6, 8]} color="#ffe8c0" intensity={1.4} size={8} target={vp} />
      <StarSky id="orbit" color="#0b0f2a" neb={["#a05ad8", "#3a7ad8"]} />
      <Sun p={[0, 0, 0]} r={5} haloK={0.35} />
      {/* the orbit path */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={M("orbitMat", () => new THREE.MeshBasicMaterial({ color: "#ffe6a0", transparent: true, opacity: 0.55 }))}><torusGeometry args={[ORB_R, 0.07, 6, 160]} /></mesh>
      {/* direction arrows on the path */}
      {[0.4, 1.4, 2.4, 3.4, 4.4, 5.4].map((a, i) => <mesh key={i} position={[Math.cos(a) * ORB_R, 0, Math.sin(a) * ORB_R]} rotation={[Math.PI / 2, 0, a]} material={glow("#ffe6a0", 2)}><coneGeometry args={[0.35, 0.9, 3]} /></mesh>)}
      <group position={vp}>
        <group rotation={[0, rot, 0]}><Planet p={[0, 0, 0]} r={3} m={planetMat("venus", venusTex, 0.05)} tilt={0} atmo="#ffd070" /></group>
        {/* Bruno, bored on top, with a calendar flag that never changes */}
        <Actor p={[0, 3 + 1.25 * 0.9 - 0.05, 0.3]} s={0.9} ex={exAt(o, [[-9, "neutral"], [1.4, "worried"], [2.3, "neutral"]])} t={t * 0.3} armR={1.2} armL={0.3} hold="paper" tilt={0.15} />
        <Cyl p={[-1.0, 3.9, 0]} r1={0.04} h={2.0} m={paint("#6a4a34")} />
        <mesh position={[-1.0, 4.6, 0.05]} material={board("tag1", [["TAG", 40, "#fff"], ["1", 90, "#fff"]], "#d8302a", 256, 256, 0.4)}><planeGeometry args={[0.9, 0.9]} /></mesh>
        {/* cobweb grows between Bruno and the pole */}
        {web > 0 && <mesh position={[-0.55, 4.05, 0.32]} scale={[web, web, 1]} material={M("webMat", () => new THREE.MeshBasicMaterial({ map: webTex(), transparent: true, depthWrite: false }))}><planeGeometry args={[1.0, 1.0]} /></mesh>}
      </group>
      {t > 20.6 && <group position={[vp[0] + 3.0, 7.6, vp[2] + 3]} scale={0.001 + bannerPop * 1.9}>
        <mesh material={board("tagjahr", [["1 TAG > 1 JAHR", 64, "#111"]], "#ffd21e", 640, 160, 0.4)}><planeGeometry args={[3.6, 0.9]} /></mesh>
      </group>}
      <Focus p={[vp[0], 3, vp[2] + 0.3]} />
    </SetRoot>
  );
};

// ================================================================= JUPSPACE (jupiter): the giant spins fast, days fly by
const JupSpace: React.FC<{ t: number }> = ({ t }) => {
  if (!inShot("jupiter", t, 0.4)) return <SetRoot id="jupspace"><group /></SetRoot>;
  const j = t - S0("jupiter");
  const w = 2.4; // the sun circles: sunrise / sunset every ~2.6 s
  const sa = j * w + 2.2;
  const sunP: V3 = [Math.sin(sa) * 90, 10, -Math.cos(sa) * 90];
  const hands = j * 9;
  const signPop = easeOut(clamp((t - 24.5) / 0.3));
  return (
    <SetRoot id="jupspace">
      <hemisphereLight args={["#c0c8ff", "#4a3a5a", 0.9]} />
      <Key p={[sunP[0] * 0.5, 10, sunP[2] * 0.5]} color="#fff2dc" intensity={3.0} size={30} target={[0, 0, 0]} />
      <StarSky id="jupspace" color="#0a0d24" neb={["#d08a5a", "#5a7ad8"]} />
      <Sun p={sunP} r={4} />
      <Planet p={[9, 9, -14]} r={20} m={planetMat("jupiterBig", jupiterTex, 0.05)} rot={t * 1.8} tilt={0.05} />
      <mesh position={[9, 9, -18]} material={haloMat("#f0c890", 0.35)}><planeGeometry args={[60, 60]} /></mesh>
      {/* Bruno for scale, floating with a spinning clock */}
      <group position={[-0.7, -4.0 + Math.sin(t * 1.6) * 0.2, 30]}>
        <Actor p={[0, 0, 0]} ex={exAt(j, [[-9, "surprised"], [1.0, "shocked"], [2.0, "stunned"]])} t={t} roll={0.15 + Math.sin(t * 1.3) * 0.08} armL={0.8} armR={2.0} />
        <group position={[1.35, 0.9, 0.1]} rotation={[0, 0, -0.1]} scale={0.75}>
          <mesh material={paint("#f4f1ea", { raw: true })}><circleGeometry args={[0.62, 32]} /></mesh>
          <mesh position={[0, 0, -0.01]} material={paint("#d8302a")}><circleGeometry args={[0.72, 32]} /></mesh>
          {Array.from({ length: 12 }).map((_, i) => <Box key={i} p={[Math.sin(i * Math.PI / 6) * 0.5, Math.cos(i * Math.PI / 6) * 0.5, 0.01]} s={[0.05, 0.1, 0.01]} m={paint("#111")} r={[0, 0, -i * Math.PI / 6]} shadow={false} />)}
          <group rotation={[0, 0, -hands]}><Box p={[0, 0.22, 0.02]} s={[0.05, 0.44, 0.01]} m={paint("#111")} shadow={false} /></group>
          <group rotation={[0, 0, -hands / 12]}><Box p={[0, 0.14, 0.03]} s={[0.07, 0.3, 0.01]} m={paint("#111")} shadow={false} /></group>
        </group>
      </group>
      {t > 24.5 && <group position={[0.0, -0.9, 29]} scale={0.001 + signPop}>
        <mesh material={board("10h", [["~10 h", 120, "#111"], ["= 1 TAG", 52, "#111"]], "#ffd21e", 512, 256, 0.35)}><planeGeometry args={[2.0, 1.0]} /></mesh>
      </group>}
      <Focus p={[-0.7, -5.2, 30]} />
    </SetRoot>
  );
};

// ================================================================= JUPITER (jupiter2): no ground, falling through cloud bands
const CLOUD_COLS = ["#f2e2c2", "#d8a878", "#e8c89a", "#b8784a", "#f4e6cc", "#c88a5a"];
const Jupiter: React.FC<{ t: number }> = ({ t }) => {
  if (!inShot("jupiter2", t, 0.4)) return <SetRoot id="jupiter"><group /></SetRoot>;
  const j = t - S0("jupiter2");
  const tau = Math.max(0, t - 25.85); // he steps onto the cloud ... and sinks through on "stehen"
  const D = tau < 0.9 ? 7 * tau * tau : 5.67 + 12.6 * (tau - 0.9); // fall distance (clouds move up)
  const depth = clamp(D / 45);
  const L = 26; // band period
  const fallen = tau > 0.25;
  const ex: Expression = exAt(j, [[-9, "smile"], [0.55, "surprised"], [0.75, "shocked"], [1.6, "scared"], [2.8, "shocked"]]);
  const sky = M("sky|jup", () => new THREE.MeshBasicMaterial({ color: "#e8c89a", side: THREE.BackSide, fog: false }));
  sky.color.set(new THREE.Color("#f0d4a4").lerp(new THREE.Color("#a8683e"), depth));
  return (
    <SetRoot id="jupiter">
      <hemisphereLight args={["#fff0d8", "#8a5a3a", 1.2]} />
      <Key p={[6, 14, 10]} color="#fff0dc" intensity={1.8} size={10} target={[0, 0, 0]} />
      <mesh material={sky}><sphereGeometry args={[150, 24, 16]} /></mesh>
      {/* cloud bands: rows of puffs at several depths, scrolling up */}
      {Array.from({ length: 9 }).map((_, b) => {
        const y = ((((-4 - b * 7.5 + D) % (L * 2.6)) + L * 2.6) % (L * 2.6)) - L * 1.6; // wrap in [-41.6, 26]
        const z = -4 - (b % 3) * 6;
        const col = CLOUD_COLS[b % CLOUD_COLS.length];
        return <group key={b} position={[0, y, z]}>
          {Array.from({ length: 9 }).map((_, i) => <mesh key={i} position={[(i - 4) * 3.2 + rand(b * 9 + i) * 1.5 + Math.sin(t * 0.5 + b) * 1.5, rand(b * 13 + i) * 1.2, rand(b * 7 + i) * 1.5]} scale={[2.6 + rand(b + i * 3) * 1.6, 1.1 + rand(b * 5 + i) * 0.6, 1.4]} material={paint(col, { rough: 1 })}><sphereGeometry args={[1, 14, 10]} /></mesh>)}
        </group>;
      })}
      {/* the cloud deck he "stands" on at the start, in front: sinks away upwards */}
      {D < 30 && <group position={[0, -0.25 + D, 0.4]}>
        {Array.from({ length: 7 }).map((_, i) => <mesh key={i} position={[(i - 3) * 1.2, -0.3 + rand(i) * 0.3, (rand(i * 3) - 0.5) * 2.0]} scale={[1.2, 0.6, 1.0]} material={paint("#f4e8d0", { rough: 1 })}><sphereGeometry args={[1, 14, 10]} /></mesh>)}
      </group>}
      {/* translucent wisps passing in front of the camera */}
      {Array.from({ length: 6 }).map((_, i) => { const y = ((((rand(i) * 40 + D * 1.6) % 40) + 40) % 40) - 20; return <mesh key={i} position={[(i % 2 ? 1 : -1) * (2.6 + rand(i * 3) * 2), y, 2.5 + rand(i * 5) * 1.5]} material={smokeMat(i % 2 ? "#f4e6cc" : "#d8a878", 0.35)}><planeGeometry args={[6, 2.4]} /></mesh>; })}
      {fallen && Array.from({ length: 18 }).map((_, i) => { const y = ((((rand(i * 7) * 24 + D * 2.2) % 24) + 24) % 24) - 12; return <Streak key={i} p={[(rand(i * 3) - 0.5) * 9, y, -1 - rand(i * 5) * 3]} len={2.5 + rand(i) * 3} r={Math.PI / 2} o={0.35} />; })}
      <Actor p={[Math.sin(t * 1.1) * 0.3, 1.25, 0]} roll={fallen ? -tau * 2.4 : 0} ex={ex} t={t} armL={fallen ? 2.5 + Math.sin(t * 14) * 0.35 : 0.3} armR={fallen ? 2.7 + Math.cos(t * 13) * 0.35 : 2.2} />
      <Focus p={[0, 0, 0]} />
    </SetRoot>
  );
};

// ================================================================= EARTH (finale): meadow, tree, hammock
const RoundTree: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => <group position={p} scale={s}>
  <Cyl p={[0, 1.4, 0]} r1={0.22} r2={0.32} h={2.8} m={paint("#6a4228")} />
  {[[0, 3.4, 0, 1.6], [-1.0, 3.0, 0.3, 1.1], [1.0, 3.1, -0.2, 1.2], [0.2, 4.3, -0.2, 1.1], [-0.4, 3.6, 0.8, 0.9]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} material={paint(i % 2 ? "#4a9a3a" : "#5aaa44")} castShadow receiveShadow><icosahedronGeometry args={[r, 1]} /></mesh>)}
</group>;
const Hammock: React.FC = () => {
  const geo = useMemo(() => {
    const curve = (z: number) => new THREE.CatmullRomCurve3([new THREE.Vector3(-2.6, 1.9, z * 0.3), new THREE.Vector3(-1.4, 1.05, z), new THREE.Vector3(0, 0.82, z), new THREE.Vector3(1.4, 1.05, z), new THREE.Vector3(2.6, 1.9, z * 0.3)]);
    return [-0.36, -0.18, 0, 0.18, 0.36].map((z) => new THREE.TubeGeometry(curve(z), 40, 0.035, 5, false));
  }, []);
  const cross = useMemo(() => Array.from({ length: 11 }).map((_, i) => { const x = -1.8 + i * 0.36; const y = 0.82 + (x * x) * 0.12; return x; }), []);
  return <group>
    {geo.map((g, i) => <mesh key={i} geometry={g} material={paint(i % 2 ? "#e0302a" : "#f4f1ea")} />)}
    {cross.map((x, i) => <Box key={i} p={[x, 0.82 + x * x * 0.11 - 0.02, 0]} s={[0.04, 0.04, 0.8]} m={paint("#f4f1ea")} shadow={false} />)}
  </group>;
};
const Earth: React.FC<{ t: number }> = ({ t }) => {
  if (!inShot("finale", t, 0.4)) return <SetRoot id="earth"><group /></SetRoot>;
  const f = t - S0("finale");
  const sway = Math.sin(t * 1.4) * 0.05;
  return (
    <SetRoot id="earth">
      <hemisphereLight args={["#cfe4ff", "#5a8a3a", 1.1]} />
      <Key p={[10, 16, 12]} color="#fff2d8" intensity={2.3} size={14} target={[0, 0, 0]} />
      <GradientSky top="#2f6ad8" mid="#7ab4f0" horizon="#d8ecff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={tiled("egrass", grass(), 60, 60)} receiveShadow><planeGeometry args={[300, 300]} /></mesh>
      {/* distant rolling hills + trees */}
      {Array.from({ length: 9 }).map((_, i) => <mesh key={i} position={[-90 + i * 24, -6, -70 - rand(i) * 20]} scale={[22, 12 + rand(i * 3) * 8, 14]} material={paint(i % 2 ? "#5aa040" : "#6ab04a", { rough: 1 })}><sphereGeometry args={[1, 18, 12]} /></mesh>)}
      {Array.from({ length: 14 }).map((_, i) => <RoundTree key={i} p={[-40 + i * 6 + rand(i) * 3, 0, -22 - rand(i * 3) * 18]} s={0.9 + rand(i * 5) * 0.6} />)}
      <Clouds p={[-20, 26, -60]} n={5} seed={2} s={2.2} c="#ffffff" />
      <Clouds p={[24, 30, -70]} n={5} seed={7} s={2.5} c="#ffffff" />
      <group position={[-60, 40, -110]}><mesh material={glow("#fff4c0", 6)}><circleGeometry args={[5, 32]} /></mesh><mesh position={[0, 0, -1]} material={haloMat("#ffe08a", 0.7)}><planeGeometry args={[40, 40]} /></mesh></group>
      {/* flowers */}
      {["#ffffff", "#ffd21e", "#f08ab0"].map((c, k) => <Boxes key={k} m={paint(c, { raw: true })} items={Array.from({ length: 70 }).map((_, i) => { const a = rand(i * 3 + k * 101) * Math.PI * 2, d = 2.5 + rand(i * 5 + k * 7) * 14; return { p: [Math.cos(a) * d, 0.05, Math.sin(a) * d - 2] as V3, s: [0.07, 0.07, 0.07] as V3 }; })} />)}
      {/* tree + post with the hammock between them */}
      <RoundTree p={[-3.0, 0, -0.3]} s={1.15} />
      <Cyl p={[3.0, 1.1, 0]} r1={0.12} h={2.2} m={paint("#8a5a34")} />
      <group rotation={[0, 0, sway * 0.4]} position={[0, 0, 0]}>
        <Hammock />
        <Actor p={[0, 1.0 + sway * 0.3, -0.02]} roll={-Math.PI / 2 + 0.12} ex={exAt(f, [[-9, "smile"], [1.6, "grin"], [3.2, "smile"]])} t={t} armL={2.9} armR={2.6} hold="mug" tilt={0.0} />
      </group>
      {/* butterflies */}
      {[0, 1, 2].map((i) => <group key={i} position={[Math.sin(t * 0.7 + i * 2) * 2.5 + i - 1, 2.4 + Math.sin(t * 1.3 + i) * 0.5, 1 + i * 0.3]}>
        {[1, -1].map((s) => <mesh key={s} position={[s * 0.08, 0, 0]} rotation={[0, s * (0.6 + Math.sin(t * 22 + i) * 0.6), 0]} material={paint(["#ff9a3a", "#8ac8ff", "#ffd21e"][i])}><planeGeometry args={[0.16, 0.14]} /></mesh>)}
      </group>)}
      <Focus p={[0, 0.0, 0]} />
    </SetRoot>
  );
};

export const SET_FOG: Record<string, THREE.Fog | null> = {
  mercury: null,
  space: null,
  mars: new THREE.Fog("#eab898", 30, 150),
  venus: new THREE.Fog("#d09a48", 14, 110),
  orbit: null,
  jupspace: null,
  jupiter: new THREE.Fog("#e0b88a", 8, 40),
  earth: new THREE.Fog("#cfe2f4", 50, 160),
};

export const World: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Mercury t={t} />
    <Space t={t} />
    <Mars t={t} />
    <Venus t={t} />
    <Orbit t={t} />
    <JupSpace t={t} />
    <Jupiter t={t} />
    <Earth t={t} />
  </>
);
