// Acre: a camp around a city, an army around the camp, and a garrison with a gate.
import { expect, it } from 'vitest';
import { nextAIAction } from '@core/engine/ai';
import { performAction } from '@core/engine/actions';
import { createGame, endTurn, holdsAll, reachableTiles, STANDARD_RULES } from '@core/engine/rules';
import { enterEra } from '@core/engine/sides';
import { ACRE } from '../src/scenario/acre';

const outside = (u: { x: number; y: number }) => u.x > 6 || u.y < 6;

it('has a gate that the garrison can go out by, and nobody else in the wall can be passed', () => {
  const s = createGame(ACRE, 1);
  const u = s.units.find((v) => v.id === 's_haija')!;
  expect([...reachableTiles(s, u).values()].some(outside)).toBe(true);
  s.units = s.units.filter((v) => v.id === 's_garrison');
  s.units[0].x = 4;
  s.units[0].y = 10;
  expect([...reachableTiles(s, s.units[0]).values()].every((p) => !outside(p))).toBe(true);
});

it('keeps the garrison in until turn 4 when the computer leads it, and has it out soon after', () => {
  enterEra(ACRE.firstSide);
  const s = createGame({ ...ACRE, advanced: [...STANDARD_RULES] }, 1);
  const garrison = () => s.units.filter((u) => ['s_qaraqush', 's_haija', 's_garrison'].includes(u.id));
  while (!s.result && s.turn < 7) {
    for (let a = nextAIAction(s); a && !s.result; a = nextAIAction(s)) performAction(s, a);
    if (s.turn < 4) expect(garrison().some(outside), `turn ${s.turn}`).toBe(false);
    if (!s.result) endTurn(s);
  }
  expect(garrison().length === 0 || garrison().some(outside)).toBe(true);
});

it('is won by either army with the camp of the other', () => {
  for (const [id, side] of [['tent', 'crusader'], ['turon', 'ayyubid']] as const) {
    const s = createGame(ACRE, 1);
    Object.assign(s.objectives.find((o) => o.id === id)!, { owner: side, capturePoints: 0 });
    expect(holdsAll(s), id).toBe(side);
  }
});
