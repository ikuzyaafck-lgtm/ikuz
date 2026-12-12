# 07_This_Shape_Saved_Roller_Coasters — contact-sheet review

Source: 32 sheets (0-63.17 s, 1895 frames @30fps) all viewed in order. Note: thumbnails are small, so shadow/rim observations are best-effort.
Machine stats (summary.json): 2 hard + 26 soft detections, mean shot length 2.18 s (median 1.57), zoom_frames_frac 0.82, pan_frames_frac 0.75, static_frac 0.08, outline ~3.6 px @1080.

## 1. Shot list

| # | start s | end s | setting | chars on screen | camera | ends with |
|---|---|---|---|---|---|---|
| 1 | 0.00 | 2.63 | day, coaster track + green fields; builder (red cap) hammering a track, then he shrinks away and a coaster loop appears | 1 (0-1.0), then 0 | pull-out / fly-back then tilt-up to loop (fast, continuous) | dissolve ~10 fr (2.60-2.97) |
| 2 | 2.67 | 7.00 | day, wooden coaster tower/platform, builder stands on scaffold then big close-up holding wooden tool-box (smile -> smug) | 1 | fly-up/fly-past scaffold (2.97-3.9), then push-in to close-up (4.9-5.6), static close-up 5.6-6.7 | dissolve ~12 fr (6.77-7.17) |
| 3 | 7.00 | 9.83 | day, grass field, ghost-white loop, blackboard + rival (dark hair, beige coat) | 1 (rival; builder not visible) | near-static, slight push/parallax | dissolve ~10 fr (9.80-10.17) |
| 4 | 10.00 | 16.10 | night, "OPENING TOMORROW" banner, coaster station platform, red test cart arriving; builder tiny then big in front of tree stump (15.0+) | 1 | slow push-in (10-13), then handheld-like swing/zoom to builder (13.3-15.0), static-ish 15-16 | dissolve ~8 fr (16.07-16.23) |
| 5 | 16.10 | 18.97 | night, huge moon, glowing orange coaster light-trails, field | 1 (tiny, 16.3-17.2) | forward fly / tilt-up to loop | hard cut at ~19.0 (not in cuts.csv; scene jumps 18.97->19.00) |
| 6 | 19.00 | 21.00 | night, moon, builder on pole-lit platform | 1 | push-in (character grows 19.0-20.0), static 20-21 | hard cut (cut hard0 21.00) |
| 7 | 21.00 | 22.20 | night, rival at tripod with lantern + ring | 1 | slight push-in / static | dissolve ~8 fr (22.13-22.30) |
| 8 | 22.30 | 28.60 | night field: builder + rival sneaking, cranking loop, loop rises, rival close | 2 (22.3-26.7), 1 (26.7-28) | static wide (22.3-23.9), pull-back/tilt-up as loop rises (24-26), push-in on rival (26.7-28) | dissolve ~8 fr (28.5-28.8) |
| 9 | 28.70 | 31.55 | day, amusement park, red carpet, rival + child with balloon | 2 | push-in then tilt/track along carpet | dissolve ~8 fr (31.5-31.7) |
| 10 | 31.60 | 34.00 | day, coaster cart on station, rival + crowd on cart, builder at front | 6 (rival, builder, ~4 small crowd heads) | slow push, slight handheld | dissolve ~9 fr (33.9-34.2) |
| 11a | 34.10 | 35.10 | day, front of red cart, builder sitting | 1 | static / slow drift | short dissolve ~3 fr (35.13) |
| 11b | 35.13 | 36.30 | day, cart climbing lift hill, aerial view | 1 | tracking + roll/tilt (cart tips over) | fast roll/tilt exit (character leaves frame at 36.3), no clean cut |
| 12 | 36.30 | 41.30 | day, POV over cart rim on first hill, tall skinny loop ahead | 0 | slow forward/downward drift + tilt (shake-free) | dissolve ~9 fr (41.2-41.5) |
| 13 | 41.40 | 44.30 | day, hairpin road, teal vintage car with sign | 1 (inside car, tiny) | push-in/zoom to car 43.1+ | very short dissolve ~4 fr (44.23-44.37) |
| 14 | 44.40 | 46.10 | day, red hot-rod cart sliding in dust and flipping on hill | 1 (barely visible) | tracking handheld-style follow | dissolve ~9 fr (46.0-46.3) |
| 15 | 46.30 | 52.30 | day, grass field, white loop and coaster, cart enters 50.3 | 0 | static 46.3-48.6, then push-in / orbit / tilt on loop (48.6-52) | dissolve ~9 fr (52.2-52.5) |
| 16 | 52.40 | 59.20 | day, tall black loop, red cart climbs; builder inside cart upside-down (56.7-58) | 1 | tracking + tilt-up following cart, camera rolls | fast tilt-down / whip (59.0-59.3, soft23); not a clean cut |
| 17 | 59.20 | 63.17 | day, far horizon with blue tower, explosion/mushroom cloud 61.1+, builder in cart foreground 61.4+ | 1 | static far-field, then slight push; cart/builder enter foreground | end of video |

