"""Video grade = the APPROVED thumbnail look (thumb3.py), frame by frame: contrast S-curve, saturation,
teal shadows / warm highlights, vignette, soft glow (screen). No title darkening.
Usage: python3 -I vgrade.py <in video> <out.mp4> [sat=1.55] [contrast=1.22] [glow=0.18]
Audio is copied (loudnorm happens in finalize)."""
import sys, os, subprocess, json, numpy as np
MODE = os.environ.get("VG_MODE", "")  # "90s": darker, softer, grain, colour bleed, lifted teal-green blacks
from PIL import Image, ImageFilter
src, out = sys.argv[1], sys.argv[2]
SAT = float(sys.argv[3]) if len(sys.argv) > 3 else 1.55
CON = float(sys.argv[4]) if len(sys.argv) > 4 else 1.22
GLOW = float(sys.argv[5]) if len(sys.argv) > 5 else 0.18
pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate", "-of", "json", src], capture_output=True, text=True).stdout)["streams"][0]
W, H, fps = pr["width"], pr["height"], pr["r_frame_rate"]
yy, xx = np.mgrid[0:H, 0:W]; d = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H * 0.52) / (H * 0.6)) ** 2)
VIG = np.clip(1.15 - 0.75 * d ** 2, 0.25, 1)[..., None].astype(np.float32)
SH = np.array([-0.03, 0.0, 0.06], np.float32); HI = np.array([0.06, 0.025, -0.04], np.float32)
dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", fps, "-i", "-", "-i", src,
                        "-map", "0:v", "-map", "1:a?", "-c:v", "libx264", "-crf", "18", "-maxrate", "16M", "-bufsize", "32M", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "copy", out], stdin=subprocess.PIPE)
n = 0
while True:
    buf = dec.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    a = np.frombuffer(buf, np.uint8).reshape(H, W, 3).astype(np.float32) / 255
    lum = a @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    a = np.clip((a - 0.5) * CON + 0.5 - 0.03, 0, 1)
    g = a.mean(2, keepdims=True); a = np.clip(g + (a - g) * SAT, 0, 1)
    sh = (1 - lum)[..., None] ** 2; hi = lum[..., None] ** 2
    a = np.clip(a + sh * SH + hi * HI, 0, 1) * VIG
    img = Image.fromarray((a * 255).astype(np.uint8))
    small = img.resize((W // 4, H // 4), Image.BILINEAR).filter(ImageFilter.GaussianBlur(4.5)).resize((W, H), Image.BILINEAR)
    b = np.asarray(img).astype(np.float32) / 255; gl = np.asarray(small).astype(np.float32) / 255 * GLOW
    r = 1 - (1 - b) * (1 - gl)  # screen
    if MODE == "90s":
        rng = np.random.default_rng(n)
        r = r - 0.16 * r ** 3                                                   # rolled-off, duller highlights
        r = np.clip((r - 0.5) * 1.08 + 0.5, 0, 1) * 0.92 + np.array([0.014, 0.028, 0.03], np.float32) * (1 - r)  # teal-green blacks, a bit darker
        L = r.mean(2, keepdims=True); r = L + (r - L) * 0.92                    # muted colour
        im = Image.fromarray((np.clip(r, 0, 1) * 255).astype(np.uint8))
        soft = np.asarray(im.filter(ImageFilter.GaussianBlur(1.3))).astype(np.float32) / 255
        r = r * 0.65 + soft * 0.35                                              # tape softness
        r[..., 0] = np.roll(r[..., 0], 3, axis=1) * 0.6 + r[..., 0] * 0.4      # chroma bleed (red smears right)
        r[..., 2] = np.roll(r[..., 2], -2, axis=1) * 0.5 + r[..., 2] * 0.5
        gr = rng.standard_normal((H // 2, W // 2)).astype(np.float32)
        gr = np.asarray(Image.fromarray(gr).resize((W, H), Image.BILINEAR))[..., None]
        r = r + gr * 0.022 * (0.4 + 0.6 * (1 - r))                              # grain, stronger in shadows
    enc.stdin.write((np.clip(r, 0, 1) * 255).astype(np.uint8).tobytes()); n += 1
enc.stdin.close(); enc.wait(); print("frames", n, "->", out)
