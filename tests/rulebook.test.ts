import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CRAB_HP } from '../src/engine/crab';
import { computeDamage, createGame, STANDARD_RULES } from '../src/engine/rules';
import { TERRAIN } from '../src/engine/data';
import { BATTLES } from '@setting/scenario/index';
import { example, EXAMPLES, FACTS, TABLES } from './rulebook';

// RULES.md is where the rules are changed (see its end): when one of these fails, the code follows the file, unless it was the code that was meant to change
let RULES = readFileSync('RULES.md', 'utf8').replace(/\r\n/g, '\n');

const headed = (heading: string) => new RegExp(`^#+ (\\d+\\. )?${heading}$`, 'm');
/** The first table under a heading, a line for each row, however its columns are padded. */
function tableUnder(heading: string): string[] {
  const from = RULES.search(headed(heading));
  expect(from, `the heading "${heading}"`).toBeGreaterThan(-1);
  const lines = RULES.slice(from).split('\n');
  const start = lines.findIndex((l) => l.startsWith('|'));
  const rows = lines.slice(start);
  const end = rows.findIndex((l) => !l.startsWith('|'));
  return tidy(end < 0 ? rows : rows.slice(0, end));
}
const tidy = (rows: string[]) => rows.map((r) => r.trim().split('|').slice(1, -1).map((c) => c.trim().replace(/^:?-+:?$/, '---')).join(' | '));

describe('RULES.md and the game', () => {
  if (process.env.UPDATE_RULES) {
    let text = RULES;
    for (const [heading, make] of Object.entries(TABLES)) {
      const head = text.search(headed(heading));
      const from = text.indexOf('\n|', head) + 1;
      const end = from + /\n(?!\|)/.exec(text.slice(from))!.index;
      text = text.slice(0, from) + make() + text.slice(end);
    }
    writeFileSync('RULES.md', text);
    RULES = text;
  }

  it.each(Object.keys(TABLES))('agree on the table: %s', (heading) => {
    const code = tidy(TABLES[heading]().split('\n'));
    const book = tableUnder(heading);
    // the rows that differ, with both versions of each
    const rows = [...new Set([...book, ...code])].filter((r) => !book.includes(r) || !code.includes(r));
    expect(rows.map((r) => `${book.includes(r) ? 'RULES.md' : 'the code'}: ${r}`)).toEqual([]);
    expect(book).toEqual(code);
  });

  it.each([...FACTS, `It has ${CRAB_HP} health`])('agree that: %s', (fact) => {
    expect(RULES.includes(fact), `RULES.md no longer says "${fact}", which is what the code does`).toBe(true);
  });

  it.each(EXAMPLES.map((e) => [`${e.a} on ${e.d}: ${e.why}`, e] as const))('agree on the example of %s', (_, e) => {
    const s = createGame({ ...BATTLES.find((b) => b.id === 'antietam-1862')!, characters: [], advanced: [...STANDARD_RULES] }, 1);
    s.terrain = s.terrain.map((row) => row.map(() => e.on));
    expect(TERRAIN[e.on].defense).toBe(e.stars);
    const [a, d] = [s.units.find((u) => u.side === s.active)!, s.units.find((u) => u.side !== s.active)!];
    const from = 10 + (e.far ? 2 : 1);
    Object.assign(a, { type: e.a, x: from, y: 6, hp: e.hp, facing: 'w', quality: 0, began: { x: from + (e.more ? 3 : 0), y: 6 } });
    Object.assign(d, { type: e.d, x: 10, y: 6, hp: 100, facing: 'e', quality: 0 });
    s.units = [a, d];
    s.sky = { ...s.sky!, weather: 'clear' };
    // average luck is between the 4 and the 5 of 0 to 9
    const [least, most] = [4, 5].map((luck) => computeDamage(s, a, a.hp, d, d.hp, luck));
    expect(least).toBeLessThanOrEqual(Math.round(example(e)));
    expect(most).toBeGreaterThanOrEqual(Math.round(example(e)));
    expect(most - least).toBeLessThanOrEqual(1);
  });
});
