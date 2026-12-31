// What a side must keep of its army for the silver and the gold medal of a battle, in percent of what it began with.
import type { Side } from '@core/engine/types';

export const GOALS: Record<string, Record<Side, [number, number]>> = {
  // The French lost 3,000 to 5,000 of some 22,000 at Rivoli, and the Austrians 14,000 of 28,000
  'rivoli-1797': { france: [55, 72], allies: [50, 66] },
  // The French lost 300 of 20,000 at the Pyramids, and the beys some thousands
  'pyramids-1798': { france: [65, 80], allies: [45, 60] },
  // The French lost 5,600 to 7,700 of 28,000 at Marengo, and the Austrians more than 9,000 of 28,000
  'marengo-1800': { france: [50, 66], allies: [50, 64] },
  // The French lost 8,000 to 12,000 of the 65,000 who fought at Friedland, and the Russians 20,000 or more of 50,000
  'friedland-1807': { france: [62, 76], allies: [40, 54] },
  // The French lost 28,000 to 42,000 of some 110,000 who fought at Borodino, and the Russians 40,000 to 53,000 of some 122,000
  'borodino-1812': { france: [56, 70], allies: [48, 62] },
  // The French lost some 25,000 of 73,000 at Waterloo, and the Allies 22,000 to 24,000 of some 110,000
  'waterloo-1815': { france: [48, 62], allies: [58, 72] },
  // The French lost some 9,000 of 73,000 at Austerlitz, and the Allies a third or more of 85,000
  'austerlitz-1805': { france: [60, 78], allies: [50, 66] },
};
