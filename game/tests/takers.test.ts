// Who can take an objective, in every era: everybody who fights on foot, and nobody on a horse.
import { describe, expect, it } from 'vitest';
import { isOverdue } from '@core/engine/ai';
import { UNIT_STATS } from '@core/engine/data';
import { canAny } from '@core/engine/kinds';
import { captureRate, createGame, objectiveAt, takesPlaces } from '@core/engine/rules';
import type { UnitType } from '@core/engine/types';
import { arenaBattle, arenaKinds, usualSetup } from '@core/war/arena';

const setup = usualSetup();
const at = (goal: 'flag' | 'destroy') => createGame(arenaBattle({ ...setup, armies: [{ ...setup.armies[0], goal }, { ...setup.armies[1], goal }] }, 0), 1);

describe('who can take an objective', () => {
  it('is everybody who fights on foot, also those who shoot or throw, and nobody else', () => {
    for (const k of arenaKinds()) expect([k, UNIT_STATS[k].canCapture]).toEqual([k, !canAny(k, 'rides', 'horses', 'oneCharge', 'frightensHorses') && !UNIT_STATS[k].guns]);
  });

  it('helps whoever stands on it, but not in a replay from before', () => {
    const s = at('flag');
    const flag = s.objectives.find((o) => o.capturedBy === s.active)!;
    const [one, two] = s.units.filter((u) => u.side === s.active);
    const shoots = (Object.keys(UNIT_STATS) as UnitType[]).filter((k) => UNIT_STATS[k].tookNone);
    expect(shoots.length).toBe(8);
    for (const u of s.units) if (u !== one && u !== two) u.hp = 0;
    s.units = [one, two];
    Object.assign(one, { x: flag.x, y: flag.y });
    Object.assign(two, { x: flag.x, y: flag.y + 1 });
    expect(objectiveAt(s, one.x, one.y)).toBe(flag);
    for (const k of shoots) {
      two.type = k;
      const old = { ...s, scenario: { ...s.scenario, oldTakers: true } };
      expect([k, takesPlaces(s, k), takesPlaces(old, k), captureRate(s, one) - captureRate(old, one)]).toEqual([k, true, false, 20]);
    }
  });
});

describe('a fight to the end', () => {
  it('has not gone on too long on its first turn, and has after the twentieth', () => {
    const s = at('destroy');
    expect([1, 20, 21].map((turn) => isOverdue({ ...s, turn }))).toEqual([false, false, true]);
    expect(isOverdue({ ...at('flag'), turn: 29 })).toBe(false);
  });
});
