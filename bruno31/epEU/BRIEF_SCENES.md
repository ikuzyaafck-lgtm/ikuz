# «1 € pro Sekunde» (epEU) — scene brief for builders (Bruno 3.1)

16:9 long video (1920×1080, 30 fps, ~8.6 min) for the German YouTube channel "Was wäre, wenn…?". Audience: Germans, core 40–45.
Story: Bruno (~25) wakes up, an unknown number writes: "From now on you get 1 € every second. Rule 1: every purchase sets your
account to zero. Rule 2: if you buy nothing for 5000 seconds (1 h 23 min 20 s) … something happens." Day 1 (lessons: coffee burns 940 €,
bus nap + frozen phone → 4700 € for dog food, scooter), night 1 (alarms), day 2 (train delay, TV bought at 3-2-1, Felix learns it,
shift plan), night 2 (shifts), day 3, night 3 (bank blocks the account, hotline, Wurst steals the phone, fight, empty petrol-station till,
5000 → the counter turns NEGATIVE, "Regel drei: Jetzt zahlst du zurück"). VO (German, recorded) talks to the viewer as "du" = Bruno.

## Read first
- Exact lines + what to show (Russian notes) + location set + LOOK per line: `epEU/script/lines_de.json` ([id, de, ru, set, look]); readable: `epEU/script/Text_DE.md`.
- Word timing: `epEU/timeline.json` via `import {T} from '../T'` (T.s, T.e, T.w(id,'Wort',n), T.we, T.has). Never hard-code global seconds.
- APPROVED STYLE REFERENCE (match it exactly): `epEU/tpaint.tsx` (15 s test: street day→evening→night with lamps, shop at night, shop inside,
  phone close-up, dark room lit only by the blue phone, Wurst tug + fight cloud) and its locations `epEU/loc/streetEU.ts`, `shopEU.ts`, `roomEU.ts`.
  Stills: `epEU/out/stil/*.jpg` (Tag_2 = fresh, Tag_3 = gold, Tag_4 = overcast, Fix_Handylicht = THE dark-room phone light, Fix_Laden_Nacht = night street).
  Video: `epEU/out/EU_Stiltest_Light.mp4` (extract frames with ffmpeg).
- Kit: `epEU/kit.ts` (re-exports ep97/kit: view, layer, registerLoc, pen, burst, kw, qcard, cta, grade, noise, smooth/mix/clamp …
  plus view2 (camera with far/mid/front + tr(j) transform), tod, dayLook, light (additive glow), cone (lamp cone), darkness (black with light holes)).
  `epEU/look.ts` (lookBg / lookChars / nightAmt), `epEU/ui.ts` (phoneUI bank app, chatUI messages, phoneInsert close-up with hand, hud timer, card, eur()).

