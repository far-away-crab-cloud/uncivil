"""Makes the pictures of Japan's Warring States in sengoku/src/assets from the sheets in sengoku/art/pixellab and from what is drawn here.

Run from the repo root: python sengoku/art/build_art.py, and then python game/art/join.py
Needs Pillow. What it writes, and from what, is in sengoku/src/assets/CREDITS.md. How a figure is stood on its feet
is as in macedon/art/build_art.py, from which this takes it. The campaign maps are drawn by game/art/maps/build_maps.py.
"""
import math, os, sys
from PIL import Image, ImageDraw, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'macedon', 'art'))
import build_art as base

RAW = os.path.join(HERE, 'pixellab')
base.OUT = os.path.join(HERE, '..', 'src', 'assets')
save, standing, own_parts = base.save, base.standing, base.own_parts
OUTLINE, GOLD, GOLD_DARK = base.OUTLINE, base.GOLD, base.GOLD_DARK


def raw(*path):
    return Image.open(os.path.join(RAW, *path)).convert('RGBA')


# ---- the units: the Army style Big heads --------------------------------------------------------------------------------------
# The two sheets are 4 by 4 cells of 64, all facing right. KINDS is the order of the columns, and CELLS that of the rows, as in sengoku/src/ui/armySets.ts.
KINDS = 'yari yumi teppo samurai kiba hatamoto umajirushi colors'.split()
BOTH = dict(yari=(0, 0), yumi=(0, 1), teppo=(0, 2), samurai=(0, 3), kiba=(1, 0), hatamoto=(1, 1), umajirushi=(1, 2), colors=(1, 3), chief=(2, 0), drummer=(2, 2), wounded=(3, 0), tent=(3, 1))
ODA = dict(BOTH, conch=(2, 1), old=(2, 3), packhorse=(3, 2), runner=(3, 3))
IMAGAWA = dict(BOTH, palanquin=(2, 1), motoyasu=(2, 3), ox=(3, 2), sake=(3, 3))
CELLS = {
    'unifier': ODA,
    'nobunaga': dict(ODA, kiba=(2, 0)),
    'warlord': IMAGAWA,
    'yoshimoto': dict(IMAGAWA, hatamoto=(2, 0), kiba=(2, 0)),
}
FILES = {'unifier': 'oda', 'nobunaga': 'oda', 'warlord': 'imagawa', 'yoshimoto': 'imagawa'}
FACES_LEFT = ('warlord', 'yoshimoto')
SHEETS = {name: (raw('sets', f'giants-{name}.png'), raw('sets', f'giants-{name}-moving.png')) for name in ('oda', 'imagawa')}
FRAMES = 8


def alone(im, most=40):
    """The picture without specks at its edges, which are the tip of a neighbor's spear, or the poles of the palanquin next door."""
    px, seen = im.load(), set()
    for start in [(x, y) for x in range(64) for y in (0, 63)] + [(x, y) for x in (0, 63) for y in range(64)]:
        if start in seen or not px[start][3]:
            continue
        part, todo = {start}, [start]
        while todo:
            x, y = todo.pop()
            for p in ((x + i, y + j) for i in (-1, 0, 1) for j in (-1, 0, 1)):
                if 0 <= p[0] < 64 and 0 <= p[1] < 64 and p not in part and px[p][3]:
                    part.add(p)
                    todo.append(p)
        seen |= part
        if len(part) < most:
            for p in part:
                px[p] = (0, 0, 0, 0)
    return im


def cell(side, what, frame=0):
    r, c = CELLS[side][what]
    still, moving = SHEETS[FILES[side]]
    x = frame * still.width + c * 64
    return alone((moving if frame else still).crop((x, r * 64, x + 64, r * 64 + 64)), 120 if what == 'teppo' else 40)


