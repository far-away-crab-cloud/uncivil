"""Lay the mountains, the boulders and the cliffs in a row.

Run from the project folder: python uncivil/art/pixellab/build_rocks.py
Needs Pillow. Reads uncivil/art/pixellab/rocks-sheet.png, thirteen tiles of 32x32 that PixelLab made in the style of the hill and the cliff of
terrain.png ("tall grey mountain", "pile of big grey boulders", "steep sheer grey rock cliff face"), five mountains, four piles of boulders and
four cliffs, and writes src/assets/tiles/rocks.png, their edges made whole pixels and the grass on the cliffs as muted as that of the map.
"""
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
sheet = Image.open(HERE / 'rocks-sheet.png').convert('RGBA')
assert sheet.size == (13 * 32, 32)
sheet.putalpha(sheet.getchannel('A').point(lambda a: 255 if a > 127 else 0))
px = sheet.load()
for x in range(9 * 32, sheet.width):
    for y in range(32):
        r, g, b, a = px[x, y]
        if a and g > r + 15 and g > b + 15:
            light = g / 165
            px[x, y] = (round(116 * light), round(122 * light), round(74 * light), a)
sheet.save(HERE.parent.parent.parent / 'src/assets/tiles/rocks.png', optimize=True)
