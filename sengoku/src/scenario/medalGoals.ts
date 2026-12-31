// What a side must keep of its army for the silver and the gold medal of a battle, in percent of what it began with.
import type { Side } from '@core/engine/types';

export const GOALS: Record<string, Record<Side, [number, number]>> = {
  // Nobunaga had nobody to spare, and most of those he had came home. Yoshimoto had plenty, and somewhere else to be
  'okehazama-1560': { unifier: [50, 68], warlord: [55, 72] },
  // Ieyasu came home with five men, so anybody who keeps half of them has done better. Shingen lost few, and had Nobunaga still in front of him
  'mikatagahara-1573': { unifier: [40, 58], warlord: [58, 75] },
  // Nobunaga had a fence to stay behind, and should bring most of them home. Katsuyori lost two thirds of his
  'nagashino-1575': { unifier: [62, 78], warlord: [40, 58] },
  // Both are said to have lost about 3,000, which was a twelfth of Hideyoshi's and a fifth of Mitsuhide's, who lost everything else the same night
  'yamazaki-1582': { unifier: [60, 76], warlord: [42, 60] },
  // Ieyasu is said to have lost fewer than 600 of 14,000, and the column 2,500 of 20,000
  'nagakute-1584': { unifier: [60, 76], warlord: [42, 60] },
  // Nobody knows what either side lost. The East is given 4,000 to 10,000 dead of some 80,000, and the West fell apart
  'sekigahara-1600': { unifier: [55, 72], warlord: [42, 60] },
};
