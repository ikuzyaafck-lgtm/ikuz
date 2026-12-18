set -e
k=$1
case $k in S) o=Schritte;; G) o=Gefahr;; K) o=Kartoffel;;esac
audio="$k.wav"
[ -f "$audio" ] || audio="$k.m4a"
ffmpeg -v error -y -threads 3 -framerate 30 -i "${k}frames/element-%04d.jpeg" -i "$audio" -filter_complex "[0:v]scale=1080:1920:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,split=2[a][b]" -map '[a]' -map 1:a -c:v libx264 -preset veryfast -threads 4 -crf 15 -maxrate 13200k -bufsize 13200k -colorspace bt709 -color_trc bt709 -color_primaries bt709 -c:a aac -b:a 192k -movflags +faststart ${o}_V3.mp4 -map '[b]' -map 1:a -c:v libx264 -threads 3 -preset veryfast -crf 19 -maxrate 7750k -bufsize 7750k -colorspace bt709 -color_trc bt709 -color_primaries bt709 -c:a aac -b:a 160k -movflags +faststart ${o}_V3_light.mp4
