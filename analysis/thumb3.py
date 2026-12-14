"""Thumbnail style B ("comic poster", user reference Dec 14): cinematic graded frame, strong vignette,
huge condensed title with yellow->orange gradient + thick black outline, slight tilt, smaller second line.
Usage: python3 -I thumb3.py <spec.json> <out.jpg>
spec: {"bg": path, "zoom": 1.2, "cx": .5, "cy": .45, "title": "KEIN HANDY", "sub": "AUFGEWACHT IN 1997",
       "tilt": -3, "title_size": 270, "sub_size": 105, "sub_color": "#ffffff", "warm": 1.0, "badge": "?!" (optional)}"""
import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
S = json.load(open(sys.argv[1])); OUT = sys.argv[2]
W, H = 1080, 1920
FONT = "/home/user/project/analysis/fonts/Anton-Regular.ttf"
bg = Image.open(S["bg"]).convert("RGB")
z = S.get("zoom", 1.0); bw, bh = bg.size
cw, ch = bw / z, bh / z; cx, cy = S.get("cx", .5) * bw, S.get("cy", .5) * bh
x0 = min(max(0, cx - cw / 2), bw - cw); y0 = min(max(0, cy - ch / 2), bh - ch)
bg = bg.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, H), Image.LANCZOS)
a = np.asarray(bg).astype(np.float32) / 255
# grade: contrast S-curve, saturation, teal shadows / warm highlights, vignette, soft glow
lum = a @ [0.2126, 0.7152, 0.0722]
a = np.clip((a - 0.5) * 1.22 + 0.5 - 0.03, 0, 1)
g = a.mean(2, keepdims=True); a = np.clip(g + (a - g) * S.get("sat", 1.55), 0, 1)
w = S.get("warm", 1.0); sh = (1 - lum)[..., None] ** 2; hi = lum[..., None] ** 2
a = np.clip(a + sh * np.array([-0.03, 0.0, 0.06]) * w + hi * np.array([0.06, 0.025, -0.04]) * w, 0, 1)
dk = S.get("dark", 0.0)  # night-ify a bright frame: crush mids, blue shadows, keep warm highlights
if dk: a = np.clip(a * (1 - dk * (1 - lum[..., None]) ** 0.8) + dk * (1 - lum[..., None]) ** 2 * np.array([-0.02, 0.0, 0.10]), 0, 1)
yy, xx = np.mgrid[0:H, 0:W]; d = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H * 0.52) / (H * 0.6)) ** 2)
a *= np.clip(1.15 - 0.75 * d ** 2, 0.25, 1)[..., None]
top = np.clip(1 - yy / (H * 0.32), 0, 1)[..., None] ** 1.5; a *= 1 - 0.55 * top  # darker top for the title
img = Image.fromarray((a * 255).astype(np.uint8))
glow = img.filter(ImageFilter.GaussianBlur(18)); img = ImageChops.screen(img, Image.eval(glow, lambda v: int(v * 0.18)))

def fit(text, size, maxw):
    f = ImageFont.truetype(FONT, size)
    while f.getlength(text) > maxw and size > 40: size -= 6; f = ImageFont.truetype(FONT, size)
    return f
def text_layer(text, font, fill_top, fill_bot, stroke):
    l, t, r, b = font.getbbox(text, stroke_width=stroke); tw, th = r - l + 40, b - t + 40
    mask = Image.new("L", (tw, th)); ImageDraw.Draw(mask).text((20 - l, 20 - t), text, font=font, fill=255)
    outline = Image.new("L", (tw, th)); ImageDraw.Draw(outline).text((20 - l, 20 - t), text, font=font, fill=255, stroke_width=stroke, stroke_fill=255)
    grad = Image.new("RGB", (tw, th)); gd = ImageDraw.Draw(grad)
    c0, c1 = [np.array(Image.new("RGB", (1, 1), c).getpixel((0, 0))) for c in (fill_top, fill_bot)]
    for y in range(th):
        k = min(1, max(0, (y - 20) / max(1, th - 40))); gd.line([(0, y), (tw, y)], fill=tuple(int(v) for v in c0 * (1 - k) + c1 * k))
    lay = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    shadow = Image.new("RGBA", (tw, th), (0, 0, 0, 0)); shadow.putalpha(outline.filter(ImageFilter.GaussianBlur(6)).point(lambda v: int(v * 0.8)))
    lay.alpha_composite(shadow, (0, 0))
    blk = Image.new("RGBA", (tw, th), (8, 8, 10, 255)); blk.putalpha(outline); lay.alpha_composite(blk)
    col = grad.convert("RGBA"); col.putalpha(mask); lay.alpha_composite(col)
    # thin inner highlight on the top edge of the letters
    hl = Image.new("RGBA", (tw, th), (255, 255, 230, 0)); hm = ImageChops.subtract(mask, mask.transform(mask.size, Image.AFFINE, (1, 0, 0, 0, 1, -5)))
    hl.putalpha(hm.point(lambda v: int(v * 0.55))); lay.alpha_composite(hl)
    return lay
base = img.convert("RGBA")
tilt = S.get("tilt", -3)
t1 = text_layer(S["title"], fit(S["title"], S.get("title_size", 270), W - 90), S.get("c_top", "#fff27a"), S.get("c_bot", "#ff8c00"), 18).rotate(-tilt, expand=True, resample=Image.BICUBIC)
y = int(H * S.get("top", 0.035))
base.alpha_composite(t1, ((W - t1.width) // 2, y)); y += t1.height - 40
if S.get("sub"):
    sc = S.get("sub_color", "#ffffff")
    t2 = text_layer(S["sub"], fit(S["sub"], S.get("sub_size", 105), W - 120), sc, S.get("sub_color2", sc), 12).rotate(-tilt, expand=True, resample=Image.BICUBIC)
    base.alpha_composite(t2, ((W - t2.width) // 2, y))
if S.get("badge"):
    bx, by, r = int(W * S.get("bx", .8)), int(H * S.get("by", .62)), 95
    d = ImageDraw.Draw(base); pts = [(bx + (r if k % 2 == 0 else r * .62) * np.cos(k * np.pi / 8), by + (r if k % 2 == 0 else r * .62) * np.sin(k * np.pi / 8)) for k in range(16)]
    d.polygon(pts, fill=(8, 8, 10)); d.polygon([(bx + (p[0] - bx) * .86, by + (p[1] - by) * .86) for p in pts], fill=(232, 32, 42))
    bf = ImageFont.truetype(FONT, 90); d.text((bx, by), S["badge"], font=bf, fill="white", anchor="mm", stroke_width=6, stroke_fill=(8, 8, 10))
base.convert("RGB").save(OUT, quality=93)
print(OUT)
