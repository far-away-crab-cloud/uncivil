import * as ancient from '../../../macedon/src/scenario/formationPages';
import * as napoleon from '../../../napoleon/src/scenario/formationPages';
import * as civil from '../../../uncivil/src/scenario/formationPages';
import type { Formation } from './orderOfBattle';
import { treeOf } from '../era';

export const pageOf = (f: Formation): string | null => (treeOf(f.side, ancient, napoleon, civil).pageOf(f as never));
