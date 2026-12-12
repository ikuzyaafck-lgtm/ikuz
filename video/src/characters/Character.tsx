// CHARACTERS (3D) — owned by the "characters" agent.
// A flat comic character standing in the 3D world: body / head / two arms are
// alpha-cut planes. The whole group yaw-faces the camera (registered in `billboards`,
// oriented by the post pipeline right before each render). Casts real shadows.
import * as THREE from "three";
import React, { useMemo } from "react";
import { CharacterKind, Expression, EXPRESSIONS, drawArm, drawBody, drawHead } from "./draw";
import { billboards } from "../shared/registry";

const texCache = new Map<string, THREE.CanvasTexture>();
function tex(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  if (!texCache.has(key)) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    draw(cv.getContext("2d")!);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    texCache.set(key, t);
  }
  return texCache.get(key)!;
}
export const headTex = (k: CharacterKind, e: Expression) => tex(`h|${k}|${e}`, 512, 512, (c) => drawHead(c, k, e));
export const bodyTex = (k: CharacterKind) => tex(`b|${k}`, 512, 768, (c) => drawBody(c, k));
export const armTex = (k: CharacterKind, hold: "none" | "carrot" | "paper") => tex(`a|${k}|${hold}`, 128, 320, (c) => drawArm(c, k, 14, hold));

function charMat(map: THREE.Texture) {
  // Lit by the scene but with a strong self-lit floor so flat colours stay readable,
  // like the reference (characters keep their colour in dark sets).
  return new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.35,
    roughness: 1, metalness: 0, alphaTest: 0.5, side: THREE.DoubleSide });
}

export type CharacterProps = {
  kind: CharacterKind;
  position: [number, number, number];
  scale?: number;
  expression: Expression;
  /** arm angles in radians (0 = hanging down, +pi/2 = pointing sideways out) */
  armL?: number; armR?: number;
  holdR?: "none" | "carrot" | "paper";
  /** 0..1 squash/stretch bounce phase */
  bounce?: number;
  headTilt?: number;
  flip?: boolean;
};

export const Character: React.FC<CharacterProps> = ({ kind, position, scale = 1, expression, armL = 0.15, armR = 0.15, holdR = "none", bounce = 0, headTilt = 0, flip = false }) => {
  const mats = useMemo(() => ({ body: charMat(bodyTex(kind)), head: charMat(headTex(kind, "neutral")), armL: charMat(armTex(kind, "none")), armR: charMat(armTex(kind, holdR)) }), [kind, holdR]);
  mats.head.map = headTex(kind, EXPRESSIONS.includes(expression) ? expression : "neutral");
  mats.head.emissiveMap = mats.head.map;
  const sq = 1 + Math.sin(bounce * Math.PI * 2) * 0.03;
  const reg = (o: THREE.Object3D | null) => { if (o) { o.userData.billboard = true; billboards.add(o); } };
  const sx = flip ? -1 : 1;
  return (
    <group position={position} scale={[scale * sx, scale, scale]} ref={reg}>
      <group scale={[1 / sq, sq, 1]}>
        {/* body: 1.0 x 1.5, feet at y=0 */}
        <mesh position={[0, 0.75, 0]} material={mats.body} castShadow userData={{ cutout: true }}><planeGeometry args={[1, 1.5]} /></mesh>
        {/* arms pivot at shoulders */}
        <group position={[-0.36, 1.33, 0.01]} rotation={[0, 0, -armL]}>
          <mesh position={[0, -0.3, 0]} material={mats.armL} castShadow userData={{ cutout: true }}><planeGeometry args={[0.25, 0.625]} /></mesh>
        </group>
        <group position={[0.36, 1.33, 0.01]} rotation={[0, 0, armR]}>
          <mesh position={[0, -0.3, 0]} material={mats.armR} castShadow userData={{ cutout: true }}><planeGeometry args={[0.25, 0.625]} /></mesh>
        </group>
        {/* head: 1.15 x 1.15, overlaps the shoulders */}
        <group position={[0, 1.42, 0.02]} rotation={[0, 0, headTilt]}>
          <mesh position={[0, 0.5, 0]} material={mats.head} castShadow userData={{ cutout: true }}><planeGeometry args={[1.15, 1.15]} /></mesh>
        </group>
      </group>
    </group>
  );
};
