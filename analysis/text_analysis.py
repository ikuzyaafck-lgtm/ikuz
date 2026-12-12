"""Text metrics from word-timestamped transcripts.
Usage: python3 -I text_analysis.py <transcripts_dir> <out.json> <out_texts.md>
Per video: words, duration of speech, words/s (overall and per 5 s window), pauses
(gaps >= 0.25 s between words) with positions, sentence lengths, first sentence
(words, seconds, has question/number/negation/"but"), last sentence, repeated
content words, questions, second-person "you" rate.
"""
import sys, json, glob, os, re, statistics as st
from collections import Counter

STOP = set("""a an the and or but so to of in on at for with is are was were be been it its it's this that these those
i you he she they we me him her them us my your his their our as by from up out if then than just not no do does did
have has had will would can could there here what when where who why how which all one into over about more very too
like get got""".split())

src, out_json, out_md = sys.argv[1], sys.argv[2], sys.argv[3]
res, md = [], ["# Расшифровки 20 роликов (faster-whisper medium.en, тайм-коды слов)\n"]
for f in sorted(glob.glob(os.path.join(src, "*.json"))):
    d = json.load(open(f)); W = d["words"]
    if not W: continue
    name = d["file"]
    toks = [re.sub(r"[^\w'%$]", "", w["w"]).lower() for w in W]
    t0, t1 = W[0]["s"], W[-1]["e"]
    gaps = [(W[i]["s"] - W[i - 1]["e"], W[i - 1]["e"], W[i - 1]["w"]) for i in range(1, len(W))]
    pauses = [(round(g, 2), round(t, 2), w) for g, t, w in gaps if g >= 0.25]
    # sentences from punctuation in whisper words
    sents, cur, cs = [], [], W[0]["s"]
    for w in W:
        cur.append(w)
        if re.search(r"[.!?]$", w["w"]):
            sents.append({"text": " ".join(x["w"] for x in cur), "n": len(cur), "s": cur[0]["s"], "e": cur[-1]["e"]}); cur = []
    if cur: sents.append({"text": " ".join(x["w"] for x in cur), "n": len(cur), "s": cur[0]["s"], "e": cur[-1]["e"]})
    first, last = sents[0], sents[-1]
    content = [t for t in toks if t and t not in STOP and len(t) > 2]
    rep = Counter(content).most_common(6)
    win = []
    for a in range(0, int(t1) + 1, 5):
        win.append(sum(1 for w in W if a <= w["s"] < a + 5) / 5)
    q = sum(1 for s in sents if s["text"].strip().endswith("?"))
    you = sum(1 for t in toks if t in ("you", "your", "you're", "yourself"))
    nums = sum(1 for w in W if re.search(r"\d", w["w"]))
    r = dict(name=name, words=len(W), speech_start=round(t0, 2), speech_end=round(t1, 2), video_dur=round(d["duration"], 2),
             wps=round(len(W) / (t1 - t0), 2), wps_windows=win,
             n_pauses=len(pauses), pauses_per_10s=round(len(pauses) / (t1 - t0) * 10, 2),
             pause_mean=round(st.mean([p[0] for p in pauses]), 2) if pauses else 0, pause_max=max([p[0] for p in pauses], default=0),
             pauses=pauses, n_sent=len(sents), sent_len_mean=round(st.mean(s["n"] for s in sents), 1), sent_len_median=st.median(s["n"] for s in sents),
             first=first, first_words=first["n"], first_secs=round(first["e"] - first["s"], 2),
             last=last, last_words=last["n"], questions=q, you_per_100=round(you / len(W) * 100, 1), numbers=nums,
             top_repeats=rep, tail_silence=round(d["duration"] - t1, 2))
    res.append(r)
    md.append(f"\n## {name}\n_{r['words']} слов · {r['wps']} сл/с · пауз ≥0.25 с: {r['n_pauses']} · первая фраза {r['first_words']} слов / {r['first_secs']} с_\n")
    for s in sents: md.append(f"- `{s['s']:5.2f}` {s['text']}")
json.dump(res, open(out_json, "w"), indent=1, ensure_ascii=False)
open(out_md, "w").write("\n".join(md))
A = lambda k: [r[k] for r in res]
print("videos", len(res))
for k in ["words", "wps", "pauses_per_10s", "pause_mean", "sent_len_mean", "first_words", "first_secs", "last_words", "questions", "you_per_100", "speech_start", "tail_silence"]:
    v = A(k); print(f"{k:16s} median={st.median(v):6.2f} mean={st.mean(v):6.2f} min={min(v):6.2f} max={max(v):6.2f}")
