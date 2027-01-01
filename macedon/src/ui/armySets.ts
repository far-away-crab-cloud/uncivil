// The Army styles of this war: one for now, the big heads (macedon/TODO.md). The sheet is made by macedon/art/build_art.py.

import type { UnitType } from '@core/engine/types';
import type { SetSheet } from '@core/ui/setSheet';

export const ARMY_SETS = ['giants'] as const;
export type ArmySet = (typeof ARMY_SETS)[number];
/** The engine knows two styles that are no set: the figures a game began with, and counters. This war has neither. */
export type UnitStyle = 'modern' | ArmySet | 'traditional';

export const UNIT_STYLES: readonly UnitStyle[] = [...ARMY_SETS];

export const STYLE_NAMES: Record<UnitStyle, string> = { modern: 'Original', giants: 'Big heads', traditional: 'Counters' };

export const STYLE_NOTES: Record<UnitStyle, string> = {
  modern: '',
  giants: 'One big cartoon soldier for each unit, easy to see from far away. They move.',
  traditional: '',
};

export const isArmySet = (s: UnitStyle): s is ArmySet => (ARMY_SETS as readonly string[]).includes(s);

/** Whose soldiers the sheet has, a row for each, from the top: the two sides' own, then those that a battle names (`people` in its `sides`). */
export const PEOPLES: readonly string[] = ['macedon', 'persia', 'rome', 'carthage', 'caesar', 'gaul', 'german', 'pompey'];

/** Whose figure of which kind wears a crown in the picture itself, so that the game draws no second one over it: the Great King in his chariot. */
export const wearsCrown = (type: UnitType, people: string): boolean => type === 'hero' && people === 'persia';

/** The columns of the sheet, as KINDS in macedon/art/build_art.py: every kind, then the man with the standard. */
const KINDS: readonly (UnitType | 'colors')[] = ['pike', 'guard', 'hoplite', 'levy', 'lancer', 'lighthorse', 'horsearcher', 'javelin', 'archer', 'chariot', 'elephant', 'galley', 'ramship', 'transport', 'garrison', 'engine', 'hero', 'legion', 'triarii', 'warband', 'slinger', 'bowchariot', 'trooper', 'cohort', 'colors'];
export const SET_CELL = 64;

/** One levy in five is shown by its standard, and one unit in five of legionaries. */
const setColumn = (type: UnitType, pick = 1): number => KINDS.indexOf((type === 'levy' || type === 'legion' || type === 'cohort') && pick % 5 === 0 ? 'colors' : type);

/** Its one sheet. */
const SHEET: SetSheet = { of: '', sets: ARMY_SETS, peoples: PEOPLES, left: ['persia', 'carthage', 'gaul', 'german', 'pompey'], columns: KINDS.length, column: setColumn };
export const SET_SHEETS: readonly SetSheet[] = [SHEET];
