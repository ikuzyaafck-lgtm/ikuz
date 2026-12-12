# 03_Why_Samurai_Feared_The_Flying_Thunder - contact-sheet review

Duration 59.07 s (1772 frames @30 fps), 30 sheets (s00..s29) all read in order. Machine metrics: 9 hard + 12 soft detections, mean shot length 2.68 s, static_frac 7.6 %, brightness mean 32/255 (dark night grade), saturation mean 37.6, outline ~5.1 px @1080.

## 1. Shot list (judged by eye; internal soft events listed in section 2)

| # | start s | end s | setting | chars | camera | how it ENDS |
|---|---|---|---|---|---|---|
| 1 | 0.00 | 0.80 | dusk field, moon, hanging lantern, green samurai kicking a bomb | 1 | slight push / handheld-ish sway | hard cut (0.83) to bomb close-up |
| 2 | 0.83 | 8.87 | one continuous move: night field (bomb rolls away, low tracking 0.83-2.0) -> campfire camp (push-in 2.0-4.3) -> fast crane-up / fly-over of camp field and hills (4.33-6.0) -> descent to city wall, samurai rises into frame from bottom (6.37-8.87) | 0 (bomb) -> 5 -> 0 -> 1 | tracking + push-in + crane/fly-over + tilt (always moving) | dissolve ~7 frames (8.87-9.10) |
| 3 | 8.90 | 12.40 | warm tent interior, red carpet, 2 chars (samurai + captain) | 2 | slow push-in/handheld drift | hard cut |
| 4 | 12.43 | 15.73 | tent, different angle (closer, low), samurai bowing then ejected | 2 | slow drift/pull-out | hard cut |
| 5 | 15.77 | 18.10 | tent wide, captain alone then falls asleep, samurai exits behind | 2 (3 tiny bg) | slow pull-out/crane | dissolve ~10 frames (18.13-18.23) |
| 6 | 18.20 | 19.10 | gate guardroom, warm lanterns, guard on chair | 2 | slight push | dissolve ~6 frames (19.10-19.20) |
| 7 | 19.20 | 19.60 | night field, big moon, samurai running with bomb | 1 | tracking / pan | hard cut (19.63) |
| 8 | 19.63 | 32.27 | campfire camp at night (12.6 s, longest shot): bomb rolls in, 5 samurai react, one picks bomb up, shakes it, grins | 3 -> 5-6 -> 1 big + 2 | continuous slow push-in from wide to head close-up (heads grow ~4x) | hard cut |
| 9 | 32.30 | 35.40 | night field, moon, samurai whacks bomb with sword, sparks, sword snaps | 1-3 | low-angle, slight orbit/handheld | hard cut |
| 10 | 35.43 | 39.07 | camp crowd around lord on pedestal with pot of gold | 1 + ~10 | fast push-in (lord goes from tiny to filling frame) | hard cut |
| 11 | 39.10 | 54.23 | torch-lit field, hat-wearing samurai hits bomb (sparks 39.7-40.9), lightning strike (43.9-44.7), bomb opens in air (45.1-45.8), macro of wooden coil/spool (46.0-53.2), fuse burns, samurai drifts through 48.3-49.4, shell finally bursts 53.2 -> wide ground view with swords | 3 -> 1 -> 0 -> 1 -> 0 | tilt/push, pull-back; many fast moves (this is where 4 soft detections fall) | hard cut |
| 12 | 54.27 | 57.50 | daytime blue-sky camp, antlered commander + 2 small chars, hammer raised | 3 | slow push-in | flash: fireball white-out (57.53-57.83, ~8 frames) |
| 13 | 57.53 | 57.83 | full-frame orange explosion | 0 | static (fills frame) | dissolve ~5 frames (57.83-58.0) |
| 14 | 57.87 | 59.07 | mushroom cloud behind 2 chars on stone ledge | 2 | static/very slow | end of video |

## 2. Every cut in cuts.csv classified

