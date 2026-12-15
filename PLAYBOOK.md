# PLAYBOOK — how a short is made in the @ricksclip style

Everything a new session needs to make the next video without new prompts or reference clips.

## 0. What is where
| Path | What it is |
|---|---|
| `STYLE_RULES.md` | style rules (text T1–T9, picture P1–P8, measurements M1–M17), every rule has a number; audited, see `STYLE_RULES_AUDIT.md` |
| `analysis/` | measurement scripts: `measure.py`, `outline_measure.py`, `transcribe.py`, `text_analysis.py`, `compare.py`, `side_by_side.py`, `measure_ours.sh` |
| `analysis_out/reference_aggregate.json` | reference numbers (median and p25–p75) across 20 videos, what `compare.py` compares against |
| `research/` | facts and topic-overlap check (for video 1: `FACTS_carrot.md`, `TOPIC_CHECK.md`) |
| `video/` | Remotion + Three.js project, renders the video |
| `/home/user/tts/` | voice: `el_vo.py` (ElevenLabs), `tighten.py` (pauses) |

## 1. Topic
1. Check for overlap with the channel's plots: `samples/channel_titles.tsv`, `samples/tt_ricksclip.tsv` → `research/TOPIC_CHECK_<topic>.md`.
2. 20 facts, each with a source → `research/FACTS_<topic>.md`. Mark doubtful ones with ⚠️ and keep them out of the script.

## 2. Script (German, 22 s)
- Formula: the first line is a paradox with no intro → build-up → a question around 0.63 of the length → turn ("Gar nicht.") → payoff in the last line.
- About 60 words / about 100 syllables, 8 lines = 8 shots, 7 transitions: 4 dissolves, 1 hard cut, 1 whip pan, 1 fly-through.
- File: `video/scripts/script_<topic>.json` (format as `script_de.json`: line text + shot id + set + transition).

## 3. Voice
- Voice Liam, `voice_id TX3LPaxmHKxFdv7VOQHJ`, model eleven_multilingual_v2. The key is added automatically by the network (do not paste it anywhere).
- `python3 -I el_vo.py <script.json> TX3LPaxmHKxFdv7VOQHJ 1.06 vo_x`
- `python3 -I tighten.py vo_x.mp3 vo_x_align.json vo_x_tight.wav vo_x_tight_align.json 0.16 0.22 "5:0.32,7:0.30"` (pauses before the turn and the ending)
- Target: ≤21.8 s of speech, 4.7–4.8 syllables/s, about 2 pauses ≥0.25 s. Numbers are written out as words ("Neunzehnhundertvierzig").
- `python3 -I video/scripts/build_vo.py <align> <tight.wav.json> <script.json> video/src/shared/vo.json` → shot timing comes from the voice.
- Music: `python3 -I video/scripts/music.py video/public/music.wav 22.6 <radar/turn start time>`.
- Final mix to **−17.3 LUFS** (median of all 20 originals).

## 4. Picture
- Sets live in `video/src/world/Sets.tsx` (one set every 400 units on X, order in `shared/registry.ts`), props in `props.tsx`, materials in `materials/`.
- Characters: `characters/draw.ts` (10 expressions, smile → stunned), flat cut-outs in 3D that face the camera.
- Camera: `camera/rig.ts`, keyframes per shot id; the camera moves in about 84 % of shots.
- Post-processing: `post/Pipeline.tsx` + `post/look.ts` (outline from depth + normals, bloom, grade, transitions).
- Subtitles: `post/Subtitles.tsx`, 1–3 words, centre at 0.703 of the height, Montserrat with a black outline.

## 5. Check and render
- Stills: `node video/scripts/stills.mjs <dir> <scale> <frames…>`. Check that characters are in frame, subtitles don't cover faces, and there are no artifacts.
- Preview: `node video/scripts/render.mjs Preview out/p.mp4` (about 2 min).
- Measure against the original: `analysis/measure_ours.sh <mp4> <label>` → table `analysis_out/ours/compare_<label>.md`.
- Final: `node video/scripts/render.mjs Short out/<topic>_final.mp4` (1080×1920, 60 fps).

## 6. Parallel work
For big improvements, give one agent per area its own project copy and its own files (camera / world & light / materials / characters / post-processing), then merge file by file. Shared files (`shared/`, `public/`) are edited only by the lead.

## 7. User's standing rule
After EVERY finished video: send the mp4 AND a fresh archive of the whole project (as `out_share/shorts_factory_backup.tar.gz`, without node_modules/mp4/wav/samples). The user attaches the latest archive in a new chat to continue.

