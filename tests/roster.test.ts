// The unit selector of the battle's side panel (src/ui/roster.ts) lists a side's units by kind, in the war's order of kinds:
// a kind that the order leaves out would have no box, and its units could not be found there.
import { expect, test } from 'vitest';
import { BATTLES, TUTORIAL } from '@setting/scenario/index';
import { ROSTER_ORDER, UNIT_STATS } from '@setting/units';

const listed = <T extends { type: string }>(units: T[]): T[] => ROSTER_ORDER.flatMap((t) => units.filter((u) => u.type === t));

test('every kind of unit of the war has its place in the selector, once', () => {
  expect([...ROSTER_ORDER].sort()).toEqual(Object.keys(UNIT_STATS).sort());
});

test('every unit of every battle is in the selector of its side, those that arrive later too', () => {
  for (const battle of [TUTORIAL, ...BATTLES]) {
    const all = [...battle.units, ...battle.reinforcements.flatMap((r) => r.units)];
    for (const side of new Set(all.map((u) => u.side))) {
      const mine = all.filter((u) => u.side === side);
      expect(listed(mine).map((u) => u.id).sort(), `${battle.id}, ${side}`).toEqual(mine.map((u) => u.id).sort());
    }
  }
});
