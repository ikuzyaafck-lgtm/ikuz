"""Ben v3 takes for lines_de.json. Usage: python3 -I v3_gen.py <lines.json> <outdir> <take> [ids comma]"""
import json, sys, os, base64, urllib.request, time
lines, out, k = sys.argv[1], sys.argv[2], sys.argv[3]
only = sys.argv[4].split(",") if len(sys.argv) > 4 else None
VOICE = "aTTiK3YzK3dXETpuDE2h"
for i, (lid, _set, t) in enumerate(json.load(open(lines))):
    if only and lid not in only: continue
    fn = f"{out}/{i:02d}_{lid}_t{k}.mp3"
    import glob as _g
    if _g.glob(f"{out}/*_{lid}_t{k}.mp3"): continue
    if os.path.exists(fn): continue
    body = json.dumps({"text": t, "model_id": "eleven_v3", "language_code": "de", "voice_settings": {"stability": 0.0, "similarity_boost": 0.8, "speed": float(os.environ.get("SPEED", 1.15))}}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128", data=body,
        headers={"xi-api-key": "proxy-injected", "Content-Type": "application/json", "User-Agent": "vo-tool"})
    for a in range(3):
        try: open(fn, "wb").write(urllib.request.urlopen(req, timeout=180).read()); break
        except Exception as e: print("retry", lid, e); time.sleep(5)
    print("ok", i, lid, k, flush=True); time.sleep(0.4)
