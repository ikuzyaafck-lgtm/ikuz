# LONG EPISODE brief (Nachbar Teil 1–3, Fußball) — read fully before coding

Channel «Was wäre, wenn…?» (German YouTube, 1920×1080, 30 fps, ~6–7 min per episode). The VO is FINAL and recorded (Ben = narrator,
"du"; Lena's lines in her own voice are already spliced in). You build ONE PART (≈50–80 s) of one episode as a scene file. Other agents
build the other parts in parallel; the lead assembles, adds the global HUD, music, mix, SRT.

## Your inputs
- Final timeline transcript with seconds: <EP>/audio/transcript.txt (lines marked LENA are Lena's voice). Word times: <EP>/audio/vo_final.json.
  Timing helper <EP>/T.ts: `T.w('word',after,n)` = start second of the n-th word at/after `after`; `T.we(...)` = its end. Use it for every sync.
- The German text that is spoken: SCENARIOS/PAKET/VO_*_BEN.txt (+ LENA). Russian story script: SCENARIOS/PAKET/<n>_Szenario_*.md (your part's section).
- Retention ideas (MUST use the ones for your time range): SCENARIOS/УДЕРЖАНИЕ_приёмы.md.
- Your part's task text from the lead (t0/t1, what happens, which locations, special gags).

## Hard rules (/home/user/bruno31/CLAUDE.md)
- Characters ONLY via code functions, never draw faces yourself, no lines/text on faces, never edit core/, ep97/, epEU/, epMIL/,
  epNB/chars.ts, epFB/fit.ts, existing loc files of other agents, or other parts. Write wrappers/props in YOUR files only.
  - Nachbar: Thomas (Bruno's soul in the neighbour's body) + Lena via person(c,x,y,h,t,o,LOOK) from epNB/chars.ts: THOMAS.t1 (Teil 1),
    THOMAS.t2 (Teil 2 courier), THOMAS.t3 (Teil 3 white shirt); LENA.home, LENA.chef, LENA.dress. o = {pose, face, flip}.
    Wrappers already exist: epNB/t1/nb1kit.ts (guy, sideP, customer, sitting, suitcase, bag, dogBowl, pan, steam, pockets, vignette, tint, kwI),
    epNB/t2/props_n2.ts (riderThomas courier bike, phoneChat, kwPill, fat, foam, sparkle, ringWaves, goldChain), epNB/t3/teaser_n3.tsx
    (kralle, officer, host, clerk, juror, cheque, bike, posterColumn, heart, hallPeople — NOT exported: copy what you need into your file).
    Neighbour looks: epNB/loc_probe3.tsx VOGEL, BECKER, COP; epNB/loc_probe2.tsx oma (grandma); Frau Meier = BECKER-like 'mum' with a
    different patch (grey hair, green cardigan) + skirt; Kralle = 'rival' kind with leather jacket + gold chain (teaser_n3 kralle()).
  - Football: Bruno = brunoKit (epFB/fit.ts, white-blue #9) or brunoFit 'clean' (epMIL/outfit.ts) at home; teammates/coach/keeper = kitMan
    with KIT_HOME/KIT_AWAY/KIT_KEEPER/KIT_COACH — NO hats, buns or moustaches on players/medics (pass patch {hat:'none',moustache:false}).
  - Wurst: core actors.wurst (female dachshund, knee-high, ~0.28 × the human height). Felix: core friends.felix (poses phone, ride, run,
    shock, smile, talk) — turquoise beanie. Others: man()/crowdP() from epMIL/people.ts, ALWAYS long trousers (o.trousers) or a long skirt.
  - Poses (person/bruno): bark, leash, listen, panic, phone, point, run, shrug, walk, wave, idle (never 'hold'). Faces: smile, grin, smug,
    neutral, talk, surprised, worried, scared, shocked, proud, sly, dizzy, laugh, ouch, think, aah, annoyed, curious, happy, sad
    (never 'stunned', avoid 'panic' face). Wurst poses idle/run/walk/bark; faces neutral, happy, bark, scared, surprised, proud, sulky, sly,
    sleepy, dizzy, listening. There is NO seated and NO lying pose: fake sitting by hiding legs behind furniture front layers (see
    sitting() in nb1kit, seatPt/seatFront in loc files), lying by rotating (inBed in bedroomNB, onStretcher in hospitalFB). Characters
    always face the camera; use flip for direction.
- All text in the picture German, short, big, readable, never over faces, never cut at the frame edge.

## Look, camera, rhythm (Кузя — most important; the retention graph showed boredom)
- ART 2.5D like epMIL: flat characters with black outline in deep spaces, warm side light, rim light, contact shadows (shadow from
  core/style), bokeh, saturated palette, foreground + parallax. Study epMIL/scenes/P2.ts (a finished long part of this kit), the
  teaser of your episode (epNB/t1/teaser_n1.tsx, epNB/t2/shots_n2.ts, epNB/t3/teaser_n3.tsx, epFB/teaser_fb.tsx) and the loc file headers.
- Camera mostly FAR/medium-wide (full bodies, the room visible), always moving slowly (push-in, drift, pan, crane). Close-ups ONLY on
  emotional peaks (shock, shout, tears, a reveal). New shot/angle every 2–5 s; location/situation change every 20–40 s at most.
- EVERY VO sentence gets a matching visible action (the picture tells the sentence). On every pause something moves (Wurst, a prop,
  steam, people passing, the camera). No static frames longer than ~1 s.
- A «hit» every 25–35 s: SFX + small zoom/shake (shake/flash from epMIL/hud.ts) + a BIG keyword or number (kwI from nb1kit / kw from
  epMIL/kit) — short German words: «MINUS 110 %», «BLOCKIERT», «LEER», «2 KM», «TOR!». Not more than ~1 keyword per 6–8 s.
- When Ben speaks a number or a key fact, show it big (numbers as digits: «100.000 €», «2 KM», «47×»).
- Viewer questions (the 3 «Würdest du…?/Hättest du…?» lines): show the question as big 2-line text over a slow push-in, then the
  1-s music pause (already in the timeline, see vo_final.json `questions`) keeps the picture MOVING, then cut straight back to action.
- Top-left corner (x<480, y<220) is reserved for the global HUD (drawn by the lead, NOT by you). Keep important things out of it.
- Time-of-day looks: epMIL/look.ts lookBg/lookChars 'fresh','test','gold','overcast','evening','night','inside' (night interiors →
  'inside', 'night' is too dark for rooms).
- Don't kill the picture before a CTA: «Abonnieren» goes over moving action.

## Kit
- epMIL/kit.ts (view2 camera: view2(c,kind,Z,fx,fy,blur) Z ≥ .9 recommended; limits fx ∈ [1000/Z, 2600−1000/Z], fy ∈ [562/Z, 1500−562/Z];
  light, cone, smooth/mix/clamp, kw, registerLoc), epMIL/look.ts, epMIL/props.ts (rain, lightning, dust, drool, speed, bowl, bottle, plus),
  epMIL/hud.ts (flash, shake — NOT moneyHud).
- Locations (2600×1500, 3 layers): epNB/loc/*.ts and epFB/loc/*.ts + epMIL/loc/*.ts, ep97/, epEU/ — read each header for anchors, depth
  scale and camera limits. Reuse; if a needed location is missing, build it in <EP>/loc/<name>.ts (same pattern).
- Probes of existing locations show usage: epNB/loc_probe*.tsx, epFB/loc_probe*.tsx.

## Your deliverable
- <EP>/scenes/<PART>.ts exporting `export const part={t0,t1,draw(c,t){…}}` (t = final timeline seconds, t0 ≤ t < t1; draw the full
  1920×1080 frame, opaque). Use T.w(...) for timing so it follows the VO.
- <EP>/scenes/<PART>.cues.json: [[t,'kind',gain],...] SFX in final seconds. kinds (ep97/audio/sfx97.py): whoosh, pop, boing, bark, ring_phone,
  ring_bell, alarm, beep, pager, click, button, cash, coin, paper, rustle, water, splash, thud, crash, static, step, crowd, kids, bus, engine,
  brakes, door, slurp, chew, sparkle, fizz, ball, whistle, bike_bell, train. gain 0.5–1.5. A soft 'whoosh' (0.5) on every cut, a sound on every
  significant action (door, bag, bottle roll, bark, phone, cash register, steps, crowd murmur, whistle, ball kick…). Every Wurst bark/growl in
  the picture = 'bark' cue.
- <EP>/scenes/<PART>.hud.json: the HUD events YOU show in the picture or Ben speaks in your range, e.g. [[53.8,'trust',-100],[130.7,'trust',-110]]
  (keys: trust, money, debt, day, skill, score, paw). The lead draws the HUD from these.
- Test with a probe: <EP>/probe_<PART>.tsx (copy the pattern of epMIL/probe_P2.tsx: registerRoot, Composition id `Probe<PART>`, paint the frame
  at t = t0 + frame/30 · step) and render stills from /home/user/bruno31:
  `export CHROME=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell|head -1); SCALE=.5 node ep97/stills.cjs <EP>/probe_<PART>.tsx Probe<PART> <EP>/chk/<PART> …frames`
  Look at EVERY still (Read tool). Check at least one frame every ~1.5 s of your part. Fix overlaps, cut faces/text, empty edges,
  floating people (contact shadows!), wrong scale (Wurst knee-high), statics, text over faces, things in the HUD corner. Then `node verify.cjs` (must be OK).
- Disk is tight, but NEVER delete /tmp/remotion-webpack-bundle-* globally (other agents render in parallel). Best: copy ep97/stills.cjs into your scratchpad with its own outDir for the bundle and delete only that. Also pass your own port (e.g. a random 4xxxx) to the stills/render server — the default port is shared. If a run fails with «bundle index.html does not exist», just rerun. Never write files directly into the shared scratchpad root; use your own subfolder. Don't commit. Don't render video.
- Report (Russian, short): files, shot list with times, locations used/built, retention items done, anything unresolved.
