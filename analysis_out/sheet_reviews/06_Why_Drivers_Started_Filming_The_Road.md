# 06_Why_Drivers_Started_Filming_The_Road - contact-sheet review

Source: all 32 sheets read in order (s00 to s31, 0.00 to 62.23 s, 1867 frames, 30 fps). Duration 62.23 s.
Machine metrics: 10 hard + 15 soft detections, "4.0 transitions/10 s", mean shot len 2.39 s. My visual count: 20 shots, 19 real boundaries (3.05 per 10 s). Wiper-blade sweeps, particle bursts and camera sways were the main false positives.

Narrative: staged-crash insurance fraud (rear-ended "whiplash" scammer) until a quiet driver's dash cam shows an empty road ("that's how the dashcam was invented"). Transcript lines match captions.

## 1. Shot list

| # | start s | end s | setting | chars | camera | how it ENDS |
|---|---|---|---|---|---|---|
| 1 | 0.00 | 1.20 | red-car cockpit, seat, bright sky through windshield | 1 (driver, yellow shirt) | slight handheld sway / drifting low angle | fly-through (camera exits through windshield, 1.17-1.27, motion-blur morph, ~3 frames) |
| 2 | 1.23 | 3.27 | multi-lane highway, blue sky, red sports car | 0 (driver tiny in window) | pull-out / tracking back as red car brakes, white SUV closes behind | hard cut |
| 3 | 3.30 | 4.77 | close-up of crash: red car trunk, white SUV, debris | 0-1 (tiny faces in windows) | slow tracking/drift; red debris bits 3.1-4.4 | dissolve ~5 frames (4.77-4.93) |
| 4 | 4.93 | 6.93 | dash POV through windshield, steering wheel, instrument cluster, beige dash top | 1 (yellow-shirt char outside) | static with slight sway | hard cut |
| 5 | 6.97 | 10.17 | roadside after crash, red car, white SUV, blue car arrives 9.2-9.5 | 2 (green shirt + yellow, holding necks) | static / slight handheld | dissolve ~8 frames (10.17-10.43) |
| 6 | 10.43 | 12.87 | suburban lawn, red car, white house, bright grass | 2-3 (yellow char sitting on car, delivery person with insurance paper walks in) | static wide | hard cut |
| 7 | 12.90 | 15.97 | front lawn of house, hospital bed, red car | 3 (white char, yellow char on bed, dark char) | slow drift / small push; cash-bill storm engulfs bed 15.23-16.0 | dissolve ~5 frames (15.97-16.13) |
| 8 | 16.10 | 18.50 | tree-lined highway, red car, teal car 17.6+ | 1 (driver tiny in window) | tracking alongside (camera follows car) | dissolve ~4-6 frames (18.50-18.63) |
| 9 | 18.67 | 27.63 | dusk highway, purple/magenta sky, many headlights; red car head-on, then orbit to side with teal + black cars | tiny (1 per car, 3 cars) | tracking back with car, then orbit/pan to side (22-24 s), slow drift | dissolve ~7 frames (27.63-27.90) |
| 10 | 27.90 | 29.43 | patio/house wall at dusk, vent circle on wall | 1 (yellow char, arms wide) | static/slight drift; cash pile pours in 28.2-29.4 | hard cut |
| 11 | 29.47 | 32.17 | night street in front of house, green sports car, white SUV, smoke | 1-2 (yellow driver, red-hat char) | slight pan/drift; car jumps in 29.6-30; crash 30.5-31.3; grey smoke puffs 31.3-32.2 | dissolve ~6-8 frames (32.17-32.33) |
| 12 | 32.33 | 36.67 | insurance office, desk, framed pics, window with skyscraper (Empire State), sunlit blue sky | 1 (agent, dark suit) | slow push-in (agent grows ~40% by 34 s) | hard cut |
| 13 | 36.70 | 38.67 | night backyard pool, string lights, rubber duck | 1 (yellow char) | static | hard cut |
| 14 | 38.70 | 43.57 | night driveway, green sports car, hedge, house, bright pool of white light on ground | 3-4 (yellow, hat guy, green-shirt guy enters 40.3, plus 1) | slow pull-out / tracking back | wiper-blade wipe (43.53-43.67, ~4 frames) |
| 15 | 43.63 | 46.67 | rainy day, side of old car, trees, wet road | 1 (quiet guy in window) | tracking alongside car | dissolve ~4-5 frames (46.67-46.77) |
| 16 | 46.77 | 49.93 | dash POV in rain, dark dash, wipers, red tail lights ahead | 1 (yellow char climbs out at 48.1, clutching neck) | static | glare/diagonal light-streak dissolve ~5 frames (49.93-50.13) |
| 17 | 50.07 | 55.20 | inside quiet guy's car, dutch-tilted, sky and road through windshield | 2 (quiet guy, yellow char walks up to windshield 53.2-54.7) | slow roll/tilt, yellow char approaches camera | hard cut |
| 18 | 55.23 | 56.27 | dashcam view: yellow char face against windshield, sweat-drop | 1 | static | dissolve/fade-out of character, ~7 frames (56.27-56.50) |
| 19 | 56.50 | 60.07 | dashcam POV with HUD text, wet highway, red car brakes ahead; wipers sweep 56.97-57.17 and 58.70-58.90 | 0 | static (car approaches) | dissolve ~4 frames (60.07-60.20) |
| 20 | 60.20 | 62.23 | inside car, beige seats, sky | 1 (quiet guy, smug half-lidded) | slight tilt / handheld | end of video (no outro) |

