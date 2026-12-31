// Which era is being played, for what can't be asked by a side, a kind of unit or a battle. The trees that the game is joined of are, the
// oldest first, macedon/ (Alexander, and Rome and Carthage), crusades/, napoleon/ and uncivil/ (the American Civil War).
import { FIRST } from '@core/engine/sides';
import { SIDES as CRUSADES } from '../../crusades/src/sides';
import { SIDES as NAPOLEON } from '../../napoleon/src/sides';
import { SIDES as CIVIL } from '../../uncivil/src/sides';

/** Whether a side is one of the Civil War's two. */
export const isCivil = (side: string): boolean => CIVIL.some((s) => s === side);
/** Whether a side is one of the two of Napoleon's wars. */
export const isNapoleon = (side: string): boolean => NAPOLEON.some((s) => s === side);
/** Whether a side is one of the two of the Crusades. */
export const isCrusades = (side: string): boolean => CRUSADES.some((s) => s === side);

/** Of what each tree has, that of the tree a side belongs to. */
export const treeOf = <A, K, N, C>(side: string, ancient: A, crusades: K, napoleon: N, civil: C): A | K | N | C => (isCivil(side) ? civil : isNapoleon(side) ? napoleon : isCrusades(side) ? crusades : ancient);

/** The one that belongs to the era being played. */
export const ofEra = <T>(ancient: T, crusades: T, napoleon: T, civil: T): T => treeOf(FIRST, ancient, crusades, napoleon, civil);