| id | t | classification |
|---|---|---|
| hard0 | 0.83 | TRUE hard cut (dusk char shot -> bomb close-up) |
| soft0 | 6.63 | not a cut: samurai rises into frame as camera descends (fast move) |
| soft1 | 9.03 | part of the dissolve 8.87-9.10 (~7 f cross-fade wall -> tent) |
| hard1 | 12.43 | TRUE hard cut (tent angle change) |
| hard2 | 15.77 | TRUE hard cut (tent close -> wide) |
| soft2 | 18.23 | part of dissolve (tent -> gate), ~10 f |
| hard3 | 19.17 | NOT a hard cut: end of dissolve gate -> moon field (~6 f, 19.10-19.20) |
| hard4 | 19.63 | TRUE hard cut (moon field -> campfire) |
| hard5 | 32.30 | TRUE hard cut (big-head close-up -> wide night field) |
| hard6 | 35.43 | TRUE hard cut (field -> crowd/pedestal) |
| soft3 | 38.40 | not a cut: fast push-in on lord/pot of gold |
| hard7 | 39.10 | TRUE hard cut (zoomed lord -> torch field) |
| soft4 | 44.07 | not a cut: lightning flash + camera drop (flash/whip-like but same shot) |
| soft5 | 44.70 | not a cut: lightning fades, bomb in air, camera lowered (fast move) |
| soft6 | 48.43 | not a cut: samurai slides into frame from right |
| soft7 | 49.47 | not a cut: samurai slides out (exits right) |
| soft8 | 53.07 | not a cut: fast pull-back as shell bursts |
| soft9 | 53.53 | not a cut: continuing pull-back / sky revealed, debris |
| hard8 | 54.27 | TRUE hard cut (wide ground view -> blue-sky commander) |
| soft10 | 57.70 | flash: fireball white-out (part of 57.53-57.83 transition) |
| soft11 | 58.03 | dissolve out of the fireball into mushroom-cloud scene (57.83-58.0) |

Real transitions: 7 hard cuts (0.83, 12.43, 15.77, 19.63, 32.30, 35.43, 39.10) + hard8 54.27 = 8 hard; 4 dissolves (8.87, 18.13, 19.10, 58.0); 1 flash/fireball (57.53). 0 true whip pans, 0 fly-through-object cuts (the 4.3-6.4 fly-over is a continuous move inside shot 2).

## 3. Light on characters
- Characters are mostly flat-coloured (cream faces, flat costume colours), but the whole frame is graded dark/blue at night, and characters sit inside that grade: in night campfire scenes they look dimmer/cooler than in the tent or day shots (faces drop from white to cream-grey).
- Warm campfire/torch tint on characters is only weak (faint orange cast on nearest chars at 20-24 s and on the sword guy at 40-41 s when sparks are on); no strong colour tint.
- No visible rim light. No cel shadow on the body.
- Ground shadow: yes, a dark ellipse (contact shadow) under the big samurai in the 26-31 s close-ups and under the commander at 54-57 s; the rolling bomb casts a hard long shadow (0.9-2.0 s, bomb is 3D). Small background characters mostly have no clear shadow.

