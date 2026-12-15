// POST look parameters — owned by the "post" agent. Tuned against reference measurements
// (STYLE_RULES layer 3, measured with measure_mine.sh). How each knob moves the metrics:
//   grade.exposure   ↑ → mean L* ↑, p95 ↑ (ACES shoulder keeps p95 from clipping quickly)
//   grade.gamma      ↑ → mean L* ↑ with p5/p95 nearly fixed (mid-tone lift) → RMS contrast ↓ slightly
//   grade.contrast   ↑ → RMS contrast ↑, p5 ↓, p95 ↑
//   grade.lift       ↑ → p5 ↑, near-black fraction ↓; its hue tints the blacks (navy) → saturation ↑ a bit
//   grade.saturation ↓ → HSV saturation ↓ (the reference sits at ~47 %, v1 was 67 %)
//   grade.vignette   ↑ → mean L* ↓, near-black ↑ (corners)
//   grade.rolloff    knee on the HDR max channel before ACES: lower = lamps/faces keep their hue instead of white blobs (p95 ↓)
//   bloom.*          strength/threshold ↑/↓ → p95 ↑, mean L* ↑ slightly; affects only HDR highlights
//   dof.*            maxPx/range ↑ → background blur ↑ → Canny edge density ↓, sharpness ↓ (keep mild)
//   haze.*           amount/density ↑ → far geometry fades to the haze colour → p5 ↑, contrast ↓
//   outline.char*    width/strength of the black edge-detected contour around character cut-outs →
//                    outline px, dark-line fraction, edge density ↑
//   outline.env*     faint, thin, distance-faded line on 3D environment → edge density ↑ (dark-line fraction barely)
export const LOOK = {
  clear: "#101828",
  outline: {
    /** total line width (px @1080) of the black contour around characters (reference 4.42 px). The character textures
     *  already carry a ~3 px drawn line; the post line sits next to it, so measured thickness ≈ texture + charPx */
    charPx: 2.0, charStrength: 1.0,
    /** depth jump (relative) that counts as an edge between two character layers */
    charDepthK: 0.02,
    /** environment: thin, faint, distance-faded crease/silhouette line */
    envPx: 1.2, envStrength: 0.75, envDepthK: 0.05, envNormalK: 0.35, farFade: 30,
    ink: "#0b0b0d",
  },
  bloom: { strength: 0.28, radius: 0.5, threshold: 1.1 },
  grade: {
    exposure: 1.2, gamma: 1.3, contrast: 1.14, saturation: 0.74, vignette: 0.16, grain: 0.012,
    /** additive lift of the blacks: navy, not black (reference 5th-pct L* ≈ 13) */
    lift: [0.032, 0.042, 0.095] as [number, number, number],
    gain: [1.0, 0.985, 0.965] as [number, number, number],
    ca: 0.001,
    /** 0..1: how much dark neutral pixels (outline ink) are exempt from the lift → keeps lines pure black (dark-line fraction ↑) */
    inkProtect: 1.0,
    /** HDR highlight roll-off: max channel above `knee` is compressed towards `white` (hue preserved) */
    rolloff: { knee: 0.75, white: 2.2 },
  },
  /** depth of field: focus on the nearest visible character, background blur in px @1080 */
  dof: { maxPx: 9, range: 1.3, fgK: 0.6, fallbackFocus: 10 },
  /** depth haze: fades distant geometry toward the set fog colour (or `color`) */
  haze: { amount: 0.24, start: 6, density: 0.03, color: "#3a4a80" },
  /** seconds a transition INTO a shot lasts (audited rule: dissolve 14 [12–16] frames @60 ≈ 0.23 s; whip/fly-through 0.2–0.3 s) */
  transitionDur: { cut: 0, dissolve: 0.23, whip: 0.25, flythrough: 0.28 } as Record<string, number>,
};
