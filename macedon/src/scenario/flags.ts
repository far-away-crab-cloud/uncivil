// Which standard an army or a unit carried, for the Units screen (src/ui/standards.ts draws them). Nothing sure is known of either
// army's: the sun of the Macedonian kings is on the royal tombs at Vergina, and Xenophon and Curtius give the Persian kings a golden
// eagle on a spear. Each side has that one.
import type { Scenario } from '@core/engine/types';
import type { Badge } from './formationFacts';
import type { Formation } from './orderOfBattle';

/** In the order of the picture macedon/src/assets/flags/standards.png. */
export const FRAMES = ['macedon', 'persia'] as const;
export type Frame = (typeof FRAMES)[number];
export type Tint = 'red' | 'white' | 'blue' | 'green' | 'black';

export interface Flag {
  frame: Frame;
  badge?: Badge;
  color?: Tint;
  /** What to say about it; nothing about a national flag. */
  said: string | null;
}

export const flagOf = (f: Formation, _battle?: Scenario): Flag => ({ frame: f.side, said: null });
