// The score sheet of the strategy tournament (scripts/crosstable.ts).
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { assumed, averages, outOfTen, picture, shareOf, sheet, together, type Scores } from '../scripts/crosstable';

const scores: Scores = { 'a b': { points: 15, games: 20 }, 'c a': { points: 5, games: 20 } };
const names = { a: 'First', b: 'Second', c: 'Third', d: 'Fourth' };

it('gives both sides of a pair, which add up to ten', () => {
  expect(outOfTen(scores, 'a', 'b')).toBe(7.5);
  expect(outOfTen(scores, 'b', 'a')).toBe(2.5);
  expect(outOfTen(scores, 'a', 'c')).toBe(7.5);
  expect(outOfTen(scores, 'b', 'c')).toBeUndefined();
});

it('puts two tournaments together, whichever way round a pair stands in them', () => {
  const both = together([scores, { 'b a': { points: 15, games: 20 }, 'b c': { points: 4, games: 10 } }]);
  expect(outOfTen(both, 'a', 'b')).toBe(5);
  expect(outOfTen(both, 'a', 'c')).toBe(7.5);
  expect(outOfTen(both, 'b', 'c')).toBe(4);
});

it('deals every pair out to one machine, and as evenly as it can', () => {
  const pairs = Array.from({ length: 23 }, (_, i) => i);
  const shares = Array.from({ length: 5 }, (_, i) => shareOf(pairs, `${i + 1}/5`));
  expect(shares.flat().sort((a, b) => a - b)).toEqual(pairs);
  expect(shares.map((s) => s.length)).toEqual([5, 5, 5, 4, 4]);
  for (const wrong of ['0/5', '6/5', '3', 'x/5']) expect(() => shareOf(pairs, wrong), wrong).toThrow('not a share');
});

it('has everybody on the sheet, the best first, half of the points against itself, and a mark in every gap', () => {
  const rows = sheet(names, scores, (a, b) => ([a, b].includes('d') ? 'ground' : a === b && a !== 'c' ? 'open' : 'defense')).split('\n').slice(2).map((r) => r.split('|').slice(1, -1).map((c) => c.trim()));
  // (the third only defends, so it would never meet itself, and what one takes from itself is in no average)
  expect(rows).toEqual([
    ['1', 'First', '5.0', '7.5', '7.5', 'G', '**7.5**'],
    ['2', 'Second', '2.5', '5.0', 'D', 'G', '**2.5**'],
    ['3', 'Third', '2.5', 'D', 'D', 'G', '**2.5**'],
    ['4', 'Fourth', 'G', 'G', 'G', 'G', ''],
  ]);
});

it('draws the same sheet in color: greener over 5, redder under it, and a color of its own for every mark', () => {
  const drawn = picture(sheet({ ...names, e: 'Fifth' }, { ...scores, 'b e': { points: 10, games: 20 } }, (a, b) => ([a, b].includes('d') ? 'ground' : [a, b].includes('c') && [a, b].includes('b') ? 'defense' : 'open')));
  const colorOf = (t: string) => [...drawn.matchAll(/fill="([^"]+)" stroke="#fff"\/><text[^>]*>([^<]*)</g)].find((m) => m[2] === t)?.[1];
  const [good, bad] = ['7.5', '2.5'].map((t) => colorOf(t)!.match(/\d+/g)!.map(Number));
  expect(good[1]).toBeGreaterThan(good[0]);
  expect(bad[0]).toBeGreaterThan(bad[1]);
  expect(new Set(['7.5', '2.5', '5.0', 'D', '?', undefined].map((k) => k && colorOf(k))).size).toBe(6);
  // whoever has met nobody is named under it, and not in it
  expect(drawn).toMatch(/Not in it yet \(1\):<\/text>\n<text[^>]*>Fourth</);
  expect(colorOf('G')).toBeUndefined();
});

it('splits the cells of one that both attacks and defends, and has it in one row', () => {
  const both = { a: 'First', n: 'None', g: 'None (defense)' };
  const drawn = picture(sheet(both, { 'a n': { points: 14, games: 20 }, 'a g': { points: 8, games: 20 }, 'n g': { points: 5, games: 20 } }));
  // the first one's cell against it, its own against the first, and it against itself
  const halves = [...drawn.matchAll(/font-size="10">([\d.]+)<\/text><text[^>]*text-anchor="end">([\d.]+)</g)].map((m) => [m[1], m[2]]);
  expect(halves).toEqual(expect.arrayContaining([['7.0', '4.0'], ['3.0', '6.0'], ['2.5', '7.5']]));
  expect(drawn).not.toContain('defense</tspan>');
});

it('has what one takes from itself by who moves first, once that is played, and in no average', () => {
  const played = together([{ ...scores, 'a a': { points: 6, games: 10 } }, { 'a a': { points: 8, games: 10 } }]);
  const table = sheet(names, played);
  expect(table).toContain('| First | 7.0 / 3.0 | 7.5 | 7.5 |');
  expect(table).toContain('**7.5**');
  const drawn = picture(table);
  expect(drawn).toMatch(/font-size="10">7\.0<\/text><text[^>]*text-anchor="end">3\.0</);
  expect(drawn).toContain('moves first');
});

it('says under the picture what the scores assume', () => {
  const drawn = picture(sheet(names, scores), assumed('plain', '20 games of each pair, version 1.2.3'));
  for (const says of ['Flat, open ground', 'Equal armies', 'version 1.2.3']) expect(drawn).toContain(says);
  expect(picture(sheet(names, scores))).not.toContain('assume');
  // every field that can be chosen on GitHub is described
  const fields = /options: \[([^\]]+)\]/.exec(readFileSync('.github/workflows/tournament.yml', 'utf8'))![1].split(', ');
  expect(fields).toContain('river');
  for (const f of fields) expect(assumed(f, '')[0], f).toMatch(/ground/);
});

it('says what each averages on every field, against attacks and against defenses, the defenses first', () => {
  const kinds = { a: 'First', b: 'Second', k: 'Keeper (defense)' };
  const plain: Scores = { 'a b': { points: 15, games: 20 }, 'a k': { points: 5, games: 20 } };
  expect(averages({ plain: sheet(kinds, plain), hills: sheet(kinds, { 'a b': { points: 2, games: 20 } }) }).split('\n').slice(2)).toEqual(['| Keeper (defense) | 7.5 |  |  |  |', '| Second | 2.5 |  | 9.0 |  |', '| First | 7.5 | 2.5 | 1.0 |  |']);
});

it('has the pictures and the averages in STRATEGIES.md made from the tables that are there', () => {
  const read = (file: string) => readFileSync(file, 'utf8').replaceAll('\r', '');
  const doc = read('STRATEGIES.md');
  const tables = Object.fromEntries([...doc.matchAll(/<!-- sheet (\w+) -->\n([\s\S]*?)\n<!-- \/sheet \1 -->/g)].map((m) => [m[1], m[2]]));
  expect(Object.keys(tables)).toContain('plain');
  // if this fails: npm run tournament -- --draw
  for (const [field, table] of Object.entries(tables)) {
    const played = new RegExp(`<!-- played ${field} -->\\s*([^<]*?)\\s*<!--`).exec(doc)?.[1];
    expect(played, field).toMatch(/^\d+ games of each pair, version \S/);
    expect(read(`docs/strategies-${field}.svg`), field).toBe(picture(table, assumed(field, played!)));
  }
  expect(doc).toContain(averages(tables));
});
