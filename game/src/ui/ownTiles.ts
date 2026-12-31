import { isCivil, isNapoleon, isSengoku } from '../era';
import * as ancient from '../../../macedon/src/ui/ownTiles';
import * as sengoku from '../../../sengoku/src/ui/ownTiles';

/** The sheets of tiles, by a name for whose they are. The ancients' houses of mud brick with flat roofs still stood in Palestine, so the Crusades have them too. */
export const OWN_TILES: Record<string, string> = { ...ancient.OWN_TILES, ...sengoku.OWN_TILES };
/** The one that the battles of these sides are drawn with: null for the engine's own. */
export const ownTilesOf = (firstSide: string): string | null => (isSengoku(firstSide) ? 'japan' : isCivil(firstSide) || isNapoleon(firstSide) ? null : 'ancient');
/** Whose horse fences are of posts and rails, where the engine draws telegraph wire. */
export const OWN_FENCES: readonly string[] = [...ancient.OWN_FENCES, ...sengoku.OWN_FENCES];
