import * as ancient from '../../../macedon/src/scenario/climate';
import * as crusades from '../../../crusades/src/scenario/climate';
import * as sengoku from '../../../sengoku/src/scenario/climate';
import * as napoleon from '../../../napoleon/src/scenario/climate';
import * as civil from '../../../uncivil/src/scenario/climate';
import type { Scenario } from '@core/engine/types';
import { treeOf } from '../era';

/** The weather stations and their months are the Civil War's. */
export * from '../../../uncivil/src/scenario/climate';

export const withClimate = (sc: Scenario): Scenario => treeOf(sc.firstSide, ancient, crusades, sengoku, napoleon, civil).withClimate(sc);
