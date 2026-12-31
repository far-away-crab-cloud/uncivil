"""Cuts the public map data down to what build_maps.py needs. Only to be run again if a map is to show more of the world.

python game/art/maps/trim.py <folder> [japan], with these in the folder:
- ne_10m_land, ne_10m_minor_islands, ne_10m_lakes, ne_10m_rivers_lake_centerlines and ne_10m_rivers_europe (.geojson), from
  https://github.com/nvkelso/natural-earth-vector (Natural Earth, public domain)
- etopo.nc: ETOPO1 (NOAA, free to use), 20 to 62 north and 10 west to 76 east, from https://coastwatch.pfeg.noaa.gov/erddap/griddap/etopo180.html
- for Japan, etopo_japan.nc: the same, 29 to 46.5 north and 127 to 147 east
Writes old_world.json.gz and dem.npz beside this file, or japan.json.gz and japan.npz.
"""
import gzip, json, os, sys
import numpy as np
from scipy.io import netcdf_file

HERE = os.path.dirname(os.path.abspath(__file__))
FROM = sys.argv[1]
JAPAN = sys.argv[2:] == ['japan']
W, E, S, N = (120.0, 153.0, 28.0, 48.0) if JAPAN else (-13.0, 80.0, 8.0, 64.0)
# Natural Earth has no river of central Japan. These are the great ones, roughly, by the towns they pass: from the mountains or the lake to the sea
BY_HAND = {
    'Yodo': [(135.91, 34.97), (135.88, 34.90), (135.81, 34.89), (135.68, 34.89), (135.64, 34.81), (135.52, 34.73), (135.44, 34.69)],
    'Kiso': [(137.69, 35.85), (137.66, 35.70), (137.61, 35.60), (137.50, 35.49), (137.25, 35.45), (137.02, 35.44), (136.94, 35.39), (136.76, 35.37), (136.68, 35.25), (136.70, 35.12), (136.75, 35.03)],
    'Tenryu': [(138.08, 36.04), (137.96, 35.83), (137.84, 35.51), (137.80, 35.35), (137.85, 35.20), (137.83, 35.02), (137.81, 34.87), (137.79, 34.65)],
    'Oi': [(138.20, 35.50), (138.15, 35.35), (138.12, 35.20), (138.08, 35.00), (138.18, 34.83), (138.29, 34.77)],
    'Fuji': [(138.55, 35.60), (138.45, 35.40), (138.47, 35.28), (138.53, 35.20), (138.63, 35.12)],
    'Toyo': [(137.62, 35.05), (137.56, 34.92), (137.50, 34.89), (137.39, 34.77), (137.32, 34.77)],
    'Yahagi': [(137.42, 35.25), (137.25, 35.15), (137.15, 34.96), (137.05, 34.88), (136.98, 34.83)],
}


def load(name):
    return json.load(open(os.path.join(FROM, name + '.geojson'), encoding='utf-8'))['features']


def parts(g):
    if g is None: return []
    return {'Polygon': lambda c: [c], 'MultiPolygon': lambda c: c, 'LineString': lambda c: [[c]], 'MultiLineString': lambda c: [[l] for l in c]}[g['type']](g['coordinates'])


def clip(ring):
    """a ring cut off at the edges of the box"""
    for axis, limit, sign in ((0, W, 1), (0, E, -1), (1, S, 1), (1, N, -1)):
        out = []
        for a, b in zip(ring, ring[1:] + ring[:1]):
            ia, ib = (a[axis] - limit) * sign >= 0, (b[axis] - limit) * sign >= 0
            if ia: out.append(a)
            if ia != ib:
                t = (limit - a[axis]) / (b[axis] - a[axis])
                p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
                p[axis] = limit
                out.append(p)
        ring = out
        if not ring: return []
    return ring


def thin(pts, by=.006):
    out = [pts[0]]
    for p in pts[1:-1]:
        if abs(p[0] - out[-1][0]) + abs(p[1] - out[-1][1]) > by: out.append(p)
    out.append(pts[-1])
    return [[round(x, 3), round(y, 3)] for x, y in out]


def rings(name, keep=lambda p: True):
    outer, holes = [], []
    for f in load(name):
        if not keep(f['properties']): continue
        for poly in parts(f['geometry']):
            for i, r in enumerate(poly):
                r = clip([q[:2] for q in r])
                if len(r) > 3: (holes if i else outer).append(thin(r))
    return outer, holes


land, inland = rings('ne_10m_land')
islands, _ = rings('ne_10m_minor_islands')
lakes, _ = rings('ne_10m_lakes', lambda p: p['featurecla'] != 'Reservoir' and 'Reservoir' not in (p.get('name') or ''))
rivers = []
for name in ('ne_10m_rivers_lake_centerlines', 'ne_10m_rivers_europe'):
    for f in load(name):
        p = f['properties']
        if 'Canal' in (p.get('featurecla') or '') + (p.get('name') or ''): continue
        for (l,) in parts(f['geometry']):
            l = [q[:2] for q in l]
            if any(W < x < E and S < y < N for x, y in l): rivers.append([p.get('name') or '', p['scalerank'], thin(l, .01)])
rivers += [[name, 5, course] for name, course in BY_HAND.items()] if JAPAN else []
data = dict(land=land + islands, inland=inland, lakes=lakes, rivers=rivers)
with open(os.path.join(HERE, 'japan.json.gz' if JAPAN else 'old_world.json.gz'), 'wb') as f:
    f.write(gzip.compress(json.dumps(data, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0))

nc = netcdf_file(os.path.join(FROM, 'etopo_japan.nc' if JAPAN else 'etopo.nc'), mmap=False).variables
lat, lon, h = nc['latitude'][:], nc['longitude'][:], nc['altitude'][:].astype('f4')
print(lat[0], lat[-1], lon[0], lon[-1], h.shape)
if JAPAN:
    h = h[::-1][60 * 10:, :]  # from 36.5 north down
    np.savez_compressed(os.path.join(HERE, 'japan.npz'), near=h[:, 60 * 7:60 * 13].round().astype('i2'))  # 134 to 140 east
    sys.exit()
h = h[::-1][:2520, :5160]  # from the north down, a value a minute
wide = h.reshape(630, 4, 1290, 4).mean((1, 3)).round().astype('i2')
top, left = int((62 - 38.5) * 60), int((32 + 10) * 60)
near = h[top:top + 480, left:left + 1110].round().astype('i2')  # 38.5 to 30.5 north, 32 to 50.5 east, for the two maps of a small country
np.savez_compressed(os.path.join(HERE, 'dem.npz'), wide=wide, near=near)
print({k: len(v) for k, v in data.items()})
