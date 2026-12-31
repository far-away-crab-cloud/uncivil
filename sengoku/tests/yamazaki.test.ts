// Yamazaki: what is its own. What every battle of these wars has to have is checked in okehazama.test.ts.

import { expect, it } from 'vitest';
import { createGame, holdsAll, unitAt } from '@core/engine/rules';
import { YAMAZAKI } from '../src/scenario/yamazaki';

const taken = (...ids: string[]) => {
  const s = createGame(YAMAZAKI, 1);
  for (const o of s.objectives) if (ids.includes(o.id)) Object.assign(o, { owner: o.capturedBy, capturePoints: 0 });
  return holdsAll(s);
};

it('gives the Akechi the battle for the village and the mountain, and the Hashiba for the mound', () => {
  expect(taken('yamazaki')).toBe(null);
  expect(taken('tennozan')).toBe(null);
  expect(taken('yamazaki', 'tennozan')).toBe('warlord');
  expect(taken('gobozuka')).toBe('unifier');
});

it('begins with nobody on the mountain', () => {
  const s = createGame(YAMAZAKI, 1);
  const top = s.objectives.find((o) => o.id === 'tennozan')!;
  expect(unitAt(s, top.x, top.y)).toBeFalsy();
});
