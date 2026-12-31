// The Army styles of this war: the big heads. The sheet is made by sengoku/art/build_art.py.
import type { UnitType } from '../units';
import type { SetSheet } from '@core/ui/setSheet';

/** Whose soldiers the sheet has, a row for each, from the top: the Oda; Nobunaga himself, on his black horse; the Imagawa; and Yoshimoto himself, on a white one. */
export const PEOPLES: readonly string[] = ['unifier', 'nobunaga', 'warlord', 'yoshimoto'];

/** The columns of the sheet, as KINDS in sengoku/art/build_art.py: every kind, then the man with the colors. */
const KINDS: readonly (UnitType | 'colors')[] = ['yari', 'yumi', 'teppo', 'samurai', 'kiba', 'hatamoto', 'umajirushi', 'colors'];

/** One unit of spearmen in five is shown by its colors. */
const setColumn = (type: UnitType, pick = 1): number => KINDS.indexOf(type === 'yari' && pick % 5 === 0 ? 'colors' : type);

export const SET_SHEET: SetSheet = { of: 'sengoku-', sets: ['giants'], others: ['traditional'], peoples: PEOPLES, columns: KINDS.length, column: setColumn };
