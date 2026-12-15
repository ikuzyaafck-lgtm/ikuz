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
