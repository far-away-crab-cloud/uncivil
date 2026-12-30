import * as ancient from '../../../macedon/src/scenario/leaders';
import * as civil from '../../../uncivil/src/scenario/leaders';
import type { Character, Side } from '@core/engine/types';
import { isCivil } from '../era';

export const personOf = (battle: string, side: Side, leader: string): Character | null => (isCivil(side) ? civil : ancient).personOf(battle, side, leader);
