"""Writes src/zones.ts: which country each time zone is in, for the play records (src/playRecord.ts).

From the IANA time zone database, which is in the public domain, as the Python package tzdata carries it:
    pip install tzdata
    python scripts/make_zones.py
zone.tab names one country for each zone, iso3166.tab the countries, and the links in tzdata.zi are older names
that browsers still give (Asia/Calcutta for Asia/Kolkata).
"""
import os

import tzdata

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(os.path.dirname(tzdata.__file__), 'zoneinfo')


def rows(name):
    with open(os.path.join(DATA, name), encoding='utf-8') as f:
        for line in f:
            if line.strip() and not line.startswith('#'):
                yield line.rstrip('\n')


names = dict(r.split('\t')[:2] for r in rows('iso3166.tab'))
country = {r.split('\t')[2]: r.split('\t')[0] for r in rows('zone.tab')}
for r in rows('tzdata.zi'):
    if r.startswith('L '):
        _, target, alias = r.split()[:3]
        if target in country and alias not in country:
            country[alias] = country[target]

by = {}
for zone, code in country.items():
    by.setdefault(code, []).append(zone)
version = next(rows_ for rows_ in open(os.path.join(DATA, 'tzdata.zi'), encoding='utf-8')).strip().lstrip('# ')
lines = [f'{code}|{names[code]}|{",".join(sorted(zones))}' for code, zones in sorted(by.items())]
with open(os.path.join(HERE, '..', 'src', 'zones.ts'), 'w', encoding='utf-8', newline='\n') as out:
    out.write('// Which country each time zone is in. Written by scripts/make_zones.py from the IANA time zone database\n')
    out.write(f'// ({version}), which is in the public domain. Do not edit by hand.\n\n')
    out.write('/** One line for each country: its code, its name, and its time zones. */\n')
    out.write('export const ZONES = `\n' + '\n'.join(lines) + '\n`;\n')
print(len(by), 'countries,', len(country), 'zones')
