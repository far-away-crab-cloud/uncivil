// After an order that ends a unit's turn, the game goes to the nearest unit that still waits for one (nextToOrder).

import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextToOrder } from '../src/engine/rules';
import { field, the, u } from './field';

const open = (w: number, h = 5) => Array.from({ length: h }, () => '.'.repeat(w));
/** The Union to move: `a` at the left, `b` beside it, `c` far to the right, and the enemy further still. */
const line = () => field(open(16), [u('a', 'union', 1, 1), u('b', 'union', 2, 1), u('c', 'union', 9, 1), u('e', 'confederate', 15, 4)]);

describe('the unit that gets the next order', () => {
  it('is the nearest that still waits for one', () => {
    const s = line();
    expect(performAction(s, { unitId: 'a', to: { x: 1, y: 2 }, then: 'wait' }).ok).toBe(true);
    expect(nextToOrder(s, the(s, 'a'))?.id).toBe('b');
    expect(performAction(s, { unitId: 'b', to: { x: 2, y: 1 }, then: 'wait' }).ok).toBe(true);
    expect(nextToOrder(s, the(s, 'b'))?.id).toBe('c');
  });

  it('is the first in the list of several as near', () => {
    const s = field(open(9), [u('a', 'union', 4, 2), u('b', 'union', 6, 2), u('c', 'union', 2, 2), u('e', 'confederate', 8, 4)]);
    the(s, 'a').acted = true;
    expect(nextToOrder(s, the(s, 'a'))?.id).toBe('b');
  });

  it('is never one on guard, one that has had its order, or the enemy', () => {
    const s = line();
    the(s, 'b').guard = true;
    the(s, 'a').acted = true;
    expect(nextToOrder(s, the(s, 'a'))?.id).toBe('c');
    the(s, 'c').acted = true;
    expect(nextToOrder(s, the(s, 'a'))).toBeUndefined();
  });

  it('is nobody once the battle is over', () => {
    const s = line();
    s.result = { winner: 'union', reason: 'rout', detail: '' };
    expect(nextToOrder(s, { x: 0, y: 0 })).toBeUndefined();
  });
});
