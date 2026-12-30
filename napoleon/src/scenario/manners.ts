// How the generals of these wars lead an army, for the computer: only what differs from the usual (USUAL in src/engine/commander.ts). A battle
// names the general of each side in `chief`.

import type { Manner } from '@core/engine/commander';

export const MANNERS: Record<string, Partial<Manner>> = {
  // He waited for the Allies to leave the heights, then sent two divisions at one place, and kept the Guard and the grenadiers in hand all day: of
  // 20 battalions in reserve not one fired a shot (Stutterheim). He is hard to deceive: he sees a trap for what it is.
  napoleon: { odds: 1.7, patience: 2, reserve: 0.2, sees: 1 },
  // He had won before he began, as he and those about him saw it: he sent three columns off the heights to get around an enemy whom they
  // took to be retreating (Stutterheim, Langeron). The battle was his to order, whatever General Kutuzov thought.
  tsar: { confidence: 0.8, odds: 1.3 },
};
