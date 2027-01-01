// The moving pictures before each campaign: every one has them, and all that is in them can be drawn.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { OPENINGS } from '@setting/scenario/openings';
import { namedIn } from '@setting/scenario/named';
import { PEOPLES, SET_SHEETS } from '@setting/ui/armySets';
import { scenePicture } from '@setting/ui/pictures';
import { battlesIn, PLANS } from '../src/war/campaigns';

const shots = Object.entries(OPENINGS).flatMap(([plan, all]) => all.map((shot) => ({ plan, shot })));

describe('the moving pictures before a campaign', () => {
  it('are there for every campaign that one side leads, three of them at most', () => {
    for (const { id } of PLANS.filter((p) => p.side)) {
      expect(OPENINGS[id]?.length, id).toBeGreaterThan(0);
      expect(OPENINGS[id].length, id).toBeLessThanOrEqual(3);
    }
    expect(Object.keys(OPENINGS).filter((id) => !PLANS.some((p) => p.id === id))).toEqual([]);
  });

  it('have a backdrop each, and no more words than fit under it', () => {
    for (const { plan, shot } of shots) {
      expect(scenePicture(`story-${shot.place}`), `${plan}: ${shot.place}`).toBeTruthy();
      expect(shot.text.length, shot.text).toBeLessThanOrEqual(240);
    }
  });

  it('send only units down the road that are on the sheet of their people', () => {
    for (const who of shots.flatMap(({ shot }) => shot.columns.flatMap((c) => c.who)).filter((w) => w?.includes('/'))) {
      const [people, kind] = who!.split('/');
      expect(PEOPLES, who!).toContain(people);
      expect(SET_SHEETS.find((s) => s.peoples.includes(people))!.column(kind as never, 1), who!).toBeGreaterThanOrEqual(0);
    }
  });

  it('turn everybody the way they walk: whoever the art faces left is known to', () => {
    const own = new Set(SET_SHEETS.flatMap((s) => s.peoples));
    const art = readdirSync('.').map((dir) => `${dir}/art/build_art.py`).filter((f) => existsSync(f));
    const left = art.flatMap((f) => [...(readFileSync(f, 'utf8').match(/^FACES_LEFT = \((.*)\)/m)?.[1] ?? '').matchAll(/'(\w+)'/g)].map((m) => m[1]));
    expect(left.length).toBeGreaterThan(0);
    expect(SET_SHEETS.flatMap((s) => s.left ?? []).sort()).toEqual(left.filter((p) => own.has(p)).sort());
  });

  it('name people whose page opens, also by a name that they have in an early battle only', () => {
    const linked = (plan: string) => OPENINGS[plan].flatMap((s) => namedIn(s.text, battlesIn(plan)[0]).map((n) => n.person.character.id));
    expect(linked('napoleon')).toEqual(['napoleon']);
    expect(linked('coalition')).toEqual(['napoleon']);
    expect(linked('cuckoo')).toHaveLength(3);
  });
});
