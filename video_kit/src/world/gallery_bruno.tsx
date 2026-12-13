// Bruno animation gallery — owned by the bruno agent ONLY.
import * as THREE from "three";
import React from "react";
import { setGroups, setOrigin } from "../shared/registry";
export const HAZE = 0.5;
export const FOG: THREE.Fog | null = null;
export const BrunoGallery: React.FC<{ t: number }> = ({ t }) => {
  const o = setOrigin("bruno");
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set("bruno", g); }}>
    <hemisphereLight args={["#cfe0ff", "#6a5a48", 1.2]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#8a9a7a" /></mesh>
  </group>;
};
