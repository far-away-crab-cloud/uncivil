"""Draws the campaign maps of the ancient world, the Crusades, Japan and Napoleon's wars, and the small maps in their corners, as pixel art.

Run from the repo root: python game/art/maps/build_maps.py [map ...]
Drawn as uncivil/art/maps/build_maps.py draws those of the Civil War, with deserts, and without railroads and borders. Reads old_world.json.gz (coasts,
lakes and rivers, from Natural Earth) and dem.npz (heights, from NOAA's ETOPO1), which trim.py made, and japan.json.gz and japan.npz. Writes src/assets/campaign/map-<name>.png, 344x192,
and country.png in each era's tree. The edges of the maps are in each era's src/ui/regions.ts, and have to be the same as here.
Coasts and rivers are today's, without the reservoirs and canals: the sea came up to Pella in Alexander's time, and the Persian Gulf went further inland.
"""
import gzip, json, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..', '..')
PW, PH = 344, 192
# west, east, south, north; the most a river's rank may be to be drawn; how high the ground is where it is colored as mountains, in meters; and the picture
MAPS = {
    'kingdom': ((32.3, 38.27, 30.9, 34.23), 12, 2000, 'crusades'),
    'assyria': ((37.5, 49.5, 32.27, 37.73), 11, 2700, 'macedon'),
    'asia': ((20.0, 76.0, 20.5, 45.98), 6, 2800, 'macedon'),
    'west': ((-8.0, 20.5, 34.2, 46.4), 8, 1700, 'macedon'),
    'gaul': ((-8.0, 12.5, 43.2, 51.0), 10, 1900, 'macedon'),
    'innersea': ((-8.0, 26.0, 33.2, 47.75), 7, 1800, 'macedon'),
    'tokai': ((134.9, 138.9, 34.15, 35.98), 8, 2300, 'sengoku'),
    'empire': ((-10.0, 46.0, 28.5, 59.0), 6, 1800, 'napoleon'),
}
CORNERS = {'macedon': (-10, 76, 10, 50), 'crusades': (10, 48, 24, 45.5), 'sengoku': (122, 151, 30.5, 45.7), 'napoleon': (-12, 48, 28, 62)}
# rivers that a battle was fought on, drawn whatever their rank, on the maps they are named for
WANTED = {'asia': {'Jhelum', 'Ravi', 'Kızılırmak', 'Kiz?lirmak', 'Karkheh'}, 'empire': {'Mincio', 'Neman', 'Neris', 'Mosel', 'Main', 'Inn', 'Adige', 'Marne'}}
BROAD = {'Nile', 'Danube', 'Donau', 'Indus', 'Euphrates', 'Al Furat', 'Tigris', 'Firat', 'Dicle', 'Volga', 'Jordan', 'Po', 'Rhône'}
# Dry country: a line, how far it goes on either side, in degrees, and how dry it is
DRY = [
    ([(-6, 30.5), (2, 31.5), (9, 31), (15, 29), (24, 29.5), (29, 28)], 2.6, 1), ([(-6, 27), (30, 23)], 5, 1), ([(12.5, 31.5), (19, 30)], 1.6, 1), ([(23.5, 30.6), (30, 30)], 1.2, .9),  # the Sahara, and the coast of Libya and Egypt
    ([(33.6, 29.5), (34.6, 30.3)], .9, 1), ([(32.2, 30.9), (33.8, 30.95)], .25, .8), ([(33.5, 27), (32, 22)], 2, 1),  # Sinai and the land by the Red Sea
    ([(38.4, 33.4), (37.6, 32), (37.4, 30.5)], 1.5, 1), ([(38.5, 34.3), (41, 33), (44, 31), (46.5, 29.5)], 1.7, 1), ([(40, 29), (46, 25), (54, 22)], 5.5, 1),  # Syria and Arabia
    ([(35.47, 31.75), (35.42, 31.1), (35.3, 30.5)], .16, .8),  # by the Dead Sea
    ([(51.5, 34.6), (55, 33.5), (58, 32)], 2.3, 1), ([(59, 30), (62, 29), (65, 28.5)], 2.4, 1), ([(56, 40), (61, 39.5), (63, 41.5)], 2.8, 1),  # the salt deserts of Persia, Sistan, and the Karakum
    ([(70, 25.5), (71.5, 27.5), (73, 29)], 1.6, 1), ([(76, 38.5), (80, 39)], 1.5, 1),  # the Thar, the Taklamakan
    ([(48, 46.5), (54, 45)], 2, .6), ([(-3.2, 39.2), (-1.5, 38)], .9, .45), ([(32, 38.3), (34, 38.4)], .8, .45),
]
# The Aral Sea as it was until the 1960s, roughly: today's is a few ponds
ARAL = [(58.3, 43.8), (59.4, 43.6), (60.4, 43.7), (61.2, 44.4), (61.8, 45.0), (61.9, 46.1), (61.0, 46.7), (59.5, 46.5), (58.6, 45.8), (58.2, 44.9)]
c = lambda h: np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)
GREEN = [c(h) for h in ('8fa262', 'a3ab68', 'b3a468', 'a48a58', 'c9bb96')]
SAND = [c(h) for h in ('d8c084', 'd3b67a', 'c8a56b', 'b08a58', 'c9b18a')]
SNOW = c('ece7d8')
WATERS = [c(h) for h in ('86b0b4', '6d9ca8', '5b8b9d', '517f93')]
RIVER, RIVER_DARK, COAST = c('4d83a0'), c('33607c'), c('3e4a3c')

