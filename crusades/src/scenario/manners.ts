// What the generals of these wars are like, for the computer that plays them and for their pages on the People screen: every trait from 1 to 5
// (src/engine/manner.ts says what each level does). A battle names the general of each side in `chief`.

import type { Levels } from '@core/engine/manner';

export const MANNERS: Record<string, Levels> = {
  // He marched 80 miles in 19 days so as not to lose his order, let his rear be shot at for hours, and turned back twice within sight of the hills of
  // Jerusalem because he could not have kept it. In a fight he was in front of everybody, and at Jaffa held off an army with a few dozen knights.
  richard: { sees: 4, timing: 4, courage: 5, tenacity: 5, odds: 4, patience: 5, losses: 3, reserve: 4, confidence: 2 },
  // At Hattin he waited until thirst had won the battle. At Arsuf he stood by his banners with 17 men until the others came back. He had been
  // surprised in his camp at Montgisard, when he was sure of himself, and did not forget it.
  saladin: { sees: 4, timing: 4, courage: 4, tenacity: 5, odds: 3, patience: 4, losses: 4, reserve: 3, confidence: 2 },
};
