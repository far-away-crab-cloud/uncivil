// What the generals of these wars are like, for the computer that plays them and for their pages on the People screen: every trait from 1 to 5
// (src/engine/manner.ts says what each level does). A battle names the general of each side in `chief`.

import type { Levels } from '@core/engine/manner';

export const MANNERS: Record<string, Levels> = {
  // He waited for the Allies to leave the heights, then sent two divisions at one place, and kept the Guard and the grenadiers in hand all day: of
  // 20 battalions in reserve not one fired a shot (Stutterheim). He is hard to deceive: he sees a trap for what it is.
  napoleon: { sees: 5, timing: 5, courage: 4, tenacity: 5, odds: 4, patience: 3, losses: 3, reserve: 3, confidence: 1 },
  // At Rivoli he sent six columns over the mountains by six roads, none of which could help another, and one of them was on the wrong side of a river.
  // He was brave, and went on for a second day when he had lost the first.
  alvinczi: { sees: 2, timing: 2, courage: 4, tenacity: 4, odds: 3, patience: 3, losses: 3, reserve: 1, confidence: 3 },
  // Brave to a fault, and sure that nobody on foot could stand in his way. He charged at once, with everybody, and when it had failed he was gone the same
  // evening. For three years after that nobody could catch him.
  murad: { sees: 2, timing: 2, courage: 5, tenacity: 2, odds: 1, patience: 1, losses: 2, reserve: 1, confidence: 5 },
  // Seventy-one, brave, and slow. He took a week to believe that there was an army behind him, and at three in the afternoon he believed that he had won,
  // and went home. Two horses had been shot under him by then.
  melas: { sees: 2, timing: 2, courage: 4, tenacity: 2, odds: 3, patience: 3, losses: 3, reserve: 2, confidence: 5 },
  // He attacked where nobody expected it, and more than once, and at Eylau he could not be moved. But he put his army into a bend of a river with one
  // way out because he was sure that he had only one corps in front of him, and stayed there for hours after he should have known better.
  bennigsen: { sees: 2, timing: 2, courage: 4, tenacity: 4, odds: 2, patience: 2, losses: 4, reserve: 2, confidence: 4 },
  // He never wanted the battle, gave few orders in it, and left the field the next night with an army that he could still use. He knew that waiting was the
  // better weapon. At Austerlitz he had been right, and had not been asked.
  kutuzov: { sees: 4, timing: 2, courage: 2, tenacity: 5, odds: 4, patience: 5, losses: 4, reserve: 3, confidence: 1 },
  // He chose the ground a year before, stood behind the hill, spent his reserves a battalion at a time and was at every place where it was going wrong. He did not
  // attack until the evening, and he had not beaten Napoleon before, so he waited for the Prussians.
  wellington: { sees: 4, timing: 4, courage: 4, tenacity: 5, odds: 4, patience: 5, losses: 4, reserve: 4, confidence: 1 },
  // He had won before he began, as he and those about him saw it: he sent three columns off the heights to get around an enemy whom they
  // took to be retreating (Stutterheim, Langeron). The battle was his to order, whatever General Kutuzov thought.
  tsar: { sees: 1, timing: 1, courage: 3, tenacity: 2, odds: 2, patience: 3, losses: 5, reserve: 1, confidence: 4 },
};
