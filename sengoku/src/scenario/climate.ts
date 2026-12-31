// The weather a battle may have, from the climate of the country it was fought in: today's averages for Nagoya, ten miles from Okehazama and sixty from Mikatagahara, rounded.
import type { Climate, Scenario } from '@core/engine/types';

const OWARI = {
  high: [48, 50, 58, 68, 77, 82, 89, 92, 84, 73, 63, 53],
  low: [34, 35, 41, 51, 60, 68, 75, 77, 71, 59, 47, 38],
  wet: [6, 7, 10, 10, 11, 13, 13, 8, 12, 9, 7, 7],
  snow: [3, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  sun: [54, 56, 53, 51, 46, 34, 38, 48, 41, 48, 53, 55],
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The battle with weather that changes. */
export function withClimate(sc: Scenario): Scenario {
  const m = MONTHS.findIndex((x) => sc.date.startsWith(x));
  if (sc.climate || m < 0) return sc;
  const climate: Climate = { city: 'Nagoya', month: m, high: OWARI.high[m], low: OWARI.low[m], wetDays: OWARI.wet[m], snowDays: OWARI.snow[m], sun: OWARI.sun[m] / 100 };
  return { ...sc, climate };
}
