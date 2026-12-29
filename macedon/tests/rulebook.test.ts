// macedon/RULES.md and the game: every table is the code's. When one fails after the file was edited, the code follows the file;
// after a change in the code, UPDATE_RULES=1 puts the new tables into the file.

import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TERRAIN, UNIT_STATS } from '@core/engine/data';
import { SYRACUSE } from '@setting/scenario/syracuse';
import { TYRE } from '@setting/scenario/tyre';
import { HITS } from '@setting/units';
import { HIT_LUCK, TOUGH } from '@core/engine/hits';
import { computeDamage, createGame, STANDARD_RULES } from '@core/engine/rules';
import { GAUGAMELA } from '@setting/scenario/gaugamela';
import { IN_BATTLE, inBattle, STEPS, stepped, TABLES } from './rulebook';

const FILE = 'macedon/RULES.md';
let rules = readFileSync(FILE, 'utf8').replace(/\r\n/g, '\n');

/** Where the first table under a heading begins and ends. */
function span(heading: string): [number, number] {
  const head = rules.search(new RegExp(`^#+ (\\d+\\. )?${heading}$`, 'm'));
  expect(head, `the heading "${heading}"`).toBeGreaterThan(-1);
  const from = rules.indexOf('\n|', head) + 1;
  const end = /\n(?!\|)/.exec(rules.slice(from))!.index;
  return [from, from + end];
}

describe('macedon/RULES.md and the game', () => {
  if (process.env.UPDATE_RULES) {
    for (const [heading, table] of Object.entries(TABLES)) rules = rules.slice(0, span(heading)[0]) + table() + rules.slice(span(heading)[1]);
    writeFileSync(FILE, rules);
  }
  it.each(Object.keys(TABLES))('agree on the table: %s', (heading) => {
    expect(rules.slice(...span(heading)).split('\n')).toEqual(TABLES[heading]().split('\n'));
  });
  it.each(IN_BATTLE.map((e) => [`${e.a} on ${e.d}: ${e.why}`, e] as const))('agree on the example of %s', (_, e) => {
    const s = createGame({ ...GAUGAMELA, characters: [], advanced: [...STANDARD_RULES] }, 1);
    s.terrain = s.terrain.map((row) => row.map(() => (e.stars ? ('woods' as const) : ('plain' as const))));
    if (e.stars) expect(TERRAIN.woods.defense).toBe(e.stars);
    const [a, d] = [s.units.find((u) => u.side === 'macedon')!, s.units.find((u) => u.side === 'persia')!];
    const from = 10 + (e.far ? 2 : 1);
    Object.assign(a, { type: e.a, x: from, y: 6, hp: e.health * 10, facing: 'w', began: { x: from + (e.more ? 3 : 0), y: 6 } });
    Object.assign(d, { type: e.d, x: 10, y: 6, hp: 100, facing: 'e' });
    s.units = [a, d];
    s.active = 'macedon';
    // average luck is between the 4 and the 5 of 0 to 9
    const [least, most] = [4, 5].map((luck) => computeDamage(s, a, a.hp, d, d.hp, luck));
    expect(least).toBeLessThanOrEqual(Math.round(inBattle(e)));
    expect(most).toBeGreaterThanOrEqual(Math.round(inBattle(e)));
    expect(most - least).toBeLessThanOrEqual(1);
  });
  it('agree on the attack that is shown step by step', () => {
    const s = createGame({ ...GAUGAMELA, characters: [], advanced: [...STANDARD_RULES] }, 1);
    s.terrain = s.terrain.map((row) => row.map(() => 'woods' as const));
    const a = s.units.find((u) => u.side === 'macedon')!;
    const d = s.units.find((u) => u.side === 'persia')!;
    Object.assign(a, { type: STEPS.a, x: 11, y: 6, hp: STEPS.health * 10, facing: 'w', began: { x: 11, y: 6 } });
    Object.assign(d, { type: STEPS.d, x: 10, y: 6, hp: 100, facing: 'n', faced: true });
    s.units = [a, d];
    s.active = 'macedon';
    const shown = Math.round(stepped().at(-1)![2]);
    expect([4, 5].map((luck) => computeDamage(s, a, a.hp, d, d.hp, luck))).toEqual([shown, shown]);
  });
  it('agree on the numbers in the text', () => {
    const { minRange, maxRange } = UNIT_STATS.engine;
    for (const fact of [
      `throws ${minRange} to ${maxRange} tiles`,
      `wall guards on it reach ${UNIT_STATS.garrison.maxRange}`,
      `At Tyre the wall has a strength of ${TYRE.walls!.strength}`,
      `at Syracuse ${SYRACUSE.walls!.strength}, and ${SYRACUSE.walls!.parts![0].strength} at the gate`,
      `Each point of toughness takes ${TOUGH * 100}% off`,
      `up to ${HIT_LUCK * 100}% more or less`,
      `takes ${HITS.ramship.exactly!.garrison} off them`,
    ])
      expect(rules, fact).toContain(fact);
  });
});
