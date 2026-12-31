// What a side must keep of its army for the silver and the gold medal of a battle, in percent of what it began with.
import type { Side } from '@core/engine/types';

export const GOALS: Record<string, Record<Side, [number, number]>> = {
  // more than half of those who won at Montgisard were dead or wounded, by the Hospital's count
  'montgisard-1177': { crusader: [42, 62], ayyubid: [50, 68] },
  // Hardly anybody of the king's army came home from Hattin. Whoever gets to the water with a third of it has done very well
  'hattin-1187': { crusader: [35, 52], ayyubid: [55, 72] },
  // At Jerusalem a day held is a day held, whoever is left. Saladin meant to get in without losing an army on it
  'jerusalem-1187': { crusader: [40, 60], ayyubid: [55, 72] },
  // Neither army was broken at Acre, and both camps were still there the day after
  'acre-1189': { crusader: [45, 62], ayyubid: [52, 70] },
  // The line at Jaffa was hardly touched. Saladin's emirs would not have put up with great losses that day
  'jaffa-1192': { crusader: [50, 68], ayyubid: [55, 72] },
  // Richard lost perhaps 700 of some 20,000 at Arsuf, and Saladin perhaps a quarter
  'arsuf-1191': { crusader: [55, 74], ayyubid: [50, 68] },
};
