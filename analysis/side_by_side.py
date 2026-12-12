"""Side-by-side frames: ours vs reference, same relative timestamps.
Usage: python3 -I side_by_side.py <our_video_or_frames_dir> <out.jpg> [n=6] [ref1.mp4 ref2.mp4 ...]
Top row = ours, following rows = references (all scaled to 360x640).
"""
import sys, os, glob, cv2, numpy as np
src, out = sys.argv[1], sys.argv[2]
n = int(sys.argv[3]) if len(sys.argv) > 3 else 6
refs = sys.argv[4:] or sorted(glob.glob("/home/user/project/samples/*.mp4"))[:3]
TW, TH = 360, 640

def grab(path, fracs):
    if os.path.isdir(path):
        fs = sorted(glob.glob(os.path.join(path, "*.png")) + glob.glob(os.path.join(path, "*.jpg")))
        return [cv2.resize(cv2.imread(fs[min(len(fs) - 1, int(f * len(fs)))]), (TW, TH), interpolation=cv2.INTER_AREA) for f in fracs]
    cap = cv2.VideoCapture(path); N = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)); res = []
    for f in fracs:
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(f * (N - 1))); ok, fr = cap.read()
        res.append(cv2.resize(fr, (TW, TH), interpolation=cv2.INTER_AREA) if ok else np.zeros((TH, TW, 3), np.uint8))
    return res

fracs = [(i + 0.5) / n for i in range(n)]
rows = []
for label, p in [("OURS", src)] + [(os.path.basename(r)[:2], r) for r in refs]:
    ims = grab(p, fracs)
    for im in ims: cv2.putText(im, label, (8, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 255, 255), 2, cv2.LINE_AA)
    rows.append(np.hstack(ims))
cv2.imwrite(out, np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 90]); print(out)
