"""Makes the pictures of the Crusades in crusades/src/assets from the sheets in crusades/art/pixellab and from what is drawn here.

Run from the repo root: python crusades/art/build_art.py, and then python game/art/join.py
Needs Pillow. What it writes, and from what, is in crusades/src/assets/CREDITS.md. How a figure is stood on its feet, and how land is
colored, is as in macedon/art/build_art.py, from which this takes it.
"""
import math, os, random, sys
from PIL import Image, ImageDraw, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'macedon', 'art'))
import build_art as base

RAW = os.path.join(HERE, 'pixellab')
base.OUT = os.path.join(HERE, '..', 'src', 'assets')
save, to_px, ground, standing, own_parts = base.save, base.to_px, base.ground, base.standing, base.own_parts
OUTLINE, GOLD, GOLD_DARK, WATER, WATER_DARK = base.OUTLINE, base.GOLD, base.GOLD_DARK, base.WATER, base.WATER_DARK


def raw(*path):
    return Image.open(os.path.join(RAW, *path)).convert('RGBA')


# ---- the units: the Army style Big heads --------------------------------------------------------------------------------------
# The sheets are 4 by 4 cells of 64, all facing right, but for that of the kingdom, 2 by 2, and that of the sieges, 3 by 2: a cell that names a sheet is on that one. KINDS is the order of the columns, and CELLS that of the rows, as in crusades/src/ui/armySets.ts.
# A people that has no soldier of a kind has the one nearest to it.
KINDS = 'spearman crossbow bowman footknight knight brother mountedbow mamluk raider standard wallguard miner mangonel colors'.split()
WEST = dict(spearman=(0, 0), crossbow=(0, 1), bowman=(1, 3), footknight=(0, 2), knight=(0, 3), brother=(1, 1), mountedbow=(1, 0), mamluk=(0, 3), raider=(1, 0), standard=(2, 0), colors=(2, 1),
            wallguard=(0, 0, 'siege'), miner=(1, 0, 'kingdom'), mangonel=(1, 0, 'siege'),
            trumpeter=(2, 3), wounded=(3, 0), tent=(3, 1), clerk=(3, 2), cart=(3, 3), chief=(2, 2))
EAST = dict(spearman=(0, 0), crossbow=(0, 1), bowman=(1, 3), footknight=(0, 2), knight=(0, 3), brother=(0, 3), mountedbow=(1, 0), mamluk=(0, 3), raider=(1, 2), standard=(2, 0), colors=(2, 1),
            wallguard=(0, 1, 'siege'), miner=(1, 1, 'kingdom'), mangonel=(1, 1, 'siege'),
            drummer=(2, 3), wounded=(3, 0), tent=(3, 1), trumpeter=(3, 2), camel=(3, 3), chief=(2, 2))
CELLS = {
    'crusader': WEST,
    'hospital': dict(WEST, brother=(1, 2)),
    'king': dict(WEST, crossbow=(1, 2, 'siege'), knight=(2, 2), brother=(2, 2)),
    'kingdom': dict(WEST, standard=(0, 1, 'kingdom')),
    'baldwin': dict(WEST, spearman=(0, 2, 'siege'), standard=(0, 1, 'kingdom'), knight=(0, 0, 'kingdom'), brother=(0, 0, 'kingdom')),
    'ayyubid': EAST,
    'bedouin': dict(EAST, raider=(1, 1)),
    'sultan': dict(EAST, mamluk=(2, 2), knight=(2, 2)),
}
FILES = {'crusader': 'crusader', 'hospital': 'crusader', 'king': 'crusader', 'kingdom': 'crusader', 'baldwin': 'crusader', 'ayyubid': 'ayyubid', 'bedouin': 'ayyubid', 'sultan': 'ayyubid'}
FACES_LEFT = ('ayyubid', 'bedouin', 'sultan')
SHEETS = {name: (raw('sets', f'{file}.png'), raw('sets', f'{file}-moving.png')) for name, file in (('crusader', 'giants-crusader'), ('ayyubid', 'giants-ayyubid'), ('kingdom', 'kingdom'), ('siege', 'siege'))}
FRAMES = 8


