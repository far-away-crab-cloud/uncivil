// What a side must keep of its army for the silver and the gold medal of a battle, in percent of what it began with.
import type { Side } from '@core/engine/types';

export const GOALS: Record<string, Record<Side, [number, number]>> = {
  // Nobunaga had nobody to spare, and most of those he had came home. Yoshimoto had plenty, and somewhere else to be
  'okehazama-1560': { unifier: [50, 68], warlord: [55, 72] },
};
