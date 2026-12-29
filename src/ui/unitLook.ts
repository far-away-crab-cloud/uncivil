// How a kind of unit sounds and what it stirs up, beyond its pictures. The war that is played says it for each of its
// kinds (@setting/ui/unitLooks), and the screens ask there.

import type { MoveSound, StrikeSound } from '../audio/sfx';
import type { UnitType } from '../engine/types';

export interface UnitLook {
  /** What is heard when it moves. Without one: footsteps, a tap a tile. */
  moves?: MoveSound;
  /** What is heard, and seen, when it attacks from close by or fires back. Without one: a volley. */
  strikes?: StrikeSound;
  /** The same from beyond the next tile, for a kind that has two ways to attack. */
  far?: StrikeSound;
  /** Recordings of the war laid over its attack, a take of each picked anew every time: an elephant trumpeting, horses. */
  over?: readonly string[];
  /** How large the dust behind it is when it moves. Without one it raises none. */
  dust?: number;
  /** How large the flash of its fire is. Without one: 0.85. */
  flash?: number;
  /** Whose figures it shows until it has its own. */
  borrows?: UnitType;
}
