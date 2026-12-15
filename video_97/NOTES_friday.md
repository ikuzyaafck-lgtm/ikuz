# 1997 LONG — state (Dec 15, stopped by the weekly limit; resume Friday)
- Text: video_97/scripts/lines_de.json (36 lines, du-narrator, habit gags). User approved ("даю добро").
- VO: Ben v3 takes in video_97/vo/ (t1,t2 all; t3,t4 for pager,booth,run,modem,tvguide,miss,evening).
  Last assemble (FORCE others, new takes for those 7) wrote public/vo.wav + src/shared/vo.json + vo/layout.json; previous = vo/layout_v1.json.
  NEXT: run `python3 -I scripts/linecheck97.py` on those 7 lines, then `python3 scripts/mkshots.py` (shots from layout, ~416 s).
- Plumbing done: 1920x1080, shots.json, tod.ts (day→light evening), camera cut keys, overlay.tsx (key words + question cards),
  Pipeline grade = user reference (day sat x1.08/contrast x1.12, softer + warmer to evening), music97.py (+nostalgia preset).
- 6 scene agents (home, home2, shops, town, town2, yard) per BRIEF.md were cut off by the 5h limit mid-work; their partial
  files are in src/s97/* and src/camera/paths_*.ts. On Friday: resume them (or restart with BRIEF.md), review, then render.
- Then: music per section, sfx, render (~10 h), srt, thumbnails, YouTube texts.

## USER REQUEST Dec 15 evening (apply on Friday)
- TikTok ref for VO vibe: https://vm.tiktok.com/ZGd4n7gNq/ (analyse pace + pauses with whisper, if downloadable).
- VO: NOT rushed. Natural pauses, sighs, whispers, shouts (Ben v3 tags), breathing room. Loosen tighten (bigger MAXGAP/KEEP).
- LENGTH 10–11 min: add more text/gags (now ~7 min).
- NO silent cold open in long videos. Start = INTRO ~3–5 s: light pleasant EVENING, Bruno + Wurst RUN from someone
  (clickbait tease, never resolved), VO starts at 0 s with a strange/unexpected hook line (do NOT repeat the title),
  scary tense music → FLASH / white-out → 1 s calm → fade from black: Bruno wakes in bed in DAY light, alarm → normal start.
- MUSIC: one calm, interesting MAIN theme, QUIETER than in shorts (under the voice almost inaudible, heard in pauses), constant level.
  At special moments crossfade to another track (tense / crazy melody), may rise a little, then crossfade BACK to the main theme.
  Cuts may follow the music changes.
- Subtitles: unchanged (no running subs; key words + .srt).
- INTRO detail: pleasant evening street with cars driving; Bruno + Wurst run along the road; Wurst runs on her little legs,
  then (still running) turns her head back and barks, scared → white FLASH + white-noise burst (flashbang ring) → Bruno wakes calmly.
- VO PAUSES RULE: never pause/breathe INSIDE a sentence. Each sentence is said in one go (fast lines read straight through).
  Pauses/sighs only BETWEEN sentences where the timing calls for it. (Exception: out-of-breath lines while running.)
- User: first long video, doesn't have to be perfect; learn from it.
