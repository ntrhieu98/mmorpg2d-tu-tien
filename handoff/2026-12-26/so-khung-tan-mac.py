"""Compare packed Tan Mac frames of two game checkouts: standing height and a side-by-side picture.
Run: uv run --no-project --with pillow --with numpy python so-khung-tan-mac.py NEW_GAME OLD_GAME OUT.png
Run design/dong-atlas.py dao-lamnghich in NEW_GAME first. The top row of OUT.png is NEW_GAME."""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

KEYS = ['anim-lamnghich-down-1', 'anim-lamnghich-right-1', 'anim-lamnghich-right-0', 'cast-lamnghich-cast-3',
        'cast-lamnghich-attack-0', 'cast-lamnghich-meditate-0', 'cast-lamnghich-life-0']
WALK, CAST = KEYS[0], KEYS[3]


def frames(game):
    folder = Path(game) / 'src/client/atlas'
    group = json.loads((folder / 'atlas.json').read_text())['dao-lamnghich']
    pages = [Image.open(folder / p).convert('RGBA') for p in group['pages']]
    for key in KEYS:
        page, x, y, w, h, dx, dy, cw, ch = group['frames'][key]
        frame = Image.new('RGBA', (cw, ch))
        frame.paste(pages[page].crop((x, y, x + w, y + h)), (dx, dy))
        yield key, frame


def height(frame):
    """Hair top above the face to the feet, so the spear tip does not count."""
    a = np.asarray(frame).astype(int)
    skin = (a[..., 3] > 200) & (a[..., 0] > 185) & (a[..., 1] > 115) & (a[..., 0] - a[..., 2] > 45)
    ys, xs = np.nonzero(skin[:int(len(a) * .62)])
    face = int(np.median(xs[ys < ys.min() + 22]))
    return len(a) - int(np.nonzero(a[:, face - 6:face + 7, 3].max(1) > 200)[0].min())


sheet = Image.new('RGB', (230 * len(KEYS), 540), (96, 120, 96))
for row, game in enumerate(sys.argv[1:3]):
    tall = {}
    for col, (key, frame) in enumerate(frames(game)):
        tall[key] = height(frame)
        sheet.paste(frame, (col * 230 + 115 - frame.width // 2, row * 270 + 266 - frame.height), frame)
    print(f'{["new", "old"][row]}: walk {tall[WALK]} px, cast {tall[CAST]} px, cast is {tall[CAST] / tall[WALK] - 1:+.1%}')
sheet.save(sys.argv[3])
