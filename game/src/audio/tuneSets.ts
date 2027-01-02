import { ERAS as ANCIENT } from '../../../macedon/src/scenario/eras';
import { TUNE_SETS as ancient } from '../../../macedon/src/audio/tuneSets';
import * as crusades from '../../../crusades/src/audio/tunes';
import * as sengoku from '../../../sengoku/src/audio/tunes';
import * as napoleon from '../../../napoleon/src/audio/tunes';
import * as crusadesCrab from '../../../crusades/src/audio/crabTune';
import * as sengokuCrab from '../../../sengoku/src/audio/crabTune';
import * as napoleonCrab from '../../../napoleon/src/audio/crabTune';
import { ERAS as CRUSADES } from '../../../crusades/src/scenario/eras';
import { ERAS as SENGOKU } from '../../../sengoku/src/scenario/eras';
import { ERAS as NAPOLEON } from '../../../napoleon/src/scenario/eras';
import { TUNE_SETS as civil } from '../../../uncivil/src/audio/tuneSets';
import type { TuneSet } from '@core/audio/tune';
import { ofEra } from '../era';
import { CIVIL_WAR } from '../scenario/eras';

/** All the tunes of the game, and which eras each set is for: the ancient ones have one between them. */
export const TUNE_SETS: readonly { eras: readonly string[]; tunes: TuneSet }[] = [
  { eras: ANCIENT.map((e) => e.id), tunes: ancient[0].tunes },
  { eras: CRUSADES.map((e) => e.id), tunes: { ...crusades, ...crusadesCrab } },
  { eras: SENGOKU.map((e) => e.id), tunes: { ...sengoku, ...sengokuCrab } },
  { eras: NAPOLEON.map((e) => e.id), tunes: { ...napoleon, ...napoleonCrab } },
  { eras: [CIVIL_WAR], tunes: civil[0].tunes },
];

/** Of the fights heard far away on the menus, the share that is fought without guns (src/audio/farGuns.ts), and whether elephants are heard
 * in those: on the main menu from every era, elsewhere as in the era that is shown. */
export const farFights = (mainMenu: boolean) => ({ withoutGuns: mainMenu ? 0.25 : ofEra(1, 1, 0.5, 0, 0), elephants: mainMenu || ofEra(true, false, false, false, false) });
