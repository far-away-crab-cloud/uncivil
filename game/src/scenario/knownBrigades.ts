import * as ancient from '../../../macedon/src/scenario/knownBrigades';
import * as napoleon from '../../../napoleon/src/scenario/knownBrigades';
import * as civil from '../../../uncivil/src/scenario/knownBrigades';

export const KNOWN: Record<string, number> = { ...ancient.KNOWN, ...napoleon.KNOWN, ...civil.KNOWN };
