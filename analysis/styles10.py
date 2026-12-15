"""10 numbered look variants of one frame (user Dec 15: pick styles by number/name).
Usage: python3 -I styles10.py <day.png> <evening.png> <night90.png> <outdir>"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
DAY, EVE, N90, OUT = sys.argv[1:5]
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def ld(p): return np.asarray(Image.open(p).convert("RGB")).astype(np.float32) / 255
def lum(a): return a @ np.array([0.2126, 0.7152, 0.0722], np.float32)
def con(a, k, piv=0.5, off=0.0): return np.clip((a - piv) * k + piv + off, 0, 1)
def sat(a, k): g = lum(a)[..., None]; return np.clip(g + (a - g) * k, 0, 1)
def split(a, sh, hi, w=1.0):
    l = lum(a)[..., None]; return np.clip(a + (1 - l) ** 2 * np.array(sh) * w + l ** 2 * np.array(hi) * w, 0, 1)
H, W = 1920, 1080
yy, xx = np.mgrid[0:H, 0:W]; D = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H * 0.52) / (H * 0.6)) ** 2)
def vig(a, k=0.75, lo=0.25): return a * np.clip(1.15 - k * D ** 2, lo, 1)[..., None]
def glow(a, k=0.18, r=4.5):
    im = Image.fromarray((a * 255).astype(np.uint8)); s = im.resize((W // 4, H // 4)).filter(ImageFilter.GaussianBlur(r)).resize((W, H))
    g = np.asarray(s).astype(np.float32) / 255 * k; return 1 - (1 - a) * (1 - g)
def blur(a, r): return np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
def grain(a, k, seed=1):
    g = np.random.default_rng(seed).standard_normal((H // 2, W // 2)).astype(np.float32)
    g = np.asarray(Image.fromarray(g).resize((W, H), Image.BILINEAR))[..., None]; return np.clip(a + g * k * (0.4 + 0.6 * (1 - a)), 0, 1)
def thumbgrade(a, s=1.4): return glow(vig(split(sat(con(a, 1.22, off=-0.03), s), [-0.03, 0, 0.06], [0.06, 0.025, -0.04])))

S = []
# 1 TAG — plain daylight, as the old videos
S.append(("TAG", "день, как раньше", lambda: ld(DAY)))
# 2 ABEND — evening + thumbnail grade (approved for fact videos)
S.append(("ABEND", "вечер, гирлянды, ореолы", lambda: thumbgrade(ld(EVE))))
# 3 90ER — sodium lamps + film (approved retro)
def s90():
    r = thumbgrade(ld(N90), 1.3); r = r - 0.16 * r ** 3
    r = np.clip((r - 0.5) * 1.08 + 0.5, 0, 1) * 0.92 + np.array([0.014, 0.028, 0.03]) * (1 - r)
    l = lum(r)[..., None]; r = l + (r - l) * 0.92; r = r * 0.65 + blur(r, 1.3) * 0.35
    r[..., 0] = np.roll(r[..., 0], 3, 1) * 0.6 + r[..., 0] * 0.4; return grain(r, 0.022)
S.append(("90ER", "оранжевые фонари, плёнка", s90))
# 4 KRIMI — noir: cold, desaturated, hard contrast, deep vignette
def krimi():
    a = ld(N90); a = sat(a, 0.35); a = con(a, 1.45, 0.45, -0.06); a = split(a, [-0.02, 0.02, 0.07], [0.02, 0.02, 0.0]); return grain(vig(a, 1.1, 0.12), 0.018)
S.append(("KRIMI", "нуар, холодно, жёстко", krimi))
# 5 GRUSEL — horror: sickly green, crushed blacks, red kept
def grusel():
    a = ld(N90); l = lum(a)[..., None]
    red = np.clip((a[..., 0] - np.maximum(a[..., 1], a[..., 2])) * 2.5, 0, 1)[..., None]
    g = np.clip(l * np.array([0.78, 1.0, 0.82]) * 0.9, 0, 1); g = con(g, 1.5, 0.42, -0.08)
    a = g * (1 - red) + con(a, 1.3, 0.45, -0.05) * red; return grain(vig(a, 1.25, 0.08), 0.03, 5)
S.append(("GRUSEL", "страшно: зелёный, мрак", grusel))
# 6 ZUKUNFT — neon future: magenta/cyan, strong glow
def zukunft():
    a = ld(EVE); l = lum(a)[..., None]
    a = np.clip(a * 0.5 + (1 - l) * np.array([0.05, 0.10, 0.25]) * 0.6 + l * np.array([0.55, 0.15, 0.6]) * 0.75, 0, 1)
    a = split(a, [0.0, 0.08, 0.12], [0.12, -0.04, 0.1]); a = sat(con(a, 1.25), 1.5); return glow(vig(a, 0.8), 0.4, 7)
S.append(("ZUKUNFT", "неон, будущее", zukunft))
# 7 COMIC — punchy pop: max saturation, posterised, crisp
def comic():
    a = ld(DAY); a = sat(con(a, 1.25, off=0.02), 1.9); a = np.round(a * 6) / 6; return np.clip(a, 0, 1)
S.append(("COMIC", "ярко, сочно, как комикс", comic))
# 8 MÄRCHEN — soft pastel dream
def maerchen():
    a = ld(DAY); a = sat(a, 0.75); a = a * 0.78 + 0.2; a = split(a, [0.06, 0.0, 0.06], [0.05, 0.03, 0.0]); return glow(a * 0.7 + blur(a, 3) * 0.3, 0.3, 6)
S.append(("MÄRCHEN", "пастель, мягко, сказка", maerchen))
# 9 KINO — blockbuster teal/orange + cinema bars
def kino():
    a = ld(EVE); a = con(a, 1.3, off=-0.04); a = split(a, [-0.05, 0.03, 0.09], [0.10, 0.03, -0.08], 1.3); a = vig(sat(a, 1.25), 0.9)
    bar = int(H * 0.11); a[:bar] = 0; a[-bar:] = 0; return a
S.append(("KINO", "блокбастер, полосы, узко", kino))
# 10 POLAROID — 70s faded warm
def polaroid():
    a = ld(DAY); a = sat(a, 0.7); a = a * 0.82 + np.array([0.1, 0.07, 0.03]); a = split(a, [0.0, 0.03, 0.05], [0.06, 0.03, -0.06]); return grain(vig(a, 0.6, 0.5), 0.02, 9)
S.append(("POLAROID", "выцветшее фото 70-х", polaroid))

fb = ImageFont.truetype(FB, 120); fs = ImageFont.truetype(FB, 44)
thumbs = []
for i, (name, ru, fn) in enumerate(S, 1):
    img = Image.fromarray((np.clip(fn(), 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(img)
    d.rounded_rectangle((30, 30, 30 + 150, 30 + 150), 28, fill="#000000c0" if False else "#111111")
    tw = d.textlength(str(i), font=fb); d.text((105 - tw / 2, 40), str(i), font=fb, fill="#ffd23a")
    d.text((200, 50), name, font=ImageFont.truetype(FB, 72), fill="white", stroke_width=6, stroke_fill="black")
    d.text((200, 135), ru, font=fs, fill="white", stroke_width=4, stroke_fill="black")
    img.save(f"{OUT}/Stil_{i:02d}_{name}.jpg", quality=90); thumbs.append(img.resize((324, 576)))
sheet = Image.new("RGB", (324 * 5, 576 * 2), "black")
for i, t in enumerate(thumbs): sheet.paste(t, ((i % 5) * 324, (i // 5) * 576))
sheet.save(f"{OUT}/Stile_Uebersicht.jpg", quality=88); print("ok")
