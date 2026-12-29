// Attack move with troops who shoot, and who shoot only where they stand (src/engine/attackMove.ts).
import { expect, it } from 'vitest';
import { engage } from '@core/engine/attackMove';
import { performAction } from '@core/engine/actions';
import { attackRange, createGame, endTurn, getUnit, manhattan, STANDARD_RULES } from '@core/engine/rules';
import type { UnitType } from '@core/engine/types';
import { GAUGAMELA } from '@setting/scenario/gaugamela';

/** One unit and one enemy on open ground, that many tiles apart. */
const pair = (type: UnitType, apart: number) => {
  const s = createGame({ ...GAUGAMELA, routThreshold: { macedon: 0, persia: 0 }, heart: undefined, advanced: [...STANDARD_RULES] }, 331);
  s.terrain = s.terrain.map((row) => row.map(() => 'plain' as const));
  const [a, d] = [s.units.find((u) => u.side === 'macedon')!, s.units.find((u) => u.side === 'persia')!];
  Object.assign(a, { type, x: 2, y: 6, hp: 100 });
  Object.assign(d, { type: 'levy', x: 2 + apart, y: 6, hp: 100 });
  s.units = [a, d];
  s.active = 'macedon';
  return { s, a, d };
};

it.each(['archer', 'javelin', 'slinger', 'horsearcher'] as const)('%s come into range and no nearer', (type) => {
  const { s, a, d } = pair(type, 6);
  const act = engage(s, a, [{ x: 18, y: 6 }])!;
  expect(act).not.toBeNull();
  expect(manhattan(act.to, d)).toBe(attackRange(s, a, a).max);
});

it('hoplites go up to him and strike, turn after turn', () => {
  const { s, a, d } = pair('hoplite', 6);
  let struck = 0;
  for (let i = 0; i < 4 && !s.result && getUnit(s, d.id) && getUnit(s, a.id); i++) {
    const act = engage(s, a, [{ x: 18, y: 6 }]);
    if (act) struck += performAction(s, act).attack ? 1 : 0;
    endTurn(s);
    endTurn(s);
  }
  expect(struck).toBeGreaterThan(1);
});
