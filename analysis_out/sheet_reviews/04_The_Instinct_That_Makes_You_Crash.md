# 04_The_Instinct_That_Makes_You_Crash - contact-sheet review

Duration 59.43 s (1783 frames @30 fps), 30 sheets (s00..s29) all read in order. Machine metrics: 14 hard + 22 soft detections (6.1 per 10 s), mean shot length 1.61 s (detector), static_frac 4.2 %, brightness mean 46/255 (median 50, p10 23 / p90 62: day shots bright, night shots dark), saturation mean 28.5, outline ~7.2 px @1080 (characters are larger in frame than in video 03).

## 1. Shot list (judged by eye)

| # | start s | end s | setting | chars | camera | how it ENDS |
|---|---|---|---|---|---|---|
| 1 | 0.00 | 9.40 | sunny roadside meadow: red-cap man plants a tree (0-1.0), tree grows time-lapse, car crashes into it (2.4-4.3), fast crane-up/pull-back to aerial of straight road through wheat, descending dolly toward tree (7.9-9.4) | 1 -> 0 | tilt-up, crane-up, fast pull-out, then push-in/descent (constantly moving) | dissolve ~5 frames (9.40-9.50) |
| 2 | 9.43 | 12.07 | tree trunk + "DAYS SINCE LAST CRASH 7" sign, blue car hits tree (10.4-11.0), sign flips to 0 | 0 | tracking/ tilt-up along trunk | dissolve ~4 frames (12.10-12.23) |
| 3 | 12.23 | 17.17 | same tree: worker on ladder nails up neon arrow sign "HIT THIS TREE", red-cap man arrives; sky turns dusk (14.7-16.9), orange + teal cars crash | 3 | pan down + slow push-in, then static | dissolve ~4 frames (17.20-17.30) |
| 4 | 17.30 | 21.90 | tow-truck ("TREE TOWING, CASH ONLY") parks, driver sets lawn chair, money bills rain on him | 1 | tracking along truck, pan, fast push-in on man | quick dissolve ~2-3 frames (21.90-21.97) |
| 5 | 21.97 | 22.87 | sheriff's office wall + sheriff dozing in cruiser ("z") | 1 | near static | hard cut |
| 6 | 22.90 | 24.37 | rear view of cruiser driving down town road, smoke stack in distance | 0 (1 hidden) | tracking follow (chase cam) | hard cut |
| 7 | 24.40 | 27.13 | cruiser beside "YOUR SPEED 15" sign + walker; fast push-in to sheriff's face (25.4-26.0) | 2 | lateral tracking then zoom/push-in to close-up | hard cut |
| 8 | 27.17 | 28.63 | tree w/ neon arrow, cruiser crosses frame and slams into it | 0 (1 inside car) | static wide / slight drift | hard cut |
| 9 | 28.67 | 31.23 | sheriff climbs out, turns furious, grabs axe, lightning/debris | 1 | handheld, push-in, dutch tilt/roll (30.0-30.9) | hard cut |
| 10 | 31.27 | 35.60 | low angle: sheriff chops tree (lightning 31.5-31.9), tree flies up, white vortex ring and blue-sky hole, tow-truck man in chair watches and tips over | 2-3 | tilt-up to sky then tilt-down (rotational/low orbit) | hard cut |
| 11 | 35.63 | 37.37 | garage: wrecked cruiser repaired by mechanic | 1 | static / slow push | hard cut |
| 12 | 37.40 | 40.17 | cruiser drives back out, wheat road | 1 -> 0 | chase camera pulling up/out (crane), banking | hard cut |
| 13 | 40.20 | 43.47 | tree stump with arrow, cruiser plows into stump (41.0), car flips, sheriff face zoom to eye (42.7-43.5) | 1 | lateral tracking then very fast push-in (zoom) | zoom-through into pupil (43.47-43.53) |
| 14 | 43.53 | 45.60 | windshield POV in fog, "TARGET FIXATION" sign grows, wipers | 0 | slow push-in (sign scales) | hard cut |
| 15 | 45.63 | 49.03 | rear/over-the-shoulder view of cruiser on foggy night road, lighthouse glare at horizon | 0 | pull-up/ tracking, slight push | quick dissolve ~2 frames (49.07) |
| 16 | 49.10 | 51.70 | windshield POV, arrow sign glowing ahead, wipers | 0 | push-in (arrow grows) | hard cut |
| 17 | 51.73 | 54.57 | sheriff glowing face close-up in dark car, goggled eyes lit by arrow | 1 | slow push-in/drift | hard cut |
| 18 | 54.60 | 58.43 | windshield POV, arrow rapidly grows, wipers | 0 | push-in/zoom, fast at end | hard cut |
| 19 | 58.47 | 59.43 | night exterior: cruiser hits stump, headlights | 0 | near static, slight shake | end of video |

