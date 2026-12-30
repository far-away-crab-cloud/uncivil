// What the generals of this war are like, for the computer that plays them and for their pages on the People screen: every trait from 1 to 5
// (src/engine/manner.ts says what each level does). A battle names the general of each side in `chief`.

import type { Levels } from '@core/engine/manner';

export const MANNERS: Record<string, Levels> = {
  // He thought that the enemy was twice as many as he was, sent his corps in at Antietam one after the other, and never sent the last of them.
  mcclellan: { sees: 1, timing: 1, courage: 2, tenacity: 3, odds: 5, patience: 4, losses: 2, reserve: 4, confidence: 1 },
  // He attacked at Atlanta as soon as he had the army, and at Franklin over two miles of open field without waiting for his guns.
  hood: { sees: 2, timing: 1, courage: 5, tenacity: 5, odds: 1, patience: 2, losses: 5, reserve: 1, confidence: 1 },
};
