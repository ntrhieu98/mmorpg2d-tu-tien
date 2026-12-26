"""Warmth of Tan Mac's hair and trousers: mean red minus blue of the cloth or hair pixels. Higher is browner.
Run from the repo root: uv run --no-project --with pillow --with numpy python handoff/2026-12-27/do-mau.py FRAMES_DIR"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

# Pixels below the top of the figure that hold hair but no belt, bracers or boots.
HAIR = {'anim-lamnghich-down-1': 95, 'anim-lamnghich-left-1': 95, 'anim-lamnghich-right-1': 95, 'anim-lamnghich-up-1': 95,
        'cast-lamnghich-cast-3': 95, 'cast-lamnghich-attack-0': 70, 'cast-lamnghich-meditate-0': 70}
# Boxes (left, top, right, bottom) on one trouser leg, set by eye on trial 1: move them if the pose moves.
TROUSERS = {'anim-lamnghich-left-2': (90, 181, 125, 216), 'anim-lamnghich-right-2': (135, 181, 165, 216),
            'cast-lamnghich-attack-0': (276, 203, 309, 236)}


def report(part, name, pixels, brightest):
    a = pixels.reshape(-1, 4).astype(int)
    light = a[:, :3].max(1)
    a = a[(a[:, 3] > 240) & (light > 38) & (light < brightest)]
    print(f'{part:9}{name:28} R-B {(a[:, 0] - a[:, 2]).mean():5.1f}   median RGB {np.median(a[:, :3], 0).astype(int).tolist()}')


def load(name):
    return Image.open(Path(sys.argv[1]) / f'{name}.png').convert('RGBA')


for name, rows in HAIR.items():
    top = load(name).getbbox()[1]
    report('hair', name, np.asarray(load(name))[top:top + rows], 120)
for name, box in TROUSERS.items():
    report('trousers', name, np.asarray(load(name).crop(box)), 130)
