"""Builds public/assets/village/ (cleaned sprites + painted ground) from src/client/village.json.
Run: python design/dung-son-thon.py (needs Pillow, numpy). The original art is only read."""
import json, math, random, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from lam_sach import SRC, clean, seamless

ROOT = SRC.parents[1]
OUT = SRC / 'village'; OUT.mkdir(exist_ok=True)
SCENERY = json.loads((ROOT / 'src/client/village.json').read_text('utf8'))['scenery']
W, H = 1600, 1100
rnd = random.Random(7).random

def drop_specks(im):
    """Clear stray groups of under 60 pixels that float beside the artwork."""
    px = np.array(im); solid = px[..., 3] > 0; seen = ~solid
    for y, x in zip(*np.nonzero(solid)):
        if seen[y, x]: continue
        seen[y, x] = True; group = [(y, x)]
        for cy, cx in group:
            for ny in range(max(cy - 1, 0), min(cy + 2, len(px))):
                for nx in range(max(cx - 1, 0), min(cx + 2, px.shape[1])):
                    if not seen[ny, nx]: seen[ny, nx] = True; group.append((ny, nx))
        if len(group) < 60: px[tuple(zip(*group))] = 0
    return Image.fromarray(px)

def sprite(name):
    im = drop_specks(clean(name)); im = im.crop(im.getbbox()); im.save(OUT / f'{name}.png', optimize=True)
    return im
sprites = {n: sprite(n) for n in sorted({s[0] for s in SCENERY})}

def tiled(name, size, tone=None, mix=0):
    t = Image.fromarray(seamless(np.asarray(Image.open(SRC / f'{name}.png').convert('RGB'), float))).resize((size, size), Image.LANCZOS)
    out = Image.new('RGB', (W, H))
    for x in range(0, W, size):
        for y in range(0, H, size): out.paste(t, (x, y))
    return Image.blend(out, Image.new('RGB', (W, H), tone), mix) if tone else out

def region(ground, tile, draw, blur=2, rim=None):
    """Textured shape with a ragged soft edge, so ground types blend instead of meeting in a straight line."""
    m = Image.new('L', (W, H)); draw(ImageDraw.Draw(m))
    m = m.filter(ImageFilter.GaussianBlur(7)) # then cut along noise: the edge frays like trodden grass
    m = Image.fromarray(np.where(np.asarray(m, float) + NOISE > 128, 255, 0).astype('uint8')).filter(ImageFilter.GaussianBlur(blur))
    if rim: ground.paste(Image.new('RGB', (W, H), rim), (0, 2), m.filter(ImageFilter.GaussianBlur(6)).point(lambda v: int(v * .7)))
    ground.paste(tile, (0, 0), m)

