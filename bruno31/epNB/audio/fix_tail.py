# re-transcribe the tail of a Ben file if the full-pass ASR stopped early (whisper sometimes drops the last sentences)
import sys, json, wave, subprocess, numpy as np
from faster_whisper import WhisperModel
k = sys.argv[1]; J = f'asr/{k}.json'; d = json.load(open(J)); last = d['segs'][-1]['e']
if d['dur'] - last < 1.2: print(k, 'tail ok', round(d['dur'] - last, 2)); sys.exit()
t0 = last + 0.05; tmp = f'asr/{k}_tail.wav'
subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t0),'-i',f'src/{k}.mp3','-ac','1','-ar','16000',tmp],check=True)
w = wave.open(tmp); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
m = WhisperModel('small', device='cpu', compute_type='int8')
for s in m.transcribe(a, language='de', word_timestamps=True, condition_on_previous_text=False)[0]:
    ws = [[round(x.start+t0,3), round(x.end+t0,3), x.word.strip()] for x in s.words if x.start + t0 > last - .01]
    if ws: d['segs'].append({'s': ws[0][0], 'e': ws[-1][1], 'text': ' '.join(x[2] for x in ws), 'w': ws}); print(k, 'added', ws[0][0], s.text)
json.dump(d, open(J, 'w'), ensure_ascii=False)
