# v1.14.0 opponent expressions as NEW pictures (user "가면 웃는 표정을 재사용하지말고 표정을 2개 각각 다시 만들고"):
# the grin of assets/textures/opp_face.jpg is filled with skin (diffusion inpainting from the edge of the mouth region + the
# picture's own grain), then a new mouth is painted — pant = open gasping mouth, pain = clenched teeth, corners down, brow
# furrow and squint lines. Scars that cross the mouth region are drawn again on top. Same 470×630 size and the same
# opp_face_alpha.jpg outline, so the face mesh and its UVs do not change.
# usage: python3 tools/build_opp_expr.py assets/textures/opp_face.jpg assets/textures/opp_face   (writes _pant.jpg, _pain.jpg)
import sys, math
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
src, out = sys.argv[1], sys.argv[2]
base = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
H, W = base.shape[:2]
rng = np.random.default_rng(1814)

# ---- 1. the grin region (crop coords — nose bottom and the chin scar stay outside)
REGION = [(52, 352), (120, 356), (178, 362), (196, 398), (240, 404), (292, 398), (306, 362), (360, 356), (424, 350),
          (424, 400), (410, 446), (384, 492), (330, 512), (240, 518), (150, 512), (92, 494), (62, 450), (48, 400)]
m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(REGION, fill=255)
hole = np.asarray(m) > 0

