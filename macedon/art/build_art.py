"""Makes this war's pictures in macedon/src/assets from the sheets in macedon/art/pixellab and from what is drawn here.

Run from the repo root: python macedon/art/build_art.py
Needs Pillow. What it writes, and from what, is in macedon/src/assets/CREDITS.md.
"""
import colorsys
import math, os, random
from PIL import Image, ImageDraw, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'src', 'assets')
RAW = os.path.join(HERE, 'pixellab')


def save(im, *path):
    p = os.path.join(OUT, *path)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    im.save(p, optimize=True)


def raw(*path):
    return Image.open(os.path.join(RAW, *path)).convert('RGBA')


# ---- the units: the Army style Big heads --------------------------------------------------------------------------------------
# The sheets are 4 by 4 cells of 64, all facing right. KINDS is the order of the columns, as in macedon/src/ui/armySets.ts.
KINDS = 'pike guard hoplite levy lancer lighthorse horsearcher javelin archer chariot elephant galley ramship transport garrison engine hero legion triarii warband slinger bowchariot trooper cohort colors'.split()
CELLS = {
    'macedon': dict(pike=(0, 0), guard=(0, 1), hoplite=(0, 2), levy=(0, 1), lancer=(0, 3), lighthorse=(1, 0), horsearcher=(1, 1), javelin=(1, 2), archer=(1, 3),
                    chariot=(2, 0), elephant=(2, 1), colors=(2, 3), galley='galley', ramship='ramship', transport='transport', garrison=(0, 2), engine='engine', hero=(2, 2)),
    'persia': dict(pike=(0, 0), guard=(0, 1), hoplite=(0, 2), levy=(0, 0), lancer=(0, 3), lighthorse=(1, 0), horsearcher=(1, 1), javelin=(1, 2), archer=(1, 3),
                   chariot=(2, 0), elephant=(2, 1), colors=(2, 3), galley='galley-tyre', ramship='ramship', transport='transport', garrison=(1, 3), engine='engine', hero=(2, 2)),
    # the war with Hannibal: the peoples of its battles (SET_PEOPLES in macedon/src/ui/armySets.ts)
    'rome': dict(pike=(0, 1), guard=(3, 1), hoplite=(3, 3), levy=(3, 3), lancer=(0, 3), lighthorse=(1, 0), horsearcher=(1, 0), javelin=(0, 2), archer=(1, 2),
                 chariot=(0, 3), elephant=(2, 1, 'carthage'), colors=(2, 1), galley='galley', ramship='ramship', transport='transport', garrison=(1, 2), engine='engine', hero=(1, 3),
                 legion=(0, 0), triarii=(0, 1), warband=(3, 3), slinger=(1, 1)),
    'carthage': dict(pike=(1, 0), guard=(1, 2), hoplite=(1, 0), levy=(1, 1), lancer=(1, 3), lighthorse=(2, 0), horsearcher=(2, 0), javelin=(0, 3), archer=(0, 2),
                     chariot=(1, 3), elephant=(2, 1), colors=(2, 3), galley='galley-tyre', ramship='ramship', transport='transport', garrison=(1, 1), engine='engine', hero=(2, 2),
                     legion=(0, 1), triarii=(1, 2), warband=(0, 0), slinger=(0, 2)),
    # Caesar in Gaul. He goes on foot at Bibracte: his own picture is the guard's
    'caesar': dict(pike=(0, 1), guard='caesar-on-foot', hoplite=(0, 1), levy=(3, 2), lancer=(0, 3), lighthorse=(1, 0), horsearcher=(1, 0), javelin=(1, 3), archer=(1, 1),
                   chariot=(0, 3), elephant=(2, 1, 'carthage'), colors=(0, 2), galley='galley', ramship='ramship', transport='transport', garrison=(1, 1), engine=(3, 3), hero=(2, 0),
                   legion=(0, 0), triarii=(0, 1), warband=(3, 2, 'gaul'), slinger=(1, 2), trooper=(0, 1), cohort=(0, 0)),
    'gaul': dict(pike=(0, 1), guard=(0, 2), hoplite=(0, 1), levy=(0, 1), lancer=(0, 3), lighthorse=(1, 0), horsearcher=(1, 0), javelin=(1, 3), archer=(1, 1),
                 chariot=(0, 3), elephant=(2, 1, 'carthage'), colors=(2, 2), galley='galley-tyre', ramship='ramship', transport='transport', garrison=(1, 1), engine='engine', hero=(2, 0),
                 legion=(0, 0), triarii=(0, 1), warband=(0, 0), slinger=(1, 2), trooper=(3, 2), cohort=(0, 0)),
    # the Germans of Ariovistus, off the sheets of the Gauls and of Caesar's hired Germans: a knot in their hair, spears, and long shields
    'german': dict(pike=(3, 2, 'gaul'), guard=(3, 2, 'gaul'), hoplite=(3, 2, 'gaul'), levy=(0, 1, 'gaul'), lancer=(0, 3, 'gaul'), lighthorse=(0, 3, 'gaul'), horsearcher=(1, 0, 'gaul'), javelin=(1, 3, 'gaul'),
                   archer=(1, 1, 'gaul'), chariot=(0, 3, 'gaul'), elephant=(2, 1, 'carthage'), colors=(0, 1, 'gaul'), galley='galley-tyre', ramship='ramship', transport='transport', garrison=(1, 1, 'gaul'), engine='engine',
                   hero=(1, 0, 'caesar'), legion=(3, 2, 'gaul'), triarii=(3, 2, 'gaul'), warband=(3, 2, 'gaul'), slinger=(1, 2, 'gaul'), trooper=(0, 1, 'gaul'), cohort=(3, 2, 'gaul')),
}
# Pompey's army is Roman as well: Caesar's men, with blue where theirs is red
CELLS['pompey'] = {**CELLS['caesar'], 'guard': (0, 1)}
# the kinds that only that war has, in the rows of the two peoples of Alexander's: no battle shows them so
for side, other in (('macedon', 'rome'), ('persia', 'carthage')):
    CELLS[side].update({kind: (*CELLS[other][kind], other) for kind in ('legion', 'triarii', 'warband', 'slinger')})
for side, other in (('macedon', 'caesar'), ('rome', 'caesar'), ('persia', 'gaul'), ('carthage', 'gaul')):
    CELLS[side]['cohort'] = (*CELLS[other]['cohort'], other)
# the chariots of Porus: the driver's turban and the cloth are in the colors of the side
for side in CELLS:
    CELLS[side]['bowchariot'] = 'chariot-indian-red' if side in ('macedon', 'rome', 'caesar') else 'chariot-indian'
# heavy cavalry on foot: the rider himself without his horse, whom the game marks with a horseshoe. The Macedonian and Caesar's rider were drawn anew with a helmet:
# the open one with a wide brim of Alexander's Companions, and the plain bronze one of the late Republic.
for side in CELLS:
    CELLS[side]['trooper'] = 'foot-' + {'pompey': 'caesar', 'german': 'gaul'}.get(side, side)
    if side in ('macedon', 'caesar', 'pompey'):
        CELLS[side]['lancer'] = 'rider-' + ('macedon' if side == 'macedon' else 'caesar')
