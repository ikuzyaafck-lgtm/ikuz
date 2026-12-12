# 01_Why_Astronauts_Cant_Flush_in_Space_  (61.2 s, 31 sheets all read, 30 fps, 9:16)

## 1. Shot list
(chars = visible characters; camera = dominant move)

| # | start s | end s | setting | chars | camera | ends with |
|---|---|---|---|---|---|---|
| 1 | 0.00 | 1.10 | space-station bathroom, checker floor, Earth window | 1 (+toilet w/ floating paper) | static, tiny drift | pull-out / fly-through of door (1.10-1.20) |
| 2 | 1.13 | 4.00 | exterior orbit: station + ship over Earth | 0 | pull-out then tracking/pan, ship pitches, engine plume | zoom-through: shot shrinks into a framed screen (4.00-4.20) |
| 3 | 4.00 | 9.40 | mission control (blue wall map, consoles) | 3 seated + 1 walks in (4) | pull-back/tilt-down 4.3-5.0, then static; wall screen shows 3-2-1, GO(green), NO GO(red), NO FLUSHING TONIGHT | zoom-out: the screen shrinks into a poster (9.3-10.0) |
| 4 | 9.40 | 13.80 | crew corridor, grey floor, hard shadows | 4 (red, navy, purple, yellow "new guy") | pull-out 9.4-10.3 then static | dissolve ~12 fr (13.80-14.17) |
| 5 | 13.85 | 16.50 | dark sleeping quarters (blue sleeping bags) | 2-3 | slow pan/tracking toward yellow guy, he floats | dissolve ~8 fr (16.45-16.65) |
| 6 | 16.55 | 17.70 | bathroom again, night-blue | 1 | slight push | fade through black ~8 fr (17.60-17.95) |
| 7 | 17.70 | 23.50 | navigator pod (glass cockpit, star particles) | 1 | static then orbit/pull-out + tilt 20.6-23.5 | dissolve ~7 fr (23.50-23.70) into holographic star-map frame |
| 8 | 23.60 | 25.50 | star map on black | 0 | slow pull-out/zoom | dissolve ~8 fr (25.45-25.70) |
| 9 | 25.50 | 26.75 | radio console, red/amber glow | 0 | slight push/handheld drift | hard cut |
| 10 | 26.77 | 28.87 | mission control, OFF COURSE screen | 1 big + 3 small (4) | static, character shouting | hard cut |
| 11 | 28.90 | 33.30 | porthole w/ yellow guy -> tilt up to LODESTAR hull -> long ship tracking | 1 then 0 | pull-back/tilt/tracking | dissolve ~8 fr (33.17-33.45) |
| 12 | 33.35 | 37.40 | bathroom, 2 chars + mirror, toilet flushes | 2 | slow push/pan, then whip-pan at 37.4 | fly-through (whip) into pipes |
| 13 | 37.40 | 40.00 | pipe room -> hose -> WASTE VENT -> pipe tunnel | 0 | fly-through, motion blur | zoom-through pipe end into stars |
| 14 | 40.00 | 40.55 | star burst in space | 0 | zoom out | short dissolve ~5 fr |
| 15 | 40.55 | 42.75 | ship hull + flush port, stars shoot out; windows show tiny passengers | 0 (3 faint in windows) | tracking pan | dissolve ~7 fr (42.70-42.90) |
| 16 | 42.80 | 45.00 | rocket-like ship pod then hull nozzle spraying | 0 | tracking/pan | continuous (fast move) |
| 17 | 45.00 | 49.40 | macro: water droplet boils, freezes, hexagon snowflake, ice crystals cloud | 0 | tracking, slow-mo, camera pull-back | continuous |
| 18 | 49.40 | 52.00 | sun + glitter cloud beside ship | 0 | tracking/pan | hard cut |
| 19 | 52.03 | 55.70 | cockpit window, 4 astronauts in seats | 4 | slow push-in | hard cut |
| 20 | 55.73 | 57.90 | phone with GPS map "No GPS Signal" in star field, falls | 0 | static/slight, phone drops | hard cut |
| 21 | 57.90 | 59.40 | navigator with sextant, dark cockpit | 1 | slight handheld/push | hard cut |
| 22 | 59.40 | 60.13 | telescope reticle "LOCK" (orange wood ring) | 0 | static, glow grows | hard cut |
| 23 | 60.13 | 61.20 | ship with solar panels firing thrust, 2 stars | 0 | static/tracking, plume grows | end of video |

