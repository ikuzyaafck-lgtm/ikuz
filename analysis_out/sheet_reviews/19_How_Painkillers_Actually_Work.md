# 19_How_Painkillers_Actually_Work - sheet review (34.43 s, 1033 frames, 18 sheets, all read)

## 1. Shot list
Characters: H = human (brown hair, purple shirt), P = pill hero (teal/white capsule), crowd = many pills.

| # | start s | end s | setting | chars | camera | ends with |
|---|---|---|---|---|---|---|
| 1 | 0.00 | 2.17 | kitchen counter, hanging lamp, pills on desk (establishing) | 1 H | strong push-in (face grows from ~1/6 to ~full frame width); slight drift | hard cut (2.13->2.17: close-up to medium) |
| 2 | 2.17 | 4.00 | same kitchen, new angle, H drinks from bottle, headache | 1 H | slow push-in + handheld sway (hands/head move) | dissolve ~4 fr (4.00-4.13) |
| 3 | 4.13 | 7.43 | stomach "ACID SPA 98.6F" pool, green acid, signs | 1 P (+ splash) | push-in / slow rise; pill sinks into acid (7.0-7.4) | hard cut (7.43->7.47) |
| 4 | 7.47 | 8.00 | stomach exit "TO BLOOD" grille, group of 4-5 pills slide up/out | 4-5 P | tilt up / pull-out, handheld-ish | zoom-through into vessel (7.97-8.07, ~3 fr dissolve) |
| 5 | 8.07 | 8.85 | inside blood-vessel tunnel (radial pink walls) | 3-4 P (small) | fly-through / push toward light | flash (white-out 8.77-9.0, ~7 fr) then dissolve |
| 6 | 9.00 | 10.07 | bloodstream "highway", sign HEADACHE 20 MIN, red blood cells | 1 P | tracking forward / push-in on sign | dissolve ~6 fr (10.07-10.27) |
| 7 | 10.27 | 11.23 | kitchen, H smiling (headache gone) | 1 H | static / very slow push | dissolve ~6 fr (11.23-11.43) |
| 8 | 11.43 | 12.47 | bloodstream, pill with face on RBC | 1 P | static-ish, slight push | scan-wipe + morph to x-ray (12.47-12.63) (not a cut) |
| 9 | 12.47 | 13.55 | same, pill becomes navy x-ray with brain, label "BRAIN NOT INCLUDED" | 1 P | slight pull-out | dissolve ~4 fr (13.50-13.63) back to pill |
| 10 | 13.60 | 14.87 | vessel wall, red pain cluster (tiered red nodes), small pill foreground | 1 P | slow push / tilt | dissolve ~5 fr (14.87-15.03) |
| 11 | 15.00 | 16.60 | night house exterior, lit windows, fence | 0 | dolly push-in toward porch/door, accelerating | door-swing fly-through (16.60-16.80) |
| 12 | 16.80 | 22.10 | endless red-carpet hallway, doors, sconces; small pill at 17-19 | 0-1 P (tiny) | continuous forward fly/track, yaw left 17.6-18.6 (FOR RENT door), yaw back, center | continuous move into shot 13 (no cut; 22.1 fast push) |
| 13 | 22.10 | 24.20 | hallway end = red "pain" room, brain-like dome, glowing | 0 | push-in, lamps whip past | dissolve ~7 fr (24.20-24.40) |
| 14 | 24.30 | 26.70 | house porch with pills lined up (painkiller army) | 1 P then ~25 | push-in / rise, tracking over crowd | door fly-through (26.60-26.80) |
| 15 | 26.77 | 31.40 | hallway again, pills run down it, alarms silenced | ~10-20 P small | tracking forward, handheld sway | continuous push into shot 16 |
| 16 | 31.43 | 33.80 | red door "HEAD", skeleton-column of pills inside round room | ~8 P | push-in through door, doors swing open | dissolve ~5 fr (33.83-34.00) |
| 17 | 33.90 | 34.43 | kitchen, H eyes closed content | 1 H | slight settle | end of video |

## 2. Every cut in cuts.csv
| id | t | classification |
|---|---|---|
| hard0 | 2.17 | TRUE hard cut (kitchen close-up -> medium) |
| hard1 | 10.10 | NOT hard: mid-point of 6-frame dissolve bloodstream->H (10.07-10.27) |
| hard2 | 11.37 | NOT hard: mid-dissolve H->pill in blood (11.23-11.43) |
| soft0 | 1.30 | not a cut: fast zoom + expression change (open mouth -> eyes shut, "where") |
| soft1 | 4.13 | dissolve end (4.00-4.13, 4 fr) H -> acid pool |
| soft2 | 5.27 | not a cut: map sign pops/pill rises, push-in |
| soft3 | 8.07 | zoom-through / ~3 fr dissolve stomach exit -> vessel tunnel (true transition) |
| soft4 | 9.13 | flash/white-out then dissolve into bloodstream (true transition) |
| soft5 | 10.93 | not a cut: face goes to smile, warm light brightens |
| soft6 | 12.70 | not a cut: scan-line morph pill -> x-ray, label pops |
| soft7 | 15.13 | tail of dissolve 14.87-15.03 pain cluster -> house (true transition, 5 fr) |
| soft8 | 15.97 | not a cut: fast push toward porch |
| soft9 | 16.30 | not a cut: fast push toward door |
| soft10 | 16.73 | fly-through-object: door swings open, camera enters hallway (true transition) |
| soft11 | 17.83 | not a cut: camera yaw in hallway |
| soft12 | 18.77 | not a cut: camera yaw back |
| soft13 | 22.17 | not a cut: fast push + hall end changes to red room |
| soft14 | 24.43 | tail of dissolve 24.20-24.40 red room -> house (true, ~7 fr) |
| soft15 | 25.00 | not a cut: fast push, pills multiply |
| soft16 | 25.50 | not a cut: continued push |
| soft17 | 26.77 | fly-through-object: door -> hallway with pills (true transition) |
| soft18 | 32.53 | not a cut: doors swing open, fast push to HEAD sign |
| soft19 | 33.37 | not a cut: pills pop in, motion in skeleton room |
| soft20 | 34.07 | tail of dissolve 33.83-34.00 into H (true, ~5 fr) |

