"""Joins the sheets of pictures of the eras into one of each for the game of all eras, the ancient ones first: run it again after a
sheet in macedon/src/assets, crusades/src/assets, sengoku/src/assets, napoleon/src/assets or uncivil/src/assets has changed. tests: game/tests/joined.test.ts.

    python game/art/join.py
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'game/src/assets'
TREES = [ROOT / f'{tree}/src/assets' for tree in ('macedon', 'crusades', 'sengoku', 'napoleon', 'uncivil')]


def each(name, civil=None):
    """The sheet of that name of each era, the oldest first; the Civil War's may be called otherwise."""
    return [Image.open(tree / (civil if civil and tree is TREES[-1] else name)).convert('RGBA') for tree in TREES]


def save(sheet, name):
    OUT.mkdir(parents=True, exist_ok=True)
    sheet.save(OUT / f'{name}.png', optimize=True)


def cells(sheet, w, h):
    return [sheet.crop((x, y, x + w, y + h)) for y in range(0, sheet.height - h + 1, h) for x in range(0, sheet.width - w + 1, w)]


def grid(sheets, w, h, across, name):
    pictures = [p for sheet in sheets for p in cells(sheet, w, h)]
    out = Image.new('RGBA', (across * w, -(-len(pictures) // across) * h))
    for i, p in enumerate(pictures):
        out.paste(p, (i % across * w, i // across * h))
    save(out, name)


def beside(sheets, name):
    out = Image.new('RGBA', (sum(s.width for s in sheets), max(s.height for s in sheets)))
    x = 0
    for s in sheets:
        out.paste(s, (x, 0))
        x += s.width
    save(out, name)


# a row of four waves for each people, and the pole at the right, which is on the first sheet
sheets = each('flags/flags.png')
rows = [s.crop((0, r * 20, 96, r * 20 + 20)) for s in sheets for r in range(s.height // 20)]
flags = Image.new('RGBA', (sheets[0].width, len(rows) * 20))
flags.paste(sheets[0], (0, 0))
for i, row in enumerate(rows):
    flags.paste(row, (0, i * 20))
save(flags, 'flags')

grid(each('flags/standards.png'), 132, 100, 10, 'standards')

# the gray medal at the end of a row is the same in all: the last one stays
first, *others = each('medals/medals.png')
beside([first.crop((0, 0, first.width - 44, first.height)), *others], 'medals')
beside(each('medals/campaigns.png'), 'campaigns')
# the medals of the two sides, the wreath and the box, then the medals of the other sides
first, *others = each('medals/honors.png')
beside([first, *(s.crop((0, 0, 128, 64)) for s in others)], 'honors')

grid(each('portraits/notices.png', 'portraits/newspapers.png'), 66, 48, 4, 'narrator')
beside(each('units/silhouettes.png'), 'silhouettes')
