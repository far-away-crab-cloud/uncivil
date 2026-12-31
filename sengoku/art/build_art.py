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
LORDS = 'lords'  # the sheet of the lords: a cell of it is (row, column, LORDS)
CELLS.update({
    'ikeda': IMAGAWA,
    'tokugawa': dict(ODA, umajirushi=(1, 1, LORDS), colors=(1, 2, LORDS)),
    'ieyasu': dict(ODA, umajirushi=(1, 1, LORDS), colors=(1, 2, LORDS), kiba=(1, 0, LORDS), samurai=(1, 3, LORDS)),
    'takeda': dict(IMAGAWA, umajirushi=(0, 1, LORDS), colors=(0, 1, LORDS)),
    'shingen': dict(IMAGAWA, umajirushi=(0, 1, LORDS), colors=(0, 1, LORDS), hatamoto=(0, 0, LORDS), samurai=(0, 2, LORDS), kiba=(0, 3, LORDS), yumi=(3, 2, LORDS)),
    'hashiba': dict(ODA, umajirushi=(2, 1, LORDS), hatamoto=(2, 0, LORDS)),
    'akechi': dict(IMAGAWA, umajirushi=(2, 3, LORDS), colors=(2, 3, LORDS), kiba=(2, 2, LORDS)),
    'ishida': dict(IMAGAWA, hatamoto=(3, 0, LORDS), samurai=(3, 1, LORDS), teppo=(3, 3, LORDS)),
    'ii': dict(ODA, umajirushi=(1, 1, LORDS), colors=(1, 2, LORDS), samurai=(0, 2, LORDS), kiba=(0, 3, LORDS)),
})
# which of them are on which sheet of the game, as in sengoku/src/ui/armySets.ts: each is at most 4096 tall, for the sake of phones
SETS = {'giants': ['unifier', 'nobunaga', 'warlord', 'yoshimoto', 'ikeda'], 'giants-later': ['tokugawa', 'ieyasu', 'takeda', 'shingen', 'hashiba', 'akechi', 'ishida', 'ii']}
FILES = {'ikeda': 'imagawa', 'hashiba': 'oda', 'akechi': 'imagawa', 'ishida': 'imagawa', 'ii': 'oda', 'tokugawa': 'oda', 'ieyasu': 'oda', 'takeda': 'imagawa', 'shingen': 'imagawa', 'unifier': 'oda', 'nobunaga': 'oda', 'warlord': 'imagawa', 'yoshimoto': 'imagawa'}
FACES_LEFT = ('warlord', 'yoshimoto', 'ikeda', 'takeda', 'shingen', 'akechi', 'ishida')
SHEETS = {name: (raw('sets', f'giants-{name}.png'), raw('sets', f'giants-{name}-moving.png')) for name in ('oda', 'imagawa', LORDS)}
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
    r, c, *of = CELLS[side][what]
    still, moving = SHEETS[of[0] if of else FILES[side]]
    x = frame * still.width + c * 64
    return alone((moving if frame else still).crop((x, r * 64, x + 64, r * 64 + 64)), 120 if what == 'teppo' else 40)


# the buildings on the map, by the numbers of the engine's tiles (src/ui/mapart.ts): farms, villages, a camp, and what a fire leaves of the two farms
BUILDINGS = {33: 'farmhouse', 34: 'storehouse', 35: 'village', 36: 'shops', 37: 'shrine', 38: 'camp', 145: 'burnt-house', 149: 'burnt-storehouse'}


