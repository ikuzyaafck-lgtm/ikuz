# epMIL scene brief (read fully before coding)
Episode: «Gestern Millionär – heute obdachlos» (German YouTube channel "Was wäre, wenn…?", 1920×1080, 30 fps, ~5:47).
A millionaire (Bruno) wakes up homeless under a bridge; 50 days to make 1 million again, else he stays homeless forever.
Full VO transcript with FINAL timeline seconds: epMIL/audio/transcript.txt (word times: epMIL/audio/vo_final.json; helper epMIL/T.ts: T.w('word',after) = start time of that word at/after `after`, T.we = end time).
The German VO text (what is said) is epMIL/text_v2_eleven.txt. Russian plan of the story: see the top of epMIL/STATUS.md.

## Hard rules (channel kit, see /home/user/bruno31/CLAUDE.md)
- Characters ONLY from core functions: bruno/wurst (core/actors.ts), felix/extra (core/friends.ts), plus episode wrappers that draw these core models:
  - epMIL/outfit.ts `brunoFit(c,x,y,h,t,{pose,face,flip,tilt},fit,k)` — fit 'dirty' (homeless days 1–36: grime k 0..1, use 1 early, ~.4 later when he earns money… he stays a bit shabby), 'clean' (normal Bruno: when the business runs, days ~16–34), 'suit' (navy suit: only the hook office scene and the finale; k = dust 0..1).
  - epMIL/people.ts `crowdP(c,x,y,h,t,i,{face,flip,pose})` — crowd with DIFFERENT faces (use different i per person!). `boss(c,x,y,h,t,o)` — the deal partner (black suit, moustache): ONLY in the office hook and in the finale; never elsewhere. `man(c,kind,…)` other core kinds.
  - Never edit anything in core/, ep97/, epEU/, never edit other agents' files. Never draw faces yourself, no lines/text on faces.
- Bruno poses: bark, leash, listen, panic, phone, point, run, shrug, walk, wave, idle (NEVER 'hold'). Faces: smile, grin, smug, neutral, talk, surprised, worried, scared, shocked, proud, sly, dizzy, laugh, ouch, think, aah, annoyed, curious, happy, sad (NEVER 'stunned'; 'panic' face reads as laughing → avoid). Wurst (female dachshund, ~180 px when Bruno is 640): poses idle/run/walk/bark, faces neutral, happy, bark, scared, surprised, proud, sulky, sly, sleepy, dizzy, listening. Felix: felix(c,x,y,h,t,pose) poses phone, ride, run, shock, smile, talk. extra(): never index 5.
- Felix = Bruno's new best friend, volunteer in the soup kitchen (turquoise beanie). Wurst only barks.
- Text in the picture: German only. Numbers big and readable.

## Look & camera (Кузя's wishes — most important)
- Camera ALWAYS moves (push-in, pull-out, pans, slow drift); mix sizes: extreme close-ups (face fills the frame) AND wide shots where Bruno is only 10–25 % of the frame height (use depth/far layer, wide Z≈0.8–0.9, or depth-scaled plazas). Don't keep Bruno huge all the time.
- New shot/angle every 2–5 s; new location/situation every ~20–40 s at most. Small physical details: dust falling, steam, drool, puddles splashing, coins popping, people passing, birds.
- Every significant action gets an SFX cue (see Audio).
- Top-left corner (x<460, y<190) is reserved for the money HUD (drawn globally, not by you): keep important things out of it.
- Big keywords/numbers for key facts (no karaoke subtitles): use kw from './kit' (`kw(c,t,t0,t1,s,x,y,n,col)` like epEU scenes) or your own fat text — short, German, not over faces.
- Time-of-day looks: './look' lookBg/lookChars with 'fresh','test','gold','overcast','evening','night','inside'.

## Kit (read these files)
- epMIL/kit.ts (= epEU/kit: view2 camera, tod, light, darkness, smooth/mix/clamp, kw), epMIL/look.ts, epMIL/props.ts (handsInsert, bottle, plus(“+0,25 €” pop), lampProp, bowl, wurstCart, taxi, rain, lightning, dust, drool, speed), epMIL/hud.ts (flash, shake; moneyHud is drawn globally – do NOT draw it).
- Locations (2600×1500 three layers, registerLoc): epMIL/loc/*.ts — read each file header for anchors and the camera limits. Existing: officeMIL, bridgeMIL, bridgeWideMIL, pfandMIL, soupMIL, soupKitchenMIL, fleaMIL, stadiumMIL, festMIL (depth-scaled plaza: festS(y)), stadiumMIL (stadiumS(y)).
- Good scene examples of this kit: epMIL/trailer_shots.ts (same episode!), /home/user/bruno31/epEU/scenes/*.ts (camera cuts arrays, kw usage, light passes).
- New locations you build: same pattern as epMIL/loc/*.ts (pen helpers, ink outline, saturated ART style, fill -300..LW+300, no edge gaps at your wide Z, export anchors).

## Your deliverable
- One scene file epMIL/scenes/<PART>.ts exporting `export const part={t0,t1,draw(c,t){…}}` (t = final timeline seconds, t0 ≤ t < t1; draw the full 1920×1080 frame). Use T.w(...) for timing so it follows the VO.
- One cue file epMIL/scenes/<PART>.cues.json: [[t,'kind',gain],...] SFX in final seconds. kinds (ep97/audio/sfx97.py): whoosh, pop, boing, bark, ring_phone, ring_bell, alarm, beep, pager, click, button, cash, coin, paper, rustle, water, splash, thud, crash, static, step, crowd, kids, bus, engine, brakes, door, slurp, chew, sparkle, fizz, ball, whistle, bike_bell, train. gain 0.5–1.5. Put a 'whoosh' on every cut.
- Test with a probe: copy epMIL/probe_trailer.tsx pattern (import your part, paint frames at chosen t) and render stills from /home/user/bruno31:
  `export CHROME=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell|head -1); SCALE=.5 node ep97/stills.cjs epMIL/<probe>.tsx <CompId> <outdir> 0 1 2 …`
  Look at every still (Read tool), fix overlaps, cut-off faces/text, empty edges, static moments. Check at least one frame every ~1.5 s of your part. Then `node verify.cjs` (must be OK). Don't commit.
- Disk: renders leave /tmp/remotion-webpack-bundle-* folders; delete ones YOU created after rendering if disk is >85 % full.
- Report: files, list of shots with times, locations built, anything unresolved.
