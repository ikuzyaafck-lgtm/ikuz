// 90s home: bedroom + kitchen — agent A ONLY.
import * as THREE from "three";
import React from "react";
import { setGroups, setOrigin } from "../shared/registry";
export const HAZE: Record<string, number> = { room: 0.3, kitchen: 0.3 };
export const FOG: Record<string, THREE.Fog | null> = { room: null, kitchen: null };
const Root: React.FC<{ id: string; children?: React.ReactNode }> = ({ id, children }) => { const o = setOrigin(id);
  return <group position={[o.x, o.y, o.z]} ref={(g) => { if (g) setGroups.set(id, g); }}>{children}</group>; };
export const HomeSets: React.FC<{ t: number }> = ({ t }) => (<>
  <Root id="room"><hemisphereLight args={["#fff", "#666", 1.2]} /><mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><meshStandardMaterial color="#998877" /></mesh></Root>
  <Root id="kitchen"><hemisphereLight args={["#fff", "#666", 1.2]} /><mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><meshStandardMaterial color="#778899" /></mesh></Root>
</>);
