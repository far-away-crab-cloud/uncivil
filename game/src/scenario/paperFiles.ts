import * as ancient from '../../../macedon/src/scenario/paperFiles';
import * as crusades from '../../../crusades/src/scenario/paperFiles';
import * as sengoku from '../../../sengoku/src/scenario/paperFiles';
import * as napoleon from '../../../napoleon/src/scenario/paperFiles';
import * as civil from '../../../uncivil/src/scenario/paperFiles';

export const PAPER_FILES: Record<string, string> = { ...ancient.PAPER_FILES, ...crusades.PAPER_FILES, ...sengoku.PAPER_FILES, ...napoleon.PAPER_FILES, ...civil.PAPER_FILES };
