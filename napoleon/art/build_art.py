"""Makes the pictures of Napoleon's wars in napoleon/src/assets from the sheets in napoleon/art/pixellab and from what is drawn here.

Run from the repo root: python napoleon/art/build_art.py, and then python game/art/join.py
Needs Pillow. What it writes, and from what, is in napoleon/src/assets/CREDITS.md. How a figure is stood on its feet, and how land is
colored, is as in macedon/art/build_art.py, from which this takes it.
"""
import math, os, random, sys
from PIL import Image, ImageDraw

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
# The sheets are 4 by 4 cells of 64, all facing right. KINDS is the order of the columns, and CELLS that of the rows, as in napoleon/src/ui/armySets.ts.
KINDS = 'fusilier voltigeur guardsman cuirassier dragoon footdragoon hussar cossack fieldgun horsegun colors'.split()
SAME = dict(fusilier=(0, 0), voltigeur=(0, 1), guardsman=(0, 2), cuirassier=(0, 3), dragoon=(1, 0), footdragoon=(1, 2), hussar=(1, 1), fieldgun=(1, 3), horsegun=(2, 0), colors=(2, 1), chief=(2, 2), drummer=(2, 3))
CELLS = {
    'france': dict(SAME, cossack=(1, 1), wounded=(3, 0), tent=(3, 1), marshal=(3, 2), wagon=(3, 3)),
    'allies': dict(SAME, cossack=(3, 0), wounded=(3, 1), tent=(3, 2)),
    'austria': dict(SAME, cossack=(3, 3), szekler=(3, 0), wounded=(3, 1), tent=(3, 2)),
    # the Mamluks, with a rider of the desert for a cossack; the British, who had none, and whose place there a Highlander has; the Prussians
    'egypt': dict(SAME, cossack=(3, 0), wounded=(3, 1), tent=(3, 2), boat=(3, 3)),
    'britain': dict(SAME, cossack=(1, 1), highlander=(3, 0), tent=(3, 1), dutch=(3, 3)),
    'prussia': dict(SAME, cossack=(3, 0), wounded=(3, 1), tent=(3, 2), militia=(3, 3)),
}
FILES = {'france': 'france', 'allies': 'russia', 'austria': 'austria', 'egypt': 'egypt', 'britain': 'britain', 'prussia': 'prussia'}
FACES_LEFT = ('allies', 'austria', 'egypt', 'britain', 'prussia')
SHEETS = {side: raw('sets', f'giants-{name}.png') for side, name in FILES.items()}
MOVING = {side: raw('sets', f'giants-{name}-moving.png') for side, name in FILES.items()}
FRAMES = 8


def cell(side, what, frame=0):
    r, c = CELLS[side][what]
    sheet = MOVING[side] if frame else SHEETS[side]
    return sheet.crop((frame * 256 + c * 64, r * 64, frame * 256 + c * 64 + 64, r * 64 + 64))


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
        a = cell('allies' if kind == 'cossack' else 'france', kind).getchannel('A').point(lambda v: 255 if v > 127 else 0)
        a = a.crop(a.getbbox())
        k = min(31 / a.height, 60 / a.width)
        a = a.resize((max(1, round(a.width * k)), max(1, round(a.height * k))), Image.NEAREST)
        sheet.paste(Image.new('RGBA', a.size, (255, 255, 255, 255)), (i * 64, 32 - a.height), a)
        widths[kind] = a.width
    save(sheet, 'units', 'silhouettes.png')
    return widths


