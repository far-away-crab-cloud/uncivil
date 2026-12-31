import * as ancient from '../../../macedon/src/scenario/formationPages';
import * as crusades from '../../../crusades/src/scenario/formationPages';
import * as sengoku from '../../../sengoku/src/scenario/formationPages';
import * as napoleon from '../../../napoleon/src/scenario/formationPages';
import * as civil from '../../../uncivil/src/scenario/formationPages';
import type { Formation } from './orderOfBattle';
import { treeOf } from '../era';

export const pageOf = (f: Formation): string | null => (treeOf(f.side, ancient, crusades, sengoku, napoleon, civil).pageOf(f as never));
