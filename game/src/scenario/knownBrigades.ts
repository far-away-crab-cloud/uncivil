import * as ancient from '../../../macedon/src/scenario/knownBrigades';
import * as crusades from '../../../crusades/src/scenario/knownBrigades';
import * as sengoku from '../../../sengoku/src/scenario/knownBrigades';
import * as napoleon from '../../../napoleon/src/scenario/knownBrigades';
import * as civil from '../../../uncivil/src/scenario/knownBrigades';

export const QUALITY: Record<string, number> = { ...ancient.QUALITY, ...crusades.QUALITY, ...sengoku.QUALITY, ...napoleon.QUALITY, ...civil.QUALITY };
