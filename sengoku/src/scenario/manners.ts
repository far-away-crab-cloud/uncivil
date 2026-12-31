// What the generals of these wars are like, for the computer that plays them and for their pages on the People screen: every trait from 1 to 5
// (src/engine/manner.ts says what each level does). A battle names the general of each side in `chief`.

import type { Levels } from '@core/engine/manner';

export const MANNERS: Record<string, Levels> = {
  // At Okehazama he told nobody anything, waited for a cloudburst to pass, and went straight for the other general. He never tried such a thing again if he
  // could bring three times as many instead. In 1570, when his way home was cut off, he left his army and was in Kyoto two days later with ten men: he
  // knew when to go. He died because he had gone to sleep in an unguarded temple.
  nobunaga: { sees: 4, timing: 5, courage: 5, tenacity: 3, odds: 2, patience: 3, losses: 2, reserve: 2, confidence: 4 },
  // He had taken three provinces a castle at a time, with treaties, and rarely in a hurry. On the last day two forts fell to him before ten, and he sat down to
  // have songs sung with the enemy in sight. He fought with his own sword at the end.
  yoshimoto: { sees: 2, timing: 3, courage: 4, tenacity: 3, odds: 4, patience: 4, losses: 3, reserve: 4, confidence: 5 },
};
