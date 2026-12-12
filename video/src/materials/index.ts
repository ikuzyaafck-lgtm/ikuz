// MATERIALS — owned by the "materials" agent.
// Every surface in the world gets its material from here, so look-dev is in one place.
import * as THREE from "three";

const cache = new Map<string, THREE.Material>();

/** Soft "painted" PBR surface: high roughness, slight gradient via vertex-less hemisphere light. */
export function paint(color: string, opts: { rough?: number; metal?: number; emissive?: string; emissiveIntensity?: number } = {}) {
  const key = `paint|${color}|${opts.rough}|${opts.metal}|${opts.emissive}|${opts.emissiveIntensity}`;
  if (!cache.has(key)) {
    cache.set(key, new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness: opts.rough ?? 0.85,
      metalness: opts.metal ?? 0.0,
      emissive: new THREE.Color(opts.emissive ?? "#000000"),
      emissiveIntensity: opts.emissiveIntensity ?? 1,
    }));
  }
  return cache.get(key)!;
}

/** Self-lit material for windows, lamps, fire, radar screens (feeds bloom). */
export function glow(color: string, intensity = 2.5) {
  const key = `glow|${color}|${intensity}`;
  if (!cache.has(key)) {
    const m = new THREE.MeshStandardMaterial({ color: "#000000", emissive: new THREE.Color(color), emissiveIntensity: intensity, roughness: 1 });
    cache.set(key, m);
  }
  return cache.get(key)!;
}

/** Canvas-generated texture (planks, bricks, newsprint...) — deterministic. */
export function canvasTexture(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, repeat: [number, number] = [1, 1]) {
  const k = `tex|${key}`;
  if (!cache.has(k)) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d")!; draw(ctx);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]);
    t.anisotropy = 4;
    cache.set(k, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
  }
  return cache.get(k)! as THREE.MeshStandardMaterial;
}

function rnd(i: number) { const x = Math.sin(i * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); }

export const brick = (base = "#9a4a36") => canvasTexture(`brick${base}`, 256, 256, (c) => {
  c.fillStyle = "#6b5a50"; c.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) for (let k = 0; k < 5; k++) {
    const off = r % 2 ? 26 : 0; const v = rnd(r * 9 + k) * 0.25 - 0.12;
    const col = new THREE.Color(base).offsetHSL(0, 0, v);
    c.fillStyle = `#${col.getHexString()}`; c.fillRect(k * 52 - off + 2, r * 32 + 2, 48, 28);
  }
}, [2, 2]);

export const planks = (base = "#8a5a34") => canvasTexture(`planks${base}`, 256, 256, (c) => {
  for (let i = 0; i < 8; i++) {
    const col = new THREE.Color(base).offsetHSL(0, 0, rnd(i) * 0.12 - 0.06);
    c.fillStyle = `#${col.getHexString()}`; c.fillRect(0, i * 32, 256, 32);
    c.fillStyle = "rgba(0,0,0,0.35)"; c.fillRect(0, i * 32, 256, 2);
  }
}, [2, 2]);

export const tarmac = () => canvasTexture("tarmac", 256, 256, (c) => {
  c.fillStyle = "#3d4450"; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,255,255,${rnd(i) * 0.05})`; c.fillRect(rnd(i + 1) * 256, rnd(i + 2) * 256, 2, 2); }
}, [6, 6]);

export const grass = () => canvasTexture("grass", 256, 256, (c) => {
  c.fillStyle = "#3f7a3a"; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? "90,150,70" : "40,90,40"},0.35)`; c.fillRect(rnd(i + 3) * 256, rnd(i + 4) * 256, 2, 5); }
}, [10, 10]);

export const newsprint = (headline: string, sub = "") => canvasTexture(`news${headline}`, 512, 704, (c) => {
  c.fillStyle = "#efe7d2"; c.fillRect(0, 0, 512, 704);
  c.fillStyle = "#1b1b1b"; c.font = "bold 40px Georgia, serif"; c.textAlign = "center";
  c.fillText("THE DAILY GAZETTE", 256, 56); c.fillRect(24, 70, 464, 4);
  c.font = "900 92px Impact, Arial Black, sans-serif"; c.fillText(headline, 256, 175);
  if (sub) { c.font = "bold 30px Georgia, serif"; c.fillText(sub, 256, 225); }
  c.fillStyle = "#6d675a";
  for (let r = 0; r < 18; r++) for (let col = 0; col < 3; col++) c.fillRect(30 + col * 156, 260 + r * 24, 140 * (0.6 + rnd(r * 3 + col) * 0.4), 9);
});
