"""Pack review assets with the game's own cutters, without writing to the game."""
import argparse
import json
import runpy
import shutil
from pathlib import Path

from PIL import Image

SOURCE = Path(__file__).resolve().parents[1] / 'assets/imagegen/sheets/characters'
MOODS = ['lanh', 'vui', 'ngacnhien', 'buon', 'gian', 'ngodao']


def verify(paths):
    sizes = set()
    for path in paths:
        with Image.open(path) as im:
            im.load()
            if path.suffix == '.png' and ('A' not in im.getbands() or im.getchannel('A').getextrema()[1] < 128):
                raise ValueError(f'Invalid alpha: {path}')
            sizes.add(im.size)
    if len(sizes) != 1:
        raise ValueError(f'Inconsistent sizes: {paths[0]}')


def build(design, out):
    roster = json.loads((SOURCE / 'roster.json').read_text())
    sprites = runpy.run_path(str(design / 'cat-sprite.py'))
    portraits = runpy.run_path(str(design / 'chan-dung.py'))
    sprites['SEAMS'].clear()  # Legacy seams belong to the Muse originals.
    frames = out / 'frames'
    faces = out / 'portraits'
    out.mkdir(parents=True, exist_ok=False)
    frames.mkdir()
    faces.mkdir()
    portraits['slice_magenta'].__globals__['OUT'] = faces
    slugs = {sprite: slug for slug, sprite in portraits['DRAWN'].items()}
    for key, actor in roster.items():
        prefix = 'anim-' + actor.get('walk', key)
        sheets = [prefix] if actor.get('player') else [prefix, 'cast-' + key]
        for name in sheets:
            src = SOURCE / 'nhan-vat' / (name + '.png')
            if not src.is_file():
                raise FileNotFoundError(src)
            rows = sprites['ROWS'][name.split('-')[0]]
            paths = [frames / f'{name}-{row}-{i}.png' for row in rows for i in range(4)]
            if key == 'lamnghich':
                for path in paths:
                    shutil.copyfile(SOURCE / 'frames' / path.name, path)
            else:
                sprites['SHEETS'][name] = src
                sprites['cut'](name, frames)
            verify(paths)
        slug = key if actor.get('player') else slugs[prefix + '-down-1']
        actor['slug'] = slug
        with Image.open(SOURCE / 'chan-dung' / f'portrait-{key}.png') as im:
            portraits['slice_magenta'](im.convert('RGB'), slug)
        verify([faces / f'{slug}-{mood}.webp' for mood in MOODS])
    html = (SOURCE / 'preview.html').read_text().replace('/*ROSTER*/{}', json.dumps(roster, ensure_ascii=False))
    (out / 'index.html').write_text(html)
    print(len(list(frames.glob('*.png'))), 'frames,', len(list(faces.glob('*.webp'))), 'portraits')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--design', type=Path, required=True)
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()
    build(args.design.resolve(), args.out.resolve())
