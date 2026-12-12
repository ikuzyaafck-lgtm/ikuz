"""Palette on EVERY frame (downscaled 144x256): hue histogram of saturated pixels
(S>0.25, V>0.2), warm (h<50deg or >330) vs cool (170-260) share, k-means 6 colours.
Usage: python3 -I palette.py <out.json> <videos...>"""
import sys, json, cv2, numpy as np
out = {}; allpix = []
for v in sys.argv[2:]:
    cap = cv2.VideoCapture(v); H = np.zeros(36); px = []; i = 0
    while True:
        ok, f = cap.read()
        if not ok: break
        i += 1
        s = cv2.resize(f, (144, 256), interpolation=cv2.INTER_AREA); hsv = cv2.cvtColor(s, cv2.COLOR_BGR2HSV).reshape(-1, 3).astype(float)
        m = (hsv[:, 1] > 64) & (hsv[:, 2] > 51)
        H += np.histogram(hsv[m, 0] * 2, bins=36, range=(0, 360))[0]
        if i % 10 == 0: px.append(s.reshape(-1, 3)[::7])
    H /= H.sum(); ang = np.arange(5, 360, 10)
    warm = float(H[(ang < 50) | (ang > 330)].sum()); cool = float(H[(ang > 170) & (ang < 260)].sum())
    P = np.concatenate(px).astype(np.float32); allpix.append(P[::3])
    _, lab, cen = cv2.kmeans(P, 6, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1), 2, cv2.KMEANS_PP_CENTERS)
    cnt = np.bincount(lab.ravel(), minlength=6) / len(lab)
    cols = ["#%02x%02x%02x" % tuple(int(x) for x in c[::-1]) for c in cen]
    out[v.split("/")[-1]] = {"warm": warm, "cool": cool, "hue_hist": H.tolist(), "kmeans": sorted(zip(cnt.tolist(), cols), reverse=True)}
    print(v.split("/")[-1][:28], f"warm={warm:.2f} cool={cool:.2f}", [c for _, c in out[v.split('/')[-1]]["kmeans"]])
json.dump(out, open(sys.argv[1], "w"), indent=1)
