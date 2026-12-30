import * as ancient from '../../macedon/src/playerNames';
import * as civil from '../../uncivil/src/playerNames';

const both = (half: 0 | 1) => [...new Set([...ancient.PLAYER_NAMES[half], ...civil.PLAYER_NAMES[half]])];

/** First and last halves of the random names, from both eras. */
export const PLAYER_NAMES: [string[], string[]] = [both(0), both(1)];
