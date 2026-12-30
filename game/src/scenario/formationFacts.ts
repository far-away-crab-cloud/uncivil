import * as civil from '../../../uncivil/src/scenario/formationFacts';
import type { Formation } from './orderOfBattle';
import { isCivil } from '../era';

export type Badge = civil.Badge;
type Theirs = Parameters<typeof civil.factsOf>[0];
export const factsOf = (f: Formation): string[] => (isCivil(f.side) ? civil.factsOf(f as Theirs) : []);
export const honorsOf = (f: Formation): string[] => (isCivil(f.side) ? civil.honorsOf(f as Theirs) : []);
export const badgeOf = (f: Pick<Formation, 'side' | 'full' | 'army'>): ReturnType<typeof civil.badgeOf> => (isCivil(f.side) ? civil.badgeOf(f as Pick<Theirs, 'side' | 'full' | 'army'>) : null);