geo = json.loads(gzip.decompress(open(os.path.join(HERE, 'old_world.json.gz'), 'rb').read()))
for what, more in json.loads(gzip.decompress(open(os.path.join(HERE, 'japan.json.gz'), 'rb').read())).items(): geo[what] += more
dem = np.load(os.path.join(HERE, 'dem.npz'))
# the heights, with their west and north edges and how many there are to a degree
WIDE, NEAR = (dem['wide'].astype(float), -10, 62, 15), (dem['near'].astype(float), 32, 38.5, 60)
JAPAN = (np.load(os.path.join(HERE, 'japan.npz'))['near'].astype(float), 134, 36.5, 60)


def blur(a, k):
    for ax in (0, 1):
        pad = [(0, 0), (0, 0)]
        pad[ax] = (k // 2, k - k // 2 - 1)
        b = np.pad(a, pad, mode='edge')
        a = sum(np.take(b, range(i, i + a.shape[ax]), ax) for i in range(k)) / k
    return a


def heights(w, e, s, n):
    d, left, top, per = JAPAN if w > 100 else NEAR if w >= 32 and e <= 50.5 and s >= 30.5 and n <= 38.5 else WIDE
    k = max(1, round((e - w) / PW * per))
    if k > 1: d = blur(d, k)  # averaged over what a pixel covers, so that a wide map isn't noise
    x = ((np.arange(PW) + .5) / PW * (e - w) + w - left) * per - .5
    y = (top - (n - (np.arange(PH) + .5) / PH * (n - s))) * per - .5
    x, y = x.clip(0, d.shape[1] - 1.01), y.clip(0, d.shape[0] - 1.01)
    xi, yi = x.astype(int), y.astype(int)
    fx, fy = (x - xi)[None, :], (y - yi)[:, None]
    g = lambda a, b: d[np.ix_(b, a)]
    return (g(xi, yi) * (1 - fx) + g(xi + 1, yi) * fx) * (1 - fy) + (g(xi, yi + 1) * (1 - fx) + g(xi + 1, yi + 1) * fx) * fy


def spread(mask, times=1):
    for _ in range(times):
        m = mask.copy()
        m[1:] |= mask[:-1]; m[:-1] |= mask[1:]; m[:, 1:] |= mask[:, :-1]; m[:, :-1] |= mask[:, 1:]
        mask = m
    return mask


def fill(rings, box, w, h, k=3, holes=()):
    im = Image.new('L', (w * k, h * k)); d = ImageDraw.Draw(im)
    for some, ink in ((rings, 255), (holes, 0)):
        for r in some:
            pts = [((x - box[0]) / (box[1] - box[0]) * w * k, (box[3] - y) / (box[3] - box[2]) * h * k) for x, y in r]
            if len(pts) > 2: d.polygon(pts, fill=ink)
    return np.array(im.resize((w, h), Image.BOX)) > 120


def draw(name):
    box, most, tall, era = MAPS[name]
    w, e, s, n = box
    rng = np.random.default_rng(1861)
    at = lambda p: ((p[0] - w) / (e - w) * PW, (n - p[1]) / (n - s) * PH)

    def noise(size):
        """smooth noise from 0 to 1"""
        g = rng.random((PH // size + 3, PW // size + 3)).astype('f4')
        a = np.array(Image.fromarray(g).resize(((PW // size + 3) * size, (PH // size + 3) * size), Image.BICUBIC))[:PH, :PW]
        return (a - a.min()) / (a.max() - a.min())

    def line(paths, width=1):
        im = Image.new('L', (PW, PH)); d = ImageDraw.Draw(im)
        for r in paths:
            if len(r) > 1: d.line([(x - .5, y - .5) for x, y in map(at, r)], fill=255, width=width)
        return np.array(im) > 0

    land = fill(geo['land'], box, PW, PH, holes=geo['inland']) & ~fill(geo['lakes'] + [ARAL], box, PW, PH)
    h = heights(*box)
    y, x = np.mgrid[0:PH, 0:PW]
    lon, lat = w + (x + .5) / PW * (e - w), n - (y + .5) / PH * (n - s)
    checker = (x + y) % 2
    wob = noise(6) * .6 + noise(17) * .4

    # rivers: the great ones two pixels wide on the nearer maps
    wide = e - w
    drawn = [(nm, l) for nm, r, l in geo['rivers'] if r <= most or nm in WANTED.get(name, ())]
    small, broad = line([l for _, l in drawn]), line([l for nm, l in drawn if nm in BROAD], 2 if wide < 15 else 1)
    lasting = line([l for nm, r, l in geo['rivers'] if r <= min(most, 8) or nm in WANTED.get(name, ())])
    water = (small | broad) & land

    # how dry it is: 0 to 1. A great river has green on both its banks.
    dry = np.zeros((PH, PW))
    for pts, r, how in DRY:
        near = np.full((PH, PW), 99.)
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            t = (((lon - ax) * (bx - ax) + (lat - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)).clip(0, 1)
            near = np.minimum(near, np.hypot(lon - ax - t * (bx - ax), lat - ay - t * (by - ay)))
        dry = np.maximum(dry, how * ((r - near) / r * 2 + .35).clip(0, 1))
    dry *= 1 - ((h - tall * .45) / (tall * .3)).clip(0, 1) * .7
    banks = blur(spread(broad & land, 4 if wide < 15 else 1).astype(float), 5 if wide < 15 else 3)
    water &= lasting | broad | (dry < .55)  # the lesser streams of the desert are dry
    dry = dry * (1 - banks) + (wob - .5) * .35 + (checker - .5) * .12
    sandy = dry > .5
    half = (dry > .3) & ~sandy

    # the ground, in bands of height with a dithered edge, lit from the northwest
    rel = h / tall + (wob - .5) * .05 + (checker - .5) * .02
    ground = np.zeros((PH, PW, 3))
    for lo, a, b in zip((-9, .075, .2, .38, .8), GREEN, SAND):
        m = rel > lo
        ground[m & ~sandy], ground[m & sandy], ground[m & half] = a, b, (a + b) / 2
    ground[(rel > 1.45) & (lat > 33)] = SNOW
    if name == 'tokai': ground[h > 2700] = SNOW  # Mount Fuji, and the tops of the Alps
    km = (e - w) * 111 * np.cos(np.radians((s + n) / 2)) / PW
    gy, gx = np.gradient(h)
    slope = (gx + gy) / (km * 1000) * (9 if km < 1.6 else 14 if km < 3 else 24 if km < 8 else 36)
    light = np.where(slope > .28, 1.17, np.where(slope > .1, 1.08, np.where(slope < -.28, .7, np.where(slope < -.1, .86, 1))))
    ground = ground * light[..., None]
    # patches of field and meadow, or of sand
    for lo, hi, f in ((.66, .72, 1.05), (.72, 1.1, 1.1), (-1, .28, .95)):
        m = (wob > lo) & (wob <= hi)
        ground[m] *= f

    # the sea: paler near the shore, with short waves
    away, depth = spread(land), np.full((PH, PW), 3)
    for d in range(12):
        ring = away & ~land & (depth == 3) if d == 0 else (spread(away) & ~away)
        depth[ring] = 0 if d < 2 else 1 if d < 5 else 2
        away = spread(away) if d else away
    sea = np.array(WATERS)[depth]
    for _ in range(110):
        a, b = rng.integers(2, PH - 2), rng.integers(3, PW - 6)
        if not land[a - 1:a + 2, b - 2:b + 6].any():
            sea[a, b:b + rng.integers(2, 5)] = WATERS[max(0, depth[a, b] - 1)] * 1.03
    out = np.where(land[..., None], ground, sea)
    out[water] = RIVER
    under = np.roll(broad & land, 1, 0) & land & ~water
    if wide < 15: out[under] = RIVER_DARK
    shore = land & spread(~land)
    out[shore & ~water] = COAST

    # woods, palms, dunes and mountains: where there is room
    busy = spread(water | shore, 2) | ~land
    tree, pine = ['.o.', 'ool', 'odd', '.t.'], ['.o.', '.o.', 'oDd', '.t.']
    peak = ['...l...', '..lld..', '.lmldd.', 'lmmmddd']
    dune = ['.ll..', 'l..dd']
    ink = {'o': c('5d7f3f'), 'l': c('86a04f'), 'd': c('3f5c33'), 'D': c('4a6a38'), 't': c('4f3b29')}
    stone = {'l': c('dccfae'), 'm': c('a88f64'), 'd': c('6d5741')}
    sand = {'l': c('ead7a2'), 'd': c('b3925c')}

    def stamp(rows, a, b, colors, shadow=True):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch != '.': out[a + j, b + i] = colors[ch]
        for i in range(len(rows[0])) if shadow else ():
            if rows[-1][i] != '.' and a + len(rows) < PH and not water[a + len(rows), b + i]: out[a + len(rows), b + i] *= .8

    woods = noise(13)
    steep = blur(np.abs(gx) + np.abs(gy), 7) / km
    placed = np.zeros((PH, PW), bool)
    spots = [(a, b) for a in range(3, PH - 7) for b in range(3, PW - 10)]
    order = rng.permutation(len(spots))
    count = [0, 0, 0]
    high, rough = tall * .32, 26 if km < 3 else 17 if km < 8 else 11
    for k in order:
        a, b = spots[k]
        if h[a + 2, b + 3] > high and steep[a + 2, b + 3] > rough and not (placed | busy)[a - 1:a + 6, b - 1:b + 9].any() and h[a + 2, b + 3] >= h[max(0, a - 4):a + 9, max(0, b - 4):b + 11].max() * .86:
            stamp(peak, a, b, stone); placed[a:a + 5, b:b + 7] = True; count[0] += 1
    for k in order:
        a, b = spots[k]
        there = dry[a + 2, b + 1]
        if there > .62:
            if rng.random() < .12 and not (placed | busy)[a - 1:a + 4, b - 2:b + 7].any() and h[a, b] < high:
                stamp(dune, a, b, sand, False); placed[a - 2:a + 5, b - 3:b + 8] = True; count[2] += 1
            continue
        # the drier and the further south, the fewer trees; hardly one on the steppe
        bare = np.clip(there * 1.6, 0, .9) + np.clip((39 - lat[a, b]) / 25, 0, .25) + (.35 if lon[a, b] > 33 and 43 < lat[a, b] < 50 else 0)
        if woods[a, b] < .5 + .5 * bare or h[a, b] > tall or rng.random() < .55 or (placed | busy)[a:a + 5, b - 1:b + 4].any(): continue
        stamp(pine if rng.random() < (.75 if h[a, b] > tall * .3 or lat[a, b] > 54 else .3) else tree, a, b, ink); placed[a:a + 4, b:b + 3] = True; count[1] += 1

    img = Image.fromarray(out.clip(0, 255).astype('uint8')).quantize(64, dither=Image.NONE).convert('RGB')
    img.save(os.path.join(ROOT, era, 'src/assets/campaign', f'map-{name}.png'), optimize=True)
    print(name, 'peaks, trees, dunes', count)


CW, CH = 80, 44


def corner(era):
    box = CORNERS[era]
    land = fill(geo['land'], box, CW, CH, 4, geo['inland']) & ~fill([l for l in geo['lakes'] if len(l) > 150], box, CW, CH, 4)
    out = np.where(land[..., None], c('d9c795'), WATERS[1])
    out[land & spread(~land)] = c('6f5a3c')
    y, x = np.mgrid[0:CH, 0:CW]
    rim = np.minimum(np.minimum(x, y), np.minimum(CW - 1 - x, CH - 1 - y))
    out[rim == 0], out[rim == 1] = c('3a2a1c'), c('b08a4e')
    Image.fromarray(out.clip(0, 255).astype('uint8')).save(os.path.join(ROOT, era, 'src/assets/campaign/country.png'), optimize=True)


if __name__ == '__main__':
    for m in sys.argv[1:] or MAPS:
        draw(m)
    for era in CORNERS:
        corner(era)
