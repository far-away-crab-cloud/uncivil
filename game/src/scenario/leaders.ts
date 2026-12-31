import * as ancient from '../../../macedon/src/scenario/leaders';
import * as crusades from '../../../crusades/src/scenario/leaders';
import * as sengoku from '../../../sengoku/src/scenario/leaders';
import * as napoleon from '../../../napoleon/src/scenario/leaders';
import * as civil from '../../../uncivil/src/scenario/leaders';
import type { Character, Side } from '@core/engine/types';
import { treeOf } from '../era';

export const personOf = (battle: string, side: Side, leader: string): Character | null => treeOf(side, ancient, crusades, sengoku, napoleon, civil).personOf(battle, side, leader);
