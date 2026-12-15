// Camera paths — agent "home" ONLY (sets room / hall / kitchen). Set-local coords, u = 0..1 inside the shot;
// {cut:true} on a key = hard cut to a new set-up. Cut points sit on VO beats (beat() reads vo.json word times when they
// belong to this script, else an estimate), so retimes keep the cuts on the words.
import type { Key, V3 } from "./rig";
import type { Shot } from "../shared/timeline";
import { beat } from "../s97/home_beats";

type K = Key;
/** one set-up: start key (cut) + end key, optional middle hold */
function setup(u0: number, u1: number, a: { pos: V3; target: V3; fov: number }, b: { pos: V3; target: V3; fov: number }, roll = 0): K[] {
  return [{ cut: true, u: u0, ...a, roll }, { u: u1, ...b, roll }];
}
const B = beat;

const intro = (): K[] => {
  const uB = B("intro", "und") - 0.012, uC = B("intro", "Wirklich") - 0.012, uD = B("intro", "Aber") - 0.012, uP = B("intro", "piept");
  return [
    // A: wide establishing from the front-left over the boombox → slow push on Bruno + Wurst on the bed
    ...setup(0, uB, { pos: [-2.3, 1.55, 3.7], target: [-0.6, 1.45, -1.0], fov: 50 }, { pos: [-1.8, 1.7, 3.0], target: [-0.7, 1.5, -1.0], fov: 46 }),
    // B: the NEONHERZ TOUR '97 poster, tracking right along the wall shelf
    ...setup(uB, uC, { pos: [-1.95, 2.0, -1.0], target: [-2.45, 2.05, -2.69], fov: 40 }, { pos: [-1.35, 2.15, -0.95], target: [-1.6, 2.2, -2.69], fov: 42 }),
    // C: from the desk side (CRT TV + lava lamp side), Bruno slaps his cheeks, taps his head
    ...setup(uC, uD, { pos: [1.7, 1.85, 1.9], target: [-0.6, 1.65, -0.3], fov: 44 }, { pos: [1.35, 1.95, 1.45], target: [-0.6, 1.75, -0.2], fov: 42 }),
    // D: medium on Bruno → push to the pager in his hand
    { cut: true, u: uD, pos: [-0.55, 2.0, 2.6], target: [-0.6, 1.65, -0.1], fov: 42 },
    { u: uP, pos: [-0.55, 1.95, 2.2], target: [-0.6, 1.62, -0.1], fov: 40 },
    { u: Math.min(1.05, uP + 0.06), pos: [-0.5, 1.75, 1.35], target: [-0.6, 1.5, -0.1], fov: 38, stop: true },
    { u: 1.05, pos: [-0.5, 1.75, 1.25], target: [-0.6, 1.5, -0.1], fov: 38 },
  ];
};
const intro2 = (): K[] => {
  const uB = B("intro2", "Alle") - 0.01, uC = B("intro2", "Ein") - 0.01, uD = B("intro2", "Nur") - 0.01, uE = (uD + 1) / 2 + 0.03;
  return [
    // A: low hero angle, Bruno holds the pager up looking for signal
    ...setup(0, uB, { pos: [0.55, 0.65, 4.3], target: [0.35, 1.75, 0.6], fov: 50 }, { pos: [0.4, 0.75, 3.8], target: [0.35, 1.8, 0.6], fov: 48 }),
    // B: floor level: Wurst sniffs the boombox, Bruno's legs behind
    ...setup(uB, uC, { pos: [-0.35, 0.5, 2.55], target: [-0.75, 0.45, 0.9], fov: 44 }, { pos: [-0.2, 0.55, 2.35], target: [-0.6, 0.5, 0.9], fov: 42 }),
    // C: side view along the bed: hops on, wobbles, topples onto the duvet
    ...setup(uC, uD, { pos: [2.6, 2.0, 0.6], target: [-0.9, 1.6, -0.9], fov: 52 }, { pos: [2.4, 2.2, 0.3], target: [-0.9, 1.4, -1.2], fov: 52 }),
    // D: two-shot on the bed foot: Bruno + Wurst into the camera
    ...setup(uD, uE, { pos: [-0.95, 2.0, 3.2], target: [-0.95, 1.45, -0.3], fov: 44 }, { pos: [-0.95, 1.9, 2.75], target: [-0.95, 1.5, -0.3], fov: 42 }),
    // E: closer, slightly from the right: "… und 1997"
    ...setup(uE, 1.05, { pos: [0.3, 1.75, 2.1], target: [-1.0, 1.45, -0.3], fov: 40 }, { pos: [0.2, 1.75, 1.8], target: [-1.0, 1.5, -0.3], fov: 38 }),
  ];
};
const alarm = (): K[] => {
  const uB = B("alarm", "Und") - 0.01, uC = B("alarm", "rufst") - 0.01, uD = B("alarm", "Keine") - 0.01;
  return [
    // A: close-up on the blaring clock radio (low, across the nightstand), sleeping Bruno behind
    ...setup(0, uB, { pos: [1.35, 1.15, -1.25], target: [0.55, 0.95, -2.45], fov: 40 }, { pos: [1.15, 1.1, -1.45], target: [0.5, 0.95, -2.45], fov: 38 }),
    // B: medium from the window side: Bruno clutching his head in bed, DJ talks over the song
    ...setup(uB, uC, { pos: [1.7, 2.35, 0.7], target: [-0.4, 1.3, -2.0], fov: 48 }, { pos: [1.45, 2.3, 0.4], target: [-0.35, 1.35, -2.0], fov: 46 }),
    // C: close on Bruno shouting "Alexa, aus!"
    ...setup(uC, uD, { pos: [-0.45, 1.9, 0.6], target: [-0.2, 1.75, -2.0], fov: 42 }, { pos: [-0.4, 1.95, 0.2], target: [-0.15, 1.8, -2.0], fov: 40 }),
    // D: wider: slaps around, knocks the radio off, Wurst covers her ears
    ...setup(uD, 1.05, { pos: [0.6, 2.2, 2.5], target: [-0.2, 1.1, -1.9], fov: 48 }, { pos: [0.45, 2.1, 2.0], target: [-0.1, 1.05, -1.9], fov: 46 }),
  ];
};
const vcr = (): K[] => {
  const uB = B("vcr", "Videorekorder") - 0.01, uC = B("vcr", "Wie", 1) - 0.01, uD = B("vcr", "Sogar") - 0.01;
  return [
    // A: wide hall from the front-right, Bruno walks in from his room
    { cut: true, u: 0, pos: [2.7, 2.15, 4.3], target: [-1.6, 1.35, -0.6], fov: 50 },
    { u: uB, pos: [2.3, 2.1, 3.8], target: [-0.6, 1.35, -1.1], fov: 48 },
    // B: the VCR: 00:00 blinking (readable)
    ...setup(uB, uC, { pos: [0.66, 1.25, -0.62], target: [0.42, 1.1, -1.48], fov: 32 }, { pos: [0.56, 1.2, -0.85], target: [0.42, 1.1, -1.48], fov: 32 }),
    // C: medium: Bruno jabs the buttons, digits still blinking, mirror behind
    ...setup(uC, uD, { pos: [1.95, 1.75, 1.2], target: [0.0, 1.35, -1.5], fov: 42 }, { pos: [1.7, 1.7, 0.85], target: [0.05, 1.3, -1.5], fov: 40 }),
    // D: low angle from the floor: Wurst barks at the digits, Bruno shrugs
    ...setup(uD, 1.05, { pos: [1.75, 0.42, 0.55], target: [0.3, 1.05, -1.6], fov: 48 }, { pos: [1.55, 0.45, 0.25], target: [0.3, 1.1, -1.6], fov: 46 }),
  ];
};
const note = (): K[] => {
  const uB = B("note", "Zettel") - 0.005, uC = B("note", "Keine") - 0.01, uD = B("note", "tippst") - 0.02;
  return [
    // A: wide kitchen: Bruno walks to the fridge, Wurst on the Eckbank
    { cut: true, u: 0, pos: [2.3, 2.5, 4.4], target: [0.2, 1.3, 0.2], fov: 52 },
    { u: uB, pos: [1.9, 2.4, 4.0], target: [-1.0, 1.3, 0.6], fov: 50 },
    // B: the note (readable)
    ...setup(uB, uC, { pos: [-0.75, 1.85, 1.3], target: [-2.1, 1.77, 1.2], fov: 32 }, { pos: [-0.9, 1.82, 1.25], target: [-2.1, 1.77, 1.2], fov: 30 }),
    // C: Bruno waits for the note to "load"
    ...setup(uC, uD, { pos: [0.7, 2.0, 3.3], target: [-1.75, 1.5, 1.2], fov: 42 }, { pos: [0.45, 1.95, 3.05], target: [-1.75, 1.55, 1.25], fov: 40 }),
    // D: closer: double tap … no heart
    ...setup(uD, 1.05, { pos: [-0.2, 2.0, 3.0], target: [-1.85, 1.75, 1.35], fov: 40 }, { pos: [-0.45, 1.95, 2.6], target: [-1.85, 1.75, 1.35], fov: 38 }),
  ];
};
const phone = (): K[] => {
  const uB = 0.16, uC = B("phone", "Omas") - 0.01, uD = B("phone", "Die", 1) - 0.01, uE = B("phone", "Heute") - 0.01;
  return [
    // A: close-up: the grey rotary wall phone with the coiled cord (it rings), Bruno's hand grabs the receiver
    ...setup(0, uB, { pos: [1.6, 1.6, -0.35], target: [2.3, 1.35, -1.95], fov: 40 }, { pos: [1.7, 1.55, -0.6], target: [2.3, 1.35, -1.95], fov: 38 }),
    // B: wide hall: Bruno on the phone, the family listens at the doors
    ...setup(uB, uC, { pos: [0.2, 2.25, 4.4], target: [0.4, 1.45, -0.8], fov: 56 }, { pos: [0.4, 2.2, 4.0], target: [0.5, 1.45, -0.8], fov: 54 }),
    // C: from the right past the phone: Bruno dials by heart, smug
    ...setup(uC, uD, { pos: [3.05, 1.85, -0.2], target: [1.8, 1.65, -1.45], fov: 42 }, { pos: [2.95, 1.85, -0.45], target: [1.8, 1.7, -1.45], fov: 40 }),
    // D: high angle: he paces while talking, the cord wraps round him and Wurst
    ...setup(uD, uE, { pos: [0.4, 3.0, 2.6], target: [1.3, 0.9, -1.1], fov: 50 }, { pos: [0.5, 2.9, 2.3], target: [1.25, 0.9, -1.1], fov: 48 }),
    // E: push in: tangled, can't remember his own number
    ...setup(uE, 1.05, { pos: [1.0, 1.95, 1.7], target: [1.05, 1.75, -1.3], fov: 42 }, { pos: [1.0, 2.0, 1.05], target: [1.05, 1.85, -1.3], fov: 40 }),
  ];
};
const q1 = (): K[] => [
  // A: medium on the floor: tangled Bruno with Wurst on his lap, looking into the camera (room for the question card)
  ...setup(0, 0.5, { pos: [1.2, 1.25, 2.2], target: [1.2, 1.05, -1.0], fov: 40 }, { pos: [1.2, 1.2, 1.75], target: [1.2, 1.05, -1.0], fov: 38 }),
  // B: slightly lower from the left, phone above
  ...setup(0.5, 1.05, { pos: [0.1, 0.95, 1.7], target: [1.25, 1.15, -1.0], fov: 42 }, { pos: [0.25, 0.95, 1.35], target: [1.25, 1.15, -1.0], fov: 40 }),
];

export const PATHS: Record<string, Key[]> = {
  // 2 s cold open: medium on the bed, quick push-in (shake on the jolt)
  cold: [
    { u: 0, pos: [-0.5, 2.5, 3.4], target: [-0.45, 1.25, -1.6], fov: 46 },
    { u: 0.3, pos: [-0.48, 2.45, 3.0], target: [-0.42, 1.3, -1.6], fov: 46 },
    { u: 1.05, pos: [-0.35, 2.3, 2.5], target: [-0.3, 1.25, -1.6], fov: 46 },
  ],
  intro: intro(), intro2: intro2(), alarm: alarm(), vcr: vcr(), note: note(), phone: phone(), q1: q1(),
};
/** cartoon shake: cold-open jolt + fall, radio crash */
export const SHAKE = (shot: Shot, t: number): number => {
  const u = (t - shot.from) / (shot.to - shot.from);
  if (shot.id === "cold") { const lt = u * 2; return lt > 0.24 && lt < 0.55 ? 0.03 * (1 - (lt - 0.24) / 0.31) : lt > 1.6 && lt < 1.9 ? 0.02 * (1 - (lt - 1.6) / 0.3) : 0; }
  return 0;
};
