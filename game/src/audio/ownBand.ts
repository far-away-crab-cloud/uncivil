import type { TuneDef } from '@core/audio/tune';
import { ownBand as ancient } from '../../../macedon/src/audio/ownBand';
import { ownBand as sengoku } from '../../../sengoku/src/audio/ownBand';

/** The ancient band, or the one with the koto for the tunes that ask for it. */
export const ownBand = (def: TuneDef) => (def.band?.startsWith('koto') ? sengoku(def) : ancient(def));
