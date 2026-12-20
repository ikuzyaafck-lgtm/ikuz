# Teaser brief (4 teasers × 15 s, NO SOUND) — read fully before coding

Channel «Was wäre, wenn…?» (German YouTube, 1920×1080, 30 fps). Кузя wants a 15-second LOOK TEASER per upcoming long video, to see how
locations, characters and camera will look. No audio at all. The locations you build will be REUSED in the full episodes later →
build them properly (reusable, anchors exported, day/night via lookBg), not as one-off sketches.

Stories (Russian scripts — read your one):
- Football: SCENARIOS/01_Fussball.md
- Neighbour (Nachbar) parts 1–3: SCENARIOS/02_Nachbar_3Teile.md (+ SCENARIOS/02_Nachbar_PRODUKTION.md: locations, the cosy flat, reference tricks)

## Hard rules (/home/user/bruno31/CLAUDE.md)
- Characters ONLY via code functions, never drawn by you, no lines/text on faces, never edit core/, ep97/, epEU/, epMIL/ (read only), never edit other agents' files.
  - Bruno: brunoFit from epMIL/outfit.ts (fit 'clean' = normal Bruno) or core actors.bruno; Wurst: core actors.wurst; Felix: core friends.felix (poses phone, ride, run, shock, smile, talk).
  - Other people: man(c,kind,x,y,h,t,o) and crowdP(c,x,y,h,t,i,o) from epMIL/people.ts (kinds: operator, newsboy, mum, kid, officer, drafter, drafter2, keeper, inspector, pilot, official, astro, astro2, rival). Long trousers for any kind: o.trousers={c:'#hex',w:1.15,flare:.85}; a dress: o.skirt={c,len:250}.
  - NEIGHBOUR episode: Thomas (Bruno's soul in the neighbour's body) and Lena are APPROVED looks → use person(c,x,y,h,t,o,LOOK) from epNB/chars.ts with THOMAS.t1 (Teil 1: stained hoodie, baggy trousers, stubble), THOMAS.t2 (Teil 2 courier yellow/blue, black trousers, shaved), THOMAS.t3 (Teil 3 white shirt, black trousers), LENA.home, LENA.chef, LENA.dress (finale). See epNB/out/Thomas_Lena_FREIGEGEBEN_v2.png. o = {pose, face, flip}. Do not change chars.ts; if you need something, write a wrapper in your own file.
  - Bruno poses: bark, leash, listen, panic, phone, point, run, shrug, walk, wave, idle (never 'hold'). Faces: smile, grin, smug, neutral, talk, surprised, worried, scared, shocked, proud, sly, dizzy, laugh, ouch, think, aah, annoyed, curious, happy, sad (never 'stunned', avoid 'panic' face). Wurst (female dachshund ~ knee high) poses idle/run/walk/bark, faces neutral, happy, bark, scared, surprised, proud, sulky, sly, sleepy, dizzy, listening.
- All text in the picture German, short, big, readable, never over faces.

## Look & camera (Кузя — most important)
- Style ART 2.5D like epMIL: flat characters with black outline in deep spaces, warm side light, rim light, contact shadows (shadow from core/style), bokeh, saturated palette, foreground + parallax. Study epMIL/trailer.tsx + epMIL/trailer_shots.ts (a finished 15-s teaser of the same kit) and 2–3 files in epMIL/loc/ and epMIL/scenes/.
- NEW from the reference Кузя liked: the camera is mostly FAR — wide and medium-wide shots, characters full-body, the whole room/street and its cosiness visible. Close-ups ONLY on emotional peaks (shock, tears, shout, the penalty, a kiss). The camera always moves slowly (push-in, drift, pan, crane over crowds). New shot every ~2–3 s.
- HUD top-left ALWAYS (like epMIL moneyHud; write your own small hud function in your files, same look: dark rounded plate, big white/yellow number, small label + badge). Keep x<460,y<190 free of other important things.
- Big keyword pops (kw from epMIL/kit.ts or own fat italic text with black outline), 1–3 per teaser.
- End of each teaser (last ~2 s): title card over a darkened last shot: big title (German, CAPS, fat italic with black outline) + small line «BALD AUF DEM KANAL» (or «TEIL 1 / 2 / 3»). Fade to black at the very end.

## Kit
- epMIL/kit.ts (view2 camera, light, cone, smooth/mix/clamp, kw, registerLoc, LW/LH), epMIL/look.ts (lookBg/lookChars: 'fresh','test','gold','overcast','evening','night','inside'), epMIL/props.ts (rain, lightning, dust, speed, bowl, bottle…), epMIL/hud.ts (flash, shake).
- Locations = 2600×1500 three layers (far/mid/front) via registerLoc, same pattern as epMIL/loc/*.ts (header comment with anchors + camera limits, fill −300..LW+300, no edge gaps at your widest Z, export anchors such as FLOOR, spots, depth-scale helper for deep spaces).
- Existing reusable locations: epMIL/loc/* (stadiumMIL = square in front of a stadium, zoneMIL pedestrian zone, nightSquareMIL, bahnhofMIL, terraceMIL, hqMIL, yardMIL, parkMIL, lotMIL…). Reuse where it fits (other angle/time of day).

## Your files
- Your folder only (given in your task). Locations in <folder>/loc/<name>.ts, shots in <folder>/teaser_<id>.tsx (registerRoot, composition id given in your task, durationInFrames 450, 1920×1080, 30 fps).
- Probe stills: from /home/user/bruno31:
  `export CHROME=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell|head -1); SCALE=.5 node ep97/stills.cjs <entry.tsx> <CompId> <outdir> 0 45 90 …`
  Look at EVERY still with the Read tool; fix overlaps, cut faces/text, empty edges, statics, characters floating (contact shadows!). Check at least every 1 s (frames 0,30,…,450).
- Final render: `node ep97/render97.cjs <entry.tsx> <CompId> <folder>/out/<name>_raw.mp4` (it renders video; if it complains about audio, it is fine without), then light encode without audio:
  `ffmpeg -y -i <raw> -an -c:v libx264 -crf 19 -maxrate 7750k -bufsize 15500k -pix_fmt yuv420p -movflags +faststart <folder>/out/<Name>_Teaser.mp4`
  Then extract 6 frames (ffmpeg -ss) and look at them once more.
- `node verify.cjs` must print OK at the end. Do not commit. Delete /tmp/remotion-webpack-bundle-* folders YOU created if disk > 85 %.
- Report: final mp4 path, shot list with times, locations built (name, file, anchors, day/night support), anything unresolved.
