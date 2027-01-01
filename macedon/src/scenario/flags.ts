// Which standard an army or a unit carried, for the Units screen (src/ui/standards.ts draws them). Nothing sure is known of those of Alexander's
// wars: the sun of the Macedonian kings is on the royal tombs at Vergina, and Xenophon and Curtius give the Persian kings a golden
// eagle on a spear. Each side has that one. A Roman legion of
// Scipio's day had five animals on poles, the eagle first of them (Pliny 10.16); a crescent and disc on a staff is on many stones of Carthage. By Caesar's
// day only the eagle was left, and Gauls carried a boar: bronze ones have been dug up, and the arch at Orange shows them on poles.
import type { Scenario } from '@core/engine/types';
import { peopleOf } from '@core/war/peoples';
import type { Badge } from './formationFacts';
import type { Formation } from './orderOfBattle';

/** In the order of the picture macedon/src/assets/flags/standards.png. */
export const FRAMES = ['macedon', 'persia', 'rome', 'carthage', 'caesar', 'gaul', 'pompey'] as const;
export type Frame = (typeof FRAMES)[number];
export type Tint = 'red' | 'white' | 'blue' | 'green' | 'black';

export interface Flag {
  frame: Frame;
  badge?: Badge;
  color?: Tint;
  /** What to say about it; nothing about a national flag. */
  said: string | null;
}

/** That of the people its battle says it is of, or else its side's own. */
export const flagOf = (f: Formation, battle?: Scenario): Flag => ({ frame: peopleOf(battle ?? f.outings[0]?.battle, f.side) as Frame, said: null });
