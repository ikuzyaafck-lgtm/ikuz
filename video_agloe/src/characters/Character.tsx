// CHARACTERS (3D) — owned by the "characters" agent.
// A flat comic character standing in the 3D world: body / head / two arms are alpha-cut planes.
// The whole group yaw-faces the camera (registered in `billboards`, oriented by the post pipeline
// right before each render). Casts a real (hard) shadow + has a soft contact shadow under the feet.
//
// Outline: the black ink is drawn in the textures. Its width is chosen PER RENDER from the
// character's on-screen size (onBeforeRender, main camera only) so the line reads
// ~TARGET px at 1080 wide in every shot (reference P2: 4.42 px), from close-up to wide.
// Light: lit by the scene (takes the scene light colour, reference P1), tiny neutral floor so faces
// stay readable in the dark, and a hue-preserving clamp so bright lamps never blow them to white.
import * as THREE from "three";
import React, { useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { ARM, CharacterKind, Expression, EXPRESSIONS, FaceVariant, drawArm, drawBody, drawHead } from "./draw";
import { billboards } from "../shared/registry";

/** drawn line width on screen, px at 1080 wide (silhouettes also get ~1-2 px from the post edge pass) */
const TARGET = 3.9;
/** line-width levels in body-texture px (512 px per world unit), geometric steps of 12 % */
const LEVELS = Array.from({ length: 22 }, (_, i) => 2.6 * Math.pow(1.12, i)); // 2.6 .. ~28
const SS = 1.5; // canvas supersampling (logical 512 -> 768 real px)
const HEAD_PPU = 512 / 1.15;

const texCache = new Map<string, THREE.CanvasTexture>();
function tex(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  let t = texCache.get(key);
  if (!t) {
    const cv = document.createElement("canvas"); cv.width = Math.round(w * SS); cv.height = Math.round(h * SS);
    const c = cv.getContext("2d")!; c.scale(SS, SS); draw(c);
    t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    texCache.set(key, t);
  }
  return t;
}
const lwBody = (lvl: number) => LEVELS[lvl];
const lwHead = (lvl: number) => LEVELS[lvl] * HEAD_PPU / 512;
export const headTex = (k: CharacterKind, e: Expression, lvl = 8, v: FaceVariant = "base") =>
  tex(`h|${k}|${e}|${lvl}|${v}`, 512, 512, (c) => drawHead(c, k, e, lwHead(lvl), v));
export const bodyTex = (k: CharacterKind, lvl = 8) => tex(`b|${k}|${lvl}`, 512, 768, (c) => drawBody(c, k, lwBody(lvl)));
export const armTex = (k: CharacterKind, hold: "none" | "carrot" | "paper" | "tail" | "lantern", lvl = 8) =>
  tex(`a|${k}|${hold}|${lvl}`, ARM.w, ARM.h, (c) => drawArm(c, k, lwBody(lvl), hold));

/** soft round contact shadow (radial alpha) */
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

function charMat(map: THREE.Texture) {
  const m = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.07,
    roughness: 1, metalness: 0, alphaTest: 0.5, side: THREE.DoubleSide });
  // hue-preserving clamp: lit colour may not exceed 1.2x its albedo luminance nor 0.52 absolute (stays under the 0.8 bloom threshold -> no white blow-out)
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

export type CharacterProps = {
  kind: CharacterKind;
  position: [number, number, number];
  scale?: number;
  expression: Expression;
  /** arm angles in radians (0 = hanging down, +pi/2 = pointing sideways out) */
  armL?: number; armR?: number;
  holdR?: "none" | "carrot" | "paper" | "tail" | "lantern";
  /** 0..1 squash/stretch bounce phase (also used as the clock for blinks / mouth flaps) */
  bounce?: number;
  headTilt?: number;
  flip?: boolean;
};

const _p = new THREE.Vector3(), _c = new THREE.Vector3(), _f = new THREE.Vector3(), _s = new THREE.Vector3();
/** pick the line-width level so the ink reads TARGET px (at 1080 wide) for this camera */
function levelFor(root: THREE.Object3D, cam: THREE.PerspectiveCamera) {
  root.getWorldPosition(_p); root.getWorldScale(_s);
  const sc = Math.abs(_s.y) || 1;
  _p.y += 1.1 * sc;
  cam.getWorldPosition(_c); cam.getWorldDirection(_f);
  const d = Math.max(0.3, _p.sub(_c).dot(_f));
  const h1080 = 1080 / (cam.aspect || 9 / 16);
  const spu = h1080 / (2 * d * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2)); // screen px per world unit @1080
  const lw = TARGET * 512 / (spu * sc);
  const i = Math.round(Math.log(lw / LEVELS[0]) / Math.log(1.12));
  return Math.min(LEVELS.length - 1, Math.max(0, i));
}

