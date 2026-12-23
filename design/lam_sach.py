"""Image cleaning shared by lam-sach-anh.py and dung-son-thon.py.
Removes slivers of neighbouring sheet cells and the purple key-colour fringe, and makes ground tiles seamless."""
import pathlib, re
import numpy as np
from PIL import Image, ImageFilter

SRC = pathlib.Path(__file__).resolve().parents[1] / 'public/assets'

def drop_slivers(px):
    """Clear content at the top/bottom edge that empty rows separate from the body."""
    rows = (px[..., 3] > 40).any(axis=1)
    h = len(rows)
    for order in (range(h), range(h - 1, -1, -1)):
        order = list(order)
        if not rows[order[:3]].any(): continue
        gap = next((i for i, y in enumerate(order) if i > 2 and not rows[y]), None)
        if gap and gap < h * .2: px[order[:gap], :, 3] = 0

def despill(px):
    """Pull red and blue down to green on purple pixels close to transparency; the silhouette stays."""
    a = Image.fromarray(px[..., 3]).filter(ImageFilter.MinFilter(9))
    r, g, b = (px[..., i].astype(int) for i in range(3))
    # shortcut: colour rule tuned on these assets, exclude real purple art (wisteria, veils) if it is ever added
    purple = (np.minimum(r, b) - g > 12) & (np.asarray(a) < 200) & ((g < 120) | (np.abs(r - b) < 70) & (g < 170))
    for i in (0, 2): px[..., i] = np.where(purple, np.minimum(px[..., i], g), px[..., i])

def seamless(px):
    """Fade each border into a copy shifted by half a tile, whose own seam lies in the middle."""
    n = px.shape[0]; d = np.minimum(np.arange(n), np.arange(n)[::-1]) / (n * .22)
    w = np.clip(np.minimum.outer(d, d), 0, 1)[..., None]
    out = px * w + np.roll(px, (n // 2, n // 2), (0, 1)) * (1 - w)
    # flatten large light/dark blotches: they are what makes the repeat visible
    im = Image.fromarray(out.astype('uint8')); low = np.asarray(im.filter(ImageFilter.GaussianBlur(40)), float)
    return np.clip(out - (low - low.mean((0, 1))) * .8, 0, 255).astype('uint8')

def clean(name):
    px = np.array(Image.open(SRC / f'{name}.png').convert('RGBA')); drop_slivers(px)
    if re.match('building|tree|prop', name): despill(px)
    return Image.fromarray(px)
