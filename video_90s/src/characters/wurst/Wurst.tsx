import { getInputProps } from "remotion";
// WURST (3D rig) — owned by the wurst agent.
// Wurst the dachshund as flat comic cut-out planes in the 3D world (same approach as Character.tsx,
// patterns COPIED on purpose so this file does not depend on Character.tsx internals):
//  - separate parts: body (3 slices: rump | stretchy middle | chest), head (neck+snout+face), ears L/R,
//    4 legs, tail, cap (on the head / off / flying), collar, optional props (Bruno's cap in the mouth, snore bubble)
//  - black ink drawn in the textures; its width is chosen PER RENDER from the on-screen size
//    (onBeforeRender, main camera only) so the line matches Bruno's (~3.9 px at 1080 wide)
//  - lit by the scene with a hue-preserving clamp; alphaTest cut-outs (never `transparent`, PLAYBOOK §21A)
//  - the root group is registered as a billboard (yaw faces the camera); she is always seen from the side,
//    `flip` makes her face left.
import * as THREE from "three";
import React, { useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { billboards } from "../../shared/registry";
import { WURST_SPECS, WurstKind, WurstExpression, WurstFaceVariant, WURST_EXPRESSIONS, PartBox, rig, setupPart,
  drawBody, drawLeg, drawTail, drawEar, drawHead, drawCap, drawCollar, drawBubble } from "./draw";
import type { WurstPose } from "./anim";
import { REST } from "./anim";

const TARGET = 3.9; // px at 1080 wide (same as Bruno)
const LEVELS = Array.from({ length: 22 }, (_, i) => 2.6 * Math.pow(1.12, i)); // px at 512 px/unit
const PPU = 1100; // texture px per world unit (she is small, so close-ups need a dense texture)

const texCache = new Map<string, THREE.CanvasTexture>();
function partTex(key: string, box: PartBox, draw: (c: CanvasRenderingContext2D) => void) {
  let t = texCache.get(key);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = Math.ceil((box.x1 - box.x0) * PPU); cv.height = Math.ceil((box.y1 - box.y0) * PPU);
    const c = cv.getContext("2d")!; setupPart(c, box, PPU); draw(c);
    t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    texCache.set(key, t);
  }
  return t;
}
const lwOf = (lvl: number) => LEVELS[lvl] * ((getInputProps() as any).art ? 1.65 : 1) / 512; // world units