# ---- the narrator's pictures -----------------------------------------------------------------------------------------------
# Small printed sheets, 66x48, four to a row, in the order of PAPER in napoleon/src/ui/frontPictures.ts.
NOTICES = [('france', 'drummer'), ('france', 'fusilier'), ('france', 'guardsman'), ('france', 'cuirassier'), ('france', 'fieldgun'), ('france', 'colors'), ('france', 'wounded'), ('france', 'tent'),
           ('allies', 'fusilier'), ('allies', 'cossack'), ('allies', 'fieldgun'), ('allies', 'colors'), ('austria', 'fusilier'), ('austria', 'colors'), ('austria', 'hussar'), ('austria', 'drummer'),
           ('egypt', 'cuirassier'), ('egypt', 'cossack'), ('egypt', 'drummer'), ('egypt', 'guardsman'), ('egypt', 'colors'), ('egypt', 'boat'),
           ('britain', 'fusilier'), ('britain', 'guardsman'), ('britain', 'dragoon'), ('britain', 'colors'), ('prussia', 'fusilier'), ('prussia', 'colors')]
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
BLUE, RED, WHITE, GREEN, YELLOW, BLACK = (30, 60, 150, 255), (190, 36, 40, 255), (240, 238, 230, 255), (26, 92, 56, 255), (240, 196, 40, 255), (30, 26, 26, 255)


