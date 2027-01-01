// The Army styles of these wars: the big heads. The sheet is made by napoleon/art/build_art.py.
import type { UnitType } from '../units';
import type { SetSheet } from '@core/ui/setSheet';

/** Whose soldiers the sheet has, a row for each, from the top. The Allies' own row is the Russians'. */
export const PEOPLES: readonly string[] = ['france', 'allies', 'austria', 'egypt', 'britain', 'prussia'];

/** The columns of the sheet, as KINDS in napoleon/art/build_art.py: every kind, then the man with the colors. */
const KINDS: readonly (UnitType | 'colors')[] = ['fusilier', 'voltigeur', 'guardsman', 'cuirassier', 'dragoon', 'footdragoon', 'hussar', 'cossack', 'fieldgun', 'horsegun', 'colors'];

/** One unit of the line in five is shown by its colors. */
const setColumn = (type: UnitType, pick = 1): number => KINDS.indexOf(type === 'fusilier' && pick % 5 === 0 ? 'colors' : type);

export const SET_SHEET: SetSheet = { of: 'napoleon-', sets: ['giants'], others: ['traditional'], peoples: PEOPLES, left: ['allies', 'austria', 'egypt', 'britain', 'prussia'], columns: KINDS.length, column: setColumn };