## 2. Every cut in cuts.csv classified

| id | t | classification |
|---|---|---|
| soft0 | 1.17 | not a cut: tree grows fast + camera tilts up |
| soft1 | 3.73 | not a cut: fast camera tilt-down/pull onto grass during crash |
| soft2 | 5.53 | not a cut: fast crane-up/ pull-out to aerial |
| soft3 | 9.57 | dissolve (9.40-9.50, ~5 f) road -> sign |
| soft4 | 11.10 | not a cut: sign flips to 0 + camera tilt |
| soft5 | 12.27 | end of dissolve (12.10-12.23, ~4 f) sign -> tree worker |
| soft6 | 12.83 | not a cut: fast pan down to road, arrow sign pops in |
| soft7 | 14.03 | not a cut: neon arrow lights up + start of dusk grade |
| soft8 | 14.90 | not a cut: sky/light darkens to dusk |
| soft9 | 17.37 | end of dissolve (17.20-17.30, ~4 f) tree -> tow truck |
| soft10 | 17.83 | not a cut: truck drives past/pan |
| soft11 | 19.33 | not a cut: fast pan/zoom onto chair man |
| hard0 | 21.93 | very short dissolve (~2-3 f) chair man -> sheriff office |
| hard1 | 22.90 | TRUE hard cut |
| hard2 | 24.40 | TRUE hard cut |
| soft12 | 25.80 | not a cut: fast push-in to sheriff's face |
| hard3 | 27.17 | TRUE hard cut |
| soft13 | 28.67 | TRUE hard cut (wide tree shot -> closer angle with sheriff leaving cruiser); detector only scored it soft |
| soft14 | 29.23 | not a cut: sheriff steps forward + face turns red + push-in |
| soft15 | 30.07 | not a cut: camera dutch roll as he grabs the axe |
| hard4 | 31.27 | TRUE hard cut |
| soft16 | 31.93 | not a cut: lightning flash + tree flies up |
| soft17 | 32.50 | not a cut: vortex ring / camera tilt up to sky |
| soft18 | 34.23 | not a cut: chair man tips, camera shift |
| hard5 | 35.63 | TRUE hard cut |
| hard6 | 37.40 | TRUE hard cut |
| soft19 | 38.23 | not a cut: car banks, camera pulls up (fast move) |
| hard7 | 40.20 | TRUE hard cut |
| soft20 | 43.53 | zoom-through (eye pupil -> windshield POV), 43.47-43.53 |
| hard8 | 45.63 | TRUE hard cut |
| hard9 | 47.60 | not a cut: lighthouse glare flash on horizon (brightness spike) |
| hard10 | 49.10 | quick dissolve (~2 f, mix visible at 49.07) -> windshield POV |
| hard11 | 51.73 | TRUE hard cut |
| soft21 | 53.03 | not a cut: face light dims/ colour change |
| hard12 | 54.60 | TRUE hard cut |
| hard13 | 58.47 | TRUE hard cut |