## 2. Every cut in cuts.csv
| id | t s | classification |
|---|---|---|
| hard0 | 1.167 | NOT a hard cut: fast pull-out through door (fly-through), shot 1 -> 2 |
| hard1 | 8.800 | NOT a cut: wall screen colour pop GO(green) -> NO GO(red) + room tint change |
| hard2 | 26.767 | TRUE hard cut (radio -> mission control) |
| hard3 | 28.900 | TRUE hard cut (mission control -> porthole) |
| hard4 | 52.033 | TRUE hard cut (sun/glitter -> cockpit) |
| hard5 | 55.733 | TRUE hard cut (cockpit -> phone) |
| hard6 | 57.900 | TRUE hard cut (phone/stars -> navigator) |
| hard7 | 59.400 | TRUE hard cut (navigator -> reticle) |
| hard8 | 60.133 | TRUE hard cut (reticle -> ship thrust) |
| soft0 | 3.000 | not a cut: ship pitching / plume growth, fast camera move |
| soft1 | 4.200 | zoom-through: ship shot shrinks into frame inside mission control (~8 fr, 4.00-4.25) |
| soft2 | 4.800 | not a cut: tilt-down / characters rising into frame |
| soft3 | 10.167 | not a cut: pull-out of poster -> corridor (fast zoom, 9.4-10.3) |
| soft4 | 13.933 | dissolve ~12 fr corridor -> dark quarters |
| soft5 | 16.667 | dissolve ~8 fr quarters -> bathroom |
| soft6 | 17.800 | dissolve via black (~8 fr) bathroom -> navigator pod |
| soft7 | 23.767 | dissolve ~7 fr pod -> star-map frame (map framed with tape, then fills) |
| soft8 | 25.733 | dissolve ~8 fr star map -> radio console |
| soft9 | 28.100 | not a cut: expression change (shout/pale face), same shot |
| soft10 | 29.900 | not a cut: camera tilt up/fast pan onto hull text LODESTAR |
| soft11 | 33.500 | dissolve ~8 fr hull -> bathroom |
| soft12 | 37.267 | whip-pan (camera swings off character to pipes) ~6 fr |
| soft13 | 38.033 | not a cut: fly-through of pipes (fast move) |
| soft14 | 39.200 | fly-through / zoom-through into WASTE VENT pipe |
| soft15 | 40.200 | zoom-through out of pipe into star field |
| soft16 | 40.800 | short dissolve ~5 fr star burst -> hull |
| soft17 | 41.667 | not a cut: pan to LODESTAR windows (fast move) |
| soft18 | 42.833 | dissolve ~7 fr hull -> pod/rocket |
| soft19 | 44.000 | not a cut: fast pan onto nozzle |
| soft20 | 45.367 | not a cut: push to droplet |
| soft21 | 47.200 | not a cut: effect, droplet freezes into snowflake icon |
| soft22 | 50.000 | not a cut: particle/glitter cloud swells |
| soft23 | 56.767 | not a cut: phone drops/moves in frame |

## 3. Light on characters
- Yes, tinted by scene: bright bathroom = clean white/yellow; dark sleeping quarters and night bathroom = clearly darkened, blue/green cast (yellow shirt near-brown); mission control = cool blue/purple cast; navigator pod = dark with star glints.
- Cast shadows on ground: yes (long hard shadows in corridor 9.5-13.8 s, dark pools under consoles in mission control, mild in bathroom). Contact shadow present.
- Cel shadow on body: none seen (flat colour fills). Rim light: faint blue/white edge only on toilet/props at 16.7-17.5; not clearly on characters.

## 4. Outline
- Characters only; pure black, thick-medium (about 1/12-1/10 of head diameter, stays constant across sizes).
- 3D environment and props have no outline (hull, consoles, phone, toilet are clean shaded 3D).

