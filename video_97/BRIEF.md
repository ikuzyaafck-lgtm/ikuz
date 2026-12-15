# 1997 LONG VIDEO — brief for scene agents (lead = main session)

German YouTube channel "Was wäre, wenn…?". Video: **"Was wäre, wenn du heute Morgen im Jahr 1997 aufwachst?"**,
~7 min, **1920×1080, 30 fps**, project `/home/user/project/video_97` (Remotion 4 + r3f, CPU-only headless chromium).
Approved teaser short (9:16) = `/home/user/project/video_90s` (its scene code in `src/s90/*` is copied here and is your
LIBRARY: reuse its components, props, clips, rooms, town square, bus).
Read `/home/user/project/PLAYBOOK.md` §17 (Bruno), §21A (no lines over faces), §22 (Wurst), §30 (ART look), §31 (narrator).

## Hard rules (the user is VERY strict)
- **Bruno is fixed**: ~25, dark hair w/ sideburns + tuft, red cap BACKWARDS, red hoodie with yellow "?", yellow knee shorts,
  red sneakers, clumsy. **Wurst**: brown dachshund (female), red collar, mini red cap backwards, only barks. Use the existing
  rigs (`characters/anim/Bruno`, `characters/wurst/Wurst`) — never redesign. **Wurst is in every scene.**
- Bruno is **animated almost ALWAYS** (never a frozen pose for >1.5 s). Mostly **confusion / smartphone-habit gags +
  clumsy moments** (trips, bumps, tangles, drops things) — NOT acrobatics. The narrator says "du": Bruno on screen IS "you".
- **Location / angle changes often**: new camera set-up every ~3–7 s (use `{cut:true}` keys), sub-locations inside a
  scene (close-up on a prop, other corner of the room, over-the-counter, low angle, high angle, bokeh foreground).