## 2. cuts.csv classification

| cut | t | verdict |
|---|---|---|
| hard0 | 1.23 | fly-through/match transition (exit through windshield, ~3 frames); counts as a hard-style cut |
| hard1 | 3.30 | hard cut (wide to crash close-up) |
| soft0 | 4.37 | not a cut: crumpling/camera sway in crash shot |
| soft1 | 4.90 | dissolve (4.77-4.93, ~5 frames) |
| hard2 | 6.97 | hard cut |
| soft2 | 10.47 | dissolve (10.17-10.43, ~8 frames) |
| hard3 | 12.90 | hard cut |
| soft3 | 15.43 | not a cut: cash-bill explosion particle burst |
| soft4 | 16.13 | dissolve (money storm to highway, ~5 frames) |
| soft5 | 18.70 | dissolve (18.50-18.63, to dusk) |
| soft6 | 27.83 | dissolve (27.63-27.90) |
| soft7 | 28.37 | not a cut: cash pile pouring in (particles) |
| hard4 | 29.47 | hard cut (also colour-temperature jump dusk to night) |
| soft8 | 32.33 | dissolve (32.17-32.33, ~8 frames, to office) |
| hard5 | 36.70 | hard cut |
| hard6 | 38.70 | hard cut |
| soft9 | 43.73 | wiper-blade wipe (object wipe, ~4 frames, 43.53-43.67) |
| soft10 | 46.80 | dissolve (46.67-46.77) |
| soft11 | 50.17 | glare/streak dissolve (49.93-50.13) |
| hard7 | 55.23 | hard cut |
| soft12 | 56.43 | dissolve (character fade-out 56.27-56.50) |
| hard8 | 57.13 | not a cut: wiper blade sweeps across frame |
| hard9 | 58.77 | not a cut: wiper blade sweeps across frame |
| soft13 | 60.23 | dissolve (60.07-60.20) |
| soft14 | 60.87 | not a cut: camera tilt/roll in interior |

Detections that are real transitions: 19 of 25 (8 hard-style [incl. hard0 window exit], 10 dissolves, 1 wiper wipe). False positives: soft0, soft3, soft7, soft14, hard8, hard9. Real boundaries total 19 (see section 9).

## 3. Light on characters
- Characters are flat white/cream shapes tinted by the scene: at night (36.7-43.6 s) faces go blue-lavender/grey; in rain (43-50 s) pale teal-grey; at dusk, characters in car windows pick up magenta/purple. In the sunlit office/lawn they are near-white. Faces stay mostly legible, no deep shading.
- Rim light: none seen. Cel shadow on body: none.
- Cast shadows: no clear character shadows on ground in any shot; a white spot-lit ground patch at night (40-43.6 s) lights them from the front/low (headlights). Tiny characters inside cars have no separate shadow. Contact shadow: not visible.

