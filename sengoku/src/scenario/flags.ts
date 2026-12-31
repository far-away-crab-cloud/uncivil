// Which standard an army or a unit carried, for the Units screen (src/ui/standards.ts draws them).
//
// Nobunaga's banner was yellow with three coins on it, one over the other. They were Chinese ones, and the writing on them is left out here. Yoshimoto's has the crest of
// the house of Imagawa, two bars in a ring.
import type { Scenario } from '@core/engine/types';
import type { Formation } from './orderOfBattle';

/** In the order of the picture sengoku/src/assets/flags/standards.png. */
export const FRAMES = ['oda', 'imagawa'] as const;
export type Frame = (typeof FRAMES)[number];

export const flagOf = (f: Formation, _battle?: Scenario): { frame: Frame; said: string | null } => ({ frame: f.side === 'unifier' ? 'oda' : 'imagawa', said: null });
