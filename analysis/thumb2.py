"""Thumbnail v2 (more clickable): sharp hero still + inset "evidence card" + yellow keyword banner + badge.
Usage: python3 -I thumb2.py <spec.json> <out.jpg>
spec: {"bg": png, "grade": ffmpeg-vf (optional), "zoom": 1.2, "cx": .5, "cy": .5,
       "lines": [["TEXT", "#fff", 150, "plain"|"banner"]], "top": 0.05,
       "inset": {"src": png, "crop": [x0,y0,x1,y1] (fractions), "x": .62, "y": .55, "w": .36, "rot": -6,
                 "circle": [cx,cy,r] (fractions of the inset)},
       "arrow": [x0,y0,x1,y1], "badge": ["1¢", x, y, r, "#ffc21e", "#000"], "glow": [cx, cy, r]}
"""
import sys, json, subprocess, io, math
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter, ImageChops

spec, out = json.load(open(sys.argv[1])), sys.argv[2]
FONT = "/home/user/project/video/public/Montserrat.ttf"
W, H = 1080, 1920
DEF_G = "curves=all='0/0 0.15/0.07 0.5/0.53 0.85/0.87 1/0.96',eq=saturation=1.42"

def load(p, g):
    png = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-vf", g, "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(png)).convert("RGB")

def pop(im, col=1.3, con=1.15):
    im = ImageEnhance.Color(im).enhance(col); im = ImageEnhance.Contrast(im).enhance(con)
    return im.filter(ImageFilter.UnsharpMask(radius=2.5, percent=120, threshold=2))

def font(size):
    f = ImageFont.truetype(FONT, size)
    try: f.set_variation_by_name("Black")
    except Exception: pass
    return f

g = spec.get("grade", DEF_G)
im = load(spec["bg"], g).resize((W, H), Image.LANCZOS)
z = spec.get("zoom", 1.0)
if z > 1:
    cw, ch = W / z, H / z
    cx, cy = spec.get("cx", .5) * W, spec.get("cy", .5) * H
    x0 = min(max(0, cx - cw / 2), W - cw); y0 = min(max(0, cy - ch / 2), H - ch)
    im = im.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, H), Image.LANCZOS)
im = pop(im)
# warm light burst behind the subject
if "glow" in spec:
    gx, gy, gr = spec["glow"]; m = Image.new("L", (W, H), 0); dm = ImageDraw.Draw(m)
    dm.ellipse((gx * W - gr * W, gy * H - gr * W, gx * W + gr * W, gy * H + gr * W), fill=110)
    m = m.filter(ImageFilter.GaussianBlur(gr * W * 0.45))
    im = Image.composite(ImageChops.screen(im, Image.new("RGB", (W, H), (255, 214, 120))), im, m)
# vignette + dark top for the text
v = Image.new("L", (W, H), 0); dv = ImageDraw.Draw(v)
for y in range(H):
    dv.line((0, y, W, y), fill=int(200 * max(0.0, 1 - y / (H * spec.get("shade", 0.40))) ** 1.5))
e = Image.new("L", (W, H), 255); de = ImageDraw.Draw(e); de.ellipse((-W * .25, -H * .1, W * 1.25, H * 1.1), fill=0)
v = ImageChops.lighter(v, e.filter(ImageFilter.GaussianBlur(160)).point(lambda p: int(p * .55)))
im = Image.composite(Image.new("RGB", (W, H), (6, 8, 26)), im, v)
d = ImageDraw.Draw(im)

