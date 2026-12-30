import * as ancient from '../../../macedon/src/ui/armySets';
import * as civil from '../../../uncivil/src/ui/armySets';
import type { SetSheet } from '@core/ui/setSheet';

// Every style is the Civil War's, and the ancients have big heads whatever is chosen.
export { ARMY_SETS, isArmySet, SET_CELL, STYLE_NAMES, STYLE_NOTES, UNIT_STYLES, type ArmySet, type UnitStyle } from '../../../uncivil/src/ui/armySets';

export const PEOPLES: readonly string[] = [...ancient.PEOPLES, ...civil.PEOPLES];
export const wearsCrown = (type: string, people: string): boolean => ancient.wearsCrown(type as never, people);
export const SET_SHEETS: readonly SetSheet[] = [
  { ...ancient.SET_SHEETS[0], of: 'ancient-' },
  { ...civil.SET_SHEETS[0], others: ['modern', 'traditional'] },
];
