// What a side must keep of its army for the silver and the gold medal of a battle, in percent of what it began with.
import type { Side } from '@core/engine/types';

export const GOALS: Record<string, Record<Side, [number, number]>> = {
  // Richard lost perhaps 700 of some 20,000 at Arsuf, and Saladin perhaps a quarter
  'arsuf-1191': { crusader: [55, 74], ayyubid: [50, 68] },
};
