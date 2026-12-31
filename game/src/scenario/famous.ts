import * as ancient from '../../../macedon/src/scenario/famous';
import * as crusades from '../../../crusades/src/scenario/famous';
import * as sengoku from '../../../sengoku/src/scenario/famous';
import * as napoleon from '../../../napoleon/src/scenario/famous';
import * as civil from '../../../uncivil/src/scenario/famous';

export const FAMOUS: typeof civil.FAMOUS = { ...ancient.FAMOUS, ...crusades.FAMOUS, ...sengoku.FAMOUS, ...napoleon.FAMOUS, ...civil.FAMOUS };