export const Character: React.FC<CharacterProps> = ({ kind, position, scale = 1, expression, armL = 0.15, armR = 0.15, holdR = "none", bounce = 0, headTilt = 0, flip = false }) => {
  const mainCam = useThree((s) => s.camera);
  const rootRef = useRef<THREE.Group | null>(null);
  const mats = useMemo(() => ({ body: charMat(bodyTex(kind)), head: charMat(headTex(kind, "neutral")), armL: charMat(armTex(kind, "none")), armR: charMat(armTex(kind, holdR)) }), [kind, holdR]);
  const contact = useMemo(() => new THREE.MeshBasicMaterial({ map: getContactTex(), transparent: true, depthWrite: false, color: "#000000", polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), []);
  const ex: Expression = EXPRESSIONS.includes(expression) ? expression : "neutral";
  // micro-variants driven by the bounce clock: short blinks, and a mouth flap while talking
  const b = bounce * 1.0;
  const blink = ex !== "smile" && ((b * 0.43 + kind.length * 0.17) % 1) < 0.045;
  const variant: FaceVariant = blink ? "blink" : ex === "talk" && Math.floor(b * 7) % 2 === 1 ? "flap" : "base";
  const st = useRef({ ex, variant, holdR, lvl: 8 }); st.current.ex = ex; st.current.variant = variant; st.current.holdR = holdR;
  const apply = (lvl: number) => {
    const s = st.current; s.lvl = lvl;
    const hm = headTex(kind, s.ex, lvl, s.variant); mats.head.map = hm; mats.head.emissiveMap = hm;
    const bm = bodyTex(kind, lvl); mats.body.map = bm; mats.body.emissiveMap = bm;
    const al = armTex(kind, "none", lvl); mats.armL.map = al; mats.armL.emissiveMap = al;
    const ar = armTex(kind, s.holdR, lvl); mats.armR.map = ar; mats.armR.emissiveMap = ar;
  };
  apply(st.current.lvl);
  const onBR = (_r: THREE.WebGLRenderer, _sc: THREE.Scene, cam: THREE.Camera) => {
    if (cam !== mainCam || !rootRef.current || !(cam as THREE.PerspectiveCamera).isPerspectiveCamera) return;
    const lvl = levelFor(rootRef.current, cam as THREE.PerspectiveCamera);
    if (lvl !== st.current.lvl) apply(lvl);
  };
  const reg = (o: THREE.Group | null) => { rootRef.current = o; if (o) { o.userData.billboard = true; billboards.add(o); } };
  const sq = 1 + Math.sin(bounce * Math.PI * 2) * 0.03;
  const sx = flip ? -1 : 1;
  const armH = ARM.h / ARM.ppu, armW = ARM.w / ARM.ppu;
  const armY = -(armH / 2 - ARM.pivotY / ARM.ppu); // plane centre relative to the shoulder pivot
  const armX = (ARM.w / 2 - ARM.pivotX) / ARM.ppu;
  // shoulder pivots sit INSIDE the torso outline so a rotated arm never detaches from the body
  const shX = 0.2, shY = 1.36;
  return (
    <group position={position} scale={[scale * sx, scale, scale]} ref={reg}>
      {/* contact shadow on the ground */}
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} material={contact} renderOrder={1}><planeGeometry args={[0.95, 0.42]} /></mesh>
      <group scale={[1 / sq, sq, 1]}>
        {/* body: 1.0 x 1.5, feet at y=0 */}
        <mesh position={[0, 0.75, 0]} material={mats.body} castShadow userData={{ cutout: true }} onBeforeRender={onBR}><planeGeometry args={[1, 1.5]} /></mesh>
        {/* arms pivot at the shoulders, a little in front of the body */}
        <group position={[-shX, shY, 0.02]} rotation={[0, 0, -armL]} scale={[-1, 1, 1]}>
          <mesh position={[armX, armY, 0]} material={mats.armL} castShadow userData={{ cutout: true }} onBeforeRender={onBR}><planeGeometry args={[armW, armH]} /></mesh>
        </group>
        <group position={[shX, shY, 0.025]} rotation={[0, 0, armR]}>
          <mesh position={[armX, armY, 0]} material={mats.armR} castShadow userData={{ cutout: true }} onBeforeRender={onBR}><planeGeometry args={[armW, armH]} /></mesh>
        </group>
        {/* head: 1.15 x 1.15, overlaps the shoulders, in front of the arms */}
        <group position={[0, 1.42, 0.04]} rotation={[0, 0, headTilt]}>
          <mesh position={[0, 0.5, 0]} material={mats.head} castShadow userData={{ cutout: true }} onBeforeRender={onBR}><planeGeometry args={[1.15, 1.15]} /></mesh>
        </group>
      </group>
    </group>
  );
};
