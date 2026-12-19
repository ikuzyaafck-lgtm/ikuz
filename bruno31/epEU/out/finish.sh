# concat chunks + cues + mix + mux (final CRF16 / light CRF19 maxrate 7750k)
set -e; cd /home/user/bruno31/epEU/out
ls $PWD/chunks/c*.mp4 | sort | sed 's/^/file /' > chunks/list.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i chunks/list.txt -c copy LongEU_video.mp4
/home/user/bruno31/epEU/audio/cues.sh
python3 -I /home/user/bruno31/epEU/audio/mixEU.py Bruno_1Euro_mix.wav
ffmpeg -loglevel error -y -i LongEU_video.mp4 -i Bruno_1Euro_mix.wav -map 0:v -map 1:a -c:v libx264 -crf 16 -maxrate 13M -bufsize 26M -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart Bruno_1Euro_Final.mp4
ffmpeg -loglevel error -y -i LongEU_video.mp4 -i Bruno_1Euro_mix.wav -map 0:v -map 1:a -c:v libx264 -crf 19 -maxrate 7750k -bufsize 15500k -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart Bruno_1Euro_Light.mp4
ls -la Bruno_1Euro_*.mp4