## 4. Outline
- Characters only: black outline, medium thickness at close-ups (about 2.5-3% of head diameter), thin hairline when the character is tiny in a car window (shots 2, 8, 9) so it reads as a dot face.
- Cars, houses, props, bed, desk: no outline (3D rendered look).
- Pure black; measured outline_px 2.79, 5.1 px at 1080 (thinner than video 05's 7.2 px).

## 5. Palette and world lighting
- Day exteriors (0-16 s): saturated cyan-blue sky, green grass/trees, vivid red car, white buildings: cool-saturated with a red accent.
- Dusk highway (18.7-29.4 s): magenta/violet sky with orange horizon glow, dark navy road, white-hot headlights, red/teal cars. Strongest warm/cool contrast.
- Night (29.5-43.6 s): deep navy blue with warm yellow string lights, cyan pool water, lime-green car, hard white ground spot.
- Office (32.3-36.7 s): warm wood + teal desk, blue sky and white skyscraper through window; sunlit and clean.
- Rain (43.6-62 s): desaturated teal/steel-blue overcast, wet road reflections, dark dashboards; end interior shows beige seats and pale sky.
- Light sources visible: headlights/tail lights (strong bloom and flare), string lights, window light, sun/sky.
- Fog/haze: horizon haze in rain shots and the dashcam; volumetric light mostly absent (headlight glow only).
- Depth of field: mild; backgrounds fairly sharp (sharpness mean 1356 vs 948 in video 05); some blur on road at dusk and foreground in dash POVs.
- Brightness mean 43.2, p95 luminance 84, mean saturation 45.8 (less saturated than 05, many dark night/rain frames: dark_frac 25%).

## 6. Effects
- Debris/red fragments at rear-end impact 3.1-4.4 s; later crash debris pieces + smoke puffs (grey blurred) 30.5-32.2 s.
- Cash-bill explosion (hundreds of bills) 15.23-16.0 s; cash pile pouring in 28.2-29.4 s (the main gag beat).
- Motion blur on car/exit-through-windshield 1.17-1.5 s.
- Headlight bloom/lens flare 18.7-27 s and night; glare streak 49.93-50.13 s.
- Wipers (functional gags/wipes) 43.5, 57, 58.8; rain streaks 43-62 s.
- Dash-cam HUD overlay (tiny text top-right) 55.3-60 s. Sweat-drop icon on face 55.3-56.4. A tiny thin dash/line beside/under the caption in 33-47 s (UI artifact or underline bar; unclear).
- No speed lines, no emoji, no impact frames, no screen shake detected.

## 7. Subtitles
- 1-3 words per caption (typical 1-2; "into his bumper." and "a little too close" the longest).
- Position: about 0.69-0.70 of frame height (same slot as video 05), centred; stays there even when it overlaps faces or the dash.
- White, bold geometric sans, thick black outline, no highlight colour; size small (cap height ~2-2.5% of height; 1-2 words spans 15-30% of width). Swapped hard per word group; no scale pop visible.

## 8. Faces
- Yellow protagonist: smirk/smug (0-1.1), fake-pain wince (7-9, mouth open, eyes squeezed), triumphant arms-up/grin (13), blank, then in finale worried: wide-eyed shock + sweat drop (55.3-55.4), frown/worry (55.5-56.3).
- Insurance agent: deadpan, one-brow raise, smirk, wink (34.7-34.9, 36.4), open-mouth talking (34.2-35.2).
- Quiet guy: deadpan, sunglasses-like flat eyes (50-54), half-lidded smug (60-62).
- Green/hat chars: annoyed/side-eye; green-shirt guy: worried/sad-brow (42.9).
- Expression changes about every 0.5-1.0 s in talking close-ups; many shots (cars, wides) carry no readable faces. Mouth flaps change 2-3x/s when characters are large.

## 9. Totals
- Distinct shots: 20 (mean 3.1 s; shortest 1.2 s [shot 1], longest 9.0 s [shot 9]).
- Real boundaries: 19 = hard cuts 7 (3.30, 6.97, 12.90, 29.47, 36.70, 38.70, 55.23) + dissolves 10 (4.8, 10.3, 16.0, 18.5, 27.7, 32.2, 46.7, 50.0, 56.4, 60.1) + fly-through 1 (1.2, window exit) + object wipe 1 (43.6 wiper). Dissolve share 53%, hard 37%.
- Real transitions per 10 s: 3.1 (detector 4.0).
- Shots with camera moving: about 11 of 20 (~55%); static or near-static 9 (45%). Metrics: static_frac 22.9%, zoom 64%, pan 56%.
- Distinct settings: ~11 (car cockpit, highway day, dash POV, roadside, lawn/house, dusk highway, patio, night street, office, pool, rain road/interior; dashcam is the same car).
- Max characters in one frame: about 4 (night driveway 40-43 s); typical 1-2, and many shots have tiny or no readable faces.
- First establishing shot: opens on a 1.2 s cockpit character shot; first wide establishing = highway 1.23-3.27 (2.0 s).

## Style fingerprint
1. Same hybrid: white-faced black-outline stick characters (outline thinner than in 05) in a bright, game-engine-like 3D world; cars/props never outlined.
2. Day-to-dusk-to-night-to-rain palette progression (cyan/red, magenta dusk, navy night, teal rain); strong headlight bloom, soft depth of field, desaturated finale.
3. Calmer pacing: 20 shots in 62 s (3.1 s mean), dissolves dominate (53%), long 9 s dusk drive, 45% static shots, many POV/dashboard framings.
4. Captions identical in style to 05: 1-3 white bold words, black outline, ~0.70 height, no highlight; HUD overlay only in the dashcam payoff.
5. Gags carried by particle spectacle (crash debris, cash storm, cash pile) and deadpan faces; tinting by scene light but no cast shadows or cel shading on characters.
