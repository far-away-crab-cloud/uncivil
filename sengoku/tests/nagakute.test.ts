// Nagakute: what is its own. What every battle of these wars has to have is checked in okehazama.test.ts.

import { expect, it } from 'vitest';
import { createGame, holdsAll } from '@core/engine/rules';
import { NAGAKUTE } from '../src/scenario/nagakute';

const taken = (...ids: string[]) => {
  const s = createGame(NAGAKUTE, 1);
  for (const o of s.objectives) if (ids.includes(o.id)) Object.assign(o, { owner: o.capturedBy, capturePoints: 0 });
  return holdsAll(s);
};

it('gives the column the battle for the castle and the hill, and Ieyasu for Nagakute', () => {
  expect(taken('iwasaki')).toBe(null);
  expect(taken('fujigane')).toBe(null);
  expect(taken('iwasaki', 'fujigane')).toBe('warlord');
  expect(taken('nagakute')).toBe('unifier');
});

it('has the end of the column at breakfast, and nobody else', () => {
  const rear = NAGAKUTE.characters.find((c) => c.id === 'hidetsugu')!.units!;
  expect([...NAGAKUTE.unready!.units].sort()).toEqual([...rear].sort());
  expect(NAGAKUTE.unready).toMatchObject({ from: 1, until: 1 });
});
