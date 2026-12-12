# Contact-sheet review protocol

You review contact sheets of short vertical animated videos (flat 2D comic characters with
black outlines living in a 3D-rendered world). Each sheet = 2 seconds = 60 consecutive frames
at 30 fps, laid out 10 columns × 6 rows, read left→right, top→bottom; each thumbnail has its
timestamp (seconds) in yellow at top-left.

Sheets: /home/user/project/analysis_out/metrics/<VIDEO>/sheets/*.jpg (look at EVERY sheet, in order —
no sampling). Machine-detected cuts are in /home/user/project/analysis_out/metrics/<VIDEO>/cuts.csv
(hard = abrupt change; soft = big change over 6 frames: may be a dissolve, a whip pan, a
fly-through, or just an expression change — YOU decide which).

For each video write /home/user/project/analysis_out/sheet_reviews/<VIDEO>.md containing:

1. **Shot list** (table): start s, end s, setting, characters on screen (count), camera move
   (push-in / pull-out / pan L/R / tilt / orbit / fly-through / tracking / handheld shake / static),
   how the shot ENDS (transition type: hard cut, dissolve (n frames), whip pan, fly-through-object,
   zoom-through, match cut, flash/white frame).
2. **Every soft/hard cut from cuts.csv** classified: true cut type or "not a cut (expression change / fast move)".
3. **Light on characters**: are characters shaded by scene light (colour tint, darker in dark
   scenes)? rim light? cel shadow on body? do they cast shadows on the ground? contact shadow?
4. **Outline**: on characters only, or also on 3D environment/props? relative thickness
   (thin/medium/thick vs head size). Is the outline pure black?
5. **Palette & lighting of the world**: dominant colours per setting, warm/cool contrast, time of
   day, light sources visible (sun, lamps, glowing windows), volumetric light, fog/depth haze,
   depth-of-field blur of background (yes/no, how strong).
6. **Effects**: bloom/glow, particles (dust, sparks, smoke), speed lines, motion blur, screen
   shake, impact frames, emoji/icons, flashes, colour pops.
7. **Subtitles**: words per caption (count typical), position (fraction of frame height),
   colour, outline, font weight, highlight colour on key words if any, size vs frame width,
   animation (pop/scale/none).
8. **Faces**: list expressions seen (smile, smug, shocked, sweat-drop, etc.) and how often a
   face changes (approx. seconds between changes).
9. **Totals** (numbers!): number of distinct shots, number of real cuts by type, % of shots with
   camera moving, number of distinct settings, max characters in one frame, seconds of the
   first establishing shot.

Be concrete and quantitative; write timestamps. Do not speculate beyond what is visible.
Finish with a 5-line "style fingerprint" summary.
