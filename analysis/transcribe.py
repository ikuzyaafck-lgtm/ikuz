# Transcribe every sample with word timestamps (faster-whisper, CPU int8)
import sys, json, glob, os, subprocess
import numpy as np
from faster_whisper import WhisperModel
out = sys.argv[2]; os.makedirs(out, exist_ok=True)
m = WhisperModel(sys.argv[3] if len(sys.argv) > 3 else "medium.en", device="cpu", compute_type="int8", cpu_threads=4)
for f in sorted(glob.glob(os.path.join(sys.argv[1], "*.mp4"))):
    name = os.path.basename(f)[:-4]
    dst = os.path.join(out, name + ".json")
    if os.path.exists(dst): continue
    pcm = subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True,check=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    segs, info = m.transcribe(audio, language="en", word_timestamps=True, vad_filter=False, beam_size=5)
    words, segments = [], []
    for s in segs:
        segments.append({"start": s.start, "end": s.end, "text": s.text.strip()})
        for w in s.words: words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3), "p": round(w.probability, 3)})
    json.dump({"file": name, "duration": info.duration, "segments": segments, "words": words}, open(dst, "w"), indent=1)
    print(name, len(words), flush=True)
