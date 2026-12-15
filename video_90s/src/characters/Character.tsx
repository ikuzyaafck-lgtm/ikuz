import { getInputProps } from "remotion";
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
import { ARM, LEG, Hold, CharacterKind, Expression, EXPRESSIONS, NO_BLINK, FLAP, FaceVariant, drawArm, drawBody, drawHead, drawThigh, drawShin, drawPelvis, hasLegs } from "./draw";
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
const ARTLW = (getInputProps() as any).art ? 1.65 : 1;
const lwBody = (lvl: number) => LEVELS[lvl] * ARTLW;
const lwHead = (lvl: number) => LEVELS[lvl] * ARTLW * HEAD_PPU / 512;
export const headTex = (k: CharacterKind, e: Expression, lvl = 8, v: FaceVariant = "base") =>
  tex(`h|${k}|${e}|${lvl}|${v}`, 512, 512, (c) => drawHead(c, k, e, lwHead(lvl), v));
export const bodyTex = (k: CharacterKind, lvl = 8, withLegs = true) => tex(`b|${k}|${lvl}|${withLegs ? 1 : 0}`, 512, 768, (c) => drawBody(c, k, lwBody(lvl), withLegs));
export const thighTex = (k: CharacterKind, lvl = 8) => tex(`lt|${k}|${lvl}`, LEG.thigh[2], LEG.thigh[3], (c) => drawThigh(c, k, lwBody(lvl)));
export const shinTex = (k: CharacterKind, lvl = 8) => tex(`ls|${k}|${lvl}`, LEG.shin[2], LEG.shin[3], (c) => drawShin(c, k, lwBody(lvl)));
export const pelvisTex = (k: CharacterKind, lvl = 8) => tex(`lp|${k}|${lvl}`, LEG.pelvis[2], LEG.pelvis[3], (c) => drawPelvis(c, k, lwBody(lvl)));
export const armTex = (k: CharacterKind, hold: Hold, lvl = 8) =>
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

