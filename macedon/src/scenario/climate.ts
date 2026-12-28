// The weather a battle may have, from the climate of the country it was fought in.
//
// Gaugamela was fought on a dry, dusty day (Curtius 4.15 on the dust). The figures are today's averages for Mosul, the nearest
// city that has them, rounded: nobody measured the weather of 331 BC, and they are here so that an October day in Assyria is
// warm and almost never wet.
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
} satisfies Record<string, Station>;
export type StationId = keyof typeof STATIONS;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The climate of one of these cities in a month (0-11). */
export function climateOf(id: StationId, month: number): Climate {
  const s: Station = STATIONS[id];
  return { city: s.city, month, high: s.high[month], low: s.low[month], wetDays: s.wet[month], snowDays: s.snow[month], sun: s.sun[month] / 100 };
}

/** The battle with weather that changes. A lesson goes as planned. */
export function withClimate(sc: Scenario): Scenario {
  if (sc.climate || sc.tutorial) return sc;
  const month = MONTHS.findIndex((m) => sc.date.startsWith(m));
  return month < 0 ? sc : { ...sc, climate: climateOf('mosul', month) };
}