## 5. Palette & world lighting
- Bathroom: black/white checker floor, charcoal walls, blue Earth through window, orange accents; cool, hard light.
- Orbit exterior: saturated blue Earth, white clouds, black sky, gold station parts, purple/white engine glow.
- Mission control: deep blue/indigo, cyan-teal map, yellow trajectory line; accent green GO / red NO GO.
- Corridor: warm grey/beige with cyan door glow vs red/purple suits (warm/cool contrast).
- Sleeping quarters/night cabin: near-monochrome navy with green glow, small warm orange lamps.
- Navigator pod: dark navy, glass, white star sparkles. Radio: amber display + red lamps. Hull scenes: grey-blue steel + orange stripe, warm window squares, bright sun with large bloom at 49.5-52.
- Time of day: n/a (space). Light sources: sun, Earthshine, lamps, window glows, UI screens. Volumetric light: only engine plume and sun bloom. Depth haze: none. DOF: yes on distant stars/background in close shots (mild-moderate), macro droplet shots with strong blur of backdrop.

## 6. Effects
- Bloom/glow: strong on sun, thrust plumes, countdown numerals (3,2,1,60,GO), star-map nodes, reticle.
- Particles: star sparkles/glitter in pod (19.5-23.5), flush stars, droplets, ice crystals cloud (48-52), debris.
- Motion blur: yes during pipe fly-through (37.5-39.2) and whip-pan. Speed lines: none. Screen shake: none seen.
- Flashes: no white frames; colour pop at 8.8 (red). UI/icons: countdown rings, NO GO / NO FLUSHING TONIGHT banners, OFF COURSE, snowflake, GPS phone UI, LODESTAR sign, LOCK text. No emoji.

## 7. Subtitles
- 1-3 words per caption (typical 2; avg approx 1.7), swapped every 0.2-0.5 s.
- Position: about 0.70-0.75 of frame height (centre line), occasional drift to 0.93 (53.5-54 s, cockpit) or 0.40 (to stay clear of subject); centred.
- White, heavy/black weight sans, mixed case, black outline/shadow; no highlight colour on key words (only a green "LOCK" belongs to the HUD). Caption width approx 8-25% of frame width, height small (approx 1.2% of frame height) - small relative to frame. No visible pop/scale at 30 fps contact sheets: appears none.

## 8. Faces
Smug/closed-eye smile, blink, shocked open mouth, bug-eyed wonder, sweat-drop worry, eye-roll, bored/side-eye, sleepy, angry shouting (OFF COURSE, 26.8-28.9), pale/sick grey face (28.7), scowl, smile. Close-up characters change face approx every 0.2-0.5 s (lip/eye frames); wide shots hold 1-3 s. Many shots (about 12 of 23) have no characters at all.

## 9. Totals
- Distinct shots: 23. Distinct settings: 14 (bathroom, orbit exterior, mission control, corridor, sleeping quarters, navigator pod, star map, radio console, hull exterior, pipes/vent, droplet macro, sun/glitter, cockpit, phone/reticle thrust).
- Real cuts: 7 hard (26.77, 28.90, 52.03, 55.73, 57.90, 59.40, 60.13); dissolves/fades about 8 (13.9, 16.6, 17.8 via black, 23.7, 25.7, 33.5, 40.8, 42.8); zoom/fly-through transitions about 6 (1.17, 4.2, 9.4, 37.3 whip, 39.2, 40.2). Total transitions about 21 in 61.2 s = one per about 2.9 s.
- Shots with moving camera: about 19/23 = 83%. Static: 1, 10, 20, 22, 23 approx.
- Max characters in one frame: 4. First establishing shot: bathroom 1.1 s (plus exterior orbit to 4.0 s = about 4.0 s of intro).

## Style fingerprint
1. Flat black-outlined comic characters over fully 3D lit worlds; props never outlined.
2. Very fast cut rhythm: 23 shots / 61 s; transitions are mostly 5-12 frame dissolves, fly-throughs and zoom-throughs; hard cuts mainly in the final 9 s.
3. Camera almost always moving (tracking, orbit, push-in, pull-out); no shake, no speed lines.
4. Cool navy/cyan space palette with warm orange/amber accents, bloom on glowing objects and thruster flames.
5. White heavy-sans 1-3 word captions with black outline at about 0.72 height, no highlight colour.
