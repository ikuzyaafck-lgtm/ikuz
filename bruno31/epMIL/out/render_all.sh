#!/bin/bash
# render LongMIL in 6 chunks (resume-safe), then concat → out/LongMIL_video.mp4
cd /home/user/bruno31
export CHROME=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell|head -1)
N=10412; S=1750; i=0
for a in $(seq 0 $S $((N-1))); do b=$((a+S-1)); [ $b -ge $N ] && b=$((N-1))
  f=epMIL/out/chunks/c$i.mp4
  if [ ! -s $f.done ]; then echo "chunk $i $a-$b $(date +%T)"; node ep97/render97.cjs epMIL/full.tsx LongMIL $f $a-$b && touch $f.done || exit 1; rm -rf /tmp/remotion-webpack-bundle-* 2>/dev/null; fi
  echo "file c$i.mp4" >> /dev/null; i=$((i+1)); done
cd epMIL/out/chunks && ls c*.mp4 | sort -V | sed 's/^/file /' > list.txt && ffmpeg -v error -y -f concat -i list.txt -c copy ../LongMIL_video.mp4 && echo DONE $(date +%T)
