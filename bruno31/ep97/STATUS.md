# 1997 long — STATUS
Stage: 21.5 s intro test sent for approval (ep97/out/Bruno97_Test_Intro.mp4, not in git).
- Code: ep97/locs.ts (eveningroad, room97 wide layers), ep97/e97.ts (paint), ep97/test.tsx (comp T97), ep97/render97.cjs, ep97/stills.cjs
- Audio: ep97/audio/mix_test.py (VO hook_t1 @0, intro_t1 @8.0; music97 night+nostalgia; SFX). Mix -13.4 LUFS, TP -2.0.
- Render: CHROME=<headless shell> node ep97/render97.cjs ep97/test.tsx T97 ep97/out/T97_video.mp4
- VO v2 (11 lines, v3, speed 1.1) all generated + whisper-checked. Watch: cdshop "Zehenspitzen" heard as "zehn Spitzen", booth "rollt dir/ihr weg".
Next: wait for user OK → full 10–11 min (re-layout VO with sentence pauses, ~24 locations, Felix photo + finale, chunked render).
Long ends with ritual C (Wurst/„Sie sagt…“). Shorts CTA cycle next letter: see ../STATUS.md.

## 2026-12-18 — full video started
- User approved the test ("мясо"). Evening grade = variant 1 "Dämmerung" (paint default gr=1; grade only on evening scenes).
- VO re-layout v2: pauses only between sentences (SENT 0.35–0.6 s, inside ≤0.12 s), hook @0, intro @8.0, scene gap SCENE=2.6 s (wordless establishing beat). First pass total 8:56 at SCENE 0.8 → ~9:30 with 2.6.
- Architecture: kit.ts (camera/props/kw/qcard/grade/registerLoc+pen), T.ts + timeline.json (global times from layout), segments.json + scenes/<ID>_<name>.ts, full.tsx (Long97 + Seg<ID> comps). Brief: BRIEF_SCENES.md.
- 5 builder agents launched: B–F home, G–J town morning, K–N bus/shops, O–R afternoon, S–V finale. A = e97 intro.
- Pending: user decision on 4 optional extra lines (telefonbuch, tvabend, kette, drucker) for 10+ min; then music, SFX synth, kw review, SRT, chunked render, thumbs, texts.

## 2026-12-18 12:30 — FULL VIDEO DONE (sent for review)
- out/Bruno_1997_Final.mp4 (CRF16, 459 MB — too big for chat upload >400 MB, kept on disk), out/Bruno_1997_Light.mp4 (CRF19, 300 MB, sent), 610.2 s, 1920×1080, 30 fps, -13.0 LUFS, TP -1.6.
- out/Bruno_1997.srt (272 cues), out/Bruno_1997_Texte.md, out/thumbs/Thumb1-3.jpg (sent separately).
- Pipeline: video_97/scripts/assemble.py (SCENE=2.6, FORCE=bait_like:1) → timeline97.py → ep97/full.tsx (render: bash out/render_all.sh, 6 chunks) → audio/sfxdump.ts (esbuild) → audio/mix97.py → ffmpeg mux.
- Fixed: 'stunned' face (blue forehead lines) replaced by 'shocked' everywhere; extra index 5 (Felix look-alike) banned.
- ⚑ VO whisper flags (probably mishearing, not re-recorded): booth "dir", modem "heult", miss "dir", cdshop "Zehenspitzen", teuro.
- Next: user feedback → fixes per segment (render only the affected chunk). Shorts CTA cycle unchanged (long video uses ritual C).