(18 shots counting 11a/11b separately.)

## 2. Every cut in cuts.csv classified

| id | t (s) | classification |
|---|---|---|
| hard0 | 21.00 | TRUE hard cut (night builder -> rival with tripod) |
| hard1 | 44.27 | dissolve (very short, ~4 fr) car-front -> red hot rod; effectively a dip-dissolve cut |
| soft0 | 2.93 | dissolve ~10 fr (loop -> scaffold tower) |
| soft1 | 3.63 | not a cut (fast fly-past of scaffold, camera move) |
| soft2 | 5.30 | not a cut (fast push-in on builder) |
| soft3 | 6.33 | not a cut (expression change smile -> smug, head tilt) |
| soft4 | 7.03 | dissolve ~12 fr (builder close-up -> rival field) |
| soft5 | 10.13 | dissolve ~10 fr (field -> night banner) |
| soft6 | 13.93 | not a cut (fast camera swing/zoom toward builder) |
| soft7 | 16.20 | dissolve ~8 fr (builder -> moon night) |
| soft8 | 19.43 | not a cut (push-in/pan; the real hard cut is ~0.4 s earlier at 19.0, undetected) |
| soft9 | 22.30 | dissolve ~8 fr (tripod rival -> wide night) |
| soft10 | 28.73 | dissolve ~8 fr (night loop -> day park) |
| soft11 | 31.73 | dissolve ~8 fr (park -> cart) |
| soft12 | 34.13 | dissolve ~9 fr (cart crowd -> builder in cart) |
| soft13 | 34.83 | not a cut (expression change/head drop) |
| soft14 | 35.27 | short dissolve ~3 fr at 35.13 + camera move (aerial begins) -> weak cut / dissolve |
| soft15 | 35.80 | not a cut (cart tilting, fast move) |
| soft16 | 36.50 | fast roll/tilt exit (character falls out of frame), not a clean cut |
| soft17 | 41.50 | dissolve ~9 fr (tower POV -> road) |
| soft18 | 43.33 | not a cut (car zoom/camera swing) |
| soft19 | 45.23 | not a cut (car flip, fast move + dust) |
| soft20 | 46.27 | dissolve ~9 fr (hot rod -> field loop) |
| soft21 | 52.47 | dissolve ~9 fr (field -> tall loop) |
| soft22 | 58.17 | not a cut (fast camera tilt/roll on cart) |
| soft23 | 59.20 | whip-tilt down / hidden transition (loop falls out of frame to horizon) |
| soft24 | 61.33 | not a cut (explosion fireball growth, near-white glare 61.2-61.4) |
| soft25 | 61.70 | not a cut (builder/cart pushing into foreground over the explosion) |

## 3. Light on characters
- Day scenes: characters are flat-coloured, no obvious tint; builder's yellow jacket/blue overalls constant.
- Night scenes (10-28 s): characters are tinted dark blue/purple and darker (e.g. rival at 27-28 s is violet-grey; builder at 19.7 blue), warm lamp light visible on rival at 21 s (tripod lantern, beige glow). So characters ARE shaded/tinted by scene grade.
- Rim light: faint bluish edge on rival at 27 s, not clearly seen elsewhere.
- Cel shadow on body: none visible (flat fills).
- Cast/contact shadow on ground: not reliably visible; characters mostly look pasted; a faint dark patch under rival at 8-9 s. Treat as none/very weak.

## 4. Outline
- Characters: pure-black, thick outline (stat ~3.6 px @1080; roughly 1/20-1/25 of head diameter in close-ups, thick vs thumbnails).
- 3D environment/props: NO black outline (naturalistic render); coaster tracks are naturally dark but unoutlined. Exception: wooden tool-box/hammer held by builder carry a character-style dark outline.

