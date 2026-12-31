// The weather a battle may have, from the climate of the country it was fought in: today's averages for Tel Aviv, ten miles down the coast from Arsuf, rounded.
import type { Climate, Scenario } from '@core/engine/types';

const COAST = {
  high: [64, 65, 68, 73, 77, 82, 85, 86, 85, 81, 74, 67],
  low: [50, 50, 53, 58, 64, 70, 74, 75, 72, 66, 58, 52],
  wet: [13, 10, 8, 3, 1, 0, 0, 0, 1, 3, 7, 11],
  sun: [60, 64, 66, 72, 80, 88, 88, 88, 84, 76, 70, 60],
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The battle with weather that changes. */
export function withClimate(sc: Scenario): Scenario {
  const m = MONTHS.findIndex((x) => sc.date.startsWith(x));
  if (sc.climate || m < 0) return sc;
  const climate: Climate = { city: 'the coast of Palestine', month: m, high: COAST.high[m], low: COAST.low[m], wetDays: COAST.wet[m], snowDays: 0, sun: COAST.sun[m] / 100 };
  return { ...sc, climate };
}
