// Orders to several units at once (engine/group.ts): each does what it can, and one that cannot keeps its action.
import { expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { attackOrder, formation, groupAttack, groupMarch, groupMove, groupTargets, joins, marchOrder, unitsInBox } from '../src/engine/group';
import { manhattan } from '../src/engine/rules';
import { SIDES } from '../src/engine/sides';
import type { UnitSpec } from '../src/engine/types';
import { field, the, u } from './field';

const [WE, THEY] = SIDES;
const open = (w: number, h = 7) => Array.from({ length: h }, () => '.'.repeat(w));
const setOut = (map: string[], units: UnitSpec[]) => field(map, units, { advanced: [] });
const row = (...ys: number[]) => ys.map((y) => u(`m${y}`, WE, 1, y));
const far = u('foe', THEY, 19, 6);

it('a box takes in our units it covers the middle of, whichever way it was drawn, and nobody who has acted', () => {
  const s = setOut(open(20), [...row(1, 2, 3, 5), u('foe', THEY, 2, 2)]);
  the(s, 'm3').acted = true;
  const ids = (a: [number, number], b: [number, number]) => unitsInBox(s, { x: a[0], y: a[1] }, { x: b[0], y: b[1] }).map((v) => v.id);
  expect(ids([0, 0], [4, 5])).toEqual(['m1', 'm2']);
  expect(ids([4, 5], [0, 0])).toEqual(['m1', 'm2']);
  expect(ids([0, 0], [1.2, 5])).toEqual([]);
});

it('those who can attack do, and the others keep their action', () => {
  const s = setOut(open(20), [...row(1, 2), u('late', WE, 0, 6, 'artillery'), u('foe', THEY, 3, 1), u('foe2', THEY, 19, 6)]);
  const [m1, late] = [the(s, 'm1'), the(s, 'late')];
  expect(groupTargets(s, s.units.filter((v) => v.side === WE), false).get('foe')).toBe(2);
  const act = groupAttack(s, m1, false, 'foe')!;
  expect(act).toMatchObject({ then: 'attack', targetId: 'foe' });
  performAction(s, act);
  expect(joins(s, m1)).toBe(false);
  expect(groupAttack(s, late, false, 'foe')).toBeNull();
  expect(joins(s, late)).toBe(true);
});

it('a ranged attack is only for those who can hit from a distance, and they go first in any attack', () => {
  const s = setOut(open(20), [u('riders', WE, 1, 1, 'cavalry'), u('gun', WE, 1, 3, 'artillery'), u('foe', THEY, 3, 3)]);
  const [riders, gun, foe] = [the(s, 'riders'), the(s, 'gun'), the(s, 'foe')];
  expect(groupAttack(s, riders, true)).toBeNull();
  const act = groupAttack(s, gun, true)!;
  expect(act.targetId).toBe('foe');
  expect(manhattan(act.to, foe)).toBeGreaterThan(1);
  expect(attackOrder(s, [riders, gun]).map((v) => v.id)).toEqual(['gun', 'riders']);
});

it('with nobody named, each attacks an enemy it can get at', () => {
  const s = setOut(open(20), [u('a', WE, 1, 0), u('b', WE, 15, 6), u('x', THEY, 3, 0), u('y', THEY, 17, 6)]);
  expect(groupAttack(s, the(s, 'a'), false)?.targetId).toBe('x');
  expect(groupAttack(s, the(s, 'b'), false)?.targetId).toBe('y');
});

it('they march side by side, with the one in the middle on the place that was clicked', () => {
  const s = setOut(open(20), [...row(2, 3, 4), far]);
  const goals = formation(s, s.units.filter((v) => v.side === WE), { x: 6, y: 3 });
  expect(Object.fromEntries(goals)).toEqual({ m2: { x: 6, y: 2 }, m3: { x: 6, y: 3 }, m4: { x: 6, y: 4 } });
});

it('nobody is sent into the water, off the map, or to a place that is taken', () => {
  const s = setOut(['....................', '......ww............', '....................', '....................'], [...row(0, 1, 2), u('there', WE, 6, 0), u('foe', THEY, 19, 3)]);
  const goals = formation(s, ['m0', 'm1', 'm2'].map((id) => the(s, id)), { x: 6, y: 0 });
  const spots = [...goals.values()].map((p) => `${p.x},${p.y}`);
  expect(new Set(spots).size).toBe(3);
  for (const bad of ['6,1', '7,1', '6,0']) expect(spots).not.toContain(bad);
});

it('those in front go first, so that a column can move up by less than its own length', () => {
  const s = setOut(open(20), [u('a', WE, 1, 3), u('b', WE, 2, 3), u('c', WE, 3, 3), far]);
  const units = s.units.filter((v) => v.side === WE);
  const goals = formation(s, units, { x: 3, y: 3 });
  const order = marchOrder(units, goals);
  expect(order.map((v) => v.id)).toEqual(['c', 'b', 'a']);
  for (const v of order) performAction(s, groupMarch(s, v, goals.get(v.id)!, false)!.action!);
  expect(units.map((v) => v.x)).toEqual([2, 3, 4]);
});

it('one with too far to go for one turn marches on, and one that is there already gets no order', () => {
  const s = setOut(open(20), [...row(3), u('foe', THEY, 19, 6)]);
  const me = the(s, 'm3');
  const step = groupMarch(s, me, { x: 15, y: 3 }, false)!;
  expect(step.action!.to.x).toBeGreaterThan(1);
  expect(step.march).toEqual([{ x: 15, y: 3 }]);
  expect(groupMarch(s, me, { x: 1, y: 3 }, false)).toBeNull();
  // an attack move goes for an enemy near the way
  Object.assign(the(s, 'foe'), { x: 3, y: 3 });
  expect(groupMarch(s, me, { x: 15, y: 3 }, true)!.action).toMatchObject({ then: 'attack', targetId: 'foe' });
});

it('move takes a unit as far as it gets this turn, past an enemy near the way, and leaves no march behind', () => {
  const s = setOut(open(20), [...row(3), u('foe', THEY, 4, 6)]);
  const me = the(s, 'm3');
  const action = groupMove(s, me, { x: 15, y: 3 })!;
  expect(action).toMatchObject({ unitId: 'm3', then: 'wait' });
  performAction(s, action);
  expect(me.x).toBeGreaterThan(1);
  expect([me.march, me.acted]).toEqual([undefined, true]);
  expect(groupMove(s, me, { x: 15, y: 3 })).toBeNull();
});
