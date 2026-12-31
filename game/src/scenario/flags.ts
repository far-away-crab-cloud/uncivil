import * as ancient from '../../../macedon/src/scenario/flags';
import * as crusades from '../../../crusades/src/scenario/flags';
import * as napoleon from '../../../napoleon/src/scenario/flags';
import * as civil from '../../../uncivil/src/scenario/flags';
import type { Scenario } from '@core/engine/types';
import type { Formation } from './orderOfBattle';
import { treeOf } from '../era';

export const FRAMES: readonly string[] = [...ancient.FRAMES, ...crusades.FRAMES, ...napoleon.FRAMES, ...civil.FRAMES];
export type Frame = string;
export type Tint = civil.Tint;
export type Flag = Omit<civil.Flag, 'frame'> & { frame: Frame };
export const flagOf = (f: Formation, battle?: Scenario): Flag => treeOf(f.side, ancient, crusades, napoleon, civil).flagOf(f as never, battle);
