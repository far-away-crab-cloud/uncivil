import * as ancient from '../../../macedon/src/scenario/climate';
import * as civil from '../../../uncivil/src/scenario/climate';
import type { Scenario } from '@core/engine/types';
import { isCivil } from '../era';

/** The weather stations and their months, which random battles draw from, are the Civil War's. */
export * from '../../../uncivil/src/scenario/climate';

export const withClimate = (sc: Scenario): Scenario => (isCivil(sc.firstSide) ? civil : ancient).withClimate(sc);
