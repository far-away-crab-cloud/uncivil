// What a battle is before its first turn where a rule needs it otherwise.
import type { Scenario } from '@core/engine/types';

/** Before 1.20.0 the chariots of Porus were scythed ones: a replay from then has those. */
export const battleBefore = (sc: Scenario, rules: number): Scenario =>
  rules >= 53 ? sc : { ...sc, units: sc.units.map((u) => (u.type === 'bowchariot' ? { ...u, type: 'chariot' as const } : u)) };
export const waitingBefore = (sc: Scenario, _rules: number): Scenario => sc;