## 8. Final grade
`analysis/finalize.sh <raw.mp4> <final.mp4> <label>` applies the calibrated tone curve + saturation 1.42 and sets audio to -17.3 LUFS, then measures. Always use it on the raw render.

## 9. User preferences (from video 1 feedback) — apply to ALL next videos
- Length is NOT fixed at 22 s. Let the script set it: anything up to 30 s is fine. Do not speed the voice up or slow it down to hit a number (Liam at natural speed, about 1.0–1.06).
- Ending must not be abrupt: after the last word, hold the final shot about 1–1.5 s and fade the music out smoothly (about 1.2 s fade); no hard stop.
- Subtitles: keep exactly as in video 1 (user: "perfect"). Sound/voice/loudness: keep as is.
- Format: vertical 9:16, 1080×1920, 60 fps (for Shorts/TikTok/Reels).
- Render a clean version without subtitles too, so subtitle tweaks can be overlaid in minutes if ever asked.
- Videos 1–3 (carrot, Hanoi, Agloe) are final as rendered; do not change them.

## 10. Stronger hook and delivery (user feedback, apply from video 4)
- Hook in the first 1.5 s: open with the most shocking concrete detail (number, image, contradiction) as a direct claim or a "you" line; promise a payoff ("…and nobody noticed why"). No setup words.
- Keep open loops: every 2–3 lines add a new question or a twist so the viewer has a reason to stay; the answer only comes in the turn.
- More energy in the text: short punchy sentences, strong verbs, one exclamation-level line in the middle, a sharp final line.
- Voice: more expressive delivery (ElevenLabs style ~0.6, stability ~0.32); write emphasis into punctuation (short sentences, dashes, question marks). Compare 2 takes and keep the more energetic one.

## 11. Topic backlog (user wants all of these)
4. Dazzle camouflage (WWI): ships painted to be impossible to miss, so they could not be aimed at.
5. Dancing plague (Strasbourg 1518): people who could not stop dancing were "cured" with more dancing.
6. Project Pigeon (Skinner): pigeons guiding a bomb by pecking at the target on a screen.
7. Ghost Army (23rd HQ Special Troops, 1944): inflatable tanks, recorded noise, fake radio traffic.
8. Mosquito: one of the fastest bombers of the war was made of wood.

## 12. Length rule (overrides the 22 s adaptation)
- Target 25–30 s. 31–32 s is fine as is; ~35 s or more → cut the script back to ~30 s.
- If the script comes out short (e.g. 19–25 s) and there is another strong fact, add it to reach ~27–29 s; more substance beats a shorter clip.
- Never speed or slow the voice to hit a duration.

## 13. Thumbnails
For every short, make 2 clickable vertical thumbnails (1080×1920): a hero frame from the final video, saturated, with 2–4 huge words in German (Montserrat Black, thick black stroke, top third of the frame; the bottom is covered by the Shorts UI), plus one graphic accent (red circle / arrow / "?" ) on the key object. Script: `analysis/thumb.py`. v2 (preferred, user asked for more clickable): `analysis/thumb2.py <spec.json> <out.jpg>`, specs in `analysis/thumb_specs/`: sharp close-up from a clean NOSUBS still (pick a frame with no DOF blur), top line plain + keyword on a yellow banner, warm glow behind the subject, and one "evidence" accent (inset card / 1¢ star badge / yellow arrow). Use each video's own final grade.

## 14. Long videos (planned, from next week)
- 16:9, ~9 min. Before the first one: render a 5 s test at 30 and 60 fps so the user can compare smoothness; decide fps then.
- First long video needs one-time setup (long-form structure/retention, horizontal camera, many scenes). Later shorts can be cut from long videos.

## 15. Lessons from video 2
- Always check the grade per video after finalize: dark sets (sewer/night) need a lighter curve; pass it as the 4th argument of finalize.sh.
- Camera paths in video 2 were too calm (no near-holds, slow): add near-holds (~6% of frames static), faster accents (whips/pushes) and shorter shots to hit 4.4–6 transitions per 10 s.

