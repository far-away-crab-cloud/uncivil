"""Joins the sheets of pictures of the eras into one of each for the game of all eras, the ancient ones first: run it again after a
sheet in macedon/src/assets or uncivil/src/assets has changed. tests: game/tests/pictures.test.ts.

    python game/art/join.py
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'game/src/assets'
ANCIENT, CIVIL = ROOT / 'macedon/src/assets', ROOT / 'uncivil/src/assets'


def both(name, other=None):
    return Image.open(ANCIENT / name).convert('RGBA'), Image.open(CIVIL / (other or name)).convert('RGBA')


def save(sheet, name):
    OUT.mkdir(parents=True, exist_ok=True)
    sheet.save(OUT / f'{name}.png', optimize=True)


def cells(sheet, w, h):
    return [sheet.crop((x, y, x + w, y + h)) for y in range(0, sheet.height - h + 1, h) for x in range(0, sheet.width - w + 1, w)]


def grid(pictures, across, name):
    w, h = pictures[0].size
    sheet = Image.new('RGBA', (across * w, -(-len(pictures) // across) * h))
    for i, p in enumerate(pictures):
        sheet.paste(p, (i % across * w, i // across * h))
    save(sheet, name)


def beside(a, b, name):
    sheet = Image.new('RGBA', (a.width + b.width, max(a.height, b.height)))
    sheet.paste(a, (0, 0))
    sheet.paste(b, (a.width, 0))
    save(sheet, name)


# a row of four waves for each people, and the pole at the right
ancient, civil = both('flags/flags.png')
rows = ancient.height // 20
flags = Image.new('RGBA', (ancient.width, (rows + civil.height // 20) * 20))
flags.paste(ancient, (0, 0))
flags.paste(civil.crop((0, 0, 96, civil.height // 20 * 20)), (0, rows * 20))
save(flags, 'flags')

ancient, civil = both('flags/standards.png')
grid(cells(ancient, 132, 100) + cells(civil, 132, 100), 10, 'standards')

# the gray medal at the end of a row is the same in both
ancient, civil = both('medals/medals.png')
beside(ancient.crop((0, 0, ancient.width - 44, ancient.height)), civil, 'medals')
beside(*both('medals/campaigns.png'), 'campaigns')
# the medals of the two sides, the wreath and the box, then the medals of the other two sides
ancient, civil = both('medals/honors.png')
beside(ancient, civil.crop((0, 0, 128, 64)), 'honors')

ancient, civil = both('portraits/notices.png', 'portraits/newspapers.png')
grid(cells(ancient, 66, 48) + cells(civil, 66, 48), 4, 'narrator')
beside(*both('units/silhouettes.png'), 'silhouettes')
