// What a side must keep of its army for the silver and the gold medal of a battle, in percent of what it began with.
import type { Side } from '@core/engine/types';

export const GOALS: Record<string, Record<Side, [number, number]>> = {
  // Nobunaga had nobody to spare, and most of those he had came home. Yoshimoto had plenty, and somewhere else to be
  'okehazama-1560': { unifier: [50, 68], warlord: [55, 72] },
  // Ieyasu came home with five men, so anybody who keeps half of them has done better. Shingen lost few, and had Nobunaga still in front of him
  'mikatagahara-1573': { unifier: [40, 58], warlord: [58, 75] },
};