True transitions: 2 hard cuts, 7 dissolves (4.0, 10.07, 11.23, 13.5, 14.87, 24.2, 33.83; 4-7 fr), 1 flash (8.8-9.1), 3 fly/zoom-through (7.97, 16.6, 26.6) = 13 in 34.4 s (3.8 per 10 s). The detector's 24 events are mostly camera moves (high-speed push-ins).

## 3. Light on characters
- Human: shaded by warm kitchen light (peach/orange tint on skin and wall side), blue-grey cool fill from top-left; red "pain" marks. Soft vignette/darker corners; no hard cel shadow on body; no clear rim light. Slight shadow of head/hands on desk not visible.
- Pill: strongly tinted by scene (green reflection + mirror reflection below in acid pool 4.5-7.4; red/pink in blood; pink-lavender in house; red in hallway). Glossy specular highlight on cap. Dark contact ring/shadow on red blood cell (9.1-10.1). Mirror reflection on pool = shadow substitute. No cel shadow band on pill body.
- Crowd pills (25-26 s) lit pink on top, darker bottoms: tinted by environment.

## 4. Outline
Characters (H and pills): thick pure-black outline, about 3-4% of head width (thick). Environment/3D props: no black outline (render is photoreal-ish cel-less), except thin dark edge on red blood cells and rings (stylised, ~thin). Signs/props unoutlined.

## 5. Palette and world lighting
- Kitchen: warm peach/orange desk with cool blue-white window glow behind; hanging lamp visible (0-1 s) with bloom; slight DoF (background cabinets soft, medium).
- Stomach: saturated red-orange walls, green acid (yellow-green), blue sign; warm/cool contrast; bright haze.
- Vessel/blood: pink-salmon to deep magenta; dark red RBC; green highway sign accent; strong depth haze toward vanishing point, vignette.
- House: dusk purple-magenta sky, blue house with warm yellow window lamps and pink glow (warm lights vs cool blue siding), lamp posts.
- Hallway: red carpet, pink-white arches, thousands of warm lamps; heavy atmospheric haze/fog, volumetric glow; progressively redder (pain) 18-24 s. Strong DoF at far end soft; foreground sharp.
- Time of day: stylised night/indoor. Volumetric light: yes (stomach, hallway). Background blur: moderate.

## 6. Effects
Bloom on lamps (kitchen, hallway) = strong. Particles: acid splash/droplets (4.4-5.0), bubbles in pool, dust sparkles. White flash (8.8-9.0). Red pain "burst" marks around H head (rays) = comic icons; sweat-drops, "98.6F" sign UI. Motion blur on fast pushes (16-17, 22). Scan-line wipe (12.5-12.7). Radial vessel rings. No speed lines. No screen shake except slight handheld sway.

## 7. Subtitles
Typically 1-2 words per caption (rarely 3-4: "in the house." "the only one"); about 85 captions in 34 s (~2.5 per s). Position about 0.70 of frame height (constant, slightly above lower third), centre. White, bold sans, black outline/shadow, no highlight colour. Small: ~15-20% of frame width per word. Pop/replace each word (no scale animation visible). Stays same place on every shot.

## 8. Faces
Human: tense/angry brow, shouting open mouth (0.5-1.3), shock/wide eyes, grimace with clenched teeth + sweat (1.5-3.6), smug/annoyed (2.5-3.9), smile eyes-closed (10.4-11.3), serene eyes closed (33.9-34.4). ~8 expression changes in first 4 s (change every ~0.5 s), then relaxed. Pill: sleepy/closed-eye smile (6.0), sweat/worry (6.7-7.4), dead-eyes/"o" (7.3-7.4), stoic face (11.5-12.5), peeking eyes (14-14.5). Change roughly every 0.7-1 s.

## 9. Totals
- Distinct shots: 17. Real cuts: 2 hard, 7 dissolves, 1 flash, 3 fly/zoom-through (13 transitions).
- Shots with camera moving: 15/17 (88%; only the two smile/relax shots 7 and 17 and slightly 8 nearly static). Mean shot length 2.0 s (1-17 average), median ~1.9.
- Distinct settings: 7 (kitchen, stomach, vessel/bloodstream, house exterior, hallway, red pain room, head/skeleton room).
- Max characters in one frame: ~25 (pill crowd 25.5-26.7).
- First establishing shot: 2.17 s (kitchen). Longest shot: 16.8-22.1 hallway fly (5.3 s, no cut).

## Style fingerprint
1. Vertical 2D comic characters with thick pure-black outlines composited into a glossy, bloomy 3D world with no outline.
2. Continuous fly-through camera: nearly every shot moves (push-in/fly), dissolves and door/vessel fly-throughs connect shots; hard cuts are rare (2).
3. Strongly coloured worlds per scene (red/pink body, magenta dusk house, red hallway) with haze, volumetric glow and bloom; characters tinted by the scene.
4. Fast comedic face changes on the human (0.5 s) and tiny pill hero in huge spaces; icons: sweat-drop, red pain rays.
5. Captions: 1-2 word bold white with black outline at 70% height, constant across shots.
