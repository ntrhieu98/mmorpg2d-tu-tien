"""Check walk and action frames of the characters in roster.json.
Run: uv run --no-project --with pillow --with numpy python kiem-nhan-vat.py CHARACTER_FOLDER OUT_FOLDER GAME [FRAMES_FOLDER]
CHARACTER_FOLDER holds roster.json. FRAMES_FOLDER defaults to CHARACTER_FOLDER/review/frames.
GAME is a game copy whose atlases were packed from the same frames with design/dong-atlas.py dao-<code>.
Heights must come from the atlas: the game resizes walk frames there, but keeps action frames as drawn.
Prints how much of the leg area changes between walk frames 0 and 2 (approved Tan Mac side rows: 65-68).
Writes <code>.png (all frames) and thuoc.png (packed walk beside action, a line every 5 px above the feet)."""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

DIRS, POSES, GREEN = ['down', 'left', 'right', 'up'], ['attack', 'cast', 'meditate', 'life'], (96, 120, 96)


def stride(p, q):
    a, b = (np.asarray(im).astype(int)[-80:] for im in (p, q))
    best = 1.0
    for shift in range(-14, 15):
        c = np.roll(b, shift, 1)
        either = (a[..., 3] > 128) | (c[..., 3] > 128)
        moved = (np.abs(a[..., :3] - c[..., :3]).max(-1) > 50) | ((a[..., 3] > 128) != (c[..., 3] > 128))
        best = min(best, (moved & either).sum() / either.sum())
    return round(best * 100)


assert stride(*[Image.new('RGBA', (60, 90), (9, 9, 9, 255))] * 2) == 0

root, out = Path(sys.argv[1]), Path(sys.argv[2])
atlas = Path(sys.argv[3]) / 'src/client/atlas'
groups = json.loads((atlas / 'atlas.json').read_text())
folder = Path(sys.argv[4]) if len(sys.argv) > 4 else root / 'review/frames'
out.mkdir(parents=True, exist_ok=True)
roster = json.loads((root / 'roster.json').read_text())


def load(name):
    return Image.open(folder / f'{name}.png').convert('RGBA')


def packed(code, name):
    group = groups[f'dao-{code}']
    page, x, y, w, h, dx, dy, cw, ch = group['frames'][name]
    im = Image.new('RGBA', (cw, ch))
    im.paste(Image.open(atlas / group['pages'][page]).convert('RGBA').crop((x, y, x + w, y + h)), (dx, dy))
    return im


pairs = []
for code, who in roster.items():
    walk = 'anim-' + who.get('walk', code)
    rows = [[load(f'{walk}-{d}-{i}') for i in range(4)] for d in DIRS]
    print(f"{code:10}{who['name']:20}", ' '.join(f'{d} {stride(r[0], r[2])}' for d, r in zip(DIRS, rows)))
    if not who.get('player'):
        for row, pose in zip(rows, POSES):
            row += [load(f'cast-{code}-{pose}-{i}') for i in range(4)]
        pairs.append((code, packed(code, f'{walk}-down-1'), packed(code, f'cast-{code}-cast-3')))
    sheet = Image.new('RGB', (sum(im.width for im in rows[0]), sum(max(im.height for im in r) for r in rows)), GREEN)
    y = 0
    for row in rows:
        x, y = 0, y + max(im.height for im in row)
        for im in row:
            sheet.paste(im, (x, y - im.height), im)
            x += im.width
    sheet.save(out / f'{code}.png')

ruler = Image.new('RGB', (360 * 4, 580 * -(-len(pairs) // 4)), GREEN)
draw = ImageDraw.Draw(ruler)
for n, (code, *two) in enumerate(pairs):
    x0, feet = n % 4 * 360, n // 4 * 580 + 570
    for side, im in enumerate(two):
        half = im.crop((im.width // 2 - 45, 0, im.width // 2 + 45, im.height)).resize((180, im.height * 2), 0)
        ruler.paste(half, (x0 + side * 180, feet - half.height), half)
    for h in range(125, 280, 5):
        draw.line((x0, feet - 2 * h, x0 + 356, feet - 2 * h), fill=(255, 255, 0) if h % 25 == 0 else (150, 170, 150))
        if h % 25 == 0:
            draw.text((x0 + 2, feet - 2 * h), str(h), fill=(255, 255, 0))
    draw.text((x0 + 60, feet - 12), code)
ruler.save(out / 'thuoc.png')
