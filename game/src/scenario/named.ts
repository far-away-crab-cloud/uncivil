import * as ancient from '../../../macedon/src/scenario/named';
import * as civil from '../../../uncivil/src/scenario/named';
import type { Scenario } from '@core/engine/types';
import { FIRST } from '@core/engine/sides';
import { isCivil } from '../era';

export type Named = civil.Named;
/** A text about a battle names people of its era. One about none is of the era that is being played or looked at. */
export const namedIn = (text: string, battle?: Scenario | null): Named[] => (isCivil(battle?.firstSide ?? FIRST) ? civil : ancient).namedIn(text, battle);