## Hard rules (the user is strict; breaking these = rework)
1. Characters ONLY via `import {bruno,wurst} from '../../core/actors'`, `import {felix,granny,extra} from '../../core/friends'`. Never draw a character
   yourself, never change proportions/colours/clothes. Never edit `core/`, `verify.cjs`, `lock.json`, kit.ts, look.ts, ui.ts, T.ts, index.ts, full.tsx.
   Run `node verify.cjs` in /home/user/bruno31 before finishing (must print OK).
   - `bruno(c,x,y,h,t,{pose,face,flip,tilt})` x,y = point between feet, h = full height (~620–700 in layer coords). Poses: idle walk run panic listen
     wave shrug point hold leash phone ('phone' = holds a smartphone, OK in this episode; 'hold' draws a ring/donut — don't use).
     Faces: surprised worried scared shocked panic curious think aah annoyed ouch neutral talk proud smug sly dizzy smile grin laugh achoo.
     **NEVER 'stunned'** (draws blue lines on the forehead).
   - **Bruno's acting (user feedback from the last video):** far FEWER reactions, each one about the current line; default face for this story =
     amazed/stunned-looking: surprised, shocked, curious, think, worried, scared. smile/grin/laugh ONLY on a clear punchline (max 2–3 in the whole segment).
     Angry = 'annoyed' (there is no angry face) + body/run energy.
   - `wurst(c,x,y,h,t,{pose,face,flip,tilt})` poses idle walk run bark; faces neutral happy bark scared surprised proud sulky sly sleepy dizzy listening.
     h ≈ 0.27–0.30 × Bruno h. Girl dachshund, ONLY barks. Her mouth (h=190, flip) ≈ (x−185, y−100); not flipped ≈ (x+185, y−100).
   - `felix(c,x,y,h,t,pose)` pose idle/smile/talk/shock/run; h ≈ 0.96 × Bruno. Best friend (ginger, teal beanie). Literal-minded, kind, funny.
   - Other people: `extra(c,x,y,h,t,index)` — **never index 5 (or ≡5 mod 6): looks like Felix**. Fixed smile.
2. Locations: one file per location `epEU/loc/<name>EU.ts` with `registerLoc('<name>EU',(c,layer,P)=>{...})`, P = pen helpers (r,o,p,line,glow,txt,grad,rnd).
   Layer 2600×1500. 0 = far (wall/sky), 1 = mid (floor, furniture; feet at y≈1380–1460), 2 = foreground (sparse, frame edges, gets blurred).
   TODAY's Germany (smartphones, e-scooters, card terminals, LED lamps), flat shapes + ink outline `#211424` w 5–8, saturated palette, daylight drawn
   bright like streetEU — the look functions darken it. **No real brands/logos, no real city names** (generic German words fine: ELEKTRO, KIOSK, BÄCKEREI,
   TANKSTELLE 24/7, GLEIS 2). Every location must look different (colour key, layout). Export light-source positions (windows, lamps, screens) like streetEU
   for night light passes.
3. Looks / time of day (approved): use the `look` column of lines_de.json. Day 1 = fresh all morning, then 'test' (kiosk, scooter), evening → night.
   Day 2 = overcast, then sun comes out = gold (train window → exit, TV), evening (Felix), night. Day 3/night 3 = night.
   Per frame: `const v=view2(...)`; `lookBg(c,L)`; characters in `v.mid(()=>{...})`; `v.front()`; `lookChars(c,L)`; then light passes (lamps: `light`,
   `cone` inside v.mid/v.far, lit windows like `nightFar` in tpaint.tsx); then text/UI. A change of look only where story time passes, as a ≥1.5 s
   crossfade ({a,b,u}). At NIGHT the only light = street lamps, lit windows, screens/phones (no big bright wedges on the floor). Dark rooms at night:
   `darkness(c,.94,[[phoneX,phoneY,600,1],...],'#02041a')` + strong blue `light(...,'#1f5bff',.8)` exactly like S5 in tpaint.tsx (Fix_Handylicht).
4. Camera: `view2(c,kind,Z,fx,fy,blur)`; Z≈1 wide, 1.5–2.4 close. New angle/size every 4–8 s (shot list), slow push/pan inside each shot, never static.
   No face cut by a frame edge, no text over faces, no weird overlaps, feet on the floor + `shadow()` (core/style) under every character.
5. Time: `draw(c,t,S)` gets GLOBAL t; segment runs S.t0…S.t1 (S.t0 ≈ first line − 2.2 s = a wordless establishing beat: real small action).
   Every gag hits on its spoken word (T.w). Phone screens (balance, messages, timers) must show the numbers the VO says at that moment.
6. On-screen text: no subtitles. `kw()` for 1–3 key words/numbers per line max (big numbers/prices: "940 €", "4.700 €", "1 h 23 min 20 s", "−1 €/s").
   Comic sound words via `burst()` (PIEP!, RIIING!, WUFF!, ABGELEHNT!). German only. Bank app = `phoneUI`, messages from the unknown = `chatUI`
   (inside `phoneInsert` for close-ups), countdown = `hud('NOCH 00:07', red)`.
7. Questions q1, q2: `qcard(c,t,T.s(q),T.e(q)+2.0,line1,line2)` — SHORT (≤ ~5 words per line), no longer than that. Bait lines (bait_like, bait_abo,
   outro): `cta()` badge popping in, pressed by Bruno pointing or Wurst's nose at the key word (see ep97/scenes/*.ts usage of cta).
8. Determinism: no Math.random/Date. 9. SFX: export `sfx()` → `[[time,type,gain?,pan?],...]` (global times from T) for EVERY significant action
   (steps, door, phone buzz = 'pager', message pop = 'pop', payment = 'beep'/'cash', counter tick = 'click', bark, whoosh on cuts …). Allowed types:
   whoosh pop boing bark ring_phone ring_bell door beep pager click button cash coin paper rustle water splash hairdryer thud crash static tv_click
   modem tape_click tape_wind tape_warble camera shutter step crowd bus engine brakes slurp chew sparkle alarm radio fizz printer kids ball whistle bike_bell train.
10. Write compact code like tpaint.tsx; TypeScript loose.

## Preview / self-check (mandatory)
- Composition `Seg<ID>` in `epEU/full.tsx`. Stills: `cd /home/user/bruno31 && CHROME=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell|head -1) SCALE=0.5 node ep97/stills.cjs epEU/full.tsx Seg<ID> <outdir> <frame> ...`
  (frames relative to segment start; segment lengths: run `node -e` is not needed — length = (S.t1−S.t0)·30, see Seg list via the stills tool errors or compute from timeline).
  Outdir under /tmp/claude-0/s/918908105701/scratchpad/<yourname>/.
- One still every ~2 s, contact sheet (ffmpeg tile or PIL), LOOK at it, fix, repeat until clean; then 3–4 full-size stills (SCALE=1).
- Only edit your own files: `epEU/scenes/<your segments>.ts`, `epEU/loc/<your locations>.ts`. The scene file must keep `export const lines`, `draw`, `sfx`.
- Report when done: per segment shots, gags per line, sfx count, known issues. Short.
