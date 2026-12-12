# 13_Why_the_Second_Draw_Always_Wins — contact-sheet review

Duration 56.07 s (1682 frames, 30 fps). All 29 sheets (s00 000s ... s28 056s) read in order. Last sheet holds only 2 frames (56.00, 56.03). Times are read from thumbnails (resolution 1/30 s); "~" = approximate.

Characters: Eddie (cowboy, tan hat, brown vest + teal shirt, mustache, frown), the Gunslinger (black hat, red shirt, stick legs), plus later a hooded top-hat poker player (red shirt), two poker opponents (purple, yellow), and a green-headband operator in red uniform.

## 1. Shot list

| # | start s | end s | setting | chars | camera | ends with |
|---|---|---|---|---|---|---|
| 1 | 0.00 | 0.67 | sunny desert street, Western town | 1 (gunslinger firing big gun) | near static, tiny sway | hard cut (0.67) |
| 2 | 0.67 | 0.77 | same street, low angle up the gun barrel, muzzle flame | 1 | static low angle | dissolve ~4 f (0.77-0.83) |
| 3 | 0.80 | 2.85 | same street, bullet POV | 1 far (Eddie) | tracking/dolly with bullet, then dolly toward Eddie; speed lines + radial blur 1.10-1.30 | fast zoom/tilt past Eddie's face to holster (2.83-2.97) |
| 4 | 3.00 | 5.63 | street | 1 (Eddie) | holster close-up static 3.0-4.0, tilt up to face 4.0-4.67, pull-out to wide 4.67-5.6 | hard cut (undetected by csv, 5.63->5.67) |
| 5 | 5.67 | 8.40 | street wide | 2 (gunslinger large foreground, Eddie tiny far) | slow handheld-ish pan R / drift, gunslinger exits left ~7.3 | zoom-in dissolve ~6 f (8.40-8.57) |
| 6 | 8.57 | 10.00 | street | 1 (Eddie belly -> face) | tilt up/push (belly 8.6, face 9.4-9.97) | hard cut (undetected, 9.97->10.00 jump from huge face to small) |
| 7 | 10.00 | 13.60 | street, red barn | 1 (Eddie) | near static, tiny sway | dissolve ~6 f (13.60-13.77) |
| 8 | 13.77 | 14.33 | street | 1 (gunslinger, gold flame aura) | slight push-in | crash zoom / hard cut (14.33) |
| 9 | 14.33 | 16.87 | street | 1 | holster extreme close-up (sparkle ring 14.50-14.63), fast tilt-up 15.03-15.20 to shocked face, then static medium | smooth camera swing (16.87->16.90) |
| 10 | 16.90 | 20.83 | street ground level | 1 (collapsed gunslinger; Eddie tiny 17-19) | camera drops to ground, face-plant 17.2-17.6, dust, slow drift/tilt down to top-down on face + gun by 20.0 | dissolve ~10 f (20.83-21.20) |
| 11 | 21.20 | 25.60 | saloon porch, dusk-ish red wall | 2 (Eddie with beer, small pal behind; 2-3 by 23.5) | lateral tracking following Eddie's walk | dissolve ~7 f (25.60-25.83) |
| 12 | 25.67 | 27.97 | sunset street, long shadows | 3-5 riders on horses arriving | static low/dolly, dust | possibly continuous into 13 (27.97->28.00 slightly closer) |
| 13 | 28.00 | 31.10 | sunset street | ~6-8 (red gunman, blue, riders, falling men) | slow dolly + Dutch tilt rotating 29.6-31.0 | dissolve ~6 f (31.10-31.27) |
| 14 | 31.27 | 36.70 | "PHOTOGRAPHS" storefront, golden hour | 2 (red tongue-out guy, Eddie) | slow push-in (zoom to larger from 35.0) | dissolve ~6 f (36.70-36.90) |
| 15 | 36.90 | 40.43 | poker saloon, dark red/orange | 1 -> 3 (top hat man; purple + yellow players enter 37.3) | pan R (37.3-37.9), pan back L 38.6-39.0, push-in | whip-like swing/pull back (40.43-40.50) |
| 16 | 40.47 | 44.60 | poker saloon, high wide angle -> face | 3 | swing to wide (40.5-41.0), static high angle 41-42.3, push-in on his face 42.3-44.5 reaching pupil | zoom-through pupil (44.1-44.65, ~15 f) |
| 17 | 44.65 | 49.77 | (a) scope/porthole view of desert street (44.65-45.4); (b) teal-wood telegraph room, 2 portholes | 1 far (Eddie) then 1 (green headband operator) | pull-back reveal (45.4-46.0), tilt to window (47.0), drift/close-up on operator | hard cut to rotated frame (49.77) |
| 18 | 49.77 | 51.03 | same room, dutch tilt, porthole shows dust cloud | 1 | static | dissolve ~9 f (51.00-51.30) |
| 19 | 51.30 | 54.10 | same room, now cold blue night, light shaft through porthole | 0 (empty desk) | pull-out to 2 portholes 51.6-52.9, push back in 53.0-54.0 | zoom-through porthole circle (54.10-54.33) |
| 20 | 54.13 | 54.33 | transition shot: circle expands past frame | 2 | fly-through | -> shot 21 |
| 21 | 54.33 | 56.07 (end) | night street, blue storefront | 2 (gunslinger small L, Eddie big R) | static | video end (no outro frame; last frames 56.00-56.03) |

