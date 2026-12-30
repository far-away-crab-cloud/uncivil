// An attack from a hill on whoever stands lower beside it (RULES.md, Attacking downhill).
import { describe, expect, it } from 'vitest';
import { FOOT } from '../src/engine/kinds';
import { computeDamage, DOWNHILL } from '../src/engine/rules';
import { SIDES } from '../src/engine/sides';
import type { Scenario } from '../src/engine/types';
import { field, the, u } from './field';

const [US, THEM] = SIDES;
/** What the attacker at the left does to the one at the right, as a share of what it does on the flat to one on the same ground. */
const more = (from: string, to: string, extra: Partial<Scenario> = {}, back = false) => {
  const hit = (map: string) => {
    const s = field([map, '.'.repeat(map.length)], [u('a', US, 0, 0, FOOT), u('d', THEM, map.length - 1, 0, FOOT)], { firstSide: back ? THEM : US, ...extra });
    // (the fractions are rounded away only at the end: a big hit shows them best)
    return computeDamage(s, the(s, 'a'), 100, the(s, 'd'), 100, 9);
  };
  return hit(`${from}${to}`) / hit(`.${to}`);
};

describe('Attacking downhill', () => {
  it('does more damage to an enemy on the next tile who stands lower', () => {
    for (const low of ['.', 'f']) expect(more('h', low)).toBeCloseTo(1 + DOWNHILL, 1);
    expect(more('h', '.')).toBeGreaterThan(1);
  });

  it('does not to one on high ground as well, at a distance, in return fire, or in an old replay', () => {
    expect(more('h', 'h')).toBe(1);
    expect(more('h', 'W')).toBe(1);
    expect(more('h', '..')).toBe(1);
    expect(more('h', '.', {}, true)).toBe(1);
    expect(more('h', '.', { oldSlope: true })).toBe(1);
  });
});
