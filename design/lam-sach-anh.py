"""Clean copies of the artwork used by hud-mau.html: python design/lam-sach-anh.py (needs Pillow, numpy)."""
import re
import numpy as np
from PIL import Image
from lam_sach import SRC, clean, seamless

ROOT = SRC.parents[1] / 'design'
OUT = ROOT / 'anh'
OUT.mkdir(exist_ok=True)

names = set(re.findall(r"'((?:building|tree|prop|tile|npc|char|mob|daoanh|ui|item|icon|weapon|armor|portrait)[\w-]*-[\w-]+)'", (ROOT / 'hud-mau.html').read_text('utf8')))
for name in sorted(names):
    im = Image.fromarray(seamless(np.asarray(Image.open(SRC / f'{name}.png').convert('RGB'), float))) if name.startswith('tile') else clean(name)
    im.save(OUT / f'{name}.png', optimize=True)
print(len(names), 'files')