NOISE = np.asarray(Image.fromarray(np.random.default_rng(7).integers(0, 256, (H // 5, W // 5), 'uint8')).resize((W, H), Image.BICUBIC), float) * .7 - 90

def disc(d, x, y, a, b): d.ellipse((x - a, y - b, x + a, y + b), fill=255)
def road(d, w, *pts):
    """Jittered discs along a cubic Bezier curve."""
    for i in range(121):
        t = i / 120; u = 1 - t; k = (u**3, 3*u*u*t, 3*u*t*t, t**3)
        x, y = (sum(c * p[j] for c, p in zip(k, pts)) for j in (0, 1))
        r = w + rnd() * 9; disc(d, x + rnd() * 8 - 4, y + rnd() * 8 - 4, r, r * .72)
def blob(d, x, y, a, b, jitter=.06):
    d.polygon([(x + math.cos(k) * a * r, y + math.sin(k) * b * r) for i in range(60) for k in [i / 60 * math.tau] for r in [1 + (rnd() - .5) * jitter]], fill=255)

ground = tiled('tile3-0', 192, '#5f8f4a', .35) # low contrast: characters must win
for i in range(34):
    m = Image.new('L', (W, H)); r = 110 + rnd() * 170; disc(ImageDraw.Draw(m), rnd() * W, rnd() * H, r, r * .8)
    ground.paste(Image.new('RGB', (W, H), '#a9b85a' if i % 2 else '#1f5536'), (0, 0), m.filter(ImageFilter.GaussianBlur(60)).point(lambda v: int(v * .2)))
edge = Image.new('L', (W, H), 255); ImageDraw.Draw(edge).rounded_rectangle((110, 100, W - 110, H - 80), 160, fill=0) # forest floor
ground.paste(Image.new('RGB', (W, H), '#17402f'), (0, 0), edge.filter(ImageFilter.GaussianBlur(60)).point(lambda v: int(v * .62)))

def dirt(d):
    blob(d, 800, 625, 250, 122)
    road(d, 24, (800, 120), (762, 260), (838, 400), (800, 560))       # portal
    road(d, 24, (800, 700), (850, 830), (750, 960), (800, 1130))      # south gate
    road(d, 20, (600, 640), (500, 720), (300, 590), (-30, 660))       # west
    road(d, 19, (1000, 600), (1160, 600), (1420, 520), (1330, 250))   # shrine
    road(d, 16, (930, 700), (1010, 750), (1050, 830), (1110, 850))    # pond
    road(d, 14, (640, 690), (600, 740), (560, 780), (490, 800))       # field
    road(d, 14, (795, 370), (740, 350), (640, 350), (480, 328))       # north houses
    road(d, 14, (800, 370), (850, 345), (900, 330), (955, 312))
    road(d, 14, (430, 555), (460, 590), (520, 620), (600, 630))       # smithy
    for x, y in ((1040, 690), (1215, 500), (610, 580)): blob(d, x, y, 62, 30) # worn ground at doors
soil, water, field = tiled('tile3-1', 192, '#8d7048', .38), tiled('tile3-3', 192, '#2c7f86', .42), tiled('tile3-4', 96, '#5a4630', .25)
region(ground, soil, dirt, 2, '#26391f')
region(ground, soil, lambda d: blob(d, 1255, 905, 206, 110), 2, '#26391f')
region(ground, water, lambda d: blob(d, 1255, 902, 186, 94), 1.5, '#123a44')
region(ground, field, lambda d: d.polygon([(228, 758), (492, 742), (482, 892), (210, 906)], fill=255), 1.5, '#26391f')

d = ImageDraw.Draw(ground); open_grass = np.asarray(ground, int); open_grass = open_grass[..., 1] - open_grass[..., [0, 2]].max(axis=2) > 22
for i in range(90): # small flower patches on open grass
    x, y = 130 + rnd() * (W - 260), 130 + rnd() * (H - 230); tone = ('#f3ead0', '#f0c14b', '#e79ab0')[int(rnd() * 3)]
    for j in range(5):
        a, b = int(x + rnd() * 34 - 17), int(y + rnd() * 20 - 10)
        if open_grass[b, a]: d.rectangle((a, b, a + 1, b + 1), fill=tone); d.point((a, b + 2), fill='#2f5c33')

for name, x, y, s in SCENERY: # contact shadows
    w = sprites[name].width * s * .42; m = Image.new('L', (W, H)); disc(ImageDraw.Draw(m), x + w * .18, y - 5, w * .85, w * .26)
    ground.paste(Image.new('RGB', (W, H), '#0c241a'), (0, 0), m.filter(ImageFilter.GaussianBlur(max(3, w * .1))).point(lambda v: int(v * .5)))
ground.save(OUT / 'ground.jpg', quality=86, optimize=True, progressive=True)

if len(sys.argv) > 1: # quick look without starting the game
    for name, x, y, s in sorted(SCENERY, key=lambda o: o[2]):
        im = sprites[name]; im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        ground.paste(im, (round(x - im.width / 2), y - im.height), im)
    ground.save(sys.argv[1])
print(len(sprites), 'sprites', sum(f.stat().st_size for f in OUT.iterdir()) // 1024, 'KB')
