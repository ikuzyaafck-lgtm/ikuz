import json, re, subprocess, numpy as np, difflib
from faster_whisper import WhisperModel
L = json.load(open("scripts/lines_de.json")); lay = json.load(open("vo/layout.json"))
a = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","public/vo.wav","-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout,np.float32)
m = WhisperModel("small", compute_type="int8")
NUM = {"neunzehnhundertsiebenundneunzig": "1997", "siebzehn": "17"}
def norm(w): w = re.sub(r"[^a-zäöüß0-9']", "", w.lower()); return NUM.get(w, w)
for i,(lid,st,txt) in enumerate(L):
    s,e = lay["starts"][i]-0.05, lay["ends"][i]+0.08
    segs,_ = m.transcribe(a[int(s*16000):int(e*16000)], language="de", word_timestamps=True)
    ws=[(w.word.strip(),w.probability) for sg in segs for w in sg.words]
    tgt=[norm(w) for w in re.sub(r"\[[^]]*\]","",txt).split() if norm(w)]; got=[norm(w) for w,_ in ws if norm(w)]
    bad=[]
    for op,a1,a2,b1,b2 in difflib.SequenceMatcher(None,tgt,got).get_opcodes():
        if op!="equal": bad.append(f"{op}:{' '.join(tgt[a1:a2])}->{' '.join(got[b1:b2])}")
    low=[f"{w}({p:.2f})" for w,p in ws if p<0.4]
    if bad or low: print(lid, "|", "; ".join(bad), "| low:", " ".join(low))
