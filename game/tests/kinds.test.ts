// The arena's kinds of unit, by era: every kind is under each era that fought with it, and not only under the first.
import { describe, expect, it } from 'vitest';
import { arenaKinds, kindsByEra, usualSetup } from '@core/war/arena';
import { ERAS, eraOf } from '@core/war/eras';
import { entrantsOf, usualPlan } from '@core/war/tourney';
import { offeredBattles } from '@core/war/campaigns';

describe.each(ERAS.map((e) => [e.short, e.id]))('the kinds of unit of %s', (short, id) => {
  it('are all that its battles have and the arena can use, each once', () => {
    const had = new Set(offeredBattles().filter((b) => eraOf(b.id) === id).flatMap((b) => [...b.units, ...b.reinforcements.flatMap((r) => r.units)]).map((u) => u.type));
    const want = arenaKinds().filter((k) => had.has(k)).sort();
    expect(want.length).toBeGreaterThan(4);
    expect([...kindsByEra().find((e) => e.era === short)!.types].sort()).toEqual(want);
    expect(entrantsOf({ ...usualPlan(), what: 'kinds', era: short }, usualSetup()).map((e) => e.id).sort()).toEqual(want);
  });
});

it('everybody takes part once when all eras do', () => {
  const all = entrantsOf({ ...usualPlan(), what: 'kinds' }, usualSetup()).map((e) => e.id);
  expect(all.sort()).toEqual([...arenaKinds()].sort());
});
