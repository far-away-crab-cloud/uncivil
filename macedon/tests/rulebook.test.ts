// macedon/RULES.md and the game: every table is the code's. When one fails after the file was edited, the code follows the file;
// after a change in the code, UPDATE_RULES=1 puts the new tables into the file.

import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { UNIT_STATS } from '@core/engine/data';
import { SYRACUSE } from '@setting/scenario/syracuse';
import { TYRE } from '@setting/scenario/tyre';
import { HITS } from '@setting/units';
import { HIT_LUCK, TOUGH } from '@core/engine/hits';
import { TABLES } from './rulebook';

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
