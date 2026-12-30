import * as ancient from '../../../macedon/src/scenario/openings';
import * as civil from '../../../uncivil/src/scenario/openings';

export type { Column, Extra, Place, Shot } from '../../../uncivil/src/scenario/openings';
export const OPENINGS: typeof civil.OPENINGS = { ...ancient.OPENINGS, ...civil.OPENINGS };
export const HANDOVERS: typeof civil.HANDOVERS = { ...ancient.HANDOVERS, ...civil.HANDOVERS };
