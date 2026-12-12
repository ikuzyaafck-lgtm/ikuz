"""Compare our video's measurements with the reference set.
Usage: python3 -I compare.py <metrics_dir_of_reference> <our_summary.json> [--md out.md]
Reference value = median over the 20 reference videos of each per-video statistic.
Prints a markdown table: metric | ours | reference median [p25..p75] | diff | diff % | in-range.
"""
import sys, json, glob, os, statistics as st
import numpy as np

ref_dir, ours_path = sys.argv[1], sys.argv[2]
md_out = sys.argv[sys.argv.index("--md") + 1] if "--md" in sys.argv else None
refs = [json.load(open(f)) for f in sorted(glob.glob(os.path.join(ref_dir, "*", "summary.json"))) if not os.path.basename(os.path.dirname(f)).startswith("OURS")]
ours = json.load(open(ours_path))

def get(s, path):
    cur = s
    for k in path.split("."):
        if cur is None: return None
        cur = cur.get(k) if isinstance(cur, dict) else None
    return cur

METRICS = [
    ("Яркость L* (среднее)", "brightness.mean", ""),
    ("Контраст RMS L*", "contrast.mean", ""),
    ("Тени: L* 5-й перцентиль", "l_p5.median", ""),
    ("Света: L* 95-й перцентиль", "l_p95.median", ""),
    ("Насыщенность S, %", "saturation.mean", ""),
    ("Резкость (дисперсия лапласиана, 576px)", "sharpness.median", ""),
    ("Плотность краёв Canny, %", "edge_density.median", ""),
    ("Толщина контура, px @1080", "outline_px_1080", ""),
    ("Доля пикселей контура, %", "dark_line_frac.median", ""),
    ("Доля почти чёрного (L*<20), %", "dark_frac.median", ""),
    ("Доля падающих теней, %", "shadow_frac.median", ""),
    ("Доля кадров, где камера стоит", "static_frac", ""),
    ("Скорость камеры, px/с @1080 (медиана)", "cam_speed_px_s_1080", ""),
    ("Сдвиг камеры за кадр, px @1080 (среднее)", "cam_shift_mean_1080", ""),
    ("Доля кадров с зумом/наездом", "zoom_frames_frac", ""),
    ("Доля кадров с панорамой", "pan_frames_frac", ""),
    ("Переходы (жёсткие+мягкие) на 10 с", "transitions_per_10s", ""),
    ("Средняя длина плана, с", "shot_len.mean", ""),
]
rows = []
for name, path, _ in METRICS:
    rv = [get(r, path) for r in refs]; rv = [x for x in rv if x is not None]
    o = get(ours, path)
    if not rv or o is None: continue
    med = float(np.median(rv)); p25, p75 = np.percentile(rv, [25, 75])
    d = o - med; dp = d / med * 100 if med else float("nan")
    ok = "✅" if p25 <= o <= p75 else ("≈" if min(rv) <= o <= max(rv) else "❌")
    rows.append((name, o, med, p25, p75, d, dp, ok))
lines = ["| Метрика | Наш ролик | Оригинал (медиана 20) [p25–p75] | Разница | Разница % | В диапазоне |", "|---|---:|---:|---:|---:|:---:|"]
for name, o, med, p25, p75, d, dp, ok in rows:
    f = (lambda x: f"{x:.3f}") if abs(med) < 2 else (lambda x: f"{x:.1f}")
    lines.append(f"| {name} | {f(o)} | {f(med)} [{f(p25)}–{f(p75)}] | {d:+.3g} | {dp:+.0f}% | {ok} |")
txt = "\n".join(lines); print(txt)
if md_out: open(md_out, "w").write(txt + "\n")
