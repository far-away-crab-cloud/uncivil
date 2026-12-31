import * as ancient from '../../macedon/src/playerNames';
import * as crusades from '../../crusades/src/playerNames';
import * as sengoku from '../../sengoku/src/playerNames';
import * as napoleon from '../../napoleon/src/playerNames';
import * as civil from '../../uncivil/src/playerNames';

const all = (half: 0 | 1) => [...new Set([...ancient.PLAYER_NAMES[half], ...crusades.PLAYER_NAMES[half], ...sengoku.PLAYER_NAMES[half], ...napoleon.PLAYER_NAMES[half], ...civil.PLAYER_NAMES[half]])];

/** First and last halves of the random names, from all eras. */
export const PLAYER_NAMES: [string[], string[]] = [all(0), all(1)];
