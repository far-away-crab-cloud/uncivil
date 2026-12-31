import * as ancient from '../../../macedon/src/scenario/named';
import * as crusades from '../../../crusades/src/scenario/named';
import * as sengoku from '../../../sengoku/src/scenario/named';
import * as napoleon from '../../../napoleon/src/scenario/named';
import * as civil from '../../../uncivil/src/scenario/named';
import type { Scenario } from '@core/engine/types';
import { FIRST } from '@core/engine/sides';
import { treeOf } from '../era';

export type Named = civil.Named;
/** A text about a battle names people of its era. One about none is of the era that is being played or looked at. */
export const namedIn = (text: string, battle?: Scenario | null): Named[] => treeOf(battle?.firstSide ?? FIRST, ancient, crusades, sengoku, napoleon, civil).namedIn(text, battle);
