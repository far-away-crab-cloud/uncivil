// What the generals of these wars are like, for the computer that plays them and for their pages on the People screen: every trait from 1 to 5
// (src/engine/manner.ts says what each level does). A battle names the general of each side in `chief`.

import type { Levels } from '@core/engine/manner';

export const MANNERS: Record<string, Levels> = {
  // At Okehazama he told nobody anything, waited for a cloudburst to pass, and went straight for the other general. He never tried such a thing again if he
  // could bring three times as many instead. In 1570, when his way home was cut off, he left his army and was in Kyoto two days later with ten men: he
  // knew when to go. He died because he had gone to sleep in an unguarded temple.
  nobunaga: { sees: 4, timing: 5, courage: 5, tenacity: 3, odds: 2, patience: 3, losses: 2, reserve: 2, confidence: 4 },
  // Mikatagahara is the only great battle that he lost, and the only one that he was in a hurry for. After it he waited, for nearly thirty years, and hardly ever fought
  // where he did not have to. When he did he was in it to the end: he stayed on the plateau until somebody turned his horse around.
  ieyasu: { sees: 4, timing: 3, courage: 4, tenacity: 5, odds: 4, patience: 4, losses: 3, reserve: 3, confidence: 2 },
  // Thirty years of war in the mountains, and hardly a battle that he did not choose himself. He let the enemy come, kept his best men back, and struck when the other
  // line was thin. It is told of him that he sat on his stool at Kawanakajima, and fended off a sword with his fan.
  shingen: { sees: 4, timing: 5, courage: 4, tenacity: 4, odds: 4, patience: 5, losses: 3, reserve: 4, confidence: 2 },
  // He was brave, quick, and in his father's shadow. He won for two years, by going forward, and at Nagashino he went forward against the advice of every general he had. He kept the rest together
  // for seven years after it, so he was no fool.
  katsuyori: { sees: 2, timing: 3, courage: 5, tenacity: 4, odds: 2, patience: 2, losses: 4, reserve: 2, confidence: 4 },
  // Nobody in Japan was as quick. He made peace, marched and was there while the others were still asking what had happened. He liked best to win without a battle, by water, hunger, money or
  // talking, and when he fought he had the greater army. He ended by believing that he could have China.
  hideyoshi: { sees: 4, timing: 5, courage: 3, tenacity: 4, odds: 3, patience: 3, losses: 2, reserve: 4, confidence: 3 },
  // Brave, loyal, and in a hurry to be in front. He proposed the march to Mikawa, and then stopped it to storm a small castle that had shot at him; and when Ieyasu was there he stayed and fought.
  'ikeda-tsuneoki': { sees: 2, timing: 2, courage: 4, tenacity: 4, odds: 2, patience: 2, losses: 4, reserve: 1, confidence: 4 },
  // A great administrator and an honest man, who had commanded little and won less. He had planned the position well, and could not make the lords in it do what he had planned.
  'ishida-mitsunari': { sees: 2, timing: 2, courage: 3, tenacity: 4, odds: 3, patience: 3, losses: 3, reserve: 2, confidence: 3 },
  // A careful planner, good at sieges, at gunnery and at governing. He planned the one night perfectly, and hardly anything after it, and then waited for answers to his letters.
  'akechi-mitsuhide': { sees: 3, timing: 2, courage: 3, tenacity: 3, odds: 4, patience: 4, losses: 3, reserve: 3, confidence: 2 },
  // He had taken three provinces a castle at a time, with treaties, and rarely in a hurry. On the last day two forts fell to him before ten, and he sat down to
  // have songs sung with the enemy in sight. He fought with his own sword at the end.
  yoshimoto: { sees: 2, timing: 3, courage: 4, tenacity: 3, odds: 4, patience: 4, losses: 3, reserve: 4, confidence: 5 },
};
