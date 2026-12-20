# epMIL — «Gestern Millionär – heute obdachlos» (long, ~5:47)
Stage (20.12): VO from Кузя (Ben, free acc) → audio/vo.wav with 1 s music after each question; trailer v2 approved («даю добро»);
5 agents build the remaining locations + scenes per part (scenes/P1..P5.ts). Then: full.tsx assembly, global HUD, music, mix, SRT, thumbs, texts.
## Story (approved)
Hook: Bruno in a suit, 2 s before buying a skyscraper for 50 M, handshake → flash → wakes under a bridge, dirty. Note: 50 days, 1 million, else forever.
Day 1: people ignore him (Bahnhof), Pfand bottles 0,25 € → 10 €. Behind the supermarket a hungry dachshund — he gives her half his bun → Wurst. Q1.
Day 2–7: Flohmarkt buy-repair-sell (lamp 2→20 €, bike 10→80 €). Day 5: 1.000 €. Day 7: 1.200 € → too slow.
Suppenküche: Felix (volunteer) gives him soup → «Ich baue ein Imperium» – «Mit Suppe?» – «Nein, mit Currywurst». Stadium queue → old cart «WURST», Wurst on top.
Day 15: 5.000 €. 1 cart → 3 → 8 (pedestrian zone, offices, station). Day 30: 180.000 €. Investor: Stadtfest, 20 stands → millionaire by day 40. Q2.
Not all-in: 10.000 € reserve. Day 34 storm, tents fly, fest cancelled, investor gone. Night: cart broken into, cash gone. Wurst eats poison in the park → vet → he pays everything.
Day 36: 0 €, rain, under the bridge, 14 days left. Felix: «vielleicht reicht's». Wurst (stitched) brings an empty bottle → he laughs → «Tag eins. Nochmal».
Second rise fast; own sauce cooked at night in Felix' kitchen. Day 44 200k, day 48 600k. Q3.
Day 50: 18:00 supermarket chain cancels. 20:00 calls, all no. Felix + people from the bridge/soup kitchen give what they have (3.400 €). Idea: Felix films, presale of the sauce, video goes viral: 640k, 720k, 850k… 23:50 slower, 920, 950 … 999.000 … «Zahlung wird bearbeitet» 3-2-1 → black.
Wakes under the same bridge in his suit. Taxi, the deal partner (crumpled, red eyes): «Herr Bruno! 50 Tage verschwunden!» – hand out like in the hook. Bruno stands up, brushes dust off; Felix runs in → hug; Wurst jumps him, licks his face (drool); partner confused. Phone: Vorbestellungen 1.000.031 €. Deal: yes, tower — but a soup kitchen downstairs, Felix partner. Moral, CTA.
## Rules (Кузя)
Money counter ALWAYS top-left + TAG X/50 often. 1 s music after each question. Camera always moving, Bruno sometimes small (10–25 %). Crowd with different faces; boss only in office/finale.

## Stage 20.12 15:10 — assembly
- P1..P5 scenes done by agents (all verify OK); reviewed by contact sheets. Fixes: P3 money continuity (vet −3.000 €, no TAG 33), P4 ticker removed (HUD only),
  hudTrack viral numbers jump on the spoken words, 1.000.031 € shown exactly; people.ts: partner (rival) gets real suit trousers + black shoes,
  crowd shoes colour defined (runtime spec patch, core untouched).
- New music beds audio/music3.py → audio/music/{lofi,hope,clock,rainpiano}.wav; mixMIL.py switched; question pauses +12 dB swell.
- Thumbs: thumbs.tsx (ThumbsMIL) → out/thumbs/Thumb1_Gestern_Heute / Thumb2_50_Tage / Thumb3_Tag50.jpg. Texts: out/Bruno_Millionaer_Texte.md.
- Render: out/render_all.sh (6 chunks, resume-safe) → out/LongMIL_video.mp4; then mux with out/Bruno_Millionaer_mix.wav → Final + Light.