FACES_LEFT = ('persia', 'carthage', 'gaul', 'german', 'pompey')
# What else is on the sheets: the king, mounted or in his chariot, a wagon or a camel, a tent, a trumpeter, a man at rest.
EXTRA = dict(king=(2, 2), baggage=(3, 0), tent=(3, 1), herald=(3, 2), rest=(3, 3))
# The sheets of the other war have their extras elsewhere: the general, a mule, and more kinds of men.
EXTRAS = {'macedon': EXTRA, 'persia': EXTRA,
          'rome': dict(king=(1, 3), baggage=(3, 0), tent=(2, 3), herald=(2, 2), rest=(3, 2), centurion=(3, 1), princeps=(2, 0)),
          'carthage': dict(king=(2, 2), baggage=(3, 2), tent=(3, 1), herald=(3, 0), rest=(3, 3), ligurian=(0, 1)),
          'caesar': dict(king=(2, 0), baggage=(3, 0), tent=(2, 3), herald=(2, 2), rest=(3, 1), centurion=(2, 1)),
          'gaul': dict(king=(2, 0), baggage=(2, 3), tent=(3, 0), herald=(2, 1), rest=(3, 1), druid=(3, 3))}


def in_blue(im):
    """The picture with the red of Caesar's army turned into the blue of Pompey's. Skin and leather are left as they are."""
    im, seen = im.convert('RGBA'), {}
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            p = px[x, y]
            if p not in seen:
                hue, much, bright = colorsys.rgb_to_hsv(*(c / 255 for c in p[:3]))
                red = p[3] and much > 0.45 and (hue > 0.92 or hue < 0.02)
                seen[p] = (*(round(c * 255) for c in colorsys.hsv_to_rgb(0.605, much * 0.9, min(1, bright * 1.02))), p[3]) if red else p
            px[x, y] = seen[p]
    return im


SHEETS = {side: in_blue(raw('sets', 'giants-caesar.png')) if side == 'pompey' else raw('sets', f'giants-{side}.png') for side in CELLS if side != 'german'}
# How they move: 8 frames of each whole sheet, side by side, as PixelLab animated them from it (the first is the sheet itself), and of the ships and engines,
# laid out in the order of ENGINES, 4 to a row.
FRAMES = 8
ENGINES = ['galley', 'galley-tyre', 'ramship', 'transport', 'engine', 'chariot-indian', 'chariot-indian-red', 'caesar-on-foot',
           *(f'foot-{side}' for side in ('macedon', 'persia', 'rome', 'carthage', 'caesar', 'gaul')), 'rider-macedon', 'rider-caesar']
MOVING = {name: raw('sets' if name in CELLS else 'siege', f'{"giants-" if name in CELLS else ""}{name}-moving.png') for name in (*SHEETS, 'engines') if name != 'pompey'}
MOVING['pompey'] = in_blue(MOVING['caesar'])
GROUND = 62  # the row under a figure's feet, as SET_GROUND in src/ui/figures.ts


def cell(side, at):
    # a name is a picture of its own in pixellab/siege: the ships and the engines, drawn after the sheets were
    if isinstance(at, str):
        im = raw('siege', at + '.png')
        return in_blue(im) if side == 'pompey' and at.endswith('-caesar') else im
    r, c, *whose = at
    return SHEETS[whose[0] if whose else side].crop((c * 64, r * 64, c * 64 + 64, r * 64 + 64))


def moving(side, at, frame):
    """The same figure in one frame of its motion."""
    if isinstance(at, str):
        whose, (r, c) = 'engines', divmod(ENGINES.index(at), 4)
    else:
        r, c, *other = at
        whose = other[0] if other else side
    im = MOVING[whose].crop((frame * 256 + c * 64, r * 64, frame * 256 + c * 64 + 64, r * 64 + 64))
    return in_blue(im) if side == 'pompey' and isinstance(at, str) and at.endswith('-caesar') else im


def own_parts(im, still):
    """The frame without what a neighbor on the sheet has put into its cell: a loose piece stays only where the still figure has something too."""
    alpha, there, seen = im.getchannel('A').load(), still.getchannel('A').load(), set()
    out = im.copy()
    for start in ((x, y) for y in range(64) for x in range(64)):
        if start in seen or alpha[start] < 128:
            continue
        piece, todo = [], [start]
        seen.add(start)
        while todo:
            x, y = todo.pop()
            piece.append((x, y))
            for at in ((x + i, y + j) for i in (-1, 0, 1) for j in (-1, 0, 1)):
                if at not in seen and 0 <= at[0] < 64 and 0 <= at[1] < 64 and alpha[at] >= 128:
                    seen.add(at)
                    todo.append(at)
        if sum(there[at] >= 128 for at in piece) < len(piece) / 4:
            for at in piece:
                out.putpixel(at, (0, 0, 0, 0))
    return out


def standing(im, like=None):
    """The figure with its feet on the row the game expects them on, or moved as far as the figure `like` has to be."""
    box = (like or im).getbbox()
    up = max(min(box[3] - GROUND, box[1]), 0)
    out = Image.new('RGBA', (64, 64), (0, 0, 0, 0))
    out.paste(im, (0, -up))
    return out


def army_set():
    sheet = Image.new('RGBA', (64 * len(KINDS), 64 * len(CELLS) * FRAMES), (0, 0, 0, 0))
    for row, side in enumerate(CELLS):
        for col, kind in enumerate(KINDS):
            still = cell(side, CELLS[side][kind])
            for n in range(FRAMES):
                im = standing(still if n == 0 else own_parts(moving(side, CELLS[side][kind], n), still), still)
                # the Persians and the Carthaginians face left, as their side does (macedon/src/sides.ts)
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
        side = 'persia' if kind in ('levy', 'chariot', 'horsearcher', 'warband', 'slinger', 'bowchariot') else 'macedon'
        a = cell(side, CELLS[side][kind]).getchannel('A').point(lambda v: 255 if v > 127 else 0)
        a = a.crop(a.getbbox())
        k = min(31 / a.height, 60 / a.width)
        a = a.resize((max(1, round(a.width * k)), max(1, round(a.height * k))), Image.NEAREST)
        white = Image.new('RGBA', a.size, (255, 255, 255, 255))
        sheet.paste(white, (i * 64, 32 - a.height), a)
        widths[kind] = a.width
    save(sheet, 'units', 'silhouettes.png')
    return widths


# ---- the narrator's pictures -----------------------------------------------------------------------------------------------
# Small notices on papyrus, 66x48, four to a row, in the order of PAPER in macedon/src/ui/frontPictures.ts.
NOTICES = [('macedon', 'herald'), ('macedon', 'tent'), ('macedon', 'colors'), ('macedon', 'king'), ('macedon', 'pike'), ('macedon', 'lancer'), ('macedon', 'javelin'), ('macedon', 'rest'),
           ('persia', 'herald'), ('persia', 'tent'), ('persia', 'colors'), ('persia', 'king'), ('persia', 'chariot'), ('persia', 'elephant'), ('persia', 'lancer'), ('persia', 'baggage'),
           ('rome', 'herald'), ('rome', 'king'), ('rome', 'princeps'), ('rome', 'colors'), ('rome', 'lighthorse'), ('rome', 'rest'),
           ('carthage', 'herald'), ('carthage', 'king'), ('carthage', 'warband'), ('carthage', 'elephant'), ('carthage', 'guard'), ('carthage', 'colors'),
           ('caesar', 'herald'), ('caesar', 'king'), ('caesar', 'cohort'), ('caesar', 'colors'), ('caesar', 'baggage'), ('caesar', 'rest'),
           ('gaul', 'herald'), ('gaul', 'king'), ('gaul', 'warband'), ('gaul', 'colors'), ('gaul', 'baggage'), ('gaul', 'lancer')]
