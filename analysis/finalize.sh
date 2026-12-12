#!/bin/sh
# Final step for a rendered short: audio to -17.3 LUFS (reference median), then measure vs reference.
# Usage: analysis/finalize.sh <raw.mp4> <final.mp4> <label>
set -e
RAW="$1"; OUT="$2"; L="$3"; G="${4:-curves=all='0/0 0.15/0.07 0.5/0.53 0.85/0.87 1/0.96',eq=saturation=1.42}"
# final grade (calibrated on video 1 against the reference: L*, contrast, p5, saturation, near-black all in range)
ffmpeg -v error -y -i "$RAW" -vf "$G" -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -af "loudnorm=I=-17.3:LRA=7:TP=-1.5" -ar 48000 -c:a aac -b:a 192k -movflags +faststart "$OUT"
ffmpeg -nostats -i "$OUT" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
cd /home/user/project && sh analysis/measure_ours.sh "$OUT" "$L" > "analysis_out/ours/measure_$L.log" 2>&1 && echo "measured $L"
python3 -I analysis/outline_measure.py "$OUT" "analysis_out/ours/OURS_$L/outline.json" >> "analysis_out/ours/measure_$L.log" 2>&1 && echo "outline $L"