def own_tiles():
    sheet = Image.new('RGBA', (256, 608), (0, 0, 0, 0))
    for at, name in BUILDINGS.items():
        sheet.paste(raw('buildings', name + '.png').convert('RGBA'), ((at % 8) * 32, (at // 8) * 32))
    save(sheet, 'tiles', 'own.png')


def army_set(name):
    sheet = Image.new('RGBA', (64 * len(KINDS), 64 * len(SETS[name]) * FRAMES), (0, 0, 0, 0))
    for row, side in enumerate(SETS[name]):
        for col, kind in enumerate(KINDS):
            still = cell(side, kind)
            for n in range(FRAMES):
                im = standing(still if n == 0 else own_parts(cell(side, kind, n), still), still)
                if side in FACES_LEFT:
                    im = im.transpose(Image.FLIP_LEFT_RIGHT)
                sheet.paste(im, (col * 64, (row * FRAMES + n) * 64))
    save(sheet.quantize(255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE), 'units', 'sets', f'{name}.png')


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
    ('yoshimoto', 'kiba')] + [('warlord', w) for w in ('palanquin', 'umajirushi', 'motoyasu', 'ox', 'sake', 'yumi', 'wounded')] + [
    ('shingen', w) for w in ('hatamoto', 'umajirushi', 'samurai', 'kiba')] + [('ieyasu', w) for w in ('kiba', 'umajirushi', 'colors', 'samurai')] + [('shingen', 'yumi')] + [
    ('hashiba', 'hatamoto'), ('hashiba', 'umajirushi'), ('akechi', 'kiba'), ('akechi', 'colors'), ('ishida', 'hatamoto'), ('ishida', 'samurai'), ('ishida', 'teppo')]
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
YELLOW, COPPER, BLUE, WHITE, BLACK, NAVY = (238, 184, 40, 255), (150, 78, 36, 255), (34, 70, 140, 255), (240, 238, 230, 255), (30, 26, 26, 255), (26, 34, 78, 255)


def cloth(side):
    if side in ('tokugawa', 'ieyasu'):
        im = Image.new('RGBA', (22, 13), WHITE)
        d = ImageDraw.Draw(im)
        for x in (4, 9, 14):
            d.ellipse((x, 4, x + 3, 7), fill=BLACK)
    elif side in ('takeda', 'shingen'):
        # four diamonds in one, the crest of the Takeda, on their dark blue
        im = Image.new('RGBA', (22, 13), NAVY)
        d = ImageDraw.Draw(im)
        for x, y in ((10, 3), (7, 6), (13, 6), (10, 9)):
            d.polygon([(x - 2, y), (x, y - 1), (x + 2, y), (x, y + 1)], fill=YELLOW)
    elif side == 'hashiba':
        # the golden gourd, on red
        im = Image.new('RGBA', (22, 13), (150, 30, 34, 255))
        d = ImageDraw.Draw(im)
        d.ellipse((8, 6, 14, 11), fill=YELLOW)
        d.ellipse((9, 2, 13, 6), fill=YELLOW)
    elif side == 'akechi':
        # a bellflower, white on light blue
        im = Image.new('RGBA', (22, 13), (104, 172, 208, 255))
        d = ImageDraw.Draw(im)
        for k in range(5):
            a = -math.pi / 2 + k * math.tau / 5
            d.line((11, 6, round(11 + 5 * math.cos(a)), round(6 + 5 * math.sin(a))), fill=WHITE, width=2)
    elif side == 'ikeda':
        # a butterfly, the crest of the Ikeda
        im = Image.new('RGBA', (22, 13), BLUE)
        d = ImageDraw.Draw(im)
        for x in (1, -1):
            d.polygon([(11, 6), (11 + 6 * x, 2), (11 + 6 * x, 6)], fill=WHITE)
            d.polygon([(11, 6), (11 + 4 * x, 10), (11 + 2 * x, 10)], fill=WHITE)
        d.line((11, 3, 11, 10), fill=BLACK)
    elif side == 'ishida':
        # white with a black bar and ring: a sign without the characters that were on it
        im = Image.new('RGBA', (22, 13), WHITE)
        d = ImageDraw.Draw(im)
        d.ellipse((7, 2, 15, 10), outline=BLACK, width=2)
    elif side == 'ii':
        im = Image.new('RGBA', (22, 13), (186, 28, 30, 255))
        d = ImageDraw.Draw(im)
        for a in (((8, 3), (14, 3)), ((8, 9), (14, 9)), ((9, 3), (9, 9)), ((13, 3), (13, 9))):
            d.line(a, fill=YELLOW)
    elif side in FACES_LEFT:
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
RIBBONS = {'okehazama': ((40, 60, 80), (238, 190, 60)), 'mikatagahara': ((228, 232, 240), (60, 70, 100)), 'nagashino': ((168, 36, 32), (70, 120, 60)), 'yamazaki': ((104, 172, 208), (150, 30, 34)), 'nagakute': ((240, 238, 230), (238, 184, 40)), 'sekigahara': ((150, 156, 168), (178, 40, 34)), 'cuckoo': ((178, 40, 34), (240, 200, 90)), 'in-the-way': ((40, 80, 160), (240, 238, 230))}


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
    elif what == 'mikatagahara':
        # an open gate, with a fire on each side of it
        d.polygon([(cx - 11, cy - 5), (cx - 7, cy - 9), (cx + 7, cy - 9), (cx + 11, cy - 5)], fill=dark)
        for x in (-7, 5):
            d.rectangle((cx + x, cy - 4, cx + x + 2, cy + 8), fill=dark)
        for x in (-10, 10):
            d.line((cx + x, cy + 4, cx + x, cy + 8), fill=dark)
            d.polygon([(cx + x - 2, cy + 3), (cx + x, cy - 2), (cx + x + 2, cy + 3)], fill=light)
    elif what == 'nagashino':
        # a fence of posts and rails
        for y in (-3, 3):
            d.line((cx - 12, cy + y, cx + 12, cy + y), fill=dark, width=2)
        for x in (-9, -3, 3, 9):
            d.polygon([(cx + x - 1, cy + 9), (cx + x - 1, cy - 7), (cx + x, cy - 9), (cx + x + 1, cy - 7), (cx + x + 1, cy + 9)], fill=light)
    elif what == 'sekigahara':
        # two hills and what is between them, and the sun of the new day
        d.ellipse((cx - 5, cy - 9, cx + 5, cy + 1), fill=light)
        d.polygon([(cx - 13, cy + 8), (cx - 7, cy - 4), (cx, cy + 8)], fill=dark)
        d.polygon([(cx, cy + 8), (cx + 7, cy - 4), (cx + 13, cy + 8)], fill=dark)
    elif what == 'nagakute':
        # the golden fan, open, on its pole
        d.line((cx, cy - 1, cx, cy + 9), fill=dark, width=2)
        d.pieslice((cx - 11, cy - 11, cx + 11, cy + 9), 200, 340, fill=light)
        for x in (-6, 0, 6):
            d.line((cx, cy - 1, cx + x, cy - 9), fill=dark)
    elif what == 'yamazaki':
        # the mountain, and the gourd in front of it
        d.polygon([(cx - 12, cy + 7), (cx - 1, cy - 9), (cx + 12, cy + 7)], fill=dark)
        d.ellipse((cx - 4, cy + 1, cx + 4, cy + 9), fill=light)
        d.ellipse((cx - 3, cy - 5, cx + 3, cy + 1), fill=light)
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
    for name, whats in (('medals', ['okehazama', 'mikatagahara', 'nagashino', 'yamazaki', 'nagakute', 'sekigahara']), ('campaigns', ['cuckoo', 'in-the-way'])):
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
# The places of the sheet places-1, three to a row. Those with no name yet wait for their battles:
# the hill of Komaki and the valley of Sekigahara. The third is the shrine at Atsuta
PLACES = ['okehazama', 'nakajima', None, 'mikatagahara', 'nagashino', 'shitaragahara', 'tennozan', 'zenshoji', 'sekigahara']
# and those of places-2: Inuyama Castle waits
PLACES_2 = ['hoda', 'saigagake', 'azukimochi', 'tobigasu', 'yamazaki', 'nagakute', None, 'sasao', 'matsuo']
# and of places-3, two by two
PLACES_3 = ['iwasaki', 'hakusan', 'momokubari', 'nangu']


# the banners of the sheet standards-2, by column and row, in the order of FRAMES in sengoku/src/scenario/flags.ts after the first two
BANNERS = {'tokugawa': (0, 0), 'takeda': (1, 0), 'hashiba': (2, 0), 'akechi': (3, 0)}


def ishidas(im):
    """The white banner of the sheet that has a red sun on it, with a black ring in its place."""
    im = im.copy()
    px = im.load()
    red = [(x, y) for x in range(im.width) for y in range(im.height) if px[x, y][3] and px[x, y][0] > 120 and px[x, y][1] < 80]
    cx, cy = (sum(v) / len(red) for v in zip(*red))
    r = (len(red) / math.pi) ** 0.5
    for x, y in red:
        px[x, y] = BLACK if math.hypot(x - cx, y - cy) > r - 2.6 else WHITE
    return im


def generated():
    for n in (1, 2, 3, 4):
        save(raw('raw', f'portraits-{n}.png'), 'portraits', f'portraits-{n}.png')
    for sheet, names in ((raw('raw', 'places-1.png').convert('RGB'), PLACES), (raw('raw', 'places-2.png').convert('RGB'), PLACES_2)):
      for i, name in enumerate(names):
        if name:
            save(sheet.crop((i % 3 * 192, i // 3 * 144, i % 3 * 192 + 192, i // 3 * 144 + 144)), 'places', f'{name}.png')
    sheet = raw('raw', 'places-3.png').convert('RGB')
    for i, name in enumerate(PLACES_3):
        if name:
            save(sheet.crop((i % 2 * 192, i // 2 * 144, i % 2 * 192 + 192, i // 2 * 144 + 144)), 'places', f'{name}.png')
    save(raw('raw', 'place-narumi.png').convert('RGB'), 'places', 'narumi.png')
    for name in ('oda-victory', 'imagawa-victory', 'tokugawa-victory', 'takeda-victory', 'hashiba-victory', 'akechi-victory', 'ikeda-victory', 'ishida-victory'):
        save(raw('raw', f'{name}.png'), 'scenes', f'{name}.png')
        # and in brown ink, as the runner's news has it
        gray = raw('raw', f'{name}.png').convert('L')
        save(ImageOps.colorize(gray, (52, 34, 22), (238, 224, 188)).resize((688, 384), Image.NEAREST), 'papers', f'{name}.jpg')
    for name in ('poses', 'portrait', 'laser'):
        save(raw('crab', f'{name}.png'), 'crab', f'{name}.png')
    sheet = Image.new('RGBA', ((3 + len(BANNERS)) * 132, 100), (0, 0, 0, 0))
    for i, name in enumerate(('oda', 'imagawa')):
        sheet.paste(raw('raw', f'standard-{name}.png'), (i * 132 + 2, 2))
    for i, (name, (c, r)) in enumerate(BANNERS.items()):
        sheet.paste(raw('raw', 'standards-2.png').crop((c * 64, r * 96, c * 64 + 64, r * 96 + 96)), ((i + 2) * 132 + 34, 2))
    sheet.paste(ishidas(raw('raw', 'standards-2.png').crop((192, 96, 256, 192))), ((len(BANNERS) + 2) * 132 + 34, 2))
    save(sheet, 'flags', 'standards.png')


if __name__ == '__main__':
    generated()
    own_tiles()
    for name in SETS:
        army_set(name)
    print('silhouette widths:', silhouettes())
    notices()
    flags()
    medals()
