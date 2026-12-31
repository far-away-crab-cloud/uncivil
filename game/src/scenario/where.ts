import * as ancient from '../../../macedon/src/scenario/where';
import * as crusades from '../../../crusades/src/scenario/where';
import * as sengoku from '../../../sengoku/src/scenario/where';
import * as napoleon from '../../../napoleon/src/scenario/where';
import * as civil from '../../../uncivil/src/scenario/where';

export const BATTLE_PLACES: Record<string, [number, number]> = { ...ancient.BATTLE_PLACES, ...crusades.BATTLE_PLACES, ...sengoku.BATTLE_PLACES, ...napoleon.BATTLE_PLACES, ...civil.BATTLE_PLACES };