## 16. New rules (from the user, after video 3)
- Render ALL future videos at 1080×1920, **30 fps** (no more 60 fps). Renders take about half as long.
- A new channel theme will be chosen together with the user (old history facts are paused). Order: channel theme → 3 video ideas → for EACH idea send the German script with a Russian translation to the user and wait for approval/edits BEFORE voice and render.
- Hooks must be stronger: the first 1–2 s must be a shocking claim or question, a direct "you", or a visual that makes the viewer stop scrolling.
- Channel theme chosen: **"Was wäre, wenn…?"** (what-if scenarios built on real science). Each script still rests on verified facts (sources in research/FACTS_*.md); the hypothetical part must follow from them. Shorts should be seeds for later long videos. When what-if ideas run out, pick a related sibling theme.

## 17. Channel hero: BRUNO (fixed, never change)
- Kind `bruno` in video_whatif/src/characters/draw.ts (= design variant B, chosen by the user): ~25-year-old guy, dark hair + sideburns + a tuft, RED cap worn BACKWARDS (plain, no logo), red hoodie without hood with a big yellow "?" on the chest + kangaroo pocket, wide yellow knee shorts, red sneakers with white soles. Clumsy/funny character.
- He is the "du" of every script: he lives through each what-if scenario. Also the channel avatar.
- Extras (crowd, astronauts, friends) use calm colours so Bruno always pops.
- Design sheet: out_share/Bruno_varianten.png, renderer: video_whatif/design/lineup.ts (esbuild + playwright, 2D).

## 18. Sound effects (from the user: sparing, only at fitting moments)
- `analysis/sfx.py out.wav DUR events.json` — procedural: boom, whoosh, glass, wind, water, stretch, pop, slowdown, tick, rumble.
- 5–8 events per short, only on key moments (window crash, cap pop, freeze...). Never a constant layer.
- Mix: ffmpeg amix of raw render + sfx.wav at volume 0.32, BEFORE `finalize.sh` (which loudnorms to −17.3 LUFS).
- Event lists: video_whatif/scripts/sfx_earth.json, video_blackhole/scripts/sfx_bh.json.
- Ending: music.py END = speech end → drums stop, chord rings, cosine fade; Main.tsx fades to black over last 0.7 s.

## 19. Approved next topics (user picked, scripts not yet written)
- #5 "Was wäre, wenn du einen Tag auf jedem Planeten verbringst?" — hook: Venus day (243 d) longer than its year (225 d); Mercury +400/−170 °C; Jupiter ~10 h day, no surface. Bruno planet-hops.
- #4 "Was wäre, wenn der Mond verschwindet?" — tides ~1/3 (solar only), dark nights, axis wobble over millennia. Bruno trips in the dark, sea pulls back.
- #3 "Was wäre, wenn alle Menschen gleichzeitig springen?" — Earth moves less than an atom; real chaos is everyone travelling home. Bruno stuck in the biggest traffic jam.
- Not picked (keep as backup): falling through the Earth (~42 min), space without a suit (~15 s conscious).
- Waiting: the user will send a new style/vibe reference before scripts are written.

## 20. New format rules (user, after Earth/black-hole videos; reference: a "Wie fühlt es sich an?"-style TikTok channel)
- COLD OPEN: first ~2 s = pure action picture, NO voice, NO subtitles. Bruno is clearly somewhere and something is happening to him, but the viewer doesn't yet get why. Not gory (YouTube rules). Then the voice starts with "Was wäre, wenn…".
- VOICE: no dead pauses at all. Continuous delivery; energy via intonation (rise/fall), not via gaps. tighten.py beat pauses -> minimal.
- MUSIC: a different track per video; tense, building ("нагнетающая") under action. Do not reuse the same music.py preset for every video.
- Script approval now: Russian text first, with a description of the cold-open picture on top; German after edits.
- GOTCHA (bug found in Earth v2): Main.tsx plays public/sfx.wav at volume 0.8 if the file exists at render time. SFX must be mixed ONLY in post (amix 0.32). Keep sfx.wav OUT of public/ while rendering (write it to out/sfx.wav instead).

