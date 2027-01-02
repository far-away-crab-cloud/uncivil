// The names of the squares along the edge of the map (src/ui/squares.ts).
import { expect, it } from 'vitest';
import { edgeNames, squareOf } from '../src/ui/squares';
import { BATTLES } from '@setting/scenario/index';

it('names a square by its letter from the left and its number from the foot', () => {
  expect(squareOf({ x: 0, y: 14 }, 15)).toBe('A1');
  expect(squareOf({ x: 2, y: 5 }, 15)).toBe('C10');
  expect(squareOf({ x: 21, y: 0 }, 15)).toBe('V15');
});

it('writes letters along the foot and numbers up the left side, once each', () => {
  const names = edgeNames(3, 4);
  expect(names.map((n) => n.says).sort()).toEqual(['2', '3', '4', 'A1', 'B', 'C']);
  for (const { x, y, says } of names) expect(squareOf({ x, y }, 4)).toContain(says);
});

it('has letters enough for every map', () => {
  for (const b of BATTLES) expect(b.width, b.id).toBeLessThanOrEqual(26);
});