def army_set():
    sheet = Image.new('RGBA', (64 * len(KINDS), 64 * len(CELLS) * FRAMES), (0, 0, 0, 0))
    for row, side in enumerate(CELLS):
        for col, kind in enumerate(KINDS):
            still = cell(side, kind)
            for n in range(FRAMES):
                im = standing(still if n == 0 else own_parts(cell(side, kind, n), still), still)
                if side in FACES_LEFT:
                    im = im.transpose(Image.FLIP_LEFT_RIGHT)
                sheet.paste(im, (col * 64, (row * FRAMES + n) * 64))
    save(sheet.quantize(255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE), 'units', 'sets', 'giants.png')


def silhouettes():
    """White shapes for the list in the side panel: a row of 64x32 cells in the order of KINDS without the colors, each at the bottom left."""
    kinds = KINDS[:-1]
    sheet = Image.new('RGBA', (64 * len(kinds), 32), (0, 0, 0, 0))
    widths = {}
    for i, kind in enumerate(kinds):
        a = cell('unifier', kind).getchannel('A').point(lambda v: 255 if v > 127 else 0)
        a = a.crop(a.getbbox())
        k = min(31 / a.height, 60 / a.width)
        a = a.resize((max(1, round(a.width * k)), max(1, round(a.height * k))), Image.NEAREST)
        sheet.paste(Image.new('RGBA', a.size, (255, 255, 255, 255)), (i * 64, 32 - a.height), a)
        widths[kind] = a.width
    save(sheet, 'units', 'silhouettes.png')
    return widths


# ---- the narrator's pictures -----------------------------------------------------------------------------------------------
# Small sheets, 66x48, four to a row, in the order of PAPER in sengoku/src/ui/frontPictures.ts.
NOTICES = [('unifier', w) for w in ('runner', 'yari', 'yumi', 'teppo', 'samurai', 'kiba', 'hatamoto', 'umajirushi', 'conch', 'drummer', 'old', 'tent', 'packhorse', 'wounded')] + [('nobunaga', 'kiba'), ('warlord', 'samurai')] + [
    ('yoshimoto', 'kiba')] + [('warlord', w) for w in ('palanquin', 'umajirushi', 'motoyasu', 'ox', 'sake', 'yumi', 'wounded')]
PAPER, PRINT, INK = (236, 226, 200, 255), (206, 194, 164, 255), (48, 40, 34, 255)


