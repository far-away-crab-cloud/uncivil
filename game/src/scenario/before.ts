import type { Scenario } from '@core/engine/types';
import * as ancient from '../../../macedon/src/scenario/before';
import * as civil from '../../../uncivil/src/scenario/before';

export const battleBefore = (sc: Scenario, rules: number): Scenario => ancient.battleBefore(civil.battleBefore(sc, rules), rules);
export const waitingBefore = (sc: Scenario, rules: number): Scenario => civil.waitingBefore(sc, rules);