(Shots 20/21 as separate rows: 20 is a 0.2 s zoom-through transition, so effective count of "real" shots = 20.)

## 2. cuts.csv classification

| id | t | verdict |
|---|---|---|
| hard0 | 0.667 | TRUE hard cut (shot 1 -> gun-flame low angle) |
| soft0 | 1.300 | not a cut: speed-line/radial-blur burst on bullet ends (1.10-1.30) |
| soft1 | 2.800 | not a cut: fast dolly into Eddie's face (face fills frame) |
| soft2 | 4.400 | not a cut: tilt up from holster to face |
| hard1 | 8.533 | not a hard cut: zoom-in dissolve (~6 f, 8.40-8.57) Eddie wide -> belly |
| soft3 | 9.700 | not a cut: tilt/push to face + expression change; real undetected hard cut is at 10.00 |
| hard2 | 14.333 | crash zoom, 2-3 f jump gunslinger -> holster; functionally a hard cut |
| soft4 | 14.067 | not a cut: gold aura sparkle + eyes glint |
| hard3 | 15.067 | not a cut: very fast tilt up (belly slides down, face enters) |
| soft5 | 15.767 | not a cut: fast pull/drop of face, aura flares |
| soft6 | 17.033 | not a cut: gunslinger falling forward (fast body move) |
| soft7 | 20.000 | not a cut: camera tilts to top-down, eye changes to black blob |
| soft8 | 21.167 | dissolve (end of ~10 f dissolve) to saloon porch |
| soft9 | 25.800 | dissolve (end of ~7 f) saloon -> sunset riders |
| soft10 | 31.267 | dissolve (end of ~6 f) -> Photographs street |
| soft11 | 35.633 | not a cut: push-in + sweat-drop/expression changes |
| soft12 | 36.900 | dissolve (end of ~6 f) -> poker saloon |
| soft13 | 37.367 | not a cut: pan R reveals other players (red char exits, purple enters) |
| soft14 | 39.133 | not a cut: camera swing, phone glow |
| soft15 | 40.500 | not a cut: fast swing/pull back to wide (whip-like) |
| soft16 | 44.100 | zoom-through (push into pupil, black disc fills frame) |
| soft17 | 44.800 | dark pupil -> scope view fade (~4 f) = end of zoom-through |
| soft18 | 45.500 | not a cut: pull-back reveals room around portholes; Eddie enters |
| soft19 | 47.467 | not a cut: camera swings to operator at window |
| soft20 | 48.633 | not a cut: camera shift + expression change |
| hard4 | 49.767 | TRUE hard cut (operator upright -> rotated/dutch face, dust in porthole) |
| soft21 | 51.200 | dissolve (mid of ~9 f warm -> blue) |
| soft22 | 53.333 | not a cut: push-in toward porthole |
| hard5 | 54.133 | not a cut: zoom-through porthole (circle expanding) |
| hard6 | 54.300 | not a cut: same zoom-through, ring leaves frame |

Real hard cuts: 0.67, 5.63 (undetected), 10.00 (undetected), 14.33 (crash zoom), 49.77 = 5 (3 detected + 2 manual). Dissolves ~6-10 f: 0.77, 8.40, 13.60, 20.83, 25.60, 31.10, 36.70, 51.00 = 8. Zoom-through (object/pupil/porthole): 44.1, 54.10 = 2. Whip/swing: 40.43. No white flash frames; no match cut.

## 3. Light on characters
- Characters sit in the 3D scenes with soft tint: blue-violet drop shadow on sand beneath gunslinger/Eddie (0-8 s, 15-18 s), shadow shape follows body (cast shadow on ground yes; contact shadow yes). At sunset (25.7-31) the whole crowd carries long blue shadows toward camera and rim-orange backlight; horse silhouettes darken but cartoon riders stay clearly lit.
- No hard cel-shadow on bodies; shading is flat-colour with a very gentle gradient. Faces remain bright cream in the dark poker saloon (36.9-44.6) with warm orange/red room tint only on shirts and edges.
- Night scenes (51-56): characters take a slight blue cast, shirt stays saturated red; no clear rim light except gold aura (14-17) which is an effect, not scene light.

