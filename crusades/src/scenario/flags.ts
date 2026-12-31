// Which standard an army or a unit carried, for the Units screen (src/ui/standards.ts draws them).
//
// Richard's banner is red with golden lions. His first great seal shows one lion or two, and the three that England still has are on
// the second, of 1198: they are here because everybody knows them. Saladin's banners were yellow. The red eagle on them is this game's:
// an eagle is cut into the wall of the citadel of Cairo, and is thought to have been his.
import type { Scenario } from '@core/engine/types';
import type { Formation } from './orderOfBattle';

/** In the order of the picture crusades/src/assets/flags/standards.png. */
export const FRAMES = ['crusader', 'ayyubid'] as const;
export type Frame = (typeof FRAMES)[number];

export const flagOf = (f: Formation, _battle?: Scenario): { frame: Frame; said: string | null } => ({ frame: f.side as Frame, said: null });
