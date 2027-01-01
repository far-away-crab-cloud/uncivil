import * as ancient from '../../../macedon/src/ui/capitals';
import * as crusades from '../../../crusades/src/ui/capitals';
import * as sengoku from '../../../sengoku/src/ui/capitals';
import * as napoleon from '../../../napoleon/src/ui/capitals';
import * as civil from '../../../uncivil/src/ui/capitals';

export const CAPITALS: { name: string; at: [number, number]; side: string; about: string; peoples?: string[] }[] = [...ancient.CAPITALS, ...crusades.CAPITALS, ...sengoku.CAPITALS, ...napoleon.CAPITALS, ...civil.CAPITALS];