def alone(im):
    """The picture without specks at its edges, which are the tip of a neighbor's spear."""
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
        if len(part) < 40:
            for p in part:
                px[p] = (0, 0, 0, 0)
    return im


def cell(side, what, frame=0):
    r, c, *file = CELLS[side][what]
    still, moving = SHEETS[file[0] if file else FILES[side]]
    x = frame * still.width + c * 64
    return alone((moving if frame else still).crop((x, r * 64, x + 64, r * 64 + 64)))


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
        a = cell('ayyubid' if kind in ('mamluk', 'raider', 'mountedbow') else 'crusader', kind).getchannel('A').point(lambda v: 255 if v > 127 else 0)
        a = a.crop(a.getbbox())
        k = min(31 / a.height, 60 / a.width)
        a = a.resize((max(1, round(a.width * k)), max(1, round(a.height * k))), Image.NEAREST)
        sheet.paste(Image.new('RGBA', a.size, (255, 255, 255, 255)), (i * 64, 32 - a.height), a)
        widths[kind] = a.width
    save(sheet, 'units', 'silhouettes.png')
    return widths


# ---- the narrator's pictures -----------------------------------------------------------------------------------------------
# Small sheets, 66x48, four to a row, in the order of PAPER in crusades/src/ui/frontPictures.ts.
NOTICES = [('crusader', w) for w in ('trumpeter', 'spearman', 'crossbow', 'knight', 'brother', 'standard', 'wounded', 'cart')] + [('hospital', 'brother'), ('king', 'knight')] + [
    ('ayyubid', w) for w in ('mountedbow', 'mamluk', 'bowman', 'standard', 'drummer', 'tent')] + [('baldwin', 'knight'), ('kingdom', 'standard')]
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
        fig = cell(side, what)
        fig = fig.crop(fig.getbbox())
        fig = fig.crop((0, 0, fig.width, min(fig.height, 43)))
        if fig.width > 60:
            fig = fig.crop(((fig.width - 60) // 2, 0, (fig.width - 60) // 2 + 60, fig.height))
        tile.alpha_composite(fig, ((66 - fig.width) // 2, 46 - fig.height))
        d.line((1, 46, 64, 46), fill=INK)
        sheet.paste(tile, ((i % 4) * 66, (i // 4) * 48))
    save(sheet, 'portraits', 'notices.png')


# ---- the flags over an objective ----------------------------------------------------------------------------------------------
# As src/ui/flags.ts reads them: four frames of 24x20 for each people, one to a row; game/art/join.py puts the pole beside them.
RED, WHITE, YELLOW, BLACK = (178, 30, 34, 255), (240, 238, 230, 255), (240, 190, 48, 255), (30, 26, 26, 255)


def cloth(side):
    if side in ('ayyubid', 'bedouin', 'sultan'):
        # Saladin's banners were yellow. The eagle is on a wall in Cairo that is thought to be his
        im = Image.new('RGBA', (22, 13), YELLOW)
        d = ImageDraw.Draw(im)
        d.polygon([(6, 3), (15, 3), (13, 7), (8, 7)], fill=RED)
        d.rectangle((10, 2, 11, 10), fill=RED)
    elif side == 'hospital':
        im = Image.new('RGBA', (22, 13), RED)
        d = ImageDraw.Draw(im)
        d.rectangle((0, 5, 21, 7), fill=WHITE)
        d.rectangle((9, 0, 11, 12), fill=WHITE)
    elif side in ('kingdom', 'baldwin'):
        # the arms of Jerusalem, gold on white, with the four small crosses as dots
        im = Image.new('RGBA', (22, 13), WHITE)
        d = ImageDraw.Draw(im)
        d.rectangle((6, 6, 15, 6), fill=GOLD_DARK)
        d.rectangle((10, 2, 11, 10), fill=GOLD_DARK)
        d.point([(7, 3), (14, 3), (7, 9), (14, 9)], fill=GOLD_DARK)
    else:
        # the lions of Richard: three streaks of gold with a head at the left
        im = Image.new('RGBA', (22, 13), RED)
        d = ImageDraw.Draw(im)
        for y in (3, 6, 9):
            d.line((6, y, 15, y), fill=GOLD)
            d.point([(5, y - 1), (8, y + 1), (12, y + 1), (15, y + 1), (16, y - 1)], fill=GOLD)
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
RIBBONS = {'montgisard': ((240, 236, 222), (200, 160, 40)), 'hattin': ((226, 140, 40), (150, 40, 30)), 'jerusalem': ((236, 232, 216), (150, 40, 60)), 'acre': ((40, 120, 130), (240, 236, 222)), 'jaffa': ((90, 170, 200), (178, 30, 34)), 'arsuf': ((40, 84, 160), (238, 214, 150)), 'lionheart': ((178, 30, 34), (240, 200, 90)), 'saladin': ((240, 190, 48), (178, 30, 34))}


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
    if what == 'lionheart':
        # a shield with a crown
        d.polygon([(cx - 13, cy - 14), (cx + 13, cy - 14), (cx + 12, cy + 3), (cx, cy + 16), (cx - 12, cy + 3)], fill=main, outline=OUTLINE)
        d.polygon([(cx - 8, cy + 5), (cx - 9, cy - 7), (cx - 5, cy - 2), (cx, cy - 9), (cx + 5, cy - 2), (cx + 9, cy - 7), (cx + 8, cy + 5)], fill=dark)
        d.line((cx - 7, cy + 3, cx + 7, cy + 3), fill=light)
        d.point([(cx - 9, cy - 8), (cx, cy - 10), (cx + 9, cy - 8)], fill=light)
        return im
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=main, outline=OUTLINE)
    d.arc((cx - r + 2, cy - r + 2, cx + r - 2, cy + r - 2), 200, 320, fill=light)
    d.arc((cx - r + 2, cy - r + 2, cx + r - 2, cy + r - 2), 20, 140, fill=dark)
    if what == 'montgisard':
        # the wheel of Saint Catherine: it was her day, and the king built her a church there
        d.ellipse((cx - 9, cy - 9, cx + 9, cy + 9), outline=dark, width=2)
        for k in range(8):
            u, v = math.cos(k * math.pi / 4), math.sin(k * math.pi / 4)
            d.line((cx, cy, cx + round(u * 8), cy + round(v * 8)), fill=dark)
            d.rectangle((cx + round(u * 11), cy + round(v * 11), cx + round(u * 11) + 1, cy + round(v * 11) + 1), fill=light)
        d.ellipse((cx - 2, cy - 2, cx + 2, cy + 2), fill=light, outline=dark)
    elif what == 'hattin':
        # the sun over the two Horns
        d.ellipse((cx - 5, cy - 11, cx + 5, cy - 1), fill=light, outline=dark)
        d.polygon([(cx - 12, cy + 7), (cx - 8, cy - 2), (cx - 5, cy - 3), (cx - 3, cy + 2), (cx + 3, cy + 2), (cx + 5, cy - 3), (cx + 8, cy - 2), (cx + 12, cy + 7)], fill=dark)
        d.line((cx - 9, cy + 9, cx + 9, cy + 9), fill=dark)
    elif what == 'jerusalem':
        # a wall with a gate, and a loaf over it
        for x in (-9, -4, 1, 6):
            d.rectangle((cx + x, cy - 3, cx + x + 3, cy), fill=dark)
        d.rectangle((cx - 9, cy, cx + 9, cy + 8), fill=dark)
        d.pieslice((cx - 3, cy + 2, cx + 3, cy + 12), 180, 360, fill=light)
        d.ellipse((cx - 5, cy - 11, cx + 5, cy - 5), fill=light, outline=dark)
    elif what == 'acre':
        # a tent inside a ring of tents inside a ring
        for k in range(8):
            u, v = cx + round(math.cos(k * math.pi / 4) * 10), cy + round(math.sin(k * math.pi / 4) * 10)
            d.polygon([(u - 2, v + 2), (u + 2, v + 2), (u, v - 2)], fill=dark)
        d.rectangle((cx - 4, cy - 1, cx + 4, cy + 4), fill=dark)
        for x in (-4, -1, 2):
            d.rectangle((cx + x, cy - 4, cx + x + 1, cy - 1), fill=dark)
        d.rectangle((cx - 1, cy + 1, cx + 1, cy + 4), fill=light)
    elif what == 'jaffa':
        # a tent, with three spears leaning out of the ground in front of it
        d.polygon([(cx - 10, cy + 6), (cx - 1, cy - 9), (cx + 6, cy + 6)], fill=dark)
        d.polygon([(cx - 4, cy + 6), (cx - 1, cy - 2), (cx + 1, cy + 6)], fill=light)
        for x in (0, 4, 8):
            d.line((cx + x - 3, cy + 9, cx + x + 3, cy - 2), fill=light)
            d.point((cx + x + 3, cy - 3), fill=dark)
    elif what == 'arsuf':
        # a tower over the sea
        d.rectangle((cx - 5, cy - 7, cx + 5, cy + 4), fill=dark)
        for x in (-5, -1, 3):
            d.rectangle((cx + x, cy - 10, cx + x + 2, cy - 7), fill=dark)
        d.rectangle((cx - 1, cy - 1, cx + 1, cy + 4), fill=light)
        for y in (6, 9):
            for x in range(-9, 9, 4):
                d.line((cx + x, cy + y, cx + x + 2, cy + y - 1), fill=dark)
    else:
        # the eagle
        d.polygon([(cx - 11, cy - 6), (cx - 2, cy - 3), (cx - 2, cy + 4), (cx - 8, cy + 3)], fill=dark)
        d.polygon([(cx + 11, cy - 6), (cx + 2, cy - 3), (cx + 2, cy + 4), (cx + 8, cy + 3)], fill=dark)
        d.rectangle((cx - 2, cy - 9, cx + 2, cy + 7), fill=dark)
        d.point((cx + 3, cy - 8), fill=dark)
        d.polygon([(cx - 4, cy + 7), (cx + 4, cy + 7), (cx, cy + 11)], fill=dark)
    return im


def medals():
    for name, whats in (('medals', ['montgisard', 'hattin', 'jerusalem', 'acre', 'arsuf', 'jaffa']), ('campaigns', ['lionheart', 'saladin'])):
        sheet = Image.new('RGBA', (44 * len(whats), 192), (0, 0, 0, 0))
        for row, metal in enumerate(base.METALS):
            for col, what in enumerate(whats):
                sheet.paste(medal(what, metal), (col * 44, row * 64))
        save(sheet, 'medals', f'{name}.png')
    sheet = Image.new('RGBA', (128, 64), (0, 0, 0, 0))
    for col, side in enumerate(('lionheart', 'saladin')):
        sheet.paste(medal(side, base.METALS[2], (64, 64)), (col * 64, 0))
    save(sheet, 'medals', 'honors.png')


# ---- the maps -------------------------------------------------------------------------------------------------------------
# The coast from Tripoli to Gaza and the land behind it, and for the corner the sea from Sicily to Mesopotamia: (latitude, longitude), roughly.
KINGDOM = dict(west=32.3, east=38.27, south=30.9, north=34.23)
COUNTRY = dict(west=10.0, east=48.0, south=24.0, north=45.5)
COAST = [(36.0, 35.95), (35.52, 35.77), (35.0, 35.88), (34.45, 35.81), (34.25, 35.66), (33.90, 35.48), (33.56, 35.37), (33.27, 35.19), (33.09, 35.10), (32.93, 35.07), (32.83, 35.03), (32.83, 34.96), (32.50, 34.89), (32.20, 34.81), (32.05, 34.75), (31.67, 34.55), (31.50, 34.42), (31.32, 34.22), (31.12, 33.80), (31.08, 33.10), (31.22, 32.70), (31.27, 32.30), (31.45, 31.80), (31.60, 31.10), (31.45, 30.40), (31.20, 29.90)]
ASIA_MINOR = [(36.0, 35.95), (36.6, 36.2), (36.55, 35.4), (36.8, 34.6), (36.2, 33.7), (36.1, 32.6), (36.85, 30.8), (36.2, 30.4), (36.7, 28.6), (37.0, 27.4), (38.3, 26.4), (39.4, 26.9), (40.1, 26.2), (40.4, 27.9), (41.0, 29.0), (41.2, 31.4), (42.0, 35.0), (41.2, 36.8), (41.0, 40.0), (41.8, 41.7), (43.3, 40.0), (46, 38), (46, 60), (20, 60), (20, 0), (32.8, 12.0), (32.4, 15.2), (30.4, 18.0), (30.8, 20.0), (32.6, 21.5), (32.9, 23.0), (31.6, 25.1), (31.0, 28.9)]
SHAPES = [
    ASIA_MINOR + COAST[::-1],
    [(35.0, 32.3), (35.1, 33.0), (35.35, 33.2), (35.7, 34.55), (35.0, 34.0), (34.6, 33.0), (34.75, 32.4)],  # Cyprus
    [(35.6, 23.6), (35.3, 26.2), (35.0, 24.8)],
    [(46, 14), (45.6, 13.8), (45.1, 14.6), (43.5, 16.3), (42.4, 18.5), (41.3, 19.5), (39.7, 20.0), (38.3, 21.4), (36.6, 22.4), (36.5, 23.1), (37.9, 23.0), (37.7, 24.0), (39.2, 23.0), (40.5, 22.9), (40.1, 24.2), (40.9, 24.8), (40.7, 26.1), (41.0, 28.9), (41.5, 28.5), (43.5, 28.0), (46, 30)],
    [(46, 12), (44.9, 12.5), (43.6, 13.5), (42.0, 14.9), (41.9, 16.1), (41.1, 16.9), (39.9, 18.4), (40.3, 16.7), (39.6, 16.8), (39.0, 17.1), (37.95, 16.0), (38.3, 15.7), (40.1, 15.2), (40.8, 14.2), (41.8, 12.2), (43.0, 10.5), (46, 8)],
    [(38.2, 15.6), (36.7, 15.1), (37.6, 12.5), (38.1, 13.3)],
]
WATERS = [
    [(32.90, 35.53), (32.85, 35.64), (32.71, 35.59), (32.80, 35.51)],  # the Sea of Galilee
    [(31.76, 35.55), (31.50, 35.56), (31.20, 35.52), (31.03, 35.46), (31.15, 35.38), (31.48, 35.42), (31.70, 35.47)],  # the Dead Sea
    [(29.95, 32.6), (28.0, 33.4), (24, 35.4), (24, 37.6), (28.0, 35.1), (27.8, 34.4), (28.8, 33.2)],  # the Red Sea
]
RANGES = [
    ([(34.4, 36.1), (33.9, 35.85), (33.5, 35.6), (33.1, 35.4)], 0.22, 1.0),  # Lebanon
    ([(34.3, 36.6), (33.7, 36.1), (33.4, 35.85)], 0.16, 0.9),  # the range behind it, and Hermon
    ([(32.9, 35.4), (32.4, 35.2), (31.9, 35.15), (31.4, 35.05)], 0.2, 0.7),  # Galilee, Samaria, Judea
    ([(32.7, 35.75), (32.0, 35.8), (31.2, 35.75), (30.8, 35.6)], 0.22, 0.75),  # beyond the Jordan
    ([(37.0, 31.0), (37.0, 33.8), (38.0, 36.5), (38.4, 42.0), (37.0, 45.0)], 0.9, 0.9),
]
SANDS = [([(33.4, 37.6), (32.0, 37.6), (30.8, 37.0)], 1.0, 0.8), ([(31.0, 33.2), (30.7, 34.6)], 0.45, 0.8), ([(30, 27), (27, 30)], 4.0, 0.9), ([(31, 40), (27, 42)], 5.0, 0.9)]
RIVERS = [
    [(33.2, 35.62), (32.9, 35.6)], [(32.7, 35.57), (32.2, 35.55), (31.77, 35.54)],  # the Jordan
    [(33.7, 35.9), (33.33, 35.55), (33.32, 35.25)], [(32.1, 34.95), (32.1, 34.79)],  # the Litani, the Auja
    [(24, 32.9), (26.2, 32.7), (28.0, 30.8), (30.0, 31.2), (31.4, 31.8)], [(39, 39), (36.8, 38), (35.3, 40.2), (33.4, 43.3), (31, 47)], [(37.9, 40.2), (36.3, 43.1), (33.3, 44.4), (31, 47.4)],
]


def atlas(box, size, name, colored):
    w, h = size
    rnd = random.Random(1191)
    im = Image.new('RGB', size, WATER)
    land = Image.new('L', size, 0)
    ld = ImageDraw.Draw(land)
    for shape in SHAPES:
        ld.polygon([to_px(box, w, h, *p) for p in shape], fill=255)
    for shape in WATERS:
        ld.polygon([to_px(box, w, h, *p) for p in shape], fill=0)
    px, on = im.load(), land.load()
    for y in range(h):
        for x in range(w):
            if not on[x, y]:
                if any(0 <= x + i < w and 0 <= y + j < h and on[x + i, y + j] for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    px[x, y] = WATER_DARK
                continue
            lon = box['west'] + x / w * (box['east'] - box['west'])
            lat = box['north'] - y / h * (box['north'] - box['south'])
            px[x, y] = ground(lat, lon, RANGES, SANDS, rnd, 1.7) if colored else (190, 176, 118)
    d = ImageDraw.Draw(im)
    if colored:
        for pts in RIVERS:
            line = [to_px(box, w, h, *p) for p in pts]
            d.line(line, fill=WATER_DARK, width=2)
            d.line(line, fill=WATER, width=1)
    save(im, 'campaign', name)


# ---- what PixelLab drew, as it came -----------------------------------------------------------------------------------------
PLACES = {'arsuf': 'arsuf', 'wood-of-arsuf': 'wood', 'rochetaillee': 'river'}


# and those of the sheet places-2, three to a row
PLACES_2 = ['montgisard', 'cane-marsh', 'horns-of-hattin', 'tiberias', 'tower-of-david', 'mount-of-olives', 'acre', 'mount-turon', 'jaffa']


def generated():
    for n in (1, 2, 3, 4):
        save(raw('raw', f'portraits-{n}.png'), 'portraits', f'portraits-{n}.png')
    for to, name in PLACES.items():
        save(raw('raw', f'place-{name}.png').convert('RGB'), 'places', f'{to}.png')
    sheet = raw('raw', 'places-2.png').convert('RGB')
    for i, name in enumerate(PLACES_2):
        save(sheet.crop((i % 3 * 192, i // 3 * 144, i % 3 * 192 + 192, i // 3 * 144 + 144)), 'places', f'{name}.png')
    for side, paper in (('crusader', 'arsuf-crusader'), ('ayyubid', 'arsuf-ayyubid'), ('kingdom', 'kingdom')):
        save(raw('raw', f'{side}-victory.png'), 'scenes', f'{side}-victory.png')
        # and in brown ink, as the chronicle has it
        gray = raw('raw', f'{side}-victory.png').convert('L')
        save(ImageOps.colorize(gray, (52, 34, 22), (238, 224, 188)).resize((688, 384), Image.NEAREST), 'papers', f'{paper}.jpg')
    for name in ('poses', 'portrait', 'laser'):
        save(raw('crab', f'{name}.png'), 'crab', f'{name}.png')
    sheet = Image.new('RGBA', (2 * 132, 100), (0, 0, 0, 0))
    for i, name in enumerate(('crusader', 'ayyubid')):
        sheet.paste(raw('raw', f'standard-{name}.png'), (i * 132 + 2, 2))
    save(sheet, 'flags', 'standards.png')


if __name__ == '__main__':
    generated()
    army_set()
    print('silhouette widths:', silhouettes())
    notices()
    flags()
    medals()
    atlas(KINGDOM, (344, 192), 'map-kingdom.png', True)
    atlas(COUNTRY, (80, 44), 'country.png', False)
