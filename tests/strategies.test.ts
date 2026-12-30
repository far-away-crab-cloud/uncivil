// The strategies a commander can pick from (src/engine/strategies.ts), on open fields made for them.
import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { FOOT, kindsThat } from '../src/engine/kinds';
import { manhattan } from '../src/engine/rules';
import { otherSide, SIDE, SIDES } from '../src/engine/sides';
import type { GameState, Scenario, Side, UnitSpec } from '../src/engine/types';
import { orderLine, orderWord } from '../src/ui/orderWords';
import { ROSTER_ORDER } from '@setting/units';
import { field, the, u } from './field';

const [US, THEM] = SIDES;
// (of the war that the test runs with)
const RIDER = kindsThat('rides').find((k) => ROSTER_ORDER.includes(k))!;
const man = (id: string, side: Side, x: number, y: number) => u(id, side, x, y, FOOT);
const row = Array.from({ length: 13 }, () => '.'.repeat(24));
const hill = { id: 'hill', name: 'hill', x: 20, y: 6, owner: THEM, capturedBy: US };
const guard = (id: string, x: number, y: number): UnitSpec => ({ ...man(id, THEM, x, y), order: { kind: 'hold', radius: 0 } });
const foot = (x: number) => [0, 1, 2, 3, 4].map((i) => man(`f${i}`, US, x, 4 + i));
const riders = (x: number, y: number, n = 3) => [0, 1, 2].slice(0, n).map((i) => u(`r${i}`, US, x - i, y, RIDER));
/** His line across the way to the hill, and one unit on the hill. */
const line = (x: number) => [...[0, 1, 2, 3, 4].map((i) => guard(`g${i}`, x, 4 + i)), guard('last', 20, 6)];
const battle = (units: UnitSpec[], more: Partial<Scenario> = {}) => field(row, units, { objectives: [hill], turnLimit: 20, firstSide: US, routThreshold: { [US]: 0, [THEM]: 0 } as Record<Side, number>, ...more });
const design = (s: GameState) => {
  nextAIAction(s);
  return s.designs![s.active]!;
};
const turn = (s: GameState) => {
  for (let a = nextAIAction(s); a; a = nextAIAction(s)) performAction(s, a);
};
const flankers = (s: GameState) => Object.entries(design(s).tasks).filter(([, t]) => t.as === 'flank').map(([id]) => id).sort();

describe('Pin and flank', () => {
  it('is picked with enough foot and riders, who wait until the line is pinned', () => {
    const s = battle([...foot(3), ...riders(3, 11), ...line(14)]);
    expect(design(s).strategy).toEqual({ id: 'flank', go: false, since: 1 });
    expect(flankers(s)).toEqual(['r0', 'r1', 'r2']);
  });

  it('is not picked without enough of both, or with nobody on the place', () => {
    expect(design(battle([...foot(3), ...riders(3, 11, 2), ...line(14)])).strategy).toBeUndefined();
    expect(design(battle([...foot(3).slice(0, 3), ...riders(3, 11), ...line(14)])).strategy).toBeUndefined();
    expect(design(battle([...foot(3), ...riders(3, 11), ...line(14).slice(0, 5)])).strategy).toBeUndefined();
  });

  it('sends the riders round the line, together, once it is pinned', () => {
    const s = battle([...foot(13), ...riders(12, 11), ...line(14)]);
    expect(design(s).strategy).toEqual({ id: 'flank', go: true, since: 1 });
    const off = ['r0', 'r1', 'r2'].map((id) => manhattan(the(s, id), hill));
    turn(s);
    ['r0', 'r1', 'r2'].forEach((id, i) => expect(manhattan(the(s, id), hill), id).toBeLessThan(off[i]));
    expect(manhattan(the(s, 'r0'), the(s, 'r1'))).toBeLessThanOrEqual(3);
  });

  it('does not keep the riders waiting for ever', () => {
    const s = battle([...foot(3), ...riders(3, 11), ...line(14)]);
    s.designs = { [US]: { turn: 3, plan: 'take', main: 'hill', go: true, since: 1, sent: 0, tasks: {}, strategy: { id: 'flank', go: false, since: 1 } } };
    s.turn = 4;
    expect(design(s).strategy).toEqual({ id: 'flank', go: true, since: 1 });
  });

  it('goes on with one rider fewer', () => {
    const s = battle([...foot(3), ...riders(3, 11, 2), ...line(14)]);
    s.designs = { [US]: { turn: 1, plan: 'take', main: 'hill', go: true, since: 1, sent: 0, tasks: {}, strategy: { id: 'flank', go: true, since: 1 } } };
    s.turn = 2;
    expect(design(s).strategy).toEqual({ id: 'flank', go: true, since: 1 });
    expect(flankers(s)).toEqual(['r0', 'r1']);
  });

  it('is named in the orders of the commander', () => {
    const s = battle([...foot(3), ...riders(3, 11), ...line(14)]);
    const d = design(s);
    expect(orderLine(s, US, d)).toBe(`${SIDE[US].name} commander: ${d.go ? 'take' : 'gather for'} hill. Strategy: pin and flank (5 to attack, 3 to flank later)`);
    expect([orderWord(d, d.tasks.r0), orderWord({ ...d, strategy: { id: 'flank', go: true, since: 1 } }, d.tasks.r0)]).toEqual(['Gather', 'Flank']);
  });
});

describe('A commander who fights in person', () => {
  const king = (hp: number, more: UnitSpec[] = []) =>
    battle([u('king', US, 8, 6, RIDER, hp), ...more, ...[4, 5, 6, 7, 8].map((y) => man(`e${y}`, otherSide(US), 14, y))], {
      characters: [{ id: 'k', name: 'King', title: '', side: US, face: '', units: ['king'], inPerson: true }],
      objectives: [{ ...hill, x: 15 }],
    });
  const near = (s: GameState) => Math.min(...s.units.filter((v) => v.side === THEM).map((v) => manhattan(v, the(s, 'king'))));

  it('falls back when he is badly hurt', () => {
    const s = king(30);
    const before = near(s);
    turn(s);
    expect(near(s)).toBeGreaterThanOrEqual(before);
  });
});
