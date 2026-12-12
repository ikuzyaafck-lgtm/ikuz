"""Frame-by-frame measurement of a short video. Reads EVERY frame (no sampling).

Usage: python3 -I measure.py <video.mp4> <out_dir> [--sheets] [--fps-out 30]

All image metrics are computed on frames normalised to 576x1024 so that sources of
different resolutions are comparable. Lengths (outline thickness, camera shift) are
reported both at 576-wide and scaled to 1080-wide ("_1080").

Outputs in <out_dir>/<name>/:
  frames.csv   one row per analysed frame: t, brightness, contrast, saturation,
               sharpness, edge_density, outline_px, dark_frac, shadow_frac,
               tx, ty, scale, rot, cam_shift, static, cut
  cuts.csv     every detected cut (frame, t, score) + cuts/<name>_cutNN.jpg pairs
  summary.json per-video aggregates
  sheets/      contact sheets, 2 s each (60 frames @30 fps), 10x6 grid
"""
import sys, os, json, math, csv, argparse
import numpy as np, cv2

W, H = 576, 1024
ap = argparse.ArgumentParser()
ap.add_argument("video"); ap.add_argument("out")
ap.add_argument("--sheets", action="store_true")
ap.add_argument("--fps-out", type=float, default=30.0, help="analyse at this rate (60 fps sources are decimated to 30 so numbers are comparable)")
a = ap.parse_args()

name = os.path.splitext(os.path.basename(a.video))[0]
od = os.path.join(a.out, name); os.makedirs(od, exist_ok=True)
if a.sheets: os.makedirs(os.path.join(od, "sheets"), exist_ok=True)
os.makedirs(os.path.join(od, "cuts"), exist_ok=True)

cap = cv2.VideoCapture(a.video)
src_fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
step = max(1, round(src_fps / a.fps_out))
fps = src_fps / step

lk = dict(winSize=(21, 21), maxLevel=3, criteria=(cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 30, 0.01))

def outline_thickness(gray, hsv):
    """Thickness of dark comic outlines: dark, low-saturation pixels; thickness =
    2 * distance-transform value on the ridge (local maxima) of the dark mask."""
    mask = ((gray < 55) & (hsv[..., 1] < 140)).astype(np.uint8)
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    if mask.sum() < 200: return float("nan"), float(mask.mean())
    dist = cv2.distanceTransform(mask, cv2.DIST_L2, 3)
    dil = cv2.dilate(dist, np.ones((3, 3), np.uint8))
    ridge = (dist > 0) & (dist >= dil - 1e-6)
    vals = dist[ridge]
    # only line-like structures (ignore big black blobs such as pupils/night sky)
    vals = vals[vals <= 8]
    if len(vals) < 50: return float("nan"), float(mask.mean())
    return float(np.median(vals) * 2.0), float(mask.mean())