PAPYRUS, PAPYRUS_DARK, INK = (226, 205, 152, 255), (196, 170, 112, 255), (58, 40, 26, 255)


def notices():
    rnd = random.Random(331)
    sheet = Image.new('RGBA', (264, 48 * ((len(NOTICES) + 3) // 4)), (0, 0, 0, 0))
    for i, (side, what) in enumerate(NOTICES):
        tile = Image.new('RGBA', (66, 48), (0, 0, 0, 0))
        d = ImageDraw.Draw(tile)
        d.rectangle((1, 1, 64, 46), fill=PAPYRUS, outline=INK)
        # the fibers of the sheet, and a worn edge
        for y in range(4, 45, 3):
            d.line((3, y, 62, y), fill=PAPYRUS_DARK if rnd.random() < 0.5 else PAPYRUS)
        for _ in range(5):
            d.point((rnd.choice((1, 64)), rnd.randint(3, 44)), fill=(0, 0, 0, 0))
        at = (EXTRAS[side] | CELLS[side])[what]
        fig = cell(side, at)
        fig = fig.crop(fig.getbbox())
        # the big head and what is under it, as much as the sheet has room for
        fig = fig.crop((0, 0, fig.width, min(fig.height, 43)))
        if fig.width > 60:
            fig = fig.crop(((fig.width - 60) // 2, 0, (fig.width - 60) // 2 + 60, fig.height))
        tile.alpha_composite(fig, ((66 - fig.width) // 2, 46 - fig.height))
        d.line((1, 46, 64, 46), fill=INK)
        sheet.paste(tile, ((i % 4) * 66, (i // 4) * 48))
    save(sheet, 'portraits', 'notices.png')


# ---- the flags over an objective ----------------------------------------------------------------------------------------------
# As src/ui/flags.ts reads them: four frames of 24x20 for each side, one side to a row, and the pole from x = 98, 13 wide and 44 high.
GOLD, GOLD_DARK = (240, 196, 60, 255), (168, 120, 28, 255)
CLOTH = {'macedon': ((176, 36, 44, 255), (128, 22, 34, 255)), 'persia': ((38, 70, 150, 255), (24, 44, 104, 255)),
         'rome': ((168, 28, 32, 255), (116, 18, 24, 255)), 'carthage': ((44, 60, 132, 255), (28, 38, 92, 255)),
         'caesar': ((190, 36, 36, 255), (134, 22, 26, 255)), 'gaul': ((36, 84, 140, 255), (22, 54, 98, 255)), 'german': ((36, 84, 140, 255), (22, 54, 98, 255)), 'pompey': ((34, 66, 150, 255), (20, 42, 104, 255))}
OUTLINE = (16, 28, 68, 255)


def emblem(d, side, cx, cy):
    if side == 'macedon':
        for k in range(8):
            a = k * math.pi / 4
            d.line((cx, cy, cx + round(4 * math.cos(a)), cy + round(4 * math.sin(a))), fill=GOLD)
        d.rectangle((cx - 1, cy - 1, cx + 1, cy + 1), fill=GOLD)
    elif side == 'rome':
        # a wreath, open at the top
        d.arc((cx - 5, cy - 5, cx + 5, cy + 5), -60, 240, fill=GOLD, width=2)
        d.rectangle((cx - 1, cy - 1, cx + 1, cy + 1), fill=GOLD)
    elif side == 'carthage':
        # the sign of Tanit: a triangle, a bar across its top, and a disc over it
        d.polygon([(cx - 4, cy + 5), (cx + 4, cy + 5), (cx, cy)], fill=GOLD)
        d.line((cx - 4, cy - 1, cx + 4, cy - 1), fill=GOLD)
        d.rectangle((cx - 1, cy - 5, cx + 1, cy - 3), fill=GOLD)
    elif side in ('gaul', 'german'):
        # a boar with its bristles up
        d.ellipse((cx - 5, cy - 2, cx + 4, cy + 2), fill=GOLD)
        d.rectangle((cx - 7, cy - 1, cx - 5, cy + 1), fill=GOLD)
        for x in (-4, -2, 0, 2):
            d.point((cx + x, cy - 3), fill=GOLD)
        for x in (-4, -2, 1, 3):
            d.point((cx + x, cy + 3), fill=GOLD)
    else:
        # an eagle with its wings spread
        d.line((cx - 5, cy - 2, cx - 1, cy + 1), fill=GOLD)
        d.line((cx + 5, cy - 2, cx + 1, cy + 1), fill=GOLD)
        d.rectangle((cx - 1, cy - 2, cx + 1, cy + 3), fill=GOLD)
        d.point((cx, cy + 4), fill=GOLD)


def flags():
    sheet = Image.new('RGBA', (111, 20 * len(CLOTH) + 4), (0, 0, 0, 0))
    for row, side in enumerate(CLOTH):
        main, dark = CLOTH[side]
        flat = Image.new('RGBA', (22, 13), main)
        d = ImageDraw.Draw(flat)
        d.rectangle((0, 0, 21, 12), outline=OUTLINE)
        emblem(d, side, 11, 6)
        for f in range(4):
            frame = Image.new('RGBA', (24, 20), (0, 0, 0, 0))
            for x in range(22):
                wave = math.sin((x / 22) * math.pi * 2 - f * math.pi / 2)
                dy = 3 + round(wave * 1.6 * (x / 22 + 0.3))
                col = flat.crop((x, 0, x + 1, 13))
                if wave < -0.4:
                    col = Image.eval(col, lambda v: v).copy()
                    px = col.load()
                    for y in range(1, 12):
                        if px[0, y] == main:
                            px[0, y] = dark
                frame.paste(col, (x + 1, dy))
            sheet.paste(frame, (f * 24, row * 20))
    d = ImageDraw.Draw(sheet)
    # the pole: a knob of gold, wood, and the grass it stands in
    d.rectangle((103, 4, 105, 41), fill=(122, 82, 44, 255), outline=(58, 40, 26, 255))
    d.ellipse((102, 0, 106, 4), fill=GOLD, outline=GOLD_DARK)
    d.polygon([(99, 43), (101, 39), (104, 42), (107, 38), (110, 43)], fill=(78, 126, 52, 255))
    save(sheet, 'flags', 'flags.png')


# ---- the medals -----------------------------------------------------------------------------------------------------------
# As src/ui/medal.ts reads them: cells of 44x64, bronze, silver and gold from the top, a battle to a column and a gray one after them.
METALS = [((190, 120, 62), (126, 72, 34), (232, 168, 108)), ((186, 192, 204), (112, 120, 136), (238, 242, 248)), ((238, 190, 56), (160, 112, 24), (255, 232, 140))]
GRAY = ((150, 150, 150), (96, 96, 96), (196, 196, 196))
RIBBONS = {'scouts': ((120, 52, 140), (232, 226, 210)), 'granicus': ((44, 110, 150), (232, 226, 210)), 'issus': ((70, 60, 130), (240, 196, 60)), 'gates': ((96, 96, 104), (232, 226, 210)), 'hydaspes': ((40, 120, 84), (240, 196, 60)), 'chaeronea': ((52, 96, 168), (232, 226, 210)), 'tyre': ((120, 40, 110), (232, 226, 210)), 'gaugamela': ((176, 36, 44), (240, 196, 60)), 'gray': ((140, 140, 140), (176, 176, 176)),
           'trebia': ((90, 130, 170), (244, 246, 250)), 'trasimene': ((70, 120, 130), (208, 220, 222)), 'syracuse': ((40, 90, 150), (240, 226, 180)), 'metaurus': ((160, 110, 50), (246, 230, 196)), 'cannae': ((150, 60, 60), (232, 226, 210)), 'ilipa': ((60, 96, 72), (240, 196, 60)), 'zama': ((150, 70, 40), (240, 196, 60)), 'rome': ((168, 28, 32), (232, 226, 210)), 'carthage': ((92, 44, 120), (240, 196, 60)), 'bibracte': ((70, 110, 60), (236, 214, 140)), 'sabis': ((54, 92, 120), (222, 214, 190)), 'gergovia': ((74, 84, 96), (226, 206, 150)), 'alesia': ((120, 60, 44), (206, 186, 120)), 'wintercamp': ((96, 104, 112), (236, 140, 60)), 'vosges': ((40, 54, 84), (236, 228, 190)), 'dyrrhachium': ((150, 116, 70), (90, 140, 170)), 'pharsalus': ((206, 164, 70), (150, 40, 40)), 'thapsus': ((120, 124, 132), (214, 190, 130)), 'munda': ((70, 120, 60), (236, 230, 214)), 'die': ((190, 36, 36), (226, 206, 150)), 'bestmen': ((34, 66, 150), (238, 238, 232)), 'caesar': ((190, 36, 36), (238, 238, 232)), 'gaul': ((36, 84, 140), (222, 180, 90)),
           'macedon': ((176, 36, 44), (240, 196, 60)), 'persia': ((38, 70, 150), (240, 196, 60))}


def medal(what, metal, size=(44, 64), big=1):
    main, dark, light = metal
    w, h = size
    im = Image.new('RGBA', size, (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    a, b = RIBBONS[what]
    cx = w // 2
    rw = 9 * big
    d.polygon([(cx - rw, 2), (cx + rw, 2), (cx + rw - 3 * big, 26 * big), (cx - rw + 3 * big, 26 * big)], fill=a + (255,), outline=OUTLINE)
    d.polygon([(cx - 3 * big, 3), (cx + 3 * big, 3), (cx + 2 * big, 25 * big), (cx - 2 * big, 25 * big)], fill=b + (255,))
    d.rectangle((cx - rw - 1, 1, cx + rw + 1, 4), fill=dark + (255,), outline=OUTLINE)
    r = 15 * big
    cy = h - r - 3
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=main + (255,), outline=OUTLINE)
    d.arc((cx - r + 2, cy - r + 2, cx + r - 2, cy + r - 2), 200, 320, fill=light + (255,))
    d.arc((cx - r + 2, cy - r + 2, cx + r - 2, cy + r - 2), 20, 140, fill=dark + (255,))
    if what in ('gaugamela', 'macedon'):
        # the sun of the Macedonian kings
        for k in range(16):
            ang = k * math.pi / 8
            long = (r - 4) if k % 2 == 0 else (r - 7)
            d.line((cx, cy, cx + round(long * math.cos(ang)), cy + round(long * math.sin(ang))), fill=dark + (255,))
        d.ellipse((cx - 3 * big, cy - 3 * big, cx + 3 * big, cy + 3 * big), fill=light + (255,), outline=dark + (255,))
    elif what == 'persia':
        # the eagle of the Great King's standard
        d.polygon([(cx - r + 4, cy - 4), (cx - 2, cy + 1), (cx - 2, cy - 5)], fill=dark + (255,))
        d.polygon([(cx + r - 4, cy - 4), (cx + 2, cy + 1), (cx + 2, cy - 5)], fill=dark + (255,))
        d.rectangle((cx - 2, cy - 6, cx + 2, cy + 6), fill=dark + (255,))
        d.polygon([(cx - 4, cy + 6), (cx + 4, cy + 6), (cx, cy + 10)], fill=dark + (255,))
    elif what == 'granicus':
        # a river
        for dy in (-5, 0, 5):
            d.line([(cx - r + 5 + k * 2, cy + dy + round(2 * math.sin(k * 0.9))) for k in range(r - 4)], fill=dark + (255,), width=2)
    elif what == 'issus':
        # the wheel of the chariot that the Great King left behind
        d.ellipse((cx - 9, cy - 9, cx + 9, cy + 9), outline=dark + (255,), width=2)
        for k in range(4):
            a = k * math.pi / 4
            d.line([(cx - round(8 * math.cos(a)), cy - round(8 * math.sin(a))), (cx + round(8 * math.cos(a)), cy + round(8 * math.sin(a)))], fill=dark + (255,))
        d.ellipse((cx - 2, cy - 2, cx + 2, cy + 2), fill=dark + (255,))
    elif what == 'gates':
        # two cliffs, and the wall between them
        d.polygon([(cx - 10, cy + 8), (cx - 10, cy - 8), (cx - 4, cy - 3), (cx - 3, cy + 8)], fill=dark + (255,))
        d.polygon([(cx + 10, cy + 8), (cx + 10, cy - 8), (cx + 4, cy - 3), (cx + 3, cy + 8)], fill=dark + (255,))
        d.rectangle((cx - 3, cy + 3, cx + 3, cy + 5), fill=dark + (255,))
    elif what == 'hydaspes':
        # an elephant, from the side
        d.ellipse((cx - 8, cy - 6, cx + 6, cy + 4), fill=dark + (255,))
        d.ellipse((cx + 2, cy - 8, cx + 10, cy), fill=dark + (255,))
        d.line([(cx + 9, cy - 3), (cx + 11, cy + 4), (cx + 9, cy + 7)], fill=dark + (255,), width=2)
        d.rectangle((cx - 7, cy + 2, cx - 4, cy + 8), fill=dark + (255,))
        d.rectangle((cx + 1, cy + 2, cx + 4, cy + 8), fill=dark + (255,))
        d.line([(cx + 8, cy - 1), (cx + 12, cy)], fill=light + (255,))
    elif what == 'chaeronea':
        # the lion over the grave, seated
        d.rectangle((cx - 9, cy + 7, cx + 9, cy + 9), fill=dark + (255,))
        d.polygon([(cx - 8, cy + 7), (cx - 8, cy + 1), (cx - 4, cy - 2), (cx + 1, cy - 4), (cx + 4, cy + 7)], fill=dark + (255,))
        d.rectangle((cx + 2, cy - 2, cx + 5, cy + 7), fill=dark + (255,))
        d.ellipse((cx - 1, cy - 10, cx + 8, cy - 1), fill=dark + (255,))
        d.polygon([(cx + 6, cy - 6), (cx + 10, cy - 5), (cx + 7, cy - 2)], fill=dark + (255,))
        d.point((cx + 5, cy - 6), fill=light + (255,))
    elif what == 'tyre':
        # a wall with battlements, a breach in it, and the sea under it
        d.rectangle((cx - 10, cy - 2, cx - 2, cy + 5), fill=dark + (255,))
        d.rectangle((cx + 3, cy - 2, cx + 10, cy + 5), fill=dark + (255,))
        for k in (-10, -6, 3, 7):
            d.rectangle((cx + k, cy - 6, cx + k + 2, cy - 2), fill=dark + (255,))
        d.polygon([(cx - 2, cy + 5), (cx - 2, cy + 1), (cx + 1, cy + 3), (cx + 3, cy + 2), (cx + 3, cy + 5)], fill=dark + (255,))
        d.line([(cx - 10 + k * 2, cy + 8 + round(math.sin(k * 1.2))) for k in range(11)], fill=dark + (255,))
    elif what == 'bibracte':
        # the wheel of a wagon, and a javelin thrown from behind it
        d.ellipse((cx - 9, cy - 9, cx + 9, cy + 9), outline=dark + (255,), width=3)
        for ax, ay in ((0, 8), (7, 4), (7, -4)):
            d.line((cx - ax, cy - ay, cx + ax, cy + ay), fill=dark + (255,), width=1)
        d.ellipse((cx - 2, cy - 2, cx + 2, cy + 2), fill=dark + (255,))
        d.line((cx - 11, cy + 6, cx + 11, cy - 6), fill=light + (255,), width=1)
    elif what == 'sabis':
        # a man's long shield over the river
        d.ellipse((cx - 6, cy - 11, cx + 6, cy + 7), fill=dark + (255,))
        d.ellipse((cx - 2, cy - 4, cx + 2, cy), fill=light + (255,))
        d.line((cx, cy - 9, cx, cy + 5), fill=light + (255,), width=1)
        for k in (7, 10):
            d.line([(cx - 11 + i * 2, cy + k + round(math.sin(i * 1.3))) for i in range(12)], fill=dark + (255,))
    elif what == 'gergovia':
        # the flat mountain, with the wall of the town along the top
        d.polygon([(cx - 12, cy + 9), (cx - 6, cy - 2), (cx + 6, cy - 2), (cx + 12, cy + 9)], fill=dark + (255,))
        d.rectangle((cx - 6, cy - 6, cx + 6, cy - 3), fill=dark + (255,))
        for k in range(-6, 7, 4):
            d.rectangle((cx + k, cy - 8, cx + k + 1, cy - 6), fill=dark + (255,))
        d.line((cx - 9, cy + 4, cx + 9, cy + 4), fill=light + (255,), width=1)
        d.rectangle((cx - 1, cy - 5, cx, cy - 3), fill=light + (255,))
    elif what == 'dyrrhachium':
        # the ring, open where the sea is
        d.arc((cx - 11, cy - 11, cx + 11, cy + 11), -140, 130, fill=dark + (255,), width=3)
        for k in (-4, 0, 4):
            d.line([(cx - 13 + i, cy + k + round(math.sin(i * 1.1))) for i in range(9)], fill=light + (255,))
    elif what == 'pharsalus':
        # three lines, and a fourth across the end of them
        for k in (-7, -2, 3):
            d.rectangle((cx + k - 1, cy - 9, cx + k, cy + 3), fill=dark + (255,))
        d.polygon([(cx - 9, cy + 8), (cx + 7, cy + 5), (cx + 7, cy + 7), (cx - 9, cy + 10)], fill=light + (255,), outline=dark + (255,))
    elif what == 'thapsus':
        # an elephant's head, from the front
        d.ellipse((cx - 12, cy - 9, cx - 3, cy + 4), fill=light + (255,), outline=dark + (255,))
        d.ellipse((cx + 3, cy - 9, cx + 12, cy + 4), fill=light + (255,), outline=dark + (255,))
        d.ellipse((cx - 6, cy - 10, cx + 6, cy + 4), fill=dark + (255,))
        d.rectangle((cx - 2, cy + 2, cx + 1, cy + 11), fill=dark + (255,))
        d.rectangle((cx - 4, cy - 4, cx - 3, cy - 3), fill=light + (255,))
        d.rectangle((cx + 3, cy - 4, cx + 4, cy - 3), fill=light + (255,))
    elif what == 'munda':
        # a hill with a town on it
        d.polygon([(cx - 12, cy + 9), (cx - 4, cy - 2), (cx + 5, cy - 2), (cx + 12, cy + 9)], fill=dark + (255,))
        d.rectangle((cx - 5, cy - 7, cx + 5, cy - 2), fill=light + (255,), outline=dark + (255,))
        for k in (-5, 0, 5):
            d.rectangle((cx + k - 1, cy - 10, cx + k + 1, cy - 7), fill=light + (255,), outline=dark + (255,))
    elif what == 'die':
        # a die, with the six up
        d.rectangle((cx - 8, cy - 8, cx + 8, cy + 8), fill=light + (255,), outline=dark + (255,), width=2)
        for dx in (-4, 4):
            for dy in (-5, 0, 5):
                d.rectangle((cx + dx - 1, cy + dy - 1, cx + dx, cy + dy), fill=dark + (255,))
    elif what == 'bestmen':
        # a column of the Forum
        d.rectangle((cx - 7, cy - 10, cx + 7, cy - 8), fill=dark + (255,))
        d.rectangle((cx - 5, cy - 7, cx + 5, cy + 7), fill=light + (255,))
        for k in (-4, -1, 2, 5):
            d.rectangle((cx + k, cy - 7, cx + k, cy + 7), fill=dark + (255,))
        d.rectangle((cx - 8, cy + 8, cx + 8, cy + 10), fill=dark + (255,))
    elif what == 'vosges':
        # the thin new moon over the dark hills
        d.ellipse((cx - 8, cy - 11, cx + 6, cy + 3), fill=light + (255,))
        d.ellipse((cx - 11, cy - 12, cx + 2, cy + 1), fill=main + (255,))
        d.polygon([(cx - 12, cy + 9), (cx - 7, cy + 2), (cx - 3, cy + 6), (cx + 3, cy), (cx + 12, cy + 9)], fill=dark + (255,))
    elif what == 'wintercamp':
        # a hut with its straw roof on fire
        d.rectangle((cx - 8, cy + 2, cx + 8, cy + 10), fill=dark + (255,))
        d.polygon([(cx - 11, cy + 2), (cx, cy - 6), (cx + 11, cy + 2)], fill=dark + (255,))
        d.rectangle((cx - 2, cy + 5, cx + 2, cy + 10), fill=light + (255,))
        for k, h in ((-5, 7), (0, 11), (5, 8)):
            d.polygon([(cx + k - 3, cy - 3), (cx + k + 1, cy - 3 - h), (cx + k + 3, cy - 3)], fill=light + (255,), outline=dark + (255,))
    elif what == 'alesia':
        # the town inside two rings
        d.ellipse((cx - 12, cy - 12, cx + 12, cy + 12), outline=dark + (255,), width=2)
        d.ellipse((cx - 8, cy - 8, cx + 8, cy + 8), outline=dark + (255,), width=2)
        d.rectangle((cx - 3, cy - 2, cx + 3, cy + 3), fill=dark + (255,))
        for k in (-3, 0, 3):
            d.point((cx + k, cy - 3), fill=dark + (255,))
        d.rectangle((cx, cy + 1, cx, cy + 3), fill=light + (255,))
    elif what == 'caesar':
        # an eagle on its staff
        d.polygon([(cx - 11, cy - 7), (cx - 2, cy - 1), (cx - 3, cy + 3), (cx - 9, cy - 1)], fill=dark + (255,))
        d.polygon([(cx + 11, cy - 7), (cx + 2, cy - 1), (cx + 3, cy + 3), (cx + 9, cy - 1)], fill=dark + (255,))
        d.ellipse((cx - 3, cy - 6, cx + 3, cy + 4), fill=dark + (255,))
        d.rectangle((cx - 1, cy + 3, cx + 1, cy + 11), fill=dark + (255,))
    elif what == 'gaul':
        # a boar with its bristles up, as on the standards
        d.ellipse((cx - 8, cy - 5, cx + 7, cy + 4), fill=dark + (255,))
        d.polygon([(cx - 7, cy - 3), (cx - 12, cy + 1), (cx - 11, cy + 3), (cx - 6, cy + 3)], fill=dark + (255,))
        for x in range(-6, 7, 3):
            d.line((cx + x, cy - 4, cx + x + 1, cy - 8), fill=dark + (255,), width=1)
        for x in (-6, -3, 3, 6):
            d.line((cx + x, cy + 3, cx + x, cy + 8), fill=dark + (255,), width=2)
    elif what == 'rome':
        # a wreath, open at the top
        d.arc((cx - 9 * big, cy - 9 * big, cx + 9 * big, cy + 9 * big), -62, 242, fill=dark + (255,), width=3)
        for k in range(-4, 13):
            ang = math.radians(-50 + k * 20) + math.pi / 6
            if math.sin(ang) > -0.8:
                d.point((cx + round(6 * math.cos(ang)), cy + round(6 * math.sin(ang))), fill=dark + (255,))
    elif what == 'carthage':
        # the sign of Tanit: a triangle, a bar across its top, and a disc over it
        d.polygon([(cx - 8, cy + 9), (cx + 8, cy + 9), (cx, cy - 2)], fill=dark + (255,))
        d.line((cx - 8, cy - 3, cx + 8, cy - 3), fill=dark + (255,), width=2)
        d.ellipse((cx - 3, cy - 11, cx + 3, cy - 5), fill=dark + (255,))
    elif what == 'zama':
        # two horsemen's spears crossed over a round shield: the cavalry that came back
        d.line((cx - 10, cy + 9, cx + 10, cy - 9), fill=dark + (255,), width=2)
        d.line((cx + 10, cy + 9, cx - 10, cy - 9), fill=dark + (255,), width=2)
        d.ellipse((cx - 6, cy - 6, cx + 6, cy + 6), fill=main + (255,), outline=dark + (255,), width=2)
        d.ellipse((cx - 2, cy - 2, cx + 2, cy + 2), fill=dark + (255,))
    elif what == 'trebia':
        # a snowflake
        for ax, ay in ((0, 9), (8, 5), (8, -5)):
            d.line((cx - ax, cy - ay, cx + ax, cy + ay), fill=dark + (255,), width=2)
        for ax, ay in ((0, 6), (0, -6), (6, 3), (6, -3), (-6, 3), (-6, -3)):
            d.ellipse((cx + ax - 2, cy + ay - 2, cx + ax + 2, cy + ay + 2), fill=dark + (255,))
    elif what == 'trasimene':
        # the hills over the lake, with the mist between them
        d.polygon([(cx - 10, cy), (cx - 4, cy - 8), (cx, cy - 3), (cx + 4, cy - 9), (cx + 10, cy)], fill=dark + (255,))
        for y, a, b in ((3, -10, 6), (6, -6, 10), (9, -9, 4)):
            d.line((cx + a, cy + y, cx + b, cy + y), fill=dark + (255,), width=2)
    elif what == 'syracuse':
        # a sphere in its cylinder, as Archimedes wanted it on his grave
        d.rectangle((cx - 9, cy - 9, cx + 9, cy + 9), outline=dark + (255,), width=2)
        d.ellipse((cx - 8, cy - 8, cx + 8, cy + 8), outline=dark + (255,), width=2)
        d.arc((cx - 8, cy - 3, cx + 8, cy + 3), 0, 180, fill=dark + (255,), width=1)
    elif what == 'metaurus':
        # the way round behind the line to its other end
        d.rectangle((cx + 1, cy - 9, cx + 4, cy + 9), fill=dark + (255,))
        d.line([(cx - 3, cy + 7), (cx - 9, cy + 7), (cx - 9, cy - 6), (cx - 4, cy - 6)], fill=dark + (255,), width=2)
        d.polygon([(cx - 5, cy - 10), (cx - 5, cy - 2), (cx, cy - 6)], fill=dark + (255,))
    elif what == 'cannae':
        # the ring that closed, and those inside it
        d.arc((cx - 10, cy - 10, cx + 10, cy + 10), 205, 155, fill=dark + (255,), width=3)
        for k in (-4, 0, 4):
            d.line((cx + k, cy - 4, cx + k, cy + 4), fill=dark + (255,), width=2)
    elif what == 'ilipa':
        # the storm that saved the camp
        d.ellipse((cx - 10, cy - 6, cx - 1, cy + 2), fill=dark + (255,))
        d.ellipse((cx - 6, cy - 10, cx + 5, cy + 2), fill=dark + (255,))
        d.ellipse((cx + 1, cy - 7, cx + 10, cy + 2), fill=dark + (255,))
        for k in (-7, -2, 3, 8):
            d.line((cx + k, cy + 5, cx + k - 2, cy + 9), fill=dark + (255,), width=2)
    elif what == 'scouts':
        # a horse's head
        d.polygon([(cx - 6, cy + 8), (cx - 3, cy - 3), (cx + 1, cy - 9), (cx + 3, cy - 5), (cx + 8, cy + 1), (cx + 6, cy + 4), (cx + 1, cy + 1), (cx + 3, cy + 8)], fill=dark + (255,))
        d.point((cx + 2, cy - 3), fill=light + (255,))
    return im


def medals():
    battles = ['scouts', 'granicus', 'issus', 'gaugamela', 'gates', 'hydaspes', 'chaeronea', 'tyre', 'zama', 'ilipa', 'cannae', 'trebia', 'trasimene', 'metaurus', 'syracuse', 'bibracte', 'sabis', 'gergovia', 'alesia', 'wintercamp', 'vosges', 'dyrrhachium', 'pharsalus', 'thapsus', 'munda', 'gray']
    sheet = Image.new('RGBA', (44 * len(battles), 192), (0, 0, 0, 0))
    for row, metal in enumerate(METALS):
        for col, what in enumerate(battles):
            sheet.paste(medal(what, GRAY if what == 'gray' else metal), (col * 44, row * 64))
    save(sheet, 'medals', 'medals.png')
    # the campaigns' medals: each side's campaign, then the whole war for each side, then the campaigns of the war with Hannibal and of Caesar's in Gaul
    plans = ['macedon', 'persia', 'macedon', 'persia', 'rome', 'carthage', 'caesar', 'gaul', 'die', 'bestmen']
    sheet = Image.new('RGBA', (44 * len(plans), 192), (0, 0, 0, 0))
    for row, metal in enumerate(METALS):
        for col, what in enumerate(plans):
            sheet.paste(medal(what, metal), (col * 44, row * 64))
    save(sheet, 'medals', 'campaigns.png')
    # the honors: each side's medal, the wreath round a medal won on the hardest level, and the box they are kept in
    sheet = Image.new('RGBA', (256, 64), (0, 0, 0, 0))
    for col, side in enumerate(('macedon', 'persia')):
        sheet.paste(medal(side, METALS[2], (64, 64)), (col * 64, 0))
    d = ImageDraw.Draw(sheet)
    cx, cy = 128 + 32, 34
    for k in range(-9, 10):
        if abs(k) < 2:
            continue
        ang = math.pi / 2 + k * math.pi / 11
        x, y = cx + 24 * math.cos(ang), cy + 24 * math.sin(ang)
        tx, ty = -math.sin(ang) * (1 if k > 0 else -1), math.cos(ang) * (1 if k > 0 else -1)
        d.polygon([(x - tx * 5, y - ty * 5), (x + math.cos(ang) * 4, y + math.sin(ang) * 4), (x + tx * 5, y + ty * 5), (x - math.cos(ang) * 3, y - math.sin(ang) * 3)], fill=GOLD, outline=GOLD_DARK)
    d.rectangle((192 + 8, 26, 192 + 55, 56), fill=(86, 44, 30, 255), outline=OUTLINE)
    d.polygon([(192 + 8, 26), (192 + 14, 8), (192 + 49, 8), (192 + 55, 26)], fill=(110, 26, 40, 255), outline=OUTLINE)
    d.rectangle((192 + 12, 30, 192 + 51, 52), fill=(140, 30, 48, 255))
    d.rectangle((192 + 29, 24, 192 + 34, 29), fill=GOLD, outline=GOLD_DARK)
    save(sheet, 'medals', 'honors.png')


# ---- the menus ---------------------------------------------------------------------------------------------------------------
def stripes(colors_left, colors_right, name):
    """Slanting bands, the Macedonians' reds from the left and the Persians' blues from the right."""
    im = Image.new('RGBA', (320, 180))
    px = im.load()
    for y in range(180):
        for x in range(320):
            band = (x + y) // 26
            right = x + y > 330
            pal = colors_right if right else colors_left
            px[x, y] = pal[band % len(pal)] + (255,)
    save(im, 'menu', name)


# The game's name in letters of 5 by 7, for the title picture. The name is a working one: see macedon/TODO.md.
GLYPHS = {
    'G': ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.'], 'A': ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
    'U': ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], 'M': ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
    'E': ['#####', '#....', '#....', '####.', '#....', '#....', '#####'], 'L': ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
    '3': ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'], '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
    'B': ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'], 'C': ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'], ' ': ['.....'] * 7,
    'R': ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'], 'T': ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
    'H': ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], 'N': ['#...#', '##..#', '#.#.#', '#.#.#', '#..##', '#...#', '#...#'],
    'I': ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
}


def word(text, k, top, bottom, edge):
    w = len(text) * 6 * k + 4
    im = Image.new('RGBA', (w, 7 * k + 8), (0, 0, 0, 0))
    mask = Image.new('L', im.size, 0)
    d = ImageDraw.Draw(mask)
    for i, ch in enumerate(text):
        for y, line in enumerate(GLYPHS[ch]):
            for x, c in enumerate(line):
                if c == '#':
                    d.rectangle((2 + (i * 6 + x) * k, 3 + y * k, 2 + (i * 6 + x) * k + k - 1, 3 + y * k + k - 1), fill=255)
    # a dark edge all round, and under it a little more, like a shadow
    grown = Image.new('L', im.size, 0)
    for dx in range(-2, 3):
        for dy in range(-2, 5):
            grown.paste(255, (dx, dy), mask)
    im.paste(Image.new('RGBA', im.size, edge), (0, 0), grown)
    fill = Image.new('RGBA', im.size)
    fp = fill.load()
    for y in range(im.height):
        t = min(max((y - 3) / (7 * k), 0), 1)
        for x in range(im.width):
            fp[x, y] = tuple(round(top[c] + (bottom[c] - top[c]) * (1 if t > 0.55 else 0)) for c in range(3)) + (255,)
    im.paste(fill, (0, 0), mask)
    return im


def logo():
    im = Image.new('RGBA', (305, 159), (0, 0, 0, 0))
    name = word('RATHER', 5, (255, 224, 92), (244, 150, 30), (22, 30, 84, 255))
    year = word('ANCIENT', 5, (255, 224, 92), (244, 150, 30), (22, 30, 84, 255))
    # the sun behind the name
    d = ImageDraw.Draw(im)
    cx, cy = 152, 60
    for k in range(16):
        ang = k * math.pi / 8
        r = 58 if k % 2 == 0 else 44
        d.polygon([(cx + 14 * math.cos(ang - 0.16), cy + 14 * math.sin(ang - 0.16)), (cx + r * math.cos(ang), cy + r * math.sin(ang)), (cx + 14 * math.cos(ang + 0.16), cy + 14 * math.sin(ang + 0.16))],
                  fill=(232, 176, 40, 255), outline=(150, 96, 20, 255))
    d.ellipse((cx - 18, cy - 18, cx + 18, cy + 18), fill=(250, 208, 70, 255), outline=(150, 96, 20, 255))
    im.alpha_composite(name, ((305 - name.width) // 2, 62))
    im.alpha_composite(year, ((305 - year.width) // 2, 108))
    save(im, 'menu', 'logo.png')


def generated():
    """What PixelLab drew, as it came: the portraits, the two kings, the scenes, a place, and the standards side by side as src/ui/standards.ts cuts them."""
    save(raw('raw', 'portraits.png'), 'portraits', 'portraits-1.png')
    save(raw('raw', 'portraits-2.png'), 'portraits', 'portraits-2.png')
    save(raw('raw', 'place-granicus.png').convert('RGB'), 'places', 'granicus.png')
    save(raw('raw', 'portraits-3.png'), 'portraits', 'portraits-3.png')
    save(raw('raw', 'place-issus.png').convert('RGB'), 'places', 'pinarus.png')
    save(raw('raw', 'place-gates.png').convert('RGB'), 'places', 'the-gorge.png')
    save(raw('raw', 'place-hydaspes.png').convert('RGB'), 'places', 'the-hydaspes.png')
    save(raw('raw', 'place-chaeronea.png').convert('RGB'), 'places', 'chaeronea.png')
    save(raw('raw', 'place-tyre.png').convert('RGB'), 'places', 'the-mole.png')
    save(raw('raw', 'place-zama.png').convert('RGB'), 'places', 'zama.png')
    save(raw('raw', 'place-trebia.png').convert('RGB'), 'places', 'trebia.png')
    save(raw('raw', 'place-trasimene.png').convert('RGB'), 'places', 'trasimene.png')
    save(raw('raw', 'place-syracuse.png').convert('RGB'), 'places', 'syracuse.png')
    save(raw('raw', 'place-metaurus.png').convert('RGB'), 'places', 'metaurus.png')
    save(raw('raw', 'place-cannae.png').convert('RGB'), 'places', 'cannae.png')
    save(raw('raw', 'place-ilipa.png').convert('RGB'), 'places', 'ilipa.png')
    save(raw('raw', 'portraits-4.png'), 'portraits', 'portraits-4.png')
    save(raw('raw', 'portraits-5.png'), 'portraits', 'portraits-5.png')
    save(raw('raw', 'portraits-6.png'), 'portraits', 'portraits-6.png')
    save(raw('raw', 'portraits-7.png'), 'portraits', 'portraits-7.png')
    save(raw('raw', 'portraits-8.png'), 'portraits', 'portraits-8.png')
    save(raw('raw', 'portraits-9.png'), 'portraits', 'portraits-9.png')
    save(raw('raw', 'portraits-10.png'), 'portraits', 'portraits-10.png')
    save(raw('raw', 'portraits-11.png'), 'portraits', 'portraits-11.png')
    save(raw('raw', 'portraits-12.png'), 'portraits', 'portraits-12.png')
    save(raw('raw', 'portraits-13.png'), 'portraits', 'portraits-13.png')
    # four pictures on one sheet: Caesar's camp, the wagons, Bibracte, and a track in the woods
    gaul = raw('raw', 'places-gaul-1.png').convert('RGB')
    for i, name in enumerate(('caesars-baggage', 'ring-of-wagons', 'road-to-bibracte', 'the-woods')):
        save(gaul.crop((i % 2 * 192, i // 2 * 144, i % 2 * 192 + 192, i // 2 * 144 + 144)), 'places', name + '.png')
    sabis = raw('raw', 'places-gaul-2.png').convert('RGB')
    for i, name in enumerate(('camp-at-the-sabis', 'the-sabis', 'the-hedges', 'the-baggage')):
        save(sabis.crop((i % 2 * 192, i // 2 * 144, i % 2 * 192 + 192, i // 2 * 144 + 144)), 'places', name + '.png')
    gergovia = raw('raw', 'places-gaul-3.png').convert('RGB')
    for i, name in enumerate(('gergovia', 'the-stone-wall', 'the-small-camp', 'the-double-trench')):
        save(gergovia.crop((i % 2 * 192, i // 2 * 144, i % 2 * 192 + 192, i // 2 * 144 + 144)), 'places', name + '.png')
    alesia = raw('raw', 'places-gaul-4.png').convert('RGB')
    for i, name in enumerate(('alesia', 'the-two-lines', 'the-lilies', 'the-camp-under-the-hill')):
        save(alesia.crop((i % 2 * 192, i // 2 * 144, i % 2 * 192 + 192, i // 2 * 144 + 144)), 'places', name + '.png')
    winter = raw('raw', 'places-gaul-5.png').convert('RGB')
    for i, name in enumerate(('ciceros-camp', 'the-straw-roofs', 'the-line-of-the-nervii', 'the-stream-in-the-valley')):
        save(winter.crop((i % 2 * 192, i // 2 * 144, i % 2 * 192 + 192, i // 2 * 144 + 144)), 'places', name + '.png')
    greece = raw('raw', 'places-pompey-1.png').convert('RGB')
    for i, name in enumerate(('the-ring-of-dyrrhachium', 'the-old-camp', 'pharsalus', 'pompeys-camp')):
        save(greece.crop((i % 2 * 192, i // 2 * 144, i % 2 * 192 + 192, i // 2 * 144 + 144)), 'places', name + '.png')
    south = raw('raw', 'places-pompey-2.png').convert('RGB')
    for i, name in enumerate(('thapsus', 'the-half-built-camp', 'munda', 'the-bog-of-munda')):
        save(south.crop((i % 2 * 192, i // 2 * 144, i % 2 * 192 + 192, i // 2 * 144 + 144)), 'places', name + '.png')
    vosges = raw('raw', 'places-gaul-6.png').convert('RGB')
    for i, name in enumerate(('wagons-of-the-germans', 'the-small-camp-58', 'the-mound', 'the-rhine')):
        save(vosges.crop((i % 2 * 192, i // 2 * 144, i % 2 * 192 + 192, i // 2 * 144 + 144)), 'places', name + '.png')
    save(raw('raw', 'place-helvetian-hill.png').convert('RGB'), 'places', 'helvetian-hill.png')
    # what was drawn of the victories, in brown ink, for the scrolls
    for name in ('caesar-victory', 'gaul-victory', 'pompey-victory'):
        ink = ImageOps.colorize(raw('raw', name + '.png').convert('L'), (52, 34, 22), (238, 224, 188)).resize((688, 384), Image.NEAREST)
        ink.save(os.path.join(OUT, 'papers', name + '.jpg'), quality=85)
    save(raw('raw', 'generals.png'), 'menu', 'generals.png')
    for name in ('macedon-victory', 'persia-victory', 'rome-victory', 'carthage-victory', 'caesar-victory', 'gaul-victory', 'pompey-victory', 'defeat'):
        save(raw('raw', name + '.png'), 'scenes', name + '.png')
    save(raw('raw', 'place-gaugamela.png'), 'places', 'gaugamela.png')
    sheet = Image.new('RGBA', (len(SHEETS) * 132, 100), (0, 0, 0, 0))
    for i, side in enumerate(SHEETS):  # the Germans carry that of the Gauls
        sheet.paste(in_blue(raw('raw', 'standard-caesar.png')) if side == 'pompey' else raw('raw', f'standard-{side}.png'), (i * 132 + 2, 2))
    save(sheet, 'flags', 'standards.png')


# ---- the buildings on the map -----------------------------------------------------------------------------------------------
# A sheet of the shape of the engine's src/assets/tiles/terrain.png, 8 tiles of 32 to a row, empty but for the tiles this war draws
# itself (src/ui/mapart.ts lays them over the engine's). By the numbers in mapart.ts: farms 33 and 34, village 35 to 37, an
# objective 38, and what fire leaves of a house 145 and of a barn 149. The pictures are from one PixelLab sheet of 64.
BUILDINGS = {33: 'farmhouse', 34: 'sheepfold', 35: 'houses', 36: 'three-houses', 37: 'shrine', 38: 'command-tent', 145: 'burnt-house', 149: 'burnt-hut'}


def own_tiles():
    sheet = Image.new('RGBA', (256, 608), (0, 0, 0, 0))
    for at, name in BUILDINGS.items():
        sheet.paste(raw('buildings', name + '.png'), ((at % 8) * 32, (at // 8) * 32))
    # a wagon of the Helvetii, half as large, for a ring of them (WAGON in mapart.ts)
    wagon = raw('sets', 'giants-gaul.png').crop((194, 145, 236, 191)).resize((29, 32), Image.BOX)
    sheet.paste(wagon, (151 % 8 * 32 + 1, 151 // 8 * 32))
    save(sheet, 'tiles', 'own.png')


# ---- the picture that a shared link shows ------------------------------------------------------------------------------------
def social_card():
    """1200x630: the main menu's stripes, title and two kings, each pixel made larger by whole pixels."""
    menu = lambda name: Image.open(os.path.join(OUT, 'menu', name)).convert('RGBA')
    big = lambda im, k: im.resize((im.width * k, im.height * k), Image.NEAREST)
    card = big(menu('stripes.png'), 4).crop((40, 45, 1240, 675))
    kings, title = big(menu('generals.png'), 2), big(menu('logo.png'), 2)
    card.alpha_composite(kings, (1200 - kings.width - 14, 630 - kings.height))
    card.alpha_composite(title, (10, (630 - title.height) // 2))
    p = os.path.join(HERE, '..', 'site', 'social-card.png')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    card.convert('RGB').save(p, optimize=True)


if __name__ == '__main__':
    social_card()
    own_tiles()
    generated()
    army_set()
    print('silhouette widths:', silhouettes())
    notices()
    flags()
    medals()
    stripes([(132, 26, 40), (150, 32, 46)], [(30, 56, 124), (36, 66, 140)], 'backdrop.png')
    stripes([(196, 44, 52), (224, 150, 40), (150, 30, 44)], [(40, 78, 170), (236, 190, 60), (26, 50, 118)], 'stripes.png')
    logo()
