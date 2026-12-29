#!/bin/bash
# usage: epNB/render_long.sh <EP dir> <CompId> <Name>  — chunked resume-safe render → mix → Final + Light mp4
EP=$1; ID=$2; NAME=$3; cd /home/user/bruno31
export CHROME=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell|head -1)
END=$(python3 -c "import json;print(json.load(open('$EP/audio/vo_final.json'))['end'])"); N=$(python3 -c "import math;print(math.ceil($END*30))"); S=1800; i=0
mkdir -p $EP/out/chunks
for a in $(seq 0 $S $((N-1))); do b=$((a+S-1)); [ $b -ge $N ] && b=$((N-1))
  f=$EP/out/chunks/c$i.mp4
  if [ ! -e $f.done ]; then echo "chunk $i $a-$b $(date +%T)"; node ep97/render97.cjs $EP/full.tsx $ID $f $a-$b > $EP/out/chunks/c$i.log 2>&1 && touch $f.done || { echo FAIL chunk $i; tail -5 $EP/out/chunks/c$i.log; exit 1; }; fi
  i=$((i+1)); done
(cd $EP/out/chunks && ls c*.mp4 | sort -V | sed 's/^/file /' > list.txt && ffmpeg -v error -y -f concat -i list.txt -c copy ../video.mp4) || exit 1
python3 -I epNB/audio/mixLong.py $EP $EP/out/mix.wav || exit 1
ffmpeg -v error -y -i $EP/out/video.mp4 -i $EP/out/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart $EP/out/${NAME}_Final.mp4
ffmpeg -v error -y -i $EP/out/${NAME}_Final.mp4 -c:v libx264 -crf 19 -maxrate 7750k -bufsize 15500k -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $EP/out/${NAME}_Light.mp4
echo DONE $(date +%T); ls -la $EP/out/*.mp4