## 4. Outline
- Characters only: pure black, thick-ish (about 1/25 of head width, medium-thick, consistent through zoom; at extreme close-ups 44.0-44.5 the eye rings become very thick).
- Props that are cartoon (bullet 1.5-2.0, guns, hats, phone) carry black outline; 3D environment (buildings, sand, horses?) has none and is painted/textured (horses are dark silhouettes at sunset, no clear outline).

## 5. Palette and lighting of the world
- Desert street 0-21 s: saturated cyan-blue sky, tan sand, blue + brick-red wooden buildings; warm/cool contrast strong; midday sun (hard blue shadows). Distant pink mesas, wires. Depth haze mild. Background DOF blur: moderate-to-strong in wide shots (5-8 s, far buildings soft), none in close-ups.
- Saloon porch 21-25.6: dark red/purple walls, wood posts, orange sand; low-key dusk look.
- Sunset 25.7-31: orange gold (sun low, glowing haze), blue-purple sky/shadows; volumetric dust/god-ray feel; strongest warm/cool pair in the film.
- Photographs street 31-36.7: golden-hour orange ground, blue-violet building; shallow DOF on background (building sign blurry).
- Poker saloon 36.9-44.6: deep red/brown wood, small string lights (orange dots) and blue windows; dark vignette; DOF blur in background strong.
- Telegraph room 45.4-51: teal green walls, wooden orange frames, warm lamp; then cold navy blue with light shaft (51.3-54, volumetric shaft yes).
- Night street 54.3-56: deep ultramarine, building lit blue, sodium-orange ground; time of day night.

## 6. Effects
- Muzzle flame + glow (0.67-1.0), speed lines + radial blur on bullet (1.10-1.30), bloom around gold aura (14.0-16.9), gold flame columns/sparks, ring flash sparkle at holster (14.50-14.63), dust puffs on collapse (17.2-19), hat flying, shock lines, sweat-drops, dust particles in sunset, glow on phone (39.3-40), bloom on telegraph lamp, orange spark at 47.9-48.0, small muzzle flash at 55.03-55.10, vignette in dark scenes. No screen shake, no emoji, no impact white frames. Motion blur on fast moves yes (14.37-15.1).

## 7. Subtitles
- 1-3 words per caption (typical 1-2; max 3 like "at his gun."), switching every ~0.2-0.6 s (median ~0.35 s).
- Position: horizontally centered, vertical ~0.70-0.73 of frame height (moves slightly to ~0.60-0.75 for a few; held roughly constant).
- Colour white, bold sans, black outline/shadow; no key-word colour highlights seen; size small: cap height ~1.3-1.5% of frame height, one word ~10-20% of frame width. No visible pop/scale animation (word swaps).

## 8. Faces
Gunslinger: smug glare (0-0.7), shocked wide-eyed gritted-teeth with sweat-drops (14-17), dazed/spiral/black-blob eye, knocked-out eyes (17.2-21), tongue-out goofy (31.3-35), blush/sweat-drop (35+), smirk (poker 36.9-40), shock/grin (43). Eddie: stoic frown with mustache (almost whole video), exasperated, wide-eye (35+), pale scared (36.7-38). Operator: deadpan, buck-teeth grin, smirk, dizzy. Poker opponents: stoic, shocked mouth. Changes every ~0.5-1.0 s in expressive passages; Eddie holds one face 3-4 s.

## 9. Totals
- Distinct shots: ~20 real (+0.2 s transition shot) / 21 listed; shot length mean ~2.7 s by my count (csv mean 1.8 s counts transitions).
- Real cuts: hard cut 5 (3 detected, 2 manual), dissolve 8, zoom-through 2 (pupil, porthole), whip/swing 1, crash zoom 1 (counted among hard), flash 0.
- Camera moving: ~15 of 21 shots (~71%); static shots: 1, 2, 7, 18, 21 (+ near-static 12).
- Distinct settings: 8 (desert street, saloon porch, sunset street, photo street, poker saloon, scope view [same desert], telegraph room warm, telegraph room blue night, night street) = 8 distinct + 1 reuse.
- Max characters in one frame: ~7-8 (28.0-29.0 sunset standoff).
- First establishing shot: street wide shot at 4.67-5.6 (~3.7 s incl. holster); first shot (gunslinger) lasts 0.67 s; true wide establishing arrives by 4.7 s. Opening is a hook (gun firing at 0.0).

## Style fingerprint (5 lines)
1. Flat 2D black-outlined stick-leg characters (no env outline) in a glossy painted 3D set with strong blue/orange colour contrast and gradient skies.
2. Constantly moving virtual camera (zoom-ins, tilts, tracking), ~5.3 transitions per 10 s; mostly dissolves + occasional crash zooms and zoom-through (pupil, porthole).
3. Characters carry blue cast shadows on the ground but only mild scene tint; dark scenes keep faces bright.
4. Effects are sparing but punchy: gold aura bloom, radial speed lines, dust, a single flash; no shake.
5. Tiny bold white 1-3 word captions with black outline at ~0.71 height, swapped every ~0.35 s, no colour highlight.
