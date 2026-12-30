// What a side must keep of its army for the silver and the gold medal of a battle, in percent of what it began with.
import type { Side } from '@core/engine/types';

export const GOALS: Record<string, Record<Side, [number, number]>> = {
  // The French lost some 9,000 of 73,000 at Austerlitz, and the Allies a third or more of 85,000
  'austerlitz-1805': { france: [60, 78], allies: [50, 66] },
};
