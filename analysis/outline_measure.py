"""Precise outline thickness on EVERY frame. thickness = 2*distance on the ridge of the
dark-line mask, DIST_MASK_PRECISE, trimmed mean of ridge values <= 8 px (576 wide), reported @1080.
Usage: python3 -I outline_measure.py <video> <out_json>"""
import sys, json, cv2, numpy as np
cap = cv2.VideoCapture(sys.argv[1]); fps = cap.get(cv2.CAP_PROP_FPS); step = max(1, round(fps / 30))
vals, i = [], -1
while True:
    ok, fr = cap.read()
    if not ok: break
    i += 1
    if i % step: continue
    f = cv2.resize(fr, (576, 1024), interpolation=cv2.INTER_AREA)
    g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY); s = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)[..., 1]
    m = ((g < 55) & (s < 140)).astype(np.uint8)
    if m.sum() < 200: continue
    d = cv2.distanceTransform(m, cv2.DIST_L2, cv2.DIST_MASK_PRECISE)
    ridge = (d > 0.6) & (d >= cv2.dilate(d, np.ones((3, 3), np.uint8)) - 1e-6)
    v = d[ridge]; v = v[v <= 8]
    if len(v) < 50: continue
    lo, hi = np.percentile(v, [10, 90]); v = v[(v >= lo) & (v <= hi)]
    vals.append(float(v.mean() * 2 * 1080 / 576))
json.dump({"frames": len(vals), "outline_px_1080_mean": float(np.mean(vals)), "median": float(np.median(vals)), "p25": float(np.percentile(vals, 25)), "p75": float(np.percentile(vals, 75))}, open(sys.argv[2], "w"))
print(sys.argv[1].split("/")[-1], round(float(np.median(vals)), 2))
