"""Pack unmodified Aster Familiar poses for responsive display in Guild.

Usage: python tools/pack-guild-anime.py /path/to/aster/src/assets/familiars
Requires Pillow. This only reads the input directory.
"""
import base64
import re
import sys
from pathlib import Path
from PIL import Image, ImageOps

names = ('vesper', 'cinder', 'orison', 'mirren', 'lyra', 'argus')
forms = ('light', 'moderate', 'full')
poses = ('idle', 'closed')
size = 144
originals = Path(sys.argv[1])
root = Path(__file__).resolve().parents[1]
asset = root / 'src/renderer/src/assets/guild/familiars-anime.webp'
atlas = Image.new('RGB', (size * 6, size * 6))
for y, name in enumerate(names):
    for form_index, form in enumerate(forms):
        for pose_index, pose in enumerate(poses):
            with Image.open(originals / f'{name}_{form}_{pose}.webp') as original:
                tile = ImageOps.fit(original.convert('RGB'), (size, size), Image.Resampling.LANCZOS)
                atlas.paste(tile, ((form_index * 2 + pose_index) * size, y * size))
atlas.save(asset, 'WEBP', quality=86, method=6)
demo = root / 'preview/mobile/index.html'
src = demo.read_text()
if "setProperty('--atlas'," not in src:
    # Newer Guild demos use the full-body atlas, not these portrait tiles.
    sys.exit(0)
uri = 'data:image/webp;base64,' + base64.b64encode(asset.read_bytes()).decode()
out, changed = re.subn(r'data:image/(?:png|webp);base64,[A-Za-z0-9+/=]+', uri, src, count=1)
if changed != 1:
    raise RuntimeError('The offline demo must have exactly one existing atlas URI.')
demo.write_text(out)
