// The weather a battle may have, from the climate of the country it was fought in.
//
// Gaugamela was fought on a dry, dusty day (Curtius 4.15 on the dust). The figures are today's averages for Mosul, the nearest
// city that has them, rounded: nobody measured the weather of 331 BC, and they are here so that an October day in Assyria is
// warm and almost never wet. The Granicus has those of Çanakkale and Issus those of İskenderun and the Persian Gates those of Yasuj, and Tyre its own, the Trebia those of Piacenza, Lake Trasimene those of Perugia, Cannae those of Barletta, Syracuse its own, the Metaurus those of Pesaro, Ilipa those of Seville and Zama those of El Kef, from memory and roughly.
import type { Climate, Scenario } from '@core/engine/types';

interface Station {
  city: string;
  /** For each month: the average high and low in degrees Fahrenheit, days with rain or snow, days with snow, and how much of the daylight the sun is out, in percent. */
  high: number[];
  low: number[];
  wet: number[];
  snow: number[];
  sun: number[];
}

export const STATIONS = {
  mosul: {
    city: 'Mosul',
    high: [54, 59, 67, 77, 91, 103, 109, 109, 101, 87, 70, 57],
    low: [36, 38, 44, 52, 61, 70, 77, 76, 66, 56, 46, 38],
    wet: [11, 11, 12, 9, 6, 0, 0, 0, 0, 5, 7, 10],
    snow: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    sun: [50, 55, 60, 65, 75, 90, 95, 95, 90, 80, 65, 50],
  },
  canakkale: {
    city: 'Çanakkale',
    high: [49, 50, 55, 63, 73, 82, 87, 87, 80, 69, 59, 52],
    low: [38, 38, 41, 47, 55, 63, 68, 68, 61, 54, 47, 41],
    wet: [12, 11, 10, 9, 6, 4, 2, 2, 4, 7, 10, 13],
    snow: [2, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    sun: [35, 40, 50, 60, 70, 80, 88, 88, 78, 62, 45, 35],
  },
  iskenderun: {
    city: 'İskenderun',
    high: [59, 61, 66, 73, 79, 84, 88, 89, 87, 81, 71, 62],
    low: [47, 49, 53, 60, 66, 73, 78, 79, 74, 66, 57, 50],
    wet: [11, 11, 10, 9, 6, 3, 2, 2, 4, 7, 8, 11],
    snow: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    sun: [45, 50, 55, 62, 70, 78, 80, 80, 75, 68, 58, 45],
  },
  yasuj: {
    city: 'Yasuj',
    high: [45, 49, 57, 66, 77, 89, 95, 94, 87, 75, 61, 50],
    low: [24, 27, 33, 40, 47, 54, 61, 59, 51, 42, 34, 28],
    wet: [10, 9, 10, 8, 3, 0, 0, 0, 0, 2, 5, 8],
    snow: [5, 4, 2, 0, 0, 0, 0, 0, 0, 0, 1, 3],
    sun: [55, 58, 60, 65, 78, 90, 90, 90, 88, 80, 68, 58],
  },
  livadeia: {
    city: 'Livadeia',
    high: [54, 56, 61, 69, 78, 87, 92, 91, 84, 74, 64, 56],
    low: [38, 39, 42, 48, 56, 64, 68, 68, 62, 54, 47, 41],
    wet: [11, 10, 9, 7, 5, 3, 1, 1, 3, 6, 9, 12],
    snow: [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    sun: [45, 50, 55, 65, 75, 85, 90, 90, 80, 65, 50, 42],
  },
  // the rains come to the Punjab in July; Arrian dates the battle to May and describes the weather of July
  jhelum: {
    city: 'Jhelum',
    high: [66, 71, 80, 91, 101, 104, 96, 94, 94, 90, 79, 68],
    low: [41, 46, 54, 63, 71, 78, 78, 77, 72, 60, 48, 42],
    wet: [4, 5, 5, 4, 4, 5, 12, 11, 5, 1, 1, 2],
    snow: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    sun: [65, 65, 65, 70, 75, 70, 55, 58, 68, 80, 78, 68],
  },
  kef: {
    city: 'El Kef',
    high: [52, 54, 60, 66, 76, 87, 94, 94, 84, 75, 62, 54],
    low: [37, 37, 41, 45, 52, 60, 65, 66, 61, 54, 45, 39],
    wet: [10, 9, 10, 8, 7, 4, 2, 3, 6, 7, 8, 10],
    snow: [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    sun: [48, 52, 56, 62, 68, 76, 84, 80, 70, 62, 54, 48],
  },
  piacenza: {
    city: 'Piacenza',
    high: [42, 47, 56, 64, 73, 82, 87, 86, 77, 65, 52, 43],
    low: [30, 32, 38, 45, 54, 62, 66, 65, 58, 49, 39, 32],
    wet: [7, 6, 7, 9, 9, 7, 4, 5, 6, 8, 9, 7],
    snow: [4, 3, 1, 0, 0, 0, 0, 0, 0, 0, 1, 3],
    sun: [28, 38, 46, 50, 56, 62, 70, 66, 56, 42, 28, 26],
  },
  perugia: {
    city: 'Perugia',
    high: [47, 50, 57, 63, 72, 80, 86, 87, 78, 67, 55, 48],
    low: [33, 34, 39, 44, 51, 58, 62, 63, 57, 50, 41, 35],
    wet: [8, 8, 8, 9, 8, 7, 4, 4, 6, 8, 9, 9],
    snow: [2, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    sun: [36, 40, 46, 50, 56, 62, 72, 70, 60, 50, 36, 32],
  },
  pesaro: {
    city: 'Pesaro',
    high: [46, 49, 55, 62, 71, 78, 83, 83, 76, 66, 56, 48],
    low: [33, 34, 38, 44, 52, 59, 63, 63, 57, 49, 41, 35],
    wet: [7, 6, 7, 8, 7, 6, 5, 5, 6, 7, 9, 8],
    snow: [2, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    sun: [32, 38, 46, 52, 60, 64, 74, 70, 60, 48, 32, 28],
  },
  siracusa: {
    city: 'Syracuse',
    high: [59, 60, 62, 67, 75, 83, 89, 89, 83, 76, 68, 61],
    low: [45, 45, 47, 51, 58, 65, 71, 72, 67, 61, 53, 47],
    wet: [8, 7, 6, 5, 3, 1, 1, 1, 4, 7, 8, 9],
    snow: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    sun: [50, 55, 60, 66, 74, 82, 88, 86, 74, 64, 54, 48],
  },
  barletta: {
    city: 'Barletta',
    high: [54, 55, 59, 65, 74, 82, 87, 87, 80, 71, 62, 56],
    low: [39, 40, 43, 48, 55, 63, 68, 68, 62, 55, 47, 42],
    wet: [7, 7, 7, 7, 5, 4, 3, 3, 5, 6, 7, 8],
    snow: [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    sun: [42, 45, 50, 55, 63, 70, 78, 75, 65, 56, 45, 40],
  },
  seville: {
    city: 'Seville',
    high: [61, 64, 70, 73, 81, 90, 97, 96, 89, 79, 69, 62],
    low: [42, 45, 49, 52, 58, 64, 68, 69, 65, 58, 50, 45],
    wet: [6, 6, 5, 6, 4, 1, 0, 1, 2, 6, 6, 8],
    snow: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    sun: [58, 60, 62, 66, 70, 80, 86, 84, 74, 64, 58, 54],
  },
  tyre: {
    city: 'Tyre',
    high: [63, 64, 67, 72, 77, 82, 86, 87, 85, 80, 72, 66],
    low: [50, 50, 53, 57, 63, 69, 73, 74, 72, 66, 58, 52],
    wet: [13, 11, 9, 5, 2, 0, 0, 0, 1, 4, 8, 12],
    snow: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    sun: [45, 50, 58, 65, 75, 85, 88, 88, 82, 72, 58, 47],
  },
  autun: {
    city: 'Autun',
    high: [41, 45, 53, 59, 67, 74, 78, 78, 70, 61, 49, 42],
    low: [32, 32, 36, 40, 47, 53, 56, 56, 50, 45, 38, 33],
    wet: [13, 11, 11, 10, 12, 10, 8, 9, 9, 12, 13, 13],
    snow: [5, 5, 3, 1, 0, 0, 0, 0, 0, 0, 2, 4],
    sun: [24, 32, 40, 45, 47, 52, 58, 56, 50, 37, 26, 21],
  },
  lille: {
    city: 'Lille',
    high: [44, 46, 52, 59, 65, 70, 75, 75, 68, 60, 51, 45],
    low: [35, 35, 39, 43, 49, 54, 58, 57, 53, 47, 41, 36],
    wet: [11, 11, 10, 9, 10, 10, 10, 10, 10, 11, 13, 12],
    snow: [4, 5, 3, 1, 0, 0, 0, 0, 0, 0, 1, 4],
    sun: [24, 26, 35, 43, 41, 41, 42, 44, 41, 35, 23, 21],
  },
  clermont: {
    city: 'Clermont-Ferrand',
    high: [46, 49, 57, 62, 69, 76, 80, 80, 73, 64, 54, 48],
    low: [33, 33, 37, 42, 48, 55, 58, 58, 52, 47, 39, 35],
    wet: [6, 5, 7, 8, 9, 8, 7, 8, 7, 8, 8, 6],
    snow: [4, 5, 2, 1, 0, 0, 0, 0, 0, 0, 2, 4],
    sun: [30, 38, 45, 44, 43, 48, 54, 56, 51, 40, 32, 29],
  },
  dijon: {
    city: 'Dijon',
    high: [40, 44, 53, 60, 67, 74, 79, 78, 70, 60, 48, 41],
    low: [31, 31, 36, 41, 48, 55, 58, 58, 51, 46, 37, 32],
    wet: [10, 8, 9, 9, 11, 9, 8, 8, 8, 10, 11, 11],
    snow: [5, 5, 3, 1, 0, 0, 0, 0, 0, 0, 2, 4],
    sun: [21, 32, 43, 46, 47, 52, 56, 54, 50, 35, 23, 18],
  },
} satisfies Record<string, Station>;
export type StationId = keyof typeof STATIONS;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The climate of one of these cities in a month (0-11). */
export function climateOf(id: StationId, month: number): Climate {
  const s: Station = STATIONS[id];
  return { city: s.city, month, high: s.high[month], low: s.low[month], wetDays: s.wet[month], snowDays: s.snow[month], sun: s.sun[month] / 100 };
}

/** The city whose weather a battle has, where it is not Mosul's. */
const NEAREST: Record<string, StationId> = { 'chaeronea-338bc': 'livadeia', 'granicus-334bc': 'canakkale', 'issus-333bc': 'iskenderun', 'gates-330bc': 'yasuj', 'hydaspes-326bc': 'jhelum', 'tyre-332bc': 'tyre', 'trebia-218bc': 'piacenza', 'trasimene-217bc': 'perugia', 'syracuse-213bc': 'siracusa', 'cannae-216bc': 'barletta', 'metaurus-207bc': 'pesaro', 'ilipa-206bc': 'seville', 'zama-202bc': 'kef', 'bibracte-58bc': 'autun', 'dyrrhachium-48bc': 'barletta', 'pharsalus-48bc': 'livadeia', 'thapsus-46bc': 'siracusa', 'munda-45bc': 'seville', 'vosges-58bc': 'dijon', 'sabis-57bc': 'lille', 'wintercamp-54bc': 'lille', 'gergovia-52bc': 'clermont', 'alesia-52bc': 'dijon' };

/** The battle with weather that changes. A lesson goes as planned. */
export function withClimate(sc: Scenario): Scenario {
  if (sc.climate || sc.tutorial) return sc;
  const month = MONTHS.findIndex((m) => sc.date.startsWith(m));
  return month < 0 ? sc : { ...sc, climate: climateOf(NEAREST[sc.id] ?? 'mosul', month) };
}
