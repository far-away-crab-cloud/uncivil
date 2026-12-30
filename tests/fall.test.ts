// A commander whose own brigade is destroyed or routed: those under them make a nerve check (src/engine/fall.ts; more of it in macedon/tests/fall.test.ts).

import { expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { fallsWith, shakenBy } from '../src/engine/fall';
import type { Scenario } from '../src/engine/types';
import { SIDES } from '../src/engine/sides';
import { field, the, u } from './field';

const [WE, THEY] = SIDES;
const setOut = (more: Partial<Scenario> = {}, seed = 1) => {
  const s = field(['........', '........', '........'], [u('gun', WE, 0, 1, 'infantry'), { ...u('own', THEY, 2, 1, 'infantry', 5), leader: 'Brig. Gen. Amos Reed' }, u('near', THEY, 4, 1), u('far', THEY, 7, 0), u('other', THEY, 5, 2)], {
    advanced: ['morale'],
    characters: [{ id: 'reed', name: 'Amos Reed', title: 'Brig. Gen.', side: THEY, units: ['own', 'near', 'far'] }],
    ...more,
  });
  s.rngState = seed * 7919;
  return s;
};

it('knows a commander by name behind a rank, and only those they lead are shaken', () => {
  const s = setOut();
  expect(fallsWith(s, the(s, 'own'))?.name).toBe('Amos Reed');
  expect(shakenBy(s, the(s, 'own')).map((v) => v.id)).toEqual(['near', 'far']);
  expect(shakenBy(s, the(s, 'other'))).toEqual([]);
});

it('routs those who saw it and pins those who heard, and changes nothing in a replay from before', () => {
  const seen = new Set<string>();
  for (let seed = 1; seed < 40; seed++) {
    const s = setOut({}, seed);
    const falls = performAction(s, { unitId: 'gun', to: { x: 0, y: 1 }, then: 'attack', targetId: 'own' }).falls!;
    expect(falls).toHaveLength(1);
    const [f] = falls;
    expect([...f.held, ...f.pinned, ...f.routed].sort()).toEqual(['far', 'near']);
    for (const id of f.routed) seen.add(`${id} runs`);
    for (const id of f.pinned) seen.add(`${id} is pinned`);
  }
  expect([...seen].sort()).toEqual(['far is pinned', 'near runs']);
  const s = setOut({ noFalls: true });
  expect(performAction(s, { unitId: 'gun', to: { x: 0, y: 1 }, then: 'attack', targetId: 'own' }).falls).toBeUndefined();
});
