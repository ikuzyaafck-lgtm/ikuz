# Football V2: insert Ben's new lines (L1+L2 before the penalty, L3 after the goal) into the V1 VO, shift words/cues/music/questions.
# usage: python3 -I audio/build_v2.py   (from epFB/full) — reads *_v1 files, writes vo.wav, vo_final.json, music_plan.json, scenes/*.cues.json
import json, glob, os, wave, subprocess, numpy as np
WP = json.load(open('audio/warp.json')); INS = WP['ins']; SR = 48000
def n2o_shift(t):  # V1 time → V2 time
    s = 0
    for a, d in INS:
        if t >= a: s += d
    return t + s
def load(f):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
vo = load('audio/vo_v1.wav'); V1 = json.load(open('audio/vo_v1.json'))
parts = []; last = 0
for a, d in INS:
    i = int(a*SR); parts += [vo[last:i], np.zeros(int(d*SR), np.float32)]; last = i
parts.append(vo[last:]); out = np.concatenate(parts)
# make sure the cuts fall into silence
for a, d in INS: print('cut', a, 'peak around', float(np.abs(vo[int((a-.05)*SR):int((a+.05)*SR)]).max()))
ben = json.load(open('../audio/neu/ben_neu.json'))
lvl = 10**(-16/20)
def rms(x): return np.sqrt(np.mean(x[np.abs(x) > 1e-3]**2))
ref = rms(vo)

segs = []
for s in V1['segs']:
    k = n2o_shift(s['s']) - s['s']; s2 = dict(s); s2['s'] = s['s'] + k; s2['e'] = s['e'] + k; s2['w'] = [[w[0]+k, w[1]+k, w[2]] for w in s['w']]; segs.append(s2)
for name, t0, lead, boff in WP['lines']:
    x = load(f'../audio/neu/{name}.wav'); print(name, 'rms', rms(x), 'ref', ref); x *= ref / rms(x); i = int(t0*SR); out[i:i+len(x)] += x
    dur = len(x)/SR
    for s in ben['segs']:
        if s['s'] >= boff - .05 and s['e'] <= boff + dur + .3:
            k = t0 + lead - boff
            segs.append({'s': s['s']+k, 'e': s['e']+k, 'who': 'ben', 'text': s['text'], 'w': [[w[0]+k, w[1]+k, w[2]] for w in s['w']], 'v2': name})
segs.sort(key=lambda s: s['s'])
END = n2o_shift(V1['end'])
w = wave.open('audio/vo.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out,-1,1)*32767).astype(np.int16).tobytes()); w.close()
json.dump({'end': END, 'questions': [n2o_shift(q) for q in V1['questions']], 'lena': V1.get('lena', 0), 'segs': segs}, open('audio/vo_final.json', 'w'), ensure_ascii=False)
# music: shift; silence-ish heartbeat bed under the new lines, music back with the goal
plan = [[n2o_shift(t), k, db] for t, k, db in json.load(open('audio/music_plan_v1.json'))]
os1, os2 = WP['oneshot']; plan = [p for p in plan if not (os1 <= p[0] < os2 - .3)]
plan += [[os1, 'heart', -37], [os1 + 9.6, None, -40]]
plan.sort(key=lambda p: p[0]); json.dump(plan, open('audio/music_plan.json', 'w'))
# cues: shift; drop V1 cues of the replaced penalty shots (V1 341.0 … 343.24), add the one-shot cues
NEW = json.load(open('scenes/V2.cues.json')) if os.path.exists('scenes/V2.cues.json') else []
for f in sorted(glob.glob('scenes/cues_v1/*.cues.json')):
    cs = json.load(open(f)); o = []
    for c in cs:
        if 341.0 <= c[0] < 343.2: continue
        o.append([round(n2o_shift(c[0]), 3)] + c[1:])
    json.dump(o, open('scenes/' + os.path.basename(f), 'w'))
print('END', V1['end'], '->', END, 'segs', len(segs), 'new cues', len(NEW))
