#!/bin/sh
# Measure a rendered video of ours with the SAME script as the reference and compare.
# Usage: analysis/measure_ours.sh <video.mp4> <label>
set -e
cd /home/user/project
V="$1"; L="${2:-OURS}"
mkdir -p analysis_out/ours
cp "$V" "analysis_out/ours/OURS_$L.mp4"
python3 -I analysis/measure.py "analysis_out/ours/OURS_$L.mp4" analysis_out/ours --fps-out 30 --sheets
python3 -I analysis/compare.py analysis_out/metrics "analysis_out/ours/OURS_$L/summary.json" --md "analysis_out/ours/compare_$L.md"
