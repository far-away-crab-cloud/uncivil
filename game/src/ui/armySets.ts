import * as ancient from '../../../macedon/src/ui/armySets';
import * as crusades from '../../../crusades/src/ui/armySets';
import * as sengoku from '../../../sengoku/src/ui/armySets';
import * as napoleon from '../../../napoleon/src/ui/armySets';
import * as civil from '../../../uncivil/src/ui/armySets';
import type { SetSheet } from '@core/ui/setSheet';

// The pictures of the Civil War's other styles are all there, but both games have big heads for now, or counters, which every war can be shown in.
export { ARMY_SETS, isArmySet, SET_CELL, STYLE_NAMES, STYLE_NOTES, type ArmySet, type UnitStyle } from '../../../uncivil/src/ui/armySets';
export const UNIT_STYLES: readonly civil.UnitStyle[] = ['giants', 'traditional'];

export const PEOPLES: readonly string[] = [...ancient.PEOPLES, ...crusades.PEOPLES, ...sengoku.PEOPLES, ...napoleon.PEOPLES, ...civil.PEOPLES];
export const wearsCrown = (type: string, people: string): boolean => ancient.wearsCrown(type as never, people);
export const SET_SHEETS: readonly SetSheet[] = [
  { ...ancient.SET_SHEETS[0], of: 'ancient-', others: ['traditional'] },
  crusades.SET_SHEET,
  ...sengoku.SET_SHEETS,
  napoleon.SET_SHEET,
  { ...civil.SET_SHEETS[0], others: ['modern', 'traditional'] },
];
