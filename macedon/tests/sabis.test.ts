// The Sabis: what is its own. What every battle of these wars has to have is checked in the other tests.
import { expect, it } from 'vitest';
import { createGame, holdsAll, manhattan, terrainAt } from '@core/engine/rules';
import { TERRAIN } from '../src/units';
import { DIGGING, SABIS } from '../src/scenario/sabis';

const taken = (...ids: string[]) => {
  const s = createGame(SABIS, 1);
  for (const o of s.objectives) if (ids.includes(o.id)) Object.assign(o, { owner: o.capturedBy, capturePoints: 0 });
  return holdsAll(s);
};

it('is not lost with the camp, which the Nervii did take, but with the camp and the baggage', () => {
  expect(taken('camp')).toBeNull();
  expect(taken('baggage')).toBeNull();
  expect(taken('camp', 'baggage')).toBe('persia');
});

it('begins with the Belgae, and four of the legions still digging', () => {
  const s = createGame(SABIS, 1);
  expect(s.active).toBe('persia');
  expect(new Set(DIGGING.map((id) => s.units.find((u) => u.id === id)!.name.split(' ')[0]))).toEqual(new Set(['Seventh', 'Eighth', 'Eleventh', 'Twelfth']));
  // some of them are within reach at once
  const nervii = s.units.filter((u) => u.side === 'persia' && u.type === 'warband');
  expect(DIGGING.some((id) => nervii.some((n) => manhattan(n, s.units.find((u) => u.id === id)!) <= 4))).toBe(true);
});

it('has the two newest legions come up behind the baggage', () => {
  const [rear] = SABIS.reinforcements;
  expect(rear.side).toBe('macedon');
  expect(new Set(rear.units.map((u) => u.name.split(' ')[0]))).toEqual(new Set(['Thirteenth', 'Fourteenth']));
  expect(rear.units.every((u) => u.x === 0 && SABIS.quality![u.id] < 0)).toBe(true);
});

it('has a river that can be waded anywhere, and hedges that no horse gets through', () => {
  const s = createGame(SABIS, 1);
  for (let y = 0; y < SABIS.height; y++) expect(Array.from({ length: SABIS.width }, (_, x) => terrainAt(s, x, y)), `row ${y}`).toContain('ford');
  expect(TERRAIN.ford.cost.warband).toBeLessThan(9);
  expect(TERRAIN.wire.cost.lancer).toBeGreaterThan(9);
  expect(TERRAIN.wire.cost.cohort).toBeLessThan(9);
});
