// The part of RULES.md about Napoleon's wars and the game: every table is the code's. When one fails after the file was edited, the code
// follows the file; after a change in the code, UPDATE_RULES=1 puts the new tables into the file.

import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AUSTERLITZ } from '../src/scenario/austerlitz';
import { HITS } from '../src/units';
import { TABLES } from './rulebook';

const FILE = 'RULES.md';
let rules = readFileSync(FILE, 'utf8').replace(/\r\n/g, '\n');

/** Where the first table under a heading begins and ends. */
function span(heading: string): [number, number] {
  const head = rules.search(new RegExp(`^#+ (\\d+\\. )?${heading}$`, 'm'));
  expect(head, `the heading "${heading}"`).toBeGreaterThan(-1);
  const from = rules.indexOf('\n|', head) + 1;
  return [from, from + /\n(?!\|)/.exec(rules.slice(from))!.index];
}

describe("The part of RULES.md about Napoleon's wars and the game", () => {
  if (process.env.UPDATE_RULES) {
    for (const [heading, table] of Object.entries(TABLES)) rules = rules.slice(0, span(heading)[0]) + table() + rules.slice(span(heading)[1]);
    writeFileSync(FILE, rules);
  }
  it.each(Object.keys(TABLES))('agree on the table: %s', (heading) => {
    expect(rules.slice(...span(heading)).split('\n')).toEqual(TABLES[heading]().split('\n'));
  });
  it.each([
    `cuirassiers do ${HITS.cuirassier.charge! * 100}% more damage, and all other cavalry ${HITS.dragoon.charge! * 100}%`,
    `Fog until turn ${AUSTERLITZ.dark!.until}: fire from more than 1 tile away does ${Math.round(AUSTERLITZ.dark!.cut * 100)}% less`,
  ])('agree that %s', (said) => {
    expect(HITS.hussar.charge).toBe(HITS.dragoon.charge);
    expect(HITS.cossack.charge).toBe(HITS.dragoon.charge);
    expect(rules).toContain(said);
  });
});