## 21. Lessons from planets/moon/jump (user review on phone) — MUST follow
### A. "Floating lines over faces" (jump video, crowd close-ups)
- Cause: the crowd material was flagged `transparent`, so Pipeline.tsx skipped it in the NORMAL pass. The outline shader then found edges of objects BEHIND the crowd (queue barriers, desks, rails) and drew them as thin brown lines across the extras' faces; when the camera moves they slide = "текстуры плывут".
- Rule: every opaque-looking object (incl. instanced crowds/billboards) must be in the normal pass (alpha-tested cut-out normal like characters), never `transparent: true` just to skip it. Only real glass/FX may be transparent.
- QA: for every shot with characters close to camera, look at a 100% crop (not only a half-scale sheet) of 2 consecutive frames; any line crossing a face/body = bug.
### B. VO problems (planets video): "über über", mumbled "minus 180", unclear "176"
- "Tagsüber über 400" = my script wording: two "über" in a row sounds like a stutter. Rule: read every line aloud for repeated sounds/words before TTS.
- "180" clipped: ElevenLabs aligns digits to the 3 characters "180", so the word end time is ~0.2 s too early for the spoken "hundertachtzig"; tighten.py then cut the tail. Rule: tighten.py must never cut where the audio is still voiced (check energy, keep ≥0.15 s after the last voiced sample), especially after numbers.
- "176" rushed: long German numbers spoken fast (speed 1.07, stability 0.30). Rules: write numbers as words in the TTS text (NUMS map), avoid long numbers in fast lines (round or rephrase), speed ≤1.03 and stability ≥0.38 for number-heavy lines.
- QA: transcribe the final VO with speech recognition and diff it against the script; every number and every repeated word must match before music/render.
### C. Implemented guards (after §21 A/B) — the pipeline now enforces them
- VO chain (mandatory order):
  1. `STAB=0.40 STYLE=0.55 python3 -I tts/el_vo.py script.json <voice> 1.03 <dir>/take1` — numbers are auto-spelled as German words for TTS (`DRYRUN=1` prints the spoken text; check it).
  2. `python3 -I tts/tighten.py take1.mp3 take1_align.json t1.wav t1_align.json 0.12 0.16` — audio-aware: never cuts voiced audio, corrects word end times (old version clipped ~80 word endings per video!).
  3. `python3 -I tts/vo_check.py t1.wav script.json` — faster-whisper (medium, German): script stutter check, word/number diff, per-word confidence (numbers <0.75 or words <0.5 = FAIL). Must print RESULT: OK before music/render. Re-voice failing lines.
- Outline pass (Pipeline.tsx in all projects): transparent-but-opaque materials (alphaTest>0 or opacity≥0.95, depthWrite on) are now rendered as occluders in the normal pass; custom shaders (crowd) set `userData.normalPass="self"` + `uNormalPass` uniform. Real see-through things (glass, clouds, opacity<0.95, depthWrite false) are still skipped.
- Template for the next video: copy video_jump (has the crowd system + both fixes), or video_whatif (has the pipeline fix).
- Archive must also contain tts/vo_check.py.

## 22. Channel direction + sidekick (user decisions, Dec 13)
- Language stays GERMAN. Sub-niches (all still "Was wäre, wenn…"): (1) Germany-local (Bahn, Bodensee, Deutschland als Insel…), (2) a day in the past (Mittelalter, Römer — no WWII/politics), (3) money/economy (no financial advice). Space/physics only now and then.
- New permanent sidekick WURST: female dachshund, brown, RED collar, mini RED cap BACKWARDS like Bruno, long body + short legs, floppy ears, clumsy like Bruno. Doesn't talk: barks, Bruno "translates".
  - Shorts: sometimes one bark gag mid-video; ALWAYS at the end: "Wuff!" → Bruno bends down, listens → "Sie sagt, ihr sollt abonnieren." (≤2 s) → fade to black. Vary the punchline sometimes ("…und sie will eine Wurst").
  - Long videos: Wurst appears more often with different gags/animations.
  - Running gags: Wurst steals Bruno's cap; "find Wurst" hidden in one shot per video; Wurst sometimes causes the cold-open chaos; costumes per topic for both.
- Oma (grandma) postponed — maybe later as a guest for "past" topics.
- Reusable KIT project: /home/user/project/video_kit (Bruno anim library, Wurst, CC0 German street). New videos start from it.

