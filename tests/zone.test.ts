// An army cannot break while enough of it to win is away, or in the zone at the way off the map (RULES.md, 10).
import { describe, expect, it } from 'vitest';
import { FOOT } from '../src/engine/kinds';
import { canRout, checkVictory, exitZone, nearlyAway, ZONE } from '../src/engine/rules';
import { otherSide, SIDES } from '../src/engine/sides';
import type { Scenario, Side } from '../src/engine/types';
import { breakingPoint } from '../src/engine/why';
import { zoneLine } from '../src/war/nights';
import { field, the, u } from './field';

const [US, THEM] = SIDES;
const open = (w: number, h = 5) => Array.from({ length: h }, () => '.'.repeat(w));
const marks = { [US]: 0.5, [THEM]: 0.1 } as Record<Side, number>;

describe('an army on its way off the map', () => {
  /** Two of ours have to leave by the right edge, rows 1 to 2. One is a march from it, the other stands at `x`, and most of the army is gone. */
  const leaving = (x: number, more: Partial<Scenario> = {}) => {
    const s = field(open(12), [u('a', US, 9, 2, FOOT), u('b', US, x, 2, FOOT), u('lost', US, 0, 0, FOOT), u('lost2', US, 0, 1, FOOT), u('e', THEM, 0, 4, FOOT)], {
      objectives: [], exit: { side: US, x: 11, rows: [1, 2], need: 2, units: ['a', 'b'], what: 'The army' }, turnLimitWinner: THEM, routThreshold: marks, ...more,
    });
    for (const id of ['lost', 'lost2']) the(s, id).hp = 5;
    the(s, 'b').hp = 40;
    return s;
  };

  it('has a zone of 3 tiles around the way out', () => {
    const zone = exitZone(leaving(8).scenario);
    expect(ZONE).toBe(3);
    const has = (x: number, y: number) => zone.some((p) => p.x === x && p.y === y);
    expect([has(8, 1), has(8, 2), has(9, 3), has(11, 4)]).toEqual([true, true, true, true]);
    expect([has(7, 2), has(8, 3), has(8, 0)]).toEqual([false, false, false]);
  });

  it('does not break with enough units in the zone, and says why', () => {
    const s = leaving(8);
    expect(nearlyAway(s, US)).toBe(true);
    expect(canRout(s, US)).toBe(false);
    expect(breakingPoint(s, US)).toContain('Cannot break while 2 are away or in the dashed zone');
    checkVictory(s);
    expect(s.result ?? null).toBeNull();
  });

  it('breaks with one too few there, by a tile, by a rout or by a loss', () => {
    for (const change of ['far', 'routed', 'lost'] as const) {
      const s = leaving(change === 'far' ? 7 : 8);
      if (change === 'routed') the(s, 'b').routed = true;
      if (change === 'lost') s.units = s.units.filter((v) => v.id !== 'b');
      expect(nearlyAway(s, US), change).toBe(false);
      expect(canRout(s, US), change).toBe(true);
    }
    const s = leaving(7);
    checkVictory(s);
    expect(s.result).toMatchObject({ winner: THEM, reason: 'rout' });
  });

  it('counts those who are away, and only units that count', () => {
    const s = leaving(8);
    s.units = s.units.filter((v) => v.id !== 'b');
    s.escaped.push('b');
    expect(nearlyAway(s, US)).toBe(true);
    s.escaped = [];
    Object.assign(the(s, 'lost'), { x: 10, y: 2 });
    expect(nearlyAway(s, US)).toBe(false);
  });

  it('is only for the side that leaves, and not in a replay from before it', () => {
    expect(nearlyAway(leaving(8), THEM)).toBe(false);
    const old = leaving(8, { oldZone: true });
    expect(exitZone(old.scenario)).toEqual([]);
    checkVictory(old);
    expect(old.result).toMatchObject({ winner: THEM, reason: 'rout' });
  });

  it('is in the orders of both sides, and in none where nobody leaves', () => {
    const sc = leaving(8).scenario;
    expect(zoneLine(sc, US)).toMatch(/^Your army cannot break while at least 2 /);
    expect(zoneLine(sc, otherSide(US))).toMatch(/keep them out of it\.$/);
    expect(zoneLine({ ...sc, exit: undefined }, US)).toBeNull();
  });
});