/** ART look: soft shade on the side away from the sun (wide gradient, never a hard line across the face) */
const ART_SHADE = !!(getInputProps() as any).art;
function charMat(map: THREE.Texture) {
  const m = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: new THREE.Color("#ffffff"), emissiveIntensity: (getInputProps() as any).art ? ((getInputProps() as any).night ? 0.16 : 0.38) : 0.07,
    roughness: 1, metalness: 0, alphaTest: 0.5, side: THREE.DoubleSide });
  // hue-preserving clamp: lit colour may not exceed 1.2x its albedo luminance nor 0.52 absolute (stays under the 0.8 bloom threshold -> no white blow-out)
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace("#include <opaque_fragment>", `
      { float la = dot(diffuseColor.rgb, vec3(.2126,.7152,.0722));
        float lo = dot(outgoingLight, vec3(.2126,.7152,.0722));
        float capL = min(la * 1.2, 0.52) + 0.015;
        if (lo > capL) outgoingLight *= capL / lo; }
      ${ART_SHADE ? `outgoingLight *= 1.0 - 0.28 * (1.0 - smoothstep(0.05, 0.62, vMapUv.x));
      { // rim light: thin bright band just inside the ink line on the sun side (+x), ink itself stays black
        float aN = texture2D(map, vMapUv + vec2(0.045, 0.015)).a;
        float lT = dot(diffuseColor.rgb, vec3(.3,.59,.11));
        float rimK = (1.0 - aN) * smoothstep(0.12, 0.28, lT);
        outgoingLight = mix(outgoingLight, outgoingLight * 1.3 + vec3(0.11, 0.10, 0.07), rimK * ${(getInputProps() as any).night ? "0.45" : "0.9"}); }` : ""}
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => (ART_SHADE ? "char-clamp-v3-shade-rim" : "char-clamp-v3");
  return m;
}

export type CharacterProps = {
  kind: CharacterKind;
  position: [number, number, number];
  scale?: number;
  expression: Expression;
  /** arm angles in radians (0 = hanging down, +pi/2 = pointing sideways out) */
  armL?: number; armR?: number;
  holdR?: Hold;
  /** 0..1 squash/stretch bounce phase (also used as the clock for blinks / mouth flaps) */
  bounce?: number;
  headTilt?: number;
  flip?: boolean;
  // ---- extended rig (all optional; defaults = the classic standing pose) ----
  /** left-hand item / hand shape (right hand: holdR) */
  holdL?: Hold;
  /** arm length factor (1 = normal; up to ~1.3 for reaching the head) */
  armLenL?: number; armLenR?: number;
  /** draw the arm IN FRONT of the head (facepalm, hands on the head, covering the mouth) */
  armLFront?: boolean; armRFront?: boolean;
  /** separate legs (Bruno kinds only). Hip swing in radians, + = foot moves outward */
  legL?: number; legR?: number;
  /** knee bend, + = shin swings outward relative to the thigh */
  kneeL?: number; kneeR?: number;
  /** 0..1 knee toward camera: foreshortens the leg (foot rises) — steps, crouch, sit */
  liftL?: number; liftR?: number;
  /** draw the shins IN FRONT of the body (cross-legged sitting: crossed shins over the lap) */
  shinsFront?: boolean;
  /** upper body (torso + arms + head) rotation around the hips, + = leans to screen-left */
  lean?: number;
  /** head offset along the neck (nod / duck), units */
  headY?: number;
  /** whole-figure in-plane rotation (salto, falls) around y = pivotY, + = counter-clockwise */
  roll?: number; pivotY?: number;
  /** squash (<1) / stretch (>1) from the feet, area-preserving-ish */
  squash?: number;
  /** in-plane root offset (camera-facing), in character units: dx sideways, dy up (jumps) */
  dx?: number; dy?: number;
  /** override automatic legs (default: on for Bruno kinds) */
  legs?: boolean;
  /** hide the soft contact shadow */
  noContact?: boolean;
  /** extra objects in the camera-facing root frame (fx: stars, dust...), not rolled/squashed */
  children?: React.ReactNode;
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

// rig constants (body canvas coords -> world units, 512 px per unit, feet at y = 0)
const PX = 1 / 512, Y = (cy: number) => (768 - cy) * PX;
const HIP_X = (LEG.hip[0] - 256) * PX, HIP_Y = Y(LEG.hip[1]);
const KNEE = [(LEG.knee[0] - LEG.hip[0]) * PX, -(LEG.knee[1] - LEG.hip[1]) * PX] as const;
const THIGH = { w: LEG.thigh[2] * PX, h: LEG.thigh[3] * PX, x: (LEG.thigh[0] + LEG.thigh[2] / 2 - LEG.hip[0]) * PX, y: -(LEG.thigh[1] + LEG.thigh[3] / 2 - LEG.hip[1]) * PX };
const SHIN = { w: LEG.shin[2] * PX, h: LEG.shin[3] * PX, x: (LEG.shin[0] + LEG.shin[2] / 2 - LEG.knee[0]) * PX, y: -(LEG.shin[1] + LEG.shin[3] / 2 - LEG.knee[1]) * PX };
const PELVIS = { w: LEG.pelvis[2] * PX, h: LEG.pelvis[3] * PX, y: Y(LEG.pelvis[1] + LEG.pelvis[3] / 2) };
const LEAN_Y = Y(480);

export const Character: React.FC<CharacterProps> = ({ kind, position, scale = 1, expression, armL = 0.15, armR = 0.15, holdR = "none", bounce = 0, headTilt = 0, flip = false,
  holdL = "none", armLenL = 1, armLenR = 1, armLFront = false, armRFront = false, legL = 0, legR = 0, kneeL = 0, kneeR = 0, liftL = 0, liftR = 0, shinsFront = false,
  lean = 0, headY = 0, roll = 0, pivotY = 0.8, squash = 1, dx = 0, dy = 0, legs, noContact = false, children }) => {
  const mainCam = useThree((s) => s.camera);
  const rootRef = useRef<THREE.Group | null>(null);
  const split = (legs ?? true) && hasLegs(kind);
  const mats = useMemo(() => ({ body: charMat(bodyTex(kind, 8, !split)), head: charMat(headTex(kind, "neutral")), armL: charMat(armTex(kind, holdL)), armR: charMat(armTex(kind, holdR)),
    thigh: charMat(thighTex(kind)), shin: charMat(shinTex(kind)), pelvis: charMat(pelvisTex(kind)) }), [kind, holdR, holdL, split]);
  const contact = useMemo(() => new THREE.MeshBasicMaterial({ map: getContactTex(), transparent: true, depthWrite: false, color: "#000000", polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), []);
  const ex: Expression = EXPRESSIONS.includes(expression) ? expression : "neutral";
  // micro-variants driven by the bounce clock: short blinks, and a mouth flap while talking
  const b = bounce * 1.0;
  const blink = !NO_BLINK.includes(ex) && ((b * 0.43 + kind.length * 0.17) % 1) < 0.045;
  const variant: FaceVariant = blink ? "blink" : FLAP.includes(ex) && Math.floor(b * 7) % 2 === 1 ? "flap" : "base";
  const st = useRef({ ex, variant, holdR, holdL, split, lvl: 8 }); Object.assign(st.current, { ex, variant, holdR, holdL, split });
  const apply = (lvl: number) => {
    const s = st.current; s.lvl = lvl;
    const set = (m: THREE.MeshStandardMaterial, t: THREE.Texture) => { m.map = t; m.emissiveMap = t; };
    set(mats.head, headTex(kind, s.ex, lvl, s.variant)); set(mats.body, bodyTex(kind, lvl, !s.split));
    set(mats.armL, armTex(kind, s.holdL, lvl)); set(mats.armR, armTex(kind, s.holdR, lvl));
    if (s.split) { set(mats.thigh, thighTex(kind, lvl)); set(mats.shin, shinTex(kind, lvl)); set(mats.pelvis, pelvisTex(kind, lvl)); }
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
  const qx = Math.pow(Math.max(0.2, squash), -0.6);
  const cut = { cutout: true };
  const leg = (side: -1 | 1, ang: number, knee: number, lift: number) => {
    const ts = 1 - 0.55 * lift, ss = 1 - 0.3 * lift;
    return <group key={side} position={[side * HIP_X, HIP_Y, -0.008]} rotation={[0, 0, side * ang]} scale={[side, 1, 1]}>
      <group scale={[1, ts, 1]}><mesh position={[THIGH.x, THIGH.y, 0]} material={mats.thigh} castShadow userData={cut} onBeforeRender={onBR}><planeGeometry args={[THIGH.w, THIGH.h]} /></mesh></group>
      <group position={[KNEE[0], KNEE[1] * ts, shinsFront ? 0.024 + side * 0.002 : -0.003]} rotation={[0, 0, knee]} scale={[1, ss, 1]}>
        <mesh position={[SHIN.x, SHIN.y, 0]} material={mats.shin} castShadow userData={cut} onBeforeRender={onBR}><planeGeometry args={[SHIN.w, SHIN.h]} /></mesh>
      </group>
    </group>;
  };
  const shadowK = Math.max(0.3, 1 - Math.max(0, dy) * 0.32);
  return (
    <group position={position} scale={[scale * sx, scale, scale]} ref={reg}>
      {/* contact shadow on the ground (stays on the floor while the figure jumps) */}
      {!noContact && <mesh position={[dx, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[shadowK, shadowK, 1]} material={contact} renderOrder={1}><planeGeometry args={[0.95, 0.42]} /></mesh>}
      <group position={[dx, dy, 0]}>
      <group position={[0, pivotY, 0]} rotation={[0, 0, roll]}>
      <group position={[0, -pivotY, 0]} scale={[qx / sq, squash * sq, 1]}>
        {split && <>
          <mesh position={[0, PELVIS.y, -0.014]} material={mats.pelvis} castShadow userData={cut} onBeforeRender={onBR}><planeGeometry args={[PELVIS.w, PELVIS.h]} /></mesh>
          {leg(-1, legL, kneeL, liftL)}{leg(1, legR, kneeR, liftR)}
        </>}
        <group position={[0, LEAN_Y, 0]} rotation={[0, 0, lean]}>
        <group position={[0, -LEAN_Y, 0]}>
        {/* body: 1.0 x 1.5, feet at y=0 */}
        <mesh position={[0, 0.75, 0]} material={mats.body} castShadow userData={cut} onBeforeRender={onBR}><planeGeometry args={[1, 1.5]} /></mesh>
        {/* arms pivot at the shoulders, a little in front of the body (or in front of the head) */}
        <group position={[-shX, shY, armLFront ? 0.06 : 0.02]} rotation={[0, 0, -armL]} scale={[-1, armLenL, 1]}>
          <mesh position={[armX, armY, 0]} material={mats.armL} castShadow userData={cut} onBeforeRender={onBR}><planeGeometry args={[armW, armH]} /></mesh>
        </group>
        <group position={[shX, shY, armRFront ? 0.065 : 0.025]} rotation={[0, 0, armR]} scale={[1, armLenR, 1]}>
          <mesh position={[armX, armY, 0]} material={mats.armR} castShadow userData={cut} onBeforeRender={onBR}><planeGeometry args={[armW, armH]} /></mesh>
        </group>
        {/* head: 1.15 x 1.15, overlaps the shoulders, in front of the arms */}
        <group position={[0, 1.42 + headY, 0.04]} rotation={[0, 0, headTilt]}>
          <mesh position={[0, 0.5, 0]} material={mats.head} castShadow userData={cut} onBeforeRender={onBR}><planeGeometry args={[1.15, 1.15]} /></mesh>
        </group>
        </group></group>
      </group></group></group>
      {children}
    </group>
  );
};
