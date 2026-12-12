// POST look parameters — owned by the "post" agent. Tuned against reference measurements.
export const LOOK = {
  clear: "#101828",
  outline: { thickPx: 2.0, depthK: 0.035, normalK: 0.3, strength: 0.9, farFade: 45 },
  bloom: { strength: 0.55, radius: 0.45, threshold: 0.8 },
  grade: { exposure: 1.15, contrast: 1.08, saturation: 1.18, vignette: 0.22, grain: 0.015, lift: [0.02, 0.015, 0.04] as [number, number, number], gain: [1.03, 1.0, 0.97] as [number, number, number], ca: 0.0015 },
  /** seconds a transition INTO a shot lasts (reference: dissolves ~0.13 s = 4 frames @30) */
  transitionDur: { cut: 0, dissolve: 0.15, whip: 0.25, flythrough: 0.3 } as Record<string, number>,
};
