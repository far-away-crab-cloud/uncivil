// What is told of a formation on the Units screen, apart from who led it. Nothing yet in this war, and it has no badges.
import type { Formation } from './orderOfBattle';

export type Badge = never;
export const factsOf = (_f: Formation): string[] => [];
export const honorsOf = (_f: Formation): string[] => [];
export const badgeOf = (_f: Pick<Formation, 'side' | 'full' | 'army'>): { badge: Badge; division: number; corps: string; from: number } | null => null;