def inpaint(img, hole, iters=900):
    """Jacobi diffusion: known pixels fixed, the hole relaxes to a smooth surface (the face's shading across the gap)."""
    a = img.copy(); known = ~hole
    # start from the coarse mean so 900 steps are enough
    a[hole] = img[known].mean(0)
    for s in (8, 4, 2, 1):                                  # coarse-to-fine: blur radius shrinks
        for _ in range(iters // 4):
            b = (np.roll(a, s, 0) + np.roll(a, -s, 0) + np.roll(a, s, 1) + np.roll(a, -s, 1)) * 0.25
            a[hole] = b[hole]
    return a

# skin model: luminance as a function of (distance to the face outline ≈ heavily blurred alpha, height), fitted on the clean
# skin outside the region; the diffusion carries only the RESIDUAL (picture − model) from the edge of the region, fading
# inward, so the filled skin is as bright as the cheeks/chin around it (plain diffusion pulled in the grin's dark edges)
alpha0 = Image.open(src.replace('.jpg', '_alpha.jpg')).convert('L')
edge = np.asarray(alpha0.filter(ImageFilter.GaussianBlur(34))).astype(np.float32) / 255
yy = (np.indices((H, W))[0] / H).astype(np.float32)
def feats(e, y): return np.stack([np.ones_like(e), e, e * e, e ** 3, y, y * y, e * y], -1)
lum = base.mean(2)
fit_px = (np.asarray(alpha0) > 200) & ~hole & (yy > 0.45) & (yy < 0.92) & (lum > 60)     # lower face skin (no eye holes)
coef, *_ = np.linalg.lstsq(feats(edge[fit_px], yy[fit_px]), lum[fit_px], rcond=None)
model_l = feats(edge, yy) @ coef
tint = (base[fit_px] / np.maximum(lum[fit_px], 1)[:, None]).mean(0)                      # the picture's slight warm grey
model = model_l[..., None] * tint[None, None, :]
resid = inpaint(base - model, hole)
inner = np.asarray(m.filter(ImageFilter.GaussianBlur(14))).astype(np.float32)[..., None] / 255   # 0 at the edge → 1 inside
skin = model + resid * (1 - inner) ** 2
# grain: matched noise (std of the picture's own high-pass on clean skin) — no tiled patch (it repeated scars)
hp = lum - np.asarray(Image.fromarray(lum.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32)
g_std = float(hp[fit_px].std())
noise = rng.normal(0, 1, (H, W)).astype(np.float32)
noise = np.asarray(Image.fromarray((noise * 40 + 128).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))).astype(np.float32) - 128
noise *= 0.45 * g_std / (noise.std() + 1e-6)       # the cheeks' high-pass also holds edges; 0.45 matches the look
skin[hole] += noise[hole][:, None]
ty, tx = np.indices((H, W))
print('skin_model coef', np.round(coef, 1).tolist(), 'grain_std', round(g_std, 2), 'fill_lum', round(float(skin.mean(2)[hole].mean()), 1))
# soft edge so the seam does not show
feather = np.asarray(m.filter(ImageFilter.GaussianBlur(6))).astype(np.float32)[..., None] / 255
skin = base * (1 - feather) + skin * feather

def shade(a, cx, cy, rx, ry, k, blur=1.0):
    """multiply a soft ellipse (k < 1 darkens, > 1 lightens)."""
    e = ((tx - cx) / rx) ** 2 + ((ty - cy) / ry) ** 2
    w = np.exp(-e * 2.2 / blur)[..., None]
    return a * (1 + (k - 1) * w)

def paint(a, layer):
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert('RGBA')
    return np.asarray(Image.alpha_composite(im, layer).convert('RGB')).astype(np.float32)

def soft(layer, r):
    return layer.filter(ImageFilter.GaussianBlur(r))

def bez(pts, n=28):
    if len(pts) == 2: return [pts[0], pts[1]]
    o = []
    for i in range(n + 1):
        t = i / n; q = list(pts)
        while len(q) > 1: q = [(q[k][0]*(1-t)+q[k+1][0]*t, q[k][1]*(1-t)+q[k+1][1]*t) for k in range(len(q)-1)]
        o.append(q[0])
    return o

def wrinkle(d, ctrl, w=3, dark=(34, 28, 26, 150), lite=(170, 160, 152, 60)):
    p = bez(ctrl); d.line(p, fill=dark, width=w, joint='curve'); d.line([(x + 0.8, y + 1.4) for x, y in p], fill=lite, width=1)

# scars inside the region (same as build_opp_face.py), drawn again on top of the new mouth
def scar(d, ctrl, w=6, stitch=0, sl=8):
    pts = bez(ctrl, 24)
    d.line([(x+1.5, y+2) for x, y in pts], fill=(20, 14, 14, 120), width=w+3, joint='curve')
    d.line(pts, fill=(74, 50, 48, 215), width=w, joint='curve')
    d.line(pts, fill=(150, 118, 112, 170), width=max(1, w-3), joint='curve')
    d.line([(x-0.8, y-0.8) for x, y in pts], fill=(205, 192, 186, 80), width=1)
    if stitch:
        L = [0]
        for i in range(1, len(pts)): L.append(L[-1] + math.dist(pts[i-1], pts[i]))
        for s in range(1, stitch + 1):
            want = L[-1] * s / (stitch + 1); i = next(k for k in range(1, len(L)) if L[k] >= want)
            (x0, y0), (x1, y1) = pts[i-1], pts[i]; dx, dy = x1-x0, y1-y0; n = math.hypot(dx, dy) or 1; nx, ny = -dy/n, dx/n
            cx, cy = x0 + dx * 0.5, y0 + dy * 0.5
            d.line([(cx-nx*sl+1, cy-ny*sl+1.5), (cx+nx*sl+1, cy+ny*sl+1.5)], fill=(10, 8, 8, 120), width=3)
            d.line([(cx-nx*sl, cy-ny*sl), (cx+nx*sl, cy+ny*sl)], fill=(28, 20, 18, 240), width=2)
            for e in (-1, 1): d.ellipse([cx+nx*sl*e-1.6, cy+ny*sl*e-1.6, cx+nx*sl*e+1.6, cy+ny*sl*e+1.6], fill=(70, 40, 38, 220))
SCARS_IN = [([(58, 440), (76, 478), (100, 508)], 6, 4), ([(408, 430), (392, 470), (366, 500)], 6, 4), ([(300, 500), (318, 528)], 3, 0)]

def finish(a, name):
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for c, w, n in SCARS_IN: scar(d, c, w, n)
    a = paint(a, lay)
    keep = ~(hole | (feather[..., 0] > 0.02))
    if name == 'pant': a = np.where(keep[..., None], base, a)      # outside the region: the original pixels exactly
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f'{out}_{name}.jpg', quality=92)
    diff = np.abs(a - base).mean(2)
    print(name, 'changed_px', int((diff > 6).sum()), 'outside_region_max_diff', round(float(diff[keep].max()), 2),
          'mouth_lum', round(float(a.mean(2)[hole].mean()), 1), 'base_mouth_lum', round(float(base.mean(2)[hole].mean()), 1))
    return a

def mul(a, draw, blur=1.5):
    """darken/lighten by a drawn grey map (128 = unchanged, 0 = black, 255 = ×2)."""
    g = Image.new('L', (W, H), 128); draw(ImageDraw.Draw(g)); g = g.filter(ImageFilter.GaussianBlur(blur))
    return a * (np.asarray(g).astype(np.float32)[..., None] / 128)

def teeth_layer(rects, seam_y, up, base_rgb=(122, 114, 100)):
    """dull grey teeth; each tooth darker away from the bite line (into the gum) and at its sides, plus grain."""
    L = np.zeros((H, W, 4), np.float32)
    for x0, y0, x1, y1 in rects:
        x0, x1, y0, y1 = int(x0), int(x1), int(min(y0, y1)), int(max(y0, y1))
        if x1 - x0 < 3 or y1 - y0 < 3: continue
        ys, xs = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        fy = np.clip(np.abs(ys - seam_y) / max(1, abs((y0 if up else y1) - seam_y)), 0, 1)   # 0 at the bite, 1 at the gum
        fx = np.abs((xs - (x0 + x1) / 2) / ((x1 - x0) / 2))
        k = (1.0 - 0.45 * fy ** 1.5) * (1.0 - 0.35 * fx ** 3)
        rgb = np.array(base_rgb, np.float32)[None, None] * k[..., None] * (1 + rng.normal(0, 0.05, k.shape))[..., None]
        L[y0:y1, x0:x1, :3] = rgb; L[y0:y1, x0:x1, 3] = 235
    im = Image.fromarray(L.clip(0, 255).astype(np.uint8), 'RGBA').filter(ImageFilter.GaussianBlur(0.6))
    return im

