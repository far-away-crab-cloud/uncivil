import { isCivil, isNapoleon, isSengoku } from '../era';

/** The tiles of the ancients, whose houses of mud brick with flat roofs still stood in Palestine. The ground of the other eras is the engine's own. */
export { OWN_TILES } from '../../../macedon/src/ui/ownTiles';
/** Whether the battles of these sides are drawn with them. */
export const drawnWith = (firstSide: string): boolean => !isCivil(firstSide) && !isNapoleon(firstSide) && !isSengoku(firstSide);
