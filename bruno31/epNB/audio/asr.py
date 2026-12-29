# ASR with word timestamps for the episode VO files. usage: python3 -I asr.py in.mp3 out.json
import sys, json, subprocess, wave, numpy as np
from faster_whisper import WhisperModel
src, dst = sys.argv[1], sys.argv[2]
tmp = dst + '.16k.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', '16000', tmp], check=True)
with wave.open(tmp) as w: a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
m = WhisperModel('small', device='cpu', compute_type='int8')
segs, info = m.transcribe(a, language='de', word_timestamps=True, vad_filter=False, beam_size=5)
out = []
for s in segs:
    out.append({'s': round(s.start, 3), 'e': round(s.end, 3), 'text': s.text.strip(), 'w': [[round(x.start, 3), round(x.end, 3), x.word.strip()] for x in s.words]})
json.dump({'dur': len(a) / 16000, 'segs': out}, open(dst, 'w'), ensure_ascii=False)
print(dst, len(out), 'segs')
