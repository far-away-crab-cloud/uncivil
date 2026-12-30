import * as ancient from '../../../macedon/src/scenario/realLosses';
import * as civil from '../../../uncivil/src/scenario/realLosses';

export const REAL: typeof civil.REAL = { ...ancient.REAL, ...civil.REAL };
export const PAGES: typeof civil.PAGES = { ...ancient.PAGES, ...civil.PAGES };