## 23. KIT usage (video_kit, Dec 14) — start every new video from here
- Bruno anim library: `src/characters/anim/bruno.ts` (24 clips: idle talk walk run panic_run jump salto crouch sit trip_fall slip bump surprised_hop scared facepalm shrug think point celebrate dizzy lean_listen wave laugh sneeze) + `<Bruno t pose|clip start opts position/>` in `anim/Bruno.tsx` (FX: stars, dust, sweat, !/?). Chain: `play([["walk",0,1.2,{move:true}],["trip_fall",1.2,4.8]], t)`. Character now has separate legs (legL/R, kneeL/R, liftL/R), lean, roll+pivotY, squash, dx/dy; 21 expressions. Old props still work.
- Wurst: `src/characters/wurst/{draw,Wurst,anim}.ts(x)`; `chain([{clip:"run",dur:0.7},{clip:"bark",opts:{variant:"double"}}])`; 20 clips (idle walk run bark tail_wag head_tilt scared hide_paws trip_over_ears roll_down fail_jump proud sulk sneak sleep salto_fail steal_cap stuck_in_door stretch …). Clips with `say` give bubble timing. Design: out_share/Wurst_design.png.
- End ritual: Wurst bark → Bruno `lean_listen` ({side}) → "Sie sagt, ihr sollt abonnieren" (talk starts ~3.45 s into the clip) → fade. Keep the "Wuff!" bubble OFF Bruno's face.
- Bark: `python3 -I analysis/bark.py <dir>` → wuff / wuff_wuff / small_whine / sleepy_snore (seeded, procedural). Mix in post like other SFX (never in public/).
- Street kit: `src/kit/street.tsx` (StreetSegment{length,seed,…}, House{fachwerk,shop:baeckerei|cafe|metzgerei|buecher|blumen}, Platform, RegionalTrain, Departures, StationClock, TownSky, SunLight, Standers/Walkers), `src/kit/assets.tsx` `<KitModel name=… recolor recolorTol sat/>`, catalogue in `src/kit/catalogue.ts` (658 Kenney CC0 models, public/kit, licences in research/LICENSES_kit.md). Extra: BanknotePile, MarketStall (not yet checked in stills).
- Gotcha: the street loads its GLBs even when hidden (~30 s first-frame setup per tab); DOF focuses the nearest billboard in frame — hidden/stray Characters in a set can blur shots.

## 24. Long-video workflow (user, Dec 14) — TEASER SHORT FIRST
- Before making any long video: FIRST make a teaser SHORT on the same topic, in the style planned for the long video. The user reviews its style; only if he likes it, the long video is made in the same style.
- The teaser is interesting from the start (cold open rules §20 still apply) and BREAKS OFF at the most exciting moment (cliffhanger), then: "Das ganze Video findest du auf meinem Kanal!" (idea: via Wurst — "Wuff!" → Bruno: "Sie sagt, das ganze Video ist auf dem Kanal."). The break is intentional, but still end with the usual short fade to black (no hard cut to silence).
- On upload: link the teaser to the long video with YouTube's "related video" field for Shorts.
- Not started yet — wait for the user's go and topic.

## 25. Current project: 90er (Dec 14)
- Topic chosen: "Was wäre, wenn du heute Morgen im Jahr 1997 aufwachst?" Notes + user edits: scripts_90er/NOTES_long.md. Teaser short first (project video_90s), long video later.
- General wording rule: never "wenn du über 40 bist" or similar age-pointing phrases — offensive to the audience.
- Viewer questions in long videos: ~3 per video, 2 s pause after each.

## 26. THUMBNAIL STYLE (user APPROVED Dec 14: "дадада заебись, делай такие") — use for every video
- Look (ref: "Nimbus Clips" grid): poster-like, EVENING/NIGHT — dark-blue sky, warm lit windows, glowing lamps / hero light source
  (e.g. lit phone booth), warm-vs-blue contrast. Bruno in a STORY moment with a strong face (scared/shocked/sly), Wurst in frame.
- How: render NOSUBS stills with the scene's night mode: `NOSUBS=1 NIGHT=1 node scripts/stills.mjs out/night 1 <frames>`
  (inputProps.night → town.tsx NightRig: dusk sky + stars, lantern point lights + glows, lit booth, emissive window glass,
  dark-blue fog; home_kit RoomLight night = moon + warm/pink lamps — weak for bright rooms, add "dark": 0.45 in thumb3 spec).
  New sets: add the same NIGHT branch to their light rig.
- Title: analysis/thumb3.py (Anton, yellow→orange gradient, thick black outline, tilt −3…−4, 2nd white line). Short punchy
  German title (2–3 words or "1997?!"), title never over the face. Deliver 3 variants (N90_night_a/b/c as example).

## 27. SUBTITLES = KARAOKE (user, Dec 14) — all shorts from now on
- Caption = 1–3 words as before; the word being spoken gets a RED GLOW (white fill, dark-red stroke, red text-shadow),
  the others plain white/black. Code: src/post/Subtitles.tsx (KARAOKE, SUB_LIFT) in video_kit + video_90s.
