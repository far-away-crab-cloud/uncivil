// Which era is being played, for what can't be asked by a side, a kind of unit or a battle.
import { FIRST } from '@core/engine/sides';
import { SIDES as CIVIL } from '../../uncivil/src/sides';

/** Whether a side is one of the Civil War's two. */
export const isCivil = (side: string): boolean => CIVIL.some((s) => s === side);

/** Of the two, the one that belongs to the era being played. */
export const ofEra = <T>(ancient: T, civil: T): T => (isCivil(FIRST) ? civil : ancient);