if "inset" in spec:
    s = spec["inset"]; src = pop(load(s["src"], g).resize((W, H), Image.LANCZOS), 1.35, 1.1)
    c = s.get("crop", [0, 0, 1, 1]); src = src.crop((int(c[0] * W), int(c[1] * H), int(c[2] * W), int(c[3] * H)))
    iw = int(s.get("w", .38) * W); ih = int(iw * src.height / src.width); src = src.resize((iw, ih), Image.LANCZOS)
    di = ImageDraw.Draw(src)
    if "circle" in s:
        ccx, ccy, cr = s["circle"]; ccx *= iw; ccy *= ih; cr *= iw
        di.ellipse((ccx - cr - 6, ccy - cr * .7 - 6, ccx + cr + 6, ccy + cr * .7 + 6), outline="#000", width=8)
        di.ellipse((ccx - cr, ccy - cr * .7, ccx + cr, ccy + cr * .7), outline="#ff2020", width=12)
    b = 16; card = Image.new("RGB", (iw + 2 * b, ih + 2 * b), "#ffffff"); card.paste(src, (b, b))
    ImageDraw.Draw(card).rectangle((0, 0, card.width - 1, card.height - 1), outline="#000", width=6)
    card = card.convert("RGBA").rotate(s.get("rot", -6), expand=True, resample=Image.BICUBIC)
    sh = Image.new("RGBA", card.size, (0, 0, 0, 0)); sh.putalpha(card.split()[3].point(lambda p: int(p * .6)))
    sh = sh.filter(ImageFilter.GaussianBlur(14))
    px, py = int(s["x"] * W - card.width / 2), int(s["y"] * H - card.height / 2)
    im.paste(sh, (px + 14, py + 18), sh); im.paste(card, (px, py), card); d = ImageDraw.Draw(im)

if "arrow" in spec:
    x0, y0, x1, y1 = [v * (W if i % 2 == 0 else H) for i, v in enumerate(spec["arrow"])]
    ang = math.atan2(y1 - y0, x1 - x0); L = 90
    tip = lambda k, w: [(x1 - k * math.cos(ang), y1 - k * math.sin(ang)),
                        (x1 - (L + k) * math.cos(ang - w), y1 - (L + k) * math.sin(ang - w)),
                        (x1 - (L + k) * math.cos(ang + w), y1 - (L + k) * math.sin(ang + w))]
    d.line((x0, y0, x1 - 40 * math.cos(ang), y1 - 40 * math.sin(ang)), fill="#000", width=46); d.polygon(tip(-10, .5), fill="#000")
    d.line((x0, y0, x1 - 40 * math.cos(ang), y1 - 40 * math.sin(ang)), fill="#ffd21e", width=28); d.polygon(tip(4, .45), fill="#ffd21e")

if "badge" in spec:
    t, bx, by, br, bg_, fg = spec["badge"]; bx *= W; by *= H
    pts = [(bx + (br * (1 if k % 2 == 0 else .78)) * math.cos(k * math.pi / 10), by + (br * (1 if k % 2 == 0 else .78)) * math.sin(k * math.pi / 10)) for k in range(20)]
    d.polygon([(x + 8, y + 10) for x, y in pts], fill="#000"); d.polygon(pts, fill="#000")
    d.polygon([(bx + (r - 10) / r * (x - bx), by + (r - 10) / r * (y - by)) for (x, y), r in zip(pts, [br] * 20)], fill=bg_)
    sz = int(br * (1.0 if len(t) <= 2 else .75)); f = font(sz); tw = d.textlength(t, font=f)
    bb = d.textbbox((0, 0), t, font=f)
    d.text((bx - tw / 2, by - (bb[1] + bb[3]) / 2), t, font=f, fill=fg, stroke_width=5, stroke_fill="#000" if fg != "#000" else "#fff")

y = spec.get("top", .05) * H
for text, col, size, kind in spec["lines"]:
    f = font(size)
    lim = W * (.86 if kind == "banner" else .94)
    while d.textlength(text, font=f) > lim and size > 40: size -= 4; f = font(size)
    tw = d.textlength(text, font=f); bb = d.textbbox((0, 0), text, font=f)
    if kind == "banner":
        pad = 26; bx0, by0 = (W - tw) / 2 - pad, y + bb[1] - 18; bx1, by1 = (W + tw) / 2 + pad, y + bb[3] + 18
        poly = [(bx0 + 10, by0), (bx1 + 4, by0 - 8), (bx1 - 6, by1), (bx0 - 4, by1 + 6)]
        d.polygon([(px + 9, py + 11) for px, py in poly], fill="#000"); d.polygon(poly, fill=col)
        d.line(poly + [poly[0]], fill="#000", width=7)
        d.text(((W - tw) / 2, y), text, font=f, fill="#111111")
        y += (bb[3] - bb[1]) + 70
    else:
        d.text(((W - tw) / 2, y), text, font=f, fill=col, stroke_width=max(10, size // 8), stroke_fill="#000")
        y += size * 1.1
im.save(out, quality=95)
print(out)