rows, sheet, sheet_idx, prev = [], [], 0, None
prev_hist, prev_small, idx, fno = None, None, 0, -1
cut_frames, prev_frame_bgr = [], None
hist_hist, small_hist = [], []
while True:
    ok, fr = cap.read()
    if not ok: break
    fno += 1
    if fno % step: continue
    t = idx / fps
    f = cv2.resize(fr, (W, H), interpolation=cv2.INTER_AREA)
    gray = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
    lab = cv2.cvtColor(f, cv2.COLOR_BGR2LAB)
    L = lab[..., 0].astype(np.float32) * (100 / 255)
    brightness = float(L.mean())                      # CIE L*, 0..100
    contrast = float(L.std())                         # RMS contrast in L*
    p5, p95 = np.percentile(L, [5, 95])
    sat = float(hsv[..., 1].mean() / 255 * 100)       # HSV S, 0..100
    lap = cv2.Laplacian(gray, cv2.CV_64F)
    sharp = float(lap.var())                          # variance of Laplacian
    edges = cv2.Canny(gray, 80, 160)
    edge_density = float((edges > 0).mean() * 100)
    th, dark_line_frac = outline_thickness(gray, hsv)
    dark_frac = float((L < 20).mean() * 100)
    # cast shadow proxy: darker-than-local, coloured (not black outline) pixels
    blur = cv2.GaussianBlur(L, (0, 0), 25)
    shadow = ((L < blur - 12) & (hsv[..., 1] > 40) & (L > 20))
    shadow_frac = float(shadow.mean() * 100)

    # --- cut detection: HSV histogram distance + pixel difference
    small = cv2.resize(gray, (144, 256)).astype(np.float32)
    hist = cv2.calcHist([hsv], [0, 1], None, [32, 16], [0, 180, 0, 256]); cv2.normalize(hist, hist)
    cut_score = 0.0
    if prev_hist is not None:
        hd = cv2.compareHist(prev_hist, hist, cv2.HISTCMP_BHATTACHARYYA)
        pd = float(np.abs(small - prev_small).mean()) / 255
        cut_score = hd * 0.6 + pd * 2.0
    hist_hist.append(hist); small_hist.append(small)
    if len(hist_hist) > 7: hist_hist.pop(0); small_hist.pop(0)
    soft_score = 0.0
    if len(hist_hist) == 7:   # change over 6 frames (0.2 s) -> dissolves / whip transitions
        soft_score = cv2.compareHist(hist_hist[0], hist, cv2.HISTCMP_BHATTACHARYYA) * 0.6 + float(np.abs(small - small_hist[0]).mean()) / 255 * 2.0

    # --- global camera motion: LK features + partial affine (tx, ty, scale, rot)
    tx = ty = rot = 0.0; scale = 1.0; ninl = 0
    sg = cv2.resize(gray, (288, 512))
    if prev is not None:
        p0 = cv2.goodFeaturesToTrack(prev, 400, 0.01, 7)
        if p0 is not None and len(p0) >= 12:
            p1, st, _ = cv2.calcOpticalFlowPyrLK(prev, sg, p0, None, **lk)
            g = st.ravel() == 1
            if g.sum() >= 12:
                M, inl = cv2.estimateAffinePartial2D(p0[g], p1[g], method=cv2.RANSAC, ransacReprojThreshold=1.5)
                if M is not None:
                    ninl = int(inl.sum())
                    scale = float(math.hypot(M[0, 0], M[1, 0]))
                    rot = float(math.degrees(math.atan2(M[1, 0], M[0, 0])))
                    tx, ty = float(M[0, 2]) * 2, float(M[1, 2]) * 2   # back to 576-wide px
                    # translation of the frame centre (removes scale/rot coupling)
                    cx, cy = 144, 256
                    c2 = M @ np.array([cx, cy, 1.0])
                    tx, ty = float(c2[0] - cx) * 2, float(c2[1] - cy) * 2
    # zoom expressed as px of edge displacement at frame corner
    zoom_px = abs(scale - 1) * math.hypot(W, H) / 2
    cam_shift = math.hypot(tx, ty) + zoom_px + abs(math.radians(rot)) * math.hypot(W, H) / 2
    rows.append(dict(t=round(t, 4), frame=idx, brightness=brightness, contrast=contrast,
                     l_p5=float(p5), l_p95=float(p95), saturation=sat, sharpness=sharp,
                     edge_density=edge_density, outline_px=th, dark_line_frac=dark_line_frac * 100,
                     dark_frac=dark_frac, shadow_frac=shadow_frac,
                     tx=tx, ty=ty, scale=scale, rot=rot, zoom_px=zoom_px, cam_shift=cam_shift,
                     inliers=ninl, cut_score=cut_score, soft_score=soft_score))

    if a.sheets:
        th_img = cv2.resize(f, (96, 170), interpolation=cv2.INTER_AREA)
        cv2.putText(th_img, f"{t:.2f}", (2, 12), cv2.FONT_HERSHEY_SIMPLEX, 0.33, (0, 255, 255), 1, cv2.LINE_AA)
        sheet.append(th_img)
        if len(sheet) == int(round(fps * 2)):
            pass
    if a.sheets and len(sheet) == int(round(fps * 2)):
        while len(sheet) < 60: sheet.append(np.zeros_like(sheet[0]))
        grid = np.vstack([np.hstack(sheet[r * 10:(r + 1) * 10]) for r in range(6)])
        cv2.imwrite(os.path.join(od, "sheets", f"{name}_s{sheet_idx:02d}_{sheet_idx*2:03d}s.jpg"), grid, [cv2.IMWRITE_JPEG_QUALITY, 88])
        sheet, sheet_idx = [], sheet_idx + 1
    prev, prev_hist, prev_small = sg, hist, small
    rows[-1]["_bgr_small"] = cv2.resize(f, (144, 256))
    idx += 1
cap.release()
if a.sheets and sheet:
    while len(sheet) < 60: sheet.append(np.zeros_like(sheet[0]))
    grid = np.vstack([np.hstack(sheet[r * 10:(r + 1) * 10]) for r in range(6)])
    cv2.imwrite(os.path.join(od, "sheets", f"{name}_s{sheet_idx:02d}_{sheet_idx*2:03d}s.jpg"), grid, [cv2.IMWRITE_JPEG_QUALITY, 88])

# --- cuts: adaptive threshold (score is a spike vs local median) + min gap 5 frames
sc = np.array([r["cut_score"] for r in rows])
med = np.array([np.median(sc[max(0, i - 15):i + 16]) for i in range(len(sc))])
cuts, last = [], -99
for i in range(1, len(sc)):
    if sc[i] > 0.28 and sc[i] > med[i] * 3 + 0.08 and i - last >= 5:
        cuts.append(i); last = i
