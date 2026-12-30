// What the generals of this war are like, for the computer that plays them and for their pages on the People screen: every trait from 1 to 5
// (src/engine/manner.ts says what each level does). A battle names the general of each side in `chief`.

import type { Levels } from '@core/engine/manner';

export const MANNERS: Record<string, Levels> = {
  // On the battlefield, not off it. At Gaugamela he turned down an attack by night, soundly as Arrian judges it (3.10), rode in at once when a gap
  // opened (3.14), and gave up the chase of Darius to go back and help Parmenion (3.15). He was not beyond being caught: at the Persian Gates he
  // led the army up to the wall under the stones, went back to his camp, and then found the path around (3.18).
  alexander: { sees: 4, timing: 5, courage: 5, tenacity: 5, odds: 2, patience: 2, losses: 2, reserve: 1, confidence: 1 },
  // At Issus he left the wide plain at Sochi, against the advice of Amyntas (Arrian 2.6), sure that Alexander would not dare to come. At Gaugamela
  // his left wing rode out after Alexander's horsemen and left the gap through which he was beaten (Arrian 3.14).
  darius: { sees: 1, timing: 1, courage: 2, tenacity: 2, odds: 3, patience: 3, losses: 5, reserve: 1, confidence: 5 },
};
