// What a battle is before its first turn where a rule needs it otherwise.
import type { Scenario } from '@core/engine/types';

/** What stood for a king before 2.94.0, when he became an objective himself: a place, where he was as the battle began. */
const PLACES: Record<string, { id: string; name: string }> = {
  'issus-333bc': { id: 'chariot', name: "Darius's chariot" },
  'gaugamela-331bc': { id: 'chariot', name: "Darius's chariot" },
  'hydaspes-326bc': { id: 'standard', name: "Porus's standard" },
};

/** Before 1.20.0 the chariots of Porus were scythed ones, and before 2.34.0 Hasdrubal had three units of cavalry at Cannae: a replay from then has those. */
export const battleBefore = (today: Scenario, rules: number): Scenario => {
  const place = rules < 71 ? PLACES[today.id] : undefined;
  const now = place ? { ...today, objectives: today.objectives.map((o) => (o.unit ? { ...o, ...place, unit: undefined } : o)) } : today;
  // the hypaspists who came to Tyre by ship had the nerve of those on land, from the list of known brigades
  if (rules < 64 && now.id === 'tyre-332bc') return { ...now, quality: Object.fromEntries(now.units.filter((u) => u.name === 'Hypaspists').map((u) => [u.id, 2])) };
  const sc = rules >= 63 || now.id !== 'cannae-216bc' ? now : { ...now, units: now.units.filter((u) => u.id !== 'p_horse4') };
  return rules >= 53 ? sc : { ...sc, units: sc.units.map((u) => (u.type === 'bowchariot' ? { ...u, type: 'chariot' as const } : u)) };
};
export const waitingBefore = (sc: Scenario, _rules: number): Scenario => sc;
