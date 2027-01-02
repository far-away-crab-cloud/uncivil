import * as crab from './crabTune';
import * as tunes from './tunes';
import type { TuneSet } from '@core/audio/tune';

/** The tunes of this war. A game of several wars has a set for each, and the eras that it is for. */
export const TUNE_SETS: readonly { eras: readonly string[]; tunes: TuneSet }[] = [{ eras: [], tunes: { ...tunes, ...crab } }];

/** Of the fights heard far away on the menus, the share that is fought without guns (src/audio/farGuns.ts), and whether elephants are heard in those. */
export const farFights = (_mainMenu: boolean) => ({ withoutGuns: 0, elephants: false });
