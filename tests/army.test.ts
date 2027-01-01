// The commander gives out the tiles and the targets for the whole army at once (src/engine/army.ts), and nobody stands about without a reason.
import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { isIdle, nextAIAction } from '../src/engine/ai';
import { type Candidate, choiceKey, type Choices, giveOut, pairUp } from '../src/engine/army';
import { ROSTER_ORDER } from '@setting/units';
import { UNIT_STATS } from '../src/engine/data';
import { FOOT } from '../src/engine/kinds';
import { isShooter } from '../src/engine/hits';
import { otherSide, SIDES } from '../src/engine/sides';
import type { GameState, UnitType } from '../src/engine/types';
import { field, the, u } from './field';

const open = (w: number, h = 7) => Array.from({ length: h }, () => '.'.repeat(w));
const [US, THEM] = SIDES;

/** The best sum there is, by trying everything. */
function most(worth: number[][], row = 0, used = new Set<number>()): number {
  if (row === worth.length) return 0;
  let best = -Infinity;
  for (let j = 0; j < worth[row].length; j++) {
    if (used.has(j)) continue;
    used.add(j);
    best = Math.max(best, worth[row][j] + most(worth, row + 1, used));
    used.delete(j);
  }
  return best;
}

describe('Giving out tiles', () => {
  it('finds the best for all of them together, and gives nothing to two', () => {
    let seed = 7;
    const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let n = 0; n < 60; n++) {
      const [rows, columns] = [1 + (n % 5), 5 + (n % 3)];
      const worth = Array.from({ length: rows }, () => Array.from({ length: columns }, () => Math.round(next() * 200 - 100) / 10));
      const got = pairUp(worth);
      expect(new Set(got).size).toBe(rows);
      expect(got.reduce((sum, j, i) => sum + worth[i][j], 0)).toBeCloseTo(most(worth), 6);
    }
  });

  const choices = (id: string, ...list: [x: number, score: number, target?: string][]): Choices =>
    new Map(list.map(([x, score, targetId]): [string, Candidate] => {
      const action = { unitId: id, to: { x, y: 0 }, then: targetId ? ('attack' as const) : ('wait' as const), ...(targetId ? { targetId } : {}) };
      return [choiceKey(action), { action, score }];
    }));

  it('leaves a tile to the one who has no other, though somebody else likes it better', () => {
    const s = field(open(12), [u('a', US, 0, 0), u('b', US, 1, 0), u('e', THEM, 9, 0)]);
    const given = giveOut(s, [{ u: the(s, 'a'), choices: choices('a', [5, 10], [4, 9]) }, { u: the(s, 'b'), choices: choices('b', [5, 8], [1, 0]) }]);
    expect([given.get('a')!.action.to.x, given.get('b')!.action.to.x]).toEqual([4, 5]);
  });

  it('sends no more for an enemy than it takes', () => {
    const s = field(open(12), [u('a', US, 3, 0), u('b', US, 5, 0), u('e', THEM, 4, 0, FOOT, 1)]);
    const army = ['a', 'b'].map((id) => ({ u: the(s, id), choices: choices(id, [the(s, id).x, 10, 'e'], [the(s, id).x, 1]) }));
    expect([...giveOut(s, army).values()].map((c) => c.action.then).sort()).toEqual(['attack', 'wait']);
    // and the one who is to be kept free is
    expect(giveOut(s, army, the(s, 'a')).get('a')!.action.then).toBe('wait');
    expect(giveOut(s, army, the(s, 'b')).get('b')!.action.then).toBe('wait');
  });
});

describe.each(SIDES)('Standing about, the computer as %s', (side) => {
  const turn = (s: GameState) => {
    const idle: string[] = [];
    for (let a = nextAIAction(s); a; a = nextAIAction(s)) {
      if (isIdle(s, the(s, a.unitId), a)) idle.push(a.unitId);
      if (!performAction(s, a).ok) break;
    }
    return idle;
  };
  const kinds = ROSTER_ORDER.filter((k): k is UnitType => k === FOOT || (isShooter(k) && !UNIT_STATS[k].guns && isFinite(UNIT_STATS[k].move) && UNIT_STATS[k].move > 0));

  it.each(kinds)('a %s with nobody near and nothing to wait for is sent for the enemy', (kind) => {
    const foe = otherSide(side);
    const s = field(open(20), [u('a', side, 2, 3, kind), { ...u('e', foe, 12, 3), order: { kind: 'hold', radius: 0 } }]);
    Object.assign(s, { active: side, computer: side, difficulty: 'normal' });
    for (let n = 0; n < 3 && !s.result; n++) {
      expect(turn(s)).toEqual([]);
      for (const x of s.units) x.moved = x.acted = false;
      s.turn++;
    }
    const e = s.units.find((x) => x.id === 'e');
    if (e && !s.result) expect(Math.abs(the(s, 'a').x - e.x)).toBeLessThan(8);
  });

  it('whoever has a post to keep stays', () => {
    const s = field(open(20), [{ ...u('a', side, 2, 3), order: { kind: 'hold', radius: 0 } }, u('e', otherSide(side), 14, 3)]);
    Object.assign(s, { active: side, computer: side });
    turn(s);
    expect([the(s, 'a').x, the(s, 'a').y]).toEqual([2, 3]);
  });
});
