// Who plays out the strategies and stands in the formations in the Archives (src/ui/galleryArmy.ts), for every army of every era.
import { describe, expect, it } from 'vitest';
import { UNIT_STATS } from '@core/engine/data';
import { otherSide } from '@core/engine/sides';
import { STRATEGIES } from '@core/engine/strategies';
import { askedScreen, formationId, screenLink } from '@core/screenLink';
import { setGalleryArmy, setUnitStyle } from '@core/ui/settings';
import { armyName, armyShown, drawnUp, FORMATION_IDS, kindOf, NATO, rivalOf, shownIn } from '@core/ui/galleryArmy';
import { peoples } from '@core/war/arena';
import { SET_SHEETS } from '@setting/ui/armySets';

describe('the armies that show a strategy', () => {
  it('begin with Alexander’s, or with symbols for who plays with those, and then it is the last one picked', () => {
    expect(armyName(armyShown())).toBe('Macedonian');
    setUnitStyle('traditional');
    expect(armyShown()).toBe(NATO);
    const other = peoples().at(-1)!.id;
    setGalleryArmy(other);
    expect(armyShown()).toBe(other);
    setUnitStyle('giants');
    setGalleryArmy(NATO);
    expect(armyShown()).toBe(NATO);
    setGalleryArmy('nobody');
    expect(armyName(armyShown())).toBe('Macedonian');
  });

  it('have figures for infantry, cavalry and artillery, and an enemy of their era who looks different', () => {
    for (const p of peoples()) {
      const foe = rivalOf(p);
      expect([p.id, foe.era, foe.looks !== p.looks]).toEqual([p.id, p.era, true]);
      const sheet = SET_SHEETS.find((s) => s.peoples.includes(p.looks));
      expect(sheet, p.id).toBeDefined();
      for (const arm of ['f', 'h', 'g'] as const) expect(sheet!.column(kindOf(p, arm) as never, 1), `${p.id}: ${UNIT_STATS[kindOf(p, arm)].label}`).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('the formations', () => {
  it('have all of both kinds, each on a tile of its own, and no two are the same', () => {
    const shapes = FORMATION_IDS.map((id) => {
      const all = drawnUp(id);
      const [foot, riders] = shownIn(id);
      expect([id, all.filter((u) => u.kind === 'f').length, all.filter((u) => u.kind === 'h').length]).toEqual([id, foot, riders]);
      expect(new Set(all.map((u) => `${u.x},${u.y}`)).size, id).toBe(foot + riders);
      expect([Math.min(...all.map((u) => u.x)), Math.min(...all.map((u) => u.y))], id).toEqual([0, 0]);
      return all.map((u) => `${u.kind}${u.x},${u.y}`).sort().join(' ');
    });
    expect(new Set(shapes).size).toBe(FORMATION_IDS.length);
  });

  it('have an address each, and none that is a strategy’s', () => {
    for (const id of FORMATION_IDS) expect(askedScreen(screenLink('strategies', { open: formationId(id) }))?.open).toBe(formationId(id));
    for (const s of STRATEGIES) expect(askedScreen(screenLink('strategies', { open: s.id }))?.open).toBe(s.id);
  });
});

it('sends field guns, not siege mortars, for the artillery of an army that had both', () => {
  for (const army of peoples()) if ([...army.had].some((k) => UNIT_STATS[k].guns)) expect([army.id, UNIT_STATS[kindOf(army, 'g')].guns, UNIT_STATS[kindOf(army, 'g')].maxRange <= 3]).toEqual([army.id, true, true]);
});

it('fights an army of the other side, so that each keeps its color', () => {
  for (const army of peoples()) expect([army.id, rivalOf(army).side]).toEqual([army.id, otherSide(army.side)]);
});
