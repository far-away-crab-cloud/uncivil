import * as ancient from '../../../macedon/src/scenario/realLosses';
import * as crusades from '../../../crusades/src/scenario/realLosses';
import * as napoleon from '../../../napoleon/src/scenario/realLosses';
import * as civil from '../../../uncivil/src/scenario/realLosses';

export const REAL: typeof civil.REAL = { ...ancient.REAL, ...crusades.REAL, ...napoleon.REAL, ...civil.REAL };
export const PAGES: typeof civil.PAGES = { ...ancient.PAGES, ...crusades.PAGES, ...napoleon.PAGES, ...civil.PAGES };