Real transitions: 12 hard cuts (22.90, 24.40, 27.17, 28.67, 31.27, 35.63, 37.40, 40.20, 45.63, 51.73, 54.60, 58.47); 5 dissolves (9.40 ~5f, 12.10 ~4f, 17.20 ~4f, 21.90 ~3f, 49.07 ~2f); 1 zoom-through (43.5); 0 whip pans, 0 flashes, 0 match cuts. 18 transitions; detector's 14 hard + 22 soft = 36 flags, 18 of which are false positives (50 %).

## 3. Light on characters
- Characters are mostly flat-coloured and NOT shaded by scene light in the day scenes (white faces, constant teal/green shirt in sun and shadow).
- Exceptions: dusk 14.7-16.9 (red-cap man and worker get slightly dimmer/darker) and the night car interior 52-54.5 s: sheriff's face is clearly tinted warm orange with a dark vignette (lit by the arrow glow) - the one strong case of colour tint; at 54.6-58 s the dashboard/steering wheel are dark with orange rim from outside light.
- No rim light on characters. No cel shadow on bodies.
- Ground shadow: mostly none; faint dark contact shadow under walking characters on the road (24.5-25.4 s, walker). The standing red-cap man on grass has no clear cast shadow. Props (cars, tree) have full 3D shadows (long tree shadow across wheat 6-9 s).

## 4. Outline
- Black outline on characters only (heads, limbs, glasses, hat); thickness medium-thick, ~1/18-1/25 head diameter (close-ups on sheriff face at 26 s and 43 s show a ~1/20 head-width line). Metric 7.2 px @1080 mean.
- Environment and props (cars, tree, signs, truck, garage) have no outline; the neon arrow and signs are 3D/UI-rendered with glow. Pure black.

## 5. Palette & lighting of the world
- Day (0-31 s, 35-43 s): saturated lime/emerald grass, blue sky with soft cumulus, golden wheat, grey asphalt with yellow centre line, red tow-truck, green+white cruiser, white sheriff cars - warm sunlight with hard long shadows (tree shadow on road ~6-9 s).
- Dusk (14.7-17.2): darker teal-blue, orange headlights/taillights, neon arrow lights ever stronger.
- Vortex scene 32-35 s: stormy grey-brown ring around blue-sky hole with radial light shafts (god rays) - the most volumetric moment.
- Night/fog (43.5-59.4): desaturated blue-grey, thick fog and rain, red taillights, orange lane markings, white lighthouse/ headlight glare (47-48 s), orange-red neon arrow as only warm accent; interior dashboard near black with orange rim.
- Light sources visible: sun (implied by shadows), neon arrow (bulb ring), headlights, taillights, lighthouse, garage ceiling lamps, windshield glow.
- Fog/depth haze: strong in 43.5-49 s and 54.6-58 s, mild aerial haze on the wheat road 5-9 s.
- Depth of field: yes, strong on close-ups (face 43 s, sign 9.5-12 s trunk, background tree leaves at 9-10 s soft); wide views sharp.

## 6. Effects
- Bloom/glow: neon arrow (strong, 13-16 s and 49-58 s), headlights, lighthouse flare, lightning.
- Particles: dust/grass spray on crashes (3.3-4.3 s, 41.0-41.9 s), debris and sparks around chopped tree (30.4-32 s), flying money bills (20.6-21.9 s), rain/ fog droplets and wiper sweeps (43.7-44.3, 51.1-51.6, 52.4-52.9, 55.1-55.6, 58.1-58.4 s).
- Lightning bolts 30.9-31.9 s; vortex cloud ring 32.2-32.6 s.
- Icons: "Z" sleep marks (21.97-22.1 s), "DAYS SINCE LAST CRASH 7 -> 0" counter flip, "TARGET FIXATION" and "YOUR SPEED 15" road signs, red crash/impact sparks. No speed lines, no emoji, no pure white flash frames. Motion blur: light, visible on car passes (3.5-3.7, 41 s). Screen shake: none; slight camera roll at 30.0-30.9 s.
- Colour pop: neon arrow orange/red is the single recurring saturated accent against desaturated fog.

