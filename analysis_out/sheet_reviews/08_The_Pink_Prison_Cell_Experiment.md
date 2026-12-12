# 08_The_Pink_Prison_Cell_Experiment — contact-sheet review

Source: 33 sheets (0-65.23 s, 1957 frames @30fps) all viewed in order. Thumbnails are small, so shadow/rim notes are best-effort.
Machine stats (summary.json): 8 hard + 22 soft detections, mean shot length 2.10 s (median 1.73, max 7.2, min 0.17), zoom_frames_frac 0.85, pan_frames_frac 0.55, static_frac 0.06, cam_speed ~193 px/s @1080 (vs 474 in video 07).

## 1. Shot list

| # | start s | end s | setting | chars on screen | camera | ends with |
|---|---|---|---|---|---|---|
| 1 | 0.00 | 3.55 | blue-teal cell wall, barred window; guard paints a magenta stripe, then wall poster (pink swatch sheet) | 1 (guard) -> 0 | pan right (2.2-2.6 guard leaves left, poster arrives), slow push to poster | dissolve ~8 fr (3.53-3.90) |
| 2 | 3.55 | 8.15 | paint workshop: scientist at bench, then top-down on red + white paint mixing into pink | 1 (scientist, then only hands/arm) | push-in 4-5.9, tilt-down + zoom to top-down 5.9-6.7, static top-down | dissolve ~6 fr (8.07-8.27) |
| 3 | 8.20 | 11.30 | hot-pink cell, 2 guards + scientist holding pink swatch P-618 | 3 | static wide (8.2-9.3) then fast push-in to scientist (9.3-10.0), static close-up | dissolve ~10 fr (11.17-11.50) |
| 4 | 11.50 | 15.00 | pale-blue guard desk in prison hall, two guards laughing; camera swings right to pink cell door | 2 | slight orbit/handheld, pan right 14.0-14.4 as guard exits left | dissolve ~8 fr (14.93-15.20) |
| 5 | 15.20 | 20.30 | blue cell block, pink door; scientist talks, prisoner (orange hair) walks in/out of cell 16.5-19.0; stopwatch | 2-3 | static, then fast push-in to scientist+stopwatch 19.0-20.2 | dissolve ~8 fr (20.27-20.57) |
| 6 | 20.50 | 21.90 | same hall, scientist waits at door, dark blue door behind | 1 | near static | dissolve ~8 fr (21.87-22.10) |
| 7 | 22.10 | 23.50 | hall, two guards escort white (soon big) inmate toward door | 4 (scientist, 2 guards, inmate) | slight tracking right to left | object-wipe: guard head passes lens 23.40-23.60 (~5 fr) hiding the cut |
| 8 | 23.55 | 28.55 | pink cell interior, 300-lb inmate; floor cracks 25.3+, red veins/tattoo lines 26.3-28.5 | 1 | dolly-in with tilt-up (low angle), slow push | dissolve ~10 fr (28.50-28.80) |
| 9 | 28.70 | 30.45 | cell block, door swings open, inmate steps out and turns white/calm | 3 (inmate, guard, scientist) | near static | dissolve ~8 fr (30.33-30.60) |
| 10 | 30.55 | 34.80 | bright blue day-room with window light shafts; arm-wrestle table, guard, scientist, inmate | 4 | static with slight drift; strong DoF on background | hard jump cut (34.80, small reframe/zoom within same scene) |
| 11 | 34.80 | 38.80 | same day-room, reframed tighter; ends with crane/tilt up to top-down 38.0-38.8 | 4 | slight handheld, then fast crane-up/tilt-down away from table | fly-through ceiling (38.77-39.0 ~6 fr, camera passes through roof into sky) |
| 12 | 39.00 | 43.10 | aerial countryside (green/yellow fields, river, 3D clouds) -> prison compound -> loading dock with pink truck | 0 | continuous descending fly-over, tilt up to horizon at 41.3 | fly-through glass skylight (43.00-43.25 ~7 fr, window frame wipes across, then night blue) |
| 13 | 43.25 | 46.35 | night guard booth seen from outside; push-in to guard sitting at desk with monitor, stopwatch | 1 (guard, blue-skinned) | descend + push-in (zoom ~3x) | zoom-through monitor screen (46.33-46.57 ~7 fr) |
| 14 | 46.60 | 51.50 | pink cell with light beam, red-haired prisoner on bench: bored -> pacing -> panic; white bloom flash 50.2-50.4 | 1 | slow push-in/tilt; fast radial burst 50.6-51.5 | camera pulls out through door as bench rips and cubes explode (continuous; 51.5-51.8) |
| 15 | 51.55 | 57.20 | cell block hall, wrecked cell with prisoner arms spread amid pink debris; guard + scientist | 3 | pull-back then slight push-in; scientist swings through frame 52.3 and 55.0 | dissolve ~8 fr (57.15-57.40) |
| 16 | 57.35 | 65.23 | pink cell, calm prisoner knitting a long striped sock, stopwatch swings in 60.3; turns to rage, flexes, red veins 64.6+ | 1 | slow push-in/zoom (head grows ~2x by 64) | end of video |

