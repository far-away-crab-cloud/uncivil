import * as ancient from '../../../macedon/src/scenario/formationPages';
import * as civil from '../../../uncivil/src/scenario/formationPages';
import type { Formation } from './orderOfBattle';
import { isCivil } from '../era';

export const pageOf = (f: Formation): string | null => (isCivil(f.side) ? civil.pageOf(f as Parameters<typeof civil.pageOf>[0]) : ancient.pageOf(f as Parameters<typeof ancient.pageOf>[0]));