## 4. Outline
- Black outline on characters (and on the 2D-style props they hold/sit on: swords, stools). Thickness medium-thick: ~1/20-1/25 head diameter on close-ups, metric 5.1 px at 1080 (mean). Stick-limb arms/legs are as thick as the outline (all black lines).
- 3D environment and 3D props (bomb shell, coil, tent, moon, buildings, lightning) have NO outline; they are rendered/shaded. Pure black (appears #000 on white faces).

## 5. Palette & lighting of the world
- Dominant: deep navy / indigo night sky (moon white disc, soft clouds) vs orange-amber ground lit by campfire/torches/lanterns -> strong teal-blue / orange complementary contrast through 0-54 s.
- Tent interior: warm cream, red carpet, orange lamps, blue window; gate: golden-amber lanterns on dark wood.
- 54-57 s: only daytime: saturated blue sky, grey-brown ground (cool, brighter); 57.5-59 s: orange/yellow explosion, then orange cloud on blue sky.
- Light sources visible: moon (hard white disc, ~every field shot), campfire (pulsing orange), torches, hanging lanterns, glowing windows in town (5.4-6.0), lightning (43.9-44.7), sparks, fuse.
- Volumetric/fog: smoke column rising from campfire (2-5 s), ground haze/dust in 44-45 s, distance haze in fly-over (4.5-6 s).
- Depth of field: yes, moderate-strong on close-up 3D backgrounds (tent background blurred at 9-18 s, sky blurred at 56-58 s, foreground blur on commander shot); wide night shots are fairly sharp.

## 6. Effects
- Bloom/glow around moon, fire, lanterns, lightning (strong at 44 s).
- Particles: sparks (32.8-33.2 s, 39.7-40.9 s, 40.7-41.0 s), embers (50-52 s fuse), debris/ shell fragments (45.2-45.8 s, 53.2-53.6 s), dust.
- Lightning bolts hitting ball (43.9-44.7 s) - full-frame white/blue flash, brightest frames of video.
- Fireball explosion + mushroom cloud (57.5-59 s) - big colour pop, ~8-frame white-out.
- Impact: the sword snap (34.6 s) and fuse spark; no impact frames in the manga sense, no speed lines, no emoji/icons, no screen shake visible. Motion blur: not visible on thumbnails (very light on fast crane 4.3-6 s).
- Character pops: sweat-drop at 26.7 s.

## 7. Subtitles
- 1-3 words per caption (typically 1-2; max 3 e.g. "it wouldn't", "he sneaks out", "whole camp"). New caption every ~0.2-0.5 s (about 2.8-3 words/s total).
- Position: horizontally centred, vertical centre ~0.69-0.72 of frame height (lower third, but well above bottom). Constant position across all shots.
- Colour: white fill with thick black outline, bold sans-serif (heavy). Exception: yellow fill at 42.3-43.7 s ("Well, it's called flying thunder") - key-word highlight on the title phrase.
- Size: lower-case ~2.5-3 % of frame height; width of a 2-word caption ~0.25-0.35 of frame width (small subtitles for vertical video).
- Animation: no visible scale pop in contact-sheet frames; word swaps are instant (none/hard swap).

## 8. Faces
Expressions seen: smug/ unimpressed half-lidded (0-0.8, 6.6-8.8, 28-30, 48-49), deadpan, smile, big toothy grin (31-32.3), laughing/ mouth-open crowd faces (36-38.5), shocked wide-eye ring eyes + open mouth (13.9-14.6 captain; 34.7-35.3 sword guy), angry/scowl (14.6-15.8, 29.4-30.2, 40.6-41.0), sleepy closed eyes (17.0-17.5), sweat-drop worry (26.6-27.3), gasp/ surprise O mouth (41.0-41.3, 43.9-44.2), wink (49.2). Face changes about every 0.5-1.0 s in character-focused shots; during pure effect/macro shots (44.7-53.2) no faces for 8.5 s.

## 9. Totals
- Distinct shots: 14 (by true transitions); mean ~4.2 s. (Detector mean 2.7 s because it counts soft events.)
- Real cuts by type: 8 hard, 4 dissolves (5-10 f), 1 flash/fireball white-out, 0 whip pans, 0 zoom-throughs, 0 match cuts, 0 fly-through-object. 13 transitions total (~2.2 per 10 s).
- Soft detections that are not cuts: 9 of 12 (75 %).
- Shots with camera moving: 13/14 (~93 %); only the final mushroom shot (and the white fireball) is near-static. Metric static_frac 7.6 %, zoom_frames 75 %, pan_frames 71 %.
- Distinct settings: 9 (dusk/night field, campfire camp, aerial/town wall, command tent, gate guardroom, crowd/lord pedestal, torch field + macro coil, daytime camp, final ledge with explosion).
- Max characters in one frame: ~11 (36.3-38 s crowd, 1 lord + about 10).
- First establishing shot: 0.83-~4.3 s wide night camp (3.5 s); opening shot 0-0.83 is a character close.
- Longest shot 12.6 s (19.63-32.27 campfire push-in); shortest real shot 0.3 s (fireball 57.53-57.83).

## Style fingerprint
1. Dark blue night grade (mean brightness 32/255) with warm orange fire/lantern pools: strong teal/orange contrast, moon as recurring hard white disc.
2. Thick pure-black outlines on flat 2D stick-figure characters only; 3D world is outline-free, unlit-by-character, DOF-blurred on close-ups.
3. Camera never rests: continuous push-ins, crane/fly-overs, tracking; cuts are mostly hard, plus 4 short (5-10 f) dissolves and one explosion white flash as finale.
4. Tiny 1-3-word white bold captions with black stroke at ~0.7 height, yellow for the key phrase "flying thunder".
5. Heavy FX payoff for the punchline: sparks, lightning bloom, particle debris, fireball and mushroom cloud in the last 2 s; expressive, frequently changing faces (smug, shocked, grin, sweat drop).
