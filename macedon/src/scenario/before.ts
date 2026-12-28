// What a battle is before its first turn where a rule needs it otherwise. Gaugamela needs nothing.
import type { Scenario } from '@core/engine/types';

export const battleBefore = (sc: Scenario, _rules: number): Scenario => sc;
export const waitingBefore = (sc: Scenario, _rules: number): Scenario => sc;