def cavity(a, poly, cx, cy, rx, ry):
    """dark open mouth: near-black, a little lighter at the rim, darkest at the throat."""
    mk = Image.new('L', (W, H), 0); ImageDraw.Draw(mk).polygon(poly, fill=255); mk = mk.filter(ImageFilter.GaussianBlur(1.2))
    w = np.asarray(mk).astype(np.float32)[..., None] / 255
    e = np.sqrt(((tx - cx) / rx) ** 2 + ((ty - cy) / ry) ** 2)[..., None]
    col = np.array([30, 22, 21], np.float32) * (0.35 + 0.65 * np.clip(e, 0, 1) ** 2) + rng.normal(0, 1.2, (H, W, 1))
    return a * (1 - w) + col * w

def lips(a, outer, inner, upper_dark=0.55, lower_lite=1.15):
    """lips = the skin itself, darker and a little warm between the outer and inner line; lower lip catches light."""
    mo = Image.new('L', (W, H), 0); ImageDraw.Draw(mo).polygon(outer, fill=255)
    mi = Image.new('L', (W, H), 0); ImageDraw.Draw(mi).polygon(inner, fill=255)
    ring = (np.asarray(mo.filter(ImageFilter.GaussianBlur(2.4))).astype(np.float32) - np.asarray(mi).astype(np.float32)).clip(0, 255)[..., None] / 255
    cy = sum(p[1] for p in inner) / len(inner)
    k = np.where(ty[..., None] < cy, upper_dark, 0.78) * np.array([1.0, 0.92, 0.9])[None, None]
    a = a * (1 - ring) + a * k * ring
    hl = np.exp(-(((ty - (max(p[1] for p in inner) + 6)) / 4.0) ** 2))[..., None] * ring
    return a * (1 + (lower_lite - 1) * hl)

# ---- 2. PANT — open gasping mouth (a tall oval), slack lips, upper teeth showing, sunken cheeks, folds sag down
def build_pant():
    a = skin.copy()
    a = shade(a, 238, 455, 105, 66, 0.84, 1.6)               # hollow around the mouth
    a = shade(a, 118, 425, 42, 58, 0.86); a = shade(a, 358, 425, 42, 58, 0.86)   # sunken cheeks
    a = shade(a, 238, 508, 64, 14, 1.07)                     # chin light
    cx, cy, rx, ry = 238, 450, 52, 48
    ring = lambda sx, sy, dy: [(cx + sx * math.cos(t) * (1 - 0.12 * math.sin(t)), cy + sy * math.sin(t) + dy * max(0, math.sin(t)))
                               for t in np.linspace(0, 2 * math.pi, 90)]
    outer, inner = ring(rx + 11, ry + 10, 4), ring(rx, ry, 3)
    a = lips(a, outer, inner, 0.5, 1.12)
    a = cavity(a, inner, cx, cy + 6, rx * 0.95, ry * 0.95)
    # upper teeth just under the upper lip (crooked, one missing), lower teeth barely, tongue low in the dark
    up = []; x = cx - 34
    for k, w in enumerate([13, 14, 12, 0, 13, 14]):
        if w == 0: x += 12; continue
        yt = cy - ry * math.sqrt(max(0, 1 - ((x + w / 2 - cx) / rx) ** 2)) + 1
        up.append((x, yt, x + w - 2, yt + 13 - abs(k - 2.5) * 1.6 + (k % 2) * 2)); x += w
    tl = teeth_layer(up, max(r[3] for r in up), True, (116, 108, 95))   # bite line = the lowest tooth tip
    a = paint(a, tl)
    lo = [(cx - 22 + i * 11, cy + ry - 9, cx - 13 + i * 11, cy + ry - 1) for i in range(4)]
    a = paint(a, teeth_layer(lo, cy + ry - 9, False, (80, 74, 66)))
    tg = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(tg).ellipse([cx - 30, cy + 12, cx + 30, cy + ry - 4], fill=(58, 34, 34, 150))
    a = paint(a, soft(tg, 3))
    a = shade(a, cx, cy + 2, rx * 0.5, ry * 0.45, 0.6)       # throat
    # folds: nose → sagging corners, a chin crease
    def folds(d):
        d.line(bez([(188, 394), (162, 420), (164, 462), (176, 492)]), fill=88, width=6, joint='curve')
        d.line(bez([(290, 394), (316, 420), (314, 462), (302, 492)]), fill=88, width=6, joint='curve')
        d.line(bez([(193, 396), (168, 422), (170, 462)]), fill=150, width=2, joint='curve')
        d.line(bez([(285, 396), (310, 422), (308, 462)]), fill=150, width=2, joint='curve')
        d.line(bez([(212, 512), (238, 518), (264, 512)]), fill=104, width=4, joint='curve')
    a = mul(a, folds, 2.4)
    return finish(a, 'pant')

