// Hattin, and the thirst it turns on (src/engine/thirst.ts).
import { expect, it } from 'vitest';
import { computeDamage, createGame, endTurn, holdsAll } from '@core/engine/rules';
import { moraleMods } from '@core/engine/morale';
import { drinksAt, PARCHED_AT, thirstOf } from '@core/engine/thirst';
import type { GameState } from '@core/engine/types';
import { unitRow } from '@core/ui/unitRow';
import { ARSUF } from '../src/scenario/arsuf';
import { HATTIN } from '../src/scenario/hattin';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id)!;
/** A battle with this unit alone, and somebody of the other side far off. */
function alone(id: string, x: number, y: number) {
  const s = createGame(HATTIN, 1);
  const u = unit(s, id);
  s.units = s.units.filter((v) => v.id === id || v.id === 's_tiberias');
  Object.assign(u, { x, y });
  s.fielded = { crusader: 100, ayyubid: 100 } as never; // or an army of one has broken already
  return { s, u };
}
const round = (s: GameState) => { endTurn(s); endTurn(s); };

it('has one army thirsty from the start, and the other not', () => {
  const s = createGame(HATTIN, 1);
  expect(s.units.filter((u) => u.side === 'crusader').every((u) => thirstOf(u) === 1)).toBe(true);
  expect(s.units.some((u) => u.side === 'ayyubid' && thirstOf(u))).toBe(false);
  expect(createGame(ARSUF, 1).units.some((u) => thirstOf(u))).toBe(false);
});

it('makes a unit parched after some turns, which costs it Nerve and damage', () => {
  const { s, u } = alone('c_raynald', 4, 8);
  const foe = unit(s, 's_tiberias');
  const hits = () => computeDamage(s, u, 100, { ...foe, x: 5, y: 8 }, 100, 4.5);
  const nerve = () => moraleMods(s, u, 0.2).find((m) => /thirsty|parched/.test(m.why))?.n;
  const [thirsty, before] = [hits(), nerve()];
  for (let i = 1; i < PARCHED_AT; i++) round(s);
  expect(s.turn).toBe(PARCHED_AT);
  expect([thirstOf(u), before, nerve()]).toEqual([2, -1, -2]);
  expect(hits()).toBeLessThan(thirsty);
  expect(unitRow(s, u).notes.join()).toContain('Parched');
  delete u.dry;
  expect(hits()).toBeGreaterThan(thirsty);
});

it('ends for a unit that begins its turn beside water, and begins again when it has left', () => {
  const { s, u } = alone('c_raynald', 12, 3); // under the brook
  expect([drinksAt(s, u), drinksAt(s, { x: 12, y: 6 })]).toEqual([true, false]);
  round(s);
  expect(thirstOf(u)).toBe(0);
  Object.assign(u, { x: 12, y: 6 });
  round(s);
  expect(thirstOf(u)).toBe(1);
});

it('is won by the Crusaders with either place that has water', () => {
  for (const id of ['springs', 'tiberias']) {
    const s = createGame(HATTIN, 1);
    const place = s.objectives.find((o) => o.id === id)!;
    expect(drinksAt(s, place), id).toBe(true);
    Object.assign(place, { owner: 'crusader', capturePoints: 0 });
    expect(holdsAll(s), id).toBe('crusader');
  }
});