## 7. Subtitles
- 1-3 words per caption (typically 1-2; max "into the stump." 3 words). Roughly 3-3.5 words/s -> new caption every ~0.25-0.5 s.
- Position: horizontally centred, vertical centre ~0.70 of frame height in most shots (0.69-0.73); stays put regardless of content (it floats over the sign/car).
- Colour: white fill, thick black outline, bold geometric sans; no highlight colour (all white in this video).
- Size: x-height about 2-2.5 % of frame height; a 2-word caption spans ~0.2-0.3 of frame width (small).
- Animation: no visible scale/pop across contact-sheet frames; hard swap word-to-word (none).

## 8. Faces
Expressions: neutral/smug small face (red-cap man 0-1.2: smirk, strain 0.5-0.8, collapsed 1.0-1.2), cool sunglasses (20.3-21.9, 2 s), sleepy/dozing + "z" (21.97-22.3), startled bug-eyed with open mouth and round glasses (25.8-27.1, 3 s), furious red face with white teeth (29.4-31.9, ~2.5 s), calm watch/ stunned half-lidded (34.3-34.7), gasp (35.2), deadpan stare (37.4-40, sheriff driving), shocked fear with spiral eyes (42.7-43.5), wide-eyed red-pupil panic (52.9-54.5), neutral stern (51.7-52.8). Faces are visible in only ~38 % of runtime (windshield POV and fog shots show none); expression changes about every 1.0-2.5 s; the video leans on camera/environment rather than facial acting.

## 9. Totals
- Distinct shots: 19 (mean 3.1 s, median ~2.8 s; shortest 0.9 s (shot 5), longest 9.4 s (shot 1)).
- Real cuts by type: 12 hard, 5 dissolves (2-5 f), 1 zoom-through, 0 whip pans, 0 flashes, 0 fly-through-object, 0 match cuts = 18 transitions (3.0 per 10 s). Soft-detection false positives: 18/36 flags.
- Shots with camera moving: 16/19 (~84 %); near-static: shots 5, 8, 19 (and 11 is only a slow push). Metrics: zoom_frames 81 %, pan_frames 67 %.
- Distinct settings: 10 (roadside meadow, aerial wheat road, tree with sign/dusk roadside, tow-truck site, sheriff office/ town road, speed-sign highway, tornado-sky/ chop scene, garage, stump field, foggy night highway/ windshield + night finale).
- Max characters in one frame: 3 (12.9-15.7 s: worker, red-cap man, extra).
- First establishing shot: 0-~1.0 s character + meadow, wide establishing roadside/tree view ~1.5-5 s; shot 1 as a whole is 9.4 s (the longest in the video).

## Style fingerprint
1. Hyper-saturated daylight world (green grass, blue sky, golden wheat) that flips to desaturated blue-grey fog night with a single neon orange-red arrow as the colour accent.
2. 2D black-outlined stick characters (only they have outlines) dropped into a 3D rendered diorama; mostly unlit by the scene except one orange-glow face close-up.
3. Fast camera: crane-ups, pull-outs, push-ins, dutch rolls, a pupil zoom-through; 12 hard cuts plus short 2-5-frame dissolves, avg 3.1 s per shot, extremely high machine-detected "soft" activity from fast moves.
4. Tiny 1-3-word white bold captions with black stroke at ~0.7 frame height, no colour highlight, instant word swaps.
5. Running visual gags (sign counter 7 -> 0, giant arrow "HIT THIS TREE", money rain, sheriff axe-chop and tornado vortex) with FX bursts: lightning, dust, debris, bloom and windshield wipers as rhythm.