# ---- 3. PAIN — clenched teeth: wide flat mouth, corners pulled down, bared grey teeth, brow knotted, squint
def build_pain():
    a = skin.copy()
    a = shade(a, 238, 452, 128, 58, 0.86, 1.6)
    cx = 238
    otop = bez([(134, 456), (182, 418), (238, 412), (294, 418), (342, 456)]); obot = bez([(342, 456), (296, 488), (238, 494), (180, 488), (134, 456)])
    itop = bez([(148, 456), (188, 428), (238, 422), (288, 428), (328, 456)]); ibot = bez([(328, 456), (290, 478), (238, 484), (186, 478), (148, 456)])
    a = lips(a, otop + obot, itop + ibot, 0.55, 1.04)
    a = cavity(a, itop + ibot, cx, 452, 90, 30)
    seam = lambda x: 452 + 2.0 * math.sin(x / 13) + (x - cx) ** 2 / 2600
    upr, lor = [], []; x = 162; k = 0
    while x < 314:
        w = 13 + (k * 7) % 5
        if k != 5:
            yt = 428 + (x + w / 2 - cx) ** 2 / 1000; upr.append((x, yt, x + w - 2, seam(x + w / 2) - 1))
            yb = 478 - (x + w / 2 - cx) ** 2 / 1000; lor.append((x + 4, seam(x + w / 2) + 1, x + w + 2, yb))
        x += w; k += 1
    a = paint(a, teeth_layer(upr, 452, True, (126, 118, 104)))
    a = paint(a, teeth_layer(lor, 452, False, (108, 101, 89)))
    a = shade(a, 150, 456, 18, 18, 0.6); a = shade(a, 326, 456, 18, 18, 0.6)   # dark mouth corners
    def strain(d):
        for sgn in (-1, 1):
            X = lambda v: cx + sgn * v
            d.line(bez([(X(52), 390), (X(98), 410), (X(116), 446), (X(118), 482)]), fill=76, width=7, joint='curve')    # deep nose-to-corner fold
            d.line(bez([(X(46), 392), (X(92), 412), (X(110), 446)]), fill=165, width=3, joint='curve')                  # raised cheek ridge
            d.line(bez([(X(110), 462), (X(118), 486), (X(110), 504)]), fill=96, width=4, joint='curve')                 # corner pulled down
        for x0 in (208, 230, 252, 272): d.ellipse([x0 - 5, 500, x0 + 5, 510], fill=106)                                # chin dimpling
    a = mul(a, strain, 2.0)
    # brow knotted: vertical furrows between the eyes + a low horizontal crease; squint = heavier lids, crow's feet
    def brow(d):
        for dx, h in ((-12, 34), (0, 40), (12, 34)):
            d.line(bez([(cx + dx, 186), (cx + dx * 0.7, 206), (cx + dx * 1.2, 186 + h)]), fill=80, width=4, joint='curve')
            d.line(bez([(cx + dx + 4, 188), (cx + dx * 0.7 + 4, 206)]), fill=162, width=2)
        d.line(bez([(160, 150), (205, 138), (238, 146), (271, 138), (316, 150)]), fill=100, width=4, joint='curve')
        for ex, sgn in ((135, -1), (340, 1)):
            for dy in (-12, 0, 12): d.line([(ex + sgn * 94, 260 + dy * 0.3), (ex + sgn * 116, 258 + dy * 1.5)], fill=92, width=3)
        for ex in (135, 340): d.ellipse([ex - 78, 186, ex + 78, 222], fill=96)                                          # lids pressed down
    a = mul(a, brow, 2.2)
    return finish(a, 'pain')            # brow and lids are outside the mouth region: kept

build_pant(); build_pain()
alpha = Image.open(out + '_alpha.jpg').convert('L')
sheet = Image.new('RGB', (W * 3, H), (0, 0, 0))
for i, f in enumerate([src, out + '_pant.jpg', out + '_pain.jpg']): sheet.paste(Image.open(f).convert('RGB'), (W * i, 0), alpha)
sheet.save(out + '_expr_preview.png')
print('sheet', out + '_expr_preview.png')