def cloth(side):
    im = Image.new('RGBA', (22, 13), WHITE)
    d = ImageDraw.Draw(im)
    if side == 'france':
        # the white diamond, and the corners in blue and red
        d.polygon([(0, 0), (10, 0), (0, 6)], fill=BLUE)
        d.polygon([(21, 0), (11, 0), (21, 6)], fill=RED)
        d.polygon([(0, 12), (10, 12), (0, 6)], fill=RED)
        d.polygon([(21, 12), (11, 12), (21, 6)], fill=BLUE)
        d.rectangle((9, 5, 12, 7), fill=GOLD)
    elif side == 'allies':
        # the white cross to the edges, the corners in green, the eagle on an orange disc
        for x in (0, 21):
            for y in (0, 12):
                d.polygon([(x, y), (abs(x - 8), y), (11, 6), (x, abs(y - 4))], fill=GREEN)
        d.ellipse((8, 3, 13, 9), fill=(232, 128, 40, 255))
        d.line((9, 5, 12, 5), fill=BLACK)
        d.line((10, 5, 10, 8), fill=BLACK)
        d.line((11, 5, 11, 8), fill=BLACK)
    elif side == 'egypt':
        # red with a crescent, as the Ottoman ships had it; what the beys carried nobody drew well
        d.rectangle((0, 0, 21, 12), fill=RED)
        d.ellipse((6, 2, 14, 10), fill=WHITE)
        d.ellipse((9, 2, 16, 9), fill=RED)
        d.point((15, 6), fill=WHITE)
    elif side == 'britain':
        d.rectangle((0, 0, 21, 12), fill=BLUE)
        for a, b in (((0, 0), (21, 12)), ((0, 12), (21, 0))):
            d.line((*a, *b), fill=WHITE, width=3)
            d.line((*a, *b), fill=RED)
        d.rectangle((8, 0, 13, 12), fill=WHITE)
        d.rectangle((0, 4, 21, 8), fill=WHITE)
        d.rectangle((9, 0, 12, 12), fill=RED)
        d.rectangle((0, 5, 21, 7), fill=RED)
    elif side == 'prussia':
        # black corners round the white, and the black eagle, with one head
        for x in (0, 21):
            for y in (0, 12):
                d.polygon([(x, y), (abs(x - 5), y), (x, abs(y - 4))], fill=BLACK)
        d.polygon([(5, 3), (10, 5), (11, 5), (16, 3), (14, 7), (7, 7)], fill=BLACK)
        d.rectangle((10, 2, 11, 10), fill=BLACK)
        d.point((12, 2), fill=GOLD)
    else:
        # yellow with the black eagle, and a border of flames
        d.rectangle((0, 0, 21, 12), fill=YELLOW)
        for x in range(1, 21, 2):
            for y in (1, 11):
                d.point((x, y), fill=(RED, BLACK)[x // 2 % 2])
        d.polygon([(6, 3), (15, 3), (13, 7), (8, 7)], fill=BLACK)
        d.rectangle((10, 2, 11, 10), fill=BLACK)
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
RIBBONS = {'rivoli': ((40, 130, 80), (244, 238, 222)), 'pyramids': ((222, 176, 84), (30, 60, 150)), 'marengo': ((112, 60, 130), (244, 238, 222)), 'waterloo': ((170, 30, 50), (40, 60, 130)), 'borodino': ((90, 90, 96), (190, 36, 48)), 'friedland': ((40, 110, 150), (240, 210, 110)), 'austerlitz': ((190, 36, 48), (244, 238, 222)), 'napoleon': ((30, 60, 150), (240, 196, 60)), 'coalition': ((240, 150, 40), (36, 30, 30))}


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
    if what == 'napoleon':
        # five arms with two points each, as the Legion of Honor has
        for k in range(5):
            m = -math.pi / 2 + k * 2 * math.pi / 5
            at = lambda ang, far: (cx + round(far * math.cos(ang)), cy + round(far * math.sin(ang)))
            d.polygon([(cx, cy), at(m - 0.45, 16), at(m, 12), at(m + 0.45, 16)], fill=main, outline=OUTLINE)
        d.ellipse((cx - 8, cy - 8, cx + 8, cy + 8), fill=main, outline=dark)
        d.line((cx - 5, cy - 2, cx, cy + 1, cx + 5, cy - 2), fill=dark, width=2)
        d.rectangle((cx - 1, cy - 3, cx + 1, cy + 4), fill=dark)
        return im
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=main, outline=OUTLINE)
    d.arc((cx - r + 2, cy - r + 2, cx + r - 2, cy + r - 2), 200, 320, fill=light)
    d.arc((cx - r + 2, cy - r + 2, cx + r - 2, cy + r - 2), 20, 140, fill=dark)
    if what == 'rivoli':
        # the ring of hills, and the river in its gorge beside them
        for k in range(4):
            x = cx - 10 + k * 4
            y = cy - 3 - (0, 3, 3, 0)[k]
            d.polygon([(x - 3, y + 5), (x, y), (x + 3, y + 5)], fill=dark)
        d.line((cx + 7, cy - 10, cx + 5, cy - 3, cx + 8, cy + 3, cx + 6, cy + 10), fill=dark, width=3)
        d.rectangle((cx - 7, cy + 5, cx - 1, cy + 9), fill=dark)
        d.polygon([(cx - 8, cy + 5), (cx - 4, cy + 1), (cx, cy + 5)], fill=light)
    elif what == 'pyramids':
        # two of them, lit from the left, and the sand
        for x, y, h in ((cx + 5, cy + 5, 9), (cx - 3, cy + 6, 13)):
            d.polygon([(x - h, y), (x, y - h), (x + 2, y)], fill=light, outline=dark)
            d.polygon([(x + 2, y), (x, y - h), (x + h, y)], fill=dark)
        d.line((cx - 11, cy + 7, cx + 11, cy + 7), fill=dark, width=2)
    elif what == 'marengo':
        # the chicken
        d.ellipse((cx - 7, cy - 1, cx + 5, cy + 7), fill=light, outline=dark)
        d.polygon([(cx - 6, cy + 2), (cx - 12, cy - 6), (cx - 8, cy - 7), (cx - 3, cy)], fill=dark)
        d.polygon([(cx, cy + 2), (cx + 3, cy - 7), (cx + 7, cy - 7), (cx + 6, cy + 3)], fill=light, outline=dark)
        d.rectangle((cx + 3, cy - 10, cx + 6, cy - 8), fill=dark)
        d.polygon([(cx + 8, cy - 7), (cx + 11, cy - 5), (cx + 8, cy - 4)], fill=dark)
        d.point((cx + 5, cy - 6), fill=dark)
        for x in (cx - 2, cx + 2):
            d.line((x, cy + 7, x, cy + 11), fill=dark)
            d.line((x, cy + 11, x + 2, cy + 11), fill=dark)
    elif what == 'waterloo':
        # the lion on its mound
        d.polygon([(cx - 12, cy + 11), (cx, cy - 4), (cx + 12, cy + 11)], fill=dark)
        d.rectangle((cx - 4, cy - 7, cx + 4, cy - 4), fill=light, outline=dark)
        d.rectangle((cx - 5, cy - 11, cx + 3, cy - 9), fill=dark)
        d.ellipse((cx + 1, cy - 14, cx + 6, cy - 9), fill=dark)
        for x in (cx - 5, cx + 3):
            d.line((x, cy - 9, x, cy - 7), fill=dark)
        d.line((cx - 5, cy - 11, cx - 8, cy - 13), fill=dark)
    elif what == 'borodino':
        # three arrowheads, one behind another
        for y in (-9, -2, 5):
            d.line([(cx - 9, cy + y + 6), (cx, cy + y), (cx + 9, cy + y + 6)], fill=dark, width=4)
            d.line([(cx - 8, cy + y + 6), (cx, cy + y + 1), (cx + 8, cy + y + 6)], fill=light, width=1)
    elif what == 'friedland':
        # the bridge, on fire, over the river
        d.rectangle((cx - 11, cy + 2, cx + 11, cy + 4), fill=dark)
        for x in (cx - 8, cx, cx + 8):
            d.line((x, cy + 4, x, cy + 9), fill=dark, width=2)
        for x, h in ((cx - 7, 8), (cx, 12), (cx + 7, 7)):
            d.polygon([(x - 3, cy + 1), (x, cy + 1 - h), (x + 3, cy + 1)], fill=light, outline=dark)
        d.line((cx - 11, cy + 11, cx + 11, cy + 11), fill=light)
    elif what == 'austerlitz':
        # the sun over the heights
        for k in range(7):
            ang = math.pi + k * math.pi / 6
            d.line((cx + round(6 * math.cos(ang)), cy + 2 + round(6 * math.sin(ang)), cx + round(11 * math.cos(ang)), cy + 2 + round(11 * math.sin(ang))), fill=dark)
        d.pieslice((cx - 5, cy - 3, cx + 5, cy + 7), 180, 360, fill=light, outline=dark)
        d.polygon([(cx - 12, cy + 6), (cx - 5, cy + 1), (cx + 1, cy + 4), (cx + 6, cy + 1), (cx + 12, cy + 6), (cx + 7, cy + 11), (cx - 7, cy + 11)], fill=dark)
    else:
        # the eagle with two heads
        d.polygon([(cx - 10, cy - 5), (cx - 2, cy - 2), (cx - 2, cy + 4), (cx - 8, cy + 3)], fill=dark)
        d.polygon([(cx + 10, cy - 5), (cx + 2, cy - 2), (cx + 2, cy + 4), (cx + 8, cy + 3)], fill=dark)
        d.rectangle((cx - 2, cy - 3, cx + 2, cy + 7), fill=dark)
        for k in (-1, 1):
            d.line((cx + k, cy - 3, cx + 3 * k, cy - 7), fill=dark, width=2)
            d.point((cx + 5 * k, cy - 7), fill=dark)
        d.polygon([(cx - 4, cy + 7), (cx + 4, cy + 7), (cx, cy + 11)], fill=dark)
    return im


BATTLE_MEDALS = ['rivoli', 'pyramids', 'marengo', 'austerlitz', 'friedland', 'borodino', 'waterloo']


def medals():
    for name, whats in (('medals', BATTLE_MEDALS), ('campaigns', ['napoleon', 'coalition'])):
        sheet = Image.new('RGBA', (44 * len(whats), 192), (0, 0, 0, 0))
        for row, metal in enumerate(base.METALS):
            for col, what in enumerate(whats):
                sheet.paste(medal(what, metal), (col * 44, row * 64))
        save(sheet, 'medals', f'{name}.png')
    sheet = Image.new('RGBA', (128, 64), (0, 0, 0, 0))
    for col, side in enumerate(('napoleon', 'coalition')):
        sheet.paste(medal(side, base.METALS[2], (64, 64)), (col * 64, 0))
    save(sheet, 'medals', 'honors.png')


# ---- the maps -------------------------------------------------------------------------------------------------------------
# Europe and Egypt, from Lisbon to Moscow and Cairo, as (latitude, longitude), roughly: nobody is to find their way by it.
EMPIRE = dict(west=-10.0, east=46.0, south=28.5, north=59.0)
COUNTRY = dict(west=-12.0, east=48.0, south=28.0, north=62.0)
MAINLAND = [
    (70, 28), (59.9, 29.5), (59.4, 26), (59.3, 23.6), (58.4, 24.4), (57.0, 24.2), (57.7, 22.4), (56.5, 21.0), (55.3, 21.1), (54.8, 19.9), (54.4, 19.2), (54.5, 18.6), (54.8, 18.3), (54.4, 16.5), (54.0, 14.6), (54.4, 13.3), (54.1, 12.1), (54.0, 11.0), (54.8, 10.0),
    (55.6, 9.8), (56.4, 10.9), (57.7, 10.6), (57.1, 8.6), (55.5, 8.1), (53.9, 8.8), (53.5, 7.0), (53.2, 5.2), (52.0, 4.1), (51.3, 3.0), (50.9, 1.7), (49.7, 0.2), (49.4, -0.2), (49.7, -1.4), (48.7, -1.6), (48.8, -3.2), (48.4, -4.7), (47.5, -2.6), (46.2, -1.4), (44.6, -1.2), (43.4, -1.7),
    (43.4, -4), (43.7, -8), (42, -8.9), (38.7, -9.4), (37, -8.9), (37.0, -7.4), (36.0, -5.6), (36.7, -4.4), (36.75, -2.2), (37.6, -0.8), (38.8, 0.2), (39.5, -0.3), (40.7, 0.8), (41.4, 2.2), (42.3, 3.2), (43.0, 3.1), (43.5, 4.0), (43.3, 5.2), (43.1, 6.3), (43.8, 7.7),
    (44.4, 8.9), (43.9, 10.2), (43.0, 10.5), (41.8, 12.2), (40.8, 14.2), (40.1, 15.2), (38.3, 15.7), (37.95, 16.0), (39.0, 17.1), (39.6, 16.8), (40.3, 16.7), (39.9, 18.4), (41.1, 16.9), (41.9, 16.1), (42.0, 14.9), (43.6, 13.5), (44.9, 12.5), (45.7, 13.2), (44.9, 13.9), (45.1, 14.6), (43.5, 16.3), (42.4, 18.5),
    (41.3, 19.5), (39.7, 20.0), (38.3, 21.4), (36.6, 22.4), (36.5, 23.1), (37.9, 23.0), (37.7, 24.0), (39.2, 23.0), (40.5, 22.9), (40.1, 24.2), (40.9, 24.8), (40.7, 26.1), (40.2, 26.2), (39.4, 26.8), (38.2, 26.6), (36.8, 28.0), (36.2, 30.5), (36.1, 33.5), (36.8, 35.5), (30, 34.5), (28, 60), (70, 60)]
SHAPES = [
    MAINLAND,
    [(50.1, -5.6), (51.2, -3.2), (51.6, -5.1), (53.3, -4.4), (53.9, -2.9), (55.0, -5.0), (58.6, -5.0), (58.6, -3.1), (57.6, -1.9), (56.0, -3.0), (55.0, -1.4), (53.5, 0.1), (52.8, 0.4), (52.6, 1.7), (51.4, 1.3), (50.7, 0.3), (50.6, -2.0), (50.2, -3.6)],  # Britain
    [(51.5, -9.8), (52.2, -6.4), (54.5, -5.6), (55.2, -7.3), (54.2, -10.0), (53.3, -9.8)],  # Ireland
    [(62, 5), (59, 5.5), (58.0, 7.5), (59.2, 10.6), (57.5, 11.9), (55.4, 13.0), (55.5, 14.3), (56.1, 16.0), (58.7, 17.3), (60, 18.8), (62, 17.5)],  # Sweden and Norway
    [(55.9, 12.5), (55.0, 12.0), (55.2, 11.2), (55.8, 11.0)], [(55.6, 10.3), (55.0, 10.6), (55.3, 9.8)],
    *base.LANDS[2:5],
    [(36.9, -10), (35.8, -5.9), (35.2, -3.0), (36.7, 3.0), (37.3, 9.6), (36.4, 10.7), (34.3, 10.1), (32.8, 13.2), (30.3, 19.5), (32.8, 22), (31.2, 29.5), (31.3, 33), (20, 34), (20, -10)],
    [(35.6, 23.6), (35.3, 26.2), (35.0, 24.8)], [(35.2, 32.4), (35.5, 34.4), (34.8, 33.0)],
]
WATERS = [
    [(46.5, 30.8), (46.0, 33.5), (44.5, 33.5), (45.0, 36.5), (47.1, 39), (45.2, 37), (43.2, 39.9), (41.2, 41), (42, 35), (41.2, 31), (41.5, 28.5), (43.5, 28), (45, 29.6)],  # the Black Sea
    [(41.0, 28.9), (40.4, 27.5), (40.6, 29.2)],
]
RANGES = [
    ([(44.2, 7.3), (45.9, 7.2), (46.7, 10.0), (47.2, 13.5)], 1.1, 1.0),  # the Alps
    ([(44.4, 8.8), (44.0, 10.8), (42.4, 13.4), (40.8, 15.3)], 0.8, 0.8),  # the Apennines
    ([(43.0, -1.4), (42.5, 2.4)], 0.8, 0.9), ([(43.1, -6.5), (43.0, -3.5)], 0.8, 0.7), ([(41.9, -2.6), (40.3, -1.2)], 1.4, 0.6),
    ([(45.2, 3.2), (44.2, 3.6)], 1.2, 0.55), ([(48.2, 7.0), (47.8, 8.2)], 0.7, 0.45),
    ([(50.3, 12.8), (50.7, 15.5), (50.0, 17.4)], 0.6, 0.6), ([(48.8, 13.4), (49.6, 12.6)], 0.5, 0.5),  # round Bohemia
    ([(49.2, 18.6), (49.2, 20.4), (48.4, 24.2), (46.6, 25.8), (45.4, 25.0), (45.3, 22.6)], 0.9, 0.9),  # the Carpathians
    ([(45.3, 15.4), (43.2, 19.0), (41.6, 21.0), (39.2, 21.8)], 1.3, 0.85), ([(43.0, 22.8), (42.8, 25.8)], 0.7, 0.7), ([(39.0, 29.5), (38.8, 36.0)], 2.4, 0.7), ([(44.0, 40.5), (43.0, 43.0)], 1.0, 0.9),
]
SANDS = [([(39.6, -3.0), (39.0, -1.4)], 1.5, 0.5), ([(33.5, -2), (32.5, 9), (30.0, 14), (29.5, 27)], 4.5, 1.0), ([(29.0, 33.5), (31.5, 38), (32.5, 46)], 4.0, 1.0)]
RIVERS = [
    [(47.9, 8.4), (48.4, 10.0), (49.0, 12.1), (48.3, 14.3), (48.2, 16.4), (47.8, 18.9), (45.8, 18.9), (44.8, 20.4), (43.7, 23.0), (44.1, 27.0), (45.3, 29.3)],  # the Danube
    [(47.6, 8.5), (47.6, 7.6), (49.0, 8.3), (50.0, 8.2), (51.2, 6.8), (51.9, 4.8)],  # the Rhine
    [(50.1, 14.4), (51.0, 13.7), (52.1, 11.6), (53.5, 10.0), (53.9, 8.9)], [(49.9, 18.2), (51.1, 17.0), (52.3, 14.5), (53.9, 14.4)],  # the Elbe, the Oder
    [(50.0, 19.9), (52.2, 21.0), (53.0, 18.6), (54.3, 18.9)], [(53.5, 26.5), (53.7, 23.8), (54.9, 23.9), (55.3, 21.4)],  # the Vistula, the Niemen
    [(44.7, 7.1), (45.1, 9.7), (44.95, 12.4)], [(48.0, 4.5), (48.9, 2.3), (49.4, 0.4)], [(45.8, 4.8), (43.4, 4.7)], [(45.5, 4.2), (47.9, 1.9), (47.3, -2.0)], [(42.9, -3.9), (41.7, -0.9), (40.7, 0.8)],
    [(28.0, 30.8), (30.05, 31.2), (31.4, 30.4)], [(30.05, 31.2), (31.4, 31.8)],  # the Nile
    [(55.8, 33.7), (54.8, 32.0), (53.0, 30.3), (50.4, 30.6), (48.5, 35.0), (46.6, 32.7)], [(55.5, 35.8), (55.7, 37.6), (54.9, 39.5)],  # the Dnieper, the Moskva
]


def atlas(box, size, name, colored):
    w, h = size
    rnd = random.Random(1805)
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
PLACES = {'pratzen-heights': 'pratzen', 'goldbach': 'goldbach', 'satschan-pond': 'ponds', 'santon': 'santon'}

PLACES_2 = ['rivoli', 'san-marco', 'osteria', 'pyramids', 'embabeh', 'cairo', 'marengo', 'marengo-plain', 'castel-ceriolo']


PLACES_3 = ['friedland', 'sortlack-wood', 'posthenen', 'great-redoubt', 'fleches', 'borodino', 'hougoumont', 'la-haye-sainte', 'plancenoit']


def generated():
    for n in range(1, 7):
        save(raw('raw', f'portraits-{n}.png'), 'portraits', f'portraits-{n}.png')
    for to, name in PLACES.items():
        save(raw('raw', f'place-{name}.png').convert('RGB'), 'places', f'{to}.png')
    # nine more on one sheet, which are not quite of one size
    sheet, across, down = raw('raw', 'places-2.png').convert('RGB'), (0, 188, 388), (0, 141, 291)
    for i, name in enumerate(PLACES_2):
        x, y = across[i % 3] + (8 if i % 3 == 1 else 2), down[i // 3] + (6 if i // 3 == 1 else 1)
        save(sheet.crop((x, y, x + 184, y + 138)), 'places', f'{name}.png')
    sheet, across, down = raw('raw', 'places-3.png').convert('RGB'), (0, 188, 388), (0, 141, 291)
    for i, name in enumerate(PLACES_3):
        x, y = across[i % 3] + (8 if i % 3 == 1 else 2), down[i // 3] + (6 if i // 3 == 1 else 2)
        save(sheet.crop((x, y, x + 184, y + 138)), 'places', f'{name}.png')
    for side in ('france', 'allies'):
        save(raw('raw', f'{side}-victory.png'), 'scenes', f'{side}-victory.png')
        # and in gray, as the bulletin prints it
        gray = raw('raw', f'{side}-victory.png').convert('L')
        save(gray.resize((688, 384), Image.NEAREST), 'papers', f'austerlitz-{side}.jpg')
    for name in ('poses', 'portrait', 'laser'):
        save(raw('crab', f'{name}.png'), 'crab', f'{name}.png')
    sheet = Image.new('RGBA', (len(FILES) * 132, 100), (0, 0, 0, 0))
    for i, name in enumerate(FILES.values()):
        sheet.paste(raw('raw', f'standard-{name}.png'), (i * 132 + 2, 2))
    save(sheet, 'flags', 'standards.png')


if __name__ == '__main__':
    generated()
    army_set()
    print('silhouette widths:', silhouettes())
    notices()
    flags()
    medals()
    atlas(EMPIRE, (344, 192), 'map-empire.png', True)
    atlas(COUNTRY, (80, 44), 'country.png', False)
