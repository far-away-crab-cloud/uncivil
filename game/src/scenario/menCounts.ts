import * as ancient from '../../../macedon/src/scenario/menCounts';
import * as crusades from '../../../crusades/src/scenario/menCounts';
import * as sengoku from '../../../sengoku/src/scenario/menCounts';
import * as napoleon from '../../../napoleon/src/scenario/menCounts';
import * as civil from '../../../uncivil/src/scenario/menCounts';
import { treeOf } from '../era';

export const MEN_IN: typeof civil.MEN_IN = { ...ancient.MEN_IN, ...crusades.MEN_IN, ...sengoku.MEN_IN, ...napoleon.MEN_IN, ...civil.MEN_IN };
export const TOTAL_IN = [...ancient.TOTAL_IN, ...crusades.TOTAL_IN, ...sengoku.TOTAL_IN, ...napoleon.TOTAL_IN, ...civil.TOTAL_IN];
export const totalOf = (battle: string, side: string): [number, number] | undefined => treeOf(side, ancient, crusades, sengoku, napoleon, civil).totalOf(battle, side);
