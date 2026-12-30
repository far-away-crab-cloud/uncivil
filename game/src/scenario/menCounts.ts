import * as ancient from '../../../macedon/src/scenario/menCounts';
import * as civil from '../../../uncivil/src/scenario/menCounts';
import { SIDES as CIVIL } from '../../../uncivil/src/sides';

export const MEN_IN: typeof civil.MEN_IN = { ...ancient.MEN_IN, ...civil.MEN_IN };
export const TOTAL_IN = [...ancient.TOTAL_IN, ...civil.TOTAL_IN];
export const totalOf = (battle: string, side: string): [number, number] | undefined => (CIVIL.some((s) => s === side) ? civil : ancient).totalOf(battle, side);
