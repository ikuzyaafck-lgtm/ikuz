"""Clickable vertical thumbnail (1080x1920) from a frame of the final video.
Usage: python3 -I thumb.py <video.mp4|clean_still.png> <time_s (ignored for png)> <out.jpg> <spec.json>
spec: {"zoom": 1.15, "cx": 0.5, "cy": 0.45,            # crop around a point (fractions of the frame)
       "lines": [["KAROTTEN", "#ff8a1e", 190], ["WAREN EINE LÜGE", "#ffffff", 120]],  # text, colour, size
       "top": 0.07,                                       # y of the first line (fraction of height)
       "circle": [0.72, 0.52, 0.12],                      # optional red ring: cx, cy, r (fractions, after crop)
       "arrow": [0.45, 0.33, 0.66, 0.47],                 # optional yellow arrow from (x0,y0) to (x1,y1)
       "badge": "?"}                                      # optional big red "?" / "!" badge
"""
import sys, json, subprocess, io, math
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter

video, t, out, spec = sys.argv[1], float(sys.argv[2]), sys.argv[3], json.load(open(sys.argv[4]))
FONT = "/home/user/project/video/public/Montserrat.ttf"
if video.lower().endswith(".png"):  # clean still (no subtitles) straight from Remotion: apply the final grade
    png = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", "curves=all='0/0 0.15/0.07 0.5/0.53 0.85/0.87 1/0.96',eq=saturation=1.42", "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True, check=True).stdout
else:
    png = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-i", video, "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True, check=True).stdout
im = Image.open(io.BytesIO(png)).convert("RGB")
W, H = 1080, 1920
im = im.resize((W, H), Image.LANCZOS)
z = spec.get("zoom", 1.0)
if z > 1:
    cw, ch = W / z, H / z
    cx, cy = spec.get("cx", 0.5) * W, spec.get("cy", 0.5) * H
    x0 = min(max(0, cx - cw / 2), W - cw); y0 = min(max(0, cy - ch / 2), H - ch)
    im = im.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, H), Image.LANCZOS)
im = ImageEnhance.Color(im).enhance(1.25)
im = ImageEnhance.Contrast(im).enhance(1.12)
im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=80, threshold=2))
# darken the top so the text pops
grad = Image.new("L", (1, H))
for y in range(H):
    grad.putpixel((0, y), int(170 * max(0.0, 1 - y / (H * 0.42)) ** 1.6))
shade = Image.new("RGB", (W, H), (8, 10, 30))
im = Image.composite(shade, im, grad.resize((W, H)))
d = ImageDraw.Draw(im)

def font(size):
    f = ImageFont.truetype(FONT, size)
    try: f.set_variation_by_name("Black")
    except Exception: pass
    return f

y = spec.get("top", 0.07) * H
for text, col, size in spec["lines"]:
    f = font(size)
    while d.textlength(text, font=f) > W * 0.92 and size > 40:
        size -= 6; f = font(size)
    tw = d.textlength(text, font=f)
    d.text(((W - tw) / 2, y), text, font=f, fill=col, stroke_width=max(8, size // 9), stroke_fill="#000000")
    y += size * 1.08

if "circle" in spec:
    cx, cy, r = spec["circle"]; cx *= W; cy *= H; r *= W
    for k in range(3):
        d.ellipse((cx - r - k * 3, cy - r * 0.85 - k * 3, cx + r + k * 3, cy + r * 0.85 + k * 3), outline="#000000", width=4)
    d.ellipse((cx - r, cy - r * 0.85, cx + r, cy + r * 0.85), outline="#ff2a2a", width=16)
if "arrow" in spec:
    x0, y0, x1, y1 = [v * (W if i % 2 == 0 else H) for i, v in enumerate(spec["arrow"])]
    ang = math.atan2(y1 - y0, x1 - x0); L = 70
    head = [(x1, y1), (x1 - L * math.cos(ang - 0.45), y1 - L * math.sin(ang - 0.45)), (x1 - L * math.cos(ang + 0.45), y1 - L * math.sin(ang + 0.45))]
    d.line((x0, y0, x1 - 30 * math.cos(ang), y1 - 30 * math.sin(ang)), fill="#000000", width=40)
    d.polygon(head, fill="#000000")
    d.line((x0, y0, x1 - 30 * math.cos(ang), y1 - 30 * math.sin(ang)), fill="#ffd21e", width=24)
    hs = [(x1 - 8 * math.cos(ang), y1 - 8 * math.sin(ang)), (x1 - (L - 12) * math.cos(ang - 0.42), y1 - (L - 12) * math.sin(ang - 0.42)), (x1 - (L - 12) * math.cos(ang + 0.42), y1 - (L - 12) * math.sin(ang + 0.42))]
    d.polygon(hs, fill="#ffd21e")
if "badge" in spec:
    bx, by, br = W * 0.83, H * 0.36, 95
    d.ellipse((bx - br - 10, by - br - 10, bx + br + 10, by + br + 10), fill="#000000")
    d.ellipse((bx - br, by - br, bx + br, by + br), fill="#e8202a")
    f = font(150); tw = d.textlength(spec["badge"], font=f)
    d.text((bx - tw / 2, by - 98), spec["badge"], font=f, fill="#ffffff", stroke_width=6, stroke_fill="#000000")
im.save(out, quality=94)
print(out)
