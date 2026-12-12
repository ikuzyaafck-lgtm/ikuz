"""Measure caption geometry: white (L>92,S<25) glyph pixels with a dark stroke next to them,
inside y in [0.45,0.95]. Per frame: centre y (fraction of height), text height and width
(fraction of frame), from connected components. Every 3rd frame (10 fps) of each video.
Usage: python3 -I subtitle_measure.py <out.json> <videos...>"""
import sys, json, cv2, numpy as np
res = {}
for v in sys.argv[2:]:
    cap = cv2.VideoCapture(v); i = -1; ys, hs, ws = [], [], []
    while True:
        ok, f = cap.read()
        if not ok: break
        i += 1
        if i % 3: continue
        f = cv2.resize(f, (576, 1024)); hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
        white = ((hsv[..., 2] > 235) & (hsv[..., 1] < 25)).astype(np.uint8)
        dark = (hsv[..., 2] < 50).astype(np.uint8)
        near_dark = cv2.dilate(dark, np.ones((5, 5), np.uint8))
        m = white & near_dark; m[:460] = 0; m[975:] = 0
        n, lab, st, cen = cv2.connectedComponentsWithStats(m)
        boxes = [st[k] for k in range(1, n) if 15 < st[k][4] < 3000 and 6 < st[k][3] < 80]
        if len(boxes) < 3: continue
        # group glyphs that share a baseline band (largest cluster by y)
        yc = np.array([b[1] + b[3] / 2 for b in boxes]); med = np.median(yc)
        g = [b for b, y in zip(boxes, yc) if abs(y - med) < 25]
        if len(g) < 3: continue
        x0 = min(b[0] for b in g); x1 = max(b[0] + b[2] for b in g); y0 = min(b[1] for b in g); y1 = max(b[1] + b[3] for b in g)
        if x1 - x0 < 40: continue
        ys.append((y0 + y1) / 2 / 1024); hs.append(np.median([b[3] for b in g]) / 1024); ws.append((x1 - x0) / 576)
    res[v.split("/")[-1]] = {"frames_with_caption": len(ys), "y_center_median": float(np.median(ys)), "glyph_h_median": float(np.median(hs)), "width_median": float(np.median(ws))}
    print(v.split("/")[-1][:30], {k: round(x, 3) for k, x in res[v.split('/')[-1]].items()})
json.dump(res, open(sys.argv[1], "w"), indent=1)
