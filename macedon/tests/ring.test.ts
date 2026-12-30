// The second wall behind a breach (src/engine/strategies.ts), at Tyre: only a city has a wall that can be broken down.

import { describe, expect, it } from 'vitest';
import { nextAIAction } from '@core/engine/ai';
import { createGame, manhattan } from '@core/engine/rules';
import { RING } from '@core/engine/strategies';
import type { GameState, Point } from '@core/engine/types';
import { TYRE } from '@setting/scenario/tyre';

const HOLE: Point = { x: 11, y: 2 };
/** Tyre with the wall at that tile battered down to so much, 0 for a breach. */
const siege = (left: number): GameState => {
  const s = createGame({ ...TYRE, advanced: [], map: TYRE.map.map((r, y) => (y === HOLE.y && !left ? `${r.slice(0, HOLE.x)}b${r.slice(HOLE.x + 1)}` : r)) }, 1);
  if (left) s.works = [{ ...HOLE, wall: left }] as GameState['works'];
  s.units = s.units.filter((u) => u.side === TYRE.walls!.side || manhattan(u, HOLE) > 3);
  s.active = TYRE.walls!.side!;
  return s;
};
const drawn = (s: GameState) => {
  nextAIAction(s);
  return s.designs![s.active]!;
};

describe('The second wall behind a breach', () => {
  it.each([[0, 'a breach'], [RING.soon, 'a wall about to fall']])('has men around the inside, with %i left: %s', (left) => {
    const s = siege(left);
    const d = drawn(s);
    expect(d.strategy?.id).toBe('ring');
    const sent = Object.entries(d.tasks).filter(([, t]) => t.as === 'back');
    expect(sent.length).toBeGreaterThan(0);
    expect(sent.length).toBeLessThanOrEqual(RING.each);
    for (const [id, t] of sent) {
      const [x, y] = t.place.split(',').map(Number);
      expect([Math.abs(x - HOLE.x) <= 1, y], id).toEqual([true, HOLE.y + 1]);
    }
    // whoever keeps the temple stays in it
    const at = s.objectives[0];
    expect(sent.map(([id]) => id)).not.toContain(s.units.find((u) => u.x === at.x && u.y === at.y)!.id);
  });

  it('is not for a wall that will stand, nor once an enemy is in the city', () => {
    expect(drawn(siege(RING.soon + 1)).strategy?.id).not.toBe('ring');
    const s = siege(0);
    const u = s.units.find((v) => v.side !== s.active && v.type === 'pike')!;
    Object.assign(u, { x: 10, y: 8 });
    expect(drawn(s).strategy?.id).not.toBe('ring');
  });
});
