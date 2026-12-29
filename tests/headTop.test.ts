import { describe, expect, it } from 'vitest';
import { headTop } from '../src/ui/headTop';

const find = (rows: string[], least = 3) => headTop((x, y) => (rows[y][x] === '#' ? 255 : 0), rows[0].length, rows.length, least);

describe('the top of a figure', () => {
  it('is the middle of its head, wherever in the picture that is', () => {
    expect(find(['........', '....###.', '....###.', '########'])).toEqual({ x: 5.5, y: 1 });
    expect(find(['.....###', '########'])).toEqual({ x: 6.5, y: 0 });
  });
  it('is not the point of a spear that is held higher', () => {
    expect(find(['.#......', '..#.....', '...####.', '########'])).toEqual({ x: 5, y: 2 });
  });
  it('is nowhere in an empty picture', () => {
    expect(find(['....', '....'])).toBeNull();
  });
});
