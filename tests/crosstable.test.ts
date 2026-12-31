// The score sheet of the strategy tournament (scripts/crosstable.ts).
import { expect, it } from 'vitest';
import { outOfTen, shareOf, sheet, together, type Scores } from '../scripts/crosstable';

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

it('has everybody on the sheet, the best first, with a dash on the diagonal and a mark in every gap', () => {
  const rows = sheet(names, scores, (a, b) => ([a, b].includes('d') ? 'ground' : 'defense')).split('\n').slice(2).map((r) => r.split('|').slice(1, -1).map((c) => c.trim()));
  expect(rows).toEqual([
    ['1', 'First', '–', '7.5', '7.5', 'G', '**7.5**'],
    ['2', 'Second', '2.5', '–', 'D', 'G', '**2.5**'],
    ['3', 'Third', '2.5', 'D', '–', 'G', '**2.5**'],
    ['4', 'Fourth', 'G', 'G', 'G', '–', ''],
  ]);
});
