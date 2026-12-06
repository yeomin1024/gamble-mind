# v1.8.0 opponent face texture: the user's picture with its OWN tones and contrast (no tint — user "색대비 등 완전하게 똑같도록
# 디테일을 더 살려"), sharpened, fine grain; scars only on clean skin (forehead, temples, cheeks below the eyes, jaw, chin) —
# nothing crosses an eye (user "눈에 흉터 걸쳐져 있는것 같이 어색한건 삭제")
import sys, math
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
box = (270, 180, 740, 810)          # face only (the watermark at 880,900 is outside)
im = im.crop(box); W, H = im.size
P = [(490,218),(560,225),(640,270),(680,330),(700,440),(698,520),(680,600),(640,680),(580,750),(520,772),(450,760),(390,710),(345,640),(318,560),(308,470),(318,360),(345,290),(400,240)]
m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon([(x-box[0], y-box[1]) for x, y in P], fill=255)
alpha = m.filter(ImageFilter.GaussianBlur(3))
# detail: unsharp + fine luminance grain (pores) — the colours and contrast stay the source's
face = im.filter(ImageFilter.UnsharpMask(radius=2.2, percent=90, threshold=2))
rng = np.random.default_rng(1808)
a = np.asarray(face).astype(np.float32)
grain = rng.normal(0, 1, (H, W)).astype(np.float32)
grain = np.asarray(Image.fromarray(((grain * 18) + 128).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))).astype(np.float32) - 128
lum = a.mean(2, keepdims=True) / 255
a = np.clip(a + grain[..., None] * 0.35 * lum, 0, 255)
face = Image.fromarray(a.astype(np.uint8))
# eye keep-out (crop coords): no scar pixel inside these ellipses
EYES = [(135, 262, 92, 66), (340, 262, 92, 66)]
def clear_of_eyes(pts):
    for x, y in pts:
        for cx, cy, rx, ry in EYES:
            if ((x-cx)/rx)**2 + ((y-cy)/ry)**2 < 1: return False
    return True
lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
def bez(pts, n=24):
    if len(pts) == 2: return [pts[0], pts[1]]
    out = []
    for i in range(n + 1):
        t = i / n; q = list(pts)
        while len(q) > 1: q = [(q[k][0]*(1-t)+q[k+1][0]*t, q[k][1]*(1-t)+q[k+1][1]*t) for k in range(len(q)-1)]
        out.append(q[0])
    return out
def scar(ctrl, w=6, stitch=0, sl=8):
    pts = bez(ctrl); assert clear_of_eyes(pts), ctrl
    d.line([(x+1.5, y+2) for x, y in pts], fill=(20, 14, 14, 120), width=w+3, joint='curve')     # shadow under the raised edge
    d.line(pts, fill=(74, 50, 48, 215), width=w, joint='curve')                                   # dark healed tissue
    d.line(pts, fill=(150, 118, 112, 170), width=max(1, w-3), joint='curve')                      # raised pink ridge
    d.line([(x-0.8, y-0.8) for x, y in pts], fill=(205, 192, 186, 80), width=1)                 # highlight
    if stitch:
        L = [0]; 
        for i in range(1, len(pts)): L.append(L[-1] + math.dist(pts[i-1], pts[i]))
        for s in range(1, stitch + 1):
            want = L[-1] * s / (stitch + 1); i = next(k for k in range(1, len(L)) if L[k] >= want)
            (x0, y0), (x1, y1) = pts[i-1], pts[i]; dx, dy = x1-x0, y1-y0; n = math.hypot(dx, dy) or 1; nx, ny = -dy/n, dx/n
            cx, cy = x0 + dx * 0.5, y0 + dy * 0.5
            d.line([(cx-nx*sl+1, cy-ny*sl+1.5), (cx+nx*sl+1, cy+ny*sl+1.5)], fill=(10, 8, 8, 120), width=3)
            d.line([(cx-nx*sl, cy-ny*sl), (cx+nx*sl, cy+ny*sl)], fill=(28, 20, 18, 240), width=2)
            for e in (-1, 1): d.ellipse([cx+nx*sl*e-1.6, cy+ny*sl*e-1.6, cx+nx*sl*e+1.6, cy+ny*sl*e+1.6], fill=(70, 40, 38, 220))
SCARS = [
    ([(150, 70), (200, 96), (262, 104), (318, 86)], 7, 7),    # forehead: long stitched cut
    ([(210, 140), (232, 168), (230, 188)], 4, 0),             # forehead nick (above the nose)
    ([(330, 120), (372, 150)], 5, 3),                         # forehead right, short stitched
    ([(110, 120), (96, 160), (88, 182)], 4, 0),               # left temple
    ([(400, 165), (412, 205)], 4, 0),                         # right temple
    ([(58, 440), (76, 478), (100, 508)], 6, 4),               # left jaw, under the grin corner
    ([(408, 430), (392, 470), (366, 500)], 6, 4),             # right jaw
    ([(180, 520), (228, 540), (276, 532)], 5, 5),             # chin
    ([(300, 500), (318, 528)], 3, 0),                         # chin nick
    ([(44, 300), (52, 336)], 3, 0),                           # left cheek edge nick
]
for c, w, n in SCARS: scar(c, w, n)
lay = Image.composite(lay, Image.new('RGBA', (W, H), (0, 0, 0, 0)), m)   # nothing outside the face
face = Image.alpha_composite(face.convert('RGBA'), lay).convert('RGB')
face.save(out + '.jpg', quality=92)
alpha.save(out + '_alpha.jpg', quality=92)
prev = Image.new('RGB', (W, H), (0, 0, 0)); prev.paste(face, (0, 0), alpha); prev.save(out + '_preview.png')
src_l = np.asarray(im.convert('L')).astype(np.float32)[np.asarray(m) > 128]; new_l = np.asarray(face.convert('L')).astype(np.float32)[np.asarray(m) > 128]
print('size', W, H, 'scars', len(SCARS), 'lum_mean src/new %.1f/%.1f' % (src_l.mean(), new_l.mean()), 'lum_std src/new %.1f/%.1f' % (src_l.std(), new_l.std()))