let contactTex: THREE.CanvasTexture | null = null;
function getContactTex() {
  if (!contactTex) {
    const cv = document.createElement("canvas"); cv.width = cv.height = 128; const c = cv.getContext("2d")!;
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(0,0,0,0.85)"); g.addColorStop(0.45, "rgba(0,0,0,0.55)"); g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g; c.fillRect(0, 0, 128, 128); contactTex = new THREE.CanvasTexture(cv);
  }
  return contactTex;
}
function charMat() {
  const m = new THREE.MeshStandardMaterial({ emissive: new THREE.Color("#ffffff"), emissiveIntensity: (getInputProps() as any).art ? ((getInputProps() as any).night ? 0.16 : 0.38) : 0.07,
    roughness: 1, metalness: 0, alphaTest: 0.5, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace("#include <opaque_fragment>", `
      { float la = dot(diffuseColor.rgb, vec3(.2126,.7152,.0722));
        float lo = dot(outgoingLight, vec3(.2126,.7152,.0722));
        float capL = min(la * 1.2, 0.52) + 0.015;
        if (lo > capL) outgoingLight *= capL / lo; }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => "char-clamp-v3";
  return m;
}
const setMap = (m: THREE.MeshStandardMaterial, t: THREE.Texture) => { if (m.map !== t) { m.map = t; m.emissiveMap = t; m.needsUpdate = true; } };

/** plane geometry showing only the u-range [u0,u1] of its texture */
function sliceGeo(u0: number, u1: number) {
  const g = new THREE.PlaneGeometry(1, 1); const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) < 0.5 ? u0 : u1);
  uv.needsUpdate = true; return g;
}

const _p = new THREE.Vector3(), _c = new THREE.Vector3(), _f = new THREE.Vector3(), _s = new THREE.Vector3();
function levelFor(root: THREE.Object3D, cam: THREE.PerspectiveCamera) {
  root.getWorldPosition(_p); root.getWorldScale(_s);
  const sc = Math.abs(_s.y) || 1;
  _p.y += 0.35 * sc;
  cam.getWorldPosition(_c); cam.getWorldDirection(_f);
  const d = Math.max(0.3, _p.sub(_c).dot(_f));
  const h1080 = 1080 / (cam.aspect || 9 / 16);
  const spu = h1080 / (2 * d * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2));
  const lw = TARGET * 512 / (spu * sc);
  const i = Math.round(Math.log(lw / LEVELS[0]) / Math.log(1.12));
  return Math.min(LEVELS.length - 1, Math.max(0, i));
}

export type WurstProps = {
  position: [number, number, number];
  pose?: Partial<WurstPose>;
  scale?: number;
  /** face left instead of right */
  flip?: boolean;
  /** seconds; drives blinks */
  clock?: number;
  kind?: WurstKind;
};

const BLINKABLE: WurstExpression[] = ["neutral", "listening", "surprised", "scared", "sulky", "sly"];

export const Wurst: React.FC<WurstProps> = ({ position, pose: pp = {}, scale = 1, flip = false, clock = 0, kind = "wurst" }) => {
  const P: WurstPose = { ...REST, ...pp };
  const s = WURST_SPECS[kind], R = rig(s);
  const mainCam = useThree((st) => st.camera);
  const rootRef = useRef<THREE.Group | null>(null);
  const names = ["body", "legFN", "legFF", "legBN", "legBF", "tail", "head", "earN", "earF", "cap", "collar", "bcap", "bubble"] as const;
  const mats = useMemo(() => Object.fromEntries(names.map((n) => [n, charMat()])) as Record<(typeof names)[number], THREE.MeshStandardMaterial>, []);
  const contact = useMemo(() => new THREE.MeshBasicMaterial({ map: getContactTex(), transparent: true, depthWrite: false, color: "#000000", polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), []);
  const geos = useMemo(() => {
    const b = R.bodyBox, W = b.x1 - b.x0, uA = (R.sliceA - b.x0) / W, uB = (R.sliceB - b.x0) / W;
    return { rump: sliceGeo(0, uA), mid: sliceGeo(uA, uB), chest: sliceGeo(uB, 1) };
  }, [kind]);

  const ex: WurstExpression = WURST_EXPRESSIONS.includes(P.ex) ? P.ex : "neutral";
  const blink = BLINKABLE.includes(ex) && ((clock * 0.43 + 0.31) % 1) < 0.045;
  const variant: WurstFaceVariant = P.face ?? (P.prop === "bruno_cap" ? "hold" : blink ? "blink" : "base");
  const st = useRef({ ex, variant, lvl: 8 }); st.current.ex = ex; st.current.variant = variant;
  const apply = (lvl: number) => {
    const S = st.current; S.lvl = lvl; const lw = lwOf(lvl), k = `${kind}|${lvl}`;
    setMap(mats.body, partTex(`wb|${k}`, R.bodyBox, (c) => drawBody(c, s, lw)));
    setMap(mats.legFN, partTex(`wl|${k}|n|f`, R.legBox, (c) => drawLeg(c, s, lw, false, false)));
    setMap(mats.legBN, partTex(`wl|${k}|n|b`, R.legBox, (c) => drawLeg(c, s, lw, false, true)));
    setMap(mats.legFF, partTex(`wl|${k}|f|f`, R.legBox, (c) => drawLeg(c, s, lw, true, false)));
    setMap(mats.legBF, partTex(`wl|${k}|f|b`, R.legBox, (c) => drawLeg(c, s, lw, true, true)));
    setMap(mats.tail, partTex(`wt|${k}`, R.tailBox, (c) => drawTail(c, s, lw)));
    setMap(mats.head, partTex(`wh|${k}|${S.ex}|${S.variant}`, R.headBox, (c) => drawHead(c, s, S.ex, lw, S.variant)));
    setMap(mats.earN, partTex(`we|${k}|n`, R.earBox, (c) => drawEar(c, s, lw, false)));
    setMap(mats.earF, partTex(`we|${k}|f`, R.earBox, (c) => drawEar(c, s, lw, true)));
    setMap(mats.cap, partTex(`wc|${k}`, R.capBox(), (c) => drawCap(c, s, lw)));
    setMap(mats.bcap, partTex(`wc2|${k}`, R.capBox(1.8), (c) => drawCap(c, s, lw, 1.8)));
    setMap(mats.collar, partTex(`wk|${k}`, R.collarBox, (c) => drawCollar(c, s, lw)));
    setMap(mats.bubble, partTex(`wq|${lvl}`, BUB, (c) => drawBubble(c, lw)));
  };
  apply(st.current.lvl);
  const onBR = (_r: THREE.WebGLRenderer, _sc: THREE.Scene, cam: THREE.Camera) => {
    if (cam !== mainCam || !rootRef.current || !(cam as THREE.PerspectiveCamera).isPerspectiveCamera) return;
    const lvl = levelFor(rootRef.current, cam as THREE.PerspectiveCamera);
    if (lvl !== st.current.lvl) apply(lvl);
  };
  const reg = (o: THREE.Group | null) => { rootRef.current = o; if (o) { o.userData.billboard = true; billboards.add(o); } };

  // ---- layout
  const plane = (box: PartBox, m: THREE.Material, z: number, key?: string, geo?: THREE.BufferGeometry) => (
    <mesh key={key} position={[(box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2, z]} scale={geo ? undefined : [box.x1 - box.x0, box.y1 - box.y0, 1]}
      material={m} castShadow userData={{ cutout: true }} onBeforeRender={onBR}>{geo ? <primitive object={geo} attach="geometry" /> : <planeGeometry args={[1, 1]} />}</mesh>);
  const b = R.bodyBox, bh = b.y1 - b.y0, by = (b.y0 + b.y1) / 2;
  const midW0 = R.sliceB - R.sliceA, st_ = Math.max(0.4, P.stretch), dx = -(st_ - 1) * midW0; // rear shift
  const leg = (x: number, a: number, m: THREE.Material, z: number) => (
    <group position={[x, R.hipY, z]} rotation={[0, 0, a]}>{plane(R.legBox, m, 0)}</group>);
  const [cx, cy] = R.cran;
  const bodyC = s.leg + s.bh / 2;
  const sx = flip ? -1 : 1;
  const air = Math.max(0, P.y);
  const shadowK = Math.max(0.15, 1 - air * 1.6);
  return (
    <group position={position} scale={[scale, scale, scale]} ref={reg}>
      {/* contact shadow (stays on the ground) */}
      <mesh position={[sx * (P.x + dx / 2), 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[(1.35 + Math.abs(dx)) * shadowK, 0.34 * shadowK, 1]} material={contact} renderOrder={1}><planeGeometry args={[1, 1]} /></mesh>
      <group scale={[sx, 1, 1]}>
        <group position={[P.x, P.y, 0]} scale={[P.sx, P.sy, 1]}>
          {/* whole-body roll around the body centre */}
          <group position={[0, bodyC, 0]} rotation={[0, 0, P.rot]}>
            <group position={[0, -bodyC, 0]}>
              {leg(R.frontX + R.farDX, P.legs[1], mats.legFF, -0.05)}
              {leg(R.backX + R.farDX + dx, P.legs[3], mats.legBF, -0.05)}
              <group position={[R.tail[0] + dx, R.tail[1], -0.04]} rotation={[0, 0, -P.tail]}>{plane(R.tailBox, mats.tail, 0)}</group>
              {/* body: rump | middle (stretches) | chest */}
              <mesh position={[(b.x0 + R.sliceA) / 2 + dx, by, 0]} scale={[R.sliceA - b.x0, bh, 1]} material={mats.body} castShadow userData={{ cutout: true }} onBeforeRender={onBR}><primitive object={geos.rump} attach="geometry" /></mesh>
              <mesh position={[(R.sliceA + R.sliceB) / 2 + dx / 2, by, 0]} scale={[midW0 * st_, bh, 1]} material={mats.body} castShadow userData={{ cutout: true }} onBeforeRender={onBR}><primitive object={geos.mid} attach="geometry" /></mesh>
              <mesh position={[(R.sliceB + b.x1) / 2, by, 0]} scale={[b.x1 - R.sliceB, bh, 1]} material={mats.body} castShadow userData={{ cutout: true }} onBeforeRender={onBR}><primitive object={geos.chest} attach="geometry" /></mesh>
              {leg(R.frontX, P.legs[0], mats.legFN, 0.02)}
              {leg(R.backX + dx, P.legs[2], mats.legBN, 0.02)}
              {/* head group at the neck */}
              <group position={[R.neck[0] + P.headX, R.neck[1] + P.headY, 0.04]} rotation={[0, 0, P.head]}>
                <group position={[cx + R.earFar[0], cy + R.earFar[1], -0.035]} rotation={[0, 0, -P.earF]}>{plane(R.earBox, mats.earF, 0)}</group>
                {plane(R.headBox, mats.head, 0)}
                <group position={[R.collarAt[0], R.collarAt[1], 0.01]}>{plane(R.collarBox, mats.collar, 0)}</group>
                <group position={[cx + R.earNear[0], cy + R.earNear[1], 0.02]} rotation={[0, 0, -P.earN]}>{plane(R.earBox, mats.earN, 0)}</group>
                {P.cap === "on" && <group position={[cx - 0.01, cy + s.headR * 1.0, 0.03]} rotation={[0, 0, 0.2]}>{plane(R.capBox(), mats.cap, 0)}</group>}
                {P.prop === "bruno_cap" && <group position={[cx + s.snout * 0.75 + 0.27, cy - s.headR * 0.45 - 0.34, 0.035]} rotation={[0, 0, -0.9]}>{plane(R.capBox(1.8), mats.bcap, 0)}</group>}
                {P.bubble > 0.02 && <group position={[cx + s.snout + 0.04 + P.bubble * 0.08, cy - s.headR * 0.1, 0.04]} scale={[P.bubble, P.bubble, 1]}>{plane(BUB, mats.bubble, 0)}</group>}
              </group>
            </group>
          </group>
        </group>
        {/* cap knocked off: lives in root space */}
        {P.cap === "off" && <group position={[P.capPos[0], P.capPos[1], 0.03]} rotation={[0, 0, P.capRot]}>{plane(R.capBox(), mats.cap, 0)}</group>}
      </group>
    </group>
  );
};
const BUB: PartBox = { x0: -0.12, y0: -0.12, x1: 0.12, y1: 0.12 };

/** a loose cap in the world (e.g. Bruno's cap falling before Wurst snaps it). k = size (2.4 ~ Bruno's cap). */
export const CapProp: React.FC<{ position: [number, number, number]; rot?: number; k?: number; scale?: number }> = ({ position, rot = 0, k = 2.4, scale = 1 }) => {
  const mainCam = useThree((st) => st.camera);
  const s = WURST_SPECS.wurst, R = rig(s), box = R.capBox(k);
  const mat = useMemo(() => charMat(), []);
  const ref = useRef<THREE.Group | null>(null), lv = useRef(8);
  const apply = (l: number) => { lv.current = l; setMap(mat, partTex(`wc2|cap${k}|${l}`, box, (c) => drawCap(c, s, lwOf(l), k))); };
  apply(lv.current);
  const onBR = (_r: THREE.WebGLRenderer, _sc: THREE.Scene, cam: THREE.Camera) => {
    if (cam !== mainCam || !ref.current) return; const l = levelFor(ref.current, cam as THREE.PerspectiveCamera); if (l !== lv.current) apply(l);
  };
  return <group ref={ref} position={position} scale={[scale, scale, scale]}><group rotation={[0, 0, rot]}>
    <mesh position={[(box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2, 0]} scale={[box.x1 - box.x0, box.y1 - box.y0, 1]} material={mat} castShadow userData={{ cutout: true }} onBeforeRender={onBR}><planeGeometry args={[1, 1]} /></mesh>
  </group></group>;
};
