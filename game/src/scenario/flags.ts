import * as ancient from '../../../macedon/src/scenario/flags';
import * as civil from '../../../uncivil/src/scenario/flags';
import type { Scenario } from '@core/engine/types';
import type { Formation } from './orderOfBattle';
import { isCivil } from '../era';

export const FRAMES: readonly string[] = [...ancient.FRAMES, ...civil.FRAMES];
export type Frame = string;
export type Tint = civil.Tint;
export type Flag = Omit<civil.Flag, 'frame'> & { frame: Frame };
export const flagOf = (f: Formation, battle?: Scenario): Flag => (isCivil(f.side) ? civil.flagOf(f as Parameters<typeof civil.flagOf>[0], battle) : ancient.flagOf(f as Parameters<typeof ancient.flagOf>[0], battle));