- SUB_LIFT [from,to,y]: move captions up when a held prop (pager, letter…) would be covered.
- Long 16:9 videos: NO burned-in running subtitles; upload an exact German .srt (from vo.json word timings) to YouTube;
  burn in only key words/numbers as on-screen graphics.
- VO splice check: after inserting pauses, no audio fragment may sit in a gap (the "Si… e sagt" bug, Dec 14).

## 28. LOOK = THUMBNAIL GRADE + EVENING LIGHT (user Dec 14: "как превьюшки — вообще всю картинку", style test "это уже круто")
- Every video: grade with analysis/vgrade.py (same math as thumb3: contrast 1.22, sat 1.4, teal shadows / warm
  highlights, vignette, glow) INSTEAD of the old curves grade.txt. Then finalize (loudnorm) without extra grade.
- Sets: mood light like the style test (video_90s NIGHT mode: dusk sky, string lights, glowing lanterns + bloom,
  lit windows, wet cobbles, low wide camera). Clean smooth materials (no speckle/straw textures).
- Music: user found retro90 weak; offer 2 variants on a cue-locked mix, user picks.

## 29. TWO MOODS (user Dec 14)
- DEFAULT for fact / "what if" videos: the EVENING look (style test + Stil_Vorschau_5s): dusk sky, string lights,
  glowing lanterns + bloom, lit windows, wet cobbles, vgrade.py default (thumbnail grade). "Это другой уровень".
- PAST / RETRO topics (90s, old times): DARKER "90s" mood — inputProps mood:"90s" (town.tsx M90: sodium-orange lamps,
  no string lights, dark overcast sky, dimmer windows, damp fog) + `VG_MODE=90s vgrade.py in out 1.3 1.2 0.24`
  (rolled-off highlights, teal-green blacks, tape softness, chroma bleed, grain). Not plain/bright like before.
- Captions must never join the end of one sentence with the start of the next (Subtitles.tsx breaks at . ! ? … and pauses;
  vo.json display words keep the script's sentence punctuation).
- DELIVERY BITRATE (Dec 15): grain makes files huge (90er teaser was 43 Mbit/s, 263 MB → stutter + audio drop on the
  phone). Final mp4 must be ≤ ~14 Mbit/s: `-crf 20 -maxrate 14M -bufsize 28M -g 60 -movflags +faststart`. Check size before sending.

## 30. ART BASE LOOK — ALWAYS ON (user Dec 15: "вот сейчас мясо")
Every new video renders with `ART=1` (inputProps.art). It is the drawing style; colour moods (§29 ABEND / 90ER …) go ON TOP.
- Thick confident ink: character lines ×1.65 (Character/Wurst lwBody/lwHead), post outline charPx 5, envPx 4.6 on the WHOLE world.
- Clean flat surfaces (material detail/bump ×0.15); daylight cel banding (FRAG_TOON, day only — at night it crushes to black).
- Day light: sun from the SIDE (dir [13,11,6] ×3.6, hemi 0.62) → light/shadow sides + cast shadows; grade sat ×1.3, contrast ×1.08.
- Characters: bright (emissive 0.38 day / 0.16 night), soft shade on the side away from the sun, rim light inside the ink line.
- Close / medium shots + strong background blur (DOF maxPx 26); vary angles (low hero shot, high shot, wide establishing).
- Full scenes: juicy facades, flower boxes, balconies, coloured shutters, awnings, bunting, stalls, café tables, pots, pigeons,
  crowd drawn in the SAME style as Bruno (Character rig), inked cartoon clouds + soft sun shafts (s90/town_art.tsx).
- Known to-do: booth shadow side too brown in daylight; flower pots too crude for close-ups.

## 31. NARRATOR & VOICE (user Dec 15)
- The narrator ALWAYS talks to the viewer in "du" ("du wachst auf", "deine Hand"). Bruno on screen IS "you" (the viewer's avatar).
  Never "er/ihm/Bruno" or "ich" about the hero. Only exception: the end ritual ("Sie sagt…").
- Every named person must be introduced in the same sentence ("dein bester Kumpel Jens"), never a bare name.
- Voice: ElevenLabs "Ben – Effortless and Casual" (aTTiK3YzK3dXETpuDE2h), model eleven_v3, stability 0.0,
  with audio tags per phrase ([whispers] [excited] [shouting] [sarcastic] [nervous] [sighs] …): dynamic, whisper ↔ shout.
  v3 adds long dramatic pauses → always tighten (gaps ≤ ~0.25 s) and run vo_check / whisper.
