"""Ben v3 per-line takes with timestamps. Usage: python3 -I v3_lines.py <outdir> <take_no>"""
import json, sys, base64, urllib.request, time
out, k = sys.argv[1], sys.argv[2]
VOICE = "aTTiK3YzK3dXETpuDE2h"
TAGGED = [
 "[whispers] Was wäre, wenn du heute Morgen aufwachst … [excited] und es ist neunzehnhundertsiebenundneunzig?",
 "[curious] Deine Hand sucht das Handy. [shouting] Kein Handy! [confused] Nur ein Pager. [whispers] Und eine Nachricht: Am Brunnen. Siebzehn Uhr. Komm allein.",
 "[sarcastic] Samstag. Neunzehnhundertsiebenundneunzig. Ein Foto davon? [laughs] Womit denn?",
 "[curious] Wer hat geschrieben? Das weiß nur dein bester Kumpel Jens. Also: Telefonzelle. [nervous] Und dran ist … seine Mutter. „Jens ist schon weg.“ [sighs] Das war's. Jetzt erreichst du ihn nicht mehr.",
 "[softly] Im Walkman läuft deine Kassette, und für einen Moment bist du wieder da. [whispers] Die Hand greift in die Tasche … leer.",
 "[whispers] Siebzehn Uhr. Am Brunnen. Niemand. Die Minuten vergehen. Immer noch niemand …",
 "[excited] Und dann … KLINGELT DIE TELEFONZELLE! [whispers] Direkt neben dir …",
 "Sie sagt: [excited] Wie's weitergeht? Das ganze Video gibt's auf meinem Kanal!",
]
for i, t in enumerate(TAGGED):
    body = json.dumps({"text": t, "model_id": "eleven_v3", "language_code": "de", "voice_settings": {"stability": 0.0, "similarity_boost": 0.8, "speed": float(__import__("os").environ.get("SPEED", 1.0))}}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128", data=body,
        headers={"xi-api-key": "proxy-injected", "Content-Type": "application/json", "User-Agent": "vo-tool"})
    d = json.load(urllib.request.urlopen(req, timeout=180))
    open(f"{out}/L{i}_t{k}.mp3", "wb").write(base64.b64decode(d["audio_base64"]))
    json.dump({"text": t, "alignment": d.get("alignment")}, open(f"{out}/L{i}_t{k}.json", "w"), ensure_ascii=False)
    print("ok", i, k); time.sleep(0.5)