## 2. Every cut in cuts.csv classified

| id | t (s) | classification |
|---|---|---|
| hard0 | 3.77 | part of dissolve 3.53-3.90 (poster wall -> lab); weight peaks mid-dissolve |
| hard1 | 11.23 | part of dissolve 11.17-11.50 (pink cell -> blue hall) |
| hard2 | 11.40 | same dissolve (second detection, 5 frames later) |
| hard3 | 20.30 | dissolve ~8 fr (stopwatch close -> wide at door) |
| hard4 | 26.30 | not a cut (inmate expression change + first red veins appear) |
| hard5 | 34.80 | TRUE hard (jump) cut within same day-room, reframe/zoom |
| hard6 | 46.33 | zoom-through monitor (start; monitor screen swells over camera) |
| hard7 | 46.50 | same zoom-through (screen fills frame, pink cell revealed); one transition, 2 detections |
| soft0 | 6.03 | not a cut (fast tilt-down/zoom to top-down paint bowl) |
| soft1 | 8.27 | dissolve ~6 fr (paint bowl -> pink cell) |
| soft2 | 9.90 | not a cut (fast push-in to scientist) |
| soft3 | 14.23 | not a cut (pan right, guard leaves frame) |
| soft4 | 15.23 | dissolve end (pink door -> cell block) |
| soft5 | 19.47 | not a cut (fast push-in on scientist's face, big zoom) |
| soft6 | 22.13 | dissolve end (scientist -> guards/inmate) |
| soft7 | 23.50 | object-wipe (guard head covers lens) = hidden cut / fast pan into cell |
| soft8 | 24.40 | not a cut (dolly-in + tilt in cell) |
| soft9 | 28.80 | dissolve end (pink cell -> hall) |
| soft10 | 30.47 | dissolve ~8 fr (hall -> day-room) |
| soft11 | 38.33 | not a cut (crane/tilt-up, characters shrink) |
| soft12 | 38.87 | fly-through ceiling (strongest score 1.28; camera passes through roof into sky) |
| soft13 | 41.40 | not a cut (aerial descent + tilt to horizon) |
| soft14 | 43.13 | fly-through skylight/glass (aerial -> night booth) |
| soft15 | 44.17 | not a cut (push-in to guard booth) |
| soft16 | 44.47 | not a cut (same push-in) |
| soft17 | 45.27 | not a cut (continued push-in/zoom to guard) |
| soft18 | 51.63 | not a cut (explosion + camera pull-out through door) |
| soft19 | 55.20 | not a cut (scientist exits, camera push-in, debris burst) |
| soft20 | 57.43 | dissolve end (cell wreck -> knitting cell) |
| soft21 | 64.63 | not a cut (rage pulse: red veins overlay + pulse ring, face change) |

## 3. Light on characters
- Characters take the scene colour grade: pink cell tints skin pink (scientist 10.0-11.0 pinkish), blue hall tints skin grey-blue (guards, scientist 15-23 s), night booth guard turns periwinkle-blue (44-46 s); at 52-57 s guard/scientist are blue-lilac with pink bounce on the side facing the wrecked cell.
- Rim light: pink/lilac rim on guard's right edge at 52-55 s; weak elsewhere.
- Cel shadow on body: none (flat fills), but soft grey gradient on faces/bodies in the blue hall (shading by lighting, e.g. 15-19 s).
- Cast shadows: YES in several scenes: long dark shadows of scientist on wall/floor 20.6-21.9 s, guards' shadows on hall floor 22-23.4, striped window-light shadows across table characters 30.6-38 s. Contact shadow under feet usually present in hall scenes; pink cell scenes show faint floor shadows.

## 4. Outline
- Characters: pure-black, thick (stat ~3.6 px @1080; thick relative to head; heavier on close-ups, e.g. 63-65 s).
- 3D environment/props: no outline; props handled by characters (stopwatch, paint tin, knitting needles) carry character-style outline only when held/animated.

## 5. Palette & lighting of the world
- Hot-pink / magenta cell (8-11, 23-28, 46-52, 57-65) vs cold teal-blue hall (0-3, 11-23, 28-30, 52-57): the video's core warm/cool (pink vs blue) contrast.
- Lab: warm wood bench, green cutting mat, window light. Day-room 30.5-38.8: saturated blue with white light shafts, high brightness. Aerial: bright yellow-green fields, white clouds, blue sky. Night booth 43-46: dark royal blue with warm orange-lit desk.
- Light sources: barred window light cones (pink beam 46.6-50), ceiling fluorescents, lamp over desk, window shafts in day-room. Volumetric: light shafts in cell and day-room; haze in aerial. DoF: strong background blur in day-room (30.6-38 s), moderate in lab (5.5-6 s); others sharp.
- Stats: brightness mean 56 (brighter than video 07's 45), saturation mean 38 (vs 49), edge density 4.5 (vs 8.2).

## 6. Effects
- Bloom/glow: white-out burst at 50.2-50.4 (window glow), magenta glow of the door 51.5-57, lamp glow in night booth.
- Particles: cubic pink debris + dust cloud 51.5-57; flying chips at 25.4-26 (floor cracks with red glow); small shards 27.8-28.5 (pink dots).
- Red vein/tattoo-line overlays on character 26.3-28.5 (and 64.6-65.2, rage); circular shock ring at 27.2 and 64.6.
- Radial tick marks around prisoner 50.6-51.2 (speed/shock lines).
- Motion blur: aerial fly-over 39-41; scientist whoosh at 52.3/55.0.
- Emoji/icons: none; screen shake: none noted; flash frames: one bloom-white (50.2-50.4), no full white frame.
- Dissolves show strong double exposure (e.g. 11.3-11.5 scientist face over hall).

## 7. Subtitles
- 1-3 words, mean ~1.7 (e.g. "They", "painted", "the whole thing", "300 lbs", "of tattoos,", "at 15", "minutes,"); change every ~0.25-0.5 s.
- Position: centred, ~0.70 of frame height, constant in all 16 shots.
- Colour: white, heavy black outline, bold rounded sans; no highlight colour on key words seen.
- Size: small (~0.25-0.4 of frame width for "the whole thing"), cap height ~3% of frame height.
- Animation: hard word swap, no pop/scale visible.

## 8. Faces
Guard: smug/sly (0-2), amused laughing mouth (12-14), stern/frown (52-56), exasperated (55-57). Scientist: deadpan (4-5), half-lidded smug (10-11), smirk with brow raise (19.0-19.6), neutral hand-on-hip (52-55), knit-calm smile (57.3-63.2), annoyed, snarl with clenched teeth (64.0-64.5), rage grin with flexed arms (64.6-65.2). Inmate/prisoner: neutral (17), cocky smile (25.3-26.3), grimace-neutral under tattoo veins (26.3-28.5), calm shut-eye smile after turning white (29.7-30.3), content eyes-shut smile at arm-wrestle (31-35), confused/sad (35.3-38), worried (47-48.5), wide-eyed panic with glasses-like eyes (48.6-49.3), irritated (49.4-50), screaming (50.4-51.5). Face change every ~0.5-1.0 s in close-ups; wide shots hold one face.

## 9. Totals
- Distinct shots: 16.
- Boundaries (15): 9 dissolves (~6-10 frames, 0.2-0.33 s each: 3.55, 8.15, 11.3, 15.0, 20.4, 22.0, 28.6, 30.45, 57.3), 1 hard/jump cut (34.80), 1 object-wipe (23.5), 3 fly-/zoom-through-object (38.8 ceiling, 43.1 skylight, 46.4 monitor), 1 continuous pull-out burst (51.5). Flash/white-frame transitions: 0 (one bloom flash mid-shot at 50.3). Match cuts: 0 true.
- Machine count 30 detections (8 hard + 22 soft) vs 15 real boundaries: ~15 detections were camera moves, expression changes, or double-counts of one dissolve.
- Shots with camera moving: 13/16 (81%); static-ish: shots 6, 9, 10.
- Distinct settings: 8 (cell wall painting, paint lab, pink cell, guard desk/common hall, cell-block corridor, day-room arm-wrestle, aerial countryside/prison exterior, night guard booth); knitting cell counts as pink cell.
- Max characters in one frame: 4 (22.1-23.4 and 30.6-38.0).
- First establishing shot: 3.55 s (cell wall + poster; no true wide until 8.2 s pink cell).
- Longest shot: 7.9 s (shot 16, 57.35-65.23, includes the VFX pulse at 64.63 detected as soft21); machine max 7.2.

## Style fingerprint
1. Flat comic characters with heavy pure-black outlines composited into a clean, outline-free 3D prison world; characters take pink/blue colour grade and cast real shadows in hall scenes.
2. Colour-story video: hot-pink cells versus icy blue prison; saturation lower (38) and brightness higher (56) than video 07.
3. Transitions: 9 of 15 are 6-10 frame dissolves; remaining are 3 fly-/zoom-through-object (ceiling, skylight, monitor), 1 object-wipe, 1 jump cut; no flashes.
4. Camera: ~80% of shots move (push-ins to close-ups, crane, aerial descent); slower than video 07 (193 vs 474 px/s).
5. Captions: word-by-word white bold 1-3 words at ~0.70 height, black outline, no highlight colour; punchline VFX = red veins/cracks and pink debris explosion.