## 5. Palette & world lighting
- Day: saturated sky blue + bright grass green, orange-red dirt, white loop; clean sun-lit look, soft haze toward horizon (46-63 s), cool blue/green with warm red accents (cart, carpet).
- Night (10-28 s): deep navy/indigo, huge cyan-white moon (bloom), warm orange lamp pools and orange light-trail tracks, blue fog. Strong warm/cool contrast.
- Park (28.7-31.5): saturated blue sky, bright red carpet, yellow/red booths and balloon.
- Light sources visible: moon, lanterns, string lights on loop, banner floodlight, sun glare (36.5-37 s lens-whiteout at top of frame).
- Volumetric/fog: mild haze; no god-rays. DoF: slight blur only on far background (park, hills); mostly deep focus.
- Mean brightness 45 (dark overall), saturation 49.

## 6. Effects
- Bloom/glow: moon, lamps, orange light trails (16-18 s), orange glow tracing coaster (55-57 s).
- Particles: sparks/embers on stump at 15.1-15.7 s; dust/smoke on car 44.9-45.5; confetti on red carpet 28.8-29.5; falling debris at 45 s.
- Motion blur: on car flip, cart motion.
- Big VFX: explosion + mushroom cloud 61.07-63.17 (near-white 61.2-61.4, ~0.3 s flash).
- Dizzy stars/line above builder at 57.0-57.8; emoji/icons: none; speed lines: none; screen shake: none visible; impact frame: none besides explosion.
- Ghost/double exposure during dissolves (e.g. banner overlay at 9.9-10.2).

## 7. Subtitles
- 1-3 words per caption (typical 2; examples "He", "bent", "the night", "it cost him", "a soda can.").  ~ 1 word change every ~0.25-0.4 s (word-by-word karaoke style).
- Position: horizontally centred, ~0.69-0.71 of frame height (constant across scenes).
- Colour: white, heavy black outline/shadow, bold rounded sans; no highlight colour on key words seen.
- Size: small; longest ("everything.") ~0.4 of frame width, cap-height ~3% of frame height.
- Animation: hard word swap, no pop/scale detectable at thumbnail rate.

## 8. Faces
Builder: broad smile (4.9-6.2), smug half-lidded (6.3-6.9), frown/worry with wide round eyes (13.7-14.5), angry brow (14.7-15.3), spiral/dizzy eyes (15.5-16.0), cheeky grin (19.8), deadpan "not really" (20.0-20.9), content closed-eye smile in cart (35.4-36.3), dizzy/queasy with stars (57.0-57.9), smirk (62.5-63.2). Rival: smirk (8-10), scowling squint (21-21.5), laughing open mouth (21.6-22.1), angry/gloat (26.6-28), smile-with-fist raised (33.4-33.9). Face change every ~0.6-1.0 s in close-ups; characters in wide shots keep one face.

## 9. Totals
- Distinct shots: 17 (18 with 11a/11b).
- Real transitions (17 boundaries): 13 dissolves (~8-12 frames, 0.27-0.40 s; two short at 3-5 fr), 2 hard cuts (19.0 undetected, 21.00), 2 fast-move exits (36.3 roll, 59.2 tilt-whip). Flash/white frames: 0 (explosion only). Match cuts: 0.
- Dissolve share: 76% of boundaries. Machine count 28 vs real 17 -> 13 detections were camera moves or expression changes (soft1,2,3,6,8,13,15,18,19,22,24,25 and part of 16).
- Shots with camera moving: ~16/18 (89%); static-ish: shot 3 and 7.
- Distinct settings: 7 (day track/tower, day grass loop field, night banner/platform, night moon field, day park, coaster cart/hill POV, road/car).
- Max characters in one frame: 6 (31.6-34 s on the cart).
- First establishing shot: 2.63 s (shot 1, no establishing wide; opens on builder at 0.0). First wide scene with environment: 1.3-2.6 s loop.
- Brightness mean 45, p90 58; mean shot len 2.2 s; transitions per 10 s: 4.4 (machine).

## Style fingerprint
1. Flat comic characters with thick pure-black outlines pasted into a clean, outline-free 3D theme-park render (Planet Coaster look), characters tinted/darkened at night but with no cast shadow.
2. Constant camera motion (fly-over/push-in/pull-out/tilt) in ~90% of shots, shots ~2 s average, 6.4 s max.
3. Dissolves of ~8-12 frames dominate transitions (~13 of 17); hard cuts are rare (2); no flash frames until a single explosion finale.
4. Night sequences: navy world, bloomed cyan moon, orange light trails; day: saturated blue/green with red accents.
5. Word-by-word white bold captions, 1-3 words, ~0.7 of frame height, black outline, no colour highlight; occasional big VFX gag (mushroom cloud) as punchline.
