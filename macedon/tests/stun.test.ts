// Stones and rams stun whoever they hit hard and do not destroy, as guns do in the other game (stunChance in src/engine/rules.ts).

import { expect, it } from 'vitest';
import { createGame, stunChance } from '@core/engine/rules';
import type { Scenario, Unit, UnitType } from '@core/engine/types';
import { BATTLES } from '@setting/scenario/index';
import { SIDES } from '@core/engine/sides';

const [WE, THEY] = SIDES;
const chance = (by: UnitType, on: UnitType, damage: number, more: Partial<Scenario> = {}) => {
  const s = createGame({ ...BATTLES[0], ...more }, 1);
  const unit = (side: (typeof SIDES)[number], type: UnitType): Unit => ({ ...s.units[0], side, type, hp: 100 });
  return stunChance(s, unit(WE, by), unit(THEY, on), damage);
};

it('is as likely as the share of its health the unit lost, from 20% on', () => {
  expect([chance('engine', 'hoplite', 70), chance('engine', 'hoplite', 19), chance('ramship', 'garrison', 75)]).toEqual([0.7, 0, 0.75]);
});

it('is for siege engines and siege ships alone, and not against ships or engines', () => {
  expect([chance('archer', 'hoplite', 70), chance('elephant', 'hoplite', 70), chance('galley', 'garrison', 70)]).toEqual([0, 0, 0]);
  expect([chance('engine', 'galley', 70), chance('engine', 'engine', 70)]).toEqual([0, 0]);
});

it('did not happen in a replay from before 1.28.0', () => {
  expect(chance('engine', 'hoplite', 70, { oldPace: true })).toBe(0);
});