def notices():
    sheet = Image.new('RGBA', (264, 48 * ((len(NOTICES) + 3) // 4)), (0, 0, 0, 0))
    for i, (side, what) in enumerate(NOTICES):
        tile = Image.new('RGBA', (66, 48), (0, 0, 0, 0))
        d = ImageDraw.Draw(tile)
        d.rectangle((1, 1, 64, 46), fill=PAPER, outline=INK)
        # lines of print behind the figure
        for y in range(5, 45, 3):
            d.line((4, y, 61 - (y * 7) % 11, y), fill=PRINT)
        if what == 'palanquin':  # with its two bearers it is wider than its cell
            fig = SHEETS['imagawa'][0].crop((58, 128, 144, 192))
            fig = fig.crop(fig.getbbox())
            fig = fig.resize((62, round(fig.height * 62 / fig.width)), Image.NEAREST)
        else:
            fig = cell(side, what)
        fig = fig.crop(fig.getbbox())
        fig = fig.crop((0, 0, fig.width, min(fig.height, 43)))
        if fig.width > 62:
            fig = fig.crop(((fig.width - 60) // 2, 0, (fig.width - 60) // 2 + 60, fig.height))
        tile.alpha_composite(fig, ((66 - fig.width) // 2, 46 - fig.height))
        d.line((1, 46, 64, 46), fill=INK)
        sheet.paste(tile, ((i % 4) * 66, (i // 4) * 48))
    save(sheet, 'portraits', 'notices.png')


# ---- the flags over an objective ----------------------------------------------------------------------------------------------
# As src/ui/flags.ts reads them: four frames of 24x20 for each people, one to a row; game/art/join.py puts the pole beside them.
YELLOW, COPPER, BLUE, WHITE, BLACK = (238, 184, 40, 255), (150, 78, 36, 255), (34, 70, 140, 255), (240, 238, 230, 255), (30, 26, 26, 255)


def cloth(side):
    if side in FACES_LEFT:
        # the crest of the Imagawa: two bars in a ring
        im = Image.new('RGBA', (22, 13), BLUE)
        d = ImageDraw.Draw(im)
        d.ellipse((6, 2, 15, 10), fill=WHITE)
        d.line((8, 5, 13, 5), fill=BLACK)
        d.line((8, 7, 13, 7), fill=BLACK)
    else:
        # the three coins of the Oda, beside each other here, for want of room
        im = Image.new('RGBA', (22, 13), YELLOW)
        d = ImageDraw.Draw(im)
        for x in (2, 8, 14):
            d.ellipse((x, 4, x + 5, 9), fill=COPPER)
            d.rectangle((x + 2, 6, x + 3, 7), fill=YELLOW)
    d.rectangle((0, 0, 21, 12), outline=OUTLINE)
    return im


def flags():
    sheet = Image.new('RGBA', (96, 20 * len(CELLS)), (0, 0, 0, 0))
    for row, side in enumerate(CELLS):
        flat = cloth(side)
        for f in range(4):
            frame = Image.new('RGBA', (24, 20), (0, 0, 0, 0))
            for x in range(22):
                wave = math.sin((x / 22) * math.pi * 2 - f * math.pi / 2)
                col = flat.crop((x, 0, x + 1, 13))
                if wave < -0.4:
                    px = col.load()
                    for y in range(1, 12):
                        px[0, y] = tuple(round(v * 0.78) for v in px[0, y][:3]) + (255,)
                frame.paste(col, (x + 1, 3 + round(wave * 1.6 * (x / 22 + 0.3))))
            sheet.paste(frame, (f * 24, row * 20))
    save(sheet, 'flags', 'flags.png')


# ---- the medals -----------------------------------------------------------------------------------------------------------
# As src/ui/medal.ts reads them: cells of 44x64, bronze, silver and gold from the top, a battle or a campaign to a column.
RIBBONS = {'okehazama': ((40, 60, 80), (238, 190, 60)), 'cuckoo': ((178, 40, 34), (240, 200, 90)), 'in-the-way': ((40, 80, 160), (240, 238, 230))}


def medal(what, metal, size=(44, 64)):
    main, dark, light = (c + (255,) for c in metal)
    w, h = size
    im = Image.new('RGBA', size, (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    a, b = (c + (255,) for c in RIBBONS[what])
    cx, r = w // 2, 15
    cy = h - r - 3
    d.polygon([(cx - 9, 2), (cx + 9, 2), (cx + 6, 26), (cx - 6, 26)], fill=a, outline=OUTLINE)
    d.polygon([(cx - 3, 3), (cx + 3, 3), (cx + 2, 25), (cx - 2, 25)], fill=b)
    d.rectangle((cx - 10, 1, cx + 10, 4), fill=dark, outline=OUTLINE)
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=main, outline=OUTLINE)
    d.arc((cx - r + 2, cy - r + 2, cx + r - 2, cy + r - 2), 200, 320, fill=light)
    d.arc((cx - r + 2, cy - r + 2, cx + r - 2, cy + r - 2), 20, 140, fill=dark)
    if what == 'okehazama':
        # an umbrella in the rain
        d.pieslice((cx - 9, cy - 9, cx + 9, cy + 7), 180, 360, fill=dark)
        for x in (-5, 0, 5):
            d.line((cx, cy - 9, cx + x, cy - 2), fill=light)
        d.line((cx, cy - 1, cx, cy + 9), fill=dark)
        for x, y in ((-10, 1), (-6, 5), (5, 3), (9, 6)):
            d.line((cx + x, cy + y, cx + x - 1, cy + y + 2), fill=light)
    elif what == 'cuckoo':
        # a cuckoo on a branch, with its beak shut
        d.polygon([(cx - 11, cy + 4), (cx - 3, cy - 4), (cx + 4, cy - 6), (cx + 7, cy - 2), (cx + 3, cy + 4), (cx - 4, cy + 5)], fill=dark)
        d.ellipse((cx + 2, cy - 9, cx + 8, cy - 3), fill=dark)
        d.point([(cx + 9, cy - 6), (cx + 10, cy - 5)], fill=dark)
        d.point((cx + 6, cy - 7), fill=light)
        for y in (0, 2):
            d.line((cx - 1, cy + y, cx + 3, cy + y), fill=light)
        d.line((cx - 9, cy + 8, cx + 10, cy + 6), fill=dark)
    else:
        # a castle gate, shut
        d.polygon([(cx - 12, cy - 4), (cx - 8, cy - 9), (cx + 8, cy - 9), (cx + 12, cy - 4)], fill=dark)
        d.rectangle((cx - 9, cy - 3, cx - 6, cy + 9), fill=dark)
        d.rectangle((cx + 6, cy - 3, cx + 9, cy + 9), fill=dark)
        d.rectangle((cx - 5, cy - 1, cx + 5, cy + 9), fill=light, outline=dark)
        d.line((cx, cy - 1, cx, cy + 9), fill=dark)
        d.line((cx - 5, cy + 4, cx + 5, cy + 4), fill=dark)
    return im


def medals():
    for name, whats in (('medals', ['okehazama']), ('campaigns', ['cuckoo', 'in-the-way'])):
        sheet = Image.new('RGBA', (44 * len(whats), 192), (0, 0, 0, 0))
        for row, metal in enumerate(base.METALS):
            for col, what in enumerate(whats):
                sheet.paste(medal(what, metal), (col * 44, row * 64))
        save(sheet, 'medals', f'{name}.png')
    sheet = Image.new('RGBA', (128, 64), (0, 0, 0, 0))
    for col, side in enumerate(('cuckoo', 'in-the-way')):
        sheet.paste(medal(side, base.METALS[2], (64, 64)), (col * 64, 0))
    save(sheet, 'medals', 'honors.png')


# ---- what PixelLab drew, as it came -----------------------------------------------------------------------------------------
# The places of the sheet places-1, three to a row. Those with no name yet wait for their battles: Mikatagahara in the snow, Nagashino Castle, its fences,
# Tennozan, the hill of Komaki and the valley of Sekigahara. The third is the shrine at Atsuta
PLACES = ['okehazama', 'nakajima', None, None, None, None, None, 'zenshoji', None]


def generated():
    save(raw('raw', 'portraits-1.png'), 'portraits', 'portraits-1.png')
    sheet = raw('raw', 'places-1.png').convert('RGB')
    for i, name in enumerate(PLACES):
        if name:
            save(sheet.crop((i % 3 * 192, i // 3 * 144, i % 3 * 192 + 192, i // 3 * 144 + 144)), 'places', f'{name}.png')
    save(raw('raw', 'place-narumi.png').convert('RGB'), 'places', 'narumi.png')
    for name in ('oda-victory', 'imagawa-victory'):
        save(raw('raw', f'{name}.png'), 'scenes', f'{name}.png')
        # and in brown ink, as the runner's news has it
        gray = raw('raw', f'{name}.png').convert('L')
        save(ImageOps.colorize(gray, (52, 34, 22), (238, 224, 188)).resize((688, 384), Image.NEAREST), 'papers', f'{name}.jpg')
    for name in ('poses', 'portrait', 'laser'):
        save(raw('crab', f'{name}.png'), 'crab', f'{name}.png')
    sheet = Image.new('RGBA', (2 * 132, 100), (0, 0, 0, 0))
    for i, name in enumerate(('oda', 'imagawa')):
        sheet.paste(raw('raw', f'standard-{name}.png'), (i * 132 + 2, 2))
    save(sheet, 'flags', 'standards.png')


if __name__ == '__main__':
    generated()
    army_set()
    print('silhouette widths:', silhouettes())
    notices()
    flags()
    medals()