- **ART look always on** (default in this project): thick ink lines, flat clean surfaces, sun from the side, juicy but
  slightly warm/nostalgic colours, rim-lit characters, close shots with bokeh, varied angles, FULL scenes (props, clutter,
  posters, plants, extras drawn in Bruno's style via the Character rig / `ArtCrowd`). Rooms must feel lived-in 90s German.
- **Time of day**: one global phase from `src/shared/tod.ts` → `const ph = todAt(t); const L = light(ph);`. Use L for sun
  (dir/colour/intensity), hemisphere, sky (`GradientSky` with L.skyTop/skyMid/skyHorizon), street lamps (L.lamp 0..1),
  window glow (L.window), interior window light colour (L.interiorWindow). Day = exactly the town ART day values.
  NEVER dark: the evening is a *light* evening (sunset sky, lamps on). Do not invent your own night look; NIGHT/MOOD props are NOT used.
- **No see-through textures** (e.g. a lamp/sign showing through Bruno), **no ink lines across faces**, heads never cut
  except deliberate close-ups, faces readable, characters 30–60 % of frame height in medium shots (16:9!).
- Text on props (signs, price tags, pager, TV) in **German**, readable in close-ups. No real brand logos / real faces
  (fictional names; "Tamagotchi"-like egg toy is fine as a generic shape).

## Plumbing (lead-owned — READ, never edit)
`src/shared/timeline.ts` (SHOTS from `src/shared/shots.json`), `registry.ts` (setGroups/setOrigin/billboards),
`tod.ts`, `camera/rig.ts`, `post/*`, `world/Sets.tsx`, `Main.tsx`, `scripts/*`, `characters/**` (shared rigs).
- Your module `src/s97/<agent>.tsx` exports `HAZE`, `FOG` (records by set id) and `<Name>Sets t>` (already stubbed —
  keep the export names). Register each set root with `setGroups.set(id, group)` at `setOrigin(id)` exactly like
  `src/s90/home.tsx` `Root`. You may add new files `src/s97/<agent>_*.ts(x)` (props, clips). Do NOT edit s90/* or kit/* —
  copy what you need into your own files.
- Your camera file: `src/camera/paths_<agent>.ts` (`PATHS[shotId]: Key[]`, set-local coords; `cut:true` on a key = hard cut).
- **Timing**: shot lengths in shots.json are PROVISIONAL and will change when the final voice is laid out (within ~1–2 h;
  then `src/shared/vo.json` gets word times, global seconds). Always read from/to from `SHOTS` at runtime and drive
  choreography by the normalised shot fraction `u = (t - shot.from)/(shot.to - shot.from)` (or `lt = u * NOMINAL`), like
  s90/home.tsx `local()`. When vo.json is updated, re-sync your key beats (e.g. "leer", "Papier zoomt nicht") to the
  word times: compute the word's fraction inside its shot at runtime from `WORDS` (timeline.ts) so later retimes keep sync.
- Stills to check your work (bundle once, several frames per call, scale 0.5 for speed; CPU is shared by 6 agents —
  keep it lean, ~1 call per iteration): `cd video_97 && node scripts/stills.mjs out/<agent>/<iter> 0.5 <frame> <frame>…`
  (frame = seconds × 30). Look at every still you render. Final check at scale 1 on a few key frames incl. 100 % crops
  around lamps/signs/glass behind Bruno.
- Do not render videos, do not touch `out_share/`, do not git commit (lead commits). If a write is blocked, stop and report.

## Shots (provisional seconds) and what to show
German VO text is in `scripts/lines_de.json` (id → set → text). Gist + staging below. "Q" lines = viewer question: Bruno +
Wurst look into the camera, waiting, small idle gags; the lead adds a 2-D question card; ~2 s after the VO ends.

### Agent **home** → sets `room`, `hall`, `kitchen` (reuse s90/home.tsx bedroom + kitchen; build the HALL new)
- `cold` (2 s, no VO): Bruno jolts awake in bed, panics, gropes under the pillow for the phone, FALLS half out of bed;
  Wurst pops out of the duvet with cassette tape on her ears; pager beeps on the nightstand.
- `intro`: camera tours the 90s room (poster of a fictional band, cassette tower, lava lamp, CRT TV, sticker album) →
  Bruno on the bed swipes the pager like a smartphone, taps it, shakes it.
- `intro2`: "Kein Internet. Kein Navi. Kein WhatsApp." — Bruno holds the pager up looking for signal/Wi-Fi, climbs on the
  bed, tips over; Wurst sniffs the boombox. Ends on Bruno + Wurst together.
- `alarm`: radio alarm clock blares (music notes, "DJ" speech burst over the song) → Bruno shouts at it "Alexa, aus!" →
  nothing → slaps around, can't find the button, knocks the radio off the nightstand (clumsy), Wurst covers her ears.
- `vcr` (HALL): VCR on a hall cabinet blinking "00:00" (big readable LCD, blink 1 Hz) → Bruno presses buttons, it keeps
  blinking → Wurst barks at the digits. Hall: Raufaser wallpaper, coat rack, mirror, shoe pile, runner rug, door.
- `note` (KITCHEN): fridge note "Bin einkaufen. Ruf Oma an!" (readable) → Bruno waits for it to "load", then DOUBLE-TAPS it
  (expects a heart) → nothing; Wurst on the Eckbank.
- `phone` (HALL): wall phone with long COILED cord; Bruno dials by heart (rotary or push-button); the cord tangles round
  him and Wurst (clumsy), family member silhouette/door ajar (everyone hears); last beat: Bruno thinks, can't remember his
  own number (question marks).
- `q1` (HALL): Bruno sits on the floor tangled in the cord, Wurst on his lap, both look into camera; idle blinks.

### Agent **home2** → sets `living`, `study` (new rooms; build on s90/home_kit + home_furniture)
- `teletext` (LIVING: big Schrankwand, CRT TV, sofa, coffee table, plants, doily): TV shows Teletext page 100 (blocky
  coloured text, "100 ARD-TEXT"-like but fictional name) → Bruno tries to SWIPE/scroll on the TV glass → static crackle
  (zap lines, hair stands up).
- `dogshow`: TV shows a fictional dog-detective series (cartoon police dog) → Wurst sits in front, hypnotised, then salutes
  with a paw, wears a mini police cap moment.
- `tvguide`: Bruno looks for "Netflix" on the TV (remote lost, digs in the sofa cushions, finds it under Wurst) → flips a
  thick TV-guide magazine → "Folge verpasst = weg" beat (dramatic zoom on his face); VHS recorder with REC.
- `pager`: pager beeps "BRUNNEN 17 UHR" (close-up readable) → Bruno holds the pager to his mouth like a voice message,
  then shrugs, nods "Also gut".
- `pc` (STUDY: dad's office, big beige PC tower + CRT monitor, desk, shelf of folders, joystick, floppy disks): "Jetzt wird
  gezockt!" Bruno sits down excited, presses power → boot screen / progress, he waits, drums fingers, clock on the wall
  spins, Wurst falls asleep on the keyboard tray / his lap.
- `modem`: external modem with blinking LEDs (sound bars) → Wurst howls along → web page loads line by line on the CRT →
  in the doorway mum (Character extra) lifts the phone receiver → "VERBINDUNG GETRENNT" on screen → Bruno facepalm.

### Agent **shops** → sets `kiosk`, `video`, `photo` (three small shop interiors / counters; one shared "small shop" kit)
- `kiosk` (Büdchen at the corner, can be exterior window counter + interior): magazines rack, jars of sweets, "Brause"
  sachets, sticker packs, newspapers; kiosk owner (Character extra, moustache) gives Wurst a treat; Bruno bumps his head on
  the awning / counter shutter (clumsy).
- `tamagotchi`: an egg-shaped toy with a tiny screen on the counter → Bruno puzzled "Was ist das?" → reaches for his pocket
  to ask ChatGPT → empty → turns to the owner who explains (speech bubble with the egg icon).
- `pay`: Bruno holds a card to the counter for contactless → nothing → pays with Mark coins/notes (coloured DM-like notes,
  fictional), mental maths floating "÷2 … fast" / "1 € = 1,95583 DM".
- `video` (VIDEOTHEK): shelves of VHS boxes (fictional titles), sign "Bitte zurückspulen!", no search bar: Bruno walks
  shelf by shelf, typing in the air; rule 1 rewind sign; rule 2 Wurst grabs a tape.
- `bandsalat`: Wurst chews the tape, tape spaghetti everywhere, Bruno winds it back with a pencil (speed lines).
- `photo` (DROGERIE photo counter): disposable camera, Bruno clicks 27 times at Wurst (counter on the camera 27→0), then a
  "selfie" holding it backwards → flash in his face.
- `thumb`: hands the film in ("Abholung in 1 Woche" sign), calendar pages fly (a week), gets the prints → half of them show
  a giant blurry THUMB (make those prints readable in close-up).

### Agent **town** → sets `town` (market square, day), `bakery` (new bakery interior)
- `bakery` (BAKERY interior: counter, baskets of Brötchen, Brezeln, cakes, ice-cream freezer, price tags in DM/Pf readable:
  "Brötchen 0,40 DM", "Kugel Eis 1,00 DM" — keep them as stylised tags, the VO says "ein paar Groschen" / "rund eine Mark"):
  Bruno's jaw drops at the prices, pulls out a wallet to buy EVERYTHING (arms full, wobbling stack, clumsy), baker extra;
  Wurst stares at a pretzel.
- `teuro`: quick flash-forward gag: the price tags flip like a split-flap to "€" and double; Bruno and Wurst gasp.
- `booth` (TOWN square, reuse MarketSquare + PhoneBooth): phone card empty (display "0,00"), Bruno searches pockets, coin
  slips and ROLLS away across the cobbles, Wurst chases and brings it back in her mouth.
- `mum`: Bruno in the booth, polite face, "Hallo?" — Jens's mum (speech bubble with a lady icon) → "Jens ist schon weg"
  → Bruno hangs up, looks around the empty square (camera high wide: people but no Jens).
- `map`: giant paper city map ("Stadtplan"), Bruno tries pinch-zoom with two fingers, wind flaps it over his head, Wurst
  trapped under it, refolding fails into a crumpled ball.
- `busstop`: bus stop with a paper timetable; Bruno taps it like a live-tracking app; the bus is just pulling away
  (runs after it, trips).

### Agent **town2** → sets `bus` (reuse s90 town_bus), `square` (copy of the market square for the 17:00 fountain scene), `station` (Bahnhof square with a SECOND fountain)
- `walkman` (BUS): Bruno with Walkman + foam headphones, nostalgic face, recording memory (thought bubble: radio + finger on
  REC); Wurst on the next seat, ears flapping at the window.
- `skip`: wants "next song" → presses FF, whirring, guesses, stops, wrong song; batteries die → music notes droop/warble;
  tape jams → pencil rescue (the famous move, close-up).
- `window`: dreamy moment (warm light through the window, he is a kid again for a second) → "das musst du fotografieren!"
  → hand in pocket → empty → FACEPALM; Wurst copies the facepalm with her paw.
- `q2`: Bruno + Wurst on the bus seat look into camera, waiting (head bob to the walkman).
- `fountain` (SQUARE, golden 17:00, ph≈0.55): clock 17:00 → 17:05 → 17:10, nobody; phone booth RINGS next to him; Bruno
  picks up — it's Jens (speech bubble) "Ich steh am Brunnen … am Bahnhof!" → Bruno's face.
- `run` (STATION square with another fountain, ph≈0.7, lamps not yet on): "Standort teilen?" Bruno looks at his empty
  hand → then Bruno + Wurst RUN across town (cuts: street, corner, almost knocked over a bike, slides), arrive panting at
  the station fountain where Jens (new Character extra: friend, same art style, different colours, NOT a Bruno copy)
  waves; laugh together.

### Agent **yard** → set `yard` (Hinterhof / Bolzplatz between apartment blocks, light evening, ph 0.9→1)
- `evening`: sunset sky, kids (Character extras) play football on a small fenced pitch, nobody has a phone; the street
  lamps switch ON one by one; mum on a balcony calls "Abendessen!" (speech bubble with a pot icon), neighbours' windows warm.
- `miss`: Bruno sits on a curb, Wurst lays her head on his knee; slow push-in, warm rim light; quiet moment.
- `q3`: both look into camera, waiting.
- `ritual` (end ritual, PLAYBOOK §22): Wurst "Wuff!" → Bruno leans in and listens → "Sie sagt: Abonnieren! … und sie will
  ihre Hundeserie zurück" → Bruno laughs; the lead fades to black (keep animating through the last second).
Light evening: lamps on (L.lamp→1) but the sky still light (pink/orange/blue), faces well lit. NOT dark.

## Deliver
When done: list what you built (sets, props, clips), the camera set-ups per shot, the still paths you checked (incl. the
100 % crops), and every known issue. Keep the report short and factual.