# soft transitions: 6-frame change is a local max, high, and not explained by a hard cut
ss = np.array([r["soft_score"] for r in rows])
soft, last = [], -99
for i in range(7, len(ss)):
    lo, hi = max(0, i - 8), min(len(ss), i + 9)
    if ss[i] > 0.42 and ss[i] == ss[lo:hi].max() and all(abs(i - c) > 7 for c in cuts) and i - last >= 9:
        soft.append(i); last = i
for r in rows: r["cut"] = 0; r["soft_cut"] = 0
for k, i in enumerate(soft):
    rows[i]["soft_cut"] = 1
    pair = np.hstack([rows[i - 6]["_bgr_small"], rows[i - 3]["_bgr_small"], rows[i]["_bgr_small"]])
    cv2.imwrite(os.path.join(od, "cuts", f"{name}_soft{k:02d}_{rows[i]['t']:.2f}s.jpg"), pair)
for k, i in enumerate(cuts):
    rows[i]["cut"] = 1
    pair = np.hstack([rows[i - 1]["_bgr_small"], rows[i]["_bgr_small"]])
    cv2.imwrite(os.path.join(od, "cuts", f"{name}_cut{k:02d}_{rows[i]['t']:.2f}s.jpg"), pair)
# camera motion is invalid across a cut
for i in cuts:
    for k in ("tx", "ty", "zoom_px", "cam_shift"): rows[i][k] = float("nan")
STATIC_PX = 0.5   # < 0.5 px shift per frame at 576 wide (~0.94 px at 1080) = camera standing
for r in rows:
    r.pop("_bgr_small", None)
    r["static"] = int(not math.isnan(r["cam_shift"]) and r["cam_shift"] < STATIC_PX)

keys = list(rows[0].keys())
with open(os.path.join(od, "frames.csv"), "w", newline="") as fh:
    w = csv.DictWriter(fh, fieldnames=keys); w.writeheader(); w.writerows(rows)
with open(os.path.join(od, "cuts.csv"), "w") as fh:
    fh.write("cut,frame,t,score\n")
    for k, i in enumerate(cuts): fh.write(f"hard{k},{i},{rows[i]['t']:.3f},{sc[i]:.3f}\n")
    for k, i in enumerate(soft): fh.write(f"soft{k},{i},{rows[i]['t']:.3f},{ss[i]:.3f}\n")

def agg(k):
    v = np.array([r[k] for r in rows], float); v = v[~np.isnan(v)]
    return dict(mean=float(v.mean()), median=float(np.median(v)), p10=float(np.percentile(v, 10)), p90=float(np.percentile(v, 90))) if len(v) else None
dur = len(rows) / fps
cs = np.array([r["cam_shift"] for r in rows], float); csv_ = cs[~np.isnan(cs)]
allc = sorted(cuts + soft)
shots = np.diff([0] + allc + [len(rows)]) / fps
# motion segments: runs of moving camera
moving = np.array([r["static"] == 0 and not math.isnan(r["cam_shift"]) for r in rows])
summary = dict(name=name, src_fps=src_fps, fps=fps, frames=len(rows), duration=dur,
               n_cuts=len(cuts), n_soft=len(soft), transitions_per_10s=len(allc) / dur * 10,
               shot_len=dict(mean=float(shots.mean()), median=float(np.median(shots)), min=float(shots.min()), max=float(shots.max())),
               static_frac=float(np.mean([r["static"] for r in rows])),
               cam_speed_px_s_1080=float(np.median(csv_[csv_ >= STATIC_PX]) * fps * 1080 / W) if (csv_ >= STATIC_PX).any() else 0.0,
               cam_shift_mean_1080=float(csv_.mean() * 1080 / W),
               zoom_frames_frac=float(np.mean([r["zoom_px"] > 0.5 for r in rows if not math.isnan(r["zoom_px"])])),
               pan_frames_frac=float(np.mean([math.hypot(r["tx"], r["ty"]) > 0.5 for r in rows if not math.isnan(r["tx"])])),
               **{k: agg(k) for k in ["brightness", "contrast", "l_p5", "l_p95", "saturation", "sharpness", "edge_density", "outline_px", "dark_line_frac", "dark_frac", "shadow_frac"]})
summary["outline_px_1080"] = summary["outline_px"]["median"] * 1080 / W if summary["outline_px"] else None
json.dump(summary, open(os.path.join(od, "summary.json"), "w"), indent=1)
print(name, f"cuts={len(cuts)} soft={len(soft)} static={summary['static_frac']:.2f} L={summary['brightness']['mean']:.1f} C={summary['contrast']['mean']:.1f} S={summary['saturation']['mean']:.1f} sharp={summary['sharpness']['median']:.0f} outline1080={summary['outline_px_1080']}")
