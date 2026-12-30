// The weather a battle may have, from the climate of the country it was fought in. The figures are today's averages for Brno, rounded:
// winters of 1805 were colder. What the weather is known to have done is in the battle itself (`dark`, `skies`).
import type { Climate, Scenario } from '@core/engine/types';

const BRNO = {
  high: [34, 38, 48, 59, 68, 74, 78, 77, 68, 57, 45, 36],
  low: [24, 26, 32, 39, 48, 54, 57, 56, 49, 41, 34, 27],
  wet: [7, 6, 7, 7, 9, 10, 9, 8, 7, 6, 8, 8],
  snow: [6, 5, 3, 1, 0, 0, 0, 0, 0, 0, 3, 5],
  sun: [20, 30, 40, 48, 52, 53, 56, 56, 48, 38, 22, 17],
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The battle with weather that changes. */
export function withClimate(sc: Scenario): Scenario {
  const m = MONTHS.findIndex((x) => sc.date.startsWith(x));
  if (sc.climate || m < 0) return sc;
  const climate: Climate = { city: 'Brno', month: m, high: BRNO.high[m], low: BRNO.low[m], wetDays: BRNO.wet[m], snowDays: BRNO.snow[m], sun: BRNO.sun[m] / 100 };
  return { ...sc, climate };
}
