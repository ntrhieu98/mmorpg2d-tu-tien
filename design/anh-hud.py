"""Small WebP copies of the icons the HUD shows. Run from any folder: python design/anh-hud.py"""
from pathlib import Path
import numpy as np
from PIL import Image
from lam_sach import drop_slivers

ASSETS = Path(__file__).resolve().parent.parent / 'public' / 'assets'
WEAPONS = [f'weapon{sheet}-{i}' for sheet in (2, 3, 4) for i in range(7)]
ICONS = WEAPONS + ['icon-quyen', 'armor3-5', 'armor4-5', 'ui4-3', 'ui2-2', 'icon-ding',  # skills
         'ui4-11', 'ui4-7', 'ui4-5', 'ui4-10', 'ui4-13',  # menu
         'item4-0', 'item4-1', 'item2-1', 'item2-0', 'item3-0', 'item4-2', 'item4-5', 'item4-6', 'item4-10',  # bag
         'armor4-2', 'armor3-4', 'armor3-8']
out = ASSETS / 'hud'
out.mkdir(exist_ok=True)
for name, size in [(n, 128) for n in ICONS] + [('portrait4-0', 212), ('portrait4-1', 212)]:
    px = np.array(Image.open(ASSETS / f'{name}.png').convert('RGBA'))
    drop_slivers(px); drop_slivers(px.transpose(1, 0, 2))  # neighbours in the sheet, on all four sides
    image = Image.fromarray(px)
    image.thumbnail((size, size), Image.LANCZOS)
    image.save(out / f'{name}.webp', quality=86, method=6)
print(sum(f.stat().st_size for f in out.iterdir()) // 1024, 'KB')
