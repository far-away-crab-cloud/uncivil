// The Army styles of this war: the big heads. The sheet is made by crusades/art/build_art.py.
import type { UnitType } from '../units';
import type { SetSheet } from '@core/ui/setSheet';

/**
 * Whose soldiers the sheet has, a row for each, from the top: the Crusaders' own, whose brother knights are Templars; the Hospital, in black;
 * King Richard with his household, and the sailors who shoot for him; the Kingdom of Jerusalem, whose standard is the relic of the Cross; King Baldwin, and the townsmen of Jerusalem; Saladin's own; the Bedouin; and Saladin with his guard.
 */
export const PEOPLES: readonly string[] = ['crusader', 'hospital', 'king', 'kingdom', 'baldwin', 'ayyubid', 'bedouin', 'sultan'];

/** The columns of the sheet, as KINDS in crusades/art/build_art.py: every kind, then the man with the colors. */
const KINDS: readonly (UnitType | 'colors')[] = ['spearman', 'crossbow', 'bowman', 'footknight', 'knight', 'brother', 'mountedbow', 'mamluk', 'raider', 'standard', 'wallguard', 'miner', 'mangonel', 'colors'];

/** One unit of spearmen in five is shown by its colors. */
const setColumn = (type: UnitType, pick = 1): number => KINDS.indexOf(type === 'spearman' && pick % 5 === 0 ? 'colors' : type);

export const SET_SHEET: SetSheet = { of: 'crusades-', sets: ['giants'], others: ['traditional'], peoples: PEOPLES, left: ['ayyubid', 'bedouin', 'sultan'], columns: KINDS.length, column: setColumn };
