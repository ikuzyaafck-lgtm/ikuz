// Shared mutable registries (lead-owned). The pipeline reads these before each render.
import * as THREE from "three";
/** groups that must yaw-face the active camera */
export const billboards = new Set<THREE.Object3D>();
/** one THREE.Group per set id; the pipeline toggles visibility per rendered shot */
export const setGroups = new Map<string, THREE.Group>();
/** world-space origin of each set (sets are laid out far apart) */
export const SET_ORDER = ["room", "kitchen", "town", "bus", "hall", "living", "study", "kiosk", "video", "photo", "bakery", "square", "station", "yard"] as const;
export const setOrigin = (set: string) => new THREE.Vector3(SET_ORDER.indexOf(set as any) * 400, 0, 0);
