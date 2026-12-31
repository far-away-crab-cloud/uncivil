import * as ancient from '../../../macedon/src/scenario/manners';
import * as crusades from '../../../crusades/src/scenario/manners';
import * as sengoku from '../../../sengoku/src/scenario/manners';
import * as napoleon from '../../../napoleon/src/scenario/manners';
import * as civil from '../../../uncivil/src/scenario/manners';

export const MANNERS: typeof civil.MANNERS = { ...ancient.MANNERS, ...crusades.MANNERS, ...sengoku.MANNERS, ...napoleon.MANNERS, ...civil.MANNERS };
