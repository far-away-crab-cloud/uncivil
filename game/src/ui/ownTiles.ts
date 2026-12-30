import { isCivil, isNapoleon } from '../era';

/** The tiles of the ancients. The ground of the other eras is the engine's own. */
export { OWN_TILES } from '../../../macedon/src/ui/ownTiles';
/** Whether the battles of these sides are drawn with them. */
export const drawnWith = (firstSide: string): boolean => !isCivil(firstSide) && !isNapoleon(firstSide);
